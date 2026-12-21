window.pixelBatch("1601-mono",[
function(){
const tannedhide_mono = (() => {
  // なめし革　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const leather = { x: -2, y: 0, rows: [
    "....................................................#######################....................................................",
    "..................................................###########################..................................................",
    "...................#.............................#############################............................##...................",
    ".................#####..........................##############################..........................######.................",
    "................#######.........................#####o#o#o#o#o#o#o#o#o#o#o#####.......................#########................",
    "...............##########......................#####ooooooooooooooooooooooo####......................###########...............",
    "..............############.....................######ooo#ooo#ooo#ooo#ooo#oo#####...................##############..............",
    "..............#####oo#o####...................#####oooooooooooooooooooooooo#####.................#######o#o######..............",
    ".............######o#o#o####..................#####o#ooooooooooooooo#o#o#o#o####................#######o#o########.............",
    "............#####oo#ooooo#####................####ooooo#ooo#ooo#ooo#ooo#oooo#####.............######ooooooo#o######............",
    "...........######o#o#ooo#o#####..............#####oo#o###################ooo#####............######o#ooo#ooo########...........",
    "..........######ooooooooooo######............####ooo#o####################ooo####.........#######oooooo#ooooo#o#####...........",
    "..........#####o#ooooo#o###o#######.........#####o#oo##o#o#o#o#o#o#o#o#o###o#####.......#########o#o#######o#########..........",
    ".........#####o#ooooooo####ooo#########..#######ooooo#o#o#o#o#o#o#o#o#o#o##oo#################oooo######o#ooooo#o#####.........",
    "........#####o#ooooooooooo###oo##################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###############ooo###o###o###o#ooo######.........",
    ".......######ooooooooooooooo##ooo##############oooooo#ooo#ooo#ooo#ooo#ooo##ooo############ooooo###o#o#o#o#o#ooo#o######........",
    ".......######o#ooo#o#o#ooooo###o#o#############o#ooo#o#o#o#o#o#o#o#o#o#o#o###o###########o#o#o###############o#o########.......",
    "......######ooooooo#o###ooo#o###oooooo######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo######ooooooo####o#o#o#o###o#ooooo#o######......",
    ".....######o#ooooo#o###o#o#o#o####oo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#o#####o###o###o###o##oo#o#o#####......",
    "....######ooooooooo###ooo#ooo#ooo##oooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o##ooooooooooo####o#o#o#o#o#o#o#o#o#ooooo#o#####.....",
    "...######o#ooooo#o###o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o###############o#######o#########....",
    "...#####ooooooo#oo##o#o#o#o#o#o#o#o######oo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o###ooo#o#o#ooooo#######...",
    "..#####o#ooooo#o###o#o#o#o#o#o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###o###o##oo###o###o#ooo########...",
    "..####oooooooooo##ooo#ooo#ooooooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o###o#o#ooo#o######..",
    "...####o#ooo#o###o#o#o#o#o#o#ooooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oo#############o#o#######..",
    "...#####oooooo##o#o#o#o#o#o#o#o#ooooo#o#o#ooooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o#ooooo#####...",
    "....#####ooo#o###o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o###o######oo#o######...",
    "....######ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o#o##oooo######....",
    ".....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######.....",
    "......######oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o#######......",
    ".......######oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############.......",
    "........#####oo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##o######.........",
    ".........######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#####################..........",
    "..........######o###o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o##o######...........",
    "..........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o###o###o###########............",
    "...........######oo###ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##o######.............",
    "............#######o###o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###########o#######..............",
    ".............#####ooo###o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#####...............",
    "..............#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########................",
    "...............#####oo##o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##oo#####.................",
    "................#####o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######.................",
    "................#####ooo##o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o##oo######..................",
    ".................####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#####oo#####...................",
    ".................#####ooo##oo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###ooo#####...................",
    "..................#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#########o#o#####....................",
    "..................####oooo##o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o##oo######....................",
    "..................#####o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o##oo######.....................",
    "..................#####oooo#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###ooo#####.....................",
    "..................#####o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#########o######.....................",
    "...................#####ooo###o###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o##oooo####......................",
    "...................####o#oo##o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####......................",
    "...................####oooo###ooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o##oooo####......................",
    "...................####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####......................",
    "...................#####oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo#####......................",
    "...................######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####......................",
    "...................#####oooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o##ooo#####......................",
    "...................######o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#####......................",
    "...................#####oooo##o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo#####......................",
    "....................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####ooo#####......................",
    "....................####oooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o##oooo####......................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####......................",
    "....................####oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o##oooo####......................",
    "....................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#####......................",
    "....................####oooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o##oooo#####.....................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o######.....................",
    "...................#####oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####.....................",
    "...................######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo######.....................",
    "...................#####oooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###ooo#####.....................",
    "...................######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o######.....................",
    "...................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####.....................",
    "...................####o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo######.....................",
    "..................#####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o##oo#####.....................",
    "..................#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o###o#########o#o#####....................",
    "..................####ooooo#o#o#o#o#o#o#o###ooooo#o#o#o#o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#####....................",
    ".................#####oo#o#o#o#o#o#o#o#o##oo#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####oo####....................",
    ".................####oooooooo#ooo#ooo#o#ooooo#ooo#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o##oo#####...................",
    "................#####o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############o####...................",
    "................####ooooo#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####..................",
    "...............####o#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o###o###o##########.................",
    "..............#####oooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#oo##ooo#ooo#ooo##oooo#o#o#o#o#o#o#o#o#o#o#o#o##o#####................",
    "..............#####o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o###o###o######################...............",
    ".............####oo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o##o#####..............",
    "............#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##########.............",
    "...........#####ooooooo#o#o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o##oo####............",
    "..........#####o###o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o###################o####...........",
    "..........####oo#oooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####..........",
    ".........####oo##ooo###o###o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#ooo###o###o###o###o###o#o#o###o###o###o#####o####.........",
    "........####oo#oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####........",
    ".......########o#o#########o#######################o#o#o#o#o#o#o#o##oo#########################oo##################o#####......",
    "......#####o##ooo#o#o#o#o#ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o#o#o#o#o#o#o##oo#####.....",
    ".....#####o##ooo###o###o#ooo###o###o###o###o#o#o###o###o#o#o#o#o##oo###o###o###o###o###o###o###o#oo####o###o###o#####o#####....",
    "....#####oooooo#o#o#o#o#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o##oooo#####...",
    "....#####o#o#o##########o###########################################################################o################o#o#####..",
    "...####oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o#o#o#o###o#oooo######.",
    "..####oo#ooo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oo###o#######o#ooo######.",
    ".#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#ooooo#o######",
    ".########o#o#####################################################################################o#################o#o#########",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#ooo#o#o#o#o#o###o#o#ooo#o#o######",
    "#######o##oo###o###o###o###o###o###########o###o#######o###o###o###o###o###o###o#ooo#######o##oo###o###o#######o#ooo###o######.",
    ".#####o#o#ooooo#o###o#o#o#o#o#o#o####oooooooooooooo###o#o#o#o#o#o#o#o#o###ooooooooooooo#####o#o#o#o#o#o#o###o#o#ooo#o#o#######.",
    ".##########o#o#####################o#o#o#o#o#o#o#o######o##################o#o#o#o#o#o#o#o#####################o#o###########..",
    "..######o#o#ooooo#o###o#o#o#o####ooooooooooooooooooo##o#o#o#o#o#o#o#o#o##oooooo#o#oooooooooo####o#o#o#o###o#o#ooooo#o#######...",
    "...########o#ooo###o###o###o###o#ooo#o#o###o###o#ooo###o#o#o###o###o#####ooo###o###o###o#ooo#######o###o###o##oo###o#######....",
    "....######o#o#ooo#o#o###o#o##oooooo#o#o#o#o#o#o#o#ooo#o#ooo#o#o#o#o#o#o#ooo#o#o#o###o#o#o#ooooo###o#o#o#o#o#ooooo#o#o#####.....",
    ".....##########o#o###########o#o###################o#####o###############o###################o#o#############o###########......",
    "......######o#o#ooo#o#o####oooo#o#################ooo###o#o#o#o#o#o#o###ooo#################o#ooooo#####o#ooooo#o#o######......",
    "......#########o#ooo###o#ooo#######################o#o#o###o###o###o###o#######################o#ooo###o##oo#o#o########.......",
    ".......#######o#ooooo#ooooo#o#######################oo##o#o#o#o#o#o#o##oo#######################o#ooooo#ooooo#o#o######........",
    "........###########o#o#o###############........######o#################o######........#############o#o#o#o#o##########.........",
    ".........#####o#o#ooooooo##########............#####ooo#o#o#o#o#o#o#o#ooo####............###########ooooooo#o#o######..........",
    "..........#####o###o#oo#########................#####ooo###o###o###o#ooo#####...............##########oo#o#o########...........",
    "..........######o#o#oo########..................####ooooo#o#o#o#o#o#oooo#####.................##########o#o#o#######...........",
    "...........#################....................#####o#o#o#o#o#o#o#o#o#o#####...................###################............",
    "............######o########......................####ooooooooooooooooooo####......................########o#######.............",
    ".............############........................#####oo#ooo#ooo#ooo#oo#####.......................##############..............",
    "..............##########.........................#####o#o#o#o#o#o#o#o#o#####.........................###########...............",
    "...............########...........................#########################............................########................",
    "................######............................#########################.............................######.................",
    "..................##...............................#######################................................##...................",
    "...................................................#######################.....................................................",
    "....................................................#####################......................................................",
    "......................................................#################........................................................"
  ] };

  const turn = { x: 70, y: 68, rows: [
    "..........................##................",
    ".........................#####..............",
    "........................########............",
    ".......................##########...........",
    "......................#####oo######.........",
    "......................####ooooo#####........",
    "......................###ooooooo#####.......",
    ".....................####ooooooooo####......",
    ".....................###oooooo#o#o#####.....",
    "....................####oooooooooooo###.....",
    "...................####ooooooo#o#o#o####....",
    "...................####oooooooooooooo####...",
    "..................####oooooo#o#o#o#o#o####..",
    "..................###oooooooooo#ooooooo###..",
    ".................###oooooo#o#o#o#o#o#o#####.",
    "................####ooooooooooooo#ooooo####.",
    "...............####ooooooo#o#o#o#o#o#o#o###.",
    "..............####ooooooooooooooooo#ooo####.",
    "............#####ooooooo#o#o#o#o#o#o#o#o####",
    "...........#####ooooooooooooooooooooo#oo####",
    "..........#####ooooooo#o#o#o#o#o#o#o#o#o####",
    "........#####oooooooooooooooooooooo#ooo#####",
    ".......#####oooooooo#o#o#o#o#o#o#o#o#o#o###.",
    ".....#####ooooooooooooooooooooooo#ooo#o####.",
    "...#####oooooooooo#ooo#o#o#o#o#o#o#o#o#####.",
    "..#####oooooooooooooooooooooooo#ooo#o#o####.",
    ".#####oooooooo#o#ooo#o#o#o#o#o#o#o#o#o####..",
    "###oo##oooooooooooooooooooooo#ooo#o#######..",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    ".###########ooooooooooooooo#ooo##########...",
    ".####o#########o#o#o#o#o#o#o############....",
    "..####oo##############o###########o#####....",
    "...######o#######################o#####.....",
    "....######oooo################o#o#####......",
    ".....########o#o#o#o#o#o#o#o#o#o#####.......",
    ".......##########oooo#ooo#o#o#o#####........",
    ".........##############o#o###o#####.........",
    "...........#############o#o#######..........",
    "...............##################...........",
    "...................#############............",
    ".......................#######.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 19, 1, 1);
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

  const { abs, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const curl=pulse(frame%48,4,17,21,33);
    paint(leather,0,0,(x,y,c)=>{
      const edge=224-36*curl-min(18,abs(x-y-7))*.35*min(1,2*curl);
      if(x<78||x+y<=edge)dot(x,y,x>=78&&x+y>edge-4?'#':c);
    });
    if(curl>.08)stretch(turn,112,105,curl,curl);
    return canvas;
  };
})();
return tannedhide_mono;
},
function(){
const fleece_mono = (() => {
  // 羊毛　12fps・46コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const undercoat = { x: 0, y: 15, rows: [
    ".......................................#########......................#########............................................",
    "....................................###############...............#################........................................",
    ".................................##########o##########..........##########o##########......................................",
    "................................#####o#o#o#o#o#o#o#####.......#######o#o#o#o#o#o#######....................................",
    "..............................######ooo#ooo#ooo#ooo######....####oo#ooo#ooo#ooo#ooo#####...................................",
    ".............................####o#o#o#o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#o#o#o#o####.................................",
    "............................###oo#ooo#ooo#ooo#ooo#ooo#oo######ooo#ooo#ooo#ooo#ooo#ooo#o####................................",
    "...........................####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............................",
    "..........................###oo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..............................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................",
    "........................###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##.............................",
    "........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    "....................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...........................",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##...........................",
    "...............########o##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..........................",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........................",
    "............####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######......................",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................",
    "..........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o############................",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    "........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.............",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............",
    ".......###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...........",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "......##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.........",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".....##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##........",
    ".....##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###......",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "....##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.....",
    "...###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...###ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########ooo#ooo##....",
    "...####o#o#o###ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#####o#o###....",
    "...###o#oo##ooooooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo####.....##########o#####ooo#ooo#ooo#ooo#oo##ooooooooooo##oo####....",
    "...####o##oo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o####........#############o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo###o###....",
    "....##o##ooooooooooooooooooo##ooo#ooo#ooo#ooo#ooo#oo#####.............#########oo#ooo#ooo#ooo#o##ooooooooooooooooo#####....",
    "....####oooooooooooooooooo#oo##o#o#o#o#o#o#o#o#o#o#####......................##o#o#o#o#o#o#o#o##oooooooooooooooooo#####....",
    "...####ooooooooooooooooooooooo##ooo#ooo###############.......................###ooo#ooo#ooo#o##ooooooooooooooooooooo####...",
    "...###oooooooooooooooooo#ooo#o###o#o#o#o###########..........................####o#o#o#o#o#o##oooooooooooooo#ooo#o#o#####..",
    "..###ooooooooooooooooooooooooooo##ooo#oo########.............................###o#ooo#ooo#oo#oooooooooo#o#o#ooooooooo####..",
    ".####ooooooooooooooooooooooooo#o#o#o#o####....................................###o#o#o#o#o#o#ooooooooo#######ooooo#ooo####.",
    ".###ooooooooooooooooooooooooooooo#o#ooo##.....................................###oo#ooo#ooo#oooooooo##o#o#o###ooooooooo###.",
    ".####ooooooooooooo#o###ooooo#o#o###o#o###......................................####o#o#o#o###oooooo###oooooo###o#o#o#o####.",
    "####ooooo#ooooooo#o#####ooooooooo#ooo#####......................................##ooo#ooo#o#oooooo##ooooooooo##oooooo#o####",
    "###ooooo#ooooooooo#o#o#o#ooooo##############....................................###o#o#o#o#ooooooo#ooooooooooo#o#o#ooo#o###",
    "###oooooooooooo#ooooooooo#o####ooooooo########.................................#####oo#####ooooooooooooooooooooooooooooo###",
    "###o#o##oooooooo#ooooooo###o#ooo#ooo#ooo#o######.............................#########oo#o#o#ooo#o#ooooooo#o#ooo#o#o#o#o###",
    "###oooo#o#ooooo#o#o#ooo##ooooooooooooooooooo#####..........................#######oooooooo#oooooooooooooooo#ooo#ooooo#oo###",
    "###ooooooooooooo#o#o#o##oooooooooooooooooo#oo#####........................#####ooooooooooo#ooooo#o#ooooo#ooooo###o#o#o#o###",
    "###oooo##oooooooo#o#o#ooooooooooooooooooooooooo####......................#####oooooooooooo#oooooooooooooo#o#o#o#ooooooo####",
    "###o#ooo##oo#ooo#ooo#ooooooooooooooo#ooo#ooo#o#o####....................#####ooooooooooooo#o#ooo#ooo#ooo###o###o#o#o#o#o###",
    "####ooooo#ooooooooo#ooooooooooooooooooooooooooooo###....#########......####oooooooooooooooo#ooooo#ooooooooo#o#ooooooo#o####",
    ".###oo#ooo#ooooooo##oooooooooooooooooooooooooo#oo####################.####ooooooooooooooooo#oo#o##oooooooooooo#ooo#o#o####.",
    ".###ooooo###oooooo#ooooooooooooooooooooooooooooooo#######################oooooooooooooooooo#ooooo##oooooooooooooooooo#o###.",
    ".####o#o#o#o###o##oo#ooooooooooooooooooooooo#o#o#o#######ooo#ooo#########ooooooooooooooooooo#o#o####oooo#o#o#o#o#o#o#o####.",
    "..###oooooooo#####ooooooooooooooooo#o#o#ooooooooo###ooooooooooooooooo##oooooooooooooooo#o#oo#oooooo##oooooooooooo#ooo####..",
    "...####ooo#ooo#o#ooooooooooooooo#########ooooo####oooooooooooooooooooo#ooooooooooooo#o#####o###ooo#o###ooooooo#o#o#o#####..",
    "...####ooooooooo#ooooooooooooooo##o#o#o#o##ooo##ooooooooooooooooooooo#ooooooooooooo#####o######oooooo###o#o#ooooooo#####...",
    "....#####o#o#o#o#ooo#oooooooooo###oooooo######oo#ooooooooooooooo#ooo##oo#oooooooo######ooo#o#####o#o###o#######o#o#####....",
    ".....#####ooo#o#ooooooooooooo#o#ooooooooooo##oooooooooooooooooooooooo#ooooooooooo#o#ooooooooo#####ooo#ooo#o#o#o#o#####.....",
    "......#####o#o##oooooooooooooooooooooooooo##oooooooooooooooooooooooo#ooooooooooo#ooooooooooooo#####o#o#o#o#o#o#o#####......",
    ".......#####ooo#ooooooooooooo#ooooooooooo##oooooooooooooooo#o#o#o#o##ooooooooooo##ooooooooooooooo###ooooooo#o#o#####.......",
    "........#########ooo#oooooooo##ooooo#ooo##oo#oooooooooooo############ooo#ooooo#o#ooooooooooooooo##o####o#o#o#######........",
    "..........######ooooooooooooooo#o#o#oooo#oooooooooooooo#####o#o#o#o##oooooooooooooooooooo#ooooo#oooooo############.........",
    "............####oooooooooooooooo#o#o#ooo#oooooooooooooo##o#ooooooooo#ooooooooo#o#ooooooo#o#o#o#o#ooooo#ooo#o#o###..........",
    ".............###ooooooooooooooooo#o#ooo#oooooooooooooo##oooooooooooo#oooooooooooooooooooo#o#o#o#ooooooooooooo####..........",
    ".............####o#o##oo#ooo#ooo#ooo#oo##ooo#ooooooooo#ooooooooooooo#o#o#ooo#o#ooooooooo#o#o###o#o#o#o#o#o#o#o###..........",
    "..............###oooo##oooooooooooooooo#ooooooooooooo#ooooooooooooooo#ooooooooo#ooooooooooooooooooooooooooooo####..........",
    "..............###o#ooo##oooooooooooooo#ooooooooooooo#o#oooooooooooooo##ooooooo###ooooooooooooooooo#ooo#ooo#o####...........",
    "..............####ooooo##ooooooooooooo#oooooooooooo##oooooooo#o#ooooo#ooooooooo##oooooooooooooooooooooo###o#o###...........",
    "...............####o#o#o###ooooo#ooo#o#o#ooo#ooooooo##oooooo###oo#oo#o#o#o#o#ooo###ooooo#ooo#o#o#o#ooo#####o###............",
    "...............####oooooo###o#oooooooo#oooooooooooooo#ooooooo#ooo#oooo#oooooooooo###ooooooooooooooooo###o#o####............",
    "................####oo#ooo#####o#o#o###ooooooooooooooo#o#ooooo#o#ooooo##oo#ooo#ooo###o#ooooooooooo#o###o#o####.............",
    ".................###ooooooo#o#########o#ooooooooooooooo###o#o#o#oooooooo#oooooooooo#####o#o#o#o#o###o#o#o#####.............",
    ".................####o#o#o#o#o#o###o#####o#o#ooo#ooo#ooo###o###o#ooo#o#o###o#o#o#o#o###############o#o#o#####..............",
    "..................####ooo#ooo#ooo#ooo#o#ooooooooooooooooo#o#o#ooooooooooo##oo#ooooooooo#o#o#o#o#o#ooo#o#####...............",
    "...................######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "....................#####oooooooooooooo##oooooooooooooooooooooooooooooooo#####ooooooooooooooooooo#o#o#####.................",
    ".....................######o#o#o#o#o#o#o###o#o#o#o#o#ooo#ooo#o#o#o#o#ooo###o###o#o#o#o#o#o#o#o#o#o#o#####..................",
    ".......................#########o#o#o######oooooooooooooooooooooooooooo###o#o#####ooo#ooo#o#o#o#o#######...................",
    ".........................####################o#ooo#ooo#ooo#ooo#ooooo###o#o#o###########o#o#o##########.....................",
    "...........................##################oooooooooooooooooooo#####ooo#o#########################.......................",
    "..............................#########...#####o#o#o#o#o#o#o#o#o###o###o#o#####..#################.........................",
    "...........................................#####o#ooo#ooo#ooo#ooo#ooo#o#o#####.......#########.............................",
    "............................................#######o#o#o#o#o#o#o#o#o#o#######..............................................",
    ".............................................#######ooooooooo#o#o#o#o#######...............................................",
    "...............................................##########o#o#o#o##########.................................................",
    ".................................................#######################...................................................",
    "....................................................#################......................................................",
    "........................................................#########.........................................................."
  ] };

  const leftTuft = { x: 8, y: 27, rows: [
    "....................#######....................",
    "................###############................",
    "..............###################..............",
    "............########ooooooo########............",
    "..........######ooooooooooooooo######..........",
    ".........#####oo#ooo#ooo#ooo#ooo######.........",
    "........####ooooooooooooooooooooooo####........",
    ".......####ooooooooooooooooooooooo#o####.......",
    "......####ooooooooooooooooooooooooooo####......",
    ".....####ooooooooooooooooooo#ooo#ooo#o####.....",
    "....####ooooooooooooooooooooooooooooooo####....",
    "....###ooooooooooooo#o#o#ooooooooooooo#o###....",
    "...###ooooooooooo#o#######o#ooooooooooooo###...",
    "...###oooooooooo#######o#####ooo#ooo#o#o####...",
    "..###oooooooooo###o#ooooo#o###ooooooooooo####..",
    "..###oooooooo##o#ooooooooooo###ooooooo#ooo###..",
    ".###oooooooo##ooooooooooooooo#o#ooooooooooo###.",
    ".####ooooooo##oooooooooooooooo##oooo#o#o#o####.",
    ".###ooooooo#ooooooooooooooooooo##oooooooo#o###.",
    ".###ooooooo##ooooooooooooooooooo#o#ooo#ooo####.",
    "###ooooooo##oooooooooooooooooooooooooooooooo###",
    "###o#ooo#o#ooooooooooooooooo#ooo#o#o#o#o#o#o###",
    "###oooooooooooooooooooo#ooooooooo#ooooooo#oo###",
    "###ooooo#o#ooooooooo#o#o#oooooooo##ooo#o#o#o###",
    "###ooooooooooooooooooooooooooooo##oooooooooo###",
    "###o#ooo#o#o#ooooooo##oo#ooo#ooo###o#o#o#o#o###",
    "###oooooooooooooooooo#ooooooooo#ooooooooo#o####",
    ".###oooo##oooooooooooo#o#o#o###ooo#ooo#o#o####.",
    ".###ooooo#ooooooooooooo#o#o###ooooooooooooo###.",
    ".####ooo##oo#ooo#ooo#ooo###o###o#o#o#o#o#o####.",
    ".###ooooo##oooooooooooooooooooooooooo#ooo#o###.",
    "..###o#ooo##oooooooooooooooooo#ooo#o#o#o#o###..",
    "..###oooooo#ooooooooooooooooooooooooooooo####..",
    "...####o#o#o##oo#ooo#ooo#o#o#o#o#o#o#o#o####...",
    "...###ooooo###ooooooooooooooooooo#ooo#o#o###...",
    "....###ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o###....",
    "....####ooooo###o#ooooooooooooooooooo#o####....",
    ".....####o#o#o#o###o#o#o#o#o#o#o#o#o#o####.....",
    "......####ooooooo#ooooooo#ooo#ooo#o#o####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........####ooooooooooooooooooo#o#o####........",
    ".........######o#o#o#o#o#o#o#o#o######.........",
    "..........######o#ooo#ooo#o#o#o######..........",
    "............#########o#o#o#########............",
    "..............###################..............",
    "................###############................",
    "....................#######...................."
  ] };

  const rightTuft = { x: 66, y: 25, rows: [
    "....................#######....................",
    "................###############................",
    "..............###################..............",
    "............########oo#ooo#########............",
    "...........#####ooooooooooooooo#####...........",
    ".........#####oooooooooooooooooo######.........",
    "........#####ooooooooooooooooooooo#####........",
    ".......####oooooooooooo##o###o#ooo#o####.......",
    "......####ooooooooooo#########ooooooo####......",
    ".....####ooooooooooo###o#o#o#ooooooo#o####.....",
    ".....###ooooooooooo#o#ooooooooooooooooo###.....",
    "....###oooooooooo##ooooooooooo#ooo#o#o#o###....",
    "...####oooooooo###oooooooooooooooooooooo####...",
    "...###oooooooo#o#ooooooooooooooooooo#ooo####...",
    "..####ooooooo#ooooooooooooooooooooooooooo####..",
    "..###o#oooooo##ooooooooooooooo#ooo#o#o#o#o###..",
    "..###ooooooo##oooooooooooooooooooooooooooo###..",
    ".###oooooooo#ooooooooooooooooooooooo#ooo#o####.",
    ".###ooooooo#ooooooooooooooooooooooooooooooo###.",
    ".###oo#oooo##ooooooooooo#o###ooooo#o#o#o#o####.",
    ".###ooooo#o#ooooooooooo#o#o#o#ooooooooooooo###.",
    "###ooooooooooooooooooooo#o#o#o#ooooo#ooo#o#o###",
    "###oooooo#o#ooooooooo#ooooooo#oooooooooooooo###",
    "###ooo#ooooooooooooooo###ooooo#ooo#o#o#o#o#o###",
    "###oooooo##oooooooooo#o#o#ooooo#ooooooooooo####",
    "###ooooooo#o#ooooooooo#o#ooooo#ooooo#ooo#o#o###",
    "###oooooooo#oooooooooooooooooooo##oooooooooo###",
    "###ooo#ooo##oooooooooooooo#ooo#o#o#o#o#o#o#o###",
    ".###ooooooo##oooooooooooooooooooooooooo#ooo###.",
    ".####ooooooo#oooooooooooooooooo##ooo#o#o#o####.",
    ".###ooooooooo#oooooooooooooooo##ooooooooooo###.",
    ".####o#ooo#ooo##oooooo#ooooo#####o#o#o#o#o####.",
    "..###oooooooooo###ooooooooo###ooooooooo#o####..",
    "..###ooo#ooooooo###o#o#o#o###ooo#ooo#o#o#o###..",
    "..####ooooooooooo#########o#ooooooooooooo####..",
    "...####o#o#o#o#ooo###o###o#o#o#o#o#o#o#o####...",
    "...####oooooooooooooooooooooooo#ooo#ooo#####...",
    "....###o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###....",
    ".....###ooooooooooooooooooooooooooooo#o###.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "......####o#ooooooooooo#ooo#ooo#ooo#o####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........#####oooooooooooooooooo#o######........",
    ".........######o#o#o#o#o#o#o#o#o######.........",
    "...........#####ooo#ooo#o#o#o#o#####...........",
    "............#########o#o#o#########............",
    "..............###################..............",
    "................###############................",
    "....................#######...................."
  ] };

  const middle = { x: 33, y: 12, rows: [
    "......................#########......................",
    "..................#################..................",
    "................#####################................",
    "..............#########ooooooo#########..............",
    "............########ooo#ooo#ooo#oo#######............",
    "...........#####ooooooooooooooooooooo#####...........",
    ".........#####ooooooooooooooooooooooo#o#####.........",
    "........#####ooooooooooooooooooooooooooo#####........",
    ".......#####ooooooooooooooo#ooo#ooo#ooo#o#####.......",
    "......####ooooooooooooooooooooooooooooooooo####......",
    "......###oooooooooooooooooooooooooooooooo#oo###......",
    ".....###ooooooooooooooooooooooooooooooooooooo###.....",
    "....####ooooooooooooooooooooooo#ooo#ooo#o#o#o####....",
    "...####ooooooooooooooooooooooooooooooooooooooo####...",
    "...###ooooooooooooooooooooooooooooooooooo#ooo#o###...",
    "..####oooooooooooooooooo#oooooooooooooooooooooo####..",
    "..###oo#ooooooooooooo#o######oooooo#ooo#o#o#o#o####..",
    "..###ooooooooooooooo#####o#####ooooooooooooooooo###..",
    ".###oooooooooooooo####o#ooo#o###ooooooooo#ooo#o#o###.",
    ".###ooooooooooooo##o#ooooooooo###oooooooooooooooo###.",
    ".###ooo#oooooooo##ooooooooooooo##oo#ooo#o#o#o#o#o###.",
    ".###oooooooooo#o#ooooooooooooooo#o#ooooooooooooo####.",
    "###oooooooooooo#ooooooooooooooooooooooooo#ooo#o#o####",
    "###oooooooooooo##ooooooooooooooo#o#ooooooooooooooo###",
    "####ooo#ooooo#o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o####",
    "###ooooooooooooooooooooooo#ooooooo#ooooooooooooo#o###",
    "###oooooooooo#o#ooooooooo#o#ooo#o#ooooooo#ooo#o#o####",
    "###ooooooooooooooooooooooo#o#o#o#ooooooooooooooooo###",
    "####ooo#ooo#o#o#ooooooooooo###o##oo#ooo#o#o#o#o#o####",
    ".###oooooooooooooooooooooooo#o#ooooooooooooo#o#o####.",
    ".###o#ooooooo##oooooooooooooooooooooo#ooo#o#oo##o###.",
    ".###oooooooooo#oooooooooooooooooooooooooooooo##o####.",
    ".###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#oo##o#o###.",
    "..###ooooooooo###ooooooooooooooooooooooooooo#ooo###..",
    "..####ooo#ooooo###ooooooooooooooo#ooo#ooooo#o#o####..",
    "..####oooooooooo###oooooooooooooooooooooo##ooo#####..",
    "...###o#o#o#o#o#o####oooooo#o#o#o#o#ooo###o#o#o###...",
    "...####ooooooooooo#####ooooooooooooooo###ooo#o####...",
    "....####o#ooo#ooo#o#o###o#ooooooo#o#####o#o#o####....",
    ".....###oooooooooooooo#######o#o#####o#ooo#o####.....",
    "......####o#o#o#o#o#o#o###o#######o###o#o#o####......",
    "......####oo#ooooooooooooooo#o#o#ooo#ooo#o#####......",
    ".......#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####.......",
    "........#####ooooooooooooooooooooooo#o#o#####........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...........######ooo#ooo#ooo#ooo#o#o######...........",
    "............########o#o#o#o#o#o#o########............",
    "..............#########o#o#o#o#########..............",
    "................#####################................",
    "..................#################..................",
    "......................#########......................"
  ] };

  const roll = { x: 49, y: 47, rows: [
    ".......................#########.......................",
    "...................#################...................",
    "................#######ooooooooo#######................",
    "..............#####ooooooooooooooooo#####..............",
    ".............####ooooooooooooooooooooo####.............",
    "...........#####ooo#ooo#ooo#ooo#ooo#ooo#####...........",
    "..........###ooooooooooooooooooooooooooooo###..........",
    ".........###ooooooooooooooooooooooooooooo#o###.........",
    "........##ooooooooooooooooooooooooooooooooooo##........",
    ".......##oo#ooooooooooooooooooo#ooo#ooo#o#o#o###.......",
    "......##ooooooooooooooooooooooooooooooooooooooo##......",
    ".....###ooooooooooooooooooo#o#o#o#ooooooooooo#o###.....",
    "....###ooooooooooooooooo#o###########ooooooooooo###....",
    "....##o#ooooooooooooooo#######o###o######oo#o#o#o##....",
    "...##ooooooooooooooo#o#o#o#ooooooooo#o###ooooooooo##...",
    "...##oooooooooooooo###ooooooooooooooooo#o#ooo#ooo###...",
    "..##ooooooooooooooo##ooooooooooooooooooooo#oooooooo##..",
    "..##ooo#oooooooooo##ooooooooooooooo#ooo#ooo##oo#o#o##..",
    ".###oooooooooooooo#ooooooooooooooooooooooooo#oooooo###.",
    ".##oooooooooooooo#ooooooooooooooooooooooooooo#ooo#o###.",
    ".##oooooooooooooo##ooooooooooooooooooooooooo###ooooo##.",
    ".###ooo#ooooooo#o#ooooooooooooooooo#ooo#ooo#o##oo#o###.",
    "###ooooooooooooooooooooooooooooooooooooooooooo#o#ooo###",
    "##ooooooooooooo#o#ooooooooooooooooooooooooooo#o#o#o#o##",
    "##oooooooooooooooooooooooooooo#ooooooooooooooo##ooooo##",
    "##o#ooo#ooooooo#o#ooooooooo###o##oo#ooo#ooo#o#o#o#o#o##",
    "##oooooooooooooo#ooooooooooo#ooo#o#ooooooooooooooooo###",
    "##ooooooooooooo##oooooooooooooooooooooooo#ooo#o#o#o#o##",
    "##oooooooooooooo##oooooooooooooooo#oooooooooooooooooo##",
    "##o#ooo#ooo#oooo##ooooooooo#ooooo#o#ooo#o#o#o#o#o#o#o##",
    "###ooooooooooooooo#ooooooooooooo#o#ooooooooooooooooo###",
    ".##oooooooooooooooo#ooooooooooo#o#ooooooo#ooo#oo##o###.",
    ".##ooooooooooooooooo###ooooo#o#o#ooooooooooooo#o#ooo##.",
    ".###o#o#ooo#ooo#ooo#######o###o#ooo#o#o#o#o#o#o###o###.",
    ".###oooooooooooooooooo#o#####o#ooooooooooooo#o###o####.",
    "..##o#ooooooooooooooooooo#o#ooooooooo#ooo#o#o###o#o##..",
    "..##oooooooooooooooooooooooooooooooooooooooooo#o#o###..",
    "...###o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###...",
    "...##ooooooooooooooooooooooooooooooooooo#ooo#ooo#o##...",
    "....##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##....",
    "....###ooooooooooooooooooooooooooooooooooooooo#o###....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "......###ooooooooooooooooooooooooooo#ooo#ooo#o###......",
    ".......###o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###.......",
    "........##oooooooooooooooooooooooooooooo#o#o###........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "..........###ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".............####ooooooooooooooo#o#o#o####.............",
    "..............######o#o#o#o#o#o#o#o######..............",
    "................#######o#o#o#o#o#######................",
    "...................#################...................",
    ".......................#########......................."
  ] };

  const tuft = { x: 18, y: 54, rows: [
    "....................#########....................",
    "................#################................",
    "..............#######o#ooo#o#######..............",
    "............#####ooooooooooooooo#####............",
    "..........####ooooooooooooooooooooo####..........",
    ".........####ooooooooooooooooooooooo####.........",
    "........###ooooooooooooooo#ooo#ooo#o#o###........",
    ".......###ooooooooooooooooooooooooooooo###.......",
    "......###ooooooooooooooooooooooooooo#ooo###......",
    ".....###ooooooooooooo#o#o#ooooooooooooooo###.....",
    "....###ooooooooooo###########ooooo#ooo#o#o###....",
    "....##ooooooooo#####o#o#o#o###o#ooooooooooo##....",
    "...##ooooooooo###o#ooooooooo#o###ooooooo#ooo##...",
    "...##oooooooo###ooooooooooooooo###oooooooooo##...",
    "..##oo#ooooo###ooooooooooooooo#o###ooo#o#o#o###..",
    "..##ooooooooo#ooooooooooooooooooo##oooooooo#o##..",
    ".##ooooooooooooooooooooooooooooooo##oooo#ooo#o##.",
    ".##oooooooooooooooooooooooooooooooo#o#oooooooo##.",
    ".##ooo#oo##ooooooooooooooooooo#ooo##oo#o#o#o#o##.",
    ".##ooooo##ooooooooooooooooooooooooo#o#ooooo#oo##.",
    "##oooooo#ooooooooooooooo#ooooooooooooooo#ooo#o###",
    "##ooooooooooooooooooooo#ooooooooooo#o#ooooooooo##",
    "###ooo#o#ooooooooooooo###o#ooo#ooo##oo#o#o#o#o###",
    "##ooooooooooooooooo#o#ooo#ooooooooooo#ooooo#ooo##",
    "##oooo#o#ooooooooooooooooooooooooooo#ooo#o#o#o###",
    "##ooooooooooooooooo#oooooooooooooooo##ooooooooo##",
    "###ooo#o#o#oooooooo##ooooo#ooo#oooo##o#o#o#o#o###",
    ".##oooo#ooooooooooooo#ooooooooooo###ooooooo#oo##.",
    ".##o#o###ooooooooooo#o#ooooooooo###o#ooo#o#o#o##.",
    ".##oooo#ooooooooooooo#o###o#o#o###ooooooooooo###.",
    ".##o#o#ooo#ooo#ooo#ooo###########o#o#o#o#o#o#o##.",
    "..##ooooooooooooooooooooo#o#o#ooooooooo#ooo#o##..",
    "..###ooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o###..",
    "...##oooooooooooooooooooooooooooooooooooooo###...",
    "...##o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##...",
    "....##ooooooooooooooooooooooooooooo#ooo#o#o##....",
    "....###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###....",
    ".....###ooooooooooooooooooooooooooooooo#o###.....",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".......###o#ooooooooooo#ooo#ooo#ooo#o#o###.......",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".........####oooooooooooooooooooo#o#####.........",
    "..........#####o#o#o#o#o#o#o#o#o#o#####..........",
    "............#####oo#ooo#ooo#o#o######............",
    "..............#######o#o#o#o#######..............",
    "................#################................",
    "....................#########...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 20, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%46;
    const lift=pulse(t,2,15,17,33),fluff=pulse(t,8,20,22,38);
    paint(undercoat);
    paint(leftTuft,-R(2*fluff),-R(5*fluff));
    paint(rightTuft,R(2*fluff),-R(5*fluff));
    paint(middle,0,-R(7*lift));
    paint(roll,R(2*fluff),-R(2*lift));
    paint(tuft,-R(2*fluff),-R(2*fluff));
    return canvas;
  };
})();
return fleece_mono;
},
function(){
const clothroll_mono = (() => {
  // 反物　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bolt = { x: 0, y: 11, rows: [
    ".........................##################################################################....",
    ".....................########################################################################..",
    "...................###########################################################################.",
    ".................#############################################################################.",
    "...............##########o####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..............#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "............########o##oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "...........########o##oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..........########o###ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".........######o#o###ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........######o#o####ooo###oooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######",
    ".......######o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".......#####ooooo###ooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "......#####o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....#####ooooo####ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".....######o#o####oooo##oooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "....#####oooooo###ooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "....#####o#o#o####ooo###oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#####oooooo###oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "...####ooo#ooo###ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "..#####ooooooo###ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "..#####o#o#o#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..####ooooooo###oooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".######ooo#oo###ooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".#####ooooooo###ooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".######o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####ooo#ooo###ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    ".####o#o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#ooo#o###ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooo#ooo##ooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".##############################################################################################",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "..#############################################################################################",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..#############################################################################################",
    "...#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "...############################################################################################",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "....###########################################################################################",
    "....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    ".....##########################################################################################",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "......###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########",
    ".......#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "........#######################################################################################",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".........######################################################################################",
    "...........###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "............##################################################################################.",
    ".............#################################################################################.",
    "...............##############################################################################..",
    ".................##########################################################################....",
    ".....................######################################...................................."
  ] };

  const spiral = { x: 60, y: 14, rows: [
    "...........................#########...........................",
    ".......................#################.......................",
    "....................#######################....................",
    "..................###########################..................",
    "................##########oooooo#o#############................",
    "...............#######ooooooooooooo#ooo#########...............",
    ".............#######oooooooooooo#o#o#o#o#o########.............",
    "............######ooooooooooo#ooo#ooo#ooo#oo#######............",
    "...........#####oooooooo#o#o#o#o#o#o#o#o#o#o#o######...........",
    "..........#####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo######..........",
    ".........#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "........#####oooo#ooo#oo############o#ooo#ooo#ooo######........",
    ".......#####oooo#o#o###################o#o#o#o#o#o######.......",
    ".......####oooo#ooo#####oooooooooooo####ooo#ooo#ooo#####.......",
    "......####oooo#o#o###ooooooooooooooooo#####o#o#o#o#o#####......",
    ".....####oooo#oo####oooooooooooooooooooo###oo#ooo#ooo#####.....",
    ".....###oooo#o####oooooo###########oooooo####o#o#o#o#o####.....",
    "....###oooo#oo###ooooo###############ooooo####o#ooo#ooo####....",
    "...####ooo#o####oooo#####o#o#o#o#o#######ooo###o#o#o#o######...",
    "...###oooooo###oooo###ooo#ooo#ooo#ooo####oooo##oo#ooo#oo####...",
    "...###oooo####oooo###o#o#o#o#o#o#o#o#o####ooo####o#o#o#o####...",
    "..###oooooo##oooo###ooo#oo#######oo#ooo####ooo##ooo#ooo#o####..",
    "..###ooo#o##oooo###o#o#o###########o#o#o###o#oo##o#o#o#o#####..",
    "..##ooooo###ooo###ooo#o###ooooooo#####ooo###ooo###ooo#ooo####..",
    ".###oooo###oooo##o#o#####oooooooooo####o#o##oooo###o#o#o#o####.",
    ".####oo#o##ooo##ooo####ooooooooooooo####ooo##ooo##o#ooo#oo####.",
    ".####o#o##oooo###o#o##oo#oo######ooo###o#o###ooo###o#o#o#o####.",
    ".#####oo##ooo##oo#o##oooo#########oooo##o#o##oooo##oo#ooo#####.",
    ".####o#o##ooo##o#o###ooo###o#o#o###ooo###o#o##ooo##o#o#o#o####.",
    "####ooo##oooo###oo##oooo##o#oo#####ooo##ooo###ooo###ooo#ooo####",
    "#####o###ooo###o#o###oo##o#o#######o#oo##o#o##oo###o#o#o#o#####",
    "####o#o##ooo##ooo###ooo###o###ooo###ooo###oo##ooo##oo#ooo#o####",
    "#####o###ooo###o###oooo##o##########oo###o#o##ooo##o#o#o#######",
    "####ooo##ooo##o#o##ooo##ooo#########oo##ooo###ooo###ooo########",
    "#####o###ooo###o###o#o###o#o#######o###o#o###ooo###o#o###o#####",
    "####o#o##ooo##ooo##ooo##o#oo#####ooo###oo#o##ooo##ooo###ooo####",
    ".####o###ooo###o#o##ooo##o#o###oooo####o#o###ooo###o#o##ooo###.",
    ".####oo##ooo##o#oo##ooo##oo#o########oo#oo##oooo##o#o##ooo####.",
    ".####o###ooo###o#o###oo####o#o#####o#o#o#####oo##o#o###o#o####.",
    ".#####oo##ooo##oo#o##ooo###oo#ooo#ooo#oo###ooo####ooo#########.",
    ".####o#o##ooo##o#o###oooo##o#o#o#o#o#o####oooo###o#o##o#######.",
    "..####o###ooo###ooo###oooo###oo#ooo#o####oooo###ooo##########..",
    "..#####o###ooo###o#o###o#oo############o#ooo###o#o###o#######..",
    "..####ooo##ooo##o#ooo###ooooo########oooooo###ooo#o##o#######..",
    "...####o###oooo##o#o#o###ooooooooooooooooo###o#o#o##o#######...",
    "...#####oo##ooo###o#ooo####ooooooooooooo####ooo#o###o#######...",
    "...######o###ooo###o#o#o#####ooo#ooo#o#####o#o#o###o########...",
    "....####o#o###ooo###o#ooo###############o#ooo#o###o########....",
    ".....####o#o##oooo###o#o#o#o###########o#o#o#o###oo#######.....",
    ".....#####o#o##oooo###o#ooo#ooo#ooo#ooo#ooo#####oo########.....",
    "......#####o####oooo#####o#o#o#o#o#o#o#o#o####ooo########......",
    ".......####oo####ooooo####ooo#ooo#ooo#oo#####ooo########.......",
    ".......######o####oooooo#######o#o#########oooo#########.......",
    "........#####oo#####oooooo##############ooooo##########........",
    ".........############oooooooooo####ooooooooo##########.........",
    "..........#############ooooooooooooooooooo###########..........",
    "...........###############oooooooooooooo############...........",
    "............###################ooooo###############............",
    ".............#####################################.............",
    "...............#################################...............",
    "................###############################................",
    "..................###########################..................",
    "....................#######################....................",
    ".......................#################.......................",
    "...........................#########..........................."
  ] };

  const tail = { x: 3, y: 36, rows: [
    "...################################################################.....................................",
    "..##################################################################....................................",
    ".####################################################################...................................",
    "###ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo####..................................",
    "####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................",
    "###oooooooooo###o###oooooooooooooooooooooooooooooooooooooooooooooo####..................................",
    "####ooo#ooo#o###oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..................................",
    "###ooooooooo##ooooo##ooooooooooooooooooooooooooooooooooo#ooooooooo####..................................",
    "####o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#####..................................",
    "###ooooooooo##ooooo##ooooooooooooooooooooooooooooooooooo#ooooooooo####..................................",
    "####o#o#o#o###o#ooo###ooooooooooooooooooooooo#o#o#o#o#o##oo#o#o#o#####..................................",
    "###ooooooooo##ooooo##ooooooooooooooooooooooooooooooooooo#ooooooooo####..................................",
    "####o#o#o#o###o#o#o###ooooooooooooooooooooooo#o#o#o#o#o###ooo#o#o#####..................................",
    "####oo#ooo#o##ooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#ooo####..................................",
    "####o#o#o#o##oo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#####..................................",
    "####ooooooo##ooooo##oooooooooooooooooooooooooooooooooooo#ooooooooo####..................................",
    "####o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#####..................................",
    "####oo#ooo###ooooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#ooo####..................................",
    "####o#o#o#o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#####..................................",
    "####ooooooo##ooooo##oooooooooooooooooooooooooooooooooooo#ooooooooo####..................................",
    "####o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#####..................................",
    "#####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####..................................",
    "####o#o#o#o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#####..................................",
    "#####ooo#oo##ooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#oo###..................................",
    "####o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###..................................",
    "#####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####..................................",
    "####o#o#o#o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o###..................................",
    "#####ooo#oo##ooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#oo####.................................",
    ".###o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o####.................................",
    ".####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####.................................",
    ".###o#o#o#o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o####.................................",
    ".####ooo#oo##oooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooo#ooo###.................................",
    ".###o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####.................................",
    ".####o#o#o#o##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o#o#o####................................",
    ".#####o#o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####................................",
    ".####ooo#ooo##ooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooo#ooo####................................",
    ".#####o#o#o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###................................",
    "..###o#o#o#o##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####...............................",
    "..####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o####...............................",
    "..###ooo#ooo###ooooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#ooo#o###...............................",
    "..####o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o#####..............................",
    "..#####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o#o#o####..............................",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####.............................",
    "...####o#o#o###oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#####.............................",
    "...#####o###o###ooo#o###o###o###o###o###o###o###o###o###o###o#ooo###o######.............................",
    "...####o#o#o#o##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o####............................",
    "....####o#o#o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o#o####...........................",
    "....###o#o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o#o#o#####...........................",
    "....####o###o#####o#o###o###o###o###o###o###o###o###o###o###o#ooo#o#o###o#####..........................",
    ".....####o#o#o###oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o####..........................",
    ".....#####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o####.........................",
    ".....####o#o#o#o##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o####........................",
    "......######o###o###o#o###o#o###o###o###o###o###o###o###o###o###o#ooo###o###o###........................",
    "......#####o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o#o###.......................",
    ".......###o#o#o#o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o#o#####......................",
    ".......####o#o#o#o##ooooo####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o######....................",
    "........####o###o#####ooo###o#o#o###o###o###o###o###o###o###o###o#ooo#ooo###o########...................",
    "........#####o#o#o###oooooo##o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#o######..................",
    ".........#####o#o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o####.................",
    "..........###o#o#o#o###ooooo###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o#o#o#####...............",
    "..........##############ooo#o#########o#o#############################ooo##################.............",
    "...........####o#o#o#o##oooooo#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o#o#o#######...........",
    "............#############oo#ooo###############o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####################.........",
    ".............####o#o#o####ooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#######.......",
    "..............##############o#ooo#######################################o#ooo######################.....",
    "...............####o#o#o#######oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#########...",
    "................####################oo##o#o#o#o#o#o#######################o#ooo#######################..",
    ".................######o#o#o###oooo######o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#####.",
    "..................##############o#o#o#o#####################################o#ooo#######################",
    "...................######o#o#o####ooooo##o#o#o#o#o#####################################o#o#o#o#o#######.",
    ".....................###############oo########################################o#oo####################..",
    "......................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#################...",
    "........................###########################################################################.....",
    "..........................#####################################################################.........",
    "..............................##########################################################................",
    ".........................................####################################..........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 18, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%48)*PI/24;
    paint(bolt);
    rotate(spiral,91,43,-.24*sin(a));
    paint(tail,0,0,(x,y,c)=>dot(x+R((y-43)*.09*sin(a-(y-60)*.038)),y,c));
    return canvas;
  };
})();
return clothroll_mono;
},
function(){
const pearl_mono = (() => {
  // 真珠　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pearl = { x: -2, y: -2, rows: [
    ".....................................................###################.....................................................",
    "................................................#############################................................................",
    "............................................#####################################............................................",
    ".........................................###########################################.........................................",
    ".......................................###############################################.......................................",
    ".....................................#################ooooooo#ooo#ooo#o#################.....................................",
    "...................................##############ooooooooooo#o#o#o#o#o#o#o#o##############...................................",
    ".................................############oooooooooooooo#ooo#ooo#ooo#ooo#ooo#############.................................",
    "...............................############ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o############...............................",
    ".............................###########ooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o###########.............................",
    "............................#########ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########............................",
    "..........................##########ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o##########..........................",
    ".........................#########oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o##########.........................",
    "........................########ooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o########........................",
    ".......................########ooooooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o########.......................",
    ".....................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#########.....................",
    "....................########oooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooo#o#o#ooo#o#o#o#o#########....................",
    "...................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#o#######...................",
    "..................#######ooooo#o#o#ooo#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#########..................",
    ".................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.................",
    "................#######ooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o#######................",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...............",
    "...............######ooooo#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o########...............",
    "..............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..............",
    ".............######ooooo#ooo#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o######.............",
    "............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######............",
    "...........######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o########...........",
    "...........######oooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######...........",
    "..........######oooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#o#o#######..........",
    ".........######oooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######.........",
    ".........######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o######.........",
    "........######ooooooooooooo#ooo#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######........",
    "........#####ooooo#o#ooo#o#o#o#ooooooooo#o#o#o#o#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####........",
    ".......######oooooooooooooooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#######.......",
    ".......#####oooo#o#ooo#o#o#o#ooooooooooooo#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o########.......",
    "......######ooooooooooooooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######......",
    "......#####ooooo#o#o#ooo#o#o#o#ooooooooo#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####......",
    ".....#####ooooooooooooooooooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####.....",
    ".....#####oooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######.....",
    "....######ooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######....",
    "....#####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####....",
    "...#######ooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#######...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o########...",
    "...#####ooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####...",
    "..#######o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#########..",
    "..#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o######..",
    "..#####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#########..",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o######..",
    ".######o#o#o#o#ooooo#ooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o########.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#####.",
    ".######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####.",
    ".######o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooo#o#o#o#o#o#o#o#o#o########.",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o######",
    "#####o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#########",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o######",
    "#####o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#########",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o######",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#########",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o#o######",
    "#####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#########",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#o######",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o###o#o#o#######",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o#o######",
    "#####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#o######",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#o#o#o#o#o#o###o###o#o#########",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#o#o######",
    "#####o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooo#o#ooo#o######",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o###o###o###o#o#########",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#ooo#o#o######",
    ".######o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#o#o#o#o#ooooo#o#o#o#o#o#o########.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#ooooo#ooo#o#####.",
    ".######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#oooooo##o###o#o#o#o########.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#o#o#ooo#o#o#####.",
    ".######o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o########.",
    "..#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#o#o#o#ooo#o#o######..",
    "..#####o#o#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#o#########..",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#o#o#ooo#o#ooo#o######..",
    "..#######o#o#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#########..",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#o#ooo#o#o#####...",
    "...######o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o###o###o#o#o########...",
    "...#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#o#ooo#o#o#######...",
    "....#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#ooo#########....",
    "....######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o#ooooooo#o######....",
    ".....########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo##o###o###o#ooooo########.....",
    ".....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooo#o#o#o#o#o#o#ooo#o#o#####.....",
    "......#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooo#########......",
    "......######o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#ooooo#o######......",
    ".......######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o###o###o###ooooo########.......",
    ".......#######o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#######.......",
    "........#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#########........",
    "........######o#ooooooooooooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o######........",
    ".........########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#oooo#########.........",
    ".........#######o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#######.........",
    "..........#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#########..........",
    "...........#######o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#######...........",
    "...........######o###o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#ooooo##########...........",
    "............######o#o#ooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o######............",
    ".............######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo##########.............",
    "..............######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o######..............",
    "...............######o###o#o#o#ooo#ooo###o###o###o###o###o###o###o###o###o###o###o###o#######o#oooo###########...............",
    "...............#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#######...............",
    "................#######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#oooo############................",
    ".................#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#######.................",
    "..................#######o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#########o#ooooo#############..................",
    "...................#######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooo#o#o#o#######...................",
    "....................#########o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#ooooooo#############....................",
    ".....................#########o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#########.....................",
    ".......................##########o###ooooooo#o#o#o###o###o###o###o###o#######o#o#ooooooo##############.......................",
    "........................########o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#ooooooooooo#o#o#o########........................",
    ".........................##########o#o###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo################.........................",
    "..........................##########o#o#o#ooooooooooooooooooooooo#ooo#ooooooooooo#o#o#o#o##########..........................",
    "............................#########o###o####ooooooooooooooooooooooooooooooooo##################............................",
    ".............................###########o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o###########.............................",
    "...............................########################ooooooooooooooo########################...............................",
    ".................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.................................",
    "...................................#######################################################...................................",
    ".....................................#################o#o#o#o#o#o#o#o#o#################.....................................",
    ".......................................###############################################.......................................",
    ".........................................###########################################.........................................",
    "............................................#####################################............................................",
    "................................................#############################................................................",
    ".....................................................###################....................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 19, 1, 1);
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

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, cos, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const gloss=floor(4*pulse(t,11,19,20,29));
    paint(pearl);
    glint(33,32,10+3*gloss);
    if(t>8&&t<49){
      for(let i=14;i>=0;i--){
        const a=.23+(t-9)*.057-i*.04;
        if(a<.2||a>2.38)continue;
        const x=60+R(47*cos(a)),y=60+R(47*sin(a));
        if(i<5)disk(x,y,3,'o');
        else disk(x,y,i<10?2:1,'o');
      }
    }
    return canvas;
  };
})();
return pearl_mono;
},
function(){
const fishscale_mono = (() => {
  // うろこ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const scale = { x: -1, y: -1, rows: [
    ".......................................................................................################....................",
    "..................................................................................#########################................",
    ".............................................................................################################..............",
    "..........................................................................#####################################............",
    "......................................................................#####################o#o#o#o#o#############..........",
    "...................................................................###############################################.........",
    "................................................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    ".............................................................#######################################################.......",
    "...........................................................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "........................................................#############################+o+o+o+o+o+o+o###################.....",
    "......................................................###########o#o#o#o#o#o#o#ooooooooooooooooooo+ooo+o#o#o#o#o#######....",
    "....................................................####################oo#+o+o+ooo#ooo#ooo#ooo#ooo+o+o+o##############....",
    "..................................................###########o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o######...",
    "................................................##################ooooooooo+o+o+o+o+o++oo+o+o+o+o#ooo#o+o+o+############...",
    "..............................................###########o#o#o#oooooooooooooooooooooo+oooooooooooo+ooooooo+ooo#o#o#o#####..",
    "............................................#################ooooooooo+oooo+ooo+ooo+o+o+o+o+o+o+o+o+ooooo+o+o+###########..",
    "...........................................########o#o#o#ooooooooooooooooooooooooooo+ooooooooooooooooooooooo+ooo#o#o#####..",
    ".........................................###############ooooooooo+ooo+ooo+o+o+o+o+o+ooo+o+o+o+o+o+o++oo+o+o+o+o###########.",
    ".......................................########o#o#o#oooooooooooooooo+ooooooooooooo+oooooooooooooooooo+ooo+ooo+o#o#o######.",
    ".....................................###############ooooooooooo+ooo++oo+ooo+ooo+oo+oo+o+o+o+o+ooooooooooo+o+o+o+##########.",
    "....................................#########o#o#ooooooooooooooooooo+ooooooooooooo+ooooooooooooooooooooooooo+ooooo#o#o####.",
    "...................................#############oooooooo+oooo+ooo+oo+oooo+o+o+o+o+o+o+o+o+o+o+ooooooooooooo+o+o+o##########",
    ".................................########o#o#oooooooooo+ooooooooooo+oooooooooooo+ooooooooooooooooooooooooooooo+ooo#o#o#####",
    "................................############ooooooooooo+ooooooo+ooo+ooo+ooo+ooo++oo+o+o+o+o+o+o+o+o+o+ooooooo+o+o+#########",
    "..............................#########o#o#oooooooooooo+oooooooooo+oooooooooooo+oooooooooooooo+ooooooooooooooo+o+o#o#o#####",
    ".............................############oooooooo+ooo+o+o+ooo+ooo++oo+ooo+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+ooooo+o+o+#########",
    "............................#######o#o#oooooooooooooooo+oooooooooo+ooooooooooo+ooooooooooooo+ooooo+ooo+ooooooo+ooo#o#o#####",
    "...........................###########ooooo+oooooooooo+oooooooo+o+o+ooo+ooo+o+ooooo+o+o+o+o+ooo+o+o+o+o+ooooooo+o+#########",
    "..........................#######o#oooooooo+oooooooooo+ooooooooooooooooooooooooooooooooooo+ooooooooooooooooooooo+o#o#o#####",
    "........................###########oooooo+o+o+ooo+ooo++oo+ooo+ooo+ooo+ooo+o++oo+o+o+o+o+o++oo+o+o+o+o+o++oooo+o+o+#########",
    ".......................########o#ooooooooooooooooooooo+ooooooooo+oooooooooo+oooooooooooo+ooooooooo+ooo++oo+ooo+ooo#o#o#####",
    "......................##########ooooooo+oooooooooooooo+oooooooo++oo+oo+oooo+ooo+ooo+o+o++oo+o+o+o+o+o+ooo+o+o+o+o+#########",
    ".....................######o#o#ooooooooooooooooooooooo+o+oooooo+oooooooooo+oooooooooooo+oooooooooooo+ooooooo+ooo+o#o#o#####",
    "....................##########ooooooo+ooooo+o+ooo+ooo+ooooooo+o+o+ooo+ooo+ooo+o+o+o+o++oo+o+o+o+o+o+ooo+o+o+o+o+o+#########",
    "...................######o#o#oooooooooooooo+ooooooooo+ooooooooo+ooooooooo+ooooooooooo+oooooooooooo+ooo+ooo+ooo+ooo#o#o#####",
    "..................##########ooooooo+ooooooo+ooo+ooo+o+o+o+o+oo+oooo+oooo+oo+ooo+ooo++oo+o+o+o+o+o+ooo+o+o+o+o+o+o+#########",
    ".................######o#o#oooooooooooooooo+oooooooooooooooooo+ooooooooo+oooooooooo+oooooooooooo+ooooooooooooooo+o#o#o#####",
    "................##########ooo+o+o+ooooooo+++o+ooo+ooo+ooo++oo++oo+ooo+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+oo++o+o+#########",
    "...............######o#o#oooo+ooooooooooooo+ooooooooo+ooooooo+ooooooooo+ooooooooo+ooooooooooo+oooo+ooo+ooooooo+ooo#o#o####.",
    "...............#########ooo+oo+oooooooo+ooo+ooo+ooo++oo+ooo+o+o+ooo+oo+oooo+ooo+o+o+o+o+o+o++oo+o+o+o+o+oo++o+o+o+########.",
    "..............#####o#o#oooooooooooooooooooo+oooooooo+ooooooo+ooooooooooooooooooo+oooooooooo+oooooooooooo+ooo+ooo+o#o#o####.",
    ".............#########ooooo+ooooo+o+o+ooo+o+ooooo+oo+oooo+oo+oooo+o+o+o+o+ooo+o+ooo+o+o+o++oo+o+o+o+ooo+o+o+o++oo+########.",
    "............#######o#ooooooooooooooooooooooo+ooooooo+ooooooo+ooooooo+ooooo+ooo+oooooooooo+oooo+ooo+ooo+ooo+o+ooooo#o######.",
    "............########ooooo+o++oo+ooo+ooo+ooo++o+oooo++oo+ooo+o+o+ooo++oo+ooo+o+ooo+o+o+o+ooo+o+o+o+oo++o+o++oo+o+o#########.",
    "...........######o#oooooooooooo+oooooooooooo+ooooooo+oooooo+ooooooo+oooooooo+oooooooooo+oooooooooooooooo+ooo+ooooo#o#####..",
    "..........#########oooo+o+o+o++o+oo+o+o+o+o++oo+ooo+o+ooo++oo++oo++oo+o+o+o+ooo+o+o+o+ooo+o+o+ooo+++o+o+ooo+o+o+o########..",
    "..........#####o#ooooooooooooooo+ooooooooooo+ooo+oo+oooooo+ooooooo+oooooooo+oo+ooooo+ooooooooo+o+o+oo+oooo+ooo+ooo#o#####..",
    ".........########oooo+o+o+o+ooo+++o+ooo+ooo++oo+o+o+ooo+oo+oooo+++o+ooo+oo+oo+o++oo+oooooooo++o+o+o++o++o+o+o+o+#########..",
    "........#####ooooooooooooooooooooooooooooooo+ooooo++oooooooooooooooooooooooooooooo+ooo+o+o+ooooooo+ooooo+ooo+ooo#o#o####...",
    "........######+oooo+o+o+o+o+o+o+o+ooo+o+o+o++oo+o+o+o+o+o+o+o+o++o+oo+o++oo+o+o++oo+o+o+o+o+o+o++oo+o+o+o+o+o+o+########...",
    ".......######o#ooooooooooooooooooo+ooooooooo+oooooo+ooooo+ooooo+ooooooo+oooooooo+ooooooooo+oooo+oo+ooo+ooo+ooo+o#o######...",
    ".......########oooo+o+o+o+o+o+o+o++o+oo+ooo++oo+oo+o+oo++oo+ooo+ooo++o+oo+o+o++oo+o+o+o+o+o+o+oo++o+o+o+o+o+o+o#########...",
    "......#####o#ooooo+oooooooooooooooo+oooooooo+ooooo+ooooo+ooooo+oooooooooooooooooooooooooooo+oo+ooooo+ooo+ooo+ooo#o#####....",
    "......########ooo+o+ooo+o+o+o+o+o+o+o++oo+o++oo+o++oo++++oo+o+ooo+o++oo++ooo+oo+o+o+o+ooo+ooo+o+o+o+o+o+o+o+o+o########....",
    ".....######o#ooo+ooo+oooooooooooooo+oooooooo+ooooo+oooo+ooooo+oooooo+ooooo++oooooooooooo+ooooo+ooooooo+ooo+ooo+o#o#####....",
    ".....#######ooooo+o+o+ooo+o+o+o+o+o++oo++oo++oo+oo+oooo+o+oo+oo+o+o+o+o+o+oo+++++++++++oo+o+o+o+oo++o+o+o+o+o+#########....",
    "....#####o#ooooooo+ooo+ooooooooooooo+ooooooooooooo+ooo+ooo+o+ooooo+ooooooooooooooooo+ooooooooooo+ooo+ooo+ooo+o#o#o####.....",
    "....#########oo+o+o+ooo++oo+o+o+o+o+o+o+o+++o+o+o++oo++oo+o+ooo+o+o+o+o+ooo+o+o+o+o+ooo+o+o+ooo+o+o+o+o+o+o+o+########.....",
    "...######o#ooo+ooo+o+ooooo+oooooooooo+oooooo++ooo+oooo+oooo+oo+o+ooooo+oooooooooo+oooo+ooooo+o+ooo+ooo+ooo+ooo#o#####......",
    "...#########o+o+o+o+o+ooo+o+ooo+o+o+o+ooo+o+o+ooo+o+o+ooo++oo+o+ooooo+o+o+o+o+o+ooo+o+oooo++o+o+o+o+o+ooo+o+o########......",
    "...####o#o#ooooooooooo+ooooo+ooooooooo+ooooooooooooooooooooooo+ooo+o+ooooooooo+ooooooooo+ooooooo+o+ooooo+ooo#o#o#####......",
    "..#########+o+o+o+o+o+o++oo+o++oo+o+o++oo+o+o+o+++o+o+o+o+o+o++oo++oo++ooooo+ooooooo++++o+o+o+o+ooooo+o+o+o+########.......",
    "..#####o#o#ooo+ooo+ooo+oo+ooooooooooooo+ooooo+ooo+oo+ooo+oooo+oooo+ooooo+o+ooo+o+o+ooo+ooo+oo+oooo+ooo+ooo+o#o######.......",
    "..########++o+o+o+o+o+o+o++oo+o+++ooo+o+ooo+o+o+o+o++oo++oo++oo++oo+o+o+o+ooo+o+o+o+o+o+o++oooo+o+o+o+o+o+o########........",
    "..#####o#ooo+oooooooooooooo+oooooo+ooooo+ooooooooooo+o++ooo+ooo+ooooooo+oooooooooooooooo+ooooooo+ooo+ooo+ooo#o#####........",
    ".#########o+++o+o+o+o+o+o+o++oo+o+o++oo++oo+o+o+o+o+oo+ooo+oo++oo+o+o+ooo+o+o+o+o+o+o+ooooo+++o+o+o+o+o+o+#########........",
    ".######o#o+o+++ooo+ooo+ooo+ooo+ooo+ooo+oo+ooo+oo+oo+oo+o++ooo+oooo++oooooo+ooo+ooo+ooooooo+ooo+ooo+ooo+o+o#o######.........",
    ".#########o+o+++o+o+o+o+o+o+o+o+ooo+o+o+o+ooo++o+oo+o+oo+oo++ooooo+oo+o+o+o+o+o+oooooo++++o+o+o+o+o+o+o+o#########.........",
    ".####o#o#ooo+o+ooooooooooooooooo+ooooooo+o+ooo+o+o+oooo+oo+ooo+o+ooooooooooo+ooooo+o+ooo+ooo+ooo+ooo+ooooo#o#####..........",
    ".#########o+o+++++o+o+o+o+o+o+o+o++oo+o+o++ooo+o+o+o+oo+o+ooo++oo+++++++++ooo+++++o+o+o+o+o+o+o+o+o+o+o+#########..........",
    ".####o#o#o+ooo+o+++ooo+ooo+ooo+ooo++oo+ooo++oo+o+o+o+o+o+ooo+ooooo+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+o+o+o#o######...........",
    "#########+o+o+o+++++o+o+o+o+o+o+o+o++oo+o+o+o++o++o+o+o+o+o+ooo+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#########...........",
    "#####o#o#ooooooo+o+o+ooo+ooooooooooooooooooo+o+o+o+o+o+ooooooooooooooooooooooooo+ooo+ooooooo+ooooooo+ooo#o#####............",
    "#########+o+++o+o+++++o+o+o+o+o+o+o+o+o+ooo++o+o+++++oo+ooo+o+ooooo+o+o+o+o+o+o+o+o+oo+oooooooo+o+o+o+#########............",
    "#####o#o#o+o+ooooo+o+++ooo+ooo+ooo+ooo+o+oooo+++++++o+ooooo+oooooo+ooo+ooo+ooo+o+ooooooooo+ooo+o+o+ooo#o######.............",
    "#########+o+++o+o+o+o+++++o+o+o+o+o+o+o+o++oo+o++++o+oo+ooooooooo+o+o+o++oooooooooo+++o+o+o+o+o+o+o+o########..............",
    "#####o#o#ooo+o+o+ooo+o+o+o+ooooo+oooooooooo+oo+++o+o+ooooooo+o+o+ooooooooooooo+o+ooo+ooo+ooo+ooo+ooo#o#o#####..............",
    "#########+o+o+++o+o+o+o+++++o+o+o+o+o+o+o+o+o+++++ooo++ooooooooooo++++++++++++o+o+o+o+o+o+o+o+o+o+o#########...............",
    "#####o#o#o+o+o+o+ooooo+oo++o++oooo+ooo+ooo+ooo++oooooooooo+ooo+ooo+ooo+ooo+oooooo++o+o+ooo+o+o+o+o+o#o#####................",
    "#########+o+o+o+++o+o+o+o+o+++++o+o+o+o+o+o+o+o++oooooo+o+o+o+o+o+o+o+o+o+o+o+o+++++o+o+o+o+o+o+o+#########................",
    "#####o#o#ooo+ooo+o+ooooo+ooo+o+o+ooooooo+ooo+ooo+ooo+ooooooo+ooo+ooo+ooo+ooooo+o+o+o+ooo+ooo+ooooo#o######.................",
    "#########+o+o+o+o+++o+o+o+o+o+++++++++o+o+o+o+o+o+ooo+o++oooooo+o+o+o+o+o+++++++++o+o+o+o+o+o+o+o#########.................",
    "#####o#o#o+o+o+o+o+o+ooooo+ooo+o+++o+++ooooooo+ooo+ooo+ooo+o+ooooooooooo+++o+++ooo+o+o+o+o+o+o+o#o#o#####..................",
    "#########+o+o+o+o+o+++++o+o+o+o+o+++++++++++o+o+o+o+o+o+o+o+o+o+o+o+++++++++++o+o+o+o+o+o+o+o+o#########...................",
    "#####o#o#ooo+ooo+ooo+o+ooooo+ooo+ooo+o+o+o+o+o+o+o+ooooooooo+o+o+o+o+o+o+ooooooo+ooo+ooo+ooo+o#o#o#####....................",
    "##########o+++o+o+o+o+++++o+o+o+o+o+o+o+++++++++++++++++++++++++++++++++o+o+o++oooooo+o+o+o+o+#########....................",
    ".####o#o#o+o+++ooo+o+o+o+++ooo+ooo+ooo+ooo+o+++o+++o+++o+++o+++o+++ooo+ooo+o+o+o+o+o+o+o+o+ooo#o######.....................",
    ".#########o+o+++o+o+o+o+++++++o+o+o+o+o+o+o+o+o+o+o+++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#########......................",
    ".####o#o#ooo+o+o+ooo+ooo+o+o+o+ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooo+o+ooo+ooo+ooo+ooo#o#######......................",
    ".#########o+o+o+++o+o+o+o+o+++++++o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+++++o+o+o+o+o+o+o+##########.......................",
    ".######o#o#o+o+oo++ooo+o+o+o+++o+++ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+++o+o+o+o+o+o+ooo#o#######........................",
    ".##########+o+o+o+++++o+o+o+o+o+++++++++o+o+o+o+o+o+o+o+o+o+ooo+o+o+++++++o+o+o+o+o+o+o+##########.........................",
    "..#####o#o#o+o+ooo+o+ooo+ooo+ooo+o+o+o+o+o+ooooo+ooo+ooo+ooooooo+o+o+o+o+ooo+ooo+ooo+ooo#o#o#####..........................",
    "..##########o+o+o+o+++++o+o+o+o+o+o+++++++++++++o+o+o+o+o+o+++++++++++o+o+o+o+o+o+o+o+##########...........................",
    "..#####o#o#ooo+o+o+o+++o+ooo+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+ooo#o#o#####............................",
    "..##########o+o+o+o+o+++++++o+o+o+o+o+o+o+o++++++++++++++++++++++oo+o+o+o+o+o+o+o+o+##########.............................",
    "...####o#o#o#o+o+ooo+o+o+o+ooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo#o#o######.............................",
    "...##########+o+o+o+o+o+o+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o############..............................",
    "....#####o#o#o+o+o+ooo+o+o+o+++ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o#o#o#######................................",
    "....##########o+o+o+o+o+o+o+++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+o+o+o+o+o###########.................................",
    "....#####o#o#o#o+o+o+o+o+o+o+o+o+o+o+ooooooo+ooo+ooo+ooo+ooooooo+o+o+o+o+o+ooo#o#o#######..................................",
    ".....###########o+o+o+o+o+o+o+o+++++++++++o+o+o+o+o+o+o+o+o+o+++++o+o+o+o+o+############...................................",
    ".....######o#o#ooo+o+o+ooo+o+o+o+o+o+++o+++o+oooooooooooo++o+++o+o+o+o+o+o+o#o#o#######....................................",
    "......###########+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++o+++++o+o+o+o+o#############.....................................",
    ".......####o#o#o#ooo+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+ooo#o#o#o#######......................................",
    ".......############+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++o+o+++o+o+o+o+o+o+#############........................................",
    "........#####o#o#o#ooo+o+o+o+o+ooo+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o#o#o#o########.........................................",
    "........#############+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###############..........................................",
    ".........######o#o#o#ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo#o#o#o#o########...........................................",
    "..........##############o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+################.............................................",
    "...........######o#o#o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o#o#o#o#o########...............................................",
    "............###############+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###################................................................",
    "............#######o#o#o#o#o#ooooooo+o+o+o+o+ooooooo#o#o#o#o#o#o#########..................................................",
    ".............######################+o+o+o+o+o+##########################...................................................",
    "..............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....................................................",
    "................####################################################.......................................................",
    ".................##########o#o#o#o#o#o#o#o#o#o#o#o#o##############.........................................................",
    "..................#############################################............................................................",
    "....................#########################################..............................................................",
    ".......................###################################.................................................................",
    ".........................##############################....................................................................",
    "...........................########################........................................................................",
    "................................#############.............................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 20, 1, 1);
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,turn=sin(t*PI/27);
    const flash=R(4.45*t)-105;
    paint(scale,0,0,(x,y,c)=>{
      const d=abs(x-60-.45*(y-60)-flash);
      const bright=c==='+'&&d<=8;
      dot(x+R(.092*turn*(y-60)),y,bright?shade(x,y,d<4?0:4):c);
    });
    return canvas;
  };
})();
return fishscale_mono;
},
function(){
const fang_mono = (() => {
  // 牙　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tooth = { x: 6, y: 3, rows: [
    "...............................#################...................................................................",
    "........................##############################.............................................................",
    "....................######################################.........................................................",
    "................#############################################......................................................",
    "..............################ooooooooooooooooo################....................................................",
    "............############oooooooooooooooooooooooooo###############..................................................",
    "..........##########ooooooooooooooooooooooooooooooo#ooo############................................................",
    ".........########ooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########..............................................",
    "........######ooooooooooooooooooo#############ooooooooooooooooo#######.............................................",
    "......#######ooooooo#o#o#o#o#######################o#o#o#o#o#o#o#######............................................",
    ".....#######ooooooo#ooo#o#########o#o#o#o#o#o#########o#ooo#ooo#oo######...........................................",
    "....#####o#ooooo#o#o#o#########o###o###o###o###o#########o#o#o#o#o#o#####..........................................",
    "...#####oooooooooooooo####o#o#o#o#o###o###o#o#o#o#o#o####oooooooooooo#####.........................................",
    "...####o#ooo#o#o#o#o#######################################o#o#o#o#o#o####.........................................",
    "..######ooo#ooo#ooo###o#o#o#o###o###o###o###o###o#o#o#o#o###ooo#ooo#oo#####........................................",
    "..#####o#o#o#o#o#o#o###o###########################o###o###o#o#o#o#o#o######.......................................",
    ".#####ooooooooooooo###o#o#o###o###o###o###o###o###o#o#o#o###ooooooooooo#####.......................................",
    ".######o#o#o#o#o#o#o#######################################o#o#o#o#o#o######.......................................",
    "####o###ooo#ooo#ooo###o#o###o###o###o###o###o###o###o#o#o###ooo#ooo#oo######.......................................",
    "#######o#o#o#o#o#ooo###############################o#######o#o#o#o#o#o######.......................................",
    "####oo##oooooooooooooo####o###o###o###o###o###o###o#o####oooooooooooo#######.......................................",
    "#####o###o#o#o#o#o#o#o###################################o#o#o#o#o#o########.......................................",
    "####ooo#####ooo#ooo#ooo#o###########o###o###o#########o#ooo#ooo#oo####o####........................................",
    "#####o#o#####o#o#o#o#o#o#o#o#######################o#ooo#o#o#o#o#######o###........................................",
    "####oooooo####ooooooooooooooooooo#############ooooooooooooooooo#####o#o####........................................",
    "#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####........................................",
    "####ooo##oo#ooo######oo#ooo#ooo#ooooooooooooooo#ooo#ooo#######o#o#o#o#o####........................................",
    "#####o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#############o####o######........................................",
    "####oooo#ooooo#oo#ooo#################o#################o#o#o#o#o#o#o######........................................",
    "#####o#o#o#o#o#o#o#o#o#o#o###########################o###o#######o#o#######........................................",
    "####ooo#ooo#oo#oo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#########.........................................",
    "########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o##oo#####o####.........................................",
    "########o#####ooo#ooo##oo#ooo##oo#ooo#ooo#ooo#o#o#o#o#o#o#o##oo#####o#####.........................................",
    "##############o##o#o#o#o#o#o#o#o#o#o##oo#o#o#o##oo###o##o##########o#o####.........................................",
    ".###o#o#ooo###o#####o##oo#o#o##oo#o#o#o#o#o#####o#######o#########o#o#####.........................................",
    ".######o#o#o##oo#######o###o##oo#o#o##oo#o#####o########o####o#o#o#o#o####.........................................",
    ".###o#ooo#ooo#ooooo###oo#######oo#ooo#o########o##ooooo#ooooooo#o#ooo#####.........................................",
    ".######o#o#o#o#o#o#o##o###############o####ooo#ooo#ooo##oo#o#o#o#o#o######.........................................",
    ".###o#o#ooo#ooooooooo#oooooo##########o##ooooo#ooooooo#oooooooo#o#o#o#####.........................................",
    ".######o#o#o#ooo#ooo##oo#oooooooo#####oooooooooooooooo#ooooooo#o#o#o######.........................................",
    ".#####o#o#ooooooooooo#oooooooooooooo#ooooooooooooooooo#oooooooooo#ooo#####.........................................",
    ".########o#o#o#o#o#o###o#ooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.........................................",
    "..####o#o#o#ooooooooo#oooooooooooooo#ooooooooooooooooo#oooooooo#o#o#o#####.........................................",
    "..#####o#o#o#ooo#ooo#ooo#ooooooooooo#ooooooooooooooooo#ooooooo#o#o#o######.........................................",
    "..####o#o#oooooooooooooooooooooooooo#ooooooooooooooooo#oooooooooo#ooo#####.........................................",
    "..#######o#o#o#o#o#o#o#o#o#ooooooooo#o#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o######.........................................",
    "..####o#ooo#oooooooooooooooooooooooo#oooooooooooooooooooooooooo#o#o#o#####.........................................",
    "..#####o#o#o#ooo#ooo#ooo#ooooooooooo#ooooooooooo#ooooooooooo#o#o#o#o######.........................................",
    "...###o#o#oooooooooooooooooooooooooo#oooooooooooooooooooooooooooo#ooo#####.........................................",
    "...######o#o#o#o#o#o#o#o#o#ooooooooooooooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o####.........................................",
    "...###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.........................................",
    "...####o###o#ooo#ooo#o#o#ooooooooooooooooooooooo#ooooooooooooo#o#o#o#o####.........................................",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#####.........................................",
    "....#######o#o#o#o#o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#oooo##o#o#o####.........................................",
    "....####o#o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o######........................................",
    "....#######o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooo#o#o#o#o#####........................................",
    ".....###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######........................................",
    ".....######o#o#o#o#ooo#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####........................................",
    ".....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####........................................",
    ".....######o#o#o#ooo#ooo#ooo#ooooooooooooooooooooo#ooooooooooo#o#o#o#o#####........................................",
    "......####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####........................................",
    "......#######o#o#o#o#ooo#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o######.......................................",
    "......####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.......................................",
    ".......####o###o#ooo#ooooo#o#ooo#ooooooooooooooooooo#ooooooooooo###o#o######.......................................",
    ".......#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####.......................................",
    "........#######o#o#o#o#ooo#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o####.......................................",
    "........####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######......................................",
    "........#######o#o#ooooooooo#ooo#ooo#ooooooooooooooooo#ooooooooo#o#o#o#o#####......................................",
    ".........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo####......................................",
    ".........########o#o#o#o#ooooo#o#o#o#ooooooooo#ooo#ooo#o#o#ooo#o#o#o#o#o######.....................................",
    "..........####o#o#o#o#ooooooooo#ooooooooooooooooooooooooooooooooo#o#o#o#o#####.....................................",
    "..........#####o###o#o#o#ooooooo#ooo#ooooooooooooooooooooooooooooo#o###o#o####.....................................",
    "...........#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######....................................",
    "...........########o#o#o#o#ooooo#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####....................................",
    "............####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####....................................",
    ".............######o#o#o#ooo#ooooo#o#ooo#ooooooo#ooooooooooooooooooo#o#o#o######...................................",
    ".............#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...................................",
    "..............#########o#o#o#ooooooo#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####..................................",
    "..............####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o######..................................",
    "...............####o###o#o#o#ooooooooo#o#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#####..................................",
    "................####o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####.................................",
    "................#########o#o#o#o#ooooooo#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.................................",
    ".................#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o######................................",
    "..................#####o###o#o#o#ooooooooo#o#ooo#ooo#ooo#ooooooooooooooo#o#o#o######...............................",
    "...................###ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...............................",
    "...................####o#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#####..............................",
    "....................####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.............................",
    ".....................####o#o###o#o#o#ooooooooo#o#ooo#ooo#ooooooooooooooooo#o#o#o######.............................",
    "......................####ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo######............................",
    ".......................####o#####o#o#o#o#o#ooo#o#ooooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o######...........................",
    "........................####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#####...........................",
    ".........................####o#o###o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooooooooooooo#o#o#o#####..........................",
    "..........................####ooo#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#####.........................",
    "...........................####o#o#####o#o#o#o#o#o#ooooooo#o#o#o#o#ooo#ooo#ooo#o#o#o#######........................",
    "............................####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#######.......................",
    ".............................######o###o###o#o#o#ooo#ooooooooo#o#ooo#ooooooooooo#o#o#o#######......................",
    "..............................#####oo#o#o#o#o#ooooooooooooooooooooooooooooooooooo#ooo#oo#####......................",
    "...............................######o#o#######o#o#o#o#o#o#ooooooo#o#o#o#o#ooo#ooo#o#o#o#######....................",
    ".................................#####o#o#o#o#o#o#o#ooo#o#o#ooooooo#o#ooooooooooooo#o#o#o#######...................",
    "..................................#######o#o###o###o#o#o#o#o#o#ooooooo#o#ooo#ooooooo#o#o#o#######..................",
    "....................................######ooo#o#o#o#o#ooo#ooo#ooooooooooo#ooooooooooooooo#oo######.................",
    ".....................................########o#o#########o#o#o#o#o#ooooooo#o#o#o#o#ooo#o#o#o#######................",
    ".......................................#########o#o#o#o#o#o#o#o#o#o#ooooooooo#o#ooooooooo#o#o########..............",
    "........................................###########o###o###o#o#o#o#o#o#ooooooooo#ooooooooo#o#o########.............",
    "..........................................##########o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooo#oo#######............",
    "............................................###########o#o###########o#o#o#ooooooooooo#ooo#o#o#o#o#######..........",
    "..............................................###########oooo#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#######.........",
    "................................................#############o#o###o###o###o#o#o#ooooooooooo#ooo#o#o########.......",
    "...................................................#############o#ooo#o#o#o#o#o#o#ooooooooooooooooooo#########.....",
    ".....................................................################o#o#########o#o#o#ooooooooooo#o#o##########...",
    "........................................................################o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o########..",
    "..........................................................#####################o#o#o#o#o#o#o#o#o#o#o#ooo#o########.",
    "..............................................................########################ooo#ooo#ooo#ooo#ooooooo#####.",
    "..................................................................#####################################o#o#o#o#####",
    "......................................................................############################################.",
    "...........................................................................#######################################.",
    ".................................................................................################################..",
    "...........................................................................................####################...."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 18, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,rock=pulse(t,3,14,18,33);
    rotate(tooth,60,60,-.11*rock);
    if(t>8&&t<26){
      const u=(t-8)/18;
      glint(R(23+76*u*u),R(40+68*u),3+R(5*sin(PI*u)));
    }
    return canvas;
  };
})();
return fang_mono;
},
function(){
const antler_mono = (() => {
  // 鹿の角　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const horn = { x: 1, y: -2, rows: [
    ".............................................................................###.......................................",
    "...........................................................................#######.....................................",
    "..........................................................................#########....................................",
    "........................................##..............................###########....................................",
    "......................................######...........................#############...................................",
    "....................................#########.........................#######ooo####...................................",
    "...................................###########........................######o#o######..................................",
    "..................................############.......................#####oooooo#####..................................",
    "..................................######o######.....................######o#o#o######..................................",
    ".................................#####ooooo####.....................#####ooooooo#####..................................",
    ".................................#####o#o#o#####...................#####o#o#o#o######..................................",
    "................................#####ooooooo####...................#####oooooooo#####..................................",
    "................................######ooo#o######.................######o#ooooo######..................................",
    "................................####oooooooo#####.................#####ooooooooo#####..................................",
    "...............................#####o#o#o#o#o####.................####o#o#o#o#o#####...................................",
    "...............................#####ooooooooo#####...............#####oooooooooo####...................................",
    "...............................#####o#ooooo#o#####...............#####o#o#o#o#o#####...................................",
    "...............................####oooooooooo#####...............####ooooooooooo####...................................",
    "..............................######o#o#ooo#o#####...............#####o#o#o#o#o#####...........................##......",
    "..............................#####ooooooooooo####..............#####oooooooooo#####........................#######....",
    "..............................######o#ooooo#o#####..............######o#o#o#o#o#####.....................############..",
    "..............................####oooooooooooo####..............####ooooooooooo####....................###############.",
    "..............................####o#o#o#o#o#o######.............####o#o#o#o#o#o####...................################.",
    "..............................####oooooooooooo#####.............####oooooooooo#####.................#########ooooo#####",
    "..............................####o#o#ooo#o#o######............#####o#o#o#o#o######................#########o#o#o######",
    "..............................####oooooooooooo#####............#####oooooooooo#####..............########ooooooooo#####",
    "..............................####o#o#o#o#o#o######............#####o#o#o#o#o#####..............########o#o#ooo#o#####.",
    "..............................#####o#o#ooo#o#o#####............####o#o#ooooo#o####............#########o#o#ooooo######.",
    "..............................######o#ooo#o#o#o####............#####o#o#o#o#o#####...........#######o#o#ooooo#o#o#####.",
    "..............................#####o#o#ooo#o#o#####............####o#o#ooooo######..........#######o#o#ooooooo#o#####..",
    "...............................#######o#o#o###o####...........########o#o#o#######........########o###o#ooo###o######..",
    "...............................####o#o#ooooo#o#####...........#####o#o#ooooo######.......########o#o#o#ooooo#o######...",
    "...............................#####o#o#o#o#o#o####...........######o#o#o#o#o####......#########o#o#o#ooooo#o######....",
    "...............................######o###ooo#o#####...........#####o#o#ooo#o#####....########o#o#o#o#ooooo#o#o#####....",
    "...............................#######o###o###o####...........####o###o#o#o######..###########o###o#ooo###o#######.....",
    "...............................######o###ooo#o#####..........######o#o#ooo#o###############o#o#o#ooooooo#o#o#####......",
    "................................####o#o#o#ooo#o#####.........#####o#o#o#o#o###############o#o#o#o#ooo#o#o#o######......",
    "..............##................#####o###ooooo######.........######o#ooooo#o###########o#o#o#o#ooooo#o#o#o######.......",
    "............######..............######o###o#o#o#####.........#####o###o#o#o###########o###o##oo#ooo###o########........",
    "..........#########.............#####o###ooooo######........#####o#o#ooooo#o#######o#o#o#o#ooooooo#o#o#o######.........",
    ".........###########............######o#o#ooo#o#####........######o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######..........",
    "........############............#####o###ooooo#o####........#####o#o#ooo#o#o#o#o#o#o#o#ooooooo#o#o#o#o######...........",
    ".......#######o######...........######o###o#o#o######......#######o###o###o###o###o###o#ooo#######o########............",
    ".......######ooo#####...........#####o###ooooo#o#####.....#####o#o#ooooo#o#o#o#o#o#ooooooo#####o#o########.............",
    "......######o#o#o####............#####o#o#ooo#o#o###############o#o#o#o#o#o#o#o#o#ooo#ooo###o#o#o########..............",
    "......#####ooo#oo####............####o###ooo#o#o###############o#o#ooo#o#o#o#o#o#ooooo###o#o#o#o#######................",
    ".....#####o#o#o#o####............#####o###o###o###############o###o#o#o###o###o#ooo###o###o###########.................",
    ".....####ooo#ooo#####............####o###ooo#o#o#o###########o#o#ooooo#o#o#o#oooo####o#o#o#o#########..................",
    "....######o#o#o#o####............#####o#o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#oo##o#o#o#o#o########....................",
    "....#####o#ooo#o#####............####o#ooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#ooooooo#o#o#o#o#########......................",
    "....####o#o#o#o######............#####o#o#o###o###o###o###o#o#o#o#o###o##oo#ooo###o###o#########.........#####.........",
    "...######ooo#ooo#####...........#####o#ooooo#o#o#o#o#o#o#ooooooo#o#o#o#ooooo#o#o#o#o##########......############.......",
    "...#####o#o#o#o######...........######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###########..####################.....",
    "...####ooo#ooooo####............#####o#ooo#o#o#o#o#ooooooooo#o#ooooooooooo#o#o#o#o#################################....",
    "..######o#o#oooo####............######o#o#o###o###o#o#o#o#o#o#o#o#o#ooo#o#o###o###o#################################...",
    "..#####o#ooooooo####............#####ooooo#o#ooo#o#ooo#o#ooo#ooo#ooooooo#o#o#o#o#o#o###################o#o#o#o######...",
    "..####o#o#ooo#o#####............####o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o######..",
    "..#####ooooooo#o####...........######ooooo#ooooo#o#o#ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####..",
    "..####o#o#o#o#o#####...........#######o###o#ooo###o#o#o#o#o#######o###o###o###o###o###o###o###o###o##oooooo###o#####...",
    ".#####oo#oo#ooo#####...........####ooooo#o#ooo#o#ooo#ooo#o#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o######...",
    ".#####o#o##oo#o#####..........######o#o#o#ooooo#o#o#o#o#########o#ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o######....",
    ".######ooo#ooo######..........#####o#ooooooooooooooooo#######o#o#o#ooooooooooo#o#o#o#o#o#ooooooooooooooo#o#o######.....",
    ".#####o#o###o#o#####.........#####o###o#ooooo#o#o#o#######o###o###o##oooooooooooooooooooooooooooooo###o###o######......",
    ".####ooo#o#o#oo#####.........######o#ooooooo#ooo#o#######o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o######.......",
    ".#####o#o#ooo#o#####........######o#o#ooooo#o#o#o#######o#########o#o#o#o###ooooooooooooooo#o#o#o#o#o#o########........",
    ".####o#oo#oooo######........#####o#oooooooooooo######o###############o#o#o#####o#o#o#o#o#o#o###o#o#o#o########.........",
    ".#####o#o#o#o#o#####.......#######o#ooooo#o#o#########################o###o#######o###o#######o###o##########..........",
    ".####oooo#oo#oo#####......#####o#ooooooo#ooo#####o#######################o#o#o#o#o#######o#o#o#o#o##########...........",
    "######o#o#o#o#o#####.....#######o#o#ooo#o#o#####o#########################o#o#o#o#o#o#o#o#o#o#o###########.............",
    "#####o#oo#oo#o######.....######ooooooooooo#############............############o#o#o#o#o#o##############...............",
    "######o#o#o###o#####....######o#o#ooo#o##############...............##################################.................",
    "#####o#o##oo#o#o####...######o#o#ooo#oo####o########..................##############################...................",
    "######o#o#ooo#o#####..######o#o#ooooo#####o#######......................#########################......................",
    ".####o#o###o#o#o###########o#oooooooo#oo#o#######...........................##################.........................",
    ".#####o#######o###########o###ooooo###o#########..................................####.................................",
    ".####o#o#o#o#o#o#########o#o#oooooo##o#o#o#####........................................................................",
    ".#####o#o##oo#o#o#######o#o#ooooo###o#o#o#####.........................................................................",
    ".######o#oo#oo#o#o#####o#oooooooo##o#o#o#####..........................................................................",
    ".#####o###o#o#o###o###o###ooooo###o###o######..........................................................................",
    "..#####o#o#ooooo#o#o#o#o#ooooooo#ooo#o######...........................................................................",
    "..####o#o#o#o#ooo#o#o#o#ooooo#o###o#o######............................................................................",
    "..#####o#o#o#oo#oooooo#ooooooo##o##o#o####.............................................................................",
    "...#######o###o###o#o#ooooo#o#####o#######.............................................................................",
    "...######o#o#o#o##oooooooooo##oo#o#o#####..............................................................................",
    "....####o#o#o#o#o###o#ooo#o###o#o#o######..............................................................................",
    "....#####o#o#o#o#o#oooooooo##o#o#o######...............................................................................",
    ".....#####o###o###o#ooooo#o#o#o###o#####...............................................................................",
    ".....######o#o#o#ooooooo#o#o###o#o#####................................................................................",
    "......######o#o#o#ooooo#o#o###o#o######................................................................................",
    "......#####o#o#o#oooooooooo##o#o######.................................................................................",
    ".......#######o#o#ooo#o#o#####o#######.................................................................................",
    ".......######o#o#ooooooo#####o#o#####..................................................................................",
    "........########ooooo#o#####o########..................................................................................",
    "........#####o#ooooooooo###o#o#o####...................................................................................",
    ".........#####o#ooo#o#o#############...................................................................................",
    ".........####ooooooo#oo####o#o######...................................................................................",
    ".........######oooo#o#######o######....................................................................................",
    ".........########ooooo###o#o#o#####....................................................................................",
    ".........##########################....................................................................................",
    "........#####o#############o#o####.....................................................................................",
    ".....#######o#o#o#####o#####o#####.....................................................................................",
    "....#######ooo#ooo#ooo#oo#########.....................................................................................",
    "...#######o#o#o#o#o#o#o#o##########....................................................................................",
    "..###o#o#o#o#o#o#o#o#o#o#o##########...................................................................................",
    "..####o#o#o#o#ooo#o#o#o#o#o#o#o#o####..................................................................................",
    "..###o#ooo#oooooo##oooo#oo#ooo#ooo###..................................................................................",
    "..####o#oo##oooo##o#oooo##o#o#o#o#####.................................................................................",
    ".####o#oooo#ooo####ooooo#o#o#o#o#o####.................................................................................",
    ".#####ooooo#oo####o#ooo###o#o#o#o#####.................................................................................",
    ".####o#ooo##oo###o#ooo###o#ooo#ooo####.................................................................................",
    ".###o#ooo###o#o#o#o#o###o#o#ooo#o#o####................................................................................",
    "..###o#o###o#o#o#o#o#####o#oooo##o#####................................................................................",
    "...###o#####o#o#o#o#o###o#oooo##o#o####................................................................................",
    "..#####oo##ooo#ooo#ooo#oooooo###oo####.................................................................................",
    "...###############o#o#o#o#oo####o####..................................................................................",
    "...##################o#o#o#o########...................................................................................",
    "...#############o###################...................................................................................",
    "....#####ooo#o#o#o##########oo#####....................................................................................",
    ".....#######o#o###########o#o#####.....................................................................................",
    "......#######ooo#ooo#ooo#oo######......................................................................................",
    "........############o##########........................................................................................",
    ".........#####################.........................................................................................",
    "............###############............................................................................................",
    "...................#..................................................................................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,sway=sin(t*PI/28);
    const shift=y=>R(.055*sway*(103-y));
    paint(horn,0,0,(x,y,c)=>dot(x+shift(y),y,c));
    for(const [x,y,beat] of [[14,49,10],[42,17,16],[77,14,22],[106,30,28],[100,58,34]]){
      const light=pulse(t,beat-4,beat,beat+1,beat+5);
      if(light)glint(x+shift(y),y,R(5*light));
    }
    return canvas;
  };
})();
return antler_mono;
},
function(){
const spiderweb_mono = (() => {
  // クモの巣　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const silk = { x: -1, y: -1, rows: [
    "............................................................###............................................................",
    "...........................................................##+##...........................................................",
    "...........................................................#oo+#...........................................................",
    "...........................................................#ooo#...........................................................",
    "..........................................................#oooo##..........................................................",
    ".........................................................##+o#o+##.........................................................",
    "........................................................##+ooo+oo##........................................................",
    "........................................................#+o+ooo+o+#........................................................",
    ".......................................................##ooo+ooo+o##.......................................................",
    "......................................................##o+o#o+o#o+o##......................................................",
    ".....................................................##ooo##oo+##o+o##.....................................................",
    "....................................................##o+o###ooo###o+o##....................................................",
    "..................................................###ooo##.#+oo#.##o+o###..................................................",
    ".................................................##+o+o##..#o+o#..##o+o+##.................................................",
    "...............................................###+ooo##...#oo+#...##o+oo###...............................................",
    ".............................................###o+o+o##....#ooo#....##o+o+o###.............................................",
    "...........................................###oo+ooo##.....#+oo#.....##o+ooo+###...........................................",
    "..................###....................###o+o+o+o##......#o+o#......##o+o+o+o###....................###..................",
    ".................##o##...............#####+ooo+oo###.......#oo+#.......###+ooo+oo#####...............##o##.................",
    ".................#o+oo################o+o+o+o+o###.........#ooo#.........###o+o+o+o+o################oo+o#.................",
    ".................##ooooo+ooo+ooo+ooo+ooo+ooo+###...........#+oo#...........###oo+ooo+ooo+ooo+ooo+ooooooo##.................",
    "..................#oo#o+o+o+o+o+o+o+o+o+o+####.............#o#o#.............####+o+o+o+o+o+o+o+o+o+o#oo#..................",
    "...................#oooooo+ooo+ooo+ooo+####...............#oooo##...............####oo+ooo+ooo+ooo+oooo#...................",
    "...................#o+o+o###############.................##+ooo+##.................###############o+o+o#...................",
    "...................#+ooooo##............................##oo+ooo+##............................##ooo+oo#...................",
    "...................#o+o#o+o##..........................##+o+o+o+o+##..........................##o+o#o+o#...................",
    "...................#oo+##ooo##........................##oo+ooo+ooo+##........................##ooo##oo+#...................",
    "...................#o+o###o+o##......................##+o+o#ooo#o+o+##......................##o+o###o+o#...................",
    "...................#+oo#.##ooo##...................###oo+o##+oo##ooo+###...................##ooo##.#+oo#...................",
    "...................#o+o#..##o+o##.................##o+o+o###o+o###o+o+o##.................##o+o##..#o+o#...................",
    "...................#oo+#...##ooo##.............####ooo+o##.#oo+#.##ooo+o####.............##ooo##...#oo+#...................",
    "...................#o+o#....##o+o###........####o+o+o+###..#ooo#..###+o+o+o####........###o+o##....#o+o#...................",
    "...................#+oo#.....##oooo##########ooo+ooo+##....#+oo#....##oo+ooo+o##########oooo##.....#+oo#...................",
    "...................#o+o#......##o#ooo+o+o+o+o+o+o+o###.....#o+o#.....###o+o+o+o+o+o+o+ooo#o##......#o+o#...................",
    "...................#oo+#.......#oooooo+ooo+ooo+oo###.......#oo+#.......###+ooo+ooo+ooo+oooo#.......#oo+#...................",
    "...................#o+o#.......##oo+o+o+o+o+o#####.........#ooo#.........#####o+o+o+o+o+oo##.......#o+o#...................",
    "...................#+oo#........#ooooo########.............#+oo#.............########ooo+o#........#+oo#...................",
    "..................##o+o#........#+o+o+o##..................#o#o#..................##o+o+o+#........#o+o##..................",
    "..................#ooo+#........#o+o#ooo##.................#ooo#.................##ooo#ooo#........#oo+o#..................",
    "..................#+o+##........#+o+##o+o##...............##ooo##...............##o+o##+o+#........##+o+#..................",
    "..................#o+o#.........#ooo###ooo##.............##ooooo##.............##ooo###o+o#.........#ooo#..................",
    ".................##+o+#.........#+o+#.##o+o##...........##o+o#o+o##...........##o+o##.#+o+#.........#+o+##.................",
    ".................#+oo##.........#o+o#..##ooo##........###o+ooo+ooo###........##ooo##..#ooo#.........##+oo#.................",
    "................##o+o#..........#+o+#...##o+o##....####+o+o+ooo+o+o+####....##o+o##...#+o+#..........#o+o##................",
    "................#ooo+#.........##ooo#....##oooo#####+ooo+oo#+oo#+ooo+oo#####oooo##....#o+o##.........#oo+o#................",
    "...............##+o+##.........#o+o##.....##o#ooo+o+o+o+o###o+o###o+o+o+o+ooo#o##.....##o+o#.........##+o+##...............",
    "...............#oo+o#..........#oo+#.......#oooooo+ooo+o##.#oo+#.##ooo+ooo+oooo#.......#oo+#..........#ooo+#...............",
    "..............##o+o##.........##o+o#........#oo+o+o+#####..#ooo#..#####+o+o+oo#........#o+o##.........##o+o##..............",
    "..............#o+oo#..........#o+oo#........#ooooo###......#+oo#......###ooo+o#........#+ooo#..........#+ooo#..............",
    ".............##+o+##..........#+o+##........#+o+o+o##......#o+o#......##o+o+o+#........##+o+#..........##+o+##.............",
    "............##+ooo#..........##ooo#.........#o+o#ooo##.....#oo+#.....##ooo#ooo#.........#o+o##..........#o+oo##............",
    "............#+o+o##.........##o+o##........##+o+##o+o##....#ooo#....##o+o##+o+##........##o+o##.........##o+o+#............",
    "...........##ooo##..........#ooo+#.........#+oo####ooo##...#+oo#...##ooo####+oo#.........#oo+o#..........##o+o##...........",
    "..........##o+o##..........##+o+##.........#o+o#..##o+o##..#o+o#..##o+o##..#o+o#.........##+o+##..........##o+o##..........",
    ".........##ooo##..........##oo+##.........##oo+#...##ooo##.#oo+#.##ooo##...#oo+##.........##oo+##..........##o+o##.........",
    "........##o+o##..........##+o+o#..........#+o+o#....##o+o###ooo###o+o##....#o+o+#..........#o+o+##..........##o+o##........",
    "......###ooo##..........##oo+o##.........##o+o##.....##ooo##+oo##ooo##.....##ooo##.........##ooo+##..........##o+o###......",
    ".....##+o+o##..........##+o+o##.........##o+o##.......##o+ooooooo+o##.......##o+o##.........##o+o+##..........##o+o+##.....",
    "....##+ooo##..........##oo+o##.........##o+oo#.........##ooooooooo##.........#+ooo##.........##ooo+##..........##o+oo##....",
    ".####+o+o##############+o+o#############o+o+#############ooooooooo#############+o+o#############o+o+o#############o+o+o###.",
    "##oooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooooo+ooo+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooooooo+ooo+ooo+ooooooo+ooo+ooo+ooo+ooo+##",
    "#+ooo#o+o+o+o+o+o+o+o#ooo+o+o+o+o+o+o#ooo#o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o#ooo#o+o+o+o+o+o+ooo#o+o+o+o+o+o+o+o#ooo+#",
    "##+ooo+ooo+ooo+ooo+ooooooo+ooo+ooo+ooooooo+ooo+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oooooo##",
    ".###o+o+o#############o+o+o#############o+o+#############ooooooooo#############+o+o#############o+o+o#############o+o+o###.",
    "....##oo+o##..........##+ooo##.........##ooo+#.........##ooooooooo##.........#oo+o##.........##o+oo##..........##ooo+##....",
    ".....##+o+o##..........##+o+o##.........##o+o##.......##o+ooooooo+o##.......##o+o##.........##o+o+##..........##o+o+##.....",
    "......###o+o##..........##+ooo##.........##ooo##.....##ooo##oo+##ooo##.....##o+o##.........##o+oo##..........##ooo###......",
    "........##o+o##..........##+o+o#..........#+o+o#....##o+o###ooo###o+o##....#o+o+#..........#o+o+##..........##o+o##........",
    ".........##o+o##..........##+oo##.........##+oo#...##ooo##.#+oo#.##ooo##...#+oo##.........##+oo##..........##ooo##.........",
    "..........##o+o##..........##+o+##.........#o+o#..##o+o##..#o+o#..##o+o##..#o+o#.........##+o+##..........##o+o##..........",
    "...........##o+o##..........#o+oo#.........#oo+####ooo##...#oo+#...##ooo####oo+#.........#+ooo#..........##ooo##...........",
    "............#+o+o##.........##o+o##........##+o+##o+o##....#ooo#....##o+o##+o+##........##o+o##.........##o+o+#............",
    "............##oo+o#..........##o+o#.........#ooo#ooo##.....#+oo#.....##ooo#o+o#.........#ooo##..........#ooo+##............",
    ".............##+o+##..........#+o+##........#+o+o+o##......#o+o#......##o+o+o+#........##+o+#..........##+o+##.............",
    "..............#ooo+#..........#ooo+#........#o+ooo###......#oo+#......###ooooo#........#oo+o#..........#oo+o#..............",
    "..............##o+o##.........##o+o#........#oo+o+o+#####..#ooo#..#####+o+o+oo#........#o+o##.........##o+o##..............",
    "...............#+ooo#..........#+oo#.......#oooo+ooo+ooo##.#+oo#.##o+ooo+oooooo#.......#+oo#..........#o+oo#...............",
    "...............##+o+##.........#o+o##.....##o#ooo+o+o+o+o###o+o###o+o+o+o+ooo#o##.....##o+o#.........##+o+##...............",
    "................#o+oo#.........##o+o#....##oooo#####oo+ooo+#oo+#oo+ooo+#####oooo##....#ooo##.........#+ooo#................",
    "................##o+o#..........#+o+#...##o+o##....####+o+o+ooo+o+o+####....##o+o##...#+o+#..........#o+o##................",
    ".................#oo+##.........#ooo#..##ooo##........###ooo+ooo+o###........##ooo##..#o+o#.........##oo+#.................",
    ".................##+o+#.........#+o+#.##o+o##...........##o+o#o+o##...........##o+o##.#+o+#.........#+o+##.................",
    "..................#ooo#.........#o+o###ooo##.............##ooooo##.............##ooo###ooo#.........#o+o#..................",
    "..................#+o+##........#+o+##o+o##...............##ooo##...............##o+o##+o+#........##+o+#..................",
    "..................#o+oo#........#ooo#ooo##.................#ooo#.................##ooo#o+o#........#+ooo#..................",
    "..................##o+o#........#+o+o+o##..................#o#o#..................##o+o+o+#........#o+o##..................",
    "...................#oo+#........#o+ooo########.............#oo+#.............########ooooo#........#oo+#...................",
    "...................#o+o#.......##oo+o+o+o+o+o#####.........#ooo#.........#####o+o+o+o+o+oo##.......#o+o#...................",
    "...................#+oo#.......#oooo+ooo+ooo+ooo+###.......#+oo#.......###oo+ooo+ooo+oooooo#.......#+oo#...................",
    "...................#o+o#......##o#ooo+o+o+o+o+o+o+o###.....#o+o#.....###o+o+o+o+o+o+o+ooo#o##......#o+o#...................",
    "...................#oo+#.....##oooo##########o+ooo+oo##....#oo+#....##+ooo+ooo##########oooo##.....#oo+#...................",
    "...................#o+o#....##o+o###........####o+o+o+###..#ooo#..###+o+o+o####........###o+o##....#o+o#...................",
    "...................#+oo#...##ooo##.............####o+ooo##.#+oo#.##o+ooo####.............##ooo##...#+oo#...................",
    "...................#o+o#..##o+o##.................##o+o+o###o+o###o+o+o##.................##o+o##..#o+o#...................",
    "...................#oo+#.##ooo##...................###+ooo##oo+##o+oo###...................##ooo##.#oo+#...................",
    "...................#o+o###o+o##......................##+o+o#ooo#o+o+##......................##o+o###o+o#...................",
    "...................#+oo##ooo##........................##+ooo+ooo+oo##........................##ooo##+oo#...................",
    "...................#o+o#o+o##..........................##+o+o+o+o+##..........................##o+o#o+o#...................",
    "...................#oo+ooo##............................##+ooo+oo##............................##ooooo+#...................",
    "...................#o+o+o###############.................##+ooo+##.................###############o+o+o#...................",
    "...................#oooo+ooo+ooo+ooo+oo####...............#ooooo#...............####+ooo+ooo+ooo+oooooo#...................",
    "..................#oo#o+o+o+o+o+o+o+o+o+o+####.............#o#o#.............####+o+o+o+o+o+o+o+o+o+o#oo#..................",
    ".................##ooooooo+ooo+ooo+ooo+ooo+oo###...........#oo+#...........###+ooo+ooo+ooo+ooo+ooo+ooooo##.................",
    ".................#o+oo################o+o+o+o+o###.........#ooo#.........###o+o+o+o+o################oo+o#.................",
    ".................##o##...............#####oo+ooo+###.......#+oo#.......###oo+ooo+#####...............##o##.................",
    "..................###....................###o+o+o+o##......#o+o#......##o+o+o+o###....................###..................",
    "...........................................###+ooo+o##.....#oo+#.....##ooo+oo###...........................................",
    ".............................................###o+o+o##....#ooo#....##o+o+o###.............................................",
    "...............................................###oo+o##...#+oo#...##ooo+###...............................................",
    ".................................................##+o+o##..#o+o#..##o+o+##.................................................",
    "..................................................###o+o##.#oo+#.##ooo###..................................................",
    "....................................................##o+o###ooo###o+o##....................................................",
    ".....................................................##o+o##+oo##ooo##.....................................................",
    "......................................................##o+o#o+o#o+o##......................................................",
    ".......................................................##o+ooo+ooo##.......................................................",
    "........................................................#+o+ooo+o+#........................................................",
    "........................................................##oo+ooo+##........................................................",
    ".........................................................##+o#o+##.........................................................",
    "..........................................................#ooooo#..........................................................",
    "...........................................................#ooo#...........................................................",
    "...........................................................#+oo#...........................................................",
    "...........................................................##+##...........................................................",
    "............................................................###............................................................"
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54;
    const sway=pulse(t,3,15,16,28)-.38*pulse(t,26,33,34,43);
    paint(silk,0,0,(x,y,c)=>{
      const dx=R(7*sway*(1-abs(y-60)/61));
      const light=t>18&&c==='+'&&abs(x+y-120-7.2*(t-33))<=7;
      dot(x+dx,y,light?'o':c);
    });
    return canvas;
  };
})();
return spiderweb_mono;
},
function(){
const birdnest_mono = (() => {
  // 鳥の巣　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bowl = { x: 1, y: 18, rows: [
    ".................................................##.....................................................................",
    "...............................................##################.............###.......................................",
    "........................................###########################################.....................................",
    "..................................###############o##################################....................................",
    ".............................###################o#######ooooo############################...............................",
    "..........................###################o#ooooooooooo#o#################o#o##############..........................",
    ".......................##################oooooooo#######o#####o#o#######o###o###o#o###############......................",
    "....................###################ooo###o###########o#o#o###o#o#########o#o#o###o#o##############..................",
    ".................####################oo###o#o#######o#o#######o#####o#o#########o#o#######o#o###########................",
    "...............############o#o#####ooo#o#o#############ooooooo###o#o#o#o#o#o#########o#o#o#o#o#o#o#######...............",
    ".............###################ooo###o#######ooooooooooo#####oooo##o#o#####o#o###########o#o#####o#o#####..............",
    "............###################ooo#ooooooooooo#o#o#o#o###o#o#o####oooo#o#ooooooo#o#############o#o###o######............",
    "..........##################oooooooo######o#############o#o##########ooooo##o#ooooooooo###########o#o########...........",
    "........##################oooo#o#########o#o###o#o#o#o###################oooo##o#o#o#o#ooooooooo#####o#o#o####..........",
    ".......#################oo##o#o#######o###o#################################ooooo###o#####o#o###ooooo#####o#####........",
    "......###############ooooo#o#########o###o###o#########o#o#o#o#o#o#o#o#o#o######oooo###o#o###o#####o#####o#o#####.......",
    ".....#############o#oo##o#########o#ooo#########################################o#o#oooo######o#####o#####o#o#####......",
    "....#############ooo#o#o#########ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o##oo#######o###o#####o#o####......",
    "....########o##ooo##o#########oooo##############################################o#o#####o#o###########o#o###o######.....",
    "...########o#ooo#o#########oooo##o#################################################o#o###o#o#o#o#########o###o#####.....",
    "..########o#o###########oooo############################################################o#o#####ooo#######o#########....",
    "..#######o#########o#o#ooo#o#o#######o#o#o#o###o###o###o###o###o###o###o###o#o#o###########o#o#o#ooo#o######o########...",
    ".#############o#o#o#####o#o#####################################################################o#ooo#########o#######..",
    ".##########o#o###o#o#o#o#######o#o###################################################o##############oo###o#####o###o###.",
    ".#######o#o#####o#o#############################################o###o#################################oo####o#####o#o###",
    "#######o#o#o#o###########o#o###o###o###o###o###o###o#o#o#o#o#o#o###o###o#o#o###o###o###o###o#####o#o###oo##o#o###o#o#o##",
    "########o#o#######################################o#######################o#########################o###ooo#####o#o#####",
    "#################o#####o#####################################################o#o#####################o###ooo###o#o#o###.",
    "######o#####o###################################################################o#############################o#o######.",
    "###########o###o#####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o###ooo#o##o##.",
    "########o###################################################################################################o#o########.",
    "####oo###o###oo####o#################################################################################o#####o#o#o#######.",
    "####o#oo####o#o#o###########################################################################################o##########.",
    "####oo#ooo#####oooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o####oo#o#########.",
    "######o#o#o#o###o#o#######################################################################################o#######o####.",
    "#########oooooo###oo#oo################################################################################o#o#o####ooo###..",
    ".#########o#o#ooo#####o#o###########################################################################o#o#o######oo#####..",
    ".###########oo#ooooo###oooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#o#o#o####ooo#####..",
    ".#####o###o#####o#o#o#####o#o#################################################################o#o#o###o#####o#o#######..",
    ".####ooo###o#o###ooo#ooo#####o############################################################oo#o#o#o#o#o#o###oooo#######..",
    ".#####o#o###o#o#####o#o#o#o#####o#######################################################o#o#o###o###o#####o###########..",
    ".######o#oo####oo######ooooooo#########o###o###o###o###o###o###o###o###o###o###o####oooo#o#o#o#o#o#o########oo########..",
    ".#######o#o#o###o#######o#o#o#o#o#################################################o###o###o###o###########o#o########...",
    "..#######o#ooo###o########oo#ooo#ooooo########################################oo#o#o#o#o#o#o#o###########o#o#o#######...",
    "..##########o#oo##############o#o#o#o#ooo###############################o#o#o###o###o###o#######o#######o###o########...",
    "..#####o#o###o#ooo#####o#o#######o#ooo#ooooooo##############oooooooooooo#o#o#o#o#o#o#o#o####oo######oooo#o#####o#####...",
    "..############o###############o#######o#o#o#######o#o#o#o#o#o#o###o###o###o###o###o#######o#o#####o#o###############....",
    "...####o#########ooooooooooooooo#o#o#####o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#######ooo#o#####o###o####....",
    "...#######ooo#ooo###o###o###o###o###o#######o###o###o###o###o###o###o###o###o#####o###########o#o###o#########o#o###....",
    "...######o#o#o#o#o#o#o#o#o#o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#oo####ooo#o#####o###ooo#o####....",
    "....######o###o#################o#o###########o###o###o###o###############################o#o#############o#o#o####.....",
    "....###################o#oo####o#o#o#o#######o#o#o############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#####o#o#o#######.....",
    "....############o#######o#ooo###o#o#o#o#o#############o#o###o###o###o###o###o###o###o###o###o###o#####o#o#o########.....",
    ".....####o#o###o#ooo#######ooo###o#o#o#o#######o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###ooo#o#o###o####......",
    ".....#############o#o###o#########o#######o#o#####o#########################################o#####o#o#o###########......",
    "......#####o#o#####o###o#ooooo#######oooo#####oo#o#o#####o########o########ooooooooo#ooo#ooo###o#o#o#o###o#######.......",
    "......##########o#######o###o#ooo#############o#o#######o#ooo###o###o#ooo#o#o#o#o#o#o#o#o#####o#o#o#########o#o###......",
    ".......####o###o#oooo######o#o#o#oooooo#####oo#o#########o#oooo########ooo#ooo#ooo##########oo#o#o#####ooooo#o#o##......",
    ".......#######o###o###o###############o#o#o#######o#o#####o###o#o###o#####o###############o#o#o#####o#o###o###o###......",
    "........#######o#o#o#o#oooo########o#o#o#o#ooooo#######o#####o#o#oo####o#############o#####o#o##oo#o#o#o#o#o#####.......",
    "........########o#o#o#o#o#ooo###########o###o##oo#oo############o##o##########o#o#######o#######o###o###########........",
    ".........####o#####o#o#o#o#o#oooo##########o#o#o#o#ooooo#############ooooooooo#####ooooo#o###o#o#o#######o#####.........",
    ".........#############o###o###o###o#####################o#o#######o#o#o#o#o#####o#o###o#############o#########..........",
    "..........#####o#o#######o#o#o#o#o#oooo##o#o#o#######o#o#o#ooooo###o#o#o#####ooo#o#o#o###########ooo#o#######...........",
    "...........#################o#o#o#o#o#oo################o###o##oo#########o#o#o#o#o#############o#o#o########...........",
    "...........########oo##########o#o#o#o#ooo###o#o#o###oo######o#o######oooo#o#o#o####ooo#####oooo#o#o########............",
    "............##########o#o#########o###o###o#########o#o#o#########o#o#o###o#######o#o#o#o#####o#############............",
    "............#####o#o#o#o#oooo########o#o#o#oo####ooo#o#########o#o#o#o#o#############o#o#ooo#######o#o#####.............",
    ".............#######o###o###o#ooo#####o#o#o#o###o#o#########o#o#o#o#o#####oo############o#o#o#############..............",
    "..............#####o#o#o#o#o#o#ooooo################oooooooo#o#o#o#####o#o#ooo####oooo###o#o#o###o#o######..............",
    "...............#########################o#o#o#o#o#o###o###o###o###############o#######o#####o############...............",
    "................#####ooo#o#o#o#o##oo#ooo#o#o#o#o#o#o#o#o#o#################o#o#oooo############o#o######................",
    ".................#######o#o#######o#o#o#o#o#o#o#o#o#############################o#oo###################.................",
    "..................#######o#ooo#o###o#o#o#############oo###oooooo########oooo#####o#o###o#o#o#o#o######..................",
    "...................#############o#o###############o###o#o#######o#####o###o##########################...................",
    "....................#######o#o#o#o#o#ooo###o#o#####o#o#o#oo########o#o#o#o###########o#o#o#o########....................",
    ".....................#################o#o#o#o###o###o#o#o#ooo#ooo##################################.....................",
    "......................#######o#o#o#o#####o#####ooo#ooo#o#o#o#o#oooooooooooo######o#o#o#o#o#######.......................",
    ".......................###########################o###o#o#o#o#o###o###o###o#o#o#################........................",
    "........................#########o#o######oo#ooo#o#o#o###o#o#o#o#ooo#o#o#o#o#o#o###o#o#########.........................",
    "..........................############o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o############...........................",
    "...........................##########o#o#o#o#o#o#################o#o#o#o#o#o#o#o############............................",
    ".............................#########o###################################o###o###########..............................",
    "...............................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################................................",
    ".................................####################################################...................................",
    "...................................################################################.....................................",
    ".....................................###########################################........................................",
    "........................................#####################################...........................................",
    "............................................#############################...............................................",
    ".................................................#################......................................................"
  ] };

  const grass = { x: 5, y: 16, rows: [
    ".........###.................",
    "........##o##................",
    "........##o###...............",
    "........#oooo##..............",
    "........##o#o##..............",
    ".....###.##ooo##.............",
    "....##o##.##o#o##............",
    "....#ooo##.##ooo##...........",
    "....##o#o#..##o#o#...........",
    ".....#ooo##.##ooo##..........",
    ".....###o##..###o###.........",
    "......#ooo##..##ooo#.........",
    "......##o#o#...#o#o##........",
    "......##ooo##..##ooo#........",
    ".......###o###..##o###.......",
    "........#oooo#..#oooo#.......",
    "........##o#o##.##o#o#.......",
    ".........#oooo#..#ooo##......",
    ".........###o###.#o#o##......",
    ".####.....#oooo#.##ooo#......",
    "##o####...##o#o##.##o##......",
    "#ooooo###..#oooo#.#ooo##.....",
    "##o#o#o#######o#####o#o#.....",
    ".##oooooooo###ooo#.#ooo##....",
    "..####o#o#o#o#########o##....",
    ".....###oooooooo###.#ooo#....",
    ".......#####o#o#o#####o###...",
    "..........###ooooo####ooo#...",
    "............####o#####o#o#...",
    "..............####oo##ooo##..",
    "...............###o###o#o##..",
    "................#oooo##ooo#..",
    "................##o#o###o###.",
    ".................#oooo##ooo#.",
    ".................###o###o#o#.",
    "..................#oooo#ooo##",
    "..................##o#o###o##",
    "...................#oooo#ooo#",
    "...................###o###o##",
    "....................#oooo###.",
    "....................##o#o##..",
    ".....................#oooo#..",
    ".....................###o##..",
    "......................##o##..",
    ".......................###..."
  ] };

  const straw = { x: 90, y: 14, rows: [
    "...............###...............",
    "..............##o##..............",
    "..............#o#o#..............",
    "..............##oo#..............",
    "..............#o#o##.............",
    "..............#oooo#.............",
    "..............###o##.............",
    "...............#ooo#.............",
    "...............##o##.............",
    "...............#ooo#.............",
    "...............##o##.............",
    "...............#ooo#.....###.....",
    "...............##o##....#####....",
    "...............#ooo#...##ooo#....",
    "...............##o##..###o#o#....",
    "...............#ooo#..##ooo##....",
    "...............##o##.##o#o##.....",
    "...............#ooo###ooo##......",
    "...............##o###o#o##.......",
    "...............#oo##ooo##........",
    "...............##o#o#o###........",
    "..............##o##ooo##.........",
    "..............#o###o#o#..........",
    "..............###oo#o##..........",
    "..............###o#o##...........",
    ".............###ooo##............",
    ".............##o#o##.............",
    "....###.....##o#oo#..............",
    "...##o##....#o#o###..............",
    "...#ooo#....#ooo##...............",
    "...##o###...######...............",
    "...#ooo##..######................",
    "...##o#o#..##o#o#................",
    "....#ooo#.##ooo##................",
    "....#o#o#.#o#o##............####.",
    "....#oo#####oo##..........###oo##",
    "....###o###o#o#........####o#o#o#",
    ".....#ooo#ooo##......###ooooooo##",
    ".....##o###o##......###o#o#o####.",
    ".....#o#o#####....###oo#ooo###...",
    ".....##o#o#o#...###o#o#o####.....",
    ".....##ooo###.###oooooo###.......",
    "......#o#o#####o#o#o####.........",
    ".....###o####oo#ooo###...........",
    "....#########o#o#o##.............",
    "...##oo###oooooo###..............",
    "...##o###o#o#o###................",
    "..##o###ooo####..................",
    "..#####o#o###....................",
    "..##ooooo###.....................",
    ".##o#o#o##.......................",
    "##o#oo###........................",
    "#o#o###..........................",
    "##oo##...........................",
    ".####............................"
  ] };

  const fiber = { x: 22, y: 59, rows: [
    "........................................................................##.",
    ".##..................................................................###oo#",
    "#oo###............................................................###ooo##.",
    ".##ooo####.....................................................###ooo###...",
    "...###oooo###...............................................###ooo###......",
    "......####ooo###.........................................###oooo##.........",
    "..........###ooo####..................................###ooo####...........",
    ".............###oooo#####...........................##ooo###...............",
    "................####ooooo########..................#oo###..................",
    "....................#####oooooooo########...........##.....................",
    ".........................########oooooooo####..............................",
    ".................................########oooo#.............................",
    "................##.......................####..............................",
    "...............#oo###......................................................",
    "................##ooo##....................................................",
    "..................##ooo##...................##############.................",
    ".....##.............##ooo####............###oooooooooooooo############.....",
    "....#oo#..............###oooo####.....###ooo#############ooooooooooooo#....",
    ".....#oo##...............####oooo#####ooo###.............#############.....",
    "......##oo##.................####oooo#####.................................",
    "........##oo#................###o####ooooo####.............................",
    "..........#oo##...........###ooo###..#####oooo###..........................",
    "...........##oo##......###ooo###..........####ooo#.........................",
    ".............##oo##.###ooo###.................###..##......................",
    "...............#ooo#oooo##......................###oo#.....................",
    "...............###oo####......................##ooo##......................",
    "..............#oo###oo##....................##ooo##........................",
    "...............##...##oo#.................##ooo##..........................",
    "......................#oo##..............#oo###............................",
    ".......................##oo##.............##...............................",
    ".........................##oo#.............................................",
    "...........................#oo#............................................",
    "............................##............................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,wind=sin(t*PI/26);
    paint(bowl);
    rotate(grass,28,55,.22*wind);
    rotate(straw,92,61,.18*sin((t-6)*PI/26));
    paint(fiber,R(2*wind));
    return canvas;
  };
})();
return birdnest_mono;
},
function(){
const beehive_mono = (() => {
  // ハチの巣　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hive = { x: 2, y: -1, rows: [
    ".......................................................########......................................................",
    ".....................................................#############...................................................",
    "....................................................###############..................................................",
    "..................................................#######o#o########.................................................",
    ".................................................#####ooo#ooo#oo######...............................................",
    "...............................................######o#o#o#o#o#o#o#####..............................................",
    "..............................................######o#o#ooo#o#o#o#o#####.............................................",
    "........................................#####################################........................................",
    "...................................###############################################...................................",
    "................................#####################o#o#o#o#o#o#####################................................",
    "..............................#############oooooooooooooooooooooooo#ooo#oo#############..............................",
    "...........................###########oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o############...........................",
    ".........................#########ooooooooooooooooooooooooooooooooooooooooooooooo#o#########.........................",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........................",
    "......................#######oooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o########......................",
    ".....................######o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................",
    "....................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo#####....................",
    "...................####o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "..................####ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####..................",
    ".................####ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.................",
    "................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o####................",
    "...............####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####...............",
    "...............###o#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###...............",
    "..............#####o#ooo#ooooooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..............",
    "..............####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o####..............",
    ".............####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.............",
    ".............#####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#####.............",
    ".............####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o###o####.............",
    ".............###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####.............",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.............",
    ".............#####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.............",
    "..............###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###..............",
    "..............####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o####..............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..............",
    ".............#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######.............",
    "............#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########............",
    "...........#########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#########...........",
    "..........#####o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####..........",
    "........#####oooooo#####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####o#o#o######........",
    ".......####o#ooo#ooo#######o###o###o#o#o###o###o###o###o###o###o###o###o###o###o#o#o###o###o#####o#o#o#o######.......",
    "......####oooooooooooo####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o####oo#ooo#o#o#o####......",
    ".....####o#o#o#o#ooooooo#####o#############o#o#o#o###o###o###o###o###o#o#o#o#################o#o#o#o#o###o######.....",
    "....####o#o#ooooooooooooo#######o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o####....",
    "....###o#o#o#ooooooooooo#oo########o###o###o###o###o###o###o###o###o###o###o###o###########o#o#o#o#o#o#o###o#####....",
    "...####oo#ooooooooooooooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#ooo#ooo#ooo#o#o#o#o#####...",
    "...####o#o#o#o#ooooo#o#o#o#o#o#o#############o#######################o###o###########o#o#o#o#o#o#o#o#o###o###o####...",
    "..####o#o#o#ooooooooooooooooooooooo#################o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###################################o#ooo#o#######o#o#o#o#o#o#o#o###o#######..",
    "..####ooo#oooooooooooooooooooooooooooooooooooo#########################ooooooo#ooooooo####ooo#ooo#ooo#o#o#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#############o#o###o#o#o#o#o#o###o###o#####..",
    "..####o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#################oo#####o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#####################oo####o#o#o#o#o###o#######..",
    "..####ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo###oo#######################oo###oo#ooo#o#o#o#o#o####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#########################o###o#o#o#o#######o####...",
    "...#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###########################oo##o#o#o#ooo#o#o#####...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#############################o###o#o#o#o###o#####....",
    ".....#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##oo#############################oo###ooooo#o#o#####.....",
    "......#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################################o###o#####o#####......",
    ".......#####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o#################################o##o#o#o#o#####.......",
    "......#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#################################o###o###o#######......",
    ".....#########o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#################################oo###o#o#########.....",
    "....#####o#######o###########o#o#o###o###o###o###o###o###o##o####################################################....",
    "...#####o#ooo#######o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o##oo###################################o#######o#o#o#####...",
    "..#####o#o#o#oo########o###o###o###o#o#o#o#o#o#o###o###o###o#####################################o#####o###o#######..",
    "..####ooo#ooooooo#######o#o#o#o#o#o#o#o#o#o#o#ooooooooooo##oo###################################oo##o#ooo#o#o#o####..",
    ".####o#o#o#o#ooooo###########o#############################o#####################################o###o#o#o###o######.",
    ".###o#o#o#oooooooooooo############o#o#o#o#o#o#o#o#o#o#o#o##o##o###############################o##o##o#o#o#o#o#o#o###.",
    "#####o#o#o#o#ooo#ooo#ooo#o#############o###o###o###o###o###o#####################################o###o#o###o###o#####",
    "####o#ooo#oooooooooooooooooooo######################o#o#o##oo###################################oo##o#ooo#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#####################################o###o#o#o###o#######",
    "####o#o#o#oooooooooooooooooooooooooooooooooo################o###################################o###o#o#o#o#o#o#o####",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o###################################o#o#o###o###o#####",
    "####o#ooo#oooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###########################o##oo##oo#ooo#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################################o###o#o#o#o##########.",
    ".###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo##o####o#######################o#o##o##o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo####o#######################o##oo###o#o#o###o###o####.",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##oo##o#o#o###############o#o#o#ooo###ooo#ooooo#o#o####..",
    "...####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############################o###o#o#o#o#####o####...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#######o#o#o#o#o#oo##o#o#ooooo#o#o####....",
    "....#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o###o###o###o###o###o#o#o#o#o###o#####....",
    ".....#####ooo#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oo###o#o#o#o#o#o#o#o#o###oo###oo#ooo#o#o#o#####.....",
    "......#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####################o#####o#o#######o#####......",
    ".......#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo##o#o#o#o#o#o#o##oo####oo#o#o#o#o#o#####.......",
    "........#######o###o###o#o#o###o###o###o###o###o###o###o###o###o#####ooo###o###o#####ooo###o###o###o#########........",
    "..........######o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooo#ooooooo####o#o#o#o#o#o######..........",
    "..........###########o###########o#o#o###o###o###o###o###o###o###o#########o#o#o#o###############o#########..........",
    ".........#####o#######o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#######o#####.........",
    ".........####o#o###########o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o###o###########o####.........",
    ".........#####ooo#oo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#####.........",
    ".........####o#o#o#o#o###############o###########################################o#############o#o###o######.........",
    ".........#####o#o#oooooooo##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#####.........",
    ".........####o#o#ooo#ooo#ooo#oo########################o###o###o#######################o#o#o#o#o###o###o####.........",
    ".........#####ooo#oooooooooooooooooo#############################################oooo#ooo#ooo#ooo#o#o#o#####.........",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    "..........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####..........",
    "...........####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...........",
    "............###oo#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####............",
    "............#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########............",
    ".............#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####.............",
    "..............#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..............",
    "...............#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#####...............",
    ".................################o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#########o######.................",
    "..................######o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o######..................",
    "...................########o###o###o###o#o#o#o#o###o###o###o###o###o#o#o#o#o###o###o###o##########...................",
    ".....................#########o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#########.....................",
    ".....................############o###############################################o##############.....................",
    ".....................#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.....................",
    ".....................####o#o#o#############o###o###o###o###o###o###o###o###############o###o####.....................",
    "......................####ooo#oooo##################o#o#o#o#o#o#o##################oooo#o#o####......................",
    "......................#####o###o#o#o#o#########################################o#o#o#o###o#####......................",
    ".......................###o#o#o#ooo#o#o#o#o#o###########################o#o#o#o#o#ooo#o#o#o###.......................",
    "........................###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####........................",
    ".........................###o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o###.........................",
    "..........................#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####..........................",
    "...........................#####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#####...........................",
    "............................#######o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####............................",
    ".............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............................",
    "..............................###########o###################################o#########..............................",
    "................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############................................",
    "..................................#################o###o###o###o###################..................................",
    ".....................................###########################################.....................................",
    ".........................................###################################.........................................",
    "..............................................#########################.............................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 19, 1, 1);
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
    const a=(frame%56)*PI/28;
    paint(hive,0,0,(x,y,c)=>{
      const lag=max(0,y-60)*.0075;
      dot(x+R(.085*(y-5)*sin(a-lag)),y,c);
    });
    return canvas;
  };
})();
return beehive_mono;
}
]);
