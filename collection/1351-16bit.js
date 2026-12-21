window.pixelBatch("1351-16bit",[
function(){
const grassblock_16bit = (() => {
  // 草地ブロック　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", Y: "#f1fb80", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38", k: "#63515a", y: "#988472",
    w: "#dfbe90"
  };

  const loam = { x: 0, y: 8, rows: [
    "........................KKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHKK",
    "KKHJOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJHJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHKK",
    "KKHJHJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHKK",
    "KKHJHJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHOOOHHHHHKK",
    "KKHJOJJJJTTJJJJJJJJJJJJJJJJJJOHHHHHHHHHOOOJJHHHKK",
    "KKHJOOTTTTTTOOJJJJJJJJJJJJJOOOOOHHHHHHOOOOJJJHHKK",
    "KKHJOOTTTTTTOOOOJJJJJJJJOOOOOOOOOOHHHHOOOOJJJHHKK",
    "KKHJOOTTTTTOOOOOOOJJJOOTTTOOOOOHHOOOHOOOJJJJJHHKK",
    "KKHJOOOTTOOOOOOOOkkkOOOTTTOOOOHOHHHHOOJJJJJJJHHKK",
    "KKHJOOOOOOJOOOOOwwwwwOOOOOOOOOOTOOHHOOJJJJJJJHHKK",
    "KKHJOOOOJJJJJOOHwwwwwHOOOOOOOTTOOOHHOOJJJJJJJHHKK",
    "KKHJOOJJJJJJJJJOwwwwwOOOOOOHHOOOOOHOOJJJJJJJJHHKK",
    "KKHJOOOJJJJJJJJOOHHHOOOOOOOOHOOOHHHOOJkkkJJJJHHKK",
    "KKHJJJJJJJJJJJOOOJJOOOOOOOOOHHHHHHHOOyyyyyJJJHHKK",
    "KKHJJJJJJJJJJJOJJJJJJOOOOOOOJHHHJJJJHyyyyyHJJHHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJOOJJJJJJJJJJJJyyyyyJJJHHKK",
    "KKHHHJJJJJJJJJHHJJJJJJHHHHJJJJJJJJJJJJHHHJJJHHHKK",
    "KKHHHJJJJJJJJJHHJJJJJJHHHHJJJJJJJJJJJJJJJJHHHHHKK",
    "KKKHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const sod = { x: -1, y: 0, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK......",
    ".....KVUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUVK.....",
    ".....KVULLLLLLLLLLLLYYYYYYYYYYYYYYYYLLLLLLLUVK.....",
    "....KVULLYYYYYYYYYLLYYYYYYYYYYYYYYYYLLLLLLLUUVK....",
    "....KVULYYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLUVK....",
    "...KVULYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUVK...",
    "..KVULLYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUVK..",
    "..KNLLYYYYYYYYYYLLLLLLLLLLLLLLLLLUUUUUULLLLLLLUVK..",
    ".KVULYYYYYYYYYYLLLLLLLLLLLLLLLLLLUUUUUULLLLLLLUUVK.",
    ".KNLLLLLYYYYYLLLUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLUVK.",
    "KNLLLLLLLLLLLLLLLLLLLLLLLLLLYYYLLLLLLLLLLLLLLLUUUVK",
    "KNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUULLLLUUUUUVK",
    "KNUUUYYYLLLLUULLLLLLLLLUUUUUUULLLLLLUUUUUUUUUUUUUVK",
    "KNUUUYYYLLUUUUUULLLLLUUUUUUUUUUULLLUUUUUUUUUUUUUNVK",
    "KNUUUUUUUUUUUUUUUULUUUUUUUUUUUUUULLLUUUUUNNUUUUUNVK",
    "KNNNNNUUUUUUNNNUUUUUUUUUNUUUUUUUUULLUUUNNNNNNNUUNVK",
    "KVVNNNUUUNNNNNNNUULLLUUNNNUUUUNNNULLLUNNNNNNNNNNNVK",
    "KVVVVVNUNNVVVVVNNNLLLNNNVNNNNNNNNNULLUNNVVVVNNNNNVK",
    ".KKKVVNNNVVVVVVVNNNUNNNNVVVNNNNVVNUUUNNVVVVVNNNNVVK",
    "...KVVVNVVKKKKKVNNNNNNNVVKVVVVVVVNNUUNNVVKKKVNVVVK.",
    "....KVVVVVK....KVNNNNNVVK.KKVVKVVNNUNNNVK...KVVVK..",
    ".....KKVVK.....KVVVVVVVK....KK.KVVNNNNVVK....KVK...",
    ".......KK.......KVVVVVK........KVVNNNNVVK.....K....",
    ".................KKKKK..........KVVNNVVK...........",
    ".................................KVVVVVK...........",
    "..................................KVVKK............",
    "...................................KK.............."
  ] };

  const blade = { x: -3, y: -5, rows: [
    ".....V..",
    ".V..VNV.",
    "VNVVNLNV",
    "VNNVLNNV",
    ".VNNNNV.",
    ".VNNNV..",
    "..VVV..."
  ] };

  const tuft = { x: -5, y: -7, rows: [
    ".....V......",
    "....VNVV....",
    "....VUNNV.V.",
    ".VV.VLUNVVNV",
    "VNNVNLUNNUNV",
    "VNUNNLUUUNV.",
    ".VNUUUUUUNV.",
    ".VNUUUUUNV..",
    "..VVNNNVV...",
    "....VVV....."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(loam);
    paint(sod);
    const phase = t * Math.PI / 28;
    for (const [x, y] of [[9,4],[20,8],[31,3],[41,10]]) {
      const sway = Math.sin(phase - x * .122);
      bend(x === 9 || x === 41 ? blade : tuft, (j, h) => x - h * sway * .36, y);
    }
    return canvas;
  };
})();
return grassblock_16bit;
},
function(){
const furrows_16bit = (() => {
  // 耕した畑　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#431c27", H: "#692e25", J: "#894123",
    O: "#ad5b2c", T: "#d9813d", I: "#ffa858"
  };

  const dirt = { x: -2, y: 2, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKHHHHjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHKK........",
    "........KKKHJJJjjjjjjjjjjjjjjjjjjjjjjjjJJJJJHKKK.......",
    "........KKHHJJjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK.......",
    ".......KKKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJJHKKK......",
    ".......KKHHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK......",
    "......KKKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJJHKK......",
    "......KKHHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKKK.....",
    ".....KKKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK.....",
    ".....KKHHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJJHKKK....",
    ".....KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK....",
    "....KKKHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJJHKK....",
    "....KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKKK...",
    "...KKKHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK...",
    "...KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKKK..",
    "..KKKHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK..",
    "..KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJJHKK..",
    ".KKKHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKKK.",
    ".KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHKK.",
    "KKKHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKKK",
    "KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHJJHHKK",
    "KKHJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHJHKK",
    "KKHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHKK",
    "KKHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHKK",
    "KKHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHKK",
    "KKHJHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHKK",
    "KKHJHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHHKK",
    "KKHJHHHHHjjjjjjHHHHHJJJjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHKK",
    "KKHJHHOOOOOOOHHHHHHHJJJJJjjjjjjjjjjjjjjjjHHHHHHHHHHHHKK",
    "KKHJJJJOOOOOOOHHHHHHHHJJJJJjjjJHHHHHHHHHHHHHHHHHHHJJHKK",
    "KKHJJJJOOOOOOOOJHHHHHHHHHHHHJJJHHHHHJJJJHHHHHHJJJJJJHKK",
    "KKHJJJJJOOOOOOOOJHHHHHHHHOOOOHHHHHHHJJJJHHJJJJJJJJJJHKK",
    "KKHHJJJJJOOOOOOJJJHHHHHHHOOOOHHHHHHHHHHHHJJJJJHHJJJHHKK",
    "KKHHHJJJJJJOOJJJJJJHHHHHHHHHHHHJJJHHHHHHJJJJJJHHJJHHHKK",
    "KKKHHHHJJJJJJJJJJJJJJJJHHHHHJJJJJJJJJJHHJJJJJJJJHHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const west = { x: -2, y: 0, rows: [
    "............jjjjjjj...",
    "...........jJOTTTHHj..",
    ".........jjJOIITTJHHj.",
    "........jJOIIIITJJHHj.",
    "........jJOIIITJJJHHj.",
    ".......jJOTTTTTJJJJJJj",
    ".......jJOTITTTTOJJJJj",
    ".......jJIIJJTTTOJJHHj",
    "......jJOJJJJJJOJJHHj.",
    "......jJOTTJJJTOJOHHj.",
    "......jJOTTTTTTOOJHHj.",
    "......jJOTTTTTTOJJHHj.",
    "......jJOTTIITTOJJHHj.",
    ".....jJOTIIIITOJJHHj..",
    "....jJOTTIIITJJJJJHHj.",
    "....jJOTTTTTTJJJJJJHj.",
    "....jJOTTITTTTOJJJJHj.",
    "....jJOIIJJTTTOOJJHHj.",
    "...jJOTJJJJJJOOJJHHj..",
    "...jJOTTTJJJTOOOJHHj..",
    "...jJOTTTTTTTOOJJHHj..",
    "..jjJOTTTTTTTOOJJHHj..",
    ".jJOTTTTTIITOOOJJHHj..",
    ".jJOTTTIIIITOOOJJHHj..",
    ".jJOOOOIIIJJJJOJJHHj..",
    ".jJOOOOOOJTTTJJJJHHj..",
    ".jJOOOOOJJJJJJJJJHHj..",
    "jJOOOOOOHJJJJJHJHHj...",
    "jJOOOOOOOHJJJHJJHHj...",
    ".jJOOOOOOOHHHJJHHj....",
    "..jHHHHHHHHHHHHHj.....",
    "...jjHHHHHHHHHjj......",
    ".....jjjjjjjjj........"
  ] };

  const middle = { x: 16, y: 0, rows: [
    "......jjjjjjj......",
    ".....jJITTTHHj.....",
    "....jIIJJTTJHHj....",
    "...jJJJJJJJJJHHj...",
    "...jJOTJJJTJJOHj...",
    "..jJOTTTTTTOOJHHj..",
    "..jJOTTTTTTOJJHHj..",
    "..jJOTTTIITOJJHHj..",
    "..jJOTIIIITOJJHHj..",
    "..jJOTIIITJJJJHHj..",
    "..jJOTTTTTJJJJJJj..",
    "..jJOTTITTTOJJJJj..",
    "..jJOIIJJTTOJJHHj..",
    "..jJOJJJJJJOJJHHj..",
    ".jJOTTTJJJTOOOJHHj.",
    ".jJOTTTTTTTOOJJHHj.",
    ".jJOTTTTTTTOOJJHHj.",
    ".jJOTTTTIITOOJJHHj.",
    ".jJOTTIIIITOOJJHHj.",
    ".jJOTTIIITJJJJJHHj.",
    ".jJOTTTTTTJJJJJJHj.",
    ".jJOTTTITTTOJJJJHj.",
    "jJOTTIIJJTTOOOJJHHj",
    "jJOTTJJJJJJOOOJJHHj",
    "jJOOOOOJJJJJOOJJHHj",
    "jJOOOOOOJTTTJOJJHHj",
    "jJOOOOOJJJJJJJJJHHj",
    "jJOOOOOHJJJJJHJJHHj",
    "jJOOOOOOHJJJHOJJHHj",
    ".jJOOOOOOHHHOJJHHj.",
    "..jHHHHHHHHHHHHHj..",
    "...jjHHHHHHHHHjj...",
    ".....jjjjjjjjj....."
  ] };

  const east = { x: 31, y: 0, rows: [
    "...jjjjjjj............",
    "..jJOTTTHHj...........",
    ".jJOTTIIJHHjj.........",
    ".jJOIIIITJJHHj........",
    ".jJOIIITJJJHHj........",
    "jJOTTTTTJJJJJJj.......",
    "jJOTTTITTOJJJJj.......",
    "jJOTIIJJTOJJHHj.......",
    ".jJOJJJJJJOJJHHj......",
    ".jJOTTJJJTOJOHHj......",
    ".jJOTTTTTTOOJHHj......",
    ".jJOTTTTTTOJJHHj......",
    ".jJOTTTTIIOJJHHj......",
    "..jJOTIIIITOJJHHj.....",
    ".jJOTTIIITJJJJJHHj....",
    ".jJOTTTTTTJJJJJJHj....",
    ".jJOTTTTITTOJJJJHj....",
    ".jJOTTIIJJTOOJJHHj....",
    "..jJOTJJJJJJOOJJHHj...",
    "..jJOTTTJJJTOOOJHHj...",
    "..jJOTTTTTTTOOJJHHj...",
    "..jJOTTTTTTTOOJJHHjj..",
    "..jJOTTTTTIITOOOJJHHj.",
    "..jJOTTTIIIITOOOJJHHj.",
    "..jJOOOOIIIJJJJOJJHHj.",
    "..jJOOOOOOJTTTJJJJHHj.",
    "..jJOOOOOJJJJJJJJJHHj.",
    "...jJOOOOHJJJJJHOJJHHj",
    "...jJOOOOOHJJJHOOJJHHj",
    "....jJOOOOOHHHOOJJHHj.",
    ".....jHHHHHHHHHHHHHj..",
    "......jjHHHHHHHHHjj...",
    "........jjjjjjjjj....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 60;
    paint(dirt);
    for (let i = 0; i < 3; i++) {
      const ridge = [west, middle, east][i];
      const cycle = (t + 60 - i * 8) % 60;
      ridge.rows.forEach((row, j) => {
        const height = pulse(cycle, .5 * j, 6 + j * .5, 9 + j * .5, 21 + j * .5);
        const dy = Math.round(2.8 * height);
        const before = Math.round(2.8 * pulse(cycle, .5 * (j - 1), 5.5 + j * .5, 8.5 + j * .5, 20.5 + j * .5));
        for (let k = 0; k < row.length; k++) {
          const x = ridge.x + k, y = ridge.y + j;
          if (dy && row[k] !== ".") dot(x, y, "H");
          if (before > dy) dot(x, y - dy - 1, row[k]);
          dot(x, y - dy, row[k]);
        }
      });
    }
    return canvas;
  };
})();
return furrows_16bit;
},
function(){
const lavapool_16bit = (() => {
  // 溶岩だまり　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26152b", D: "#442032", B: "#803334", M: "#9c1123",
    E: "#de261a", R: "#ff4822", G: "#ffaf0a", Y: "#ffea48",
    I: "#fff68b", F: "#fff2ce", o: "#ff620b"
  };

  const lake = { x: -1, y: 0, rows: [
    "...............................KK....................",
    ".............................KKDDKKKK................",
    "............................KDDDMMDDDKKK.............",
    "..........................KKDDMMMMMMMDDDK............",
    ".................KKKKKKKKKDDMMMMEEEMMMMDDK...........",
    "..............KKKDDBBDDDDDMMMMMEEEEoEEMMDDK..........",
    ".............KDDDDBBBBBDDMMMMEEEEoooEEMMDDK..........",
    "............KDDMDBBBBBDDDEEEEEEooooooEEMMDDK.........",
    "............KDMMDDDDDDDDDDEEEoooooooGGEMMDDDK........",
    "...........KDDMDDDDDDDDDooooooooooGGGooMMMDDK........",
    "..........KKDMMDDDDDDDooooooGGGGGGGGoooEMMDDK........",
    "......KKKKDDDMMEEoooIIIIIGGGGGGGGGGoooEEMMDK.........",
    "....KKDDDDDDMMMEEEooooGGGGGGGYYYYGooooEEMDDK.........",
    "...KDDDDDDMMMMEEEooooGGGGYYYYYYYGooooEEERDDDKKKK.....",
    "...KDDDDMMEEEEoooooGGGGYYYYYYYGooooooEEMMRRDDDDDKK...",
    "..KDDDMEEEEoooooooGGGYYYYYYYYGGoooooEEEEMMMRRMDDDDK..",
    "..KDMMEEEoooooooGGGYYYYYYYYYGGGGGooooEEEEEMMMMMMDDK..",
    ".KMMMEEEoooooGGGYYYYYYYooooYYYGGGGGGGGGGEEEEEMMMDDDK.",
    ".KMMMEoooGGGGYYYYYYoooooooooooYYYGGGGGGGGoEEEEEMMDDK.",
    "KDMMEooGGGGYYYYYoooooooooooooYYYYYYGGGGGGGGoEEEEEDDK.",
    "KDMEooooooGGYYYYYYYYYooooooYGGGGGGGGGGGGGGGGooEEEMDK.",
    "KDDMEoooooooooYYYYYYYYYYYYYGGGGGGGGGYYGGGGGGGoEEEMDDK",
    "KDDMEEoooooooooooGGGYYYYYGGGGGGGGGGYYYooooooooEEEMMDK",
    ".KDMMEDDooooooooooGGGGGGGGGGGGGGGYYYYooooooooEEEEMMDK",
    ".KDBBBBBBDEooooooooGGGGGGGGGGGGGYYYYooooooDDDEMMMMDK.",
    ".KDMBBBBBBDDEEGooooooooooGGGGGGGYYoooEEEDDBBBDDDDDDK.",
    ".KDDDBBBBBBDEEoGGooooooooDDoooooooooEEDDBBBBBBBDDDK..",
    "..KDDDDDDDDDEEEoooooooEEDDDDDooooooEEDDDDDBBBBDDDK...",
    "...KKDDRDDDDDEEoooooEEEEDDDDDDDoooEEEMDDDDDDDDDDDK...",
    ".....KKDRDDDDEEEooEEEEEDBBBBDDDDDEEEMMDDDDDDDDDDK....",
    ".......KRDDDDMEEEEEEEMDDBBBBBRRDDEEMMDDDDKKKKKKK.....",
    "........KDDMMRRMEEMMMMDDDDDBBBBRRMMMDDDDK............",
    "........KDDDDRRMMMMMDDDDDDDDDDDDDMMDDDDK.............",
    "........KDDDDDDMMMDDDDDDKKKKDDDDDDDDDKK..............",
    ".........KKDDDDDDDDDDDKK....KKKKKDDDK................",
    "...........KKKKDDDDKKK...........KKK.................",
    "...............KKKK.................................."
  ] };

  const bubble = { x: -5, y: -7, rows: [
    "...YYYG....",
    "..YFFYYGG..",
    ".YYFFYYYGG.",
    "EYYYYYYYGGE",
    "EYYYYYYooGE",
    "EEYYYYYooEE",
    "MEEYYYGooEM",
    "GGEEEEEEEM.",
    "..GYYYYYYY.",
    "....MMM...."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(lake);
    for (const [x, y, lag] of [[12,20,10],[30,12,23],[27,22,36],[39,20,51]]) {
      const u = (t + lag) % 60;
      if (u < 17) {
        const s = .28 + u * .046;
        stretch(bubble, 0, 0, s, s, x, y);
      } else if (u < 25) {
        const d = u - 17;
        const h = Math.round(d * (7 - d) * .26);
        for (const sign of [-1, 1]) {
          disk(x + sign * Math.round(2 + .52 * d), y - 1 - h, d < 5 ? 1 : 0, "Y");
          span(x + sign * 4 - 2, y + 1, 4, d < 4 ? "F" : "G");
        }
      }
    }
    return canvas;
  };
})();
return lavapool_16bit;
},
function(){
const icicle_16bit = (() => {
  // つらら　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162859", C: "#dbf1ff", W: "#fffef9", a: "#153b84",
    b: "#0b61bb", c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };

  const ice = { x: -1, y: -1, rows: [
    ".......KKKKKKKKKKKKKKKK.......",
    ".....KKaaaaaaaaaaaaaaaaKK.....",
    "...KKannnnnnWWWWWWnnnnnnaKK...",
    ".KKannWWWWWWWWWWWnnnnnnnnnaKK.",
    "KannWWWWWWWWWWWWWWWnnnnnnnnnaK",
    "KnWWWWWWWWWWWWWWWWWWWWWnnnnaaK",
    "KannWWWWWWWWWWWWWWnnnnnnnnnaaK",
    ".KannnnnnnnnnnnnnnnnnnnnnnbbaK",
    ".KabcnnnnndnnnnnnnnnnnndccbbaK",
    ".KabcdnWWWdnnnnnnWdddbbdccbbaK",
    ".KaaccnWWWdWnnnnnWbbbbbdccbaaK",
    "..KaccnWWWdWnnnnnWbbbbdccbbaK.",
    "...KCWWnWWWdnnnndWbbbbdcCCCaK.",
    "...KCCCWWWCdnnnnWdbbbbCCCCCK..",
    "....KcCCCCCdCCnnWdbbCCCCCaK...",
    "....KccdWWCdCCnnWdbbCCCbbaK...",
    "...KabcdWWWdnnnndbbbbbcbbaaK..",
    "...KabccnWWdnnnnnbbbbbbbbaaK..",
    "...KaabcdWWWdnnnnbbbbbbbbaaK..",
    "....KaabdnWWdnnnnbbbbbbbaaK...",
    ".....KannnWWdnnnnbbbbbCCCaK...",
    ".....KannWWWdnndnbbCCCCCCK....",
    "......KabnnnnnnnnCCCCCCaaK....",
    "......KabcnnWnnnnCCCbbaaK.....",
    ".......KabnnWWnddbbbbbaaK.....",
    ".......KabcnWWnddbbbcaaK......",
    ".......KabcnnWnddbbbbaaK......",
    "........KbbnnWnddbbbbaK.......",
    "........KbbnnWWdbbbcaK........",
    ".........KbbWWWnnnbcaK........",
    ".........KaannnnbbcaK.........",
    "..........KabnnnbbcK..........",
    "..........KabdnnbcaK..........",
    "...........KadnnbcaK..........",
    "...........KabdndcK...........",
    "...........KabdddaK...........",
    "...........KabddcaK...........",
    "............KabdbaK...........",
    "............KabdbaK...........",
    "............KabdbK............",
    "............KabdbK............",
    ".............KadaK............",
    ".............KadaK............",
    ".............KabK.............",
    "..............KaK.............",
    "..............KaK.............",
    "...............K.............."
  ] };

  const drop = { x: -3, y: -4, rows: [
    "...K...",
    "..KbK..",
    ".KbbbK.",
    ".KbdbK.",
    "KbWndbK",
    "KdWnddK",
    "KbnndbK",
    ".KbdbK.",
    "..KbK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 7, 1, 1);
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
    const t = frame % 54;
    paint(ice);
    const u = (t + 23) % 54;
    if (u < 36) {
      const scale = .3 + .7 * pulse(u, 3, 24, 31, 36);
      const dy = u < 29 ? 0 : Math.round((u - 29) ** 2 * .23);
      stretch(drop, 0, -3, scale, scale, 14, 45 + dy);
    }
    if (u > 4 && u < 18) shine(8, 12, Math.round(pulse(u,4,10,11,18) * 2));
    return canvas;
  };
})();
return icicle_16bit;
},
function(){
const bramble_16bit = (() => {
  // いばら　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", V: "#0a4135", N: "#076644",
    U: "#25a648", L: "#99e350"
  };

  const vine = { x: -1, y: -1, rows: [
    "...........................K.........................",
    "..........................KjK........................",
    "..........................KjjK...............KKKKK...",
    "..........................KjOjK.............KVVVVVK..",
    "..........................KjOOjK............KVVVVVK..",
    "..........................KjIOjK...........KVVVVVVVK.",
    ".........................KjjOIOjKKK........KVVVVVUUK.",
    ".........................KjjOIOjjVVKKKKK....KKKVVUUVK",
    "........................KKjjOOOOjjNVVVVVK.....KVVUUVK",
    "......................KKVVjjOOjjUUUNNNNVVKK...KVVUUVK",
    ".....................KVVVNjjUUUUUUUUUUUUNVVKKKVVNUUVK",
    "....................KVVNNUUUUUUUUUUjjNNNUUUVVVNLLUUK.",
    "....................KVNNLLUUUUNNNNNjjjjNNNNUULLNNVVK.",
    "...................KVVNLLLUNNNNVVVVjJJJJjNNNNNNVVVK..",
    "...................KVNNLLUUNNVVKKKKjJJJjVVVNNNVVKK...",
    "..................KVVNLLLUNVVVK...KjJJjKKKKVVVKK.....",
    "..................KVNNLLUUNVKK...KjJJjK....KKK.......",
    ".................KKjjNUUUNNVK....KjJjK...............",
    "...............KKjjJJUUUUNNVK....KjjK................",
    ".............KKjjJJTJUUUUNNVK....KjK.................",
    "............KjjJJTTJJUUUUUNVK.....K..................",
    ".............KjjjJJJJjUUUUNVK........................",
    "..............KKjjjJJjUUUUNNVK.......................",
    "................KKjjjjNUUUUNVVK......................",
    "..................KKjjNUUUUNNVK......................",
    "....................KVNNUUUUNNVK...KKK...............",
    ".....................KVNUUUUNNVVKKKjjjK..............",
    ".....................KVNULUUUNNjjjOOjK...............",
    ".....................KVNULUUjjjOOOOjK................",
    ".....................KVNULUUjOOOOOjK.................",
    "....................KVVNULUUUOOOOjjK.................",
    ".....K..............KVVNULUUNjOOjjK..................",
    "....KjK...........KKVVNUUUUUNjOjjK...................",
    "....KjjKK........KVVNNUUUUUUNNjjK....................",
    "....KjJjjK.....KKVVNUUUUUUUNNVjK.....................",
    "....KjJJjjK..KKVVVNUUUUUUNNNVVK......................",
    "....KjJTJJjKKVVVNUUUUUUUNNNVVK.......................",
    ".....KjJTJJjjVNUUUUUUUNNNNVVVK.......................",
    ".....KjJJTJJjjUUUUUUNNNNNVVVK........................",
    ".....KjJJJjjULLUUUNNNNNVVVVK.........................",
    "....KVjjjjULLLLNNNNNjjVVVKK..........................",
    "...KVVjjULLLLLNNjjjJJjVKK............................",
    "..KVVNULLLLLNNjjjJOJJjK..............................",
    ".KVNULLLLLNNVVVjjjJOJjK..............................",
    "KVNUULLLUNNVVVKKjjjJJJjK.............................",
    ".KVNUUUUNNVVVK..KKjjJJjK.............................",
    "..KVUUUNNVVVK.....KjjJjK.............................",
    "...KVUNNVVVK.......KjjjK.............................",
    "...KVVNVVKK.........KKjK.............................",
    "....KVVVK.............K..............................",
    ".....KVK.............................................",
    "......K.............................................."
  ] };

  const leaf = { x: -1, y: 0, rows: [
    ".KKKKKKK...........",
    "KVVVVVVVKK.........",
    ".KNVUUUUUVKK.......",
    ".KVNVVLUUUUVKK.....",
    "..KVNNVLLLUUNVK....",
    "..KVNNNVVULLUUVK...",
    "...KVNNNNVUUUUUK...",
    "...KVVNNNNVVUUUUK..",
    "....KVVNNNNNVNUUVK.",
    ".....KKVVNNNNNNNNK.",
    ".......KKVVVVVVVVVK",
    ".........KKKKKKKKK."
  ] };

  const sprout = { x: 2, y: 4, rows: [
    ".KKKKKKKK.........",
    "KNNNNNNNNKK.......",
    ".KNULLNNNNNKK.....",
    ".KNUUULLLUNNNK....",
    "..KNUUUUULLNNNK...",
    "..KNUUUUUUUUNNNK..",
    "...KNUUUUVUUUNNK..",
    "...KNNNUUUVVUUNNK.",
    "....KNNNNUUUVVUNK.",
    ".....KKNNNNNUUVVNK",
    ".......KKNNNNNNNNK",
    ".........KKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const phase = t * Math.PI / 32;
    const lean = y => Math.sin(phase - y * .048) * Math.max(0, 43 - y) * .06;
    bend(vine, (j, y) => lean(y));
    const flutter = Math.sin(phase - 1.6);
    bend(leaf, (j, y) => 26 + lean(33) + y * .22 * flutter, 33);
    bend(sprout, (j, y) => lean(14) + (14 - y) * .2 * flutter);
    return canvas;
  };
})();
return bramble_16bit;
},
function(){
const puddle_16bit = (() => {
  // 水たまり　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffef9", a: "#224e88", b: "#3285c7",
    c: "#53aced", d: "#7ed4fa", n: "#bbf9ff"
  };

  const water = { x: -1, y: 2, rows: [
    "................................aaaa.................",
    "..............................aaaaaaaaaaa............",
    "....................aaaa....aaaaabbbbaaaaa...........",
    "................aaaaaaaaaaaaaaabbbccbbbbbaa..........",
    ".............aaaaaaaabbbbaaaabbbbcccccccbbaa.........",
    "............aaaaabbbbbcccbbbbbbbcccnnWWcccbaa........",
    "............aabbbbccccddddddcbbcccWWWnnnnccbaa.......",
    "...........aaabbccddnnnnndddddddcnnnnnnnddcbbaa......",
    "..........aaabbccddWWnnnddddddddnnnnnnnndddcbaa......",
    "......aaaaaaabbcdWWWWnnddddddddnnnnnnnndddccbaa......",
    "....aaaaaaabbccWWWWWnnddddddddddddddddddddcbaa.......",
    "...aaaabbcccccnWWWnnnddddddddddddddddddddccbaa.......",
    "..aaabbccccnnnnnnnnnddddddddddddddddddddccbbaaa......",
    "..aabbccnWWWnnnnnndddddddddddddddddddddddcccbbaaa....",
    ".aabccWWWWWWnnnndddddddddddddddddddddddddddcccbbaaa..",
    "aabcddWWWWnnnnddddddddddddddddddddddddddddddccccbbaa.",
    "aabbcddddddddddddddddddddddddddddddddddddddddccccbaa.",
    ".aabcccdddddddddddddddddddddddddddddddddddddnnnncbbaa",
    ".aabbbccddddddddddddddddddddddddddddddddnnnWWWWccbbaa",
    ".aaaabbbccddddddddddddddddddddddddddnndccccccccccbaaa",
    "..aaaaabcccdddddddddddddddddddddddnnnnbbbbbbbbbbbaaa.",
    "....aaabcccCCCCCCCddddddddddddddnnnnnbaaaaabbbbbaaa..",
    ".....aabcccccdddddccccddddddddnnnnncbaaaaaaaaaaaaa...",
    ".....aabbccccccccccbbcccddddnWWWWccbbaaaaaaaaaaaa....",
    ".....aaabbbccccbbbbbbbbcccddnnndccbbaaa..............",
    "......aaaabbbbbaaaaabbbbbccccccccbbaaa...............",
    ".......aaaaaaaaaaaaaaabbbbbbbbbbbbaaa................",
    ".........aaaaaa....aaaaabbbbbbaaaaaa.................",
    ".....................aaaaaaaaaaaaaa..................",
    ".......................aaaaaaa......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(water);
    for (const delay of [0, 12]) {
      const age = (t + 17 - delay + 48) % 48;
      if (age >= 31) continue;
      const rx = 2 + age * .49, ry = 1 + age * .185;
      for (let i = 0; i < 82; i++) {
        const a = Math.PI * i / 41;
        if (age > 20 && Math.cos(a * 3 + delay) < (age - 26) * .19) continue;
        const x = 25 + Math.round(rx * Math.cos(a));
        const y = 17 + Math.round(ry * Math.sin(a));
        dot(x, y + 1, age > 22 ? "d" : "c");
        dot(x, y, i < 40 || i > 66 ? "W" : "n");
      }
    }
    return canvas;
  };
})();
return puddle_16bit;
},
function(){
const wave_16bit = (() => {
  // 波　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", C: "#dbf1ff", W: "#fffef9", Z: "#008ba8",
    X: "#16dabd", a: "#153b84", b: "#0b61bb", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };

  const surf = { x: -1, y: 3, rows: [
    "..............................KKKKKKK..............",
    "............................KKaaaaaaaKK............",
    "..........................KKaaaaaabbbbaK...........",
    "........................KKaaabbXXXXbbbbaKK.........",
    ".......................KaaabXXXXXXXXXXXbaaK........",
    "......................KaaaXXXXXXXXXXXXXXXXaKK......",
    ".....................KaabXXXXXXXXXXXXXXXbbbaaK.....",
    "....................KaabXXXXXXXXXXXXXcbbbbbbaaK....",
    "...................KaabXXXXXXXXXXcccbbbbbbaaKK.....",
    "...................KaaXXXXXXXXXcccbbbbbaaKKK.......",
    "..................KaaXXXXXXXXXZZZZZbaaKKK..........",
    ".................KaaXXXXXXXXcZZZZZaaKK.............",
    "................KaaXXXXXXdXcZZZZZZaaK..............",
    "................KaaXXXXXddcZZZZZZaaK...............",
    "...............KaaXXXXXddXcZZZZZaaK................",
    "...............KabXXXXdddcZZZZZZaaK................",
    "..............KaaXXXXXdddZnZZZZaaK.................",
    "..............KabXXXXdddZnnZZZZaaK.................",
    "..............KabXXXddddnnZZZZZaaK.................",
    ".............KabXXXddddnnnZZZZZaaK.................",
    ".............KabXXXddddnnZZZZZaaaK.................",
    "............KabXXXddddnnnZZZZZbaaK.................",
    "............KabXXXddddnnnZZZZZbaaK.................",
    "...........KabXXXdddddnnnZZZZZbaaaK................",
    "...........KaXXXXddddnnnnZZZZZZaaaaK...............",
    "..........KaXXXXdddddnnnnZZZZZZaaaaK...............",
    ".........KaaXXnXdddddnnnnZZZZZZZaaaaKK.............",
    ".........KaXXnXdddddnnnnnZZZZZZZbbaaaaKK...........",
    ".......KKaXnnncdddddnnnnnnZZZZZZZbbaaaaaKK.........",
    "......KaaXnnncdddddddcnnnnnZZZZZZbbbbaaaaaKK.......",
    "....KKabbnnnncddddddccccnnnnZZZZZZZbbbbbaaaaK......",
    "..KKabbnnnnncccdddcccccccccnnZZZZZZZnnnbbbCCaK.....",
    ".KabbbnnncccccccdcbbbccccccccccZZZZZnnnnnnCCCCKK...",
    "KabbbbbbccccccccbbccbbbbbcccccWWWWccccnnnnnCCCCCK..",
    ".KaabbbbbbcccbccccaaabbbbbbbbcWWWWWWWWbbbbnnnCCCCK.",
    "..KaaabbbbbbccbaaaaaaaaabbbbbbbbbWWWWWaaaaabbbbCCaK",
    "...KaaaabbbaaaaaaaaaaaaaaaabbbbbbbbaaaaaaaaaaaaaaK.",
    "....KaaaaaaaaaaaaaaKKKaaaaaaaabbbaaaKKKaaaaaaaaaK..",
    ".....KKKKaaaaaaKKKK...KKKKaaaaaaaaKK...KKKKaaaKK...",
    ".........KKKKKK...........KKKKaaKK.........KKK.....",
    "..............................KK..................."
  ] };

  const crest = { x: 13, y: -1, rows: [
    "..................aaa...............",
    "...............aaannnaaaa...........",
    "..............aWWWnnnnWWWaa.........",
    "...........aaaWWWWWWWWWWWWnaaa......",
    ".........aannWWWWWWWWWWWWWWWWna.....",
    "........annnWWWWWWWWWWWWWWWWWWna....",
    ".......annnnWWWWWWWWWWWWWWWWWWWca...",
    ".......annnWWWWWWWWWWWWWWWWWWWWnca..",
    "......annWWWWWWWWWWWWWWWWWWWWWWnca..",
    ".....aWWWWWWWWWWWWWWWWWnnWWWWWWWWca.",
    "....aWWWWWWWWWWWWWnWWnnnnnWWWWWWWWa.",
    "...aWWWWWWWWWWWnndnnnnnnnnnWWWWWWWna",
    "..anWWWWWWWnnWnnnddddnnnnnnWWWWWWWna",
    "..anWWWWWWWnnnnndccccaaannnWWnWWWWna",
    "..annWWWWWnnnndcccaaa...aacnnnnWnWa.",
    "..acWWWWWnndddccaa.......accnnnnna..",
    "..acWWnnnndddcca..........aaannnca..",
    ".accddnnndddccca.............aaaa...",
    ".acddddccddccca.....................",
    ".acdddcccdccca......................",
    ".acddccccccca.......................",
    "acddcccaccca........................",
    "acdcccaacca.........................",
    "acccccaaca..........................",
    "acccca..a...........................",
    ".acca...............................",
    ".aca................................",
    "..a................................."
  ] };

  const drop = { x: -3, y: -4, rows: [
    "...a...",
    "..ana..",
    ".aWnna.",
    "aWWWnna",
    "acWnnca",
    ".acnca.",
    "..aca..",
    "...a..."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const phase = t * Math.PI / 24;
    const surge = Math.cos(phase);
    const reach = Math.sin(phase);
    bend(surf, (j, y) => reach * Math.max(0, 33 - y) * .09);
    const rise = -Math.round(2 * surge);
    bend(crest, (j, y) => reach * (28 - y) * .12, rise);
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 8) % 24;
      const x = 41 - 4 * i + Math.round(3 * Math.sin(phase + i) + age * .15);
      const y = 12 + Math.round(age * age * .038);
      const radius = age < 6 ? 1 : age < 19 ? 2 : 1;
      if (age >= 4) {
        if (radius === 2) paint(drop, x, y);
        else disk(x, y, 1, "W");
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 7 + i * 8, y = 35 + Math.round(Math.sin(phase * 2 + i) * 1.6);
      span(x, y, 4, i % 2 ? "W" : "n");
    }
    return canvas;
  };
})();
return wave_16bit;
},
function(){
const whirlpool_16bit = (() => {
  // 渦潮　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", a: "#153b84", b: "#0b61bb",
    c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };

  const eddy = { x: -1, y: 0, rows: [
    ".............................aaa.....................",
    ".....................aaaaaaaaaaaaa...................",
    "................aaaaadddddddddcaaaaaa................",
    ".............aaadddddddddddddddddddcaaaa.............",
    "..........aaaddddddddddddddddddddnnnddcbaaa..........",
    ".........adddddddddddddcccccccdddnnnnndddcaaaaa......",
    ".......aadddddddddcccccccccccccccccnnnnnddccaaaa.....",
    "......addddddddbcccccccccccccccccccccnnnnnddcaaaa....",
    ".....addddnndbcccccccccccccccccccccccccnnndddcbaaa...",
    "....addddnnnbccccccccccabbbbbaccccccccccbbddddcbaaa..",
    "...addddnnncccccccccbbbbbbbbbbbbbcccccccccbddddcaaa..",
    "...adddnnnbccccccabbbbbbbbbbbbbbbbbaccccccbbdddccaaa.",
    "..abddnnnbccccccbbbbbbbbaaaaabbbbbbbbccccccbdddccbaaa",
    "..addnnnbbcccccbbbbbbaaaaaaaaaaabbbbbbcccccbbdddcbaaa",
    ".aaddnndbcccccabbbbbaaaaaaaaaaKKabbbbbacccccbdddccaaa",
    ".abddddbbcccccbbbbbaaaaaaaKKKKKaaabbbbbcccccbbddccbaa",
    "aabcdddbbccccabbbbKaaaaaKKKKKKKaaaKbbbbaccccbbdcccbaa",
    "aabbdddbbbcccabbbbKaaaaKKKKKKKaaaaKbbbbacccbbbdccbba.",
    ".aabddddbbcccaabbbKKaaKKKKKKKaaaaKKbbbaacccbbddccbaa.",
    ".aabcdddbbbcccabbbbKKaaaKKKaaaaaKKbbbbacccbbbdcccbaa.",
    ".aabbcdddbbcccaabbbbKKKKaaaaaKKKKbbbbaacccbbdcccbbaa.",
    ".aaabbcddbbbbccaaabbbKKKKKKKKKKKbbbaaaccbbbbcccbbaa..",
    "..aaabbccdbbbbccaaaabbbbKKKKKbbbbaaaaccbbbbcccbbaa...",
    "..aaabbbccdbbbbbcaaaaaaabbbbbaaaaaaacbbbbbcccbbba....",
    "...aaabbbccccbbbbbccaaaaaaaaaaaaaccbbbbbccccbbba.....",
    ".....aaabbbccccbbbbbbbbaaaaaaabbbbbbbbcccdddbaa......",
    ".......aabbcccccccbbbbbbbbbbbbbbbbbccccdddddaa.......",
    ".........aabbccccccccccbbbbbbbccccccddddddaa.........",
    "..........aaabbccccccbcccccccccbbbddddddaa...........",
    "...........aaaaaabcccbbbbbbbbbbbbbdddaaa.............",
    ".............aaaaaaaaabbbbbbbbbaaaaaa................",
    "................aaaaaaaaaaaaaaaaaaa..................",
    "....................aaaaaaaaaaaaa...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(eddy);
    const phase = t * Math.PI / 24;
    for (let i = 0; i < 3; i++) {
      let lastX, lastY;
      for (let j = 0; j <= 89; j++) {
        const a = phase + 2 * i * Math.PI / 3 + j * .07;
        const radius = 23 - j * .22;
        const x = 25 + Math.round(radius * Math.cos(a));
        const y = 16 + Math.round(.56 * radius * Math.sin(a));
        if (j) {
          const pale = j < 28 ? "n" : j < 48 ? "d" : j < 75 ? "c" : "b";
          stroke(lastX, lastY, x, y, j < 56 ? 2 : 1, pale);
          if (j < 19 || (j > 25 && j < 32) || j > 45 && j < 56) dot(x, y - 1, j < 36 ? "W" : "n");
        }
        lastX = x;
        lastY = y;
      }
      const a = phase + i * Math.PI * 2 / 3 - .4;
      const x = 25 + Math.round(21 * Math.cos(a)), y = 16 + Math.round(12 * Math.sin(a));
      disk(x, y, 1, "W");
    }
    return canvas;
  };
})();
return whirlpool_16bit;
},
function(){
const tornado_16bit = (() => {
  // 竜巻　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20203f", D: "#354166", B: "#4f6186", S: "#789bc0",
    A: "#acc8de", C: "#e0f8ff", W: "#fffef9"
  };

  const vortex = { x: -1, y: 0, rows: [
    "...............KKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKDDDAAAAAAAAAAADDDDKKKKKK.........",
    ".......KKKDDAAAAACCCCCCCCCCCAAAAAAADDDDKKK......",
    "......KDAAACCCCWWWWWWWWWWBBBBCCCCCAAAAADDDK.....",
    "....KKAACCCCWWWBBBBBBBBBBBBBBBBBBBBCCAAAADDK....",
    "...KAACCCWWWWWWBBBCCCSSSSSSSSSBBBBBBBBCAAAADK...",
    "..KAACCWWWWWWBBCCCSSSDDDDDDDSSSSSSSSBBBCAAAADK..",
    ".KAACCCWWWBBBSSSSDDDDDDDDDDDDDDDSSSAAABBCAAAADK.",
    "KSAAACCCCCBBSSSSDDDDDDDDDDDDDDDDAAASSSSCAAAAASDK",
    "KSACCACCCCCBBSSSSDDDDDDDDDDDDDDDSSSSSSCAAAAAASDK",
    "KSSACCCCCCCCCCBSSSSSSDDDDDDDSSSSSSSSCAAAAAAASSK.",
    ".KSSACCCCCACCCCCCCCCBSSSSSSSSSCCCCAAACCAAAASSDK.",
    "..KSSCCCCCCCAAAAACCCCCCCCCCCAAAAACCCCCAAASSSDDK.",
    "...KSSCCCCCCCCCCCCCCAAAAAAAAACCCCCCCCAASSSSBDK..",
    "....KDSCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSBBDK..",
    ".....KDDSSCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSBBBDK...",
    "......KDDSSSSSSSCCCCCCCSSSSSSSSSSSSSSSSBBDDDK...",
    "......KDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDK....",
    "......KDDBSAAAASSSSSSSSSSSSSSSSSSSSSSSSDDKK.....",
    ".....KDDBBSAAAAAAAAAAASSSSSSSSSAAAAASSSBK.......",
    ".....KDDDBBAAAAAAAAAAAAAAAAAAAAAAAASSSSBDK......",
    "......KDDDBAAAAAAAAAAAAAAAAAAAAAASSSSSSBDK......",
    ".......KKDDDBAAAAAAAAAAAAAAAAAASSSSSSSBDK.......",
    ".........KKDDBBSAAAAAAAASSSSSSSSSSSSBBDK........",
    ".........KDSSSBBBSSSSSSSSSSSSSSSSSBBDDDK........",
    ".........KDSAASSSSSSSSSSSSSSSSSSSBBDDDK.........",
    "........KDDBSAAAAASSSSSSSSSSSSSSSDDDDK..........",
    ".........KDDSSAAAAAAAAAAAAAAASSSDDKKK...........",
    "..........KDDSSAAAAAAAAAAAASSSSSDK..............",
    "..........KDDSSSSSAAAAASSSSSSSSBDDK.............",
    "...........KDDBSSSSSSSSSSSSSSSBBDK..............",
    "............KDDBBSSSSSSSSSSSSBBDK...............",
    "............KDDSSSSSSSSSSSSSBBDDK...............",
    "............KDBBSSSSSSSSSSBBDDDK................",
    "...........KDDBBBBSSAAAADDDDDDK.................",
    "...........KDDDBAAAAAAADDDDKKK..................",
    "............KDDDDAAAAADDKKK.....................",
    ".............KKDDAAAABDDK.......................",
    "...............KKDBBBDDDK.......................",
    "...............KDBBBDDDK........................",
    "..............KDBBBDDDK.........................",
    ".............KDBABDDKK..........................",
    ".............KDBBABDDK..........................",
    ".............KDDBABDDK..........................",
    "..............KDBBABDDK.........................",
    "..............KDDBBBDDDKK.......................",
    "..............KDDBBBBDDDDKK.....................",
    "...............KDDDBBBBDDDDK....................",
    "................KKDDDDBBDKK.....................",
    "..................KKDDDKK.......................",
    "....................KKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const phase = t * Math.PI / 24;
    const lean = y => Math.sin(phase * 2 - y * .16) * 1.5 + Math.cos(phase - y * .15) * (y / 14);
    bend(vortex, (j, y) => lean(y));
    for (const [x, y, width, depth] of [[22,10,19,4],[22,19,13,3],[20,26,8,2],[20,31,6,1],[17,35,3,1]]) {
      const a = 3 * phase + .39 * y;
      for (let j = 0; j < 30; j++) {
        const u = a - j * .055;
        if (Math.sin(u) < 0) continue;
        const py = y + Math.round(depth * Math.sin(u));
        const px = x + Math.round(lean(py)) + Math.round(width * Math.cos(u));
        dot(px, py, j < 12 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return tornado_16bit;
},
function(){
const splash_16bit = (() => {
  // 水しぶき　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", a: "#153b84", b: "#0b61bb", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };

  const crown = { x: 0, y: 7, rows: [
    "...............................................aaa.",
    "............................................aaaaaaa",
    ".aa...............................a........aaaaaaa.",
    "aaaaaa...........................aaa......aaaaaaaa.",
    "aaaaaaaa.......a.................aaa......aaaaaca..",
    ".aacaaaaa.....aaa...............aaaa.....aaaaacaa..",
    ".aaaccaaaa....aaaa..............aaaa.....aaaccca...",
    "..aacdccaaa....aaaaa...........aacaa....aaacccaa...",
    "..aaaddccaa....aaaaaa..........aacaa...aaacccca....",
    "...aacddccaa...aacaaaa........aaccaa...aaacccaa....",
    "...aaaddncaaa..aaccaaaa.......aaccaa..aaacccca.....",
    "....aacddncaaa..aaccaaaa.....aacccaa.aaaacccaa.....",
    "....aaaddnncaa..aacccaaaa....aaccaaaaaaaccccaa.....",
    ".....aacddnncaaaaaccccaaa..aaacccaaaaaaacccaa......",
    ".....aaaddnncaaaaaccccaaaaaaaacncaaaaacWWccaa......",
    "......aacddWWcccaaaccccaaaaaccnncacccWWWWcaaa......",
    "......aaaddnWWWcccccccccaacccnnncccWWWWWccaaa......",
    ".......aacddnWWWWcccccccccccnnncnnnWWWncccaa.......",
    ".......aaaddnnnWWWWnddcccccnnnnnnnnnnndccaaa.......",
    ".......aaacddnnnWWnnnndccccdnnnnnnnnndccdda........",
    "........aaaddnnnnnnnnndcccddnnnnnnndddccdda........",
    "........addcddnnnnnnnddddddddnnnnddddccddda........",
    "........adddddddnnnnnddddddddnnddddddccdda.........",
    "........aaddddddddnnddddddddddddddddccddda.........",
    ".........aaddddddddddddddddddddddddcccdda..........",
    ".........aaadddcddddddddddddddddddcccaddaa.........",
    "........aaaccddccdddddddddddddddccccccaaaaa........",
    "........aacccccccccdddddddddddccccccccccaaaa.......",
    ".......aaccccccccccccccdddcccccccccccccccaaaa......",
    "......aaaaaccccccccccccccccccccccccccccaaaaa.......",
    ".......aaaaaaacccccccccccccccccccccaaaaaaa.........",
    ".........aaaaaaaacccccccccaaaaaaaaaaaaaa...........",
    ".............aaaaaaaaaaaaaaaaaaaaaaaa..............",
    ".................aaaaaaaaaa........................"
  ] };

  const foam = { x: 5, y: 30, rows: [
    ".....aaa......aaaaaaaaaaa.....aaa........",
    "...aaWWWaaaaaadddddddddddaaaaaWWWaa......",
    "..aWWWWWWWddddnnnnnnnnnnnddddWWWWWnaaa...",
    ".aWWWWWWWWWnnnncccccccccnnnnWWWWWWWnnna..",
    "annWWWWWWWnnnnccccccccccccnnnWWWWWnnnnna.",
    "adnnnWWWnnnnnccccccccccccccnnnWWWnnnnnba.",
    "abdddnnnnncccccccccccccccccccnnnnnnddbbba",
    ".abdddddnnnnnnWWWWWWWWWcnnnnnnndddddbbba.",
    "..aabbbdddddnnnnnnnnnnnnndddddddbbbbbaa..",
    "....aaabbbbbbbdddddddddddbbbbbbbbbaaa....",
    ".......aaaaaaabbbbbbbbbbbbbaaaaaaa.......",
    "..............aaaaaaaaaaaaa.............."
  ] };

  const bead = { x: -4, y: -5, rows: [
    "...aaa...",
    "..abdba..",
    ".abnddba.",
    ".anWWdda.",
    "abnWWddba",
    "abnnnddba",
    "abbnddbba",
    ".abbdbba.",
    ".abbbbba.",
    "..abbba..",
    "...aaa..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const u = (t + 11) % 36;
    const height = .2 + .8 * pulse(u, 0, 7, 10, 24);
    const width = .8 + .2 * pulse(u, 0, 6, 14, 29);
    stretch(crown, 25, 36, width, height);
    for (const [x, y, lag, size] of [[4,6,0,1],[14,7,3,.68],[23,3,5,.57],[35,5,2,.77],[46,4,0,.87],[8,16,6,.53],[43,13,7,.61]]) {
      const age = (u - lag) / 25;
      if (age < .1 || age > 1) continue;
      const px = Math.round(x + (age - .5) * (x - 25) * .33);
      const py = 35 - Math.round(4 * age * (1 - age) * (35 - y));
      const s = size * (.7 + Math.sin(age * Math.PI) * .32);
      stretch(bead, 0, 0, s, s, px, py);
    }
    const wash = pulse(u, 13, 22, 25, 35);
    stretch(foam, 25, 36, .95 + .28 * wash, 1 - .36 * wash);
    return canvas;
  };
})();
return splash_16bit;
}
]);
