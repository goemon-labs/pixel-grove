window.pixelBatch("581-mono",[
function(){
const cobbler_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const artist = { x: -1, y: -3, rows: [
    "...........................#.......................................................",
    ".......................#########...................................................",
    ".....................#############.................................................",
    "....................#######o#######................................................",
    "...................####ooooooooo####...............................................",
    "..................####o#ooo#ooo#o####...#..........................................",
    ".................####ooooooooooooo###############..................................",
    "...............#####o#ooooooo#ooo#o##################..............................",
    "..............#####ooooooooooooooooo####o###############...........................",
    ".............#######ooooooo#ooo#ooo###ooooooooooo#########.........#...............",
    "............####o##ooooooooooooooooo##ooooooooooooooo#######...#########...........",
    "...........####oo##oooooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#o###################.........",
    "...........###oo##ooooooooooooooooooo##oooooooooooooooooo##########o#######........",
    "..........###oo#o###ooo#ooo#ooo#ooo###ooooooooooooooooooooo#####ooo#ooo#####.......",
    "..........###oooo##ooooooooooooooooo##ooooooooooooooooooooo###ooooooooooo####......",
    "........######ooo##oo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#####.....",
    "......#############ooooooooooooooooo##oooooooooooooooooooo##ooooooooooooooo###.....",
    ".....#######o#######ooo#ooo#ooo#ooo##oooooooooooooooooooo###ooo#ooo#ooo#ooo####....",
    "....####ooooooooo####ooooooooooooo###oooooooooooooooooooo##ooooooooooooooooo###....",
    "...####oo#ooo#ooo#####ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#oo###....",
    "..####ooooooooooooo####ooooooooo###oooooooooooooooooooooo##ooooooooooooooooo###....",
    "..###oo#ooo#ooo#ooo###############ooo#oooooooooooooooooo##o#ooo#ooo#ooo#ooo#o###...",
    ".###ooooooooooooooooo######################oooooooooooooo##ooo###########ooo###....",
    ".###o#ooo#ooo#ooo#ooo##oo#o###################ooo#ooo#ooo##o###############o###....",
    ".###ooooooooooooooooo##oooo###################ooooooooooo######################....",
    ".###ooo#ooo##oo#ooo#o###oo#####################oooooooooo######################....",
    "###ooooo#########ooooo###############o##########ooooooooo##########o###########....",
    ".###o#######o######oo#############ooo#ooo#########ooo#oo#######oooooo#oo########...",
    ".###o###ooooooooo###o##oo#######ooooooooooo#######ooooo#######ooooooooooo########..",
    ".#######ooo#ooo#oo#####oo######ooooooooooooo######ooooo######ooooooooooooo#######..",
    ".#####ooooooooooooo####o######ooooooooooooooo######ooo######ooooooooooooooo#######.",
    "..####ooo#ooo#ooo#oo##oo######ooooooo##oo#ooo######oo######oooooo#oo##ooo#oo######.",
    ".###ooooooooooooooooo##o#####ooooooo#####ooooo#####ooo#####ooooooo#####ooooo######.",
    ".###ooo#ooo#ooo#o############oooooo###ooo#oooo#############oooooo###ooo#oooo######.",
    ".###oooooooooo#o#############oooooo###ooo#oooo#############oooooo###ooo#oooo######.",
    ".###o#ooo#o#################o#ooo#o###ooo#ooo#o###########ooo#ooo###ooo#o#ooo######",
    "###ooooooo####o##############ooooo#########ooo#############ooooo#########ooo######.",
    ".###ooo#o###ooo#o############oooooo#######oooo#############oooooo#######oooo######.",
    ".###oooo###ooooooo#####o#####oooooo#######oooo#####ooo#####oooooo#######oooo######.",
    ".###o#oo##o#o#o#o#o####o######ooo#o#######ooo######oo######oo#ooo#######o#oo######.",
    ".###ooo##ooooooooooo###o######oooooo#####oooo######ooo######oooooo#####oooo#######.",
    "..###oo##oo#ooo#ooo###ooo######ooooooo#ooooo######oo#oo######ooooooo#ooooo#######..",
    "..####o##ooooo##oooo##ooo#######ooooooooooo###################ooooooooooo########..",
    "...#######o###o#o#o###ooo#########ooo#ooo###########o##########oo#ooo#oo########...",
    "....####ooooooo##oooo##oooo##########o###########ooooooo###########o###########....",
    ".....####oo#ooo##oo###oooooo####################o#o#o#o#o#####################.....",
    "......###ooooooo#ooo##ooooooo##################ooooooooooo###################......",
    "......####o#o#o#o#o###ooo#ooo#################o#o#o#o#o#o#o#################.......",
    "......###ooooooooooo##ooooooo#oo###########oo##ooooooooooo##oo###############......",
    ".......###o#ooo#ooo##ooooooo#############oooo###o#o#o#o#o###oooo##############.....",
    ".......####ooooooo###oooooo###########oooooooo###ooooooo###oooooooo############....",
    "........####o#o#o###o#ooo#o##oo#####ooooooooooo#####o#####ooooooooooo#####oo###....",
    ".........#####o####oooooooo##ooooooooooooooooooo#########ooooooooooooooooooo###....",
    "..........########ooooooooo##ooooooooooooooooooooooo#ooooooooooooooooooooooo###....",
    "...........####oooooooooooo##oooooooooooooooooooooo#oooooooooooooooooooooooo###....",
    "............####o#ooo#ooo#o###oooooooooooooooooooo##ooooooooooooooooooooooo####....",
    "..........#######oooooooooo###oooooooooooooooooooo###oooooooooooooooooooooo####....",
    ".........####oo####ooooooooo##ooooooooooooooo#o#ooo###ooo#o#ooooooooooooooo###.....",
    ".........###ooooo###oooooooo###ooooo#ooooooo#oooooo###oooooo#ooooooo#ooooo####.....",
    "........####o#o#o#####ooo#ooo##oooooooo#o#o#oooooo##o##oooooo#o#o#oooooooo###......",
    ".......###ooooooooo#####ooooo###oooooooooooooooo###ooo###oooooooooooooooo####......",
    "......####o#ooo#ooo#o#####oooo###oooooooooooooo###ooooo###oooooooooooooo####.......",
    "......###oooooooooooooo#####ooo####oooooooooo####oooo#######oooooooooo#####........",
    "......####o#o#o#o#o#o#o#o#############ooo#######o###############ooo#######.........",
    ".....###ooooooooooooooooo##o#########################o#o#################..........",
    ".....###ooo#ooo#ooo#ooo#o#####o###################o#o#o###o#############...........",
    ".....###oooooooooooooooo###o#o#o#o#o#####ooooooooooooooo###o#o#o#o######...........",
    ".....###o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#####o###o#######...........",
    ".....###oooooooooooooooo###o#o#o#o#o#o##oo#ooo#ooo#ooo#####o#o#o#o#######..........",
    "....####ooo#ooo#ooo#ooo#######o###o#######o#o#o#o#o#o#o###o###o###o######..........",
    ".....###oooooooooooooooo###o#o#o#o#o#o###oooooooooooooo####o#o#o#o#o#####..........",
    ".....###o#o#o#o#o#o#o#o#####o###o###o###########################o########..........",
    ".....###oooooooooooooooo###o#o#o###############################o#o#o#####..........",
    ".....###ooo#ooo#ooo#ooo###o###o###########o###o###o###o#####o#####o######..........",
    ".....###ooooooooooooooo####o#o#o##ooo##o#o#o#o#o#o#o#o#o###ooo###o#o#####..........",
    "......####o#o#o#o#o#o#o#####o#####o#o###o###o###o###o#####o#o#o##########..........",
    "......###oooooooooooooo##o#o#o#o##ooo##o#o#o#o#o#o#o#o#o###ooo###o#o#####..........",
    "......####o#ooo#ooo#ooo###o###o###########o###o###o###o#####o#####o######..........",
    ".......###ooooooooooooo##o#o#o#o#######o#o#o#o#o#o#o#o#o#o#####o#o#o#####..........",
    "........####o#o#o#o#o#######o###o###o###o###o###o###o###o#######o###o####..........",
    ".........###oooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".........####oo#ooo#oo####o###o###o###o###o###o###o###o###o###o###o######..........",
    "..........#####ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "..........########o#o###o###o###o###o###o###o###o###o###o###o###o###o####..........",
    "..........###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "..........####o#o#########o###o###o###o###o###o###o###o###o###o###o#######.........",
    "..........###oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####.........",
    "..........###o#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........####o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###.........",
    "..........###oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........####o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o######........",
    "..........###o#ooo#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..........####o#o#o#######o#o#o###o###o###o###o###o###o###o###o###o###o####........",
    "..........###ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    "..........####o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o######........",
    "..........###o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    "..........####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.......",
    "...........###ooooo####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...........###o#o#o#####o###o#o#o###o###o###o###o###o###o###o###o###o#######.......",
    "...........####ooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o####.......",
    "...........#####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.......",
    "...........#####ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...........#############o###o###o###o###o###o###o###o###o###o###o###o###o####......",
    "...........####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...........###o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o######......",
    "...........####o#o###########################################################......",
    "...........#####o###########################################################.......",
    "...........####o#o#o#######################################################........",
    "...........###o#################################o#########################.........",
    "...........##############################....##############################........",
    "...........###############################...###############################.......",
    "..........#################################.#################################......",
    "..........############ooooooo##############.############ooooooo##############......",
    ".........#######oooooo#######oooo#################oooooo#######oooo###########.....",
    ".........########################ooo###############################ooo########.....",
    ".........#####################################################################.....",
    "..........#################################.#################################......",
    "..........#################################.#################################......",
    "...........###############################...###############################.......",
    "............#############################.....#############################........",
    ".............###########################.......###########################.........",
    "...............#######################...........#######################..........."
  ] };

  const boot = { x: 62, y: 37, rows: [
    "................###############################................",
    "..............###################################..............",
    ".............#####################################.............",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "............###ooooooooooooooooooooooooooooooooo###............",
    "...........####oooooooooooooooooooooooooooooooooo###...........",
    "...........###ooooooooooooooooooooooooooooooooooo###...........",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "...........###ooooooooooooooooooooooooooooooooooo###...........",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "...........###ooooooooooooooooooooooooooooooooooo###...........",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "............####ooooooooooooooooooooooooooooooo#####...........",
    ".............#######################################...........",
    "..............######################################...........",
    "...............######o###########o###o###o###o######...........",
    "...............#####o#######ooo###o#o#o#o#o#o#o#####...........",
    "...............##########o#o#o#o###o#o#o#o#o#o#o####...........",
    "...............######oooooooooo###o#o#o#o#o#o#o#####...........",
    "...............####o#o#o#o#o#####o###o###o###o######...........",
    "..............###oooooooo#######o#o#o#o#o#o#o#o######..........",
    "...............####o###########o#o#o#o#o#o#o#o#o#####..........",
    "...............###################o#o#o#o#o#o#o######..........",
    "...............##############o###o###o###o###o#######..........",
    "...............#########oooooooo##o#o#o#o#o#o#o######..........",
    "...............######o#o#o#o#o###o#o#o#o#o#o#o#o#####..........",
    "...............###oooooooooo######o#o#o#o#o#o#o#o####..........",
    "..............###o#o#o#o#########o###o###o###o#######..........",
    "...............###ooo#############o#o#o#o#o#o#o#o####..........",
    "...............##############o###o#o#o#o#o#o#o#o#####..........",
    "..............##########oooooooo##o#o#o#o#o#o#o#o#####.........",
    "............#########o#o#o#o#o###o###o###o###o########.........",
    "..........########oooooooooo######o#o#o#o#o#o#o#o#####.........",
    "........#########o#o#o#o#######o#o#o#o#o#o#o#o#o######.........",
    "......############ooo#######o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".....########o###########o###o###o###o###o###o###########......",
    "....########o#o#o#####o#o#o#######o#o#o#o#o#o#o#o#o#######.....",
    "...######o#o#o#o#o#o#########o#o#########o#o#o#o#o#o######.....",
    "...#####o#o###o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o######....",
    "..###################o###o###o###o###o###o#######o###o######...",
    "..####o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####...",
    ".########ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####..",
    ".#######ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####..",
    "#######ooo#ooo#ooo###o###o###o###o###o###o###o###o###o########.",
    "######ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "#####oo####o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####ooooo######oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "####oo#ooo#ooo#####oo####o###o###o###o###o###o###o###o###o#####",
    "####ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oo#ooo#ooo#ooo#oo####################################o#####",
    "###oooo####ooooooooooo#########################################",
    ".####ooo#o#######ooo##########################################.",
    ".###ooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###oo#ooo#ooo#ooo#oo##oooooooooooooooooooooooooooooooo#######.",
    ".###ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####ooo#ooo#ooo#ooo#########################################..",
    "..###ooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#ooo#ooo#ooo#o########################################...",
    "..####ooooooooooooo#########################################...",
    "...####o#ooo#ooo#o#########################################....",
    "....####ooooooooo#########################################.....",
    ".....####o#ooo#o########################################.......",
    "......######o######............................................",
    ".......###########.............................................",
    "........#########..............................................",
    "............#.................................................."
  ] };

  const hammer = { x: 19, y: 51, rows: [
    ".............................................############.......",
    "...........................................################.....",
    "..........................................##################....",
    ".........................................#####o#o#o#o#o#o####...",
    ".........................................###oooooooooooooo###...",
    "........................................####o#o#ooooooooo#o###..",
    "........................................###ooooooooooooooo####..",
    "........................................####ooooooooooo#o#o###..",
    "........................................###oooooooooooooooo###..",
    "........................................####ooo#o#o#o#o#o#o###..",
    "........................................###ooooooo#ooo#ooo####..",
    "........................................####ooo#o#o#o#o#o#o###..",
    "........................................###oooooooooooooooo###..",
    "..............#.........................####ooo#o#o#o#o#o#o###..",
    "..........#########.....................###ooooooo#ooo#ooo####..",
    "........#############...................####ooo#o#o#o#o#o#o###..",
    "......########o########...............#####oooooooooooooooo###..",
    ".....#####ooo#ooo#o#####........############ooo#o#o#o#o#o#o###..",
    "....####ooooooooooooo####..################ooo#ooo#ooo#ooo####..",
    "....####ooo#ooo#ooo#oo################o#o###o#o#o#o#o#o#o#o###..",
    "...###oooooooooooooo#oo##########ooo#ooo###oooooooooooooooo###..",
    "..####ooo#ooo#ooo#oo##o#####o#o#o#o#oooo#######################.",
    "..###oooooooooo#ooooo#oo###o#o#o#ooooo##########################",
    ".####oo#ooo#ooo#ooo#o#o#####ooooo#o#o#o###o#o#o#o#o#o#o#o#o#o###",
    ".###oooooooooooo#oooo#ooo##o#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo####",
    ".###o#ooo#ooo#oo##ooo##oo###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###",
    ".###oooooooooooo#ooooo#oo##o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o####",
    ".###ooo#ooo#ooo#o#o#oo##o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooo#ooooo#oo###ooo#ooo#o##########################",
    ".###o#ooo#ooo#ooo#ooo#o#o###o#o#o##############################.",
    ".###oooooooooooooo#oooooo##o##################################..",
    ".###ooo#ooo#ooo#oo##ooo#o#############.......############.......",
    ".###ooooooooooooooooooooo########...............................",
    ".#####ooo#ooo#ooo#ooo#oo####....................................",
    "..###ooooooooooooooooooo###.....................................",
    "..####o#ooo#ooo#ooo#ooo####.....................................",
    "...###ooooooooooooooooo###......................................",
    "....###oo#ooo#ooo#ooo####.......................................",
    "....####ooooooooooooo####.......................................",
    ".....#####o#ooo#ooo#####........................................",
    "......########o########.........................................",
    "........#############...........................................",
    "..........#########.............................................",
    "..............#................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 20, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,beat=t<31?t%16:0;
    const tap=Math.max(0,Math.min(1,(beat-2)/6,(14-beat)/4));
    paint(artist);
    paint(boot);
    rotate(hammer,35,78,-.99+.96*tap);
    if(beat===8||beat===9)glint(70,78,7);
    return canvas;
  };
})();
return cobbler_mono;
},
function(){
const icecreamimp_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cone = { x: 2, y: 28, rows: [
    "....................................................#........................................................",
    "........................................#########################............................................",
    "...................................###################################.......................................",
    "...............................#####################o#####################...................................",
    "............................#############o#o#o#o#o#o#o#o#o#o#o#o#############................................",
    "..........................#########ooooooooooooooooooooooooooooooooooo#########..............................",
    ".......................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........................",
    ".....................#######ooooooooooooooooooooooooooooooooooooooooooooooooo#######.........................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........................",
    "..................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......................",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................",
    "................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....................",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.................",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###................",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.#...........",
    ".........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oo#######....",
    ".....############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo######...",
    "....######oo######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo####..",
    "...######ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#o#o###..",
    "..####ooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo####.",
    "..###ooooooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#ooo#ooo####.",
    ".####ooooooooooooo###ooooooooooooooooooooooooooooooooooooooooo#########ooooooooooooooooo##ooooooooooooooo###.",
    ".####ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######o#o#o#o#o#o#o#o##oooo#o#o#o#o#o####.",
    ".###ooooooooooooooo##oooooooooooooooooooo#oooooooooooooooo####ooooooooo####oooooooooooo##ooooooooooooooooo###",
    ".###oooo#ooo#ooo#oo##o#o#o#o#o#o#o#o###########o#o#o#o#o#####ooooooo#ooo#####o#o#o#o#o#o##oo#ooo#ooo#ooo####.",
    "###ooooooooooooooooo##ooooooooooooo#####oo######oooooooo###ooooooooooooooo###ooooooooooo##ooooooooooooooo###.",
    ".####o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#ooo#o#o###o#o#o#o###o#ooo#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o####.",
    ".###ooooooooooooooo##ooo#oooooooo###ooooooooooo###ooooo##ooooooooooooooooooo##oooooooo#####ooooooooooooo####.",
    ".####ooo#ooo#ooo#oo##########o#o###o#ooooooo#ooo###o#o###ooooooo#ooo#ooo#ooo###o#o#o####o##o#ooo#ooo#ooo###..",
    ".####ooooooooooooo#####oo#####oo##ooooooooooooooo##ooo##ooooooooooooooooooooo##oooo###ooo###ooooooooooo####..",
    "..###o#o#o#o#o#o#o###ooooo#o#####o#ooooo#o#o#o#o#o###o###ooooo#o#o#o#o#o#o#o###o#o###ooooo#####o#o#o######...",
    "..####ooooooooooo###ooooooooo####ooooooooooooooooo##oo##ooooooooooooooooooooo##ooo##ooooooo######o#######....",
    "...######ooo#oo####o#ooo#ooo#o###ooooooo#ooo#ooo#o###o##oooo#ooo#ooo#ooo#ooo###o#o###ooo#ooo############.....",
    "....#######o#######ooooooooooo###ooooooooooooooooo##o##ooooooooooooooooooooooo##oo##ooooooooooo#######.......",
    ".....##############ooo#o#o#o#o###ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o###..........",
    ".......###########ooooooooooooo##ooooooooooooooooo##oo##ooooooooooooooooooooo##oo###ooooooooooo###...........",
    "...........#....###o#ooo#ooo#o###ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#########ooo#ooo#oo###...........",
    "................###ooooooooooo###ooooooooooooooooo##oo##ooooooooooooooooooooo#######ooooooooooo###...........",
    "................###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o###............",
    ".................###ooooooooo#####ooooooooooooooo##oooo##ooooooooooooooooooo##o#o#o###ooooooo####............",
    ".................####ooo#ooo#######o#ooo#ooo#ooo###o#o#o##oo#ooo#ooo#ooo#oo##############o######.............",
    "..................######o###########ooooooooooo#####o######ooooooooooooooo#####################..............",
    "...................##########ooo#o###o#o#o#o#o###############o#o#o#o#o#o#####ooo#o###########................",
    ".....................#########ooo########o######o####oo#o#####ooooooooo#######ooo######..#...................",
    ".......................########o###oo##########o###ooo#o#o#o######o######o#o###o#######......................",
    "........................####o#####ooo#o#o#o#o#####ooo#o#o#o#o###########o#o#o#########.......................",
    "........................#####o###ooo#o#o#o#o#o###ooo#o#o#o#o#o###o#o#o#o#o#o#o########.......................",
    ".........................#########ooo#o#o#o#o#####ooo#o#o#o#o#####ooo#o#o#o#o########........................",
    ".........................######o###ooo#o#o#o###o###ooo#o#o#o###o###ooo#o#o#o###o#####........................",
    "..........................#####oo###ooo#o#o###ooo###ooo#o#o###ooo###ooo#o#o###o#####.........................",
    "..........................#####o#o###ooo#o###ooo#o###ooo#o###ooo#o###ooo#o###oo#####.........................",
    "...........................#####o#o###ooo###ooo#o#o###ooo###ooo#o#o###ooo###oo#####..........................",
    "...........................######o#o###o###ooo#o#o#o###o###ooo#o#o#o###o###ooo#####..........................",
    "............................######o#o#####ooo#o#o#o#o#####ooo#o#o#o#o#####ooo#####...........................",
    ".............................####o#o#o###ooo#o#o#o#o#o###ooo#o#o#o#o#o###ooo#####............................",
    ".............................#####o#o#####ooo#o#o#o#o#####ooo#o#o#o#o#####oo#####............................",
    "..............................#####o###o###ooo#o#o#o###o###ooo#o#o#o###o###o#####............................",
    "..............................########ooo###ooo#o#o###ooo###ooo#o#o###ooo#######.............................",
    "...............................######ooo#o###ooo#o###ooo#o###ooo#o###ooo#o######.............................",
    "...............................#####ooo#o#o###ooo###ooo#o#o###ooo###ooo#o######..............................",
    "................................####oo#o#o#o###o###ooo#o#o#o###o###ooo#o#o####...............................",
    "................................######o#o#o#o#####ooo#o#o#o#o#####ooo#o#o#####...............................",
    ".................................####o#o#o#o#o###ooo#o#o#o#o#o###ooo#o#o#####................................",
    ".................................#####o#o#o#o#####ooo#o#o#o#o#####ooo#o######................................",
    "..................................#####o#o#o###o###ooo#o#o#o###o###ooo#o####.................................",
    "..................................######o#o###ooo###ooo#o#o###ooo###ooo#####.................................",
    "...................................######o###ooo#o###ooo#o###ooo#o###o#####..................................",
    "...................................#####o###ooo#o#o###ooo###ooo#o#o########..................................",
    "....................................#######ooo#o#o#o###o###ooo#o#o#o######...................................",
    "....................................######ooo#o#o#o#o#####ooo#o#o#o#o#####...................................",
    ".....................................#####oo#o#o#o#o#o###ooo#o#o#o#o#####....................................",
    "......................................####ooo#o#o#o#o#####ooo#o#o#o#####.....................................",
    "......................................#####ooo#o#o#o###o###ooo#o#o######.....................................",
    "......................................######ooo#o#o###ooo###ooo#o#o#####.....................................",
    ".......................................######ooo#o###ooo#o###ooo#o#####......................................",
    ".......................................#######ooo###ooo#o#o###ooo######......................................",
    "........................................#######o###ooo#o#o#o###o######.......................................",
    ".........................................#########ooo#o#o#o#o########........................................",
    ".........................................########ooo#o#o#o#o#o#######........................................",
    "..........................................########ooo#o#o#o#o#######.........................................",
    "..........................................#####o###ooo#o#o#o########.........................................",
    "...........................................####oo###ooo#o#o###o####..........................................",
    "...........................................######o###ooo#o###o#####..........................................",
    "............................................####o#o###ooo###oo####...........................................",
    "............................................#####o#o###o###oo#####...........................................",
    ".............................................####################............................................",
    ".............................................####################............................................",
    "..............................................##################.............................................",
    "...............................................################..............................................",
    ".................................................############................................................"
  ] };

  const head = { x: 8, y: -2, rows: [
    "......##...............................................................................##......",
    ".....####.............................................................................####.....",
    "....######...........................................................................######....",
    "...########.........................................................................########...",
    "...###o####.........................................................................####o###...",
    "..####oo###....................................###..................................###oo####..",
    "..####oo####...........................###################.........................####oo####..",
    "..###ooo####.......................###########################.....................####ooo###..",
    ".####oooo###....................################################...................###oooo####.",
    ".####oooo####.................############ooooooooooooo############...............####oooo####.",
    ".###ooooo####...............#########ooo#ooo#ooo#ooo#ooo#o#o#########.............####ooooo###.",
    ".###oooooo####............########ooooooooooooooooooooooooooooo########..........####oooooo###.",
    ".###oooooo####..........#######ooooooooooooooooooooooo#ooo#ooo#ooo######.........####oooooo###.",
    "####ooooooo####........######ooooooooooooooooooooooooooooooooooooooo#####.......####ooooooo####",
    "####oooooooo###.......#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#######.....###oooooooo####",
    "####oooo#ooo####....#####oooooooooooooooooooooooooooooooooooooooooooooo#####...####ooo##ooo####",
    "####oo##ooooo#####.#####oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o##########ooooo##oo####",
    "####o##ooooooo#########ooooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooo#o####",
    "####ooooooooooo######ooo#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooo####",
    "####ooooooooooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooo####",
    "####oooooooooooooo#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####oooooooooooooo####",
    "####ooooooo#ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo#ooooooo####",
    "####oooo#oooooooooooo##ooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo#oooo####",
    ".###ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo###.",
    ".###oooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oooooooooooooooo###.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo####.",
    "..###oooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oooooooooooooo###..",
    "..####oooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o##ooooooooooooo####..",
    "...####oooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo###oooooooooo####...",
    "....####oooooooo##oooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###oooooooo####....",
    ".....#####oooo####oooooooooooooooooooo#####ooooooooooooooooooooooo########ooo####oooo#####.....",
    "......###########ooooooooooooooooo#oo#######oo#ooo#ooo#ooo#ooo#oo##########o#o###########......",
    ".......#########oooooooooooooooooooo#########oooooooooooooooooooo####ooo##ooooo###########.....",
    ".......###oo#ooo#ooo#ooo#ooo#ooo#o#############o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o####.....",
    "......####ooooooooooooooooooooooooo#####ooo###ooooooooooooooooooo####ooo##ooo#ooo#ooo#o####....",
    "......####oooooooooooooooooooo#ooo######ooo####ooo#ooo#ooo#ooo#o###########o#o#o#o#o#o#####....",
    "......###oooooooooooooooooooooooooo#####ooo###ooooooooooooooooooo#########oooooooooooooo###....",
    "......###ooo#ooo#ooo#ooo#ooo#o#o#o#############o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o####...",
    "......###oooooooooooooooooooooooooo###########ooooooooooooooooooo#########ooo#ooo#ooo#ooo###...",
    ".....####ooooooooooooooooo#ooo#ooo#############ooo#ooo#ooo#ooo#oo##########o#o#o#o#o#o#o####...",
    ".....####oooooooooooooooooooooooooo###########oooooooooooooooooooo#ooo###oooooooooooooooo####..",
    ".....####ooo#ooo#ooo#ooo#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####..",
    ".....####ooooooooooooooooooooooooooo#########oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo####..",
    ".....####ooooooooooooo#ooo#ooo#ooo#oo#ooo###oo#ooo#ooo##oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###..",
    ".....###oooooooooooooooooooooooooooooo#####oooooooo#########oooooooooooooooooooooooooooooo####.",
    ".....####ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....###ooooooooooooooooooooo#ooo#oooooooooooooo###############oooooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".....###oooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#####ooooooooo####oo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "....####ooooooooooooooooooo#ooo#ooo#ooooooooooo#################ooo#ooo#ooo#ooo#oooooooooo####.",
    "....#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "....###oooooooooooooooooooooo#ooo#ooooooooooooo#################ooooo#ooo#ooo#ooo#ooo#ooo####..",
    "....###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##################oo#ooo#o#o#o#o#o#o#o#o#o#####..",
    "....###ooooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooooooooooo###...",
    "....###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....###oooooooooooooooooooooooooooooooooooooooooooo#########ooooooooooooo#ooo#ooo#ooo#oo####...",
    "....####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####....",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........",
    ".........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "...........############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############............",
    ".............##################################o#o#o#o#o########################...............",
    "................#############################################################..................",
    "....................#####################################################......................",
    "............................######################################............................."
  ] };

  const drop = { x: 74, y: 21, rows: [
    "...........#............",
    "..........###...........",
    ".........#####..........",
    "........#######.........",
    ".......########.........",
    ".......####o####........",
    ".......###ooo###........",
    "......###o#o#####.......",
    ".....####oo#oo###.......",
    ".....####o#o#o####......",
    ".....###o#ooo#o####.....",
    "....###o#o#o#o#o###.....",
    "...#####ooo#ooo#####....",
    "...####o#o#o#o#o#####...",
    "..####ooooooo#ooo####...",
    "..###o#ooooo#o#o#o####..",
    ".####oo#ooo#ooo#ooo###..",
    ".####o#ooooo#o#o#o#####.",
    "####o#ooooooo#ooo#oo###.",
    "#####o#ooooo#o#o#o#o###.",
    "####ooo#ooo#ooo#ooo#####",
    "#####o#ooooo#o#o#o#o####",
    "####o#ooooooo#ooo#oo###.",
    ".####o#o#o#o#o#o#o#####.",
    ".####oo#ooo#ooo#ooo###..",
    "..###o#o#o#o#o#o#####...",
    "..####ooo#ooo#o#####....",
    "...######o#o#######.....",
    "....##############......",
    ".....############.......",
    ".......#######.........."
  ] };

  const tongue = { x: 58, y: 44, rows: [
    ".....#...............................",
    "..#######............................",
    ".####o####...........................",
    ".##ooooo###..........................",
    ".##o#o#o####.........................",
    "##o#ooo#oo###..................#.....",
    ".##o#o#o#o####..............#######..",
    ".##ooooooooo###............####o####.",
    ".####o#o#o#o####..........###o#o#o##.",
    "..##ooo#ooo#oo###........###ooo#oo##.",
    "..###o#o#o#o#o####.....####o#o#o#o###",
    "...###ooooooooo####...####oooooooo##.",
    "....###o#o#o#o#o#########o#o#o#o#o##.",
    ".....###ooo#ooo#oo######ooo#ooo#o###.",
    "......###o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".......###oooooooooooooooooooooo###..",
    "........###o#o#o#o#o#o#o#o#o#o####...",
    ".........###ooo#ooo#ooo#ooo#o####....",
    "..........###o#o#o#o#o#o#o#o###......",
    "...........####ooooooooooo####.......",
    "............#####o#o#o#######........",
    "..............############...........",
    ".................######.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 25, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+26)%60;
    const lean=Math.max(0,Math.min(1,k/14,(52-k)/16));
    const lick=Math.max(0,Math.min(1,(k-26)/6,(46-k)/9));
    paint(cone);
    rotate(head,54,52,.19*lean);
    if(k>=12&&k<37)paint(drop,5,Math.round(Math.min(29,(k-12)*1.5)));
    if(lick>0)paint(tongue,0,0,(x,y,c)=>{if(x<=62+32*lick)dot(x,y,c);});
    return canvas;
  };
})();
return icecreamimp_mono;
},
function(){
const bison_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 171;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 2, y: 43, rows: [
    "..............##.....",
    "............######...",
    "..........#########..",
    ".........######o####.",
    "........####o#o#o###.",
    ".......######o###o###",
    ".......###o#o#o#o###.",
    "......#####o###o####.",
    "......####o#o######..",
    ".....####o########...",
    ".....###o#o#o###.....",
    ".....######o####.....",
    ".....###o#o#o###.....",
    ".....####o######.....",
    ".....###o#o#o###.....",
    "....###o###o####.....",
    "....####o#o####......",
    "....#####o#####......",
    "....####o#o####......",
    "....###o###o###......",
    "....####o#o####......",
    "....#####o#####......",
    "....####o#o####......",
    "....#######o###......",
    "....######o####......",
    "....###########......",
    "...#######o###.......",
    "...###########.......",
    "..############.......",
    "..############.......",
    ".############........",
    "#############........",
    ".###########.........",
    "..#########..........",
    "...#######...........",
    "....######...........",
    ".....####............",
    "......##............."
  ] };

  const body = { x: 4, y: 1, rows: [
    "........................................................#######............................",
    "....................................................###############........................",
    ".................................................####################......................",
    "...............................................########################....................",
    "..............................................########o#o#o#o#o#o#######...................",
    "............................................#######o#o#o#o#o#o#o#o#o######.................",
    "...........................................#######o#o#o#o#o#o#o#o#o#o######................",
    "..........................................#####o#o#o#o#o#o#o#o#o#o#o#o######...............",
    ".........................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "........................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".......................................#####o#o#o#o#ooooooooooooooo#o#o#o#o####............",
    "......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............",
    ".....................................#####o#o#o#o#ooo#ooo#o#o#ooo#o#o#o#o#o#o###...........",
    "....................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "....................................####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..................................####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".................................#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "................................####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "...................#################o#ooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####.....",
    "................###################o###o#######o###o###o###########o###o###o###o######.....",
    "..............####################o#o#ooo#o###o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o###.....",
    "............###########o#o#o#o#o#o#o#o#o#o#######o#o#o#o###############o#o#o#o#o#o#####....",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o###o###o###o###o#o#o#o#o#o####....",
    "..........#####o###o###o###o###o###o###o###################################o###o###o###....",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o####....",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o####...",
    ".......#####o#o#ooooooooooooooo#o#o#o#o#o###o###o#######o###o###o###o###o#o#o#o#o#o#####...",
    "......#####o###o#o#o#o#o#o#o#o#o###o###o###################################o###o###o####...",
    "......####o#ooooooo#o#o#o#o#o#o#o#o#o#o#######o#######o###o###o###o###o###o#o#o#o#o#o###...",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################o#o#o#o#o#o####...",
    "....####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###############o###o###o###o###o###o#o#o#o#o#o#o####..",
    "....###o###o#o#o###o###o###o###o###o#######################################o###o###o#####..",
    "...#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#######o###o###o###o###o###o###o#o#o#o#o#o####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#####..",
    "...###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o#o#o#o#o####..",
    "..#####o#o#o###o###o###o###o###o###o#######################################o###o###o######.",
    "..####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#####.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o###.",
    ".######o###o###o###o###o###o###o###############################################o###o#######",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    ".######o###o###o###o###o###o###o###############################################o###o###o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "###########################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o####",
    ".##########################################################################################",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    ".##########################################################################################",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###.",
    ".#########################################################################################.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#####.",
    "..#######################################################################################..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o###...",
    "...#####################################################################################...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####....",
    ".....#################################################################################.....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o####......",
    ".......#############################################################################.......",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o######........",
    ".........##########################################################################........",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o###o#o#o#o##########........",
    "............#######################################################################........",
    ".............#################################o#o###o#o#o#o#o###o###########o#o####........",
    "................###################################################################........",
    "..................####o#o#o#o#o#######################################o#o#o#o#o####........",
    "..................#################......##########################################........",
    "..................####o#o#o#o#o####...............###########.....####o#o#o#o#o####........",
    "..................#################...............................#################........",
    "..................####o#o#o#o#o#####..............................####o#o#o#o#o#####.......",
    "..................###################.............................###################......",
    "..................####################............................####################.....",
    "..................#####################...........................#####################....",
    "...................####################............................####################....",
    "...................####################............................####################....",
    "...................####################............................####################....",
    "...................####################............................####################....",
    "...................####################............................####################....",
    "....................##################..............................##################.....",
    ".....................################................................################......",
    "......................##############..................................##############......."
  ] };

  const legs = { x: 8, y: 51, rows: [
    "...###########...............................###########.............",
    "..######################....................######################...",
    ".########################..................########################..",
    "##########################................##########################.",
    "####o#o#o#o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o#######...............#####o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o####................#######o###o###o###o######.",
    "####o#o#o#o#o#o#o#o#o#o###................####o#o#o#o#o#o#o#o#o#o###.",
    "#######o###o###o###o######................#####o###o###o###o###o####.",
    "####o#o#o#o#o#o#o#o#o#####................####o#o#o#o#o#o#o#o#o#####.",
    "#####o###o###o###o###o####................#######o###o###o###o######.",
    "####o#o#o#o#o#o#o#o#o####.................####o#o#o#o#o#o#o#o#o####..",
    ".######o###o###o###o#####..................####o###o###o###o###o###..",
    ".###o#o#o#o#o#o#o#o#o####..................###o#o#o#o#o#o#o#o#o####..",
    ".####o###o###o###o#######..................######o###o###o###o#####..",
    ".###o#o#o#o#o#o#o#o#o####..................###o#o#o#o#o#o#o#o#o####..",
    ".######o###o###o###o####...................####o###o###o###o######...",
    ".###o#o#o#o#o#o#o#o#o###...................###o#o#o#o#o#o#o#o#o###...",
    ".####o###o###o###o######...................######o###o###o###o####...",
    ".###o#o#o#o#o#o#o#o#####...................###o#o#o#o#o#o#o#o#####...",
    ".######o###o###o###o####...................####o###o###o###o######...",
    ".#####o#o#o#o#o#o#o####....................#####o#o#o#o#o#o#o####....",
    ".####o###o###o###o#####....................######o###o###o###o###....",
    ".#####o#o#o#o#o#o#o####....................#####o#o#o#o#o#o#o####....",
    ".######o###o###o#######....................####o###o###o###o#####....",
    ".#####o#o#o#o#o#o#o####....................#####o#o#o#o#o#o#o####....",
    ".####o###o###o###o####.....................######o###o###o######.....",
    ".#####o#o#o#o#o#o#o###.....................#####o#o#o#o#o#o#o###.....",
    ".######o###o###o#######....................####o###o###o###o#####....",
    "..######################....................######################...",
    "..#######################...................#######################..",
    ".#########################.................##############o##########.",
    ".##############o##########.................##############o##########.",
    ".###############o#########.................###############o#########.",
    ".################o########.................################o########.",
    ".################o########.................#########################.",
    ".################o#########................################o#########",
    ".#################o########................#################o########",
    "..########################..................########################.",
    "...######################....................######################..",
    "....####################......................####################..."
  ] };

  const head = { x: 32, y: -1, rows: [
    ".......#....................................................................#.....",
    "......###..................................................................###....",
    ".....#####................................................................#####...",
    "....#######..............................................................#######..",
    "...####o###..............................................................###o###..",
    "...####o####.............................................................###o####.",
    "...###oo####............................................................####o####.",
    "..####ooo###............................................................####o####.",
    "..####ooo###............................................................###ooo###.",
    "..###oooo####...........................................................###ooo###.",
    ".####oooo####..........................................................####ooo####",
    ".####ooooo###..........................................................####ooo####",
    ".###oooooo####.........................................................####ooo####",
    ".###ooooooo###.........................................................###ooooo###",
    ".###o#ooooo####.......................................................####ooo#o###",
    "#####o#ooooo###......................##############...................####oo#o####",
    "####oooooooo####..................####################...............####oooooo###",
    "#####o#oooooo####..............##########################............####ooo#o####",
    "####o#oooooooo####...........#############o###o############.##......####ooooo#o###",
    "#####o#oooooooo#####......######################################...#####oooo#o####",
    "####ooo#oooooooo##################o#o#o#o#o#o#o#o#o#o#o################oooooooo###",
    ".###oo#oooooooooo#####################################################oooooo#o####",
    ".###o#ooooooooooooo#########oo####o###o###o###o###o###o######o#######oooooooo#o###",
    ".###oo#o#ooooooooooooooooooooo###############################ooooooooooooooo#o####",
    ".####oo#oooooooooooooooooooooo####o#o#o#o#o#########o########oooooooooooooo#oo####",
    ".####ooo#ooooooooooooooooooooo#################################ooooooooooo#o#o####",
    "..###oooo#oooooooooooooooooooo####o###o#####o#o#o#o#o#o#o#o#o####ooooooooooooo###.",
    "..####oo#o#ooooooooooooooooooo####################################oooooooo#o#####.",
    "...###ooooo#oooooooooooooooooo##o#o#o#####o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####.",
    "....###ooo#o#o#oooooooooooooo#######################################oooo#o#oo###..",
    "....####ooooo#ooo#ooooooooooo#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#oo####..",
    ".....####ooooo#o#o#o#o#o#oooo##########################################o#ooo###...",
    "......####ooooo#ooo#ooo#ooooo###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo####...",
    ".......####ooooooooo#o#o#oooo##########################################ooo####....",
    "........#####oooooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.....",
    ".........#####ooooooooooooooo###############################################......",
    "..........#######ooooooooooo############o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    "...........################################################################.......",
    "...........#.#o###############o###############o#o#o#o#o#o#o#o#o############.......",
    "..........#################################################################.......",
    ".........###o#o#o#o#o#o#o#o#o#o###o###############o#o#o#o#o#o#########o####.......",
    "........###################################################################.......",
    ".......#######o###o###o###ooo#o###o#o###############o#o#o#o#################......",
    ".......##############o#####o###########ooo######################oo##########......",
    ".......###o#o#o#o#o#ooo#o#o#o#o###o###ooo###ooo###o#o#o#o#o####oo###ooo#####......",
    "......################################ooo###ooo###############ooo###ooo#####......",
    "......####o###o###o#o#oo##o###o###o###ooo###ooo###o#o#o#o#o###ooo###ooo#####......",
    ".....################################ooo#####################ooo#############.....",
    ".....###o#o#o#o#o#o#ooo#o#o#o#o###o###ooo#########o#o#o#o#o###ooo############.....",
    "....###############o##################ooo#####################ooo############.....",
    "....######o###o###o###o###o###o###o###ooo#########o#o#o#o#o###ooo############.....",
    "....###################################ooo#####################ooo###########.....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#####o#o##########################.....",
    "...######################o#################################o##################....",
    "..####o###o###o###o###o###o###o###o#o#o#o###o#######o#o#o#o#o#o#o#o###########....",
    "..###############o###############################o#o#o#o#o#o#o#o#o#o#o########....",
    ".#####o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#o#####....",
    ".############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "..############o#o#oo##ooo#o#o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...####################o###################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "....########o#o#ooo#o#o#o#o#o#o#o#o#######o#ooo#o#####o#ooo#ooo#oo######ooo#o###..",
    "........#######o###########o#############o#o#o#o#######o#o#o#o#o#########o#o#o###.",
    "........######o###o###o###oo##o###o#######o#o#o#########o#o#o#o###########o#o####.",
    "........###################o#############o#o#o#o#######o#o#o#o#o#########o#o#o###.",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o#####o#ooo#ooo#oo######ooo#ooo###",
    "........#################################o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".........#####o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".........########################o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".........###o#####o#o#o#o#o#o#o#ooo#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o###..",
    ".........########################o#o#######o#o#o#####o#o#o#o#o#o#o#######o#o####..",
    "..........############o###o###o#o#o###o#####o#o#############o#o#########o#o####...",
    "...........######################o###########o#o#####################o#o#o####....",
    "............##...###o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###############o#ooo#o####.....",
    ".................################################o#o#o#o#o#####o#o#o#o######......",
    "..................####o###o###o###o###o###o#########o#o#o#o#o#o#o#o########.......",
    "...................########################################o#############.........",
    "....................####o#o#o#######o#o#o#o#o#o#o#o####################...........",
    ".....................###############################################..............",
    "......................################o###o###o###o###o###o#######................",
    ".......................##########################################.................",
    "........................####......####o#o#o#######o#o#o#o#o#####..................",
    "..................................#############################...................",
    "...................................#######o###########o######.....................",
    "....................................##########...###########......................",
    "....................................####o####.....#########.......................",
    ".....................................#######........######........................",
    "......................................#####...........###.........................",
    ".......................................###........................................",
    "........................................#........................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 37, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+20)%42;
    const rush=Math.max(0,Math.min(1,(k-14)/6,(39-k)/14));
    const x=Math.round(10*rush);
    const lower=Math.max(0,Math.min(1,(k-7)/8,(32-k)/9));
    const y=Math.round(3*lower*Math.sin(1.2*k));
    rotate(tail,17,48,1.7*lower,x,y);
    paint(body,x,y);
    rotate(legs,40,62,.24*lower*Math.sin(k),x);
    rotate(head,68,43,.39*lower+.08*Math.sin(k*.6),x,y);
    return canvas;
  };
})();
return bison_mono;
},
function(){
const winchbelt_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const belt = { x: -3, y: 4, rows: [
    "...........................................................########################....................................",
    ".....................................................####################################..............................",
    "................................................############################################...........................",
    ".............................................##################################################........................",
    "..........................................########################o###o###o#######################.....................",
    ".......................................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o################...................",
    "....................................################o###o###o###o###o###o###o###o#####o#o#o##########..................",
    "..................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo###########................",
    "................................##############o###o###o###o###o###o###o###o###o#####o#o#o#o#o############..............",
    ".............................############o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo###ooo#ooo###o##########.............",
    "............................############o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o###o##########............",
    "..........................###########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo##ooooooooo##o#o#o########...........",
    "........................##########o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o#####o#o#o#o#o#####o###o######..........",
    "......................###########o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo###ooo#o#o#o######.........",
    ".....................###########o###o###o#ooo#ooo###o###o###o###o###o###o###o###o###o#o#o#o#o##oo#ooo###o######........",
    "....................#########o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooo##ooooooo#o#o######.......",
    "..................########o###o###o#o#o#o#o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#####o#o#o###o######......",
    ".................########o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo###o#o#ooooo#o#o######.....",
    "................########o###o###o#ooo#o#o###o###o###o###o###o#######################o#o#o#o#o###o###o#ooo###o#####.....",
    "...............########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o############################ooooooooo##o#o#o#o#ooo#o#o#####....",
    "..............########o###o#o#o#o#o###o###o###o###o#################################o#o#o#o#o#####o###o#o#o########....",
    ".............######o#o#o#o#ooooo#o#o#o#o#o#o#o#######################################ooo#ooo#########o#o#o#o#o######...",
    "............########o###o#ooo###o###o###o###########################################o#o#o#o#o###########o###o########..",
    "...........######o#o#o#ooooooo#o#o#o#o#o#############################################ooooooo#############o#o#o#o#####..",
    "..........########o###o#o#o###o###o###################################################o#o#o###################o######..",
    ".........######o#o#o#ooooo#o#o#o#o###########################################################################o#o######.",
    "........########o###o#ooo###o###o###############################################################################o#####.",
    ".......######o#o#o#ooooo#o#o#o#################################################################################o######.",
    "......########o###o#o#o###o############################################################################################",
    "......#####o#o#o#ooo#o#o#o#######################################################################################o#####",
    ".....#######o###o#o#o###o#######################################################################################o######",
    "....#######o#o#ooo#o#o###########################################################################################o#####",
    "....######o###o#o#o####################################################################################################",
    "...######o#o#o#o#o#o#############################################################################################o#####",
    "...#####o###o###o###############################################################################################o######",
    "..#####o#o#o#o#o#o###############################################################################################o#####",
    "..########o###o########################################################################################################",
    ".######o#o#o#o###################################################################################################o#####",
    ".#######o###o###################################################################################################o######",
    ".######o#o#o#####################################################################################################o#####",
    "######o###o###############o#o##########################################################################################",
    "#####o#o#o###############ooo#oo##################################################################################o#####",
    "########o###o###########o#o#o#o#################################################################################o#####.",
    "#####o#o#o#o#o#o#o#####ooooooooo#################################################################################o####.",
    "######o##ooo##o###o#####ooo#o#o#######################################################################################.",
    "#####o#o#o#ooooooo#o###o#ooo#ooo#################################################################################o####.",
    "########o###o###ooooo###ooo#o#o#################################################################################o#####.",
    "#####o#o#o#o#o#o#o#o###ooooooooo###o#############################################################################o####.",
    "######o###o###o###o#####ooo#o#o###o###o###############################################################################.",
    "#####o#o#o#o#o#o#o#o###o#ooo#ooo##oo#o#o#o#o##########################################################################.",
    "########o###o###o###o###ooo#o#o####oooooo###o###o###############################################################o#####.",
    "#####o#o#o#o#o#o#o#o###ooooooooo###o#o#ooooooo#o#o#o##################################################################.",
    "######o###o###o###o#####ooo#o#o###o###o###o##ooo##o###################################################################.",
    "#####o#o#o#o#o#o#o#o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o################################################################.",
    ".#######o###o###o###o###ooo#o#o#####o###o###o###o###o###########################################################o#####.",
    ".####o#o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o################################################################.",
    ".#####o###o###o###o#####ooo#o#o###o###o###o###o###o###################################################################.",
    ".####o#o#o#o#o#o#o#o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#########################################################o######.",
    ".#######o###o###o###o###ooo#o#o#####o###o###o###o###o###########################################################o####..",
    ".####o#o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o#######################################################o#o#####..",
    ".#####o###o###o###o#####ooo#o#o###o###o###o###o###o###########################################################o######..",
    ".######o#o#o#o#o#o#o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#####################################################o#o#o#####..",
    ".#######o###o###o###o###ooo#o#o#####o###o###o###o###o###################################################o###o###o####..",
    ".######o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o#################################################o#o#o#o#o#####..",
    ".#####o###o###o###o#####ooo#o#o###o###o###o###o###o###################################################o###o###o######..",
    ".######o#o#o#o#o#o#o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o#####..",
    ".#######o###o###o###o###ooo#o#o#####o###o###o###o###o###########################################o###o###o###o########..",
    ".######o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o######...",
    ".#####o###o###o###o#####ooo#o#o###o###o###o###o###o###################################o###o###o###o###o###o###o#####...",
    ".######o#o#o#o#o#o#o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..######o###o###o###o###ooo#o#o#####o###o###o###o###o###############o###o###o###o###o###o###o###o###o###o###o######....",
    "..#####o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "..####o###ooo#o###o#####ooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######......",
    "..#####o#o#o#ooooo#o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "..######o###o###ooooo###o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######........",
    "..#####o#o#o#o#o#o#oo##ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "..####o###o###o###o#####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########..........",
    "..#####o#o#o#o#o#o#o#o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "...#########o###o###o###########ooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########............",
    "....###########o#o#o#o#o#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.............",
    ".....#################o###o###o###o###o##oooooo###o###o###o###o###o###o###o###o###o###o###o#############...............",
    ".......################o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.................",
    "..........##################o###o###o###o###o###ooooo###o###o###o###o###o###o###o###################...................",
    "...............################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################.....................",
    "...................###################o###o###o###o############################################........................",
    "........................###############o#o#o#o#o#o#o#o#####################################............................",
    "...............................#############o###o###o##################################................................",
    "......................................#########o#o#o#o###########################......................................",
    "..........................................############################.................................................",
    "..............................................##########...............................................................",
    "..................................................#####................................................................"
  ] };

  const strap = { x: 50, y: 37, rows: [
    "...................................................####...................",
    "................................................###########...............",
    "..............................................##################..........",
    "...........................................#########################......",
    "........................................##########o#o#o#o##############...",
    ".....................................##########o#o#o#o#o#o#o############..",
    "...................................#########o#o#o#o#o#o#o#o#o#o#o########.",
    "................................#############o###o##oooooo###o###o###o####",
    ".............................###########o#o#o#o#ooooooooooooooo#o#o#o#####",
    "...........................##########o#o#o#o#o#ooooooooooooooooooo#o#o####",
    ".......................###########o#o#o#o#o#ooooooooo#o#ooooooooooo#o#####",
    ".....................############o###o###ooooooooo###o###o###ooooo###o####",
    "...................#########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "...............##########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".............###########o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..........###########o###o###o#oooooooo##o###o###o###o###o###o###o###o####",
    ".......###########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....##########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...#########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..#######o###o###o##oooooooooo###o###o###o###o###o###o###o###o###o###o####",
    ".#####o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#####",
    "###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o####",
    "####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#####",
    "#####o###ooooooooo###o###o###o###o###o###o###o###o###############o###o####",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#####",
    "###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o####",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o###########o#o#o#o#####",
    "#####o###o###o###o###o###o###o###o###########o###o###############o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o###########o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#########o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#######o#o#o#o#o#####",
    "#####o###o###o###o###o###o###o###############o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#######o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "###o#o#o#o#o#o#o#########o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o###########o#o#o#o###########o#o#o#o#o#o#o#o#ooo#o#o#o#####",
    "#####o###o###o###############o###o###########o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o###########o#o#o#o#o#######o#o#o#o#o#o#o#o#ooo#o#o#o#o####.",
    "###o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "####o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######...",
    "#####o###o###o###############o###o###o###o###o###o#o#o###o###o########....",
    "####o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#######......",
    "###o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o########.........",
    "#####o###o###o###o###o###o###o###o###o#o#o###o###o###o#########...........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o########.............",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    "####o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#############................",
    "#####o###o###o###o###o#o#o###o###o###o###o#############...................",
    "####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o############.......................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..........................",
    "####o#o#o#o#ooo#o#o#o#o#o#o#o#o#############..............................",
    "#####o###o###o###o###o###o###############.................................",
    "####o#o#o#o#o#o#o#o#o#o#o############.....................................",
    "###o#o#o#o#o#o#o#o#o##############........................................",
    "####o#o#o#o#o#o#o#############............................................",
    "#####o###o###o############................................................",
    "####o#o#o#o############...................................................",
    "###o#o#############.......................................................",
    "################..........................................................",
    ".###########..............................................................",
    "..#######.................................................................",
    "...##....................................................................."
  ] };

  const drum = { x: 14, y: 31, rows: [
    ".....................................#.....................................",
    ".............................#################.............................",
    "..........................#######################..........................",
    ".......................##############o##############.......................",
    ".....................#########ooo#ooo#ooo#ooo#########.....................",
    "...................########o#o#o#o#o#o#o#o#o#o#o########...................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "................#####o#o#o#o#o###############o#o#o#o#o#####................",
    "...............#####o#ooo#o##########o##########o#ooo#o#####...............",
    "..............#####o#o#o###oo##o#o#o#o#o#o#o#######o#o#o#####..............",
    ".............#####o#o###oooooooooooooooooooooooo######o#o#####.............",
    "............#####o#o##oooooooo#o#o#o###o#o#o#o#o#o#####o#o#####............",
    "...........###ooo#o##ooooooooo###############ooooooo####o#ooo###...........",
    "..........###o#o#o#ooooooo#o###################o#o#o#o###o#o#o###..........",
    ".........###o#o#o#ooooooo#######o#o#o#o#o#o#######ooooo###o#o#o###.........",
    "........#####o#o#ooooo#o###########################o#o#o###o#o#####........",
    ".......####oo#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o####ooooo##o#oo####.......",
    ".......####o#o#ooooo###################################o#o###o#o####.......",
    "......####o#o##ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###o#o####......",
    ".....####o#o##oooo#######################################o#o###o#o####.....",
    ".....###o#oo#ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo##oo#o###.....",
    "....###o#o##oooo###########################################o#o###o#o###....",
    "....####o###oooo####o#o#o#o#o#################o#o#o#o#o####ooo####o####....",
    "...####o#o##oooo#################o#o#o#o#o#################o#o###o#o####...",
    "...###ooo##oooo###o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o###ooo###ooo###...",
    "...####o###ooo###############o#o#o#o#o#o#o#o#o###############o#o###o####...",
    "..####o#o#oooo##o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o##ooo##o#o####..",
    "..###o#o##oooo#############o#o#o#o#o#o#o#o#o#o#o#############o#o###o#o###..",
    "..####oo##ooo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###ooo##oo####..",
    ".####o#o##ooo############o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o#o####.",
    ".###o#o##ooo####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####ooo##o#o###.",
    ".####o###ooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o###o####.",
    ".###o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##ooo##o#o###.",
    ".####o###ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o####.",
    ".###o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##ooo##o#o###.",
    ".####o###o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o####.",
    ".###o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##ooo##o#o###.",
    "###o#o###o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o#o###",
    ".###o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##ooo##o#o###.",
    ".####o###o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o####.",
    ".###o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##ooo##o#o###.",
    ".####o###o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o####.",
    ".###o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##ooo##o#o###.",
    ".####o###o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o###o####.",
    ".###o#o##ooo####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####ooo##o#o###.",
    ".####o#o###o#############o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o#o####.",
    "..####o###ooo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###ooo###o####..",
    "..###o#o###o#o#############o#o#o#o#o#o#o#o#o#o#o#############o#o###o#o###..",
    "..####ooo##ooo##o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o##ooo##ooo####..",
    "...####o###o#o###############o#o#o#o#o#o#o#o#o###############o#o###o####...",
    "...###o#o###ooo###o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o###ooo###o#o###...",
    "...####o#o###o#o#################o#o#o#o#o#################o#o###o#o####...",
    "....###oo####ooo####o#o#o#o#o#################o#o#o#o#o####ooo####oo###....",
    "....###o#o###o#o###########################################o#o###o#o###....",
    ".....###o#o###oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###o#o###.....",
    ".....####o#o###o#o#######################################o#o###o#o####.....",
    "......####ooo###oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###ooo####......",
    ".......####o#o###o#o###################################o#o###o#o####.......",
    ".......#####o#o##ooooo####o#o#o#o#o#o#o#o#o#o#o#o####ooooo##o#o#####.......",
    "........#####o#o###o#o#o###########################o#o#o###o#o#####........",
    ".........###o#ooo###ooooo#######o#o#o#o#o#o#######ooooo###ooo#o###.........",
    "..........###o#o#o###o#o#o#o###################o#o#o#o###o#o#o###..........",
    "...........###o#o#o####ooooooo###############ooooooo####o#o#o###...........",
    "............#####o#o#####o#o#o#o#o#o###o#o#o#o#o#o#####o#o#####............",
    ".............#####ooo######ooooooooooooooooooooo######ooo#####.............",
    "..............#####o#o#o#######o#o#o#o#o#o#o#######o#o#o#####..............",
    "...............#####o#o#o#o##########o##########o#o#o#o#####...............",
    "................#####o#o#o#o#o###############o#o#o#o#o#####................",
    "..................######o#ooo#ooo#ooo#ooo#ooo#ooo#o######..................",
    "...................########o#o#o#o#o#o#o#o#o#o#o########...................",
    ".....................#########o#o#o#o#o#o#o#o#########.....................",
    ".......................##############o##############.......................",
    "..........................#######################..........................",
    ".............................#################.............................",
    ".....................................#....................................."
  ] };

  const lever = { x: 20, y: 14, rows: [
    "..............#..............................",
    "..........#########..........................",
    "........#############........................",
    "......########o########......................",
    ".....########o###o######.....................",
    "....####o#o#o#o#o#o#o####....................",
    "...####o###o###o###o######...................",
    "...###o#o#o#o#o#o#o#o#o###...................",
    "..###o###oo##o###o###o#####..................",
    "..####ooooooooo#o#o#o#o####..................",
    ".#####oooooooooo###o###o####.................",
    ".###o#ooooooooo#o#o#o#o#o###.................",
    ".####o###oo##o###o###o######.................",
    ".###o#o#o#o#o#o#o#o#o#o#o###.................",
    "###o###o###o###o###o###o#####................",
    ".###o#o#o#o#o#o#o#o#o#o#o###.................",
    ".####o###o###o###o###o######.................",
    ".###o#o#o#o#o#o#o#o#o#o#o###.................",
    ".######o###o###o###o###o####.................",
    "..####o#o#o#o#o#o#o#o#o####..................",
    "..###o###o###o###o###o#####..................",
    "...###o#o#o#o#o#o#o#o#o####..................",
    "...####o###o###o###o########.................",
    "....####o#o#o#o#o#o#o###o###.................",
    ".....########o###o#####o#o###................",
    "......########o#######o#o####................",
    "........###########o#o#o#o###................",
    "..........#####oo#o#o#o#o#o###...............",
    "...........####ooo#o#o#o#o####...............",
    "...........###o#o#o#o#o#o#o####..............",
    "...........####o#o#o#o#o#o#o###..............",
    "............####ooo#o#o#o#o#o###.............",
    "............###o#ooo#o#o#o#o####.............",
    ".............###o#o#o#o#o#o#o####............",
    ".............####ooo#o#o#o#o#o###............",
    ".............###o#ooo#o#o#o#o####............",
    "..............###o#o#o#o#o#o#o####...........",
    "..............####o#o#o#o#o#o#o###...........",
    "...............####ooo#o#o#o#o#o###..........",
    "...............###o#ooo#o#o#o#o####..........",
    "................###o#o#o#o#o#o#o###..........",
    "................####ooo#o#o#o#o#o###.........",
    ".................####ooo#o#o#o######.........",
    ".................###o#o#o#o###########.......",
    ".................####o#o#######o#######......",
    "..................####oo###ooooooooo####.....",
    "..................###o###o#o#o###o#o#o###....",
    "...................#####o#oo#######oo#o###...",
    "...................####o#o###########o#o###..",
    "...................####oo####o########oo###..",
    "...................####o###ooooo#######o####.",
    "...................###oo###ooooo#######oo###.",
    "...................####o##ooooooo######o####.",
    "...................###oo###ooooo#######oo###.",
    "..................###o#####ooooo#####o###o###",
    "...................###oo#####o######o##oo###.",
    "...................####o###########o###o####.",
    "...................###oo##########o####oo###.",
    "...................####o#########o#####o####.",
    "....................###oo#######o#####oo###..",
    "....................###o#o#####o#####o#o###..",
    ".....................###oooo#######oooo###...",
    "......................###o#o#o###o#o#o###....",
    ".......................####oo#ooo#oo####.....",
    "........................#######o#######......",
    ".........................#############.......",
    "...........................#########.........",
    "...............................#............."
  ] };

  const clasp = { x: 77, y: 41, rows: [
    "......#######......",
    "....###########....",
    "...#############...",
    "..###############..",
    ".###o####o####o###.",
    ".###o###o#o###o###.",
    "###oo##ooo#o###o###",
    "######o#o#o#o######",
    "###oo##o#ooo###o###",
    "####o###o#o########",
    "###oo####o#####o###",
    "####oo#############",
    "###oooooo#oooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####ooo#o#o#o######",
    "###ooooooooooo#o###",
    "####o#o#o#o#o#o####",
    ".###ooooooooooo###.",
    ".###o#o#o#o#o#o###.",
    "..####ooooooo####..",
    "...#############...",
    "....###########....",
    "......#######......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 23, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+14)%54;
    const turn=Math.max(0,Math.min(1,(k-6)/11,(47-k)/8));
    const pull=Math.max(0,Math.min(1,(k-13)/11,(47-k)/8));
    paint(belt);
    paint(strap,-Math.round(24*pull),Math.round(7*pull));
    paint(drum);
    for(let i=0;i<5;i++){
      const a=2*Math.PI*i/5+pull*2;
      glint(51+Math.round(22*Math.cos(a)),68+Math.round(22*Math.sin(a)),3);
    }
    rotate(lever,51,68,-1.06*turn);
    const closed=Math.max(0,Math.min(1,(k-21)/6,(46-k)/6));
    rotate(clasp,86,47,-.9*(1-closed));
    if(k>25&&k<31)glint(83,59,6);
    return canvas;
  };
})();
return winchbelt_mono;
},
function(){
const spaghetti_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 176;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plate = { x: -1, y: 33, rows: [
    ".........................................###################...............................................................",
    "......................................###########################..........................................................",
    "...................................##################################......................................................",
    ".................................#########o#o#o#o#o#o#o#o#o#############...................................................",
    "................................#######ooo#ooo#ooo#ooo#ooo#o###############................................................",
    "..............................######o#o#oooo#################################..............................................",
    ".............................#####ooooo#####################oooooo#############............................................",
    "............................####o#ooo#########o#o#############o#o#o#o#############.........................................",
    "............................###oooo########ooo#o#######o#######ooo#ooo#ooo##########.......................................",
    "...........................###o#oo######o#o#o#o######oooooooo#######ooo#o#o##########......................................",
    "...........................###ooo####ooooooooo###o#ooooooooooo#########oooooooo########....................................",
    "..........................####oo####o#ooooo#######ooooooooooo#####o######oooo#o#o#######...................................",
    "..........................###o#####ooooo#######o#ooooo#o#o#o#o#o###ooo######oooooo#######..................................",
    "..........................######o#ooo#######o###oooo##o###o###o###ooo#o#o#####ooo#o#o######................................",
    "..........................#####ooooo####oooo###ooooo#o#o###o#o#o###ooooooooo####oooooo#######..............................",
    ".......................#######o###########ooo###oo################o#o#ooo#o#o#####ooo#o#########...........................",
    ".....................#######################o##o#o#o#o#o#o###o#o###ooo#ooooooo######oo#oo#########.........................",
    "....................############o#o#o#o#o#########o###o###o###o#######o#o#ooooo#o#####ooo############......................",
    "...................####o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###o#######oooooooooo####ooooo###o#######....................",
    "..................######o###o###o###o###o###########################o#######################o###oo######...................",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o###########o#############################o###########ooo######.................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#######################o#o#o#####ooooooooo########ooo######...............",
    "..............#####o#o#o#o#o#o#o#########o#o#o###ooo###########ooooooooooooo###o#ooooooooooo###o######oo#####..............",
    ".............#######o#######################o#############o#o#o#o#o#o#o#ooo#####ooooooooooo#####o#o#####oo####.............",
    "............#######o#o##ooooooo############o#o#o#####o#ooo#ooo#oooooooo######o#ooooo#o#o#o#o#o##oo#ooo####o####............",
    "..........#####o##o#o#ooo#o#o#o#o#o#o#o#####o#o###o#o#o#ooooooo###############ooooo###o###o#########o#o####o#####..........",
    ".........####oo##o#o#o#ooooooooooooooooo###o#o#o##oooooooo#############ooo###ooooo#o#o###o#o#o#######oooo###oo####.........",
    "........####ooo#####o#ooo#oooooooooooo######o###o##oo###########o#o#o#o#o#o###oo################o#o####oo####oo####........",
    ".......####oooo##o#o#oo#oo##############oo###o#o#########################oo##o#o#o#o#o#o###o#o##oo#oo###oo###ooo####.......",
    ".......###ooooo###o#o#################o#o###o#o#o#############################o###o###o#########ooo#o###ooo###ooo###.......",
    "......###ooooo#####o#o####oooooo####ooooo##o#o#o######oooooooooooooooo#########o#o#o#o#o#o#o###oooooooo##ooo##oooo###......",
    ".....###ooooo#######o#####o#o#o#############o#####o#o#o#o#o#o#o#o#o#o#o#####o###################o#o#o#o###o#o##oooo###.....",
    "....####oooo###oo##o#o#o###################o#o#o###ooooooooo########oo#ooo###o#######o#############ooo#o##ooo##oooo####....",
    "....###ooooo##o#o###o#o#o#########o#o#o#o#o#o#o##ooooo################ooo#o###o###################o#o#o##oo###oooooo###....",
    "...####oooo##oooo####o#o#o#o#o#o#o#o#o#o#o#o#o###o##########oooooooo####oooo##o#ooooo##########oooooooo##ooo##oooooo####...",
    "...###ooooo###ooo#######o###o###o###o###o###o#########o#o#o#o#o#o#o#o####oo###########o#######o#ooo#o###o#o###ooooooo###...",
    "...###ooooo##o#o#######o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#ooooooo#############o#######o####oo#ooo#oo###oo#####oooooo###...",
    "..###oooooo###oo##o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooooooo#o#############o#o#o#o#o###o####oooo#o#####o###o##ooooooo###..",
    "..###oooooo##ooo##ooo####o#o#o#o#o###########oooooooooooooooooo####o#o#o#o#o#o#o#o#o#o###oo###ooo####ooo####o###oooooo###..",
    "..###oooooo###o#o###oo##########################ooo#o#o#o#o#o#######o###o###o###o###o#####o###o####oo#o#####o###oooooo###..",
    ".####oooooo####oo###oooo##########o################ooo###########o#o#o#o#o#o#o#o#o#o#o#o###oo#####oooo#####o#o##oooooo####.",
    ".####oooooo###o#oo####oo##o#####oo####o#oooooooo################o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o###oo##oooooo####.",
    ".###ooooooo####oooo###ooo#####ooo####o#oooooooooo#########oo###o#o#o#o#o#o#o#########o#o#o##oo##ooo####o###ooo##ooooooo###.",
    ".####ooooo##o###o#oo####o#####oo#####ooooooooooo########o#o#####o#######################o###o#o#######o#####o#o##ooooo####.",
    ".####oooooo##o###o#oo####o##oooo###ooooo#o#o#o#o#o###o#oooo##o#o#o#ooooooo##o##########o#o###o#####ooo###o#ooo##oooooo####.",
    ".####oooooo##oo###o#ooo#####o#o###ooooo###o###o###o###ooooo###o#o#ooooo###############o#o#o###o###o#####o#o#oo##oooooo####.",
    "#####oooooo##ooo###oooooo###ooo##ooooo#o#o#o###o#o#o##oooo###o#o##ooooo###oo###########o#o###ooo#######o#o#ooo##oooooo#####",
    ".####oooooo###ooo###o#o#oo##o#o####oo#################o#o###o###ooo#o#####o#o#o#o#o#o###o#####o#####o###o#ooo###oooooo####.",
    ".#####ooooo###oooo#####ooo##oooo###o#o#o#o#o#o#o#o###o#######o#o#o#o####oooooo#ooo#oo##o#o#o#####o#o#o#o#oooo###ooooo#####.",
    ".#####oooooo##o#ooo#####o###o#oo######o###o###o#############o#o#o#####o#o#o#oooooooo##o#o#o###o###o#o#o#ooo#o##oooooo#####.",
    ".######ooooo###ooooo#o#######oooo####o#o#o#o#o#o#######oooo##o#o#o######oooooooooooo###o#o###o###o#o#o#ooooo###ooooo######.",
    ".###o##oooooo##oo#ooo#########o#oo#################oooooo#o#####o#######################o#######o###o##oo#oo##oooooo##o###.",
    ".#######oooooo##oooooo#o#o#####ooo################oooo#ooo#####o#o###################o#o#o#####o#o#o#oooooo##oooooo#######.",
    "..######oooooo###oo#ooo#o#o#o#####o#o###########o#o#o#o#######o#o#o#########o#o#o#o#o#o#o#####o#o#o#ooo#oo###oooooo######..",
    "..###oo##oooooo###oooooo#o#o#o#####ooooooo#oooooooo########o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#oooooo###oooooo###o###..",
    "...###o###oooooo###oo#ooo###o###o#######################o###o###o###o###o###o###o###o#######o###o#ooo#oo###oooooo###o###...",
    "...####o###oooooo###oooooooo#o#o#o#################o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####o#o#oooooooo###oooooo###oo###...",
    "....####o###ooooooo###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#o###ooooooo###o####....",
    "....#####o###ooooooo###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#############o#ooooooooo###ooooooo###oo####....",
    ".....#####o####oooooo#####ooo#ooo#o#o###o###o###o###o###o###o###o#######################o#ooo#ooo#####oooooo####o#####.....",
    "......###o#oo###ooooooo####ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#ooooooooooo####ooooooo####ooo###......",
    ".......###o#o####oooooooo####oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oo####oooooooo####o#o###.......",
    "........###o#oo####oooooooo#####oooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo#####oooooooo#####ooo###........",
    ".........###o#o#o####oooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooo####o#o#o###.........",
    "..........#####ooo#####oooooooo#######ooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooo####oo#oo####..........",
    "...........#####o#o######ooooooooo########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########ooooooooo######o#o#####...........",
    "............#####ooo#o#####ooooooooooo##########ooooooooooooooooooooooooooo##########ooooooooooo#####ooo#oo####............",
    ".............#####o#o#o#o#####oooooooooooo#######################################oooooooooooo#####o#o#o#o#####.............",
    "..............#####ooo#ooo#######oooooooooooooo#############################oooooooooooooo######oo#ooo#o#####..............",
    "................######o#o#o#o########oooooooooooooooooooooooo#oooooooooooooooooooooooo########o#o#o#o######................",
    ".................######o#ooo#ooo#########ooooooooooooooooooooooooooooooooooooooooo########oo#ooo#ooo######.................",
    "...................#######o#o#o#o#o#o##########ooooooooooooooooooooooooooooo##########o#o#o#o#o#o#######...................",
    ".....................#######oo#ooo#ooo#oo####################o#####################ooo#ooo#ooo########.....................",
    ".......................#######o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#######.......................",
    ".........................########ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#o########.........................",
    "...........................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...........................",
    "..............................###########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########..............................",
    ".................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.................................",
    ".....................................########################o########################.....................................",
    ".........................................#########################################.........................................",
    "...............................................#############################...............................................",
    ".............................................................#............................................................."
  ] };

  const fork = { x: 44, y: -4, rows: [
    ".......................................................#.......",
    "....................................................#######....",
    "...................................................#########...",
    "..................................................###########..",
    ".................................................####o#o#o####.",
    "................................................####ooooo#o###.",
    "...............................................####ooooo#o####.",
    "..............................................####ooooo#ooo####",
    "..............................................###ooooo#o#o#o###",
    ".............................................####oooo#ooo#o###.",
    "............................................#####ooo#o#o#o####.",
    "...........................................#####ooo#ooo#oo####.",
    "..........................................#####ooo#o#o#o#####..",
    ".........................................#####ooo#ooo#oo####...",
    "........................................#####ooooo#o#o#####....",
    "........................................####ooooooo#oo####.....",
    ".......................................####ooooo#o#o#####......",
    "......................................####ooooooo#ooo###.......",
    ".....................................####ooooo#o#o#o####.......",
    "....................................####ooooooo#ooo####........",
    "...................................####ooooo#o#o#o####.........",
    "..................................####ooooooo#ooo####..........",
    "..................................###ooooo#o#o#o####...........",
    ".................................####oooooo#ooo####............",
    "................................#####ooo#o#o#o####.............",
    "...............................####oooooo#ooo#####.............",
    "..............................#####ooo#o#o#o#####..............",
    ".............................####oooooo#ooo#####...............",
    ".............................####ooo#o#o#o#####................",
    "............................####ooooo#ooo#####.................",
    "...........................####ooooo#o#o#o###..................",
    "..........................####ooooo#ooo#o####..................",
    ".........................####ooooo#o#o#o####...................",
    "........................####ooooo#ooo#o####....................",
    "................##.....####ooooo#o#o#o####.....................",
    ".............########..###ooooo#ooo#o####......................",
    "............##############oooo#o#o#o####.......................",
    "...........#####o########oooo#ooo#oo###........................",
    "...........####o#o#o####oooo#o#o#o#####........................",
    "...........###oooooo####ooo#ooo#oo####.........................",
    "..........###o#o#o#####ooo#o#o#o#####..........................",
    "...........###ooo#####ooo#ooo#oo####...........................",
    "...........####o#o###ooo#o#o#o#####............................",
    "..........#####ooo##ooo#ooo#oo######...........................",
    "..........#########o#o#o#o#o#o#######..........................",
    ".........###oo#####oo#ooo#ooo###o####..........................",
    ".........###ooo######o#o#o#o###o#o###..........................",
    "........###ooo######ooo#ooo###ooooo###.........................",
    "........###ooo#######o#o#o###o#o#o###..........................",
    ".......###ooo##########o####o#ooo####..........................",
    ".......###ooo#####oo###########o#####..........................",
    "......###ooo######ooo#####o#########...........................",
    "......###ooo#####oooo#####ooo######............................",
    ".....###ooo######ooo######ooo###...............................",
    ".....###ooo#####oooo#####ooo###................................",
    "....###ooo######ooo######ooo###................................",
    "...####ooo#####oooo#####ooo###.................................",
    "...###ooo######ooo######ooo###.................................",
    "..###oooo#####oooo#####ooo###..................................",
    "..###ooo######ooo######ooo###..................................",
    ".####ooo######ooo#####ooo###...................................",
    ".###ooo######ooo######ooo###...................................",
    "###oooo#####oooo#####ooo###....................................",
    "###ooo######ooo######ooo###....................................",
    ".###o######ooo######ooo###.....................................",
    ".##########ooo######ooo###.....................................",
    "..########oooo#####oooo###.....................................",
    "....#..###ooo######ooo###......................................",
    "........###o######ooo####......................................",
    "........##########ooo###.......................................",
    ".........########oooo###.......................................",
    "...........#..###ooo###........................................",
    "...............###o####........................................",
    "...............#######.........................................",
    "................#####..........................................",
    "..................#............................................"
  ] };

  const coil = { x: 0, y: -3, rows: [
    "..######################..",
    ".##o#o#o#o#o#o#o#o#o#o#o#.",
    "#oooooooooooooooooooooooo#",
    "#o#o#o#o#o#o#o#o#o#o#o#o##",
    ".#oooooooooooooooooooooo#.",
    "..######################.."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 44, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+33)%60;
    const lift=Math.min(1,Math.max(0,(k-13)/14),(60-k)/12);
    const x=Math.round(11*lift),y=9-Math.round(30*lift);
    paint(plate);
    rotate(fork,64,45,.16*Math.sin(k*Math.PI/5),x,y);
    const turns=Math.min(5,Math.floor(k/3));
    const slack=Math.max(0,Math.min(1,(k-31)/13));
    if(turns){
      const top=43-turns*2+y;
      for(let r of [4,2])for(let j=0;j<=62-top;j++){
        const cx=54+x+Math.round((4+slack*4)*Math.sin((j/2.2+k)*.47));
        for(let i=-r;i<=r;i++)for(let q=-r;q<=r;q++)
          if(i*i+q*q<=r*r)dot(cx+i,top+j+q,r===4?'#':'o');
      }
    }
    for(let i=0;i<turns;i++){
      const v=55-i*5+y+(i===0?Math.round(13*slack):0);
      const u=46+2*i+x+Math.round(2*Math.sin((i+k)*.52));
      paint(coil,u,v);
    }
    return canvas;
  };
})();
return spaghetti_mono;
},
function(){
const dumptruck_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 172;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const truck = { x: 11, y: 15, rows: [
    ".........................................................................###################................",
    ".....................................................................########################...............",
    "...................................................................###########################..............",
    "..................................................................##########o#o#o#o#o#o#o#o####.............",
    ".................................................................######o#o#o#o#o#o#o#o#o#o#o####............",
    "................................................................########o###o###o###o###o#######............",
    "...............................................................####o#ooooooooooooooooooo#o#o####............",
    "...............................................................###o#ooooooooooooooooooooo#o#o####...........",
    "..............................................................#####o#ooooooooooooooooooo#o#o#o####..........",
    "..............................................................######o###o###o###o###o###o###o#####..........",
    "..............................................................###o#o#o###################o#o#o#####.........",
    "..............................................................####o#o#####################o#o#o####.........",
    "..............................................................###o#o##oooooooooooooooooo###o#o#o####........",
    "..............................................................########o#o#o#o#o#o#ooooo#o###o#######........",
    "..............................................................###o#o##oooooooooooooooo###o###o#o#####.......",
    "..............................................................####o###o#o#o#o#o#oooooo########o#o####.......",
    "..............................................................###o#o##ooooooooooooooooo###o##o#o#o####......",
    "..............................................................########o#o#o#o#ooooooooo###o#####o#####......",
    "..............................................................###o#o##ooooooooooooooooo####o###o#o#####.....",
    "..............................................................####o###o#o#o#ooooooooo#o#####o###o#o####.....",
    "..............................................................###o#o##oooooooooooooooooo###oo####o#o####....",
    "..............................................................########o#o#o#ooooooo#o#o#o###o###o#######....",
    "..............................................................###o#o##ooooooooooooooooooo###oo###o#o####....",
    "..............................................................####o###o#o#ooooooo#o#o#o#o###o#o###o#o####...",
    "..............................................................###o#o##oooooooooooooooooooo###ooo###o#o####..",
    "..............................................................########o#ooooooooo#o#o#o#o#####o#####o#####..",
    "..............................................................###o#o##oooooooooooooooooooo####ooo####o#####.",
    "..............................................................####o###o#ooooooo#o#o#o#o#o#o###o#o###o#o####.",
    "..............................................................###o#o##ooooooooooooooooooooo###oooo###o#o####",
    "..............................................................########o#ooooo#o#o#o#o#o#o#o#####o#o#########",
    "..............................................................###o#o##oooooooooooooooooooooo###oooo####o####",
    "..............................................................####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "..............................................................###o#o###################################o####",
    "..............................................................######o#######################################",
    "..............................................................###o#o#o###############################o#o####",
    "..............................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..............................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..............................................................######o###########o###o###o###o###o###o#######",
    "..............................................................###o#o#############o#o#o#o#o#o#o#########o####",
    "..............................................................####o#o###########o#o#o#o#o#o#o###############",
    "..............................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo######",
    "..............................................................######o###o###o###o###o###o###o##oo#ooo#o#####",
    "..............................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo#####",
    "..............................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#####",
    "..............................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo#####",
    "..............................................................######o##oo###o###o###o###o###o###o#ooo#######",
    "..............................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    "..............................................................####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#############",
    "....#############################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...#################################################################o##oooooooooooooooooooo#o###o###o#######",
    "..###############################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###oooooooo###########ooooooooooooooooooo###########oooooooooo##o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o####",
    ".###################################################################o###o###o###################o###o#######",
    ".####o#o###################o#o#o#o#o#o###################o#o#o###o#o#o#o#o#o###################o#o#o#o#o####",
    ".#####o#######################o###o#######################o###o############################################.",
    ".####o#######################o#o#o#o#######################o#o#o###########################################.",
    ".##########################################################################################################.",
    ".############o#o###o#o#########o#o#########o#o###o#o#########o#o#o#o#o#o#########o#o###o#o#########o#o#o###.",
    ".#####################o###################o###################o###o###o###################o###########o####.",
    ".##########o#####o#####o#################o#####o#####o#########o#o#o#o#########o#####o#####o#########o#o###.",
    ".#############o#o#o#o#######################o#o#o#o###############################o#o#o#o##################.",
    ".########o###oooo#oooo###o#############o###oooo#oooo###o#######o#o#o#o#######o###oooo#oooo###o#######o#o###.",
    ".###########oooo######o###o###########o###oooo######o#############o#############oooo######o###o#######o####.",
    ".##########oooo#######oo#################oooo#######oo#########################oooo#######oo##############..",
    ".##########ooo########o##################ooo########o##########################ooo########o##############...",
    ".#########oooo##oo####oo################oooo###oo###oo########################oooo##oo####oo############....",
    "##########ooo###o#o#####o###############ooo###o#o#####o##########...##########ooo###o#o#####o##########.....",
    ".##########oo####oo###oo#################oo###oo####oo##########.....##########oo####oo###oo##########......",
    ".###########o#########o###################o#########o###########.....###########o#########o###########......",
    ".##########oo#########oo#################oo#########oo##########.....##########oo#########oo##########......",
    ".###########o#########o###o###########o###o#########o###########.....###########o#########o###o#######......",
    ".########o###oooo#oooo###o#############o###oooo#oooo###o########.....########o###oooo#oooo###o########......",
    "..############o#o#o#o#######################o#o#o#o############.......############o#o#o#o############.......",
    "..#########o#####o#####o#################o#####o#####o#########.......#########o#####o#####o#########.......",
    "...###################o#########.#########o###################.........###################o#########........",
    "...##########o#o###o#o##########.##########o#o###o#o##########.........##########o#o###o#o##########........",
    "....###########################...###########################...........###########################.........",
    ".....#########################.....#########################.............#########################..........",
    "......#######################.......#######################...............#######################...........",
    ".......#####################.........#####################.................#####################............",
    "........###################...........###################...................###################.............",
    "..........###############...............###############.......................###############...............",
    "............###########...................###########...........................###########.................",
    ".................#.............................#.....................................#......................"
  ] };

  const bed = { x: 1, y: 25, rows: [
    ".....######################################################################......",
    "...##########################################################################....",
    "..#############################################################################..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..##############################################################################.",
    "..##############################################################################.",
    "...####oooo##ooo##ooooooooooo##ooo##ooooooooooo##ooo##oooooooooo##ooo##oooo#####.",
    "...#####o#o###o###o#o#o#o#o#o###o###o#o#o#o#o#o###o###o#o#o#o#o###o#o###o#o#####.",
    "...######ooo##ooo##o#ooo#ooo#o##ooo##ooo#ooo#ooo##ooo##o#ooo#ooo###ooo###oo#####.",
    "....####o#o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o###o#o#####.",
    "....#####ooo##ooo##ooooooooooo##ooo##ooooooooooo##ooo##oooooooooo##ooo##ooo####..",
    "....######o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o###o#o####..",
    ".....####ooo##ooo##o#ooo#ooo#o##ooo##ooo#ooo#ooo##ooo##o#ooo#ooo###ooo###oo####..",
    ".....#####o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o###o######..",
    ".....#####oo##oooo##oooooooooo##oooo##oooooooooo##oooo##ooooooooo##oooo##o#####..",
    ".....#####o#o###o###o#o#o#o#o#o###o###o#o#o#o#o#o###o###o#o#o#o#o###o#o########..",
    "......####oo###ooo###ooo#ooo#oo##ooo##oo#ooo#ooo###ooo###ooo#ooo#o##ooo##o#####..",
    "......######o###o###o#o#o#o#o#o###o###o#o#o#o#o#o###o###o#o#o#o#o###o#o########..",
    "......#####oo##ooo##ooooooooooo##ooo##ooooooooooo##ooo##oooooooooo##ooo##o####...",
    ".......#####o###o###o#o#o#o#o#o###o###o#o#o#o#o#o###o###o#o#o#o#o###o#o#######...",
    ".......########ooo###ooo#ooo#oo##ooo##oo#ooo#ooo###ooo###ooo#ooo#o##ooo##o####...",
    ".......#####o###o#o#####o#o#o#o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o#######...",
    "........####oo##ooo#######oooooo##ooo##ooooooooooo##ooo##oooooooooo##ooo######...",
    "......##########o#####o#####o#o###o#o###o#o#o#o#o###o#o###o#o#o#o#o###o#######...",
    ".....##############o#ooo#o####################################################...",
    "....##############o#o###o#o##################################################....",
    "...####ooo#ooo###ooooo###ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######....",
    "...###o#o#o#o#o###ooooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...####o#o#o#o###ooooo####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...###o#o#o#o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...####ooo#ooo###oo####o##oo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.....",
    "....##############o###o###o#################################################.....",
    ".....############ooo#####ooo###############################################......",
    "......############o#o###o#o##############################################........",
    "...............####ooooooo####...................................................",
    "................######o######....................................................",
    ".................###########.....................................................",
    "...................#######.......................................................",
    "......................#.........................................................."
  ] };

  const first = { x: 11, y: 7, rows: [
    "......................####.............",
    "..................#########............",
    ".............###############...........",
    "..........###################..........",
    ".........############o#o#o####.........",
    "........########o#o#o#o#o#######.......",
    ".......####ooooooooooooo#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#####.....",
    "......###o#ooooooooooo#o#o#o#o#####....",
    ".....#####o#o#o#o#o#o###o###o#######...",
    ".....####ooooooooooooo#o#o#o#o#o#####..",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...####ooooooooooooo#o#o#o#o#o#o#o#####",
    "...#####o#o#o#o#o#o#o###o###o###o######",
    "..#####ooooooooooo#o#o#o#o#o#o#o#o####.",
    "..####o#o#o#o#o#o###o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#####o#o#o#o#o#o#o####.",
    "####o###o###o###o#######o###o###o####..",
    "###o#o#o#o#o#o#o#o#####o#o#o#o###o###..",
    "####o#o#o#o#o#o#o#o###o#o#o#o########..",
    ".####o#o#o#o#o#o#o#o###o#o###########..",
    "..######o###o###o#######o#######o###...",
    "...####o#o#o#o#o#o#o#########o#o####...",
    "....####o#o#o#o#o#o#o#######o#o#####...",
    "....#####o#o#o#o#o#o#o#####o#o#o###....",
    ".....#######o###o###o#######o######....",
    "......#####o#o#o#o#o#o#o#o#o######.....",
    ".......###o#o#o#o#o#o#o#o########......",
    "........###o#o#o#o#o#o##########.......",
    "........####o###o#############.........",
    ".........####o#o###########............",
    "..........##############...............",
    "...........##########..................",
    "............######.....................",
    ".............##........................"
  ] };

  const second = { x: 36, y: 3, rows: [
    "..................##...................",
    ".................######................",
    "................##########.............",
    "...............#############...........",
    ".............#####o#o#########.........",
    "............###################........",
    "...........#####o#ooo#o#o#o#####.......",
    "..........#######o#o#o#o#o#######......",
    ".........#####o#ooo#ooo#ooo#o#####.....",
    "........#######o#o#o#o#o#o#o######.....",
    ".......#####o#ooo#ooo#ooo#o#o#o####....",
    "......#######o#o#o#o#o#o#o##########...",
    ".....#####o#ooo#ooo#ooo#o#o#o#o#o###...",
    "....#######o#o#o#o#o#o#o#############..",
    "...#####o#ooo#ooo#ooo#o#o#o#o#o#o#####.",
    "..#######o#o#o#o#o#o#o################.",
    ".###o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o###.",
    ".#####################################.",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###.",
    ".#####################################.",
    ".###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###.",
    "######################################.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######################################",
    "####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####",
    "#######################################",
    ".#####o#o#o###o#o#o#o#o#o#o#o#o#o#o####",
    "..#####################################",
    "...#####o#o#o#o###o#o#o#o#o#o#o#o#o####",
    "....##################################.",
    "......######o#o#o#o###o#o#o##########..",
    "........############################...",
    ".........#######o#o###############.....",
    "..........####################.........",
    "............###############............",
    "..............#########................",
    "...............####...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 40, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+12)%66;
    const lift=Math.max(0,Math.min(1,(k-11)/20,(60-k)/14)),angle=-.83*lift;
    paint(truck);
    for(let i=0;i<2;i++){
      const stone=i?second:first,age=k-19-9*i;
      if(age<0)rotate(stone,23,62,angle);
      else if(k<57){
        const x=i?55:30,fall=Math.min(1,age/8);
        const dx=Math.round(-(i?27:15)*(1-fall)+((i?19:0)-x)*fall);
        const dy=Math.min(i?43:60,Math.round(age*age*.3));
        spin(stone,x,23,-Math.min(17,age)*.18,dx,dy);
      }
    }
    rotate(bed,23,62,angle);
    return canvas;
  };
})();
return dumptruck_mono;
},
function(){
const plumblossom_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const twig = { x: -6, y: 27, rows: [
    "........................#...............................................................................................",
    "....................#########...........................................................................................",
    "...................###########..........................................................................................",
    "..................#############.........................................................................................",
    ".................#####o#o#o#####.........#..............................................................................",
    "................#####o#ooo#o#####.....#######...........................................................................",
    "...............#####o#ooo#o#o#####...#########..........................................................................",
    "...............####o#ooo#o#o######..#####o#####.........................................................................",
    "...............###o#ooo#o#o###o###..####o#o####.........................................................................",
    "...............####ooo#o#o###o####..#####o######........................................................................",
    "..............####o#o#o#o#o#o#o#######o#o#o#o###.........................................................#..............",
    "...............####o#o#o#o#o#o####.####o#o#o####.....................................................###########........",
    "...............###o#o#o#o#o#o#o###..####o#o#o####.................................................#################.....",
    "...............####o#o#o#o#o#o####..#####o###o###...........................................#############o##########....",
    "...............#####o#o#o#o#o###########o#o#o####........................................#############o#o#o#o########...",
    "................#####o#o#o#o###########o#o#o#o###....................................################o#o#o#o#o########..",
    ".................#####o#o#o#####o#######o#o#o#o###................................##########o#o#o###o#o#ooo#o#o###o####.",
    "..................#############o#o#o#########o####.............................##########o###o#####o#o#ooo#o#o#o#######.",
    "...................###########o#o#o#o#o#######o###...........................#########o#o#o#oooo##o#o#ooo#o#o###o######.",
    "....................#######o#o#o#o#o#o#o#o#########........................########o###o#o#o#o#o###o#ooo#o#o###o###o####",
    ".......................#######o#o#o#o#o#o#o#o#########..................########o#o#o#oooooooooo##o#ooo#o#o###o#o######.",
    ".........................##########o#o#o#o#o#o#o########..............#######o###o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#####.",
    "...........................#########o#o#o#o#o#o#o#o#########........########o#o#ooooooooooo#o#o###o#o#o#o#o#o#o#o######.",
    "..............................#########o#o#o#o#o#o#o#o#########...#########o###o#o#o#o#o###o###o###o#o#o#o#o#o#o######..",
    "..................................########o#o#o#o#o#o#o###############o#o#o#ooooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o####...",
    "....................................#########o#o#o#o#o#o#o#o#########o###o#o#o#o#o###o###o###o#####o#o#o#o#o#o#o####....",
    ".......................................#########o#o#o#o#o#o#o#o#####o#o#ooooooooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o####.....",
    "........................................###o#######o#o#o#o#o#o#o#######o#o#o###o###o###o###o#########o#o#o#o#o#####.....",
    "........................................####o#o#######o#o#o#o#o#o#o###ooooooo#o#o#o#o#o#o#############o#o#o#o#####......",
    "........................................#####o###o#######o#o#o#o#o#o###o#o###o###o###o###################o#######.......",
    "........................................####o#o#o#o#########o#o#o#o#o##oo#o#o#o#o#o##########......#############........",
    ".........................................####o#o#o#############o#o#o###o###o###o#########............#########..........",
    ".........................................###o#o#o#o#####o#o#######o###o#o#o#o#o#######...................#..............",
    ".........................................####o###o#######o###o#######o###o#########.....................................",
    "..........................................####o#o#o###o#o#o#ooooo###o#o#o#o######.......................................",
    "..........................................###o#o#o#o###o###o#o#o###o###o#######.....#...................................",
    "..........................................####o#o#o###o#ooooooo#o#o#o#o######....#######................................",
    "..........................................###o###o#######o#o#o###o#########....###########..............................",
    "...........................................###o#o#o#o##oooooo#o#o#o######.....######o######.............................",
    "...........................................####o#o#o###o#o#o###o#######......####o#ooo#o####............................",
    "..........................................####o#o#o#o##oo#o#o#o######........###o#ooo#o#o###............................",
    ".........................................########o###o###o###o######........###o#ooo#o#o#####...........................",
    "........................................####o###o#o#o###o#o#o#####..........####ooo#o#o######...........................",
    ".......................................####o###o#o#o#o#####o####............###ooo#o#o###o###...........................",
    "......................................####o#o###o#o#o###o#o####............###o#o#o#o#o#o#o###..........................",
    ".....................................####o###o###o###o###o###...............###o#o#o#o#o#o###...........................",
    "....................................####o#o#oo##o#o#o#o#####................####o#o#o#o#o####...........................",
    "..................................#####o###o#o###o#o#o#####.................###o#o#o#o#o#o###...........................",
    ".................................#####o#o#ooooo###o#o#############...........###o#o#o#o#o###............................",
    "................................#####o###o#o############################.....####o#o#o#o####............................",
    "...............................###o#o#######################################..######o######.............................",
    "..............................###############o#o#o#o#o#o#o#o#o#o#o########o###############..............................",
    "............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo############................................",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##########...................................",
    "..........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o##########.................................",
    "..........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o#o###o#######...............................",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###o#o########.............................",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####o#o#o######............................",
    "......................####o###o#o#o#o#o#o#o#o#####################o#o###o#o#####o#o#o#o######...........................",
    ".....................########o#o#o#o#o#################################o#o###o###o#o#o#o#o###...........................",
    "....................####o#o#####o#######################################o###o###o#o#o#o#o####...........................",
    "...................######o#o#################.....................#############o#o#o#o#o#o####..........................",
    "..................####o#o#ooooo###o#o####.............................############o#o#o#o####...........................",
    ".................######o#o#o###o###o####...............................##############o#o#o###...........................",
    "...............#####o#ooooo#o#o#o#o####...................................#...########o######...........................",
    "..............#######o#o#o###o###o####...........................................###########............................",
    "............######o#ooooo#o#o#o#o####..............................................########.............................",
    "...........####o###o#o#o###o###o####..................................................##................................",
    ".........#####o#o#ooooo#o#o#o#o####.....................................................................................",
    "........#####o###o#o#o###o###o####......................................................................................",
    "......######o#o#o#ooo#o#o#o#o###........................................................................................",
    ".....######o###o###o###o###o###.........................................................................................",
    "....####o#o#o#o#o#o#o#o#o#o###..........................................................................................",
    "...######o###o###o###o###o###...........................................................................................",
    "..####o#o#o#o#o#o#o#o#o#####............................................................................................",
    ".######o###o###o###o#######.............................................................................................",
    ".###o#o#o#o#o#o#o#o#o#####..............................................................................................",
    ".####o###o###o###o######................................................................................................",
    "####o#o#o#o#o#o#o#o####.................................................................................................",
    ".######o###o###o######..................................................................................................",
    ".###o#o#o#o#o#o######...................................................................................................",
    ".####o###o###o#####.....................................................................................................",
    "..####o#o#o#o#####......................................................................................................",
    "...#############........................................................................................................",
    "....###########.........................................................................................................",
    ".....########...........................................................................................................",
    "........##.............................................................................................................."
  ] };

  const bird = { x: 36, y: -1, rows: [
    "...............................................#...................................",
    ".........................................#############.............................",
    ".......................................#################...........................",
    ".....................................##########o##########.........................",
    "...................................######oo#ooo#ooo#oo######.......................",
    "..................................#####o#o#o#o#o#o#o#o#o#####......................",
    ".................................#####ooo#ooo#ooo#ooo#ooo#####.....................",
    "................................#####o#o#o#o#o#o#o#o#o#o#o#####....................",
    "...............................#####ooo#ooo#ooo#ooo#o#o#ooo#####...................",
    "..............................#####o#o#o#o#o#o#o###########o#####..................",
    ".............................#####ooo#ooo#ooo#o######o######o#####.................",
    ".............................####o#o#o#o#o#o#o###ooooooooo###o####.................",
    "............................####ooo#ooo#ooo#o###oooooooo#oo###o####................",
    "............................###o#o#o#o#o#o#o###oooooo##########o###................",
    "...........................###ooo#ooo#ooo#oo##oooooo###########oo###...............",
    "...#.......................####o#o#o#o#o#o###oooooo#################...............",
    "..###.....................###oo#ooo#ooo#ooo##ooooo######ooo#####oo###..............",
    ".#####....................###o#o#o#o#o#o#o###ooooo######ooo######o###..............",
    "#######...................####ooo#ooo#ooo#o##ooooo######ooo#####o####..............",
    "########..................###o#o#o#o#o#o#o##ooooo#######################...........",
    "####oo####................###oo#ooo#ooo#ooo##ooooo##############o###########.......",
    ".####o#####...............###o#o#o#o#o#o#o###ooooo#############################....",
    ".###o#o#####.............###o#ooo#ooo#ooo#o##ooooo##############o##ooooo##########.",
    ".####o#o#####.............###o#o#o#o#o#o#o###oooooo####################ooooo#######",
    ".####oo#oo####............###oo#ooo#ooo#ooo###oooooo##ooo#######o#################.",
    ".####o#o#o#####...........#########o#o#o#o#o###oooooo##########o##############.....",
    "..####o#o#o#####.......###############ooo#ooo###oooooooo#oo###ooo########..........",
    "..###o#o#o#o#####.....#################o#o#o#o###ooooooooo###o#o#o###..............",
    "..###oo#ooo#oo####.#########o#o#o#o#####ooo#ooo######o######ooo#oo###..............",
    "..#####o#o#o#o#############o###o###o###o#o#o#o#o###########o#o#o####...............",
    "...###o#o#o#o#o#########o#o#o#ooo#o#o#oo##ooo#ooo#ooo#ooo#ooo#ooo###...............",
    "...####o#o#o#o#o#######o#o#o#ooo#o#o#o#####o#o#o#o#ooo#ooo#o#o#o###................",
    "...#####ooo#ooo#o###o#o#o#o#ooo#o#o#o#o#####ooo#ooooooooooooooo####................",
    "....###o#o#o#o#####o###o##oo###o###o###o###o#o#o#o#o#o#o#o#o#o#####................",
    "....####o#o#o#####o#o#o#ooo#o#o#o#o#o#o###ooo#ooo#ooooooooooo######................",
    "....#############o#o#o#ooo#o#o#o#o#o#o###o#o#o#o#o#ooo#ooo#o#######................",
    ".....###########o#o#o#ooo#o#o#o#o#o#o###ooo#ooo#ooo#ooooooo########................",
    "....#######o###o###o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#########................",
    ".....#####o#o#o#o#ooo#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#####o####................",
    "......#####o#o#o#ooo#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####o####.................",
    ".......#####o#o#o#o#o#o#o#o#o#o####oo####oo#ooo#ooo#oo####oooo####.................",
    "........#######o###o###o###o######oo#oo########o#########ooo#####..................",
    ".........#######o#o#o#o#o#o######oooooooo#############ooooo#####...................",
    "..........#########o#o#o#######o#o#ooo#ooo#ooo##oo#ooo#o#o#####....................",
    "...........##################oo#ooooooooooooooooooooooo#oo####.....................",
    "............###############o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####......................",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................",
    "...............######oo#ooo#ooo#ooo#ooo#ooo#ooo###########.........................",
    "................#########o#o#o#o#o#o#o#o#o#############............................",
    "..................################################oo###............................",
    "....................#############################o#o#####..........................",
    "......................###########################oo#######.........................",
    "..........................###########o#o#o#######o#o#o####.........................",
    "..................................####ooo#oo######ooo#oo###........................",
    "...................................####o#o####.####o#o####.........................",
    "...................................###########.###########.........................",
    "....................................#########...#########..........................",
    "......................................#####.......#####............................"
  ] };

  const bud = { x: 10, y: 3, rows: [
    "....................#....................",
    "................#########................",
    "..............#############..............",
    ".............###############.............",
    "............#####ooooooo#####............",
    "...........####o#o#o#o#o#o####...........",
    "...........###ooooooooooooo###...........",
    ".......#######oo#ooo#ooo#oo#######.......",
    ".....###########ooooooooo###########.....",
    "....#######o#######o#o#######o#######....",
    "...#####ooooooo####ooo####ooooooo#####...",
    "..####oo#ooo#ooo#########ooooooo#oo####..",
    "..###ooooooooooooo#####ooooooooooooo###..",
    ".####o#ooooo#o#o#o#####o#ooooo#o#o#o####.",
    ".###ooooooooooooooo###ooooooooooooooo###.",
    ".####ooooooo#ooo#oo###oooooo#ooo#ooo####.",
    ".###ooooooooooooo#######ooooooooooooo###.",
    "###o#o#o#o#o###o#############o#o#o#o#o###",
    ".###oooooooo###o##ooooo#######ooooooo###.",
    ".####ooo#ooo######oo#oo##########ooo####.",
    ".###ooooooooooo##ooooooo##ooo####oooo###.",
    ".####o#o#o#o#o#o###o#o###o#o#o#####o####.",
    "..###ooooooooooo##ooooo##ooooooo##oo###..",
    "..####oo#ooo#ooo#########ooo#ooo#######..",
    "...#####ooooooo##########oooooooo#####...",
    "....#######o#######o#o#####o#o#o#####....",
    ".....#############ooooo###ooooooo###.....",
    "....###o#oo##oo###oo#oo###oo#ooo#o###....",
    ".....###ooooooooooooooo##oooooooo###.....",
    ".....####o#o#o#o#o#o#o###o#o#o#o####.....",
    ".....###ooooooooooooooo##oooooooo###.....",
    ".....####ooo#ooo#ooo#o###ooo#ooo####.....",
    "......###ooooooooooooo##oooooooo###......",
    "......#####o#o#o#o#o#####o#o#o#####......",
    ".......#####ooooooo####oooooo#####.......",
    "........#######o#########o#######........",
    ".........#######################.........",
    "...........#########.#########...........",
    "...............#.........#..............."
  ] };

  const pink = { x: 8, y: 36, rows: [
    ".......................#.......................",
    "...................#########...................",
    ".................#############.................",
    "................#######o#######................",
    "...............####o#o#o#o#o####...............",
    "..............###ooooooooooooo###..............",
    ".............###oo#ooo#ooo#ooo####.............",
    "............###ooooooooooooooooo###............",
    "............###o#o#o#ooo#o#o#o#o###............",
    ".........#####ooooooooooooooooooo#####.........",
    ".......############ooo#ooo#oo###########.......",
    "......#######o######ooooooo######o#######......",
    ".....####o#o#o#o#o###o#o#o###o#o#o#o#o####.....",
    "....###ooooooooooooo##ooo##ooooooooooooo###....",
    "...####ooo#ooo#ooo#oo######ooo#ooo#ooo#oo###...",
    "..###ooooooooooooooooo###ooooooooooooooooo###..",
    "..###o#o#o#ooo#o#o#o#o###o#o#o#ooo#o#o#o#o###..",
    ".###ooooooooooooooooooo##oooooooooooooooooo###.",
    ".###oo#ooooooo#ooo#ooo###o#ooooooo#ooo#ooo####.",
    ".###ooooooooooooooooooo##oooooooooooooooooo###.",
    ".####o#o#o#o#o###o#o#######o#o###o#o#o#o#o####.",
    "###ooooooooooo###oo####o####o####ooooooooooo###",
    ".###oo#ooo#ooo#######o#ooo#########ooo#ooo####.",
    ".###ooooooooooooooo##ooooo###o######ooooooo###.",
    ".####o#o#o#o#o#o#o###o#o#o###o#o#o###o#o#o####.",
    ".###ooooooooooooooo##ooooo##oooooooo##ooooo###.",
    "..###o#ooo#ooo#ooo###o#ooo##oo#ooo#oo##ooo###..",
    "..###oooooooooooooo####o####oooooooooo##oo###..",
    "...####o#o#o#o#o#o#o########oo#o#o#o#o######...",
    "....###oooooooooooo###o#oo###oooooooooo####....",
    ".....####o#ooo#oo####o#ooo#####ooo#ooo####.....",
    ".....########o######ooooooo###ooooooooo###.....",
    ".....################o#o#o#####o#o#o#o####.....",
    "....###oooooo#oooooooooooooo##oooooooooo###....",
    ".....###oo#ooo#ooo#ooo#ooo###o#ooo#ooo####.....",
    ".....###ooooooooooooooooooo##oooooooooo###.....",
    ".....####o#o#o#o#o#o#o#o#o###o#o#o#o#o####.....",
    ".....###ooooooooooooooooooo##oooooooooo###.....",
    "......###o#ooo#ooo#ooo#ooo##oo#ooo#ooo###......",
    "......###ooooooooooooooooo##oooooooooo###......",
    ".......####o#o#o#o#o#o#o###o#o#o#o#o####.......",
    "........###ooooooooooooo##oooooooooo###........",
    ".........####o#ooo#ooo###o#ooo#ooo####.........",
    "..........#######o###########o#######..........",
    "...........#########################...........",
    ".............#########...#########.............",
    ".................#...........#................."
  ] };

  const plum = { x: 35, y: 62, rows: [
    "......................#......................",
    "..................#########..................",
    "................#############................",
    "...............#######o#######...............",
    "..............####o#ooo#ooo####..............",
    ".............####ooooooooooo####.............",
    "............####o#o#ooo#o#o#o####............",
    "............###ooooooooooooooo###............",
    "........######o#ooooooo#ooo#ooo######........",
    "......###########ooooooooooo###########......",
    ".....#######o######oo#o#o#######o#######.....",
    "....####ooooooooo###ooooo###ooooooooo####....",
    "...#####ooo#ooo#oo###oo#####ooo#ooo#oo####...",
    "..####ooooooooooooo#######ooooooooooooo####..",
    "..####o#o#ooo#o#o#o#######o#o#ooo#o#o#o####..",
    ".###ooooooooooooooooo###ooooooooooooooooo###.",
    ".###ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#o###.",
    ".###ooooooooooooooooo###ooooooooooooooooo###.",
    ".###o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###.",
    "###oooooooooo###oo####o####o####oooooooooo###",
    ".###ooo#ooo#o####o##ooo#o########oo#ooo#o###.",
    ".###ooooooooo#######ooooo##########oooooo###.",
    ".###o#o#o#o#o#o#o###o#o#o###o#o#o###o#o#o###.",
    ".###oooooooooooooo##ooooo##ooooooo###oooo###.",
    "..###oo#ooo#ooo#oo##ooo#o##oooo#ooo###o####..",
    "..####oooooooooooo####o####ooooooooo##o####..",
    "...#####o#o#o#o#o##########oo#o#o#o#o#####...",
    "....####oooooooo####oo#oo####oooooooo####....",
    ".....#######o#######ooo#o####oo#ooo#o###.....",
    ".....##############oooooo####oooooooo###.....",
    "....####o#o###o#o#o#o#o#o###o#o#o#o#o####....",
    ".....###ooooooooooooooooo##oooooooooo###.....",
    ".....###ooo#ooo#ooo#ooo#o###ooo#ooo#o###.....",
    ".....###ooooooooooooooooo##oooooooooo###.....",
    ".....###o#o#o#o#o#o#o#o#o###o#o#o#o#o###.....",
    "......###ooooooooooooooo##oooooooooo###......",
    "......####o#ooo#ooo#ooo###o#ooo#ooo####......",
    ".......####ooooooooooo###ooooooooo####.......",
    "........####o#o#o#o#o###o#o#o#o#o####........",
    ".........#######o###########o#######.........",
    "..........#########################..........",
    "............#########...#########............",
    "................#...........#................"
  ] };

  const petal = { x: 23, y: 51, rows: [
    ".......##########....",
    ".....#############...",
    "....####oo#ooo#o###..",
    "...###o#o#o#o#o#o###.",
    "..###ooooooooooooo##.",
    ".###o#o#o#ooooo#o###.",
    ".##ooo#ooooooo#ooo##.",
    ".###ooooooooo#o#o####",
    "###oooooooooooooooo##",
    "##ooooooo#o#o#o#o#o##",
    "###ooo#ooo#ooo#ooo###",
    ".###o#o#o#o#o#o#o#o##",
    "..###ooooooooooooo###",
    "...#####o#o#o#o#o###.",
    "....#######ooo#####..",
    "......############...",
    "..........#####......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54;
    const jump=Math.max(0,Math.min(1,(t-6)/12,(50-t)/11));
    paint(twig);
    paint(bird,-Math.round(19*jump),-Math.round(17*Math.sin(jump*Math.PI)));
    paint(bud);
    paint(pink);
    paint(plum);
    for(let i=0;i<2;i++){
      const age=t-17-i*6;
      if(age>=0&&age<24){
        const dx=Math.round(17+age*1.25+11*Math.sin(age*.37))-19*i;
        spin(petal,33,59,age*.26,dx,age*2-11*i);
      }
    }
    return canvas;
  };
})();
return plumblossom_mono;
},
function(){
const tuningfork_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const high = { x: 19, y: -2, rows: [
    ".........................................................#.........",
    "......................................................#######......",
    "....................................................###########....",
    "...................................................######o######...",
    "..................................................####o#o#o#o####..",
    ".................................................####ooo#ooo#o###..",
    "................................................####o#o#o#o#o#o###.",
    "...............................................####ooooooo#ooo####.",
    "..............................................####o#ooo#o#o#o#o###.",
    ".............................................####ooooooo#ooo#ooo###",
    "............................................####o#ooo#o#o#o#o#o###.",
    "...........................................####ooooooo#ooo#ooo####.",
    "..........................................####o#ooo#o#o#o#o###o###.",
    ".........................................####ooooooo#ooo#oo##o###..",
    "........................................####o#ooo#o#o#o#o###o####..",
    ".......................................####ooooooo#ooo#oo##o####...",
    "......................................####o#ooooo#o#o#o###o####....",
    ".....................................####ooooooo#ooo#oo##o####.....",
    "....................................####o#ooooo#o#o#o###o####......",
    "...................................####ooooooo#ooo#oo##o####.......",
    "..................................####o#ooo#o#o#o#o###o####........",
    ".................................####ooooooo#ooo#oo##o####.........",
    "................................####o#ooooo#o#o#o###o####..........",
    "...............................####ooooooo#ooo#oo##o####...........",
    "..............................####o#ooooo#o#o#o###o####............",
    ".............................####ooooooo#ooo#oo##o####.............",
    "............................####o#ooooo#o#o#o###o####..............",
    "...........................####ooooooo#ooo#oo##o####...............",
    "..........................####o#ooooo#o#o#o###o####................",
    ".........................####ooooooo#ooo#oo##o####.................",
    "........................####o#ooooo#o#o#o###o####..................",
    ".......................####ooooooo#ooo#oo##o####...................",
    "......................####o#ooooo#o#o#o###o####....................",
    ".....................####ooooooo#ooo#oo##o####.....................",
    "....................####o#ooooo#o#o#o###o####......................",
    "...................####ooooooo#ooo#oo##o####.......................",
    "..................####o#ooooo#o#o#o###o####........................",
    ".................####ooooooo#ooo#oo##o####.........................",
    "................####o#ooooo#o#o#o###o####..........................",
    "...............####ooooooo#ooo#oo##o####...........................",
    "..............####o#ooooo#o#o#o###o####............................",
    ".............####ooooooo#ooo#oo##o####.............................",
    "............####o#ooooo#o#o#o###o####..............................",
    "...........####ooooooo#ooo#oo##o####...............................",
    "..........####o#ooooo#o#o#o###o####................................",
    ".........####ooooooo#ooo#oo##o####.................................",
    "........####o#ooooo#o#o#o###o####..................................",
    ".......####ooooooo#ooo#oo##o####...................................",
    "......####o#ooooo#o#o#o###o####....................................",
    ".....####ooooooo#ooo#oo##o####.....................................",
    "....####o#ooooo#o#o#o###o####......................................",
    "...####ooooooo#ooo#oo##o####.......................................",
    "..####o#ooooo#o#o#o###o####........................................",
    "..###ooooooo#ooo#oo##o####.........................................",
    ".###o#ooooo#o#o#o###o####..........................................",
    ".###oooooo#ooo#oo##o####...........................................",
    ".###o#ooo#o#o#o###o####............................................",
    "###o#ooo#ooo#oo##o####.............................................",
    ".###o#o#o#o#o###o####..............................................",
    ".###oo#ooo#oo##o####...............................................",
    ".###o#o#o#o###o####................................................",
    "..###ooo#ooo#o####.................................................",
    "..####o#o#o#o####..................................................",
    "...######o######...................................................",
    "....###########....................................................",
    "......#######......................................................",
    ".........#........................................................."
  ] };

  const low = { x: 51, y: 29, rows: [
    ".........................................................#.........",
    "......................................................#######......",
    "....................................................###########....",
    "...................................................#############...",
    "..................................................#####ooo#oo####..",
    ".................................................#####o#o#o#o####..",
    "................................................#####ooo#ooo#oo###.",
    "...............................................#####ooooo#o#o#o###.",
    "..............................................#####ooooooo#ooo####.",
    ".............................................#####ooooo#o#o#o#o####",
    "............................................#####ooooooo#ooo#oo###.",
    "...........................................#####ooooo#o#o#o#o#o###.",
    "..........................................#####ooooooo#ooo#o#o####.",
    ".........................................#####ooooo#o#o#o#o#o####..",
    "........................................#####ooooooo#ooo#o#o#####..",
    ".......................................#####ooooo#o#o#o#o#o#####...",
    "......................................#####ooooooo#ooo#o#o#####....",
    ".....................................#####ooooo#o#o#o#o#o#####.....",
    "....................................#####ooooooo#ooo#o#o#####......",
    "...................................#####ooooo#o#o#o#o#o#####.......",
    "..................................#####ooooooo#ooo#o#o#####........",
    ".................................#####ooooo#o#o#o#o#o#####.........",
    "................................#####ooooooo#ooo#o#o#####..........",
    "...............................#####ooooo#o#o#o#o#o#####...........",
    "..............................#####ooooooo#ooo#o#o#####............",
    ".............................#####ooooo#o#o#o#o#o#####.............",
    "............................#####ooooooo#ooo#o#o#####..............",
    "...........................#####ooooo#o#o#o#o#o#####...............",
    "..........................#####ooooooo#ooo#o#o#####................",
    ".........................#####ooooo#o#o#o#o#o#####.................",
    "........................#####ooooooo#ooo#o#o#####..................",
    ".......................#####ooooo#o#o#o#o#o#####...................",
    "......................#####ooooooo#ooo#o#o#####....................",
    ".....................#####ooooo#o#o#o#o#o#####.....................",
    "....................#####ooooooo#ooo#o#o#####......................",
    "...................#####ooooo#o#o#o#o#o#####.......................",
    "..................#####ooooooo#ooo#o#o#####........................",
    ".................#####ooooo#o#o#o#o#o#####.........................",
    "................#####ooooooo#ooo#o#o#####..........................",
    "...............#####ooooo#o#o#o#o#o#####...........................",
    "..............#####ooooooo#ooo#o#o#####............................",
    ".............#####ooooo#o#o#o#o#o#####.............................",
    "............#####ooooooo#ooo#o#o#####..............................",
    "...........#####o#ooo#o#o#o#o#o#####...............................",
    "..........#####ooooooo#ooo#o#o#####................................",
    ".........#####ooooo#o#o#o#o#o#####.................................",
    "........#####ooooooo#ooo#o#o#####..................................",
    ".......#####ooooo#o#o#o#o#o#####...................................",
    "......#####ooooooo#ooo#o#o#####....................................",
    ".....#####o#ooo#o#o#o#o#o#####.....................................",
    "....#####ooooooo#ooo#o#o#####......................................",
    "...#####o#ooo#o#o#o#o#o#####.......................................",
    "..#####ooooooo#ooo#o#o#####........................................",
    "..####o#ooo#o#o#o#o#o#####.........................................",
    ".####ooooooo#ooo#o#o#####..........................................",
    ".###o#ooo#o#o#o#o#o#####...........................................",
    ".###oo#ooo#ooo#o#o#####............................................",
    "####o#o#o#o#o#o#o#####.............................................",
    ".####ooo#ooo#o#o#####..............................................",
    ".###o#o#o#o#o#o#####...............................................",
    ".###oo#ooo#o#o#####................................................",
    "..####o#o#o#o#####.................................................",
    "..####oo#ooo#####..................................................",
    "...#############...................................................",
    "....###########....................................................",
    "......#######......................................................",
    ".........#........................................................."
  ] };

  const handle = { x: -4, y: 42, rows: [
    "................................#...............................................",
    ".............................#######............................................",
    "...........................###########..........................................",
    "..........................######o######.........................................",
    ".........................####o#o#o#o####........................................",
    "........................####ooooooooo###........................................",
    "........................###o#o#o#o#o#o###.......................................",
    ".......................###ooo#ooo#ooo####.......................................",
    ".......................####o#ooo#o#o#o###.......................................",
    ".......................###ooooooooooooo###......................................",
    "......................###o#o#ooo#o#o#o####......................................",
    "......................####ooooooo#ooo####.......................................",
    "......................###o#o#ooo#o#o#o###.......................................",
    ".....................###oooooooooooooo###.......................................",
    ".....................####o#o#ooo#o#o####........................................",
    ".....................###o#ooooooo#ooo###........................................",
    ".....................####o#o#ooooo#o####........................................",
    ".....................###ooooooooooooo###........................................",
    ".....................####o#o#ooooo#o####........................................",
    ".....................###o#ooo#ooo#ooo###........................................",
    "......................###o#o#o#ooo#o#o###.......................................",
    "......................###ooooooooooooo###.......................................",
    "......................###o#o#o#ooooo#o###.......................................",
    "......................####ooo#ooooooo#o###......................................",
    ".......................####o#o#o#ooo#o####......................................",
    ".......................###oooooooooooooo###.....................................",
    ".......................####o#o#o#ooooo#o####....................................",
    "........................###oo#ooo#ooooooo###..........................#.........",
    "........................###o#o#o#o#ooooo#o###......................#######......",
    "........................###ooooooooooooooo####...................###########....",
    ".........................####o#o#o#o#ooo#o#####.................#############...",
    ".........................#####ooo#ooo#oooooo####...............####oo#ooo#####..",
    ".........................####o#o#o#o#o#ooooo#####.............#####o#o#o#o####..",
    "........................######oooooooooooooooo#####..........####ooooooooooo###.",
    "........................###o###o#o#o#o#o#ooooo#######........####o#o#o#o#o#o###.",
    "........................###oo##oo#ooo#ooo#ooooooo######.....###oo#ooo#ooo#oo###.",
    ".......................####o#####o#o#o#o#o#ooooooo#############o#o#o#o#o#o#o####",
    "........................###ooo###ooooooooooooooooooo##########ooooooooooooooo###",
    "........................###o#o#####o#o#o#o#o#ooooooooo#######o#o#o#o#o#o#o#o###.",
    "........................####o#oo###oo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#oo###.",
    "........................#####o#o###o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o###.",
    ".......................#######oooo##ooooooooooooooooooooooooooooooooooooooo###..",
    "......................#########o#o###o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o####..",
    ".....................#####o#o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "....................#############o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "...................#####o#o#ooo###oooo###ooooooooooooooooooooooooooooooo###.....",
    "..................###########o#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".................#####o#o#ooooo#o###o#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "................###########o#########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...............#####o#o#ooooo#o#o#o###oooooo#####ooooooooooooooooooo####........",
    "..............###########o#############o#o#o#o#######o#o#o#o#o#o#######.........",
    ".............#####o#o#ooooo#o#o#o#o#o###o#ooo#oo#######oo#ooo#########..........",
    "............###########o#################o#o#o#o####################............",
    "...........#####o#o#ooooo#o#o#o#o#o#o#o###ooooo####.#############...............",
    "......#...###########o############################.....#######..................",
    "...###########o#o#ooooo#o#o#o#o#o#o#o############...............................",
    "..#################o####################.#######................................",
    ".#####o#####o#o#ooooo#o#o#o#o#o#o#o####.....#...................................",
    ".####o#o#########o####################..........................................",
    ".###oooooo####ooooo#o#o#o#o#o#o#o####...........................................",
    "###o#o#o#o#####o####################............................................",
    ".###oooooooo###oo#o#o#o#o#o#o#o####.............................................",
    ".####o#o#o#o######################..............................................",
    ".####ooooooooo####o#o#o#o#o#o####...............................................",
    "..#####o#o#o#o##################................................................",
    "...####ooooooooo####o#o#o#o####.................................................",
    "....#####o#o#o#o##############..................................................",
    "....#####ooooooooo####o######...................................................",
    "....#######o#o#o#o##########....................................................",
    "....#######ooooooooo#######.....................................................",
    ".....########o#o#o#o#####.......................................................",
    ".....########ooooooooo####......................................................",
    "......#########o#o#o#o####......................................................",
    ".......########oooooooo###......................................................",
    "........#########o#o#o#o###.....................................................",
    "..........#######oooooo###......................................................",
    "..............#####o#o####......................................................",
    "...............#####o#####......................................................",
    "................#########.......................................................",
    ".................#######........................................................",
    "....................#..........................................................."
  ] };

  const mallet = { x: 66, y: 54, rows: [
    "......................................................#.......",
    "...................................................#######....",
    "..................................................#########...",
    ".................................................#####o#####..",
    "................................................#####o#o#####.",
    "..............................................#####oo#ooo####.",
    ".............................................######ooo#o#o###.",
    "............................................######ooo#o#o#o###",
    "...........................................####o#ooo#o#o#o###.",
    "..........................................####ooooooo#ooo####.",
    ".........................................####o#ooo#o#o#o#####.",
    "........................................####o#ooo#o#o#o#####..",
    "......................................#####o#ooo#o#o#o#####...",
    ".....................................#####ooooooo#ooo#####....",
    "....................................#####o#ooo#o#o#o#####.....",
    "...................................#####o#ooo#o#o#o#####......",
    "..................................#####o#o#o#o#o#o#####.......",
    ".................................#####ooo#ooo#ooo#####........",
    "................................#####o#o#o#o#o#o#####.........",
    "..............................######ooo#o#o#o#o#####..........",
    ".............................######ooo#o#o#o#o#####...........",
    "............................######ooo#ooo#ooo####.............",
    "...........................####o#ooo#o#o#o#o####..............",
    ".................#........####o#ooo#o#o#o#o####...............",
    "............###########..####o#ooo#o#o#o#o####................",
    "..........##################o#ooo#ooo#ooo####.................",
    "........######ooooo########o#ooo#o#o#o######..................",
    ".......#####ooooooooo#o#####ooo#o#o#o######...................",
    "......####oooooooooooo#o####oo#o#o#o######....................",
    ".....####oooooooooooooooo#####ooo#oo####......................",
    "....####oooooooooooooo#o#o#####o#o#####.......................",
    "...####oooooooo#o#ooo#o#o#o#####o#####........................",
    "...###oooooo#o#o#o#o#o#o#o#o###o#####.........................",
    "..####ooooooo#ooo#ooo#ooo#ooo#######..........................",
    "..###ooooo#o#o#o#o#o#o#o#o#########...........................",
    ".###ooooooo#o#o#o#o#o#o#o#o#o#o###............................",
    ".###oooooo#o#o#o#o#o#o#o##########............................",
    ".###ooooo#ooo#ooo#ooo#ooo#o#o#o###............................",
    ".####ooo#o#o#o#o#o#o#o############............................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    "###o#o#o#o#o#o#o#o#o###############...........................",
    ".###o#ooo#ooo#ooo#ooo#o#o#o#o#o###............................",
    ".####o#o#o#o#o#o#o################............................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    ".####o#o#o#o#o#o##################............................",
    ".###o#ooo#ooo#ooo#o#o#o#o#o#o#o###............................",
    "..###o#o#o#o#o###################.............................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o####.............................",
    "...####o#o#o####################..............................",
    "...####oo#ooo#o#o#o#o#o#o#o#####..............................",
    "....#####o#####################...............................",
    ".....#####o#o#o#o#o#o#o#o#####................................",
    "......#######################.................................",
    ".......#####o#o#o#o#o#o#####..................................",
    "........###################...................................",
    "..........###############.....................................",
    "............###########.......................................",
    ".................#............................................"
  ] };

  const sound = { x: 69, y: 2, rows: [
    "...........##...................",
    ".........######.................",
    ".........##oo####...............",
    "........##ooooo###..............",
    ".........##ooooo###.............",
    ".........###ooooo###............",
    "..........####oooo##............",
    "...##.......###oooo##...........",
    ".######......###ooo##...........",
    ".##oo###......##oooo##..........",
    "##o#o####......##ooo##..........",
    ".##oooo###.....##oooo##.........",
    ".###o#o###......##ooo##.........",
    "..###oooo##.....##ooo##.........",
    "...###o#o##.....##oooo##........",
    "....###ooo##.....##ooo##........",
    ".....###o###.....##ooo###.......",
    ".....##oooo##.....##ooo###......",
    "......##o#o##.....###ooo###.....",
    "......###ooo##.....##oooo####...",
    ".......###o####.....##ooooo####.",
    "........##ooo###....###oooooo##.",
    "........##o#o#####...####ooooo##",
    ".........##ooooo##.....####oo##.",
    ".........###o#o#o##......######.",
    "..........####oo##.........##...",
    "............######..............",
    "..............##................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 22, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+8)%48;
    const decay=Math.max(0,1-(k-11)/22);
    const shake=k<11?0:Math.round(3.5*decay*Math.sin((k-11)*Math.PI/2));
    paint(low,shake,shake);
    paint(high,-shake,-shake);
    paint(handle);
    const tap=Math.max(0,Math.min(1,(k-4)/7,(19-k)/8));
    rotate(mallet,116,62,.54*tap-.18);
    if(k>=11&&k<31)paint(sound,Math.round((k-11)/1.8));
    if(k===11||k===12)glint(70,76,8);
    return canvas;
  };
})();
return tuningfork_mono;
},
function(){
const timingbeat_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lane = { x: -4, y: 20, rows: [
    "..............######################################################################################################..............",
    "...........############################################################################################################...........",
    ".........################################################################################################################.........",
    "........##################################################################################################################........",
    "......######################################################################################################################......",
    ".....#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.....",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    "....######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####....",
    "...########o#o#####################################################################################################o#o#o#######...",
    "..######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..",
    "..#######o#o###########################################################################################################o#o######..",
    ".#####o#ooo#o#######################################################################################################o#o#ooo######.",
    ".######o#o###############################################################################################################o#o#####.",
    ".#####ooo#o#############################################################################################################o#ooo####.",
    "#######o#o###############################################################################################################o#o######",
    "####o#o#oo##############################################################################################################ooo#o#####",
    "#######o###################################################################################################################o######",
    "####o#ooo#################################################################################################################ooo#####",
    "#######o###################################################################################################################o######",
    "####o#o#o#################################################################################################################o#o#####",
    "#######o###################################################################################################################o######",
    "####o#ooo#################################################################################################################ooo#####",
    "#######o##########################################################################################################################",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####",
    "###############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "###############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####",
    "###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####",
    "#################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o#################################################################################################################o#o#####",
    "##################################################################################################################################",
    "####o#o#o###############################################################################################################o#o#o#####",
    "##################################################################################################################################",
    ".#####o#o#o#############################################################################################################o#o#o####.",
    ".################################################################################################################################.",
    ".#####o#o#o#o#######################################################################################################o#o#o#o######.",
    "..##############################################################################################################################..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...############################################################################################################################...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....##########################################################################################################################....",
    ".....#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.....",
    "......######################################################################################################################......",
    "........##################################################################################################################........",
    ".........################################################################################################################.........",
    "...........############################################################################################################...........",
    "..............######################################################################################################.............."
  ] };

  const ring = { x: 1, y: 28, rows: [
    "...............................#...............................",
    "........................###############........................",
    ".....................#####################.....................",
    "..................#############o#############..................",
    ".................#######ooooooo#ooo#ooo#######.................",
    "...............######ooooooooooooooooooooo######...............",
    ".............######oooooooooo#ooo#ooo#ooo#oo######.............",
    "............#####ooooooooooooooooooooooooooooo#####............",
    "...........#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####...........",
    "..........####ooooooooooooooooooooooooooooooooooo####..........",
    ".........#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.........",
    "........####oooooooooooooooooooooooooooooooooooooo#####........",
    ".......#####ooooooo#ooo#o#############o#ooo#ooo###o#####.......",
    "......####ooooooooooooo#################oooooooo#o#o#####......",
    "......####ooo#ooo#ooo#####################ooo###o###o####......",
    ".....####ooooooooooo######...........######ooo#o#o#o#o####.....",
    ".....###ooooooo#oo#####.................######o###o###o###.....",
    "....###oooooooooo#####...................######o#o#o#o#o###....",
    "...####oooooo#oo####.......................#####o###o#######...",
    "...###oooooooooo###.........................###o#o#o#o#o####...",
    "...###ooooo#ooo###...........................#####o###o#####...",
    "..###ooooooooo####...........................####o#o#o#o#o###..",
    "..###oooo#ooo####.............................######o###o####..",
    "..###oooooooo###...............................####o#o#o#o###..",
    ".###ooooooo#o###...............................###o###o###o###.",
    ".###oooooooo####...............................####o#o#o#o####.",
    ".###ooooo#oo###.................................####o###o#####.",
    ".###oooooooo###.................................###o#o#o#o####.",
    ".###ooo#ooo####.................................######o###o###.",
    ".###oooooooo###.................................###o#o#o#o####.",
    ".###o#ooo#oo###.................................####o###o#####.",
    "###ooooooooo###.................................###o#o#o#o#o###",
    ".###ooo#ooo####.................................######o###o###.",
    ".###oooooooo###.................................###o#o#o#o####.",
    ".###o#ooo#oo###.................................####o###o#####.",
    ".###oooooooo###.................................###o#o#o#o####.",
    ".###ooo#ooo####.................................######o###o###.",
    ".###oooooooo####...............................####o#o#o#o####.",
    ".###o#ooo#ooo###...............................#####o###o#####.",
    "..###oooooooo###...............................####o#o#o#o###..",
    "..###oo#ooo#oo###.............................####o###o######..",
    "..###ooooooooo####...........................####o#o#o#o#o###..",
    "...###ooo#ooo#o###...........................###o###o###o###...",
    "...###oooooooooo###.........................###o#o#o#o#o####...",
    "...#####ooo#ooo#####.......................#######o###o#####...",
    "....###ooooooooo######...................######o#o#o#o#o###....",
    ".....###o#ooo###o######.................########o###o#####.....",
    ".....####ooooo#o#o#o######...........######o#o#o#o#ooo####.....",
    "......###oo###o###o#######################o###o###ooo####......",
    "......####oo#o#o#o#o#o###################o#o#o#o#ooo#####......",
    ".......#####o###o###o###o###############o###o###oo######.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####........",
    ".........#####o###o###o###o###o###o###o###o###oo######.........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..........",
    "...........#####o###o###o###o###o###o###o##oo#######...........",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####............",
    ".............#########o###o###o###o###o###o#######.............",
    "...............######o#o#o#o#o#o#o#o#o#o#o######...............",
    ".................#######o###o###o###o#########.................",
    "..................#############o#############..................",
    ".....................#####################.....................",
    "........................###############........................",
    "...............................#..............................."
  ] };

  const pink = { x: -14, y: 34, rows: [
    ".....................##.......................",
    "....................######....................",
    "...................########...................",
    "..................###########.................",
    "..................###o#o#######...............",
    "..................###ooooo######..............",
    "..................###o#o#o#o#####.............",
    "..................###oooooooo######...........",
    "..................###o#ooooo#o#######.........",
    "..................###oooooooooooo######.......",
    "..................###o#o#ooooooo#o######......",
    "..................###ooooooooooooooo######....",
    "..................###o#o#o#o#ooooo#o#o#####...",
    "..................###oooooooooooooooooo#####..",
    "..................###o#ooo#o#o#ooooooo#o#####.",
    "..................###ooooooooooooooooooooo####",
    "..................###o#ooo#o#o#o#o#ooooo#o####",
    "..................###ooooooooooooooooooooo####",
    "..................###o#ooo#o###o#o#o#o#o#o####",
    "..................###ooooooo#####ooooooooo####",
    "...............#..###o#ooo#o#######o#o#o#o###.",
    "..........###########ooooooo#########ooooo###.",
    ".......##############o#ooo#o###########o#o###.",
    "......#########o#######ooooo####..###########.",
    ".....######o#o#o#o#o###ooo#o####....########..",
    "....####oooooooooooooooooooo####......#####...",
    "...####o#o#ooooo#o#o#o#ooo#o####........##....",
    "..####oooooooooooooooooooo######..............",
    ".####o#o#ooooo#o#o#o#o#ooo######..............",
    ".###ooooooooooooooooooooooo#####..............",
    ".####ooooooo#o#o#o#o#o#ooo######..............",
    ".###ooooooooooooooooooooooo#####..............",
    "###o#ooo#o#o#o#o#o#o#o#ooo#o####..............",
    ".###ooooooooooooooooooooooo####...............",
    ".####o#o#o#o#o#o#o#o#o#o#o####................",
    ".###ooooooooooooooooooooooo###................",
    ".####o#o#o#o#o#o#o#o#o#o#o####................",
    "..####ooooooooooooooooooo####.................",
    "...####o#o#o#o#o#o#o#o#o####..................",
    "....####ooooooooooooooo####...................",
    ".....######o#o#o#o#o######....................",
    "......#########o#########.....................",
    ".......#################......................",
    "..........###########.........................",
    "...............#.............................."
  ] };

  const blue = { x: -14, y: 34, rows: [
    ".....................##.......................",
    "....................######....................",
    "...................########...................",
    "..................###########.................",
    "..................###o#o#######...............",
    "..................####o#o#######..............",
    "..................###o#o#o#o#####.............",
    "..................####o#ooo#o######...........",
    "..................###o#ooooo#o#######.........",
    "..................####o#ooooo#o#o######.......",
    "..................###o#o#ooooooo#o######......",
    "..................####o#o#ooooooo#o#######....",
    "..................###o#o#o#o#ooooo#o#o#####...",
    "..................####o#o#o#o#ooooo#o#o#####..",
    "..................###o#ooo#o#o#ooooooo#o#####.",
    "..................####ooooo#o#o#ooooooo#o#####",
    "..................###o#ooo#o#o#o#o#ooooo#o####",
    "..................####ooooo#o#o#o#o#ooo#o#####",
    "..................###o#ooo#o###o#o#o#o#o#o####",
    "..................####ooooo#######o#o#o#o#####",
    "...............#..###o#ooo#o#######o#o#o#o###.",
    "..........############ooooo###########o#o####.",
    ".......##############o#ooo#o###########o#o###.",
    "......#################oooo#####..###########.",
    ".....######o#o#o#o#o###ooo#o####....########..",
    "....####o#o#ooo#o#o#o#ooooo#####......#####...",
    "...####o#o#ooooo#o#o#o#ooo#o####........##....",
    "..####o#o#ooooo#o#o#o#oooo######..............",
    ".####o#o#ooooo#o#o#o#o#ooo######..............",
    ".###o#ooooooo#o#o#o#o#ooooo#####..............",
    ".####ooooooo#o#o#o#o#o#ooo######..............",
    ".###ooooo#o#o#o#o#o#o#ooooo#####..............",
    "###o#ooo#o#o#o#o#o#o#o#ooo#o####..............",
    ".###o#o#o#o#o#o#o#o#o#o#o#o####...............",
    ".####o#o#o#o#o#o#o#o#o#o#o####................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o###................",
    ".####o#o#o#o#o#o#o#o#o#o#o####................",
    "..####o#o#o#o#o#o#o#o#o#o####.................",
    "...####o#o#o#o#o#o#o#o#o####..................",
    "....####o#o#o#o#o#o#o#o####...................",
    ".....######o#o#o#o#o######....................",
    "......###################.....................",
    ".......#################......................",
    "..........###########.........................",
    "...............#.............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 23, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+15)%48;
    paint(lane);
    paint(ring);
    for(let i=0;i<2;i++){
      const age=(k+i*24)%48;
      if(age<19)paint(i?blue:pink,97-Math.round(66*age/18));
      else if(age<28){
        const r=7+(age-19)*2.85;
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12;
          const x=32+Math.round(r*Math.sin(a)),y=59+Math.round(r*Math.cos(a));
          for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(u*u+v*v<=5)dot(x+u,y+v,'o');
        }
        glint(32,59,2*(28-age));
        const core=Math.floor((28-age)*1.14);
        for(let u=-core;u<=core;u++)for(let v=-core;v<=core;v++)
          if(u*u+v*v<=core*core)dot(32+u,59+v,'o');
      }
    }
    return canvas;
  };
})();
return timingbeat_mono;
},
function(){
const bottlemail_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 167;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bottle = { x: 0, y: 6, rows: [
    "..................................................................................#...............................",
    "................................................................................#####.............................",
    "...............................................................................#######............................",
    "..............................................................................#########...........................",
    "............................................................................############..........................",
    "...........................................................................######ooo#####.........................",
    "..........................................................................#######o#o#######.......................",
    ".........................................................................######ooooooo######......................",
    "........................................................................#######o#o#o#o#######.....................",
    ".......................................................................######ooooooooooo######....................",
    ".....................................................................######o#o#o#o#o#o#o#######...................",
    "....................................................................######oooooooooooooooo######..................",
    "...................................................................######o#o#o#o#o#o#o#o#o#######.................",
    "..................................................................######oooooooooooooooooooo######................",
    ".................................................................######o#o#o#o#o#o#o#o#o#o#o#######...............",
    "...............................................................#######oooooooooooooooooooooooo######..............",
    "..................................................###########.######oo#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    "...............................................####################ooooooooooooooooooooooooooooo######............",
    "............................................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "..........................................#######################ooooooooooooooooooooooooooooooooo######..........",
    "........................................############oo#ooo######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "......................................##########oooooooooooooooooooooooooooooooooooooooooooooooooooo######........",
    "....................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "..................................#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######......",
    ".................................########o#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    "................................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######....",
    "..............................#######o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    ".............................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#######..",
    "...........................########ooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..........................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo######.",
    ".........................########o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######.",
    ".......................######o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "......................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo######..",
    ".....................######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######....",
    "...................######o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o######.......",
    ".................######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    "................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o########.........",
    "...............######o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........",
    "..............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#######............",
    ".............######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    ".............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#######..............",
    "............#####o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo######.................",
    "...........######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................",
    "..........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o######...................",
    ".........######ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####...................",
    "........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####oo#####...................",
    "........#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####...................",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###o#o#o####...................",
    "......#####ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####...................",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#ooo####...................",
    ".....######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o#####...................",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooo###o#o#o####...................",
    "....#####o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#####...................",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oooooo###oo#oo#####...................",
    "...######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o#o#####...................",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo###o#o#o#####....................",
    "..#####ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o######....................",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooo####ooo#o#####....................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o#o#o#####.....................",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#####o#o######.....................",
    ".######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o#o######......................",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo###o#ooo#####......................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#####.......................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#####o#o#####........................",
    "#####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o######........................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo###ooo######.........................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o######..........................",
    "####ooooo###ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o######...........................",
    "#####o#oo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######...........................",
    "#####ooooo###oooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo####o#ooo#######............................",
    "#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.............................",
    "#####oooooo###ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#######..............................",
    ".####o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######...............................",
    ".####oooooo####oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o####oo#ooo#######................................",
    ".######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.................................",
    ".#####oooooo####ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#######..................................",
    "..#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######....................................",
    "..#####oooooo####oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o####oo#ooo######.....................................",
    "...####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######......................................",
    "...#####ooooooo###ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####o#o#o########.......................................",
    "....#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########........................................",
    "....#####ooooooo####ooooooooooooooooooo#ooo#ooo#ooo#ooo#####ooo#oo#######.........................................",
    ".....####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######...........................................",
    ".....#####oooooooo###oooooooooooooo#o#o#o#o#o#o#o#o#o#####o#o#o#######............................................",
    "......#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.............................................",
    "......#####ooooooooo####ooooooooooo#ooo#ooo#ooo#ooo#####ooo#o######...............................................",
    ".......######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o########................................................",
    "........#####ooooooooo#####oooo#o#o#o#o#o#o#o#########o#o########.................................................",
    ".........######o#o#o#o#########o#o#o#o#o#o###########o#o########..................................................",
    "..........#####oooooooooo#########################o#ooo#######....................................................",
    "..........#######o#o#o#o#o#####################o#o#o#o#######.....................................................",
    "...........######oooooooooo#o###############o#o#o#o#o#######......................................................",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........................................................",
    ".............#######ooooooo#ooo#ooo#ooo#ooo#ooo#oo#######.........................................................",
    "..............#########o#o#o#o#o#o#o#o#o#o#o#o#o########..........................................................",
    "................########o#o#o#o#o#o#o#o#o#o#o##########...........................................................",
    ".................##########o#o#o#o#o#o#o#o#o#########.............................................................",
    "...................##########oo#ooo#ooo#o###########..............................................................",
    "....................##############################................................................................",
    "......................##########################..................................................................",
    "........................######################....................................................................",
    "...........................################.......................................................................",
    "................................######............................................................................"
  ] };

  const scroll = { x: 16, y: 15, rows: [
    "..........................................................###..................",
    ".........................................................#######...............",
    "........................................................##########.............",
    ".......................................................#############...........",
    "......................................................###ooooo#######..........",
    ".....................................................####o###ooo######.........",
    "...................................................####oooo##oooooo####........",
    "..................................................#####ooo#o###ooo#o####.......",
    ".................................................####ooooooooo##ooooo####......",
    "................................................#####ooo#ooo#oo##ooo#o####.....",
    "...............................................####ooooooooooooo##ooooo####....",
    "..............................................#####ooo#ooo#ooo#ooo##oo#o####...",
    ".............................................####oooooooooooooooooo##oooo###...",
    "............................................#####ooo#ooo#ooo#ooo#ooo###o#####..",
    "...........................................####oooooooooooooooooooooo#oooo###..",
    "..........................................#####ooooooo#ooo#ooo#ooo#o###ooo####.",
    ".........................................####oooooooooooooooooooooooo#oooo####.",
    "........................................#####ooooooo#ooo#ooo#ooo#o#o###o#oo###.",
    ".......................................####ooooooooooooooooooooooooo#oooooo###.",
    "......................................#####ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#####",
    ".....................................####ooooooooooooooooooooooooooo#oooooo####",
    "....................................#####ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#oo####",
    "...................................####oooooooooooooooooooooooooooo#ooooooo###.",
    "..................................#####ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo####.",
    ".................................####oooooooooooooooooooooooooooo#ooooooo####..",
    "................................#####ooooooo#ooo#ooo#o#o#o#o#o###o#o#ooo####...",
    "...............................####ooooooooooooooooooooooooooo##ooooooo####....",
    "..........................#...#####ooooooo#ooo#ooo#o#o#o#o#o###o#o#ooo####.....",
    ".......................##########ooooooooooooooooooooooooooo##ooooooo####......",
    "......................#########o#ooooooo#ooo#ooo#o#o#o#o#o###o#o#ooo####.......",
    ".....................#####o####ooooooooooooooooooooooooooo##ooooooo####........",
    "....................#####o###o##oooooo#ooo#ooo#o#o#o#o#o###o#o#ooo####.........",
    "...................###o#o#o#o#o##ooooooooooooooooooooooo#oooooooo####..........",
    "...................####o###o###o##oo#ooo#ooo#o#o#o#o#o###o#o#ooo####...........",
    "...................###o#o#o#o#o#o###ooooooooooooooooo##oooooooo####............",
    "..................###o###o###o###o###o#ooo#o#o#o#o#o###o#o#ooo####.............",
    "...................###o#o#o#o#o#o#o###ooooooooooooo##oooooooo####..............",
    "...................####o###o###o#######o#o#o#o#o#o###o#o#ooo####...............",
    "..................####o#o#o#o#o#########ooooooooo##oooooooo####................",
    ".................########o###oo####o#####o#o#o#o#o#o#o#ooo####.................",
    "................####oo##o#o#o###ooooooo###ooooo#ooooooooo####..................",
    "...............####o#oo####o###oooo##o#o###o#o#o#o#o#ooo####...................",
    "..............####oooooo##o#o##oooo###oo####o#ooooooooo####....................",
    ".............####o#oooooo######oooo####o#######o#o#ooo####.....................",
    "............####oooooooooo####oo####o##oo#####ooooooo####......................",
    "...........####o#ooooooo#oo####o###o###o###o###o#ooo####.......................",
    "..........####oooooooooooooo###oo#####oo##o#o###ooo####........................",
    ".........####o#ooooooo#ooo#o###o#o###o#o#####o###o####.........................",
    "........####oooooooooooooooooo##ooooooo###o#o#o######..........................",
    ".......####o#ooooooo#ooo#o#o#o#####o####o##o###o####...........................",
    "......####oooooooooooooooooooooo########ooo#o#o#o####..........................",
    ".....####o#ooo#ooo#ooo#o#o#o#o#o#####o###oo##o###o###..........................",
    "....####oooooooooooooooooooooooooo##o#o#o#ooo#o#o####..........................",
    "...####o#ooo#ooo#ooo#o#o#o#o#o#o#######o###o###o######.........................",
    "..###ooooooooooooooooooooooooooo#ooo####o#o#o#o#o####..........................",
    ".####o#ooo#ooo#ooo#o#o#o#o#o#o###o#o#####o###o###o###..........................",
    ".###ooooooooooooooooooooooooo##oooooooo###o#o#o#o####..........................",
    "#####ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#ooo###o###o####...........................",
    "####ooooooooooooooooooooooo##oooooooooo############............................",
    "###ooo###o#ooo#o#o#o#o#o#o###o#o#o#ooo############.............................",
    "###ooo####ooooooooooooooo##oooooooooo####.#######..............................",
    "###o#oo####o#o#o#o#o#o#o#o#o#o#o#ooo####.....#.................................",
    "###ooooo####ooooooooooo#ooooooooooo####........................................",
    "####oo#o#######o#o#o#o#o#o#o#o#ooo####.........................................",
    "####ooooooo####oooooo#ooooooooooo####..........................................",
    ".####ooo#ooo#####o#o#o#o#o#o#ooo####...........................................",
    ".####oooooooo#####ooooooooooooo####............................................",
    "..###o#ooo#ooo#####o#o#o#o#ooo####.............................................",
    "..####oooooooooo#####oooooooo####..............................................",
    "...####o#ooo#ooo#o#####o#ooo####...............................................",
    "....####ooooooooooo####oooo####................................................",
    ".....####o#ooo#ooo#o####oo####.................................................",
    "......####ooooooooooo##oo####..................................................",
    ".......######ooo#ooo#ooo####...................................................",
    "........######ooooooooo####....................................................",
    ".........########o#ooo####.....................................................",
    "...........##############......................................................",
    ".............###########.......................................................",
    "...............########........................................................",
    "..................####........................................................."
  ] };

  const shine = { x: 14, y: 31, rows: [
    "........................................ooo....................",
    "....................................oooooooo...................",
    ".................................oooooooooo....................",
    "................................oooooooo.......................",
    ".................................ooo...........................",
    "...............................................................",
    "...............................................................",
    "........................o......................................",
    ".......................ooo.....................................",
    "......................ooooo....................................",
    ".....................ooooo.....................................",
    "....................ooooo......................................",
    "...................ooooo.......................................",
    "..................ooooo........................................",
    ".................ooooo.........................................",
    "................oooooo.........................................",
    "...............oooooo..........................................",
    "..............oooooo...........................................",
    ".............oooooo............................................",
    "............oooooo.............................................",
    "...........oooooo..............................................",
    "..........oooooo...............................................",
    ".........oooooo................................................",
    "........oooooo.................................................",
    ".......oooooo..................................................",
    "......oooooo...................................................",
    "......ooooo....................................................",
    ".....ooooo.....................................................",
    "....ooooo......................................................",
    "...ooooo.......................................................",
    "..ooooo........................................................",
    ".ooooo.........................................................",
    "ooooo..........................................................",
    ".ooo...........................................................",
    "..o............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    ".............................................................o.",
    "............................................................ooo",
    "...........................................................ooo.",
    "..........................................................ooo..",
    ".........................................................ooo...",
    "........................................................ooo....",
    ".......................................................ooo.....",
    "......................................................ooo......",
    ".....................................................ooo.......",
    "......................................................o........"
  ] };

  const cork = { x: 77, y: -2, rows: [
    "..............###............................",
    ".............#########.......................",
    "............############.....................",
    "...........################..................",
    "..........####o#o#o##########................",
    ".........####o#o#o#o#o########...............",
    ".........###o#ooo#o#o#o#o#######.............",
    "........###o#ooooooo#o#o#o#######............",
    ".......#####o#ooooooooo#o#o#o######..........",
    "......#####o#o#o#ooooooooo#o#o######.........",
    ".....#####o#o#o#o#ooooooooo#o#o######........",
    "....#####o#o#o#o#o#o#ooooooo#o#o#o####.......",
    "....####o#o#o#o#o#o#o#o#ooooo#o#o#o####......",
    "...####o#o###o#o#o#o#o#o#ooooo#o#o#o####.....",
    "..####o#o###o#o#o#o#o#o#o#ooooo#o#o#o####....",
    ".####o#o###o#o#o#o#o#o#o#o#ooooo#o#o#o###....",
    "####o#o###o#o#o#o#o#o#o#o#o#ooooo#o#o#####...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####.",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###.",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "......####o#o#o#o#o#o#o#o#o#o#o#o###ooo#o####",
    ".......####o#o#o#o#o#o#o#o#o#o#o###ooooo#####",
    "........####o#o#o#o#o#o#o#o#o#o###o#ooo#o####",
    ".........####o#o#o#o#o#o#o#o#o###o#ooooo####.",
    "..........####o#o#o#o#o#o#o#o###o#o#ooo#o###.",
    "..........#####o#o#o#o#o#o#o###o#o#o#o#o####.",
    "...........#####o#o#o#o#o#o###o#o#o#o#o#####.",
    "............#####o#o#o#o#o#o#o#o#o#o#o#####..",
    ".............#####o#o#o#o#o#o#o#o#o#o#####...",
    "..............#####o#o#o#o#o#o#o#o#o#####....",
    "...............#####o#o#o#o#o#o#o#o#####.....",
    "................###o#o#o#o#o#o#o#o#####......",
    "................####o#o#o#o#o#o#o#####.......",
    ".................####o#o#o#o#o#o#####........",
    "..................####o#o#o#o#o#####.........",
    "...................####o#o#o#o#####..........",
    "....................####o#o#o#####...........",
    ".....................####o#o#####............",
    "......................####o#####.............",
    ".......................#######...............",
    "........................#####................",
    ".........................###.................",
    "..........................#.................."
  ] };

  const lip = { x: 67, y: 5, rows: [
    "........#....................................",
    ".....#######.................................",
    "....#########................................",
    "...#####o#####...............................",
    "..###ooooooo###..............................",
    ".###o#o#o#o#o###.............................",
    ".###oooooooooo###............................",
    ".###o#o#ooooo#o###...........................",
    "###ooooooooooooo###..........................",
    ".###o#o#o#ooooo#o###.........................",
    ".###oooooooooooooo###........................",
    ".###o#o#o#o#ooooo#o###.......................",
    "..###ooooooooooooooo###......................",
    "...###o#o#o#o#ooooo#o###.....................",
    "....###oooo#oooooooooo###....................",
    ".....###o#o###o#ooooo#o###...................",
    "......###oooo#oooooooooo###..................",
    ".......###o#o###o#ooooo#o###.................",
    ".......###ooooo#oooooooooo###................",
    "........####o#o###o#ooooo#o###...............",
    ".........###ooooo#oooooooooo###..............",
    "..........####o#o###o#ooooo#o###.............",
    "...........###ooooo#oooooooooo###............",
    "............####o#o###o#ooooo#o###...........",
    ".............###ooooo#oooooooooo###..........",
    "..............####o#o###o#ooooo#o###.........",
    "...............###ooooo#oooooooooo###........",
    "................####o#o###o#ooooo#o###.......",
    ".................###ooooo#ooooooooo###.......",
    "..................####o#o###o#ooo#o####......",
    "...................###ooooooooooooooo###.....",
    "....................####o#o#o#o#ooo#o####....",
    ".....................###ooooooooooooooo###...",
    "......................####o#o#o#o#ooo#o####..",
    ".......................###ooooooooooooooo###.",
    "........................####o#o#o#o#o#o#o###.",
    ".........................###ooooooooooooo###.",
    "..........................####o#o#o#o#o#o####",
    "...........................###ooooooooooo###.",
    "............................####o#o#o#o#o###.",
    ".............................###ooooooooo###.",
    "..............................####o#o#o####..",
    "...............................#####o#####...",
    "................................#########....",
    ".................................#######.....",
    "....................................#........"
  ] };

  const surf = { x: -2, y: 82, rows: [
    "..............................................................................................#########..............",
    "..........######...................................###########..............................##############...........",
    "........##########..............................#################........................###################.........",
    ".......#############..........................######################....................##########o#o########........",
    "......#######o#######........................##########o#o#o##########.................######o#o#o#o#o#o######.......",
    "....######ooo#ooo#####.....................#######ooo#ooo#ooo#oo#########.............#####oo#ooo#ooo#ooo#o####......",
    "...######o#o#o#o#o######..................#######o#o#ooo#o#o#o#o#o#########........######o#o#o#ooooooo#o#o#o####.....",
    "..####o#o#ooooooo#o#######..............######o#ooooooooooooo#o#o#o#o###################o#o#ooooooooooooooo#o####....",
    ".####o#o#ooooooooooo#o######..........#######o#ooooooooooooooooo#o#o#o#################o#o#ooooooooooooooooo#o####...",
    ".###o#ooooooooooooooooo#########..#########oo#ooooooooooooooooooooooo#ooo#############ooooooooooooooooooooooo#o####..",
    "###o#o#ooooooooooooooooo#################o#o#ooooooooooooooooooooooooo#o#o#o#o###o#o#o#ooooooooooooooooooooooo#o####.",
    "####o#ooooooooooooooooooooo#############o#ooooooooooo#ooooooooooooooooooo#o#o#o#o#ooooooooooooooo#o#o#ooooooooooo###.",
    "###o#ooooooo#o#ooooooooooooooo#######o#ooooooooooo#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#oooooooo####",
    "###oo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooooooo###",
    "###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#oooooo####",
    "####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo###.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####...",
    "###oo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#####...",
    "###o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o###########o#o###....",
    "####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o####################....",
    ".######o#o#o#o#o#o#######o#o#o#o#######o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.....",
    "..########ooo#ooo#ooo#oo##########ooo#ooo#ooo#o#################o#ooo#ooo#ooo#ooo#ooo#ooo###########....#######......",
    "...##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o##########............##.......",
    ".....###########o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o##########........................",
    "........###########o#o#o#o#o#o#o#o#o#o############............#########o#o#o#o#o###########..........................",
    "...........###########ooo#ooo#ooo#############..................#########################............................",
    "..............#############################.......................####################...............................",
    ".................#######################.............................##############..................................",
    "....................################.....................................######......................................",
    ".......................#########....................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0, effect) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = part.x + i, y = part.y + j;
        if (effect) effect(x, y, row[i]);
        else dot(x + dx, y + dy, row[i]);
      }
    });
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+26)%72,a=k*Math.PI/36;
    const rock=.09*Math.sin(2*a),y=Math.round(3*Math.cos(2*a));
    const open=Math.max(0,Math.min(1,(k-12)/11,(62-k)/10));
    const paper=Math.round(21*Math.max(0,Math.min(1,(k-20)/13,(54-k)/13)));
    rotate(bottle,51,65,rock,0,y);
    rotate(scroll,51,65,rock,paper,y-paper);
    rotate(shine,51,65,rock,0,y);
    rotate(cork,96,18,rock+.81*open,Math.round(15*open),y+Math.round(35*open));
    rotate(lip,51,65,rock,0,y);
    paint(surf,0,0,(x,v,c)=>dot(x+Math.round(4*Math.sin(2*a+(v-surf.y)*.13)),v,c));
    return canvas;
  };
})();
return bottlemail_mono;
}
]);
