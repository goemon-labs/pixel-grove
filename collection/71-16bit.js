window.pixelBatch("71-16bit",[
function(){
const minstrel_16bit = (() => {
  // 旅の吟遊詩人　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", V: "#154336",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    a: "#202e63", n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const cloak = { x: -1, y: 24, rows: [
    ".........................KKKKKKKK........",
    "...................KKKKKKKKKKKKKKK.......",
    ".............KKKKKKKKKKKKKMMEEEEKKK......",
    "..........KKKKKKKKKKMMEEEEEEEEEEEKKK.....",
    ".........KKKKKMEEEEEEEEEEEEEEEEEEEKK.....",
    "........KKKEEEEEEEEEEEEEEEEEEEEEEEKKK....",
    "........KKEEEEEGGGEEEEEEEEEEEEEEEEEKK....",
    ".......KKKEEEEYYYGGEEEEEEEEEEEEEEEQKKK...",
    ".......KKEERRGYYYGGGEEEEEEEEEEEEQQQQKKK..",
    "......KKKEERRGYYYGGGEEEEEEEEEEQQQQQQQKKK.",
    "......KKEERRQGGGGGGGEEEEEEEEQQQQQQQQQQKKK",
    ".....KKKEERRQQGGGGGZZZZEEEZQQQQQQQQQQQQKK",
    ".....KKEERRRQQQGGGZZZZZZZZZQQQQQQQQQQQKKK",
    "....KKKEERREQQQZZZZZZZZZZZZQQQQQQQQQQQKK.",
    "....KKEERRREQQQZZZZZZZZZZZZQQQQQQQQQQKKK.",
    "...KKKEERREEQQQZZZZZZZZZZZZQQQQQQQQQKKK..",
    "...KKEERRREQQQQZZZZZZZZZZZZQQQQQQQQQKK...",
    "..KKKEERREEQQQQZZZZZZZZZZZZQQQQQQQQMKK...",
    "..KKEEEEEEEQQQQZZZZZZZZZZZZQQQQQQQMKKK...",
    ".KKKEEEEEMMQQQQZZZZZZZZZZZZQQQQQQKKKK....",
    ".KKEEEEEMMMMaQQQQQQQQQQQQQQQQQQQQKKK.....",
    "KKKEEEMMMMMMaaaQQQQQQQQQQQQQQQQQaKK......",
    "KKEEEMKKMMMMaaaaaQQQQQQQQMaaaaaaaKKKK....",
    "KKEMKKKKKMMKGGGGGGGGKKKKKKGGGGGGGGKKKK...",
    "KKKKKKKKKKKKGGGGGGGGjjKKKKGGGGGGGGjjKKK..",
    ".KKKK...KKKKjJJJOOOOJjjKKKjJJJOOOOJjjKK..",
    "..........KKjJJJJJJJJjjKKKjJJJJJJJJjjKK..",
    "..........KKjJJJJJJJJjjKKKjJJJJJJJJjjKK..",
    "..........KKjjjjjjjjjjjKKKjjjjjjjjjjjKK..",
    "..........KKKjjjjjjjjjKKKKKjjjjjjjjjKKK..",
    "...........KKKKKKKKKKKKK.KKKKKKKKKKKKK...",
    "............KKKKKKKKKKK...KKKKKKKKKKK...."
  ] };

  const face = { x: -2, y: -2, rows: [
    ".KKKK.........................................",
    "KKKKKKKK............KKKKKKK...................",
    "KKVVKKKKKKK.......KKKKKKKKKKKKKK..............",
    "KKVXXVVKKKKKK..KKKKKKJJGGGKKKKKKKKK...........",
    "KKVVnnXVVVKKKKKKKKKJJGGGYYYGGGJKKKKK..........",
    "KKVVnnnnXVVVKKKKJJJGGGYYYYYYYGGGGJKKK.........",
    "KKKVVnnnnnXVVKJJJGGGYYYYYYYYYYYGGGJKK.........",
    ".KKVVXXnnnnVVJJJGGYYYYYYYYYGGGGGGGJKKK........",
    ".KKKVVXXXnnXVVJGGYYYYYYGGGGGGGGGGGGJKK........",
    "..KKVVXXXXXXVVVGYYYYYYGGGGGGEEEEEEMMKKK.......",
    "..KKKVVXXXXXVVVGYYMMMEEEEEEEEEEEMMMMMKK.......",
    "...KKVVVVXXXXOYOMMEEEEEEEEEEMMMMMMMMMKKKK.....",
    "...KKKVVVVVXOYYYOEEEEEEEMMMMMMMMMMMMMMKKKKK...",
    "....KKKKVVVOYYYYYOEMMMMGGGGGGGGGGGGGGGGGKKKKK.",
    ".....KKKKGMOOYYYOOMMMGGGGGGGGGGGGGGGGGGGGGKKKK",
    "....KKKGGGMOOOYOOOGGGGGGGGGGJJJJJJJJGGGGGGGJKK",
    "...KKKGGGGGMOOOOOGGGGGGGJJJJJJJJJJJJJJJJJJJJKK",
    "..KKKGGGGGGMMOOOGGGGJJJJJJOJJJJJJJJJJJJJJJJJKK",
    "..KKGGGGGGGGGGGGJJJJJJOOOJJJJJJJtJJJJJKKKKKKKK",
    "..KKJGGGGGGGJJJJJJJOOOOJJJJJJJtttJJJJJKKKKKKK.",
    "..KKKJGGJJJJJJJJJJJJJJJJJJJJttttttJJJJJKK.....",
    "...KKKJJJJJJJJJJJJJJJJJJtJtttttttWWKKttKK.....",
    "....KKKJJJJJJJJJJJJJJWWKKttttttttWWKKttKK.....",
    ".....KKKHJJJJJJJJJttJWWKKttttttttKKKKttKK.....",
    "......KKHJJJJJJJJJtttKKKKttttttttKKKKttKK.....",
    "......KKHJJJHJJJJJtttKKKKttttttttKZZKttKK.....",
    "......KKKJHHHHJJJJtttKZZKttttttttKZZKtKKK.....",
    ".......KKKHHHHJJJttttKZZKttttttttttPPPKK......",
    "........KKHHHHHJJstPPPPtttttMMMMtttPPPKK......",
    "........KKKHHHHHJstPPPPtttttMMMMtttttKKK......",
    ".........KKKHHHHHsstttttttttMRRMttttKKK.......",
    "..........KKKjHHHHHsstttttttttttttKKKK........",
    "...........KKKKjHHHHssstttttttttsKKKK.........",
    "............KKKKKjjjHHsssssssssKKKK...........",
    "..............KKKKKKKjjjjjKKKKKKKK............",
    "................KKKKKKKKKKKKKKKK..............",
    "....................KKKKKKK..................."
  ] };

  const lute = { x: 11, y: 18, rows: [
    ".........................................KK..",
    "....................................KK..KGGK.",
    "...................................KGGKKKGGK.",
    "...................................KGGHHHGGK.",
    "...................................KHTTTTTHK.",
    "..................................KHHTTTTTHHK",
    "..................................KHHTTTTTHHK",
    "..................................KHHHTTYHHHK",
    ".................................KOOTTYYHHHK.",
    "...............................KKOOTYYHHHHHK.",
    ".............................KKOOTTYOOHHHHHK.",
    "...........................KKOOTTYYOHHHHHHK..",
    "..........KKKKKKKKKK......KtttttYOOHHHHHKK...",
    "........KKOTTTTTTTTTKK..KKOtttttsHHHHHKK.....",
    "......KKOTTIIIIIIIIITTKKOOHtttttsHHHHK.......",
    "....KKOOTIIIIIIIIIIIIITOOTHssssssHHKK........",
    "...KjOOTIIIIIIIOOOOOIIITTYHHssssHHK..........",
    "..KjOOTIIIIIIIOOOOOOOTTYYOHHHHHHHK...........",
    ".KjOOOTIIIIIIOOjjjjTTOYITOHHHHHHK............",
    ".KjOOTIIIIIIOOjjjjTjYYOIITHHKKKK.............",
    "KjOOOTIIIIIIOOjjTTYYjOOIITOK.................",
    "KjOOOTIIIIIIOOTTjYjjjOOIITOK.................",
    "KjOOOHHIIIIIOTjYYjjjjOOIITOK.................",
    "KjOOOHHHIIITTOYjjjjjjOOIITOK.................",
    "KjOOOOHHHTTIYYOjjjjjOOIITOOK.................",
    "KjjOOOTHTHYYIIOOOOOOOIIITOK..................",
    "KjjOOOOTHYIIIIIOOOOOIIITOOK..................",
    ".KjjOOOOHHHIIIIIIIIIIITOOK...................",
    ".KjjjOOOOHHHIIIIIIIITTOOjK...................",
    "..KjjjOOOOHHTTTTTTTTOOOjK....................",
    "...KjjjjOOOOOOOOOOOOOjjK.....................",
    "....KKjjjjOOOOOOOOOjjKK......................",
    "......KKjjjjjjjjjjjKK........................",
    "........KKKKKKKKKKK.........................."
  ] };

  const hand = { x: 8, y: 33, rows: [
    "...KKKKKK.........",
    "..KCCCCCCK........",
    ".KCWWWWGGGKKKKK...",
    "KCCWWWWGGGtttttK..",
    "KCCWWWWGGGtttttsK.",
    "KCCCCCCGGstttttssK",
    "KCCCCCCGGstttttssK",
    ".KCCCCCGGGssssssK.",
    "..KCCCCCCKKssssK..",
    "...KKKKKK..KKKK..."
  ] };

  const note = { x: 44, y: 8, rows: [
    "....KKKKK.",
    "....KXzzKK",
    "....KXXXKK",
    "....KXKK..",
    "....KXK...",
    ".KKKKXK...",
    "KXzzXXK...",
    "KZZZXZK...",
    ".KKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = t % 12;
    const strum = [0, 1, 2, 3, 2, 1, 0, -1, -1, -1, 0, 0][beat];
    paint(cloak);
    paint(face, 0, Math.round(strum / 4));
    paint(lute);
    paint(hand, 0, strum);
    if (beat >= 2) paint(note, Math.round(2 * Math.sin(beat / 2)), 4 - beat);
    return canvas;
  };
})();
return minstrel_16bit;
},
function(){
const frosteye_16bit = (() => {
  // 氷の一つ目　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const ice = { x: -2, y: -2, rows: [
    "...................KKKK................................",
    "..................KKKKKK...............................",
    "..................KKnnKK...............................",
    ".................KKKnnKKK..............................",
    ".................KKcnnnKKK............KKKK.............",
    ".................KKccnndKK..........KKKKKKK............",
    "................KKKccnndKKKKKK.....KKKKnnKK............",
    "...KKKKK........KKcccnnndKKKKKKKKKKKKccnnKK............",
    "..KKKKKKKKKKKK..KKccccnnddaaaKKKKKKKccnnnKK............",
    "..KKnndKKKKKKKKKKKccccnndddaaaaaaKKcccnndKK............",
    "..KKnnnddddddKKKKaccccndddddddddddcccnnndKK............",
    "..KKKnnndddddddddccccdddddddddddddddcnnddKK............",
    "...KKcnnnddddddddccddddWWWWWWWddddddddnddKK.....KKKKKK.",
    "...KKKcnnnnddddddbdddWWWWaaaaaaaaadddddddKKKKKKKKKKKKKK",
    "....KKccnnnndddbbdddWWWaaaaaaaaaaaaadddddKKKKKKKKccnnKK",
    "....KKccccnnndbbdddWWaaaaaaaaaaaaaaaaaddddKKccccccnnnKK",
    "....KKKccccnnbbddWWWaaaaaaaaaaaaaaaaaaadddccccccnnnnKKK",
    ".....KKcccccnbddWWaaaaaaaaaaaaaaaaaaaaaaaddccccnnnnKKK.",
    ".....KKKccccbbddWWaaaaaaaaaaaaaaaaaaaaaaaddcccnnndKKK..",
    "......KKcccbbddddaaaaaaaaaaaaaaaaaaaaaaaaaddnnnnddKK...",
    "......KKcccbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaadnnndddKK...",
    "......KKacdbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaadnddddKKK...",
    "......KKadbbddddaaaaaaaaaaaaaaaaaaaaaaaaaaaddddddKK....",
    "......KKddbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddddKK....",
    ".....KKKddbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddKKK....",
    "....KKKdddbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddKK.....",
    "...KKKddddbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaaaadddKKK.....",
    "..KKKdddddbbbddaaaaaaaaaaaaaaaaaaaaaaaaaaaaabddKK......",
    ".KKKddddddbbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaadbddKK......",
    "KKKddnnnnnnbbdddaaaaaaaaaaaaaaaaaaaaaaaaaaadcdKKK......",
    "KKnnnnnnnnnbbbddaaaaaaaaaaaaaaaaaaaaaaaaaaabcdKK.......",
    "KKnnnncccccbbbdddaaaaaaaaaaaaaaaaaaaaaaaaadbcKKK.......",
    "KKKKKKKcccccbbbdddaaaaaaaaaaaaaaaaaaaaaaadbccKK........",
    ".KKKKKKKKKccdbbbddaaaaaaaaaaaaaaaaaaaaaaabcccKK........",
    "......KKKKKadbbbbdddaaaaaaaaaaaaaaaaaaadbbcccKK........",
    ".........KKdddbbbbdddaaaaaaaaaaaaaaaaadbbccccKK........",
    ".........KKddddbbbbddddaaaaaaaaaaaaaddbbnccccKK........",
    ".........KKdddddnbbbbddddaaaaaaaaaddbbdnnncccKK........",
    ".........KKddddnnncbbbbdddddddddddbbddddnnnccKKK.......",
    ".........KKdddnnnccccbbbbbbbbbbbbbdddddddnnnccKK.......",
    ".........KKddnnncccaaaddddnnccccaaaaddddddnnccKK.......",
    ".........KKddnnccKKKaaddddnnccccaKKKKKddddnnncKK.......",
    ".........KKdnnnKKKKKKKddddnncccKKKKKKKKKdddnnnKK.......",
    ".........KKnnnKKKK.KKKKdddnncccKKK...KKKKKddnnKKK......",
    ".........KKnnKKK.....KKdddnnccKKK......KKKKKnnnKK......",
    ".........KKKKKK......KKKddnnccKK.........KKKKnnKK......",
    "..........KKKK........KKddnncKKK...........KKKKKK......",
    "......................KKKdnncKK.............KKKK.......",
    ".......................KKdnnKKK........................",
    ".......................KKKnnKK.........................",
    "........................KKnnKK.........................",
    "........................KKnnKK.........................",
    "........................KKKKKK.........................",
    ".........................KKKK.........................."
  ] };

  const iris = { x: 15, y: 13, rows: [
    ".......CWWWWWHHHHHHH......",
    ".....CWWWWWHHOOOOOOOHH....",
    "....CWWWWWHOOOOOKKKOOOH...",
    "...CWWWWWHOOOGGKKKKKOOOH..",
    "..CWWWWWHHOOGWWWWKKKKOOHH.",
    ".CCWWWWWHOOGGWWWWKKKKGOOH.",
    ".CWWWWWHHOGGGWWWWKKKKGGOHH",
    "CCWWWWWHOGGGGWWWWKKKKKGGOH",
    "CCWWWWWHOGGGYKKKKKKKKKGGOH",
    "CCWWWWWHGGGYYKKKKKKKKKGGGH",
    "CCWWWWWHGGYYYKKKKKKKKKYGGH",
    "CCWWWWWHGGYYYKKKKKKKWWYGGH",
    "CCWWWWWHGYYYYKKKKKKKWWYYGH",
    "CCCWWWWHGYYYYKKKKKKKKKYYGH",
    ".CCWWWWHHYYYYYKKKKKKKYYYHH",
    ".CCCWWWWHGYYYYKKKKKKKYYGH.",
    "..CCCWWWHHYYYYKKKKKKKYYHH.",
    "...CCCWWWHOYYYYTTTKKYYOH..",
    "....CCCCWWHOYYYTTTKYYOH...",
    ".....CCCCCCHHYYYYYYYHH....",
    ".......CCCCCCHHHHHHH......"
  ] };

  const drop = { x: 22, y: 45, rows: [
    "..b..",
    ".bdb.",
    "bdndb",
    "bnWdb",
    ".bcb."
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
    const t = frame % 48;
    const bob = Math.round(1.5 * Math.sin(t * Math.PI / 24));
    paint(ice, 0, bob);
    const open = [9, 5, 1, 0, 0, 4, 8][t - 13] ?? 12;
    iris.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = iris.x + i, y = iris.y + j;
        const distance = Math.abs(y - 23);
        const color = distance < open ? row[i] : distance === open ? "a" : y < 23 ? "c" : "b";
        dot(x, y + bob, color);
      }
    });
    if (t >= 20 && t <= 32) {
      const fall = Math.floor(Math.max(0, t - 24) ** 2 / 7);
      paint(drop, 0, bob + fall);
    }
    return canvas;
  };
})();
return frosteye_16bit;
},
function(){
const hedgehog_16bit = (() => {
  // ハリネズミ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffdf9e", F: "#fff2ce", s: "#f39964",
    t: "#ffdab3", w: "#dec0a1"
  };

  const belly = { x: 0, y: 6, rows: [
    ".................KKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKJJJJJJJKKKKKKKK...........",
    "........KKKKKJJJJJJJJJJJJJJJJJKKKKK.........",
    "......KKKKKJJJJJJJJJJJJJJJJJJJJJKKKKK.......",
    ".....KKKKJJJJJJJJJJJJJJJJJJJJJJJJJKKKK......",
    "....KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.....",
    "...KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK....",
    "..KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK...",
    "..KKJJJJJJJJJJJJJJJJIIIIIIIJJJJJJJJJJJJKK...",
    ".KKKJJJJJJJJJJJIIIIIIIIIIIIIIIIIJJJJJJJKKK..",
    "KKKJJJJJJJJJIIIIIIIIIIIIIIIIIIIIIIIJJJJJKKK.",
    "KKJJJJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJKK.",
    "KKJJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJKK.",
    "KKJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKK.",
    "KKJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIKKK",
    "KKJJJIIIIIIIIIIIIIFFFFFFFFFFFFFIIIIIIIIIIIKK",
    "KKJJJIIIIIIIIIIFFFFFFFFFFFFFFFFFFFIIIIIIIIKK",
    "KKJJJIIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIIKK",
    "KKJJJIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIKK",
    "KKJJJIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIKK",
    "KKKJJIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIKK",
    ".KKKJIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIKK",
    "..KKJJIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIKKK",
    "..KKKJJIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIKKK.",
    "...KKKJJIIIIFFFFFFFFFFFFFFFFFFFFFFFFFIIKKK..",
    "....KKKJJJIIIFFFFFFFFFFFFFFFFFFFFFFFIKKKK...",
    "....KKKjsJJJIIIFFFFFFFFFFFFFFFFFFFIsssKKK...",
    "....KKjssssJJJJIIIFFFFFFFFFFFFFIsstttssKK...",
    "....KKjjsssssJJJJJJJIIIIIIIJJJsssstttsKKK...",
    "....KKjjjsssssssjKJJJJJJJKKjjjsssssssjKK....",
    "....KKKjjjjjjjjjKKKKKKKKKKKKjjjjjjjjjKKK....",
    ".....KKKKjjjjjKKKKKKKKKKKKKKKKjjjjjKKKK.....",
    "......KKKKKKKKKKK..........KKKKKKKKKKK......",
    "........KKKKKKK..............KKKKKKK........"
  ] };

  const quills = { x: -2, y: -1, rows: [
    "..........................KKK.................",
    ".................KKK.....KKKKK................",
    "................KKKKKK..KKKjKKK...............",
    "...............KKKjKKKKKKKjjjKKK....KKKK......",
    ".......KKK..KKKKKjjjjKKKKjjjjjKKKKKKKKKKK.....",
    "......KKKKKKKKKKjjHHHHHHHHHjJjKKKKKKKjjKK.....",
    "......KKjKKKKjHHHHHJHHHHHHJJJJHjKjjjjjjKK.....",
    "......KKjjjjHHHHHHJJJJHHJJJIIJHHHjjjjJjKK.....",
    "......KKjjjHHHHHIIJJJJJJJJJJTIITHHjJJJjKK.....",
    ".....KKKjHJJHHHHHTIITJJJJJJJjTTTTTJJJjKKKKKKK.",
    "..KKKKKjHHJJJJHHJjTTTTTJJJJJJjTTTjjJJjKKKKKKKK",
    ".KKKKKjHHHJJJJJJJJjTTTjjJJJJJJjTIIjJHHjjjjjjKK",
    ".KKjjKHHHHJJJJJJJJJjTIIjJJJJJJJjjTIITHJJJJjjKK",
    ".KKjjjHHHHJIIJJJJJJJjjTIITJJJJJjjjTTTTTJJjjKKK",
    ".KKjjHHHHHJJTIITJJJJjjjTTTTTJJJJjJjTTTjjjjjKK.",
    ".KKKjHHHHHJJjTTTTTJJJjJjTTTjjJJJJJJjTjjjjjKKK.",
    ".KKjjJJHHHJJJjTTTTTJJJJJjTjjjJJJJJJJjjjHjjKK..",
    ".KKjjJJJJHJJJJjTjjTTTTJJJjjjJJJJJJJJjjjHjjKK..",
    ".KKjjJJJJJJJJJJjjjjTTTTTJjjjJJJJJJJJHjHHjjKK..",
    "KKKjjJJJJJJJJJJjjjJjTTTjOOjJJJJJJJJHHHHHjjKK..",
    "KKjjjJOOJJJJJJJJjJJJjTjjjOOOOJJJJJHHHHHHjjKK..",
    "KKjjjHJOOOOJOOJJJJJJJjjjJjOOOOOJHHHHHHHHjjKK..",
    "KKjjjHJjOOOOOOOOOJJJJjjjJJjOOOjjHHHHHHHHjjKK..",
    "KKjjjjJJjOOOjjOOOOOJJJjJJJJjOjjjHHHHHHHjjjKK..",
    "KKjjjjJJJjOjjjjOOOjjJJJJJHHHjjjHHHHHHHHjjjKK..",
    "KKKjjjJJJJjjjJJjOjjjJJHHHHHHjjjHHHHHHHjjjKKK..",
    ".KKjjjJJJJjjjJJJjOOHHHHHHHHHHjHHHHHHHjjjjKK...",
    ".KKjjOOjjHHjJJJJjjOOOOHHHOOHHHHHHHHHjjjjKKK...",
    ".KKjjjOOOOjHHHHHHjjOOOOOHHOOOOHHHHjjjjjKKK....",
    ".KKjjjjOOOOOHHHHHHHjOOOjjHjOOOOOHjjjjjjKK.....",
    ".KKKKjjjOOOjjjHHHHHHjOjjjHHjOOOjjjjjjjKKK.....",
    "..KKKKKjjOjjjjjjjjHHHjjjHHHjjOjjjjjjjKKK......",
    "....KKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKK.......",
    "......KKKjjjjjjjjjjjjjjjjjjjjjjjjjKKKK........",
    ".......KKKjjjjjjjjjjjjjjjjjjjjjjKKKK..........",
    "........KKKKjKKKjjjjjjjjjjjjjKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...........KKK.KKKKKKKKKKKKKKK................"
  ] };

  const face = { x: 23, y: 8, rows: [
    "...........KKK.....................",
    "....KKKKK.KwwwKKKK.................",
    "...KJJJJJKwwwwwwwwK................",
    "..KJJJJJJJIIIIIFFFwK...............",
    ".KJJsssssJJIFFFFFFFwK..............",
    "KJJsssssssJJFFFFFFFFwK.............",
    "KJJsssPPPsJJFFFFFFFFFwK............",
    "KJsssPPPPPsJFFFFFFFFFFwK...........",
    "KJsssPPPPPsJFFFFFFFFFFFK...........",
    "KJsssPPPPPsJFFFFFFFFFFFwK..........",
    "KJJssPPPPPJJFFFFKWWKKFFFwK.........",
    "KJJssPPPPPJJFFFFKWWKKFFFFwKK.KKK...",
    ".KJJssPPPJJFFFFKKWWKKKFFFFwwKKKKK..",
    ".KIJJJJJJJFFFFFKKKKKKKFFFFFFSSSKKK.",
    ".KIIJJJJJFFFFFFKKKKKKKFFFFFKSSSKKKK",
    ".KIIIIIFFFFFFFFFKHHHKFFFFFFKKKKKKKK",
    "KwIIIIFFFFFFFFFFKKKKKFFFFFFKKKKKKKK",
    "KwIIIIFFFFFFPPPPPFFFFFFFFFFFKKKKKK.",
    "KwwIIFFFFFFFPPPPPFFFFFFFFFFHFKKKK..",
    "KwwIIFFFFFFFFFFFFFFFFFFFFFHwwKKK...",
    "KwwwFFFFFFFFFFFFFFFFFHHFFHwwK......",
    "KwwwFFFFFFFFFFFFFFFFFFFHHwKK.......",
    ".KwwwIFFFFFFFFFFFFFFFwwwKK.........",
    "..KKwwIIIFFFFFFFFFIwwwKK...........",
    "....KwwIIIIIFFFIIIwwKK.............",
    ".....KKwwIIIIIIIKKKK...............",
    ".......KKwwwKKKK...................",
    ".........KKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 21, 1, 1);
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
    const t = frame % 36;
    const sniff = [0,0,0,-1,-2,-1,0,-1,-2,-1,0,1,1,0][t] || 0;
    const alert = [0,1,2,3,3,3,2,2,1,1][t - 5] || 0;
    paint(belly);
    paint(quills, -Math.round(alert / 2), -alert);
    tilt(face, 29, 25, sniff * 0.042);
    return canvas;
  };
})();
return hedgehog_16bit;
},
function(){
const sunhelm_16bit = (() => {
  // 太陽の兜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce"
  };

  const plume = { x: -2, y: -2, rows: [
    "........................KKKKKKKKK................",
    ".................KKKKKKKKKKKKKKKKKKK.............",
    "...............KKKKKKKKKKMMMMMMMKKKKKK...........",
    ".............KKKKKMMMMMMMMEERRRRMMMKKKKKK........",
    "...........KKKKKMMMMMMMERRRRRMRRRRRMMKKKKKK......",
    ".........KKKKKMMMMMMPPPPPPPPRMRRRRRRRMMMKKKK.....",
    "........KKKKMMMMMERPPPPPPPPPRMRRRRRRRRRRMMKKK....",
    ".......KKKMMMMMRRPPPMRRRRRRRRMRRRRRRRRRMRRMKKK...",
    "......KKKMMMMRRPPPPPMRRRRRRRRMRRRRRRRRMRRRRMKKK..",
    ".....KKKMMMRMPPPPPRRRMRRRRRRRMRRRRRRRRMRRRREMKKK.",
    "....KKKMMERPPMPPRRRRRMRRRRRRRMEEEERRRMRRRRRREMKKK",
    "...KKKMMERRPPPMRRRRRRMRRREEEEMEEEEEEMEEERRRRMMMKK",
    "..KKKMMRRRRRRRMRRRRRRMEEEEEEEMEEEEEMEEEEEEEEMMKKK",
    "..KKMMRRRRRRRRRMRRREEEMEEEEEEEEEEEEMEEEEEEEMMKKK.",
    "..KKMMRRRRRRRRRRMREEEEMEEEMMMMMMMMMEEEEEEEMMMKK..",
    ".KKKMRMRRRRRRRRRRMEEEEMEMMMMMMMMMMMMMMMMMMMMKKK..",
    ".KKMMRRMMRRRRRRREMEEEEEMMMMMMMKKKKMMMMMMMMMKKK...",
    ".KKMERRRRMRRRRRREEMEEEMMMMMKKKKKKKKKKKKMMMKKK....",
    ".KKMRRRRRRMMRRREEEEEMMMMKKKKKKK..KKKKKKKKKKK.....",
    "KKKERRRRRRRRMMEEEEEMMMKKKKKK..........KKKKK......",
    "KKMEEERRRRRRREMEEMMMMMKKK........................",
    "KKMMEEEEEERREEEEMMMMMKKK.........................",
    "KKMMEEEEEEEEEEEMMMMMMKK..........................",
    "KKKMEEEEEEEEEEMMMMMMKKK..........................",
    ".KKMMEEEEEEEEMMMMMMMKK...........................",
    ".KKKMEEEEEEEMMMMMMMKKK...........................",
    "..KKMEEEEEMMMMMMMMKKK............................",
    "..KKKEEEEMMMMMMMKKKK.............................",
    "...KKMEEMMMMMMMKKKK..............................",
    "...KKKEMMMMMMKKKK................................",
    "....KKMMMMMKKKKK.................................",
    "....KKKMMMKKKK...................................",
    ".....KKMKKKK.....................................",
    ".....KKKKKK......................................",
    "......KKK........................................"
  ] };

  const helm = { x: 2, y: 10, rows: [
    "..........................KKKKK.................",
    "................KKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKKKKKKKKOOOKKKKK.............",
    "...........KKKKKKOGGGGGGGOOOOOOOKKKK............",
    "..........KKKKYYYYYYYYYOOOOOOOOOOOKKKKK.........",
    ".........KKKYYYYYYYYYOOOOOOOOGGGGGHKKKKK........",
    "........KKKYYYYYYFFFFFOOOOOGGGGGGGGGGGKK........",
    ".......KKKYYYYYYYFFFFFOOOOGGGGGGGGGGOKKKK.......",
    "......KKKYYYYYWWOOOOOOOOGGGGGGGGGGGGGOHKKK......",
    "......KKYYYYYWWWOOOOOOGGGGGGGYYGGGGGGGOHKK......",
    ".....KKKYYYYWWWOOOOOOGGGGGGGYYYGGGGGGGGHKKK.....",
    "....KKKYYYYWWWOOOOOOGGGGGGGYYYYYGGGGGGGOHKKK....",
    "....KKOYYYWWWOOOOOOGGGGGGGYYYYYYGGGGGGGGOHKK....",
    "....KKOYYYWWOOOOOOGGGGGGGYYYYYYYGGGGGGGGOHKKK...",
    "...KKKGYYYYOOOOOOGGGGGGGGYYYYYYYGGGGGGGGGHHKK...",
    "...KKGGGGGOOOOOOGGGGGGGGYYYYYYYYGGGGGGGGGOHKKK..",
    "...KKGGGGOOOOOOGGGGGGGGYYYYYYYYYGGGGGGGGGOHHKK..",
    "..KKKGGGOOOOOOGGGGGGGGGGGGGYYYYYGGGGGGGGGGHHKK..",
    "..KKOGGOOOOOOOOGGGGGGGjjjjjjjjjjjjjjjjjjjjjjKK..",
    "..KKGGYYYYYYYYYYYYYGGGjjjjjjjjjjjjKKKKKKKKKjKK..",
    "..KKGGYYYYYYYYYYYYYGGGjjKKKKKKKKKKKKKKKKKKKjKKK.",
    "..KKGGHHHHHHHHHHHHHGGGjjKKKKKKKKKKKKKKKKKKKjHKK.",
    "..KKGGHHHHHHHHHHHHHGGGjjKKKKKKKKKKKKKKKKKKKjjKK.",
    "..KKGGGGGGGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjjKK.",
    "..KKGGGGGGGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjjKK.",
    ".KKKGGGGYYGGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjKK.",
    ".KKGGGGGYYGGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjKK.",
    ".KKGGGGYYYGGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjKKK",
    ".KKGGGGYYGGGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjjKK",
    ".KKGGGGYYGOGGGGGGGGGGGGjjKKKKKKKKKKKKKKKKKKKjjKK",
    ".KKGGGYYYOOOOGGGGGGGGGGjjjKKKKKKKKKKKKKKKKKKjjKK",
    "KKKGGGYYOOOOOOGGGGGGGGGjjjjKKKKKKKKKKKKKKKKjjjKK",
    "KKGGGYYYOOOOOOOGGGGGGGGGjjjjKKKKKKKDDDDDDDjjjKKK",
    "KKGGOYYOOOOOOOOOOGGGGGGGGjjjKKKKDDDDDDDDKjjjKKK.",
    "KKGGOYYOOOOOOOOOOOGGGGGGGGjjjKKKKKKKKKKKjjjKKK..",
    "KKGGOOOOOOOOOOOOOOOOGGGGGGjjjjKKKKKKKKKjjjjKK...",
    "KKKOOOOOOOOOOOOOOOOOOGGGGGGjjjjjjjKKKKjjjjKKK...",
    ".KKOOOOOOOOOOOOOOOOOOOOGGGGGjjjjjjjjjjjjjKKK....",
    ".KKKKKKGGGGKKHHOOOOOOOOOGGGGGjjjjjjjjjjjKKK.....",
    "..KKKKKKKKKKKKHHHOOOOOOOOOGGGGGGGGGKKKKKKK......",
    "......KKKKKKKKKKKHOOOOOOOOOGGGGGGGGKKKKKK.......",
    ".............KKKKKKKOOOOOOGGGGGGGGGKK...........",
    "................KKKKKOOOOGGGGGGGKKKKK...........",
    "...................KKKOKGGGKKKKKKKKK............",
    "....................KKKKKKKKKKKKK...............",
    ".....................KKKKKKK...................."
  ] };

  const visor = { x: 17, y: 23, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKK...",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "......KKKKKKKHHHHHHHHHHHHHHHHHHHHKKK.",
    "...KKKKKKKHHHHHOYYYYYYYYYYYYYYYYGOKK.",
    ".KKKKKKHHHHOOYYYYYWWWWWWWWYYYYYYGOKKK",
    "KKKKHHOOOYYYYYYYYYYYYYYYYYYYYYYGOHHKK",
    "KKHOOOYYYYYYYYYYYYYYYYYYYYYYYYjjOHHKK",
    "KKHOYYYYYYYYYYYYYYYYYYYYjjYGjKjjOHHKK",
    "KKHHGGYYYYYYYYYYYYjjGGjKjjGYjKjjHHKKK",
    "KKKHOGGGYYYYjjGGjKjjGYjKjjGYjKjjHHKK.",
    ".KKHOGGGGGjKjjGYjKjjGYjKjjGYjKjjHKKK.",
    ".KKHHGGGGYjKjjGYjKjjGYjKjjGYjKjHHKK..",
    ".KKHHOGGGYjKjjGYjKjjGYjKjjGYjKjHHKK..",
    ".KKHHOGGGYjKjjGYjKjjGYjKjGGYjKjHKKK..",
    ".KKKHOOGGYjKjGGYjKjGGYjKjGGYjjjHKK...",
    "..KKHHOGGYjKjGGYjKjGGYjKjGGGjjHHKK...",
    "..KKKHOGGYjKjGGYjKjGGYjKjGGGOOHKKK...",
    "...KKHOOGYjjjGGYjKjGGYjjjGOOOHHKK....",
    "...KKKHOGGjjGGGYjKjGGGjjOOOOOHKKK....",
    "....KKHOOOGGGGGYjjjGGGOOOOOHHHKK.....",
    "....KKKHHOOOOGGGjjGGOOOOOHHHHKKK.....",
    ".....KKHHHHOOOOOGGOOOOOHHHHKKKK......",
    ".....KKKKHHHHHOOOOOOOHHHHKKKKK.......",
    "......KKKKKHHHHHOOOHHHHKKKKK.........",
    "........KKKKKKHHHHHHHKKKKK...........",
    "..........KKKKKKHHHKKKKK.............",
    ".............KKKKKKKKK...............",
    "...............KKKKK................."
  ] };

  const rivet = { x: 11, y: 24, rows: [
    "......KKKKK......",
    "....KKHHHHHKK....",
    "...KHHYYYYYHHK...",
    "..KHOYYYYYYYOHK..",
    ".KHOYYGGGGGYYOHK.",
    ".KHYYWWWYOOGYYHK.",
    "KHOYGWWWYYOOGYOHK",
    "KHOYGYYYYYOOGYOHK",
    "KHOYGYYYYYOOGYOHK",
    "KHOYGOYYYOOOGYOHK",
    "KHOOGOOOOOOOGOOHK",
    ".KHOOGOOOOOGOOHK.",
    ".KHOOOGGGGGOOOHK.",
    "..KHOOOOOOOOOHK..",
    "...KHHOOOOOHHK...",
    "....KKHHHHHKK....",
    "......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const raise = Math.min(1, Math.max(0, (t - 6) / 8), Math.max(0, (38 - t) / 8));
    paint(plume);
    paint(helm);
    tilt(visor, 19, 32, -0.91 * raise);
    paint(rivet);
    return canvas;
  };
})();
return sunhelm_16bit;
},
function(){
const wateringcan_16bit = (() => {
  // ブリキのじょうろ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const can = { x: -2, y: 1, rows: [
    "..................................................KKKK.......",
    "................................................KKKKKKK......",
    "..............................................KKKKKHHKKK.....",
    ".............................................KKKKHHHHHKK.....",
    ".....................KKKKKKKKKKK.............KKHGGGHYYKKK....",
    ".................KKKKKKKKKKKKKKKKKKK........KKKHYYGHYYHKK....",
    "..............KKKKKKKKnnnnnnnnnKKKKKKKK.....KKHGYYGGHHHKKK...",
    "...........KKKKKKKnnnnnnnnnnnnnnnnnKKKKK....KKHGYYGGGHHHKKK..",
    "........KKKKKKKnnnnnbbbbbbbbbbbbbnnnnnKKK...KKHGYYYGGHHYYKK..",
    ".......KKKKKaannnnbbbbbbbbbbbbbbbbbnnnnKKK.KKKGGGYYGGGHYYKKK.",
    ".....KKKKaaadnnnbbbbQQQQQQQQQQQQQbbbbnnnKK.KKHGGGYYGGGGHHHKK.",
    "....KKKKacdddnnnbQQQQQQQQQQQQQQQQQQQbnnnKK.KKHHGGYYGGGGGHHKKK",
    "...KKKaadnnddnnnbQQQQQQQQQQQQQQQQQQQbnnnKK.KKKHOGYYGGGGGHYYKK",
    "...KKaadnnnddannnQQQQQQQQQQQQQQQQQQQnnnaKK.KKKHHGGGGGGGGOYYKK",
    "..KKKadnnndccaannnnnQQQQQQQQQQQQQnnnnnabKKKKKacHHGGGGGGGOHKKK",
    "..KKacnnnccaaKbaaannnnnnnnnnnnnnnnnaaabbKKKKacndHOOOGGGOHKKK.",
    ".KKKannndaaKKadWWWWWWWWWWWWWWdddddddddddaKKKacnddHOOOOOHHKK..",
    ".KKacnndcaKKKaddddddddddddddddddddddddddaKKacndddHHHHHHHKKK..",
    ".KKacdddaKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKacnddddcHHHKKKKK...",
    "KKKadddcaKKKKKbccdnWWnddddddddddddccccbbKacnddddccaaKKKKK....",
    "KKacdddaKKK.KKbccdnWWnddddddddddddccccbbKacnddddccaKKK.......",
    "KKacdddaKK..KKbbWbnWWnddddddddddddbWbcbbacnddddccaKKK........",
    "KKacdddaKK..KKbbbbbWWndddddddddddbbbbbbbcnddddccaaKK.........",
    "KKacdddaKK..KKbbbbnWWnddddddddddddbbbcbbcddddccaaKKK.........",
    "KKaccdddKKK.KKbccdnWWnddddddddddddccccbbdddddccaKKK..........",
    "KKKacdddaKK.KKbccdnWWnddddddddddddccccbbddddccaaKK...........",
    ".KKacddddKKKKKbccdnWWnddddddddddddccccbbdddccaaKKK...........",
    ".KKaccdddaKKKKbccdnWWnddddddddddddccccbbddcccaKKK............",
    ".KKKacdddddKKKbccdnWWnddddddddddddccccbbddccaaKK.............",
    "..KKaccddddddKbccdnnnnddddddddddddccccbbdccaaKKK.............",
    "..KKKaccddddddbccdnnnnddddddddddddccccbbccaaKKK..............",
    "...KKaacccddddbccdnnnnddddddddddddccccbbccaaKK...............",
    "...KKKaaccccddbccdnnnnddddddddddddccccbbcaaKKK...............",
    "....KKKKacccccbccdnnnnddddddddddddccccbbaaKKK................",
    ".....KKKKaaaccbccdnnnnddddddddddddccccbbaaKK.................",
    ".......KKKKKaabccdnnnnddddddddddddccccbbaKKK.................",
    "........KKKKKacnnnnnnnnnnnnnnnnnncccccccaKK..................",
    "...........KKacnnnnnnnnnnnnnnnnnncccccccaKK..................",
    "...........KKaccccccccccccccccccccccccccaKK..................",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK..................",
    "...........KKKKKbbbbbbbbbbbbbbbbbbbbbbKKKKK..................",
    "............KKKKKbbbbbbbbbbbbbbbbbbbbKKKKK...................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKK......................",
    "................KKKKKKKKKKKKKKKKKKKKKK......................."
  ] };

  const droplet = { x: 56, y: 30, rows: [
    "..b..",
    ".bdb.",
    "bdndb",
    "bWddb",
    ".bcb."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const pour = Math.min(1, Math.max(0, (t - 4) / 9), Math.max(0, (37 - t) / 9));
    tilt(can, 25, 27, 0.57 * pour);
    for (const start of [13, 18, 23, 27]) {
      const age = t - start;
      if (age >= 0 && age < 9) {
        const dx = Math.round(0.65 * age);
        const dy = Math.floor(age * age / 4) - 2;
        paint(droplet, dx, dy);
      }
    }
    return canvas;
  };
})();
return wateringcan_16bit;
},
function(){
const observatory_16bit = (() => {
  // 星見の天文台　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const dome = { x: -2, y: 1, rows: [
    "..................KKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKabbbbbbDDDDDDDDKKKKK...............",
    "............KKKKKabbbbcbbDCCKKDDDDDaKKKKK.............",
    "...........KKKKabbbbccbbbCCCKKKKKKDDDaKKKK............",
    "..........KKKabbbbcddcbbDCCKKKKKKKKKDDaaKKK...........",
    ".........KKKabbbcdddcbbbCCCKKKKKKKKKKDDaaKKK..........",
    "........KKKabbcddddcbbbDCCKKKKKKKKKKKKDDDaKKK.........",
    ".......KKKabbcddddccbbDCCCKKKKKKKKKKKKKDDDaKKK........",
    "......KKKabbcdddddcbbbCCCKKKKKKKKKKKKKKKDDDaKKK.......",
    "......KKabbccddddcbbbDCCDKKKKKKKKKKKKKKKKDDaaKK.......",
    ".....KKKabccddddccbbbCCCKKKKKKKKKKKKKKKKKKDDaKKK......",
    "....KKKabccddddccbbbbCCDKKKKKKKKKKKKKKKKKKKDaaKKK.....",
    "....KKabccdddcccbbbbAAADKKKKKKKKKKKKKKKKKKKKDaaKK.....",
    "....KKabccccccccbbbbAADKKKKKKKKKKKKKKKKKKKKKDaaKK.....",
    "...KKKabcccccccbbbbbAADKKKKKKKKKKKKKKKKKKKKKDDaKKK....",
    "...KKabccccccccbbbbbAADKKKKKKKKKKKKKKKKKKKKKDDaaKK....",
    "...KKabcccccccbbbbbAAADKKKKKKKKKKKKKKKKKKKKKDDDaKK....",
    "..KKKabcccccccbbbbbAADKKKKKKKKKKKKKKKKKKKKKKDDDaKKK...",
    "..KKabbcccccccbbbbbAADKKKKKKKKKKKKKKKKKKKKKKKDDaaKK...",
    "..KKabbcccccccbbbbbAADKKKKKKKKKKKKKKKKKKKKKKKDDaaKK...",
    "..KKabcccccccbbbbbAAADKKKKKKKKKKKKKKKKKKKKKKKDDaaKK...",
    "..KKabcccccccbbbbbAADKKKKKKKKKKKKKKKKKKKKKKKKDDaaKK...",
    "..KKabccccbbbbbbbbAADKKKKKKKKKKKKKKKKKKKKKKKKDDaaKKK..",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "KKKbbddddddddddddddddddddddddddddbbbbbbbbbbbbbbbbbbKKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKKbbbAAAAAAAAAAAAAAAAAAbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKBASSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBBKKKK..",
    "...KKKBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK...",
    "....KKBACCCCCWWWWWWWWWWWWWWWWWWWWCCCCAAAAAAAAABBKK....",
    "....KKBACCCCCWWWaaaaaWAAAAAWWWWWWCCCCAAAAAAAAABBKK....",
    "....KKBACCCCCWWaaaaaaaAAAAAWWWWWWCCCCCCCCAAAAABBKK....",
    "....KKBACAAAAAadWWdddbaWWWWWWWDDDDDDDDCCCAAAAABBKK....",
    "....KKBACAAAAAadWWdddbaWWWWWWDDHHHHHHDDCCAAAAABBKK....",
    "....KKBACCCCCAaddddddbaWWWWWDDHHHHHHHHDDCAAAAABBKK....",
    "....KKBACCCCCAaddddddbaWWWWDDHJJJJJHHHHDDAAAAABBKK....",
    "....KKBACCCCCWabbbbbbbaWWWWDDHOOJJJHHHHDDAAAAABBKK....",
    "....KKBACCCCCWabbbbbbbaWWWWDDHOOJJJHHHHDDAAAAABBKK....",
    "....KKBACCCCCWWbbbbbbbWWWWWDDHOOJJJHHHHDDAAAAABBKK....",
    "....KKBACCCCCWWWaaaaaWWWWWWDDHOOJJJHHHHDDAAAAABBKK....",
    "....KKBACCCCCWWWWWWWWWWWWWWDDHOOJJJHHHHDDAAAAABBKK....",
    "....KKBACCCCCWWWWWWWWWWWWWWDDHOOJJJGGGHDDAAAAABBKK....",
    "....KKBACCCCCWWWWWWAAAAAWWWDDHOOJJJGGGHDDAAAAABBKK....",
    "....KKBACCCCCWWWWWWAAAAAWWWDDHOOJJJGGGHDDAAAAABBKK....",
    "....KKBACCAAAAAWWWWWWWWWWWWDDHOOJJJHHHHDDAAAAABBKK....",
    "....KKBBCCAAAAAWWWWWWWWWWWWDDHOOJJJHHHHDDAAAABBBKK....",
    "....KKKBBCCCCWWWWWWWWWWWWWWDDHOOJJJHHHHDDAAABBBKKK....",
    ".....KKKBBCCCCCCCCCCCCCCCCCCDDOOJJJHHHDDAAABBBKKK.....",
    "......KKKBBAAAAAAAAAAAAAAAAAADDHHHHHHDDAAABBBKKK......",
    ".......KKKBBBBBBBBBBBBBBBBBBBBDDDDDDDDBBBBBBKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const scope = { x: 23, y: 2, rows: [
    ".......................KKKK........",
    ".....................KKKKKKK.......",
    "...................KKKKKHHKKK......",
    "..................KKKKHHGGHKK......",
    "..................KKHGGGGaGKKKK....",
    ".................KKKHGGGGGaaKKKK...",
    "...............KKKKKHHGGGGadaaKKK..",
    ".............KKKKKHHTHGGGGGadaaKK..",
    "...........KKKKKHHTTTYHGGGGadaaKKK.",
    "..........KKKKHHTTTYYYHGGGGGadaaKK.",
    ".........KKKHHHTTYYYYYTHGGGGaaaaKKK",
    ".........KKHHTTYYYYYTTTHGGGGGaaaaKK",
    ".......KKKKHTYYYYYTTTTOOHGGGGaaaaKK",
    ".....KKKKKKGHYYYTTTTOOOOHGGGGGaaHKK",
    "...KKKKKGGGGHTTTTTOOOOOTTHGGGGHHKKK",
    ".KKKKKGGGGGGOHTTOOOOOTTTHHGGHHKKKK.",
    "KKKKGGGGGOOOOHOOOOOTTTHHHHHHHKKKK..",
    "KKGGGGGOOOOOOOOOOTTTHHHHKKHKKKK....",
    "KKGGGOOOOOOHHHHHTTHHHKKKKKKKKK.....",
    "KKOOOOOOOHHHHHHHHHHKKKKKKKKK.......",
    "KKOOOOOHHHHHHKKHHKKKKK.............",
    "KKHHHHHHHHHKKKKKKKKK...............",
    "KKHHHHHHHKKKKKKKKK.................",
    "KKKKKKKKKKKK.......................",
    ".KKKKKKKKK........................."
  ] };

  const joint = { x: 19, y: 16, rows: [
    ".....KKK.....",
    "...KKAAAKK...",
    "..KDAAAAADK..",
    ".KDAABBBAADK.",
    ".KAABGGGBAAK.",
    "KDABBGGGBBADK",
    "KDABBGGGBBADK",
    "KDDBBBBBBBDDK",
    ".KDDBBBBBDDK.",
    ".KDDDBBBDDDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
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
    const t = frame % 64;
    const aim = (1 - Math.cos(t * Math.PI / 32)) / 2;
    paint(dome);
    tilt(scope, 25, 22, 0.13 - 0.48 * aim);
    paint(joint);
    return canvas;
  };
})();
return observatory_16bit;
},
function(){
const willow_16bit = (() => {
  // しだれ柳　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const trunk = { x: 0, y: -1, rows: [
    ".................KKKKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK................",
    "..........KKKKKKKKNNNNNNNNNUUUNKKKKKKKK.............",
    "........KKKKKKNNNUUUUUUUUUUUUUUUUNNKKKKKK...........",
    ".......KKKKNNUUUUUUUUUUUULLLUUUUUUNNNNKKKK..........",
    ".....KKKKNNUUUUUUUUUUUULLLLLLLUUUUUNNNNNKKKK........",
    "....KKKKNUUUUULLLUUUUULLLLLLLLLUUUUUUUNNNKKKK.......",
    "...KKKNNUUUULLLLLLLUULLLLLLLLLLLUUUUUUUUUNNKKK......",
    "...KKNNUUUULLLLLLLLLUULLLLLLLLLUULLLUUUUUUNNKKK.....",
    "..KKKNUUUULLLLLLLLLLLUULLLLLLLULLLLLLLUUUUUNVKKK....",
    "..KKNUUUUUULLLLLLLLLUUUUULLLUULLLLLLLLLUUUUNNVKKK...",
    ".KKKUULLLUUULLLLLLLUUUUUUUUUULLLLLLLLLLLUUUUNVVKKK..",
    ".KKULLLLLLLUUULLLUUUUUUUUUUUUULLLLLLLLUUUUUUUUUVKK..",
    "KKKLLLLLLLLUUUUUUUUUUUUUUUUUUUULLLLLLUULLLUUUUUUKKK.",
    "KKLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUULLLULLLLLLLUUUUUKK.",
    "KKULLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUULLLLLLLLLUUUUKKK",
    "KKUULLLLLLLUUUUUUUUUUUUUUUUUUUUUUUULLLLLLLLLLLUUUUKK",
    "KKKUUULLLUUUUUUUUUUUUUUUUUUUUUUUUUUULLLLLLLLLUUUUUKK",
    ".KKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNUULLLLLLLUUUUUUKK",
    ".KKKUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNUUULLLUUUUUUUKKK",
    "..KKKUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNUUUUUUUUUUUUUKK.",
    "...KKKVVUUUNNNNNNUUUUUUUNNNNNNNNNNNNNUUUUUUUUUUUKKK.",
    "....KKKVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUUUKKK..",
    ".....KKKVVVVVVNNNNNNNNNNNNNNNNNNNNNVVVVVVUUUVKKKK...",
    "......KKKVVVVVVVVVNNNNNNNNNNNNNVVVVVVVVVVVVVKKKK....",
    ".......KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK......",
    "........KKKjjVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK.......",
    ".........KKjjjHVVVVVVVVVVVVVVVVVVVVVVVjKKKK.........",
    ".........KKKjjHHHHHVVVVVVVVVVVVVVVHjjjKKK...........",
    "..........KKjjjHHHHjjjjjKjjHHHHJJHjjjKKK............",
    "..........KKjjjjHHHJHjjjjjHHHJJJJHjjKKK.............",
    "..........KKKjjjjjHHJJHjjjHHJJJJHjjKKK..............",
    "...........KKKjjjjjHHJJJHjJJJJJHjKKKK...............",
    "............KKKjjjjjHHOJJJJJJJHjKKKK................",
    ".............KKKKjjjjjHOJJJJJJHKKK..................",
    "..............KKKKjjjjHOJJJJJHjKK...................",
    "................KKKjjjjHOJJJHjjKK...................",
    ".................KKjjjjHOJJJHjjKK...................",
    ".................KKKjjjjHTJJHjjKK...................",
    "..................KKjjjjHTJJHjjKK...................",
    "..................KKjjjjTJJJHjjKK...................",
    "..................KKKjjjTJJHHHjKK...................",
    "...................KKjjHTJJHHHjKK...................",
    "..................KKKjjTJJJHHHjKK...................",
    "..................KKjjjTJJJHHHjKKK..................",
    ".................KKKjjjJJJHHHHjjKK..................",
    ".................KKjjjJJJJHHHHjjKKK.................",
    "................KKKjjJJJJHHHHHHjjKKK................",
    "...............KKKjjJJJJJjHHHHHHjjKKK...............",
    "..............KKKKjJJJJJjjjHHHHHHjKKKKK.............",
    "............KKKKjHJJJJHHjjjjHHHHHHjjKKKKK...........",
    "...........KKKKHHJJHHHHjjjKjjjHHHHHjjjKKKKK.........",
    "..........KKKjHHHHHHHHjjjKKKjjjjjjHHjjjjKKKK........",
    "..........KKjjjjjjjjjjjjKKKKKjjjjjjjjjjjjjKK........",
    "..........KKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKK...KKKKKKKKKKKKKKK........."
  ] };

  const frond0 = { x: -1, y: 15, rows: [
    "...VU......",
    "..VUUUUV...",
    ".VVULLUUVV.",
    ".VULLLUUUV.",
    "KNULLUUUNVK",
    "KULLLUUNNVK",
    "KULLUUUNNVK",
    "KNUUUUUNNVK",
    "KVUULLUUVVK",
    "KVULLLUUUVK",
    "KVULLUUUVVK",
    "KULLLUUNVK.",
    "KULLUUUNVK.",
    ".KUUUUUNVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUVK.",
    "KULLLUUVVK.",
    "KULLUUUVVK.",
    ".KUUUUUVVK.",
    ".KUULLUUK..",
    ".KULLLUUUK.",
    ".KULLUUUK..",
    "KULLLUUK...",
    "KULLUUUK...",
    ".KUUUUK....",
    ".KUUUUK....",
    "..KUUK.....",
    "..KUK......",
    "...K......."
  ] };

  const frond1 = { x: 7, y: 9, rows: [
    "...VU......",
    "..VUUUUV...",
    ".VVULLUUVV.",
    ".VULLLUUUV.",
    "KNULLUUUNVK",
    "KULLLUUNNVK",
    "KULLUUUNNVK",
    "KNUUUUUNNVK",
    "KVUULLUUVVK",
    "KVULLLUUUVK",
    "KVULLUUUVVK",
    "KULLLUUNVVK",
    "KULLUUUNVK.",
    ".KUUUUUNVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUVK.",
    "KULLLUUNVK.",
    "KULLUUUVVK.",
    ".KUUUUUVVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUK..",
    "KULLLUUVK..",
    "KULLUUUVK..",
    ".KUUUUVK...",
    ".KUUUUVK...",
    "..KUUVK....",
    "..KUKVK....",
    "...K.K....."
  ] };

  const frond2 = { x: 14, y: 7, rows: [
    "...VU......",
    "..VUUUUV...",
    ".VVULLUUVV.",
    ".VULLLUUUV.",
    "KNULLUUUNVK",
    "KULLLUUNNVK",
    "KULLUUUNVVK",
    "KVUUUUUNVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUVK.",
    "KULLLUUVVK.",
    "KULLUUUVVK.",
    ".KUUUUUVK..",
    ".KUULLUUK..",
    ".KULLLUUUK.",
    ".KULLUUUK..",
    "KULLLUUK...",
    "KULLUUUK...",
    ".KUUUUK....",
    ".KUUUUK....",
    "..KUUK.....",
    "..KUK......",
    "...K......."
  ] };

  const frond3 = { x: 21, y: 5, rows: [
    "...VU......",
    "..VUUUUV...",
    ".VVULLUUVV.",
    ".VULLLUUUV.",
    "KNULLUUUNVK",
    "KULLLUUNVVK",
    "KULLUUUNVK.",
    ".KUUUUUNVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUK..",
    "KULLLUUVK..",
    "KULLUUUVK..",
    ".KUUUUVK...",
    ".KUUUUVK...",
    "..KUUVK....",
    "..KUKVK....",
    "...K.K....."
  ] };

  const frond4 = { x: 29, y: 8, rows: [
    "...VU......",
    "..VUUUUV...",
    ".VVULLUUVV.",
    ".VULLLUUUV.",
    "KNULLUUUNVK",
    "KULLLUUNNVK",
    "KULLUUUNNVK",
    "KVUUUUUNVVK",
    "KVUULLUUVVK",
    "KVULLLUUUK.",
    ".KULLUUUVK.",
    "KULLLUUNVK.",
    "KULLUUUNVK.",
    ".KUUUUUVVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUK..",
    "KULLLUUVK..",
    "KULLUUUVK..",
    ".KUUUUVK...",
    ".KUUUUVK...",
    "..KUUVK....",
    "..KUKVK....",
    "...K.K....."
  ] };

  const frond5 = { x: 36, y: 11, rows: [
    "...VU......",
    "..VUUUUV...",
    ".VVULLUUVV.",
    ".VULLLUUUV.",
    "KNULLUUUNVK",
    "KULLLUUNNVK",
    "KULLUUUNNVK",
    "KNUUUUUNNVK",
    "KVUULLUUVVK",
    "KVULLLUUUVK",
    "KVULLUUUVVK",
    "KULLLUUNVVK",
    "KULLUUUNVK.",
    ".KUUUUUNVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUVK.",
    "KULLLUUNVK.",
    "KULLUUUVVK.",
    ".KUUUUUVVK.",
    ".KUULLUUVK.",
    ".KULLLUUUK.",
    ".KULLUUUK..",
    "KULLLUUVK..",
    "KULLUUUVK..",
    ".KUUUUVK...",
    ".KUUUUVK...",
    "..KUUVK....",
    "..KUKVK....",
    "...K.K....."
  ] };

  const frond6 = { x: 44, y: 16, rows: [
    "..VU.....",
    "..VUUU...",
    ".VULLUUV.",
    ".VLLLUUU.",
    "KULLUUUVK",
    "KLLLUUNVK",
    "KLLUUUNVK",
    "KUUUUUNK.",
    "KVULLUUK.",
    "KVLLLUUUK",
    "KULLUUUK.",
    "KLLLUUVK.",
    "KLLUUUVK.",
    "KUUUUUVK.",
    "KVULLUUK.",
    ".KLLLUUUK",
    "KULLUUUK.",
    "KLLLUUK..",
    "KLLUUUK..",
    "KUUUUK...",
    ".KUUUK...",
    ".KUUK....",
    ".KUK.....",
    "..K......"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(trunk);
    const wind = t * Math.PI / 28;
    [frond0, frond1, frond2, frond3, frond4, frond5, frond6].forEach((frond, i) => {
      bend(frond, j => {
        const distance = j / frond.rows.length;
        const gust = (1 + Math.sin(wind - 0.3 * i - distance * 1.5)) / 2;
        return 5 * distance * distance * gust;
      });
    });
    return canvas;
  };
})();
return willow_16bit;
},
function(){
const checkpoint_16bit = (() => {
  // 通過地点の旗　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const pole = { x: -2, y: -3, rows: [
    "...........KKKKK.............",
    ".........KKKKKKKKK...........",
    "........KKKKGGGKKKK..........",
    ".......KKKGGGGGGGKKK.........",
    ".......KKHYWWYGGGHKK.........",
    "......KKKGYWWYGGGGKKK........",
    "......KKHGYYYYGGGGHKK........",
    "......KKHGGGGGGGGGHKK........",
    "......KKHHGGGGGGGHHKK........",
    "......KKKHGGGGGGGHKKK........",
    "......KKKHHHGGGHHHKKK........",
    "......KKHOHHHHHHHOHKK........",
    "......KKKOOOHHHOOOKKK........",
    ".......KKKHHHHHHHKKK.........",
    "........KKKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".........KKAWWABBKK..........",
    ".......KKKKAWWABBKKKKK.......",
    "......KKKKKAWWABBKKKKKK......",
    ".....KKKCCCCCCCCCCCCSKKK.....",
    "...KKKKSCCCCCCCCCCCCSSKKKK...",
    "..KKKKKSSSSSSSSSSSSSSSKKKKK..",
    ".KKKDBBSSSSSSSSBBBBBBSBBDKKK.",
    "KKKAAAAASSSSSSSBBBBBBAAAADKKK",
    "KKDAAAAASSSSSSSBBBBBBAAAABDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKDDDBBBBBSSSSSSSSSSBBBBDDDKK",
    "KKKDDDDDDDSSSSSSSSSSDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const flag = { x: 13, y: 7, rows: [
    ".KKKK.....................................",
    "KKKKKKKK..................................",
    "KKaaKKKKKKK...............................",
    "KKGGcaaKKKKKKK............................",
    "KKGGdddcaaKKKKKKK.........................",
    "KKGGddddddcaaKKKKKKK......................",
    "KKGGccdddddddccaKKKKKKKK..................",
    "KKGGcccccdddddWdccaKKKKKKKK...............",
    "KKGGccccccccdWWWddddcaaKKKKKKK............",
    "KKGGcccccccccWWWdddddddbaaKKKKKKK.........",
    "KKGGccccccccWWWWWccdddddddbaaKKKKKKK......",
    "KKGGcccWWWWWWWWWWWWWWWdddddddbaaKKKKKKK...",
    "KKGGccccWWWWWWWWWWWWWccccddddddbbaaKKKKKK.",
    "KKGGccccccWWWWWWWWWcccccccccdddcbbbbaaKKKK",
    "KKGGcccccccWWWWWWWccccccccccccccccbbbbaaKK",
    "KKGGcccccccWWWWWWWccccccccccbbbbbbbbaaKKKK",
    "KKGGccccccWWWWWWWWWccbbbbbbbbbbbaaaKKKKKK.",
    "KKGGccccccWWWWcWWWWbbbbbbbbbbaaaKKKKKKK...",
    "KKGGcccccWWWcccbbWWWbbbbbbaaaaKKKKKK......",
    "KKGGcccccWcbbbbbbbbWbbaaaaaKKKKKK.........",
    "KKGGccccbbbbbbbbbbbaaaaaKKKKKKK...........",
    "KKGGcbbbbbbbbbbaaaaaaKKKKKKK..............",
    "KKGGbbbbbbbbaaaaaaKKKKKKK.................",
    "KKGGbbbbbaaaaaaKKKKKKK....................",
    "KKGGbaaaaaaaKKKKKKK.......................",
    "KKGGaaaaaaKKKKKK..........................",
    "KKaaaaaKKKKKK.............................",
    "KKaaKKKKKKK...............................",
    "KKKKKKKK..................................",
    ".KKKK....................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(pole);
    const stage = (t + 30) % 60;
    const rise = Math.max(0, 1 - stage / 23);
    const y = Math.round(13 * rise * rise);
    flag.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const wave = Math.round(i / 16 * Math.sin(t * Math.PI / 10 - i / 7));
        dot(flag.x + i, flag.y + j + y + wave, row[i]);
      }
    });
    return canvas;
  };
})();
return checkpoint_16bit;
},
function(){
const windchime_16bit = (() => {
  // 金魚の風鈴　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const glass = { x: 0, y: -2, rows: [
    "..................KKKK...................",
    ".................KKKKKK..................",
    ".................KKHHKK..................",
    ".................KKHHKK..................",
    "................KKKHHKKK.................",
    "...............KKKKHHKKKK................",
    "...............KKGGGGGOKKK...............",
    "..............KKKGGGGGOOKKK..............",
    "...........KKKKKKGGGGGOOKKKKKK...........",
    ".........KKKKKKbbdddddddbbKKKKKK.........",
    ".......KKKKKbnnnnnnnnnnnddddbKKKKK.......",
    "......KKKKbnnnnnnnnnnnnnnnddddbKKKK......",
    ".....KKKbnnnnnnnnnnnnnnnnnnnddddbKKK.....",
    "....KKKbnnnnnnnnnnnnnnnnnnnnnddddbKKK....",
    "...KKKbnnnnnnnWWWWWWWnnnnnnnnnddddbKKK...",
    "..KKKbnnnnndddWWWWWWWWWWCnnnnndWdddbKKK..",
    "..KKbnnnnWWWWdWWWWWWWWWWWWCnnnddddddbKK..",
    ".KKKbnnnWWWWddWWWEEWWWWWWWWdddnnddddbKKK.",
    ".KKbnnnWWWWWWWWWWEEEEEWWWWWdWdnnnddddbKK.",
    "KKKbnnWWWWWWWWWWWEERRRRRRRWdddCnnddddbKKK",
    "KKbdnnWWWWERWWWWWRRPPPRRRRRRWCCCndddddbKK",
    "KKbnnnWWWWEERRWWRPPPWWPPRFFFRCCCCnddddbKK",
    "KKbnnWWWWWEERRRRRPPPPPPPFFKKFWCCCnddddbKK",
    "KKbnnWWWWWWEERRRRPPPPPPPFFKKFRCCCnddddbKK",
    "KKbnnWWWWWWEERRERRRPPPRRFFFFFECCCCddddbKK",
    "KKbnnCWWWWEEEERERRRRRRRRRFFFRECCCCddddbKK",
    "KKbdnCWWWWEEERRRERRRRRRRRRRRECCCCCddddbKK",
    "KKbbnnWWWEERRRRREEERRRRRRREEWCCCCdddddbKK",
    "KKbbnnCWWERREEWWWWEEEEEEEEEWCCCCCdddddbKK",
    "KKKbbnCCEEWWWWWWWWWWWWWWWWWCCCCCCddddbKKK",
    ".KKddnnCCWWWWWWWWWWWWWWWWWCCCCCCdddddbKK.",
    ".KKKdddddCCaaaaaaaaaaaaaaaaaaadddddddKKK.",
    "..KKbdddaaaacccccccccccccccccaaaaddddKK..",
    "..KKKbdaccccnnnnnnnnnnnnnnnnnccccaddKKK..",
    "...KKKaccnnnnnnnnnnnnnnnnnnnnnnnccadKK...",
    "...KKaccnnnnnnnnnnnnnnnnnnnnnnnnnccaKK...",
    "...KKKaccnnnnnnnnnnnnnnnnnnnnnnnccaKKK...",
    "....KKKaccccnnnnnnnnnnnnnnnnnccccaKKK....",
    ".....KKKaaaacccccccccccccccccaaaaKKK.....",
    "......KKKKKaaaaaaaaaaaaaaaaaaaKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const paper = { x: 14, y: 31, rows: [
    "....KKKKK...",
    "...KGGGGGK..",
    "...KGGGGGK..",
    "..KHGGGGGHK.",
    "..KHGGGGGHK.",
    "..KHGGGGGHK.",
    "...KHHHHHK..",
    "....KHHHK...",
    "....KKKK....",
    ".KKKKKKKKKK.",
    "KaaaaaaaaaaK",
    "KabnnnnnbaaK",
    "KaccbGGbbaaK",
    "KaccbGGbbaaK",
    "KaccbbbbbaaK",
    "KaccbbbbbaaK",
    "KaccbbbbbaaK",
    "KaccbnbbbaaK",
    "KaccnWnbbaaK",
    "KacnWWWnbaaK",
    "KaccnWnbbaaK",
    "KaccbnbbbaaK",
    "KaccbbbbbaaK",
    "KaccbbbbbaaK",
    "KaccbbbbbaaK",
    "KabbbbbbbaaK",
    "KaaaaaaaaaaK",
    "KaaaaaaaaaaK",
    ".KKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 10, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const angle = t * Math.PI / 28;
    paint(glass);
    bend(paper, (j) => j * 0.44 * Math.sin(angle - j / 25));
    if (t > 6 && t < 23) {
      const x = 9 + t;
      const y = 8 + Math.round((x - 20) ** 2 / 31);
      shine(x, y, Math.min(2, t - 7, 22 - t));
    }
    return canvas;
  };
})();
return windchime_16bit;
},
function(){
const headphones_16bit = (() => {
  // 音声ガイド　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const headband = { x: 0, y: -2, rows: [
    "......................KKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKaaaaaaaKKKKKKKK...............",
    ".............KKKKKKaaaaaaaaaaaaaaaKKKKKK.............",
    "............KKKKaaaaaaaSSSSSSSaaaaaaaKKKK............",
    "..........KKKKaaaaaSSSSSSSSSSSSSSSaaaaaKKKK..........",
    ".........KKKKaaaaSSSSSSbbbbbbbSSSSSSaaaaKKKK.........",
    "........KKKaaaaCCWWWWCbbbbbbbbbbbbSSSSaaaaKKK........",
    ".......KKKaaaSSCCCCCCCbaaaaaaabbbbbbSSSSaaaKKK.......",
    "......KKKaaaSSSbbbbbaaaaaaaaaaaaabbbbbSSSaaaKKK......",
    ".....KKKaaaSSAAbbbaaaaaKKKKKKKaaaaabbbbSSSaaaKKK.....",
    ".....KKaaaSSAAAbaaaaKKKKKKKKKKKKKaaaabbbSSSaaaKK.....",
    "....KKKaaSSAAAbaaaKKKKKK.....KKKKKKaaabbbSSSaaKKK....",
    "...KKKaaSSAAAbaaaKKKK...........KKKKaaabbbSSSaaKKK...",
    "...KKaaaSSAAbaaKKKK...............KKKKaabbbSSaaaKK...",
    "..KKKaaSSAAAaaKKKK.................KKKKaabbbSSaaKKK..",
    "..KKaaaSAAAaaaKK.....................KKaaabbSSaaaKK..",
    "..KKaaSAAAbaaKKK.....................KKKaabbbSSaaKK..",
    ".KKKaaSAAbaaKKK.......................KKKaabbSSaaKKK.",
    ".KKaaSSbbbaaKK.........................KKaabbbSSaaKK.",
    ".KKaaSSbbaaKKK.........................KKKaabbSSaaKK.",
    ".KKaaSSbbaaKK...........................KKaabbSSaaKK.",
    "KKKBAAAAABaKK...........................KKaBAAAAABKKK",
    "KKaBWWAAABKKK...........................KKKBWWAAABaKK",
    "KKaBWWAAABKK.............................KKBWWAAABaKK",
    "KKaBWWAAABKK.............................KKBWWAAABaKK",
    "KKaBWWAAABKK.............................KKBWWAAABaKK",
    "KKaBWWAAABKK.............................KKBWWAAABaKK",
    "KKaBAAAAABKK.............................KKBAAAAABaKK",
    "KKKBAAAAABKK.............................KKBAAAAABKKK",
    ".KKBAAAAABKK.............................KKBAAAAABKK.",
    ".KKBBBBBBBKK.............................KKBBBBBBBKK.",
    ".KKBBBBBBBKK.............................KKBBBBBBBKK.",
    ".KKKKKKKKKKK.............................KKKKKKKKKKK.",
    "..KKKKKKKKK...............................KKKKKKKKK.."
  ] };

  const leftPad = { x: -2, y: 19, rows: [
    "...........KKKKKK....",
    "..........KKKKKKKK...",
    ".........KKKaaaaKKK..",
    "........KKKadddaaKKK.",
    ".....KKKKKadddddaaKKK",
    "....KKKKKadddddddaaKK",
    "...KKKaaaadnWWdddcaKK",
    "..KKKabbbadnWWdddcaKK",
    ".KKKacccbadnWWdddcaKK",
    "KKKadddccadnWWdddcaKK",
    "KKacnndccadnWWdcccaKK",
    "KKacnndccadnnndcccaKK",
    "KKacnndccadnnndcccaKK",
    "KKacdddccadnnndcccaKK",
    "KKacdddccadnnndcccaKK",
    "KKacdddccadnnndcccaKK",
    "KKaccccccadnnndcccaKK",
    "KKabcccccadnnndcccaKK",
    "KKabbcccbadnnndcccaKK",
    "KKabbbbbbadnnndcccaKK",
    "KKabbbbbbadnnndcccaKK",
    "KKaabbbbbadddddcccaKK",
    "KKKaabbbbadddddcccaKK",
    ".KKKaabbbacdddddccaKK",
    "..KKKaaaaaccdddcccaKK",
    "...KKKaaaaaccccccaaKK",
    "....KKKKKKaaccccaaKKK",
    ".....KKKKKKaaccaaKKK.",
    ".........KKKaaaaKKK..",
    "..........KKKKKKKK...",
    "...........KKKKKK...."
  ] };

  const rightPad = { x: 34, y: 19, rows: [
    "....KKKKKK...........",
    "...KKKKKKKK..........",
    "..KKKaaaaKKK.........",
    ".KKKaadddaKKK........",
    "KKKaadddddaKKKKK.....",
    "KKaadddddddaKKKKK....",
    "KKacdddWWndaaaaKKK...",
    "KKacdddWWndabbbaKKK..",
    "KKacdddWWndabcccaKKK.",
    "KKacdddWWndaccdddaKKK",
    "KKacccdWWndaccdnncaKK",
    "KKacccdnnndaccdnncaKK",
    "KKacccdnnndaccdnncaKK",
    "KKacccdnnndaccdddcaKK",
    "KKacccdnnndaccdddcaKK",
    "KKacccdnnndaccdddcaKK",
    "KKacccdnnndaccccccaKK",
    "KKacccdnnndacccccbaKK",
    "KKacccdnnndabcccbbaKK",
    "KKacccdnnndabbbbbbaKK",
    "KKacccdnnndabbbbbbaKK",
    "KKacccdddddabbbbbaaKK",
    "KKacccdddddabbbbaaKKK",
    "KKaccdddddcabbbaaKKK.",
    "KKacccdddccaaaaaKKK..",
    "KKaaccccccaaaaaKKK...",
    "KKKaaccccaaKKKKKK....",
    ".KKKaaccaaKKKKKK.....",
    "..KKKaaaaKKK.........",
    "...KKKKKKKK..........",
    "....KKKKKK..........."
  ] };

  const meter = { x: 20, y: 31, rows: [
    ".b.",
    "bnb",
    "bdb",
    "bbb"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(headband);
    paint(leftPad);
    paint(rightPad);
    for (let i = 0; i < 3; i++) {
      const wave = t * Math.PI * (i + 2) / 18 + 2 * i;
      const height = 3 + Math.round(6 + 5 * Math.sin(wave));
      const x = 20 + i * 5;
      for (let y = 0; y < height; y++) {
        span(x, 34 - y, 3, "b");
        span(x + 1, 34 - y, 1, i === 1 ? "X" : "d");
      }
      paint(meter, i * 5, 1 - height);
    }
    return canvas;
  };
})();
return headphones_16bit;
}
]);
