window.pixelBatch("41-16bit",[
function(){
const alchemist_16bit = (() => {
  // 調合師　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const coat = { x: 0, y: 24, rows: [
    "............KKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKaaaaaaaaaaaaaaKKKKK.......",
    ".......KKKKaaaaaaaaaaaaaaaaaaKKKKK.....",
    "...KKKKKKKaaCCCCCCCCCCCCCCCCCaaKKKKK...",
    "..KKKKKKaaaCCCCCWWWCCCCCCCCCCCCaaKKKK..",
    ".KKKKKKKKKKKWWWWWWWWWCCCCCCCCCCCCaaKKK.",
    "KKKKKKXXXXKKKWjjWWWWWWWCCCCCCCCCCCCaKK.",
    "KKKKKnnnnXXKKKjjJjjWWWWWWCjjJjCCCCCaKK.",
    "KKKKXnnnnXXXKKjjJJjjWWWCjjJJJjCCCCaaKKK",
    "KKKKZZZZZZZZZKjJJJJJjCjjJJJJJjCCCCaaaKK",
    "KKKKZZZZZZZZZKjJJJJJJjJJJJJJJjjCCaaaaKK",
    "KKKKGGGGGGGGZKjJJJJJJJJJJJJJJJjaaaaaaKK",
    "KKKKGGGGGGGGZKHHHHHHGGGGGHHHHHHKKaaaaKK",
    "KKKKHHTTTJHHHKHHHHHHGHHHGHHHHHHKKKKKKKK",
    "KKKKHJTTTJJHHKHHHHHHGGGGGHHHHHHaKKKKKK.",
    "KKKKHJJJJJJHHKJJJJJJJJJJJJJJJJjjKK.....",
    "KKKKKHJJJJHHKKJJJJOTTTTTTOOJJJjjKK.....",
    "KKKKKKHHHHHKKJJJJJOOOOOOOOOJJJJjKKK....",
    ".KKKKKKKKKKKjJJJJJJHHHHHHHHJJJJjaKK....",
    ".KKaaaaaaaZjJJJJJJJHHHHHHHHJJJJjaKK....",
    ".KKaaaaaaajjJJJJJJJHHHHHHHHJJJJjjKK....",
    ".KKKKKKKDDjjjjjjjJJJJJJJJJjjjjjjjKK....",
    "..KKKKKKDHHHjjjjjjjjjjjjjjjjjjjjjKK....",
    "......KKHHJJTTTjjjjjjjjjjTTTTHHKKKK....",
    "......KKHHJJJJJJHHKKKHHJJJJJJHHKKK.....",
    "......KKHHJJJJJJHHKKKHHJJJJJJHHKK......",
    "......KKHHHHHHHHHHKKKHHHHHHHHHHKK......",
    "......KKKHHHHHHHHKKKKKHHHHHHHHKKK......",
    ".......KKKKKKKKKKKK.KKKKKKKKKKKK.......",
    "........KKKKKKKKKK...KKKKKKKKKK........"
  ] };

  const head = { x: -2, y: -2, rows: [
    "..................KKK...................",
    ".............KKKKKKKKKKKKK..............",
    "..........KKKKKKKKKjKKKKKKKKKKKKK.......",
    ".........KKKKKjjjjjjjjjjjKKKKKKKKK......",
    ".......KKKKjjjHHJJJOJJJHHjjjjjjjKK......",
    "......KKKKjHHJJJJJOOOJJJJJHHjjjjKK......",
    ".....KKKjHHJJJJJJJOOOOJJJJJJOOjKKK......",
    "....KKKjHJJJJJJJJOOOOOJJOOOOOJHjKKK.....",
    ".KKKKKjHJJJOOOJJJOOOOOOOOOOOHHHHjKKK....",
    "KKKKKjHJJJJOOOOOGGGOOOOOOOOHHHHHHjKKK...",
    "KKjjjHHJJJJOOOTTGGGOOOOOOOHHHHHHHHjKKK..",
    "KKjjjHJJJJJOTTTTOOOOOOOOOHHHHHHHHHHjKKK.",
    "KKKjOOOOOOTTTTTOOOOOOOOOHHHHHHHHHHHHjKK.",
    ".KKjHOOOOOTTTOOOOOOOOOHHHHHHHtHHHHHHjKK.",
    ".KKjHHJOOOOOOOOOOOOHHHHHHHHHttHHHHHHjKK.",
    ".KKjHHJJJOOOOOOOHHHHHHHHHHHttttHHHHHHKK.",
    "KKKHHHJJHHHOOHHHHHHHHHHHHHttttKKKKKHHKK.",
    "KKjjHHJJHHHHHHHHHHKKKKKHHtttKKGGGGGKKKKK",
    "KKjjHHHHHHHHHHHHKKGGGGGKKttKKGnnnnnGKKKK",
    "KKKjHHHHHHHHHHHKKGnnnnnGKKtKGWWnWWKnGKKK",
    ".KKjHHHHHHjjjHHKGWWnWWKnGKKKGWWnWWKnGKKK",
    ".KKjjHHHHHjjjjjKGWWnWWKnGKKKnWWnKKKnnKKK",
    ".KKjjHHHHssHjjjKnWWnKKKnnKtKGnnnKKKnGKKK",
    ".KKKjjHHHsssHHsKGnnnKKKnGKtKGnnnbbKnGKKK",
    "..KKjjjHHssssHsKGnnnbbKnGKtKKGnnnnnGKKKK",
    "..KKKjjjHHsssssKKGnnnnnGKKttKKGGGGGKKKKK",
    "...KKKjjjHHssssPKKGGGGGKKtttttKKKKKKKKK.",
    "....KKKjjjjHHHHPPPKKKKKtttttttttttKKKK..",
    ".....KKKjjjjjjHHssttttttttHHHttttKKK....",
    "......KKKKjjjjjjjsstttttttttttttKKK.....",
    ".......KKKKjjjjjjjssstttttttttsKKK......",
    ".........KKKKKjjjjjjsssssssssKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKK........",
    ".............KKKKKKKKKKKKKKKKK.........."
  ] };

  const elbow = { x: 27, y: 29, rows: [
    "...KKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKK..",
    ".KKKaXXXXXXXaaKKK.",
    "KKKaaXXXXXXXZaaKKK",
    "KKaaZZZZZZZZZZaaKK",
    "KKaaaZZZZZZZZaaaKK",
    "KKaaaaZZZZZZaaaaKK",
    "KKKaaaaaaaaaaaaKKK",
    ".KKKaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKK..."
  ] };

  const flask = { x: 33, y: 14, rows: [
    "......KKKKKKKKKKK......",
    ".....KKKKKKKKKKKKK.....",
    "....KKKWWWWWWWCCKKK....",
    "....KKCWWWWWWWCCCKK....",
    "....KKCCCCCCCCCCCKK....",
    "....KKKSSSSSSSSSKKK....",
    ".....KKKAnnnnnAKKK.....",
    "......KKAnnnnnAKK......",
    "......KKAWWnnnAKK......",
    "......KKAWWnnnAKK......",
    ".....KKKAWWnnnAKKK.....",
    ".....KKAnWWnnnnAKKK....",
    "....KKKAWWnnnnnAAKK....",
    "...KKKAWWWnnnnnnAKKK...",
    "..KKKAAWWnnnnnnnnAKKK..",
    "..KKAAWWWLLLLLLLUAAKKK.",
    ".KKKAUWWLLLLLLLLUUAAKK.",
    "KKKAAWWUUUUUUUUUUUNAKKK",
    "KKAAUWWUUUUUYYUUUUUAAKK",
    "KKAANUUUUUUUYYUUUUUNAKK",
    "KKANNUUUUUUUNNNNNNNNAKK",
    "KKAANNNNNNNNNNNNNNNAAKK",
    "KKAAANNNNNNNNNNNNNNAAKK",
    "KKKAAAAAAAAAAAAAAAAAKKK",
    ".KKKKAAAAAAAAAAAAAKKKK.",
    "..KKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKK...."
  ] };

  const glove = { x: 31, y: 33, rows: [
    "...KKKKKKK...",
    ".KKJJJJJJHK..",
    "KYGTTTTTTJHK.",
    "KYGTTTTTTJHHK",
    "KGGJJHHHHHHHK",
    "KGGJJJJJJJHHK",
    "KGGJJJJJJHHHK",
    ".KHHHHHHHHHK.",
    "..KHHHHHHHK..",
    "...KKKKKKK..."
  ] };

  const bubble = { x: 42, y: 9, rows: [
    ".NNN.",
    "NLWWN",
    "NLUUN",
    "NUUUN",
    ".NNN."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = [0,0,0,1,2,3,4,5,5,5,5,5,5,5,5,5,5,5,5,4,3,2,1][t] || 0;
    paint(coat);
    paint(elbow, 0, -Math.round(lift / 2));
    paint(head);
    paint(flask, 2, -lift);
    paint(glove, 1, -lift);
    for (const [start, dx] of [[7, -1], [12, 3], [17, -2]]) {
      const age = t - start;
      if (age >= 0 && age < 11) {
        const x = 2 + dx + Math.round(1.5 * Math.sin(age / 2));
        if (age < 8) paint(bubble, x, 1 - age);
        else disk(44 + x, 12 - age, 1, "U");
      }
    }
    return canvas;
  };
})();
return alchemist_16bit;
},
function(){
const wisp_16bit = (() => {
  // 鬼火　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const flame = { x: 0, y: -2, rows: [
    ".............KKK...............................",
    "............KKKKK..............................",
    "............KKfKKK.............................",
    "............KKffKK.............................",
    "...........KKKffKKK............................",
    "...........KKffffKKK...........................",
    "...........KKfffffKKK...................KKK....",
    "...........KKfffgffKKK.................KKKKK...",
    "..........KKKffgggfKKKKKK.............KKKfKK...",
    "..........KKffgggggffKKKKKKKK.......KKKKffKK...",
    "..........KKfffgggggffffKKKKKKK....KKKKfffKK...",
    "..........KKKffgggggggffffffKKKK..KKKfffffKK...",
    "...........KKfffggggggggffffffKKKKKKffffgfKK...",
    ".KKKK......KKKffghgggggggggffffKKKKfffffgfKK...",
    "KKKKKKKKK...KKKffhhggggggggggffKKKKffffggKKK...",
    "KKffKKKKKKKK.KKffghhggggghggggffKKKffffggKK....",
    "KKffffffKKKKKKKKffhhhhgghhhgggfffKKffffggKK....",
    "KKKfggfffffKKKKKffghhhhghhhggggffKffffggfKK....",
    ".KKfggggffffKKKKffghhhhhhhhhgggfffffffggfKK....",
    ".KKffgggggffKKKgggghhhhchhhhhgggggfffgggfKKK...",
    ".KKKfggggggfffgggggghhhcchhhhhgggggffgggffKK...",
    "..KKffgggggggggggggghhccchhhhhbbggggggggffKKK..",
    "..KKffggggggggggggbbbhcccchhhhhbbbbggggggffKK..",
    "..KKKffgggggggggbbbbbhccccchhhhbbbbbbhgggffKKK.",
    "...KKffggggggggbbbbbhccccccccccbbbbhhhggggffKK.",
    "...KKffgghggggbbbbbcccccccdccccccchhhbbggggfKKK",
    "...KKffgghhggbbbbcccccccccdccccccccchbbbgggffKK",
    "...KKffgghhhbbbccccccccccdddccccccccccbbbgggfKK",
    "...KKfggghhhhbccccccdccccdddcccccccccccbbbggfKK",
    "..KKKfgghhhhhcccccccddccddddddddccccccccbbggfKK",
    "..KKffgghhhhhccccccddddddddddddddddcccccbbbgfKK",
    "..KKfggghihhcccccccddddddddddddddddddccccbbgfKK",
    "..KKfggghiiicccccccdddddddddddddddddddcccbbgfKK",
    "..KKfggghiicccccccdddddddddddddddddddddcccbgfKK",
    "..KKfggghhiccccccdddddddddddddddddddddddccbbfKK",
    "..KKfggghhicccccdddddddddddddddddddddddddcbbfKK",
    "..KKfggghhicccccdddddddddddddddddddddddddcbbfKK",
    "..KKfggghhicccccdddddddddddddddddddddddddcbgfKK",
    "..KKffgghhicccccdddddddddddddddddddddddddcbffKK",
    "..KKffgghhhcccccdddddddddddddddddddddddddcbffKK",
    "..KKKfggghhiccccdddddddddnnnnnnnnndddddddbbfKKK",
    "...KKffggghiccccdddddddnnnnnnnnnnnnndddddbffKK.",
    "...KKffggggbhccccdddddnnnnnnnnnnnnnnndddbbffKK.",
    "...KKKffggggbcccccddddnnnnnnnnnnnnnnnddcbffKKK.",
    "....KKKffgggiicccccdddnnnnnnnnnnnnnnndcbffKKK..",
    ".....KKfffggiiicccccdddnnnnnnnnnnnnndcbfffKK...",
    ".....KKKfffggiiiicccccdddnnnnnnnnndcbbfffKKK...",
    "......KKKfffggiiiibccccccdddddddccbbbfffKKK....",
    ".......KKKffffggiiibbbcccccccccbbbbffffKKK.....",
    "........KKKffffggiinnnnbbbbbbbbbggffffKKK......",
    ".........KKKKfffffgggggggggggggfffffKKKK.......",
    "..........KKKKKfffffffffffffffffffKKKKK........",
    "............KKKKKKfffffffffffffKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKK............",
    ".................KKKKKKKKKKKKKKK..............."
  ] };

  const eyes = { x: 19, y: 29, rows: [
    ".aaaaa.......aaaa.",
    "aWWWaaa.....aWWaaa",
    "aWWWWaa.....aWWWaa",
    "aWWWWaa.....aWWWaa",
    "aWWWWaa.....aWWWaa",
    "aWWWWaa.....aWWWaa",
    "anWWWaa.....anWWaa",
    ".annna.......anna.",
    "..aaa.........aa.."
  ] };

  const ember = { x: 0, y: 22, rows: [
    "..f..",
    ".fhf.",
    ".hihf",
    "fhhgf",
    ".fgf.",
    "..f.."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const dx = Math.round(2 * Math.cos(phase));
    const dy = Math.round(2 * Math.sin(phase));
    bend(flame, (_, y) => dx + Math.max(0, 30 - y) / 6 * Math.sin(y / 7 - 2 * phase), dy);
    paint(eyes, dx, dy);
    paint(ember, dx - 2, Math.round(4 * Math.cos(phase)));
    paint(ember, dx + 47, dy - 10 + Math.round(3 * Math.sin(2 * phase)));
    return canvas;
  };
})();
return wisp_16bit;
},
function(){
const turtle_16bit = (() => {
  // アオウミガメ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae"
  };

  const farFlipper = { x: 26, y: 26, rows: [
    ".KKKK...................",
    "KKKKKKKKK...............",
    "KKVVKKKKKKKK............",
    "KKVVVVVVKKKKKK..........",
    "KKKVVVNNVVVKKKK.........",
    ".KKVVVVNNNNVVKKK........",
    ".KKKVVVVNNNNNVKKKK......",
    "..KKVVVVVNNNNNVKKKK.....",
    "..KKVVVVVNNNNNNVVKKK....",
    "..KKKVVVVVNNNNNNNVKKKK..",
    "...KKVVVVVVNNNNNNNVKKKK.",
    "...KKKVVVVVVNNNNNNNVVKKK",
    "....KKKKVVVVVVVVNNNNVVKK",
    ".....KKKKVVVVVVVVVVVVVKK",
    ".......KKKKVVVVVVVVVVVKK",
    "........KKKKKVVVVVVVVVKK",
    "..........KKKKKKKKKKKKKK",
    "............KKKKKKKKKKK."
  ] };

  const body = { x: -2, y: 9, rows: [
    "..........................................KKKKKKKKK........",
    "........................................KKKKKKKKKKKKK......",
    ".......................................KKKKUUUUUUUKKKK.....",
    "......................................KKKULLLLLUUUUUKKK....",
    ".....................................KKKLLLLLLLLLUUUUKKK...",
    "...................KKKKKKKKKKKKK....KKKLLLLLLLLLLLUUUUKKK..",
    "...............KKKKKKKKKKKKKKKKKKKKKKKUULLLLLLLKKKKUUUUKKK.",
    "............KKKKKKKKOOOOOOOOOOOKKKKKKUUULLLLLLKKWWKKUUUUKK.",
    "...........KKKKKOOOOOIIIIIIIIIIIOOOKKUUULLLUUUKKWWKKUUUUKK.",
    ".........KKKKOOOOIIIIIIIIIIIIIIIIIIIOUUULLLUUUKKKKKKUUUUKKK",
    "........KKKKOOIIIIIIIIIIIIIIIIIIIIIIIUUUUUUUUUKKaabKUUVVUKK",
    ".......KKKOOOIIIIIIIIIIIIIIIIIIIIIIIIUUUUUNNUUUKbbKUUUUUUKK",
    "......KKKOOIIIIIIIIIIIIIIIIIIIIIIIIIIUUUUUNNUUUUUUUUUUUUUKK",
    "......KKOOIIIIIIIIIIIIIIIIIIIIIIIIIINUUUUUUUPPPUHHIIIHHHIKK",
    "......KKOOIIIIIIIIIIIIIIIIIIIIIIIINNNNUUUUUUUUUIIHHHHFFIUKK",
    ".....KKKOIIIIIIIIIIIIIIIIIIIIIIIIINNNNNIIIIIIIIIFFFFFFIIKKK",
    "...KKKKKOIIIIIIIIIIIIIIIIIIIIIIIIINNNNNIIIIIIFFFFFFFFIIKKK.",
    "..KKKKVVOIIIIIIIIIIIIIIIIIIIIIIIIINNNNNIIIIIIFFFFFFIIIKKK..",
    "..KKVVVVOOIIIIIIIIIIIIIIIIIIIIIIIINNNNNIIIIIFFFFIIIINKKK...",
    ".KKKVVVUOOIIIIIIIIIIIIIIIIIIIIIIIIINNNIIIIIIIIIIIINKKKK....",
    ".KKVVUUUUOOIIIIIIIIIIIIIIIIIIIIIIIINNNIIIIIIIIIIKKKKKK.....",
    ".KKVUUUUUUOOOIIITTTIIFFFFFFFFFFFFFFNNNIIIIINNNNKKKKK.......",
    "KKKVVUUUUVVVOOIITTTIIFFFFFFFFFFFFFFNNNNNNNNNKKKKK..........",
    "KKVVVVUVVVVVVOOOOIIIIIIIIIIIIIIIIIINNNKKKKKKKKKK...........",
    "KKVVVVVVVVVKKKKKOOOOOIIIIIIIIIIIOOOKKKKKKKKKK..............",
    "KKKKVVVVKKKKKKKKKKKKOOOOOOOOOOOKKKKKKKK....................",
    ".KKKKKKKKKKK...KKKKKKKKKKKKKKKKKKKKK.......................",
    "...KKKKKK..........KKKKKKKKKKKKK..........................."
  ] };

  const shell = { x: 2, y: 4, rows: [
    "................KKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKKK............",
    "...........KKKKKKVVVVVVVVVKKKKK..........",
    ".........KKKKKKUUNNNVUUUUUUUKKKKK........",
    "........KKKKUUUUUNNNQUUUUUUUUNKKKK.......",
    ".......KKKNNNNNNNNNNQNNNNNNNNNNNKKK......",
    "......KKKNNNNNNNNNNNQNNNNNNNNNNNVKK......",
    ".....KKKVNNNNNNNNNNNQNNNNNNNNNNNVKKK.....",
    ".....KKLLLQNNNNNNNQLLLQNNNNNNNQLLLKKK....",
    "....KKKLLLUNQNNNQLLLLLUNQNNNQLLLLLUKK....",
    "...KKKLLLLUNNNQLLLLLLLUNNNQLLLLLLLUKKK...",
    "..KKKUUUUUUNNNQUUUUUUUUNNNQUUUUUUUUVKK...",
    "..KKVUUUUUUNNNQUUUUUUUUNNNQUUUUUUUUVKKK..",
    "..KKVUUUUUUNNNQUUUUUUUUNNNQUUUUUUUUVVKK..",
    ".KKKVNNNNNNNNNQNNNNNNNNNNNQNNNNNNNNVVKK..",
    ".KKVVNNNNNNNNNQNNNNNNNNNNNQNNNNNNNNVVKK..",
    ".KKVVNNNNNNNNNQNNNNNNNNNNNQNNNNNNNNQVKKK.",
    ".KKVNNNNNNNNQLLLQNNNNNNNQLLLQNNNNNNQVVKK.",
    "KKKVNNQNNNQLLLLLUNQNNNQLLLLLUNQNNNQNVVKK.",
    "KKVVNNNQQLLLLLLLUNNNQLLLLLLLUNNNQQVVVVKKK",
    "KKVLLVVVQUUUUUUUUNNNQUUUUUUUUNNNVVVLLVVKK",
    "KKVLLLLLLNVVVVVVNVVVVVVVNVVVVVVNLLLLLVVKK",
    "KKVLLLLLLNLLLLLLNLLLLLLLNLLLLLLNLLLLVVVKK",
    "KKVVVVVLNLLLLLLNLLLLLLLNLLLLLLNLLVVVVKKKK",
    "KKKKVVVVNVVVVVVNVVVVVVVNVVVVVVNVVVKKKKKK.",
    ".KKKKKKKVVVVVVVVVVVVVVVVVVVVVVVKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const paddle = { x: 17, y: 24, rows: [
    ".............KKKK......",
    "............KKKKKKKK...",
    "...........KKKVVKKKKKK.",
    "..........KKKVVVVVVKKKK",
    ".........KKKVUUNVVVVVKK",
    "........KKKVUUUUUUNNVKK",
    ".......KKKVVULLUUNNNVKK",
    "......KKKVVULLLUNNNVVKK",
    "......KKVVULLLUUNNNVKKK",
    ".....KKKVUULLUUNNNNVKK.",
    ".....KKVVULLLUNNNNVVKK.",
    "....KKKVULLLVVVNNNVVKK.",
    "....KKVNLLLUVVVNNVVKKK.",
    "...KKKVULLUUNNNNVVVKK..",
    "...KKVNUUNNUNNNVVVKKK..",
    "..KKKVNUUNNNNNVVVKKK...",
    "..KKVVUUUNNNNVVVVKK....",
    ".KKKVNUUUNNNVVVVKKK....",
    ".KKVVUUNNNNVVVVKKK.....",
    ".KKVVUNNNVVVVKKKK......",
    "KKKVNNNVVVVKKKKK.......",
    "KKVVNVVVVVKKKK.........",
    "KKVVVVVVKKKK...........",
    "KKKKVVKKKKK............",
    ".KKKKKKKK..............",
    "...KKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const phase = t * Math.PI / 20;
    const x = Math.round(1.5 * Math.sin(phase));
    const y = Math.round(Math.cos(phase));
    tilt(farFlipper, 32, 29, -0.36 * Math.sin(phase + 0.6), x, y);
    paint(body, x, y);
    paint(shell, x, y);
    tilt(paddle, 33, 30, 0.48 * Math.sin(phase) - 0.08, x, y);
    return canvas;
  };
})();
return turtle_16bit;
},
function(){
const gauntlet_16bit = (() => {
  // 鋼のこて　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", b: "#2a56ae", n: "#bcf4ff"
  };

  const cuff = { x: -3, y: 27, rows: [
    "...........KKK........................",
    "..........KKKKKK......................",
    ".........KKKjKKKKK....................",
    "........KKKKjjjKKKKK..................",
    "........KKjjHHHjjKKKKK................",
    "......KKKKjjHHHHHjjKKKKK..............",
    ".....KKKKjjHJJHHHHHjjKKKK.............",
    "....KKKjjjHHJJJJHHHHjjjKKKK...........",
    "...KKKKjjHjjJJOOJJHHHHjjKKKKK.........",
    "...KKjjjjHjjjjOOOOJJHHHHjjKKKKK.......",
    ".KKKKjjjHjGYYjjOOOJJJJHHHHjjKKKKK.....",
    "KKKKjjHHHjGGGjOOOOJJJJJJHHHHjjKKKKK...",
    "KKjjjjHJJjjGGjOOOJJJJJJJJJHHHHjjKKKKK.",
    "KKjjGGJJJJjjjOOOOJJJJJJJJJJHHHHHjjKKKK",
    "KKjjGGYYJJOOjOOOJJJJJJJJJJJHHHHHHHjjKK",
    "KKKjGGYYYYOOOOOOJJJJJJJJJJJHHHHHHHjjKK",
    ".KKjjGGGYYYYOOOJJJJJJJJJJJjHHHHHHjjKKK",
    ".KKKjjjGGYYYYYJJJJJJJJJJJJjjjHHHHHjjKK",
    "..KKKjjjjGGYYYYYJJJJJJJJJjYYjjHHHjjKKK",
    "...KKKKjjjjGGYYYYJJJJJJJJjGGGjHHHjjKK.",
    "....KKKKKjjjjGGYYYYJJJJJjjGGGjHHjjKKK.",
    "......KKKKKjjjjGGYYGGJJJHjjjjHHHHjjKK.",
    "........KKKKjjjjjGGGGGGHHHHjjHHHjjKKK.",
    "..........KKKKjjjjjGGGGGGHHHHHHHjjKKK.",
    "...........KKKKKjjjjGGGGGGGHHHHjjjjKK.",
    ".............KKKKKjjjjGGGGGGGHHHjjKKK.",
    "...............KKKKKjjjjGGGGGGGjjKKK..",
    ".................KKKKKjjjjGGGGGGjKKK..",
    "...................KKKKKjjjjGGGjjjKK..",
    ".....................KKKKKjjjjGjjKKK..",
    ".......................KKKKjKKKKKKK...",
    ".........................KKKKKKKKK....",
    "..........................KKK........."
  ] };

  const palm = { x: 4, y: 11, rows: [
    "..............KKKK......................",
    "..........KKKKKKKKK.....................",
    "........KKKKKKKBBKKKK...................",
    ".......KKKKBBBBBBBKKKKK.................",
    ".......KKBBBSSBBBBBBKKKKK...............",
    "......KKKBBSAASSBBBBBBKKKKK.............",
    "......KKBBBSAAAASSBBBBBBKKKKK...........",
    ".....KKKBBSAAAAAASSSBBBBBBKKKKK.........",
    ".....KKBBSSAACCCCAASSBBBBBBBKKKKK.......",
    "....KKKBBSAACCCCCCCCCCCBBBBBBBKKKK......",
    "....KKBBSSAACCCCCCCCCCCSSBBBBBBBKKKK....",
    "...KKKBBBAAACCCCCCCCCCCAASSBBBBBBKKKK...",
    "...KKBBBAAAACCCCCCCCCCAAAAASSBBBBBBKKK..",
    "..KKKBBBAAACCCCCCCCCAAAAAAAAASSBBBBBKKK.",
    ".KKKBBBSSAACCCCDCCCCAAAAAAAAAAASSBBBBKK.",
    ".KKBBBBSSACCCCDDDYDYDDDAAAAAAAAASSSBBKK.",
    "KKKBBBCSSAAAAADYYYYYYbDDAAAAAASSSSSSBKKK",
    "KKBBBBCCCAAAAAADGYbbbbGDAAAASSSSSSSSBBKK",
    "KKKBBBCCCSAAAAADDGYnnbGDDAAASSSSSSSSBBKK",
    ".KKKBBBCCCAAAAADDGGbbbbGGSSSSSSSSSBBBBKK",
    "..KKBBBBCCCCSSAADDGbGGGGGDDSSSSSSSBBBKKK",
    "..KKBBBBBBCCSSSSDDGGGGGGDDDSSSSSSBBBBKK.",
    "..KKBBBBBBCCCCSSSDGDDDDDDDDSSSSSSBBBKKK.",
    "..KKKBBBBBBCCCCSSDDDDSDSSSSSSSSSBBBKKK..",
    "...KKKKBBBBBBCCSSDSSSSSSSSSSSSBBBBBKK...",
    "....KKKBBBBBBCCCASSSSSSSSSSSSSBBBBKKK...",
    ".....KKKBBBBBBBCAAAAAAASSSSSSBBBBBKK....",
    "......KKKKBBBBBBBAAAAAAAAAASSBBBBKKK....",
    ".......KKKKKBBBBBBBBBBBAAAAAAAABBKK.....",
    ".........KKKBBBBBBBBBBBBBBBAAAABKKK.....",
    "..........KKKKBBBBBBBBBBBBBBBBBBKK......",
    "...........KKKKKBBBBBBBBBBBBBBBKKK......",
    ".............KKKKKKKBBBBBBBBBBBKK.......",
    "...............KKKKKKKKKBBBBKKKKK.......",
    "...................KKKKKKKKKKKKK........",
    ".......................KKKKKK..........."
  ] };

  const extended = { x: 11, y: -1, rows: [
    "..........KKK............................",
    ".........KKKKKK...KKKKK..................",
    "........KKKKKKKKKKKKKKKKK................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKAWCCKKKKKAWCCKKKKKKKKKK........",
    "......KKKAWWWCBKKKAAWWCBKKKKKKKKKK.......",
    "......KKKAWWABBBKKAWWABBKKKAWCCKKKK......",
    ".....KKKSAAWABBKKSAAWABBKKAAWWCBKKK......",
    "....KKKKDSSABBBKKSSSABBBKKAWWABBKKK......",
    "....KKKAADDSDBKKADDSSBBKKSAAWABBKKKK.....",
    "...KKKKAAAADDKKKAAADDDDKKSSSABBBKKKKKK...",
    "...KKKAAAAABDKKAAAAABDKKADDSSBBKKKKKKKKK.",
    "..KKKKDDAABBKKKDAAABBKKKAAADDDDKKKCCKKKKK",
    "..KKSCCCDDBBKKCCDDABBKKAAAAABDKKAWWCCKKKK",
    ".KKSSCWCCSDKKKCCCCDDKKKAAAABBKKKAWWCBKKKK",
    ".KKSCWWWWSSKKDAACCBBKKAAAAABBKKAAWWABBKKK",
    "KKSSSCCWCSKKKDDAABBKKKDDAABBKKKSAAABBKKKK",
    ".KSSSCCCCSKSCCCDDBBKKCCCDDBBKKDDSSABBKKK.",
    ".KSSSSCSSKSCCWWCSDKKKCCCCBDKKKAADDDDKKKK.",
    ".KKKBBSSSKSCCWWCCSKKDAACCBBKKDAAAADDKKK..",
    "..KKKKBBKSSSCCWCSKSSSDDABBKKKDDAABBKKKK..",
    "....KKKKKKSSCCCCSKSCWCCDDBKKCCCDDBBKKK...",
    "......KKKKBBSSSSKSCCWWCSSKKAACCCBDKKKK...",
    "........KKKKBBSSKSCCWWCCSKKDDAABBBKKK....",
    ".........KKKKBBKSSCCCCCSKSSSDDABBKKK.....",
    "...........KKKKKKSSSCSSSKSCWCCDDBKKK.....",
    ".............KKKKBBSSSSKSCWWWWSSKKK......",
    "................KKKBBSSKSCCCWCSSKKK......",
    ".................KKKKBKSSCCCCCSSKK.......",
    "...................KKKKKSSSCSSSSKK.......",
    "......................KKKBBSSSSKK........",
    ".......................KKKKBBSSKK........",
    "........................KKKKBKKK.........",
    "..........................KKKK..........."
  ] };

  const curling = { x: 11, y: 3, rows: [
    ".........K.............................",
    "........KKKK.....KKK...................",
    "......KKKKKKK..KKKKKKK.................",
    ".....KKKKKKKKKKKKKKKKKKK.KKK...........",
    "....KKKKACCKKKKKKKCCKKKKKKKKKK.........",
    "....KKKAWWWCBKKKAWWCCKKKKKKKKKKK.......",
    "...KKKKAWWABBKKKAWWCBKKKKKCCKKKKK......",
    "...KKKAAWWABBKKAAWWABBKKAWWCCKKKK......",
    "..KKKKDDAABBKKKSAAABBKKKAWWCBKKKK......",
    "..KKSCCCDDBBKKDDSSABBKKAAWWABBKKK......",
    ".KKSSCWCCSDKKKAADDDDKKKSAAABBKKKKKK....",
    ".KKSCWWWWSSKKDAAAADDKKDDSSABBKKKKKKKK..",
    "KKSSSCCWCSKKKDDAABBKKKAADDDDKKKKKKKKKK.",
    ".KSSSCCCCSKSCCCDDBBKKAAAAADDKKAWCCKKKK.",
    ".KSSSSCSSKSCCWWCSDKKKAAAABBKKKAWWCBKKKK",
    ".KKKBBSSSKSCCWWCCSKKDAAAABBKKAWWAABBKKK",
    "..KKKKBBKSSSCCWCSKSSSDDABBKKKAAWABBKKKK",
    "....KKKKKKSSCCCCSKSCWCCDDBKKDSSAABBKKK.",
    "......KKKKBBSSSSKSCCWWCSSKKAADDSDBKKKK.",
    "........KKKKBBSSKSCCWWCCSKKDDAADDDKKK..",
    ".........KKKKBBKSSCCCCCSKSSSDDABBKKK...",
    "...........KKKKKKSSSCSSSKSCWCCDDBKKK...",
    ".............KKKKBBSSSSKSCWWWWSSKKK....",
    "................KKKBBSSKSCCCWCSSKKK....",
    ".................KKKKBKSSCCCCCSSKK.....",
    "...................KKKKKSSSCSSSSKK.....",
    "......................KKKBBSSSSKK......",
    ".......................KKKKBBSSKK......",
    "........................KKKKBKKK.......",
    "..........................KKKK........."
  ] };

  const fist = { x: 11, y: 9, rows: [
    ".....KKK......KKK...................",
    "...KKKDDKK..KKKKKKK.................",
    "..KKSSSCDDKKKKKKKKKK..KKK...........",
    "..KKSCWWCCDDKKKCKKKKKKKKKKK.........",
    ".KKSSCWWWCSKKKACCCKKKKKKKKKK........",
    ".KKSCCCWWCSKKSDDCCBKKKKCKKKKK.......",
    "KKSSSCCCCSKSSSCDDDBKKKACCCKKK.......",
    ".KSSSCCCCSKSCWWCCDDKKAAACCBKKK......",
    ".KSSSSCSSKSCCWWWCSKKKAAAABBKKKK.....",
    ".KKKBBSSSKSCCCCCCSKKSDDAABBKKKK.....",
    "..KKKKBBKSSSCCCCSKSCCCCDDBKKKKKKK...",
    "....KKKKKKSSCCCCSKSCWWWSSDKKKKKKKK..",
    "......KKKKBBSSSSKSCCWWWCSKKDDCCKKKK.",
    "........KKKKBBSSKSCCCCCCSKKSCDDBBKKK",
    ".........KKKKBBKSSCCCCCSKSCCCCDDDKKK",
    "...........KKKKKKSSSCSSSKSCWWWSSDKKK",
    ".............KKKKBBSSSSKSCCCWWCSKKK.",
    "................KKKBBSSKSCCCCCSSSKK.",
    ".................KKKKBKSSCCCCCSSKK..",
    "...................KKKKKSSSCSSSSKK..",
    "......................KKKBBSSSSKK...",
    ".......................KKKKBBSSKK...",
    "........................KKKKBKKK....",
    "..........................KKKK......"
  ] };

  const thumb = { x: 28, y: 22, rows: [
    "..................KKK......",
    "...............KKKKKKK.....",
    "...........KKKKKKKKBKKKK...",
    "..........KKKKKKBBBBBKKKK..",
    "......KKKKKKBBBBBBAAABBKKK.",
    ".....KKKKKKSBDDAWWWWWBBBKKK",
    "....KKKBBASSDDDCWWWWCAABBKK",
    "....KKBBAAASSDDCWWWCCAABKKK",
    "...KKKBBAACSSSDDCCCAAAABKK.",
    "...KKBAAAACSSSDDAAAAABBBKK.",
    "..KKKBAAAAASSSSDDAABBBBKKK.",
    "..KKBAAAAAAAASSDDABBBKKKK..",
    ".KKKBAAAAAAAASSDDBKKKKKK...",
    "KKKBBBBBAAAABSSDDDKKKK.....",
    "KKBBBBBBBBBBBBSKKKKK.......",
    "KKKKBBBBBBBBBKKKKKK........",
    ".KKKKBBBBBKKKKKK...........",
    "...KKKKBBBKKKK.............",
    "....KKKKKKKK...............",
    "......KKKKK................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const grip = [0,0,0,0,0,1,1,2,2,2,2,2,2,2,2,2,2,2,1,1][t] || 0;
    paint(cuff);
    paint(palm);
    paint([extended, curling, fist][grip]);
    paint(thumb, -3 * grip, grip);
    return canvas;
  };
})();
return gauntlet_16bit;
},
function(){
const coffee_16bit = (() => {
  // カプチーノ　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce"
  };

  const handle = { x: 30, y: 19, rows: [
    "..........KKKKKKK..........",
    ".......KKKKKKKKKKKKK.......",
    ".....KKKKKKWWWWWKKKKKK.....",
    "....KKKKWWWWWWWWWWWKKKK....",
    "...KKKWWWWWWWWWWWWWWWKKK...",
    "..KKKWWWWWWCCCCCWWWWWWKKK..",
    ".KKKWWWWWCCCCCCCCCWWWWWKKK.",
    ".KKCWWWCCCCSSSSSCCCCWWWCKK.",
    "KKKCWWWCCSSSKKKSSSCCWWWCKKK",
    "KKCWWWCCSSKKKKKKKSSCCWWWCKK",
    "KKCWWWCSSKKKK.KKKKSSCWWWCKK",
    "KKCWWWCSKKK.....KKKSCWWWCKK",
    "KKCCWWWSKK.......KKSWWWCCKK",
    "KKCCWWWCKKKK...KKKKCWWWCCKK",
    "KKSCWWWWWKKKKKKKKKWWWWWCSKK",
    "KKKCCWWWWWWKKKKKWWWWWWCCKKK",
    ".KKSCCWWWWWWWWWWWWWAAACSKK.",
    ".KKKSCCCWWWWWWWWWWWAAASKKK.",
    "..KKSSCCCCCWWWWWCCCCCSSKK..",
    "..KKKSSSCCCCCCCCCCCCSSKKK..",
    "...KKKSSSSSCCCCCSSSSSKKK...",
    "....KKKKSSSSSSSSSSSKKKK....",
    ".....KKKKKKSSSSSKKKKKK.....",
    ".......KKKKKKKKKKKKK.......",
    "..........KKKKKKK.........."
  ] };

  const cup = { x: -2, y: 9, rows: [
    "...................KKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKWWWWWWWWWKKKKKKKKKK..........",
    ".......KKKKKKKWWWWWWWWWWWWWWWWWWWWWKKKKKKK.......",
    ".....KKKKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKKKK.....",
    "....KKKKWWWWWWWHHHHHHHHHHHHHHHHHHHWWWWWWWKKKK....",
    "...KKKWWWWWHHHHHHHHHOOOOOOOOOHHHHHHHHHWWWWWKKK...",
    "..KKKWWWWHHHHHOOJJJJJJJJJJJJJJJJJOOHHHHHWWWWKKK..",
    ".KKKWWWHHHHOOJJJFFFFFIJJJJJIFFFJJJJJOOHHHHWWWKKK.",
    ".KKWWWHHOOTJJIIFFFFFFFFIJIFFFFFFFFFJJJOOOHHWWWKK.",
    "KKKWWHHOTTJJIFFFFTWWTTFFFFFFTTTTTFFFJJJOOOHHWWKKK",
    "KKWWWHOTTTJIFFFWWWTTTTTTFFTTTTTTTTFFIIJTOOOHWWWKK",
    "KKWWWOOFFJIIIFFFTTTTTTTTTTTTTTTTTTFFFIIJOOOOWWWKK",
    "KKWWWOTFFTJIIFFFFFTTTTTTTTTTTTTTFFFFIIJIIIOOWWWKK",
    "KKSWWOOFFTJJIIFFFFFFTTTTTTTTTTFFFFIIIJJIIIOOWWSKK",
    "KKSWWWOTTTTJJIIIFFFFFFTTTTTTFFFFIIIIJJTTOOOWWWSKK",
    "KKSSWWWOTTTTTJJIIIFFFFFFTTFFFFIIIIJJTTTOOOWWWSSKK",
    "KKSSSWWWOOTTTTTTJJIIIFFFFFFFIIIJJTTTTOOOOWWWSSSKK",
    "KKSSSSWWWWWOOTTTTTTTIIIFFFIIITTTTTOOOOWWWWWSSSSKK",
    "KKSSCSSSWWWWWWOOOTTTTTTIIITTTTOOOOOWWWWWWSSSASSKK",
    "KKKSCWSSSSSWWWWWWWWWOOOOOOOOOWWWWWWWWWSSSSSAASKKK",
    ".KKSCCWWSSSSSSWWWWWWWWWWWWWWWWWWWWWSSSSSSWWASSKK.",
    ".KKSCCWWWWWSSSSSSSSSWWWWWWWWWSSSSSSSSSCCCWWASSKK.",
    ".KKSSCWWWWWWWWSSSSSSSSSSSSSSSSSSSSSWCCCCWWWASSKK.",
    ".KKSSCWWWWWWWWWWWWWWSSSSSSSSSWWWWWWWCCCCWWAASSKK.",
    ".KKSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWAASSKK.",
    ".KKSSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWWAAASSKK.",
    ".KKKSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAASSKKK.",
    "..KKSSACCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAASSKK..",
    "..KKSSAACCWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAASSKKK..",
    "..KKKSSACCCWWWWWWWWWWWWWWWWWWWWWWCCCCAAAASSSKK...",
    "...KKSSSACCCWWWWWWWWWWWWWWWWWWWWCCCCAAAASSSKKK...",
    "...KKKSSSACCCWWWWWWWWWWWWWWWWWWCCCCCAAAASSSKK....",
    "....KKKSSAAACCCWWWWWWWWWWWWWWWCCCCCAAAASSSKKK....",
    ".....KKSSSAAACCCCWWWWWWWCCCCCCCCCCAAAASSSKKK.....",
    ".....KKKSSSAAACCCCCCCCCCCCCCCCCCAAAASSSSKKK......",
    "......KKKSSSSAAACCCCCCCCCCCCCCAAAASSSSSKKK.......",
    ".......KKKSSSSSAAAAAAAAAAAAAAASSSSSSSSKKK........",
    "........KKKKSSSSSAAAAASSSSSSSSSSSSSSKKKK.........",
    ".........KKKKBSSSSSSSSSSSSSSSSSSSSBBKKK..........",
    "...........KKKBCCCCCCCCCCCCCCCCCCBBKKK...........",
    "............KKKBBBBBBBBBBBBBBBBBBBKKK............",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const steam = { x: 16, y: 0, rows: [
    ".CC.",
    "CWW.",
    "WW..",
    "WW..",
    ".WW.",
    "..WW",
    "..WC",
    ".WW.",
    "WW..",
    "CC.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    paint(handle);
    paint(cup);
    for (const [x, delay] of [[0, 0], [11, 16]]) {
      const age = (t + delay) % 32;
      steam.rows.forEach((row, j) => {
        if (j < 8 - age || j > 30 - age) return;
        const wave = Math.round(1.6 * Math.sin((age + j * 2) * Math.PI / 16));
        for (let i = 0; i < row.length; i++) {
          dot(steam.x + i + x + wave, j + 6 - Math.floor(age / 3), row[i]);
        }
      });
    }
    return canvas;
  };
})();
return coffee_16bit;
},
function(){
const piano_16bit = (() => {
  // アップライトピアノ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const cabinet = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    ".KKjJJOOTTTTTTTTTTTOOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJjKK.",
    ".KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjKK.",
    ".KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKKjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjKKK..",
    "...KKjjHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHjjKK...",
    "...KKjjHHJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHJHHjjKK...",
    "...KKjjHHJHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHJHHjjKK...",
    "...KKjjHHJHHHjjjjjJJJJJJJJJJJJJJJJJJJJJJJjjjjjHHHJHHjjKK...",
    "...KKjjHHJHHHjjjjHJJJJJJJJJJJJJJJJJJJJJJJHjjjjHHHJHHjjKK...",
    "...KKjjHHJHHHjjjjHHjjjjjjjjjGGGjjjjjjjjjHHjjjjHHHJHHjjKK...",
    "...KKjjHHJHHHjjjjHHjjjjjjjGGYWYGGjjjjjjjHHjjjjHHHJHHjjKK...",
    "...KKjjHHJOOOOOHHHHjjjjjjjjGGYGGjjjjjjjjHHHHHHHHHJHHjjKK...",
    "...KKjjHHJHHHHHHHHHjjjjjjjjjjGjjjjjjjjjjHHHHHHHHHJHHjjKK...",
    "...KKjjjHHJJJJJJJHHjjjjjjjjjjjjjjjjjjjjjHHJJJJJJJHHjjjKK...",
    "...KKjjjjHHHHHOGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOHHHHHjjjjKK...",
    "..KKKjjjjjjjjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjjjjjjjjKKK..",
    ".KKKKjjjjjjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjjjKKKK.",
    "KKKHHHjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjHHHKKK",
    "KKHTTJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTJHKK",
    "KKHTTJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHTTJHKK",
    "KKHJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJJJHKK",
    "KKHJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJJJHKK",
    "KKHJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJJJHKK",
    "KKHJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJJJHKK",
    "KKHJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJJJHKK",
    "KKHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHKK",
    "KKHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHKK",
    "KKjHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHjKK",
    "KKJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJKK",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "KKKKKjHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHjKKKKK",
    ".KKKKjHHHHHHjjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjjHHHHHHjKKKK.",
    "...KKjHHHHHHjjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjjHHHHHHjKK...",
    "...KKjOOJJjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjOOJJjjjKK...",
    "...KKjOOJJjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjOOJJjjjKK...",
    "...KKjOOJJjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjOOJJjjjKK...",
    "...KKjOOJJjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjOOJJjjjKK...",
    "...KKjOOJJjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjOOJJjjjKK...",
    "...KKjOOJJjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjOOJJjjjKK...",
    "...KKjOOJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjOOJJjjjKK...",
    "...KKjOOJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjOOJJjjjKK...",
    "...KKjOOJJjjjjjjjjjjjjYYYGjjYYYGjjYYYGjjjjjjjjjOOJJjjjKK...",
    "...KKjGGGGGjjjjjjjjjjjGGGGjjGGGGjjGGGGjjjjjjjjjGGGGGjjKK...",
    "...KKjGGGGGjjjjjjjjjjjGGGGjjGGGGjjGGGGjjjjjjjjjGGGGGjjKK...",
    "...KKjJJJJjjjjjjjjjjjjOOOOjjOOOOjjOOOOjjjjjjjjjJJJJjjjKK...",
    "...KKjTTTTTjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjTTTTTjjKK...",
    "...KKjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjjjjjjjKK...",
    "...KKKjjjjjjKKK.............................KKKjjjjjjKKK...",
    "....KKKKKKKKKK...............................KKKKKKKKKK....",
    ".....KKKKKKKK.................................KKKKKKKK....."
  ] };

  const ivory = { x: 5, y: 20, rows: [
    "CCCA",
    "WWWS",
    "WWWS",
    "WWWS",
    "WWWS",
    "WWWS",
    "WWWS",
    "CCCA",
    "SSSB"
  ] };

  const ebony = { x: 8, y: 20, rows: [
    "DK",
    "DK",
    "DK",
    "BK",
    "KK",
    "KK"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(cabinet);
    const notes = [2, 4, 6, 9, 8, 6, 4, 5];
    for (let i = 0; i < 11; i++) {
      const down = notes[Math.floor(t / 6)] === i && t % 6 < 4;
      paint(ivory, i * 4, down ? 2 : 0);
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) {
      paint(ebony, i * 4);
    }
    return canvas;
  };
})();
return piano_16bit;
},
function(){
const scooter_16bit = (() => {
  // レトロスクーター　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    J: "#aa5128", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a"
  };

  const wheel = { x: -1, y: 30, rows: [
    "......KKKKKKKKKKK......",
    ".....KKKKKKKKKKKKK.....",
    "....KKKDBBBBBBBDKKK....",
    "...KKKBBBBBBBBBBBKKK...",
    "..KKKBBBKKKKKKKBBBKKK..",
    ".KKKDBBWWWWSSSSKBBDKKK.",
    ".KKDBBKWWWWCCSSSKBBDKK.",
    ".KKDBKSSCCCCCCCSSKBDKK.",
    "KKKDBKSSCBBBBBCSSKBDKKK",
    "KKDDBKSCCBWWBBCCSKBDDKK",
    "KKDDKSSCCBWWBBCCSSKDDKK",
    "KKDDBKSCCBBBBBCCSKBDDKK",
    "KKKDBKSSCBBBBBCSSKBDKKK",
    ".KKDDKSSCCCCCCCSSKDDKK.",
    ".KKDDBKSSSCCCSSSKBDDKK.",
    ".KKKDDBKSSSSSSSKBDDKKK.",
    "..KKKDDDKKKKKKKDDDKKK..",
    "...KKKDDDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKK.....",
    "......KKKKKKKKKKK......"
  ] };

  const bike = { x: -2, y: -1, rows: [
    "..............................................KKKKKKK......",
    "............................................KKKKKKKKKKK....",
    ".....................................KKKKKKKKKKDDDDDKKKK...",
    "....................................KKKKKKKKKDDCCCCCDDKK...",
    "...................................KKKRRRRRRRDCCYYYYYDKKK..",
    "..................................KKKRPPPPPPDCCYWWWYYYDKK..",
    "..........................KKKKKKKKKKRRPPPPPPDCCYWWWYYYDKKK.",
    ".........................KKKKKKKKKKRRRRRRRRDCCGYWWWYYYGDKK.",
    ".........................KKDDSSSSCCCCCDRRRRDCCGYYYYYYYGDKK.",
    ".........................KKDDSSSSSSSSDDRRRRDCCGYYYYYYYGDKK.",
    ".........................KKDDDDDDDDDDDDRRRRRDCCGYYYYYGDKKK.",
    ".........................KKDDDDDDDDDDDDRRRRRDCCGGGGGGGDKK..",
    ".........................KKKKKKKKKKKKKRRRRRRRDCCGGGGGDKKK..",
    ".......KKKKKKKKKKKKKKKKKK.KKKKKKKKKKKMMMAABBBDDCCCCCDDKK...",
    "......KKKKKKKKKKKKKKKKKKKK.........KKMRRBBBBBRMDDDDDKKKK...",
    ".....KKKJTTTTTTTTTJJJJJJKKK........KKKMRRRRRPPRKKKKKKKK....",
    "....KKKJJTTTTTTTTTJJJJJJJKKK........KKMRRRRRPPRKKKKKK......",
    "....KKjJJJJJJJJJJJJJJJJJJjKK........KKMMRRRRPPPMKK.........",
    "....KKjjJJJJJJJJJJJJJJJJjjKK........KKMMRRRRRPPMKK.........",
    "....KKKjjjjjjjjjjjjjjjjjjKKK........KKKMMRRRRPPRKK.........",
    ".....KKKjjjjjjjjjjjjjjjjKKK..........KKMMRRRRPPRKK.........",
    "......KKKKKKKKKKKKKKKKKMKKK..........KKMMMRRRPPPKK.........",
    ".....KKKKKRKKKKKKKKKKKKMMKK..........KKMMMRRRRPPKKK........",
    "....KKKRPPPPPPPPPRRRRREEMKK..........KKKMMRRRRPPRKK........",
    "...KKKPPPPPPPPPPPPPRRRREMKKK..........KKMMMRRRPPRKK........",
    "..KKKPPPWWWWWWWRRRPPRRRRMMKK.........KKKMMERRRRRRKK........",
    ".KKKPPPRWWWWWWWRRRRRPRRRRMKK.........KKMMMERRRRRMKK........",
    ".KKRPPRRRRRRRRRRRRRRRRRRRRKK........KKKMMEERRRRMMKK........",
    "KKKRPRRRRRRRRRRRRRRRRRRRRRKKK......KKKMMEEEERRRMMKKK.......",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRKK.....KKKMMEEEEERRMMKKKKK......",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRKK.....KKMMMEERPPPPPPPPRKKKK....",
    "KKRRRRRRSSSSSSSSSSSRRRRRRRRKKKKKKKKKMMEERRPPPPPPPPRRKKKK...",
    "KKMRRRRWWWWWWCCCCCCCRRRRRRMMKKKKKKKMMEERRRRRRRRRRRRRRRKKK..",
    "KKKRRRSCCCCCCCCCCCCCSRRRRRMMMMMMMMMMEEERRRRRRRRRRRRRRRRKKK.",
    ".KKMRRESSSSSSSSSSSSSEEERRMCCCCCCCCCCCBRRRRRRMMMMMMRRRRRRKK.",
    ".KKMMREESSSSSSSSSSSEEEERMMCCCCCCCCCCCRRRRMMMMMMMMMMMMMMMKKK",
    ".KKKMMEEEEEEEEEEEEEEEEEMMBBBBBBBBBBBRRMMMMMMMMMMMMMMMMMMMKK",
    "..KKKMEEEEEEEEEEEEEEEEEMMMEEEEEEEEEEMMMMMMKKBBCCBKKKKMMMMKK",
    "...KKKMMMMRRRRRRRRRMMMMKMMMEEEEMMMMMMMMMKKKKKBCCCKKKKKKMMKK",
    "....KKKKMMMMMMMMMMMMMKKKKKMMMMKKKKKKKKKKKKKKKBBCCBKKKKKKKKK",
    ".....KKKKKMMMMMMMMMKKKKKKKKKKKKKKKKKKKKKK..KKBBCCBKK..KKKK.",
    ".......KKKKKKKKKKKKKKK...KKKKKK............KKBBBBBKK.......",
    ".........KKKKKKKKKKK.......................KKKBBBBKK.......",
    "............................................KKBBBBKK.......",
    "............................................KKKKKKKK.......",
    ".............................................KKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    for (const dx of [0, 35]) {
      paint(wheel, dx);
      for (let spoke = 0; spoke < 3; spoke++) {
        const angle = (t + spoke * 8) * Math.PI / 12;
        const x = 10 + dx + Math.round(4 * Math.cos(angle));
        const y = 40 + Math.round(4 * Math.sin(angle));
        disk(x, y, 1, "B");
      }
    }
    const bounce = [0, 0, 1, 1, 0, 0, -1, -1][t % 8];
    paint(bike, 0, bounce);
    return canvas;
  };
})();
return scooter_16bit;
},
function(){
const portal_16bit = (() => {
  // 星の転移門　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa"
  };

  const rim = { x: -1, y: -2, rows: [
    "..................KKKKKKKKK..................",
    "...............KKKKKKKKKKKKKKK...............",
    ".............KKKKKKaaaaaaaKKKKKK.............",
    "...........KKKKKaabbcccccbbaaKKKKK...........",
    "..........KKKKabbcccdddddcccbbaKKKK..........",
    ".........KKKabbccdddddddddddccbbaKKK.........",
    "........KKKabccdddWWWnnnnnndddccbaKKK........",
    ".......KKKabcdddWWcccccccccnndddcbaKKK.......",
    "......KKKabczdWWccaaaaaaaaaccnnddcbaKKK......",
    ".....KKKabczzWWcaaaaaaaaaaaaacnnddcbaKKK.....",
    ".....KKabczzWWcaaaaaaaaaaaaaaacnnddcbaKK.....",
    "....KKKbcczWWcaaaaaaaaaaaaaaaaacnndccbKKK....",
    "...KKKabczWWcaaaaaaaaaaaaaaaaaaacnndcbaKKK...",
    "...KKabczzWcaaaaaaaaaaaaaaaaaaaaacnddcbaKK...",
    "..KKKbcczWWaaaaaaaaaaaaaaaaaaaaaaanndccbKKK..",
    "..KKabczWWcaaaaaaaaaaaaaaaaaaaaaaacnndcbaKK..",
    ".KKKabczWcaaaaaaaaaaaaaaaaaaaaaaaaacndcbaKKK.",
    ".KKabczWWcaaaaaaaaaaaaaaaaaaaaaaaaacnndcbaKK.",
    ".KKabcznnaaaaaaaaaaaaaaaaaaaaaaaaaaanndcbaKK.",
    ".KKbbczncaaaaaaaaaaaaaaaaaaaaaaaaaaacndcbbKK.",
    "KKKbcznncaaaaaaaaaaaaaaaaaaaaaaaaaaacnndcbKKK",
    "KKabcznnaaaaaaaaaaaaaaaaaaaaaaaaaaaaanndcbaKK",
    "KKabczncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacndcbaKK",
    "KKabczncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacndcbaKK",
    "KKbbczncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacndcggKK",
    "KKbczzncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacnddcgKK",
    "KKbcznncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacnndcgKK",
    "KKbcznnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaanndcgKK",
    "KKbcznnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaanndcgKK",
    "KKbcdnnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaanndcgKK",
    "KKbcdnncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacnndcgKK",
    "KKbcddncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacnddcgKK",
    "KKbbcdncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacndcggKK",
    "KKabcdncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacndcgaKK",
    "KKabcdncaaaaaaaaaaaaaaaaaaaaaaaaaaaaacndcgaKK",
    "KKabcdnnaaaaaaaaaaaaaaaaaaaaaaaaaaaaanndcgaKK",
    "KKKbcdnncaaaaaaaaaaaaaaaaaaaaaaaaaaacWWdcgKKK",
    ".KKbbcdncaaaaaaaaaaaaaaaaaaaaaaaaaaacWdcggKK.",
    ".KKabcdnnaaaaaaaaaaaaaaaaaaaaaaaaaaaWWdcgaKK.",
    ".KKabcdnncaaaaaaaaaaaaaaaaaaaaaaaaacWWdcgaKK.",
    ".KKKabcdncaaaaaaaaaaaaaaaaaaaaaaaaacWdcgaKKK.",
    "..KKabcdnncaaaaaaaaaaaaaaaaaaaaaaacWWdcgaKK..",
    "..KKKbccdnnaaaaaaaaaaaaaaaaaaaaaaaWWdccgKKK..",
    "...KKabcddncaaaaaaaaaaaaaaaaaaaaacWddcgaKK...",
    "...KKKabcdnncaaaaaaaaaaaaaaaaaaacWWdcgaKKK...",
    "....KKKbccdnncaaaaaaaaaaaaaaaaacWWdccgKKK....",
    ".....KKabcddnncaaaaaaaaaaaaaaacWWddcgaKK.....",
    ".....KKKabcddnncaaaaaaaaaaaaacWWddcgaKKK.....",
    "......KKKabcddnnccaaaaaaaaaccWWddcgaKKK......",
    ".......KKKabcdddnncccccccccnndddcgaKKK.......",
    "........KKKabccdddnnnnnnnnndddccbaKKK........",
    ".........KKKabbccdddddddddddccbbaKKK.........",
    "..........KKKKabbcccdddddcccbbaKKKK..........",
    "...........KKKKKaabbcccccbbaaKKKKK...........",
    ".............KKKKKKaaaaaaaKKKKKK.............",
    "...............KKKKKKKKKKKKKKK...............",
    "..................KKKKKKKKK.................."
  ] };

  const splinters = { x: 2, y: 6, rows: [
    ".nn..",
    ".nWn.",
    "nWWWn",
    ".nWn.",
    "..n.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    paint(rim);
    const phase = t * Math.PI / 24;
    const tones = ["a", "f", "g", "h", "g", "f", "a", "a", "a"];
    // 半径に応じて渦の筋をずらし、星を中心へ引き込む。
    for (let y = -20; y <= 20; y++) {
      for (let x = -14; x <= 14; x++) {
        const r = Math.hypot(x / 14, y / 20);
        if (r > 1) continue;
        const wave = (Math.atan2(y / 20, x / 14) + r * 5 - phase) * 3;
        const k = Math.floor((1 + Math.cos(wave)) * 4.49);
        dot(21 + x, 26 + y, r < 0.15 ? "K" : tones[k]);
      }
    }
    for (let i = 0; i < 7; i++) {
      const r = 1 - ((t + i * 7) % 48) / 48;
      const angle = phase + i * 2.4 - r * 3;
      const x = 21 + Math.round(13 * r * Math.cos(angle));
      const y = 26 + Math.round(18 * r * Math.sin(angle));
      if (r > 0.12) shine(x, y, r > 0.65 ? 1 : 0, i % 2 ? "W" : "n");
    }
    paint(splinters, 1, Math.round(2 * Math.sin(phase)));
    paint(splinters, 33, 37 - Math.round(2 * Math.sin(phase)));
    return canvas;
  };
})();
return portal_16bit;
},
function(){
const snowglobe_16bit = (() => {
  // 雪のドーム　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", N: "#237942", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const glass = { x: -1, y: -2, rows: [
    "....................KKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKdddddddKKKKKKKK.............",
    "............KKKKKdnnnnnnnnnnndddKKKKK............",
    "..........KKKKdnnnnnnnnnnnnnnnnndddKKKK..........",
    ".........KKKKnnnnnnncccccccccnnnnnddKKKK.........",
    ".......KKKKnnnnnnccccccbbbbbccccnnnnddKKKK.......",
    "......KKKKnnnnnccccbbbbbYbbbbbbbccnnnddKKKK......",
    ".....KKKnnnnnccccbbbbbbYYYbbbbbbbbccnnndbKKK.....",
    ".....KKnnnnncccbbbbbaYYYYYGGabbbbbbbcnnndbKK.....",
    "....KKKnnnncccbbbaaaaaGYYYYGaaaabbbbbcnnddKKK....",
    "...KKKnnnnccbbbaaaaaaaaGYGaaaaaaaabbbbbnnddKKK...",
    "...KKnnnnccbbbaaaaaaaaGGWGGaaaaaaaabbbbbnnddKK...",
    "..KKKnnncccbbaaaaaaaaaWWWWWaaaaaaaaabbbbcnddKKK..",
    "..KKnnnnccbbaaaaaaaaaVWWWWWNaaaaaaaaabbbbnnddKK..",
    ".KKKnnnccbbaaaaaaaaaaWWWXWWWaaaaaaaaaabbbbnddKKK.",
    ".KKnnnnccbaaaaaaaaaaVWXXXNNWNaaaaaaaaaabbbnndbKK.",
    "KKKnnnccbbaaaaaaaaaaXXXXNNNNNaaaaaaaaaabbbbnddKKK",
    "KKbnnnccbaaaaaaaaaaVXXNVVVVNNNaaaaaaaaaabbbnddbKK",
    "KKbnnnccbaaaaaaaaaaXNVVVVVVVVVaaaaaaaaaabbbnddbKK",
    "KKbnnnccaaaaaaaaaaVVWWVVVVVVWVVaaaaaaaaaabbnddbKK",
    "KKbnnccbaaaaaaaaaaaWWWWXVVWWWWaaaaaaaaaaabbbddbKK",
    "KKbnnccbaaaaaaaaaaWWXXXXXNNNNWWaaaaaaaaaabbbddbKK",
    "KKbnnccbaaaaaaaaaVXXXXXNNNNNNNNNaaaaaaaaabbbddbKK",
    "KKbnnccbaaaaaaaaaXXXXNNVVVVVNNNNNaaaaaaaabbbddbKK",
    "KKbnnccbaaaaaaaaXXNVVVVVVVVVVVVVVaaaaaaaabbbddbKK",
    "KKbnnnccaaaaaaaVVVWWWWVVVVVVWWWVVVaaaaaaabbnddbKK",
    "KKbdnnccaaaaaaaaWWWWWWXXVVNWWWWWWaaaaaaaabbdddbKK",
    "KKbbnnccaaaaaaaWWWXXXXXXXNNNNNNWWWaaaaaaabbddbbKK",
    "KKKbdnccbaaaaaaXXXXXXXXNNNNNNNNNNNNaaaaabbbddbKKK",
    ".KKbdnnccaaAAaXXXXXNNNVVVVVVVVNNNNNNaaaabbdddbKK.",
    ".KKKbdnccAAAWXXNVVVVVVVVVVVVVVVVVVVVaaabbbddbKKK.",
    "..KKbddAAAWWVVVVVWWAAHVVVVVVAAWWVVVVVWWAAdddbKK..",
    "..KKKbAAWWWWWWWWWWWWWHOOVVHWWWWWWWWWWWWWWAdbKKK..",
    "...KKbbAAWWWWWWWWWWWWHOOHHHWWWWWWWWWWWWWAAbbKK...",
    "...KKKbbAAWWWWWWWWWWWHOOHHHWWWWWWWWWWWWWAAAKKK...",
    "....KKKbAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAKKK....",
    ".....KKbbAAAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAbKK.....",
    ".....KKKbbAAAWWWWWWWWWWWWWAAAAAAAAAAAAAAbKKK.....",
    "......KKKKbAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK......",
    ".......KKKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.......",
    ".........KKKAAAAAAAAAAAAAAAAAAAAAAAAAAKKK........",
    "..........KKKKbbbbbbbdddAAAAAAAAAAAAAKKK.........",
    "...........KKKKKKbbbbbbbbbbbbbbbKKKKKKK..........",
    ".............KKKKKKKKbbbbbbbKKKKKKKKKK...........",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const base = { x: 3, y: 35, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKRRPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRKKK.",
    ".KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREKK.",
    "KKKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKKK",
    "KKMjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjMKK",
    "KKMMMEEEEEEEEEEEjOOOOOOOjEEEEEEEEEEEMMMKK",
    "KKMMMEERPPPPPRRjOYYYYGGGOjRRRRREEEEEMMMKK",
    "KKMMMEERPPPPPRRjOYYYYGGGOjRRRRREEEEEMMMKK",
    "KKMMMEERPPPPPRRjOGGGGGGGOjRRRRREEEEEMMMKK",
    "KKMMMEERPPPPPRRjOGGGGGGGOjRRRRREEEEEMMMKK",
    "KKMMMEERPPPPPRRjjOOOOOOOjjRRRRREEEEEMMMKK",
    "KKMMMEERRRRRRRRRjjjjjjjjjRRRRRREEEEEMMMKK",
    "KKMGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGMKK",
    "KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const glint = { x: 6, y: 7, rows: [
    "........WW..........................",
    ".......WWW..........................",
    ".....WWWW...........................",
    "....WWWW............................",
    "...WWW..............................",
    "...WW...............................",
    "..WWW...............................",
    ".WWW................................",
    ".WW.................................",
    "WWW.................................",
    "WW..................................",
    "....................................",
    "....................................",
    "WW..................................",
    "WW..................................",
    "WW..................................",
    "..................................nn",
    "..................................nn",
    ".................................nnn",
    ".................................nn.",
    "................................nnn.",
    "................................nn..",
    "...............................nnn..",
    "...............................nn..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(glass);
    for (let i = 0; i < 17; i++) {
      const fall = (t + i * 17) % 72;
      const y = 4 + Math.floor(fall * 0.43);
      const x = 8 + i * 13 % 31 + Math.round(1.5 * Math.sin((fall + i * 4) * Math.PI / 18));
      if ((x - 23) ** 2 + (y - 21) ** 2 > 300) continue;
      dot(x, y, "W");
      if (i % 3 === 0) dot(x + 1, y, "n");
      if (i % 5 === 0) dot(x, y + 1, "W");
    }
    paint(glint);
    paint(base);
    return canvas;
  };
})();
return snowglobe_16bit;
},
function(){
const settings_16bit = (() => {
  // 設定の歯車　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd"
  };

  const hub = { x: 12, y: 12, rows: [
    "............CCCCC............",
    ".........CCCWWWWWCCC.........",
    ".......CCWWWSSSSSWWWCC.......",
    ".....CCWWSSSSSSSSSSSWWCC.....",
    "....CCWSSSSSKKKKKSSSSSABB....",
    "...CCWSSSKKKKKKKKKKKSSSABB...",
    "...CWSSSKKKKKKKKKKKKKSSSAB...",
    "..CWSSSKKKKK.....KKKKKSSCAB..",
    "..CWSSKKKK.........KKKKCCAB..",
    ".CWSSKKKK...........KKKKCCAB.",
    ".CWSSKKK.............KKKCCAB.",
    ".CWSSKKK.............KKKCCAB.",
    "CWSSKKK...............KKKCCAB",
    "CWSSKKK...............KKKCCAB",
    "CWSSKKK...............KKKCCAB",
    "CWSSKKK...............KKKCCAB",
    "CWSSKKK...............KKKCCAB",
    ".CWSSKKK.............KKKCCAB.",
    ".CWSSKKK.............KKKCCAB.",
    ".CWSSKKKK...........KKKKCCAB.",
    "..CWSSKKKK.........KKKKCCAB..",
    "..CWSSSKKKKK.....KKKKKCCCAB..",
    "...CASSSKKKKKKKKKKKKKCCCAB...",
    "...CBASSCKKKKKKKKKKKCCCABB...",
    "....BBACCCCCKKKKKCCCCCABB....",
    ".....BBAACCCCCCCCCCCAABB.....",
    ".......BBAAACCCCCAAABB.......",
    ".........BBBAAAAABBB.........",
    "............BBBBB............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    // 24コマで歯ひとつ分進む。光源は左上に固定。
    const angle = t * Math.PI / 96;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    function inside(x, y, rim = 0) {
      if (Math.hypot(x, y) < 19.5 + rim) return true;
      // 直交する4歯と、45度ずらした4歯。
      const u = Math.abs(x * cos + y * sin), v = Math.abs(y * cos - x * sin);
      const a = Math.max(u, v, (u + v) * Math.SQRT1_2);
      const b = Math.min(u, v, Math.abs(u - v) * Math.SQRT1_2);
      return a <= 25.5 + rim && b <= 5.25 + rim && a + b < 29.25 + rim * Math.SQRT2;
    }
    for (let y = -28; y <= 28; y++) {
      for (let x = -28; x <= 28; x++) {
        const radius = Math.hypot(x, y);
        if (radius < 12) continue;
        let color = ".";
        if (inside(x, y)) {
          color = x + y < -7 ? "C" : x + y < 10 ? "A" : "S";
          if (!inside(x + 2, y + 2)) color = "B";
          else if (!inside(x - 2, y - 2)) color = "W";
        } else if (inside(x, y, 2)) color = "K";
        dot(26 + x, 26 + y, color);
      }
    }
    paint(hub);
    return canvas;
  };
})();
return settings_16bit;
}
]);
