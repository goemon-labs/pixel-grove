window.pixelBatch("851-iso",[
function(){
const broadleaf_iso = (() => {
  // 広葉樹　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d4f561", O: "#ca7026", H: "#733828",
    V: "#124233", N: "#23723b", U: "#45ad39", L: "#86d735",
    T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const trunk = { x: 6, y: 18, rows: [
    "............................................KKK....",
    "..........................................KKHHHKK..",
    "..............KKKKKKKKKKKKKKKKKK.........KJJJJJHjK.",
    ".............KjjjjjjjjjjjjjjjjjjK.......KJJJJJJHHK.",
    "...KKKKK.....KjjjjjjjjjjjjjjjjjjK.......KJJJJJJHHjK",
    "..KHJHHHK....KjjjjjjjjjjjjjjjjjjK......KJJJJJJJHHjK",
    ".KJJJJJHHK....KjjjjjjjjjjjjjjjjjK......KJJJJJJJHjjK",
    "KjJJJJJJHHK..KHHHHHHHHjjjjjjjjjjK.....KJJJJJJJHHjK.",
    "KJJJJJJJHHjK.KHHHHHHHHHHHHHHHHjjK.....KJJJJJJJHjjK.",
    "KjJJJJJJJHHK.KHHHHHHHHHHHHHHHHjjK....KJJJJJJJHHjK..",
    "KjJJJJJJJJHHK.KHHHHHHHHHHHHHHHjjK....KJJJJJJJHjjK..",
    "KjjJJJJJJJJHHKKHHHHHHHHHHHHHHHjjK..KKJJJJJJJHHjK...",
    ".KjJJJJJJJJHHjKHHHHHHHHHHHHHHHjjK.KJJJJJJJJJHjjK...",
    ".KjjJJJJJJJJHHKHHHHHHHHHHHHHHHjjKKJJJJJJJJJHHjK....",
    "..KjjJJJJJJJJHHHHHHHHHHHHHHHHHjjJJJJJJJJJJJHjjK....",
    "...KjjJJJJJJJHHHHHHHHHHHHHHHHHjJJJJJJJJJJJHjjK.....",
    "....KjJJJJJJJJHHHHHHHHHHHHHHHHjJJJJJJJJJJHjjjK.....",
    "....KjjJJOJJJJJJHHHHHHHHHJHHHHjJJJJJJJJHHjjjK......",
    ".....KjjJJOJJJJJHHHHHHHHJJHHHjjJJJJJJJHjjjjK.......",
    "......KjJJJOOJJJHHHHHHJJJJHHHjjJJJJJHHjjjKK........",
    "......KjjJJJJOOJJJJHHJJJjJHHHjjJJJJHjjjjK..........",
    ".......KjjJJJJJOOJJJJJJJjJHHHjjJJHHjjjKK...........",
    "........KjjHJJJJJOOJJJJJJjHHHjjHjjjjjK.............",
    ".........KjjjHJJJJJJOOJJJjHHHjjjjjjKK..............",
    "..........KjjjjJJOOOOOJJJHjHjjjjjKK................",
    "...........KKjjjJOOOOOJJJHjjHjjjK..................",
    ".............KKjjOOOOOJJJHHHHjjK...................",
    "...............KKOOOOOJJJHHHHHjjK..................",
    "................KjOOOOJOJHHHHHjjK..................",
    "................KJTOOJJOJHHHHHHjK..................",
    "...............KjJTOOJJOJHHHHHHjK..................",
    "...............KJJTOOHJOHJHHHHHHjK.................",
    "..............KjJTOOOHOJJJJHHHHHjK.................",
    "..............KJJTOOOHOJJJJHHHHHHjK................",
    ".............KjJJOOOJHOJJJJJHHHHHjjK...............",
    "............KjJJHOOJJHOJJJJJHHHHHHjjK..............",
    "...........KjHJHHOHJJJHOJHHJJHHHHHHjjK.............",
    "...........KjHHHjjHJJJHOJHHHjjHHHHHHjjK............",
    "..........KjHHjjjjHJJJJOHHHHjjjjjjHHHjjK...........",
    ".........KjjjjjjjjjHJJJJHHHjjjjjjjjjjjjjK..........",
    "........KjjjjKKKKjjHHHJJHHHjjKKjjjjjjKKK...........",
    ".........KKKK....KjjjjHHHHjjjK.KKKKKK..............",
    "..................KjjjjjjjjjK......................",
    "...................KKKKjjjjK.......................",
    ".......................KKKK........................"
  ] };
  const back = { x: 0, y: 9, rows: [
    "..........................KKKKKKKKK..........................",
    "...................KKKKKKKVVVVVVVVVKKKKKKK...................",
    "...............KKKKVVVVVVVNNNNNNNNNVVVVVVVKKKK...............",
    ".............KKVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVKK.............",
    "..........KKKVVNNNNNUUUUUUUUUUNNNNNNNNNNNNNNNNVVKKK..........",
    "........KKVVVNNNUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNVVVKK........",
    ".......KVVNNNNUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNVVK.......",
    "......KVNNNNUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNVK......",
    ".....KVNNNNUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNVK.....",
    "....KVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNVK....",
    "...KVNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNVK...",
    "..KVNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNVVK..",
    ".KVNNNNNNNUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNVVK.",
    ".KVNNNNNNNNUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNVVK.",
    "KVNNNNNNNNNNNUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVK",
    "KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK",
    "KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVK",
    "KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVNVVVVK",
    "KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVNVNNVVNVVVVVK",
    ".KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVNNVVNNNVVVVVK",
    ".KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVVVVK.",
    "..KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVNNNNNNNNNNNNVVVVVVVVVVVVVK.",
    "...KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVNNNNNNNVNVVVVVVVVVVVVK..",
    "....KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVNNVNNVVNNVVVVVVVVVVVK...",
    ".....KVNNNNNNNNNNNNNNNNVNNNNNNNNVNNVVVNNVVNNNVVVVVVVVVVVK....",
    "......KVVVVVNNNNNNNNNNNVNNNVNNVVNNNVVVVNNNNNVVVVVVVVVVKK.....",
    ".......KVVVVVNNNNNNNNNVVVNNNVVNNNNVVVVVVVVVVVVVVVVVVVK.......",
    "........KKVVVNNNNNNNNNVVVVNNNNNNNVVVVVVVVVVVVVVVVVVKK........",
    "..........KKKVVNNNNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK..........",
    ".............KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK............",
    "..............KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.............",
    "................KKKKKKKKVVVVVVVVVVVVVKKKKVVVKKK..............",
    "........................KVVVVVVVVVVVK....KKK.................",
    ".........................KVVVVVVVVVK.........................",
    "..........................KKKKVKKKK..........................",
    "..............................K.............................."
  ] };
  const right = { x: 30, y: 8, rows: [
    "..........KKK..................",
    ".......KKKVVVKK................",
    "......KVVVUUUVVK...............",
    ".....KVLLLLLLLUVKKKKKKK........",
    ".....KVLLLLLLLUUVVVVVVVK.......",
    "....KVLLLLLLLULUUUUUUNNVK......",
    "....KVULULLUULUUUUUUUUUNVK.....",
    "...KVUULLUULLLUUUUUUUUNNNVK....",
    "...KVUUUUUUUUUUUUNUUNNUNNVK....",
    "..KVUULUUUUUUUUUNNNNUNNNNNVK...",
    "..KVUULUUUUUUUUUNNNNNNNNNVK....",
    ".KVUUULLLUUUUULLUNNNNNNNNNVK...",
    ".KVUUULLLLLLLLLUUUNNNLLNNNVK...",
    ".KVUUUULLLLLLLUUUUNNLLLUNNNVK..",
    ".KVUUUUULLLLUUUUUNNNNUUNLLNNVK.",
    "KVNUUUUUUUUUUUUUUNNNNNNNUNNNVK.",
    ".KVUUUUUUUUUUUUUUNNNNNNNNNNNVVK",
    ".KVNUUUUUUUUUUNNUNNUULNNULNNVK.",
    ".KVNUUUUUUUUUUUNNNNNLLLNLLUVVK.",
    ".KVNNNUUUUUUUNUNNNNULLLULUNVK..",
    "..KVNNUUNUUNNUUNNNNNUULUUNVK...",
    "..KVNNNUUNNUUUNNNNNNNUUUNVVK...",
    "...KVNNNUUUUUNNNNNNNNNNNVUUVK..",
    "...KVNNNNNNNNNNNNNNNNNNNUUNVK..",
    "...KVVNNNNNNNNNNNNNNNNNVVVVK...",
    "....KVVNNNNNNNNNVNNNNNVVKKK....",
    ".....KVVVVVNVVVVVVVVVVVK.......",
    "......KVVVVVVVVVKVVVVVK........",
    ".......KKKVVVKKK.KKKKK.........",
    "..........KKK.................."
  ] };
  const left = { x: -2, y: 10, rows: [
    "....................KKK..........",
    ".........KKK.KKKKKKKVVVKKK.......",
    "......KKKVVVKVVVVVVVUUUVVVK......",
    ".....KVVVLLLVLLLLLLLLLLUUUVK.....",
    "....KVYYYYYYYYYYLLLLLLLLUUUVK....",
    "....KVYYYYYYYLLYLLLLLLLLLUUUVK...",
    "...KVYYYYYYYYYLULLLLLLLULUUUVK...",
    "...KVLYLYYYYLLLLLLULLUULLUUUVK...",
    "..KVLLYYLLLLYLLUULLUULLLUUUUNVK..",
    "...KVLLLLULLLUUUUULLLLLUUUUUVK...",
    "...KVLLLLLLLLLLUUUUUUUUUUUUUVK...",
    "..KVVLLLLLLLLLLYUUUUUUUUUUUUVK...",
    ".KVLLLLLLLLLLYYYLUUUUUUUUUUUNVK..",
    ".KVLLLLLLUUYYLLLLLLLLULLUUUUNVK..",
    ".KVLULLUULUULLLLLLLLLLLUUUUNNVK..",
    "KVUUUUULLLUULLLLLULLUUUUUUUNNVK..",
    ".KVUUULLLLLLUULUUNLLUUUUUUUNNVK..",
    ".KVUUULLLLUULUUNNLLUUUUUUUNUNVVK.",
    "..KVULLLLLLLULUUUULNUNUUNNUNNNVK.",
    "...KVULULLUULUUUUUUNUUNNUUUNNNVVK",
    "..KVNULLUULLLUUUUULLNNNNNNNNNNVK.",
    "...KVUUUUUUUUUNUUULUUNNNNNNNNVVK.",
    "...KVNUUUUUUUNNNNUUNNNNNNNNNNVK..",
    "....KVUUUUUUUNNNNNNNNNNNNNNVVK...",
    ".....KVVUUUUUNNNNNNNNVVVVVVVK....",
    "......KVVVVVVVVNNNNNVVVVVVKK.....",
    ".......KKVVVKVVVVVVVVKKKKK.......",
    ".........KKK.KKVVVVVK............",
    "...............KKKKK............."
  ] };
  const crown = { x: 10, y: -1, rows: [
    "...................VVV....................",
    "................VVVLLLVV..................",
    "..........VVV..VYYYYYYYLVV.VVV............",
    ".......VVVLLLVVLYYYYYYYLLUVUUUVVV.........",
    "......VLYYYYYLLYYYYYYYLYLLLLLLUUUV........",
    ".....VLYYYYYYYLLYLYYLLYLLLLLLLLUUUV.......",
    "....VLYYYYYYYYYLYYLLYYYLLLLLLLLLUUUV......",
    "....VLYYYYYYYLYLLLLLLLULLLLLLLULUUUV......",
    "....VLYYLYYLLYYLLLLLLLULLULLUULLUUUVV.....",
    "...VLLLYYLLYYYLLLLLLLLULLLUUULLLLLLLNV....",
    "...VLLLLYYYYYYLLYYLLLLUULLLULLLLLLLLUUV...",
    "..VLLLLLLLYYYLLYYYYYYYUUUUUULLLLLLLULUNV..",
    "..VLLLLLLLLLLLLYLYYYYYLUUUUUULULLUULUUUV..",
    ".VLLLLLLLUULLLLLUYYYYLLLUUUUULLUULLLUUUNV.",
    ".VLLLLLLLLYLLYLLYYYLLLLLLLLLUUUUUUUUUUUV..",
    ".VLLLLLLLLUULLLLLLLLLLLLLLYYLUUUUUUUUUNV..",
    ".VLLLLLLLULUUULULLLLLUUYYLYLLUUUUUUUUNNV..",
    ".VULULLUULUUULLLLLLLULULLLLULUUUUUUUNUNVV.",
    "VUULLUULLLUUUULULLUULUUULLULUNLLUUNNUNNNV.",
    ".VUUUULLLUULUULLUULLLUUULLLUUULLNLLUUNNNVV",
    ".VUUUUULLLLULUUUUUUUUUUUUUUUUUUUULNNNNNNV.",
    "..VUUUUUUUUULUUUUUUUUUUUUUUUUUNUUNNNNNNVV.",
    "...VUUUUUULUULUUUUUUUUUNNUUUUNUNNNNNNNNV..",
    "....VUULLUULLLULLUULLLUULNUNNUNNNNNNNVV...",
    ".....VUUUUUUUUUULLLUUULLUNNUUUNNNNVVVV....",
    ".....VNUUUUUUUUUULLULLUUNNNNNNNNNVVV......",
    "......VUUUUUUUUUNUUUUUNNNNNNNNNNVV........",
    ".......VVUUUUUNNNNUNNUNNNNNNNNNNV.........",
    "........VVVVVVNNNNNNNNNNNNNNNNVV..........",
    "..........VVVVVNNNNNNNNNNNVVVVV...........",
    "..............VVNNNNNNNNNVVVV.............",
    "...............VVVVVNVVVVV................",
    "................VVVVVVVVV.................",
    "...................VVV...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wind=t*Math.PI/36;
    paint(trunk);
    paint(back,0,-3);
    paint(right,Math.round(Math.sin(wind-.8)),Math.round(.6*Math.cos(wind-.8)));
    paint(left,Math.round(Math.sin(wind+.65)),Math.round(.7*Math.cos(wind)));
    bend(crown,(j,y)=>Math.sin(wind)*(30-y)*.075,Math.round(.65*Math.cos(2*wind)));
    return canvas;
  };
})();
return broadleaf_iso;
},
function(){
const bush_iso = (() => {
  // 茂み　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#ccfa63", V: "#0e3f30", N: "#117143",
    U: "#2cab4b", L: "#89d83c"
  };
  const base = { x: 0, y: 16, rows: [
    "......................KKKKKKKKKKKKKKK......................",
    "................KKKKKKVVVVVVVVVVVVVVVKKKKKK................",
    "............KKKKVVVVVVUUUUUUUUUUUUUUUVVVVVVKKKK............",
    "..........KKVVVVULLLLLLLLLLLLLLUUUUUUUUUUNNVVVVKK..........",
    "........KKVVULLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNNNNVVKK........",
    "......KKVVULLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUNNNNNVVKK......",
    ".....KVVULLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNVVK.....",
    "....KVULLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUNNNNNNNNVK....",
    "...KVULLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNNNNNNNVK...",
    "..KVUULLNNLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNNNNNNNNVK..",
    ".KVUUNUUUUNNLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNUUUUNNNNNVVK.",
    "KVUUUUUUUUNNNLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUNNNUUUUUUNNNVVVK",
    "KVUUUUUUUUNNNNNNLLLLLLLLLUUUUUUUUUUUUUUUNNNNNNNNUUUUUNNVVVK",
    "KVVUUUUUNNNNUUUNNNNUUUUUUUUUUUUUUUUUUUNUUUUNNNNUNUUUUNNNVVK",
    "KVNUUUNNNNNNUUUUUNNNUUUUUUUUUUUUUUUUUNUUUUUNNNNNNNNUUNNNVVK",
    "KVNNNNNNNNVNNUUUUUNNNUUUUUUUUUUUUUNNNUUUUUUNNNVNNNNNNNNNVVK",
    "KVVNNNNNNNVNUNUUUUUNNUUUUUUUUUUNNNNNUUUUUUUNNNVVNNNNNNNVVK.",
    "KVVVVNNVVVVNNUNNUUUNNNUUUNNNUUUNNNNNUUUUUNNNNNNVVVVNNVVVVK.",
    ".KVVVVVVVNNVNNUUNUUNNNNNNUUUUUUUNNNNUUUUNNNNNVNVVVVVVVVVK..",
    "..KVVVNNNNNVNNNNUNNNNNVNNUUUUUUUNNNNUUNNNNNNNVVVVVVVVVKK...",
    "...KKKVVNNNNVNNNNNNNNNVNNUUUUUNNNNNNNNNNNNNNVVVVVVVVVK.....",
    "......KKVVNNVVNNNNNNNVVNNNUUNNNNNNNVNNNNNNNVVVVVVVVKK......",
    "........KKVVVVVVVNNNVVNNVNNNNNNNNNVVVNNNNVVVVVVVVKK........",
    "..........KKVVVVVVVVVVVVVNNNNNNNVVVVVVVVVVVVVVVKK..........",
    "............KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK............",
    "...............KKKKKKKVVVVVVVVVVVVVVVVVVKKK................",
    "......................KKKKVVVVVKKKKKKKKK...................",
    "..........................KKKKK............................"
  ] };
  const back = { x: 7, y: -2, rows: [
    ".....................KKK.......................",
    "..................KKKVVVKKK....................",
    ".................KVVVLLLVVVKK..................",
    ".............KKKKVLLLYLLLLLVVKKKKKKK...........",
    "............KVVVVLYYYYYYYLLLLVVVVVVVK..........",
    "...........KVLLLLYLLYYYYYYYLLLNUUUUUVK.........",
    ".......KKKKVYYYYLLLYLYYYYYYLLLULLLUUUVK........",
    "......KVVVVLYYYYYLLLYLLYYYYYLLLLLLLUUUVK.......",
    ".....KVUUUULLYYYYYLLLYYLYYYLLLLLLLLUUUNVKKK....",
    "....KVULLLULYLYYYYYLLLLYLLLLLLULLLUUUUNNVVVK...",
    "...KVULLLLULLYLLYYYLLLLLLYYYYLLLUUUUUUNLUUUVK..",
    "..KVNUUULLLULLYYLYYLLLLLYYYYYLLLLUUUUUNLLLUUVK.",
    "..KVNULLULLULLLYYLLLLLUYYYYYYLLLUUUUUUNLLLUUNVK",
    "..KVNUULLUULULLLLLLLLLLYYYYYLLLLULLLLUULLUUUNVK",
    ".KVUNULLLLLUUULLLLLLLUYYYYYLLLLULLLLLUUUUUUUNVK",
    ".KVUNYYYYLLLUYYYYYYLLLYYYYLLLLLULLLLLUUUNUUUNVK",
    ".KVULYYYYYYLLYLYYYYYYLLYLLLLLLUULLLLLUUUNUUNVK.",
    ".KVULLLYYYYYLLYLYYYYYLLLULLLLLULLLLUUUUUNUNNVK.",
    "KVNUULYLYYYYULYYLLYYYLLLLUUULUULLLUUUUUNNNNVVVK",
    ".KVUULLLLLYYULLLYYLYULLLLLLUUULLUUUUUUUNNNVVVK.",
    ".KVNUULLLLLLUULLLLLLUUULLLLLUULLLLUUUUNNNVVVVK.",
    ".KVNNUULLLLLLUULLLLLUULULLLLLLLLLLUUUUUUNNVVVK.",
    ".KVNNNUUULLLLUUUULLLNUUUUULLLLLLLLUUUUUUNNVVVK.",
    "..KVNNNNUUUUUUUUUUUUNNUUUUULLLLLUUUUUUUUNNNVK..",
    "...KVNNNNNNNNNNNNNUUUNNUUUULLLUUUUUUUUUNNNVVK..",
    "...KVNNNNNNNNNNNNNNNNNNNNNUUUUUUUUNUUUNNNNVVK..",
    "....KVNNNNNNNNNNNNNNNNNNNNNUUUUUUUVNNNNNNVVK...",
    ".....KVNNNNNNNNNNNNNNNNNNNNNNUUNNNVNNNNNVVVK...",
    "......KVVNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVK....",
    ".......KKVVNNNNNNNNNNNNNNNVVVVVVVVVVVVVVKK.....",
    ".........KKVVVVVVVVVVVVVVVVVVVVVVVVVVVKK.......",
    "...........KKVVVVVVVVVVVVVVVVVVVVVKKKK.........",
    ".............KKKVVVVVVVVVVVVVVVKKK.............",
    "................KKKKKKKVKKKKKKK................",
    ".......................K......................."
  ] };
  const left = { x: 0, y: 9, rows: [
    "...KK........................",
    "..KVVKKK.....................",
    ".KVNNVVVKK...................",
    ".KVNLNNNVVK..................",
    ".KVNLYLNNNVK....KKKKKK.......",
    "..KVNLYYLNNVK.KKVVVVVVK......",
    "..KVNLLLYLNVKKVVUUUUUUVK.....",
    "..KVNLLLYLNNVVULLLLLLUUVK....",
    "..KVNNLLLLLNLLLLLLLLLUUUVK...",
    ".KVUYNNNLLLNNLLLLLLLUUUUVK...",
    ".KVLLLNNNLLLNLLLLLUUUUUNVK...",
    ".KVULYLYNNNLNLLLLUUUUUUNVK...",
    ".KVULLLLLNNNNUUUUUUUUUNNNVK..",
    ".KVUULLLLLLNUUUUUULLLUUUNNVK.",
    ".KVUUULLLLULLLLUULLLLLLLUUVK.",
    "KVULLLUULLLLLLLUUNULLLLLUUUVK",
    "KVULLLLULLLLLLLUUULULLLLUUUVK",
    "KVNULLLLLLLLLUUUUNUUUULUUUUVK",
    "KVNUUULULLLUUUUUUNUUUUUUUUNVK",
    "KVNUULUUUNNUUUUUNUNNUUUUUNNVK",
    ".KVNUUUUUUNNUUUNNUNNNNNNNNVK.",
    ".KVNNNNUUUUNNNNNUUNNNNNNVVVK.",
    "..KVNVNNNUUNNNUUUNNNVNVVVVK..",
    "...KVVNNUNUNNNUUNNNNVVVVVK...",
    "....KVVNNNNNNVNNNNNVVVVVK....",
    "....KVVVNNNNNVNNNNVVVVVK.....",
    ".....KVVVVVVVVVVVVVVVVK......",
    "......KVVVVVVVVVVVVKKK.......",
    ".......KKVVVKKVVKKK..........",
    ".........KKK..KK............."
  ] };
  const right = { x: 33, y: 6, rows: [
    "......................K....",
    "....................KKVK...",
    "..................KKVVNVK..",
    "......KKKK......KKVVNLNVK..",
    ".....KVVVVKK...KVVNLLLNVK..",
    "....KVLLUUVVKKKVNLLLULNVK..",
    "...KVLLLLLUUVVVVLLLULNNVK..",
    "..KVNLLLLLLUUUUNLLLULNNVK..",
    "..KVNUULLLLUULLLLLULNNVK...",
    "..KVNULULLLLUULLLUNNNUUVK..",
    "...KVNULUULLUUNNNNNLLUUUVK.",
    "..KVUNUUULUUUNNNNNLLLUUUVK.",
    "..KVLLNUUUUUUUNULLLLUUUNVK.",
    ".KVULLNNNUUUUNNULLLUUUUNVK.",
    ".KVULLLLNNNNNNUUUUUUUUNNVK.",
    ".KVULLLLLUUNNUUULLLUUUNNVK.",
    ".KVUULLLLLLUUULLLLLLUUUNVK.",
    "KVNUUUUULLLLUULLLLLLUUUVVVK",
    ".KVUUUUUUULLLUUNNNUUUUUVVK.",
    ".KVNUUNUUUUUUUUUUNNUUUNVVK.",
    ".KVNNUNNUNNUUUUUUNNVUUNVVK.",
    ".KVNNNUUUUUNNUNUNNNVNNVVVK.",
    "..KVNUUUUUNNNNUNNNNVNVVVK..",
    "..KVUUUUUNNNNNNNNNNVVVVVK..",
    "..KVNNUNNNNNVNNNNNVVVVVK...",
    "..KVNNNNNNNVVNNNNVVVVVK....",
    "..KVVNNNNVVVNNNVVVVVVK.....",
    "...KVVVVVVVVVVVVVVVKK......",
    "....KVVVVVVVVVVVVKK........",
    ".....KKKKKKKKKKKK.........."
  ] };
  const front = { x: 15, y: 14, rows: [
    ".............VVV..................",
    "............VLLLVV................",
    "...........VYYYLLLVV..VVVVVVV.....",
    "..........VLYYYYYLLLVVLLLLLLLV....",
    ".........VULLYYYYYLLLLYYYYYLLLV...",
    ".....VV..VULYLYYYYYLLUYYYYYLLLV...",
    "...VVUUVVLULLYLLYYYLLLYYYYYLLLUV..",
    "..VLLLUUULUULLYYLYYLLLUYYYLLLLUV..",
    ".VULLLLLUUUULLLLYLLLLLUYLLLLLLUV..",
    "VNUULLLLLUUUULLLLLLLLLULYLLLLUUV..",
    "VNULULLLLLULYYYYLLLLLUULLLLLLUV...",
    "VNUULUULLLYYYYYYLLULUULLLLLLUUV...",
    "VNUUULLULLYYYYYULLULLLLLLUUUUNVV..",
    ".VNUUUULUYYYYYLULLULLLLLLUUUNNNV..",
    ".VNNUUUUUYYYLLLLULLLULLLLUUUUUNNV.",
    ".VNNNNUUULLLLLLUUUUNLNLLUULNUUNNVV",
    ".VNNNNNUULLLULLNLUNUNULUULUNUUNNNV",
    ".VNNNNNNLLUUULLLLLLUUNNUNNNUNNNNVV",
    ".VVNNNNNULUUNNULLLLLUUUUNNNNNNNNVV",
    ".VVVNNNNNUNNUNNULLLUUUUUNNVNNNNVV.",
    "..VVVNNVNNNUUNNUUULUUUUNNNVNNNVVV.",
    "...VNVVVNNUNUNNNUUUUUUNNNNNNVVVV..",
    "....VNNVVNNNNNNNUUVNNNNNNVVVVVV...",
    ".....VVNVVNNNNNVNUVNNNNNVVVVV.....",
    ".......VVVVVVVVVNNNVNNVVVV........",
    ".........VVVVVVVVVVVVVVVV.........",
    "............VVVVVVVVVVV..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a=t*Math.PI/28;
    paint(base);
    bend(back,(j,y)=>(28-y)*Math.sin(a)/17);
    turn(left,19,30,.09*Math.sin(a+.9)*180/Math.PI,0,0,true);
    turn(right,39,30,.095*Math.sin(a-1.15)*180/Math.PI,0,0,true);
    paint(front,Math.round(.65*Math.sin(a-.35)));
    return canvas;
  };
})();
return bush_iso;
},
function(){
const grass_iso = (() => {
  // 草むら　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d9fb63", V: "#113c2a", N: "#20773a",
    U: "#4cb93f", L: "#9fe639"
  };
  const far = { x: 6, y: 3, rows: [
    ".......................................K.............",
    "......................................KVK............",
    ".....................................KVUVK...........",
    "....................................KVUVK............",
    "...................................KVUUNVK...........",
    "..................................KVUUNVK............",
    ".................................KVVUUNVK............",
    "................................KVUUUNNVK............",
    "...............................KVUUUNNVK.............",
    "...............................KVUUUNNVK..........K..",
    "..K...........................KVUUUNNVK..........KVK.",
    ".KVK.........................KVUUUUUNNVK.......KKVUVK",
    "KVUVK.......................KVUUUUUNNVK.......KVVUVK.",
    ".KVUVK......................KVUUUUUNNVK......KVNUNVK.",
    "KVNUNVKK...................KVUUUUUNNVK......KVVNUNVK.",
    ".KVNUNVVK.................KVUUUUUUNNNVK....KVNNUNNVK.",
    ".KVNNUNNVK...............KVUUUUUUNNNVK....KVNNUNNVK..",
    "..KVNNUNNVK..............KVUUUUUUNNNVK...KVVNNUNNVK..",
    "..KVNNUNNVVK............KVUUUUUUNNNVK...KVNNNNUNNVK..",
    "..KVNNUNNNNVK...........KVUUUUUUNNNVK..KVNNNNUNNVK...",
    "...KVNNUNNNNVK..........KVUUUUUUNNNVK.KVNNNNUNNVK....",
    "...KVNNUNNNNVVK........KVUUUUUUNNNVK.KVNNNNNUNNNVK...",
    "...KVNNNUNNNNNVK......KVVUUUUUUNNNVKKVNNNNNUNNNVK....",
    "....KVNNNUNNNNNVK....KVUUUUUUUNNNNVKVNNNNNUNNNVK.....",
    "....KVNNNUNNNNNVK....KVUUUUUUUNNNNVKVNNNNNUNNNVK.....",
    ".....KVNNNUNNNNNVK...KVUUUUUUUNNNNVVNNNNNUNNNVK......",
    "......KVNNNUNNNNNVK.KVUUUUUUUNNNNVVNNNNNUNNNVK.......",
    "......KVNNNUNNNNNVVKKVUUUUUUUNNNVNNNNNNUNNNNVK.......",
    "......KVNNNNUNNNNNNVKVUUUUUUNNNNVNNNNNNUNNNNVK.......",
    ".......KVNNNNUNNNNNNVVNNNNNVVVVVNNNNNNUNNNNVK........",
    ".......KVNNNNUNNNNNNVVNNNNNVVVVNNNNNNUNNNNVK.........",
    "........KVNNNNUNNNNNNVNNNNNVVVVNNNNNNNNNNNVK.........",
    "........KVNNNNNNNNVVVVVVVVVVVVVVNNNNVVVVVVK..........",
    ".........KVVNNNVVVVVVVVVVVVVVVVVVVNVVVVVKK...........",
    "..........KVNNVVVVVVVVVVVVVVVVVVVVVVVVVVK............",
    ".........KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.............",
    ".......KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK...........",
    "......KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK.........",
    ".......KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK........",
    ".......KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.........",
    "........KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.........",
    "........KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK..........",
    ".........KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK..........",
    "..........KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK...........",
    "............KKKKVVVVVVVVVVVVVVVVVVVVVVKKK............",
    "................KKKVVVVVVVVVVVVVVKKKKK...............",
    "...................KKKKVVVVKKKKKK....................",
    ".......................KKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a=t*Math.PI/24;
    paint(far);
    // 葉の中央の折り目を基準に両面を塗り分ける
    function leaf(x,y,m,u,v,w,s,drift,base=47){
      dot(Math.round(u+drift*(base-v)),v-1,"V");
      for(let j=y;j>=v;j--){
        const h=(j-v)/(y-v);
        const p=x*h*h+2*m*h*(1-h)+u*(1-h)**2+drift*(base-j);
        const mid=Math.round(p);
        const width=w*(.85*Math.sin(2.62*h)+.12*h);
        const low=Math.round(p-width)-mid, high=Math.round(p+width)-mid;
        const ridge=Math.round((m>x?1:-1)*width*.23);
        for(let i=low-1;i<=high+1;i++){
          const band=i===ridge&&h<.67?3:i<ridge?2:1;
          const value=band-(h>.62+(i-ridge)*.022?1:0)-(h>.85?1:0);
          dot(mid+i,j,i<low||i>high?"V":s[Math.max(0,value)]);
        }
      }
    }
    const l=Math.sin(a+.7)*.062, c=Math.sin(a)*.102;
    const r=Math.sin(a-.75)*.062, f=Math.sin(a-1)*.067;
    leaf(23,46,19,2,9,6,"VNUL",l);
    leaf(18,46,12,0,28,5,"VNUU",l);
    leaf(33,47,31,39,14,4,"VNUU",c);
    leaf(28,48,34,20,0,7,"VULY",c);
    leaf(35,48,41,53,8,6,"VNUL",r);
    leaf(39,47,50,59,29,5,"VNUL",r);
    leaf(32,49,39,44,29,4,"VNUL",f,49);
    leaf(26,50,14,10,40,4,"VNUU",f,49);
    leaf(29,51,24,17,27,5,"VNUL",f,49);
    leaf(30,51,33,36,37,3,"VNUL",f,49);
    return canvas;
  };
})();
return grass_iso;
},
function(){
const rock_iso = (() => {
  // 岩　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#2b304e", B: "#525d79", S: "#7186a1",
    A: "#98b0c2", C: "#bccedc", W: "#f5fbff"
  };
  const stone = { x: -1, y: -1, rows: [
    ".............................KKKKKKKKKK.........................",
    "...........................KKDCCCCCCCCAKK.......................",
    ".........................KKDCCCCCCCCCCCCAKK.....................",
    ".......................KKDCCCWWWWWWWWCCCCCAKK...................",
    ".....................KKDCCCWWWWWWWWCCCCCCCCCAKK.................",
    "...................KKDCCCWWWWWWWCCCCCCCCCCCCCCAKK...............",
    ".................KKDCCCWWWWWCCCCCCCCCCCCCCCCCCCCAKK.............",
    "...............KKDCCCWWWWCCCCCCCCCCCCCCCCCCCCCCCCAAK............",
    "..............KDCCCWWWWCCCCCCCCCCCCCCCCCCCCCCCCAASAAK...........",
    ".............KDCCWWWWWCCCCCCCCCCCCCCCCCCCCCCAAASSSSADK..........",
    "............KDACWWWWWCCCCCCCCCCCCBCCCCCCCAAAAASSSSSSAK..........",
    "............KDCCCCCCCCCCCCCCCCCCCBCCCCAAAAAAASSSSSSSSAK.........",
    "...........KDCCCCCCCCCCCCCCCCCCCCBCCAAAAAACSSSSSSSSSSSAK........",
    "..........KDCCCCCCCCCCCCCCCCCCCCBCCAAAAAAACSSSSSSSSSDSSDK.......",
    ".........KDACCCCCCCCCCCCCCCCWCCCBAAAAAAAAASSSSSSSSSDSASSDK......",
    "........KDACCCCCCCCCCCCCCCCWCCCBBAAAAAASSSSSSSSSSBDSASSSSDK.....",
    "........KDCCCCCCCCCCCCCCCCCWBDBAAAAAAASSSSSSSSSBBBDSASSSSDK.....",
    ".......KDAAACCCCCBCCCCCCCCWBDCCCAAAAAASSSSSSSSBBBDBASSSSSBDK....",
    "......KDAAAAAACCCCBCCCCAWWADCAAAAAAAASSSSSSSSBBBDBABSSSSSSBDK...",
    "......KDAAAAAAAAACBCAAAWAABCAAAAAAAAASSSSSSBBBBBDBABSSSSSSBDK...",
    ".....KDDAAAAAAAAAAABBAAABBDAAAAAAAAASSSSSSBBBBBBDBABBSSSSSBDK...",
    ".....KDAAAAAAAAAAAAAABBBADAAAAAAAAASSSSSSBBBBBBBBABBBSSSSSBDDK..",
    "....KDDAAAAAACCCCAAAAABDDAAAAAAAAASSAASSBBBBBBBBBABBDSSSSSSDDK..",
    "....KDAAACCCCCCCCCCCAABDAAAAAAAASSAAASSBBBBBBBBBBDBDDBSSSSSSDK..",
    "...KDACCCCCCCCCCCCCCCCBDAAAAAASAAAAAASSBBBBBBBBBDBDDDSSSSSSSDK..",
    "...KDACCCCCCWCCCCCCAAABDAAAASAAAAAAASSSBBBBBBBBDBBDDDSSSSSSSDDK.",
    "...KAACCCCCCACCAAAAAABADCAASAAAAAAAASSBBBBBBBBDBBDDDSSSSSSSSDDK.",
    "..KDSACCCCCAAAAAAAAABADCAASAAAAAAAASSSBBBBBBBDBBDDDDSSSSSSSSSDK.",
    "..KSSAAAAAAAAAAAAABBADCAASAAAAAAAAASSSBBBBBBBBBDDDDSSSSSSSSSSDK.",
    ".KDSSSAAAAAAAAAAABADDCASSSAAAAACAASSSBBBBBBBBBBBDDDDSSSSBSSSSDK.",
    ".KSSSSAAAAAAABBBBADACASSSAAAAACWAASSSBBBBBBBBBBBBDDDDSSSDBBSSDDK",
    "KDBSSSSAABBBBAAADDACASSSAAAAAAAASSSSBBBBBBBBBBBBBDDDDDSDDDDDDDDK",
    "KDBSSSSSSBBBBBDDACCSSSSAAAAAAAAASSSSBBBBBBBBBBBBBBDDDDDDDDDDDDDK",
    "KDBBSSSSSSBBBBCCCSSSSSSAAAAAAAAASSSSBBBBBBBBBBBBBBBDDDDDDDDDDDK.",
    "KDBBBSSSAABBBBBBBBBBSSSSAAAAAAASSSSSBBBBBBBBBBBBBBDDDDDDDDDDDK..",
    ".KBBBSSSSSSBBBBBBBBBASSSAAAAAAASSSSSBBBBBBBBBBBBBDDDDDDDDDDDDK..",
    ".KBBBBSSSSSBBBBBBBAABSSSAAAAAASSSSSBBBBBBBBBBBBBDDDDDDDDDDDDK...",
    ".KDBBBBSSSSBBBAAAABBBBSSSSSSSSSSSSSBBBBBBBSBBBBDDDDDDDBDDDDK....",
    ".KDDDBBBBSSSBBBBBBBBBBBSSSSSSSSSSSSBBBBBSSBDBBBBBBBBBDDDDDK.....",
    "..KDDDDBBBBSBBBBBBBBBBBSSSSSSSSSSBBBBBSSBDDBBBBBBBBDDDDDDK......",
    "...KKDDDDBBBBSBBBBBBBBBBSSSSSSSBBDDDDDDDDBBBBBBBBDDDDDDKK.......",
    ".....KDDDDDDDDBBSBBBBBBBSSDBDDDDDDDDDDDBBBBBBBDDDDDDDKK.........",
    "......KDDDDDDDDDDDBBBBBDDBBDDDDDDDDDDBBBBBBBDDDDDDDKK...........",
    ".......KKDDDDDDDDDDDDDBBBDDDDDDDDDDDDBBBBDDDDDDDDKK.............",
    ".........KDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDDDDDDDDKK...............",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.................",
    "............KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...................",
    "..............KKKKDDDDDDDDDDDDDDDDDDDDDKKKK.....................",
    "..................KKKKDDDDDDDDDDDDDKKKK.........................",
    "......................KKKKDDDDKKKKK.............................",
    "..........................KKKK.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(stone);
    const first=pulse(t,9,14,15,22), second=pulse(t,38,42,43,49);
    if(first)star(30,29,Math.round(first*3),first>.6?"W":"C");
    if(second)star(11,24,Math.round(second*2),"W");
    return canvas;
  };
})();
return rock_iso;
},
function(){
const stump_iso = (() => {
  // 切り株　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#fff6b3", O: "#c56328", H: "#692a22",
    T: "#e89944", F: "#fffad6", I: "#ffda88", J: "#9a4323",
    j: "#482333"
  };
  const wood = { x: -1, y: -1, rows: [
    "..........................KKKKKKKKKKK..........................",
    ".....................KKKKKTTTTTTTTTTTKKKKK.....................",
    "..................KKKTTTTTTTTTTTTTTTTTTJTTKKK..................",
    "................KKTTTTTTTYYYYYYYYYYYYYTJTTOOOKK................",
    "..............KKTTTTTIIYYYYYYYYYYYYYYYYJIITTOOOKK..............",
    ".............KTTTTTIIYYYYYYYYYYYYYYYYYJYYYYITTOOOK.............",
    "............KTTTTIIYYYYYYYYYYYYYYYYYYYJYYYYYYITTOOK............",
    "...........KTTTTIYYYYYYYYYYYIIIIIIIIIJIIIIIIIIITTOOK...........",
    "..........KTTTTIYYYYYYYYYYIIIIIIIIIIJIIIIIIIIIIITTOOK..........",
    "..........KTTTIYYYYYYYYIIIIIIIIIIIIJIIIIIIIIIIIIITTOK..........",
    ".........KTTTIYYYYYYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOK.........",
    ".........KTTTYYYYYYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOK.........",
    ".........KTTTIYYYYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOK.........",
    ".........KHHHHHYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOK.........",
    ".........KTTTIIHHIIIIIIIIIIIIIIIIIIIIIIIIIIJJIIIIITOOK.........",
    ".........KJTTTIIIHHIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJJJJK.........",
    ".........KHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTOOHK.........",
    ".........KHJTOTTIIIIIIIOOIIIIIIIIIIIIIIIIIIIIIITTOOJHK.........",
    ".........KHHJOOTTIIIIOOIIIIIIIIIIIIIIIIIIIIIIITTOOJHHK.........",
    ".........KHOHJOOOTTOOIIIIIIIIIIIIIIIIIIIIIIITTOOOJHHHK.........",
    ".........KHOOHJJOOOTTIIIIIIIIIIIIIIIIIIIIITTOOOJJHJHHK.........",
    ".........KjOOOHHJJOOOTTOTIIIIIIIIIIIIITTTTOOOJJHHHJHHK.........",
    ".........KjOOOOHHHJJJOOOOOTTTTTTTTTTTOOOOOJJJHHHHHJHHK.........",
    "........KjjOOOOOjHHHJJJJOJOOOOOOOOOOOJJJJJJHHHJJHHJHHjK........",
    "........KjjOOOOOjOJHHHHHJJJJJJJJJJJJJJJHHHHHJJJJHHJHHjK........",
    "........KjjOOOOOjJJOOTHHHHHHHHHHHHHHHHHHHjJJJJJJHHJHHjK........",
    "........KjjOOOTOjJJOOTOOOOHHHHHHHHHHHHjjjjJJJJJJHHJHHjK........",
    "........KjOOOOTOjJJOOTOOTOOHJJOOOHHHHOjjjjOJJJjJHHJHHjK........",
    "........KjOOOOTOjJJOOTOOTOHJJJOOOHHHHJjjjjOJJJjJHHJHHjK........",
    "........KjOOOOTjJJJOOTOOTOHJJJOOOHHHOJjjjjOJJJjJHHJHHjK........",
    "........KjOOOTOjJJJOOTOOTOHJJJOOOHHHOJjjjJOJJJjJHHJHHjK........",
    "........KjOOOTOjJJJOTOTTTOHJJJOOOHHOJJjjjJOJJJjJHHJHHjK........",
    "........KjOOOTOjJJJOTTJJTOHJJJOOOHHOJJjjjJOJJJjJHHJHHjK........",
    ".......KjjOOOTOjJJJOHJJJTHHJJJOJOHHOJJjjjJOJJjJJHHJjHjK........",
    ".......KjjOOTOjJJJJOTJHJTHHJJJOJOHHOOJjjjJOJJjJJHHJjHHjK.......",
    ".......KjOOOTOjJJJJHTJJJHHJHJJOOJHHOOJjjjJJOJjJJHHHjHHjK.......",
    "......KjjOOTOjJJJJJHTJJTHOJHJJOOJHHHOJjjjJJOJjJHHHHJjHHjK......",
    "......KjOOOOjJJJJJJHHTTHHOJHJJOTJHHHOJjjjjJJOjJHHHHHjHHjK......",
    ".....KjjOOOOjJJJJJOTHHHHOOJHJJOTJOHHOOJjjjJJOJjHHHHHjHHHjK.....",
    "....KjjOOOOjJJJJJJOTOHHOOOJHJJOTJOOHOOJjjjjJJOjHHHHHHjHHHK.....",
    "...KjjjOOOOjJJJJJOTjOOOOOOJHJJOJOOOOOOJjjjjjJOHjHHHHHJjHHjKK...",
    "..KjjjOOOOjJJJJJJOTjOOOOOOHJJOOJOOOOOOJJjjjjjHHjHHHHHHjHHHjjK..",
    ".KjjjjOOJJJJJJJJOOjOOOOOOJHJJOOTOOHOOOOJjjjjjHHHjHHHHHHjJHjjjK.",
    ".KjjjOHJJjJJJJJHHOjOOOOJJHJJOOTOOOHOOOOJjjjjjjHjjHHHHHHHHJHjjjK",
    ".KjjHHJJJJJHHHHHHjHOOJJJJHJJOOTOOOHOOOOJJjjjjjjjjjjjHHHHHHJjjjK",
    "KjjHHHJJJHHHHHHjjjHHHHJJHJJOOTOOOOHOOOJJHjjHjjjjjjjjjjjjHHHjjjK",
    "KjjjjJJHHHHHHHjjjjjjHHHJJHJOOOOOOOHOOJHHHHjjjjjjjjjjjjjjjjjjjK.",
    ".KKjjjjjHHHjjjjjjjjjjHHHHHOOOOOOOOHOHHHHjjjjjjjKKKjjjjjjjjjjjK.",
    "...KKjjjjjjjjjjKKKjjjjjHHHHOOOOOOHOHHHHHjjjjjKK...KKKKKKKKKKK..",
    ".....KKjjjjKKKK...KKjjjjjHHHHOOOOHHHHHHjjjjKK..................",
    ".......KKKK.........KKjjjjHHHHHOHHHHHHHjjKK....................",
    "......................KKjjjjHHHHHHHHHHjjjK.....................",
    "........................KjjjjjjjjjjjjjjjK......................",
    ".........................KKjjjjjjjjjjjjK.......................",
    "...........................KKKKKKKKKKKK........................"
  ] };
  const cut = { x: 15, y: 4, rows: [
    "............TTTTT.............",
    ".......TTTTTT...TTTTTT.......O",
    "....TTTT....TTTTT....TTTT.OOO.",
    "..TTT...TTTTTTTTTTTTT...OOT...",
    ".TTTIIITT...TTT.....TTT..TTT..",
    "TTII.TT.TTTTTTTTTTT...TT..TTT.",
    "TTO.TT.TTT..TTT..TTT...TT..TT.",
    "TTO.TT.TTT.TTTTT.TTT...TT..TT.",
    "OO..OO.OOO..OOO..OOO...OT..OO.",
    "OOO..OO.OOOOOOOOOOO...OOT.OOO.",
    ".OOO..OOO...OOO.....OOTT.OOO..",
    "..OOO...OOOOOOOOOOOOTT..OOO...",
    "....OOOO....OOOOO....OOOO.....",
    "...HHHHOOOOOO...OOOOOO........",
    ".HH.........OOOOO............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(wood);
    paint(cut);
    if(t>=8&&t<=45){
      const angle=(t-8)*Math.PI/37;
      for(let i=0;i<6;i++){
        const u=angle+.065*i;
        const x=Math.round(30-17*Math.cos(u));
        const y=Math.round(11+8*Math.sin(u));
        line(i<2?"Y":"F",x,y,x+1,y);
      }
    }
    return canvas;
  };
})();
return stump_iso;
},
function(){
const log_iso = (() => {
  // 丸太　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#cd6c2c", H: "#6b311e", T: "#eba04f",
    F: "#fff5c2", I: "#ffda8f", J: "#9c4b25", j: "#482125"
  };
  const bark = { x: -2, y: 0, rows: [
    "...............KKKKKKKKKK.......................................",
    ".............KKTTTTTTTTTTKK.....................................",
    "...........KKTTTTTTTTTTHHHHKK...................................",
    "..........KTTTTTTTTTTTTTTHHHHKK.................................",
    ".........KTTTTTTTTTTTTTTTTTHHHHKK...............................",
    "........KOOTTTTTTTTTTTTTTTTTTHHHHKK.............................",
    ".......KOOOTTTTTTTTTTTTTTTTTTTTHHHHKK...........................",
    "......KOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK.........................",
    ".....KOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK.......................",
    "....KOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK.....................",
    "....KOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK...................",
    "...KOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK.................",
    "...KOOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK...............",
    "..KJJOOOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK.............",
    "..KJJOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK...........",
    ".KJJJOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTHHHHKK.........",
    ".KJJJJOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTHHHHHHHHHHHKK.......",
    ".KJJJJJJOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTTHHHHHHHHHHHHHHHK......",
    "KHHJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTHHHHHHHHHHHHHHHHHHK.....",
    "KHHJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOTTTTHHHHHHHHHHHHHHHHHHHHK....",
    "KHHJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOTHHHHHHHHHHHHHHHHHHHHHHK...",
    "KHHHJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHK...",
    "KHHHHHJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "KHHHHHHHJJJJJJJJJJJJOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "KHHHHHHHHHJJJJJJJJJJJJOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHJJJJJJJJJJJJOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHHHJJJJJJJJJJJJOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHHHHHHHHHHHHHJJJJJJJJJJJJOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KHHHHHHHHHHHHHHHHJJJJJJJJJJJJOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KjHHHHHHHHHHHHHHHHHJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "..KjHHHHHHHHHHHHHHHHHHJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "..KjjHHHHHHHHHHHHHHHHHHHJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "...KjHHHHHHHHHHHHHHHHHHHHHJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "...KjjHHHHHHHHHHHHHHHHHHHHHHJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "....KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".....KjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "......KjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".......KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".........KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "...........KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".............KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...............KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    ".................KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "...................KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".....................KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".......................KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    ".........................KKjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHK......",
    "...........................KKjjjjHHHHHHHHHHHHHHHHHHHHHHHK.......",
    ".............................KKjjHHHHHHHHHHHHHHHHHHHHHHK........",
    "...............................KKjHHHHHHHHHHHHHHHHHHHHK.........",
    ".................................KKHHHHHHHHHHHHHHHHHHK..........",
    "...................................KKHHHHHHHHHHHHHHKK...........",
    ".....................................KKHHHHHHHHHHKK.............",
    ".......................................KKKKKKKKKK..............."
  ] };
  const barkLines = { x: 4, y: 5, rows: [
    "............II..........................",
    ".......J......II........................",
    "........JJ......II......................",
    "..........JJ......III...O...............",
    "............JJ.......II..OO.............",
    "..............JJJJJ....III.OO...........",
    "..HH...............JJJJ...II.OO.........",
    "....HH.......II........JJ......OOO......",
    "...JJ.HHH......II........JJ.......OO....",
    ".....JJ..HH......III.......JJ.......OO..",
    ".TT....JJ..HH.......II.......JJ.......OO",
    "...TT....JJ..H........IIII.....JJ.......",
    ".....TT....J..HH..........IIII...JJ.....",
    ".......TT...JJ..HHHHHH.............JJ...",
    "OO.......TTTTTTH..HH..HH................",
    "..OO.....OTJIJJTH...HHH.HHHH............",
    "HH..OOOOOOTJJJJJTH.....HH...............",
    "..HHH....HOTJJJJTHH......HH.............",
    ".....HH...OOTTTTTOH........HH...........",
    "..JJ...HH.HOOOOOOOHH.........HH.........",
    "....JJJ..H.HHOOOOHHHTT.........H........",
    "....O..JJ.HHHHHHHHH...TTT...............",
    ".....OO..JJ.HHHHHH.......TT.............",
    ".......O...J..H............TT...........",
    "........OO..JJ.HH.......................",
    "..jj......OO..JJ.HH.....................",
    "....jjj.....OOO.JJ.HH...................",
    ".......jj......OO.JJ.HHH................",
    ".........j..........JJ..HH..............",
    "..........j...........JJ................",
    "...........jj...........JJ..............",
    ".............jj.........................",
    "...............jj.......................",
    ".................jjj....................",
    "....................jj..................",
    "......................jj................"
  ] };
  const end = { x: 27, y: 15, rows: [
    "...............HHHHHHHHHH..........",
    ".............HHTTTTTTTTTTHH........",
    "...........HHTTTOOOOOOOOOTTHH......",
    "..........HTTOOOTTTTTTTTTOOTTH.....",
    ".........HTTOOTTIIIIIIIIITOOTTH....",
    "........HTOOTTIIIIIIIIIIIITTOOOH...",
    ".......HTOOTIIFFFIIIIIIIIIITTOOH...",
    "......HTOOTIFFFIIIIIIIIIIIIITOOOH..",
    ".....HTOOTIFFFIIIIIIIIIIIIIIITOOH..",
    "....HTTOTIFFIIIIIIIIIIIIIIIIIITOOH.",
    "....HTOTIFFIIIIIIIIIIIIIIIIIIITOOH.",
    "...HTOTTFFFIIIIIIIIIIIIIIIIIIITOOH.",
    "...HTOTIFFIIIIIIIIIIIIIIIIIIIIITOOH",
    "..HTOTIIFIIIIIIIIIIIIIIIIIIIIIITOOH",
    "..HTOTIIFIIIIIIIIIIIIIIIIIIIIIITOOH",
    ".HTOTTIIIIIIIIIIIIIIIIIIIIIIIIITOOH",
    ".HTOTIIIIIIIIIIIIIIIIIIIIIIIIIITOOH",
    ".HTOTIIIIIIIIIIIIIIIIIIIIIIIIIITOOH",
    "HTTTTIIIIIIIIIIIIIIIIIIIIIIIIIITOOH",
    "HTOTIIIIIIIIIIIIIIIIIIIIIIIIIIITOHH",
    "HTOTIIIIIIIIIIIIIIIIIIIIIIIIIITTHHH",
    "HTOTIIIIIIIIIIIIIIIIIIIIIIIIIITOHH.",
    "HOOTIIIIIIIIIIIIIIIIIIIIIIIIIITOHH.",
    "HOOTIIIIIIIIIIIIIIIIIIIIIIIIITTOHH.",
    "HOOTIIIIIIIIIIIIIIIIIIIIIIIIITOHH..",
    "HOOTIIIIIIIIIIIIIIIIIIIIIIIIITOHH..",
    "HOOTIIIIIIIIIIIIIIIIIIIIIIIITOHH...",
    ".HOOTIIIIIIIIIIIIIIIIIIIIIITTOHH...",
    ".HOOTIIIIIIIIIIIIIIIIIIIIIITOHH....",
    ".HOOTIIIIIIIIIIIIIIIIIIIIITOHHH....",
    "..HOOTIIIIIIIIIIIIIIIIIIITOOHH.....",
    "..HOOOTIIIIIIIIIIIIIIIIITOOHH......",
    "...HOOTTIIIIIIIIIIIIIIITOOHH.......",
    "...HOOOTTIIIIIIIIIIIITTOOHH........",
    "....HOOOOTIIIIIIIIITTOOHHH.........",
    ".....HOHOOTTTTTTTTTOOOHHH..........",
    "......HHHHOOOOOOOOOHHHHH...........",
    "........HHHHHHHHHHHHHH.............",
    "..........HHHHHHHHHH..............."
  ] };
  const rings = { x: 32, y: 21, rows: [
    "..............O..........",
    "...........OOOOOOOO......",
    "...H.....OOOOTTTOOOO.....",
    "....H..OOOTTIIIIITOOO....",
    ".....HOOOTIOOOOIIIITOO...",
    ".....HOTIOOOOOOOOIIIOO...",
    ".....OHIOOOTTTTOOOIITOO..",
    "....OOIHHHIIIIIIOOOIIOO.J",
    "...OOTOOTHIIIIIITOOIITJJ.",
    "...OOOOTIIHOOOIIIJJJJJO..",
    "...OTOOIIOHOOOOIITOIITOO.",
    "..OOOOTIOOOTTOOOITOIITOO.",
    "..JTJOIOOTOOIIOOITOIITO..",
    "..JTJTIOOOOOIIOOITOIITO..",
    "..JTJTIJJOIOIIOOIOOIITO..",
    ".JJTJTIJJJJOIIOOTOOIIOO..",
    ".JJTJTIJJJJIITOOOOIITO...",
    "..JTJJIJJJTOJJJTOOIIOO...",
    "..JTJJTIJJOJJJTJJIITOO...",
    "..JJJJJIOOJJITJJIIIOO....",
    "..JJTJJOTTTTJJJIIHJJ.....",
    "...OOOOJJJJJJJIHHTJJ.....",
    ".OOJJTIIJJJJIIHTJJJ......",
    "O...JJJTIIIIITHJJJ.......",
    ".....JJJJTTTJJHJ.........",
    "......JJJJJJJH...........",
    "..........J..H..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const roll=pulse(t,8,20,25,40)-.2*pulse(t,35,40,41,48);
    const dx=Math.round(-roll), dy=Math.round(2*roll);
    paint(bark,dx,dy);
    paint(barkLines,dx,dy+Math.round(2*roll));
    paint(end,dx,dy);
    turn(rings,44,34,.21*roll*180/Math.PI,dx,dy);
    return canvas;
  };
})();
return log_iso;
},
function(){
const crate_iso = (() => {
  // 木箱　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", O: "#c37438", H: "#652f21", T: "#eaa452",
    I: "#ffce7b", J: "#964d2a"
  };
  const crate = { x: -1, y: -13, rows: [
    ".........................K.................................",
    ".......................KKTKK...............................",
    ".....................KKTIITTKK.............................",
    "...................KKTIITTIITTKK...........................",
    ".................KKTIITTTTTOIITTKK.........................",
    "...............KKTIITTTTHHHTOOIITTKK.......................",
    ".............KKTIITTTTHHOOOHHTOOIITTKK.....................",
    "...........KKTIITTTTHHOOOOOOOHHTOOIITTKK...................",
    ".........KKTIITTTTHHOJOOOOOOOOOHHTOOIITTKK.................",
    ".......KKTIITTTTHHOOTOJJOOOOOOOOOHHTOTIITTKK...............",
    ".....KKTIITTTTHHJOOOOTTOJJOOOOOOOOOHHTTTIITTKK.............",
    "...KKTIITTTTHHOTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTKK...........",
    ".KKTIITTTTHHOOOOTTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTKK.........",
    "KIIITTTTHHOOOOOOOOTTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTKK.......",
    "KTTIITTTIIHHOOOOOOOOTTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTKK.....",
    "KTDWTIITTIIIHHOOOOOOOOTTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTKK...",
    "KOOASTTIITTIIIHHOOOOOOOOTTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTKK.",
    "KITSDTTTTIITTIIIHHOOOOOOOOTTOJJOOOOTTOJJOOOOOOOOOHHTTTIITTK",
    "KITTOOOTTTTIITTIIIHHOOOOOOOOTTOJJOOOOTTOJJOOOOOHHITTTTTTOOK",
    "KITTOJJOOTTTTIITTTIIHHOOOOOOOOTTOJJOOOOTTOJJOHHIITTTTTOASOK",
    "KITTOOOJJOOTTTTIITTTIIHHOOOOOOOOTTOJJOOOOTTHJIITTTTTOODADOK",
    "KITTOOOOOJJOOTTTTIITTTIIHHOOOOOOOOTTOJJOOHHIITTTTTOOOOOSJJK",
    "KITTOOOOOOOJJOOTTTTIITTTIIHHOOOOOOOOTTOJJIITTTTTOOOOOOOOJJK",
    "KITTOOOTTOOOOJJOOTTTTIITTTIIHHOOOOOOOHTIITTTTTOOOOOOHHOOJJK",
    "KITTOOJOOTTOOOOJJOOTTTTIITTTIIHHOOOHHIITTTTTOOOOOOHHJJOOJJK",
    "KITTOOJJJOOTTOOOOJJOOTTTTIITTTIIHHHIITTTTTOOOOOOHHJJJJOOJJK",
    "KITTOHHJJJJOOTOOOOOJJOOTTTTIITTTIIITTTTTOOOOOOHHJJOOJJOOJJK",
    "KITTOJJHHJJJJOTOOOOOOJJOOTTTTIITTTTTTTOOOOOOHHJJOOOOJJOOJJK",
    "KITTOJJJJHHJJJJTOOOOOOTJJOOTTTTIITTTOOOOOOHHJJOOOOJJJJOOJJK",
    "KITTOJJJJJJHHJJJJOOOTTIITJJOOTDWTIOASOOOHHJJOOOOJJJJJJOOJJK",
    "KITTOJJJJJJJJHHJJJTTIITTTTTJJOOASIHADOHHJJOOOOJJJJJJHHOOJJK",
    "KITTOJJJJJJJJJJHTTIITTTTTTOTTJTSDIHSJHJJOOOOJJJJJJHHJJOOJJK",
    "KITTOJJJJOOJTTITIITTTTTTOOTTTTTTOIHOJJOOOOJJJJJJHHJJJJOOJJK",
    "KITTOHHJJJTTIITITTTTTTOOTTTTTTTTOIHOJJOOJJJJJJHHJJOOJJOOJJK",
    "KITTOOOHTTIITTTTTTTTOOTTTTTTHTTTOIHOJJJJJJJJHHJJOOOOJJOOJJK",
    "KITTOOTTIITTTTTTOOOOTTTTHTHHHTTTOIHOJJJJJJHHJJOOOOJJJJOOJJK",
    "KITTOTIITTTTTTOOTTTTTTHHHHHHHTTTOIHOJJJJHHJJOOOOJJJJJJOOJJK",
    "KITTOITTTTTTOOTTTTTTHHHHHHHHHTTTOIHOJJHHJJOOOOJJJJJJHHOOJJK",
    "KITTOTTTTTOOTTTTTTHHHHHHHHJJJTTTOIHOJHJJOOOOJJJJJJHHJJOOJJK",
    "KTTTOTTTTTTTTTTTHHHHHHHHJJJJJTTTOIHOJJOOOOJJJJJJHHJJJJOOJJK",
    "KTDWITTTTTTTHTHHHHHHHHJJJJJJJTTTOIHOJJOOJJJJJJHHJJOOJJOOJJK",
    "KTTASIITTTHHHHHHHHOOOHHJJJJJJTTTOIHOJJJJJJJJHHJJOOOOJJOOJJK",
    "KOOSDTTIIHHHHHHHOOOOOOOHHJJJJTTTOIHOJJJJJJHHJJOOOOJJJJOOJJK",
    "KHHOOTTTTIIHHHJJJOOOOOOOOHHJJTTTOIHOJJJJHHJJOOOOJJJJJJOOOOK",
    ".KKHHOOTTTTIIHHJJJJOOOOOOOOHHTTTOIHOJJHHJJOOOOJJJJJJHHTASOK",
    "...KKHHOOTTTTIIHHJJJJTTOOOOOOTTTOIHOJHJJOOOOHJJJJJHHTTDADOK",
    ".....KKHHOOTTTTIIHHJJJJTTOOOOTTTOIHOJJOOOOHHJJJJHHTTOOOSHHK",
    ".......KKHHOOTTTTIIHHJJJJTTTOTTTOIHOJJOOHHJJJJHHTTOOOOHHHHK",
    ".........KKHHOOTTTTIIHHJJJJOOTTTOIHOJJJHJJJJHHTTOOOOHHHHKK.",
    "...........KKHHOOTTTTIIHHJJJJTTTOIHOJJJJJJHHTTOOOOHHHHKK...",
    ".............KKHHOOTTTTIIHHJJTTTOIHOJJJJHHTTOOOOHHHHKK.....",
    "...............KKHHOOTTTTIIHHTTTOIHOJJHHTTOOOOHHHHKK.......",
    ".................KKHHOOTTTTIITTTOIHOJHTTOOOOHHHHKK.........",
    "...................KKHHOOTTTTITTOIHOTTOOOOHHHHKK...........",
    ".....................KKHHOOTTTDWOIHASOOOHHHHKK.............",
    ".......................KKHHOOTTASIHADOHHHHKK...............",
    ".........................KKHHOOSDIHSHHHHKK.................",
    "...........................KKHHOOIHHHHKK...................",
    ".............................KKHHOHHKK.....................",
    "...............................KKHKK.......................",
    ".................................K........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 22, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const rock=pulse(t,10,20,22,26)+.32*pulse(t,26,28,29,32);
    turn(crate,0,30,-.1*rock*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return crate_iso;
},
function(){
const barrel_iso = (() => {
  // 樽　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#bf692c",
    H: "#592926", q: "#363047", T: "#ea983a", I: "#ffc76a",
    J: "#894222"
  };
  const cask = { x: -25, y: -11, rows: [
    "....................KKKKKKKKKKK....................",
    "...............KKKKKTTTTTTTTTTTKKKKK...............",
    "............KKKTTTTIIIIIIIIIIIIITTTTKKK............",
    "..........KKTTTIIIIHHHHHHHHHHHHHHIIITTTKK..........",
    ".........KTTIIIHHHHHHHHHHHHHHHHHHHHHHIITTK.........",
    "........KTIIIHHHHHHJJJHTJJJJJJJJHHHHHHHIITK........",
    ".......KTIHHHHHJJJJJJJJHHTJJJJJJJJJJHHHHHITK.......",
    "......KTIHHHJHHTJJJJJJJJJHHTJJJJJJJJJHJHHHITK......",
    ".....KTIHHHOOOOHHTOOOOOOOOOHHTOOOOOOOOOHHHHITK.....",
    ".....KTIHHOOOOOOOTHTOOOOOOOOOHHTOOOOOOOOOHHITK.....",
    "....KOTIHTOOOOOTTOOHHTOOOOOOOOOHHTOOOOOOOOHITOK....",
    "....KOTIHHHTOTTOOOOOOHHTOOOOOOOOOHHTOOOOOOHITOK....",
    "....KOTIHOOHTTOOOOOOOOOHHTOOOOOOOTTHHTOOOOHITOK....",
    "....KHOTIHOOOHHTOOOOOOOOOHHTOOOTTOOOOHHTOHITOHK....",
    "....KHOOTIHOOOOHHTOOOOOOOOOHHTTOOOOOOOOHHITOOHK....",
    "....KOHOOTIIJOOOOHHTOOOOOOOOOHHTOOOOOOJIITOOHHK....",
    "....KOHHOOTTIIHJOOOHHTOOOOOOOOOHHTOJHIITTOOHHHK....",
    ".K.KTOJHHOOHTTTIIIHJJJHTOOOOOJJJHIIITTTOJOHHHHHK.K.",
    "KCKKTOHOOHHHOOOTTTTIIIIIIIIIIIIITTTTOOOOJHHHHHHKKSK",
    "KBCKTOTOOHHHHOOOOOOOTTTTTTHTTTTOOOOOOOHHJHHHHHHKSDK",
    "KBSCOOTOOTOOHHHHOOOOOOOOOOHOOOOOOOOHHHHHHHJHHHHSDDK",
    "KBSSCCTTOTOOOTOHHHHHHHOOOOHOOHHHHHHHJHJJHHJJHSSDDDK",
    "KBSSSSCCHTOOHTOOOHOHHHHHHHHHHHHHHHOJJHJJHHHSSDDDDDK",
    "KSSSSSSSCCCCHTOOOHOOOJHTOOOJOOJJJHOJJHHSSSSDDDDDDBK",
    "KBSSSBABSSSSCCCCCHOOOJHTOOOJHOJJJHCSSSSBBDDBABDDBBK",
    "KqBSSBSBSSSSAAAAACCCCCCCCCCCCCCCCCSSSBBBBDDBSBDBBqK",
    "KqqBSBBBSSSSAAAAAAAAAAAAAAAASSSSSSSSSBBBBDDBBBBBqqK",
    ".KqqBBSSSSSSAAAAAAAAAAAAABABSSSSSSSSSBBBBDDBBBBqqK.",
    ".KTqqqBBSSSSAAAAAAAAAAAAABSBSSSSSSSSSBBSBBBBBqqqHK.",
    ".KOOqqqqBBBBSSSSSAAAAAAAABBBSSSSSSSSSSSBBBBqqqqHHK.",
    ".KOOTTqqqqqqBBBBBSSSSSSSSSSSSSSSSSBBBBBqqqqqqJHJHK.",
    ".KOOTTOTqqqqqqqqqBBBBBBBBBBBBBBBBBqqqqqqqqqHOJJJHK.",
    ".KOHTTHTTTOTqqqqqqqqqqqqqqqqqqqqqqqqqqqHJJJHOJJHHK.",
    ".KOHTTHTTTOTTTTOHqqqqqqqqqqqqqqqqqHTOOJHJJJHHJJHHK.",
    ".KOHTTHTTTOTTTTOHTTOOOHTTTTOHTOOOJHTOOOHJJJHHJJHHK.",
    ".KOHTTHTTTOTTTTOHTTOOOHTTTTOHOOOOJHTOOOJJJJHHJJHHK.",
    ".KOHTTHTTTHTTTTOHTTOOOHTTTTOOOOOOJHTOOOJJJJOHJJHHK.",
    ".KOHTOHTTTTITTTOHTTOOOHTTTTJOHOJOJHTOOOJJJJOHJJHHK.",
    ".KOHTOHTTTTITTTOHTTOOOHTTTTJOHOJOJHTOOOJJJJOHJJHHK.",
    ".KOHTOHTTTTITTTOHTTOOOHTTTTJOHOJOJHTOOOJJJJOHJJHHK.",
    ".KTHTTHTTTTITTTOHTTOOOHTTTTJOOOJOJHTOOOJOJJOHJJHHK.",
    "KCKOTTHTTTTITTTOHHTOOOHTTTTJJOJJOJHTOOOJOJJOHJJJKSK",
    "KBCOTTHTTTTITTTOHHTOOOHTTTTOJJJOOJHTOOOJOJJHHJJJSDK",
    "KBSCTTHTTTTITTTOHTHOOOHTTTTOHJOOOJHTOOOJOJJHHJJSDDK",
    "KBSSCCHTTTHTTTTOHTHOOOHTTTTOHTOOOJHTOOOJOJJHOSSDDDK",
    "KBSSSSCCTTOTTTTOHTHOOOHTTTTOHTOOOJHTOOOJOJJSSDDDDDK",
    "KSSSSSSSCCCCTTTOHTHOOOHTTTTOHTOOOJHTOOOSSSSDDDDDDBK",
    "KBSSSBABSSSSCCCCCTHOOOHTTTTOHTOOOJCSSSSBBDDBABDDBBK",
    "KqBSSBSBSSSSAAAAACCCCCCCCCCCCCCCCCSSSBBBBDDBSBDBBqK",
    "KqqBSBBBSSSSAAAAAAAAAAAAAAAASSSSSSSSSBBBBDDBBBBBqqK",
    ".KqqBBSSSSSSAAAAAAAAAAAAABABSSSSSSSSSBBBBDDBBBBqqK.",
    "..KqqqBBSSSSAAAAAAAAAAAAABSBSSSSSSSSSBBSBBBBBqqqK..",
    "...KqqqqBBBBSSSSSAAAAAAAABBBSSSSSSSSSSSBBBBqqqqK...",
    "....KKqqqqqqBBBBBSSSSSSSSSSSSSSSSSBBBBBqqqqqqKK....",
    ".....KHTqqqqqqqqqBBBBBBBBBBBBBBBBBqqqqqqqqqJHK.....",
    ".....KJOOTTOqqqqqqqqqqqqqqqqqqqqqqqqqqqOJHJHHK.....",
    "......KOOOOOHTTTOqqqqqqqqqqqqqqqqqTOOJHJHHHHK......",
    "......KOOOOOHTTTOHTTOOHTTTTOHOOOJHTOOHHHHHHHK......",
    ".......KOHOOHTOOOHOTOOHTTTTOHOOOHHOJJHJHHHHK.......",
    "........KKOOJTOOOHOOOJHOOOOJHJJJHHJJJHJHHKK........",
    "..........KKJTOOOHOOOJHOOOOJHJJJHHJJJHJKK..........",
    "............KKKOOHOOOJHOOOOJOJJJHOJJKKK............",
    "...............KKKKOOJHOOOOJOJJJKKKK...............",
    "...................KKKKKKKKKKKKK..................."
  ] };
  const glints = { x: -13, y: 13, rows: [
    "CWWW",
    ".WWW",
    ".CCW",
    "..CC",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    ".CWW",
    "..WW",
    "..CC"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 19, 1, 1);
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a=t*Math.PI/32;
    const angle=.057*Math.sin(a)*180/Math.PI;
    turn(cask,0,46,angle,0,0,true);
    turn(glints,0,46,angle,Math.round(2*Math.cos(a)));
    return canvas;
  };
})();
return barrel_iso;
},
function(){
const signpost_iso = (() => {
  // 立て看板　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", O: "#cb783a", H: "#703424", T: "#e9a859",
    F: "#fff4cb", I: "#ffd58a", J: "#9d4d2b"
  };
  const post = { x: 11, y: 5, rows: [
    ".......KK.......",
    ".....KKOOKK.....",
    "...KKOOOOOOKK...",
    ".KKOOOOOOOOOOKK.",
    "KIOOOOOOOOOOOIIK",
    "KJIIOOOOOOOIIOOK",
    "KJJJIIOOOIIOOOOK",
    "KJJJJJIIIOOOOOOK",
    "KJJJJJJOOOOOOOOK",
    "KJJJJJJOOOOOOHHK",
    "KJJJJJJOOOOHHHHK",
    "KJJJJJJOHHHHHHHK",
    "KJJJJHHHHHHHHHHK",
    "KJJHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHOK",
    "KHHHHHHHHHHHOOOK",
    "KHJJHHHHHHTOOJOK",
    "KHJJJJHHHOTOOJOK",
    "KHJJJJHHHOTOOJOK",
    "KHJJJJHHHOOTOJOK",
    "KHJJJJHHHOOTOJOK",
    "KHJJJJJHHOOTOJOK",
    "KHJJJJJHHOOTOJOK",
    "KHJJJJJHHOOTOJOK",
    "KHJJJJJHHOOTOJOK",
    "KHJJJJJHHOOTOJOK",
    "KHJJJJJHHOOTOJOK",
    "KHJJJJJHHOOTJOOK",
    "KHJJJJJHHOOTJOOK",
    "KHJJJJJHHOOTOOOK",
    "KJHJJJJHHOOTOOOK",
    "KHJJHJJHOHOOOOOK",
    "KHHHJJHHOHOOOHHK",
    ".KHHHHJHOOOHHKK.",
    "..KKHHHOOHHKK...",
    "....KKHHHKK.....",
    "......KKK......."
  ] };
  const board = { x: -7, y: -9, rows: [
    "...............................................KKK........",
    "............................................KKKOOOKK......",
    "..........................................KKOOOOOOOOKK....",
    ".......................................KKKOOOOOOOOOTTTKK..",
    ".....................................KKOOOOOOOOOTTTTTJJJK.",
    "..................................KKKOOOOOOOOOTTTTJJJOOIJK",
    "................................KKOOOOOOOOOTTTTTJJOOOOOOJK",
    ".............................KKKOOOOOOOOOTTTTJJJOOOOOIIOJK",
    "...........................KKOOOOOOOOOTTTTTJJOOOOOIIITOOJK",
    "........................KKKOOOOOOOOOTTTTJJJOOOOOIITTTTTOJK",
    "......................KKOOOOOOOOOTTTTTJJOOOOOIIITTTTTTTOJK",
    "...................KKKOOOOOOOOOTTTTJJJOOOOOIITTTTTIIITTOJK",
    ".................KKOOOOOOOOOTTTTTJJOOOOOIIITTTTTIITTTTTHK.",
    "..............KKKOOOOOOOOOTTTTJJJOOOOOIITTTTTTTITTTTTHHOJK",
    "............KKOOOOOOOOOTTTTTJJJJOOOIIITTTTTTTIITTTTTTTTOJK",
    ".........KKKOOOOOOOOOTTTTJJJJJOOOIITTTTTTTTIITTTTTATTTTOJK",
    ".......KKOOOOOOOOOTTTTTJJJJJOOIIITTITTTTTIITTTTTTTWATTTOJK",
    "....KKKOOOOOOOOOTTTTJJJJJIIOIITTTIITTTTTTTTTTTTTTWAADTOOJK",
    "...KOOOOOOOOOTTTTTJJJJJIITTITTIIITTTTTTTTTTTTTTTAWSSHTOOJK",
    "..KOOOOOOOOTTTTJJJJJIIITTTTTIITTTTTTTTTTTTTTTTTTHADHHTOOJK",
    ".KOOOOOOTTTTTJJJJJFITTTTTIIITTOOTTTTTTTTTTTTTTTTHHHHTTOOJK",
    "KOOOOOOTTTJJJJJFFFTTIIIIITTTOOTTTTTTTTTTTTTTTTTTTHTTTTOOJK",
    "KOOOOOTTTJJJJFFTTTIITTTOTOOOTTTTTTTTTTTTTTTTTTTTTTOOTTOOJK",
    "KOOOOTTTJJFFFTTTTITTOOOTOTTTTTTTTTTTTTTTTTTTTTTTTOTTTTOOJK",
    "KHOOOTTJIITTTTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTTOOOJK",
    "KHHHOTTJOTTTTTTOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOTTTTTOOOJK",
    "KHHHJHTJOTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTTTOOOOJJK",
    "KHHHJHHJOTTOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOTTTTTTTOOOOOJK.",
    "KHHHJHHJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTTTTTOOOOOJJK..",
    "KHHHJHHJOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTTTTOOOOOJJJJJK..",
    "KHHHJHHJOTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTTTTTOOOOOJJJJJKK...",
    "KHHHJHHJOTTTAATTTTTTTTTTTTTTTTTTTOOTTTOOOOOOOJJJJJKKK.....",
    "KHHHJHHJOTTWWADJJTTTTTTTTTTTTTTTTTTOOOOOOOOJJJJJKK........",
    "KHHHJHHJOTAWASHTTTTTTTTTTOOTTTTTTOOOOOJOJJJJJKKK..........",
    "KHHHJHHJOTHASHHTTTTTTTTOOTTTTTOOOOOJJJJJJJJKK.............",
    "KHHHJHHJOTHHDHTTTTTTOOOTTTTTTTOOOJJJJJJJKKK...............",
    "KHHHJHHJJJTHHTTOOTOOTTTTTTTTJJJJJJJJJJKK..................",
    "KHHHJHHJOTTTTOOTTOTTTTTTTJJJOOJJJJJKKK....................",
    "KHHHJHHJOTOOOTTTTTTTTTTJJOOOJJJJJKK.......................",
    "KHHHJHHJOOTTTTTTTTTTJJJOOJJJJJKKK.........................",
    "KHHHJHHJOTTTTTTTTTJJOOOJJJJJKK............................",
    "KHHHJHHJOTTTTTTJJJOOJJJJJKKK..............................",
    "KHHHJHHJOTTTTJJOOOJJJJJKK.................................",
    "KHHHJHHJOTJJJOOJJJJJKKK...................................",
    ".KHHJHHJJOOOOJJJJJKK......................................",
    "..KHJHHJJOJJJJJKKK........................................",
    "...KKJHJJJJJJKK...........................................",
    ".....KKHJJKKK.............................................",
    ".......KKK................................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 18, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wave=Math.sin(t*Math.PI/32);
    const breeze=pulse(t,7,19,36,55);
    paint(post);
    const a=wave*.029+.059*breeze*Math.sin(t*Math.PI/16);
    turn(board,24,16,a*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return signpost_iso;
},
function(){
const fence_iso = (() => {
  // 木の柵　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#c37336", H: "#652a19",
    T: "#eca456", I: "#ffda8a", J: "#8f4022", j: "#482333"
  };
  const rail = { x: -7, y: 5, rows: [
    "........................................................K.....",
    "......................................................KKTKK...",
    "....................................................KKTTTTTKK.",
    "..................................................KKTTTTTTTIIK",
    "................................................KKTTTTTTTIITHK",
    "..............................................KKTTTTTTTIITOJHK",
    "............................................KKTTTTTTTIITOOOJHK",
    "..........................................KKTTTTTTTIITOOOOJJHK",
    "........................................KKTTTTTTTIITOOOOJJJJHK",
    "......................................KKTTTTTTTIITOOOOJJJJHHK.",
    "....................................KKTTTTTTTIITOOJJJJJJHHKK..",
    "..................................KKTTTTTTTIITJJJJJJJJHHKK....",
    "................................KKTTTTTTTIITOJOOJJJJHHKK......",
    "..............................KKTTTTTTTIITOOOOJJJJHHKK........",
    "............................KKTTTTTTTIITOOOOJJJJHHKK....K.....",
    "..........................KKTTTTTTTIITOOOOJJJJHHKK....KKTKK...",
    "........................KKTTTTTTTIITOOOOJJOJHHKK....KKTTTTTKK.",
    "......................KKTTTTTTTIITOOOOJJOOHHKK....KKTTTTTTTIIK",
    "....................KKTTTTTTTIITOOOOJJOOHHKK....KKTTTTTTTIITHK",
    "..................KKTTTTTTTIITOOOOJJOOHHKK....KKTTTTTTTIITOJHK",
    "................KKTTTTTTTIITOOOOJJOOHHKK....KKTTTTTTTIITOOOJHK",
    "..............KKTTTTTTTIITTOOOJJJJHHKK....KKTTTTTTTIITOOOOJJHK",
    "............KKTTTTTTTIITTTOOJJJJHHKK....KKTTTTTTTIITOOOOJJJJHK",
    "..........KKTTTTTTTIITTTOOJJJJHHKK....KKTTTTTTTIITOOOOJJJJHHK.",
    "........KKTTTTTTTIITTTOOJJJJHHKK....KKTTTTTTTIITOOJJJJJJHHKK..",
    "......KKTTTTTTTIITOOOOJJHJHHKK....KKTTTTTTTIITJJJJJJJJHHKK....",
    "....KKTTTTTTTIITOOTTJJHHHHKK....KKTTTTTTTIITOJOOJJJJHHKK......",
    "..KKTTTTTTTIITOOOTJJHHHHKK....KKTTTTTTTIITOOOOJJJJHHKK........",
    ".KTTTTTTTIITOOOOJJHHHHKK....KKTTTTTTTIITOOOOJJJJHHKK..........",
    "KTTTTTTIITOOOOJJJHHHKK....KKTTTTTTTIITOOOOJJJJHHKK............",
    "KHTTTIITOOOOJJJJHHKK....KKTTTTTTTIITOOOOJJOJHHKK..............",
    "KHHHTTOOOOJJJJHHKK....KKTTTTTTTIITOOOOJJOOHHKK................",
    "KHHHHOOOJJJJHHKK....KKTTTTTTTIITOOOOJJOOHHKK..................",
    "KHHHHOJJJJHHKK....KKTTTTTTTIITOOOOJJOOHHKK....................",
    "KHHHHJJJHHKK....KKTTTTTTTIITOOOOJJOOHHKK......................",
    ".KHHHJHHKK....KKTTTTTTTIITTOOOJJJJHHKK........................",
    "..KKHHKK....KKTTTTTTTIITTTOOJJJJHHKK..........................",
    "....KK....KKTTTTTTTIITTTOOJJJJHHKK............................",
    "........KKTTTTTTTIITTTOOJJJJHHKK..............................",
    "......KKTTTTTTTIITOOOOJJHJHHKK................................",
    "....KKTTTTTTTIITOOTTJJHHHHKK..................................",
    "..KKTTTTTTTIITOOOTJJHHHHKK....................................",
    ".KTTTTTTTIITOOOOJJHHHHKK......................................",
    "KTTTTTTIITOOOOJJJHHHKK........................................",
    "KHTTTIITOOOOJJJJHHKK..........................................",
    "KHHHTTOOOOJJJJHHKK............................................",
    "KHHHHOOOJJJJHHKK..............................................",
    "KHHHHOJJJJHHKK................................................",
    "KHHHHJJJHHKK..................................................",
    ".KHHHJHHKK....................................................",
    "..KKHHKK......................................................",
    "....KK........................................................"
  ] };
  const pickets = { x: -2, y: -1, rows: [
    "..............................................K........",
    ".............................................KIK.......",
    "............................................KIITK......",
    "............................................KIOTTK.....",
    "...........................................KIIIOTTK....",
    "...........................................KIIIOOTTK...",
    "..........................................KIIIITOOOK...",
    "..........................................KIIIITOOOOK..",
    ".........................................KIIIIITTOOOOK.",
    ".........................................KIIIIITTOOOOOK",
    "..........................K.............KIIIIIITTTOOOOK",
    ".........................KIK............KHIIIIITTTOOOOK",
    "........................KIITK...........KJHHIIITTTOJOOK",
    "........................KIOTTK..........KJJJHHITTOOJOOK",
    ".......................KIIIOTTK.........KJJJOHTTDDDJOOK",
    ".......................KIIIOOTTK........KJJJOHITCCAJOOK",
    "......................KIIIITOOOK........KJJJOHIDCAADOOK",
    "......................KIIIITOOOOK.......KJHJOHIHSSDHOOK",
    ".....................KIIIIITTOOOOK......KJHJOHIHDDDHOOK",
    ".....................KIIIIITTOOOOOK.....KJHJOHITHHHJOOK",
    "......K.............KIIIIIITTTOOOOK.....KJHJOHTTTTOJOOK",
    ".....KIK............KHIIIIITTTOOOOK.....KJHJJHTTTTOJOOK",
    "....KIITK...........KJHHIIITTTOJOOK.....KJHJJHTTTTOJOOK",
    "....KIOTTK..........KJJJHHITTOOJOOK.....KJHJJHTTTTOJOOK",
    "...KIIIOTTK.........KJJJOHTTDDDJOOK.....KJHJJHTTTTJOOOK",
    "...KIIIOOTTK........KJJJOHITCCAJOOK.....KJHJJHTTTOJOOOK",
    "..KIIIITOOOK........KJJJOHIDCAADOOK.....KJHJJHTTTOJOOOK",
    "..KIIIITOOOOK.......KJHJOHIHSSDHOOK.....KJHJJHTTTOJOOOK",
    ".KIIIIITTOOOOK......KJHJOHIHDDDHOOK.....KJHJJHTTDDDOOOK",
    ".KIIIIITTOOOOOK.....KJHJOHITHHHJOOK.....KJJHJHTTCCAOOOK",
    "KIIIIIITTTOOOOK.....KJHJOHTTTTOJOOK.....KJJHJHTDCAADOOK",
    "KHIIIIITTTOOOOK.....KJHJJHTTTTOJOOK.....KJJHJHTHSSDHOOK",
    "KJHHIIITTTOJOOK.....KJHJJHTTTJJJOOK.....KJJHJHTHDDDHOOK",
    "KJJJHHITTOOJOOK.....KJHJJHTTJTOJOOK.....KJJHJHTTHHHOOOK",
    "KJJJOHTTDDDJOOK.....KJHJJHTTJJOOOOK.....KJJHJHTTTJJOOOK",
    "KJJJOHITCCAJOOK.....KJHJJHTTTOJOOOK.....KJJHJHTTTJJOOOK",
    "KJJJOHIDCAADOOK.....KJHJJHTTTOJOOOK.....KJJHJHTTJOOOOOK",
    "KJHJOHIHSSDHOOK.....KJHJJHTTTOJOOOK.....KJJJJHTTJOOOOOK",
    "KJHJOHIHDDDHOOK.....KJHJJHTTDDDOOOK.....KJJJJHTTJOOOjjK",
    "KJHJOHITHHHJOOK.....KJJHJHTTCCAOOOK.....KjjJJHTTJOjjKK.",
    "KJHJOHTTTTOJOOK.....KJJHJHTDCAADOOK......KKjjHTOjjKK...",
    "KJHJJHTTTTOJOOK.....KJJHJHTHSSDHOOK........KKjjjKK.....",
    "KJHJJHTTTTOJOOK.....KJJHJHTHDDDHOOK..........KKK.......",
    "KJHJJHTTTTOJOOK.....KJJHJHTTHHHOOOK....................",
    "KJHJJHTTTTJOOOK.....KJJHJHTTTOJOOOK....................",
    "KJHJJHTTTOJOOOK.....KJJHJHTTTOJOOOK....................",
    "KJHJJHTTTOJOOOK.....KJJHJHTTTOOOOOK....................",
    "KJHJJHTTTOJOOOK.....KJJJJHTTTOOOOOK....................",
    "KJHJJHTTDDDOOOK.....KJJJJHTTTOOOjjK....................",
    "KJJHJHTTCCAOOOK.....KjjJJHTTOOjjKK.....................",
    "KJJHJHTDCAADOOK......KKjjHTOjjKK.......................",
    "KJJHJHTHSSDHOOK........KKjjjKK.........................",
    "KJJHJHTHDDDHOOK..........KKK...........................",
    "KJJHJHTTHHHOOOK........................................",
    "KJJHJHTTTOJOOOK........................................",
    "KJJHJHTTTOJOOOK........................................",
    "KJJHJHTTTOOOOOK........................................",
    "KJJJJHTTTOOOOOK........................................",
    "KJJJJHTTTOOOjjK........................................",
    "KjjJJHTTOOjjKK.........................................",
    ".KKjjHTOjjKK...........................................",
    "...KKjjjKK.............................................",
    ".....KKK..............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a=t*Math.PI/36;
    const flex=(j,y)=>(51-y)*.032*Math.sin(a);
    bend(rail,flex);
    bend(pickets,flex);
    for(let k=0;k<3;k++){
      const light=pulse(t,10+k*8,15+k*8,18+k*8,24+k*8);
      if(light>.2){
        for(const y of [35-10*k,49-10*k]){
          const x=7+20*k+Math.round(flex(0,y))+Math.round(2*light)-2;
          line("W",x,y-1,x+1,y-1);
          if(light>.6)dot(x,y,"C");
        }
      }
    }
    return canvas;
  };
})();
return fence_iso;
}
]);
