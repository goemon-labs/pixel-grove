window.pixelBatch("61-16bit",[
function(){
const diver_16bit = (() => {
  // 深海の潜水士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const hose = { x: 0, y: 7, rows: [
    ".........KKKKKKK.........",
    ".......KKKKKKKKKKK.......",
    "......KKKKjjjjjKKKK......",
    ".....KKKjjjJJJjjjKKK.....",
    "....KKKjjJJTTTJJjjKKK....",
    "...KKKjJJTTTTTTTJJjKKK...",
    ".KKKKjjJTTTJJJTTTJjjKK...",
    "KKKKKjJTTTJjjjJTTTJjKKK..",
    "KKHHHJTTTJjKKKjJTTTJjKK..",
    "KKHHHHHHJjKKKKKjJTTJjKKK.",
    "KKKjHHHHJjKK.KKjJTTTJjKK.",
    ".KKjJTTJjKKK.KKKjJTTJjKK.",
    "KKKjJTTJjKK...KKjJTTJjKK.",
    "KKHHHTTJjKK...KKjJTTJjKKK",
    "KKHHHHHHKKK...KKKjJTTJjKK",
    "KKjJHHHHKK.....KKjJTTJjKK",
    "KKjJTTJjKK.....KKjJTTJjKK",
    "KKjJTTJjKK.....KKjJTTJjKK",
    "KKHHHTJjKK.....KKjJTTJjKK",
    "KKHHHHHHKK.....KKjJTTJjKK",
    "KKjJHHHHKKK...KKKjJTTJjKK",
    "KKKjJTTJjKK...KKjJTTJjKKK",
    "KKKjJTTJjKK...KKjJTTJjKK.",
    "KKHHHTTJjKKK.KKKjJTTJjKK.",
    "KKHHHHHHJjKK.KKjJTTTJjKK.",
    "KKKKHHHHJjKKKKKjJTTJjKKK.",
    ".KKKjJTTTJjKKKjJTTTJjKK..",
    "..KKKjJTTTJjjjJTTTJjKKK..",
    "...KKjjJTTTJJJTTTJjjKK...",
    "...KKKjJJTTTTTTTJJjKKK...",
    "....KKKjjJJTTTJJjjKKK....",
    ".....KKKjjjJJJjjjKKK.....",
    "......KKKKjjjjjKKKK......",
    ".......KKKKKKKKKKK.......",
    ".........KKKKKKK........."
  ] };

  const suit = { x: 7, y: 24, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.....",
    "...KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK....",
    "...KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK....",
    "...KKjOOOOGGGGGGGGGGGGGGGGGGGGGGGOOOOOjKK....",
    "..KKKjOOOOGGYYHGGGGGGGGYYHGGGGGGGYYHOOjKKK...",
    ".KKKajOOOOOOYYHOOOOOOOOYYHOOOOOOOYYHOOjaKKK..",
    "KKKaccOOOOOOHHHOOOOOOOOHHHOOOOOOOHHHOObaaKKK.",
    "KKabcccjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjbbbaaKK.",
    "KKabcccbbbaabbbbbbbbbbaaabbbbbbbabcccbbbaaKK.",
    "KKabcccbbbaabbbbbbbbbbaaabbbbbbbabcccbbbaaKK.",
    "KKaacccbbaaabbbbbbbbbbaaabbbbbbbaacccbbaaaKK.",
    "KKOGGGGGGGOObbbbbbbbbbaaabbbbbbbOGGGGGGGOOKK.",
    "KKOGGGGGGGOObbbbbbbbbbaaabbbbbbbOGGGGGGGOOKK.",
    "KKOOOOOOOOOObbbbbbbbbbaaabbbbbbbOOOOOOOOOOKK.",
    "KKOOODDDDDDOHHHHHHHHHGGGGGGHHHHHOOODDDDDDOKK.",
    "KKaaBBBBBBDDHHHHHHHHHGHHHHGHHHHHaaBBBBBBDDKKK",
    "KKKDBBBBBBDDDHHHHHHHHGHHHHGHHHHHHDBBBBBBDDDKK",
    ".KKDBBBBBBDDDaaaaaaaaGGGGGGaaaaaaDBBBBBBDDDKK",
    ".KKKDDDDDDDDaaaaaaaaaaaaaaaaaaaaaaDDDDDDDDKKK",
    "..KKKDDDDDDaaaaaaaaaaaaaaaaaaaaaaaKDDDDDDKKK.",
    "...KKKKOGGGGGGOOOOKKKKKOGGGGGGOOOOKKKKKKKKK..",
    "....KKKOOOOOOOOOOODKKKKOOOOOOOOOOODKKKKKKK...",
    "....KKKBSSSSSSBBBBDDKKKBSSSSSSBBBBDDKKK......",
    "....KKDBSSSSSSBBBBDDDKDBSSSSSSBBBBDDDKK......",
    "....KKDBBBBBBBBBBBDDDKDBBBBBBBBBBBDDDKK......",
    "....KKDDDDDDDDDDDDDDDKDDDDDDDDDDDDDDDKK......",
    "....KKKDDDDDDDDDDDDDKKKDDDDDDDDDDDDDKKK......",
    ".....KKKDDDDDDDDDDDKKKKKDDDDDDDDDDDKKK.......",
    "......KKKKKKKKKKKKKKK.KKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKK...KKKKKKKKKKKKK........."
  ] };

  const helmet = { x: 5, y: -2, rows: [
    "..................KKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKJJJJJJJKKKKKKK............",
    ".........KKKKKKOOOOOOOOOJJJJJJKKKKK..........",
    "........KKKKOTTTTTTTTTOOOOOJJJJJKKKKK........",
    "......KKKKOTTTTTTTGGGGTTOOjjjjjjjJKKKKK......",
    ".....KKKKOTTTTTTGGGGGGGjjGGGYHGGGGjjKKKK.....",
    ".....KKOTTTTTTGGGGGGGjjGGGGGHHGGGGGGjjKKK....",
    "....KKKOTTTTGGGYYGGGjjGGGGaaaaaaaGGGGjjKKK...",
    "...KKKOTTTTGGGYYYGGjGGGGaacccccbbaaGGGGjKKK..",
    "...KKOOTTTTGYYYYTTjjGGGadddddccccbbaGGGjjKK..",
    "..KKKOTTTTGYYYYTTTjGGGdddddnnddcccbbaGGGjKKK.",
    "..KKOOTTTGGYYTTTTjGGGdddWWWWndddcccbbaGGGjKK.",
    "..KKOOTTTGGTTTTTTjGGadddWWWWddddccccbbaGGjKKK",
    ".KKKjjjjjTTTTTTTjOGGadddnnndddddccccbbaGGOjKK",
    "KKKJJJJJJJTTTTTTjGGGcddnnnddddddcccccbbGGGjKK",
    "KKjJTTHHJJjTTTTTjGGacdWWndddddddcccccbbaGGjKK",
    "KKjJTTHHJJjTTTTTjYHaccWWdddddddccccccbbaYHjKK",
    "KKjJJJHHJJjTTTTTjHHabcWWdddddcccccccbbbaHHjKK",
    "KKjJJJHHJJjTTTTTjGGabcccccccccccccccddbaGGjKK",
    "KKHHHHHHHHjTTTTTjOGaabcccccccccccccdddaaGOjKK",
    "KKHHHHHHHHjTTTTTjOGGabbcccccccccccdddbaGGOjKK",
    "KKjJJJHHJJjOOTTTjOGGaabbcccccccccdddbaaGGOjKK",
    "KKjJJJHHJJjOOOOOOjOGaaabbbcccccbdddbaaaGOjKKK",
    "KKKjjjHHjjOOOOOOOjOOGaaabbbbbbbbddbaaaGOOjKK.",
    ".KKKjjjjjJOOOOOOOOjOGGaaaabbbbbbbaaaaGGOjKKK.",
    "..KKKKHHJJJJOOOOOOjjOOGaaaaaaaaaaaaaGOOjjKK..",
    "...KKKKHHJJJJJJOOOOjjOOGaaaaaaaaaaaGOOjjKKK..",
    ".....KKKHHJJJJJJJJJJjjOOOGaaaaaaaGOOOjjKKK...",
    "......KKKHHJJJJJJJJJJjjOOOOOYHOOOOOOjjKKK....",
    ".......KKKHHHJJJJJJJJJJjjjOOHHOOOjjjKKKK.....",
    "........KKKKHHHJJJJJJJJJJJjjjjjjjKKKKKK......",
    ".........KKKKKHHHHHJJJJJJJHHHHHKKKKKK........",
    "...........KKKKKHHHHHHHHHHHHHKKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKK.............",
    "...............KKKKKKKKKKKKKKK..............."
  ] };

  const bubble = { x: 49, y: 11, rows: [
    ".bccb.",
    "bdnnWb",
    "bndddb",
    "bddcdb",
    ".bccb."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = t * Math.PI / 24;
    bend(hose, j => Math.sin(j / 8) * 2 * Math.sin(wave));
    paint(suit);
    paint(helmet, 0, Math.round(Math.sin(wave)));
    for (const start of [0, 10]) {
      const age = t - start;
      if (age < 0 || age > 32) continue;
      const dx = Math.round(Math.sin(age * Math.PI / 10) * 2) + (start ? 3 : 0);
      const y = 19 - Math.floor(age * 0.72);
      if (start && age > 2 && age < 30) paint(bubble, dx, y - 11);
      else {
        disk(51 + dx, y, 2, "c");
        disk(51 + dx, y, 1, "n");
      }
    }
    return canvas;
  };
})();
return diver_16bit;
},
function(){
const wyvern_16bit = (() => {
  // 火吹きの幼竜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", o: "#ff6b22"
  };

  const legs = { x: -2, y: 19, rows: [
    "........................KKKKKKK...............",
    ".....................KKKKKKKKKKKKK............",
    "...................KKKKKKRRRRRKKKKKK..........",
    "..................KKKKRRRRRRRRRRRKKKK.........",
    "................KKKKRRRRRRRRRRRRRRRKKKK.......",
    "...............KKKKRRRRRRRRRRRRGGGRRKKKK......",
    "...............KKRRRRRRRRRRRGGGYYYYYGRKK......",
    "..............KKKRRRRRRRRRRGGGYYYYYYYGKKK.....",
    "..KKK........KKKRRRRRRRRRRGGGYYYYYYYYYGKKK....",
    ".KKKKK.......KKRRRRRRRRRROGGYYYYYYYYYYYOKK....",
    ".KKEKKK.....KKKRRRRRRRRRRGGGYYYYYYYYYYYGKKK...",
    ".KKEEKKKK...KKERRRRRRRRROGGYYYYYYYYYYYYYOKK...",
    ".KKEEEKKKK..KKRRRRRRRRRRGGGYYYYYYYYYYYYYGKK...",
    ".KKPPEEEKKKKKKRRRRRRRRRRGGGYYYYYYYYYYYYYGKKK..",
    "KKKPPEEEEKKKKERRRRRRRRROGGGYYYYYYYYYYYYYGOKK..",
    "KKEPPEEEEEKKKERRRRRRRRROGGGYYYYYYYTTTTTTGOKK..",
    "KKEEEMKKKKKKKERRRRRRRRROGGGYTTTTTTYYYYYYGOKK..",
    "KKEEEMKKKKKKKEERRRRRRRROGGGYYYYYYYYYYYYYGOKK..",
    "KKEEMMMKKKKKKEERRRRRRRROGGGGYYYYYRRRYYYGGOKK..",
    "KKEMRMMKKKKKMMRRRRRRRRRROGGGYYYRRRRRRRYGOKKK..",
    "KKMMMRMMMMMMMRRRRRRRRRRROGGGGYRRRRRRRRRGOKK...",
    "KKKMMRMMMMMMMRRRRRRRRRMROOGGGTRRRRRRRRRMOKK...",
    ".KKMMMRRRRRRRRRRRRRRRRRMROGGGRRRRRRRRRRRMKK...",
    ".KKKMMRRRRRRRRRRRRRRRRRMROOGGRRRRRRRRRRRMKKK..",
    "..KKMMMRRRRRRRRRRRRRRRRMMROOGRRRRRRRRRRRMMKK..",
    "..KKKMMRRRRRMRRRRRRRRRMMMRROOMRRRRRRRRRMMMKK..",
    "...KKMMMMMMMMRRRRRRRRRMMMRRROMRRRRRRRRRMMMKK..",
    "...KKKKMMMMMMMRRRRRRRREEEEEEEEMRRRRRRRREEKKK..",
    "....KKKKKKKMMMERRRRFRREEFEEEEEMERRRRFRREEFKKK.",
    "......KKKKKKKEERRRRFFREEFFEEEEEERRRRFFREEFFKK.",
    "..........KKKEERRRFFFREFFFKKKKEERRRFFFREFFFKKK",
    "...........KKKEEEEFFFFEFFFFKKKKEEEEFFFFEFFFFKK",
    "............KKKEEEEEEEEEKKKKKKKKEEEEEEEEEKKKKK",
    ".............KKKKKKKKKKKKKKK..KKKKKKKKKKKKKKK.",
    "..............KKKKKKKKKKK......KKKKKKKKKKK...."
  ] };

  const wing = { x: 1, y: 13, rows: [
    ".KKKK...................",
    "KKKKKKKK................",
    "KKMMKKKKKK..............",
    "KKMMMMMKKKKKK...........",
    "KKMMEEMMMKKKKKK.........",
    "KKMMEPPEMMMMKKKK........",
    "KKKMERRPPEEMMMKKK.......",
    ".KKMEoRRRPPEEMMKKK......",
    ".KKMEoooRRRRREMMKKK.....",
    ".KKMEEooMoRRRRRMMKKK....",
    ".KKMMEoooMooRRRRRMKKK...",
    ".KKMMEooooMooERRRMMKKK..",
    ".KKMMEoooooMooEEEMMMKKK.",
    ".KKMMEEoooooMoEEEEMMMKKK",
    ".KKKMEEoooooMooEEEEMMMKK",
    "..KKMEEooooooMooEEEEMMKK",
    "..KKMEEoooooooMoEEEEEMKK",
    "..KKMMMEoooEoooMoEEEEMKK",
    "..KKMMMMoMEEEEoooEEEEMKK",
    "..KKMMMMMMMMEEEEooEEEMKK",
    "..KKKMMMMMMMMMEEEEEEMMKK",
    "...KKMMMMMMMMMMMEEEEMMKK",
    "...KKMMMMKKMMMMMMMEEMMKK",
    "...KKKKKKKKMMMMMMMMMMMKK",
    "....KKKKKKKMMMMMMMMMMMKK",
    ".........KKMMMMMMKKKKKKK",
    ".........KKKKKKKKKKKKKK.",
    "..........KKKKKKKK......"
  ] };

  const snout = { x: 8, y: -2, rows: [
    ".........................KKK..............",
    "......KKK...............KKKKK.............",
    ".....KKKKK..............KKOKKK............",
    ".....KKOKKK.............KKYOKK............",
    ".....KKOYKKK.KKKKKKKKKKKKKYYKKK...........",
    ".....KKOYYKKKKKKKKKKKKKKKKYYOKK...........",
    ".KKKKKKOYYOKKKEKRRRRRRRRROYYYKKK..........",
    "KKKKKKKKYYYOKRRRRRRRRRRRROYYYOKK..........",
    "KKEEKKKKYYYYORRRRRRPPPPPPPOYYYKKK.........",
    "KKEEEEKKOYYYORRRRPPPPPPPPPOOOYOKKK........",
    "KKKEEEEEOYYYYORPPPPPRRRRRRROOOORKK........",
    ".KKEEEEEOYYYYOOPPPRRRRRRRRRRRROOKKK.......",
    ".KKKEEEEOYYYYYOORRRRRRRRRRRRRRRRRKKK......",
    "..KKEEERRYYYOOOOORRRRRRRRRRRRRRRRRKK......",
    "..KKKEERROOOOOORRRKKKKKRRRRRRRKWWRKKK.....",
    "...KKEERROOOORRRRKKWWKKKRRRRRRKWWREKK.....",
    "...KKKRRROORRRRRRKKWWKKKRRRRRRKKKRRKK.....",
    "...KKKRRRRRRRRRRRKKKKKKKRRRRRRKKKRRKKK....",
    "...KKERRRRRRRRRRRKKGGGKKRRRRRRKKKRREKKK...",
    "...KKERRRRRRRRRRRRKGGGKRRRRRRRRRRRRRRKKK..",
    "...KKERRRRRRRRRRRRRKKKRRRRRRRRRRRRRRRRKKK.",
    "...KKKERRRRRRRRRRRRRRRRRRRRRRRRRRRMMMRRKKK",
    "....KKERRRRRRRPPPPPPRRRRRRRRRRRRRRMMMRRRKK",
    "....KKERRRRRRRPPPPPPRRRRRRRRRRRRRRRRRRRRKK",
    "....KKKERRRRRRRRRRRRRRRRRRRRGGGGGGKKKKKKKK",
    ".....KKEERRRRRRRRRRRRRGGGGGGKKFFFKKKKKKKKK",
    ".....KKKERRRRRRRRRGGGGGGGGYYKKFFFKKYYYRKKK",
    "......KKKERRRRRRRRRGGGYYYYYYYYYFYYYYGGKKK.",
    ".......KKKEERRRRRRRGGGYYYYYYYYYFYYGGGKKK..",
    "........KKKEERRRRRRRGGGYYYYYYYYYGGGKKKK...",
    ".........KKKKEEERRRRGGGYYYYYYYGGGGKKKK....",
    "..........KKKKKEEEEEEGGGGGGGGGGGKKKK......",
    "............KKKKKKKKKKKKKKKKKKKKKKK.......",
    "..............KKKKKKKKKKKKKKKKKKK........."
  ] };

  const flame = { x: 47, y: 17, rows: [
    "..........E.....",
    "........EEE.....",
    "......EEoE......",
    ".....EoooEEEEEEE",
    "...EoGGGooooooo.",
    ".YYYYYYGGGGooo..",
    "GYYYYYYGGGooE...",
    ".EoGGGGGGoooEE..",
    "...EooooGGGooEE.",
    ".....EEooooEEEEE",
    "......EEEEEEEE..",
    "........EE......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const breath = Math.min(1, Math.max(0, (t - 3) / 7), Math.max(0, (15 - t) / 5));
    const puff = t >= 15 && t <= 29;
    paint(legs);
    paint(wing, -Math.round(breath), -Math.round(2 * breath));
    paint(snout, -Math.round(2 * breath), -Math.round(3 * breath));
    if (puff) {
      const length = Math.min(16, 4 * (t - 14), 3 * (30 - t));
      flame.rows.forEach((row, j) => {
        for (let i = 0; i < length; i++) {
          const rise = Math.round(i / 9 * Math.sin(t + i / 5));
          dot(flame.x + i, flame.y + j + rise, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return wyvern_16bit;
},
function(){
const kingfisher_16bit = (() => {
  // カワセミ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce", N: "#237942",
    L: "#adec55", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", a: "#202e63", b: "#2a56ae", d: "#64ceff",
    n: "#bcf4ff", o: "#ff6b22"
  };

  const perch = { x: 0, y: 37, rows: [
    "..KKKKK...................................KKKKK....",
    ".KKKKKKKKK..........................KKKKKKKKKKKK...",
    ".KKNNNKKKKK....................KKKKKKKKKKKKjjjKKK..",
    ".KKNNNNNNKKK...KKKKKK...KKKKKKKKKKKKKjjjjOOOOOjKKK.",
    "KKKNLNNNNNKKKKKKKKKKKKKKKKKKKKKKjOOOOOOOOOOOOOjjKKK",
    "KKNNNLNNNNKKKKKKjjjjKKKKKOOOOOOOOOOOOOOOOOjjjjjjjKK",
    "KKNNNNLLNNNKKjjjJJJJJOOOOOOOOOOOOOjjjjjjjjjjjjjKKKK",
    "KKKNNNNNLNNjJJJJJJJJJOOOOOjjjjjjjjjjjjjjjjjjKKKKKK.",
    ".KKKKNNNNNNNJJJJJJJJJjjjjjjjjjjjjjjjjKKKKKKKKKKK...",
    "..KKjJJNNNJJJJJJJJjjjjjjjjjjjKKKKKKKKKKKKKKKK......",
    "..KKKJJJJJJJJJjjjjjjjjjKKKKKKKKKKKKKKK.............",
    "...KKJJJJJjjjjjjjKKKKKKKKKKKKK.....................",
    "...KKKjjjjjjjKKKKKKKKKKK...........................",
    "....KKjjjKKKKKKKKK.................................",
    "....KKKKKKKKKK.....................................",
    ".....KKKKK........................................."
  ] };

  const tail = { x: 0, y: 24, rows: [
    "..............KKK......",
    ".............KKKKK.....",
    "...........KKKKaKKK....",
    "..........KKKKaQaKKK...",
    ".........KKKaZZQaaKKK..",
    ".......KKKKaXZZQQaaKK..",
    "......KKKKZXZZQQQaaKKK.",
    ".....KKKaZXZZQQQQaaaKKK",
    "...KKKKaXXZQQQQQaaaaaKK",
    "..KKKKZXZZQQQQaaaaaaKKK",
    ".KKKaZXZZQQQQaaaaaKKKK.",
    "KKKQZZZQQQQQaaaaaKKKK..",
    "KKQQZZQQQQaaaaaKKKK....",
    "KKKQQQQQQaaaaaKKKK.....",
    ".KKKQQQQaaaaaKKK.......",
    "..KKKQaaaaaKKKK........",
    "...KKKaaaaKKKK.........",
    "....KKKaKKKK...........",
    ".....KKKKKK............",
    "......KKK.............."
  ] };

  const bird = { x: 3, y: -2, rows: [
    "..................KKKKKKK...............................",
    "..............KKKKKKKKKKKKKKK...........................",
    "............KKKKKKKZZZZZKKKKKKK.........................",
    "..........KKKKKZZZZZZZZZZZZZKKKKK.......................",
    ".........KKKKZZZZXXXXXXXZZZZZZKKKK......................",
    "........KKKZZXXXXzzznnnnXXXXZZZZKKK.....................",
    "......KKKKZXXXXzzzzznnnnXXXXXXZZZKKK....................",
    ".....KKKKZXXXzzzzzXXXXXXXXXXXXXZZZKKK...................",
    "....KKKZZXXXXzzzXXXXXXXXXXXXXXXXZZZKKK..................",
    "...KKKZZZXXXXXXXXXXXXXXXXXXXXXXXZZZZKK..................",
    "..KKKZZZZXXXXXXXXXXXXXXaaKKKaXXXZZZZKK..................",
    ".KKKZZZZZZXXXXXXXXooXXaKKWWWKKaaaaaZKKK.................",
    "KKKZZZZZZZZXXXXXoooooooKKWWWKKaaaaaaQKK.................",
    "KKZZZZZZZZZZZXooooooooKKKWWWKKKaaaaaZKKKKKKKKKK.........",
    "KKKKZZZZZZZZoooooooooaKKKKKKKKKKKKKKaKKKKKKKKKKKKKKKK...",
    ".KKKKKQZZZooooooooooaaKKKKKKKKKKKBBBBBBBKKKKKKKKKKKKKKK.",
    "...KKKQZooooooooooWWaaaKKbbbKKKKKKKKKKKKBBBBBBBKKKKKKKKK",
    "....KKQZZaaaoooooWWWWWaKKbbbKKaKKKKKKKKKKKKKKKKKKKKKKKKK",
    "....KKQQZZaaaaaaWWWWWWaaaKKKaaaKKKKKKKKOOOOOOKKKKKKKKKKK",
    "....KKKQQZZaaaaWWWWWWZaaaaaaaFFKKOOOOOOKKKKKKKKKKKKKKKK.",
    ".....KKQQQZaaaaaaWWWWZZZZZZFFFFKKKKFKKKKKKKKKKKKKKK.....",
    ".....KKKQQQZZZZbaaaWZZZZZZZZFFFFFFFKKKKKKKKK............",
    ".....KKHQQZZZZZZZZZaaZZZZZZZFFFFFFFKK...................",
    ".....KKHZZZZXXZZZZZaaZZZZZZZQFFFFFFKK...................",
    ".....KKZZZZXXXZZZZbbaaZZQQQQQFFFFFFKK...................",
    "....KKKZZZXXXZZZZZbbaaQQQQQQQQFFFFIKK...................",
    "....KKZZZXXXZZdddbbaaaQQQQQQQQFFIIIKKK..................",
    "....KKZZZXXZZZdddbbaaaaQQQQTTIIIIITTKK..................",
    "...KKKZZXXXdddbbbbaaaaaTTTTTTTIIIITTKK..................",
    "...KKaZXXXZdddbbbbaaaaTTTTTTTTIIITTTKK..................",
    "...KKZXXXZZbbbbdddaaaTTTTTTTTTIIITTKKK..................",
    "...KKZXXZZbbbbbdddaaTTTTTTTTTTTITTTKK...................",
    "..KKKZZZbbbbbaaaaaaTTTTTTTTTTTTITTTKK...................",
    "..KKZZZbbdddaaaaaaTTTTTTTTTTTTTTTTTKK...................",
    "..KKZbbbbdddaaaaaooTTTTTTTTTTTTTTTKKK...................",
    ".KKKabbaaaaaaaaaooooTTTTTTTTTTTTTOKK....................",
    ".KKaaaaaaaaaaaOoooooTTTTTTTTTTTTTKKK....................",
    ".KKaaaaaaaaaHOOOoooooTTTTTTTTTTTKKK.....................",
    ".KKKKKaaaaHHHHOOOooooooTTTTTTTOKKK......................",
    "..KKKKKKKKKHHHHOOOOoooooooooOOKKK.......................",
    ".....KKKKKKKHHHHOOOOOOOOOOOOOKKK........................",
    "..........KKKKHHHHOOOOOOOOOJKKK.........................",
    "...........KKKKJHHHHHHHHHJJJKKK.........................",
    ".............KKKJJJKKKKKKJJJKKKK........................",
    ".............KKooGGGoKKKooGGGoKK........................",
    ".............KKooooooKKKooooooKK........................",
    ".............KKooooooKKKooooooKK........................",
    ".............KKKJJJKKKKKKJJJKKKK........................",
    "..............KKKKKKKK.KKKKKKKK.........................",
    "...............KKKKK....KKKKK..........................."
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
    const flick = [0,0,0,0,1,3,5,6,5,3,1,0,1,2,1][t] || 0;
    paint(perch);
    tilt(tail, 15, 30, 0.115 * flick);
    paint(bird);
    return canvas;
  };
})();
return kingfisher_16bit;
},
function(){
const pickaxe_16bit = (() => {
  // 鉱夫のつるはし　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const pick = { x: -1, y: -2, rows: [
    ".................KKKKKKKKK................................",
    ".............KKKKKKKKKKKKKKKKKKK..........................",
    "..........KKKKKKKKBBBBBBBKKKKKKKKK........................",
    ".........KKKKKBBBBACWWWWWWWWWBBKKKKK.KKKK.................",
    ".........KKSCCCCCCCCWWWWWWWWWCCSBKKKKKKKKKKK..............",
    ".........KKKKSSCCCCCCCCCCCCCCCCCCCSKKKHHKKKKK.............",
    "..........KKKKKBSSAACCCCCCCCCCCCCCCCSHHYGHHKKK............",
    "............KKKKKBSSSAAAAACCCCCCCCCCHHYYYYGHKKK...........",
    "..............KKKKKBBSSSSAAAAACCCCCHHYYYYGOGHKKK..........",
    "................KKKKKBBBSSSSAAAACCHHYYYYGOOOGHKKK.........",
    "..................KKKKKBBBSSSSAAAHHYYYYOOOOOGHHKKK........",
    "....................KKKKKBBBSSSSHHYYYYOOOOOOOGHHKK........",
    "......................KKKKKBBBSHHYYYYYHGGGHOOOGHKKK.......",
    "........................KKKKBBHHYYYYYHGYYGGHOOOGHKKK......",
    "..........................KKKHHYYYYYOHGYYGGHOOOGHHKKK.....",
    "...........................KKKHHYYYOOHGGGGGHOOOOGHHKKK....",
    "............................KKKHOYOOOHHGGGHHOOOGGGHHKK....",
    ".............................KKKHOOOOHHHHHHHOOGGGHHKKK....",
    ".............................KKKjHOOOOHHHHHOOGGGHHKKK.....",
    "............................KKKjjJHHOOOOOOOOGGGHHCBKK.....",
    "...........................KKKjjJOTHHOOOOOOGGGHHCCBKKK....",
    "..........................KKKjjJOTOOHHOOOOGGGHHSCCCBKK....",
    ".........................KKKjjJOTOOOJHHGOGGGHHSSSCCSKKK...",
    "........................KKKjjJOTOOOJJJHHGGGHHSSSSCCCBKK...",
    ".......................KKKjjJOTOOOJJJjjHHGHHBBSSSSCCSKKK..",
    "......................KKKjjJOTOOOJJJjjKKHHHBBBBSSSCCCBKK..",
    ".....................KKKjjJOTOOOJJJjjKKKKHKKBBBBSSSCCBKKK.",
    "....................KKKjjJOTOOOJJJjjKKKKKKKKKBBBSSSSASBKK.",
    "...................KKKjjJOTOOOJJJjjKKK..KKKKKBBBBSSSASBKK.",
    "..................KKKjjJOTOOOJJJjjKKK......KKKBBBSSSASBKK.",
    "..................KKjjJOTOOOJJJjjKKK........KKKBBBSSASBKK.",
    ".................KKKjJOTOOOJJJjjKKK..........KKKBBSSSABKK.",
    "................KKKjjOTOOOJJJjjKKK............KKBBSSSASKKK",
    "...............KKKjjOTOOOJJJjjKKK.............KKKBBSSASBKK",
    "..............KKKjjOTOOOJJJjjKKK...............KKBBSSASBKK",
    ".............KKKjjOTOOOJJJjjKKK................KKKBSSASBKK",
    "............KKKjjOTOOOJJJjjKKK..................KKBBSSSBKK",
    "...........KKKYYOTOOOJJJjjjKK...................KKBBSSSBKK",
    "..........KKKDYYYOOOJJJjjjKKK...................KKKBSSBBKK",
    ".........KKKDHHYYYOJJJjjjKKK.....................KKBBSBBKK",
    "........KKKDHOJHYYGJJjjjKKK......................KKBBSBKKK",
    ".......KKKDHHJOHHGGGjjjKKK.......................KKKBBBKK.",
    "......KKKDHHHJOJHHGGGjKKK.........................KKBBBKK.",
    ".....KKKDHHHHHJJHHHGGGKK..........................KKBBBKK.",
    "....KKKDHOJHHHJJJHHDGGKK..........................KKKBKKK.",
    "...KKKDHHJOHHHHJJHDDKKKK...........................KKBKK..",
    "..KKKDHHHJOJHHHJJDDKKKK............................KKKKK..",
    ".KKKDHHHHHJJHHHHDDKKK...............................KKK...",
    "KKKDHOJHHHJJJHHDDKKK......................................",
    "KKDHHJOHHHHJJHDDKKK.......................................",
    "KKDDHJOJHHHJJDDKKK........................................",
    "KKDDDHJJHHHHDDKKK.........................................",
    "KKKDDDJJJHHDDKKK..........................................",
    ".KKDDDDJJHDDKKK...........................................",
    ".KKDDDDJJDDKKK............................................",
    ".KKDDDDDDDKKK.............................................",
    ".KKKKKDDDKKK..............................................",
    "..KKKKKKKKK...............................................",
    ".....KKKKK................................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    const strike = [0,0,-0.05,-0.1,-0.13,-0.13,-0.09,0,0.13,0.28,0.39,0.33,0.31,0.34,0.34,0.32,0.26,0.19,0.12,0.07,0.03][t] || 0;
    tilt(pick, 20, 34, strike);
    const age = t - 10;
    if (age >= 0 && age < 6) {
      for (const [dx, dy] of [[-2, -1], [1, -2], [2, -1]]) {
        const x = 46 + dx * age;
        const y = 54 + dy * age - Math.min(age, 3);
        shine(x, y, age < 4 ? 2 : 1, "G");
        dot(x, y, "Y");
      }
    }
    return canvas;
  };
})();
return pickaxe_16bit;
},
function(){
const ramen_16bit = (() => {
  // 醤油ラーメン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", L: "#adec55",
    s: "#f39964", t: "#ffdab3", o: "#ff6b22"
  };

  const soup = { x: -2, y: 6, rows: [
    "...................KKKK..................................",
    "................KKKKKKKKKKK..............................",
    "............KKKKKKKKKKKKKKKKKKK..........................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........................",
    ".....KKKKKKKKKKKKKKKKVVKKKKKKKKKKK.......................",
    "....KKKKKKKKKKKVVVKKKVVVVVVKKKKKKK.......................",
    "....KKKKKKKVVVVVVVKKKVVVVVVVVVKKKK.......................",
    "....KKKKVVVVVVVVVVKKVVNNNVVVVVKKKK.......................",
    "....KKKKVVNNVVVVVVVKVVNNNVVVVVKKKKK......................",
    ".....KKKVVNNVVVVVVKKVVNNNVVVVKKKKKKKKKKKK................",
    ".....KKKKVNNNVVVVVKKVVNNNVVVVKKWWWKKKKKKKKKKK............",
    ".....KKKKVVNNVVVVVKKVVNNNVVVVKKWWWWWWWWWKKKKKKKK.........",
    ".....KKKKVVNNNVVVVKKVVVVVVVVVKKJJJJJJJJWWWWWKKKKKK.......",
    ".....KKKKVVVWWWWWWWFFVVVVVVVKKOOOOJJJJJJJJJWWWWKKKKK.....",
    "....KKKKKVWWWWWWWWWWWFFVVVVVKKTTLLNOOOOOJJJJJJWWWKKKK....",
    "...KKKWWKWWWWWWGGGGGWWFFKKKKKKYYLLNsssssTLLNJJJJWWWKKK...",
    "..KKKWWWJWWWWWGGGGGGGWFFGYYYYYGsNNNssssssLLNOOOJJWWWKKK..",
    ".KKKWWWJWWWWWGYYYGGGGGWFFGGGGGsssFFFFFFJJNNNsTOOJJWWWKKK.",
    ".KKRWWJHWWWWoGYYYGGGGGoFFHYYTssJtttttttttJJJssTOOOJWWRKK.",
    "KKKWWJOHWWWWoGGGGGGGGGoFFHGGssJtttOOOOssstJJJssTOOOJWWKKK",
    "KKRWWJTHFWWWooGGGGGGGooFFHTHssJttOOOOOsssOJJJssHTOOJWWRKK",
    "KKRWWJTHFWWWWooGGGGGooFFFHTHssJtttOOOOssstJJJssHTOOJWWRKK",
    "KKRRWWTHHFWWWWoooooooFFFHHTHHssJtttttttttJJJssHHTOOWWRRKK",
    "KKMRWWOTHFFFWWWWoooFFFFLLNYYHHsssJJJJJJJJJsssHLLNOOWWRMKK",
    "KKMRRWWOTHFFFFFFFFFFFFFLLNGGTHHsssssssssssssHHLLNOWWRRMKK",
    "KKKMRRWWWTHHFFFFFFFFFHHNNNTLLNHHHHHsssssHHHHHTNNNWWRRMKKK",
    ".KKMMRRRWWOHHHHHHHHHHLLNTTTLLNTHHHHHHHHHHHHHOOOWWRRRMMKK.",
    ".KKSMMRRRRWWWOHHHHHTTLLNTTTNNNTTTTTHHHHHTOOOWWWRRRRMMSKK.",
    ".KKKSMMMRRRRRWWWWOOOTNNNTTTTTTTTTTTOOOOOWWWWRRRRRMMMSSKK.",
    "..KKSSMMMPPPPRRRRWWWWWWOOOOOOOOOOOWWWWWWRRRRRRRMMMMSSKKK.",
    "..KKKSSWMPPPPPPPPRRRRRRWWWWWWWWWWWRRRRRRRRRRMMMMMCSSSKK..",
    "...KKSSWWWMMPPPPPPPPRRRRRRRRRRRRRRRRRRRRMMMMMMMCCCSSSKK..",
    "...KKSSSWWWWWMMMPPPPMMMRRRRRRRRRRRMMMMMMMMMMCCCCCCSSSKK..",
    "...KKKSSWWWWWWWWWMMMMMMRRRRRRRRRRRRMMMMMWWCCCCCCCSSSKKK..",
    "....KKSSSWWWWWWWWWWWWWWMMMMMMMMMMMWWWWWWWWCCCCCCCSSSKK...",
    "....KKKSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCSSSKKK...",
    ".....KKKSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSSKKK....",
    "......KKKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSSKKK.....",
    ".......KKKSCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSSKKKK......",
    "........KKKSSCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCSSSKKKK.......",
    ".........KKKSSSCCWWWWWWWWWWWWWWWWWCCCCCCCSSSSKKK.........",
    "..........KKKKSSSCCCCCCCCCCCCCCCCCCCCSSSSSSKKKK..........",
    "...........KKKKKSSSSSSSSSSSSSSSSSSSSSSSSSKKKKK...........",
    ".............KKKEERSSSSSSSSSSSSSSSSSSSREEKKK.............",
    "..............KKEERRRRRRRRRRRRRRRRRRRRREEKK..............",
    "..............KKKEEEEEEEEEEEEEEEEEEEEEEEKKK..............",
    "...............KKKEEEEEEEEEEEEEEEEEEEEEKKK...............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const sticks = { x: 22, y: 4, rows: [
    "...........................KKK....",
    ".........................KKIOjK...",
    ".......................KKIIOOjK...",
    ".....................KKIIOOOjjK...",
    "...................KKOIOOOjjjK....",
    ".................KKOIIOOjjjKKKKKK.",
    "...............KKOIIOOjjjKKKKTTJjK",
    ".............KKjIIOOjjjKKKTTTJJJjK",
    "...........KKjOIOOjjjKKjTTJJJJjjjK",
    ".........KKjOOOOOjjKjTTTJJJjjjjKK.",
    ".......KKjOOOOOjjjJTTJJJJjjjKKK...",
    ".....KKjOOOOOjjJJJJJJJjjjKKK......",
    "...KKjOOOOOjjJJJJJJjjjKKK.........",
    "..KjOOOOOjjJJJJJjjjKKK............",
    ".KjOOOOjjJJJJjjjjKK...............",
    ".KjOOjjJJJJjjjKKK.................",
    "KjjjjJJJjjjKKK....................",
    "KjJJJjjjKKK.......................",
    "KjjjjKKK..........................",
    ".KKKK............................."
  ] };

  const noodles = { x: 22, y: 7, rows: [
    ".YGO..YGYGO..",
    "YGO...YGYGO..",
    "YGO...YGOYGO.",
    "YGO..YGO..YGO",
    ".YGOYGO...YGO",
    "..YGYGO...YGO",
    "..YGYGO..YGO.",
    "..YGOYGOYGO..",
    ".YGO..YGYGO..",
    "YGO...YGYGO..",
    "YGO...YGOYGO.",
    "YGO..YGO..YGO",
    "YGO..YGO..YGO",
    ".YGOYGO...YGO",
    "..YGYGO..YGO.",
    "..YGYGO..YGO.",
    "..YGOYGOYGO..",
    ".YGO..YGYGO..",
    "YGO...YGYGO..",
    "YGO...YGOYGO.",
    "YGO..YGO..YGO"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = Math.round(6 - 6 * Math.cos(t * Math.PI / 24));
    paint(soup);
    paint(sticks, 0, -lift);
    noodles.rows.forEach((row, j) => {
      const y = noodles.y + j;
      if (y < 19 - lift) return;
      for (let i = 0; i < row.length; i++) {
        const x = noodles.x + i;
        if (y + Math.floor((x - 23) / 3) >= 21 - lift && y < 26) {
          dot(x, y, row[i]);
        }
      }
    });
    return canvas;
  };
})();
return ramen_16bit;
},
function(){
const rocker_16bit = (() => {
  // 揺り椅子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a"
  };

  const chair = { x: -2, y: -2, rows: [
    ".................KKKKKK.......................................",
    "...........KKKKKKKKKKKKKKK....................................",
    ".....KKKKKKKKKKKKKjjjjKKKKKK..................................",
    ".KKKKKKKKKKKjjjjjJJJJjjjjKKKK.................................",
    "KKKKKKjjjjjjJJJJJTTTTTJJjjjKK.................................",
    "KKjjjjJJJJTTTTTTTTTTTTJJJJjKKK................................",
    "KKKJJJTTTTTTTTTTTTJJJJJJJJjjKK................................",
    ".KKjJJTTTTTJJJJJJJJJJJJJJJJjKKK...............................",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJjjKK...............................",
    "..KKjJJJJJJJJJJJJJJJJJJjjjjjjKK...............................",
    "..KKKJJJJJJJJJJJJjjjjjjjjjJjKKK...............................",
    "...KKjJJJJjjjjjjjjjjJjKJJTJjKK................................",
    "...KKjjjjjjjjjjJKjJTJJKjJTJJKKK...............................",
    "...KKKjjjJjKJTJJjKJTJJjKJTJJjKK...............................",
    "....KKjJTJjKjJTJjKjJTJjKjJTJjKKK..............................",
    "....KKjJTJJjjJTJJjjJTJJjjJTJJjKK..............................",
    "....KKKJTJJjKJTJJjKJTJJjKJTJJjKK..............................",
    ".....KKjJTJJKjJTJJKjJTJJKjJTJJKKK.............................",
    ".....KKKJTJOOOHHJJjKJTJJjKJTJJjKKKKKKKKKKKKK..................",
    "......KKjJOYYOOHHJjKjJTJjKOOOHHHKKKKKKKKKKKKK.................",
    "......KKjJOYYOOHHjjjjjjjjjjjjjjjjjjjjjjjHHHKKK................",
    "......KKKJOOOOOHHTTTTTTTTTTTTTTTTTTTJJJHGGGHKKK...............",
    ".......KKjHOOOHHHJJJJJJJJJJJJJJJJJJJJJHGGGGGHKK...............",
    ".......KKjHHHHHHHJJJJJJJJJJJJJJJJJJJJJHHGGGHHKK...............",
    ".......KKKjHHHHHjjjjjjjjjjjjjjjjjjjjjjHHHHHHHKKK..............",
    "........KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHREKKK.............",
    "........KKjJTjjjjjjEERRRPPPPPPPPPPPPjOOOHHHRRREKKK............",
    "........KKKjJjjjjjjjRRRRPPPPPPPPPPPPjjOOjPRRRRREKKK...........",
    ".........KKjJjjjjjjjERRRRRRRRRRRRRRREjOOjRRRRREEMKK...........",
    ".........KKjJJjjjjjjjERRRRRRRRRRRRRREjOOOjRRREEEMKK...........",
    ".........KKKjJjjjjjjjEEEMMEEEEEEEEEEEjjOOjEEEEEMMKK...........",
    "..........KKjJJjjjjjjjEEMMEEEEEEEEEEEjjOOjEEEEMMMKK...........",
    "..........KKKjJjjjjjjjMMMMMMMMMMMMMMMMjOOjMMMMMMKKK...........",
    "...........KKjJJjjjjjjjMMMMMMMMMMMMMMMjOOOjMMMMjKK............",
    "...........KKjjjjjjjjjjjjjjjjjjjjjjjjjjjOOjjMMjjKK............",
    "...........KKKjjjjJJJJJJTTTTTTTTTTTTTTjjOOjjjjjjKKK...........",
    "............KKjjjjJJJJJJJJJJJJJJJJJJJJJjjjjjjjjjHKK...........",
    "............KKHHjjJJJJJJJJJJJJJJJJJJJJJjjjjjHTHHHKK...........",
    "............KKHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjHTHHHKK...........",
    "...........KKKHHTHHjjjjjKKKKKKKKKKKKKHTHHHKKKHTHHKKK..........",
    "...........KKHHHTHHjjjjjKKKKKKKKKKKKKKTHHHKKKHTHHHKK...KKKK...",
    "...........KKHHTHHHTHHHKKK..........KKHTHHHKKHTHHHKKKKKKKKKK..",
    "........KKKKKHHTHHHTHHKKK...........KKHTHHHKKHHTHHKKKKKKjjKKK.",
    ".......KKKKKKHTHHHTHHHKK............KKHTHHHKKKHTHHKKjjjjjjjKKK",
    ".......KKjjKHHTHHHTHHHKK............KKKHTHHKKKHTHHHjjjjTTTjjKK",
    ".......KKjjOHHTHHTHHHKKKKKKKKKKKKKKKKKKHTHHHKjHHTHHTTTTTTTjKKK",
    ".......KKKjOHTHHHTHHHKKKKKKKKKKKKKKKKKKHTHHHjjHHTHHTTTTTjKKKK.",
    "..KKKK..KKjHHTHHHHHHHOOjjjjjjjjjjjjjjjjHHTHHTTTHHHjjjjjjKKKK..",
    ".KKKKKKKKKjHTHHHHHHHOOOOOJJJJJJJJJJJJJJJHTHHTTjjjjjjjjKKKK....",
    ".KKjjKKKKKKHTHHHHHHHjjOOOJJJJJJJJJJJJJJJHTHHHjjjjTTTjjKKK.....",
    ".KKjjOOOOKHTHHHKjjjjjjjjjjjjjjjjjjjjjjjjHHTHHTTTTTTTjKKK......",
    ".KKKjOOOOOHTHHHKKKKKjjjjjjjjjjjjjjjjjjjjHHTHHTTTTTjKKKK.......",
    "..KKjjjjOOHHHHHOOjjjjjjjjjjjjjjjjjjjjjTTTHHHHTjjjjKKKK........",
    "..KKjjjjjjHHHHOOOOOJJJJJJJJJJJJJJJJJTTTTTHHHHjjjKKKK..........",
    "..KKKKjjjjHHHHjjOOOJJJJJJJJJJJJJJJJJTTTjjHHHHjKKKKK...........",
    "...KKKKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKKKK.............",
    ".....KKKKKKKKKjjjjjjjjjjjjjjjjjjjjjjKKKKKKKKKKK...............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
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
    const rocking = Math.sin(t * Math.PI / 24);
    // 弓形の脚が転がる分だけ接地点を送る。
    tilt(chair, 26, 53, 0.093 * rocking, Math.round(rocking), -Math.round(Math.abs(rocking)));
    return canvas;
  };
})();
return rocker_16bit;
},
function(){
const tram_16bit = (() => {
  // 緑の路面電車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", j: "#482333", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    Q: "#0b5263", Z: "#10959a", a: "#202e63", b: "#2a56ae",
    d: "#64ceff", n: "#bcf4ff"
  };

  const wheel = { x: 3, y: 34, rows: [
    "...KKKKKKKKK...",
    "..KKKKKKKKKKK..",
    ".KKKDDDDDDDKKK.",
    "KKKDDBBBBBDDKKK",
    "KKDDBBSSSBBDDKK",
    "KKDBBSSSSSBBDKK",
    "KKDBSSDDDSSBDKK",
    "KKDBSSDDDSSBDKK",
    "KKDBSSDDDSSBDKK",
    "KKDBBSSSSSBBDKK",
    "KKDDBBSSSBBDDKK",
    "KKKDDBBBBBDDKKK",
    ".KKKDDDDDDDKKK.",
    "..KKKKKKKKKKK..",
    "...KKKKKKKKK..."
  ] };

  const tram = { x: -2, y: -2, rows: [
    "...................KKKKKKKKKKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKKK......................",
    "..................KKDAAAAAAAAAAAADDKK......................",
    "..................KKDDDDDDDDDDDDDDDKK......................",
    "..................KKKKKCBBBBBCCBBKKKKK.....................",
    ".................KKKKCCBBBBBBBBCCBBKKKKK...................",
    "................KKKKCBBBBBKKKBBBBCCBBKKKK..................",
    "...............KKKCCBBBBBKKKKKKBBBBCCBBKKK.................",
    "...............KKCBBBBBKKKK.KKKKKBBBBCBBKK.................",
    "...............KKBBBBBKKKK....KKKKKBCBBBKK.................",
    "....KKKKKKKKKKKKKBBBBBKKKKKKKKKKKKKCBBBBKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKBBCCBBKKKKKKKKKCCBBBBKKKKKKKKKKKKKKKKK...",
    "..KKKaBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBaKKK..",
    ".KKKaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaKKK.",
    ".KKaaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaKK.",
    ".KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.",
    "KKKIaQUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUQQQQQQQQQQQQQaaIKKK",
    "KKVIFQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaIIVKK",
    "KKVIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFVVVIIIIIIIIIIIIIVKK",
    "KKVIFFQQQQQFFFFQQQQQFFFFQQQQQFFFFQQQQQFFVVVIIQQQQQQQQIIIVKK",
    "KKVIFQnndddQFFQnndddQFFQnndddQFFQnndddQFVVVIQnnddddddQIIVKK",
    "KKVIFQnndddQFFQnndddQFFQnndddQFFQnndddQFVVVIQnnddddddQIIVKK",
    "KKVIFQnndddQFFQnndddQFFQnndddQFFQnndddQFVVVIQnnddddddQIIVKK",
    "KKVIFQdddddQFFQdddddQFFQdddddQFFQdddddQFVVVIQddddddddQIIVKK",
    "KKVIFQdddddQFFQdddddQFFQdddddQFFQdddddQFVVVIQddddddddQIIVKK",
    "KKVIFQdddddQFFQdddddQFFQdddddQFFQdddddQFVVVIQddddddddQIIVKK",
    "KKVIFQdddddQFFQdddddQFFQdddddQFFQdddddQFVVVIQddddddddQIIVKK",
    "KKVIFQbbbbbQFFQbbbbbQFFQbbbbbQFFQbbbbbQFVVVIQbbbbbbbbQIIVKK",
    "KKVIFQbbbbbQFFQbbbbbQFFQbbbbbQFFQbbbbbQFVVVIQbbbbbbbbQIIVKK",
    "KKVIFFQQQQQFFFFQQQQQFFFFQQQQQFFFFQQQQQFFVVVIIQQQQQQQQIIIVKK",
    "KKVIFFFFFFFFFVVVVVVVVVVFFFFFFFFFFFFFFFFFVVVIIIIIIIIIIIIIVKK",
    "KKVIIIIIIIIIIVNNNNNNNVVIIIIIIIIIIIIIIIIIVVVIIIIIIIIIIIIIVKK",
    "KKVTTTTTTTTTTVNNNNNNNVVTTTTTTTTTTTTTTTTTVVVTTTTTjYYYjTTTVKK",
    "KKVVNNNNNNNNNVNNNNNGGVVNNNNNNNNNNNNNNNNNVVVNNNNjYYYYYjVVVKK",
    "KKMPPRMNNNNNNVNNNNNGGVVNNNNNNNNNNNNNNNNNVVVUUUjYWWWYYYjVVKK",
    "KKMRRRMZZZZZNVNNNNNNNVVNZZZZZZZZZZZZZZZZVVVUUUjYWWWYYYjVVKK",
    "KKMRRRMZZZZZNVNNNNNNNVVNZZZZZZZZZZZZZZZZVVVUUUOYYYYYYYOVVKK",
    "KKMMMMMZZZZZNVNNNNNNNVVNZZZZZZZZZZZZZZZZVVVUUUjOYYYYYOjVVKK",
    "KKVVNNNNNNNNNVNNNNNNNVVNNNNNNNNNNNNNNNNNVVVNNNjOOYYYOOjVVKK",
    "KKVVVVVVVVVVVVNNNNNNNVVVVVVVVVVVVVVVVVVVVVVVVVVjOOOOOjVVVKK",
    "KKVOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOjjjjjOOVVKK",
    "KKjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjKK",
    "KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK",
    "KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK",
    "KKKKKKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKKKK",
    ".KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK.",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 48;
    for (const dx of [0, 10, 27, 37]) {
      paint(wheel, dx);
      for (const side of [-1, 1]) {
        const angle = t * Math.PI / 8;
        const x = 10 + dx + side * Math.round(4 * Math.cos(angle));
        const y = 41 + side * Math.round(4 * Math.sin(angle));
        disk(x, y, 1, "A");
      }
    }
    paint(tram);
    for (let y = 18; y <= 25; y++) {
      const x = 61 - Math.floor(t * 1.5) - Math.floor((y - 18) / 2);
      for (let i = 0; i < 4; i++) {
        const v = x + i;
        if ([4, 13, 22, 31, 43].some(a => v >= a && v < a + (a === 43 ? 8 : 5))) {
          dot(v, y, i < 2 ? "W" : "n");
        }
      }
    }
    return canvas;
  };
})();
return tram_16bit;
},
function(){
const lotus_16bit = (() => {
  // 睡蓮の花　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", z: "#9cffe7",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const leaf = { x: -2, y: 23, rows: [
    "................KKKKKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKUUUUUUUUUUUUUUUUUUUNNNNKKKKKKKK.........",
    ".......KKKKKKULLLLLLLLLLLLLLLUUUUUUUUUUUNNNNKKKKKK.......",
    ".....KKKKKULLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNNKKKKK.....",
    "....KKKKULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNNKKKK....",
    "...KKKULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNNKKK...",
    "..KKKULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNNKKK..",
    ".KKKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNNKKK.",
    ".KKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNNKK.",
    "KKKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNNKKK",
    "KKNUULLLLLLLLLLLLLLLLLLNNNNNNNNNLLLLLLUUUUUUUUUUUUNNNNNKK",
    "KKNUUULLLLLNNNNNNNNNNNNLNNNNNNNLKKKKKKKKKKKUUUUUUUNNNNNKK",
    "KKNUNNNNNNNLLLLLLLLLLNNNNNNNNLLNLLKKKKKKKKKKKKKKKKKKKKKKK",
    "KKVNUUULLLLLLLLLLLNNNLNNNNNNLLLLNNLLKKKKK.KKKKKKKKKKKKKK.",
    "KKVNNUULLLLLLLLNNNNNNNNNNNNNLLLLLLNUUUKKKK...............",
    "KKKVNNUULLLLzzzNNNNNNNNNNNNNLLLLUUUNNUUUKKKK.............",
    ".KKKVNNNUULLzzzNNNNNNNNNNNNNLUUUUUUUUNUUUKKKKK...........",
    "..KKKVNNNNUULLLNNNNNNNNNNNNNUUUUUUUUUUNNUUUKKKKK.........",
    "...KKKVVNNNNNUNNNNNNNNNNNNNNUUUUUUUUUUUUNNNNNKKKK........",
    "....KKKVVVNNNNNNNNNNNNNNNNNUUUUUUUUUNNNNNNNNNNNKKK.......",
    ".....KKKKVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVKK.......",
    "......KKKKKKVVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVVKKKKK.......",
    "........KKKKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKKK........",
    "...........KKKKKKKKKKVVVVVVVVVVVVVVVKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKKKKKKKK...................."
  ] };

  const rear = { x: 11, y: 5, rows: [
    "...............K................",
    "..............KmK...............",
    "..............KmK...............",
    "..............KrmK..............",
    ".............KmpmK..............",
    ".............KrprK..............",
    ".............KpuuK..............",
    "............KrpuurK.............",
    ".K..........KpuuupK...........K.",
    "KmKK........KpuupprK........KKmK",
    "KmmmK......KpuuupppK......KKmmmK",
    "KmrmmKK....KpuupppprK...KKmmmrmK",
    "KmrrrmmKK.KppuupppppK.KKmmmrrrmK",
    ".KmrrrmmmKKppppppppprKmmmmrrrmK.",
    ".KmrrrrrmmpppppppppppmmmrrrrrmK.",
    ".KmmrrrrrrppppppppppprrrrrrrrmK.",
    ".KmmrrrrrrrppppppppprrrrrrrrmmK.",
    ".KmmmrrrrrrrpppppppprrrrrrrrmmK.",
    ".KmmmrrrrrrrrpppppprrrrrrrrrmmK.",
    ".KmmmmrrrrrrrpppppprrrrrrrrmmmK.",
    "..KmmmrrrrrrrrpppprrrrrrrrrmmK..",
    "..KmmmmrrrrrrrrppprrrrrrrrrmmK..",
    "..KmmmmrrrrrrrrrprrrrrrrrrmmmK..",
    "..KmmmmmmmmmmmmmrrrrrrrrrrmmmK..",
    "...KmmmmmmmmmmmmmmmmmmmmmmmKK...",
    "....KKmmmmmmmmmmmmmmmmmmmKK.....",
    "......KKmmmmmmmmmmmmmmmKK.......",
    "........KKmmmmmmmmmmKKK.........",
    "..........KKmmmmmmKK............",
    "............KKmmKK..............",
    "..............KK................"
  ] };

  const outerLeft = { x: 14, y: 9, rows: [
    "...K...........",
    "..KmK..........",
    "..KmmK.........",
    "..KpmmKK.......",
    "..KupmmmK......",
    ".KmuupmmmK.....",
    ".KmuupprmmK....",
    ".KmuWuprrmmK...",
    ".KmuWuuprrmK...",
    ".KpuuWuuprmmK..",
    ".KppuWuupprmK..",
    "KmppuWuuuprmK..",
    "KmppuupppprrmK.",
    "KmppuupppprrmK.",
    "KmrpupppppprmK.",
    "KmmpupppppprrmK",
    ".KmrppppppprrmK",
    ".KmmppppppprrmK",
    "..KmrpppprrrrmK",
    "..KmrpprrrrrrK.",
    "..KmmrrrrrrrrK.",
    "...KmrrrrrrrmK.",
    "...KmmrrrrrrmK.",
    "....KmmmrrrrmK.",
    ".....KKmmmrrK..",
    ".......KKmmmK..",
    ".........KKmK..",
    "...........K..."
  ] };

  const outerRight = { x: 24, y: 9, rows: [
    "...........K...",
    "..........KmK..",
    ".........KmmK..",
    ".......KKmmpK..",
    "......KmmmpuK..",
    ".....KmmmpuumK.",
    "....KmmrppuumK.",
    "...KmmrrpuWumK.",
    "...KmrrpuuWumK.",
    "..KmmrpuuWuupK.",
    "..KmrppuuWuppK.",
    "..KmrpuuuWuppmK",
    ".KmrrppppuuppmK",
    ".KmrrppppuuppmK",
    ".KmrppppppuprmK",
    "KmrrppppppupmmK",
    "KmrrppppppprmK.",
    "KmrrpppppppmmK.",
    "KmrrrrpppprmK..",
    ".KrrrrrrpprmK..",
    ".KrrrrrrrrmmK..",
    ".KmrrrrrrrmK...",
    ".KmrrrrrrmmK...",
    ".KmrrrrmmmK....",
    "..KrrmmmKK.....",
    "..KmmmKK.......",
    "..KmKK.........",
    "...K..........."
  ] };

  const innerLeft = { x: 16, y: 6, rows: [
    "...K...........",
    "..KmK..........",
    "..KmmK.........",
    "..KpmmKK.......",
    "..KupmmmK......",
    ".KmuupmmmK.....",
    ".KmuuppPmmK....",
    ".KmuWupPPmmK...",
    ".KmuWuupPPmK...",
    ".KpuuWuupPmmK..",
    ".KppuWuuppPmK..",
    "KmppuWuuupPmK..",
    "KmppuuppppPPmK.",
    "KmppuuppppPPmK.",
    "KmPpuppppppPmK.",
    "KmmpuppppppPPmK",
    ".KmPpppppppPPmK",
    ".KmmpppppppPPmK",
    "..KmPppppPPPPmK",
    "..KmPppPPPPPPK.",
    "..KmmPPPPPPPPK.",
    "...KmPPPPPPPmK.",
    "...KmmPPPPPPmK.",
    "....KmmmPPPPmK.",
    ".....KKmmmPPK..",
    ".......KKmmmK..",
    ".........KKmK..",
    "...........K..."
  ] };

  const innerRight = { x: 22, y: 6, rows: [
    "...........K...",
    "..........KmK..",
    ".........KmmK..",
    ".......KKmmpK..",
    "......KmmmpuK..",
    ".....KmmmpuumK.",
    "....KmmPppuumK.",
    "...KmmPPpuWumK.",
    "...KmPPpuuWumK.",
    "..KmmPpuuWuupK.",
    "..KmPppuuWuppK.",
    "..KmPpuuuWuppmK",
    ".KmPPppppuuppmK",
    ".KmPPppppuuppmK",
    ".KmPppppppupPmK",
    "KmPPppppppupmmK",
    "KmPPpppppppPmK.",
    "KmPPpppppppmmK.",
    "KmPPPPppppPmK..",
    ".KPPPPPPppPmK..",
    ".KPPPPPPPPmmK..",
    ".KmPPPPPPPmK...",
    ".KmPPPPPPmmK...",
    ".KmPPPPmmmK....",
    "..KPPmmmKK.....",
    "..KmmmKK.......",
    "..KmKK.........",
    "...K..........."
  ] };

  const seeds = { x: 18, y: 24, rows: [
    ".....FFY..FFY....",
    "....GYYYGGYYY....",
    "..FFYYYYGGYYYFFY.",
    ".GYYYGGGGGGGGYYY.",
    "OGYYYGGFFYGGGYYYO",
    "GGGGGGGYYYGGGGGGG",
    "OGGGGGGYYYGGGGGGO",
    "OGGGGGGGGGGGGGGGO",
    "OOGGGGGGGGGGGGGOO",
    ".OOOGGGGGGGGGOOO.",
    "..OOOOOOOOOOOOO..",
    "....OOOOOOOOO...."
  ] };

  const front = { x: 12, y: 27, rows: [
    "..............K..............",
    ".............KmK.............",
    "...........KKmpmKK...........",
    ".KKKK.....KmppuummK.....KKKK.",
    "KmmmmKKKKKmpuuuuppmKKKKKmmmmK",
    ".KmrrrrmmppuuuuppppmmmmrrrmK.",
    "..KmrrrrpppuuppppppprrrrrmK..",
    "...KmmrrrrppppppppprrrrmmK...",
    "....KmmmrrrrpppppprrrrmmK....",
    ".....KmmmmrrrrpprrrrmmmK.....",
    "......KmmmmmrrrrrmmmmmK......",
    ".......KKmmmmmmmmmmmKK.......",
    ".........KKKKmmmKKKK.........",
    ".............KKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const wave = (1 - Math.cos((t + 32) * Math.PI / 32)) / 2;
    const outer = Math.min(1, wave * 1.55);
    const inner = Math.max(0, (wave - 0.25) / 0.75);
    paint(leaf);
    paint(rear);
    paint(seeds);
    tilt(outerLeft, 25, 34, -outer);
    tilt(outerRight, 27, 34, outer);
    tilt(innerLeft, 26, 32, 0.16 - 0.73 * inner);
    tilt(innerRight, 26, 32, -0.16 + 0.73 * inner);
    paint(front);
    return canvas;
  };
})();
return lotus_16bit;
},
function(){
const healburst_16bit = (() => {
  // 回復のきらめき　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", z: "#9cffe7"
  };

  const seed = { x: 16, y: 16, rows: [
    "........KKKKK........",
    ".......KKKKKKK.......",
    "......KKKVVVKKK......",
    ".....KKKVWWVVKKK.....",
    ".....KKVzWWzzVKK.....",
    "...KKKKVNWWUNVKKKK...",
    "..KKKKKVUWWUUVKKKKK..",
    ".KKKVVVVULLLUVVVVKKK.",
    "KKKVVNUUULLLUUUNVVKKK",
    "KKVVYYULLLLLLLUUNVVKK",
    "KKVNYYLLLLLLLLLUUNVKK",
    "KKVVNUUUUUUUUUUUNVVKK",
    "KKKVVNUUUUUUUUUNVVKKK",
    ".KKKVVVVUUUUUVVVVKKK.",
    "..KKKKKVUUUUUVKKKKK..",
    "...KKKKVNUUUNVKKKK...",
    ".....KKVVNUNVVKK.....",
    ".....KKKVVNVVKKK.....",
    "......KKKVVVKKK......",
    ".......KKKKKKK.......",
    "........KKKKK........"
  ] };

  const small = { x: 11, y: 11, rows: [
    "...........KKKKKKKKK...........",
    "..........KKKKKKKKKKK..........",
    ".........KKKVVVVVVVKKK.........",
    "........KKKVWWNNNNVVKKK........",
    "........KKVzWWzzzzzzVKK........",
    "........KKVNWWLLLUUNVKK........",
    "........KKVUWWLLLLUUVKK........",
    "........KKVULLLLLLLUVKK........",
    "...KKKKKKKVULLLLLLLUVKKKKKKK...",
    "..KKKKKKKKVULLLLLLLUVKKKKKKKK..",
    ".KKKVVVVVVVULLLLLLLUVVVVVVVKKK.",
    "KKKVVNUUUUUULLLLLLLUUUUUUNVVKKK",
    "KKVVYYYYYLLLLLLLLLLLLLLLUUNVVKK",
    "KKVNYYYYYLLLLLLLLLLLLLLLLUUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLUUUUUUUUUUUUUUUNVKK",
    "KKVNUULLLLLLUUUUUUUUUUUUUUUNVKK",
    "KKVVNUULLLLLUUUUUUUUUUUUUUNVVKK",
    "KKKVVNUUUUUUUUUUUUUUUUUUUNVVKKK",
    ".KKKVVVVVVVUUUUUUUUUVVVVVVVKKK.",
    "..KKKKKKKKVUUUUUUUUUVKKKKKKKK..",
    "...KKKKKKKVUUUUUUUUUVKKKKKKK...",
    "........KKVUUUUUUUUUVKK........",
    "........KKVUUUUUUUUUVKK........",
    "........KKVNUUUUUUUNVKK........",
    "........KKVVNUUUUUNVVKK........",
    "........KKKVVNNNNNVVKKK........",
    ".........KKKVVVVVVVKKK.........",
    "..........KKKKKKKKKKK..........",
    "...........KKKKKKKKK..........."
  ] };

  const normal = { x: 7, y: 7, rows: [
    "..............KKKKKKKKKKK..............",
    ".............KKKKKKKKKKKKK.............",
    "............KKKVVVVVVVVVKKK............",
    "...........KKKVWWNNNNNNVVKKK...........",
    "...........KKVzWWzzzzzzzzVKK...........",
    "...........KKVNWWLLLLLUUNVKK...........",
    "...........KKVUWWLLLLLLUUVKK...........",
    "...........KKVULLLLLLLLLUVKK...........",
    "...........KKVULLLLLLLLLUVKK...........",
    "...........KKVULLLLLLLLLUVKK...........",
    "...........KKVULLLLLLLLLUVKK...........",
    "...KKKKKKKKKKVULLLLLLLLLUVKKKKKKKKKK...",
    "..KKKKKKKKKKKVULLLLLLLLLUVKKKKKKKKKKK..",
    ".KKKVVVVVVVVVVULLLLLLLLLUVVVVVVVVVVKKK.",
    "KKKVVNUUUUUUUUULLLLLLLLLUUUUUUUUUNVVKKK",
    "KKVVYYYYYYYYLLLLLLLLLLLLLLLLLLLLUUNVVKK",
    "KKVNYYYYYYYYLLLLLLLLLLLLLLLLLLLLLUUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVNULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVNUULLLLLLLLLLUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVVNUULLLLLLLLLUUUUUUUUUUUUUUUUUUNVVKK",
    "KKKVVNUUUUUUUUULUUUUUUUUUUUUUUUUUNVVKKK",
    ".KKKVVVVVVVVVVULUUUUUUUUUVVVVVVVVVVKKK.",
    "..KKKKKKKKKKKVULUUUUUUUUUVKKKKKKKKKKK..",
    "...KKKKKKKKKKVULUUUUUUUUUVKKKKKKKKKK...",
    "...........KKVULUUUUUUUUUVKK...........",
    "...........KKVULUUUUUUUUUVKK...........",
    "...........KKVULUUUUUUUUUVKK...........",
    "...........KKVULUUUUUUUUUVKK...........",
    "...........KKVUUUUUUUUUUUVKK...........",
    "...........KKVNUUUUUUUUUNVKK...........",
    "...........KKVVNUUUUUUUNVVKK...........",
    "...........KKKVVNNNNNNNVVKKK...........",
    "............KKKVVVVVVVVVKKK............",
    ".............KKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKK.............."
  ] };

  const burst = { x: 5, y: 5, rows: [
    "...............KKKKKKKKKKKKK...............",
    "..............KKKKKKKKKKKKKKK..............",
    ".............KKKVVVVVVVVVVVKKK.............",
    "............KKKVWWNNNNNNNNVVKKK............",
    "............KKVzWWzzzzzzzzzzVKK............",
    "............KKVNWWLLLLLLLUUNVKK............",
    "............KKVUWWLLLLLLLLUUVKK............",
    "............KKVULLLLLLLLLLLUVKK............",
    "............KKVULLLLLLLLLLLUVKK............",
    "............KKVULLLLLLLLLLLUVKK............",
    "............KKVULLLLLLLLLLLUVKK............",
    "............KKVULLLLLLLLLLLUVKK............",
    "...KKKKKKKKKKKVULLLLLLLLLLLUVKKKKKKKKKKK...",
    "..KKKKKKKKKKKKVULLLLLLLLLLLUVKKKKKKKKKKKK..",
    ".KKKVVVVVVVVVVVULLLLLLLLLLLUVVVVVVVVVVVKKK.",
    "KKKVVNUUUUUUUUUULLLLLLLLLLLUUUUUUUUUUNVVKKK",
    "KKVVYYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLLUUNVVKK",
    "KKVNYYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLUUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNVKK",
    "KKVNULLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVNULLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVNULLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVNUULLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUNVKK",
    "KKVVNUULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUNVVKK",
    "KKKVVNUUUUUUUUUULLUUUUUUUUUUUUUUUUUUUNVVKKK",
    ".KKKVVVVVVVVVVVULLUUUUUUUUUUVVVVVVVVVVVKKK.",
    "..KKKKKKKKKKKKVULLUUUUUUUUUUVKKKKKKKKKKKK..",
    "...KKKKKKKKKKKVULLUUUUUUUUUUVKKKKKKKKKKK...",
    "............KKVULLUUUUUUUUUUVKK............",
    "............KKVULLUUUUUUUUUUVKK............",
    "............KKVULLUUUUUUUUUUVKK............",
    "............KKVULLUUUUUUUUUUVKK............",
    "............KKVULLUUUUUUUUUUVKK............",
    "............KKVUULUUUUUUUUUUVKK............",
    "............KKVNUUUUUUUUUUUNVKK............",
    "............KKVVNUUUUUUUUUNVVKK............",
    "............KKKVVNNNNNNNNNVVKKK............",
    ".............KKKVVVVVVVVVVVKKK.............",
    "..............KKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKK..............."
  ] };

  const spark = { x: 0, y: 0, rows: [
    "..U..",
    ".LYL.",
    "UYWWU",
    ".LYL.",
    "..U.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 7, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const age = (t + 12) % 40;
    if (age < 26) {
      const cross = age < 3 ? seed : age < 6 ? small : age < 9 ? normal : age < 12 ? burst : normal;
      cross.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = cross.x + i, y = cross.y + j;
          const fade = (Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13) % 8;
          if (age < 19 + fade) {
            let color = row[i];
            if (age >= 16 && color !== ".") color = color === "K" ? "U" : "W";
            dot(x, y, color);
          }
        }
      });
    }
    for (let i = 0; i < 8; i++) {
      const climb = (age + 9 * i) % 40;
      const x = (i % 2 ? 47 : 5) + Math.round(2 * Math.cos(climb * Math.PI / 10));
      const y = 48 - Math.round(1.16 * climb);
      if (climb > 4 && climb < 35) paint(spark, x - 2, y - 2);
      else disk(x, y, 1, "L");
    }
    if (age >= 20) {
      for (let i = 0; i < 13; i++) {
        const k = age - 20;
        const x = 26 + Math.round((6 + k * 0.6) * Math.cos(2.4 * i));
        const y = 29 + Math.round(11 * Math.sin(2.4 * i) - k);
        if (y > 0 && k < 14 + i % 6) shine(x, y, k < 12 ? 2 : 1, i % 2 ? "L" : "W");
      }
    }
    return canvas;
  };
})();
return healburst_16bit;
},
function(){
const download_16bit = (() => {
  // ダウンロード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tray = { x: -2, y: 32, rows: [
    "...KKKKKKKKK.................................KKKKKKKKK...",
    "..KKKKKKKKKKK...............................KKKKKKKKKKK..",
    ".KKKbbbbbaaKK...............................KKaabbbbbKKK.",
    "KKKdnnnncbaKK...............................KKadnnnncbKKK",
    "KKbdnnnncbbKK...............................KKbdnnnncbbKK",
    "KKbddccccbbKK...............................KKbddccccbbKK",
    "KKbddccccbbKK...............................KKbddccccbbKK",
    "KKbddccccbbKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKbddccccbbKK",
    "KKbddccccbbKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKbddccccbbKK",
    "KKbddccccbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabddccccbbKK",
    "KKbccbbbccdaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadccbbbcbbKK",
    "KKbccbbbccdddddddddddddddddddddddddddddddddddddccbbbcbbKK",
    "KKbbbbbbcccccccccccccccccccccccccccccccccccccccccbbbbbbKK",
    "KKabbbbbcccccccccccccccccccccccccccccccccccccccccbbbbbaKK",
    "KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKK",
    "KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK",
    ".KKKaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const arrow = { x: 8, y: -2, rows: [
    "..........KKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKKK.........",
    ".........KKbbbbbbbbbbbbbbbKK.........",
    ".........KKbdddddddddcccbbKK.........",
    ".........KKbnWWWWWdddcccbbKK.........",
    ".........KKbnWWWWWdddcccbbKK.........",
    ".........KKbnWWWWWdddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".........KKbnnnddddddcccbbKK.........",
    ".KKKKKKKKKKbnnnddddddcccbbKKKKKKKKKK.",
    "KKKKKKKKKKKbnnnddddddcccbbKKKKKKKKKKK",
    "KKabbbbbbbbbdddddddddcccbbbbbbbbbbaKK",
    "KKaacccddddddddddddddcccccccccccbaaKK",
    "KKaaaccnnddddddddddddccccccccccbaaaKK",
    "KKaaaacnnndddddddddddcccccccccbaaaaKK",
    "KKKaaaacnnnddddddddddccccccccbaaaaKKK",
    ".KKKaaaacnnndddddddddcccccccbaaaaKKK.",
    "..KKKaaaacnnndddddddcccccccbaaaaKKK..",
    "...KKKaaaacnnnddddccccccccbaaaaKKK...",
    "....KKKaaaacnnndcccccccccbbaaaKKK....",
    ".....KKKaaabbnncccccccccbbaaaKKK.....",
    "......KKKaaabbcccccccccbbaaaKKK......",
    ".......KKKaaabbcccccccbbaaaKKK.......",
    "........KKKaaabbcccccbbaaaKKK........",
    ".........KKKaaabbcccbbaaaKKK.........",
    "..........KKKaaabbcbbaaaKKK..........",
    "...........KKKaaabbbaaaKKK...........",
    "............KKKaaabaaaKKK............",
    ".............KKKaaaaaKKK.............",
    "..............KKKaaaKKK..............",
    "...............KKKKKKK...............",
    "................KKKKK................"
  ] };

  const check = { x: 3, y: 2, rows: [
    ".....................................KKK........",
    "....................................KKKKK.......",
    "...................................KKKVKKK......",
    "..................................KKKVUVKKK.....",
    ".................................KKKVULLLKKK....",
    "................................KKKVULWWLVKKK...",
    "...............................KKKVULWWWLUVKKK..",
    "..............................KKKVULWWWLUUUVKKK.",
    ".............................KKKVULWWWLUUUUUVKKK",
    "........KKK.................KKKVULWWWLUUUUUNNVKK",
    ".......KKKKK...............KKKVULWWWLUUUUUNNVKKK",
    "......KKKVKKK.............KKKVULWWWLUUUUUNNVKKK.",
    ".....KKKVUVKKK...........KKKVULLWWLUUUUUNNVKKK..",
    "....KKKVUUUVKKK.........KKKVULLLLLUUUUUNNVKKK...",
    "...KKKVUUUUUVKKK.......KKKVULLLLLUUUUUNNVKKK....",
    "..KKKVULLLUUUVKKK.....KKKVULLLLLUUUUUNNVKKK.....",
    ".KKKVUULLLLUUUVKKK...KKKVULLLLLUUUUUNNVKKK......",
    "KKKVUUULLLLLUUUVKKK.KKKVULLLLLUUUUUNNVKKK.......",
    "KKVUUUUULLLLLUUUVKKKKKVULLLLLUUUUUNNVKKK........",
    "KKKVUUUUULLLLLUUUVKKKVULLLLLUUUUUNNVKKK.........",
    ".KKKVUUUUULLLLLUUUVKVULLLLLUUUUUNNVKKK..........",
    "..KKKVNUUUULLLLLUUUVULLLLLUUUUNNNVKKK...........",
    "...KKKVNUUUULLLLLUUULLLLLUUUUNNVVVKK............",
    "....KKVVNUUUULLLLLULLLLLUUUUNNVVVKKK............",
    "....KKKVVNUUUULLLLLLLLLUUUUNNVVVKKK.............",
    ".....KKKVVNUUUULLLLLLLUUUUNNVVVKKK..............",
    "......KKKVVNNUUULLLLLUUUUNNVVVKKK...............",
    ".......KKKVVVNUUULLLLUUUNNVVVKKK................",
    "........KKKVVVNUUULLLUUNNVVVKKK.................",
    ".........KKKVVVNUUUUUUNNVVVKKK..................",
    "..........KKKVVVNNUUUNNVVVKKK...................",
    "...........KKVVVVNNUNNVVVKKK....................",
    "...........KKKVVVVNNNVVVKKK.....................",
    "............KKKVVVVNVVVKKK......................",
    ".............KKKVVVVVVKKK.......................",
    "..............KKKVVVVKKK........................",
    "...............KKKKKKKK.........................",
    "................KKKKKK.........................."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const drop = [0,0,0,0,0,1,2,3,4,5,6,5,4,3,3,3][t] || 0;
    const bounce = [1,2,3,2,1][t - 8] || 0;
    paint(tray, 0, bounce);
    if (t < 16 || t >= 44) paint(arrow, 0, drop);
    else {
      const spring = [3,1,-1,-2,-1][t - 16] || 0;
      paint(check, 0, spring);
      if (t > 18 && t < 26) shine(43, 6, 4 - Math.abs(t - 22));
    }
    return canvas;
  };
})();
return download_16bit;
}
]);
