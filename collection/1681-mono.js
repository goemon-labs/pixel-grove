window.pixelBatch("1681-mono",[
function(){
const orangejuice_mono = (() => {
  // オレンジジュース　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const glass = { x: 18, y: 2, rows: [
    "..................................#################..................................",
    ".........................###################################.........................",
    "...................###############################################...................",
    "................#####################################################................",
    ".............##################o#o#o#o#o#o#o#o#o#o#o#o##################.............",
    "..........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..........",
    "........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........",
    ".......#######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######.......",
    "....#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######....",
    "..########o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########..",
    ".#######oo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo#######.",
    ".#######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######.",
    "#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########",
    "#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####oo#oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo#oo#####",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####",
    "#####o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#o#o#o#####",
    "#####oooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooo#####",
    ".####ooo#ooo#ooo####ooooooooooooooooooooooooooooooooooooooooooooo####ooo#ooooooo####.",
    ".####oooooooooooooo##########ooooooooooooooooooooooooooo##########ooooooooo#oooo####.",
    ".####o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o##oooo####.",
    ".####oo#ooo#ooo#oooooooooooooooooo#################oooooooooooooooooooooooo#oooo####.",
    ".####ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo#####.",
    ".#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####oo#o################################################################oooo######.",
    ".#####oooo##o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####.",
    ".######o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo######.",
    ".#####o#oo##o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##oooo#####.",
    ".#####oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####.",
    "..####oooo##o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o##oooo####..",
    "..#####o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo#####..",
    "..####ooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo####..",
    "..####oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo####..",
    "..####ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####..",
    "..#####o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo#####..",
    "..#####oooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#oooo#####..",
    "..#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####..",
    "..#####oooo###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###ooo######..",
    "..#####o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####oooo#####..",
    "..#####oooo###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oooo#####..",
    "..#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####..",
    "..#####oooo###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###oooo#####..",
    "...####o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####oooo####...",
    "...####oooo###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oooo####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####...",
    "...####ooooo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###oooo####...",
    "...####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooooo####...",
    "...####oooo###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oooo####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####...",
    "...#####oooo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##oooo#####...",
    "...######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo######...",
    "...#####ooo###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##oooo#####...",
    "...######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo######...",
    "...#####oooo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##oooo#####...",
    "...######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo######...",
    "....####ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#####...",
    "....#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####....",
    "....####ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo####....",
    "....#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#####....",
    "....####ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo####....",
    "....#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####....",
    "....####ooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###ooo#o####....",
    "....#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##ooo######....",
    "....#####oo#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###ooo######....",
    "....#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####....",
    "....#####oooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oooo#####....",
    "....#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#####....",
    "....#####oo#oo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooo#####....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####....",
    ".....####ooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oooo####.....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo####.....",
    ".....####oo#oo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooo####.....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo####.....",
    ".....####ooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##ooooo####.....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o####.....",
    ".....####oo#oo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o##ooooo####.....",
    ".....#####oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo######.....",
    ".....#####oooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##oooo#####.....",
    ".....######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo######.....",
    ".....#####o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooooo#####.....",
    ".....#####oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####.....",
    ".....#####ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#####.....",
    "......#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####......",
    "......####o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooooo####......",
    "......####oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo####......",
    "......####ooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###ooo#o####......",
    "......#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo#####......",
    "......####o#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###ooo#o####......",
    "......####oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####......",
    "......#####oooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###ooo######......",
    "......#####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###ooooo#####......",
    "......#####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####......",
    "......#####o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#####......",
    "......#####ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo#####......",
    "......#####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####......",
    "......#####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo#####......",
    ".......####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o###o#o#o####.......",
    ".......####oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#oo####.......",
    ".......####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#######o###o####.......",
    ".......####oooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#oo####.......",
    ".......####o#o#o#ooo#######o###o###o###o###o###o###o###o###o#####o#o#o#o#o####.......",
    ".......####oooo#oooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooo#o#o#oo####.......",
    ".......####o#o#o#o#o#o#o#o###########o###o###o###o#########o#o#o#o###o########.......",
    ".......#####ooo#ooo#oooooooooo#########################oooooooooo#o#ooo#o#####.......",
    "........#####ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#ooooo#####........",
    "........#####oooooooooo#o#ooooooooooooooooooooooooooooooo#o#o#oooooooooo#####........",
    ".........######o#o#o#ooo#o###o###o#o#o#o#o#o#o#o#o###o###o#o#ooooooooo######.........",
    ".........#######ooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooooooooooooo######.........",
    "..........#######ooo#ooooooooooooooo#ooo#ooo#ooo#ooooooooooooooooooo#######..........",
    "...........#########oooooooooooooooooooooooooooooooooooooooooooooo########...........",
    "............###########o#o#ooooooooooooooooooooooooooooooo#o#o###########............",
    "..............#############oooooooooooooooooooooooooooooooo############..............",
    "................#################ooo#ooo#ooo#ooo#ooo#################................",
    "..................#################################################..................",
    ".....................############################################....................",
    "........................#####################################........................",
    ".............................############################............................",
    "..........................................#.........................................."
  ] };

  const liquid = { x: 29, y: 22, rows: [
    "....................#######################....................",
    "..............###################################..............",
    ".........###########ooo#ooo#ooo#ooo#ooo#ooo###########.........",
    ".......######ooooooooooooooooooooooooooooooooooooo######.......",
    "....######ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######....",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    ".###ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "##ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##",
    "#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#",
    ".#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#.",
    "...o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o...",
    "....o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o....",
    "......#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#......",
    ".........#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.........",
    "..............#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#..............",
    "....................##o#o#o#o#o#o#o#o#o#o##...................."
  ] };

  const glints = { x: 27, y: 6, rows: [
    "............................ooooooooooo......................",
    ".................oooooooooooo................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".............................................................",
    ".o...........................................................",
    "ooo..........................................................",
    "ooo..........................................................",
    "ooo..........................................................",
    "ooo..........................................................",
    "ooo..........................................................",
    "ooo..........................................................",
    "ooo..........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.........................................................",
    ".ooo.......................................................o.",
    ".ooo...o..................................................ooo",
    ".ooo..ooo.................................................ooo",
    "..oooooooo................................................ooo",
    "..oooooooo................................................ooo",
    "..oooooooo................................................ooo",
    "..oooooooo................................................ooo",
    "..oooooooo................................................ooo",
    "..ooo.ooooo..............................................oooo",
    "..ooo.ooooo..............................................ooo.",
    "...o..ooooo..............................................ooo.",
    "......ooooo..............................................ooo.",
    "......ooooo..............................................ooo.",
    "......ooooo..............................................ooo.",
    "......ooooo..............................................ooo.",
    "......ooooo..............................................ooo.",
    ".......ooooo.............................................ooo.",
    ".......ooooo.............................................ooo.",
    ".......ooooo.............................................ooo.",
    ".......ooooo.............................................ooo.",
    ".......ooooo.............................................ooo.",
    ".......ooooo.............................................ooo.",
    ".......ooooo............................................oooo.",
    ".......ooooo............................................ooo..",
    "........ooooo...........................................ooo..",
    "........ooooo...........................................ooo..",
    "........ooooo...........................................ooo..",
    "........ooooo...........................................ooo..",
    "........ooooo...........................................ooo..",
    "........ooooo...........................................ooo..",
    "........ooooo............................................o...",
    "........ooooo................................................",
    "........ooooo................................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    ".........ooooo...............................................",
    "..........ooooo..............................................",
    "..........ooooo..............................................",
    "..........ooooo..............................................",
    "..........ooooo..............................................",
    "..........ooooo..............................................",
    "...........ooo...............................................",
    "............o................................................",
    ".............................................................",
    ".......................................................o.....",
    ".......................................................o.....",
    "...........o...........................................o.....",
    "..........ooo..........................................o.....",
    "..........ooo..........................................o.....",
    "..........ooo..........................................o.....",
    "..........ooo.........................................o......",
    "..........ooo.........................................o......",
    "...........ooo........................................o......",
    "...........ooo........................................o......",
    "...........ooo........................................o......",
    "...........ooo........................................o......",
    "...........ooo...............................................",
    "............o................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 15, 1, 1);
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

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const quarter = Math.round(angle / (Math.PI / 2));
    const rest = angle - quarter * Math.PI / 2;
    const h = Math.tan(rest / 2), s = Math.sin(rest);
    paint(part, 0, 0, (x, y, color) => {
      let u = x - cx, v = y - cy;
      for (let i = 0; i < (quarter % 4 + 4) % 4; i++) [u, v] = [-v, u];
      u -= Math.round(v * h);
      v += Math.round(u * s);
      dot(cx + dx + u - Math.round(v * h), cy + dy + v, color);
    });
  }

  function stroke(x, y, X, Y, r = 0, color = '#') {
    const len = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))));
    for (let n = 0; n <= len; n++) disk(x + (X - x) * n / len, y + (Y - y) * n / len, r, color);
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,phase=t*PI/27;
    paint(glass);
    rotate(liquid,60,31,sin(phase)*.095);
    for(const [x,y,k] of [[-4,6,1],[0,-2,2],[5,12,3],[1,9,4],[6,0,5],[-4,14,6]]){
      const u=60+R(2.35*(x+sin(phase+k))),v=60+R(2.35*y+4.7*cos(phase+k));
      stroke(u-2,v+1,u+1,v,2,'o');
      stroke(u,v+2,u+2,v+1,0);
    }
    paint(glints);
    if(t>6&&t<28)glint(36,60+R(2.35*(t-17)),5);
    return canvas;
  };
})();
return orangejuice_mono;
},
function(){
const beer_mono = (() => {
  // ビール　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const jug = { x: 6, y: 31, rows: [
    ".......########################################################################.....................................",
    ".....############################################################################...................................",
    "....##################################################################################################..............",
    "...######################################################################################################...........",
    "..######oo##################################################################o##############################.........",
    ".##############################################################################o#############################.......",
    ".#####o###ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####o###oooooooooooooooooo########......",
    "###########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#######.....",
    "####o#o###ooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o##ooo###oooooooooooooooooooooo#####....",
    "#########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###ooooooooooooooooooooo#o#####...",
    "####o#o###ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###oo###oooooooooooooooooooooooo####...",
    "###########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#ooooo#o####..",
    "####o#o###ooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o##ooo####o#o#o#o#o#o#oooooooooooo####..",
    "#########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o###o###o###o###o#o#ooooo#####.",
    "####o#o###ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###oo####o#o#o#o#o#o#o#o#ooooooooo####.",
    "###########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o###o#o#ooo#####.",
    "####o#o###ooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o##ooo###oooooooooooooooo#o#oooooooo####",
    "#########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###################o###o#ooo#o####",
    "####o#o###ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooooo#o#o#o#o#o#o###oo####################o#oooooooo####",
    "###########o#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o#o###################o#o#o#ooo#o####",
    "####o#o###ooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o##ooo###################oo#oooooooo####",
    "#########o#ooo#ooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#####o#o####...........####o###o#ooo#o####",
    "####o#o###ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###ooooo#o#o#o#o#o#o#o#o##oooooo#o#o###o#o#o#o#o##oooooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooooooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###ooooo#o#o#o#o#o#o#o#o##oooooo#o#o###o#o#o#o#o##oooooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooooooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###ooooo#o#o#o#o#o#o#o#o##oooooo#o#o###o#o#o#o#o##oooooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooooooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###ooooo#o#o#o#o#o#o#o#o##oooooo#o#o###o#o#o#o#o##oooooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooooooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###ooooo#o#o#o#o#o#o#o#o##oooooo#o#o###o#o#o#o#o##oooooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###o#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o###o#o#o#o#o##oo#ooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###o#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o###o#o#o#o#o##oo#ooo#o#o###o#####o#o####...........####o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo####...........####oo#oooooooo####",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o####...........####o#o#o#ooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####...........####oo#oooooooo####",
    "#########o###o#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o###o#o#o#o#o##oo#ooo#o#o###o#####o#o###################o###o#ooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo###################oo#oooooooo####",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o###################o#o#ooooo#o####",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo##################ooo#oooooooo####",
    "#########o###o#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o###o#o#o#o#o##oo#ooo#o#o###o#####o#o###o#o#o#o#o#o#o#o#o###ooooo#o####",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo###oooooooooooooooooo#ooooooo####.",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o###oooooooooooooooo##o#ooo#o#####.",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo###oooooooooooooooo#o#ooooooo####.",
    "#########o###o#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o###o#o#o#o#o##oo#ooo#o#o###o#####o#o###ooooooooooooooo#o###o#o#o####..",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooo#ooooooooo#o#ooooo#o#o#o#o#o#o###oo###oooooooooooooo#o#oooooooo####..",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o#####o###o###o###o###o#o#o#####...",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooo#ooooooooo#o#ooooo#ooo#o#o#o#o##ooo####o#o#o#o#o#o#o#oooooooo#####...",
    "#########o###o#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o#o#o#o#o#o#o##oo#ooo#o#o#o#o#####o#o###o###o###o###o#o#o#o#o######....",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooooooooooooo#o#ooooo#o#o#o#o#o#o###oo###oooooooooooooooooooo######.....",
    "###########o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o########......",
    "####o#o###o#ooooooooo#ooo#ooo#ooo#o#ooooooooooooooooooooo#o#o#ooo#ooo#ooo#o#o##ooo###########################.......",
    "#########o###o#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#########################.........",
    "####o#o###o#ooooooo#ooo#ooo#ooooo#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###oo#######################...........",
    "#######o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####################..............",
    "####o#o#######################################################################oooo####..............................",
    "#######ooo####################################################################oo#o####..............................",
    "####o#ooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o###oooooo####..............................",
    "#######ooooo#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooo#o####..............................",
    "####o#o#ooooooooooooooooo#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooo####..............................",
    "#########ooo#o##oooooooo#o#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o######oo###o#o#o####..............................",
    "####o#o#ooooo#o#ooooooooooooooooooo#o#ooooooooooooooooooooo#o#ooooooooooooo#o###oo####..............................",
    "#######o#o#o###ooooooooooooooooooo#o##oooooooooooooooooooo#o##oooooooooooo#o###o#o####..............................",
    "######o#ooooo#o#ooooooooooooooooooo#o#ooooooooooooooooooooo#o#ooooooooooo#o#o#ooo#####..............................",
    ".########o#o#o##oooooooo#o#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o###########o#o#####...............................",
    ".#####o#ooooo#o#ooooooo#ooooooooooo#o#ooooooooooooooooo#o#o#o#o#o#o#o###o#o#o########...............................",
    "..#######o#o#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################................................",
    "...################################################################################.................................",
    "....##############################################################################..................................",
    ".....############################################################################...................................",
    ".......########################################################################....................................."
  ] };

  const foam = { x: 0, y: 2, rows: [
    "...........................................#########................................................",
    "........................................###############.............................................",
    "......................................###################...........................................",
    "....................................#######################.........................................",
    "...................................##########################.......................................",
    ".................................#########oooooooooooo########.########.............................",
    "........................###############o#ooo#ooo#ooo#ooo##################..........................",
    ".....................#################oooooooooooooooooooo##################........................",
    "...................#################oo#ooooooooooooooooooo###################.......................",
    "..................#################oooooooooooooooooooooooooo##################.....................",
    ".................#################oo#ooooooooooooooooooooooo#ooo#ooo#ooo########....................",
    "................#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#######...................",
    "...............######o#ooooooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o######..................",
    "..............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    ".............#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######................",
    "..........#######oooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooo########.............",
    "........#########o#ooooooooooooooooooooooooooooooooooooo#ooooo#ooooooooooooooo#o##########..........",
    ".......#########ooooooooooooooo#o#ooooooooooooooooooooo#ooooooooooooooooooooooooo###########........",
    "......#########o#ooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo#############.......",
    ".....#######ooooooooooooooooo#ooooooooooooooooooooooooo#oooooooooooooooooooooooooooo##########......",
    "....#######ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#######.....",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo######...",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".######ooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooo#oo#####..",
    ".####oooooooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#oooooooooooooooooo####..",
    "#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooo#o#####.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo####.",
    "####oo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#oo#####",
    "####ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#o#ooooooooooo#o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooooo####",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo####",
    "#####oooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooo#oooooooooooooooooo####",
    "#####o#ooooooooooooooooooooooooooooooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo######",
    ".####oooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "..#####oooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "....#####ooo#ooooo#o#ooooooo#ooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooooooo#ooo######..",
    ".....#####ooooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".....######ooooo#ooooooooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######...",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    "......#####o#ooooooooooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.....",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    ".......####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#######.......",
    ".......#####oooooooooooooooooooooooooooooooooooo############oooo########oooooooooooooo######........",
    ".......######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo##########################oo#ooo#ooo#######.........",
    ".......#####oooooooooooooooooooooooooooooooooooo##########################################..........",
    ".......#####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo###########################################...........",
    "........####oooooooooooooooooooooooooooooooooo#####.....###########...#################.............",
    "........#####ooo#ooooooo#ooo#o#o#ooo#ooo#ooo#######.....................#############...............",
    "........####oooooooooooooooooo##oooooooooooo######.........................########.................",
    "........####oo#ooooooo#ooo#ooo#####ooo#ooo#######...................................................",
    "........####oooooooooooooooooo##################....................................................",
    "........#####ooo#ooo#ooo#ooo#o#################.....................................................",
    "........#####ooooooooooooooooo###############.......................................................",
    ".........####o#ooo#ooo#ooo#ooo#############.........................................................",
    ".........####oo#ooooooooooooo#####..####............................................................",
    ".........#####oo##oo#ooo#ooo######..................................................................",
    "..........#####oo#ooooooo#ooo####...................................................................",
    "..........#####ooo#o#o#o#o#o#####...................................................................",
    "...........#####ooooooooooo#####....................................................................",
    "............#####ooo#ooo#oo#####....................................................................",
    ".............######oooooo######.....................................................................",
    "..............#################.....................................................................",
    "...............###############......................................................................",
    "................############........................................................................",
    ".................##########.........................................................................",
    "...................######..........................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 19, 1, 1);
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(jug);
    for(let i=0;i<7;i++){
      const y=94-R(2.3*((t+i*11)%20));
      const x=31+7*i+R(2.2*sin((t+i)*PI/10));
      disk(x,y,2+i%2);
      disk(x,y,1+i%2,'o');
      dot(x-1,y-1,'o');
    }
    const foamUp=pulse(t,1,18,24,49);
    stretch(foam,49,44,1,1+.15*foamUp);
    return canvas;
  };
})();
return beer_mono;
},
function(){
const redwine_mono = (() => {
  // ワイン　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const glass = { x: 14, y: 2, rows: [
    ".........................................###########.........................................",
    "............................#####################################............................",
    ".....................###################################################.....................",
    ".................###############ooooooooooooooooooooooooooooo###############.................",
    "..............#########ooooooooooooooooooooooooooooooooooooooooooooooo#########..............",
    ".........##########oooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.........",
    ".......#########oooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o##########.......",
    "......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......",
    "......#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######......",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....#####o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo###o#####....",
    "....#####ooo#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#####ooo#####....",
    "....####oooooo######ooooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo######oooooo####....",
    "....####oo#oooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oo#ooo#oo####....",
    "...#####ooooooooooooo###################ooooooooooooo###################ooooooooooooo#####...",
    "...######ooooooooooooooooooo#####################################ooo#ooo#ooo#ooo#ooo######...",
    "...####oooooooooooooooooooooooooooooooooo###########oooooooooooooooooooooooooooooooooo####...",
    "...####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo####...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".######ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "#####oooooo#######################################################################oooooo#####",
    "#####o#ooo#########################################################################ooo#o#####",
    "#####oooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oooo#####",
    "#####ooo#############################################################################ooo#####",
    "#####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####",
    "#####o#oo###########################################################################oo#o#####",
    "#####oooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oooo#####",
    "#####ooo###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########ooo#####",
    "#####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####",
    ".####o#ooo##########################################################################oo#o####.",
    ".####ooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oooo####.",
    ".####ooo#o#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########ooo####.",
    ".####ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####.",
    ".######ooo#########################################################################ooo######.",
    ".#####ooooo#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oooo#####.",
    "..####oo#oo############o###o###o###o###o###o###o###o###o###o###o###o###o##########oo#oo####..",
    "..#####ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####..",
    "..#####ooo#oo####################################################################o#ooo#####..",
    "...####oooooo###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####ooooo####...",
    "...######ooo#o#############o###o###o###o###o###o###o###o###o###o#################ooo######...",
    "....####ooooooo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##oooooo####....",
    "....#####o#ooo#################################################################ooo#o#####....",
    ".....####ooooooo####o###o###o#######o#o#o#o#o#o#o#o#o#o#o#######o###o###o#####ooooo#####.....",
    ".....#####oo#ooo###########################o###o#############################ooo#oo#####.....",
    "......#####ooooooo####o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o###oooooo#####......",
    "......######oo#ooo#########################################################ooo#oo#####.......",
    ".......######ooooooo####o###o###o###o###o###o###o###o###o###o###o###o#####oooooo######.......",
    "........######oo#ooo#o###################################################ooo#oo######........",
    ".........######oooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooo######.........",
    "..........######oo#o#o#oo############################################o#ooo#o#######..........",
    "...........######oooo#ooooo#########o###o###o###o###o###o###o#######ooooooo#######...........",
    "............#######o#ooo#ooo#####################################ooo#ooo#########............",
    ".............########oooooooo#oo##############################ooooooooo#########.............",
    "..............#########ooo#ooo#o#o#######################o#o#o#ooo#oo#########...............",
    "................#########oooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooo#########.................",
    "..................###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########..................",
    "....................############oooooooooooooooooooooooooooo#############....................",
    "......................###############o#ooo#ooo#ooo#ooo#################......................",
    "........................#################ooooooooooo################.........................",
    "...........................#######################################...........................",
    "..............................################################...............................",
    "...................................#######################...................................",
    ".......................................###oooo#oo######......................................",
    ".......................................####ooo#o#o#####......................................",
    ".......................................###ooooooo#o####......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#####.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#o###.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#####.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#o###.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#####.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#o###.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#####.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#o###.......................................",
    ".......................................####ooo#o#o####.......................................",
    ".......................................###ooooooo#####.......................................",
    ".......................................####o#o#o#o####.......................................",
    "......................................####ooooooo#o####......................................",
    ".............................##############o#o#o#o##############.............................",
    "........................##################ooooooo####################........................",
    "....................#######################o#o#o#o#######################....................",
    ".................###########ooooooo#####o#ooooooo#o#oo#####oooooo###########.................",
    "................#######oooooooooo##########o#o#o#o###o######oooooooooo#######................",
    "..............#####ooooooooooooo####o#o#o#ooooooo###ooo#o####ooooooooooooo#####..............",
    ".............####ooooooo#ooo#oo####o###o###o#o#o#o###o#o#o####oo#ooo#ooo#ooo####.............",
    ".............###oooooooooooooooo####o#o#o#ooooooo#o#oooooo###oooooooooooooooo###.............",
    "............###ooo#ooo#ooo#ooo#oo##########o#o#o#o###o#o####oo#ooo#ooo#ooo#ooo###............",
    "............####oooooooooooooooooo#########################oooooooooooooooooo####............",
    "............#####ooo#ooooooo#ooo#ooo#####################ooo#ooo#ooooooooooo#####............",
    "............#######ooooooooooooooooooooo#############ooooooooooooooooooooo###o###............",
    ".............##########ooooooooooooooooooooooooooooooooooooooooooooooo#######o##.............",
    ".............###o#o#########ooooooooooooooooooooooooooooooooooooo#########o#o###.............",
    "..............#####o###o###########ooooooooooooooooooooooo#############o###o###..............",
    "................####ooo#o#ooo###################################o#o#o#o#o####................",
    ".................######ooo#########ooo#################o#o##################.................",
    "....................#######oooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....................",
    "........................###########ooo#o#o#o#o#o#o#o#o#o#o###########........................",
    ".............................###################################.............................",
    ".......................................###############......................................."
  ] };

  const surface = { x: 25, y: 30, rows: [
    ".......................#########################.......................",
    "..............###########################################..............",
    ".........#############o###o###o###o###o###o###o###############.........",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "...#####o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#####...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "######o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####.",
    "...#######o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#####...",
    "......#######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#######......",
    ".........#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.........",
    "..............###########################################..............",
    ".......................#########################......................."
  ] };

  const shine = { x: 25, y: 15, rows: [
    "....o.................................................................",
    "...ooo................................................................",
    "..ooooo...............................................................",
    "..ooooo...............................................................",
    ".oooooo...............................................................",
    ".ooooo................................................................",
    ".ooooo................................................................",
    ".ooooo................................................................",
    ".ooooo............................................................o...",
    "ooooo............................................................ooo..",
    "ooooo............................................................ooo..",
    "ooooo.............................................................ooo.",
    "ooooo.............................................................ooo.",
    "ooooo.............................................................ooo.",
    "ooooo.............................................................oooo",
    "ooooo...o..........................................................ooo",
    "ooooo..ooo.........................................................ooo",
    "ooooo..ooo.........................................................ooo",
    "ooooo..ooo.........................................................ooo",
    "ooooo..ooo.........................................................ooo",
    "ooooo..ooo.........................................................ooo",
    "ooooo..ooo.........................................................ooo",
    ".ooooo.ooo.........................................................ooo",
    ".ooooo.ooo.........................................................ooo",
    ".ooooo..ooo........................................................ooo",
    ".ooooo..ooo........................................................ooo",
    ".ooooo..ooo.......................................................oooo",
    ".oooooo.ooo.......................................................ooo.",
    "..ooooo.ooo.......................................................ooo.",
    "..ooooo.ooo.......................................................ooo.",
    "...ooo..ooo......................................................oooo.",
    "....o...ooo......................................................ooo..",
    ".........o.......................................................ooo..",
    "................................................................oooo..",
    "................................................................ooo...",
    "...............................................................oooo...",
    "...............................................................ooo....",
    "............................................................o...o.....",
    "...........................................................o..........",
    "..........................................................o...........",
    ".........................................................o............",
    "........................................................o.............",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "......................................................................",
    "................................................ooooo.................",
    "............................................oooooooooo................",
    "...........................................oooooooooo.................",
    "............................................ooooo....................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 16, 1, 1);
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
    const quarter = Math.round(angle / (Math.PI / 2));
    const rest = angle - quarter * Math.PI / 2;
    const h = Math.tan(rest / 2), s = Math.sin(rest);
    paint(part, 0, 0, (x, y, color) => {
      let u = x - cx, v = y - cy;
      for (let i = 0; i < (quarter % 4 + 4) % 4; i++) [u, v] = [-v, u];
      u -= Math.round(v * h);
      v += Math.round(u * s);
      dot(cx + dx + u - Math.round(v * h), cy + dy + v, color);
    });
  }

  function stroke(x, y, X, Y, r = 0, color = '#') {
    const len = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))));
    for (let n = 0; n <= len; n++) disk(x + (X - x) * n / len, y + (Y - y) * n / len, r, color);
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase=(frame%52)*PI/26;
    paint(glass);
    rotate(surface,60,37,.123*sin(phase));
    paint(shine);
    const x=60+R(25*sin(phase)),y=37+R(4.2*cos(phase));
    stroke(x-3,y,x+3,y,1,'o');
    dot(x,y-2,'o');
    return canvas;
  };
})();
return redwine_mono;
},
function(){
const blackcoffee_mono = (() => {
  // ブラックコーヒー　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cup = { x: -1, y: 32, rows: [
    ".......................................#####################..................................................................",
    "................................###################################...........................................................",
    "...........................#############################################......................................................",
    ".......................#####################################################..................................................",
    "....................###################oo#ooo#ooo#ooo#ooo#oo###################...............................................",
    ".................##############ooooooooooooooooooooooooooooooooooooo##############............................................",
    "...............###########o#ooo#ooo#ooo#####################ooo#ooo#ooo#o###########..........................................",
    ".............##########oooooooo#####################################oooooooo##########........................................",
    "...........#########o#ooo#o#############################################o#ooo#o#########.......############...................",
    "..........#######oooooo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooooo#######..####################...............",
    ".........#######ooo#######o###o###o###o###o###o###o###o###o###o###o###o#########ooo##############################.............",
    ".......######ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo############################............",
    "......######o#oo######################o#o#o#o######################################oo#o#########o###o###o###########..........",
    "......####oooo###o#o#o#o#o#o#o#ooo#ooo###############################o#o#o#o#o#o#o###oooo####o#o#ooooooooooooo#######.........",
    ".....####oo#o#####o###o###o#o#############################################o###o###o###o#oo####o#o#o#o#o#o#o#o#o#######........",
    "....#####ooo###o#o#o#oooo######################################################o#o#o###ooo####oooooooooooooooooo#######.......",
    "..######o#o#########o########o##########################################################o#o###o#o##oooooooo#o#o#o#######......",
    ".######ooo###o#o#o########ooooooo##################################################o#o###ooo#####o#o#o#o#o#ooooooooo#####.....",
    ".#######oo####o#o############o########################################################o##oo#####o#o#o#o#o#o#o#ooo#o#o#####....",
    "#######ooo###o#o#####################################################################o###ooo#####o#o#o#o#o#o#o#ooooo#o####....",
    "#######oo#####o###########################################################################oo########o###o###o###ooo#o######...",
    "#######ooo###############################################################################ooo#####o#o#o#o#o#o#o#o#ooooo######..",
    "########ooo###o#########################################################################ooo#######o#o#o#o#o#o#o#o#ooo#o#####..",
    ".########ooo###o#######################################################################ooo#######o#o#o#o#o#o#o#o#o#ooo#o####..",
    ".#########ooo###o#######################################################o#############ooo###########o###o###o###o###o#o######.",
    ".####o####oooo###o####################################################ooooo####o#####oooo################o#o#o#o#o#ooooo#####.",
    ".#####o#####ooo#########################################################o#####o#####ooo#####################o#o#o#o#ooo#o####.",
    ".######o#####ooo#########################################################o#o#######ooo#####o#################o#o#o#ooooo#####.",
    ".##############oo#o###################################################o#o#######o#oo########################o###o###o#o#o#####",
    "..#####o#o#######oooo########################################o#o#o#o##########oooo#######o#o#####.......#####o#o#o#ooooo#o####",
    "..####o#o#o#########ooo#o###########################o#o#o#o#o#############o#ooo#########o########........#####o#o#o#o#o#o#####",
    "..#####o#o#o#o#########ooooooo#######################################ooooooo#########o#o#o#o#####........####o#o#o#ooooo#o####",
    "..######o#o#####o#########ooo#ooo#ooo#########################ooo#ooo#ooo#############o#o########........#######o###o#o#o#####",
    "..#####o#o#o#o#o#o#o###########ooooooooooooooooooooooooooooooooooooo###########o#o#o#o#o#o#o####.........####o#o#o#ooo#o#o####",
    "..########o#o#o#o#ooo#o#################ooo#ooo#ooo#ooo#ooo#########################o#o#o#######.........#####o#o#o#o#o#o#####",
    "...####o#o#o#o#o#ooooooo#oo##############################################o#o#o#o#o#o#o#o#o#o####.........####o#o#o#ooo#o#o####",
    "...#######o#o#o#ooooooo#o#o#o#o#####################################o###########o#o#o#o#o#######........####o###o#o#o###o#####",
    "...######o#o#o#o#ooooo#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........#####o#o#ooooo#o#####.",
    "...#######o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o######.........####o#o#o#o#o#o#o####.",
    "....#####o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........######o#o#ooooo#o#####.",
    "....########o#o#o#ooooooo#o#o#o#o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o########........#####o###o#o#o###o####.",
    "....#####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......#####o#o#ooooo#o#o####..",
    ".....#####o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......#####o#o#o#o#o#o#o#####..",
    ".....####o#o#o#o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####.....######o#o#ooooo#o#o#o####..",
    ".....#############o#ooooo#o#ooo#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...#######o###o#o#o###o#######..",
    ".....######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#ooooo#o#o#o#####...",
    "......####o###o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o####...",
    "......#####o#o#o#o#o#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#############o#o#ooooo#o#o#o#o#####...",
    ".......#############o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o###o#o#o###o###o#####....",
    ".......######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######o#o#ooooooooo#o#o#o#o######....",
    "........######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooo#o#o#o#o#o######......",
    "........########o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o###o###o###o######.......",
    ".........######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#o#o#o#o#o#o#o######........",
    ".........#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o######.........",
    "..........#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o######..........",
    "...........#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o###o###o###o###o######...........",
    "...........######o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o######............",
    "............######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o######.............",
    "............######oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o########..............",
    ".............#######o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o###o###o###o##########...............",
    "..............#####o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###########.................",
    "...............#####o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#############..................",
    "................######oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###############.....................",
    ".................#######o#o#o#o#o######################################################################.......................",
    "..................#######o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################...........................",
    "...................#######o#o#o#o##############################################################...............................",
    "....................#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################....................................",
    ".....................#########o#o##################################################...........................................",
    ".......................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................................................",
    "........................####################################################..................................................",
    ".........................##############o#o#o#o#o#o#o#o#o#o#o##############....................................................",
    ".........................#############################################o###....................................................",
    ".........................####oooo##################################o#o####....................................................",
    ".........................#####o#o#oo##################################o###....................................................",
    "..........................###o#ooooooooooo###################o#o#o#o#o###.....................................................",
    "...........................###o#####ooo#o#o#############################......................................................",
    "............................####oooo#o#o#ooo#o#o#o#o#o#o###o#o#o#######.......................................................",
    "..............................#####oooo#o#o###o###o###o##############.........................................................",
    ".................................#######oooo#o#o#o#o#o#o#o########............................................................",
    "....................................###########################...............................................................",
    "............................................###########......................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 16, 1, 1);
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function stroke(x, y, X, Y, r = 0, color = '#') {
    const len = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))));
    for (let n = 0; n <= len; n++) disk(x + (X - x) * n / len, y + (Y - y) * n / len, r, color);
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, PI, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,phase=t*PI/30;
    paint(cup);
    const ripple=R(9*sin(phase));
    stroke(47+ripple,55,55+ripple,55,0,'o');
    stroke(42+ripple,53,48+ripple,53,0,'o');
    for(let i=0;i<2;i++){
      const f=(t+i*13)%30,high=min(13,f)*2,low=max(0,f-14)*2;
      for(let y=low;y<=high;y++){
        const x=34+i*23+R(3.4*sin(phase*2-y*.265+i)),v=41-y;
        for(let j=-2;j<=2;j++){
          const n=j===-2?11:j===2&&y<21?6:0;
          dot(x+j,v,shade(x+j,v,n));
        }
      }
    }
    return canvas;
  };
})();
return blackcoffee_mono;
},
function(){
const miso_mono = (() => {
  // みそ汁　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bowl = { x: -1, y: 30, rows: [
    "................................................###########################................................................",
    "........................................###########################################........................................",
    "..................................#######################################################..................................",
    "..............................###############################################################..............................",
    "..........................######################ooooo#o#o#o#o#o#o#o#o#o#o#o######################..........................",
    ".......................################oooooooooo############################o#o#o#o################.......................",
    "....................##############oooooo############################################o#o#o##############....................",
    "..................###########ooooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o###########..................",
    "................##########oooo############o###o###o###o###o###o###o###o###o###o###o###########o#o##########................",
    "..............########oooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#########..............",
    "............########ooo#############################################################################o#o########............",
    "...........######ooo#####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####o########...........",
    ".........######ooo########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######o#######.........",
    "........######oo#####o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#####o#######........",
    ".......#####ooo#############o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#####.......",
    "......#####oo####o#o#o#o#ooooooo#o#o#o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####o#####......",
    ".....#####oo######o###o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#####.....",
    ".....####o#####o#o#ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####o####.....",
    "....####oo########o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#########o####....",
    "....####oo###o#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#####....",
    "..######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######..",
    ".######o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o######.",
    ".#######o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.",
    "#######o###ooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#######",
    "########o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "#########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########",
    "########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o########",
    ".########o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o########.",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#########.",
    ".####o#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o####.",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###########.",
    ".######o#######ooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o######.",
    "..##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###############.",
    "..#####o#o#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#######..",
    "..##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######o##########..",
    "..#####o#####o#o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######o#o#o###o#####..",
    "..############o#o#########o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o###########o#o##########..",
    "...####o#######o#ooo#########o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o############oo#oo#########...",
    "...###############o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o###########...",
    "...################ooo#o#o#############o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o###############o####oo#o############...",
    "....################o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#############...",
    "....#####o#o##########oo#ooo#o#o#o#######################################################o###o###o###ooo#o#######o#####....",
    "....####################o#o#o#o#####################################################################o#o################....",
    ".....######o###o###########ooo#ooo#o#o#o#o#o#o#o#######################################o###o###ooo#ooo#########o#######....",
    ".....#######################o#o#o#o#o#o###o###o###o###########################################o#o#o#o#################.....",
    ".....######o#o#o#o#o###########o#ooo#ooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#ooo#oo##########o########.....",
    "......####################o#######o#o#o#o#o#o###########################################o#o#o#o#o####################......",
    "......#####o###o###o#o#o#ooo#########o#ooo#ooo#ooo#o###############################ooo#ooo#ooo#########o###o###o#####......",
    ".......###############o#o#o#o###########o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o##########################......",
    ".......######o#o#o#o#o###ooooo###############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############o###o###o######.......",
    "........##################o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################.......",
    "........#######o###o#o####oooooo#o#######################o#ooo#ooo#ooo#ooo#oo##################o###o###o###o#######........",
    "........##############o###o#o#o###o################################################################################........",
    ".........######o#o#o#o#o###ooooooo#o#o#o#################################################o###o###o###o###o###o####.........",
    ".........###################o#o#o#################################################################################.........",
    "..........#####o###o#o#o#####ooooooo#o#o#o#o#o#o#######################################o###o###o###o###o###o#####..........",
    "...........###########o#######o#o#o#o#o###o###o###o##############################################################..........",
    "...........######o#o#o#o#o#####ooooooooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o######...........",
    "............######################o#o#o#o#######################################################################...........",
    "............#######o#o#o#o#o#####ooooooooooo#o#o#o#o###################################o###o###o###o###o#######............",
    ".............#########o###o#######o#o#o#o#o#o#o###o###########################################################.............",
    ".............######o#o#o#o#o#o#####o#ooooooooo#o#o#o#o###o###o###o###o###o###o###o###o###o###ooo#o###o########.............",
    "..............##########################o#o#o#o#############################################o#o##############..............",
    "...............######o#o#o#o#o#o#######o#ooooo#o#o#o###################################o###o###o###o########...............",
    "................######o###o###o###########o#o#o###o#####################################o##################................",
    ".................######o#o#o#o#o#o#o#########o#o#o#o#o###o###o###o###o###o###o###o###ooo#o###o###o########.................",
    ".................###################################################################o#####################.................",
    "..................#######o#o#o#o#o#o#o#o###########o###############################o###o###o###o#########..................",
    "...................#######o###o###o###o###o#############################################################...................",
    "....................#######o#o#o#o#o#o#o#o#o#o###############o###o###o###o###o###o###o###o###o#########....................",
    ".....................#################################################################################.....................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o###################################o###o#########......................",
    ".......................#######o###o###o###o###o###o#################################################.......................",
    ".........................########o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o########.........................",
    "..........................#######################################################################..........................",
    "...........................########o#o#o#o#o#o#o#o#o###################################o########...........................",
    ".............................#########o###o###o###o###########################################.............................",
    "..............................#########o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###########..............................",
    "..............................###############################################################..............................",
    "..............................###############o#o#o#o#########################################..............................",
    "..............................####o###############o#####################################o####..............................",
    "..............................###o#oo##################################################ooo###..............................",
    "..............................######o#o#o###############################################o####..............................",
    "..............................###o#ooooooooooo#################################o###o###ooo###..............................",
    "..............................####o#o#o#ooooooo#ooooo###################################o####..............................",
    "...............................####o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#########ooooo#o#oo###...............................",
    "................................####o###ooo#o#o#o#ooo###################o#o#o#o############................................",
    ".................................####ooo#o#oooooooooooooooooooooooooooooo######o#o#o######.................................",
    "...................................#####ooo###o###ooo#####################o###o#########...................................",
    ".....................................#######oooo#o#o#o#o#o#o#o#o#o#o#o#o##############.....................................",
    ".........................................##########oo#############################.........................................",
    "..............................................###############################..............................................",
    "......................................................###############......................................................"
  ] };

  const tofu = { x: 26, y: 42, rows: [
    "...............####.............",
    "...........##########...........",
    ".......######o#o#o#o###.........",
    "....#####oo#ooooooo#oo###.......",
    ".####o#o#ooooooooooooo#o###.....",
    "#ooooooooooooooooooooooooo####..",
    "#o#ooooooooooooooooooooooooo###.",
    "#oo#ooooooooooooooooooooooooo###",
    "#o#o#o#ooooooooooooooooooo#o#o##",
    "#oooooo#ooooooooooooooooo#oooo##",
    "#o#o#o#o#o#ooooooooooo#o#o#o#o##",
    "#oo#ooo#ooo#ooooooooo#o#ooo#oo##",
    "#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o##",
    "#oooooooooooooo#o#oooooooooooo#.",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.",
    "#oo#ooo#ooo#ooo##oo#ooo#ooo#oo#.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#.",
    "..####oooooooooo#oooooooooooo##.",
    ".....####o#o#o#o#o#o#o#o#o####..",
    "......####o#ooo##oo#ooo#####....",
    ".........####o#o#o#o#o####......",
    "...........###ooooo####.........",
    ".............########...........",
    "...............###.............."
  ] };

  const cube = { x: 67, y: 42, rows: [
    "....#####...................",
    "...##############...........",
    "..##ooooooooo#########......",
    "..#oooooooooooooooooo##.....",
    ".###oooooooooooooooooo##....",
    ".#ooooooooooooooooooooo#....",
    "##o#o#ooooooooooooooooo##...",
    "#ooooooooooooooooooooooo##..",
    "##o#ooo#ooooooooooooooooo#..",
    ".##ooooo#oooooooooooooooo##.",
    "..##o#o#o#o#o#o#o#o#o#o#o###",
    "...##ooo#ooooooooooooooooo##",
    "....##o#ooo#ooo#ooo#ooo#oo##",
    ".....#ooooooooooooooooooo##.",
    "......##########o#o#o#o###..",
    "...........##############...",
    "...................#####...."
  ] };

  const seaweed = { x: 16, y: 43, rows: [
    "................................................#.............................",
    "..........................................###..###............................",
    ".........................................##########...........................",
    ".........................................##########...........................",
    "....................................##..##o#o#o#o###..........................",
    "............#......................##########o######..........................",
    "......###..###.....................#######ooo#o####...........................",
    ".....#########......................#######o######............................",
    ".....#o#o#o#o##......................#o#o#o#o#o##.............................",
    ".##.###########.......................##########..........#.................#.",
    "######o###o####.......................#########.....###..###..........###..###",
    "#######o#######........................###.###.....#########.........#########",
    ".#o#o#ooo#o###..........................#..........#o#o#o#o##........#o#o#o###",
    ".############..................................##.###########.....#.##########",
    "..####o#####..................................########oo##o##....#####o###o###",
    "..#########...................................#######o#######....######o######",
    "...###.###.....................................#o#o#ooo#o###......##o#ooo#o##.",
    "....#..........................................############.......##########..",
    "................................................##o###o###........####o#####..",
    "................................................#########..........########...",
    ".................................................###.###...........###.###....",
    "..................................................#.................#........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 11, 1, 1);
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { round:R, sin, cos, PI, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,phase=t*PI/32,motion=R(2.3*sin(phase));
    paint(bowl);
    paint(tofu,motion);
    paint(cube,0,R(2.3*cos(phase)));
    paint(seaweed,-motion);
    for(let k=0;k<2;k++){
      const u=(floor(t*28/32)+12*k)%28;
      for(let j=0;j<28;j++){
        const rise=2*u-j;
        if(rise<0||rise>26)continue;
        const x=42+32*k+R(3.7*sin(.22*rise-phase*2)),y=38-rise;
        for(let i=-2;i<=2;i++)dot(x+i,y,shade(x+i,y,i===2?10:i===-2&&j<=12?5:0));
      }
    }
    return canvas;
  };
})();
return miso_mono;
},
function(){
const udon_mono = (() => {
  // うどん　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const porcelain = { x: -1, y: 29, rows: [
    "...................................................#####################...................................................",
    "..........................................#######################################..........................................",
    "....................................###################################################....................................",
    "...............................###################o#o#o#o#o#o#o#o#o#o#o#o###################...............................",
    "...........................#############ooooooooooooooooooooooooooooooooooooooooooo#############...........................",
    "........................############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo############........................",
    ".....................#########oooooooooooooooo###############################oooooooooooooooo#########.....................",
    "...................#########o#o#o#o#o#o#############################################o#o#o#o#o#o#########...................",
    ".................######ooooooooooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############ooooooooooo######.................",
    "...............#####ooo#ooo#oo############o###o###o###o###o###o###o###o###o###o###o##########oo#ooo#ooo#####...............",
    ".............######ooooooo#######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######ooooooo######.............",
    "............####o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o####............",
    "..........#####oooooo######o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o######oooooo#####..........",
    ".........####oo#ooo#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo#oo####.........",
    "........####ooooo####o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####ooooo####........",
    ".......###o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###.......",
    "......###ooooo###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo###......",
    ".....####oo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#oo####.....",
    ".....###oooo###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###oooo###.....",
    "....####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####....",
    "....###ooo###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###....",
    "..####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####..",
    ".#####oooo###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###oooo#####.",
    ".#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####.",
    "######oooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo######",
    "######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#######ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#######",
    "########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o########",
    "#####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#####",
    "#########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#########",
    ".####oo##ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo##oo####.",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    ".######o####oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####o######.",
    ".############oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo############.",
    ".######o#o#o###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo###o#o#o######.",
    ".#####o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#####.",
    "..####oo###o#oo####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo####oo#o###oo####..",
    "..####o#o#######o###ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo###o#######o######..",
    "..#####ooo#o#o#oooo####ooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo####oooo#o#o#ooo#####..",
    "..######o###o#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####o###o######..",
    "...####ooooo#o#o###ooooo######oooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooo######ooooo###o#o#ooooo####...",
    "...#####o#o#o#o#######o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########o#o#o#######o#ooo#o#####...",
    "...#####oooooo#o#o#o#o#oooooooo#########ooooooooooooooooooooooooooooooooooooooooooo#########oooooooo#o#o#o#o#oooooo#####...",
    "...#####o#o#o#ooo#########o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#########ooo#o#o#o####....",
    "....####oooooooooo#o###o###ooooooooooooooo#######################################ooooooooooooooo###o###o#ooooooooo#####....",
    "....######o#o#ooooo#o###########o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o###########o#ooooooo#o######....",
    "....#####ooooooooooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooo####.....",
    ".....#####o#o#ooo#ooo#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#ooo#ooo#o#o#####.....",
    ".....#####oooooooooooooo#o#o###o###o###o###ooooooooooooooooooooooooooooooooooooo###o###o###o###o#o#oooooooooooooo#####.....",
    "......####o#o#o#ooooooooo#o#########################o#o#o#o#o#o#o#o#o#o#########################ooooooooooooooo#o####......",
    "......#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####......",
    "......######o#o#o#ooo#ooo#ooo#o#o#########################################################o#o#ooo#ooo#ooo#ooo#o#####.......",
    ".......####ooooooooooooooooooooooo#ooo#o###o###o###o###o###o###o###o###o###o###o###o#o#o#oooooooooooooooooooooo#####.......",
    ".......#####o#o#o#ooooooooooooooooooo#o#ooo#####################################o#o#o#ooooooooooooooooooooooo#o####........",
    "........####oooooooooooooooooooooooooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#ooooooooooooooooooooooooooo#####........",
    "........######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.........",
    ".........####ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooo#####.........",
    ".........#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "..........######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####...........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "...........#######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    ".............#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######..............",
    "..............#####ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    "..............######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#o#####...............",
    "...............#####oooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooo#####................",
    "................######o#o#o#o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo#o#o#####.................",
    ".................#####oooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooo######.................",
    "..................######o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooo##o###ooooo#o#o######..................",
    "...................#####oooooooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooooooo######...................",
    "...................#######o#o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######oo#o#o#o#o######....................",
    "....................#######ooooooooooo#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#ooooooooooo######.....................",
    "......................######o#o#o#o#o#o###o###o##oooooooooooooooooooooooooo###o###ooo#o#o#o#o########......................",
    ".......................######ooooooooooooo#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#oooooooooooo#######.......................",
    "........................########o#o#o#o#o#o#o#################################o#o#o#o#o#o#o########........................",
    ".........................#######oooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#######..........................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#########...........................",
    "............................########ooooooooooooooooooooooooooooooooooooooooooooooooooo#######.............................",
    ".............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............................",
    "...............................#########oooooooooooooooooooooooooooooooooooooooooo#########................................",
    ".................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.................................",
    "..................................############oooooooooooooooooooooooooooooo#############..................................",
    "..................................################o#o#o#o#o#o#o#o#o#o#o##################..................................",
    "..................................######o########################################oo######..................................",
    "..................................####o####o##################################oo####o####..................................",
    "..................................###o#oo######o###########################o#######ooo###..................................",
    "..................................######o#o#########################################o####..................................",
    "...................................####o#ooooooo###########################o###o###oo###...................................",
    "....................................######o#ooooo#ooooo#############o#o#o#o#######o####....................................",
    ".....................................####o#o#o#ooooooooooooooooooooooooo#ooo#o#o#o####.....................................",
    ".......................................#####oo########o#o#o#o#o#o#o#o###############.......................................",
    ".........................................#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................................",
    "............................................########ooo#ooo#ooo#ooo#o##########............................................",
    "................................................###########################................................................",
    ".......................................................#############......................................................."
  ] };

  const noodles = { x: 15, y: 34, rows: [
    "...........................##################..........................................",
    ".......................###########################..##########.........................",
    "....................#######oooooooooooooooooo####################......................",
    "..................#####ooooooooooooooooooooo########oooooooooo#####....................",
    "................####ooooooo#########ooooo######oooooooooooooooooo####..................",
    "..............####oooooo####################ooooooooooooooooooooooo###.................",
    ".............###oooooo#####ooooooooo#####ooooooooooooooooooooooooooo######.............",
    "...........####ooooo####oooooooooooo####ooooooooooooooooooooooooooooo########..........",
    "..........###o########ooooooooooooo###ooooooooo#ooo###########o#oooooo###o#####........",
    ".........############oooooooooooo####oooooooooo##################oooooo###ooo###.......",
    "........######ooo###ooooooo#o#o####oooooo#o#############o#o#######o#oooo##oooo####.....",
    ".......#####oooo###ooooooooo######oooooooo###################ooo###oooooo##ooooo###....",
    ".......###ooooo###ooooo#o########oooooo#####################ooooo###ooooo##oooooo###...",
    ".....####oooooo##oooooo#########oooooo#########oooooooo###o#####oo##oooooo##oooooo##...",
    "....###ooooooo##oooooo###ooo###oooo#o#######oooooooooooo#############ooooo##o#ooooo##..",
    "...###oooooooo##ooooo###oooo##oooooo######ooooooooooooooo###oooo#####oooooo###oooo##...",
    "..###oooooo####oooo#o####oo##oooooo#####oooooooooooooooooo############o#ooo#####o###...",
    ".###ooooooo####ooooo##.###o##ooooo####ooooooooooooooooooooo###########ooooo##########..",
    ".##oooo#o######oo#oo##..####ooo#oo###oooooooo#o#######o#oooo##oooooo##ooooo######oo###.",
    "##oooooo####o##ooooo##....##ooooo###oooooooo###########ooooo##oooooo##ooooo##oo####o##.",
    ".##ooo####ooo##ooooo###..##oooo####ooooooo#####oooooo###ooooo##ooooo##ooooo##oooo###o##",
    ".###o####oooo##ooooo#######ooooo##oooooo#####ooooooooo##ooooo##ooooo##ooooo##ooooo####.",
    "..######ooooo##oo#oo##o####oo#oo##ooo#o#######o#oooooo##ooooo###o#o###ooooo##oooooo###.",
    "....###oooooo##ooooo##oo##ooooo##ooooo####o####oooo#####ooooo#########ooooo##ooooooo##.",
    "....##ooooo#o##ooooo##oo##ooooo###ooo####ooo###########oooooo#########ooooo###o#ooo##..",
    ".....##oooo#####ooo##ooo##ooooo####o####ooooooo####ooooooooo###oooo###ooooo#####oo###..",
    ".....###o####.########ooo##ooo##########ooooooooooooooooo#o###ooooo##ooooo##..######...",
    "......#####....#######ooo###o###oo##ooo##ooooooooooooooooo###ooooo##oooooo##....##.....",
    "........#........#..####oo#####oooooooo###o#ooooooooooo#o###oooooo###oo#o##............",
    "......................###ooo#ooooooooooo###oooooooooooo####oooooo#####oo###............",
    ".......................#####o#ooooooooooo#####o#o#o######oooo#o####.######.............",
    ".........................####oooooooooooo##############oooooo####.....##...............",
    "...........................######oo#########..######ooo#oo#####........................",
    ".............................############......##############..........................",
    ".................................###.............#########............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 12, 1, 1);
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,phase=t*PI/27;
    paint(porcelain);
    paint(noodles,0,0,(x,y,c)=>dot(x+R(2.85*sin(phase+.237*(y-60))),y+R(2*cos(phase)),c));
    for(let k=0;k<3;k++){
      const beat=(t+8*k)%27;
      for(let j=0;j<=18;j++){
        const v=2*beat-j;
        if(v<0||v>24)continue;
        const x=35+25*k+R(3.5*cos(.27*v-phase*2+k)),y=34-v;
        for(let i=-2;i<=2;i++)dot(x+i,y,shade(x+i,y,i===-2&&j>4?9:i===2?3:0));
      }
    }
    return canvas;
  };
})();
return udon_mono;
},
function(){
const tonkatsu_mono = (() => {
  // とんかつ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const butt = { x: 1, y: 34, rows: [
    ".....................######..............",
    "...................############..........",
    ".................###############.........",
    "...............##################........",
    ".............#######o#o#o#o#o#####.......",
    "...........########ooo#ooo#ooo#####......",
    "..........######o#o#o#o#o#o#o#o####......",
    ".........#####oo#ooo#ooo#ooo#ooo####.....",
    "........####o#o#o#o#o#o#o#o#o#o#o####....",
    ".......####ooo#ooo#ooo#ooo#ooo#ooo####...",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".....####ooo#ooo#ooo#o#o#ooo#ooo#oo####..",
    "....####o#o#o#o#o#o#o###o#o#o#o#o#o#####.",
    "...####ooo#oooo##o#oo##ooooooo#ooo#oo####",
    "...###o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o####",
    "..####oo#ooo#ooo###o#ooo#ooo#ooo#ooo#####",
    "..####o#o#o#o#o#o###ooo#o#o#o#o#o#o#o###.",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "####oo#ooo#ooo#ooo#ooo#ooooooo#ooo#####..",
    "####o#o#o#o#o#ooooooo#o#ooo#o#o#o#o####..",
    ".####ooo#ooo#ooooooooooo#ooo#ooo#oo###...",
    ".###o#o#o#o#oooo##ooo#o#o#o#o#o#o#o###...",
    ".###oo#ooo#ooo##oo##oo#ooo#ooo#ooo####...",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###....",
    "####o#o#o#o#o#o#o#o###o#o#o#o#o#o####....",
    "####oo#ooo#ooo#ooo##oo#ooo#ooo#oo####....",
    "####o#o#o#o#o#ooooo#ooo#o#o#o#o#o###.....",
    "###o#ooo#ooooooooooo#ooo#ooo#ooo####.....",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#####.....",
    "#####o#o#ooooo#o###o#o#o#o#o#o#o####.....",
    "####o#o#o#ooo#o#o#o#o#o#o#o#o#o####......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o###o#o#o#o#o#o#o####......",
    "#####o#oo##o#o###o#ooo#o#o#o#o####.......",
    ".###o#o#oo##o#o#ooo#o#o#o#o#o#o###.......",
    ".####o#o#o###o#o#o#o#o#o#o#o#o####.......",
    ".###o#o#o#o###ooo#o#o#o#o#o#o####........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".####o#o#o#o#o#o#ooo#o#o#o#o#####........",
    ".###o###o#o#o#o#o###o###o###o###.........",
    ".####o#o#o#ooo#o#o#o#o#o#o#o####.........",
    "..##############################.........",
    "...####o#o###o###o#o#o#o#o#o###..........",
    "...#####o#######o###o###o######..........",
    "....###o#o#o#o#o#o#o#o#o#o#####..........",
    ".....##########################..........",
    "......#####o#o#o#o#o#o#o#o####...........",
    ".......#####o###o###o###o#####...........",
    "........#####o#o#o#o#########............",
    ".........###################.............",
    "...........################..............",
    "............############.................",
    ".............#####......................."
  ] };

  const thick = { x: 14, y: 24, rows: [
    "............................####..........",
    "........................#########.........",
    ".....................##############.......",
    "....................#################.....",
    "...................########o#o#o######....",
    "..................###ooooooooooooo#####...",
    ".................####o#o#o#o#o#o#o#o####..",
    "................####ooooooooooooooooo####.",
    "...............####o#o#o#o#o#o#o#o#o#o###.",
    "...............###oooooooooooooooooooo###.",
    "..............###o#o#o#o#o#o#o#o###o#o###.",
    ".............###ooooooooooooooooo#oooo###.",
    "............###o#o#o#o#o#ooo#o#o#o#ooo####",
    "............####ooo#ooo#ooooooo#oooooo####",
    "...........####o#o#o#o#ooooooooo#o#o#o####",
    "...........###ooo#ooo#oooo##ooooo#ooo#####",
    "...........####o#o#o#o#o###o###o#o#o#o####",
    "..........####o#ooo#ooo#ooo#ooo#ooo#oo####",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".........#####ooo#ooo#ooo#ooo##oo#ooo####.",
    ".........####o#o#o#o#o#o#ooo###o#o#o#o###.",
    ".........###ooo#ooo#ooo#ooooooooooo#o####.",
    "........#####o#o#o#o#ooooooo#o#o#o#o#####.",
    "........####o#ooo#ooooooooo#o#ooo#ooo####.",
    "........###o#o#o#o#ooooo#o###o#o#o#o####..",
    ".......#####ooo#ooo#ooo#ooo#ooo#ooo#o###..",
    ".......####o#o#o#o#o#o#o#o###o#o#o#o####..",
    ".......###ooo#ooo#oo##ooo#o#o#ooo#oo####..",
    "......#####o#o#o#o#o###o#o#o#o#o#o#o####..",
    "......###oo#ooo#ooooo###ooo#ooo#ooo####...",
    "......###o#o#o#o#o#oo####ooo#o#o#o#o###...",
    "......####ooo#ooo#oooo###oooo#ooo#o####...",
    "......###o#o#o#o#o#o#o###ooo#o#o#o#####...",
    ".....####oo#ooo#ooo#ooo#ooo#ooo#ooo###....",
    ".....####o#o#o#o#o#o#o###o#o#o#o#o####....",
    ".....#####ooo#ooo#ooo#o#o#ooo#ooo#o###....",
    ".....####o#o#o#ooo#o#o#o#o#o#o#o#o####....",
    ".....###ooo#ooooooooooo#ooo#ooo#oo####....",
    "....###o#o#o#ooooooooo#o#o#o#o#o#o###.....",
    "...###ooo#oooooo##ooo#ooo#ooo#ooo####.....",
    "..###o#o#o#o#o###o###o#o#o#o#o#o#####.....",
    "..###oo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".#####o#o#o#o#o#o#o#o#o###o#o#o#o###......",
    ".####o#o#o#o#o#o#o#ooo###o#ooo#o####......",
    ".###o#o#o#o#o#o#o#ooooo#ooo#o#o#####......",
    ".####o#o#o#o#o#ooooooo#o#o#o#o#o####......",
    ".###o#o#o#o#o#ooooooo#o#o#o#o#o#####......",
    "#####o#o#o#o#ooooo#o###o#o#o#o#o###.......",
    "####o#o#o#o#o#ooo#o#o#o#o#o#o#o####.......",
    "###o#o#o#o#o#o#o#o#o###o#o#o#o#####.......",
    "####o#o#o#o#o###o#o#o#o#o#o#o#o####.......",
    "#####o#o#o#o#o###o#o#o#ooo#o#o#####.......",
    "####o#o#o#o#ooo###o#o#ooo#o#o#o###........",
    "#######o###o##o####oo##o###o######........",
    "####o#o#o#o#o#oo###oooo#o#o#o#####........",
    "####################o#############........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".######o###o###o###o###o###o#####.........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".############o#########o#########.........",
    ".###o#o#o#o#o#o#o#o#ooo#o#o#o####.........",
    ".######o###o###o#o#o###o###o####..........",
    "..####o#o#o#o###o#o#o###o#o#o###..........",
    "...#############################..........",
    "....####o#o#o#o#o###o#o#o#o####...........",
    ".....######o###o###o###o######............",
    "......####o#o#o#o#o#o#o######.............",
    ".......#####################..............",
    "........##################................",
    ".........################.................",
    "..........#############...................",
    "...............#######...................."
  ] };

  const center = { x: 32, y: 20, rows: [
    "........................######................",
    "......................##############..........",
    "....................#################.........",
    "...................###################........",
    "..................#####o#o#o#o#o#o######......",
    ".................####ooooooooooooooo#####.....",
    "................###o#o#o#o#o#o#o#o#o######....",
    "................###oooooooooooooooooooo####...",
    "...............####o#o#o#o#o#o#o#o#o#o#o####..",
    "...............###oooooooooooooooo#oooooo###..",
    "...............####o#o#o#o#o#o#o#o#o#o#o####..",
    "..............####ooooooooooooooo#ooooooo###..",
    "..............###o#o#o#o#o#ooooo#o#o#o#o####..",
    ".............###ooooooooooooooooooooooooo####.",
    "............###o#o#o#o#o#ooooo###o#o#o#o#####.",
    "...........###oooooooooooooooo###oooooooo####.",
    "...........####o#o#o#o#o#ooo#o###o#o#o#o#####.",
    "..........####ooo#ooo#ooo#ooo##oo#ooo#ooo####.",
    "..........###o#o#o#o#o###o#o#o#o#o#o#o#o#o###.",
    ".........####oo#ooo#ooo##oo#o#o#ooo#ooo#oo###.",
    ".........####o#o#o#o#ooo###o#o#o#o#o#o#o#o###.",
    ".........###o#ooo#ooo#oo###oooooo#ooo#ooo####.",
    ".........####o#o#o#o#o#oo###oooo#o#o#o#o#o####",
    "........####ooo#ooo#ooo#oo##ooo#ooo#ooo#oo####",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "........###oo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#####",
    ".......####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####",
    ".......###o#ooo#ooo#ooo#oo##ooooooo#ooo#oo####",
    "......#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o####",
    "......####ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#####",
    "......###o#o#o#o#ooo##oo#o#o#o#o#o#o#o#o#o###.",
    ".....####oo#ooo#oo##oo##ooo#ooo#ooo#ooo#oo###.",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".....###o#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo####.",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "....####ooo#ooo#ooo#ooooooo#ooooooo#ooo#o###..",
    "....###o#o#o#o#o#o#o#ooooo#o#ooo#o#o#o#o####..",
    "....###oo#ooo#ooo#ooooooo#ooo#ooo#ooo#oo####..",
    "....###o#o#o#o#o#o#ooooo###o#o#o#o#o#o#o###...",
    "....####ooo#ooo#ooooooo#####ooo#ooo#ooo####...",
    "....###o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o###...",
    "....###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####...",
    "....###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####...",
    "...#####ooo#ooo#oo##ooo##oo#ooo#ooo#ooo###....",
    "...####o#o#o#o#o#oo##o#o#ooo#o#o#o#o#o####....",
    "..####ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#####....",
    "..###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o####....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####.....",
    ".###o#o#o#o#o#ooo#o###o#ooo#o#o#o#o#o####.....",
    ".####o#o#o#o#ooooo#o#ooo#o#o#o#o#o#o####......",
    ".###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###......",
    "#####o#o#o#ooo##oo#o#o#o#o#o#o#o#o#o####......",
    "####o#o#o#o###o###o#o#o#o#o#o#o#o#o#####......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####.......",
    "#####o###o###o###o###o###o###o###o#####.......",
    "####o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o####.......",
    "############oooo###o##################........",
    "####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###........",
    "#####o###ooooo###o###o###o###o###o####........",
    "####o#o#ooooo#####o#o#o#o#o#o#o#o####.........",
    "#########oo#########################..........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".####o###o###o###o###o###o###o####............",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".############o#########o########..............",
    ".###o#o#o#o#o#ooo#ooo#o#o#o####...............",
    ".####o###o###o###o###o###o####................",
    ".#####o#o#o#o###o#o#o###o####.................",
    "..##########################..................",
    "...#####o#o#o#o#o###o#o####...................",
    "....#####o###o###o###o####....................",
    ".....###o#o#o#o#o#o#o####.....................",
    "......#################.......................",
    ".......###############........................",
    "........#############.........................",
    "...........#########..........................",
    "................###..........................."
  ] };

  const slice = { x: 50, y: 22, rows: [
    "..........................###................",
    ".......................#########.............",
    ".....................#############...........",
    "...................################..........",
    "..................#######o#o#o######.........",
    ".................#####ooooooooooo####........",
    "................###o#o#o#o#o#o#o#o####.......",
    "................###oooooooooooooooo####......",
    "...............####o#o#o#o#o#o#o#o#o###......",
    "...............###oooooooooooooooooo####.....",
    "..............#####o#o#o#o#o#o#o#o#o#####....",
    "..............###oooooooo#oooooo#ooooo####...",
    ".............####o#o#o#oo##o#o###o#o#o####...",
    "............###ooooooooooo##ooooooooooo####..",
    "...........####o#o#o#o#o#o###o#o#o#o#o#o####.",
    "...........###o#ooo#ooo#ooo###ooooo#ooo#o####",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..........####ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..........###oo#ooo#ooo#ooo##oo#ooo#ooo#o####",
    "..........###o#o#o#o#ooo#o###o#o#o#o#o#o#####",
    "..........####ooo#ooooooo#ooooooo#ooo#ooo###.",
    ".........####o#o#o#ooooooo#o#o#o#o#o#o#o####.",
    ".........####oo#ooooo##oooo#ooo#ooo#ooo#o###.",
    ".........####o#o#o###o###o#o#o#o#o#o#o#o####.",
    ".........###o#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "........#####o#o#o#o#o#o#o#o###o#o#o#o#o####.",
    "........####ooo#ooo#ooo#ooo#o#o#ooo#ooo#####.",
    "........#####o#o#o#o#o#ooo#o#o#o#o#o#o#o####.",
    "........###oo#ooo#ooo#ooooooo#ooo#ooo#oo###..",
    "........###o#o#o#o#o#ooooo#o#o#o#o#o#o#o###..",
    ".......#####ooo#ooo#oooooo##ooo#ooo#ooo####..",
    ".......####o#o#o#o#ooooo#####o#o#o#o#o#####..",
    ".......###ooo#ooo#ooooooo##oo#ooo#ooo#o####..",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "......###oo#ooo#ooo#ooo#oo##ooo#ooo#ooo####..",
    ".....####o#o#o#o#oo##o#o###o#ooo#o#o#o#####..",
    "....####o#ooo#ooo#oo##ooo#ooo#ooo#ooo#o###...",
    "...####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####...",
    "...###o#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    "...####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####...",
    "...###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####...",
    "...####o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o###....",
    "...###o#o#o#o#ooooooo#o#ooo#o#o#o#o#o####....",
    "...####o#o#o#ooooooooo#o#o#o#o#o#o#o#o###....",
    "...###o#o#o#oooo##ooo#o#o#o#o#o#o#o#o####....",
    "..#####o#o#o#o###o###o#o#o#o#o#o#o#o#####....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###.....",
    ".####o#o#o#o#o#ooo###o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#ooooo#ooo#o#o#o#o#o#o#####.....",
    "###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###......",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o####......",
    "#######o##oooo#o###o###o###o###o#######......",
    "####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o####......",
    ".#####################################.......",
    ".###o#o#o#o#o#o#o#o###o#o#o#o#o#o#####.......",
    ".######o###oo##o#######o###o###o######.......",
    ".###o#o#o#o#oo##o#o#ooo#o#o#o#o#o#####.......",
    ".############o#####o#################........",
    ".#####o#o#o#o#o###ooo#o#o#o#o#o#o####........",
    "..#####o###o###o###o###o###o###o#####........",
    "..####o#o#o#ooo#o#o#o#ooo#o#o#o#o###.........",
    "..#############o###o#o##############.........",
    "..####o#o#o#o#o#ooo#o#o#o#o#o#o#####.........",
    "...####o###o###o###o###o###o###o####.........",
    "...###o#o#o#o#o###o###o#o#o#o#o####..........",
    "....###############################..........",
    ".....#####o#o#o#o#o#o#o#o#o#######...........",
    "......#####o###o###o#############............",
    ".......#####o#o#o###############.............",
    "........#####################................",
    "..........###############....................",
    "...........#########.........................",
    "............####............................."
  ] };

  const end = { x: 69, y: 29, rows: [
    "........................###..................",
    "....................########.................",
    "..................############...............",
    ".................##############..............",
    "................######ooooo######............",
    "...............###o#o#o#o#o#o#####...........",
    "..............####oooooooooooo#####..........",
    "..............####o#o#o#o#o#o#o#####.........",
    ".............####ooo#ooo#ooo#ooo#####........",
    ".............###o#o#o#o#o#o#o#o######........",
    "............####oo#ooo#ooo#ooo#o#o####.......",
    "............####o#o#o#o#ooo#o#o#o###o#.......",
    "...........####o#ooo#ooooooooooo#oo###.......",
    "...........###o#o#o#o#ooooooooo#o#o####......",
    "...........####ooo#oooooo##ooo#ooo#####......",
    "...........###o#o#o#o#o###o###o#o#o#####.....",
    "...........###oo#ooo#ooo#ooo#ooo#ooo#####....",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..........#####ooo#ooo#ooo#ooo#oo##ooo#####..",
    "..........####o#o#o#o#o#o#o#ooo###o#ooo####..",
    ".........####ooo#ooo#ooo#ooooooo#ooo#ooo###..",
    ".........###o#o#o#o#o#o#ooooooo#o#o#o#o#####.",
    "........####oo#ooo#ooo#ooooooo#ooo#ooo#o####.",
    "........####o#o#o#o#o#ooooo#o###o#o#o#o#####.",
    ".......####o#ooo#ooo#ooooooo#o#o#ooo#ooo####.",
    ".......###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###.",
    ".......####ooo#ooo#ooo##oo#ooo#ooo#ooo#oo###.",
    ".......###o#o#o#o#o#o#o###o#o#o#ooo#o#o#o####",
    ".......###oo#ooo#ooo#ooo##oo#ooooooo#ooo#####",
    "......####o#o#o#o#o#o#oo####ooo#o#o#o#o#o####",
    "......#####ooo#ooo#ooo#oo###oooooo#ooo#oo####",
    "......####o#o#o#o#o#o#o#o###ooo#o#o#o#o#o####",
    "......###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".....#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####",
    ".....###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    "....####o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o###.",
    "....###o#ooo#ooo#ooooooo#ooooooo#ooo#ooo####.",
    "...#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o#oooo##ooo#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o###o###o#o#o#o#o#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####...",
    ".#####o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#####...",
    ".####o#o#o#o#o#o#ooooo#ooo#o#o#o#o#o#o###....",
    ".###o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o####....",
    ".####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o####.....",
    ".###o#o#o#o#ooooo#o###o#o#o#o#o#o#o####......",
    "#####o#o#o#o#ooo#o#o#o#o#o#o#o#o######.......",
    "####o###o###o###o###o###o###o###o####........",
    "#####o#o#o#o#o#ooo#o#o#o#ooo#o#o####.........",
    "##################o###o#o###########.........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "####o###o###o#######o#######o#####...........",
    ".####o#o#o#o#o#o#o###o###o#o#####............",
    ".###############################.............",
    ".####o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..######o###o###o###o###o#####...............",
    "...####o#o#o#o#o#o#o#o######.................",
    "....#######################..................",
    ".....#####################...................",
    ".......#################.....................",
    "........###############......................",
    ".........#############......................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 19, 1, 1);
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  function stroke(x, y, X, Y, r = 0, color = '#') {
    const len = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))));
    for (let n = 0; n <= len; n++) disk(x + (X - x) * n / len, y + (Y - y) * n / len, r, color);
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,split=.36+.64*pulse(t,5,20,26,44);
    paint(butt);
    paint(thick);
    paint(center);
    paint(slice);
    for(let y=38;y<=85;y++){
      const x=R(79-(y-60)*.23),w=R((11-abs(y-60)*.31)*split);
      stroke(x,y,x+w+2,y,0);
      if(y>40&&y<83)for(let j=0;j<w+1;j++){
        dot(x+j,y,shade(x+j,y,y<69?0:3));
      }
    }
    paint(end,R(11*split),R(6.5*split));
    return canvas;
  };
})();
return tonkatsu_mono;
},
function(){
const meatball_mono = (() => {
  // ミートボール　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const meat = { x: 4, y: 10, rows: [
    ".............................................................######...............................................",
    "...........................................###########################............................................",
    "........................................#################################.........................................",
    "......................................######################################......................................",
    "....................................##########################################....................................",
    "...................................##########+++++++++++++++++++++++#############.................................",
    "..................................########+++++++++++++++++++++++++++++############...............................",
    ".............................###########++++++++++++++++++++++++++++++++++###########.............................",
    "...........................###########+++++++++++++++++++++++++++++++++++++++#########............................",
    "..........................###########+++++++++++++++++++++++++++++++++++++++++++#######...........................",
    ".........................###########++++++++++++++++++++++++++++++++++++++++++++++######..........................",
    "........................#####++++++++++++++++++++++++++++++++++++++++++++++++++++++######.........................",
    ".......................#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........................",
    ".....................######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......................",
    "....................######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.....................",
    "..................#######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######....................",
    ".................#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#########..................",
    "................#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.................",
    "...............######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######................",
    "..............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...............",
    ".............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..............",
    "............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..............",
    "...........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.............",
    "...........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............",
    "..........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...........",
    ".........#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...........",
    ".........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..........",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####..........",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.........",
    ".......#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    ".......####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    "......#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    "......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    "......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    "......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......",
    ".....#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.......",
    ".....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####......",
    ".....#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    ".....####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######....",
    ".....####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "....#####++o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "....#####+ooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "....####+o#o#o#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "....####ooo++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "...####ooo#+++#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "...#########+++##o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "...#####+#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#o+++++++#####..",
    "...####+++#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooooo+++++#####..",
    "...####++++#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooo#o#++++#####..",
    "..#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo++oooo+++#####..",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooo++++###++#####..",
    "..####++++++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo###++####++#####..",
    "..####+++++++o#o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##########+++####..",
    ".#####++++++oooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooooo++########++++####..",
    ".#####++++++###++o#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooo#o#+++####++++++#####.",
    ".####+++++++###+++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#oooooo++++++++++++#####.",
    ".####+++++++####++#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###++o#o+++++++++++++####.",
    "#####++++++++####+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###+++ooo++++++++++++####.",
    "####++++++++++#####o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####++#o#++++++++++++#####",
    "#####++++++++++#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####+ooo++++++++++++#####",
    ".####+++++++++++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####o+++++++++++++#####",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++++++++++++#####",
    "..####+++++++++++++++++o#++++++++++++++++++++++++++++++++++++++++o#+++++++++++++++++++++++++###++++++++++++++####.",
    "..#####++++++++++++++oooooo++++++++++++++++++++++++++++++++++++oooooo++++++++++++++++++++++++++ooo++++++++++#####.",
    "...####+++++++++++++#o#o#o#o++++++++++++++++++++++++++++++++++#ooooo#o++++++++++++++++++++++++#o#o#o++++++++#####.",
    "...#####+++++++++++oooo++oo#o++++++++++++++++++++++++++++++++oooo++oooo+++++++++++++++++++++++ooooooo+++++++####..",
    "....####+++++++++++ooo++++###+++++#o#o#+++++++++++++++++++++++###+++#o#++++++++++++++++++++++o#o++#o#o+++++#####..",
    "....####+++++++++++oo##+#####++++ooooooo++++++++++++++++++++++####++ooo+++++++++++++++++++++oooo++++o#o++++#####..",
    "....####++++++++++#o########++++++#ooooo#++++++++++++++++++++++########o+++++++++++o#+++++++#o###++####++++####...",
    "....####+++++++++++o+######++++++###++ooo+++++++++++++++++++++++#######++++++++++oooooo++++++##########+++#####...",
    "...#####++++++++++++++###++++++++###+++o#o+++++++++++++++++++++++#####++++++++++#ooo#o#o++++++########++++####....",
    "...#####+++++++++++++++++++++++++####++ooo+++++++++++++++++++++++++++++++++++++oooo++oooo+++++++####+++++#####....",
    "...####++++++o#o++++++++++++++++++####+o#o+++++++++++++++++++++++++++++++++++++oo##+++#o#+++++++++++++++#####.....",
    "...#####++ooooooo++++++++++++++++++#####o++++++oo+++++++++++++++++++++++++++++++####+++o#o+++++++++++++######.....",
    "....####+ooooooo#o++++++++++++++++++#####+++#o#o#o#++++++++++++++++++++++++++++++#########++++++++++++######......",
    "....####++o#oo+oooo++++++++++++++++++###+++oooooooo#++++++++++++++++++++++++++++++#######++++++++++++######.......",
    "....#####+###+++#o#++++++++++++++++++++++++o#o#++o###++++++++++++++++++++++++++++++#####++++++++++++######........",
    ".....####+####++ooo++++++++++++++++++++++++ooo++++###++++++++++++++++++++++++++++++++++++++++++++++######.........",
    ".....####++########+++++++++++++#o+++++++++ooo++#####++++++++++++++++++++++++++++++++++++++++++++++#####..........",
    ".....#####++#######+++++++++++oooooo+++++++oo#######+++++++++++++++++++++++++++++++++++++++++++++++#####..........",
    "......####+++#####+++++++++++o#o#o#o#+++++++#######++++++++++++++++++++++++++++++++++++++++++++++++#####..........",
    "......####++++++++++++++++++oooooooo#o+++++++####+++++++++++++++++++oooo+++++++++++++++++++++++++++#####..........",
    ".......#####++++++++++++++++#oo++++###+++++++++++++++++++++++++++++o#o#o#++++++++++++++++++++++++++####...........",
    ".......######+++++++++++++++oo##+#####+++++++++++++++++++++++++++++oooooooo+++++++++++++++++++++++#####...........",
    "........#######++++++++++++oo########++++++++++o#+++++++++++++++++#ooo++#o#o++++++#o+++++++++++++#####............",
    ".........#######++++++++++++o+######+++++++++oooooo+++++++++++++++ooo++++o#o++++oooooo+++++++++++#####............",
    "...........######++++++++++++++###++++++++++#o#o#o#o+++++++++++++ooo##+#####+++ooooo#o#+++++++++#####.............",
    "............######+++++++++++++++++++++++++oooooooo#o+++++++++++++#########+++oooo++oooo+++++++######.............",
    ".............#####+++++++++o#o+++++++++++++ooo++++###++++++++++++++#######+++++###+++o#o+++++#######..............",
    "..............#####+++++++ooooo++++++++++++oo##+#####++++++++++++++++###+++++++####++ooo+++########...............",
    "...............#####++++#ooo#o#o++++++++++#o########++++++++++++++++++++++++++++#######o##########................",
    "...............######++ooooo+oooo++++++++++o+######+++++++ooo++++++++++++++++++++###############..................",
    "................#####+++###+++#o#+++++++++++++###++++++o#o#o#o++++++++++++++++++++#############...................",
    ".................#####++####++ooo+++++++++++++++++++++ooooooooo+++++++++++++++++++++#########.....................",
    ".................######++########o+++++++++++++++++++++o#o#+#o#o+++++++++++##++++++########.......................",
    "..................#######+########++##+++++++++++++++++###+++ooo++++++++######++++######..........................",
    "....................######+######++######++++++++++++++####++o#o+++##########++++######...........................",
    ".....................#######++++++++#########+++++++++++###################+++++######............................",
    "......................#########++++++###################################+++++++######.............................",
    ".......................#############++++############################+++++++++#######..............................",
    ".........................################++++##################++++###############................................",
    "...........................###############++++++++++++++++++++++++###############.................................",
    ".............................##############++++++++++++++++++++++###############..................................",
    "................................##############################################....................................",
    ".......................................##################################.........................................",
    ".........................................###########################..............................................",
    "..........................................#########################...............................................",
    "............................................#####################................................................."
  ] };

  const sauce = { x: 14, y: 17, rows: [
    ".............................................############.....................................",
    "..............................##############################..................................",
    "..........................######################+++++##########...............................",
    "........................########+++++++++++++++++++++++++++######.............................",
    "......................######++++++++++++++++++++++++++++++++++#####...........................",
    "....................#####+++++++++++++++++++#o#o#o#+++++++++++++#####.........................",
    "...................####++++++++++++++#o#o#o#o#o#o#o#o#o#o+++++++++####........................",
    ".................####+++++++++++++#o#o#o#o#o#o#o#o#o#o#o#o#o++++++++####......................",
    "................###++++++++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++++####.....................",
    "..............####++++++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#++++++####...................",
    ".............####+++++++++o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o+++++####..................",
    "............###+++++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++###.................",
    "...........###+++++++++#ooooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++###................",
    "..........###++++++++ooooooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++###...............",
    ".........###++++++++ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++###..............",
    "........###+++++++oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++###.............",
    ".......###+++++++oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++###............",
    ".......###++++++oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++###...........",
    "......###++++++oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++###..........",
    "......##++++++oooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++###.........",
    ".....###+++++oooooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++##.........",
    "....###+++++oooooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#++++###........",
    "....##++++++ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#++++###.......",
    "...###+++++ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++++++++++o#o#o#o#o#o+++++##.......",
    "...##+++++ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++++++++++++++++++++++++#o#o#o#o++++###......",
    "..###++++ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++++++++++++++++++++++++o#o#o#+++++##......",
    "..###++++#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++#o#o#++++###.....",
    "..##++++#o#ooo#o#o#o#o#o#o#o#o#o#o#o#++++++++++++++++++++++++++++++++++++++++++o#o+++++##.....",
    ".###++++o#o#o#o#o#o#o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++#o++++###....",
    ".##++++o#o#o#o#o#o#o#o#o#o#o#o++++++++++++++++++++++++++++++++++++++++++++++++++++#++++###....",
    "###+++o#o#o#o#o#o#o#o#o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###...",
    "###+++++++++#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###...",
    "##+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##...",
    "##+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###..",
    "##+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###..",
    "##++++++++++#o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++++++++++++##..",
    "###++++++++ooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo+++++++++++##..",
    "###+++++++#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#o++++++++++###.",
    ".###+++++++oo++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooo+++++++++###.",
    ".###+++++++++++++++o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#o+++++++++##.",
    "..###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooo++++++++##.",
    "...####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#++++++++##.",
    "....####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#oo+++++++###",
    ".....###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#++++++###",
    "......##++++++++++++++++++++++++++++++++++o++++++++++++++++++++++++######++++++++++#oo+++++###",
    "......###++++++++++++++++++++++++++++++++o#o++++++++++++++++++++++########++++++++++#++++++###",
    "......###+++++++++++++++++++++###++++++++ooo++++++++++++++++++++#####..####++++++++++++++++###",
    "......###+++++++++++++++++++#######++++++o#o+++++++++++++++++++####......###+++++++++++++++###",
    ".......##+++++++++++++++++#########++++++ooo++++++++++++++++++###........###+++++++++++++++###",
    ".......###+++++++++++++++####....###+++++o#o+++++++++++++++++###..........##+++++++++++++++###",
    "........##++++++++++++++###.......##+++++ooo+++++++++++++++++##............##++++++++++++++##.",
    "........###+++++++++++++##........##+++++o#o++++++++++++++++###............###+++++++++++++##.",
    ".........###++++++++++###.........###++++ooo++++++++++++++++##..............##++++++++++++###.",
    "..........###++++++++###..........###++++o#o+++++++++++++++###...............##+++++++++++##..",
    "...........####++++####...........###++++oooo++++++++++++++##................###+++++++++###..",
    "............##########.............##+++++#o#+++++++++++++###.................###+++++++###...",
    "..............######...............###++++oooo++oo++++++++###..................####++++###....",
    "...................................###+++++o#o#o#o#+++++++##....................#########.....",
    "....................................###+++++oooooo+++++++###......................######......",
    ".....................................##++++++o#o#++++++++##...................................",
    "......................................##++++++++++++++++###...................................",
    ".......................................##++++++++++++++###....................................",
    "........................................###+++++++++++###.....................................",
    ".........................................####+++++++####......................................",
    "..........................................#############.......................................",
    "...........................................###########........................................",
    "..............................................#####..........................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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

  function resize(part, cx, cy, sx, sy, effect) {
    const w=Math.round(part.rows[0].length*sx), h=Math.round(part.rows.length*sy);
    const left=cx+Math.round((part.x-cx)*sx), top=cy+Math.round((part.y-cy)*sy);
    for(let j=0;j<h;j++){
      const v=Math.floor((j+.5)*part.rows.length/h), row=part.rows[v];
      for(let i=0;i<w;i++){
        const u=Math.floor((i+.5)*row.length/w);
        if(row[u]!=='.') effect(part.x+u,part.y+v,row[u],left+i,top+j);
      }
    }
  }

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,hop=R(9*pulse(t,6,13,14,20)),squash=pulse(t,15,22,23,29);
    const run=pulse(t,11,24,27,40);
    resize(meat,60,108,1+.06*squash,1-.12*squash,(x,y,c,X,Y)=>{
      const n=x<34&&y<95?7:y>100||x>90?13:10;
      dot(X,Y-hop,c==='+'?shade(X,Y,n):c);
    });
    resize(sauce,60,18,1,1+.13*run-.11*squash,(x,y,c,X,Y)=>{
      const n=y<51?10:y<62?12:14;
      dot(X,Y+R(9*squash)-hop,c==='+'?shade(X,Y,n):c);
    });
    if(run>.22)glint(35+R(run*11),43-hop+R(7*squash),5);
    return canvas;
  };
})();
return meatball_mono;
},
function(){
const rollcake_mono = (() => {
  // ロールケーキ　12fps・50コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const cake = { x: 3, y: 2, rows: [
    "...........................................................###################.........................................",
    ".......................................................############################....................................",
    "....................................................##################################.................................",
    ".................................................#######################################...............................",
    "...............................................################++++++++++++################............................",
    "..............................................###########++++++++++++++++++++++++############..........................",
    "............................................#########++++++++#o#o#o#o#o#o#o#o+++++++###########........................",
    "..........................................########++++++oo#ooo#ooooooooooooooo#ooo+++++#########.......................",
    ".........................................########+++o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o++++#########.....................",
    ".......................................########++++ooooooooooooooooooooooooooooooooooooo+++########....................",
    ".....................................########++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++#######...................",
    "....................................########++++oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o+++#######.................",
    "..................................########++++o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o+++#######................",
    ".................................#######+++++ooooooooooooooooooooooooooooooo#oooooooooooooooooo+++######...............",
    "...............................########++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#+++######..............",
    ".............................########+++++#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo+++######.............",
    "............................#######+++##########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#+++######............",
    "..........................########+###############################oooooooooooooooooooooooooooooooooo++#####............",
    "........................####################+++++++++++++#############o#o#o#o#o#o#o###o#o#o#o#o#o#o#o++#####...........",
    ".......................################+++++#o#o#o#o#o#o#+++++#########ooo#ooo#ooo#ooo#ooo#ooo#ooooooo++#####..........",
    "......................#############++++###o###o###o###o###o###++++########o#o#o#o###o#o#o#o#o#o#o#o#o#+++#####.........",
    "......................###########+++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++#######oooooooooooooooooooooooooooo++#####.........",
    ".....................#########+++###o###o###o#ooo#ooo#ooo###o###o###+++#######o#o#o#o#o#o#o#o#o#o#o#o#o#++#####........",
    ".....................#######+++o#o#o#o#ooooooooooooooooooooooo#o#o#o#o+++#####+++++++++++++++o#ooo#oooooo++#####.......",
    "....................#######++#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o+++######+++++++++++++++++#o#ooo#o++#####.......",
    "...................######+++#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o++#####+++++++++++++++++++oooooo++#####......",
    ".................######+++##o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o##+++####++++++++++++++++++++o#o#o+#####......",
    "................######+++o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o+++#####++++++#+++++++++++oooo#++#####.....",
    "...............######+++##o#ooo#ooo#o#ooooooooooooooooooooooo#o#o#o#ooo#o#o###++#####+++##+++++++++++++#oo+#+#####.....",
    "..............######++#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#++#####+o#++++++++++++++oooo+++#####....",
    ".............######++###o#ooo#o#o#ooooooooooooooooooooooooooooooo#o#o#ooo#o#o###++#####+++++++++++++++++o#o+++#####....",
    "............######++#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#++#####+++++++++++++++++o+++++####....",
    "............#####++###o#ooo#o#ooooooooooooooooooooooooooooooooooooooo#o#ooo#ooo###++####+++++++++++#+++++++++++#####...",
    "...........#####++#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#++####++++++++o#++++++++++++#####...",
    "..........#####++###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo###++####++++++##++++++++++++++####...",
    ".........#####++#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#++####+++++++++++++++++++++#####..",
    "........#####++###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###++####++++++++++++++++++++#####..",
    "........####+++o#oooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooo#o#++###++++++++++++++++++++#####..",
    ".......#####++##o#ooo#oooooooooooooooo##############ooooooooooooooooooooooooo#o#o#o#o##++####++++++++++++++++++++####..",
    ".......####++o#oooooooooooooooooooo########++++########ooooooooooooooooooooooooooooooo#o++###++++++++++++++++++++####..",
    "......####+++#o#ooo#ooooooooooooo#####++++o#oo++++++#####oooooooooooooooooooooo#o#o#o#o##++###+++++++++++++++++++#####.",
    ".....#####++#o#oooooooooooooooo#####+oooooooooooooo+++#####ooooooooooooooooooooooooooo#o#++####++++++++++++++++++#####.",
    ".....####++#o#ooo#o#oooooooooo####+oo#ooo#ooo#ooo#ooo+++####ooooooooooooooooooo#o#o#o#o#o#++###++++++++++++++++++#####.",
    "....#####++o#oooooooooooooooo###+oooooooooo+++ooooooooo+++###ooooooooooooooooooooooo#######+####++++++++++++++++++####.",
    "....####++o###o#o#ooooooooo####+ooo#oo++++++++++++o#ooo#+++###ooooooooooooooooooo#o####+####+###++++++++++++++++++####.",
    "....####++#ooooooooooooooo####+ooooo+++++++++++++++++oooo+++###ooooooooooooooooooo###+o+++######++++++++++++++++++####.",
    "...####++###o#o#ooooooooo###+#ooo#++++++++++++++++++++ooo#+++###oooooooooooooooooo##+#oo+++##+###+++++++++++++++++#####",
    "...####++o#ooooooooooooo###+oooo++++++++++++++++++++++++ooo+++###ooooooooooooooooo###ooo+++######+++++++++++++++++#####",
    "...####++#o#o#o#oooooooo##+#ooo+++++++++++++###++++++++++oo#+++###ooooooooooooooo#####o#o+++#####+++++++++++++++++#####",
    "..####++#o#oooooooooooo###+ooo+++++++++############++++++oooo+++##ooooooooooooooo##+#+ooo+++##+###++++++++++++++++#####",
    "..####++o#o#o#oooooooo###+ooo++++++++#######ooo######+++++ooo+++###ooooooooooooooo##++ooo++++#####+++++++++++#++++#####",
    "..####++#oooooooooooo###+ooo+++++++#####ooooooooooo####+++oooo+++##ooooooooooooooo##++ooo++++#####+++++++++o#+++++#####",
    ".####++###o#o#ooooooo##+ooo#++++++####oooooooooooooo####+++#oo+++###oooooooooooooo##++o#o++++##+###+++++++##++++++#####",
    ".####++o#ooooooooooo###+ooo++++++###oooooooooooooooooo##+++oooo+++##oooooooooooooo##++ooo++++##+###+++++++++++++++#####",
    ".####++#o#o#o#oooooo##+oo#o+++++###ooooooooooooooooooo###+++o#o+++##oooooooooooooo##+++oo#+++##+###+++++++++++++++#####",
    ".####++o#oooooooooo###+ooo+++++###ooooooooooooooooooooo##+++ooo++++##ooooooooooooo##+++ooo+++##+###++++++++++++o++#####",
    ".####++###o#o#ooooo##+o#oo+++++##oooooooooooooooooooooo###++ooo++++##oooooooooooooo##++#oo++++#####+++++++++++###+#####",
    "#####+#o#oooooooooo##+ooo+++++###ooooooooooooooooooooooo##++ooo++++##oooooooooooooo##++ooo++++######+++++++++o#o#o#####",
    "####++##o#o#oooooo##++ooo+++++##oooooooooooooooooooooooo##++o#o++++##oooooooooooooo##++oo#++++##+###+++++++++##########",
    "####++#ooooooooooo##+oooo++++###ooooooooooooooo#oooooooo##++ooo++++##oooooooooooooo##++ooo++++##+###+++++++++o#o#o#####",
    "####++o#o#o#oooooo##+oo#+++++##ooooooooooooo#######ooooo##++ooo++++##oooooooooooooo##+o#o+++++##+###+++++++++##########",
    "####++#oooooooooo##++ooo+++++##oooooooooooo####+####oooo##+ooo+++++##oooooooooooooo##+ooo+++++##+###+++++++++o#o#o####.",
    "####++##o#o#ooooo##++#oo++++##oooooooooooo###+o+++###oo###+oo#+++++##ooooooooooooo##++ooo++++##++###+++++++++#########.",
    "####++#oooooooooo##++ooo++++##oooooooooooo##+ooo+++##o###+oooo++++##oooooooooooooo##++ooo++++##++###+++o++++#o#o#o####.",
    "####++o#o#o#ooooo##++oo#++++##oooooooooooo##+oo#+++#####+oo#o+++++##oooooooooooooo##++o#o++++##++###+##+++++##########.",
    "####++#oooooooooo##++ooo++++##ooooooooooo##+++ooo+++###+oooo++++++##oooooooooooooo##++ooo++++##++####o++++++#o#o######.",
    "####++##o#o#ooooo##++#oo++++##ooooooooooo##+++ooo#o+++ooo#o++++++##ooooooooooooooo##+#ooo++++##++###++++++++#########..",
    "####++#oooooooooo##++ooo++++##oooooooooooo##+++ooooooooooo+++++++##ooooooooooooooo##+ooo+++++##++###++++++++#o#o#####..",
    "####++o#o#o#ooooo##++oo#++++##oooooooooooo##++++ooo#ooo#o+++++++###oooooooooooooo##++oo#+++++##++###+++++++##########..",
    "#####+#o#oooooooo##++ooo++++##oooooooooooo###+++++ooooo++++++++###ooooooooooooooo##++ooo++++###+####+++++++o#o#o#####..",
    ".####++#o#o#o#ooo##++#oo++++##ooooooooooooo##+++++++++++++++++###oooooooooooooooo##+o#o+++++##++###+++++#++#########...",
    ".####++o#oooooooo##++ooo++++##ooooooooooooo###+++++++++++++++###oooooooooooooooo###+ooo+++++##++###+++#o++#o#o#o####...",
    ".####++###o#o#ooo##+++o#o+++##oooooooooooooo###+++++++++++++###ooooooooooooooooo##+#ooo++++###++###++##+++##########...",
    ".####++o#oooooooo##+++ooo+++##ooooooooooooooo####+++++++++####ooooooooooooooooo###+ooo+++++##o++###++++++o#o#o#####....",
    ".####++#o#o#o#oooo##++ooo++++##ooooooooooooooo#####+++++#####oooooooooooooooooo##+ooo#+++++###++###++++++##########....",
    "..####++#ooooooooo##+++ooo+++##ooooooooooooooooo###########ooooooooooooooooooo###+ooo+++++###++###++++++#o#o#o####.....",
    "..####++##o#o#oooo##+++#oo+++###ooooooooooooooooooo#####oooooooooooooooooooooo##+oo#o+++++###++###++++++##########.....",
    "..####++#o#oooooooo##++oooo+++##ooooooooooooooooooooooooooooooooooooooooooooo###+ooo+++++####++###+++++o#o#o#####......",
    "...####++###o#o#ooo##+++o#o+++###ooooooooooooooooooooooooooooooooooooooooooo###+o#oo+++++###++###++++++##########......",
    "...####++o#oooooooo##+++oooo+++##ooooooooooooooooooooooooooooooooooooooooooo##+oooo+++++###o++###+++++#o#o#+####.......",
    "...####++#o#o#o#oooo##+++oo#+++###ooooooooooooooooooooooooooooooooooooooooo###+#oo++++++##o#++###++++###########.......",
    "....####++#ooooooooo##++++ooo+++###ooooooooooooooooooooooooooooooooooooooo###+ooo++++++####++###+++++o#o#o#####........",
    "....####++##o#o#o#oo###+++ooo#+++##oooooooooooooooooooooooooooooooooooooo###+#ooo++++++####++###++++###########........",
    "....#####++o#oooooooo##++++ooo+++####oooooooooooooooooooooooooooooooooo####+oooo++++++###o++####+++o#o#o######.........",
    ".....####++###o#o#o#o###++++ooo+++####oooooooooooooooooooooooooooooooo####+#ooo++++++####+++###+++###########..........",
    ".....#####++#o#ooooooo###++++oooo+++###oooooooooooooooooooooooooooooo###+ooooo++++++###o#++####+++#o#o######...........",
    "......####+++###o#o#ooo##+++++ooo#+++####oooooooooooooooooooooooooo####+o#ooo+++#+++####o++###+++###########...........",
    ".......####++o#oooooooo###+++++oooo+++#####oooooooooooooooooooooo#####+oooo++++o##+####o++###+++#o#o#o#####............",
    ".......#####++o###o#o#oo###+++++ooo#o+++#####oooooooooooooooooo#####+oo#oo++++++#+####o++####++###########.............",
    "........####+++o#oooooooo###+++++oooooo+++#######oooooooooo#######+oooooo++++++++####o+++###++#o#o#o#####..............",
    "........#####++#o#o#o#o#oo###++++++oo#ooo++++##################++#ooo#o+++++++++####o#++####+###########...............",
    ".........#####++#o#oooooooo###++++++o#oooooo+++++##########+++oooooooo++++++++#####o#++####+#o#o#o#####................",
    "..........#####++#o#o#o#o#oo###+++++####ooo#ooo#++++++++++o#ooo#ooo#+++++++++#####o#++####+###########.................",
    "...........#####++#o#oooooooo###+++++o++ooooooooooooooooooooooooo+++++++++++###o#o#++####+#o#o#o#####..................",
    "............#####++#o#o#o#o#o#####+++++++++oo#ooo#ooo#ooo#ooo#++++++++++++####o#o#++####+###########...................",
    "............######++#o#oooooooo####+++++++++++++oooooooooo+++++++++++++++####o#o#++######o#o#o####.....................",
    ".............######++#o###o#o#o#o####++++++++++++++++++++++++++++++++++#######o#++#####++########......................",
    "..............######++#o#ooooooooo#####++++++++++++++++++++++++++++++#####oo#o#++#####++#######........................",
    "...............######++#o###o#o#o#o######+++++++++++++++++++++++++######o###o#++#####+########.........................",
    "................######++#o#o#ooooooooo######+++++++++++++++++++######ooo#o#o+++##############..........................",
    ".................######+++o###o#o#o#o#o#o########++++++++++#######o#o#o###o+++#############............................",
    "...................######+++#o#o#ooooooooooo###################ooooo#o#o#o++#############..............................",
    "....................#######++###o###o#o#o#o#o#o#o###########o#o#o###o###++#############................................",
    ".....................#######+++o#o#o#o#ooooooooooooooooooooooo#o#o#o#o+++############..................................",
    ".......................#######++++o###o###o#o#o#o#o#o#o#o#o###o###o++++############....................................",
    "........................#########+++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++#############......................................",
    "..........................#########++++#o###o###o###o###o###o#++++############.........................................",
    "............................###########+++++#o#o#o#o#o#o#+++++#############............................................",
    "..............................##############+++++++++++++################..............................................",
    "................................######################################.................................................",
    "...................................################################....................................................",
    "......................................##########################.......................................................",
    "...........................................###############.##.........................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 22, 1, 1);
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

  function resize(part, cx, cy, sx, sy, effect) {
    const w=Math.round(part.rows[0].length*sx), h=Math.round(part.rows.length*sy);
    const left=cx+Math.round((part.x-cx)*sx), top=cy+Math.round((part.y-cy)*sy);
    for(let j=0;j<h;j++){
      const v=Math.floor((j+.5)*part.rows.length/h), row=part.rows[v];
      for(let i=0;i<w;i++){
        const u=Math.floor((i+.5)*row.length/w);
        if(row[u]!=='.') effect(part.x+u,part.y+v,row[u],left+i,top+j);
      }
    }
  }

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%50,spring=pulse(t,5,16,17,27)-.27*pulse(t,25,31,33,42);
    resize(cake,52,108,1+.043*spring,1-.104*spring,(x,y,c,X,Y)=>{
      let n=x>97||x>80&&y<29?(y<40?7:y<79?9:12):y<69?5:7;
      dot(X,Y,c==='+'?shade(X,Y,n):c);
    });
    return canvas;
  };
})();
return rollcake_mono;
},
function(){
const daifuku_mono = (() => {
  // 大福　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const mochi = { x: 2, y: 17, rows: [
    "................................................#####################................................................",
    "..........................................#################################..........................................",
    "......................................#########################################......................................",
    "...................................################################################..................................",
    "...............................##########################+++++#######################................................",
    ".............................################++++++++++++++++++++++++++++##############..............................",
    "...........................#############+++++++++++++++++++++++++++++++++++++############............................",
    ".........................###########++++++++++++++++++++++++ooooo++++++++++++++++##########..........................",
    ".......................##########++++++++++++++++ooooooooooooooooooooooo++++++++++++#########........................",
    "......................#########++++++++++++++ooooooooooooooooooooooooooooooo++++++++++#########......................",
    "....................########+++++++++++++ooooooooooooooooooooooooooooooooooooo++++++++++#########....................",
    "...................########++++++++++++oooooooooooooooooooooooooooooooooooooooooo+++++++++########...................",
    "..................#######+++++++++++ooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#######..................",
    "................#######+++++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++#######.................",
    "...............#######+++++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++######................",
    "..............######+++++++++++ooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooo++++++++######...............",
    ".............######++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++######..............",
    "............######++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++######.............",
    "............#####++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#####............",
    "...........#####++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo+++++++++#####...........",
    "..........#####++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo++++++++######..........",
    ".........#####++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo++++++++######.........",
    "........#####++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++#####.........",
    "........#####+++++++++oooooooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#####........",
    ".......#####+++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#####.......",
    ".......####+++++++++oooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#####.......",
    "......#####++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#####......",
    "......####+++++++++ooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++#####......",
    ".....#####++++++++ooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++#####.....",
    ".....####+++++++++oooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++#####.....",
    "....#####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++#####....",
    "....####++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++#####....",
    "...#####++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++####....",
    "...####+++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++#####...",
    "...####++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++++####...",
    "..#####++++++++ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++++#####..",
    "..####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++++#####..",
    "..####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++++++####..",
    ".#####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++++++####..",
    ".#####++++++++oooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oooooooooooooo++++++++++++++#####.",
    ".#####+++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooo+++++++++++++++#####.",
    ".####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo+++++++++++++++#####.",
    ".####++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++++++++####.",
    ".####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++++++++++####.",
    "#####+++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo+++++++++++++++++++####.",
    "#####++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo++++++++++++++++++++#####",
    "#####+++++++++ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++++++++++++#####",
    "#####++++++++++o#ooooooooooooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooooooooo+++++++++++++++++++++++#####",
    "#####+++++++++++ooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooo++++++++++++++++++++++++++#####",
    "#####++++++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++++++++++++++++++++#####",
    "#####+++++++++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++++++++++++++++++++++++#####",
    "####++++++++++++++++oo#o#ooooooooooooooooooooooooooooooooo#oooooooooooooooooo+++++++++++++++++++++++++++++++++++#####",
    "####++++++++++++++++++o#ooooooooooooooooooooooooooooooooooo#ooooooooooooo++++++++++++++++++++++#ooo+++++++++++++#####",
    "####+++++++++++++++++++++ooooooooooooooooooooooooooooooooo#ooooooooooo++++++++++++++++++++++++#o+++++++++++++++++####",
    "#####+++++++++++++++++++++++ooooooooooooooooooooooooooooooooooooooo+++++++++++++++++++++++++++o++++o+++++++++++++####",
    "#####++++++++++++++++++++++++++oooooooooooooooooooooooooooooooo++++++++++++++++++++++++++++++++++ooooo+++++++++++####",
    "#####+++++++++++++++++++++++++++++++oooooooooooooooooooooo+++++++++++++++++++++++++++++++++++++++++o++o++++++++++####",
    "#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#o+++++++++####",
    "#####++++++++++++++++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++++++++++####",
    ".####++++++++++++++++++o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    ".####++++++++#+++++++++++++oooo+++++++++++++++++++++++++++++++++++++++++ooo++++++++++++++++++++++++++++++++++++++####",
    ".#####++++++###+++++++++++++++#o#o#++++++++++++++++++++++++++++++++++++o#++++++++++++++++++++++++++++++++++#++++#####",
    ".#####+++++++#o#o+++++++++++++ooo#ooo++++++++++++++++++++++++++++++++++o+++o+++++++++++++++++++++++++++++#o#o+++#####",
    "..####++++++++####+++++++++++o#++++++++++++++++++++++++++++++++++++++++++ooooo++++++++++++++++++++++++++####++++#####",
    "..#####++++++++#o#o+++++++++oo+++++++++++++++++++++++++++++++++++++++++++++o++o+++++++++++++++++++++++o#o#o+++++####.",
    "...####+++++++++#####+++++++#+++++o++++++++++++++++++++++++++++++++++++++++++o#o++++++++++++++++++++######+++++#####.",
    "...#####+++++++++#o#o#o+++++++++ooooo+++++++++++++++++++++++++++++++++++++++++o++++++++++++++++++#o#o#o#+++++++####..",
    "....####+++++++++++######+++++++++o++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++#####..",
    "....#####++++++++++++#o#o#o#++++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++o#o#o#o#o#++++++++++####...",
    ".....#####++++++++++++#########++++++o++++++++++++++++++++++++++++++++++++++++++++++++############+++++++++++#####...",
    ".....######++++++++++++++#o#o#o#o#o++++++++++++++++++++++++++++++++++++++++++++++#o#o#o#o#o#o#o+++++++++++++#####....",
    "......######++++++++++++++++#############++++++++++++++++++++++++++++++++++################+++++++++++++++++#####....",
    ".......######++++++++++++++++++#o#o#o#o#o#o#o#o#o#++++++++++++++o#o#o#o#o#o#o#o#o#o#o#o++++++++++++++++++++#####.....",
    "........######+++++++++++++++++++++###############################################++++++++++++++++++++++++#####......",
    ".........######+++++++++++++++++++++++++o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++++++++++++++++++++++######.......",
    "..........######++++++++++++++++++++++++++++++++++##############+++++++++++++++++++++++++++++++++++++++######........",
    "...........#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.........",
    "............########++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######..........",
    ".............#########++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########...........",
    "...............#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##########............",
    "................###########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###########..............",
    "..................#############++++++++++++++++++++++++++++++++++++++++++++++++++++++++++############................",
    ".....................##############+++++++++++++++++++++++++++++++++++++++++++++++++###############..................",
    ".......................##################+++++++++++++++++++++++++++++++++++++###################....................",
    "..........................####################################################################.......................",
    "............................###############################################################..........................",
    "................................#######################################################..............................",
    "......................................###########################################....................................",
    "..............................................###########################............................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 18, 1, 1);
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

  function resize(part, cx, cy, sx, sy, effect) {
    const w=Math.round(part.rows[0].length*sx), h=Math.round(part.rows.length*sy);
    const left=cx+Math.round((part.x-cx)*sx), top=cy+Math.round((part.y-cy)*sy);
    for(let j=0;j<h;j++){
      const v=Math.floor((j+.5)*part.rows.length/h), row=part.rows[v];
      for(let i=0;i<w;i++){
        const u=Math.floor((i+.5)*row.length/w);
        if(row[u]!=='.') effect(part.x+u,part.y+v,row[u],left+i,top+j);
      }
    }
  }

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,press=pulse(t,5,18,20,33)-.28*pulse(t,32,38,41,48);
    resize(mochi,60,95,1+.075*press,1-.16*press,(x,y,c,X,Y)=>{
      const d=sqrt((x-51)**2+((y-45)*1.54)**2);
      const n=y>89-(x-60)**2*.007?10:d<45?1:d<54?2:d<62?4:7;
      dot(X,Y,c==='+'?shade(X,Y,n):c);
    });
    return canvas;
  };
})();
return daifuku_mono;
}
]);
