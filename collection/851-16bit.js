window.pixelBatch("851-16bit",[
function(){
const broadleaf_16bit = (() => {
  // 広葉樹　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", Y: "#d4f561", V: "#124233",
    N: "#23723b", U: "#45ad39", L: "#86d735"
  };

  const trunk = { x: 2, y: 12, rows: [
    "...............KKKKK..........................",
    "..............KKKKKKKKKKKK....................",
    "..............KKjjjKKKKKKKKKKK................",
    "..............KKjjjjjjjjjKKKKKK...............",
    "..............KKjjHHHHHHHHHHjKK...............",
    "..............KKKjHHHHHHHHHHjKK...............",
    "...............KKjHHHHHHHHHHjKK......KKK......",
    "...............KKjjHHHHHHHHHjKK.....KKKKKK....",
    ".......KKKKKKK.KKjjHHHHHHHHHjKK....KKKjKKKKK..",
    ".KKKKKKKKKKKKKKKKKjHHHHHHHHjjKK....KKjjjjKKKK.",
    "KKKKKKKKjjjjjKKKKKjHHHHHHHHjjKK...KKKjjjHjjKKK",
    "KKjjjjjjjjjjjjKKKKjjHHHHHHHjjKK...KKjjjHHHHjKK",
    "KKKjHHHHHHHHHjKKKKjjHHHHHHHjKKK..KKKjjHHHHjKKK",
    ".KKjjHHHHHHHHHjKKKKjHHKKHHHjKK...KKjjjHHHHjKK.",
    ".KKKjHHHHHHHHHjKKKKjHHKKHHHjKK.KKKKjjHHHHjKKK.",
    "..KKKjHHHHHHHHHjKKKjHHKKHHHjKKKKKKjjHHHHHjKK..",
    "...KKjjHHHJHHHHjKKKjjHKKHHHjKKKKjjHHHHHHjKKK..",
    "...KKKjjHHOJJHHHjKKKJHKKHHHjKKjjjHHHHHHjjKK...",
    "....KKKjHHHOOJJHjjjKJJKKHHHjjjjjHHHJHHHjKKK...",
    ".....KKjjHHHHOJJHHjjJJKKHHjjjjHHHJOHHHjjKK....",
    ".....KKKjjHHHHOOJJHHJjjHHHjjjHHHJOHHHjjKKK....",
    "......KKKjjjHHHHOJJJJjjjHHjjHHHOOHHjjjKKK.....",
    ".......KKKKjjjHHHJOOJJjjjHHHHJOJHHjjjKKK......",
    "........KKKKKjjjHHOOOOJjjjHHJJJJHjjKKKK.......",
    "..........KKKKKjjjOTOOJJjjjJJJJjjjKKKK........",
    "............KKKKKjHTOOJJHjjJJJjjjKKK..........",
    "..............KKKjJTOOJJHJJJJjjKKKK...........",
    "...............KKjJTOOJJHJJJjjKKKK............",
    "..............KKKjJTOOJJHHJJHjKK..............",
    "..............KKjHJOOOJJHHJJHjKKK.............",
    "..............KKjJOOOJJJJHJJJjjKK.............",
    "..............KKjJOOJJJJJHJJJjjKK.............",
    ".............KKKjOOJJJJJJJHJJHjKK.............",
    "............KKKjOOJHHJJJJJHHJHjKKK............",
    "...........KKKjjOJHHHJJjJJHHjHHjKKKK..........",
    "..........KKKjjOJHHHHJJjJJHHHjjHjKKKK.........",
    ".........KKKjjOJHHHHHHJJjHHHHHHjHjjKKK........",
    "........KKKjjHJHHHjjjHHHjHHHjjjHHHjjKKK.......",
    ".......KKKjjHHjjjjjjjjjHHjjjKKKKjjjjjKK.......",
    ".......KKjjjjjKKKKKjjjjjjjjKKKKKKKKKKKK.......",
    ".......KKKKKKKKKKKKKKKKjjKKKK..KKKKKKK........",
    "........KKKKKKK...KKKKKKKKKK..................",
    "......................KKKK...................."
  ] };

  const back = { x: -1, y: 6, rows: [
    ".........................KKKKKKKKK....................",
    "...................KKKKKKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKVVVVVVVKKKKKKKKKK...........",
    "..............KKKKKKVVVVVVVVVVVVVVVVVVVKKKKKK.........",
    ".............KKKKVVVVVVVVVVVVVVVVVVVVVVVVVKKKK........",
    "...........KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK......",
    "..........KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.....",
    ".........KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK....",
    "........KKKVVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNVVVVVVKK....",
    "......KKKKKVVVVVVVVVVVVVVVVVVVVVVNNNNNNNNNNNNNVVKKK...",
    "....KKKKKVVVNNNNNVVVVVVVVVVVVVVVNNNNNNNNNNNNNNNVVKK...",
    "...KKKKVVNNNNNNNNNNNVVVVVVVVVVNNNNNNNNNNNNNNNNNNNKKK..",
    "..KKKVVVNNNNNNNNNNNNNVVVVVVVVNNNNNNNNNNNNNNNNNNNNNKKK.",
    ".KKKVVVNNNNNNNNNNNNNNNVVVNNNNNNNNNNNNNNNNNNNNNNNNNNKK.",
    ".KKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKK.",
    ".KKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUNNNNNNNNNKKK",
    "KKKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUUUNNNNNNNKK",
    "KKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUUUUUNNNNNNKK",
    "KKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUUUNNNNNKK",
    "KKVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUUNNNNVKK",
    "KKKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUNNNNVKK",
    ".KKVVVVNNNNNNNNNNNNNNNNNNUNNNNNNUNNNNNNUUUUUUUNNNNNKKK",
    ".KKVVVVVNNNNNNNNNNNNNNNNUUUUNNUUUNNNNUUUNUUUUNNNNNVKK.",
    ".KKKVVVVVNNNNNNNNNNNNNNNUUUUUUUUNNNUUUUUNUNNNNNNNVVKK.",
    "..KKKVVVVVVVNNNNNNNNNNNUUUUUUUUUNNNNUUUNNNNNNNNVVVKKK.",
    "...KKKKVVVVVVVNNNNNNNVNNUUUUUUUNNVNNNUNNNNNNNNVVVKKK..",
    "....KKKKKVVVVVVVNNNVVVVNNNUUUNNNVVVNNNNNNNVVVVVVKKK...",
    "......KKKKKKKKVVVVVVVVVVVNNNNNVVVVVVVVVVVVVVVVVKKK....",
    "........KKKKKKKKKVVVVVKVVVVVVVVVVVVVKKKVVVVVKKKKK.....",
    ".............KKKKKKKKKKKVVVVVVVVVVVKKKKKKKKKKKKK......",
    "................KKKKKKKKKKKVVVVVKKKKK.KKKKKKK.........",
    ".......................KKKKKKKKKKKKK..................",
    "..........................KKKKKKK....................."
  ] };

  const right = { x: 25, y: 4, rows: [
    "...........KKKKK.............",
    "........KKKVVVVVKKK..........",
    ".......KVVNNNNNVVVVK.........",
    "......KNNNNNNUUUNNVVK........",
    "....KKNNNNUUUUUUUUUVVK.......",
    "...KNNNNNUUUUUUUUUUUNVK......",
    "..KNNNNNUUUUUUUUULLUUNVK.....",
    "..KNNNNUUUUUUUULLLLLUUVVK....",
    ".KNNNNNUUUUUULLLLLLLLUNVK....",
    ".KNNNNNUUUUUULLLLLLLLUNVK....",
    "KNNNNNUUUUUUULLLLLULLLUNVK...",
    "KNNNNNUUUUUUULLLLUUUUUUNVK...",
    "KNNNNNUUUUUUUUULLUUUUUUNVK...",
    "KNNNNNUUUUUUUUUUUUUUULUUUVK..",
    "KNNNNNUUUUUUUUUUUUULLLLUUUVK.",
    ".KNNNUUUUUUUUUUUUULLLLLLUUUK.",
    ".KNNNUUUUUUUUUUUUUULLUULLUUK.",
    "..KNNUUUUUUUUUUUUUULUUUUUUUVK",
    "..KNNNUUUUUUUUUUUUUUUUUUUUNVK",
    "...KNNUUUUUUUUUUNNUUUUUUUNNVK",
    "...KVNNUUUUUUUNUUUUUUUUNNNVK.",
    "...KVVNNNUUUNNNNUUUNNNNNNNVK.",
    "....KVNNNNNNNNNNNNUNNNNNNVVK.",
    ".....KVNNNNNNNNNVNNNNNNNVVK..",
    "......KVVVNNNVVVKKVNNNVVVK...",
    ".......KKVVVVVKK..KKVVVKK....",
    ".........KKKKK......KKK......"
  ] };

  const left = { x: -2, y: 7, rows: [
    "..........KKKKK..............",
    "........KKNNNNNKK............",
    "......KKNUUUUUNNNKK..........",
    ".....KNUUUUUUUUUNNNK.........",
    "....KNUUUUUUUUUUUNNNK........",
    "...KVUUUUUULLLLUUUNNVK.......",
    "...KUUUUULLLLLLLLLUNNK.......",
    "..KVUUULLYYYYLLLLUUNNVK......",
    "..KUUUULYYYYLLLLUUUUNNK......",
    ".KVUUULLYYYLLLLULLUUUUVK.....",
    ".KVUUULYYYULLLULLLLLLUUK.....",
    ".KVUULYYLLUUUULLLLLLLLLUK....",
    ".KVUULLLLUUUULLLLLLLLLLUK....",
    ".KUULLLLLUUUUULLLLLLLLUUNK...",
    ".KUUUUUUUULLUUULLLUULLUUUNK..",
    ".KUUUUUUULLLLLLLLLUUUUUUUNNK.",
    "KVNUUUUULLLLLLUULUULUUUUUNNK.",
    "KVNUUUULLULLUUUUULLLLUUUNNNNK",
    "KVVNUUUUUUUUUUUULLLLLLUUNNNNK",
    ".KVNUUUUUUUUUUUUULLLLLLUNNNNK",
    ".KVNNUUUUUNNUUUUUUULLUUNNNNVK",
    ".KVVNNUUUNNNNUUUUUUUUUNNNNNK.",
    "..KVVNNNUNNNUUUUUUUNNNNNNNVK.",
    "...KVVNNNNNNNNNUUUUNNNNNNVK..",
    "....KVVVVNNNVVVNNNNNNNNNVK...",
    ".....KKKVVVKKVVVVNNNNNVVK....",
    "........KKK..KKKVVVVVKKK.....",
    "................KKKKK........"
  ] };

  const crown = { x: 7, y: -1, rows: [
    "..................VVVVV..............",
    "...............VVVVVVVVVVV...........",
    "...........VVVVVVLLLLLUUVVVV.........",
    "........VVVUUULLLYYYLLLLLUUVV........",
    "......VVUUUUULLLYYYYYYYYLLUUVV.......",
    ".....VNUUULLLLLYYYYYYYYLLLLUUUV......",
    "....VUULLLYYYYYYYYYLYYLLLLLLUUNV.....",
    "...VNULLLYYYYYYLYYLLLLLULLLLUUUNV....",
    "..VNUULLLYYYYLLLLLLLLLUUUULLUUUNNV...",
    ".VVNULLLYYYYLLLLYLLLUUUUUUUUUUUUNVV..",
    ".VVUULLYYYYLLLLYYYYUUUUUULUUUUUUNNV..",
    ".VNUULLLLYYLLLYYYYYYLLLLLLLUUUUUUNVV.",
    "VVNUUULLLLLULYYYYLLLLLLLLLLLLLUUUNNV.",
    "VVNNUULLLUUUUUYYLLLLLLLLLLLLLLLUUUNVV",
    "VVVNUUUUUUUUUUUYLLLLLLLLLLLLLLLUUUNVV",
    ".VVNNUUUUULLLLLLLLLLLLLLLLLUULLLUUNVV",
    ".VVNNUUUUUULLLLLLLLLLLULLLUUUUUUUNNVV",
    ".VVVNNNUUUUUUULLLLLLLLUULUUUUUUUUNVVV",
    "..VVVNNNUUUUULLLLLLLLLLUUUUUUUUUNNVV.",
    "...VVVNNNUUULLLLLLLLLLLLUUUUUUUNNVVV.",
    "....VVVVNUUUULLLLLLUUUUUUUUUUUNNNVV..",
    ".....VVVNNUUUUULLLLUUUUUUUUUUNNNVVV..",
    ".......VVNNUUUUUULUUUUUUUUUUUNNVVV...",
    "........VNNNUUUUUUUUUUUUUUUUVVVVV....",
    ".........VNNNNNUUUUUNNNNNNNVVVVV.....",
    "..........VNNNNNNNNNNNNNNNVVV........",
    "...........VVNNNNNNNNNNNVVVV.........",
    "............VVVVNNNNNVVVVVV..........",
    "..............VVVVVVVVVVV............",
    ".................VVVVV..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 72;
    const wind = t * Math.PI / 36;
    paint(trunk, 0, 3);
    paint(back, 0, -4);
    paint(right, Math.round(Math.sin(wind - .8)), Math.round(.6 * Math.cos(wind - .8)));
    paint(left, Math.round(Math.sin(wind + .65)), Math.round(.7 * Math.cos(wind)));
    bend(crown, (j, y) => Math.sin(wind) * (28 - y) * .075, Math.round(.65 * Math.cos(2 * wind)));
    return canvas;
  };
})();
return broadleaf_16bit;
},
function(){
const bush_16bit = (() => {
  // 茂み　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#ccfa63", V: "#0e3f30", N: "#117143",
    U: "#2cab4b", L: "#89d83c"
  };

  const base = { x: -1, y: 10, rows: [
    "................KKKKKKKKK................................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKK...................",
    "............KKKKKVVVVVVVKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKVVVVVVVVVVVVVVVVVVVVVVKKKKKKKKKKK.........",
    "........KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKK......",
    ".......KKKKKNNNNNVVVVVVVVVVVVVNNNNNVVVVVVVVVVVVKKKKKK....",
    ".....KKKKNNNNNNNNNNNVVVVVVNNNNNNNNNNNNNVVVVVNNNVVVKKKKK..",
    "....KKKKNNNNNNNNNNNNNVVVNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKKK.",
    "...KKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVKK.",
    "..KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKK.",
    "..KKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK.",
    ".KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK.",
    ".KKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKKK",
    "KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVVNNNNNNNNNNNUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVVVNNNNNNNNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUNNNNNNVKK",
    "KKVVVNNNNNNUUUUUUNNUUUNNNNNNNNNNNNNNNNNNNNNNNUUUNNNNNVVKK",
    "KKKVVVNNNNNNUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNUUUUNNNNNNVVKK",
    ".KKVVVNNNNNNNUUUUUUUUUUNNNNNNNNNNNNNNNNNNUUUUUUNNNNNNVKKK",
    ".KKKVVVVNNNNNNUUUUUUUUUNNNNNNNNNNNNNNNNNNNUUUUNNNNNNVKKK.",
    "..KKVVVVVNNNNNNUUUUUUVNNNNNNNNNNNNNNNNNNNNNNUUNNNNNVVKK..",
    "..KKKVVVVVVVNNNNUUVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKK..",
    "...KKKKVVVVVVVVVVVVVVVVVVVNNNNNNNNNNNNNVVVVVNNNVVVVKKK...",
    "....KKKKKVVVVVVKKKKVVVVVVVVVVVNNNNNVVKKVVVVVVVVVVKKKK....",
    "......KKKKKKKKKKKKKKKVVVVVVVVVVVVVVKKKKKKKVVVKKKKKKK.....",
    "........KKKKKKKK..KKKKKVVVVVVKKKKKKKKKKKKKKKKKKKKK.......",
    "....................KKKKKKKKKKKKKKKK.....KKKKK...........",
    "......................KKKKKKKK..........................."
  ] };

  const back = { x: 7, y: -1, rows: [
    "....................KKKKK..................",
    "...........KKK...KKKVVVVVKKK...............",
    "..........KUUUKKKVVVUUUUUVVVK..............",
    "...........KUUUUUNUUUUUUUUUNVKK............",
    "............KUUUUULLYYYLLLUUUVVK...........",
    ".........KKKKUUUUUYYYYYLLLLLUUVVK..........",
    ".......KKVVVVVUUUUYYYYLLLLLLLUUVKK.........",
    ".....KKVNUUUULLLUUYYYYLLLLLLLUUUUUKKK......",
    "....KVNUUUUUULLYYYYLLLLLLLLLLULLUUUUVK.....",
    "...KNNUULLLUULLYYYLLLLLLLLLLULLLLLUUUNK....",
    "..KNNULYYYYYLUYYYYLLLLLLLLUULLLLLLLLUUNK...",
    "..KNULLYYYYLLLUYYLLLLLLLUUULLLLLLLLUUUUNK..",
    ".KNNLLYYYLLLLLLUUULLLLLLLULLLLLLLUUUUUUNVK.",
    ".KNULLYYLLLLLLLUUUUULLLLLLULLLLLUUUUUUUUVK.",
    "KNNULYLLLLLLLLLUUUULLLLLLUULLLLUUUUUUUUUNK.",
    "KNNUULLLLLLLLLUUUULLLLLLLUUULUUUUUUUUUUUNVK",
    "KNNNUULLLLLLLUUUUUUUULLLUUUUUUUUUUUUUUUNNVK",
    "KNNNUUUULLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVK",
    "KNNNNUUUUUUUUUUUUUNNUUUUUUUUUUUUUUUUUUNNVK.",
    ".KNNNNUUUUUUUUUUUNNNNNNNNNUUUUUUUUUUUNNNVK.",
    ".KNNNNNUUUUUUUUUNNNNNNNNNNNUUUUUUUUUNNNVVK.",
    "..KNNNNNNUUUUUNNNNNNNNNNNNNNNUUUUUNNNNVVK..",
    "..KNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVK...",
    "...KNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK....",
    "....KVNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK.....",
    ".....KVVNNNNNNNNNNNNNNNNNNNNNNNNVVKKK......",
    "......KVVVNNNNNNNNNNNNNNNNNNNNNVKK.........",
    ".......KVVVNNNNNNNNNNNNNNNNNNNVK...........",
    "........KVVVNNNNNNNNNNNNNNNNNVK............",
    ".........KKVVVNNNNNNNNNNNNNVKK.............",
    "...........KKVVVVVNNNNNVVVKK...............",
    ".............KKKKVVVVVKKKK.................",
    ".................KKKKK....................."
  ] };

  const left = { x: -2, y: 9, rows: [
    ".......KKK...................",
    "...KKKKVVVK..................",
    "..KVVLLLLLVK.................",
    "...KVVLLLLLVK................",
    "....KVVLLLLLLKK..KKK.........",
    "....KKVVVLLLLLNKKNNNKKK......",
    "...KVNULVVLLVVVUUUUUNNNK.....",
    "..KVNULLYVVVYUUUUUUUUUNNK....",
    "..KNULLYYYYYUULLLLLLUUUNNK...",
    ".KVNULLLLLUUUULLLLLLLUUUNNK..",
    ".KVULLUUUUUUULLLLLLLLUUUUNVK.",
    "KVNLUUUUUUUUULLLLLLLLLUUUNVK.",
    "KVNUUUUUUUUUULLLLUUUUUUUUNNK.",
    "KVNNUUUUUUUULLLUUUUUUUUUNNNVK",
    "KVVNUUUUUUUULUUUUUUUUUUNNNNVK",
    "KVVNNUUUUUUUUUUUUUUUUUNNNNVVK",
    ".KVNNNUUUUUUUUUUUUUUNNNNNNVK.",
    ".KVVNNNUUUUUNNNNNNNNNNNNNNVK.",
    "..KVVNUUUUUUNNNNNNNNNNNNNVVK.",
    "..KVVVNUUUUUUNNNNNNNNNNNVVK..",
    "...KVVVVVUUNVVNNNNNNNNNVVK...",
    "....KKVVVVVVVVVVVNNNVVVKK....",
    "......KKVVVVVKKKVVVVVKK......",
    "........KKKKK...KKKKK........"
  ] };

  const right = { x: 33, y: 5, rows: [
    "..................KKK..",
    "..............KKKKVVVK.",
    ".............KVVVVLLVK.",
    ".............KVLLLLVK..",
    "............KVLLLLLVK..",
    "............KVLLLLVK...",
    "...........KVLLLLVVK...",
    ".......KKK.KVLLVVVVK...",
    ".....KKUUUKVLVVVUUUVK..",
    "....KUUUULLLVVUUUUUUVK.",
    "...KUUUULLLLLLUUUUUUVK.",
    "..KUUUUULLLLLLLUUUUUUK.",
    "..KUUUULLLLLLUUULUUUUVK",
    ".KUUUULLLLLUUUULLLLUUVK",
    ".KUUUUUULLUUUULLLLLLNVK",
    ".KUUUUUUUUUUULLLLLLUVK.",
    "KNNUUUUUUUUULLLLLLLNVK.",
    "KNNUUUUUUUUUUUULLLNVVK.",
    "KNNNUUUUUUUUUUNNNNVVK..",
    ".KNNNUUUUUUUUUUUNVVK...",
    ".KNNNNNUUUNUUUUNNVK....",
    ".KNNNNNNNNUUUUUNNVK....",
    "..KNNNNNNUUUUUNNVVK....",
    "...KNNNNNNNNNNNVVK.....",
    "....KNNNNNNNNNVVK......",
    ".....KVVNNNVVVVK.......",
    "......KKKVVVKKK........",
    ".........KKK..........."
  ] };

  const front = { x: 14, y: 13, rows: [
    "..........VVVVVV...VVVV........",
    ".......VVVLLLUUNVVVYLLVVVV.....",
    "......VLLYYYYYLLULYYYYLLUVV....",
    ".....VLLYYYYYLLLLLYYYYYYLUVV...",
    ".....VLLYYYLLLLLLYYYYYLLLLUVV..",
    "....VLLYYYYLLLLLYYYLLLLLLLUNVV.",
    "...VNLLYYYYLLLLUULLLLLLLLLUUVV.",
    "...VULYYYLLLLLUUUUULLLLLLLLLVV.",
    "...VUULLLLLLUUUUUUUUULLLLLLUNVV",
    "..VNUULLLLLUUUUUUUUULLULLLUNNVV",
    "..VNNUULLLUUULLUUUUUUUUUUUUNNVV",
    "..VNNULLLULLLUUUUUULUUUUUUNNVV.",
    ".VVVNNUULLUUUUUUULLLLUUVVVVNVV.",
    "VUUVNNNUUUUUUUULLLLLLLVVVVNNVV.",
    ".VUUUUNNUUUUUUUULLLLLNVVVVNVV..",
    ".VUUUUUNNNUUUUUNNNLNNVVVVNVV...",
    "..VUUUUNNNNUUUUUNNNNNNNVVVV....",
    "...VVUUUNNNUUUNNNNNNVVVVVV.....",
    ".....VVVNNNNNNNNNNNVVVV........",
    ".......VVVVNNNNNVVVV...........",
    "........VVVVVVVVVVV............",
    "...........VVVVV..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 19, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    paint(base);
    bend(back, (j, y) => (26 - y) * Math.sin(a) / 17);
    tilt(left, 19, 29, .09 * Math.sin(a + .9));
    tilt(right, 38, 29, .095 * Math.sin(a - 1.15));
    paint(front, Math.round(.65 * Math.sin(a - .35)));
    return canvas;
  };
})();
return bush_16bit;
},
function(){
const grass_16bit = (() => {
  // 草むら　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d9fb63", V: "#113c2a", N: "#20773a",
    U: "#4cb93f", L: "#9fe639"
  };

  const far = { x: 6, y: 3, rows: [
    "..................................K..........",
    ".................................KVK.........",
    "................................KVVK.........",
    "..............................KKNVK..........",
    ".............................KVNNVK..........",
    "............................KVNUVVK..........",
    "...........................KVNUUVK...........",
    "..........................KVNUUNVK...........",
    ".K......................KKVNUUUVK............",
    "KVKK...................KVVNUUUNVK..........K.",
    ".KVVKK................KVVNUUUUNVK........KKVK",
    ".KVNVVKK.............KVVNUUUUNNK.......KKVVVK",
    "..KVNVVVK............KVNUUUUUNVK.....KKVVNVK.",
    "..KVNNVVVK..........KVVUUUUUNNVK...KKVVNUNVK.",
    "...KVNNNVVK.........KVNUUUUUNNVK.KKVVNNUNVK..",
    "...KVNNNNVVK........KVNUUUUNNVVKKVVNNUUUNVK..",
    "....KVNNNNVK.......KVVUUUUUNNVVKKVNNUUUNVK...",
    "....KVNNNNNVK......KVNUUUUUNNVKKVVNUUUUNVK...",
    ".....KVNNNNVVK.....KVNUUUUUNNVKKVNNUUUNVK....",
    ".....KVNNNNNVVK...KVVNUUUUUNNVKVVNUUUUNVK....",
    ".....KVNNNNNVVK...KVNUUUUUUNNVKVNNUUUNVK.....",
    ".....KVNNNNNNVVK.KVVNUUUUUUNVVKVNNUUUNVK.....",
    ".....KVNNNNNNNVVKKVNNUUUUUUNVVVNNNUUNVVK.....",
    ".....KVNNNNNNNVVVKVNNUUUUUUNVVVNNUUUNVVK.....",
    ".....KVNNNNNNNNVVVVNUUUUUUNNVVNNNUUNNVK......",
    ".....KVNNNNNNNNNVVNNUUUUUUNNVVNNNUUNNVK......",
    ".....KVNNNNNNNNNVVNNUUUUUUNNVNNNUUNNVVK......",
    ".....KVVNNNNNNNNNVNNUUUUUUNNVNNNUUNNVVK......",
    "......KVNNNNNNNNNNNUUUUUUUNNNNNNUUNNVK.......",
    "......KVNNNNNNNNNNNUUUUUUUNVNNNUUNNNVK.......",
    "......KVNNNNNNNNNNNUUUUUUUNNNNNUUNNNVK.......",
    "......KVNNNNNNNNNNNUUUUUNNNNNNNUNNNVVK.......",
    "......KVNNNNNNNNNNUUUUNNNNNNNNNUNNNVK........",
    "......KVNNNNNNNNNNUUNNNNNNNNNNUNNNNVK........",
    "......KVNNNNNNNNNNNNNNNNNNNNNNUNNNVK.........",
    "......KVNNNNNNNNNNNNNNNNNNNNNNNNNVK..........",
    "......KVVVVVVVNNNNNNNNNNNNNNNNNVVK...........",
    ".......KKKKKKVVVVVVVVVVVNNNNNNVKK............",
    ".............KKKKKKKKKKKVVVVVVK..............",
    "........................KKKKKK..............."
  ] };

  const left = { x: -1, y: 8, rows: [
    ".KKKKK.........................",
    "KVVVVVKKKKK....................",
    ".KVVVNNVVVVK...................",
    "..KKVVNNNNNVKK.................",
    "....KKVNNNNNNVK................",
    "......KKVUNNNNVK...............",
    "........KVULNNNVKK.............",
    "........KVNULLNNVVK............",
    ".........KVNULLUNVVK...........",
    "..........KVUULLLNVVK..........",
    "..........KVNULLLLNVVK.........",
    "...........KVNULLLLNVK.........",
    "...........KVNNULLLNNVK........",
    "............KVNUULLLNVK........",
    "............KVNUUULLNNVK.......",
    ".............KVNUUULLNVK.......",
    ".KK..........KVNUUULLNNVK......",
    "KVVKKK.......KVNUUUULLNVK......",
    ".KVNNVKKKK....KVUUUUULNNVK.....",
    "..KVNNLLVVKK..KVUUUUUUNNVK.....",
    "...KVNNLLLVVK.KVNUUUUUUNNVK....",
    "....KVNNNLLLVK.KVUUUUUUNNVK....",
    ".....KKVNNLLLLKKVUUUUUUNNNVK...",
    ".......KVNNLLLLLVUUUUUUNNNVK...",
    "........KVNNNLLLLVUUUUUUNNVK...",
    ".........KVNNNLLLVUUUUUUNNVVK..",
    "..........KNNNNNLNUUUUUUNNNVK..",
    "..........KVNNNNNNUUUUUUNNNVK..",
    "...........KVNNNNNUUUUUUNNNVK..",
    "...........KVNNNNNNUUUUUNNNVVK.",
    "............KVNNNNNUUUUUUNNVVK.",
    "............KVNNNNNUUUUUUNNVVK.",
    ".............KVNNNNNNNUUUNNNVK.",
    ".............KVVVVNNNNNNNNNNVVK",
    "..............KKKKVVVVVVNNNNVVK",
    "..................KKKKKKKKVVVVK",
    "..........................KKKK."
  ] };

  const center = { x: 13, y: -1, rows: [
    ".K......................",
    "KVKK....................",
    ".KVVKK..................",
    ".KVNVVKK................",
    "..KVNNVVKK..............",
    "..KVVUNVVVK.............",
    "...KVULNNVVK............",
    "...KVNLLUNVK............",
    "...KVVULLUNVK...........",
    "....KVULLUNVK...........",
    "....KVNLLLUNVK..........",
    "....KVNULLLNVK..........",
    "....KVNULLLNNVK.......K.",
    ".....KVULLYUNVK......KVK",
    ".....KVNULYUNNVK...KKVVK",
    ".....KVNULYLNNVK..KVVNVK",
    ".....KVNULYLUNNVKKVVNNK.",
    ".....KVNULYLUNNVKKVNNVK.",
    "....KVNNULLLUNNVKVNNNVK.",
    "....KVNNULLLUNNVKVNNNVK.",
    "....KVNNULLLUNNVKNNNVK..",
    "....KVNUULLUUNNVVNNNVK..",
    "...KVNNUULLUUNNVNNNNVK..",
    "...KVNNUULLUUNNVNNNVVK..",
    "...KVNNUULUUNNNVNNNVVK..",
    "...KVNNUULUUNNVNNNNVK...",
    "...KVVNUUUUUNNVNNNNVK...",
    "....KVNUUUUUNNVNNNNVK...",
    "....KVNNUUUUNNNNNNVVK...",
    "....KVNNUUUUNNNNNNVVK...",
    "....KVNNUUUUNNNNNNVVK...",
    "....KVNNUUUUNNNNNNVK....",
    "....KVVNUUUNNNNNNNVK....",
    ".....KVNUUUNNNNNNNVK....",
    ".....KVNNUUNNNNNNNVK....",
    ".....KVNNUUNNNNNNNVK....",
    ".....KVNNUNNNNNNNVVK....",
    ".....KVNNUNNNNNNNVK.....",
    ".....KVVNNNNNNNNNVK.....",
    "......KVNNNNNNNNNVK.....",
    "......KVNNNNNNNNVVK.....",
    "......KVVNNNNNNVVK......",
    ".......KVVNNNNVVK.......",
    "........KKVVNVKK........",
    "..........KKVK..........",
    "............K..........."
  ] };

  const right = { x: 25, y: 6, rows: [
    "......................K.......",
    ".....................KVK......",
    "...................KKVK.......",
    "..................KVNVK.......",
    ".................KVNVK........",
    "...............KKVNNVK........",
    "..............KVNNLVK.........",
    ".............KVNNLLK..........",
    "............KVNNLLVK..........",
    "...........KVNNNLLK...........",
    "...........KVNNLLVK...........",
    "..........KVNNLLLK............",
    "..........KVNLLLVK............",
    ".........KVNNLLLK.............",
    ".........KVNLLLVK.............",
    "........KVNLLLLVK.............",
    ".......KVNNLLLNVK..........KK.",
    ".......KVNLLLNVK........KKKVVK",
    "......KVNULLLNVK.....KKKVVNVK.",
    "......KVNULLUNVK...KKVVVNUVK..",
    ".....KVNUULUNNVK..KVVVNUUVK...",
    ".....KVNULLUNVK..KVVNUUUVK....",
    "....KVNUULUUNVKKKVVNUUUVK.....",
    "....KVNUUUUUNVKVVVNULLVK......",
    "....KVNUUUUNNVVVVNULLLK.......",
    "...KVNUUUUUNVVVVNNLLLK........",
    "...KVNUUUUUNVVNNNLLLK.........",
    "...KVNUUUUUNVNNNLLLK..........",
    "..KVNNUUUUNNNNNLLLVK..........",
    "..KVNUUUUUNNNNLLLVK...........",
    ".KVVNUUUUNNNNLLLUVK...........",
    ".KVNNUUUNNNNNLLUVK............",
    ".KVNUUNNNNNNUUUUVK............",
    "KVVNUNNNNNNUUUUVK.............",
    "KVNNNNNNNNUUUUUVK.............",
    ".KNNNNNNNNNNVVVK..............",
    "..KNNNNNNNVVVKK...............",
    "...KKNNNVVVKK.................",
    ".....KVVKKK...................",
    "......KK......................"
  ] };

  const tips = { x: 11, y: 25, rows: [
    "..........................K.",
    "........................KKVK",
    ".......................KVVVK",
    ".....................KKVVUVK",
    "..KK................KVVVUUK.",
    ".KVVKK.............KVVUULVK.",
    "..KVUVKK...........KVUULLVK.",
    "..KVVLUVKK........KVUULLUVK.",
    "...KVULUUVK.......KVULLLVK..",
    "...KVVLLLUVK.....KVULLLUVK..",
    "....KVULLLUVK....KVULLLUVK..",
    ".....KVLLLLUVK..KVULLLUUVK..",
    ".KK..KVULLLUVK..KVULLLUVK...",
    "KVVKKKKVLLLLUVKKVUULLUUVK...",
    ".KVUUVVVULLLLUVKVULLUUUVK...",
    "..KVUUUVVULLLUUVUULLUUVVK...",
    "...KVVUUUUUULLUVULLUUUVK....",
    "....KVVUUUUUUUUUULUUUVVK....",
    ".....KKVVUUUUUUUUUUUVVK.....",
    ".......KVVVVVUUUUUVVVK......",
    "........KVVVVVVVVVVKK.......",
    ".........KKKKKKKKKK........."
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
    paint(far);
    bend(left, (j, y) => Math.sin(a + .7) * (42 - y) * .062);
    bend(center, (j, y) => Math.sin(a) * (42 - y) * .102);
    bend(right, (j, y) => Math.sin(a - .75) * (42 - y) * .062);
    bend(tips, (j, y) => Math.sin(a - 1) * (44 - y) * .067);
    return canvas;
  };
})();
return grass_16bit;
},
function(){
const rock_16bit = (() => {
  // 岩　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#2b304e", B: "#525d79", S: "#7186a1",
    A: "#98b0c2", C: "#bccedc", W: "#f5fbff"
  };

  const stone = { x: -2, y: -2, rows: [
    ".............................KKKKKKKK....................",
    ".......................KKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKDDDDDDKKKK.................",
    "...................KKKKKDDDDDDSSAAASDDKKKK...............",
    ".................KKKKKDDSSAAAACCCCCAASDKKKKK.............",
    "...............KKKKKDDSAACCCCCCCCCCCCAABDKKKK............",
    ".............KKKKKDDSAACCWWWWWWCCCCCCCCAADDKKKK..........",
    "............KKKKDDSAACCWWWWWWWCCCCCCCCCCAAADKKKK.........",
    "............KKDDSAACCWWWWWWWAAAAAAAAAAAAAAAAADKKK........",
    "...........KKKBSACCWWWCCCAAAAAAAAAAAAAAAAAAAAADKK........",
    "...........KKDBACCWWCCCAAAAAAAAAAAAAAAAAAABBABDKKK.......",
    "..........KKKBSACCCCCAAAAAAAAAAADDAAAAABBBBBBBBDKK.......",
    "..........KKDBACCCCCCAAAAAAADDDDDAAAABBBBBBBBSBDKKK......",
    ".........KKKDBACCCCCAAAAAADDDDDAAAAAABBBABBBBBBDDKK......",
    ".........KKDBACCCCCCAAAAAADDDDAAAAAAABBBBBBBBBBBDKK......",
    "........KKKDBACCCCCAAAAAADDDSSSSAAAABBBBBBBBSBBBDKKK.....",
    ".......KKKDBACCCCCCAAAAAADDDAAAAAAAABBBBBBBBSBBBDDKK.....",
    "......KKKKDBAAAAAAAAAAAAADDDAAAAAAAAABBBBBBSSBBBBDKKK....",
    "....KKKKDDSAAAAAAAAAAAAADDDAAAAAAAAAABBBBBBSSBBBSDDKK....",
    "...KKKKDDSACCCAAAAAAAAADDDDAAAAAAAAASBBBBBBSBBBSSSDKKK...",
    "..KKKDDSSACCCCCCCSSAADDDDDDAAAAAAAAASBBBBBSSBBSSSSDDKKK..",
    "..KKDDSACCCCCCAAAAADDDDDDAAAAAAAAAASBBBBBBSSBSSSSSSDDKK..",
    "..KKDBACCCAAAAAAAADDDDAAASSAAAAAAAASBBBBBBBBBBSSSSSBDKKK.",
    ".KKKDACCAACCAAAAAADDAASSSSAAAAAAAASSBBBBBBBBBBSSSSSSDDKK.",
    ".KKDDAAAAACCAAAAADDDASSSSAAAAAAAAASSBBBBBBBBBBDSSSSSBDKKK",
    ".KKDBAAAAAAAAAAADDDASSSSAAAAAAAAASSBBBBBBBBBBBBSSSSSSDDKK",
    ".KKDBBAAAAAAAAADDDDASSAAAAAAAAAAASSBBBBBBBBBBBBDDDDDDBDKK",
    ".KKDBBAAAAAAAAADDDSSSAAAAAAAAAAAASSBBBBBBBBBSBBBDDDDDDDKK",
    "KKKDBSDDDDDDDDDDDDSSSAAAAAAAAAACASSBBBBBBBBSBBBBDDDDDDDKK",
    "KKDBBSAAADDDDDDDDSSSSAAAAAAAACCAASBBBBBBBBSBBBBDDDDDDDDKK",
    "KKDBBSSSSSSSDDDDDSSSSAAAAAAAAAAAASBBBBBBBBBBBBBDDDDDDDDKK",
    "KKDBBSSSSSSDDDDDSSSSSAAAAAAAAAAAASBBBBBBBBBBBBDDDDDDDDKKK",
    "KKDDBSSSSSSDDSSSSSSSAAAAAAAAAAAABSBBBBBBBBBBBDDDDDDDDDKK.",
    "KKKDBSSSSSSDDBBBSSSSSSAAAAAAAABBBBSBBBBBBBBBBDDDDDDDDDKK.",
    ".KKDDSSDDSSDSBBBBBBBBSSSAAAAABBBBBBBBBBAABBBDDDDDDDDDDKK.",
    ".KKKDBBDDDDDSSBBBBBBBBSSSSASBBBBBBBBBBBAABBBDDDDDDDDBDKK.",
    "..KKDDBDDDDDDSSBBBBBBBBSSSBBBBBBBBBBBBBBBBBDDDDDDDBBDKKK.",
    "..KKKDBDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBDDDDDBBDKKKK..",
    "...KKDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBDDBBDKKKKK...",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBDDKKKK.....",
    "....KKKKKDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBDDKKKK.......",
    "......KKKKKDDDBBDDDDDDDDDDDDDDBBBBBBBBBDDDDDKKKKK........",
    "........KKKKKDDDDDDDDDBBDDDDDDDBBDDDDDDDKKKKKKK..........",
    "..........KKKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKKK............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".....................KKKKKKKKKKKKK......................."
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
    const t = frame % 72;
    paint(stone);
    const light = pulse(t, 9, 14, 15, 22);
    const second = pulse(t, 38, 42, 43, 49);
    if (light) shine(28, 27, Math.round(light * 3), light > .6 ? "W" : "C");
    if (second) shine(9, 21, Math.round(second * 2));
    return canvas;
  };
})();
return rock_16bit;
},
function(){
const stump_16bit = (() => {
  // 切り株　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#692a22", J: "#9a4323",
    O: "#c56328", T: "#e89944", Y: "#fff6b3", I: "#ffda88",
    F: "#fffad6"
  };

  const wood = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKK........................",
    "................KKKKKKKKKKKKKKKKKKKKKKK..................",
    ".............KKKKKKKKKKOOOOOOOOOKKKKKKKKKK...............",
    "...........KKKKKKOOOOOTTTTTTTTTHOOOOOOKKKKKK.............",
    ".........KKKKKOOOTTYYYYYYYYYIIIHTTTTOOOOOKKKKK...........",
    "........KKKKOOTTTIFFIIIIIIIIIIIIHIIITTTOOOOKKKK..........",
    ".......KKKOJJTIIFFFFIIIIIIIIIIIIHIIIIIITTOOOOKKK.........",
    "......KKKOOTJJFFFFFIIIIIIIIIIIIIHIIIIIIIITOOOOKKK........",
    "......KKOOTIFFFFFIIIIIIIIIIIIIIIIIIIIIIIIITOOOOKK........",
    ".....KKKOTIIFFFJJJJIIIIIIIIIIIIIIIIIIIIIIIITOOOKKK.......",
    ".....KKOTIIIIIIIJJJJIIIIIIIIIIIIIIIIIIIIIIIITOOOKK.......",
    ".....KKOTIIIIIIIIJJJJIIIIIIIIIIIIIIIIIIIIIIITOOOKK.......",
    ".....KKOTIIIIIIIIIJJJIIIIIIIIIIIIIIIIIIIIIIITOOOKK.......",
    ".....KKHOTIIIIIIIIIIJJIIIIIIIIIIIIIIIIIIIIITOOOHKK.......",
    ".....KKKOOTIIIIIIIIIIIIIIIIIIIIIIIHHHHHIIITOOOOKKK.......",
    "......KKHOOTIIIIIIIIIIIIIIIIIIIIIIIHHHHHHHHHOOHKK........",
    "......KKjHOOTTIIIIIIIIIIIIIIIIIIIIIIIHHHHOOOOHKKK........",
    "......KKjHHHOOTTTIIIIIIIIIIIIIIIIIIITTTOOOOHHjKK.........",
    "......KKjHOHHHOOOTTTTTIIIIIIIIITTTTTOOOOOHHHHjKK.........",
    "......KKjHOHHHHHHOOOOOTTTTTTTTTOOOOOOOHHHHHHHjKK.........",
    "......KKjHOOHHOHHHHHHHHOOOOOOOOOHHHHHHHHJJHHHjKKK........",
    "......KKjHOOHHHOJOHHHHHHHHHHHHHHHHHHHJHHJJHHHjjKK........",
    ".....KKKjHOOOHHOJOTTTTOHHHHHHHHHOOOOOHHHJJHHHHjKK........",
    ".....KKjjJOOOHHOJOTTTTOOOHHHHHHHOOOOJHHHJJHHHHjKK........",
    ".....KKjHJOOOHOOJOTTTTOOOHHHHHOHHOOOJHHJJJHHHHjKK........",
    ".....KKjHJOOTHOJJOTTTOOOOHHHHOjOHOOOJHHJJJHHHHjKK........",
    ".....KKjHJOOTHOJjOTTTOOOOHHHOjjjOHOJHHHJJJHHHHjKK........",
    ".....KKjHJOTOHOJjOTTTOOOHHHHOjjjOHOJHHHJJJHHHHjKK........",
    ".....KKjHJOTHHOJjOTTTOOOHHHHOjjjOHOJHHHJJJHHHHjKK........",
    ".....KKjHJTOHOOJjOTTTOOOHHHHHOjOHOOOHHHHJJJHHHjKK........",
    ".....KKjHJTOHOOJjOTTTOOOHHHHHHOHHOOOHHHHJJJHHHjKKK.......",
    ".....KKjHTOOHOOJjOTTTOOOHHHHJHHHOOOOJHHHHJJJHHHjKKK......",
    ".....KKjHTOOOOOjjOTTOOOOHHHHJJOOOOOOJHHHHJJJHHHHjKKK.....",
    "....KKKjJOOOOOOjjOTTOOOOOHHHHJOOOOOOOHHHHHJJJJJHHjKKK....",
    "....KKjHOOOOOOJjjOTTOOOOOHHHHJOOOOOOOHHHHHJJJJJJHjjKKK...",
    "...KKKjJOOOOOJJjjOTTOOOOOJHHHHOOJOOOOHHJHHHJJJJJJHjjKK...",
    "..KKKjHJOOOJJJJjjOTTTOOOOJHHHHOOJJOOOHHJJJHJJJJJJJHjKKK..",
    "..KKjHHOOOJJJJJjjOTTTOOOOJJHHHHJJJJOOOHJJHHHHJJJJJHjjKK..",
    ".KKKjHJOOJJJJJjjJOTTTTOOOOJHHHOJJJJJOOHJJHHHHHHJJJJHjKKK.",
    ".KKjHHOOJJJJJjjjJOTTTTOOOOHHHJJJJOOOJOHJHjjjHHHHHJJJjjKK.",
    ".KKjHJOJJJJjjjjHJOOTTOOOOOHHJJJJJOOOOOJJHjjjjjjHHHJJHjKKK",
    "KKKjHJJJHHjjjjHHJJOTTOOOOHHHJJJJHHJOOOOOHjjKjjjjjjjHHjjKK",
    "KKjHHHHHHjjjjjjHJJOTOOOOOHHJJJHHHHHHHOOOHjKKKKKKKKjjjjjKK",
    "KKjHHHjjjjjjjjjHJJJOOOOJHHJHHHjjjHHHHHHHjjKKKKKKKKKKKKKKK",
    "KKjjjjjjKKKKKKjjHJJOOJJJHHHHHjjjjjjjjHHHjKKK.....KKKKKKK.",
    "KKKKKKKKKKKKKKKjHHHJJJHHHHHHjjKKKKKjjjjjjKK..............",
    ".KKKKKKKK....KKjjHHHHHHHHHHjjKKKKKKKKKKKKKK..............",
    ".............KKKjjjjjHHHHHjKKKK...KKKKKKKK...............",
    "..............KKKKKKKjjjjjKKKK...........................",
    "...............KKKKKKKKKKKKK.............................",
    "....................KKKKKKK.............................."
  ] };

  const cut = { x: 12, y: 4, rows: [
    "........OOOOOOOOO........",
    "....OOOO.........OOOO....",
    "..OO......TTTTT......OO..",
    ".O....TTTTIIIIITTTT....O.",
    "OTTTTTTIIIIOOOIIIITT...OO",
    "ITTTTTIIIOOOOOOOIIITT...O",
    "OO...TTIIIIOOOIIIITT...OO",
    ".O....TTTTIIIIITTTTIIIIO.",
    "..OO......TTTTT......OO..",
    "....OOOO.........OOOO....",
    "........OOOOOOOOO........"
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
    const t = frame % 64;
    paint(wood);
    paint(cut);
    if (t >= 8 && t <= 45) {
      const angle = (t - 8) * Math.PI / 37;
      for (let i = 0; i < 6; i++) {
        const u = angle + .065 * i;
        const x = Math.round(25 - Math.cos(u) * 16);
        const y = Math.round(9 + Math.sin(u) * 6);
        span(x, y, 2, i < 2 ? "Y" : "F");
      }
    }
    return canvas;
  };
})();
return stump_16bit;
},
function(){
const log_16bit = (() => {
  // 丸太　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482125", H: "#6b311e", J: "#9c4b25",
    O: "#cd6c2c", T: "#eba04f", I: "#ffda8f", F: "#fff5c2"
  };

  const bark = { x: -2, y: -2, rows: [
    ".............KKKKKKK...............................",
    ".........KKKKKKKKKKKKKK............................",
    "........KKKKKKHHHHHKKKKKKKK........................",
    ".......KKKHHHHJOOOJHHHKKKKKKKK.....................",
    "......KKKHJJJOOTTOOOOJHHHHKKKKKKK..................",
    ".....KKKHJJOOTTTTTTTOOOOOJHHHKKKKKKKK..............",
    "....KKKHHJOTIIIIITTTTTTTOOOOJHHHKKKKKKKK...........",
    "...KKKHHJTTTIIIIIIIIITTTJJTOOOOJHHHHKKKKKKK........",
    "...KKHHJOOOTTTTTIIIITTTTTTJJTTOOOOOHHHHKKKKKKKK....",
    "..KKKHJOOOOOOOTTTTTTTTTTTTTTJJTTTOOOOOHHHHKKKKKKK..",
    "..KKHHOOOOOOOOOOOTTTTTTTTTTTTTJJJTTTTOOOOJHHHHKKKK.",
    ".KKKHJOTTTTTOOOOOOOTTTTTTTTTTTTTTJJTTTTTOOOOOHHHKK.",
    ".KKHJJOTTTTTTTTTTTOOOOTTTTTTTTTTTTTJJTTTTTOOOOOHKK.",
    ".KKHJOOTTTTTTTTTTTTTTOOOOTTTTTTTTTTTTTTOOOOOOOOHKK.",
    ".KKHJOOTTTTTTTTTTTTTTTTTOOOOTTTTTOOOOOOOOOOOOOJHKK.",
    ".KKHJOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOJHKK.",
    ".KKHJOOOOTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOJJHKK.",
    "KKKHOOOOOOOOTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOJJHKK.",
    "KKHHOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJHKK.",
    "KKHJOOOOOOOOOOOOOOOTTTTTTTTTTTTTTOOOOOOOOOOOJJJHKK.",
    "KKHJJJJOOOOOOOOOOOOOOOTTTTTTTTTTTOOOOOOOOOOOJJJHKK.",
    "KKHJJJJJJJJOOOOOOOOOOOOOOOTTTTTTOOOOOOOOOOOJJJJHKK.",
    "KKHJHJJJJJJJJJJJOOOOOOOOOOOOOTTOOOOOOOOOOOOJJJJHKK.",
    "KKHJHHJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJHKK.",
    "KKHJHHHJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOJJJJJHKK.",
    "KKKJHHHHHJJJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOJJJJJHKK.",
    ".KKHJHHHHHJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOJJJJJJHKK.",
    ".KKHJHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJOOOJJJJJJHKKK",
    ".KKHJHJJHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK",
    ".KKKHHHJJJJHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK",
    "..KKHJHHHJJJJJHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJHHHKK",
    "..KKHHJHHHJJJJJJHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJHHHKK",
    "..KKKHHJHHHHJJJJJJHHHHHHHHHHHJJJJJJJJJJJJJJJJJHHHKK",
    "...KKKKHHHHHHHJJJJJJHHHHHHHHHHHHJJJJJJJJJJJJJJHHHKK",
    "....KKKKHHJHHHHHJJJJJJHHHHHHHHHHHHHHJJJJJJJJJJHHHKK",
    "......KKKKHHJHHHHHHJJJJJHHHHHHHHHHHHHHJJJJJJJJHHHKK",
    ".......KKKKKHHJJHHHHHHHJJJHHHHHHHHHHHHJJJJJJJJHHHKK",
    ".........KKKKKHHHJHHHHHHHHJJHHHHHHHHHHJJJJJJJJHHHKK",
    "...........KKKKKKHHHJHHHHHHHHHHHHHHHHHJJJJJJJJHHHKK",
    ".............KKKKKKHHHJHHHHHHHHHHHHHHHJJJJJJJJHHHKK",
    "................KKKKKKHHHHHHHHHHHHHHHJJJJJJJJJHHHKK",
    "..................KKKKKKHHHHHHHHHHHHHJJJJJJJJJHHHKK",
    ".....................KKKKKKHHHHHHHHHHJJJJJJJJJHHHKK",
    ".......................KKKKKKKHHHHHHHJJJJJJJJJHHHKK",
    "..........................KKKKKKHHHHHJJJJJJJHHHHHKK",
    ".............................KKKKKKHHHJJJHHHHHKKKKK",
    "...............................KKKKKKHHHHKKKKKKKKK.",
    "..................................KKKKKKKKKKKKK....",
    "....................................KKKKKK........."
  ] };

  const barkLines = { x: 2, y: 6, rows: [
    "..........JJ...................",
    "...........JJJJJ...............",
    "...HHHHHHHH..JJJJJJ............",
    ".....HHHHHHHH..JJJJJJ..........",
    ".......HHHHHHHH..JJJJJJ........",
    "....TT....HHHHHHHHHH.JJJ.......",
    "......TTT...HHHHHHHHHHHHHH.....",
    ".........TT...HHHHHHHHHHHHHH...",
    "..JJJJJ......OOO...HHHHHHHHHHH.",
    "....JJJJJJJJOOJOO.....II...HHHH",
    ".......JJJJHOJHJOH......III....",
    "..........JOJHHHJO.........II..",
    "HHH.......HOJHHHJOHJ...........",
    ".HHHHHH...HOJHHHJOHJJJ.........",
    "...HHHHH..HHOJHJOHH..JJJ.......",
    ".....HHHH..HOOJOOH.............",
    "..OO..HHHHHHHOOOHH.............",
    "...OOO..HHHHHHHHH..............",
    "....OOOO.HHHHHHHHH.............",
    "......OOOO..HHHHHHHH...........",
    "......jjjOOOO.....HHHH.........",
    "......jjjjjOOOOOO..............",
    "........jjjjjOOOOOOOO..........",
    "..........jjjjjjOOOOOOOO.......",
    "............jjjjjjOOOOOOO......",
    "...............jjjjjOOOOOO.....",
    ".................jjjjjOOOOO....",
    "...................jjj....OO...",
    ".....................jjjj......",
    ".........................jjj..."
  ] };

  const end = { x: 24, y: 8, rows: [
    ".............KKKKK.............",
    "..........KKKOOOOOKKK..........",
    ".........KOOOTTTTTOOOK.........",
    ".......KKOOTTTIIITTTOOKK.......",
    "......KHOTTIIIIFIIIITTOHK......",
    ".....KHOTIIIIFFIIIIIIITOHK.....",
    "....KHOTIIFFFIIIIIIIIIITOHK....",
    "....KOTTIFFFIIIIIIIIIIITTOK....",
    "...KOOTIFFFIIIIIIIIIIIIITOOK...",
    "..KHOTIIFFIIIIIIIIIIIIIIITOHK..",
    "..KHOTIFFFIIIIIIIIIIIIIIITOHK..",
    ".KHOTIFFFIIIIIIIIIIIIIIIIITOHK.",
    ".KHOTIFFIIIIIIIIIIIIIIIIIITOHK.",
    ".KHOTIIIIIIIIIIIIIIIIIIIIITOHK.",
    ".KOOTIIIIIIIIIIIIIIIIIIIIITOOK.",
    "KHOTIIIIIIIIIIIIIIIIIIIIIIITOHK",
    "KHOTIIIIIIIIIIIIIIIIIIIIIIITOHK",
    "KHOTIIIIIIIIIIIIIIIIIIIIIIITOHK",
    "KHOTIIIIIIIIIIIIIIIIIIIIIIITOHK",
    "KHOTIIIIIIIIIIIIIIIIIIIIIIITOHK",
    "KHOOTIIIIIIIIIIIIIIIIIIIIITOOHK",
    "KHHOTIIIIIIIIIIIIIIIIIIIIITOHHK",
    ".KHOTIIIIIIIIIIIIIIIIIIIIITOHK.",
    ".KHOTIIIIIIIIIIIIIIIIIIIIITOHK.",
    ".KHHOTIIIIIIIIIIIIIIIIIIITOHHK.",
    ".KHHOTIIIIIIIIIIIIIIIIIIITOHHK.",
    "..KHOOTIIIIIIIIIIIIIIIIITOOHK..",
    "..KHHOTTIIIIIIIIIIIIIIITTOHHK..",
    "...KHHOTIIIIIIIIIIIIIIITOHHK...",
    "....KHHOTIIIIIIIIIIIIITOHHK....",
    "....KHHHOTTIIIIIIIIITTOHHHK....",
    ".....KHHHOOTTTIIITTTOOHHHK.....",
    "......KHHHOOOTTTTTOOOHHHK......",
    ".......KKHHHHOOOOOHHHHKK.......",
    ".........KHHHHHHHHHHHK.........",
    "..........KKKHHHHHKKK..........",
    ".............KKKKK............."
  ] };

  const rings = { x: 28, y: 14, rows: [
    ".........JJJJJ.......",
    ".HH....JJJJJJJJJ.....",
    "..HHH.JJJJ...JJJJ....",
    "..HHHJJJ..OOO..JJJ...",
    "...HHHJ.OOOOOOO.JJJ..",
    "....HH.OOO...OOO.JJ..",
    "...JJHHOO.TTT.OOO.JJ.",
    "...JJ.HO.TTTTT.OO.JJ.",
    "...JJ.OOTTTJTTTOO.JJ.",
    "..JJ.OO.TTJIJTT.OO.JJ",
    "..JJ.OOTTJJIJJTTOO.JJ",
    "..JJ.OOTTJJIJJTTOO.JJ",
    "..JJ.OOTTJJIJJTTOO.JJ",
    "OOOJ.OO.TTJJJTT.OO.JJ",
    ".OOOOOOOTTTJTTJOO.JJ.",
    "..OOO.OO.TTTTT.JJ.JJ.",
    "...JJ.OOO.TTT.OOJJJJ.",
    "....JJ.OOO...OOO.JJJ.",
    "....JJJ.OOOOOOO.JJJJ.",
    ".....JJJ..OOO..JJJJJ.",
    "......JJJJ...JJJJ..J.",
    ".......JJJJJJJJJ...J.",
    ".........JJJJJ.....J.",
    "...................J."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const roll = pulse(t, 8, 20, 25, 40) - .2 * pulse(t, 35, 40, 41, 48);
    const dx = Math.round(-roll);
    const dy = Math.round(2 * roll);
    paint(bark, dx, dy);
    paint(barkLines, dx, dy + Math.round(2 * roll));
    paint(end, dx, dy);
    tilt(rings, 39, 25, .21 * roll, dx, dy);
    return canvas;
  };
})();
return log_16bit;
},
function(){
const crate_16bit = (() => {
  // 木箱　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", j: "#482333", H: "#652f21", J: "#964d2a",
    O: "#c37438", T: "#eaa452", I: "#ffce7b"
  };

  const crate = { x: -2, y: -2, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..........KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "........KKKKKHHTIIIIIJTTTTTTTTTTTTTTTTTTTTTJTTTTTTJKK",
    "......KKKKKHHTIIIIIJJTTTTTTTTTTTTTTTTTTTTJJTTTTTTJJKK",
    "....KKKKKHHTIIIIIJJTTTTTTTTTTTTTTTTTTTTJJTTTTTTJJOJKK",
    "..KKKKKHHTIIIIIJJTTOOOOOOOOOOOOOOOOOTJJTTTTTTJJOJJJKK",
    ".KKKKHHTIIIIIJJTTTTTTTTTTTTTTTTTTTTJJTTTTTTJJOOOJJJKK",
    "KKKHHTIIIIIJJTTTTTTTTTTTTTTTTTTTTJJTTTTTTJJOOOOOJJJKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjTHJOOOOOOOJJJKK",
    "KKHIIDIIIIIIIIIIIIIIIIIIIIIITTTTTTDTTHHHOOOOOOOHJJJKK",
    "KKHOWWDTTTTTTTTTTTTTTTTTTTTTTTTTTWWDJHHHOOOOOHHHOJJKK",
    "KKHDAAADTTTTTTTTTTTTTTTTTTTTTTTTDSSSDHOHOOOHHHHJOJJKK",
    "KKHODADTTTTTTTTTTTTTTTTTTTTTTTTTTDSDJHOHOHHHHJJJOJJKK",
    "KKHJODOOOOOJJJJJJJJJJOOOOOOOOOOOOODJJHOHHHHJJJJJOJJKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHOHHJJJJJJJOJJKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOHJJJJJJJJOJJKK",
    "KKHTTTOJHOOOOOOOOOOOOOOOOOHTIIIHTTOOJHOHJJJJJJJJOJJKK",
    "KKHTTTOJHOOOOOOOOOOOOOOOOHTIIITHTTOOJHOHJJJJJJJJOJJKK",
    "KKHTTTOJHOOOOOOOOOOOOOOOHTIIITTHTTOOJHOHJJJJJJJJOJJKK",
    "KKHTITOJHOOJJJJJJJJJJJJHTIIITTTHTTOOJHOHJJJJJJjjOJJKK",
    "KKHTITOJHOOOOOOOOOOOOOHTIIITTTTHTTOOJHOHJJJJjjjjOJJKK",
    "KKHTITOJHOOOOOOOOOOOOHTIIITTTTTHTTOOJHOHJJjjjjjJOJJKK",
    "KKHTITOJHOOOOOOOOOOOHTIIITTTTTOHTTOOJHOHJjjjjJJJOJJKK",
    "KKHTITOJHHHHHHHHHHHHTIIITTTTTOOHTTJOJHOHJjjJJJJJOJJKK",
    "KKHTITOJHHHHHHHHHHHTIIITTTTTOOHHTTJOJHOHJJJJJJJJOJJKK",
    "KKHTITOJHTTTTTTTTHTIIIOTTTTOOHHHTTJOJHOHJJJJJJJJOJJKK",
    "KKHTTTOJHOOOOOOOHTIIIOTTTTOOHHOHTTJOJHOHJJJJJJJJOJJKK",
    "KKHTTTOJHOOOOOOHTIIIOTTTTOOHHOOHTTJOJHOHJJJJJJjjOJJKK",
    "KKHTTTOJHOOOOOHTIIIOTTTTOOHHJJOHTTJOJHOHJJJJjjjjOJJKK",
    "KKHTTTOJHOOOOHTIIIOTTTTOOHHOOOOHTTJOJHOHJJjjjjjJOJJKK",
    "KKHTTTHJHOOOHTIIITOTTTOOHHOOOOOHTTJOJHOHJjjjjJJJOJJKK",
    "KKHTTTHJHOOHTIIITOTTTOOHHOOOOOOHTTJOJHOHJjjJJJJJOJJKK",
    "KKHTTTHJHHHTIIITOTTTOOHHHHHHHHHHTTJOJHOHJJJJJJJJOJJKK",
    "KKHTTTHJHHTIIITOTTTOOHHHHHHHHHHHTTJOJHOHJJJJJJJJOJJKK",
    "KKHTTTHJHTIIITOTTTOOHHTTTTTTTTTHTTJOJHOHJJJJJJJHJJJKK",
    "KKHTTTHJHIIITTTTTOOHHOOOOOOOOOOHTTJOJHOHJJJJJHHHJJJKK",
    "KKHTTTHJHIITTTTTOOHHOOOOOOOOOOOHTTJOJHOHJJJHHHHHJJTKK",
    "KKHTTTOJHITTTTTOOHHOJJJJJJJJOOOHTTOOJHOHJHHHHHHJJJTKK",
    "KKHTTTOJHTTTTTOOHHOOOOOOOOOOOOOHTTOOJHOHHHHHHJTTJJTKK",
    "KKHTTTOJHTTTTOOHHOOOOOOOOOOOOOOHTTOOJHOHHHHJTTTTTTTKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHOHHJTTTTTTTTHKK",
    "KKHIIDIIIIIIIIIIIIIIIIIITTTTTTTTTTDTTHOHTTTTTTTTHHKKK",
    "KKHOWWDTTTTTTTTTTTTTTTTTTTTTTTTTTWWDJHOHTTTTTTHHKKKK.",
    "KKHDSSSDTTTTTTTTTTTTTTTTTTTTTTTTDSSSDHOHTTTTHHKKKKK..",
    "KKHODSDTTTTTTTTTTTTTTTJJJJJJJTTTTDSDJHHHTTHHKKKKK....",
    "KKHJODOOOOOOOOOOOOOOOOOOOOOOOOOOOODJJHHHHHKKKKK......",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKKK........",
    "KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKKKK..........",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const rock = pulse(t, 10, 20, 22, 26) + .32 * pulse(t, 26, 28, 29, 32);
    tilt(crate, 0, 46, -.1 * rock);
    return canvas;
  };
})();
return crate_16bit;
},
function(){
const barrel_16bit = (() => {
  // 樽　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#592926",
    J: "#894222", O: "#bf692c", T: "#ea983a", I: "#ffc76a"
  };

  const cask = { x: -2, y: -2, rows: [
    ".................KKKKKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKKOOOOOOOOOKKKKKKKKKK........",
    "......KKKKKKOOOIIITTTTTTTTTOOOOOOKKKKKK......",
    ".....KKKKOOOIIIIIIHHHHHHHHHTTTTTOOOOKKKK.....",
    "....KKKOOOIIIIIIHHHHHHHHHHHHHHHHTTTOOOKKK....",
    "...KKKOOTTIIIHHHHHJJJJJHJJJHHHHHHHTTTOOKKK...",
    "...KKOOOTTHHHJOOHOOTOOOHOOOOOOHOHHHTTOOOKK...",
    "...KKOOTTHHJOOOOHOOTOOOHOOOOOOHOOOHHTTOOKK...",
    "...KKOOOTTJOOOOOHOOTOOOHOOOOOOHOOOOTTOOOKK...",
    "...KKHOOTTTJOOOOHOOTOOOHOOOOOOHOOOTTTOOHKK...",
    "...KKHHOOOTTTJOOHOOOOOOHOOOOOOHOOTTOOOHHKK...",
    "..KKKHJHHOOOOTTTTTJJJJJHJJJTTTTTOOOOHHJHKKK..",
    "..KKKKJOHHHHOOOOOOTTTTTTTTTOOOOOOHHHHJJKKKK..",
    "..KKKBBKOOHHHHHHHHOOOOOOOOOHHHHHHHHHHKBBKKK..",
    "..KKKCCBBKTJTHHHHHHHHHHHHHHHHHHHOJKKBBSBKKK..",
    ".KKKKCCCCCBKKKKKTTHHHHHHHHHKKKKKKBBBSSSBKKKK.",
    ".KKHKCCCCCCCCBBBBKKKKKKKKKKBBBBBSSSSSSSBBKKK.",
    ".KKKSSSCCCCCCCCCCCCCCCCCCCCCCCCSSSSSDSSBBKKK.",
    "KKKKSSSSSSDCCCCCCCCCCCCCCCCCCSSSSSSDDDBBBKKKK",
    "KKHKBBSSSDDDSCCCCCCCCCCCCSDSSSSSSSSBDBBKKKHKK",
    "KKHKKKBBSSDSSSSSSSSSSSSSSDDDSSSSBBBBBKKKJJHKK",
    "KKHJOKKKBBBBBBSSSSSSSSSSSBDBBBBBBBBKKKJHJJHKK",
    "KKHJOOOKKKBBBBBBBBBBBBBBBBBBBBBKKKKKHHJHJJHKK",
    "KKHJOOOJHKKKKKKKKBBBBBBBBBKKKKKKOOOHHHJHJJHKK",
    "KKHJOOOJHHHTIITOTKKKKKKKKKOOHHOTOOOHHHJHJJHKK",
    "KKHJOOOJHHHTIITOTTHHOTTOOJOOHHHTOOOJHHHJHJHKK",
    "KKHJOOOJHHHTIITOTTHHOTTOOJOOHHHOTOOJHHHJHJHKK",
    "KKHJOOOJHHHTIITOTHHHOTTOOJOOHHHOTOOJHHHJHJHKK",
    "KKHJOOOJHHHTIITOTHHHOTTOOJOOHHHOTOOJHHHJHJHKK",
    "KKHJOOOJHHHTIITOTHHHOTTOJJOOHHHOTOOJHHHJHJHKK",
    "KKHJOOOJHHHTIITOTHHHOTTOJJOOHHHOOOOJHHHJJJHKK",
    "KKHJOOOJHHHTIITOTHHHOTTOJOOOHHHOOOOJHHHJJJHKK",
    "KKHJOOOJHHHTIITOTHHHOTTOJOOOHHHOOOOHHHJJJJHKK",
    "KKHKKOOJHHHTTTTOTHHHOTTOJOOOHHHOOOOHHHJJKKHKK",
    "KKHKBBKKHHHTTTTTTHHHOTTOJOOOHHOOOOOHHHKBBKHKK",
    "KKHKSAABBKKTTTTTTHHHOTTOJOOHHHOOOOOKKBBSBKHKK",
    "KKKKSAAAAABBBKKKKKHHHTTOOOOHHKKKKKKBBSSSBKKKK",
    ".KKHKAAAAAAAAABBBBBKKKKKKKKKKBBBBBBSSSSSBKKK.",
    ".KKHKSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSDSSBKHKK.",
    ".KKHKBSSSSDAAAAAAAAAAAAAAAAAASSSSSSDDDSBKHKK.",
    ".KKKKKSSSDDDSAAAAAAAAAAAAADASSSSSSSSDBBBKHKK.",
    "..KKKKBBBSDSSSSSSSSSSSSSSDDDSSSSSSBBBBKKKKKK.",
    "..KKHKBBBBBBBSSSSSSSSSSSSSDSSSBBBBBKKKKJHKK..",
    "..KKHJKKKBBBBBBBBBBBBBBBBBBBBBBKKKKHHJJJHKK..",
    "..KKHHJOOKKKKKKBBBBBBBBBKKKKKKKOOJHHJJJHHKK..",
    "..KKKHJOOOJHHTTKKKKKKKKKOOHHHOOOOHHHJJJHKKK..",
    "...KKHJJOOOHHTTTTTTHHHOOOOHHHOOOOHHHJJJHKK...",
    "...KKHHJJOOHHHTTTTTHHHOOOOHHHOOOJHHJJJHHKK...",
    "...KKKHHHJJOHHTTTTTHHHOOOOHHHOOOJHJJHHHKKK...",
    "....KKKKHHJJOHOOOTTHHHOOOOHHHOOOJJHHHKKKK....",
    ".....KKKKKHHJJOOOOOHHHOOOOHHHJHHHHHKKKKK.....",
    ".......KKKKKHHHHHJOHHHOJJHHHHHHKKKKKKK.......",
    ".........KKKKKKKKHHHHHHHHKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKKK..................."
  ] };

  const glints = { x: 11, y: 16, rows: [
    ".WWWWW",
    ".WWWWW",
    "..WWW.",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
    "WWCCC.",
    "WWCCC."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const a = t * Math.PI / 32;
    const shift = .057 * Math.sin(a);
    tilt(cask, 20, 49, shift);
    tilt(glints, 20, 49, shift, Math.round(2 * Math.cos(a)));
    return canvas;
  };
})();
return barrel_16bit;
},
function(){
const signpost_16bit = (() => {
  // 立て看板　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", W: "#fffefd",
    H: "#703424", J: "#9d4d2b", O: "#cb783a", T: "#e9a859",
    I: "#ffd58a", F: "#fff4cb"
  };

  const post = { x: 17, y: 8, rows: [
    ".KKKKKKKK.......",
    "KKKKKKKKKKKKKKK.",
    "KKHHHHHHKKKKKKKK",
    "KKHHHHHHHHHHHHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJJJJHKK",
    "KKHOOOOOOJHJJHKK",
    "KKHOOOOOOJHJJHKK",
    "KKHJOOOOOJHJJHKK",
    "KKHHTTOOOJHJJHKK",
    "KKHHTTOOOJHJJHKK",
    "KKHHTTOOOJHJJHKK",
    "KKHHTTOOOJHJJHKK",
    "KKHHTTOOOJHJJHKK",
    "KKHHTTOOOJHJJHKK",
    "KKHHTTOOOJJJJHKK",
    "KKHHTTOJOJJJJHKK",
    "KKHHTTOJOJJJJHKK",
    "KKHHTTOJOJJJJHKK",
    "KKHHTTOJOJJJJHKK",
    "KKHHTTJOOJJJHHKK",
    "KKHHTTJOOJJJHHKK",
    "KKHHOOJOOJJJHKKK",
    "KKHHOOOOOJJJHKK.",
    "KKHHOOOOJJJJHKK.",
    "KKKHOOOJJJJHHKK.",
    ".KKHOJJJJJJHKKK.",
    ".KKHJJJJJJJHKK..",
    ".KKHHHHHHHHHKK..",
    ".KKKKKKKKKKKKK..",
    "..KKKKKKKKKKK..."
  ] };

  const board = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK..",
    "..KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKKK.",
    ".KKKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHHKK.",
    "KKKHOOIFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIITTOOJHKK.",
    "KKHOOTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTOJHKK.",
    "KKHOTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJJJHKK.",
    "KKHOTITTTTTTTTTTTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK.",
    "KKHOTITOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJHKKK",
    "KKHOTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOTTTTTTOJHKK",
    "KKHOTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    "KKHOTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    "KKKHOTTHDHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHDHTTOJHKK",
    ".KKHOTHWWDHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHWWDHOHJHKK",
    ".KKHOHDSSSDHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHDSSSDHHHHKK",
    ".KKHOHHDSDHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHDSDHHHHKKK",
    ".KKHOHHHDHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHDHHHHKKK.",
    ".KKHOTHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHHKKK",
    ".KKHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHTOHHHKK",
    ".KKKHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    "..KKHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    ".KKKHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    ".KKHHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOTTTTTTTOJHKK",
    ".KKHOOOOOOOOOOOOOOOTTTTTTTTTTTTTOOOOTTTTTTTOOOOOTTOJHKK",
    ".KKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    ".KKHOTTTTTTTTTTTTTTTTTOOOOOOOOOOTTTTTTTTTTTTTTTTTTOJHKK",
    ".KKHOOOOOOJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    ".KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHKK",
    ".KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK",
    ".KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK.",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wave = Math.sin(t * Math.PI / 32);
    const breeze = pulse(t, 7, 19, 36, 55);
    paint(post);
    tilt(board, 25, 16, wave * .029 + .059 * breeze * Math.sin(t * Math.PI / 16));
    return canvas;
  };
})();
return signpost_16bit;
},
function(){
const fence_16bit = (() => {
  // 木の柵　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", j: "#482333", H: "#652a19", J: "#8f4022",
    O: "#c37336", T: "#eca456", I: "#ffda8a"
  };

  const rail = { x: -2, y: 11, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "KKjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjKK",
    "KKjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOJJJHjKK",
    "KKjJJOOOOOOOOOOOOOOOOJJJJJJJJJJOOOOOOOOOOOOOOOOOOOJJJHjKK",
    "KKjJJOOOOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHJJJJJJJJJJJHHjKK",
    "KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKK",
    "KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".........................................................",
    ".........................................................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    "KKjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjKK",
    "KKjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjKK",
    "KKjJJJJJJJJJJJOOOOOOOOOOJJJJJJJJJJOOOOOOOOOOOOOJJJJJJHjKK",
    "KKjJJJJJJJJJJJOOOOOOOOOOJJJJJJJJJJOOOOOOOOOOOOOJJJJJJHjKK",
    "KKjJJJJJJJJJJJOOOOOOOOOOJJJJJJJJJJOOOOOOOOOOOOOJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKK",
    "KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const pickets = { x: 2, y: -1, rows: [
    "........................K........................",
    ".......................KHK.......................",
    "......K...............KHIHK...............K......",
    ".....KHK..............KIIJK..............KHK.....",
    "....KHIHK............KHIIOHK............KHIHK....",
    "....KIIJK...........KHIIITJHK...........KIIJK....",
    "...KHIIOHK.........KHIIIITOJHK.........KHIIOHK...",
    "..KHIIITJHK........KHIIIITOJHK........KHIIITJHK..",
    ".KHIIIITOJHK......KHIIIITTOHJHK......KHIIIITOJHK.",
    ".KHIIIITOJHK......KHTIITTOOHJHK......KHIIIITOJHK.",
    "KHIIIITTOHJHK.....KHTITTOOOHJHK.....KHIIIITTOHJHK",
    "KHTIITTOOHJHK.....KHTTTOOOOHJHK.....KHTIITTOOHJHK",
    "KHTITTOOOHJHK.....KHTTTOOOOHJHK.....KHTITTOOOHJHK",
    "KHTTTOOOOHJHK.....KHTTTOOOOHJHK.....KHTTTOOOOHJHK",
    "KHTTTOOOOHJHK.....KHTTTOOOOJJHK.....KHTTTOOOOHJHK",
    "KHTTTOOOOHJHK.....KHTTTOOOOJJHK.....KHTTTOOOOHJHK",
    "KHTTTHDHOJJHK.....KHTTTHDHOJJHK.....KHTTTHDHOJJHK",
    "KHTTHCCDHJJHK.....KHTTHCCDHJJHK.....KHTTHCCDHJJHK",
    "KHTHDSSSDHJHK.....KHTHDSSSDHJHK.....KHTHDSSSDHJHK",
    "KHTHHDSDHHJHK.....KHTHHDSDHHJHK.....KHTHHDSDHHJHK",
    "KHTHHHDHHHJHK.....KHTHHHDHHHJHK.....KHTHHHDHHHJHK",
    "KHTTHHHHHJJHK.....KHTTHHHHHJJHK.....KHTTHHHHHJJHK",
    "KHTTTHHHOJJHK.....KHTTTHHHOJJHK.....KHTTTHHHOJJHK",
    "KHTTTOOOOJJHK.....KHTTTOJOOJJHK.....KHTTTOOOOJJHK",
    "KHTTTOJOOJJHK.....KHTTTOJOOJJHK.....KHTTTOJOOJJHK",
    "KHTTTOJOOJJHK.....KHTTTOOJOJJHK.....KHTTTOJOOJJHK",
    "KHTTTOJOOJJHK.....KHTTTOOJOJJHK.....KHTTTOJOOJJHK",
    "KHTTTOOJOJJHK.....KHTTTOOJOJJHK.....KHTTTOOJOJJHK",
    "KHTTTOOJOJJHK.....KHTTTOOOOJJHK.....KHTTTOOJOJJHK",
    "KHTTTOOJOJJHK.....KHTTTOOOOJJHK.....KHTTTOOJOJJHK",
    "KHTTTOOOOJJHK.....KHTTTOOOOJJHK.....KHTTTOOOOJJHK",
    "KHTTTOOOOJJHK.....KHTTTOOOOJJHK.....KHTTTOOOOJJHK",
    "KHTTTHDHOJJHK.....KHTTTHDHOJJHK.....KHTTTHDHOJJHK",
    "KHTTHCCDHJJHK.....KHTTHCCDHJJHK.....KHTTHCCDHJJHK",
    "KHTHDSSSDHJHK.....KHTHDSSSDHJHK.....KHTHDSSSDHJHK",
    "KHTHHDSDHHJHK.....KHTHHDSDHHJHK.....KHTHHDSDHHJHK",
    "KHTHHHDHHHJHK.....KHTHHHDHHHJHK.....KHTHHHDHHHJHK",
    "KHTTHHHHHJJHK.....KHTTHHHHHJJHK.....KHTTHHHHHJJHK",
    "KHTTTHHHOJJHK.....KHTTTHHHOJJHK.....KHTTTHHHOJJHK",
    "KHTTTJOOOJJHK.....KHTTTJOOOJJHK.....KHTTTJOOOJJHK",
    "KHTTTJOOOJJHK.....KHTTTJOOOJJHK.....KHTTTJOOOJJHK",
    "KHTTTJOOOJJHK.....KHTTTJOOOJJHK.....KHTTTJOOOJJHK",
    "KHTTTJOOOJJHK.....KHTTTJOOOJJHK.....KHTTTJOOOJJHK",
    "KHTTTJOOOJJHK.....KHTTTJOOOJJHK.....KHTTTJOOOJJHK",
    "KHTTTJOOOJJHK.....KHTTTJOOOJJHK.....KHTTTJOOOJJHK",
    "KHTTTOOOOJJHK.....KHTTTOOOOJJHK.....KHTTTOOOOJJHK",
    ".KJJJOOOOJHHK......KJJJOOOOJHHK......KJJJOOOOJHHK",
    ".KHHHHHHHHHK.......KHHHHHHHHHK.......KHHHHHHHHHK.",
    "..KKKKKKKKK.........KKKKKKKKK.........KKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const flex = (j, y) => (46 - y) * .032 * Math.sin(a);
    bend(rail, flex);
    bend(pickets, flex);
    for (let k = 0; k < 3; k++) {
      const light = pulse(t, 10 + k * 8, 15 + k * 8, 18 + k * 8, 24 + k * 8);
      if (light > .2) {
        for (const y of [17, 33]) {
          const x = 8 + k * 18 + Math.round(flex(0, y)) + Math.round(2 * light) - 2;
          span(x, y - 1, 2, "W");
          if (light > .6) dot(x, y, "C");
        }
      }
    }
    return canvas;
  };
})();
return fence_16bit;
}
]);
