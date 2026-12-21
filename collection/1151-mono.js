window.pixelBatch("1151-mono",[
function(){
const flame_mono = (() => {
  // 炎　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fork = { x: 23, y: 7, rows: [
    "...###.........................................",
    "..########.....................................",
    ".############..................................",
    "###############................................",
    "#####o#o##########.............................",
    ".###################...........................",
    "..###o#o#o#o#o########.........................",
    "..#####################........................",
    "...####o#o#o#o#o#o#######......................",
    "...########################....................",
    "....###o#o#o#o#o#o#o#o######...................",
    "....########o#################.................",
    ".....####o#o#o#o#o#o#o#o#o#####................",
    ".....#######o#o#o###############...............",
    ".....####o#o#o#o#o#o#o#o#o#o#####..............",
    "......########o#o#o###############.............",
    "......#####o#o#o#o#o#o#o#o#o#o#####............",
    ".......#######o#o#o#o###############...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".......########oo#o#o#o###############.........",
    "........###o#o#ooo#o#o#o#o#o#o#o#o#####........",
    "........########ooo#o#o#o###############.......",
    "........#####o#o#ooo#o#o#o#o#o#o#o#o####.......",
    ".........#######o#ooo#o#o#o##############......",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".........#########o#o#o#o#o#o##############....",
    ".........####o#o#o#ooo#o#o#o#o#o#o#o#o#o###....",
    "..........########o#ooo#o#o#o###############...",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..........########o#ooo#o#o#o#o##############..",
    "..........#####o#o#o#ooo#o#o#o#o#o#o#o#o#o###..",
    "..........########o#o#o#o#o#o#o###############.",
    "...........####o#o#o#ooo#o#o#o#o#o#o#o#o#o####.",
    "...........#######o#o#ooo#o#o#o###############.",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...........#######o#o#ooo#o#o#o#o##############",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...........#########o#ooo#o#o#o#o##############",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...........#########o#o#o#o#o#o#o##############",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...........#########o#o#o#o#o#o#o##############",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...........#########o#o#o#o#o#o#o##############",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...........#########o#o#o#o#o#o################",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...........#########o#o#o#o#o#o###############.",
    "...........####o#o#o#o#o#o#o#o#o#o#o#########..",
    "..........##########o#o#o#o#o#o#############...",
    "..........#####o#o#o#o#o#o#o#o############.....",
    "..........########o#o#o#o#o#o##########........",
    "..........###o#o#o#o#o#o#o#o########...........",
    "..........########o#o#o#o########..............",
    ".........####o#o#o#o#o#o#####..................",
    ".........#########o#o######....................",
    ".........##########o####.......................",
    "..........###########..........................",
    "...........######..............................",
    "............##................................."
  ] };

  const outer = { x: 9, y: -2, rows: [
    ".....................................................................#.................................",
    "...................................................................####................................",
    ".................................................................#######...............................",
    "...............................................................##########..............................",
    ".............................................................############..............................",
    "............................................................#######o####...............................",
    "...........................................................#############...............................",
    ".........................................................########o######...............................",
    "........................................................###############................................",
    ".......................................................######o#o#o#o###................................",
    "......................................................#################................................",
    "....................................................#####o###o###o#####................................",
    "...................................................###################.................................",
    "..................................................#####o#o#o#o#o#o####.................................",
    ".................................................#############o#######.................................",
    "................................................#####o###o###o###o####.................................",
    "...............................................#############o#o#######.................................",
    "..............................................#####o#o#o#o#o#o#o#o####.................................",
    ".............................................#############o###########.................................",
    ".............................................####o###o#o#o#o#o###o####.................................",
    "............................................##########o#o#o#o#########.................................",
    "...........................................####o#o#o#ooo#o#o#o#o#o####.................................",
    "..........................................##########ooo###o###########.................................",
    ".........................................####o###o#ooo#o#o#o#o###o####.................................",
    ".........................................#########ooo#o#o#o#o#########.................................",
    "........................................#####o#o#ooo#o#o#o#o#o#o#o####.................................",
    ".......................................##########oo###o###o############................................",
    ".......................................######o##oo#o#o#o#o#o#o###o#####................................",
    "......................................##########o#o#o#o#o#o#o###########...............#...............",
    "......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o####..............####.............",
    ".....................................#########oo##o###o###o###o#########.............######............",
    ".....................................####o###ooo#o#o#ooo#o#o#o###o#######...........########...........",
    ".....................................########oo#o#o#o#o#o#o#o#o###########..........#########..........",
    "....................................#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o####..........#####o####.........",
    "....................................########ooo###o#o#o###o###o############.........###########........",
    "....................................#####o##oo#o#ooo#o#o#o#o#o#o#o###o#####.........#####o#####........",
    "...................................#########o#o#o#o#o#o#o#o#o#o#o###########.........###########.......",
    ".................##................####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o####........#####o#o#####......",
    "................#####..............#######o###o#o#o#o#o###o###o###o##########.......#############......",
    "...............#######............#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o###.......#####o###o####.....",
    "..............#########...........########o#o#o#o#o#o#o#o#o#o#o#o#o###########......##############.....",
    "..............##########..........###o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o####......###o#o#o#o#####....",
    "..............###########.........########o###o#o#o#o#o###o###o###o############.....###############....",
    "..............#######o####.......####o###o#o#ooo#ooo#ooo#o#o#o#o#o#o#o###o#####.....#####o###o#####....",
    "..............#############......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...################....",
    "..............#####o#o#o####.....####o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####...####o#o#o#o#o####...",
    "..............##############.....#########o###o#o#o#o#o#o#o###o###o###o#########...#################...",
    "..............#######o#######...#####o###o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######.#######o###o######...",
    "..............################..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.##################...",
    "..............###o#o#o#o#o####..#####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o####...",
    "..............################..##########o#o#o#o#o#o#o#o#o###o###o###o############################....",
    ".............####o###o###o###########o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#######o###o###o#####....",
    ".............#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########################....",
    "............#####o#o#o#o#o#o#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####....",
    "............######o###################o###o#o#o#o#o#o#o#o#o#o#o###o###o############################....",
    "...........######o#o#o###o###########o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#######o###o###o#####....",
    "...........#######o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#########.....",
    "..........#####o#o#o#o#o#o#o#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####.....",
    "..........########o###o###############o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o###########.....",
    ".........####o###o#o#o###o#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o###o###o#o#o###o####.....",
    "........########o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o########......",
    ".......####o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".......###########o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o##########......",
    "......#######o#o#o#o#o#o#o###o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o###o#o#o#o#o#######......",
    ".....###########o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o########......",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "....##########o###o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o#o#o##########......",
    "...######o###o#o#o#o#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######......",
    "...###########o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "..#####o#o#o#o#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o####.....",
    "..############oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o###o#######.....",
    "..###o###o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o###o####.....",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    ".####o#o#o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o####...",
    ".#############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#########...",
    "#####o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#######..",
    "############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o#o#o####.",
    "############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########.",
    "#####o###o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o####.",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    "#####o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.",
    "#############oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############",
    "#####o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#####",
    "############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####",
    ".#############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############",
    ".####o###o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#####",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#########.",
    ".####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o####.",
    "..############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o###########.",
    "..#######o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o####.",
    "..############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###########.",
    "...####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o###..",
    "...###############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o##########..",
    "....#####o###o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#######..",
    "....##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    ".....####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####...",
    "......############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############....",
    "......#######o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o#####....",
    ".......#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    "........###o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####......",
    ".........#############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############.......",
    ".........####o###o###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o######.......",
    "..........##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############........",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.........",
    "............##################o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############..........",
    ".............####o###o###o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o######...........",
    "..............################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############............",
    "...............######o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".................#################o###o###o###o#o#o#o#o#o#o###o###o###o###o##############..............",
    "..................#######o###o###o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o######...............",
    "...................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    "......................########################o###o###o###o###o###o################....................",
    ".......................##########o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o########.....................",
    ".........................#########################o#o#o#o#######################.......................",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................",
    ".............................###############################################...........................",
    "...............................##############o###o###o###o###############..............................",
    "..................................#####################################................................",
    "....................................###############################....................................",
    "........................................########################.......................................",
    ".............................................############.............................................."
  ] };

  const inner = { x: 30, y: 32, rows: [
    "................................#............................",
    "................................o............................",
    "................................#............................",
    "................................o............................",
    "................................#o...........................",
    "................................oo...........................",
    "................................#o...........................",
    "................................ooo..........................",
    "...............................o#o#..........................",
    "...............................ooooo.........................",
    "...............................o#ooo.........................",
    "...............................oooooo........................",
    "..............................#o#o#o#........................",
    "..............................oooooooo.......................",
    "..............................oo#ooo#o.......................",
    ".............................oooooooooo......................",
    ".............................o#o#o#o#o#......................",
    ".............................ooooooooooo.....................",
    "............................#ooo#ooo#ooo#....................",
    "............................ooooooooooooo....................",
    "...........................o#o#o#o#o#o#o#o...................",
    "..........................ooooooooooooooooo..................",
    "..........................oo#ooo#ooo#ooo#oo..................",
    ".........................ooooooooooooooooooo.................",
    "........................#o#o#o#ooooooo#o#o#o#................",
    "........................ooooooooooooooooooooo................",
    ".......................o#ooo#ooooooooooo#ooo#o...............",
    "......................ooooooooooooooooooooooooo..............",
    ".....................o#o#o#o#ooooooo#o#o#o#o#o#..............",
    ".....................ooooooooooooooooooooooooooo.............",
    "....................#ooo#ooo#ooooooo#ooo#ooo#ooo.............",
    "...................oooooooooooooooooooooooooooooo............",
    "..................#o#o#o#o#ooooooo#o#o#o#o#o#o#o#............",
    "..................oooooooooooooooooooooooooooooooo...........",
    ".................ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o...........",
    "................oooooooooooooooooooooooooooooooooo...........",
    "................#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#..........",
    "...............oooooooooooooooooooooooooooooooooooo..........",
    "...............o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#oo..........",
    "..............ooooooooooooooooooooooooooooooooooooo..........",
    "..............#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o.........",
    "..............oooooooooooooooooooooooooooooooooooooo.......o.",
    ".............ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo......oo.",
    ".o...........ooooooooooooooooooooooooooooooooooooooo......oo.",
    "#o#..........o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o.....o#o.",
    "oooo.........ooooooooooooooooooooooooooooooooooooooo....oooo.",
    "#ooo#........ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo....#ooo.",
    "oooooo.......ooooooooooooooooooooooooooooooooooooooo...oooooo",
    "#o#o#o#o.....o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o..#o#o#o#",
    "oooooooooooooooooooooooooooooooooooooooooooooooooooo..ooooooo",
    "#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo.ooo#ooo#",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo.",
    "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o.",
    "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo.",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#..",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "..oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo..",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    "...o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o...",
    "....ooooooooooooooooooooooooooooooooooooooooooooooooooooo....",
    ".....ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#....",
    "......oooooooooooooooooooooooooooooooooooooooooooooooooo.....",
    ".......o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#......",
    "........oooooooooooooooooooooooooooooooooooooooooooooo.......",
    ".........ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#........",
    "..........ooooooooooooooooooooooooooooooooooooooooooo........",
    "............#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#..........",
    "..............oooooooooooooooooooooooooooooooooooo...........",
    "................#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#............",
    "..................ooooooooooooooooooooooooooooo..............",
    "....................#o#o#o#o#o#o#o#o#o#o#o#o#................",
    ".......................oooooooooooooooooooo..................",
    "..........................oo#ooo#ooo#ooo.....................",
    ".............................oooo............................"
  ] };

  const heart = { x: 45, y: 60, rows: [
    "...............o................",
    "...............o................",
    "...............oo...............",
    "...............oo...............",
    "...............ooo..............",
    "...............oooo.............",
    "...............oooo.............",
    "..............oooooo............",
    "..............ooooooo...........",
    "..............ooooooo...........",
    ".............ooooooooo..........",
    ".............oooooooooo.........",
    "............oooooooooooo........",
    "............ooooooooooooo.......",
    "...........ooooooooooooooo......",
    "...........oooooooooooooooo.....",
    "..........oooooooooooooooooo....",
    ".........ooooooooooooooooooo....",
    "........ooooooooooooooooooooo...",
    ".......ooooooooooooooooooooooo..",
    "......oooooooooooooooooooooooo..",
    ".....oooooooooooooooooooooooooo.",
    "....ooooooooooooooooooooooooooo.",
    "....oooooooooooooooooooooooooooo",
    "...ooooooooooooooooooooooooooooo",
    "..oooooooooooooooooooooooooooooo",
    "..oooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooo.",
    "ooooooooooooooooooooooooooooooo.",
    "ooooooooooooooooooooooooooooooo.",
    "oooooooooooooooooooooooooooooo..",
    ".ooooooooooooooooooooooooooooo..",
    ".oooooooooooooooooooooooooooo...",
    ".oooooooooooooooooooooooooooo...",
    "..oooooooooooooooooooooooooo....",
    "..oooooooooooooooooooooooooo....",
    "...oooooooooooooooooooooooo.....",
    "....ooooooooooooooooooooooo.....",
    ".....ooooooooooooooooooooo......",
    ".......oooooooooooooooooo.......",
    ".........oooooooooooooo.........",
    "............ooooooooo..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 17, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%36,phase=t*PI/18;
    const flicker=sin(phase*3),split=pulse(t,4,11,14,26);
    if(split)stretch(fork,45,54,.79+.26*split,split,R(4*split),-4);
    paint(outer,0,0,(x,y,c)=>{
      const wave=.054*sin(phase*2+(y-5)*.088)+.105*split;
      dot(x+R(max(0,96-y)*wave),y,c);
    });
    stretch(inner,60,106,1,.94+.1*sin(phase*2),R(2*flicker));
    stretch(heart,60,102,1+.09*flicker,.95+.14*flicker);
    return canvas;
  };
})();
return flame_mono;
},
function(){
const icecube_mono = (() => {
  // 氷　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 150;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cube = { x: 1, y: 0, rows: [
    ".......................................................#######.........................................................",
    "....................................................##############.....................................................",
    "..................................................###################..................................................",
    "................................................#######################................................................",
    "..............................................########o###o###o##########..............................................",
    "............................................#######o#o#o#o#o#o#o#o#########............................................",
    ".........................................#########o#o#ooooooo#o#o#o#o#########.........................................",
    "........................................#######o#o#o#ooooooooooooo#o#o#o########.......................................",
    ".....................................#########o##oooooooooooooooooo###o###########.....................................",
    "...................................########o#o#ooooooooooooooooooooooo#o#o#o#########..................................",
    ".................................#########o#ooooooooooooooooooooooooooooo#o#o#o########................................",
    "...............................########o#ooooooooooooooooooooooooooooooooooo#o#o#########..............................",
    ".............................#########o#ooooooooooooooo#ooo#ooooooooooooooo#o#o###o########............................",
    "..........................#########o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o########.........................",
    "........................########o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#########.......................",
    "......................#########o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########....................",
    "....................##########ooooooooooooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo###o#########...................",
    "..................#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########................",
    "................########o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o########..............",
    ".............########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##########...........",
    "...........###########ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###########.........",
    ".........########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######........",
    ".......#########ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o########......",
    "......#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.....",
    ".....#####o##oooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o########....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####...",
    "...#####ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###...",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooo#o#####..",
    "..####ooooooooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#oooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###oooooooooooooooooooooooooooooooo#o####.",
    ".###o##oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo##o###oo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o###.",
    "#####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooooooooooooooooooooo###o#####",
    "######o####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooooooo#####o#o####",
    "#####ooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#####",
    "####o#ooooo####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#####o#o#o#o####",
    "###o#ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooo#ooo#####",
    "######ooooooooo#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####o#o#o#o#o#o####",
    "###o#oooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#ooo#o#####",
    "####o#o#oooooooooooo#####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo######o#o#o#o#o#o#o#o####",
    "###o#oooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#ooo#ooooooooooo#####",
    "######o#ooooooooooooooooo####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo######o#o#o#o#o#o#o#o#o#o####",
    "###o#oooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#ooo#ooo#ooo#o#####",
    "####o#o#ooooo#o#ooooooooooooo####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo######o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#oooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooo#####oo#ooo#ooooooooooooooooooo#####",
    "######o#ooooo#ooooo#o#ooooooooooo#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooo######o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#ooooo#ooooo#o#o#o#oooooooooooo####ooooooooooo#ooo#ooo#ooo#ooo#ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####",
    "###o#ooooooooooooooooooooooooooooooooooo#####oooooooooooooooooooooooooooooo#####oo#ooo#ooooooooooooooooooooooooooo#####",
    "######o#ooooo#ooooo#o#o#o#o#o#ooooooooooooo####oooooooo#ooo#ooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#oooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooo#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#ooooo#ooooo#o#o#o#o#o#o#o#ooooooooooooo####oooooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####",
    "###o#oooooooooooooooooooooooooooooooooooooooooooo######ooooooo#########ooo#ooo#ooooooooooooooooooooooooooooooooo#o#####",
    "######o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#ooooooooo#o###ooo#############o#o#o#o#o#o#o#o#o#o#o#oo##o#o#o#o#o#o#o#o###o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#o#o#o#o#ooo#ooo#ooo#oooooo##ooo#ooo#ooo#o#o#o#####",
    "####o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#ooo#o#o#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo#ooo#oooooooooooooooooooo#ooo###oooooooooooo#o#o#####",
    "######o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o####o#o#o#o#o#o#o###o####",
    "###o#oooooooooooooooooooooooooooo#oooooooooooooooooooooooo###ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#o#o#o#####",
    "####o#o#ooooo#ooooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooo#o#o#o####",
    "###o#oooooooooooooooooooooooooooooo##ooooooooooooooooooooo###ooooo#ooooooooooooooooooooo#ooooooooooooooooooooo#o#o#####",
    "######o#ooooooooooo#o#o#o#o#oooooooo##o#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#o#o#o#o#o###o####",
    "###o#oooooooooooooooooooooooo#ooooo###oooooooooooooooooooo###ooo#o#o#ooo#ooo#ooo#oooooooooo##ooo#ooo#ooo#ooooo#o#o#####",
    "####o#o#ooooooo#o#o#o#o#o#o#o#ooooo###o#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#o#o#ooo#o#o#o####",
    "###o#ooooooooooooooooooooooooo##o####ooooooooooooooooooooo###ooooo#ooooooooooooooooooooooooo#ooooooooooooooooo#o#o#####",
    "######o#ooooooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#o#o#o#o#o###o####",
    "###o#oooooooooooooooooooooooooooo#oooooooooooooooooooooooo###ooo#o#o#ooo#ooo#ooo#ooooooooo###ooo#ooo#ooo#ooooo#o#o#####",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo####o#o#o#o#o#o#o#o#o#o#o##oooo#####o#o#o#o#o#o#ooo#o#o#o####",
    "###o#ooooooooooooooooooooooooooooooooooo#ooooooooooooooooo###ooooo#ooooooooooooooooo###o#####ooooooooooooooooo#o#o#####",
    "######o#ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o###o####",
    "###o#ooooooooooooooooooooooooooooooooooooooo#ooooooooooooo###ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#####",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####",
    "###o#oooooooooooooooooooooooooooooooooooooooo##ooooooooooo###ooooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "######o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooooo###o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooo#ooooooooooo###ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#####",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooooo###o#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o####",
    "###o#oooooooooooooooooooooo#ooooooooooooooooo##ooooooooooo###ooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####",
    "######o#ooooooo#o#o#o#o#oooo##o#o#ooooooooo#o###o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###o#oooooooooooooooooooooooo#oooo#ooooooo#o###ooooooooooo###ooo#o#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#####",
    "####o#o#o#ooo#o#o#o#o#o##ooo###oo#o#ooo#o#o###ooo#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#oooooooooooooooooooo#o###oooooo###o#####ooooooooooooo###ooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#####o#o#o#o#######o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###o#oooooooooooooooooooooo#oooooooooooo#ooooooooooooooooo###ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo####o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooooo#o#####",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooo#oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#oooooo##ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####",
    "####o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo####o#o#o#oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o###.",
    ".####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo#ooooo###oooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o####.",
    ".#####o###o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####o#o#o#o#ooooo###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    "..###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#o##o####ooo#o#o#o#o#o#o#o#ooooooooo#o#o#o#o####...",
    "..####o#o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#oooooooo####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o####....",
    "...####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo###oooooooooooo#oooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#o####.....",
    "....######o###o###o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o###o######......",
    ".....########o#o#o#o#ooooooooooooooooooooooooooooooooooooo###ooo#ooo#ooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#o########.......",
    "......########o#o#o#o#o#o#o#o#ooo#ooooooooooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o########........",
    "........#########o#o#o#o#ooooooooooooooooooooooooooooooooo###ooooooooo#ooo#ooo#ooooooooooo#ooo#o#o#o#########..........",
    "..........############o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o###o###o########............",
    ".............########o#o#o#o#o#ooooooooooooooooooooooooooo###ooo#ooo#o#o#o#o#ooooooo#o#o#o#o#o#o########...............",
    "...............#########o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#########.................",
    ".................########o#o#o#o#o#ooooooooooooooooooooooo###ooooo#ooo#ooooooooooo#ooo#o#o#o########...................",
    "...................###########o###o###o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo#ooo#o#o#o#o###o###########.....................",
    "......................#########o#o#o#o#ooooooooooooooooooo###ooo#o#ooooooo#o#o#o#o#o#o#########........................",
    "........................########o#o#o#o#o#o#o#ooo#ooo#o#o#####o#o#ooo#ooo#o#o#o#o#o#o########..........................",
    "...........................########o#o#o#o#o#ooooooooooooo###ooooooooo#ooo#o#o#o#o#########............................",
    "............................##########o###o###o#o#o#o#o#o#####o#ooo#o#o#o#o###o##########..............................",
    "...............................########o#o#o#o#o#ooooooooo###o#ooo#o#o#o#o#o#o#########................................",
    ".................................#########o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#########...................................",
    "...................................########o#o#o#o#o#o#ooo###o#ooo#o#o#o#o########.....................................",
    ".....................................#########o###o###o###o###o###o###o#########.......................................",
    "........................................#########o#o#o#o#o#o#o#o#o#o#o########.........................................",
    "..........................................########o#o#o#o#o#o#o#o#o########............................................",
    "............................................#########o#o#o#o#o#o#########..............................................",
    "...............................................###########o############................................................",
    ".................................................####################..................................................",
    "...................................................################....................................................",
    "......................................................##########......................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(cube);
    const travel=pulse(t,0,24,27,46);
    if(t>1&&t<30){
      const x=R(23+travel*37),y=R(25+travel*28);
      stroke(x-6,y,x+6,y,2,'o');
    }
    const r=R(13*pulse(t,20,26,27,35));
    if(r)glint(60,53,r);
    if(t>27&&t<40){
      const y=57+R(4.3*(t-27));
      stroke(58,y,62,y,1,'o');
    }
    return canvas;
  };
})();
return icecube_mono;
},
function(){
const feather_mono = (() => {
  // 羽根　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plume = { x: 1, y: 0, rows: [
    "..................................................................................................................###...",
    "............................................................................................................##########..",
    ".........................................................................................................##############.",
    ".....................................................................................................###################",
    "..................................................................................................##############o#o#####",
    "...............................................................................................############o#ooo#ooo####",
    "............................................................................................############o#o#o#o#o#o#####",
    "..........................................................................................#########ooo#ooo#ooooooo#o###.",
    ".......................................................................................#########o#o#o#o#o#ooooo#o#o####.",
    ".....................................................................................#########oo#ooo#ooooooooooo#oo####.",
    "....................................................................................########o#o#o#o#ooooooooo#o#o#o####.",
    ".................................................................................########o#ooo#ooooooooooooooo#ooo#####.",
    "................................................................................########o#o#o#ooooooooooooo#o#o#o#o###..",
    "..............................................................................#######ooo#ooo#ooooooooooooooo#ooo#o####..",
    ".............................................................................#######o#o#o#ooooooooooooooo#o#o#o#o#####..",
    "...........................................................................######o#ooo#ooooooooooooooooooo#ooo#ooo###...",
    "..........................................................................######o#o#o#oooooooooooooo#oo#o#o#o#o#o####...",
    "........................................................................######oo#ooo#oooooooooooooo###oo#ooo#ooo#####...",
    ".......................................................................#####o#o#o#ooooooooooooooo##o##o#o#o#o#o#o###....",
    "......................................................................#####ooo#ooooooooooooooooo##o#oo#ooo#ooo#o####....",
    ".....................................................................#####o#o#o#ooooooooooooooo##o##o#o#ooo#o#o####.....",
    "....................................................................#####ooo#oooooooooooooooo##oo#oo#ooooooo#oo####.....",
    "...................................................................#####o#o#ooooooooooooooo###oo##o#o#ooo#o#o#####......",
    "..................................................................#####ooo#ooooooooooooooo###oo#oo#ooooooo#ooo###.......",
    ".................................................................#####o#o#ooooooooooooooo###oo##o#o#ooo#o#o#o####.......",
    "........................................................#.......#####ooo#ooooooooooooooo###oo##o#ooooooo#ooo####........",
    ".......................................................###.....#####o#ooooooooooooooo#o##ooo##o#o#ooo#o#o#o####.........",
    "......................................................#####...#####ooooooooooooooooooo##ooo##o#ooooooo#o######..........",
    ".....................................................#######.#####o#ooooooooooooooooo##ooo##o#o#ooo#o########...........",
    "....................................................#############ooooooooooooooo#ooo##ooo##o#ooooooo#ooo#####...........",
    "...................................................#############o#ooooooooooooo#ooo##ooo##o#ooooooo#o#o#o####...........",
    "..................................................#####o#######ooooooooooooooo#ooo##ooo##ooooooooo#ooo#o####............",
    ".................................................#####o#######o#oooooooooooooooo###ooo##ooooooo#o#o#o#o#####............",
    "................................................#####ooo#####oooooooooooooooooo##oooo##ooooooooo#ooo#oo####.............",
    "................................................####o#o#####o#ooooooooooo#ooo###oooo##ooooooo#o#o#o#o#o###..............",
    "...............................................####ooo#o###oooooooooooooooooo##oooo##ooooooooooooo#ooo###...............",
    "..............................................####o#ooo###o#ooooooooooo#o#o###ooo###ooo#ooo#ooo#o#o#o####...............",
    "..............................................###ooooooo#oooooooooooooooooo##oooo##ooooooooooooo#ooo####................",
    ".............................................#####ooooo###ooooooooooo#oooo##ooo#o#ooo#ooo#ooo#o#o#o#####................",
    ".............................................###oo#ooo#oooooooooooooooooo##ooooo#ooooooooo#ooo#ooo#####.................",
    "............................................####o#ooooo#ooooooooooo#o#oo##ooo#o###o#ooo#ooo#o#o#o#####..................",
    "............................................###o#oooooooooooooooooooooo##ooooo###ooooooooooo#ooo#####...................",
    "......................................#....#####oooooooooooooooooooooo##ooo#o###o#ooooooooo#o#o#####....................",
    ".....................................###...####oooooooooooooooooooooo##ooooo###ooooooooooo#ooo#####.....................",
    "....................................#####.####o#ooooooooooooooooo#o###ooo#o###ooooooo#o#o#o#o#####......................",
    "...................................###########oooooooooooooooooo#oo##ooooo###ooooooo#ooo#ooo#####.......................",
    "..................................####o#######oooooooooooooooooooo##ooo#o###ooooooo#o#o#o#o#####........................",
    "..................................###o#######o#oooooooooooooooooo##ooooo##oooooooo#ooo#ooo#####.........................",
    ".................................#####o#######ooooooooooooooooo###ooo#o##oooooo#o#o#o#o#o#####..........................",
    "................................#####oo######oooooooooooooooooo##oooooo#oooo#ooo#ooo#ooo#####...........................",
    "................................####o#o#####o#oooooooooooooooo##ooo#oo#oooo#o#o#o#o#o#######............................",
    "................................###ooooo####ooooooooooooooooo##oooooo##ooo#ooo#ooo#o######..............................",
    "...............................#####ooo#####oooooooooooooooo##ooo#oo##ooo#o#o#o#o########...............................",
    "...............................###oo#ooo###o#ooooooooooo#oo##oooooo##ooo#ooo#ooo##########..............................",
    "..............................####o#ooo#####ooooooooooo#o###ooo#oo##ooo#o#o#o##############.............................",
    "..............................#####ooooo###ooooooooooo#oo##oooooo##ooo#ooo#o#####o#ooo#####.............................",
    "..............................####o#ooo#o#o#ooooo#o#oooo##ooo#oo##o#o#o#o###o#o#o#o#o#####..............................",
    ".............................####ooooooo##oooooo#oooooo##oooooo##ooo#ooo#ooo#ooo#ooo#####...............................",
    ".............................###o#ooooo#o#ooooo#o#ooo###ooo#oo##o#o#o#o#o#o#o#o#o#o#o###................................",
    ".............................###oo#oooooo##oooooooooo##oooooo##ooo#ooooooo#ooo#ooo#o###.................................",
    "............................####o#ooooooo#ooooo#o#oo##ooo#ooo#o#o#ooooooooo#o#o#o#o###..................................",
    "............................#####ooooooo#oooooooooo##ooooooo#ooooooooooooooo#ooo#o###...................................",
    "............................####o#ooooooo#oooooooo##ooo#ooo##oooooooooo#o#o#o#o#####....................................",
    "............................###ooooooooooooooo#oo##ooooooo##oooooooooo#ooo#ooo#####.....................................",
    "...........................#####o#ooooooooooo#o###ooo#ooo##oooo#o#o#o#o#o#o#o#####......................................",
    "...........................####o#ooooooo#oooooo##ooooooo##oo#ooo#ooo#ooo#ooo#####.......................................",
    "..........................######o#ooo#ooooooo###ooo#ooo###o#o#o#o#o#o#o#o#######........................................",
    ".........................######oooooooooooooo##ooooooo##oo#ooo#ooo#ooo#o#######.........................................",
    "........................######o#ooooo#o#oooo##ooo#ooo###o#o#o#o#o#o#o########...........................................",
    ".......................#######oo#ooooooooooo#ooooooo##oo#ooo#ooo#o#########.............................................",
    "......................####o###o#ooooooooooo#ooo#ooo##oooo#o#o############...............................................",
    "......................###o#####ooooooooooo#oooooooo#oooooo#############.................................................",
    ".....................#####o###o#ooooooooo#ooo#oooo##ooooo############...................................................",
    ".....................####oo###oooooo#ooo##ooooooo##ooooo#ooo#ooo#o####..................................................",
    ".....................###o#o###o#ooooooo##oo#oooo##ooooo#o#o#o#o#o####...................................................",
    "....................####oo#o###ooooooo##ooooooo##ooooooooo#ooo#o####....................................................",
    "....................####o#oo##o#ooooo##oo#oooo##ooooooo#o#o#o#o####.....................................................",
    "....................###o#ooo#ooooooo##ooooooo##ooooo#ooo#ooo#o####......................................................",
    "...................#####o#oo##o#ooo##oo#oooo##ooo#o#o#o#o#o######.......................................................",
    "...................####ooooooo#ooo##ooooooo##o#ooo#ooo#ooo######........................................................",
    "...................###o#o#ooo#ooo##oo#oooo##o#o#o#o#o#o#o######.........................................................",
    "...................###oo#ooooooo##ooooooo##o#ooo#ooo#oo#######..........................................................",
    "...................###o#o#ooooo##ooooooo##o#o#o#o#o#o#######............................................................",
    "..................#####ooo#ooo##oooooooo#o#ooo#ooo########..............................................................",
    "..................####o#ooo#o##oo#ooooo#ooo#o#o##########...............................................................",
    "..................####oo#oooo#oooooooo##oooo##########..................................................................",
    "..................####o#ooo##oooooooo##oooo#########....................................................................",
    "..................###o#oooo#oooooooo##oooo#ooo####......................................................................",
    "..................####o#oo##ooooooo###o#o#o#o####.......................................................................",
    "..................###oooo##ooooooo###ooo#ooo####........................................................................",
    "..................####o###ooooooo###o#o#o######.........................................................................",
    "..................###o###ooooooo###ooo#oo#####..........................................................................",
    "..................######ooooooo###o#o#o######...........................................................................",
    ".................######ooooooo###ooo#######.............................................................................",
    ".................#####ooo#ooo###o#o#######..............................................................................",
    ".................####ooooooo###oo#######................................................................................",
    ".................###ooo#oooo##o########.................................................................................",
    "................###oooooooo#########....................................................................................",
    "...............###ooo#oooo#########.....................................................................................",
    "..............###oooooooo#######........................................................................................",
    "..............##ooo#oooo######..........................................................................................",
    ".............###ooooooo###..............................................................................................",
    "............###oo#oooo###...............................................................................................",
    "...........###ooooooo###................................................................................................",
    "..........###oo#oooo###.................................................................................................",
    ".........###ooooooo###..................................................................................................",
    "........###oo#oooo###...................................................................................................",
    ".......###ooooooo###....................................................................................................",
    "......###oo#oooo###.....................................................................................................",
    ".....###ooooooo###......................................................................................................",
    "....###oo#oooo###.......................................................................................................",
    "....##ooooooo###........................................................................................................",
    "...##ooooooo###.........................................................................................................",
    "..##ooooooo###..........................................................................................................",
    ".##ooooooo###...........................................................................................................",
    "##ooooooo###............................................................................................................",
    ".###oooo###.............................................................................................................",
    "..###oo###..............................................................................................................",
    "...######...............................................................................................................",
    "....####................................................................................................................",
    "......#................................................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 21, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const lean=sin(t*PI/30);
    paint(plume,0,0,(x,y,c)=>{
      const wave=sin(t*PI/15+(y-7)*.043);
      dot(x+R((112-y)*.05*lean+max(0,54-y)*.09*wave),y,c);
    });
    return canvas;
  };
})();
return feather_mono;
},
function(){
const bone_mono = (() => {
  // 骨　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bone = { x: -1, y: -1, rows: [
    "............................................................................###########.....................................",
    "..........................................................................################..................................",
    "........................................................................####################................................",
    "......................................................................########################..............................",
    ".....................................................................############o#############.............................",
    "...................................................................#########o#o#o#o#o#o#o########...........................",
    "..................................................................#######o#ooo#ooooooo#ooo########..........................",
    "..................................................................######o#o#ooo#ooo#ooo#o#o#o######.........................",
    ".................................................................#####oo#ooooooooooooooooooo#o#####.........................",
    "................................................................######o#o#ooo#ooooooo#ooo#o#o#o#####........................",
    "...............................................................#####oo#ooooooooooooooooooooooo#o#####.......................",
    "...............................................................#####o#o#ooooooooooooooooooo#o#o#o####.......................",
    "..............................................................#####o#ooooooooooooooooooooooooooo######......................",
    "..............................................................######o#ooooooooooooooooooooooo#o#o#####......................",
    ".............................................................######ooooooooooooooooooooooooooooooo#####.....................",
    ".............................................................#####o#ooo#ooooooooooooooooooooooo#o#o####.....................",
    ".............................................................####ooo#ooooooooooooooooooooooooooo#oo####.....................",
    ".............................................................#####o#o#ooooooooooooooooooooooo#ooo#o#####....................",
    "............................................................#####o#ooooooooooooooooooooooooooooooo######....................",
    "............................................................######o#ooooooooooooooooooooooooooo#o#o########.................",
    "............................................................#####ooooooooooooooooooooooooooooooo#ooo#########...............",
    "............................................................######o#o#ooooooooooooooooooooooooooo#o############.............",
    "............................................................#####o#ooooooooooooooooooooooooooooo#################...........",
    "............................................................######o#ooooooooooooooooooooooooo#########o############.........",
    "............................................................#####ooooooooooooooooooooooooooo#########ooo#ooo########........",
    "............................................................######o#o#ooooooooooooooooooooo#####o#o#o#o#o#o#o########.......",
    "............................................................#####o#ooooooooooooooooooooooo####oooooooooooo#ooo#o######......",
    "............................................................######o#ooo#ooooooooooooooooo####oo#ooooooooooo#o#o#o######.....",
    "............................................................#####ooo#oooooooooooooooooooo###oooooooooooooooooooo#o######....",
    ".............................................................#####o#o#ooooooooooooooooooo##oooooooooooooooooo#o#o#o#####....",
    ".............................................................####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    ".............................................................#####o#ooooooooooooooooooo#ooooooooooooooooooooooo#o#o#o####...",
    "............................................................#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "............................................................######o#ooooooooooooooooo#ooooooooooooooooooooooooooo#o#o#####..",
    "...........................................................#####oo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.",
    "...........................................................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    "..........................................................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.",
    "..........................................................######o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    ".........................................................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "........................................................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    ".......................................................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    ".......................................................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "......................................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    ".....................................................#####o#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "....................................................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "...................................................#######o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "..................................................######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "..................................................######o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "................................................######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    "...............................................#######o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####..",
    "..............................................######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####..",
    "..............................................######o#o#ooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o####...",
    "............................................######oo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#####...",
    "...........................................#######o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#ooo#o#o#ooooo#o#o#o#####....",
    "..........................................######oo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo######....",
    ".........................................#######o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "........................................######oo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######......",
    ".......................................#######o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......",
    ".....................................#######oo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########.........",
    "....................................########o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#######################..........",
    "..................#######################ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo########################............",
    "...............#########################o#o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#######################..............",
    "............###########################ooo#ooooooooooooooooooooooooooooooo#o#o#ooo#oo######################.................",
    "..........############################o#o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#####################....................",
    ".........############ooo#ooo######oo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#o#########.................................",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#######....................................",
    "......#########ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#o#o#ooo#o#######.....................................",
    ".....#######o#o#ooo#ooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o######.......................................",
    ".....#####oo#ooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo########........................................",
    "....######o#o#ooooooooooooooooooo#ooooooooooooooooooooooooooo#ooo#o#o#o#o#o########.........................................",
    "...#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#######...........................................",
    "..######o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#######............................................",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#######.............................................",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#######..............................................",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#######...............................................",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#####................................................",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####.................................................",
    "######o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#####..................................................",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####...................................................",
    "####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o######...................................................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######....................................................",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######.....................................................",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#####......................................................",
    "######o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######.......................................................",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####.......................................................",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#####........................................................",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####.........................................................",
    ".#####o#o#o#ooooooooooooooo#oo##ooooooooooooooo#ooo#o#o#o#o#o######.........................................................",
    "..####oo#oooooooooooooooooooo####ooooooooooooooooooooooo#ooo######..........................................................",
    "..######o#o#o#ooo#ooo#ooo#oo####ooooooooooooooooo#ooo#o#o#o#o#####..........................................................",
    "...####ooo#oooooooooooooooo####ooooooooooooooooooooooo#ooo#o#####...........................................................",
    "...#####o#o#o#o#ooo#ooo#oo####ooooooooooooooooo#ooo#o#o#o#o######...........................................................",
    "....#####ooo#ooo#oooooooo####ooooooooooooooooooooooooooo#ooo####............................................................",
    ".....#####o#o#o#o#o#o#oo####o#ooooooooooooooooooo#ooo#o#o#o#####............................................................",
    ".....######ooo#ooo#ooo#o###ooooooooooooooooooooooooooo#ooo######............................................................",
    "......######o#o#o#o#o#o#####ooooooooooooooooooo#ooo#o#o#o#o#####............................................................",
    ".......#######oo#ooo#oo###oo#ooooooooooooooooooooooooooo#ooo####............................................................",
    "........########o#o#o#o###o#o#ooooooooooooooooooo#ooo#o#o#o#####............................................................",
    ".........###########oo#####ooooooooooooooooooooooooooo#ooo#o#####...........................................................",
    "...........#################o#ooooooooooooooooo#ooo#ooo#o#o######...........................................................",
    ".............##############o#ooooooooooooooooooooooooooo#ooo#####...........................................................",
    "...............#############o#ooooooooooooooooooo#ooo#o#o#o######...........................................................",
    "..................#########ooo#ooooooooooooooooooooooo#ooo#o#####...........................................................",
    ".......................#####o#o#ooooooooooooooo#ooo#ooo#o#o######...........................................................",
    ".......................####o#ooooooooooooooooooooooooooo#ooo#####...........................................................",
    ".......................#####o#o#o#ooooooooooooooo#ooo#o#o#o#####............................................................",
    ".......................#####oo#ooooooooooooooooooooooo#ooo#o####............................................................",
    "........................####o#o#o#o#ooooooooooo#ooo#o#o#o#o#####............................................................",
    "........................#####ooo#ooooooooooooooooooooooo#oo####.............................................................",
    "........................######o#o#o#o#ooo#ooo#ooo#o#o#o#o#o####.............................................................",
    ".........................######ooo#ooooooooooooooooooo#ooo#####.............................................................",
    ".........................#####o#o#o#o#o#ooo#ooo#ooo#o#o#o#####..............................................................",
    "..........................#####o#ooooooo#ooooooooooo#ooo######..............................................................",
    "..........................######o#o#o#o#o#o#o#o#o#o#o#o######...............................................................",
    "...........................#####oo#ooo#ooooooo#ooo#ooo######................................................................",
    "............................######o#o#o#o#o#o#o#o#o#o#######................................................................",
    ".............................######o#ooo#ooo#ooo#ooo#######.................................................................",
    "..............................########o#o#o#o#o#o#########..................................................................",
    "...............................########ooo#ooo###########...................................................................",
    "................................#######################.....................................................................",
    ".................................#####################......................................................................",
    "...................................#################........................................................................",
    "......................................###########...........................................................................",
    ".........................................####..............................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 26, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const lift=max(0,1-((t-12)/10)**2);
    const settle=sin((t-18)*PI/8)*pulse(t,12,19,20,32);
    paint(bone,0,0,(x,y,c)=>dot(x,y-R(9*lift+settle*(x-4)*.08),c));
    return canvas;
  };
})();
return bone_mono;
},
function(){
const ironore_mono = (() => {
  // 鉄鉱石　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const ore = { x: -1, y: 9, rows: [
    "..........................................................###..............................................................",
    "........................................................######.............................................................",
    "......................................................############.........................................................",
    "....................................................################.......................................................",
    ".................................................#####################.....................................................",
    "................................................########################...................................................",
    ".............................................#################+oooo#######.................................................",
    "...........................................#################o++oooooo#######...............................................",
    ".........................................#################+oooooooooooo#######.............................................",
    ".......................................#################o+ooooooooooooooo########..###.....................................",
    "....................................##################+o+oooooooooooooooooo#############...................................",
    "...................................#################o+ooooooo+o+o+o+o+oooooooo############.................................",
    "..................................###############o+o+oooooooooooooooooooooooooo############................................",
    ".................................###############o+ooooooooo+ooo+ooo+ooo+ooooooooo#############.............................",
    "................................###############o+ooooooooooooooooooooooooooooooo+###############...........................",
    "...............................##############++oooooo+o+o+o+o+o+o+o+o+o+o+o+o+++o#################.........................",
    "...............................#############+ooooooooooooooooooooooooooooo+o+o+o+########oo#########.......................",
    "..............................#############oooooooo+ooo+ooo+ooo+ooo+ooo+o+++++++o#######o#############.....................",
    "..............................###########ooooooooooooooooooooooooooooo+o+o+o+o+o+####o##################...................",
    ".............................##########oooooo+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++o########################..................",
    "............................##########oooooooooooooooooooooooooooo+o+o+o+o+o+o+o+####o######################...............",
    "............................######o##oooooo+ooo+ooo+ooo+ooo+ooo+o+o+++++++++++++o############################..............",
    "...........................######o####oo+o+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+##o#o#o###o#o#o#o############.............",
    "...........................#####o#####++o+++o+++o+o+o+o+o+o+o+++++++++++++++++++o##############################............",
    "..........................#######o#o##+o+o+o+o+o+o+o+ooooooo+o+o+o+o+o+o+o+o+o+o+##o#o#o#o#o#o#o################...........",
    "..........................########o###o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++o###############################...........",
    ".........................######o#o#o###o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######################ooooo########...........",
    ".........................#######o######+o+++o+o#o#o#o+++o+++++++++++++++++++###############oooooooooooooo########..........",
    "........................#######o#######o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+##o+o+o+ooooooooooooooooooooo+########..........",
    "........................######o##########+o+o+o+o+o+o+o+o+o+++++++++++++++###+ooooooooooooooooooooo+ooo+o+#######..........",
    ".....................########o###ooo#######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##+ooooooooooooooooooooooooo+o+o#######..........",
    ".................###########o###oooooo+######+++o+++o+++o+++++++++++++++o###ooooooo+o+o+o+o+o+o+o+o+o++++++######..........",
    "..............#################ooooooooooo####+o+o+o+o+o+o+o+o+o+o+o+o+o###ooooooooooooooooooooooooo+o+o+o+#######.........",
    "............##################oooooooooooooo###+o+o+o+o+o+o+++++++++o+o###ooooo+ooo+ooo+ooo+ooo+ooo+o+++++o+######.........",
    "...........##################oooooooooooooooo###+o+o+o+o+o+o+o+o+o+o+#####+ooooooooooooooooooooooo+o+o+o+o+o######.........",
    "..........##############o###ooo+o+o+o+o+o+ooo+###+++o+++o+++++++o++######+ooo+o+o+o+o+o+o+o+o+o+o+++++++++++o#####.........",
    ".........##########o#o#o###ooooooooooooooooooo+###+o+o+o+o+o+o+o+########ooooooooooooooooooooooo+o+o+o+o+o+o+######........",
    "........######o###o###o###ooooo+ooo+ooo+ooo+ooo+####o+o+o+o+o+o#########ooooooo+ooo+ooo+ooo+ooo+o+++++++++++o+#####........",
    "........#######o#o#o#o###ooooooooooooooooooooooo+#######+o+o+##########ooooooooooooooooooooooo+o+o+o+o+o+o+o+o#####........",
    "........########o###o####oooo+o+o+o+o+o+o+o+o+o+o+#####################+ooo+o+o+o+o+o+o+o+o+o+++o++++++++++++++####........",
    ".......######o#o#o#o#o##oooooooooooooooooooooooooo+###################+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+####........",
    ".......#######o###o####oooo+ooo+ooo+ooo+ooo+ooo+ooo+##################ooooo+ooo+ooo+ooo+ooo+o+o+++++++++++++o+######.......",
    "......#######o#o#o#o##oooooooooooooooooooooooo+o+o+o+################ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######.......",
    "......######o###o####oooo+o+o+o+o+o+o+o+o+++o+++o+++++##############o++oo+++o+++o+++o+++o+++o+++++++++++++++########.......",
    ".....######o#o#o#o####oo+ooooooooo+o+o+o+o+o+o+o+o+o+o+##############o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+##########......",
    ".....#####o###o###o###o+o+o+o+o+o+o+o+o+o+o+++++++++++o+#############+o+o#o#o#o#o#o+o+o+o+o+o+++++++++++o+###########......",
    ".....######o#o#o#o####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#############o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+############......",
    "....########o###o#####++o+++o+++o+++o+++o+++++++++++++++##############++o+++o+++o+++o+++o#++o+++++++++++####o#########.....",
    "....#####o#o#o#o#o####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+oo###############+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+####o#o#########....",
    "...#######o###o###o###o+o+o+o+o+o+o+o+o+o+o++++++++#o#################o+o+o+o+o+o+o+o+o+o+o+++++++o+o+####o###o########....",
    "...####o#o#o#o#o#o#o##+o+ooooo+o+o+o+o+o+o+o+o+o+o+####################o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+####o#o#o#o#######....",
    "..##########o###o#####++o+++o+o#o#o+o+++o++++++++######################+o+++o+++o+++o++#o+++++++o+++####o###o###o#######...",
    "..###########o#o#o#o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####################o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o#o#o#o#o#o########...",
    "..################o###o+o+o+o+o+o+o+o+o+o+o+++++++o####################+o+o+o+o+o+o+o+o#o+++++o+o+####o###o###o##########..",
    "..#################o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######################o+o+o+o+o+o+ooo+o+o+o+o###o#o#o#o#ooo#o#o#######..",
    "..###########################+++o+++o+++o+++++++o+########################++o+++o+++o+o+o+++o++#####o###o#o#####o#########.",
    "..###o#o#o#o#o#o#o#o###############o+o+o+o+o+o+o+######o####################+o+o+o+o+ooo+o+o+o###o#o#o#o#######o#o#o######.",
    "..#######################################+o+o+o+#############################+o+o+o+o#o+o+o+o#####o###o###########o########",
    ".####o#o#o#o#o#o#o#o#o#############################o#o#o#o#o##################+o+o+o+o+o+o+o###o#o#o#o#o#######o#o#o#o#####",
    ".#######o###o###########################o#######################################o+++o+++o+######o###o###o#######o###o######",
    ".####o#o#o#o#o#o#o#o#o#o###########o##oo###o#######o###o###o###o#################o+o+o+o+####o#o#o#o#o#o#o###o#o#o#o#######",
    ".#########o#o#o#o#o################################################################+o+o+######o###o###o###o###o###########.",
    ".####o#o#o#o#o#o#o#o#o#o#o#########o#########o#o#o#o#o#o#o#o#o#o#o##################+o+######o#o#o#o#o#o#o#o#o#o#o########.",
    ".###########o###o###o#######################################################################o###o###o###o###o###o#########.",
    ".####o#o#o#o#o#o#o#o#o#o#o#########o#######o###o###o###o###o###o#############################o#o#o#o#o#o#o#o#o#o#o########.",
    ".#########o#o#o#o#o#o#o#o#######################################################################o#o#o#o#o#o#o#o#o########..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o###############o#o#o#o#o#o#o#o#########..",
    ".#############o#########o###########################################ooo#############################o###o###o############..",
    ".####o#o#o#oo##o#o#o#o#o#o#o#o#####o###o###o###o###o###o########oooooooo+######o###o###o#############o#o#o#o#o###########..",
    ".#########################o##############################+o+ooooooooooo+o+######################o#####o#o#o#o#o#########...",
    "#####o#o#########o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo+o+o+####o#o#o#o#o#o#o#ooo###########o#o##########...",
    "########################################################ooooooooo+o+o+++o+++############################################...",
    "#####o#o#o#####o#o#o#o#o#o#o#o#####o###o###o###o###o###ooooooooooooo+o+o+o+o+######o###o###o############################...",
    "######################################################ooooo+ooo+ooo+o+o+++++o+##########################################...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###ooooooooooooooo+o+o+o+o+o+####o#o#o#o#o#o#####o#o#o#o#o###########....",
    "#####################################################oooo+o+o+o+o+o+o+++++++++#########################################....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o####oooooooooooooo+o+o+o+o+o+######o###o###o###o###o###o###############....",
    "###################################################oooo+ooo+ooo+o+o+++++++++##########################################.....",
    ".######o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o##oooo+o+o+o+o+o+o+o+o+o+o+####o#o#o#o#o#o#o#o#o#o#o##################.....",
    "..##############################o################++oo+++o+++o+++o+++++++++############################################.....",
    "...######o#o#o#o#o#o#o#o#o#############o###o###o###o+o+ooo+o+o+o+o+o+o+o+######o###o###o###o###o#####################......",
    "....################################################o+o+o#o+o+o+o+++++++############################################.......",
    ".....######o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o###o+o+o+ooo+o+o+o+o+####o#o#o#o#o#o#o#o#o#o#####################........",
    ".....##################################################+o+++o#o+o+++++###########################################..........",
    "......#######o#o#o#o#o#o#o#####o###o#o#o#o#o###o########+o+o+o+o+o+o+######o###o#############################..............",
    ".......##################################################+o+o+o+o+++######################################.................",
    "........#############o#o#####o#o#o#o#o#o#o#o#o#o##########+o+o+o+o+####o#o#o#o#o######################.....................",
    ".........###################################################o+++o+#################################........................",
    "..........#####################o###o#o#o#o#o#o#o#o###########o+o+######o###o#######################........................",
    "...........###################################################o+##################################.........................",
    "............#####################o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o###################..........................",
    "..............##################################################################################...........................",
    "..................#######################o#o#o#o#o#o###############o###o###o##################.............................",
    "......................#######################################################################..............................",
    ".........................######################o#o#o#o#o###########o#o#o#o##################...............................",
    ".............................##############################################################................................",
    ".................................####################o#o#################################..................................",
    ".....................................################################################......................................",
    ".........................................#########################################.........................................",
    ".............................................#################################.............................................",
    "................................................###########################................................................",
    "....................................................###################....................................................",
    "........................................................###########........................................................",
    "............................................................###............................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 17, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(ore);
    const streaks=[[48,28,12,0],[23,49,8,9],[72,47,15,17],[55,86,7,28]];
    for(const [x,y,width,start] of streaks){
      const age=t-start;
      if(age<0||age>width)continue;
      const u=x+R(age*2.14),v=y-R(4*sin(PI*age/width));
      const r=age>2&&age<width-2?3:1;
      for(let j=v-r;j<=v+r;j++)for(let i=u-3;i<=u+3;i++){
        if(ore.rows[j-ore.y][i-ore.x]==='+')dot(i,j,'o');
      }
    }
    return canvas;
  };
})();
return ironore_mono;
},
function(){
const goldbar_mono = (() => {
  // 金の延べ棒　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bar = { x: 0, y: 17, rows: [
    ".........................................................................###..............................................",
    "......................................................................########............................................",
    "....................................................................############..........................................",
    ".................................................................################.........................................",
    "...............................................................#########o#o#########......................................",
    "............................................................#########o##oo#o#o########....................................",
    "..........................................................##########ooooooooooo#########..................................",
    ".......................................................############o#ooo#ooo#ooo##########................................",
    ".....................................................#########o#ooooooooooooooooooo########...............................",
    "...................................................##########o#ooooooooooooooo#ooo#o#o########............................",
    "................................................##########ooooooooooooooooooooooooooooo#########..........................",
    "..............................................###########ooooooooooooooooooo#ooo#ooo#ooo##########........................",
    "...........................................#########o#ooooooooooooooooooooooooooooooooooooo#########......................",
    "........................................#########o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o########....................",
    "......................................##########ooooooooooooooooooooooooooooooooooooooooooooooo#########..................",
    "...................................###########oooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#########.................",
    ".................................#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..............",
    "..............................###########ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######.............",
    "............................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###............",
    ".........................############ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo###...........",
    ".......................#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "....................#########o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo######..........",
    "..................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o####.........",
    "...............##########ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oooooooo######o#####.........",
    ".............#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o####.........",
    "...........#########oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#######o#o#o#o###.........",
    "..........##oo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#ooooo#o#####........",
    ".........##ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo######o#o#ooo#o#o######........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#ooo#ooo#o#o###........",
    "........#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#######o#o#ooo#o#o#o#o#o#####.......",
    "........####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#ooooo#o#o#ooo#o#o####.......",
    ".......####o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo######o#o#o#ooo#o#o#o#o#o#o#o#####.......",
    ".......####ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######ooo#ooo#o#o#o#o#o#ooooo#o#####......",
    ".......####ooo#ooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#######o#o#ooo#o#o#o#o#o#o#o#o#o#o######......",
    "......####oooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo######ooo#ooooo#o#o#o#o#o#o#o#ooooo#o#o###......",
    "......#####o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#oooooooo########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......####ooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooo#######o#ooooooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o####.....",
    "......###o#ooo#o#o#o#o#ooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    "......###ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooo########ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooo#o####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#oooooooo########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....####oooooooooooooo#o#ooooooooooooooooooooooooooooooooo#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####....",
    ".....###oo#o#o#o#o#o#o#o#o#o#o#ooo###ooooooooo#ooooooooo#########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....###ooooooooooooooo#ooo#ooo#oooooo#ooooooooooooooo########o#o#ooo#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "....####ooooooooooooo#o#o#o#o#o#o#oooooo###oooooo#######o#o#ooo#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####...",
    "....###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooo########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....###oooooooooooooooo#ooo#ooo#ooo#ooo#############o#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...####oooooooooooooo#o#o#o#o#o#o#o#o#o#oooo####o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "...####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "...###ooooooooooooo#ooo#ooo#ooo#ooo#ooo#oooo####o#ooooooooooooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo###o#o####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.",
    "..####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#oooo####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#######o#o####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o####",
    "..####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo###o#ooooooooooooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooo#########o#o#o#o#####",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#############.",
    ".#####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#########o#o#o#o#######..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o#########...",
    ".###ooo##oooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo#####ooooooooooooooooooo#o#o#o#o#o#o#o#ooooooo#########o#o#o#o#o#########....",
    ".####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################.......",
    "####o#o######oooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#########o#o#o#o#o##########.........",
    "#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o############............",
    "####o#o#o#o#######ooooo#ooo#ooo#ooo#ooo#ooooo#####ooooooooooooooooooooo#o#o#ooooo#########o#o#o#o#o#########..............",
    ".##################o#o#o#o#o#o#o#o#o#o#o#oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o############################................",
    "..######o#o#o#o#######ooo#o#o#o#o#o#o#o#o#ooo#####ooo#ooo#ooo#ooo#ooo#ooooo#########o#o#o#o#o##########...................",
    "...##########o###########o#o#o#o#o#o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#############o###o###########.....................",
    "....########o#o#o#o#######ooooo#ooo#ooo#ooooo#####ooooooooooooooooooooo#########o#o#o#o#o#########........................",
    ".......######################o#o#o#o#o#o#oooo######o#o#o#o#o#o#o#o#o############################..........................",
    "........########o#o#o#o#######ooo#o#o#o#o#ooo#####ooo#ooo#ooo#ooo#########o#o#o#o#o##########.............................",
    "...........##########o###o#######o#o#o#o#oooo####o#o#o#o#o#o#o###########o###o###o#########...............................",
    ".............#######o#o#o#o#######ooooo#oooooo####oooooooooo##########o#o#o#o#o#########..................................",
    "...............######################o#o#o#ooo#####o#o#o#o############################....................................",
    ".................#######o#o#o#o#######ooo#oooo####ooooo#########o#o#o#o#o###########......................................",
    "...................##########o###o#######o#ooo#####o#########o###o###o###########.........................................",
    ".....................#########o#o#o#######oooo############o#o#o#o#o#o##########...........................................",
    ".......................####################ooo##############################..............................................",
    ".........................#########o#o#o#o##ooo########o#o#o#o#o#o#########................................................",
    "...........................##########o###o#ooo#######o###o###o#########...................................................",
    "..............................########o#o#o#o#####o#o#o#o#o##########.....................................................",
    "................................##################################........................................................",
    "..................................########o#o#####o#o#o#########..........................................................",
    "....................................#########o###o###########.............................................................",
    "......................................########o#o##########...............................................................",
    "........................................#################.................................................................",
    "..........................................############....................................................................",
    "............................................########......................................................................",
    "..............................................###........................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 17, 1, 1);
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

  const { round:R, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(bar);
    if(t<=28){
      const x=15+R(t*3.17);
      const y=46+R(min(x-15,30)*.54)-R(max(0,x-45)*.41);
      glint(x,y,3);
      if(x>45)stroke(x-6,y+2,x,y,1,'o');
    }
    const r=R(11*pulse(t,26,32,33,41));
    if(r){
      disk(104,38,R(r*.37),'o');
      glint(104,38,r);
    }
    return canvas;
  };
})();
return goldbar_mono;
},
function(){
const plank_mono = (() => {
  // 木の板　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const timber = { x: 0, y: 11, rows: [
    "......................................................................................###................................",
    ".....................................................................................#####...............................",
    "...................................................................................#########.............................",
    ".................................................................................#############...........................",
    "................................................................................######o#o#######.........................",
    "..............................................................................########oo##########.......................",
    "............................................................................######o#ooooo#o#o#######.....................",
    "..........................................................................#######o#ooooo#o#o#o########...................",
    ".........................................................................#######ooooooooooooooo#o#######.................",
    ".......................................................................########ooooooo#o###o#ooooo########...............",
    ".....................................................................#######ooooooooo#####ooooooooo#o######..............",
    "...................................................................######o#ooooooo#o###o#ooooooooo#o#o#######............",
    ".................................................................#######ooooooooooo##oooooooooooo#ooooo########..........",
    "...............................................................#########oooooo#o###o#ooooooooo###o#o#o#o#########........",
    "..............................................................######o#ooooooo#oo##ooooooooooo#ooo#ooo#o#o#o########......",
    "............................................................#########ooooo#o#o###ooooooooo###o#o#o#o###o#o#o#o#######....",
    "..........................................................########ooooooooooo##oooooooooo#oooooooo###oooooooooo#######...",
    ".........................................................########ooooooo#o#####ooooooo#####o#o#o###o#ooo#o#o#o#o#######..",
    ".......................................................#######ooooooo#ooo#o##oooooooo#o#o#ooo###o#ooooooo#ooo#ooo#o#####.",
    ".....................................................########ooooooo#o###o##oooooo#o#####o#o###o#o#ooooo#o#o#o#o#oo######",
    "...................................................#######ooooooooooo#o#o##oooooooo######oo##ooooooooooooooooooooo#######",
    "..................................................#######ooooooo#o###o#o##oooo#o#o#######o###o#o#ooooo#o#o#o#ooo#########",
    "................................................######o#ooooooooo#o#o#o##oooo#ooo###o###o##oo#ooooooo#ooo#oooo######o####",
    "..............................................#######o#ooooo#o#o#o#o#o##oooo#o#####o###o#o#o#ooooo#o#o#o#o#oo############",
    "............................................########ooooooooooo#ooooo##ooooooo###oo#####ooooooooooooooooooo#####o#o#o####",
    "...........................................########ooooooo#o###o#o#o##oooo#o#o###o#####o#o#ooooo#o#o#o#oo######o#########",
    ".........................................#######o#ooooooo#o#o#ooo###ooooo#ooo##oo#####ooo#ooooooo#ooooo#######o#o#o#o####",
    ".......................................######o#ooooooo#o#o#o#o#o###ooooo#o#o###o#####o#o#ooooo#o#o#ooo#####o#o#o#o#######",
    "......................................######ooooooooooo#ooooooo##oooooooooo#########oooooooooooooooo######o#o#o#o#o#o####",
    "....................................#######ooooooo#o#o###o#o###o#ooooo#o#o#########o#o#ooooo#o#ooo#########o###o#########",
    "..................................######o#ooooooo#o#o#ooo#o###ooooooo#ooo#########ooo#ooooooo#ooo#####o#o#o#o#o#o#o#o####",
    "................................########oooooo#o#o#o#o#o#####o#ooooo#o#o#o#######o#o#ooooo#o#oo######o#o#o#o#o#o#########",
    "...............................#######ooooooooo#ooooooo###ooooooooooooo#oooooo##ooooooooooooo#######o#o#o#o#ooo###o#o####",
    ".............................########ooooooo###o#o#o#####o#ooooooo#o###o#o#o###o#o#ooooo#oo########o###o###o###o#########",
    "...........................#######ooooooo#o#o#ooo#o###ooo#ooooooo#ooo#ooo#oo##oooooooooooo######o#o#o#o#o#o###o#o#o#o####",
    ".........................########ooooooo#o#o#o#o###o#o#ooooooo#o#o###o#o#o###o#ooooooooo#####o#o#o#o#o#o#o###o#o#o#######",
    ".......................#######ooooooooo#oooooo###oooooooooooooooo#ooooooo##ooooooooooo######o#o#o#o#o#oo##o#o#o#o#o#o####",
    ".....................########ooooooo#####o#o###o#o#ooooooo#o#o#####o#o###o#o#ooooooo#######o###o###o#o#####o###o#########",
    "....................######ooooooooooo#ooo#####ooooooooooo#ooo#o#o#ooo###o#ooooooooo#####o#o#o#oo##ooo###o#o#o#o#o#o#o####",
    "..................#######ooooooo#o###o#o###o#ooooooooo#o#o#o#o#o#o#o###o#oooooooo######o#o#o#o###o###o#o#o#o#o#o#o#######",
    "................########ooooooooo#oooo###oooooooooooooooo#o#oooooo##ooooooooooo#######o#o#ooo##oo###o#o#o#o#o#o#o#o#o####",
    "...............########ooooooo###o#o###o#o#ooooooo#o#o#####o#o#o###o#ooooooooo#####o###o#o###o#####o###o###o###o#########",
    ".............#######ooooooooo#ooo#o###ooooooooooo#ooo#ooo#ooo###o#oooooooooo######o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o####",
    "...........######o#ooooooo#o#o#o#####ooooooooo#o#o###o#o#o#o###o#ooooooooo#####o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#######",
    ".........#######ooooooooooo#oooo##ooooooooooooo#o#ooooooo###oooooooooooo######o#o#o#oo##ooo#o#o#o#o#o#o#ooo###oo##o#o####",
    "........#######ooooooo#o###o#o###o#ooooooo#o###o#o#o#o#####ooooooooooo#########o###o###o###o###o###o###o#o###o###########",
    "......######o#ooooooo#o#o#ooo##oooooooooo#o#o#ooo#oo###oooooooooo#oo######o#o#o#o#o###o###o#o#o#o#o#o#oo##ooo###o#o#o####",
    "....#########ooooo#o#o#o#o###o#ooooooo#o#o#o#o#o#####o#ooooooooo#oo######o#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o###o#######",
    "...#######ooooooooo#oooooo##ooooooooo#o#oooooo###oooooooooooooooo#####o#o#o#ooo###oo##o#o#o#o#o#o#ooo###oo##o#o#o#o#####.",
    "..#######ooooooo###o#o#o###ooooooo#####o#o#o###o#ooooooooo#o#oo########o###o#o###o#####o###o###o#o#####o###############..",
    ".#####ooooooo#o#o#ooo#o###ooooooo#o#o#ooo#####ooooooooooo#ooo#######o#o#o#oo##oo##o#o#o#o#o#o#ooo###o###o#o#o#o#######...",
    "#######ooooo#o#o#o#o###o#o#ooo#o#o#o#o#####o#ooooooo#o#o#ooo#####o#o#o#o#o###o###o#o#o#o#o#o#o#####o#####o###o#######....",
    "#########ooooooooooo##ooooooooo#ooooo##ooooooooooooooooooo######o#o#o#oo###oo###o#o#o#o#o#o#oo##ooo###o#o#o#o######......",
    "###########ooo#o#o###o#o#o#o###o#o###o#o#ooooooo#o#o#ooo#######o###o#o###o#####o###o###o###o###o#################........",
    "####o#o######oooo##oo#ooo#o#o#ooo###o#ooooooooooo#ooooo#####o#o#o#ooo###o###o#o#o#o#o#o#o###o#o###o#o#o#o#######.........",
    "#####o#o#######ooo#o#o#o#o#o#o#o###o#ooooooo#o#o#o#oo########o#o#o###o#o###o#o#o#o#o#o#o###o#o###o###o########...........",
    "####ooo#ooo######oooooo#oooooo##ooooooooooooooooooo#####o#o#o#ooo###o#o#o#o#o#o#o#o#ooo#o#oo##o#o#o#o#######.............",
    "#####o#o#o#o######oo#o#o#o#o###o#o#ooooooo#o#o#oo##########o###o###o###o###o###o###o###o#o################...............",
    "####o#o#o#o#o#o#####ooooo#ooo#ooo#ooooooo#ooo#oo######o#o#o#o###o#o#o#o#o#o#o#o#o#o###oo##o#o#o#o########................",
    "#####o################oooo#o#o#o#ooooo#o#o#ooo#######o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###o###o#########..................",
    "####ooo#ooo#ooo#########oooooooooooooooooooo######o#o#o#ooo#o#o#o#o#o#o#o#o#ooo###ooo###o#o#o#o######....................",
    "#####o#o#o#o#o#o#o########oo#o#ooooo#o#ooo#########o###o###o###o###o###o###o#####o##################.....................",
    "####o#o#o#o#o#o#o#o#o#######ooooooooo#ooo#####o#o#o#o#o###o#o#o#o#o#o#o#o#oo##ooo###o#o#o#o#######.......................",
    "#####o#ooo#ooo#o#o#o#o#######ooo#o#o#oo######o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#####o###o######.........................",
    "####ooooooo#ooooooo#ooo##o######ooooo#######o#o#o#oo##o#o#o#o#o#o#o#o#oo####oo##o#o#o#o#######...........................",
    "#####o#o#o#o#o#o#o#o#o#o###o#####ooo#######o###o#o#####o###o###o###o#o#####o#################............................",
    "####o#o#o#o#o#o#o#o#ooo#o###o###########o#o#o#oo##o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o######..............................",
    "#####o#o#o#o#o#o#o#o#o#o#o###o#o#####o###o#o#o###o#o#o#o#o#o#o#o#o###o#o#####o###o#######................................",
    "####ooo##########oo#ooooooo##oo#o###o#o#o#ooo#o#o#o#o#o#o#o#o#ooo###ooo###o#o#o#o######..................................",
    "#####o###o#o#o#o#####o#o#o#o###o#######o#o#####o###o###o###o###o###o#o################...................................",
    "####o#o#o#o#o#o#o#o###o#ooo#o#o#o###o#ooo###o#o#o#o#o#oo##o#o###o#oo##o#o#o#o#######.....................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o###o###o########.......................................",
    "####ooo#ooooooooooo#ooo##ooooo##o###o###o#o#o#o#o#ooo###o#o#o#oo##o#o#o#o########........................................",
    "#####o#o#o#o#o#o#o#o#o#o###o#o#########o###o###o#o#o###o###o#o#################..........................................",
    "####o#ooo#o#o#o#o#ooooo#o###ooo#o###o#o#o#o#o#o#o###o#o#o#ooo###o#o#o#o######............................................",
    "#####o###########o#o#o#o#o###o#o#####o#o#o#o#o#o###o#o#o#o###o###o#########..............................................",
    "####ooo#ooo#ooo###o#ooooooo#ooo#o###o#o#o#o#ooo###o#o#ooo###o#o#o#o#######...............................................",
    "#####o#o#o#o#o#o#o###o#o#o###o#o#######o###o#o#o###o###o################.................................................",
    "####o#o#o#o#o#o#o#o#o#o#ooo###ooo###o#o#o#oo##o#o#o#o###o#o#o#o#######...................................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o###o#o#o#o#####o###o######.....................................................",
    ".#####o#ooo#ooo#ooo#o#o#ooooo###o###o#ooo#o#o#o#ooo#o#o#o#o########......................................................",
    "..#########o#o#o#o#o###o#o#o#o#o###########o###o#################........................................................",
    "...#######o#o#o#o#o#o###o#o#o###o###o#o#o#o#o#o#o#o#o#o#o######..........................................................",
    "....#########o#o#o#o#o###o#ooo#######o#o#o#o#o###o###o########...........................................................",
    "......########o#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#######.............................................................",
    "........###########o#o#o#o#o#o#o#######o##################...............................................................",
    "..........########o#o#o###o#o#o#o###o#o#o#o#o#o#o#######.................................................................",
    "............#########o#####o#o#o#####o#o#o###o#########..................................................................",
    "..............########o#o#o#ooooo###o#o#o#o#o#o######....................................................................",
    "................#############o#o###################......................................................................",
    "..................########o#o#o#o###o#o#o#o######........................................................................",
    "....................#########o#######o##########.........................................................................",
    "......................########o#o###o#o#######...........................................................................",
    ".......................#####################.............................................................................",
    "..........................################...............................................................................",
    "............................#############................................................................................",
    ".............................##########..................................................................................",
    "................................#####....................................................................................",
    ".................................###....................................................................................."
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
    const t=frame%56;
    const shift=x=>R((x-59)*sin(t*PI/28)*.074);
    paint(timber,0,0,(x,y,c)=>dot(x,y+shift(x),c));
    const x=14+R(74*(1-cos(t*PI/28))/2);
    const y=61-R((x-14)*.57)+shift(x);
    stroke(x,y,x+9,y-4,1,'o');
    return canvas;
  };
})();
return plank_mono;
},
function(){
const rope_mono = (() => {
  // ロープ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const outer = { x: 0, y: 2, rows: [
    ".......................................................#######...............................................",
    ".........................................########################............................................",
    "........................................###########################..........................................",
    ".......................................#######o###########o#o##############..................................",
    "...................................##########o###o###o###o###o###############................................",
    ".............................#############o#o#o#o#o#o#o###o#o#o#o#############...............................",
    "...........................####################o#o#o#o#o#####o#o###o###########..............................",
    "..........................########o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............................",
    "..........................#######o###o#o#o###o###o#o#o#o#o###o#o#o#o#####o#######............................",
    ".........................#####o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o###o#o#o#########.......................",
    "........................#########o#o#o#o#o#o#######o#o#o#######o#o#o#######o############.....................",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###ooo#o#o###o#o#o#o##########....................",
    "....................#############o###o#o#o#o#o#o#o##oooo#o#o#o#o#o#o#o###o#o#o#o##########...................",
    "..................########o#o#o###o#o#ooooooooo###o#ooooooo###o#ooooo#o#o#o#o#o#o###o#####...................",
    ".................######o###o###o#######ooooo#o#o#####ooo#o#o####oooo#######o#o#o###########..................",
    "................######o#o#o#o#o#o#o###o#ooooo#ooo###o#ooo#o#o#o#ooooo#o###o#o#o#o###o#o#####.................",
    "...............######o###o#o#o#o#o#o#####ooooo#o#o###ooo#o#o#####ooo#o###o#o#o#o#o###o######.................",
    "..............####o#o#o#o#o#o#ooooo#o###o#ooooooo#o#o#ooooooo###ooooooo###ooooo#o###o#o#o####................",
    "..............#####o#o#o#o#o#o#o#o#o#######ooo#o#######ooo#o#####ooo#o#o###ooo#o#####o#o######...............",
    "..............####o#o#o#o#o#o#ooo#ooo#o###o#ooooo#o###ooo#ooo###ooooo#o###ooo#ooo###o#o#o#o#####.............",
    ".............####o###o###o###ooooo#o#o#o#####o#o#o#o#o#o#o#o#o###ooo#o###o#ooo#o#o###o#o#o########...........",
    ".............#############o#o#ooooooooo#o###ooooooo###ooooooo###ooooooo###ooooooo###o#o#o#o########..........",
    "...........########o###o#########ooooo#o#######o###o###o###o#####o#o#######ooo#o#####o#o#o#o#######..........",
    "..........######o#o#o#o#o#o#####o#ooooooo#o#o#o###o#o#o#####o###o#ooo#o#o#ooo#ooo###o#o#o#o###o#####.........",
    ".........########o#o#o#o#o#o#o###o#o#o#o#o#o#o###################o###o###ooo#o#o#####o#o#o#o#o######.........",
    "........####o#o#o#o#ooooooooo#o###o#ooo#o#o#########################o###o#ooooo#o#o#ooooo#o###o#o####........",
    ".......####o###o#o#o#o#o#o#o#o#o########################..###############o#o#o#o####oooo#######o#####........",
    "......####o#o#o#o#o#ooooo#ooo#o#o###o###########...........#########o###o#ooo#o###ooooooo#o#o#o#o####........",
    "......#######o#o#o#ooooooooo#o#o#o###o#########..................########o#o#o#o#o#ooo#o#o###o#o#o###........",
    "......####o#o#o#o#o#o#ooooooooooo#o######.........................########o#o#o#o#ooooooo###o#o#o#o###.......",
    "......#####################ooo#o###o####...........................########o######oooo#o#####o#o######.......",
    "......####o#o###########o#o#o#o#########.............................#######o###o#ooo#o#o###o#o#o#o####......",
    "......#########o#o#o#########o#########.................................###o#####ooo#o#o#####o#o#o#o####.....",
    "......####o#o#o#o#o#o#o#o###o#o######....................................#####o#ooooooo###o#o#o#o#o######....",
    ".....######o#o#o#o#o#o#o###o######.......................................######o#o#o###o####oo#o#o########...",
    "....####o#o#o#ooo#ooo#ooo#o#o#####........................................######o#ooo#o#o#ooo#o#o#o#o#####...",
    "....#####o#o#o#o#o#o#o#o#o###o####.........................................######o#o#o###ooooo#o#o###o####...",
    "...#####o#o#o#ooooooooooooo#######...........................................#####o#o###ooooooo#o###o#o####..",
    "..#####o#o#o#o#ooooooooo#o#######.............................................#####o#####ooo#o#o#######o###..",
    "..####o#o#o#o#ooo#o#o#ooo######...............................................####o#o#ooooooo#o#o#o#o#o####..",
    ".####o###o#o#o###o###o###o###.................................................#######o#ooo#o#o#o#####o#####..",
    ".###o#o#o#o#o#o#######o#o#####................................................####o#ooooooooo#o###o#o#o####..",
    ".#############################.................................................######o#o#o#o#######o#o#o###..",
    ".###o#o#o#####o#o#o#o#o#o#####..................................................####o#ooo#o#o###o#o#o#o####..",
    ".####o#####o#o#o#o#o#o###o####...................................................####o#o#o#o#####o#o#o#####..",
    ".#######o#o#ooooooooooo#o####....................................................#####o#o#o###o#ooo#o#o####..",
    ".######o###o#o#o#o#o#o#o####.....................................................######o#######ooo#o#o#o###..",
    ".#####o#o#ooo#ooooooo#o####......................................................###o#o###o#o#ooo#o#o#o#####.",
    "..###o#o#o#ooooooooo#o#####......................................................########o##oooo#o#o#o#######",
    ".###o#o#o#ooooooooo#o#o####......................................................#####o#o#ooooooooo#o###o####",
    ".######o#o#ooo##############.....................................................######o#ooooo#o#o#o#########",
    ".###o#o#o#ooo#o#o###########......................................................####ooooooo#ooo#o###o#o####",
    "#####o#o#o###o#####o#o#o####.......................................................####o#o#o#o#o#o###o###o###",
    "####o#o#o#o#o###o#o#o#o####........................................................###ooooooooo#o###o#o#o####",
    "###o#o#o#######o###o#o#####.......................................................#####o#o#o#########o#o#####",
    "####o#o#o###o#ooo#ooo#o###........................................................####o#o#o#o###o#o#o#o#o####",
    "#####o#####o#o#o#o#o#o####.......................................................####o#o#o#######o#o#o###o###",
    "####o#o###o#ooooooooooo####......................................................###########o#o#ooo#o#o#o###.",
    "###o#######o#o#ooooo#o######.....................................................##############ooo#o#o#o####.",
    "####o###o#ooo#ooooo#o#o#####......................................................####o#o#ooooooo#o#o#o#o###.",
    "#######o#o#o#ooooo##########......................................................#####o#ooooooooo#o#o#o###..",
    ".#####o#o#ooooooo#o###o#o###......................................................####ooooooooooooo#o#o#####.",
    "..#####o#o#ooo#########o####.....................................................######o#o#o#o#o#o#o########.",
    "..####o#o#ooo#o###o#o#o#####....................................................####o#ooo#ooo#ooo#o#o#######.",
    "..###o#o#o#o#o###o#o#o######...................................................####o#o#o#o#o#o#o#o##########.",
    "..####o#o#o#o###o#ooooo#o####..................................................#####o#o#o#o#o#o#####o#o#o###.",
    "..#####o#o#####o#o#o#o#o######.................................................########################o####.",
    "..####o#o#o###o#o#ooooooo#o####................................................#####o#o#######o#o#o#o#o#o###.",
    "..###o###o###o#o#o#ooo###o#####.................................................#####o###o###o###o#o#o######.",
    "..####o#o#o#o#ooooooooo#o#o####...............................................######ooooo#o#ooooo#o#o#o####..",
    "..#####o#######o#ooo#######o###.............................................#######o#ooooooooo#o#o#o#######..",
    "..####o#o###o#ooooooo###o#o#####...........................................#######ooooooooooooo#o#o#o#####...",
    "...########o#o#oooo####o#o########.........................................####o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...#####o#o#o#ooooo#o#o#ooooo######........................................#####o#ooooooooooooo#o#o#o####....",
    "...########o#o#oo######o#o#o########.......................................########o###o#o#o#o#o###o####.....",
    "....######o#o#o#o#o###ooo#ooo#o#####....................................######o#o###o#o#o#o#o#o#o#o####......",
    ".....####o#o#o#o#o###o#o#ooo#o###o###.................................#######o###o#######o#o#o#########......",
    "......####o#o#o#o###o#ooooooo###o#######.............................#########ooo#o#o###########o#o####......",
    ".......####o#o#o###o#o#oooo####o##########...........................######o#o#ooo#####################......",
    ".......###o#o#o#o###o#ooooo#o#o#o#o########.........................######o#o#ooooooo#o#o#o#o#o#o#o####......",
    "........#####o#####o#o#ooo###o#o#o###o######..................#############o#o#o#ooooooooo#o#o#o#o#####......",
    "........####o#o#o#o#ooooooo###ooooooo###o#########...........###########o###o#ooooooooooo#o#o#o#o#o####......",
    "........###o#######o#oooo######o#o#o###o###########..##################o#######o#o#o#o#o#o#o#o#o######.......",
    "........####o#o###o#o#ooo#o#o#ooooo#o###o#########################o#o#ooo#o###o#o#ooo#ooo#o#o#o#o####........",
    ".........####o###o#o#o#o#o###o#o#oo####o#o###o###################o###o#o#o#####o#o#o#o#o#o#o#o######.........",
    ".........#####o###o#o#ooo###ooooooo#o#o#ooo#o###o#####o#o#o###o#o#o#ooooooo#o#####o#o#o#o#o#o######..........",
    "..........#########o#o#o###o#o#ooo#####o#o#o###o###o#######o#######o#o#ooooo###########o###o######...........",
    "..........########o#o#o#o###o#ooooo###ooo#ooo###o#ooo#o###ooo#ooo###o#ooooooo#o#o#o#############.............",
    "...........########o#o#o#o#o#o#ooo#####o#ooo#o#o#o#o#o###o#o#o#o#o###o#o#o#ooooo#o###o###o######.............",
    ".............#####o#o#o#o###ooooooo###ooooooo###ooooooo###ooooooo#o###o#ooooooooo#o#o#o#o#o####..............",
    "...............####o#o#o###o#o#ooo#####o#ooo#####o#ooo#####o#o#ooo#####o#o#o#o#o#o#o#o#o#######..............",
    "................####o#o#o###o#ooooo###ooo#ooo###o#ooooo#o#o#o#ooooo#o###o#ooo#o#o#o#o#o#o#o####..............",
    ".................####o###o#o#o#o#o#####o#ooo#o###o#o#oo####o#o#oooo##o###o#o#o#o#o#o#o###o####...............",
    ".................#####o#o###o#o#o#o###ooooooo#o#o#ooooooo###ooooooooo#o###o#o#o#o#o#o#o######................",
    "..................#####o###o#o#o#o#####o#oooo######o#ooo#######o#ooooo#########o#o#o########.................",
    "...................#####o###o#o#o#o#o#o#o#ooo#o###ooo#ooo#o###ooo#ooo#o#o#o###o#o#o########..................",
    "...................##########o#o#o#####o#o#o#o###o#o#ooooo###o#o#o#o#o#o#o###############....................",
    "....................##########o#o#o#o###o#o#ooo###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    ".....................##########o#o#####o#o#o#o#####o#o#o#o#####o###o#o#o#o#o#########........................",
    ".......................#########o#o#o###o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#####.........................",
    "............................#####o###o###o#o#o#o#o#o#o#o#o#o#o#####o#o###o###o#####..........................",
    ".............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o########..........................",
    "..............................#####o#######o#o#o#######o#o#o#o####################...........................",
    "...............................#############o#o#o#o###o#o#o#o#o#o#o#############.............................",
    "................................#############o###o#####o#o###o###o########...................................",
    "..................................##############o#o###########o#######.......................................",
    "..........................................###########################........................................",
    "............................................########################.........................................",
    "...............................................#######......................................................."
  ] };

  const inner = { x: 20, y: 22, rows: [
    "............................##########...............................",
    "...........................#############.............................",
    ".........................########################....................",
    "....................##########o#o#o#o##############..................",
    ".................############o###o###o##############.................",
    "...............###########o###o#o#o#o#o#o############................",
    ".............##########o###o#######o#o#o#######o######...............",
    "............######o#o#o#o#o#o#####o#o#o#o#o###o#o#o####..............",
    "............#####o###o#o#o#o#o#o#o###o#o#o#o#####o######.............",
    "............####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o####............",
    "...........##########o#o#o#o#o#o#####o#o#o#o#####o#o#####............",
    "...........#####o#o#o#o#o#ooo#ooo###o#ooo#o#o###o#o#o######..........",
    ".........############o###ooooo#o#o###ooooo#o#####o#o#o########.......",
    "........######o#o#o#####o#ooooooo#o#o#ooooooo###o#o#o#o########......",
    ".......########o###o#######ooooo#o#####ooo#o#####o#o#o#o#######......",
    "......####o#o#o#o#o#o#o###o#ooooo#o###ooo#ooo###o#o#o#o###o#####.....",
    ".....####o###o#o#o#o#o#o#####ooo#o#o#o#ooo#o#####o#o#o#o#o######.....",
    "....####o#o#o#o#ooooooo#o###o#ooooo###ooooooo###ooooo#o###o#o####....",
    "...####o###o#o#o#ooo#o#o#######ooo#o###ooo#o#####ooo#o#o###o#####....",
    "...###o#o#o#o#ooooooooooo#o###ooo#o###ooo#o#o#o#ooooo#o###o#o####....",
    "..#######o###o###o#ooooo#o#o#####o#o#o###o#o####oo#o#o###o#o#o####...",
    "..####o#o#o#o#o#o#o#ooooooo#o#o#######o#o#o###ooooooo#o#o#o#o#o###...",
    "..#####################o#o#o###############o###ooo#o#######o######...",
    "..####o#######o#######o#o#################o#o#ooo#o#o###o#o#o#o###...",
    "..#######o#o#o#o#o#o#####o#######.###########o#o#o#o#####o#o#o####...",
    "..######o#o#ooooooo#o#o#########...###.#####o#ooooo###o#ooo#o#o####..",
    "..#####o#o#o#o#o#o#o#o#o####...........########o#######ooo#o#o#o###..",
    "..####o#o#ooo#ooo#ooo#o#####............######o#o###o#ooo#o#o#o#####.",
    "..###o#o#o#ooooooooo#o######...............####o#####ooooo#o#o#######",
    ".###o#o#o#ooooooooooo######................###o###o#ooooooo#o###o####",
    ".######o#o#ooo###########..................########ooooo#o#o#########",
    "####o#o#o#o#o#o#o#o#o#####.................#####o#ooo#ooo#o#o#o#o####",
    "#####o#o#o###o############..................#####ooo#o#o#o#######o###",
    "####o#o#o#o#####o#o#o#####...................###ooooooo#o###o#o#o####",
    "###o#o#########o#o#o#####...................#####o#o###o#######o#####",
    "####o#o#o###o#ooo#ooo###...................#####o#o#o#####o#o#o#o####",
    "#####o#####o#o#o#ooo#####..................##############o###o###o###",
    "####o#o#o#ooooooooooo#####.................#####o#o#o#o#o#o#o#o#o####",
    "###########o#ooooo########..................###########ooo#o#o#o####.",
    "####o###o#ooooooo#o###o###................######o#ooooooooo#o#o#o###.",
    "#######o#o#ooooo#o###o####...............########ooooooooo#o#o#####..",
    ".#####o#o#ooooo#o###o#o######............#####o#ooooooooooo#o#o####..",
    "..#####o#o#ooo#####o#o########...........######o#o#o#o#o#o#o#######..",
    "..####o#o#ooo#o###ooo#o#o#####.###...#########o#o#ooo#ooo#o#o######..",
    "...####o#o#o#o###o#o#o#############.#########o###o#o#o#o#o#o#######..",
    "...###o#o#o#o###o#ooooo#o#o#################o#o#######o#######o####..",
    "...####o#o#####o#o#ooo#####o###########o###o#o#####################..",
    "...###o#o#o#o#o#o#ooooo###o#o#o#######o#o#ooooooo#o#o#o#o#o#o#o####..",
    "...######o#####o#o#ooo###o#o#o###o###o###o#o#ooooo###o###o#o#o#####..",
    "....####o#o###o#ooooo#o#o#ooooo###ooooo###ooooooooooooo#o#o#o#o###...",
    "....###o#######o#ooo#######ooo#####ooo#####o#o#o#ooo#o#o#o#o######...",
    "....####o#o###o#o#ooo###o#ooooo###ooooo#o###o#ooo#ooo#o#o#o#o####....",
    ".....####o###o#o#o#o#o###o#ooo###o#o#ooo#o###o#o#o#o#o#o#o######.....",
    ".....#####o###o#o#ooo###ooooooo###ooooooo#o###o#o#o#o#o#o#o####......",
    "......#########o#o#o###o#o#ooo#####o#ooooo#####o###o###o######.......",
    "......########o#o#o#o###o#ooooo#o#o#o#ooooo#o#####o#o#o######........",
    ".......##########o#o#o###o#oooo####o#o#ooooo#o##############.........",
    "..........######o#o#o###o#ooooo#o###ooooooooo#o#o#o#o#####...........",
    "............###o###o#######o#o#o#######o#o#o#o#o##########...........",
    "............####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####............",
    ".............####o###o###o#o#o#o#o###o#o#o#o#o###o#######............",
    "..............####o#o#o###o#o#o#o#o#####o#o#o#o#o#o######............",
    "...............####o#######o#o#o#o#########o###o########.............",
    "................############o#o#o#o#o#o###o###########...............",
    ".................############o###o###o##############.................",
    "..................##############o#o#o#o##########....................",
    "....................########################.........................",
    ".............................#############...........................",
    "...............................##########............................"
  ] };

  const tie = { x: 1, y: 45, rows: [
    "...................................##...................",
    "................................########................",
    "...............................##########...............",
    ".............................#######o#####..............",
    "...........................######o#o#o#o###.............",
    "..........................######o#ooo#o#o###............",
    "........................#####o#ooooooo#oo###............",
    "......................######o#o#o#o#o#o#o###............",
    ".....................######o#ooooooooo#o#o###...........",
    "....................####o#o#o#ooo#ooo#o#o###............",
    "..................#####ooooooooooooooo#oo####...........",
    "................######o#o#o#o#o#o#o###########..........",
    "...............######o#ooooooooo#o#######o#####.........",
    ".............#####o#o#ooo#ooo#o#o#####o#o#o#o###........",
    "...........#####oo#ooooooooooo######oo#ooo#ooo###.......",
    ".........#######o#o#o#o#o#o#o#######o#o#o#o#o####.......",
    "........#####o#ooooooooooo#o#####o#ooooooooo#o###.......",
    "......######o#ooo#ooo#o#o#######o#ooo#ooo#o#o#o###......",
    ".....####o#ooooooooooo#oo######ooooooooooo#ooo###.......",
    "....####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######.....",
    "...####o#ooooooooo#o#o#####o#ooooooooooo#o#o########....",
    "..####o#o#ooo#ooo#o#######o#o#ooo#ooo#o##############...",
    ".###oo#ooooooooooo#####ooooooooooooooo######oo#ooo####..",
    ".###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o#o####.",
    ".####o#ooooo#o#######o#ooooooooo#o#o#####o#ooooo#o#o###.",
    "####o#o#o#o#o#####o#o#ooo#ooo#o#o#######o#ooo#ooo#o####.",
    ".###oo#ooo#o#####o#ooooooooooo#o#####o#ooooooooooo#oo###",
    ".###o#o#o#######o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o####.",
    ".####o#o#####o#ooooooooooo#o#######o#ooooooooo#o#o#o###.",
    "..####o#o###o#ooo#ooo#o#o#o#####o#o#o#ooo#ooo#o###o####.",
    "...########ooooooooooo#ooo#####ooooooooooooooo##oo####..",
    "....######o#o#o#o#o#o#o#######o#o#o#o#o#o#o#####o####...",
    ".....####o#ooooooo#o#o#####o#o#ooooooooo#o###o#o####....",
    "......####o#o#ooo#o#o#####o#o#ooo#ooo#o#o###o#o####.....",
    ".....###oo#ooooooo######oo#ooooooooooo#####oo#####......",
    "......####o#o#o#o#######o#o#o#o#o#o#o###o#o######.......",
    "......###o#o#o#o#####o#ooooooooooo#o###o#o#####.........",
    "......####o#o#######o#ooo#ooo#o#o###o#o######...........",
    ".......####ooo###o#ooooooooooo#oo##ooo######............",
    "........########o#o#o#o#o#o#o#o###o#o#####..............",
    ".........######o#ooooooooo#o###o#o######................",
    "..........######o#ooo#ooo#o###o#o#####..................",
    "............###ooooooooooo##oo#o#####...................",
    "...........###o#o#o#o#o#o###o######.....................",
    "............###o#o#o#o###o#o#####.......................",
    "............####o#o#o###o#o#####........................",
    "............###ooo#o###ooo####..........................",
    ".............###o#o#o#o######...........................",
    "..............#####o#######.............................",
    "...............###########..............................",
    "................########................................",
    "...................##..................................."
  ] };

  const tail = { x: 57, y: 65, rows: [
    "...........######...............................................",
    "........###########.............................................",
    ".......########o######..........................................",
    "......####o###############......................................",
    ".....####o###o#o#o#########.....................................",
    ".....###o###o###o###o#######....................................",
    "....###o###o#ooooooo#o#o#####...................................",
    "...###o######oo#o#o###o######...................................",
    "...######o#ooooo#ooo#o###o#######...............................",
    "..######o#ooooo#o#o#o###o###########............................",
    "..###o#o#ooooooooo#o###o#o#o#########...........................",
    ".######oooooo#o###o#####o#o###o######...........................",
    "###o#ooooooo#o#o#o###o#o#ooo#o#o######..........................",
    "##o#o#o#o#o#o#o#####o#ooo#o#o#o########.........................",
    "###o#o#o#ooo#o###o#o#ooooooooo###o#########.....................",
    ".###o#o#o#o#########ooooo#o##################...................",
    ".##o#o#o#o#####o#ooooooo#o#o###o#ooo##########..................",
    ".###o#o#####o###ooooo#o#o#o#####o#o#o###o######.................",
    ".########o#o#o#ooooooooo#o###o#ooooooooo#o#####.................",
    "..##########o#o#o#o#o#o#########ooo#o#o#########................",
    "..###o#o#o#o#o#o#o#o#o#####o#ooooooo#o#o###o#########...........",
    "...#####o#o#o#o#o#o#o###o###ooooo#o#o#o#####o##########.........",
    "...####o#o#o#o#o#o#####o#o#ooooooooo#o###o#ooo##########........",
    "....######o###o###########ooooo#o#o#########o#o###o########.....",
    "......#######o#####o#o#o#ooo#ooo#o#o###o#ooo#ooo#o##########....",
    ".......#########o###o#o#o#o#o#o#o#######ooooo#o#o#o##########...",
    "........#######o#o#o#o#o#o#o#o#o###o#o#ooooooooo#o############..",
    "...........###o###o#o#o#o#o###o#######ooooo#o#o################.",
    "...........####o#o#o#o#o#o#o###o#o#ooooooooo#o#########o#o######",
    "...........#########o#o#o#######o#ooooo#o#o#o###o###o#o#o#o#####",
    "............###############o#o#o#o#ooooooo#o###o###o#o#ooo######",
    "..............################o#o#o#o#o###o#######o###oo##o#####",
    "..................#####o#o#o#o#o#o#o#o#o#####o#####o#ooo#o######",
    "....................####o###o#o#o#o#o#o#####o#####o#ooo###o#####",
    "....................#####o#o#o#o#o#o#####o#ooo###o#ooo###o#####.",
    ".....................#########o###o#########o#####oo##o########.",
    "......................#########o###o#o#o#o#o###o#ooo#o###o#####.",
    "........................########o###o#o#o#o#####o#o#o###o#####..",
    "............................#####o#o#o#o#o#o###o#ooo###o######..",
    ".............................#####o###o#o#o###o##oo###o#######..",
    ".............................######o#o#o#o#####ooo###o#o#####...",
    "..............................########o#o#o###o#o#o#o#o######...",
    "...............................##############o#ooo#o#o######....",
    "..................................############o#o#o########.....",
    "......................................#######o#ooo#o######......",
    ".......................................#######o#o#o#######......",
    ".......................................########o#o#######.......",
    "........................................################........",
    ".........................................##############.........",
    "...........................................##########...........",
    "............................................########............",
    ".............................................#####.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 19, 1, 1);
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const unwind=pulse(t,4,21,25,49);
    paint(outer);
    paint(inner);
    paint(tie);
    paint(tail,0,0,(x,y,c)=>{
      dot(x+R(4*unwind),y-R(max(x-76,0)*.33*unwind),c);
    });
    return canvas;
  };
})();
return rope_mono;
},
function(){
const brick_mono = (() => {
  // レンガ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const brick = { x: 0, y: 15, rows: [
    ".............................................................................########....................................",
    "...........................................................................###########...................................",
    ".........................................................................###############.................................",
    ".......................................................................###################...............................",
    "....................................................................########ooooooooo######..............................",
    "...................................................................########o#ooo#ooo#########............................",
    "................................................................#########oooooooooooo#o#######...........................",
    "..............................................................#########ooo#ooo#o#o#o#o#o#######..........................",
    "............................................................########ooooooo#ooo#ooo#ooo#ooo#####.........................",
    "..........................................................########oo#ooo#o#o#o#o#o#o#o#o#o#o#####........................",
    "........................................................#######oooooooooo#ooo#ooo#ooo#ooo#ooo#########...................",
    ".....................................................##########ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########..................",
    "....................................................#######oooooooo#ooo#ooo#ooo#oo###oo#ooo#ooo##########................",
    ".................................................########ooo#ooo#o#o#o#o#o#o#o#o#######o#o#o#o#############..............",
    "...............................................#######ooooooooooo#ooo#ooo#ooo###########o#ooo#ooo#oo########.............",
    ".............................................########o#ooo#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o########...........",
    "...........................................#######ooooooooo#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#o#######.........",
    ".........................................########ooo#ooo#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#######........",
    "......................................########ooooooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#######ooo#ooo#ooo#oo#######......",
    ".....................................#######oo#ooo#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#########....",
    "..................................#######oooooooooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o######oo#ooo#ooo#ooo#######...",
    "................................#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo########################oo#o#o#o#o#o#o#o#######..",
    "..............................#######oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo####o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooooo#####.",
    "............................#######ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooo################oooo#o###o#o#o#o#o#ooo#######",
    "..........................######ooooooo#ooo#ooo#ooo#ooo#oo#######oo#ooo#oooooo####o#o#####ooooo#o####oo#ooo#ooo#####o####",
    ".......................#######oo#ooo#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#ooo########oooo#o#o#o###o#o#o#ooo###########",
    "......................######ooooooooo#ooo#ooo#ooo#ooo###############o#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooooo#######o######",
    "...................######o#ooo#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#oo#oooo#o#o#o#o#o#o#o#oo################",
    ".................######oooooooo#ooo#ooo#ooo#ooo#ooo#########o#o#########ooo#ooo#ooooooo#ooo#ooo#ooo#oooo######o#o#o#o####",
    "...............######ooo#ooo#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#oo##########o#########",
    ".............######oooooooooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooooo#######o#o#o#o#o######",
    "...........#####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oo##########################o#o#o#o#o#o#o#o#o#o#oo############o###o#######",
    "........######ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#####ooooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o####",
    ".......######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####################oooo#o#o#o#o#o#o#o#oo##########o###o###o#########",
    "....######ooooooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#oooo####o#o#o#o#####ooo#ooo#ooo#ooo#ooooo#######o#o#o#o#o#o#o#o#o######",
    "...####ooo#ooo#o#o#o#o#o#o###o#o#o#o#######o#o#o#o#o#ooo#############o###o#o#o#o#o#o#oooo############o###o###o###o#######",
    "..####ooooooooo#ooo#ooo#oo####o#oo##########ooo#ooo#oooooo########ooo####oo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####ooo#o#o#o#o#o#o#o#o#o#####o###############o#o#o#o#o#oo######ooo#o###o#o#o#o#oooo##########o###o###o###o###o#########",
    "######ooo#ooo#ooo#ooo#ooo#ooooo################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "########oooo#o#o#o#o#o#o#o#o#####################o#o#o#o#o#ooooo#o#o#o#o#o#o#oooo############o###o###o###o###o###o#######",
    "##########ooooo#ooo#ooo#ooo#######o#o#o#o#o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#####o#o#o#o####",
    "###########o#ooo#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#oooo##########o###o###o###o###o#######o#########",
    "######o#######ooo#ooo#ooooo#####o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooooo#######o###o#o#o#o#o#o#o#o#o#o#ooooo#o#o######",
    "#####o#o########oooo#o#o#ooo########################oo#o#o#o#o#o#o#o#oooo############o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#######ooooo#ooo#oo####o#o#o#o#o#o#####ooooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o########oooo#o#o#ooo################oooo###o#o#o#o#o#ooo###########o###o###o###o###o###o###o###o###o#########",
    "######o#o#o#o#o#######ooooooo#oooo####o#o#####ooo#o####oo#ooo#ooooo#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#########ooooo#o#ooo########oooo#o#o###o#o#o#ooo#############o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o##########oo#ooooo######oooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o##########oo#o#o#oo#oooo#o#o#o#o#o#o#ooo###########o###o###o###o###o###o###o###o###o###o###o#########",
    "######o#o#o###o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooooo#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#####o#o#o#o#o#######ooooo#o#o#o#o#o#o#o#o#ooo#############o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o###o#o#o#o#o#o#o######oooooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o#o#o#o#o#o#o#o#o#o#o#######o#ooo#o#o#o#o#ooo###############o###o###o###o###o#######o###o###o###o###o#############",
    "######o#o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo#ooooo#######o###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o###o######",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo#############o###o###o###o###o###o###o#o#o###o###o###o###o###############",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o###o###o###o###o###o###o###o###o###o#######################..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######...",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o###o###o###o###o###o###o###o###o###o###o###################....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o###o###o###o###o###o###o###o###o###o###o###################......",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######.......",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o###o###o###o###o###o###o###o###################........",
    ".###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    ".########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#######o###o###o###o###o###o#######################..........",
    ".###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###o###o#########.............",
    ".####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o#o#o###o###o###o###o########################...............",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    ".##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o######################...................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########.....................",
    ".############o###o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o###o###o########################.......................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........................",
    "...####################o#o#o#####o#o#o#o#o#####o###o#######o###o###o#########################............................",
    "....######o###o#o#o#o#o#o#o#o#####o#o#o#ooo###o#o#o#o#ooo#o#o#o#o#o#o#o###o###o###o########..............................",
    ".....############o###o###o#o#o#o#o#o#o#o#o#######o###o###o###o###o#######################................................",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................................",
    ".........####################o#o#o#o#o#o#o#####o###o###o###o########################.....................................",
    "..........########o###o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o###o###o###o###########.......................................",
    ".............############o###o###o#o#o#o#o#######o###o###o######################.........................................",
    "..............########o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#########...........................................",
    "................#####################o#o#o#####o###o########################.............................................",
    "..................########o#o#o#o#o#o#o#o#o###o#o#o###o###o###o##########................................................",
    "....................#############o###o#o#o##############################.................................................",
    ".....................#######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o########....................................................",
    ".......................############################################......................................................",
    ".........................#########o#o#o#o#o###o###o###o##########........................................................",
    "...........................##########o###o####################...........................................................",
    ".............................#######o#o#o#o###o#o#o#o########............................................................",
    "..............................############################...............................................................",
    "................................##########o###o#########.................................................................",
    "..................................####################...................................................................",
    "....................................################.....................................................................",
    "......................................###########........................................................................",
    "........................................#######..........................................................................",
    ".........................................###............................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 18, 1, 1);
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const lift=max(0,1-((t-11)/8)**2);
    const knock=pulse(t,13,19,20,24)-.6*pulse(t,24,26,27,30);
    paint(brick,0,0,(x,y,c)=>{
      const tip=max(0,knock>0?x-39:39-x);
      dot(x,y-R(9*lift)-R(abs(knock)*tip*.1),c);
    });
    return canvas;
  };
})();
return brick_mono;
},
function(){
const chain_mono = (() => {
  // 鎖　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const links = { x: -2, y: -2, rows: [
    "..................................................................................................#########..................",
    "...............................................................................................################..............",
    ".............................................................................................####################............",
    "...........................................................................................#########o#o#o#o########..........",
    "..........................................................................................#########o###o###o########.........",
    ".........................................................................................#####o#o#ooo#ooo#o#o#o######........",
    "........................................................................................#########o#o#o#o#o#o#o########.......",
    ".......................................................................................#####o#o#ooooooo#o#o#o#o#o#o####......",
    "......................................................................................#####o#ooo#ooo#o#o#o#o#o#o###o####.....",
    ".....................................................................................#####ooooooooooooooooooo#ooo#o#o####....",
    "....................................................................................#######o#o#o#o#o#o#o#o#o#o#o#o########...",
    "...................................................................................#####o#ooooooooooo#o#o#ooooooo#o#o#o###...",
    "..................................................................................#####o#ooo#ooo###o###o###o#o#o#o#o#######..",
    ".................................................................................#####ooooooooooo#o#######o#o#ooooooo#o####..",
    "................................................................................#######ooo#o#o#################o#o#o#o######.",
    "...............................................................................#####o#ooooooooo#o#############o#ooo#o#o#o###.",
    "..............................................................................#####o#ooooooo###o####......#####o#o#o#o#o####.",
    ".............................................................................#####o#ooooooooo#o####........#####ooooo#o#o###.",
    "............................................................................#######o#o#ooo########..........#####o#o#o#o#####",
    "...........................................................................#####o#o#o#ooooo#o####............###o#ooooo#o####",
    "..........................................................................#####o#o#o#o#oo##o####.............######ooooo#####",
    ".........................................................................#####ooooo#o#o#o#o####..............###o#ooooooo####",
    "........................................................................#######ooo#o#o#o######...............######ooo#o#####",
    ".......................................................................#####o#ooooooo#o#o####................###o#ooooo#o####",
    "......................................................................#####o#oooooooo##o####.................######ooooo#####",
    ".....................................................................#####ooooooooooo#o####.................####ooooooooo####",
    "....................................................................#######o#o#ooo########.................######o#ooo#######",
    "...................................................................#####o#ooooooooo#o####.................####o#ooooooo#o###.",
    "...................................................................####o#ooo#ooo###o####.................######o#ooooo#o####.",
    "..................................................................####o#ooooooooo#o####.................####o#ooooooo#o#####.",
    "..................................................................#####o#o#o#o########.................########o#o#ooo#####..",
    ".................................................................#####o#ooooooo#o####.................####o#ooooooooo#o####..",
    ".................................................................######o#ooo###o####.................######o#o#ooooo######...",
    "...............................................................#####o#ooooooo#o####.................####o#ooooooooooo#####...",
    ".............................................................##########o#o#o######.................########o#o#ooo#######....",
    "...........................................................#########o#ooooooo######...............####o#ooooo#ooo#o#####.....",
    "..........................................................#########o#ooo#o#o########.............######o#o#o#o#o#######......",
    ".........................................................#####o#o###o#ooooo#o########...........####o#ooooooo#ooo#####.......",
    "........................................................#############o#o#o############.........########o#o#o#o#######........",
    ".......................................................#####o#o#o###o#o#ooo#o###o#o####.......####o#ooooo#o#o#o#####.........",
    "......................................................#####o#ooo###o#o#o#o#o###o###o####.....######o#o#o#o#o#######..........",
    ".....................................................#####ooooooo###o#ooooo#o##oo#o#o####...####o#ooooooo#ooo#####...........",
    "....................................................#######o#o#o#####o#o#o#o#####o########.########o#o#o#o#######............",
    "...................................................#####o#oooooooo##o#o#ooooo#####o#o#o#######o#ooooo#o#o#o#####.............",
    "..................................................#####o#ooo#ooo#######o#o#o#######o###########o#o#o#o#o#######..............",
    ".................................................#####ooooooooooo###o#ooo#ooo#o####oo#o#####o#ooooooo#ooo#####...............",
    "................................................#######ooo#o#o#########o#o#o#o#################o#o#o#o#######................",
    "...............................................#####o#ooooooooo#o#####o#o#ooooo#o#o#######o#ooooooooo#o#####.................",
    "..............................................#####o#o#ooooo###o#######o#o#o#o#o###o###o###o#o#ooooo#######..................",
    ".............................................#####o#o#o#ooooo#o#######o#o#ooooooooo#o#o#ooooooooooooo#####...................",
    "............................................#######o#o#o#o########.########o#o#o#o#o#o#o#o#ooo#ooo#######....................",
    "...........................................#####o#ooo#o#o#o#o####...####o#o#o#o#ooooooooooooooooo#o#####.....................",
    "..........................................#####o#ooooo#o#o#o####.....######o#o#o#o#ooooooooooooo#######......................",
    ".........................................#####ooooooooo#o#o####.......####o#o#ooo#ooooooooooo#o#o#####.......................",
    "........................................#######ooo#ooo########.........########o#o#ooo#ooo#o#########........................",
    ".......................................#####o#ooooooooo#o####...........######o#o#o#o#o#o#o#o#o#####.........................",
    "......................................#####o#oooooooo##o####.............######o###o###o###o#######..........................",
    ".....................................#####ooooooooooo#o####...............########o#o#o#o#########...........................",
    "....................................#######o#o#ooo########.................#####################.............................",
    "...................................#####o#ooooooooo#o####.................####o#oo############...............................",
    "...................................####o#ooo#ooo###o####.................######o#ooooo#o####.................................",
    "..................................####o#ooooooooo#o####.................####o#ooooooo#o#####.................................",
    "..................................#####o#o#o#o########.................########o#o#ooo#####..................................",
    ".................................#####o#ooooooo#o####.................####o#ooooooooo#o####..................................",
    ".................................######o#ooo###o####.................######o#o#ooooo######...................................",
    "...............................#####o#ooooooo#o####.................####o#ooooooooooo#####...................................",
    ".............................##########o#o#o######.................########o#o#ooo#######....................................",
    "...........................#########o#ooooooo######...............####o#ooooo#ooo#o#####.....................................",
    "..........................#########o#ooo#o#o########.............######o#o#o#o#o#######......................................",
    ".........................#####o#o###o#ooooo#o########...........####o#ooooooo#ooo#####.......................................",
    "........................#############o#o#o############.........########o#o#o#o#######........................................",
    ".......................#####o#o#o###o#o#ooo#o###o#o####.......####o#ooooo#o#o#o#####.........................................",
    "......................#####o#ooo###o#o#o#o#o###o###o####.....######o#o#o#o#o#######..........................................",
    ".....................#####ooooooo###o#ooooo#o##oo#o#o####...####o#ooooooo#ooo#####...........................................",
    "....................#######o#o#o#####o#o#o#o#####o########.########o#o#o#o#######............................................",
    "...................#####o#oooooooo##o#o#ooooo#####o#o#o#######o#ooooo#o#o#o#####.............................................",
    "..................#####o#ooo#ooo#######o#o#o#######o###########o#o#o#o#o#######..............................................",
    ".................#####o#ooooooooo###o#ooo#ooo#o####oo#o#####o#ooooooo#ooo#####...............................................",
    "................#######o#o#o#o#########o#o#o#o#################o#o#o#o#######................................................",
    "...............#####o#o#o#ooooo#o#####o#o#ooooo#o#o#######o#ooooooooo#o#####.................................................",
    "..............#####o#o#o#o#o###o#######o#o#o#o#o###o###o###o#o#ooooo#######..................................................",
    ".............#####ooooo#o#o#o#o#######o#o#ooooooooo#o#o#ooooooooooooo#####...................................................",
    "............#######ooo#o#o#o######.########o#o#o#o#o#o#o#o#ooo#ooo#######....................................................",
    "...........#####o#ooooooo#o#o####...####o#o#o#o#ooooooooooooooooo#o#####.....................................................",
    "..........#####o#oooooooo##o####.....######o#o#o#o#ooooooooooooo#######......................................................",
    ".........#####ooooooooooo#o####.......####o#o#ooo#ooooooooooo#o#o#####.......................................................",
    "........#######ooo#ooo########.........########o#o#ooo#ooo#o#########........................................................",
    ".......#####o#ooooooooo#o####...........######o#o#o#o#o#o#o#o#o#####.........................................................",
    "......#####o#oooooooo##o####.............######o###o###o###o#######..........................................................",
    ".....#####ooooooooooo#o####...............########o#o#o#o#########...........................................................",
    "....#######o#o#ooo########.................#####################.............................................................",
    "...#####o#ooooooooo#o####.................####o#oo############...............................................................",
    "...####o#ooo#ooo###o####.................######o#ooooo#o####.................................................................",
    "..####o#ooooooooo#o####.................####o#ooooooo#o#####.................................................................",
    "..#####o#o#o#o########.................########o#o#ooo#####..................................................................",
    ".#####o#ooooooo#o####.................####o#ooooooooo#o####..................................................................",
    ".######o#ooo###o####.................######o#o#ooooo######...................................................................",
    ".###o#ooooooo#o####.................####o#ooooooooooo#####...................................................................",
    "#######o#o#o######.................########o#o#ooo#######....................................................................",
    "####o#ooooooo####.................####o#ooooo#ooo#o#####.....................................................................",
    "###o#ooo#o#o####.................######o#o#o#o#o#######......................................................................",
    "####o#ooooo#o###................####o#ooooooo#ooo#####.......................................................................",
    "#####o#o#o######...............########o#o#o#o#######........................................................................",
    "####o#o#ooo#o###..............####o#ooooo#o#o#o#####.........................................................................",
    "###o#o#o#o#o####.............######o#o#o#o#o#######..........................................................................",
    "####o#ooooo#o###............####o#ooooooo#ooo#####...........................................................................",
    "#####o#o#o#o#####..........########o#o#o#o#######............................................................................",
    ".###o#o#ooooo#####........####o#ooooo#o#o#o#####.............................................................................",
    ".######o#o#o#######......######o#o#o#o#o#######..............................................................................",
    ".###o#ooo#ooo#o#############o#ooooooo#ooo#####...............................................................................",
    ".######o#o#o#o#################o#o#o#o#######................................................................................",
    "..####o#o#ooooo#o#o#######o#ooooooooo#o#####.................................................................................",
    "..#####o#o#o#o#o###o###o###o#o#ooooo#######..................................................................................",
    "...###o#o#ooooooooo#o#o#ooooooooooooo#####...................................................................................",
    "...########o#o#o#o#o#o#o#o#ooo#ooo#######....................................................................................",
    "....####o#o#o#o#ooooooooooooooooo#o#####.....................................................................................",
    ".....######o#o#o#o#ooooooooooooo#######......................................................................................",
    "......####o#o#ooo#ooooooooooo#o#o#####.......................................................................................",
    ".......########o#o#ooo#ooo#o#########........................................................................................",
    "........######o#o#o#o#o#o#o#o#o#####.........................................................................................",
    ".........######o###o###o###o#######..........................................................................................",
    "..........########o#o#o#o#########...........................................................................................",
    "............####################.............................................................................................",
    "..............################...............................................................................................",
    "..................#########.................................................................................................."
  ] };

  const join = { x: 24, y: 24, rows: [
    "...............................................................#.........",
    "............................................................#######......",
    "..........................................................###########....",
    ".........................................................#############...",
    "........................................................#####o#########..",
    ".......................................................#####ooo#o#o####..",
    "......................................................#####o#o#o#o######.",
    ".....................................................#####ooooo#o#o#o###.",
    "....................................................#####o#ooo##########.",
    "...................................................#####ooooooo#o#o#o####",
    "..................................................#####o#ooooo###o######.",
    ".................................................#####ooooooo#o#o#o#o###.",
    "................................................#####o#oooo######o######.",
    "...............................................#####ooooooo#o#o#o#o####..",
    "..............................................#####o#ooooo###o#o#o#####..",
    ".............................................#####ooooooo#o#o#o#o#####...",
    "............................................#####o#oooo######o#######....",
    "...........................................#####ooooooo#o#o#o#o#####.....",
    "..........................................#####o#ooooo###o#o#o#####......",
    ".........................................#####ooooooo#o#o#o#o#####.......",
    "........................................#####o#oooo######o#######........",
    ".......................................#####ooooooo#o#o#o#o#####.........",
    "......................................#####o#ooooo###o#o#o#####..........",
    ".....................................#####ooooooo#o#o#o#o#####...........",
    "....................................#####o#oooo######o#######............",
    "...................................#####ooooooo#o#o#o#o#####.............",
    "..................................#####o#ooooo###o###o#####..............",
    "..................................####ooooooo#o#o#o#o#####...............",
    ".................................####o#oooo##############................",
    ".................................###ooooooo#o#o#o#o#####.................",
    ".................................####o#o#o###o###o#####..................",
    "................................####o#o#o#o#o#o#o#####...................",
    "...............................#.####################....................",
    "............................########o#o#o#o#o#o#####.....................",
    "..........................###########o###o###o#####......................",
    ".........................#############o#o#o#o#####.......................",
    "........................#####o###################........................",
    ".......................#####ooo#o#o#############.........................",
    "......................#####o#o#o#o#############..........................",
    ".....................#####ooooo#o#o#o########............................",
    "....................#####o#ooo##########.#...............................",
    "...................#####ooooooo#o#o#o####................................",
    "..................#####o#ooooo###o######.................................",
    ".................#####ooooooo#o#o#o#o###.................................",
    "................#####o#oooo######o######.................................",
    "...............#####ooooooo#o#o#o#o####..................................",
    "..............#####o#ooooo###o#o#o#####..................................",
    ".............#####ooooooo#o#o#o#o#####...................................",
    "............#####o#oooo######o#######....................................",
    "...........#####ooooooo#o#o#o#o#####.....................................",
    "..........#####o#ooooo###o#o#o#####......................................",
    ".........#####ooooooo#o#o#o#o#####.......................................",
    "........#####o#oooo######o#######........................................",
    ".......#####ooooooo#o#o#o#o#####.........................................",
    "......#####o#ooooo###o#o#o#####..........................................",
    ".....#####ooooooo#o#o#o#o#####...........................................",
    "....#####o#oooo######o#######............................................",
    "...#####ooooooo#o#o#o#o#####.............................................",
    "..#####o#ooooo###o###o#####..............................................",
    "..####ooooooo#o#o#o#o#####...............................................",
    ".####o#oooo##############................................................",
    ".###ooooooo#o#o#o#o#####.................................................",
    ".####o#o#o###o###o#####..................................................",
    "####o#o#o#o#o#o#o#####...................................................",
    ".####################....................................................",
    ".###o#o#o#o#o#o#####.....................................................",
    ".####o###o###o#####......................................................",
    "..####o#o#o#o#####.......................................................",
    "..###############........................................................",
    "...#############.........................................................",
    "....###########..........................................................",
    "......#######............................................................",
    ".........#..............................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 22, 1, 1);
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const shift=y=>R(max(0,y-31)*sin(t*PI/30)*.095);
    for(const part of [links,join])paint(part,0,0,(x,y,c)=>dot(x+shift(y),y,c));
    for(let i=0;i<3;i++){
      const start=i*11,y=81-i*32;
      const r=R(6*pulse(t,start,start+6,start+7,start+13));
      if(r)glint(19+32*i+shift(y),y,r);
    }
    return canvas;
  };
})();
return chain_mono;
}
]);
