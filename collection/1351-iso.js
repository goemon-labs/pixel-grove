window.pixelBatch("1351-iso",[
function(){
const grassblock_iso = (() => {
  // 草地ブロック　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#f1fb80", O: "#c36b32", H: "#703422",
    w: "#dfbe90", y: "#988472", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38", T: "#e99147", J: "#9c4926",
    k: "#63515a"
  };
  const loam = { x: 0, y: 4, rows: [
    ".............................KKK.............................",
    "...........................KKOOOKK...........................",
    ".........................KKOOOOOOOKK.........................",
    ".......................KKOOOOOOOOOOOKK.......................",
    ".....................KKOOOOOOOOOOOOOOOKK.....................",
    "...................KKOOOOOOOOOOOOOOOOOOOKK...................",
    ".................KKOOOOOOOOOOOOOOOOOOOOOOOKK.................",
    "...............KKOOOOOOOOOOOOOOOOOOOOOOOOOOOKK...............",
    ".............KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.............",
    "...........KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK...........",
    ".........KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.........",
    ".......KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.......",
    ".....KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.....",
    "...KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK...",
    ".KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK.",
    "KTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTK",
    "KJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHK",
    "KJJJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHHHK",
    "KJJJJJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHHHHHK",
    "KHJJJJJJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHHHHHHHK",
    "KJHHJJJJJJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHHHHHHHHHK",
    "KJJJHHJJJJJJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHHHHHHHHHHHK",
    "KJJJJJHHJJJJJJJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOTTHHHHHHHHHHHHHHK",
    "KJJJJJJJHHJJJJJJJTTOOOOOOOOOOOOOOOOOOOOOOOTTHHHHHHHHHHHHHHHHK",
    "KJJJJJJJJJHHJJJJJJJTTOOOOOOOOOOOOOOOOOOOTTHHHHHHHHHHJJJJJJJHK",
    "KOOOOOOJJJJJHHJJJJJJJTTOOOOOOOOOOOOOOOTTHHHHHHHHHHHHJJJJJJJHK",
    "KOOTTTOJJJJJJJHHJJJJJJJTTOOOOOOOOOOOTTHHHHHHHHHHHHHHJJJJJJJHK",
    "KOOTTTOJJJJJJJJJHHJJJJJJJTTOOOOOOOTTHHHHHHHHHHHHHHHHJJHHHJJHK",
    "KOOOOHHHHHHHHJJJJJHHJJJJJJJTTOOOTTHHHHHHHHHHHHHHJJJJJHyyyHHHK",
    "KOOOHwwwyyHHHJJJJJJJHHJJJJJJJTTTHHHHHHHHHHHHHHHHJJJJJHyyyHHHK",
    "KOOOHyyyyyHHHOOOOOOOJJHHJJJJJJHHHHHHHHHHHHHHHHHHHHJJHkyyykHHK",
    "KJJHkyyyyykHJTTTTOOOJJJJHHJJJJHHHHHHHHHJJJJHyyyyyyHJJHkkkHHHK",
    "KJJJHkkkkkHJJTTTTOOOJJJJJJHHJJHHHHHHHHHJJJJHyyyyyyyHHHkkkHHHK",
    "KJJJOHkkkHOJJOOOOOOOJJJJJJJJHHHHHHHHHHHJJJHkkyyyyykkHHHHHHHHK",
    "KJJJJJHHHJJJJJJOOOOOOOJJHHHHJJHHHHHHHHHJJJJHkkkkkkkHHHHHHHHHK",
    "KJJJJJJJJJJJJJJOOOOOOOJJHHHHJJTHHHHHHHHJJJJJHkkkkkHHHHHHHHHHK",
    "KJJJJJJHHHJJJJJOOOOOOHHHHHHHJJTJJJJJJHHJJJJJJHHHHHHHJJJJHHHHK",
    "KJJJJJJHHHJJJJJHHHOOHwwwwyyHJJTJJJJJJHHHHHHHHHHHHHHHJJJJHHHHK",
    "KJJJJJJHHHJJJJHwwyHJHyyyyyyyHJTJJJJJJHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHJJJJJJJJJOOHyyyHHkkyyyyykkHTJJJJJJHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHJJJJJJJOHkyyykHHkkkkkkkHJTJJJHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKHHHHJJJJJJJHkkkHJJHkkkkkHHHTJJHyyyyyHHHHHHHHHHHHHHHHHHHKK.",
    "...KKHHHHJJJJJHkkkHJJJHHHHHHHHTHHHyyyyyHJJHHHHHHHHHHHHHHKK...",
    ".....KKHHHHJJJJHHHJJJJHHHHOOOOTHHkyyyyykHJHHHHHHHHHHHHKK.....",
    ".......KKHHHHJJJJJJJJJHHHHOTTTTHHHkkkkkHJJHHHHHHHHHHKK.......",
    ".........KKHHHHJJJJJJJHHHHOTTTTJJJHkkkHHHHHHHHHHHHKK.........",
    "...........KKHHHHJJJJJJJJJOOOOTJJJHHHHHHHHHHHHHHKK...........",
    ".............KKHHHHJJJJJJJOOOOTJJJHHHHHHHHHHHHKK.............",
    "...............KKHHHHJJJJJOOOOTJJJHHHHHHHHHHKK...............",
    ".................KKHHHHJJJJJJJTHHHHHHHHHHHKK.................",
    "...................KKHHHHJJJJJTHHHHHHHHHKK...................",
    ".....................KKHHHHJJJTHHHHHHHKK.....................",
    ".......................KKHHHHJTHHHHHKK.......................",
    ".........................KKHHHHHHHKK.........................",
    "...........................KKHHHKK...........................",
    ".............................KKK............................."
  ] };
  const sod = { x: -1, y: -1, rows: [
    "...............................K...............................",
    ".............................KKYKK.............................",
    "...........................KKYYLYYKK...........................",
    ".........................KKYYLLLLLYYKK.........................",
    ".......................KKYYLLLLYYYLLYYKK.......................",
    ".....................KKYYLLLLLLLLYLLLLYYKK.....................",
    "...................KKYYLLLLLLLLLLLLLLLLLYYKK...................",
    ".................KKYYLLLLLYYYYYYYYYLLLLLLLYYKK.................",
    "...............KKYYLLLLLLLLLYYYYYYYLLLLLLLLLYYKK...............",
    ".............KKYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLYYKK.............",
    "...........KKYYLLYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLYYKK...........",
    ".........KKYYYYYYLLYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLYLKK.........",
    ".......KKYYLLYYYYLLLLLLLLLLLLLLLYYYYYYYYYLLLLLLLLLLLLLKK.......",
    ".....KKYYLLLLLLLLLLLLLLLLYYYYLLLLLYYYYYYYLLLLLLLLLLLLLLLKK.....",
    "...KKYYLLLLLLLYYYYYYYYLLLLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKK...",
    ".KKYYLLLLLLLLLLLYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKK.",
    "KYYLLYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUULLLLLLLLLLLK",
    "KULLLLLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUULLLLLLUK",
    "KULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUULLLLLLLLLLLLLUULLLLUUUK",
    "KUULULLLLLLLLLLLLLLYYYYYYYLLLLLLLLLLLLLULLLLLLLLLLLLLLLLLUUUUUK",
    "KNUUUULULLLLLLLLLLLLLYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNK",
    "KNUUUULULLLLLLLLLLLLLLLUUUUUULLLLLLLLLLLLLLLLLLLLLLLLUUNUNUUUNK",
    "KNNNUUUNULULLLLLLLLLLLLLLUUUULLLLLLLLLLLLLLLLLLLLLLUUUUNNNUUUNK",
    "KVNNUUUNUUNULULLLLLLLLLLLLLLLLLLLLUUUUUUUULLLLLLLUUUUUUNNNNNNVK",
    "KVNNNUUNNNNNLULLLLLLLLLLLLLLLLLLLLLLUUUUUULLLLLUUUUUUUUVNVNNNVK",
    ".KVVNNUVNNNNNUULULLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNUNNNNVVVNNNK.",
    ".KVVNNNVNNVNNUUUUULULLLLLUUUUULLLLLLLLLLLLLUUUUUUNNNNNNKVKVVVK.",
    "..KKVNNKVVVVNUUUUULULLLLLLLUUULLLLLLLLLLLUUUUUUUUNNNNNNKKKVVVK.",
    "...KVVNKVVKVVNUUUUUUULULLLLLLLLLLLLLLLLUUUUUUUUUUVNVVVVK..KKK..",
    "....KVVKKK.KVNUUUUUNUUNULULLLLLLLLLLLUUUNNNNUNUUUVVVVVVK.......",
    ".....KVK....KNNNUUUNUUNNLULLLLLLLLLUUUUUNNNNNNUUUKVKKKK........",
    "......K.....KVNNUUUNNNNNNNULULLLLUUUUNUNNNNNNNNNNKK............",
    "............KVNNNUUVNNVNNNUUUULUUUUUUNNNVVVVNVNNNK.............",
    ".............KVVNNUVNNVVNNNNUULUUUUUUNNNVVVVVVNNNK.............",
    ".............KVVNNNKVVKVVVNNUUUUUUNNNVNVKKKKVKVVVK.............",
    "..............KKVNNKVVKKVVNNNUUUUUNNNVVVK...KKVVVK.............",
    "...............KVVNKKK..KKVVNNUUUUNNNKVK......KKK..............",
    "................KVVK.....KVVNNNNUNVVVKK........................",
    ".................KVK......KKVNNNNNVVVK.........................",
    "..................K........KVVNNNNKKK..........................",
    "............................KVVVNVK............................",
    ".............................KVVVVK............................",
    "..............................KKVK.............................",
    "................................K.............................."
  ] };
  const blade = { x: -3, y: -5, rows: [
    "VV...VV.",
    "VNV.VLN.",
    ".VNVLNV.",
    ".VUNUVVV",
    "..VUNUN.",
    "...VNV.."
  ] };
  const tuft = { x: -5, y: -7, rows: [
    "....VV.....",
    "VV..VLV..VV",
    "VNV.VLNVVLN",
    ".VNVVLNVUNV",
    ".VULVUUUNV.",
    "..VUNUUNV..",
    "...VNUUNVV.",
    "....VVNV..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 56;
    paint(loam);
    paint(sod);
    const phase=t*Math.PI/28;
    for(const [x,y,source] of [[10,15,9],[23,19,20],[33,8,31],[48,17,41]]){
      const sway=Math.sin(phase-source*.122);
      bend(x===10||x===48?blade:tuft,(j,h)=>x-h*sway*.36,y);
    }
    return canvas;
  };
})();
return grassblock_iso;
},
function(){
const furrows_iso = (() => {
  // 耕した畑　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#ad5b2c", H: "#692e25", T: "#d9813d",
    I: "#ffa858", J: "#894123", j: "#431c27"
  };
  const dirt = { x: -1, y: 5, rows: [
    "...............................K...............................",
    ".............................KKjKK.............................",
    "...........................KKjjjjjKK...........................",
    ".........................KKjjjjjjjjjKK.........................",
    ".......................KKjjjjjjjjjjjjjKK.......................",
    ".....................KKjjjjjjjjjjjjjjjjjKK.....................",
    "...................KKjjjjjjjjjjjjjjjjjjjjjKK...................",
    ".................KKjjjjjjjjjjjjjjjjjjjjjjjjjKK.................",
    "...............KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK...............",
    ".............KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.............",
    "...........KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK...........",
    ".........KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.........",
    ".......KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.......",
    ".....KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.....",
    "...KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK...",
    ".KKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.",
    "KHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHK",
    "KJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHK",
    "KJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHK",
    "KJHJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHK",
    "KJJHHJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHK",
    "KJJOOOOJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHK",
    "KJJOOOOHHJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHHHK",
    "KJJJJJJJJHHJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHjjjHHHK",
    "KJJJJJJJJJJHHJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHjjjHHHK",
    "KJjjJJJHHHHHHHHJJJHHjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHJJJJJHHjjHK",
    "KjJJjjJHHHHHHJJHHJJJHHjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHJJJJJjjHHjK",
    "KjjjJJjjJJJJJOOOOHHJJJHHjjjjjjjjjjjjjjjHHHHHHHHHHJJJJJHjjHHjjjK",
    ".KjjjjJJjjHHHOOOOJJHHJJJHHjjjjjjjjjjjHHHHHHHjjjjHJJJJJjHHjjjjK.",
    "..KKjjjjJJHHHHJJJJJJJHHJJJHHjjjjjjjHHHHHHHHHjjjjHHHjjHHjjjjKK..",
    "....KKjjjjJJjjJJJJJJJOOOOJJJHHjjjHHHHHHHHHHHHHHHHjjHHjjjjKK....",
    "......KKjjjjJJjjJJJHHOOOOHHJJJHHHHHHHJJJHHHHHHHjjHHjjjjKK......",
    "........KKjjjjJJjjJHHHHJJJJHHJJjHHHHHJJJHHHHHjjHHjjjjKK........",
    "..........KKjjjjJJjjJJJJJJOOJHHjHHHHHHHHHHHjjHHjjjjKK..........",
    "............KKjjjjJJjjJJHHOOHJJHHHJJJJHHHjjHHjjjjKK............",
    "..............KKjjjjJJjjHHHHHJJjHHJJJJHjjHHjjjjKK..............",
    "................KKjjjjJJjjJJJJOOHHHHHjjHHjjjjKK................",
    "..................KKjjjjJJjjJJOOHHHjjHHjjjjKK..................",
    "....................KKjjjjJJjjJjHjjHHjjjjKK....................",
    "......................KKjjjjJJjjjHHjjjjKK......................",
    "........................KKjjjjJjHjjjjKK........................",
    "..........................KKjjjjjjjKK..........................",
    "............................KKjjjKK............................",
    "..............................KKK.............................."
  ] };
  const west = { x: 0, y: 1, rows: [
    "..............................j........",
    "..........................jjjjTjjjj....",
    "........................jjTTTTTTTTTj...",
    "......................jjTTTTTTTTTIITj..",
    "...................jjjTTTTTTTTTTTOTTOj.",
    ".................jjTTTTTTTTTTTOOOOOOOJj",
    "................jTTTTTTTTIIOOOOJJJJJJHj",
    "..............jjTTTTTTTOOOJJOJOHHJJJHjj",
    ".............jTTTTTTTTTOOOOOJHHHHjHJHjj",
    ".........jjjjTTTTIITTTTOOOOOJHHjjjHHjjj",
    ".......jjTTTTTTIITIITTTOOOOJJHHjjjHHjjj",
    "......jTTTTTTTTTOOOOOOOJJJJJHjjjjjjjjj.",
    ".....jTTTTTTTTOOOJOOJJJJJJHHjjjjjjjjj..",
    "...jjTTTTTOOOOOJJJJJJHjHjjjjjjjjjjjj...",
    "..jTTTTTIIOJOOOJJJJHHjjjjjjjjjjjjjj....",
    ".jTTTTTTTTTIIOOJJJHHHjjjjjjjjjjjjj.....",
    ".jIITTTTTIITJJJJJHHjjjjjjjjjjjjj.......",
    "jTTTTTTTTTTOOJJJHHjjjjjjjjjjjj.........",
    "jTTIIOOOOOOOJJHjjjjjjjjjjj.............",
    "jOOOOJJJJJJJHjjjjjjjjjjjj..............",
    ".jOOOJJHJJJHjjjjjjjjjjjj...............",
    ".jOJOJHHHHHHjjjjjjjjjj.................",
    "..jJJHHjjHHjjjjjjjjj...................",
    "...jjjjjjjjjjjjj.......................",
    ".....jjjjjjjjj.........................",
    ".......jjjjj..........................."
  ] };
  const middle = { x: 10, y: 6, rows: [
    "..........................jjjjjjjjj.....",
    "........................jjTTTTTTTTTjj...",
    ".......................jTTTTTTTTTTOOJj..",
    "......................jTTTTTTTTTTTOOJJj.",
    "...................jjjTTTTTTTTIITOOOJJj.",
    "................jjjTTTTTTTTTTTTIIOJOJHHj",
    "..............jjTTTTTTTTTTTOOOOOOOJJHjjj",
    ".............jTTTTTTTTIITOOJJJJOOJHjjjjj",
    "............jTTTTTTTJJOJJOJJHjJHJJHjjjj.",
    ".........jjjTTTTTTTTOOOOOOJHjjHHJHjjjjj.",
    "......jjjTTTTTTTTTTTOOJOJJJHjjjjJHjjjj..",
    "....jjTTTTTTTTTOOOTOOOOOOJJHjjjjJHjjj...",
    "...jTTTTTTTTTIIOJOOOJJOJJJJjjjjjHjjj....",
    "..jTTTTTTTTTTOOOOJJJJHJJJjjjjjjjjjj.....",
    ".jTTTTTIITTOOOJJJJjjjjjHjjjjjjjjjj......",
    ".jTTTIITTTTOOOOOJHjjjjjjjjjjjjjjj.......",
    ".jTTTTOTIIOOOOOJJHjjjjjjjjjjjjjj........",
    "jTTTTTIITJJOJJJJJHjjjjjjjjjjjjj.........",
    "jTTTTTTOOOOJJJJJJjjjjjjjjjjj............",
    "jOOOOOOOJOJHHHHHjjjjjjjj................",
    ".jJJJJJJJJHjjjjjjjjjjjj.................",
    ".jHHHHHJHjjjjjjjjjjjjj..................",
    "..jjjjHHjjjjjjjjjjjjj...................",
    "....jjjjjjjjjjjjjj......................",
    ".....jjjjjjjjj.........................."
  ] };
  const east = { x: 21, y: 11, rows: [
    "..........................jjjjjjj.....",
    ".......................jjjTTTTTTTjj...",
    "......................jTTTTTTTTOOOOj..",
    ".....................jTTTTTIITTOOJJJj.",
    "...................jjTTTTIITTTTOJJJJHj",
    "................jjjTTTTTTTTTIIOOOJJJHj",
    "..............jjTTTTTTTTTTOOOJJOJJHHHj",
    "............jjTTTTTTTTTTOOOJOTOJJJHjjj",
    "...........jTTTTTTTTOOOOJJOOJJJJjjjjjj",
    ".........jjTTTTTTTIIOJJJJHjJJHHjjjjjj.",
    "......jjjTTTTTTTTOOJJOOJjjjJHHjjjjjj..",
    "....jjTTTTTTIITTTOTOOOJJjjjHHjjjjjjj..",
    "...jTTTTTTIITJJTOOOOOOJJHjjHHjjjjjj...",
    "..jTTTTTTTTIITOJOOJOOJJHjjjjjjjjjj....",
    ".jTTTTTTTTTTTOJJHJJHJJHjjjjjjjjjj.....",
    ".jTTTTTOOOOOOJJHjHHjHHjjjjjjjjj.......",
    "jTTIITOOOJJJJJHjjjjjjjjjjjjjjj........",
    "jTTTOOOOOJJJJJjjjjjjjjjjjjjjj.........",
    "jOTTJJOJJJJJJHjjjjjjjjjjjjj...........",
    ".jOOOOJJOHJHHjjjjjjjjjjjj.............",
    ".jJJJJHHjjjjjjjjjjjjj.................",
    "..jHHjjjjjjjjjjjjjjj..................",
    "...jjjjjjjjjjjjjjjj...................",
    ".....jjjjjjjjjjjj.....................",
    "..........jjjjj......................."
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
    const t = frame % 60;
    paint(dirt);
    for(let i=0;i<3;i++){
      const ridge=[west,middle,east][i];
      const cycle=(t+60-i*8)%60;
      each(ridge,(x,y,c)=>{
        const along=Math.max(0,Math.min(32,(30+i*10-x+2*(y-8-i*5))*.75));
        const height=pulse(cycle,along*.5,6+along*.5,9+along*.5,21+along*.5);
        const dy=Math.round(2.8*height);
        if(dy>0)line(c,x,y-dy+1,x,y);
        dot(x,y-dy,c);
      });
    }
    return canvas;
  };
})();
return furrows_iso;
},
function(){
const lavapool_iso = (() => {
  // 溶岩だまり　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26152b", D: "#442032", B: "#803334", R: "#ff4822",
    E: "#de261a", M: "#9c1123", G: "#ffaf0a", Y: "#ffea48",
    o: "#ff620b", F: "#fff2ce", I: "#fff68b"
  };
  const lake = { x: -1, y: 0, rows: [
    "......................................KKKK.....................",
    "....................................KKDDDDKKKK.................",
    "..................................KKDDDDDDDDDDK................",
    "............................KKKKKKDBRDDDMMMDDDDK...............",
    "..........................KKDDDDDDBRBRRBMMMMMDDDK..............",
    "....................KKKKKKDDDDDDDBRBBBBDEEMMMMMDDKK............",
    "...............KKKKKDDDDDDBRRDDDMDDDDDDDEEEMMMMDDBRK...........",
    "..............KBRRDDDDDDBRRBBRRBMMDDDDDDooooEMMMBRRBK..........",
    ".............KBRBBRRRBDMDDDDDDDDEEEoDDoooooooEMBRBBDK..........",
    ".............KBRBBBBBDMMMDDDDDDDEooooooooGooooEDDDDDK..........",
    "............KBRBBBBBDDMEEEEDDDoooooooooGYYYYoooMDDDDK..........",
    "...........KKDDDDDDDDDEEEEEEoooooooooGGGGGYGoooMMDDDK..........",
    ".......KKKKDDDDDDDDDDDEEEooooooooGGGGGGGGYGooooEMMDDDKKK.......",
    "....KKKDDDDDDDMMDDDEEEoooooGGGGGGGGGGGGGGGoooooEMMDDDBRRKKK....",
    "...KDDDDDDMMMMMMEEooooooGGGGYYYYYGGGGGGGooooooEEEMMMBRBBRRBK...",
    "..KDBRDMMMMMMMEEoooooYYYYYYYYYYGGGGGGoooooooooEEEEEBRBBBBBDK...",
    "..KBRBRRBMMMEEoooooYYYYIIIIIIIGGGGGGoooooooooooEEEEDDDDDDDDDK..",
    ".KDBRBBBDMEEooooGYYYIIIYYYYYYGGGGGGGGooooooooooooooEDDDDDDDDK..",
    ".KBRBBBDDEEoooGYIIIIGGGYYYYYYYYGGGGGGGoooooooooooooooEDDDMMDDK.",
    "KDDDDDDDDooGGYIIGGGGGGGGoYYYYYYYYYGGGGGGGGGGGGGGooooooEEEMMDDK.",
    "KDDDDDDDDGGGGGGGGGooooooooooYYYYYYYYYYGGGGGGGGGGGGoooooEEEMMDDK",
    "KDDMMDDooooooooooooooooooooYYYYYYYYYYYYYYGGGGGGGGGGGooooEBRMDDK",
    "KDDMMEEooooGGooooooooooooYYYYYYGGGGGooooGGGGGGGGGGGGGooEBRBRBDK",
    "KDDDMMEooooooGGGoYYYYYYYYYYYYGGGGoooooooooGGGGYYYYYooooEBRBBDDK",
    "KDDDMMEBRDoooooooooYYYYYYYYGGGGoooooooooooYYBRRRooooooEBRBBDDDK",
    "KDDDDMBRBRRBoGGGGGGGGGYYYGGGGGooooooooooYYooBRBBRRRBoEMDDDDDDDK",
    "KKDDDBRBBBBDEEEGGGGGGGGGGGGGooooooEEEooooooBRBBBBBBDMMDDDDDDDKK",
    ".KDDDDDDDDDDEEBRDGGGGGGoooooooBRRREEEEEooooBRBBBBBBDMDDDDDDDDK.",
    ".KMDDDDDDDDDMBRBRRBoooYYYYoooEBRBBRRRBEEEEBRBBBBBBDDDDDDDDDDKK.",
    ".KMDDDDDDDMMMBRBBBDoooooooEEEBRBBBBBBDEEEEDDDDDDDDDDDDDDDDKKK..",
    ".KMDDDDDDDDDBRBBBDDooooEEEEEEBRBBBBBBDEEEMMDDDDDDDDDBDDDKKKK...",
    ".KKDDDDDDDDDDDDDEDDEEEEEEEEEBRBBBBBBDDEMMDDDDDDDDDDDBMDKKK.....",
    "..KKDDDDDDBDDDDDDEDMMEEEEEMMDDDDDDDDDDMMDDDDDDDDDDDBDMDK.......",
    "...KDDDDDDDBDDDDDMEMMMMMMMMMMDDDDDDDDDMDDDDDDDDDDBBDDMKK.......",
    "...KKDDDDDDBDDDDDDMEMMMMMMMDDDDDDDDDDMDDDDDDDDDBBDDDDKK........",
    "....KKKDDDDDBBDDDDDEDDMMMDDDDDDDDDDDMDDDDDDDDDDDDDKKKK.........",
    ".....KKKKKKDDDBBDDDEDDDDDDDDDDDDDDDDMDDDDDDDDDKKKKKKK..........",
    ".......KKKKKKDDDDDDEMDDDDDDDDDDDDDDDMDDDDDDDDKKKKK.............",
    "...........KKKDDDDDMMDDDDDDDDDDKKDDDMDDDDDDKKK.................",
    ".............KKKDDDMMDDDDDDDDDKKKKKDMDDDDDKKK..................",
    "..............KKKDDMMDDDDDDDKKK..KKKKKKKKKK....................",
    "................KKKKKKDDDDDKKK.....KKKKKKK.....................",
    ".................KKKKKKKKKKK...................................",
    "......................KKKKK...................................."
  ] };
  const bubble = { x: -6, y: -9, rows: [
    ".....GGG.....",
    "...GYYYGGG...",
    "..GFFIIGGGo..",
    "..YFFIYGGGo..",
    ".GIIIIGGGGoE.",
    ".GGYYGGGGGoE.",
    ".GGGGGGGGGoE.",
    ".GGGGGGGGoEM.",
    "MGGGGGGGooEMM",
    "MMYYGGooYYMMM",
    "YYEoYYYYEMMYY",
    "..YEEEEMMMY..",
    ".....MMM....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(lake);
    for(const [x,y,lag] of [[15,22,10],[36,14,23],[32,25,36],[46,22,51]]){
      const u=(t+lag)%60;
      if(u<17){
        const s=.28+u*.046;
        stretch(bubble,0,0,s,s,x,y);
      }else if(u<25){
        const d=u-17, h=Math.round(d*(7-d)*.26);
        for(const sign of [-1,1]){
          disc("Y",x+sign*Math.round(2+.52*d),y-1-h,d<5?1:0);
          line(d<4?"F":"G",x+sign*4-2,y+1,x+sign*4+1,y+1);
        }
      }
    }
    return canvas;
  };
})();
return lavapool_iso;
},
function(){
const icicle_iso = (() => {
  // つらら　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162859", C: "#dbf1ff", W: "#fffef9", b: "#0b61bb",
    a: "#153b84", c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };
  const ice = { x: -17, y: -2, rows: [
    ".................KKKKK.............",
    "...........KKKKKKnnnnnKKKKK........",
    ".......KKKKnnnnnnnWWWWnnnndKKK.....",
    ".....KKdnnnnWWWWWWWWWWWWWWnnndK....",
    "....KdnnnWWWWWWWWWWWWWWWWWWWnndK...",
    "..KKdnnWWWWWWWWWWWWWWWWWWnnnnnndK..",
    ".KdnnWWWWWWWWWWWWWWWWnnnnnnnnnnndK.",
    "KdnnWWWWWWWWWWWWWWWWnnnnnnnnnnnnndK",
    "KaddnWWWWWWWWWWWWWnnnnnnnnnnnCCndaK",
    ".KddCCCWWWWWWnnnnnnnnnnnnnnCCnddbaK",
    ".KbbdddCCCCnnnnnnnnnnnnnnCCndddbaK.",
    ".KabccdddddCCCCCCCCCCCCCCddddbbbaK.",
    "..KbccnWWddddddddddddddddddbbnbbaK.",
    "..KbbccnWWWWnnnnddddddddbbbbbnbaaK.",
    "..KbbccnWWWWnnnndddCdcccbbbbnbbaK..",
    "..KWWccnWWWWnnnndddCdcccbbbbnbCaK..",
    "...KWWWWWWWWWnnndddCdccbbbbnCCaaK..",
    "...KWWWWWWWWWnnndddCdccbbbCCCCaK...",
    "...KbCWWWWWWWWWndddCdCCCCCCCCaaK...",
    "...KaCCCCWWWWWWWWWCCCCCCCCCbbaK....",
    "...KabbCCCCCCCCCCCCCCCCCCbbdaaK....",
    "...KaabbbCCCCCCCCCCCCCCbbddbaaK....",
    "...KaabccbbCCCCCCCCCCbbddnbbaaK....",
    "...KaaabcnWbbbbbbbdddddbbnbbaaK....",
    "....KaabcnnWWWnnddCdccbbnbCCaaK....",
    "....KaCWWnnnWWnnddCdccbbCCCbaK.....",
    ".....KaCCWWWWWnnddCdccCCCCCaaK.....",
    "......KaCCCCWWWWWWWWCCCCCCbaK......",
    "......KaaCCCCWCCCCCCCCCCnnaaK......",
    ".......KaacCCWCCCCCCCCnnbbaK.......",
    ".......KaacnnWnCCCCCnnbbbaaK.......",
    ".......KaabcnnWnnnnncbbbbaK........",
    "........KaacnnWdddCccbCbbaK........",
    "........KaaCCnWddCdcCCbbaaK........",
    "........KaaannCCdCCCcnbbaK.........",
    ".........KaaccnnCCdnncbbaK.........",
    ".........KaaacddnnncbcbaaK.........",
    "..........KaaccddCdccbbaK..........",
    "...........KaccddddccbaaK..........",
    "............KacddddcbaaK...........",
    "............KacddddcbaK............",
    ".............KacdddbaaK............",
    ".............KacddcbaK.............",
    "..............KcddcbaK.............",
    "..............KacdcbK..............",
    "..............KacdbaK..............",
    "..............KabcbaK..............",
    "...............KbcbaK..............",
    "...............KabaK...............",
    "...............KabaK...............",
    "...............KaaaK...............",
    "................KaK................",
    "................KaK................",
    ".................K................."
  ] };
  const drop = { x: -4, y: -5, rows: [
    "....K....",
    "...KbK...",
    "..KbbbK..",
    "..KnndbK.",
    ".KnnndcK.",
    "KbWWndcbK",
    "KbWWddcbK",
    "KbdddcnbK",
    "KbcccnbbK",
    ".KbbnbbK.",
    "..KbbbK..",
    "...KKK..."
  ] };
  const bead = { x: -1, y: 0, rows: [
    ".K.",
    "KbK",
    "KnK",
    ".K."
  ] };
  const pearl = { x: -2, y: -1, rows: [
    "..K..",
    ".KbK.",
    "KbdbK",
    "KWnbK",
    "KbcbK",
    ".KbK.",
    "..K.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 10, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const t = frame % 54;
    paint(ice);
    const u=(t+23)%54;
    if(u<36){
      const scale=.3+.7*pulse(u,3,24,31,36);
      const fall=u<29?0:Math.round((u-29)**2*.23);
      if(scale<.43)paint(bead,0,49+fall);
      else if(scale<.68)paint(pearl,0,49+fall);
      else stretch(drop,0,-3,scale,scale,0,51+fall);
    }
    if(u>4&&u<18)shine(-8,14,Math.round(pulse(u,4,10,11,18)*2));
    return canvas;
  };
})();
return icicle_iso;
},
function(){
const bramble_iso = (() => {
  // いばら　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c36b32", V: "#0a4135", N: "#076644",
    U: "#25a648", L: "#99e350", T: "#e99147", I: "#ffc779",
    J: "#9c4926", j: "#49212b"
  };
  const vine = { x: -2, y: -3, rows: [
    "................................K.............................",
    "...............................KjK............................",
    "..............................KjjjK...........................",
    "..............................KjjjjK..........................",
    "..............................KjOjjK..........................",
    "..............................KjOOjjK...............KKKK......",
    "..............................KjOOjjjK.............KLUUUKKK...",
    "..............................KjOIOjjjK...........KUUUUNNNNK..",
    ".............................KjjOIOOjjKKK.........KLLUUNNNNNK.",
    "............................KKjjOOIOjjjUUKKK.....KLLNUVVVNNNK.",
    "...........................KUUjjOOIOOjjjUUUUKK...KUUNNNVVVVVVK",
    "..........................KLUUjjOOIOOjjjLUUUUNK..KNNVVVVVVVVVK",
    ".........................KUUNUjjjjjOOOjjjLLUUUUKK.KKKKNNNVVVVK",
    "........................KUUUUUjjjjjjjjjjLUULLUUUUKKK.KNNVVVVVK",
    ".......................KUUNUUUUjjjjjjjjUULLULLUUUUUUKUNNLVVVVK",
    ".......................KUUUUUULNjjjjjUUUUUULUULLLLLLUUNNLVVVVK",
    "......................KUUNUUULNNNNjNNNNNUUUjLLUUUUUUUUNLVVVVVK",
    "......................KUUUUUULNNNNVVNNNNNNjjjjUUUUUUUNNLVVVVVK",
    ".....................KUUNUUULNNNVVVVVVVVVNjjJjjjUUUUUUNNVVVVK.",
    ".....................KUUUUULNNNNVVVVVKKKKjjjJJjjjUUUVNNVVVVK..",
    ".....................KUNUUUUNNNVVVVKK...KjjJJJJjjjNNNVVVVVVK..",
    ".....................KUNUUUNNNNVVVK.....KjjJJJjjjNVVVVVVVVK...",
    ".....................KNNUjjUNNVVVK......KjJJJjjjVVVVKKKKKK....",
    ".....................KNjjjjjNNNVVK.....KjjJJjjjKKKKK..........",
    "...................KKjjjJjjjNNNVVVK....KjJJjjjK...............",
    ".................KKjjjJTTjjjUNNVVNVK...KjJjjjK................",
    "...............KKjjjJTTJJjjjUNNNVNNK..KjjjjKK.................",
    "..............KjjjJTTJJJJJjjLUNNVVNVK.KjjjK...................",
    ".............KjjJJJJJJJJJJjjULNNNVVNNK.KjK..KK................",
    "..............KjjjjjjJJJJJjjUUUNNVVNNNK.K.KKjjK...............",
    "...............KKjjjjjjjjjjjUUUNNNVVNNK.KKjjjjjK..............",
    ".................KKKKjjjjjjjUUUUNNVVVNKKjjjOOjjK..............",
    ".....................KKKVjjNUUUUNNNVVjjjjOOOjjK...............",
    "........................KVVNNUUUUNNjjjOOIIOjjjK...............",
    "........................KNVVNUULUjjjOOIIOOjjjK................",
    ".........................KNVNNULjjOOIIOOOOjjjK................",
    ".......K.................KNVVUULjjjOOOOOOjjjK.................",
    "......KjK.................KNNUUUUjjOOOOOjjjjK.................",
    ".....KjjjK..............KKUNNUULUjjjjOOjjjjK..................",
    ".....KjjjjKK..........KKUUUNUUULNjjjjjjjjjjK..................",
    ".....KjjJjjjK.......KKUULUNUUULUNNjjjjjjjjK...................",
    ".....KjjTJjjjK....KKUUUUUUUUUULNNNjjjjjjjK....................",
    ".....KjjTJJjjjK.KKUUULUUUUUUULNNNNVjjjVKK.....................",
    ".....KjjJTJJjjjKUUUUUUUUUUUULNNNNVVVVVVK......................",
    "......KjJTJJJjjjUUUUUUNUUULLNNNNVVVVVVVK......................",
    "......KjJJTJJJjjjUUUUUNUULNNNNNVVVVVVVK.......................",
    "......KjJJTJJJjjjUUUUNNNNNNNNNVVVVVVVVK.......................",
    "......KjJJJJJJjjjjLNNUUNNNNNNVVVVVVVVK........................",
    ".....KUjjjjjjjjjjjNUUUNNNNNNVjjVVVVVK.........................",
    "....KUUjjjjjjjjjjNUUNNNNVVNjjjjjVVVVK.........................",
    "...KUUUjjjjjjjjUNNNNVNNUjjjjjjjjVVVK..........................",
    "..KUUUUUjjjUUUUUNNNNUUjjjjjJJJjjVKK...........................",
    "..KUUUULLUNNUNNNNNUUVjjjJOJJJJjjK.............................",
    ".KVVVVVVNNNNNNNVUUVVVVjjjJOJJJjjK.............................",
    "KUVNNNNNVNNNNNVUVNVVVVVjjJOJJJjjK.............................",
    "KUVNUNNNNVNNNUUNVVVVVVVjjjJOJjjjK.............................",
    "KUVNNUNNNNVUUVVVVVVVVVVKjjjOJjjK..............................",
    "KUVNNNUNNNVVVVVVVVVKKKK.KjjJJjjK..............................",
    "KNVNNNNUNNVVVVVKKKK......KjjJjjK..............................",
    ".KNVNNNNNNVVVVK..........KjjjjjK..............................",
    "..KNVNNNNNVVKK............KjjjjK..............................",
    "...KVVVVVVVK...............KjjjK..............................",
    "....KKKKKKK.................KjK...............................",
    ".............................K................................"
  ] };
  const leaf = { x: -1, y: -1, rows: [
    ".KKKKKKKKKKK.............",
    "KVVVVVVVVVVVKK...........",
    "KVVVUUUUUUUVVVKK.........",
    ".KVVVVLLLUUUUVVVKK.......",
    ".KVVNNVVULLLUUUVVVK......",
    "..KVVNNNVUUULLUUUVVK.....",
    "..KVVNNNNVVUUULLUUVK.....",
    "...KVVNNNUNVUUUUUUVVK....",
    "...KVVNNNNUNVVUUUUUVK....",
    "....KVVNNNNUNNVVUUUUVK...",
    "....KVVNNNNUNNNNVUUUUVK..",
    ".....KVVNNNNUNNNNVVUUVK..",
    "......KVVVNNNNNNNNNVVUVK.",
    ".......KVVVVVVNNNNNNNVVK.",
    "........KKVVVVVVVVVVNNNVK",
    "..........KKKKVVVVVVKKKK.",
    "..............KKKKKK....."
  ] };
  const sprout = { x: -1, y: -1, rows: [
    ".KKK...................",
    "KVVVKKKK...............",
    "KVUUVVVVKK.............",
    ".KVULLUUVVKK...........",
    ".KVNUULLLUVVKK.........",
    ".KVVNUUUULLUVVK........",
    ".KVVNNUVUUULUVVK.......",
    "..KVVNLNVUUULLUVK......",
    "..KVVNNLNVVUUULUK......",
    "...KVVNLNNNVUUUUUK.....",
    "....KVVNLNNNVVUUUVK....",
    ".....KVVVNNNNNVVUUVK...",
    "......KVVVVVNNNNVVNVK..",
    ".......KKVVVVVVNNNVVK..",
    ".........KKVVVVVVVNNVK.",
    "...........KKVVVVVVVVVK",
    ".............KKKKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase=t*Math.PI/32;
    const lean=y=>Math.sin(phase-y*.041)*Math.max(0,50-y)*.06;
    bend(vine,(j,y)=>lean(y));
    const flutter=Math.sin(phase-1.6);
    bend(leaf,(j,y)=>30+lean(39)+y*.22*flutter,39);
    bend(sprout,(j,y)=>4+lean(17)+(14-y)*.2*flutter,3);
    return canvas;
  };
})();
return bramble_iso;
},
function(){
const puddle_iso = (() => {
  // 水たまり　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", W: "#fffef9", b: "#3285c7", a: "#224e88",
    c: "#53aced", d: "#7ed4fa", n: "#bbf9ff"
  };
  const water = { x: -1, y: 1, rows: [
    "......................................aaaaaaaaa.................",
    "....................................aabbbbbbbbbaa...............",
    "..................................aabbbccccccccbbaa.............",
    "................................aabbbccccccccccccbbaa...........",
    ".....................aaaaaaaaaaabbbbccccccnnndddcccbba..........",
    "...................aabbbbbbbbbbbbbccccccnnWWWnnnddcccba.........",
    ".................aabbbccccccccccccccccnWWWWWWWWWnnddccba........",
    "...............aabbbccccnnnnnnnnnnnnnWWWWWWWWWWnnnnddcba........",
    "..............abbbccnnnnnnnnnnnnnnnnnnnWWWWWnnnnnnnddccba.......",
    "..............abcccnnnWWWWWWnnnnnndnnnnnnnnnnnnnnnnnddcba.......",
    ".............abbccnnWWnnnnnndddddddddnnnnnnnnnnnddddddccba......",
    "............aabccnWWnddddddddddddddddddnnnnnddddddddddcbba......",
    "........aaaabbbcnnddddddddddddddddddddddnnddddCCCCdddccbba......",
    ".....aaabbbbbcdddddnnnnddddddddddddddddddddddddddddddcbba.......",
    "....abbbbcccddnnnnnnnnddddddddddddddddddddddddddddddcbbba.......",
    "...abbcccdddnnnnnnnnddddddddddddddddddddddddddddddddcbbaa.......",
    "..abbccdddnnnnnnnnddddddddddddddddddddddddddddddddddcbbbbaaa....",
    ".abcccddnWWWWWWWddddddddddddddddddddddddddddddddnnndddcccbbbaa..",
    "abcccdnWWnnnnnnnnnndddddddddddddddddddddddddddnnnnnnnnndccccbba.",
    "abccnWWnnnnnnnnnnnddddddddddddddddddddddddddnnnWWWWWWnnnndcccba.",
    "abbddnnnnnWWnnnnddddddddddddddddddddddddddnnnnnnnnnnnnnnnncccbba",
    ".abccddnnnnnddddddddddddddddddddddddddddnnnnnnnnnnnnndddddccccba",
    ".abbcccddddddddddddddddddddddddddddddddddnnnnnnddddccccccccccbba",
    ".abbccccccdddddddddddddddddddddddddddddddddnnccccccccccccccbbba.",
    "..abbcccccccddddddddddddddddddddddddddddddccbbbbcccccccbbbbbba..",
    "..abbbbccccccdddddddddCCdddddddddddddddndccbbbbbbbbbbbbbbbbba...",
    "...aabbbbccCCCdddddCCCdddddddddddddddnncccbbbbbbbbbbbbbbbbaa....",
    ".....aabbbbcccCCCCCWWddddddddddddddnnccccbbbbbaaaabbbbbaaa......",
    ".......aabbbcccddWWddccccdnnnnnnnnncccccbbbbaa....aaaaa.........",
    "........abbbccccddccccccccccccccccccccbbbbaa....................",
    ".........abbbcccccccccbbbbccccccccccbbbbba......................",
    ".........abbbbcccbbbbbbbbbbbbbcccbbbbbbbba......................",
    "..........aabbbbbbbbbbbbbbbbbbbbbbbbbbbba.......................",
    "............aabbbbbbbbbaaabbbbbbbbbbbbba........................",
    "..............aabbbaaaa...aaaabbbbbbaaa.........................",
    "................aaa...........aaaaaa............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 21, 1, 1);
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
    paint(water);
    for(const delay of [0,12]){
      const age=(t+17-delay+48)%48;
      if(age>=31)continue;
      const rx=2+age*.58,ry=1+age*.24;
      for(let i=0;i<104;i++){
        const a=Math.PI*i/52;
        if(age>20&&Math.cos(a*3+delay)<(age-26)*.19)continue;
        const x=30+Math.round(rx*Math.cos(a)),y=18+Math.round(ry*Math.sin(a));
        dot(x,y+1,age>22?"d":"c");
        dot(x,y,i<51||i>84?"W":"n");
      }
    }
    return canvas;
  };
})();
return puddle_iso;
},
function(){
const wave_iso = (() => {
  // 波　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", C: "#dbf1ff", W: "#fffef9", b: "#0b61bb",
    a: "#153b84", c: "#1095ee", Z: "#008ba8", X: "#16dabd",
    d: "#39d9ff", n: "#9af5ff"
  };
  const surf = { x: -1, y: 5, rows: [
    ".....................................KKKKKKKKKK.............",
    "...................................KKaaaaaaaaaaKK...........",
    "................................KKKaaaaaaaaaaaaaaK..........",
    "..............................KKaaaaaaaaaaaaaaaaaaK.........",
    ".............................KaaaaaaaaaabbbbbaaaaaaKK.......",
    "............................KaaaaabbbZXXZZZbbbbaaaaaaK......",
    "...........................KaaaaabbXXXXZcZZZZZZZZaaaaaK.....",
    "...........................KaaabXXXXXXccZZZZZZZZbbaaaK......",
    "..........................KaaaXXXXXdXccZZZZZZXXbbbbaaK......",
    ".........................KaaaXXXXXdXccZZZZXXXbbbbaaaK.......",
    "........................KaabXXXXXddcccXXXXbbbbbaaaaK........",
    "........................KabXXXXXddccXXZZbbbbaaaaaaaK........",
    ".......................KabXXXXXdddcXZZZbbbaaaaaaaaK.........",
    "......................KaaXXXXXdddcXZZZbbaaaaaaKKKK..........",
    "......................KaXXXXXddddcXZZbbaaaKKKK..............",
    ".....................KaaXXXXddddcXZZbbbaaK..................",
    ".....................KaXXXXdddddXcZZbbaaK...................",
    ".....................KaXXXdddddcXZZbbaaK....................",
    "....................KaaXXXdddddXcZZbaaK.....................",
    "....................KaXXXdddddcXcZZbaaK.....................",
    "....................KaXXXdddddcXdZbbaaK.....................",
    "...................KaaXXddndddcXdZbbaaK.....................",
    "...................KaaXXdnndddXZdbbaaK......................",
    "...................KaXXddnnddcXZdbbaaK......................",
    "..................KaaXXdnndddcXZdbbaaK......................",
    "..................KaaXddnndddccXdZbaaaK.....................",
    "..................KaXXdnnnddcccXdZbbaaK.....................",
    ".................KaaXddnnnddcccXZdbbaaaK....................",
    ".................KabXdnnnnddccccZdbbbaaK....................",
    "................KaaXdnnnndddccccZZdbbaaaK...................",
    "................KabXnnnnnddddcccZZdbbbaaKK..................",
    "...............KaaXdnnnnnddddcccZZZnbbaaaaKK................",
    "..............KaaXdnnnnnnndddccccZZZndbbaaaaKK..............",
    ".............KaaXdnnnnnnnndddXccccZZZnnbbbaaaaKKKKK.........",
    "............KKXXdnnnnnnnnnndddXXcccZZZZnbbbbaaaaaaaKKKK.....",
    "..........KKaXXXdnnnndddnnnddddXXccccZZZnnbbbbaaaaaaaaaK....",
    ".......KKKaaXXXdnnndddddddnndddXXXccccZZZZnnnbbbbbaaaaaaKK..",
    ".....KKaaaaXWWWWWWcccccdddddddddXXXccccZZZZZZnCCCCCCCCaaaaK.",
    "....KaaaWWWWnnnnnccccccccccccddddcccccccZZZZZZZZZZZZZbCCbaaK",
    "...KaaWWnnnnddcccnnnnccccccccccdddcccccccccccccccccccbbbCaaK",
    "..KannncccccccccccccccccccccccccCCCCddccccccdddddccddbbaaaaK",
    ".KaacccccccccbbnnnbbbbccccccccccccccccddddddcccccddbbbaaaaK.",
    "KaabbbcbbbbbbcccccccccbbbbbcccccccccccccccccdddddbbbaaaaaaK.",
    ".KaabbbbbcccccccXXXXXXcccccbbbcccccccccdddddccbbbbbaaaaaKK..",
    "..KaaabbbbbccccccccccccccbbbbbbbbbbbbbccccccbbbbbaaaaaKK....",
    "...KKaaabbbbbbcccccbbbbbbccbbbbbbbbbbbbbbbbbbbaaaaaaKK......",
    ".....KaaaabbbbbbbbbbbbbbbbbcccbbbbbccccbbbbbaaaaaaKK........",
    "......KKaaaabbbbbaaaaabbbbbbbbcccccbbbbbbaaaaaaaKK..........",
    "........KKKaaaaaaaaaaaaaaabbbbbbbbaaaaaaaaaaaaKK............",
    "...........KKKaaaaaaKKKKKKaaaaaaaaaaaaaaaaKKKK..............",
    "..............KKKKKK......KKKKKaaaaaKKKKKK..................",
    "...............................KKKKK........................"
  ] };
  const crest = { x: 15, y: 0, rows: [
    ".................aaaaa......................",
    "................aWWWWWaa..aaaaaaa...........",
    "................aWWWWWWWaaCCCnWWWa..........",
    "...............aWWWWWWWWWWWWWWWWWWa.........",
    "..............aWWWWWWWWWWWWWWWWWWWCaa.......",
    ".............aCWWWWWWWWWWWWWWWWWWWCnna......",
    "............aCWWnnWWWWWWWWWWWWWWWWCCCna.....",
    ".........aaaWWWWnnWWWWWWWWnnWWWWWWWCCnna....",
    "........aWWWWWWWWWWWWWWWnnWWnnnWWWWWWnnda...",
    ".......aWWWWWWWWWWWWWWWnWWWWWWWCCWWWWWndda..",
    ".......aWWWWWWWWnWWWnWWddWWWWWWWWWWWWWndda..",
    ".......aWWWWWWWnWWWWWWWWWWWWWWWWWWWWWWCnda..",
    "......anWWWWWWWWWWWnWWWWnnWWWnnWWWWWWWWWna..",
    "......anWWWWWWWWWWWnnnnnnnWWWWWWWWWWWWWWWna.",
    ".....aWnCWWWWWWWWWnnnnnnnnnCWWCCWWWWWWWWWnda",
    "....aWWnnWWWWnnWWnndddddddnCCCCCnnnWWWWWWnda",
    "...aCWWnWWnnnWndddddddddccnnnnnnnndWWWWWWnda",
    "..anCWWWWnnnnnnddddddccccaannnnnnddcWWWWWnca",
    "..anCCWWWnnnndWWdccccccaa..addddddcnnWWWnnca",
    "..anCWWWnnnnndWWcaaaaaa.....accccccnnnnnnna.",
    "..anWWWWnnnncccca............aaaaaaaddnnna..",
    "..aWWWWWnnnndddca...................acnnna..",
    ".aWWWWWWnnndddca.....................aaaa...",
    "aCWWWWWWnnnddca.............................",
    "aCCWWWWWWddccca.............................",
    "anCCCCnWWcccca..............................",
    "annCnnnndcccca..............................",
    "anncnnnddcaca...............................",
    ".ancndddca.a................................",
    ".acccddca...................................",
    "acccccca....................................",
    "accccaa.....................................",
    ".acca.......................................",
    "accca.......................................",
    "acca........................................",
    "aca.........................................",
    ".a.........................................."
  ] };
  const drop = { x: -4, y: -4, rows: [
    "..aaa..",
    ".aWWna.",
    "aWWWnna",
    "aWWWnna",
    "annnnna",
    "annnnda",
    "adnddca",
    ".accca.",
    "..aaa.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase=t*Math.PI/24,surge=Math.cos(phase),reach=Math.sin(phase);
    bend(surf,(j,y)=>reach*Math.max(0,41-y)*.09);
    bend(crest,(j,y)=>reach*(34-y)*.12,-Math.round(2*surge));
    for(let i=0;i<3;i++){
      const age=(t+i*8)%24;
      const x=50-5*i+Math.round(3.5*Math.sin(phase+i)+age*.18);
      const y=15+Math.round(age*age*.047);
      if(age>=6&&age<19)paint(drop,x,y);
      else if(age>=4)disc("W",x,y,1);
    }
    for(let i=0;i<5;i++){
      const x=8+i*10,y=43+Math.round(Math.sin(phase*2+i)*1.6);
      line(i%2?"W":"n",x,y,x+4,y);
    }
    return canvas;
  };
})();
return wave_iso;
},
function(){
const whirlpool_iso = (() => {
  // 渦潮　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", b: "#0b61bb", a: "#153b84",
    c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };
  const whirl = { x: -31, y: -18, rows: [
    "...................................aaaaa.......................",
    "...................aaaaaaaaaaaaaaaadddddaaaaaaa................",
    "..............aaaaaddddddddddddddddddddddddddddaaa.............",
    "...........aaadddddddddddddddddccccccdddddddddddddaa...........",
    ".........aaddddddddnnnnnnndddddddddccccccdddddddddddaa.........",
    "........addddddnnnnddddddccccccccccdddccccccdddddddddda........",
    "......aaddddnnndddddccccccccccccccccccccccccccddddddddda.......",
    ".....addddnndddddccccccccccccccccccbccccccccccccdddddddda......",
    "....adddnndddddccccccccccccccccccccccbbbccccccccccddddddda.....",
    "...addnndddddcccccccccccbbbbbbbbbbbccccbbbbccccccccddddddda....",
    "...adndddddccccccccccbbbbbbbbbbbbbbbbbbbbbbbccccccccddddddda...",
    "..adddddddccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccccdddddda...",
    "..addddddccccccccbbbbbbbbbbbbbbbbbbbbaabbbbbbbbcccccccdddddda..",
    ".addddddcccccccbbbbbbbbbaaaaaaaaaaabbaaabbbbbbbbccccccddddddda.",
    ".adcccdcccccccbbbbbbbbaaaaaaaaaaaaaaaaaaabbbbbbbcccccccdddccca.",
    "adccccdccccccbbbbbbbbaaaaaKKKKKKKKKKKaaaaabbbbbbbccccccddddcca.",
    "adcccccccccccbbbbbbbaaaaaKKKKKKKKKKKKKaaaabbbbbbbccccccddddccca",
    "abcccdccccccbbbbbbbaaaaaKKKKKKKKKKKKKKKaaaabbbbbbccccccddddccca",
    "aacccdccccccbbbbbbaaaaaaaKKKKKKKKKKKKKaaaaabbbbbbccccccdddcccca",
    ".acncdccccccbbbbbbaaaaaaaKKKKKKKKKKKKKaaaabbbbbbbccccccdddcccca",
    ".accncccccccbbbbbbaaabaaaKKKKKKKKKKKKKaaaabbbbbbcccbcccddccccba",
    ".accncccccccbbbbbbbaabaaaaaKKKKKKKKKKaaaabbaabbbccbbcccdcccccaa",
    ".abccnccccccbbbbbbbaabbaaaaaaKKKKKaaaaaaaaaabbbccbbcccccccccca.",
    ".aaccncccccccbbbbbbbaabbaaaaaaaaaaaaaaaaaaabbbbbbbccccccccccba.",
    "..abccncccccccbbbbbbbabbbbaaaaaaaaaaaaaaabbbbbbbbccccccccccbaa.",
    "..aabbbnncccccbbbbbbbbbbbbbbbaaaaaaaaabbbbbbbbbbcccccccbbdbaa..",
    "...abbbbbncccccbbbbcbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccccbddbaa...",
    "...aabbbbbcccccccbbbccbbbbbbbbbbbbbbbbbbbbbbbcccccccbddbbaa....",
    "....aabbbbbcccccccbbbccccbbbbbbbbbbbbbbbbbccccccccbddbbbaa.....",
    ".....aaabbbbbcccccccbbbccccccbbbbbbbbccccccccccddddbbbbaa......",
    "......aaabbbbbccccccccccbcccccccccccccccccccdddbbbbnnaaa.......",
    "........aaabbbbbcccdcccccccccccccccccccccccccbbbnnnbbaa........",
    ".........aaabbbbbbbccdddcccccccccccccccccccdnnnnbbbaaa.........",
    "...........aaabbbbbbbccddddddddccccdddddnnnnbbbbaaaaa..........",
    "............aaaaabbbbbbbcccddddddddddddbbbbbbbbaaaa............",
    "..............aaaaabbbbbbbbbbbdddddbbbbbbbbbbaaa...............",
    ".................aaaaabbbbbbbbbbbbbbbbbbbbbaaaa................",
    "...................aaaaaabbbbbbbbbbbbbbbaaaaa..................",
    "......................aaaaaaaaaaaaaaaaaaaaa....................",
    ".........................aaaaaaaaaaaaaaa......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(whirl);
    const phase=t*Math.PI/24;
    for(let i=0;i<3;i++){
      let lastX,lastY;
      for(let j=0;j<=89;j++){
        const a=phase+2*i*Math.PI/3+j*.07;
        const r=27-j*.258;
        const x=Math.round(r*Math.cos(a)), y=Math.round(.57*r*Math.sin(a));
        if(j){
          const pale=j<28?"n":j<48?"d":j<75?"c":"b";
          stroke(lastX,lastY,x,y,j<56?2:1,pale);
          if(j<19||(j>25&&j<32)||(j>45&&j<56))dot(x,y-1,j<36?"W":"n");
        }
        lastX=x;lastY=y;
      }
      const a=phase+i*Math.PI*2/3-.4;
      disc("W",Math.round(25*Math.cos(a)),Math.round(14*Math.sin(a)),1);
    }
    return canvas;
  };
})();
return whirlpool_iso;
},
function(){
const tornado_iso = (() => {
  // 竜巻　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20203f", D: "#354166", B: "#4f6186", S: "#789bc0",
    A: "#acc8de", C: "#e0f8ff", W: "#fffef9"
  };
  const vortex = { x: 2, y: -2, rows: [
    ".....................KKKKKKKKKKK.......................",
    "..............KKKKKKKAAAAAAAAAAAKKKKKKK................",
    "...........KKKACCCCCCCCCCCCCCCCCCCCCAAAKKK.............",
    "........KKKCCCCCCCCWWWWWWWWWWWCCCCCCCCCCAAKKK..........",
    "......KKCCCCCCCWWWWCCCCCCCCCCCCCCCCCCCCCCCCAAKKK.......",
    "....KKCCCCCCWWWCCCCCSSSSSSSSSSSSSCCSSCCCCCCCCAASKKK....",
    "...KCCCCCCWWCCCCSSSSSSSSSAAAAAASSSSCCCCSSCCCCCCAASDK...",
    "..KCCCCCWWCCCCSSSSBBWWAAAAAAAAAAAAABBSSCCCSCCCCCAASDK..",
    ".KCCCCWWCCCCSSSBWWWWAAAAAAAAAAAAAAAAAABBSSCCSCCCCAASK..",
    "KACCWWCCCCCSSWWWBSAAAAAAAAASSSSSAAAAAAAABBSSCCCCCAAASK.",
    "KACCCCCCCCSSWBBSSAAASSSSSSSSSSSSSSSSAAAAAABSSSCCCAAASSK",
    "KACCCCCCCCSWBBSSSSSSSSSSSSSSSSSSSSSSSSSAAAABSSSCCAAASSK",
    "KACCCCCCCCWBBBSSSSSSSSSSDDDDDDDDDSSSSSSAAABBSSSCCAAASSK",
    "KAACCCCCCWCBBBSSSSSSDDDDDDDDDDDDDDDSSSSDAABSSSCCAAAASSK",
    "KSAACCCCCCCCBSSSSDDDDDDDDDDDDDDDDDDDDDDDSSSSSCCAAAASSSK",
    ".KSAAACCCCCCCCSBDDDDDDDDDDDDDDDDDDDDDSSSSSSWWAAAAASSSK.",
    "..KSAAAACCCCCCCCCBDDDDDDDDDDDDDDDDDSSSSSSWWAAAAAASSSK..",
    "..KDSSAAAAACSSSSSCCCCCCCCCCCCSSSSSSSSWWWWSAAAAASSSSK...",
    "..KDSSSSAAAAAASSSSSSSSSSSSSSSSSSSSWWWSSSAAAAASSSSSK....",
    "..KDSSSSSSSAAAAASSSSSSSSSSSSSSSSSSSSAAAAAASSSSSSDK.....",
    "..KDSSSAAASSSSAAAASSSSSSSSSSSSSSAAAAAAASSSSSSDDDK......",
    "..KDBSSSSSAAASSSSSSSSAAAAAAAAAAASSSSSSSSSSDDDDDK.......",
    "..KDBSSSSSSSAAAAAASSSSSSSSSSSSSSSSSSSBBDDDDDDDDK.......",
    "...KDBSSSSSSSAAASSSAASSSSSSSSSSSSSSBDDDDDDDDDDDK.......",
    "....KDSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDDDDSBDDDDDDK.......",
    ".....KDSDDDDDSSSDDDSSSSSDDDDDDDDDDDDSSBBBDDDDDK........",
    "......KDDSDDDDDDDDDDDDDDDDDDDDDSSSSSSBBBDDDDDK.........",
    ".......KDSSSADDDAAADDDDDAAASSSSSSSSSBBBDDDDKK..........",
    ".......KDBSSSSSSSAAAAAASSSSSSSSSSSBBDDDDDDK............",
    "........KDSSSSSSSSSAASSSSSSSSSSSDDDDDDDDDK.............",
    "........KDDDSSDDDDDSSSSDDDDDDDDDDDDDDDDDK..............",
    "........KDSCDDDDDDDDDDDDDDDDDDDDSBBDDDDDK..............",
    "........KDSAACAAAAADDDDAAAASSSSSBBDDDDDK...............",
    "........KDSSSAAAAAAAAAAASSSSSSSBBDDDDDK................",
    "........KDSSSASSAAAAASSSSSSSSSBDDDDDKK.................",
    "........KDBSSSSSSSAASSSSSSSSDDDDDDDDK..................",
    ".........KDSSSDDDDSSSDDDDDDDDDDBDDDDK..................",
    "..........KDDSDDDDDDDDDDDDDDSSBDDDDK...................",
    "..........KDSDAAAADDDASSSSSSBBDDDKK....................",
    "..........KDSSSSSAAAASSSSSDDDDDDK......................",
    "..........KDBSSDDSSSSDDDDDDDDDDDK......................",
    "...........KDDSDDDDDDDDDDDSSBDDDK......................",
    "............KDDCADDDDAAASSSBDDDDK......................",
    "............KDSAAAAAASSSSSBBDDDK.......................",
    "............KDSSSAAASSSSSDDDDKK........................",
    "............KDSSDSSSDDDDDDDDK..........................",
    "............KDBSDDDDDDDDDDDK...........................",
    ".............KDDSDDDSSSDDDDK...........................",
    "..............KDSSSSDDDDDDK............................",
    "..............KDSDDDDDDSSDK............................",
    "...............KDDDDSSSDDK.............................",
    "...............KDDDSDDDDK..............................",
    "...............KDDSDDDDDK..............................",
    "................KSDDDBDK...............................",
    "...............KDDDDBDK................................",
    "................KDDBDDK................................",
    "................KDSBBDK................................",
    "................KDDSBBK................................",
    ".................KDDABBK...............................",
    "..................KDDABBK..............................",
    "...................KDDABBK.............................",
    "....................KDDBDDK............................",
    ".....................KDDDK.............................",
    "......................KKK.............................."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase=t*Math.PI/24;
    const lean=y=>Math.sin(phase*2-y*.135)*1.5+Math.cos(phase-y*.126)*y/17;
    bend(vortex,(j,y)=>lean(y));
    for(const [x,y,width,depth,lag] of [[29,13,22,6,10],[29,21,16,5,19],[25,29,11,3,26],[24,36,8,2,31],[23,41,5,1,35]]){
      const a=3*phase+.39*lag;
      for(let j=0;j<30;j++){
        const u=a-j*.055;
        if(Math.sin(u)<0)continue;
        const py=y+Math.round(depth*Math.sin(u)-1.7*Math.cos(u));
        const px=x+Math.round(lean(py))+Math.round(width*Math.cos(u));
        dot(px,py,j<12?"W":"C");
      }
    }
    return canvas;
  };
})();
return tornado_iso;
},
function(){
const splash_iso = (() => {
  // 水しぶき　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", b: "#0b61bb", a: "#153b84", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };
  const crown = { x: 1, y: 7, rows: [
    "........................................................a.",
    "......................................................aaba",
    ".....................................................abbba",
    ".aa.....................................a...........abbcba",
    "abbaaa...........a....................aaba........aabbcba.",
    ".accbbaa........aba..................abbba.......abbcWcba.",
    ".abcccbba.......abba.................abcba......abbcWcbba.",
    "..acWcccba......abcba...............abbcba.....abbcWcdba..",
    "..abcWcccba......accba..............abcnba.....abcWcdbba..",
    "...accWccca......accba..............abcnba....abbcWcdba...",
    "...abcnWccba.....abncba............abbcnba....abcWcdbba...",
    "....accnnncba....abncbba...........abcnca....abbWncdba....",
    ".....acdnnncba....acncbba.........abbcnca...abbWncdbba....",
    ".....abcnnnnca....acnccba.........abccnba...abcnnddba.....",
    "......acdnnnnba...accncbba........abccnba.aabbnWWddba.....",
    "......abcdnnnnbaa.abcnccba.......abbcncbaabbbWWWddba......",
    ".......acdnWnnnnbabbcnccbba......abccncbbbbcWWWdddba......",
    ".......abcdnWWnnnbbcccnccba....aabbcnccbbccWWWWdbda.......",
    "........acdnnWWWWnccccnccbba..abbbccncccccWWWWddbda.......",
    "........abcdnnWWWWWncccncccbaabbcccnccccdWWWWndcdba.......",
    "........abcddnnWWWWWWnccnncccbbccccccccnWWWWnddcdba.......",
    ".........abcdnnnWWWWWWnnccncccccccccccnWWWWnndcdba........",
    ".........abcddnnnnWWWWWnncccccccccccdnWWWWnnddcdba........",
    ".........abccdddnnnnWWWWnccccccccccdnWWWnnnddcdbba........",
    ".........abccddcdddnnnnWWncccccccdnnWWnnnndddcdbba........",
    "..........accdddcdddnnnnnnnccccddnnnnnnnndddcdbba.........",
    "..........acccdddcddnnnnnnnccdnnnnnnnnndddddcdbba.........",
    "..........abccddddcddnnnnnnnnnnnnnnnnndddddcdcbba.........",
    "..........abccdddddccddnnnnnnnnnnnnnnddddddccbbba.........",
    "...........accdddddddccddnnnnnnnnnndddddddcccbbba.........",
    "...........acccddddddddcccddnnndddddddddddccccbba.........",
    "..........abcccdddddddddddccddddddddddddddccccbbba........",
    "..........abcccccdddddddddddddddddddddddddcccccbba........",
    ".........abbbcccccccdddddddddddddddddddddccccccbba........",
    ".........abbbbcccccccccccccccccddddddddddccccbbbba........",
    "........abbbbbbccccccccccccccccccccccccccccbbbbbba........",
    ".........abbbbbbbcccccccccccccccccccccccbbbbbbbba.........",
    "..........abbbbbbbccccccccccccccccccccbbbbbbbbba..........",
    "...........abbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaa...........",
    "............aaabbbbbbbbbbbbbbbbbbbbbbbbbbbbba.............",
    "...............aaaabbbbbbbbbbbbbbbbbbbbbbaaa..............",
    "...................aaaabbbbbbbbbbbbbbaaaa.................",
    ".......................aaaabbbbbaaaaa.....................",
    "...........................aaaaa.........................."
  ] };
  const foam = { x: 4, y: 32, rows: [
    "....................aaaaaaaaaaaaa....................",
    ".............aaaaaaabbbbbbbbbbbbbaaaaaaaaaaaaa.......",
    "......aaaaaaabbbbbbbdddddddddddddbbbbbbbbbbbbba......",
    ".....abbbbbbbddddddddddddddddddddddddddnnnWWWnba.....",
    "....abnnWWWdddddddddnnnnnnnnnnnnndddddnnWWWWWWWba....",
    "...abnWWWWWWWddcnnnncccccccccccccnnncnnnWWWWWWWnba...",
    "..abnnWWWWWWWcnnccccccccccccccccccccnnnnWWWWWWWnnba..",
    ".abnnnWWWWWWWnccccccccccccccccccccccnnnnWWWWWWWnnba..",
    ".abnnnWWWWWWWnccccccccccccccccccccccnnnnWWWWWWWnnba..",
    ".abnnnWWWWWWWncccccccccccccccccccccccnnnnnWWWnnnccba.",
    "abbbnnnnWWWnncccccccccccccccccccccccccnnnnnnnnndcbbba",
    "abbbcnnnnnnndddcccccccccccccccccccccccdnnnnnnncccbbba",
    "abbbbbnnnnnnnnddddddcccccccccccccdddddnnndddcccbbbbba",
    ".abbbbbbcccccdnnnnnWWWdddddddddddddnnnddcccccbbbbbba.",
    "..abbbbbbbbccccccccnnnWWWWWWWWWWnnncccccccbbbbbbbba..",
    "...abbbbbbbbbbbbbcccccccccccccccccccbbbbbbbbbbbbba...",
    "....abbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbba....",
    ".....aaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaa.....",
    "........aabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaa........",
    "..........aaaaabbbbbbbbbbbbbbbbbbbbbbbaaaaa..........",
    "...............aaaaaaaaaaaaaaaaaaaaaaa..............."
  ] };
  const bead = { x: -4, y: -5, rows: [
    "...aaa...",
    "..andda..",
    ".annndda.",
    "adWWnddca",
    "adWWdddca",
    "adddddcba",
    "adddddcba",
    "acdddcbba",
    ".acccbba.",
    "..abbba..",
    "...aaa..."
  ] };
  const tiny = { x: -1, y: -2, rows: [
    ".a.",
    "ana",
    "aWa",
    "aca",
    ".a."
  ] };
  const small = { x: -2, y: -3, rows: [
    ".aaa.",
    "andda",
    "aWnda",
    "addca",
    "abcba",
    ".aba.",
    "..a.."
  ] };
  const medium = { x: -3, y: -4, rows: [
    "..aaa..",
    ".annda.",
    "anWWdca",
    "anWWdca",
    "annddca",
    "adddcba",
    "acccbba",
    ".abbba.",
    "..aaa.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const t = frame % 36;
    const u=(t+11)%36;
    const height=.2+.8*pulse(u,0,7,10,24),width=.8+.2*pulse(u,0,6,14,29);
    stretch(crown,30,42,width,height);
    for(const [x,y,lag,size] of [[6,7,0,1],[17,8,3,.68],[28,3,5,.57],[41,6,2,.77],[54,5,0,.87],[10,18,6,.53],[50,15,7,.61]]){
      const age=(u-lag)/25;
      if(age<.1||age>1)continue;
      const px=Math.round(x+(age-.5)*(x-30)*.33);
      const py=41-Math.round(4*age*(1-age)*(41-y));
      const s=size*(.7+Math.sin(age*Math.PI)*.32);
      paint(s<.43?tiny:s<.65?small:s<.86?medium:bead,px,py);
    }
    const wash=pulse(u,13,22,25,35);
    stretch(foam,30,42,.95+.28*wash,1-.36*wash);
    return canvas;
  };
})();
return splash_iso;
}
]);
