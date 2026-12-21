window.pixelBatch("1461-16bit",[
function(){
const orca_16bit = (() => {
  // シャチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#161328", D: "#24203a", B: "#3c405d", S: "#747e9d",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const tail0 = { x: -1, y: 9, rows: [
    ".KKK...................",
    "KKDDKKKK...............",
    ".KKBDDKKK..............",
    ".KKDABDDKK.............",
    "..KKDAABDKK............",
    "..KKDDBABDKK...........",
    "...KKDBBBBKK...........",
    "...KKDDBBBDKKKKKKK.....",
    "....KKDDBBBBDDKKKKK....",
    ".....KKDDBBBBBDDDDKK...",
    "......KKDDBBBBBBDDKKK..",
    ".....KKKKKDDBBDDDDDKKK.",
    "....KKKKDDDDDDDDDDDKKKK",
    "...KKKDDBBDDDDDDDDDDKK.",
    "..KKKBBBDKKDDDDDDDDDKK.",
    ".KKKDDKKKKKKKDDDDKKKK..",
    "..KKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKK...",
    ".....KKKKK...KKKKKKK...",
    "...............KKKK....",
    ".................K....."
  ] };

  const tail1 = { x: -1, y: 11, rows: [
    ".KKKKKKK...............",
    "KKDBDKKKK..............",
    ".KKDABDDKK.............",
    ".KKDDAABDKK............",
    "..KKDDBABDKK...........",
    "..KKKDDBBBKKKKKKKK.....",
    "...KKDDDBBDKKKKKKKK....",
    "....KKDDDBBBBDDDDDKK...",
    ".....KKDDDBBBBBBDDKKK..",
    "......KKDDDDBBDDDDDKKK.",
    ".....KKKKKDDDDDDDDDKKKK",
    "....KKKKDBDDDDDDDDDDKK.",
    "...KKKDBBDDDDDDDDDDDKK.",
    "...KKBBDDKKDDDDDDDKKK..",
    "..KKDDKKKKKKKDDDKKKKK..",
    ".KKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKK..KKKKKKK...",
    "....KKKK.......KKKK....",
    ".................K....."
  ] };

  const tail2 = { x: -1, y: 12, rows: [
    ".KKKKKKK...............",
    "KKDDDKKKK..............",
    ".KKBBDDDKK.............",
    ".KKDAABBDKK............",
    "..KKDBAABDKK...KKK.....",
    "..KKKDBBBBDKKKKKKKK....",
    "...KKDDDBBBBBDDDDDKK...",
    "...KKKDDDBBBBBBBDDKKK..",
    "....KKKDDDBBBBBDDDDKKK.",
    ".....KKKKDDDBDDDDDDKKKK",
    "......KKKDDDDDDDDDDDKK.",
    ".....KKDDBDDDDDDDDDDKK.",
    "....KKDDBDKDDDDDDDKKK..",
    "...KKDBBKKKKKDDDKKKKK..",
    "..KKKBDKKKKKKKKKKKKK...",
    ".KKKDKKKKKKKKKKKKKKK...",
    "..KKKKKKKKK...KKKKK....",
    "....KKKK........KK....."
  ] };

  const tail3 = { x: -1, y: 13, rows: [
    ".....KKK...............",
    ".KKKKKKKK..............",
    "KKDBBDDDKKK............",
    ".KKDAABBDKKK...KKK.....",
    ".KKKDBAABDKKKKKKKKK....",
    "..KKDDBBBBDKKKKDDDKK...",
    "..KKKDDDBBBBBBBBDDKKK..",
    "...KKKDDDBBBBBBDDDDKKK.",
    "....KKKDDDDBBDDDDDDKKKK",
    ".....KKKKDDDDDDDDDDDKK.",
    "......KKKDDDDDDDDDDDKK.",
    ".....KKDDBDDDDDDDDKKK..",
    "....KKDDBDKKDDDDKKKKK..",
    "...KKDBBKKKKKKKKKKKK...",
    "...KKBDKKKKKKKKKKKKK...",
    "..KKDKKKKKKK..KKKKK....",
    ".KKKKKKKKK......KK.....",
    "..KKKKKK..............."
  ] };

  const tail4 = { x: -1, y: 14, rows: [
    "......KK...............",
    "...KKKKKKK.............",
    ".KKBBDDDKKKK...KKK.....",
    "KKDDAABBDKKKKKKKKKK....",
    ".KKDDBAABDKKKKKKDDKK...",
    "..KKDDBBBBDKKBBBDDKKK..",
    "..KKKDDDBBBBBBBDDDDKKK.",
    "...KKKDDDBBBBDDDDDDKKKK",
    "....KKKDDDDDDDDDDDDDKK.",
    ".....KKKKDDDDDDDDDDDKK.",
    "......KKKDDDDDDDDDKKK..",
    ".....KKDDBDDDDDDKKKKK..",
    "....KKDDBDKKKKKKKKKK...",
    "...KKDBBKKKKKKKKKKKK...",
    "...KKBDKKKKK..KKKKK....",
    "..KKDKKKKK......KK.....",
    "..KKKKKKK..............",
    ".KKKKKK................",
    "..KKK.................."
  ] };

  const tail5 = { x: -1, y: 15, rows: [
    "......KK...............",
    "...KKKKKKK......KK.....",
    ".KKKKDDDKKKK..KKKKK....",
    "KKDBBBBBDKKKKKKKDDKK...",
    ".KKDAAAABBDKKBBBDDKKK..",
    ".KKKDDBBBBBBBBBDDDDKKK.",
    "..KKKDDBBBBBBBDDDDDKKKK",
    "..KKKKDDDBBBBDDDDDDDKK.",
    "...KKKKKDDDDDDDDDDDDKK.",
    "....KKKKKDDDDDDDDDKKK..",
    "......KKDDDDDDDDKKKKK..",
    "......KDDBKKKKKKKKKK...",
    ".....KDDBKKKKKKKKKKK...",
    "....KKDBKKKKKKKKKKK....",
    "...KKDBKKKKK...KKK.....",
    "...KKBKKKK.............",
    "..KKDKKKK..............",
    ".KKKKKK................",
    "..KKK.................."
  ] };

  const tail6 = { x: -1, y: 16, rows: [
    ".......KK.......KK.....",
    ".....KKKKKK...KKKKK....",
    "...KKKDDKKKKKKKKKDKK...",
    ".KKBBBBBDKKKKKBBDDKKK..",
    "KKDDAAAABBDKBBBDDDDKKK.",
    ".KKDDDBBBBBBBBDDDDDKKKK",
    "..KKDDDDBBBBBDDDDDDDKK.",
    "..KKKKDDDDDDDDDDDDDDKK.",
    "...KKKKKDDDDDDDDDDDKK..",
    "....KKKKKDDDDDDDDKKKK..",
    "......KKDBDDDDDKKKKK...",
    "......KDBDKKKKKKKKKK...",
    ".....KDBDKKKKKKKKKK....",
    "....KKDBKKKK...KKK.....",
    "...KKDBKKKK............",
    "...KKBKKKK.............",
    "..KKDKKK...............",
    "..KKKKK................",
    ".KKKKK.................",
    "..KK..................."
  ] };

  const body = { x: 10, y: 0, rows: [
    "........KKKKK..............................",
    ".......KKDKKKK.............................",
    ".......KKKDDKKK............................",
    "........KKDBDDKK...........................",
    "........KKKBBDDKK..........................",
    ".........KKDBBDKKK.........................",
    ".........KKKBBBDKKK........................",
    "..........KKBBBBDKKK.......................",
    "..........KKBBBBDDKK.......................",
    "..........KKBBBBBDKKK......................",
    "..........KKBBBBBDDKKKKKKKKKK..............",
    "..........KKBBBBBBDKKKKKKKKKKKKKK..........",
    ".........KKKDBBBBBDDKKKKDDDDDKKKKKK........",
    ".........KKKDDBBBDDDDDDDDBBBBBDKKKKK.......",
    ".........KKKDDDBDDDDBBBSSSCCCCSBDKKKK......",
    ".......KKKDDDBBBBBBBDDBSSSSSSSSBBBDKKK.....",
    "......KKDDDBBBBBBBBDDDDDBBBBBBBBBBBDKKK....",
    "....KKKDDBBBBBBBBDDDDCCCDDBBBBBBBBBDDKKK...",
    "..KKKDDBBBBBBBBDDDDDCCWWCCCDDDDBBBBBDDKKK..",
    ".KKDDBBBBBBBBDDDDDCCWWWWWWWCDDDDDDDDDDDKK..",
    "KKDDBBBBBBBDDDDDDCWWWWWWWWCCDDKKKDDDDDDDKK.",
    "KKDDDBBBBDDDDDDDDCWWWWWWWCCDDKKWWKDDDDDDKK.",
    "KKKDDDBDDDDSCDDDDDWWWWWWCCDDDKKWWKDDDDDDDKK",
    "KKKDDDDDDDSSCCCSDDCCCCCCDDDDDKSSSKDDDDDDDKK",
    "KKSSSSDDDDSSCCCCSSDDDDDDDDDDDDKKKDDDDDDSKKK",
    "KKKSCCCCSSSCCCWCCSSDDDDDDDDDDDDDDDDDDSKKSKK",
    ".KKKSCCCCCCCCCCWWCCSSDDDDDDDDDDDKKKKKKWCSK.",
    "...KKSSCCCCCCCCCWWWCSSSKKKKKSSSSSCWWWWCCSK.",
    ".....KKSSCCCCCCCCWWWWWWWWWWWWWWWWWWWWWCCSK.",
    "......KKSSSCCCCCCCCWWWWWWWWWWWWWWWWWWCSSK..",
    ".......KKKSSSCCCCCCCWWWWWWWWWWWWWWCSSSKK...",
    ".........KKKSSSCCCCCCWWWWWWWWWCCSSSSKK.....",
    "..........KKKKKSSSSSSCCCCCCCSSSSSSKKK......",
    "............KKKKKKKKSSSSSSSSSKKKKKK........",
    "..............KKKKKKKKKKKKKKKKKK...........",
    ".................KKKKKKKKKKK..............."
  ] };

  const fin = { x: 22, y: 25, rows: [
    ".......KKKKKKK.",
    "......KKKKKKKKK",
    "......KKDDKKKKK",
    ".....KKDDDDDDKK",
    ".....KKDDDDDDKK",
    "....KKDDBBDDKK.",
    "....KKDBBBDDKK.",
    "...KKDDBBDDDKK.",
    "...KKDBBBDDKKK.",
    "..KKDBBBDDDKK..",
    "..KKDBBDDDKK...",
    ".KKDBBBDDKKK...",
    ".KKDBBDKKKK....",
    "KKDDDDKKKK.....",
    ".KKKKKKKK......",
    "..KKKKK........",
    "...KK.........."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const bob = Math.round(Math.sin(a - 1) * .8);
    paint([tail0, tail1, tail2, tail3, tail4, tail5, tail6][Math.round(3 * Math.sin(a - .37)) + 3], 0, bob);
    paint(body, 0, bob);
    bend(fin, (j, y) => (y - 27) * Math.cos(a) * .22, bob);
    return canvas;
  };
})();
return orca_16bit;
},
function(){
const sealion_16bit = (() => {
  // アシカ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", S: "#90849c", W: "#fffef8", j: "#3f2227",
    H: "#5d322a", J: "#874831", O: "#ae6944", T: "#de9860",
    I: "#ffd391", F: "#fff0c6"
  };

  const tail = { x: -1, y: 27, rows: [
    "...KK...................",
    ".KKjjKK.................",
    "KjjjHjjKK......KKKKK....",
    "KjjjHHHjjKKKKKKjjjjjK...",
    ".KjHHHHHjjjjjjjjjjjjK...",
    ".KjHHHHHHjjjjjjjjHHjjK..",
    ".KjjHHHHHHHjjHHHHHHjjK..",
    "..KjjHHHHHHHHHHHHHHjjK..",
    "...KjjHHHHHHHHHHHHHHjjK.",
    "....KKjjHHHHHHHHHHHHjjK.",
    "....KKjjjHHHHHHHHHHHjjK.",
    "..KKjjjHHJJJHHHHHHHHjjjK",
    ".KjjjHJOOJJJHHHHHHjjjjjK",
    ".KjHJOOJJJHHHHjjjjjjKKK.",
    "KjjjJJJHHHjjjjjjKKKK....",
    "KjjjjjjjjjjjjjKK........",
    ".KKKKjjjjjjKKK..........",
    ".....KKKKKK............."
  ] };

  const body = { x: 9, y: 10, rows: [
    "................KKKKKKKKKKKKK.........",
    "...............KKKKKKKKKKKKKKKKKKK....",
    "...............KKjjjjjjjjKKHKKKKKKK...",
    "...............KKjjjjjjjjHHHjjjjjKK...",
    "...............KKjjjjjjjHHHJHjjjjKK...",
    "...............KKjjjjjHHHJJJHjjjjKK...",
    "...............KKjjjHHHJJJJJHjjjKKK...",
    "...............KKjjHHJJJJJJJOTjjKK....",
    "...............KKjjJJJJJOOOOTTjjKK....",
    "...............KKjJJJJOOOOTTTOjjKK....",
    "...............KKjJJJJOOOTTTTHjjKK....",
    "...............KKJJJJOOOOTTTTHHjKK....",
    "..............KKKJJJJOOOTTTTTHHKKK....",
    ".............KKKJJJJJOOOTTTTOHjKK.....",
    ".............KKjJJJJJOOOTTTTHHjKK.....",
    "............KKKJOJJJOOOOTTTOHjKKK.....",
    "..........KKKKjOOJJJOOOTTTOHHjKK......",
    "........KKKKKOOOOJJJOOOTTTHHjKKK......",
    "......KKKKKjOOOOJHHJOOOTTOHjjKK.......",
    "....KKKKKjHOOOOHHHHHOOTTOHHjKKK.......",
    "...KKKKjHOOIOHHHJJHHHHTOHHjjKK........",
    "..KKKjHOOIIOOHHJJJJJJHHOHHjKKK........",
    "..KKHOOIIOOOHHHOOJJJHHOHHHjKK.........",
    ".KKKOOOOOOOJHHOOOJJJHHOHHHjKK.........",
    ".KKjHHOOOJJJHJTOJJJHHOHHHjjKKK........",
    ".KKHHHJJJJJJHTOOJJHHHOHHHjjKKKK.......",
    "KKKHHHJJJJJHJTOJJHHHJHHHHjjjjKKKK.....",
    "KKjHHHHHJJJHTOOJJHHJJHHHHHHjjjKKKK....",
    "KKjjjHHHHHHTOOJJHHHHHHHHHHHHjjjjKKKK..",
    "KKKjjjjHHHJOOOJHHHjjjHHHHHHHHHjjjKKKK.",
    ".KKKKjjjjHJOOJHHjjjjjjHHHHHHHHHjjjjKKK",
    "..KKKKKjHJOOOHHKKKKKKjjHHHHHHHHHHjjjKK",
    "....KKKHHJOOHHHHKKKKKKjjjHHHHHHHHHjjKK",
    ".....KKHHJJJJHHHKKK.KKKKjjHHHHjjjjjjKK",
    ".....KKHHJJJJJHHHKK..KKKKjjjjjjjjjjjKK",
    ".....KKHHHHJJJHHHKKK...KKKKKKKKKKKKKKK",
    ".....KKHHHHHHJJHHHKK....KKKKKKKKKKKKK.",
    ".....KKKKHHHHHHHHKKK..................",
    "......KKKKKKKHHKKKK...................",
    "........KKKKKKKKKK....................",
    "............KKKK......................"
  ] };

  const head = { x: 21, y: -1, rows: [
    ".............KKK...............",
    ".........KKKKHHHKK.............",
    ".......KKHHHHHHHHHKKK..........",
    "......KHHHJJJOOOJJJHHKK........",
    ".....KHHHJOTTTTTTTOJHHHK.......",
    "....KHHJOOTTTIITTTTOOJHHK......",
    "....KHJOOTTIIIITTTTOOOJHK......",
    "...KHJJOTIIIIITTOOOOOOOJHK.....",
    "..KHHJOTTIIIOOOOOOOOOOOJHK.....",
    "..KHJOTTTTTOOOOOOOOOOOOOHHKKK..",
    "..KHJHOTTOOOOOOOOOOOOOOJJSSSKK.",
    ".KHOOJHOOOOOOOOOOOOOOIIIKSSSKKK",
    ".KJOOJJOOOOOOOOOOOTTIIIIKKKKKKK",
    "KHJOOJJHJJOOOOOOOTTIIIIIIKKKKHK",
    "KHJJJJJHJJJJOOOOTTIIIHIIIIKIIHK",
    "KHHJJJHHJJJJJJOOTIIHIIIIIKIIIK.",
    ".KHHJHHJJJJJJJOOTTTIIIIIKKITTK.",
    ".KHHHHHJJJJJJJOOOTTTTKKKITTTOK.",
    "..KHHHHJJJJJJJJOOOTTTTTTTTTOK..",
    "...KKHHHJJJJJJJJOOOOOTTTOOOK...",
    "....KHHHHHHJJJJJJOOOOOOOOOK....",
    ".....KHHHHHHHHHHHHHOOOOOKK.....",
    "......KKHHHHHHHHKKKKKKKK.......",
    "........KKKHHHKK...............",
    "...........KKK................."
  ] };

  const eye = { x: 34, y: 8, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };

  const closed = { x: 34, y: 11, rows: [
    "..KK..",
    "KKKKKK",
    "KKK..."
  ] };

  const whiskers = { x: 34, y: 14, rows: [
    ".......FFFFFF......",
    "....II.......FFFFFF",
    "..II....II.........",
    "II........II.......",
    "............III....",
    "...............II.."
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
    const t = frame % 64;
    paint(tail);
    paint(body);
    const lift = pulse(t, 8, 20, 27, 43);
    const dy = -Math.round(3 * lift);
    const skew = (j, y) => (11 - y) * .19 * lift;
    bend(head, skew, dy);
    bend(t >= 33 && t <= 35 ? closed : eye, skew, dy);
    bend(whiskers, skew, dy + Math.round(Math.sin(t * Math.PI / 8)));
    return canvas;
  };
})();
return sealion_16bit;
},
function(){
const manatee_16bit = (() => {
  // マナティー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#585775", S: "#8d889d",
    A: "#bbbed0", C: "#e4e4ef", W: "#fffef9"
  };

  const fluke0 = { x: -1, y: 10, rows: [
    "....KKK................",
    "...KDDDKKK.............",
    "..KDBBDDDDK............",
    ".KDBBSSBBDDK...........",
    "KDDBSSSAASDDK..........",
    "KDBBSSAAASSDK..........",
    "KDBSSAAASSSSDK.........",
    "KDBSAAASSSSSSDKK.......",
    "KDBSAASSBSSSSSSDKK.....",
    "KDBBSSBSSBBSSSSSDDKK...",
    "KDBBSSSBSSSBBSSSSBDDK..",
    "KDBBSSSSBSSSSBSSSSBBDK.",
    ".KDBSSSSSBSSSSSSSSBBBK.",
    ".KDDBSSSSSBSSSSSSBBBBK.",
    "..KDBBBSSSSSSSSSSBBBBK.",
    "...KDBBBBBBSSSSSBBBBBDK",
    "...KDDBBBBBBBBBBBBBBBDK",
    "....KDDDBBBBBBBBDDDDDDK",
    ".....KDDDDDBBBDDDDDDDDK",
    "......KKDDDDDDDKKKKKKK.",
    "........KKDDDKK........",
    "..........KKK.........."
  ] };

  const fluke1 = { x: -1, y: 11, rows: [
    "....KKK................",
    "...KDDDKKK.............",
    "..KDBBDDDDK............",
    ".KDBBSSBBDDK...........",
    "KDDBSSSAASDDK..........",
    "KDBBSSAAASSDK..........",
    "KDBSSAAASSSSSKK........",
    "KDBSAAASSSSSSSDKK......",
    "KDBSAASSBSSSSSSDDKK....",
    "KDBBSSBSSBBSSSSSSDDKK..",
    "KDBBSSSBSSSBBSSSSSBDDK.",
    "KDBBSSSSBSSSSBSSSSBBBK.",
    ".KDBSSSSSBSSSSSSSBBBBK.",
    ".KDDBSSSSSBSSSSSSBBBBK.",
    "..KDBBBSSSSSSSSSBBBBBDK",
    "...KDBBBBBBBBBBBBBBBBDK",
    "...KDDBBBBBBBBBBDDDDDDK",
    "....KDDDDBBBBBDDDDDDDDK",
    ".....KKDDDDDDDDKKKKKKK.",
    ".......KKKDDDKK........",
    "..........KKK.........."
  ] };

  const fluke2 = { x: -1, y: 12, rows: [
    "....KKKKKK.............",
    "...KDDDDDDK............",
    "..KDBBBBBDDK...........",
    "..KDBSSSSSDDK..........",
    ".KDBBSSAASSDK..........",
    "KDDBSSAAASSSSKK........",
    "KDBBSAAASSSSSSDKK......",
    "KDBSAAASBSSSSSSDDKK....",
    "KDBSAASSSBBSSSSSSDDKK..",
    "KDBSSSBSSSSBBSSSSSBDDK.",
    "KDBBSSSBSSSSSBSSSSBBBK.",
    "KDBBSSSSBBSSSSSSSBBBBK.",
    "KDBBSSSSSSBSSSSSSBBBBK.",
    ".KDBBSSSSSSSSSSSBBBBBDK",
    "..KDBBBSSSSSBBBBBBBBBDK",
    "..KDDBBBBBBBBBBBDDDDDDK",
    "...KDDBBBBBBBBBDDDDDDDK",
    "....KDDDDBBBBDDKKKKKKK.",
    ".....KKDDDDDDDK........",
    ".......KKKDDKK.........",
    "..........KK..........."
  ] };

  const fluke3 = { x: -1, y: 13, rows: [
    "....KKKKKK.............",
    "...KDDDDDDK............",
    "..KDBBBBBDDK...........",
    "..KDBSSSSSDDK..........",
    ".KDBBSSAASSSDKK........",
    "KDDBSSAAASSSSDDKK......",
    "KDBBSAAASSSSSSSDDKK....",
    "KDBSAAASBBSSSSSSSDDKK..",
    "KDBSAASSSSBBSSSSSSBDDK.",
    "KDBSSSBSSSSSBBSSSSBBBK.",
    "KDBBSSSBSSSSSSSSSBBBBK.",
    "KDBBSSSSBBSSSSSSSBBBBK.",
    "KDBBSSSSSSBSSSSSBBBBBDK",
    ".KDBBSSSSSSSSSBBBBBBBDK",
    "..KDBBBSSSBBBBBBDDDDDDK",
    "..KDDBBBBBBBBBBDDDDDDDK",
    "...KDDBBBBBBBDDKKKKKKK.",
    "....KDDDDDDDDDK........",
    ".....KKKDDDDKK.........",
    "........KKKK..........."
  ] };

  const fluke4 = { x: -1, y: 14, rows: [
    "....KKKKKK.............",
    "...KDDDDDDK............",
    "..KDBBBBBDDKK..........",
    "..KDBSSSSSBDDKK........",
    ".KDBBSSAASSSBDDKK......",
    "KDDBSSAAASSSSSBDDKK....",
    "KDBBSAAASSSSSSSSBDDKK..",
    "KDBSAAASBBBSSSSSSSBDDK.",
    "KDBSAASSSSSBBBSSSSBBBK.",
    "KDBSSSBSSSSSSSSSSBBBBK.",
    "KDBBSSSBSSSSSSSSSBBBBK.",
    "KDBBSSSSBBSSSSSSBBBBBDK",
    "KDBBSSSSSSBSSSBBBBBBBDK",
    ".KDBBSSSSSSSBBBBDDDDDDK",
    "..KDBBBSSBBBBBBDDDDDDDK",
    "..KDDBBBBBBBBDDKKKKKKK.",
    "...KDDBBBBDDDDK........",
    "....KDDDDDDDKK.........",
    ".....KKKKKKK..........."
  ] };

  const fluke5 = { x: -1, y: 14, rows: [
    ".......KKK.............",
    "....KKKDDDK............",
    "...KDDDBBDDKK..........",
    "..KDBBBBSSBDDKK........",
    "..KDBSSSSSSSBDDKK......",
    ".KDBBSSAASSSSSBDDKK....",
    ".KDBSSAAASSSSSSSBDDKK..",
    "KDBBSAAABBBSSSSSSSBDDK.",
    "KDBSAAASSSSBBBSSSSBBBK.",
    "KDBSAASSSSSSSSSSSBBBBK.",
    "KDBSSSBSSSSSSSSSSBBBBK.",
    "KDBBSSSBBSSSSSSSBBBBBDK",
    "KDBBSSSSSBBSSSSBBBBBBDK",
    "KDBBSSSSSSSSSBBBDDDDDDK",
    "KDBBBSSSSSSBBBBDDDDDDDK",
    ".KDBBBBSSBBBBBDKKKKKKK.",
    "..KDBBBBBBBBBDK........",
    "...KDDBBBBDDDK.........",
    "....KDDDDDDDK..........",
    ".....KKKKKKK..........."
  ] };

  const fluke6 = { x: -1, y: 15, rows: [
    ".......KKK.............",
    "....KKKDDDK............",
    "...KDDDBBDDKK..........",
    "..KDBBBBSSSDDKK........",
    "..KDBSSSSSSSSDDKKKK....",
    ".KDBBSSAASSSSSSSDDDKK..",
    ".KDBSSAAASSSSSSSSSBDDK.",
    "KDBBSAAABBBSSSSSSSBBBK.",
    "KDBSAAASSSSBBBSSSBBBBK.",
    "KDBSAASSSSSSSSSSSBBBBK.",
    "KDBSSSBSSSSSSSSSBBBBBDK",
    "KDBBSSSBBSSSSSSBBBBBBDK",
    "KDBBSSSSSBBSSBBBDDDDDDK",
    "KDBBSSSSSSSSBBBDDDDDDDK",
    "KDBBBSSSSSBBBBDKKKKKKK.",
    ".KDBBBBSBBBBBDK........",
    "..KDBBBBBBBDDK.........",
    "...KDDBBDDDDK..........",
    "....KDDDDKKK...........",
    ".....KKKK.............."
  ] };

  const body = { x: 9, y: 2, rows: [
    ".....................KKKKKK..................",
    ".................KKKKKKKKKKKKKK..............",
    ".............KKKKKKKKKDDDDKKKKKKKK...........",
    "...........KKKKKKKDDSSSSSSBBDDKKKKK..........",
    ".........KKKKKDDDBSSSSSSSSSSSSSDDKKK.........",
    "........KKKKDDDBSSSSAAAAAAAAAASSBDKKKK.......",
    ".......KKKDDDBSSSAAAACCCCCAAAAAASBBKKKK......",
    ".....KKKKDDBSSAAAACCAAAAAAAAAAAAASSBDKKK.....",
    "....KKKKDBSSAAAACCCCAAAAAAAAAAAAAAASDDKKK....",
    "...KKKDDSSSAAACCCCCAAAAAASSSSSSAAAAASDDKK....",
    "...KKDDSSSAACCCCCAAAASSSSSSSSSSSSSSSSBDKKK...",
    "..KKKDDSSAAACCCAAASSSSSSSSSSSSSSSSSSSBDDKK...",
    "..KKDDSSSAAAAAAASSSSSSSSSSSSSSSSCCCABBBDKK...",
    ".KKKDDSSAAAAAAASSSBBSSSSSSSSSCCCCCCCCCADKK...",
    ".KKDDSSAAAAAAASSSSBBSSSSSSSSCCCCCCDCCCCDKKK..",
    "KKKDSSAAAAAASSSSSSSSSSSSSSSCCCCCCDDDCCDDDKKK.",
    "KKDDSSSSSSSSSSSBBSSSSSSSSSSCCCCCCCDCCCCDABKK.",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSCCCCCCCSSCCCCAAKKK",
    "KKDSSSSSSBSSSSSSSSSSSSSSSSBACCCCSSSSBSCAAABKK",
    "KKKSSSSSSBSSSSSSSSSSSSSSSSBAACSDDSSSBSSSAABKK",
    ".KKDSSSSSBSSSSSSSSSSSSSSSSBBAASSSSSSBSSDABBKK",
    ".KKDSSSSSBSSSSSSSSSSSSSSSSSBAAASSDSSBSSAABKKK",
    ".KKDSSSSSSSSSSSSSSSSSSSSSAABBAASSSSSBSSABBKK.",
    ".KKDDSSSSSSSSSSSSSSSSSSSAAAABBAASSSSSSABBKKK.",
    ".KKKDBBSSAASSSSSSSSSSSAAAAAAABBBBASSBBBBKKK..",
    "..KKDDBBBSAAAASSSSAAAAAAAAAAAABBBBBBBBBKKK...",
    "..KKDDBBBBBSAAAAAAAAAAAAAAAAAAAABBBBBKKKK....",
    "..KKKDDDBBBBBAAAAAAAAAAAAAAAAAABBBDDKKKK.....",
    "...KKKKDDDBBBBAAAAAAAAAAAAAAABBBDDDKKK.......",
    "....KKKKKDDDBBBBAAAAAAAAAAABBBDDDDKKK........",
    "......KKKKKDDDBBBBBBBBBBBBBDDDDDKKKK.........",
    "........KKKKKDDDDDDDDDDDDDDDDDKKKKK..........",
    "..........KKKKKDDDDDDDDDDDDKKKKKK............",
    "............KKKKKKKKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKK................."
  ] };

  const eye = { x: 35, y: 12, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KBBBK",
    ".KKK."
  ] };

  const flipper = { x: 22, y: 20, rows: [
    ".......KKK.....",
    "......KDDDKKK..",
    ".....KDSSBDDDK.",
    ".....KDSAASBDK.",
    "....KDSAAASBDK.",
    "....KDSAASSBDDK",
    "...KDSAAASBBDDK",
    "...KDAAASSBBDDK",
    "..KDSAASSSBBDDK",
    "..KDSSSSSBBDDK.",
    ".KDSSSSSBBBDDK.",
    ".KDSSSSBBBDDK..",
    ".KDBSSBBBDDDK..",
    "KDBBSBBBDDDK...",
    "KDBBBCCBDDDK...",
    "KDDDBBBDDDK....",
    ".KDDDDDDKK.....",
    "..KKDDKK.......",
    "....KK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const rise = Math.round(1.3 * Math.cos(a));
    paint([fluke0, fluke1, fluke2, fluke3, fluke4, fluke5, fluke6][Math.round(3 * Math.sin(a - .49)) + 3], 0, rise);
    paint(body, 0, rise);
    if (t === 42 || t === 43) span(35, 15 + rise, 5, "K");
    else paint(eye, 0, rise);
    bend(flipper, (j, y) => Math.sin(a + .4) * (y - 21) * .31, rise + Math.round(1.25 * Math.cos(a)));
    return canvas;
  };
})();
return manatee_16bit;
},
function(){
const sunfish_16bit = (() => {
  // マンボウ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#41446d", S: "#697fa9",
    A: "#a6ccef", C: "#dcf5fc", W: "#fffef9", b: "#2a56ae"
  };

  const upper0 = { x: 9, y: -1, rows: [
    "....K...............",
    "...KDK..............",
    "..KDDBK.............",
    ".KDBBBBKK...........",
    ".KDBSBBBDK..........",
    ".KDBASBBDDK.........",
    ".KDBASSBBDDK........",
    ".KDBSASSBBDK........",
    ".KDDSASSBBDDK.......",
    "..KDSASSSBBDK.......",
    "..KDBASSSSBDDK......",
    "..KDBSASSSBBDK......",
    "..KDBSASSSSBDDK.....",
    "..KDBSASSSSBBDK.....",
    "..KBBSSSSSSBBDDK....",
    "..KBBSSSSSSBBBDK....",
    ".KBBBSSSSSSSBBDDK...",
    ".KBBBBBBSSSSDDDDDK..",
    "KBBBBDDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const upper1 = { x: 8, y: -1, rows: [
    ".......K............",
    ".....KKDK...........",
    "....KDDBDK..........",
    "...KDBBBBDK.........",
    "...KDBSBBBK.........",
    "...KDBASBBDK........",
    "...KDBASBBBDK.......",
    "...KDBSASBBBK.......",
    "...KDBSASSBBDK......",
    "...KDBSASSBBBK......",
    "...KDBSASSSBBDK.....",
    "...KDBSSASSBBDK.....",
    "...KDBSSASSSBBDK....",
    "...KDBSSASSSBBDK....",
    "...KBBSSSSSSBBDDK...",
    "..KDBBSSSSSSBBBDK...",
    "..KBBBSSSSSSSBBDDK..",
    ".KDBBBBBBSSSSDDDDDK.",
    ".KBBBBDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const upper2 = { x: 8, y: -1, rows: [
    "........K...........",
    "......KKDK..........",
    ".....KDDBDK.........",
    "....KDBBBBDK........",
    "....KDBSBBDK........",
    "....KDBASBBDK.......",
    "....KDBASBBDDK......",
    "....KDBASSBBDK......",
    "....KDBASSSBDDK.....",
    "...KDDBSASSBBDK.....",
    "...KDDBSASSSBDK.....",
    "...KDDSSASSSBDDK....",
    "...KDDSSASSSBBDK....",
    "...KDBSSASSSBBDK....",
    "...KDBSSSSSSSBDDK...",
    "..KDBBSSSSSSSBBDK...",
    "..KBBBSSSSSSSBBDDK..",
    ".KDBBBBBBSSSSDDDDDK.",
    ".KBBBBDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const upper3 = { x: 8, y: -1, rows: [
    ".........K..........",
    ".......KKDK.........",
    "......KDDBDK........",
    ".....KDBBBBDK.......",
    ".....KDBSBBDK.......",
    ".....KDBASBBDK......",
    "....KDDBASBBDDK.....",
    "....KDDBASSBBDK.....",
    "....KDBSASSBBDK.....",
    "....KDBSASSSBDDK....",
    "....KDBSASSSBBDK....",
    "....KDBSASSSBBDK....",
    "...KDDBSASSSBBDK....",
    "...KDBBSASSSBBDDK...",
    "...KDBSSSSSSSBBDK...",
    "..KDBBSSSSSSSBBDK...",
    "..KBBBSSSSSSSBBDDK..",
    ".KDBBBBBBSSSSDDDDDK.",
    ".KBBBBDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const upper4 = { x: 8, y: -1, rows: [
    "..........K.........",
    "........KKDK........",
    ".......KDDBDK.......",
    "......KDBBBBDK......",
    "......KDBSBBDK......",
    ".....KDDBABBBDK.....",
    ".....KDBBASBBDDK....",
    ".....KDBSASBBBDK....",
    ".....KDBSASBBBDK....",
    "....KDDBSASSBBDK....",
    "....KDBBASSSBBDK....",
    "....KDBSASSSBBDDK...",
    "....KDBSASSSBBBDK...",
    "...KDBBSASSSBBBDK...",
    "...KDBBSSSSSSBBDK...",
    "..KDBBSSSSSSSBBDK...",
    "..KBBBSSSSSSSBBDDK..",
    ".KDBBBBBBSSSSDDDDDK.",
    ".KBBBBDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const upper5 = { x: 8, y: -1, rows: [
    "...........K........",
    ".........KKDK.......",
    "........KDDBDK......",
    ".......KDBBBDDK.....",
    ".......KDBSBBDK.....",
    "......KDDBABBDDK....",
    "......KDBSASBBDDK...",
    "......KDBSASBBDDK...",
    ".....KDDBASSBBDDK...",
    ".....KDDSASSSBDDK...",
    "....KDDBSASSSBDDK...",
    "....KDDBSASSSBDDK...",
    "....KDDSASSSSBBDK...",
    "...KDDBSASSSSBBDK...",
    "...KDBBSSSSSSBBDK...",
    "..KDDBSSSSSSSBBDK...",
    "..KDBBSSSSSSSBBDDK..",
    ".KDBBBBBBSSSSDDDDDK.",
    ".KBBBBDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const upper6 = { x: 7, y: -1, rows: [
    "..............K.....",
    "............KKDK....",
    "..........KKDBDK....",
    ".........KDBBBDDK...",
    ".........KDBSBBDK...",
    "........KDBBABBDDK..",
    "........KDBSABBBDK..",
    ".......KDDBSASBBDK..",
    ".......KDBSASSBBDK..",
    "......KDDBSASSBBDK..",
    "......KDDBSASSBBDK..",
    ".....KDDBSSASSBBDK..",
    ".....KDDBSASSSBBDK..",
    "....KDDBSSASSSBBDK..",
    "....KDBBSSSSSSBBDK..",
    "...KDDBSSSSSSSBBDK..",
    "..KDDBBSSSSSSSBBDDK.",
    "..KDBBBBBBSSSSDDDDK.",
    ".KDBBBBDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKK."
  ] };

  const lower0 = { x: 7, y: 31, rows: [
    "...KKKKKKK........",
    "..KDDDDDDDKKKKKKK.",
    "..KDDDDDDDDDDDDDDK",
    "..KDDBBBBBDDDDDDK.",
    "..KDDBBBBBBBBBBDK.",
    "..KDDBBBBBBBBBDK..",
    "...KDBBBSSBBBBDK..",
    "...KDDBBSSBBBDK...",
    "...KDDBSSSBBBDK...",
    "...KDDBSSBBBDK....",
    "...KDDBSSBBBDK....",
    "...KDDSSSBBDK.....",
    "...KDBSSBBBK......",
    "..KDDSSSBBK.......",
    "..KDBSSBBK........",
    "..KDBSSDDK........",
    ".KDBBBDDK.........",
    ".KDBBDDK..........",
    "KDBDDDK...........",
    "KDDDDK............",
    ".KKKK............."
  ] };

  const lower1 = { x: 8, y: 31, rows: [
    "..KKKKKKK........",
    ".KDDDDDDDKKKKKKK.",
    ".KDDDDDDDDDDDDDDK",
    ".KDDBBBBBDDDDDDDK",
    "..KDBBBBBBBBBBDK.",
    "..KDDBBBBBBBBDDK.",
    "..KDDBBBSSBBBDK..",
    "..KDDBBBSSBBDDK..",
    "..KDDBBSSSBBDK...",
    "...KDDBSSBBDDK...",
    "...KDDBSSBBDK....",
    "...KDDSSSBDDK....",
    "...KDBSSBBDK.....",
    "..KDDSSSBDK......",
    "..KDDSSBDK.......",
    "..KDBSSDDK.......",
    ".KDDBBDDK........",
    ".KDBBDDK.........",
    "KDDBDDK..........",
    "KDDDDK...........",
    ".KKKK............"
  ] };

  const lower2 = { x: 9, y: 31, rows: [
    ".KKKKKKK........",
    "KDDDDDDDKKKKKKK.",
    "KDDDDDDDDDDDDDDK",
    "KDDBBBBBDDDDDDDK",
    ".KDBBBBBBBBBBDK.",
    ".KDDBBBBBBBBBDK.",
    ".KDDBBBSSBBBDK..",
    ".KDDBBBSSBBBDK..",
    ".KDDBBBSSBBDK...",
    "..KDDBSSSBBDK...",
    "..KDDBSSBBDK....",
    "..KDDBSSBBDK....",
    "..KDDBSSBDK.....",
    "..KDBSSSBDK.....",
    "..KDBSSBDK......",
    "..KDBSSDDK......",
    ".KDDBBDDK.......",
    ".KDBBDDK........",
    ".KDBDDDK........",
    ".KDDDDK.........",
    "..KKKK.........."
  ] };

  const lower3 = { x: 9, y: 31, rows: [
    ".KKKKKKK........",
    "KDDDDDDDKKKKKKK.",
    "KDDDDDDDDDDDDDDK",
    ".KDBBBBBDDDDDDDK",
    ".KDBBBBBBBBBBDK.",
    ".KDDBBBBBBBBBDK.",
    "..KDBBBSSBBBDDK.",
    "..KDDBBSSBBBDK..",
    "..KDDBBSSBBBDK..",
    "..KDDDBSSBBDDK..",
    "...KDDBSSBBDK...",
    "...KDDSSSBBDK...",
    "...KDDSSBBDK....",
    "...KDBSSBBDK....",
    "...KDBSSBDK.....",
    "...KDBSSDDK.....",
    "..KDDBBDDK......",
    "..KDBBDDK.......",
    "..KDBDDDK.......",
    "..KDDDDK........",
    "...KKKK........."
  ] };

  const lower4 = { x: 9, y: 31, rows: [
    ".KKKKKKK........",
    "KDDDDDDDKKKKKKK.",
    "KDDDDDDDDDDDDDDK",
    ".KDBBBBBDDDDDDDK",
    ".KDDBBBBBBBBBDDK",
    "..KDBBBBBBBBBDK.",
    "..KDDBBSSBBBBDK.",
    "..KDDBBSSBBBDDK.",
    "...KDDBSSBBBDDK.",
    "...KDDBSSBBBDK..",
    "....KDDSSBBBDK..",
    "....KDDSSBBDDK..",
    "....KDDSSBBDK...",
    "....KDBSSBBDK...",
    "....KDBSSBDK....",
    "....KDBSSDDK....",
    "...KDDBBDDK.....",
    "...KDBBDDK......",
    "...KDBDDDK......",
    "...KDDDDK.......",
    "....KKKK........"
  ] };

  const lower5 = { x: 9, y: 31, rows: [
    ".KKKKKKK........",
    "KDDDDDDDKKKKKKK.",
    "KDDDDDDDDDDDDDDK",
    ".KDBBBBBDDDDDDDK",
    ".KDDBBBBBBBBBDDK",
    "..KDBBBBBBBBBDK.",
    "..KDDBBSSBBBBDK.",
    "..KDDBBSSBBBBDK.",
    "...KDDBSSBBBBDK.",
    "...KDDBSSBBBDK..",
    "....KDDSSSBBDK..",
    "....KDDBSSBBDK..",
    "....KDDBSSBBDK..",
    "....KDDBSSBBK...",
    "....KDDBSSBDK...",
    ".....KBBSSDDK...",
    ".....KBBBDDK....",
    ".....KBBDDDK....",
    ".....KBDDDK.....",
    ".....KDDDDK.....",
    "......KKKK......"
  ] };

  const lower6 = { x: 9, y: 31, rows: [
    ".KKKKKKK........",
    "KDDDDDDDKKKKKKK.",
    ".KDDDDDDDDDDDDDK",
    ".KDBBBBBDDDDDDDK",
    "..KDBBBBBBBBBDDK",
    "..KDBBBBBBBBBDDK",
    "...KDBBBSSBBBDDK",
    "...KDDBBSSBBBDK.",
    "....KDDBSSBBBDK.",
    "....KDDBSSBBDDK.",
    ".....KDDSSSBDDK.",
    ".....KDDBSSBDDK.",
    ".....KDDBSSBDDK.",
    ".....KDDBSSBDK..",
    ".....KDDBSSDDK..",
    "......KDBSSDDK..",
    "......KDBBDDK...",
    "......KDBBDDK...",
    "......KDBDDK....",
    "......KDDDDK....",
    ".......KKKK....."
  ] };

  const fish = { x: -2, y: 10, rows: [
    ".................KKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKK............",
    ".......KKKKK.KKKKKBBBBBBBBBBBKKKKK..........",
    ".....KKKKKKKKKKKBBDSSBBBBSSSSSBKKKKK........",
    "...KKKKKBBBKKKBBDSSBBBBBBBBBBSSSBKKKK.......",
    "..KKKKBBBBSBBBDSSBBBBBSSSSSSSBBBSBBKKK......",
    "..KKBBBBSSSSDSSSBBBBBSSSSSSSBBBBBBSBKKK.....",
    "..KKBBSSSSDDSSSBBBBBSSSSSSSBBBBBBBBSSKKK....",
    "..KKKBSSSSDDSSSBBBSAAASSSBBBBBBAAAAAASKKK...",
    "..KKKBBSSSDDSSBBBSSAAASBCCAAAAAKKKKAAASKKK..",
    "..KKBBBSSSSDSBBBSSSBBBBACCAAAAKKKWWKAASBKK..",
    ".KKKBSSBBSSDSBBBBBBBBAAAAAAAAAKKKWWKAAASKKK.",
    "KKKBSSSBBBBDSBBBCCCAAAAAAABAAAKKKKKKAAASBKK.",
    "KKBBSSSSBBBDSBBBCCCAAAAABBBAAAKKKKKKAAAASKKK",
    "KKBBSSSSSSBBSBBBAAAAAABSSSBBAAKbbbbKCAAASBKK",
    "KKBBSSSSSSSSSBBAAAASSSCCSSBBAAAKKKKCCCCASBKK",
    "KKBBSSSSSSBBSBAAAASCCCSSSSBBAAAAACCCCCCCCBKK",
    "KKBBBSSSBBBBSSSAAASSSSSSSSBAAAAACCCCCCCCCKKK",
    "KKKBBBBBBBBDSSSAASSSSSSSBBBAAACCCCCCWCCCBKK.",
    ".KKKKBBBBSSDSSCCAASSSAABBBAACCCCCCWWWWCCBKK.",
    "..KKKBBSSSSDSSSCCCCCAAABBCCCCCCWWWWWWWCSKKK.",
    "..KKBBSSSSSDDSSSCCSSSCCCCCCCWWWWWWWWWCSBKK..",
    "..KKBBSSSSDDDDSSAACCCCCCCWWWWWWWWWWCSBBKKK..",
    "..KKKBSSSBDDDDDSSAACCCCWWWWWWWWWWCCBBKKKK...",
    "...KKBBBBBBBDDDDSSSAACCCCCCCCCCCCBBBKKKK....",
    "...KKKBBBKKKBBDDDSSSSAACCCCCCSSBBBBKKK......",
    "....KKKKKKKKKKBBDDBSSSSAASSSSBBBBKKKK.......",
    ".....KKKKK.KKKKKBBBBBBBSSSBBBBBKKKKK........",
    ".............KKKKKKKKBBBBBBKKKKKKK..........",
    "...............KKKKKKKKKKKKKKKKK............",
    "....................KKKKKKKK................"
  ] };

  const jaw = { x: 35, y: 26, rows: [
    "..KKK..",
    ".KSSSK.",
    "KBAAABK",
    ".KBBBK.",
    "..KKK.."
  ] };

  const snout = { x: 35, y: 23, rows: [
    "..KKK..",
    ".KCWWK.",
    "KCCCCCK",
    ".KCCCK.",
    "..KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 8, 1, 1);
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    paint([upper0, upper1, upper2, upper3, upper4, upper5, upper6][Math.round(Math.sin(a)*3)+3]);
    paint([lower0, lower1, lower2, lower3, lower4, lower5, lower6][Math.round(Math.sin(a+.61)*3)+3]);
    paint(fish);
    const breath = pulse(t % 28, 3, 11, 15, 23);
    paint(jaw, 0, Math.round(1.5 * breath));
    paint(snout);
    return canvas;
  };
})();
return sunfish_16bit;
},
function(){
const swordfish_16bit = (() => {
  // カジキ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#4a537e", S: "#6888b9", C: "#dbf1ff",
    W: "#fffef9", a: "#153b84", b: "#0b61bb", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };

  const tail = { x: -1, y: 1, rows: [
    ".K...................",
    "KaKK.................",
    ".KaaKK...............",
    ".KabaaKK.............",
    "..KadaaaK............",
    "..KabdbaaK...........",
    "...KabdbaK...........",
    "...KaadbbaK..........",
    "....KabdbaK..........",
    "....KaabdbaK.........",
    ".....KabbbaK.........",
    ".....KaabbbaK........",
    "......KabbbaKKKK.....",
    "......KabbbbaaaaKKKK.",
    "......KaabbbaaaaaaaaK",
    "......KaabbbbbaaaaaaK",
    "......KaabbbbbbaaaaK.",
    "......KaabbbbbaaaaaK.",
    "......KaabbbaaaaaaK..",
    "......KabbaaKKKKKK...",
    ".....KaabcaaK........",
    ".....KaacaaK.........",
    "....KaacbaaK.........",
    "....KaacaaK..........",
    "...KaacbaK...........",
    "..KaacbaaK...........",
    "..KaaaaaK............",
    ".KaaaaaK.............",
    ".KaaaKK..............",
    "KaaKK................",
    ".KK.................."
  ] };

  const sail = { x: 13, y: -5, rows: [
    ".......K............",
    "......KaKK..........",
    "......KaaaKK........",
    "......KaabaaKK......",
    "......KaabbaaaK.....",
    ".......KabbbbaaK....",
    ".......KabbbbbaK....",
    ".......KabbbbbaaK...",
    ".......KabbcdbbaaK..",
    ".......KabbccdbaaK..",
    "......KaabbccdbbaaK.",
    "......KabbccccdbaaK.",
    "......KabbccccdbbaK.",
    ".....KabbbcccccbbaK.",
    ".....KabbbcccccbbaaK",
    "....KabbbccccccbbaaK",
    "...KaabbbccccccbaaaK",
    "..KaabbbbbbbbbbbaaaK",
    ".KaaaaaaaabbbbbbKKK.",
    "KaaaaaKKKKKKKKKK....",
    ".KKKKK.............."
  ] };

  const main = { x: 9, y: 8, rows: [
    ".................KKKKKKKKK.......................",
    "...............KKaaaaaaaaaKK..................KK.",
    ".............KKaaaaabbbbbaaaKK............KKKKaaK",
    "..........KKKabcccnnndddcbbbaaK.......KKKKaaCCaaK",
    ".......KKKaabccnnndddddccKKKKbaK..KKKKaaaCCCSSKK.",
    "...KKKKaabbccdddddddddccKKKWWKbaKKaaaCCCCSSSKK...",
    ".KKabbbbbccdddddddddccccKKKWWKbbbaaCCSSSSKKK.....",
    "KaaabbbccddddddcccccccccKKKKKKSSSSSSSSSKK........",
    "KabbbccccccccccccccccSSSKBBBBKSSSKKSKKK..........",
    "KSSSSSCCCCCCSSSSSSSSCaaaaKKKKCKKKaKK.............",
    "KaaSSSSSCCCCCCCCCaaabbaaWWCCCCCCCCK..............",
    "KaaaaaaSSSCCCCCCCabbdaaWCCCCSSaaKK...............",
    ".KKKKKKKaaSSCCCCabbdbaaCCCSSSaaK.................",
    "........KKaaSSCCaddbaaSSSSSaaKK..................",
    "..........KKaaSadbbaaSSaaaaKK....................",
    "............KKabbbaaaaaaaKK......................",
    "............KaabaaKKKKKKK........................",
    "............KabaKK...............................",
    "...........KaaKK.................................",
    "..........KaKK...................................",
    "...........K....................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 22, 1, 1);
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
    const t = frame % 40;
    const a = t * Math.PI / 20;
    const beat = Math.cos(a);
    const y = Math.round(Math.sin(a) * .9);
    stretch(tail, 14, 16, .89 + beat * .078, .89 + beat * .1, 0, y);
    stretch(sail, 25, 13, 1, .86 + .14 * Math.sin(a + .4), 0, y);
    paint(main, 0, y);
    return canvas;
  };
})();
return swordfish_16bit;
},
function(){
const seabream_16bit = (() => {
  // タイ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", M: "#831933", E: "#cf3142",
    R: "#ff5c60", P: "#ff9582", J: "#ae4621", G: "#ffbb32",
    I: "#ffcaad", F: "#fff1d9", b: "#2a56ae", c: "#258ee8",
    n: "#bcf4ff"
  };

  const tail = { x: -1, y: 7, rows: [
    ".KKK...............",
    "KMMMKKKK...........",
    "KMEEMMMMK..........",
    ".KEREEMMMKK........",
    ".KMEPPEEMMMK.......",
    "..KEPPPREMMMK......",
    "..KEEPPPRREMMKK....",
    "...KERPPPPREMMMK...",
    "...KEERPPPPREMMMK..",
    "...KMERRRPPPREEMMK.",
    "...KMEERRRPPRREEMK.",
    "....KEERRRRRRRREMK.",
    "....KMERRRRRRRREEMK",
    "....KMERRRRRRREEEMK",
    "....KMRRRRRPPEEEEMK",
    "...KMERRRRPPPEMMMMK",
    "...KMERRPPPPMMMMKK.",
    "...KMERPPPPMMKKK...",
    "..KMERPPPMMKK......",
    "..KMERPPMMK........",
    ".KMMEEMMMMK........",
    ".KMEEMMMMK.........",
    ".KMEMMMMK..........",
    "KMMMMMMK...........",
    "KMMMKKK............",
    ".KKK..............."
  ] };

  const dorsal = { x: 11, y: -1, rows: [
    "....................K........",
    "..............K....KMK.......",
    ".............KMK..KMMK....K..",
    ".........K...KMMK.KMRMK..KMK.",
    "........KMK.KMRMMKMRRMK.KMMK.",
    "........KMMKKMRRMKMRPRKKMMMK.",
    "........KMRMMMPRRMRRPRMMMRMK.",
    "....KK.KMMRRMRPRRMRRPRMMRRMMK",
    "...KMMKKMMRRRRPRRRRRPRRRRRMMK",
    "..KMMRRMMRRRRRRPRRRRPRRRRRMMK",
    "..KMRRRRRRRRRRRPRRRRPRRRRRMMK",
    ".KMMRRRRRRRRRRRPRRRRPRRRRRMMK",
    ".KMRRRRRRRRRRRRRRRRRRRRMMMMK.",
    "KMMMMMRRRRRRRRRRRRRMMMMMMMK..",
    ".KKKKKKMMMRRRRRMMMMMMMMMKK...",
    ".......KKKKKKKKKKMMMMMMK.....",
    ".................KKKKKK......",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    ".............................",
    "...KKKKK.....................",
    "..KMMMMMKKKKKKKKK............",
    "..KMMRRRRRRRMMMMMKKKKK.......",
    ".KMMMRRRRRRRRRRRRRRMMMK......",
    ".KMMRRRRRRRRRRRRRRRMMMK......",
    ".KMMRRRRRRMMRRRRRRRRMMMK.....",
    "KMMRRRMMMMMMMRRRRRRRMMMK.....",
    "KMMMMMMKKKKKMMRRRRRRRMMK.....",
    ".KKKKKK.....KMMRRRRRRMMK.....",
    ".............KMMRRRRRRMMK....",
    ".............KMMMRRRRRMMK....",
    "..............KMMMMMMMMMK....",
    "...............KMMMMKKKK.....",
    "................KKKK........."
  ] };

  const body = { x: 8, y: 5, rows: [
    "................KKKKKKKKKKKKK...............",
    "..............KKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKMMMMMMMMMMMKKKKK...........",
    ".........KKKKKKMMMMEEERRREEEMMKKKKK.........",
    ".......KKKKKMMMMEEERRRRRRRREEEMMKKKK........",
    "......KKKKMMEEERRRRRRPPPPRRRRREEMMKKK.......",
    ".....KKKMMEEERRRRRRIIIPPPPPPPRRREEMKKK......",
    "...KKKKMMEERRRRRPIIIIIPPPPPPPPPPREEMKKK.....",
    "..KKKKMMERRRRRIIIIIIncPPPPPPPPPGGGEEMKKK....",
    ".KKKMMEERRRRIIIIIIPPccPPPPPEPPKKKKKREMKKK...",
    "KKKMMERRRRPPIIIncPPPPPPPPPEEPKKWWWWKREMKKK..",
    "KKMMRRRRPPPPPPPccPPPPPPPPPEPGKKWWWWKGRMMKK..",
    "KKMRRRPPPncPPPPPPPPPPPPPPEEPGKKKKKKKGREMKKK.",
    "KKMRPPPPPccPPPPPPPPPPPPPEEEPGKKKKKKKGRREMKK.",
    "KKMRRPPPPPPPPPPPPPbbPPPEEEEPRKJJJJJKRRREMKKK",
    "KKKRRRPPPPPPPPPPPPbbPPIEEEIIIRKKKKKRRRRRMMKK",
    ".KKRIIIIIIIPPPPPPPPIIIEEEEIIIIRGGGRRRRRRMMKK",
    ".KKMEIIIIIIIIIIIIIIIIIIEEEEIIIIIRRRRIIIIMKKK",
    ".KKMMEIIIIIIIIIIIIIFFFFEEEEEIIIIIIIIIIIEMKK.",
    ".KKKMMMIIIIIFFFFFFFFFFFFEEEEFIIIIFFFIIEMKKK.",
    "..KKKKMMMIIIIFFFFFFFFFFFEEEEEFFFFFFIEMMMKK..",
    "...KKKKMMMIIIIFFFFFFFFFFFFFEEEFFFFIEMMMKKK..",
    ".....KKKKMMIIIIIFFFFFFFFFFFFFFFFIIMMMMKKK...",
    "......KKKKMMMIIIIIIFFFFFFFFFFFIIMMMMKKKK....",
    "........KKKKMMMMMIIIIIIFFFFIIIMMMMKKKKK.....",
    ".........KKKKKKMMMMMMEEEEEMMMMMMKKKKK.......",
    "...........KKKKKKKKMMMMMMMKKKKKKKKK.........",
    "..............KKKKKKKKKKKKKKKKKKK...........",
    "..................KKKKKKKKK................."
  ] };

  const pec = { x: 16, y: 17, rows: [
    "............KK....",
    "........KKKKEEK...",
    ".....KKKEEEERREK..",
    "....KEEEERRRPPREK.",
    "...KEERRRRPPPPREEK",
    "...KRRRRPPPPPREEK.",
    "..KERRPPPPPREEKK..",
    "..KRPPPPPRREEK....",
    ".KERPPPRREEEK.....",
    ".KRRRREEEEKK......",
    "KEEEEEKKKK........",
    ".KKKKK............"
  ] };

  const jaw = { x: 42, y: 22, rows: [
    "...KKK...",
    ".KKEEEKK.",
    "KEIIIIEEK",
    ".KKEEEKK.",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 44;
    const a = t * Math.PI / 22;
    const beat = Math.cos(2 * a);
    stretch(tail, 13, 19, .88 + beat * .12, 1, 0, Math.round(Math.sin(2 * a)));
    paint(dorsal);
    paint(body);
    paint(jaw, 0, Math.round(2 * pulse(t, 9, 15, 19, 26)));
    stroke(44, 22, 49, 21, 2, "M");
    span(46, 21, 4, "P");
    bend(pec, (j, y) => (y - 19) * .38 * Math.sin(a));
    return canvas;
  };
})();
return seabream_16bit;
},
function(){
const salmon_16bit = (() => {
  // サケ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#6e93a2",
    A: "#b4c6ce", C: "#daefff", W: "#fffef9", P: "#db817e",
    Q: "#183346", Z: "#226574", X: "#71c6bc", p: "#ffb5a0"
  };

  const tail = { x: -1, y: 4, rows: [
    ".KKK............",
    "KQQQKKKK........",
    "KQZZQQQQKK......",
    "KQZZZZZQQQK.....",
    ".KQZSZZZZQQK....",
    ".KQZSSSZZZQQKK..",
    ".KQQAASSSZZZQQK.",
    ".KQQAAAASSSZZQQK",
    "..KQZAAAAASSSZQK",
    "..KQQZSAAAAASZQK",
    "..KQQZSSSAAASZQK",
    "..KQQZSSSBBSZQQK",
    "..KQZSBBBSSSZQQK",
    ".KQQBBSSSSZZZQQK",
    ".KQZSSSSZZZQQQK.",
    ".KQZSSZZZQQQKK..",
    ".KZZZZQQQQKK....",
    "KQZZQQQQKK......",
    "KQQQQQKK........",
    ".KKKKK.........."
  ] };

  const salmon = { x: 7, y: -1, rows: [
    "....................K........................",
    "...................KQK.......................",
    "..................KQQK.......................",
    "................KKQZQK.......................",
    "...............KQQZZQK.......................",
    "..............KQQZZZQQK......................",
    ".KKK.........KQQQZZZQQK......................",
    "KQQQKKK......KQQZZZZZQK..KKKKK...............",
    ".KQQQQQK....KQQZZZZZZQKKKQQQQQKKKK...........",
    ".KQSSSQQK.KKQQZZZZZZZZZZAAAZZZQQQQKKK........",
    "..KQSSSQKKQZZZZZZZZZZKKZXXXXKXXXZZQQQKK......",
    "..KQQSSQZZZZZKZXXXXXXXXXXXXXKXXXXXXZZQQK.....",
    ".KQQZZZKKZZXXKXXXKKXAAAAAKKAAAAAAAKKKZZQK....",
    ".KZZZZXXXXXXXXAAAAAAAAAAAAAAAAKKAKKWWKZZZKK..",
    ".KZXXXXAAAAAAPPPPPPPPPPPPPPPPPPPAKKWWKAAZZQK.",
    ".KZAAAAPPPPPPPPPPPPppppppppPPPPPAKKKKKAAAAQQK",
    ".KZPPPPPPPPPppppppppppppppppppPCCKBBBKAAAADQK",
    ".KQPPPPPPPPPPPpppppppBBBBPPWWWWWWWKKKCCCDDDQK",
    ".KQAACCCCPPPPPPPBBBBBSSSBWWWWWWWWWWWWWDDSSQK.",
    "..KQQAACCCCCCCWWBSSSSSSBBWWWWWWWWWWWWSSSQQQK.",
    "...KKQQAAACCCCCWBSSSSSBBWWWWWWWWWWWWWWAQQQK..",
    ".....KSSSSAACCCCBBSSSBBBWWWWWWWWWWCAAQQQKK...",
    "....KQSSSSSSQAAACBSSBBBWWWWWWCCCAAQQQQQK.....",
    "...KQQSSSSQQQQBBABSBBACCCCCCAAAQQQQQQKK......",
    "...KQQSSSKKQQQBBBBBBQQQQQQQQQQQQKKKKK........",
    "....KQSQK..KKQQBBBQQKKKKKKKKKKKK.............",
    "....KQKK....KQQBQQQK.........................",
    ".....K......KQQQQKK..........................",
    ".............KQQK............................",
    "..............KK............................."
  ] };

  const gill = { x: 31, y: 11, rows: [
    ".......B....",
    ".....ABB....",
    "...WAAB.....",
    ".AAWAAB.....",
    "AAWAAB......",
    "AAAAABB.....",
    ".AAAAAB.....",
    ".AAAAABB....",
    "....AAABB...",
    "......BBBBBB"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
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
    const a = t * Math.PI / 24;
    const beat = Math.sin(a * 2);
    const dy = Math.round(Math.cos(a));
    stretch(tail, 12, 14, .9 + beat * .16, .91 + .1 * Math.cos(a * 2), 0, dy + Math.round(beat));
    paint(salmon, 0, dy);
    const flow = .5 - Math.cos(a * 2) * .5;
    stretch(gill, 36, 12, 1 + flow * .35, 1, -Math.round(flow), dy);
    return canvas;
  };
})();
return salmon_16bit;
},
function(){
const catfish_16bit = (() => {
  // ナマズ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#2e2431", B: "#55414a", S: "#84656a",
    A: "#b69482", C: "#edd3b4", W: "#fffef8", T: "#f29c4f"
  };

  const tail0 = { x: -4, y: -2, rows: [
    ".KKKKK................................",
    "KDDDDDK...............................",
    "KDDDDDDK..............................",
    "KDDDDDDDK.............................",
    "KDDDBDDDK.............................",
    "KDDDBBDDDK............................",
    "KDDBBBBDDDK...........................",
    ".KDBBSSBDDDK..........................",
    ".KDDBSSSBDDK..........................",
    "..KDBBSSBBDDK.........................",
    "..KDDBSSSBBDK.........................",
    "...KDBBSSBBDDK........................",
    "...KDDBSSSBBDK........................",
    "....KDBSSSBBBDK.......................",
    "....KDDBSSBBBBDK......................",
    ".....KDBSSBBBBDDK.....................",
    "......KDBSSBBBBDDK....................",
    "......KDDSSBBBBBDDK...................",
    ".......KDDSSBBBBBDDKK..........KK.....",
    ".......KDDBSSBBBBBDDDKKK...KKKKDDK....",
    "........KDDSSSBBBBBDDDDDKKKDDDDDDK....",
    "........KDDDSSSABBBBDDDDDDDDBBDDDDK...",
    ".........KDDDAASSBBBBDDDBBBBBBDDDDK...",
    ".........KDDDBSSSSBBBBBBBBBBBBDDDDK...",
    "..........KDDDSSSSSBBBBBBBBBBBBDDDDK..",
    "...........KDDDSSSASSBBBBBBBBBBDDDDK..",
    "............KDDDSSASSSSBBBBBBBBDDDDK..",
    ".............KDDDASSSSSSSBBBBBBDDDDK..",
    "..............KDDDSSSSSASSSSSSSSSDDDK.",
    "...............KDDDDSSSASSSSSSSSSDDDK.",
    "................KDDDDSASSSSSSSSSSDDDK.",
    ".................KKDDDASSSSSSSSSDDDDDK",
    "...................KKDDDSSSSSSSSDDDDDK",
    ".....................KKDDDDDDDDDDDDKK.",
    ".......................KKKDDDDDDDKK...",
    "..........................KKDDDKK.....",
    "............................KKK......."
  ] };

  const tail1 = { x: -3, y: 0, rows: [
    "..KKKKK..............................",
    ".KDDDDDK.............................",
    ".KDDDDDDK............................",
    ".KDDDDDDDK...........................",
    "KDDDBDDDDDK..........................",
    "KDDDBBDDDDDK.........................",
    "KDDBBBBBDDDK.........................",
    "KDDBBSSBBDDDK........................",
    ".KDDBSSBBBDDK........................",
    ".KDDBSSSBBDDK........................",
    "..KDDBSSBBBDK........................",
    "..KDDBSSSBBBDK.......................",
    "...KDDSSSBBBDK.......................",
    "...KDDBSSBBBBDK......................",
    "....KDDSSBBBBBDK.....................",
    "....KDDBSSBBBBDDK....................",
    ".....KDDSSBBBBBDDK............KK.....",
    ".....KDDDSSBBBBBDDKKK.....KKKKDDK....",
    "......KDDBSSBBBBBDDDDKKKKKDDDDDDK....",
    ".......KDDBSSBBBBBBDDDDDDDDBBDDDDK...",
    "........KDDBSSABBBBBDDDBBBBBBDDDDK...",
    "........KDDDAASSBBBBBBBBBBBBBDDDDK...",
    ".........KDDBSSSSBBBBBBBBBBBBBDDDDK..",
    "..........KDDBSSSABBBBBBBBBBBBDDDDK..",
    "...........KDDBSSASSBBBBBBBBBBDDDDK..",
    "............KDDBASSSSSSSBBBBBBDDDDK..",
    ".............KDDDSSSSSASSSSSSSSSDDDK.",
    "..............KDDDBSSSASSSSSSSSSDDDK.",
    "...............KDDDDSASSSSSSSSSSDDDK.",
    "................KKDDDASSSSSSSSSDDDDDK",
    "..................KKDDDSSSSSSSSDDDDDK",
    "....................KKDDDDDDDDDDDDKK.",
    "......................KKKDDDDDDDKK...",
    ".........................KKDDDKK.....",
    "...........................KKK......."
  ] };

  const tail2 = { x: -2, y: 1, rows: [
    ".....KK.............................",
    "..KKKDDK............................",
    ".KDDDDDDK...........................",
    ".KDDDDDDDK..........................",
    ".KDDDBDDDDK.........................",
    "KDDDBBBDDDDK........................",
    "KDDDBBBBDDDK........................",
    "KDDBBSSBBDDDK.......................",
    "KDDBBSSBBBDDK.......................",
    ".KDDBSSSBBDDK.......................",
    ".KDDBBSSBBBDDK......................",
    "..KDDBSSSBBBDK......................",
    "..KDDBSSSBBBDDK.....................",
    "..KDDBSSSBBBBDDK....................",
    "...KDDBSSBBBBDDDK...................",
    "...KDDBSSBBBBBDDK............KK.....",
    "....KDDSSSBBBBBDDKKK.....KKKKDDK....",
    "....KDDDSSSBBBBBDDDDKKKKKDDDDDDK....",
    ".....KDDDSSSBBBBBBDDDDDDDDBBDDDDK...",
    "......KDDDSSSABBBBBDDDBBBBBBDDDDK...",
    ".......KDDBAASSBBBBBBBBBBBBBDDDDK...",
    ".......KDDDSSSSSBBBBBBBBBBBBBDDDDK..",
    "........KDDDSSSSSBBBBBBBBBBBBDDDDK..",
    ".........KDDDSSSASSBBBBBBBBBBDDDDK..",
    "..........KDDDSSASSSSSSBBBBBBDDDDK..",
    "...........KDDDASSSSSASSSSSSSSSDDDK.",
    "............KDDDDSSSSASSSSSSSSSDDDK.",
    ".............KDDDDSSASSSSSSSSSSDDDK.",
    "..............KDDDDDASSSSSSSSSDDDDDK",
    "...............KKDDDDDSSSSSSSSDDDDDK",
    ".................KKKDDDDDDDDDDDDDKK.",
    "....................KKKDDDDDDDDKK...",
    ".......................KKKDDDKK.....",
    "..........................KKK......."
  ] };

  const tail3 = { x: -1, y: 2, rows: [
    "......KK...........................",
    "...KKKDDK..........................",
    "..KDDDDDDK.........................",
    "..KDDDDDDDK........................",
    ".KDDDBDDDDK........................",
    ".KDDBBBDDDDK.......................",
    "KDDDBBBBDDDK.......................",
    "KDDBBSSBBDDK.......................",
    "KDDBBSSBBBDDK......................",
    ".KDDBSSBBBDDK......................",
    ".KDDBSSSBBBDK......................",
    ".KDDBBSSBBBDK......................",
    ".KDDBSSSBBBBDK.....................",
    "..KDDSSSBBBBDDK....................",
    "..KDDBSSBBBBBDDK............KK.....",
    "..KDDBSSBBBBBDDDKKK.....KKKKDDK....",
    "...KDDSSSBBBBBBDDDDKKKKKDDDDDDK....",
    "...KDDDSSSBBBBBBDDDDDDDDDBBDDDDK...",
    "....KDDDSSSSBBBBBBDDDBBBBBBDDDDK...",
    ".....KDDDSSSABBBBBBBBBBBBBBDDDDK...",
    "......KDDBAASSBBBBBBBBBBBBBBDDDDK..",
    "......KDDDBSSSSSBBBBBBBBBBBBDDDDK..",
    ".......KDDDBSSSASSBBBBBBBBBBDDDDK..",
    "........KDDDBSSASSSSSSBBBBBBDDDDK..",
    ".........KDDDBASSSSSASSSSSSSSSDDDK.",
    "..........KDDDDBSSSSASSSSSSSSSDDDK.",
    "...........KKDDDDSSASSSSSSSSSSDDDK.",
    ".............KDDDDDASSSSSSSSSDDDDDK",
    "..............KKDDDDDSSSSSSSSDDDDDK",
    "................KKKDDDDDDDDDDDDDKK.",
    "...................KKKDDDDDDDDKK...",
    "......................KKKDDDKK.....",
    ".........................KKK......."
  ] };

  const tail4 = { x: 0, y: 3, rows: [
    ".......KK.........................",
    "....KKKDDK........................",
    "...KDDDDDDK.......................",
    "..KDDDDDDDK.......................",
    "..KDDBDDDDDK......................",
    ".KDDBBBDDDDK......................",
    ".KDDBBBBDDDK......................",
    "KDDBBSSBBDDK......................",
    "KDDBBSSBBDDK......................",
    "KDDBBSSBBBDK......................",
    "KDDBBSSBBBDK......................",
    ".KDDBSSBBBBK......................",
    ".KDDSSSBBBBDKK....................",
    ".KDDSSSBBBBDDDK............KK.....",
    ".KDDBSSBBBBBDDDKKK.....KKKKDDK....",
    ".KDDBSSBBBBBDDDDDDKKKKKDDDDDDK....",
    "..KDDSSSBBBBBBDDDDDDDDDDBBDDDDK...",
    "..KDDDSSSBBBBBBBDDDDBBBBBBDDDDK...",
    "...KDDDSSSSBBBBBBBBBBBBBBBDDDDK...",
    "....KDDDSSSASBBBBBBBBBBBBBBDDDDK..",
    ".....KDDBAASSSSBBBBBBBBBBBBDDDDK..",
    ".....KDDDBBSSSASSBBBBBBBBBBDDDDK..",
    "......KDDDBBSSASSSSSSBBBBBBDDDDK..",
    ".......KDDDBBASSSSSASSSSSSSSSDDDK.",
    "........KKDDDBBSSSSASSSSSSSSSDDDK.",
    "..........KDDDDBSSASSSSSSSSSSDDDK.",
    "...........KKDDDDDASSSSSSSSSDDDDDK",
    ".............KKDDDDDSSSSSSSSDDDDDK",
    "...............KKKDDDDDDDDDDDDDKK.",
    "..................KKKDDDDDDDDKK...",
    ".....................KKKDDDKK.....",
    "........................KKK......."
  ] };

  const tail5 = { x: 1, y: 3, rows: [
    "........K........................",
    "......KKDK.......................",
    "....KKDDDDK......................",
    "...KDDDDDDK......................",
    "..KDDDDDDDDK.....................",
    "..KDDDBDDDDK.....................",
    ".KDDDBBBDDDK.....................",
    ".KDDBBBBBDDK.....................",
    "KDDBBSSBBDDK.....................",
    "KDDBBSSBBBDK.....................",
    "KDDBBSSBBBDK.....................",
    "KDDBBSSBBBDK.....................",
    "KDDBBSSBBBDDK....................",
    "KDDBSSSBBBBDDK............KK.....",
    "KDDBSSSBBBBDDDKKK.....KKKKDDK....",
    "KDDBSSBBBBBDDDDDDKKKKKDDDDDDK....",
    "KDDBSSSBBBBBBDDDDDDDDDDBBDDDDK...",
    ".KDDSSSBBBBBBBBDDDDBBBBBBDDDDK...",
    ".KDDDSSSSBBBBBBBBBBBBBBBBDDDDK...",
    "..KDDDSSSSABBBBBBBBBBBBBBBDDDDK..",
    "...KDDDSAASSSBBBBBBBBBBBBBDDDDK..",
    "....KDDDBSSSSSSSBBBBBBBBBBDDDDK..",
    "....KDDDDBSSSASSSSSSBBBBBBDDDDK..",
    ".....KDDDDBSSASSSSASSSSSSSSSDDDK.",
    "......KDDDDDASSSSSASSSSSSSSSDDDK.",
    ".......KKDDDDDSSSASSSSSSSSSSDDDK.",
    ".........KDDDDDDSASSSSSSSSSDDDDDK",
    "..........KKDDDDDDSSSSSSSSSDDDDDK",
    "............KKDDDDDDDDDDDDDDDDKK.",
    "..............KKKKDDDDDDDDDDKK...",
    "..................KKKKDDDDKK.....",
    "......................KKKK......."
  ] };

  const tail6 = { x: 1, y: 4, rows: [
    "..........K......................",
    "........KKDK.....................",
    "......KKDDDDK....................",
    ".....KDDDDDDK....................",
    "....KDDBDDDDDK...................",
    "...KDDBBBDDDDK...................",
    "...KDDBBBDDDK....................",
    "..KDDBBBBBDDK....................",
    ".KDDBBSSBBDDK....................",
    ".KDDBBSSBBDDK....................",
    ".KDDBBSSBBDK.....................",
    ".KDDBSSSBBBK.....................",
    ".KDDBSSBBBBDK.............KK.....",
    "KDDBSSSBBBBDDK........KKKKDDK....",
    "KDDBSSSBBBBDDDKKKKKKKKDDDDDDK....",
    "KDDBSSSBBBBBDDDDDDDDDDDBBDDDDK...",
    "KDDBSSSBBBBBBBBDDDDBBBBBBDDDDK...",
    "KDDDSSSSBBBBBBBBBBBBBBBBBDDDDK...",
    ".KDDDSSSSSBBBBBBBBBBBBBBBBDDDDK..",
    "..KDDDBSSSASBBBBBBBBBBBBBBDDDDK..",
    "...KDDDBAASSSSBBBBBBBBBBBBDDDDK..",
    "....KDDDBSSSSASSSSBBBBBBBBDDDDK..",
    ".....KDDDBBSSASSSSASSSSSSSSSDDDK.",
    "......KDDDBBASSSSSASSSSSSSSSDDDK.",
    ".......KKDDDBBSSSASSSSSSSSSSDDDK.",
    ".........KDDDDDDSASSSSSSSSSDDDDDK",
    "..........KKDDDDDDSSSSSSSSSDDDDDK",
    "............KKDDDDDDDDDDDDDDDDKK.",
    "..............KKKKDDDDDDDDDDKK...",
    "..................KKKKDDDDKK.....",
    "......................KKKK......."
  ] };

  const body = { x: 11, y: 8, rows: [
    ".........KKKKK........................",
    "........KDDDDDK.......................",
    "........KDBDDDDK......................",
    ".......KDDBBDDDDK....KKKKKK...........",
    ".......KDDBBBBDDKKKKKDDDDDDKK.........",
    "......KDDBBBBBBBBDDDDDDBBBBDDKKK......",
    ".....KKDBBBBBBBBBBBBSSSSSSBBBDDDKK....",
    "...KKDBBBBBBBSSSSACCCASSSSSSSBBDDDK...",
    ".KKDBBBBBBSSAAAAAAAAAASSSSSSSSSKKKDK..",
    "KDBBBBSSSSSSAAAAAASSSKKKKSSSSBKKWWKK..",
    "KDBBSSSSSSSSSSSSSSSSKKKWWKSBBBKKWWKDK.",
    "KDDBBSSSSSSSSSSSSSSBKKKWWKBBBBKKKKKDK.",
    "KDDBBBBSSSSSSSSSSBBBKKKKKKBBBBKTTTKBDK",
    "KDDDBBBBBBSSSSSBBBBBKTTTTKBBBBBKKKBDDK",
    "KDDDBBBBBDDDDDDDDDBBBKKKKBBBBBBBBBBDDK",
    "KDDDBBBBBDBBBBBBBDBBBBBBBBBBBBBBBBKKKK",
    "KDDDDBBBDDBBBSBBDDBBKKKKKBBAAAKKKKKKKK",
    ".KDAAAABDBBBSBBBDAAAKKKKKKKKKKKKKKKDK.",
    "..KDAAAADBBSBBBDDACCCCCCKKKKKKKAAAAK..",
    "...KDDADDBBSBBBDDCCCCCCCCCCCCCAAAAAK..",
    "....KDDDBBSBBBDDCCCCCCCCCCCCCCCCAAK...",
    ".....KDDBSBBBDDCCCCCCCCCCCCCCCAAKK....",
    ".....KDDBBBDDDAAAACCCCCCCCCCAADK......",
    ".....KDBBBDDDDDDDAAAAAAAAAAADKK.......",
    ".....KDBDDDDKKDDDDDDDDDDDKKKK.........",
    ".....KDDDKKK..KKKKKKKKKKK.............",
    "......KKK............................."
  ] };

  const whisker = { x: 0, y: -1, rows: [
    ".....AAADD.......",
    "DAAAADDDDBDD.....",
    "DDDDDD...DBBDD...",
    "...........DBDD..",
    ".............DDD.",
    "..............DD.",
    "..............DDD",
    "...............DD",
    "...............DD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    paint([tail0, tail1, tail2, tail3, tail4, tail5, tail6][Math.round(3 * Math.sin(a)) + 3]);
    paint(body);
    const wave = Math.sin(a * 2);
    for (const w of [3,1]) {
      const c = w === 3 ? "K" : "S";
      stroke(32, 24, 24, 25, w, c);
      stroke(24, 25, 17, 31, w, c);
      stroke(17, 31, 16 + Math.round(wave * 3), 38, w, c);
      stroke(42, 24, 47, 22, w, c);
      stroke(47, 22, 51, 17 + Math.round(2 * Math.sin(a)), w, c);
    }
    bend(whisker, (j, y) => 36 + Math.sin(a + .4) * y * .22, 26 + Math.round(wave));
    return canvas;
  };
})();
return catfish_16bit;
},
function(){
const scallop_16bit = (() => {
  // ホタテ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", P: "#ff8980", H: "#752235", J: "#b43938",
    O: "#eb5b40", T: "#ff8960", I: "#ffbe87", F: "#ffeed0"
  };

  const hinge = { x: 4, y: 31, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KHHHHHHHHHHHHHHHHHHHHHHHHHK.......",
    "......KHHHHHHHHHHHHHHHHHHHHHHHHHHHK......",
    ".....KHHHHOOOOOOOOOOOOOOOOOOOOOHHHHK.....",
    "....KHHHHOOOOOOOOOOOOOOOOOOOOOOOHHHHK....",
    "....KHHHOOOOOOOOOOOOOOOOOOOOOOOOOHHHHK...",
    "...KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK...",
    "..KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK..",
    ".KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    "KHHOOOOOOOOOOOOOOOOOOOOOOOOOHHHHOOOOOOHHK",
    "KHHHHHHHHHHHHHTTTTTTTTTTTTTHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHTTTTTTTTTTTTTHHKKKHHHHHHHHK",
    "KHHHHHHHHHKKKHHOOOOOOOOOOOHHK...KKKKKHHHK",
    "KHHHKKKKKK...KHOIIIIIIIIOOHHK........KKK.",
    ".KKK.........KHHOOOOOOOOOHHK.............",
    "..............KHHHHHHHHHHHK..............",
    "...............KKKKKKKKKKK..............."
  ] };

  const far = { x: -2, y: -2, rows: [
    ".........................KKK.........................",
    ".......................KKKKKKK.......................",
    "...............KKKKK..KKKKHKKKKK..KKKK...............",
    "..............KKKKKKKKKKHHPHHKKKKKKKKKK..............",
    ".............KKKHHHKKKKHPPPPHHHKKKKHHKKK.............",
    ".............KKHHPHHHHKHPPPPPPHKHPPPHHKKK............",
    "............KKKPPPPPHHHPPPPPPPPKPPPPPHHKKK...........",
    ".......KKKKKKKHPPPPPPPHPPPPPPPPHPPPPPPHHKKKKKK.......",
    "......KKKKKKKKHPPPPPPPPPPPPPPPPPPPPPPPPHKKKKKKK......",
    "......KKHHHHHHHPPPPPPHPPPPPPPPHPPPPPPPPPKKKHHKKK.....",
    "......KKHPPPHHPPPPPPPHPPPPPPPPPPPPPPPPPPHPPPHHKK.....",
    ".....KKKHPPPPHPPPPPPPHPPPPPPPHPPPPPPPPPHPPPPHHKKK....",
    ".....KKHPPPPPHPPPPPPPHPPPPPPPHPPPPPPPHHPPPPPPHHKK....",
    ".....KKHPPPPPHPPPPPPPHPPPPPPPHPPPPPPHHPPPPPPPHHKK....",
    ".....KKHPPPPPHHPPPPPPHPPPPPPPPPPPPPHHPPPPPPPPPHKK....",
    "...KKKKHPPPPPPHPPPPPPPHPPPPPPPPPPPPHHPPPPPPPPPKKKK...",
    "..KKKKKHPPPPPPHPPPPPPPHPPPPPHPPPPPHHPPPPPPPPPHKKKKK..",
    "..KKHHHHPPPPPPPHPPPPPPHPPPPPHPPPPPHHPPPPPPPPPHHHHKK..",
    "..KKPPPPHPPPPPPHPPPPPPHPPPPPHPPPPPHPPPPPPPPHHPPPPKKK.",
    ".KKKPPPPHPPPPPPHPPPPPPHPPPPPHPPPPHHPPPPPPHHPPPPPPHKK.",
    ".KKPPPPPPHPPPPPPHPPPPPHPPPPPHPPPPHHPPPPHHPPPPPPPPHKKK",
    ".KKPPPPPPHHPPPPPHPPPPPHPPPPPHPPPPHPPPPHHPPPPPPPPPPHKK",
    ".KKHPPPPPPHPPPPPPPPPPPHPPPPPPPPPPHPPPPHHPPPPPPPPPPHKK",
    ".KKKPPPPPPPHPPPPPHPPPPPPPPPPPPPPHPPPPHHPPPPPPPPPPPKKK",
    "..KKHPPPPPPHPPPPPHPPPPPPPPPHPPPPHPPPPHPPPPPPPPPPPHKK.",
    ".KKKHPPPPPPPHPPPPPPPPPPHPPPHPPPPHPPPHHPPPPPPPHHPHKKK.",
    "KKKKHHPPPPPPPHPPPPHPPPPHPPPHPPPHPPPPHPPPPPHHHHPPHKKKK",
    "KKHPPHHPPPPPPHPPPPPPPPPHPPPHPPPHPPPHPPPPHHHHPPPPPPHKK",
    "KKHPPPHHPPPPPPHPPPPHPPPHPPPHPPPPPPHHPPPHHHPPPPPPPPHKK",
    "KKHPPPPHHPPPPPPHPPPHPPPHPPPHPPHPPPHPPPHHHPPPPPPPPPHKK",
    "KKHHPPPPHHPPPPPHPPPPPPPHPPPPPPPPPHPPPHHHPPPPPPPPPPHKK",
    "KKKHPPPPPPHPPPPPHPPPHPPPPPPPPPPPPHPPPHHPPPPPPPPPPPHKK",
    ".KKKHPPPPPPHPPPPPHPPPPPPPPHPPHPPHPPPHHPPPPPPPPPPPPKKK",
    "..KKHPPPPPPPHPPPPPPPPPPPPPHPPPPPPPPHHPPPPPPPPPPPPKKK.",
    "..KKKHPPPPPPPHPPPPHPPHPPPPHPPPPHPPHHPPPPPPPPPPPHKKK..",
    "...KKKHPPPPPPPHHPPPHPPPPPPHPPPPPPHPPPPPPPPPPPHHKKK...",
    "....KKKKHPPPPPPHHPPPPPPPHPHPPPPPHPPPPPPPPPPHHKKKK....",
    ".....KKKKKHPPPPPPHPPHPPPHPHPPHPHPPPPPPPPPHHKKKKK.....",
    ".......KKKKKHPPPPPHPPPPPHPPPPPHPPPPPPPPHHKKKKK.......",
    ".........KKKKKHPPPPHPPPPPPPPPPPPPPPPPHHKKKKK.........",
    "...........KKKKKHPPPHPHPPHPPPPPPPPPHHKKKKK...........",
    ".............KKKKKHPPHPPPHPPPPPPPHHKKKKK.............",
    "...............KKKKKHPPPPHHHHPPHHKKKKK...............",
    ".................KKKKKHPHHHHHHHKKKKK.................",
    "...................KKKKKHHKHHKKKKK...................",
    ".....................KKKKKKKKKKK.....................",
    ".......................KKKKKKK......................."
  ] };

  const near = { x: -1, y: -1, rows: [
    ".........................K.........................",
    ".......................KKJKK.......................",
    "...............KKK....KJJTJJKK....KK...............",
    "..............KJJJKKKKJTIIIJJJKKKKJJK..............",
    ".............KJJTJJJJKJTIFFTTJKJTTTJJK.............",
    ".............KTIIITJJJTIFFFTTTKTTIIIJJK............",
    "............KJTIFFTTTJTIFFITTTJTIIFFTJJK...........",
    ".......KKKKKKJTIFFTTTTIFFFITTTTIFFFFTTJK..KK.......",
    "......KJJJJJJJIFFFITJTIFFIITTJIFFFFTTTTKKKJJK......",
    "......KJTTTJJTIFFIITJTIIIIITTTIFFIITTTTJTTTJJK.....",
    "......KJTITTJTIFFIITJTIIIIITJTIIIITTTTJTTITJJK.....",
    ".....KJTIFFTJTTIIIITJTIIIIITJTIIIITTJJTIIFFTJJK....",
    ".....KJTIFFTJTTIIIIIJTIIIIITJIIIIITJJIIFFFFTJJK....",
    ".....KJTIFFTJJTIIIIIJTIIIIITTIIIIIJJTIFFFFTTTJK....",
    ".....KJTFFFITJTTIIIITJTIIIITTIIIITJJIIFFITTTTK.....",
    "...KKKJTFFIITJTTIIIITJTIIIIJTIIIIJJTIIIIITTTJKKK...",
    "..KJJJJTFFIIITJTIIIITJTIIITJTIIIIJJIIIIITTTTJJJJK..",
    "..KTTITJTIIIITJTTIIIIJTIIITJTIIITJTIIIIITTJJTITTK..",
    "..KTIIIJTTIIIIJTTIIIIJTIIITJIIIIJJTIIIITJJTIIIITJK.",
    ".KTIFFITJTIIIITJTIIIIJTIIITJIIIIJJIIIIJJTIIIIFFFJK.",
    ".KTIFFIIJJTIIIIJTTIIIJTIIITJIIITJTIIIJJTIIFFFFFFTJK",
    ".KJTFFFIIJTTIIITTTIIIJTIIITTIIITJIIIIJJTIIFFFFTTTJK",
    "..KTIFFIITJTIIITJTIIIITIIITTIIIJTIIIJJTIIIIIITTTTK.",
    "..KJIFFIIIJTTIIIJTIIIITIIIJTIIIJTIIIJTIIIIIITTTTJK.",
    "..KJTIIIIIIJTIIITTTIIIJIIIJTIITJIIIJJTIIIIITJJTJK..",
    ".KKJJTIIIIITJTIIIJTIIIJIIIJIIIJTIIIJTIIIIJJJJTTJKK.",
    "KJTTJJTIIIIIJTTIITTIIIJIIIJIIIJTIIJTIIIJJJJTTIITTJK",
    "KJTTFJJTIIIIIJTIIIJTIIJIIIJIITTIIJJTIIJJJTIIIFFFTJK",
    "KJTIFFJJTIIIITJTIIJTIIJTIIJIIJTIIJTIIJJJTIFFFFFFTJK",
    "KJJTFFFJJTIIIIJTIIITIIJTIITIITIIJTIIJJJTIIFFFFITTJK",
    ".KJTIFFIIJTIIIIJTIIJTIITIITITTIIJIIIJJTIIIIIITTTTJK",
    "..KJTFFIIIJTIIITJTITTIITIJIIJTIJTIIJJTIIIIITTTTTTK.",
    "..KJTFFIIIIJTIIITTIITIITIJIITIITIIJJTIIIIITTTTTTK..",
    "...KJTIIIIIIJTIIIJTIJTITIJITTIJIIJJTIIIITTTTTTJK...",
    "....KJTTIIIIIJJIITJIITITIJITIITIJTTIIITTTTTTJJK....",
    ".....KKJTTIIIIJJIITTITTJTJTTITIJTTIIITTTTTJJKK.....",
    ".......KKJTTIIIIJITJTTTJTJTTJTJTTIITTTTTJJKK.......",
    ".........KKJTTIIIJITTTTJTTTTTJTTITTTTTJJKK.........",
    "...........KKJTTIIJTTTTTTTTTTTTTTTTTJJKK...........",
    ".............KKJTTTJTJTTJTTTTTTTTTJJKK.............",
    "...............KKJTTJTTTJTTTTTTTJJKK...............",
    ".................KKJTTTTJJJJTTJJKK.................",
    "...................KKJTJJJJJJJKK...................",
    ".....................KKJJKJJKK.....................",
    ".......................KK.KK......................."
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
    const open = pulse(t, 5, 18, 25, 33) + .39 * pulse(t, 33, 37, 38, 42);
    paint(hinge);
    paint(far);
    stretch(near, 24, 42, 1, .98 - open * .17);
    return canvas;
  };
})();
return scallop_16bit;
},
function(){
const conch_16bit = (() => {
  // 巻き貝　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", M: "#923039", E: "#de5f57",
    P: "#ffa891", H: "#773a21", J: "#9c5525", O: "#c47e3b",
    T: "#e9a656", I: "#ffd18e", F: "#fff3bc"
  };

  const whorls = { x: -2, y: -2, rows: [
    ".KKKKK...............................................",
    "KKKKKKKKKK...........................................",
    "KKHHHKKKKKKKK........................................",
    "KKHIIHHHHKKKKK.......................................",
    "KKHIIIIIIHHHKKK......................................",
    "KKHOIIIIIIIOHKKKKKKKKK...............................",
    "KKHOIIIIIIIIOKKKKKKKKKK..............................",
    "KKKHIIIIIIIJJJJHHHHHHKKK.............................",
    ".KKHIIIIIIJJJJOOOFFFHHKKK............................",
    ".KKHOIIIJJJJJOFFFFFFFHHKKKKKKKKKK....................",
    ".KKHOIIJJJJJOFFTTTTFFFHKKKKKKKKKKK...................",
    ".KKHOOJJJJJFFTTTTTFFFFOHHHHHHHHHKKK..................",
    ".KKKHOOJJJFTTTTTTTFFFHHHHHHHHHHHHKKK.................",
    "..KKKHHJJFTTTTTTTFHHHHIIIIIIIIIIHHKK.................",
    "...KKKHOJFTTTTTTHHHHIIIFFFFFFFFFIHKKKKKK.............",
    "....KKHOFTTTTTTHHHIIIFFFFFFFFFIIIIHKKKKKKKKK.........",
    "....KKHOTTTTTHHHIIIFFFFFFFFFIIJJJJJHHHHKKKKKK........",
    "....KKHFTTTTHHIIIFFFFFFFFJJJJJJJHHHHHHHHHHHKKK.......",
    "....KKHFTTTTHIIFFFFFFFFJJJJJJOHHHHHHHTTTHHHHKKK......",
    "....KKHFTTTHHIFFFFFFFJJJOOOOHHHHIIIIIIITTTHHHKKK.....",
    "....KKHFTTTHIIFFFFFJJJOOOOHHHTIIIIIIIITTTTTHHHKKK....",
    "....KKHHFFHHIFFFFFJJJOOOHHHTTIIIIIIIIITTTTTTTHHKKK...",
    "....KKKHHFHIIFFFFJJJOOOHHHTWIIIIIIIIITTTTTTTTTHHKKK..",
    ".....KKKHHHIFFFFJJOOOOHHTIWIIIIIIIIIITTTTTTTTHHHHKK..",
    "......KKHHIIFFFJJOOOHHHTWWFIIIIIIIIITTTTTTTTTHHHHKK..",
    "......KKKHIIIFFOOOOHHTIWFFFIIIIIIIITTTTTTTTTHHHHHKKK.",
    ".......KKHIIIFOOOOHHTIIFFFIIIIIOIIITTTTTTTTHHHHHHHKK.",
    ".......KKHIIIJOOOOHTIIFFFIIIIIOOOOTTTTTTTTTHHHHHHHKK.",
    ".......KKKOIJJJOOHHTIFFFIIIIOOOOOITTTTTTTTHHHHHHHHKK.",
    "........KKOIIJJOHHTIIFFIIIIOOOOOOTTTTTTTTHHHHHHHHHKK.",
    "........KKOIIJJOHHIIFFFIIIOOOOOOTTTTTTTTTHHHHHHHHHKKK",
    "........KKHOIIJHHIIFFFIIOOOOOOOOTTTTTTTTHHHHHHHHHHHKK",
    "........KKKHHIHHTIFFFIIOOOOOOOOTTTTTTTTTHHHHHHHHHHHKK",
    ".........KKKHOHHIFFFIIOOOOOOOOOTTTTTTTTHHHHHHHHHHHHKK",
    "..........KKHHHTTFFIIIOOOOOOOOTTTTTTTTHHHHHHHHHHHHHKK",
    "..........KKKHHHTIIIIOOOOOOOOTTTTTTTTTHHHHHHHHHHHHKKK",
    "...........KKHHHHTIIIOOOOOOOOTTTTTTTTHHHHHHHHHHHHHKK.",
    "...........KKKOHHHTIOOOOOOOOTTTTTTTTHHHHHHHHHHHHHHKK.",
    "............KKHHHHHIOOOOOOOOTTTTTTTTHHHHHHHHHHHHHKKK.",
    "............KKKHHHHOOOOOOOOTTTTTTTTHHHHHHHHHHHHHHKK..",
    ".............KKKKHHHIOOOOOOTTTTTTTHHHHHHHHHHHHHHKKK..",
    "..............KKKKHHHIHHOOTTTTTTTTHHHHHHHHHHHHHHKK...",
    "................KKKKHHHHHHHHHHTTTHHHHHHHHHHHHHHHKKK..",
    ".................KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    "...................KKKKKKKKKKHHHHHHHHHHHHHHHHHHHHKK..",
    "......................KKKKKKKKKKKHHHHHHHHHHHHHHHHKKK.",
    "............................KKKKKKKKKHHHHHHHHHHHHHKK.",
    "................................KKKKKKKKKKKKHHHHHHKK.",
    "....................................KKKKKKKKKKKKKKKK.",
    "...........................................KKKKKKKK.."
  ] };

  const mouth = { x: 20, y: 18, rows: [
    "..................KKK.........",
    ".................KJJJKKKK.....",
    "................KJJJFFJJJK....",
    "..............KKJJFFFFFFFJK...",
    ".............KJJFFFFFFFFFFJK..",
    "............KJFFFFFFFPPFFFJK..",
    "...........KJFFFFFPPPPPPFFFJK.",
    "..........KJFFWWFPPPPPPPPFFJJK",
    ".........KJJFWWWPPPPEEPPPFFFJK",
    "........KJJFWWWPPPEEEMMEPPFFJK",
    ".......KJJFWWWPPEEMMMMMEPPFFJK",
    ".......KJFFWWPEEEMMMMMMEPFFJJK",
    "......KJJFWWWEEEMMMMMMEPPFFJK.",
    ".....KJJFWWWEEEMMMMMMMEPPFFJK.",
    "....KJJFWWWPEEEMMMMMMEEPPFFJK.",
    "...KJJFWWWPEEEMMMMMMEEPPFFJJK.",
    "...KJFFWWPPEEMMMMMEEEPPPFFJJK.",
    "..KJJFFPPPEEMMMMMEEPPPPFFFJK..",
    ".KJJFFPPPEEEEEEEEEPPPPFFFJK...",
    ".KJFFFPPPEEEEEEEEEPPPFFFJJK...",
    "KJFFFPPPEEEEEEEEEEPPFFFJJK....",
    ".KJFFFPPPPPPPEEEEEPPPFFFK.....",
    "..KJFFFFPPPPFFFFPPPPPPFFJK....",
    "..KJJJFFFFJJJJFFFFPPPPFFFK....",
    "...KJJJJJJJJJJJJFFFFFPPFFJK...",
    "....KKKKKKKKKKJJJJFFFFFFFFK...",
    "..............KKKJJJJJFFFFJK..",
    ".................KKKKKJJJJJK..",
    "......................KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const swing = Math.sin(t * Math.PI / 30);
    const shift = (j, y) => (42 - y) * .052 * swing;
    bend(whorls, shift);
    bend(mouth, shift);
    const d = Math.round(3 * swing);
    stroke(39 + d, 34 - d, 40 + d, 32 - d, 2, "I");
    return canvas;
  };
})();
return conch_16bit;
}
]);
