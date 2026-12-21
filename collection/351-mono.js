window.pixelBatch("351-mono",[
function(){
const astralmonk_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -1, y: 2, rows: [
    ".............................................................#.............................................................",
    "....................................................###################....................................................",
    "................................................###########################................................................",
    ".............................................################o################.............................................",
    "...........................................#########ooo#ooo#ooo#ooo#ooo#########...........................................",
    ".........................................#######ooooooooooooooooooooooooooo#######.........................................",
    ".......................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................",
    ".....................................######ooooooooooooooooooooooooooooooooooooo######.....................................",
    "....................................#####oo#ooo#ooo#ooo#oooooooooooooooooooooooooo#####....................................",
    "..................................#####ooooooooooooooooooooooooooooooooooooooooooooo#####..................................",
    ".................................#####o#ooo#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.................................",
    "................................####ooooooooooooooooooooooooooooooooooooooooooooooooooo####................................",
    "...............................#####ooo#oooooooooooooooooooooooooooooooooooooooooooooooo####...............................",
    "..............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............................",
    ".............................#####o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.............................",
    "............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###............................",
    "...........................#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........................",
    "..........................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........................",
    "..........................####o#o#o#o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##..........................",
    ".........................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##.........................",
    "........................####ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........................",
    "........................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##........................",
    ".......................#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.......................",
    ".......................###ooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooo##.......................",
    "......................###oo#ooo#ooo#ooo#oooooooooooooooooooooooooooooo###oooooooooooooooooooooooooo##......................",
    "......................###ooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooo##......................",
    ".....................#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o###.....................",
    ".....................###oooooooooooooooooooooooooooooooooooooooooooo######oooooooooooooooooooooooooo##.....................",
    ".....................###ooo#ooo#ooo#ooooooooooooooooooooooooooooooooo#####oooooooooooooooooooooooooo##.....................",
    ".....................###oooooooooooooooooooooooooo###########oooooooo####oooooooo###########oooooooo##.....................",
    "....................####o#o#o#o#o#o#o#ooo#ooo#oo##############ooo#ooo#####ooo#o###############ooo#ooo##....................",
    "..................#####oooooooooooooooooooooooo################ooooooo##oooooo################ooooooo####..................",
    ".................########oo#ooo#ooo#oooooooooooo##oooooooooo##ooooooooo#ooooooo##oooooooooo##ooooo########.................",
    "................#####o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#####................",
    "...............###o#o#o#o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o###...............",
    "..............###ooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooo###..............",
    ".............####oo#ooo#oo###oo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo#ooo#oo####.............",
    ".............###ooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooo###.............",
    "............####o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o####............",
    "............###ooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo###............",
    "............####ooo##oo#ooo###o#ooo#ooooooooooooooooooooooooo##ooooooooooooooooooooooooooooo####oo##ooo#ooo####............",
    "............###ooooo##oooooo##oooooooooooooooooo##oooooooooo####ooooooooooooooo##oooooooooo####ooo##oooooooo###............",
    "............####o#o#o###o#o###o#o#o#o#ooo#ooo#o#####o#ooo######oo#ooo#ooo#ooo######oo#ooo#######o#o###o#o#o####............",
    "...........###oooooooo#oooooo##ooooooooooooooooo##############ooooooooooooooooo###############oooooo#oooooooo###...........",
    "............####ooo#ooo#ooo###o#ooo#ooooooooooooo############ooooooooooooooooooo############o###ooo#o#o#ooo####............",
    "............###ooooooooo#ooo##ooooooooooooooooooooo########ooooooooooooooooooooooo########ooo##ooooooo#ooooo###............",
    "............####o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o####............",
    "............###ooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo###............",
    "............####ooo#ooo#ooo###o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#ooo####............",
    ".............###oooooooooo###ooooooooooooooooooooo#ooo#ooo#oooooooooooooooooooooo#ooo#ooo#oooo###oooooooooo###.............",
    ".............#####o#o#o#######o#o#o#o#o#o#ooo#ooo##oo##oo##oo#ooo#ooo#ooo#ooo#oo##oo##oo##ooo#######o#o#o#####.............",
    "..............###ooooo#########oooooooooooooooooo#ooo#ooo#oooooooooooooooooooooo#ooo#ooo#ooo#########ooooo###..............",
    "...............###o#o###########ooo#ooo#oooooooo#ooo#ooo#oooooooooooooooooooooo#ooo#ooo#ooo###########o#o###...............",
    "................#######ooo#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o#o#######................",
    ".................######ooo########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo####ooo##########.................",
    "..................#####ooo#o#####ooooooooooooooooooooooooooooooooo##ooooo##ooooooooooooooo###ooo###o#####..................",
    "..................################o#ooo#ooo#ooooooooooooooooooooooo#######ooooooooooooooo################..................",
    "...................####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o####...................",
    "...................###############o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############...................",
    "...................####o###o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o####...................",
    "....................##############o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo##############....................",
    ".....................##########o###ooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o#o####.....................",
    ".....................###############o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooo########.....................",
    ".....................####o#o###o####ooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#o######.....................",
    "....................##################o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooo##################....................",
    ".....................####o#o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooo#########o#o#o####.....................",
    ".....................#####################o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####################.....................",
    ".....................######o###o###o#######ooooooooooooooooooooooooooooooooooooo#####ooo###o###o######.....................",
    "......................#######################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######ooo##############.....................",
    ".......................##########o#o#o##########ooooooooooooooooooooooooooo##########ooo#o#o##########.....................",
    "........................############################o#o#o#o#o#o#o#o#o#o###########################o####....................",
    ".........................######o###o#######o###o#############o#################o#######o###o###o#o#o###....................",
    "..........................###############ooo############################o###ooo#################o#o####....................",
    ".........................######o#o#o#o###ooo#o#o#######o###########o#######ooooo#o#o###o#o#o###o#o#o####...................",
    ".........................###o############ooo################################ooo###############o#o#o#o###...................",
    "..................###########o#########o###o###o####oooo###o###ooooo###o###o###o###o#########o#o#o#o#####..................",
    "................############o#o#####################ooo#########ooo#########################o#o#o##########................",
    "..............###############o#o#o#o#o###o#o#o#o###ooooo#o#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#############..............",
    "............##################o#o#o#o#################################################o#o#o#o##################............",
    "..........#######o#o#o#o#o#######o#o#o#####o###o###o###o###o###o###o###o#######o#####o#o#o#######o#o#o#o#o#######..........",
    ".........#########o###o###o#######o#o#o#############################################o#o#o#########o###o###o#######.........",
    "........#####o#o#o#o#o#o#o#o#o#####o#o#o###########o#o#o#o#o###o#o#o#o#o###o#########o#o#####o#o#o#o#o#o#o#o#o#####........",
    ".......#####o###o#o#o#o#o###o#########o#o#o#################################################o###o#o#o#o#o#o#o#######.......",
    "......#####o#ooooooooooooooo#o#o#o#####o#o#o#o#########o####oo#####o#####o#o#o#o#o#o#####o#o#o#ooooooooooooooo#o#####......",
    ".....#####o###o#o#o#o#o#o#o#o#o###o#######o#o#o#o##########ooooo##############################o#o#o#o#o#o#o#o#o#######.....",
    "....#####o#ooooooooooooooooooooo#o#o#o#####o#o#o#o#######o#oooooooo##o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooo#o#####....",
    "...#####o###o#o#o#o#o#o#o#o#o#o#o###o#########o#o#o#o########oooooooo#######################o#o#o#o#o#o#o#o#o#o#o#######...",
    "..#####o#o#ooooo#o#o#o#ooooooooooo#o#o#o#######o#o#o#o#o#####o#ooooooooo#o#o#o#o#o#o#o#o#o###ooooooo#o#o#o#ooooo#o#o#####..",
    "..####o###o#o#o###o###o###o#o#o#o#o###o###o#######o#o#o#o#o#######oooooooo####################o###o###o###o#o#o#o#o######..",
    ".####o#o#ooooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#######o#o#o#o#o#######o#ooooooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooooooo#o#o####.",
    ".###o###o#o#o#o#o###o###o###o###o#o#o#################o#o#o#o#o########oooooooo#################o###o###o###o#o#o###o#####.",
    "#####o#o#ooooooo#o#o#o#o#o#o#o#o#o###########o###########o#o#o#o#o#####o#ooooooooo#o#o#o#o###o#o#o#o#o#o#o#ooooooo#o#o#####",
    "######o###o#o#o###o###o###o###o#######o#ooo#ooo#ooo#oo######o#o#############ooooooo###########o###o###o###o###o#o#o###o####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o####ooo#ooooooooooooooooooo############o#######ooooooo#o#o#o###o#o#o#o#o#o#o#o#ooooo#o#o#####",
    "####o###o#o#o###o###o###o###o#####o#o###o#o#o#o#o#o#o#o#o###########o###o########oo#########o###o###o###o###o#o#o###o######",
    "#####o#o#ooooo#o#o#o#o#o#o#o###o#ooooo#ooooooooooooooooooooo###o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#ooooo#o#o#####",
    "######o###o###o###o###o###o#####o#o#oo##ooo#ooo#ooo#ooo#ooo###o###o###o###o###################o###o###o###o###o###o###o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o##ooo#ooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#######o###o###o###o###o###o###o###o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####o###o###o###o#######o######oo#ooo#ooo#ooo#ooo#ooo#oo####o###o###o###o###o###o###o###o###o###o#######o###o###o######..",
    "..#####o#o#o#o#o#o#########o#o####ooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#####..",
    "...#####o###o###o#####################o#o#o#o#o#o#o#o###########o###o###o###o###o###o###o###############o###o###o#######...",
    "....#####o#o#o#o#o#o#o#######################o###################o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#####....",
    ".....#####o###o###o###o###########################################################################o###o###o###o#######.....",
    "......#####o#o#o#o#o#o#o#o#o#o###############################################################o#o#o#o#o#o#o#o#o#o#####......",
    ".......#####o###o###o###o###o###o###o###################################################o###o###o###o###o###o#######.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".........#########o###o###o###o###o###o###o###o###o###o###############o###o###o###o###o###o###o###o###o###o#######.........",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "............############o###o###o###o###o###o###o###########################o###o###o###o###o###o###o##########............",
    "..............#############o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#############..............",
    ".................#########################################################################################.................",
    "....................###################################################################################....................",
    ".......................#############################################################################.......................",
    ".............................###########....................#......................###########............................."
  ] };

  const right = { x: 70, y: 54, rows: [
    "....####.....................................",
    "...######....................................",
    "..########...................................",
    ".####oo####..................................",
    ".####ooo####.................................",
    "###oooooo####................................",
    "###ooo#oo####................................",
    "###ooooooo###................................",
    "###o#oo##o###................................",
    "###oooo#oo####...............................",
    "###ooo##oo####...............................",
    "###oooo#oo####...............................",
    "###o#oo##oo###.............######............",
    "###oooo#ooo###...........##########..........",
    "###ooo##oo####..........############.........",
    "###oooo#ooo####........#######o######........",
    "###o#oo##oo####.......#####o#o#o#o####.......",
    "###oooo#ooo###############o#o#o#o#o####......",
    "###ooo##oo###############o###o###o######.....",
    "###oooo#ooo#############ooooooooooo#o####....",
    "###o#oo##ooo#ooo#########ooooooooooo#o####...",
    "###oooooooooooooooooooo###ooooooooo#o#o###...",
    "###ooo#ooo#ooo#ooo#ooo#######o###o###o#####..",
    "#####oooooooooooooooooo###o#o#o#o#o#o#o####..",
    "###o#####ooo#ooo#ooo#oo####o#o#o#o#o#o#o####.",
    "###oooooo##oooooooooooo###o#o#o#o#o#o#o#####.",
    "####oo#ooo#ooo#ooo#ooo###o###o###o###o######.",
    "####ooooooooooooooooooo###o#o#o#o#o#o#o#o###.",
    ".####ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooooooo####o#o#o#o#o#o#o#o####",
    "..#####ooo#ooo#ooo#ooo###o###o###o###o#######",
    "...####ooooooooooooooo####o#o#o#o#o#o#o#o###.",
    "....#####ooo#ooo#ooo#o###o#o#o#o#o#o#o#o####.",
    ".....#######oooooooooo##o#o#o#o#o#o#o#o#####.",
    "......###################o###o###o###o#####..",
    "........################o#o#o#o#o#o#o#o####..",
    "..........#############o#o#o#o#o#o#o#o####...",
    "..............######o#o#o#o#o#o#o#o#o####....",
    ".................########o###o###o######.....",
    "..................########o#o#o########......",
    "...................###################.......",
    ".....................###############.........",
    ".......................###########..........."
  ] };

  const left = { x: 30, y: 54, rows: [
    ".....................................####....",
    "....................................######...",
    "...................................########..",
    "..................................####oo####.",
    ".................................####ooo####.",
    ".................................###ooooo####",
    "................................####oo#oo####",
    "................................###oooooo####",
    "................................###o##oo#####",
    "...............................####oo#ooo####",
    "...............................####oo##oo####",
    "...............................####oo#ooo####",
    "............######.............###oo##oo#####",
    "..........##########...........###ooo#ooo####",
    ".........############..........####oo##oo####",
    "........######o#######........####ooo#ooo####",
    ".......####o#o#o#o#####.......####oo##oo#####",
    "......####o#o#o#o#o###############ooo#ooo####",
    ".....####o###o###o#################oo##oo####",
    "....####o#ooooooooooo############oooo#ooo####",
    "...####o#ooooooooooo#######o#ooo#ooo##oo#####",
    "...###o#o#ooooooooo##oooooooooooooooooooo####",
    "..#######o###o###o#####ooo#ooo#ooo#ooo#oo####",
    "..####o#o#o#o#o#o#o###oooooooooooooooooo#####",
    ".####o#o#o#o#o#o#o####oo#ooo#ooo#ooo#########",
    ".###o#o#o#o#o#o#o#o###oooooooooooo##ooooo####",
    ".####o###o###o###o#####ooo#ooo#ooo#ooo#oo####",
    ".###o#o#o#o#o#o#o#o###ooooooooooooooooooo####",
    "#####o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo####.",
    "####o#o#o#o#o#o#o#o####ooooooooooooooooo####.",
    "#####o###o###o###o#####ooo#ooo#ooo#ooo#####..",
    ".###o#o#o#o#o#o#o#o#o##ooooooooooooooo####...",
    ".####o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#####....",
    ".#####o#o#o#o#o#o#o#o##oooooooooo#######.....",
    "..###o###o###o###o#####################......",
    "..####o#o#o#o#o#o#o#o################........",
    "...####o#o#o#o#o#o#o#o#############..........",
    "....####o#o#o#o#o#o#o#o#o######..............",
    ".....########o###o###o######.................",
    "......########o#o#o########..................",
    ".......###################...................",
    ".........###############.....................",
    "...........###########......................."
  ] };

  const spark = { x: -9, y: -9, rows: [
    ".........#.........",
    "........#o#........",
    "........#o#........",
    "........#o#........",
    ".......#ooo#.......",
    ".......#ooo#.......",
    ".......#ooo#.......",
    "....###ooooo###....",
    ".###ooooooooooo###.",
    "#ooooooooooooooooo#",
    ".###ooooooooooo###.",
    "....###ooooo###....",
    ".......#ooo#.......",
    ".......#ooo#.......",
    ".......#ooo#.......",
    "........#o#........",
    "........#o#........",
    "........#o#........",
    ".........#........."
  ] };

  const bead = { x: -3, y: -3, rows: [
    "...#...",
    ".#####.",
    ".##o##.",
    "##ooo##",
    ".##o##.",
    ".#####.",
    "...#..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 23, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60, k=(t+26)%60;
    const y=Math.round(4*Math.sin(t*Math.PI/30));
    const gap=Math.round(11*(1-Math.min(1,k/11,(60-k)/9)));
    paint(body,0,y);
    paint(right,gap,y);
    paint(left,-gap,y);
    if(k>=10&&k<52)for(let i=0;i<5;i++){
      const a=(k-10-i)*Math.PI/20;
      const x=60+Math.round(57*Math.cos(a)),v=59+Math.round(53*Math.sin(a))+y;
      if(i<3)paint(i?bead:spark,x,v);
      else dot(x,v,'o');
    }
    return canvas;
  };
})();
return astralmonk_mono;
},
function(){
const candlebeast_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const imp = { x: -4, y: 23, rows: [
    ".....................#.....................................................................................#....................",
    "....................###...................................................................................###...................",
    "...................#####...........................................#.....................................#####..................",
    "..................#######........................................#####..................................#######.................",
    ".................########.......................................#######.................................########................",
    ".................####o####.....................................#########...............................####o####................",
    "................####o#####.....................................#########...............................#####o####...............",
    "................###o#o####....................................###########..............................####o#o###...............",
    "...............#####o#o####...................................###########.............................####o#o#####..............",
    "..............#####o#o#####.................................#############.............................#####o#o#####.............",
    "..............####o#o#o####........................##############################.....................####o#o#o####.............",
    "..............###o#o#o#o####..................########################################...............####o#o#o#o###.............",
    ".............#####ooo#o#o###...............##############################################............###o#o#ooo#####............",
    ".............####ooooo#o#####...........###############o#o#o#o#o#o#o#o#o#o#o#o##############........#####o#ooooo####............",
    ".............###o#ooo#o#o####.........############ooooooooooooooooooooooo#ooo#ooo#oo##########......####o#o#ooo#o###............",
    "............#####ooooo#o#o####......#########o#ooooooooooooooooooooooooooooooo#o#o#o#o#o########...####o#o#ooooo#####...........",
    "............####o#ooo#o#o#o###....#######oooooooooooooooooooooooooooooooooooooooooooooooooo#######.###o#o#o#ooo#o####...........",
    "............#####ooooo#o#o#####..######o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###########o#o#ooooo#####...........",
    "............####o#ooo#o#o#o###########ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#######o#o#o#ooo#o####...........",
    "............###o#ooooo#o#o#o#######o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#####o#o#o#ooooo#o###...........",
    "............####o#ooooo#o#o#o#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#ooooo#o####...........",
    "............###o#o#ooo#o#o#o#o###o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#o#o###...........",
    "............####o#o#ooo#o#o#o###o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#ooooo#o####...........",
    "............###o#o#ooooo#o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o###...........",
    "............####o#o#ooooo#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#o#o####...........",
    "............#####o#o#ooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#####...........",
    "............####o#o#o#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oo#o#o#o####...........",
    ".............####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####............",
    ".............#####o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#####............",
    "..............###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###.............",
    "..............####o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o####.............",
    "...............####o#o#o#o#o###o#o#o#o#o#o#o#o#o###########o#o###########o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o####..............",
    "................####o#o#o#o####oooooooooooooooo#####################o###oooooooooo###ooo#####ooooooo########o####...............",
    ".................####o#o#o#o###o#o#o#o#o#o#o#o#####################o#####o#o#o#o#o#############o#o#########o####................",
    "..................####o#o#o#o###o#ooo#ooo#ooo###ooo#######o#o#o#o#o#o###o#ooo#ooo#########o##########ooo#######.................",
    "...................####o#o#o#####o#o#ooooo#o#o##ooooo######o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#######ooooo######..................",
    "....................######o#o###oooooooooooooo###ooooooo######o#o#o#o###ooooooooo###o#o#o#######ooooooo######...................",
    ".....................######o#o###o#o#ooooo#o#o###ooooooooo#########o#####o#o#o#o#######o######ooooooooo#####....................",
    "......................############ooo#ooo#ooo####ooooooooo##########o###o#ooo#ooo###o#########ooooooooo####.....................",
    "........................#########o#o#ooooo#o#o###oooooooo#####o######o###o#o#o#o#########o#####oooooooo####.....................",
    "..........................########oooooooooooo###oooooooo#####oooo#######oooooooo#####oooo#####oooooooo####.....................",
    ".............................######o#ooo#o#o#o###oooooooo#####oooooo#####o#o#o#o####oooooo#####oooooooo###......................",
    ".............................#####ooooooo#ooo#####ooooooo#####oooooooo####ooo#o##ooooooooo#####ooooooo####......................",
    "............................#######o#ooo#o#o#o####oooooooo#####ooooooo############ooooooo#####oooooooo#####.....................",
    "................##################ooooooooooo#####oooooooo#####ooooooo############ooooooo#####oooooooo###########...............",
    "..........#########################o#ooo#o#o#######ooooooo#####ooooooo############ooooooo#####ooooooo##################.........",
    "........##########################ooooooo#ooo###o###oooooo#####oooooo###o#o#o#o####oooooo#####oooooo#####################.......",
    "......#############################o#ooo#o#o#####o##ooooooo###ooooooo##o#o#o#o#o###ooooooo###ooooooo#######################.....",
    ".....#########o#o#o#o#o#o#o#o######ooooooooo####o#o##ooooooo#ooooooo####o#o#o#o#o###ooooooo#ooooooo###o###o#o#o#o#o#########....",
    "....#######o###o###o###o###o#######o#o#o#o#o##########ooooooooooooo####o###o###o#####ooooooooooooo#########o###o###o###o#####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o######oo#ooo#o###o#o#o#####oooooooooo####o#o#o#o#o#o#o###oooooooooo####o#####o#o#o#o#o#o#o#o#####..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######o#o######oooooo#####o#o#o#o#o#o#o#o####oooooo#####o#o###o#o#o#o#o#o#o#o#o#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooo####o#o#o#o#o#############o#o#o#o#o#o#o#o#o#############o#o###o#o#o#o#o#o#o#o#o#o#####",
    ".######o###o#o#o#o#o#o#o###o###o#######o###########o###o###########o###o###o###o###o###########o###o###o###o#o#o#o#o#o#o###o####",
    ".###o#o#o#oooooooooooooooooooooo##o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooo#o#o#o###",
    ".####o#o#o#ooo#ooo#ooo#ooo#ooo#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###ooo#ooo#ooo#ooo#o#o#o####",
    ".###o#o#o#ooo#o#o#o#ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###ooooooo#o#o#o#ooo#o#o#o###",
    ".######o###o###o###o###o###o###o###################o###o###o#######o###o###o###o###########o###o#######o###o###o###o#o#o###o####",
    ".#####o#ooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#########o#o#o#o#o#####o#o#o#o#o#o#o#ooooo#o#####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#########################o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo#########o#o#o#o#o###o#o#o#o#o#o#o#o#ooooo#o####.",
    "..#####o#o#o###o###o###o###o###o###o###############o###o###o###o#########oooooo########o###o###o###o###o###o###o###o#o#o######..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooo########o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o####oooo#######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".##########o###o###o###o###o###o###o###o###########o###o###o###o###o###o###oo######o###o#######o###o###o###o###o###o###o#####...",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "####o#o#####o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o######.....",
    "#######o#######o###o###o###o###########################o###o###o###o###o###o###o#######################o###o###o##########......",
    "####o#oooo##########################o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o############################.......",
    "#######ooo#################################################o#o#o#o#o#o#o#o#o###########################################.........",
    "####o#ooooo#o#o################.####o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o####################...........",
    "#######o#o##############........#####################################################################....#######................",
    "####o#ooooo#o#o####.............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........................",
    "########oo#########..............###################################################################............................",
    "####o#o#ooo#o#o#####.............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    "#########o###########............###################################################################............................",
    ".###o#o#ooo#o#o#o#####............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    ".########o#o###########............##################################################################...........................",
    ".###o#o#ooooo#o#o#o#######.........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........................",
    "..#########o##########################################################################################..........................",
    "..####o#o#ooooo#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###..........................",
    "...#########oo#o#################################################################################o####..........................",
    "...###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..........................",
    "....###########o#o#o###################o#######################################################o###o###.........................",
    "....####o#o#o#ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###..........................",
    ".....##############ooo#oo################o###############################################o###o###o####..........................",
    "......####o#o#o#o#o#ooooo#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###..........................",
    ".......################################o###o###o#######################################o###o###o######..........................",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#########o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o####...........................",
    ".........################################o###o###o###############################o###o###o###o#######...........................",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o###............................",
    "...........################################o###o###o###o###o###################o###o###o###o#######.............................",
    ".............#######o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####...#........#####o#o#o#o#o#o#o#####..............................",
    "...............##################################o###o########..............#####o###o###o#######...............................",
    ".................#########o#o#o#o#o#o#o#o#o##################................#########o#########................................",
    "...................########################################....................###############..................................",
    "......................###################################........................###########....................................",
    "..........................###################......#..................................#........................................."
  ] };

  const flame = { x: 42, y: -3, rows: [
    ".....................#....................",
    "....................###...................",
    "...................#####..................",
    "..................#######.................",
    ".................########.................",
    ".................########.................",
    "................####o####.................",
    "................#####o###.................",
    "...............#####o#####................",
    "...............####o######................",
    "........#......###o#o#o####...............",
    ".......###.....######o######..............",
    "......#####...####o#o#o#o####.............",
    ".....#######..#####o###o#######...........",
    ".....########.####o#o#o#o#o#####..........",
    ".....####o###.#######o###o#######.........",
    ".....###o#########o#o#o#o#o#o#####........",
    ".....##############o###o###o#######.......",
    "....####o#o#######o#o#o#o#o#o#o#####......",
    "....#####o#######o###o###o###o#######.....",
    "....####o#o#######o#o#o#o#o#o#o#o#####....",
    "...####o###o#######o###o##oo###o#######...",
    "...#####o#o#o#o#o#o#o#o#ooooo#o#o#o####...",
    "...######o###o###o###o###o#o#o###o######..",
    "..####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o####.",
    "..#####o###o###o#o#o###o#ooo#o#o###o#####.",
    "..####o#o#o#o#o#ooo#o#o#ooooooo#o#o#o####.",
    ".####o###o###o###o#o#o###o#o#o###o###o####",
    ".###o#o#o#o#o#ooooooo#ooooooooo#o#o#o#####",
    ".######o###o##oo#ooo#o#o#ooo#ooo###o######",
    "####o#o#o#o#o#ooooooooooooooooo#o#o#o#o###",
    "#####o###o###o#o#o#o#o#o#o#o#o###o###o####",
    "####o#o#o#o#ooooooooooooooooooo#o#o#o#o###",
    "###o###o###o#ooo#ooo#ooo#ooo#ooo###o######",
    "####o#o#o#o#ooooooooooooooooooo#o#o#o#####",
    "#####o###o#o#o#o#o#o#o#o#o#o#o###o###o####",
    ".###o#o#o#ooooooooooooooooooooo#o#o#o#####",
    ".######o###o#ooo#ooooooo#ooo#o#o###o#####.",
    ".#####o#o#ooooooooooooooooooooo#o#o#o####.",
    "..#######o#o#o#o#o#ooooo#o#o#o###o######..",
    "...#####o#o#ooooooooooooooooo#o#o#o#####..",
    "....#######o#ooo#ooooooooooo###o#######...",
    ".....#####o#ooooooooooooooo#o#o#o#####....",
    "......#######o#o#ooooooooo###o#######.....",
    ".......#####o#ooooooooo#o#o#o#o#####......",
    "........#######o###o###o###o#######.......",
    ".........#########o#o#o#o#########........",
    "...........######################.........",
    ".............##################...........",
    "................#############............."
  ] };

  const wax = { x: 94, y: 81, rows: [
    "..###############..",
    ".#################.",
    "##ooo#ooo#ooo#oo###",
    "###o#o#o#o#o#o#o###",
    ".###ooo#ooo#ooo###.",
    ".####o#o#o#o#o#o##.",
    "..##o#ooo#ooo#oo##.",
    "..###o#ooo#o#o####.",
    "..##ooo#ooo#ooo###.",
    "..###o#ooo#o#o#o##.",
    "..##o#ooo#ooo#oo##.",
    "..###o#ooo#o#o#o##.",
    "..##ooo#ooo#ooo####",
    "..###o#o#o#o#o#o###",
    ".###o#ooo#ooo#oo###",
    ".####o#o#o#o#o#o###",
    ".###ooooooo#ooo####",
    ".####o#o#o#o#o#o###",
    ".###o#ooo#ooo#oo###",
    ".####o#o#o#o#o#o###",
    ".###ooo#ooo#ooo###.",
    ".####o#o#o#o#o####.",
    "..####ooo#ooo####..",
    "...####o#o#o####...",
    "....###########....",
    ".....########......",
    "......#####........"
  ] };

  const drip = { x: 97, y: 91, rows: [
    "......#......",
    "...#######...",
    "..#########..",
    ".#####o#####.",
    ".###ooooo###.",
    ".###o#o#o###.",
    "###ooooooo###",
    ".###o#ooo###.",
    ".###ooooo###.",
    ".#####o#####.",
    "..#########..",
    "...#######...",
    "......#......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,a=t*Math.PI/24;
    paint(imp);
    const h=Math.round(33+11*Math.cos(a)+2*Math.sin(4*a));
    for(let j=0;j<h;j++){
      const row=flame.rows[Math.floor(j*flame.rows.length/h)];
      const shift=Math.round(7*Math.sin(3*a+j*.082)*(1-j/h));
      for(let i=0;i<row.length;i++)dot(flame.x+i+shift,41-h+j,row[i]);
    }
    const age=t%24;
    if(age<14)paint(wax,0,Math.round(age*.65)-9);
    else if(age<22)paint(drip,0,Math.round((age-14)**2*.39));
    return canvas;
  };
})();
return candlebeast_mono;
},
function(){
const macaw_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const branch = { x: 4, y: 77, rows: [
    "........................................................................................................#####.........",
    "...............................................................................................#################......",
    "......................................................................................############################....",
    "..............................................................................#####################################...",
    ".....................................................................###########################o#o#o#o#o#o#o#o#####..",
    "...................................................######################################o###o###o###o#ooo###o######..",
    ".......................#######################################################o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o####.",
    ".........##############################################################################o#o#o#o#o#o#o#o#o#############.",
    "......##############################################o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o####.",
    "....#####################o###o###o###o###o###o###o###o###o###o###o###o##oo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o####",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################.",
    "..####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####################o#o#o####.",
    ".####o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o#######o#o#o#o#o#######o######..",
    ".###o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#####..",
    ".########################################################################################o#o#o#o#o#o#o#o#o#########...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#####....",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#####o#o#o#o#o#o#o####....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o####...",
    ".############################################################################################o#o#o#o###o#o#o#o#o####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#####o#o#o###..",
    "..#######o###o###o###o###o###o###o###o###o###o###o#####################################...#####o#o#o#o#o#o###o#o#####.",
    "...#######o#o#o#o#o#o#o#######################################################.............#######o#o#o#o#o#o#o#o####.",
    "....#################################################################........................########o#o#o#o#o#o#o####",
    "......#############################################...........................................#######################.",
    ".........##############.........................................................................####################..",
    "..................................................................................................#################...",
    "......................................................................................................##########......"
  ] };

  const body = { x: 8, y: 20, rows: [
    ".....................................................#..............................",
    "...............................................#############........................",
    "............................................###################.....................",
    "..........................................#######################...................",
    "........................................###########################.................",
    "......................................######o#o#o#o#o#o#o#o#o#o######...............",
    ".....................................########################o#o######..............",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "...................................##########################o#o#o#o####............",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".................................############################o#o#o#o#o####..........",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "...............................##############################o#o#o#o#o#o####........",
    "..............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "..............................###############################o#o#o#o#o#o#o###.......",
    ".............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "............................#################################o#o#o#o#o#o#o#####.....",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...........................##################################o#o#o#o#o#o#o#o####....",
    "...........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "..........................###################################o#o#o#o#o#o#o#o#####...",
    "..........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..........................###################################o#o#o#o#o#o#o#o#o###...",
    ".........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".........................####################################o#o#o#o#o#o#o#o#o####..",
    ".........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".........................####################################o#o#o#o#o#o#o#o#o####..",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    ".......................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................#####################################o#o#o#o#o#o#o#o#o#o###.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".........................####################################o#o#o#o#o#o#o#o#o####..",
    ".........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".........................####################################o#o#o#o#o#o#o#o#o####..",
    ".........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###..",
    "..........................###################################o#o#o#o#o#o#o#o#o###...",
    "..........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####...",
    "..........................###################################o#o#o#o#o#o#o#o#####...",
    "...........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o###....",
    "...........................##################################o#o#o#o#o#o#o#o####....",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####.....",
    "............................#################################o#o#o#o#o#o#o#####.....",
    "...........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o###......",
    "...........................##################################o#o#o#o#o#o#o###.......",
    "..........................####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o####.......",
    "..........................###o###############################o#o#o#o#o#o####........",
    ".........................#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".........................######o#############################o#o###o#o########......",
    "........................####o#o#######o#o###############o#o#o#o################.....",
    ".......................######o#############o#########o#######o###o#########o###.....",
    "......................####o#o#o###o#o#####ooo##ooo##ooo###o#o###ooo##ooo##ooo###....",
    "......................#####o#############o#o###o###o#o#########o#o###o###o#o####....",
    ".....................#####o#o###o#o#o#####oo##ooo##oo###o#o#o##oo###o#o###oo###.....",
    ".....................####o###############o###o#o###o#o#########o###o#o###o#o###.....",
    "....................####o#o#####o#o#####ooo##ooo##ooo#########ooo##ooo##ooo###......",
    "...................####o###o#############o###o#o###o###########o###o#o###o####......",
    "...................###o#o#o###o#o#######o#o###oo##ooo#########ooo##oo###o#o###......",
    "..................#######o###############o#o###o###o#o###...###o#o###o###o#o###.....",
    "..................####o#o###o#o#o###o####ooo##ooo##ooo###...###ooo##ooo##ooo###.....",
    ".................######o#################o#o###o###o#o###...###o#o###o###o#o###.....",
    ".................###o#o#o###o#o###o###o###o####o####o###.....###o#########o###......",
    "................#####o##################################.....#################......",
    "...............#####o#o###o#o#o#####o##oo###o##########.......###############.......",
    "...............####o#################o############..#...........#....#....#.........",
    "..............####o#o#####o#o#####o#o#o###o######...................................",
    ".............####o###o#############o############....................................",
    ".............###o#o#o###o#o#####ooo#o###o######.....................................",
    "............#######o#######o##################......................................",
    "...........#####o#oo##o#o#o###oo##o###o######.......................................",
    "...........######o#######o###o##############........................................",
    "..........####o#ooo###ooo###o###o###o######.........................................",
    "..........#####o#o#####o#################...........................................",
    ".........#####ooo###o#o#o#####o#########............................................",
    "........#####o#o#######################.............................................",
    "........####ooo####oo#o#####o########...............................................",
    ".......####o#o#####################.................................................",
    ".......###o#o#o###o#o#o##########...................................................",
    "......#####o#o#################.....................................................",
    "......####o#o###o#o#o#o######.......................................................",
    ".....####o#o###############.........................................................",
    "....####o#o#####o#########..........................................................",
    "...####o#o##############............................................................",
    "...#####o#o#o#########..............................................................",
    "..#####o###o########................................................................",
    "..####o#o#o######...................................................................",
    ".####o##########....................................................................",
    "####o#o#######......................................................................",
    "#############.......................................................................",
    ".##########.........................................................................",
    "..#######...........................................................................",
    "...###.............................................................................."
  ] };

  const wing = { x: 15, y: 28, rows: [
    "....................................#.................",
    "...............................###########............",
    ".............................###############..........",
    "...........................###################........",
    "..........................######o###o###o######.......",
    ".........................####o#ooooo#o#o#o#o####......",
    "........................####ooo#ooo#ooo#o#o#o####.....",
    ".......................####ooooooooooooooo#o#o####....",
    "......................#####oo#ooo##oo#ooo###o######...",
    ".....................####ooooo#o#o#o#o#ooo#o#o#o####..",
    ".....................###ooo#o#o#o#o#o#o#o#o#o#o#o###..",
    "....................#####ooo#o#o#o#o#o#o#o#o#o#o#####.",
    "....................####o#o#o###o###o###o###o###o####.",
    "...................####ooooo#o#o#o#o#o#o#o#o#o#o#o###.",
    "...................#####ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "..................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..................######o###o###o###o###o###o###o#####",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "................########o###o###o###o###o###o###o####.",
    "...............####o#####o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...............#########o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..............#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..............##############o###o###o###o###o########.",
    "..............#####o###o###o#o#o#o#o#o#o#o#o#o######..",
    ".............###########o###o#o#o#o#o#o#o#o#o###o###..",
    ".............####o#o#o#ooo###o#o#o#o#o#o#o#o###oo###..",
    ".............#########o#o#o#####o###o###o#####o#o##...",
    "............#######o##ooooooo###############ooooo##...",
    "............#########oo#ooo#ooo###########o#ooo####...",
    "............###o#o#o#ooooooooooooooo#ooooooooooo##....",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...........####o###oooooooooooooooooooooooooooo##.....",
    "...........#########ooo#ooo#ooo#ooo#ooo#ooo#oo###.....",
    "...........####o#o#ooooooooooooooooooooooooooo##......",
    "..........##########o#o#o###o#o#o#o#o#o#o#o#o###......",
    "..........#####o###ooooo###ooooooooooo#o#oooo##.......",
    "..........##########ooo#####ooo#ooo#o#o###o####.......",
    "..........###o#o#o#ooooo#o#ooooooo#ooo#o#o####........",
    ".........###########o#o#####o###o###o#########........",
    ".........######o###ooo#o###ooo#o###oo##o#####.........",
    ".........###########o#####o#o#####o#o########.........",
    "........#####o#o#ooooo#o#ooooo#o#ooooo#o####..........",
    "........##########o#o#####o#######o########...........",
    "........###o###o#o#o###o#o#o###o###o#######...........",
    ".......###########o#####o#o###############............",
    ".......####o#o#ooooo#o#ooooo#o#o#o#o#o###.............",
    ".......#########o#o#####o#o##############.............",
    ".......####o###ooo#o###ooo#o###o###o####..............",
    "......##########o#######o##############...............",
    "......###o#o#ooooo#o#o#o#o#o###o#o#####...............",
    "......########o#o#####################................",
    ".....######o#o#oo##o###o#######o#####.................",
    ".....#########o#####################..................",
    "....#####o#o#ooo#o#o#o#o###########...................",
    "....########################.#####....................",
    "....###o###o###o###o#######...###.....................",
    "....######################.....#......................",
    "...####o#o#o#o#o###o#####.............................",
    "...#####################..............................",
    "..#####o###o###########...............................",
    "..####################................................",
    "..###o#o#o###########.................................",
    ".#############...###..................................",
    ".###########......#...................................",
    "###########...........................................",
    "##########............................................",
    ".#######..............................................",
    "..####................................................",
    "...##................................................."
  ] };

  const head = { x: 39, y: 2, rows: [
    "................................#.................................................",
    "........................#################.........................................",
    ".....................#######################......................................",
    "..................#############################...................................",
    "................########o#o#o#o#o#o#o#o#o########.................................",
    "...............######o#o#o#o#ooooo#o#o#o#o#o######................................",
    ".............#######o###o#o#o#o#o#o#o#o#o###o#######..............................",
    "............#####o#o#ooooooooooooooooooooo#o#o#o#####.............................",
    "..........######o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######...........................",
    ".........######o#ooooooooo#o#o#o#o#o#o#ooo#o#o#o#o######..........................",
    "........####o###o#o#o###o###o###o###o###o###o###o###o####.........................",
    ".......####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........................",
    ".......###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........................",
    "......###o#o#ooooo#o#o#o#o#o#o#o#o###############o#o#o#o###.......................",
    ".....###o###o#o#o###o###o###o###o########o##########o###o###......................",
    "....#####o#ooooo#o#o#o#o#o#o#o######ooooooooooo######o#o#####.....................",
    "....####o#o#ooo#o#o#o#o#o#o#o####ooooooooooooooooo####o#o####.....................",
    "...####o#ooooo#o#o#o#o#o#o#o####ooooooooooooooooooo####o#o####....................",
    "...#####o#o#o###o###o###o#####ooooooooooooooooooooooo############.................",
    "..###o#o#ooo#o#o#o#o#o#o#o###ooooooooooooooo#ooooooooo#############...............",
    "..####o#o#o#o#o#o#o#o#o#o###ooooooooooooo#######ooooo################.............",
    "..###o#o#o#o#o#o#o#o#o#o###ooooooooooooo#########oooo##################...........",
    ".###o###o###o###o###o######ooooooooooooo#########oooo#######o###########..........",
    ".####o#o#o#o#o#o#o#o#o#o##ooooooooooooo#####ooo###oo#######ooo#o#########.........",
    ".###o#o#o#o#o#o#o#o#o#o###ooooooooooooo#####ooo###oo######o#o#o#o#########........",
    ".####o#o#o#o#o#o#o#o#o###oooooooooooooo#####ooo###oo######oooooooooo#######.......",
    ".###o###o###o###o###o####ooooooooooooo#############o########o#o#o#o#o#######......",
    ".####o#o#o#o#o#o#o#o#o###oooooooooooooo###########oo#########o#ooo#ooo#######.....",
    "####o#o#o#o#o#o#o#o#o#o##oooooooooooooo###########o#############o#o#o#o#######....",
    ".####o#o#o#o#o#o#o#o#o###ooo##ooooooooo###########o###############ooooooo######...",
    ".###o###o###o###o###o###ooooo###oooooooo#########oo#################o#o#o#######..",
    ".####o#o#o#o#o#o#o#o#o###oooooo###oooooo##ooo####oo##################o#ooo######..",
    ".###o#o#o#o#o#o#o#o#o#o##oooooooo##oooooo#######oo####################o#o#o#####..",
    ".####o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#ooooo####################ooooo######.",
    ".###o###o###o###o###o####oooooo##ooooooooooooooooo######################o#o######.",
    "..###o#o#o#o#o#o#o#o#o###oooooooo###oooooooooooooo#####################ooo#o#####.",
    "..####o#o#o#o#o#o#o#o#o###oooooooooo##oooooooooooo######################o#o#######",
    "..###o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooo######################ooooo######",
    "...#####o###o###o###o######oooooooooooooooooooooo#######################o#o#######",
    "...####o#o#o#o#o#o#o#o#o###ooooooo###oooooooooooo######################ooo#o######",
    "....####o#o#o#o#o#o#o#o#o###ooooooooo####ooooooooo######################o#o#######",
    "....#####o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo#####################ooo#######",
    ".....###o###o###o###o###o#####ooooooooooooooooooooo###############################",
    "......###o#o#o#o#o#o#o#o#o#o####oooooooooooooooooo################################",
    ".......###o#o#o#o#o#o#o#o#o#o####ooooooooooooooooo###############################.",
    ".......####o#o#o#o#o#o#o#o#o#o######ooooooooooo##################################.",
    "........####o###o###o###o###o###o########o#######################################.",
    ".........######o#o#o#o#o#o#o#o#o#o###############o###############################.",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################.",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################..",
    ".............#######o###o###o###o###o###o###o###################################..",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o###################################...",
    "................########o#o#o#o#o#o#o#o#o#####################################....",
    "..................#############################...###############.############....",
    ".....................#######################......#############....##########.....",
    "........................#################..........#########.......##########.....",
    "................................#....................###..........##########......",
    "..................................................................#########.......",
    "..................................................................########........",
    "...................................................................######.........",
    "....................................................................####..........",
    ".....................................................................#............"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 21, 1, 1);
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
    const a=frame%60*Math.PI/30;
    const spread=Math.max(0,Math.sin(a+.6));
    paint(branch);
    paint(body);
    rotate(wing,51,46,.89*spread);
    rotate(head,70,43,.21*Math.sin(a-.9));
    return canvas;
  };
})();
return macaw_mono;
},
function(){
const caltrop_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sack = { x: 5, y: 10, rows: [
    "......................................###########...................................",
    ".................................#####################..............................",
    ".............................############################...........................",
    "...........................################################.........................",
    "........................####################################........................",
    "......................#########o#o#o#o#o#o#o#o#o#o#o##########......................",
    ".....................##########################################.....................",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....................",
    "..................###############################################...................",
    "................#######o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o###o######..................",
    "...............#######################o#o#o########################.................",
    "..............#####o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o###o###o######................",
    ".............###################o#o#o#o#o#o#########################................",
    "............#####o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o###o###o###o####................",
    "...........#################o#o#o#o#o#o#o###########################................",
    "..........#####o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o#######...............",
    ".........#################o#o#o#o####################################...............",
    ".........####o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####...............",
    "........##############o#o#o#o########################################...............",
    ".......####o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######...............",
    ".......#############o#o#o#o##########################################...............",
    "......#####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####...............",
    "......############o#o#o##############################################...............",
    ".....####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######...............",
    ".....###########o#o#o################################################...............",
    ".....######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####...............",
    "....######o###o#o#o###o###o###o###o###o###o###o###o##################...............",
    "....#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######...............",
    "....########o#o#o#o#o###o###o###o###o###o###o###o###o################...............",
    "...####o###o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o#####...............",
    "...#######o###o#o#o###o###o#o#o###o###o###o###o###o##################...............",
    "..#######o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######...............",
    "..##########o#o#o###o###o###o###o###o###o###o###o###o################...............",
    "..#####o###ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#####...............",
    ".#########o#o#o#o#o###o#o#o###o###o###o###o###o###o##################...............",
    ".####o###o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o########ooooo####o###...............",
    ".###########o#o#o###o#o#o###o###o###o###o###o#######o#o#o#ooo#o######...............",
    ".######o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooo##oooooooo######..............",
    ".#########o#o#o###o#o#o###o###o###o###o#######o###o#o###o#o#o#o#######..............",
    "#####o###ooo#ooo#o#ooo#o#o#o#o#o#o#o#o#####ooooo#ooooo#oooooooooo######.............",
    "##########o#o#o#o###o###o###o###o##########oo#oo##ooo##oo#ooo#oo#######.............",
    "#######o###ooo#o#o#o#o#o#o#o#o#o#o#####ooo#oooo#ooooo#oooooooooo###o####............",
    "##########o#o#o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#########............",
    "#####o###ooo#ooo#ooo#o#o#o#o#o#####oooooo#ooooo#oooo#o###################...........",
    "##########o#o#o#o#o#o###o#########o#o#oo##ooo##oo#########################..........",
    "###o###o###ooo#o#o#o#o#o#o#####ooo##oooo#ooooo############################..........",
    "##########o#o#o###o###o#######o#o###o#o###o################################.........",
    "#####o###o#o#o#o#o#o#o#####o#ooooo#oooo##o###########o#o#o#o#o#o#o#o########........",
    "############o###o###o#####oo##ooo#ooo#o######################################.......",
    "###o###o###o#o#o#o#o####ooo#ooooo#oooo#########o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "##########o###o###o#####o#o#o#o#o#o############################################.....",
    "#####o###o#o#o#o#o####oooo##oooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "############o#########ooo##oo#oo################################################....",
    "###o###o###o#o#####o#ooooo#oooo######o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o####....",
    "##########o#######o###o#o###o#####################o#o#o#o#o#######o#o#o##########...",
    "#####o###o#o####ooo#ooooo#oo#######o#o#o#o#o#o#o#ooo#ooo#############ooo#o#o#####...",
    "###############oo#o#o#ooo#o###################o#o#o#o#############################..",
    "#######o######ooooo#oooo#o#####o#o#o#o#o#o#ooo#ooo#####o###############o#o#o######..",
    "##############o#o###o#o#################o#o#o#o####################################.",
    "#####o######oooooo#ooooo#####o#o#o#o#o#o#ooo#o#o#######o#################o#o#o#####.",
    "###########oo#ooo##oo#o###############o#o#o###########o#############################",
    ".######o###oooooo#oooo#####o#o#o#o#ooo#ooo#o##########ooo################o#o#o######",
    ".#########o#o#o#o#o###############o#o#o###############o#o###########################",
    ".####o#####oooooooo######o#o#o#o#ooo#o#o#o###########ooo###################o#o#o####",
    ".##########oo#ooo###############o#o###################o#o###########################",
    ".######o####ooooo######o#o#o#o#ooo#o#o#o#############ooooo#########oo####o#o#o#o####",
    "..############o###############o#o###################o#oooo######o#o#################",
    "..###o###o#############o#o#o#ooo#o#o#o#############o#ooooooo#ooo#oo####o#o#o#o#o####",
    "..##########o###o###########o#o###################o#ooooooooo#o#o###################",
    "...####o###o#o#o#####o#o#o#ooo#o#o#o############ooooooooooooooooo######o#o#o#o######",
    "...#######o###o###########o#o#################o#ooooooo#o#ooo#o####################.",
    "...######o#o#o#o#####o#o#ooo#o#o#o###########ooooooo#ooo#ooo#oo######o#o#o#o#o#####.",
    "....########o#############o#################o#o#ooo#o#o#o#o#o#####################..",
    "....###o###o#o#o###o#o#ooo#o#o#o#o#######oooooooooooooooooooo######o#o#o#o#o######..",
    "....######o###o#########o#o#############o#o#o#######o#o#o#o######################...",
    ".....####o#o#o#####o#ooo#o#o#o#o######oo#o###########ooo#oo######o#o#o#o#o#o#####...",
    ".....#######o#########o#o###########o###################o#######################....",
    "......#####o#o#####o#o#o#o#o#o#################################o#o#o#o#o#o#####.....",
    "......####o###o################################################################.....",
    ".......####o#o#o###o#o#o#o#o#o#############################o#o#o#o#o#o#o######......",
    ".......#####o################################################################.......",
    "........#####o#o#####o#o#o#o#o#########################o#o#o#o#o#o#o########........",
    ".........#####o############################################################.........",
    ".........####o#o#o#####o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o########..........",
    "..........######o#######################################################............",
    "...........####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.............",
    "............######o###################################################..............",
    ".............####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    "..............######o###############################################................",
    "...............######o#o#########o#o#o#o#o#o#o#o#o#o###############.................",
    "................######o###o#######################################..................",
    "..................#######o#o#####################################...................",
    "...................#########o##################################.....................",
    ".....................##########o#o###########################.......................",
    ".......................###################################..........................",
    ".........................###############################............................",
    ".............................#######################................................",
    "..................................############......................................"
  ] };

  const spike = { x: -20, y: -23, rows: [
    "...................#......................",
    "..................###.....................",
    ".................#####....................",
    "................#######...................",
    "................#######...................",
    "................########..................",
    "...............#########..................",
    "...............#########..................",
    "...............#########..................",
    "...............##########.................",
    "...............##########.................",
    "...##.........###########.................",
    "..#####.......############................",
    ".########.....###ooo#o####................",
    "###########...###oooo#o###................",
    "#################ooo######................",
    ".#####o##########oooo#o####...#########...",
    "..#####o#########ooo#o##################..",
    "...#####o#o#####ooooo#o##################.",
    "....#######o####oooo###o##################",
    ".....#####o#o###ooooo#o#####o#o#o#o#o####.",
    "......#####o####oooo#o#####o#o#o#o#o####..",
    ".......###o#o###ooooo#o#o###o#o#o#o####...",
    ".......####o###ooooo###o#######o######....",
    "........#######oooooo#o#o#####o#o####.....",
    ".........######ooooo#o###o##########......",
    ".........######oooooo#o#o###o######.......",
    "........######oooooo###o##########........",
    ".......#####o#ooooooo#o#o#########........",
    ".......####o#oooo#oo#o##oo###o####........",
    "......####o#oooo####o#o##oo#o#o####.......",
    ".....######ooooo##########oo#######.......",
    ".....###ooooooo#############o#o#####......",
    "....####oooo#o##########.####ooo####......",
    "....###oooo########.###...####ooo####.....",
    "...###oooo#######..........#####o####.....",
    "..####ooo######.............#####o####....",
    ".####o#######................##########...",
    ".##########....................########...",
    "..########......................######....",
    "...####..........................####.....",
    "....##............................##......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 25, 1, 1);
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
    const k=(frame+37)%72;
    const tip=Math.min(1,k/14,(72-k)/20);
    rotate(sack,36,57,-.5*tip,0,-Math.round(7*tip));
    for(let i=0;i<2;i++){
      const age=k-10-i*11;
      if(age<0||age>49)continue;
      const r=Math.min(1,age/21,(49-age)/12);
      const x=Math.round(57+(51-36*i)*r);
      const y=Math.round(57+34*Math.min(1,2*r)-9*Math.abs(Math.sin(2*Math.PI*r)));
      spin(spike,0,0,r*Math.PI*2,x,y);
    }
    return canvas;
  };
})();
return caltrop_mono;
},
function(){
const chocolate_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bar = { x: 9, y: 10, rows: [
    ".....########################......########################...................................",
    "...############################..############################.................................",
    "..############################################################................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####...............................",
    ".###o###o###o###o#o#o#o#o###o#######o###o###o#o#o#o#o#o#o######...............................",
    "###ooooooooooooooooooooooo#o#o###ooooooooooooooooooooooo#o#o####..............................",
    "####o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########..............................",
    "###o#ooo#################o#o#o###ooo#oo################o#o#o####..............................",
    "####o#o#####################o#####o#o###################o#######..............................",
    "###oooo##ooooooooooooo#o###o#o###oooo##ooooooooooooo#o###o#o####..............................",
    "####o#o###########################o#o###########################..............................",
    "###o#oo##o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####..............................",
    "####o#o#####################o#####o#o###################o#######..............................",
    "###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####..............................",
    "####o#############################o#############################..............................",
    "###o#o###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####..............................",
    "####o#######################o#####o#o###################o#######..............................",
    "###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####..............................",
    "####o#############################o#############################..............................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o####..............................",
    "####o#######################o#######o###########################..............................",
    "###o#o#o###o###o###o###o###o#o###o#o###o###o###o###o###o###o####..............................",
    "################################################################..............................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    "################################################################..............................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####..............................",
    ".##############################################################..########################.....",
    ".##########################################################################################...",
    "..##########################################################################################..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###############o#o#o#o#o#####################o#o#o#o#o#####################o#o#o#o#o########.",
    "###o#ooo#ooo#ooo#ooo#ooo#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###oooooo################o#o#o###oooooo################o#o#o###oooooo################o#o#o####",
    "####o#o###########################o#o###########################o#o###########################",
    "###o#oo##ooooooooooooo#o###o#o###ooo###ooooooooooooo#o###o#o###o#oo##ooooooooooooo#o###o#o####",
    "####o#o#####################o#####o#o###################o#######o#o#####################o#####",
    "###oooo##o#o#o#o#o#o#o#o###o#o###oooo##o#o#o#o#o#o#o#o###o#o###oooo##o#o#o#o#o#o#o#o###o#o####",
    "####o#o###########################o#o###########################o#o###########################",
    "###o#o###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o###o#o####",
    "####o#######################o#####o#o###################o#######o#######################o#####",
    "###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####",
    "####o#############################o#############################o#############################",
    "###o#o###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o###o#o####",
    "####o#######################o#####o#o###################o#######o#######################o#####",
    "###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "##############################################################################################",
    "###o#o###o###o###o###o###o###o###o#o#o###o###o###o###o###o#o###o#o###o###o###o###o###o###o####",
    "##############################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o######",
    "##############################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############################################################################################.",
    ".############################################################################################.",
    "..##########################################################################################..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###o###o###o###o#o#o#o#o###o#######o###o###o#o#o#o#o#o#o#######o###o###o###o#o#o#o#o###o####.",
    "###ooooooooooooooooooooooo#o#o###ooooooooooooooooooooooo#o#o###ooooooooooooooooooooooo#o#o####",
    "####o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########",
    "###o#ooo#################o#o#o###ooo#oo################o#o#o###o#ooo#################o#o#o####",
    "####o#o#####################o#####o#o###################o#######o#o#####################o#####",
    "###oooo##ooooooooooooo#o###o#o###oooo##ooooooooooooo#o###o#o###oooo##ooooooooooooo#o###o#o####",
    "####o#o###########################o#o###########################o#o###########################",
    "###o#oo##o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###o#oo##o#o#o#o#o#o#o#o###o#o####",
    "####o#o#####################o#####o#o###################o#######o#o#####################o#####",
    "###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####",
    "####o#############################o#############################o#############################",
    "###o#o###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o###o#o####",
    "####o#######################o#####o#o###################o#######o#######################o#####",
    "###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####",
    "####o#############################o#############################o#############################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#######################o#######o###########################o#######################o#####",
    "###o#o#o###o###o###o###o###o#o###o#o###o###o###o###o###o###o###o#o#o###o###o###o###o###o#o####",
    "##############################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o######",
    "##############################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############################################################################################.",
    ".############################################################################################.",
    "..##########################################################################################..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###############o#o#o#o#o#####################o#o#o#o#o#####################o#o#o#o#o########.",
    "###o#ooo#ooo#ooo#ooo#ooo#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###oooooo################o#o#o###oooooo################o#o#o###oooooo################o#o#o####",
    "####o#o###########################o#o###########################o#o###########################",
    "###o#oo##ooooooooooooo#o###o#o###ooo###ooooooooooooo#o###o#o###o#oo##ooooooooooooo#o###o#o####",
    "####o#o#####################o#####o#o###################o#######o#o#####################o#####",
    "###oooo##o#o#o#o#o#o#o#o###o#o###oooo##o#o#o#o#o#o#o#o###o#o###oooo##o#o#o#o#o#o#o#o###o#o####",
    "####o#o###########################o#o###########################o#o###########################",
    "###o#o###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o###o#o####",
    "####o#######################o#####o#o###################o#######o#######################o#####",
    "###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o####",
    "####o#############################o#############################o#############################",
    "###o#o###o#o#o#o#o#o#o#o###o#o###ooo###o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o###o#o####",
    "####o#######################o#####o#o###################o#######o#######################o#####",
    "###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "##############################################################################################",
    "###o#o###o###o###o###o###o###o###o#o#o###o###o###o###o###o#o###o#o###o###o###o###o###o###o####",
    "##############################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o######",
    "##############################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############################################################################################.",
    ".############################################################################################.",
    "..##########################################################################################..",
    "...############################..############################..############################...",
    ".....########################......########################......########################....."
  ] };

  const piece = { x: 69, y: 10, rows: [
    ".....########################.....",
    "...############################...",
    "..##############################..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###o###o###o###o#o#o#o#o###o####.",
    "###ooooooooooooooooooooooo#o#o####",
    "####o#o#o#o#o#o#o#o#o#o###########",
    "###o#ooo#################o#o#o####",
    "####o#o#####################o#####",
    "###oooo##ooooooooooooo#o###o#o####",
    "####o#o###########################",
    "###o#oo##o#o#o#o#o#o#o#o###o#o####",
    "####o#o#####################o#####",
    "###ooo###o#o#o#o#o#o#o#o###o#o####",
    "####o#############################",
    "###o#o###o#o#o#o#o#o#o#o###o#o####",
    "####o#######################o#####",
    "###ooo###o#o#o#o#o#o#o#o###o#o####",
    "####o#############################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#######################o#####",
    "###o#o#o###o###o###o###o###o#o####",
    "##################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o######",
    "##################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".################################.",
    ".################################.",
    "..##############################..",
    "...############################...",
    ".....########################....."
  ] };

  const wrap = { x: 0, y: 45, rows: [
    ".............................................................................................................#...",
    "............................................................................................................###..",
    "...........................................................................................................#####.",
    "..........................................................................................................#######",
    ".........................................................................................................###o####",
    "........................................................................................................###oo####",
    ".......................................................................................................###ooo####",
    "...##....................................#............................................................###o#o#####",
    "..####..................................###..........................................................###oooo#####",
    ".######................................#####........................................................###ooo#o#####",
    "#########............................########......................................................###ooooo######",
    ".#########..........................#####o####....................................................###o#o#o#######",
    "..##oo######.......................####oooo####..................................................###ooooooo#o####",
    "...#oo#o#####.....................#####ooo#o###.................................................###ooo#ooo##o###.",
    "...#ooooo#####...................####ooooo#oo###...........................##..................###ooooooooo#o###.",
    "...####o#o######................#####o#o#o#######.........................#####...............###o#o#o#o#o######.",
    "...##ooooooo#####.............#####oooooooo#o#o###.......................########............###ooooooooooo#o###.",
    "...####ooo#oo######..........######ooo#ooo#o#o#####.....................############........###ooo#ooo#ooo#oo###.",
    "...#o#ooooooooo#####........####oooooooooooo#oo####....................####ooo########.....###ooooooooooo##oo###.",
    "...####o#o#o#o#o#####......####o#o#o#o#o#o#o###o####..................#####o#o#o#########.###o#o#o#o#o#o###o####.",
    "...#oo##ooooooooo######...####oooooooooooooooo##o####.................###ooooooooo##########ooooooooooooo##oo###.",
    "...#oo#o#o#ooo#ooo######.####o#ooo#ooo#ooo#ooo###o####...............###oo#ooo#ooo#oo######ooo#ooo#ooo#ooo#o####.",
    "...#ooo#o#oooooooooo########ooooooooooooooooooo#o#o###..............###ooo#oooooooooooo###ooooooooooooooo##o####.",
    "...##o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###............####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    "...#oooo##ooooooooooooo###oooooooooooooooooooooo##o#o###..........####o#o#ooooooooooooooooooooooooooooooo##o####.",
    "...#oo#o#o#ooo#ooo##########oo#ooo#ooo#ooo#ooo#oo##o#o##.........####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########.",
    "...#oooo##########################ooooooooooooooo###o#o##........###o#o##ooooooooooooooo#ooooooooo##############.",
    "...####################################o#o#o#o#o#o#o###o##......###o#####o#o#o#o#o#o#o###o#o#o##################.",
    "..############o#o#ooo#ooo#o#o#o##########ooooooooo##o#o####....###ooo##oooooooooooooo#o#ooo###########o#########.",
    ".########o###o###o#o#o#o#o#o#o#o#o#o########oo#ooo###o#o####..###o#o###ooo#ooo#ooo#ooo#o########################.",
    "####o#o#o#o#o#o#ooooooooooooooooo#o#o#o#######oooooo##o#o###.####oo#o#ooooooooooooooo#########o#o#o#o#o#o#######.",
    "#######o###o###o#o#o#o#o#o#o#o#o#o#o###o#########o#o###o###########o#o#o#o#o#o#o#o#############################..",
    "####o#o#ooooooooooooooooooooooooooooooooo#o#o#####ooo#o#o#o####oo#o##ooooooooo##########o#o###o###o###o########..",
    "#####o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o######oo#o#o#o###o#o##oo#ooo###########o#o#######################..",
    "####o#o#ooooooo#ooooooooo#o#o#o#o#o#ooooooooooo#o#######o#o#ooo#o##ooo##########o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "#######o###o###o#o#o#o#o###o###o###o###o#o#o#o#o###########o###o###############o###o###o#######################..",
    "####o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#ooooooooo#o#####o#o###########o#o#o#o#o#o#o#o#o#o###o###o###o########..",
    "#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###############o#o#o#o#o#o#o#o#o#o#o#######################..",
    "####o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "#######o###o###o#o#o#o#o###o###o###o###o###o###o######ooo######o###o###o###o###o###o###o#######################..",
    "####o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########..",
    "#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#######################..",
    "####o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "#######o###o###o#o#o#o#o###o###o###o###o###o######ooooooooooo######o###o###o###o###o###o#######################..",
    "####o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o####oooooo#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########..",
    "#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#######################..",
    "####o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o####oooooo#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "#######o###o###o#o#o#o#o###o###o###o###o######oooooo#o#o#o#oooooo######o###o###o###o###o#######################..",
    "####o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o####oooooo#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o###o###o###o#######...",
    "#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o######################...",
    "####o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#####ooooo#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".######o###o###o#o#o#o#o###o###o###o###o#####ooooo#o#o#o#o#oooooo######o###o###o###o###o######################...",
    ".###o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#####ooooo#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######...",
    ".####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o######################...",
    ".###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#####ooooo#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".######o###o###o#o#o#o#o###o###o###o###o###o#####ooooo#oooooo######o###o###o###o###o###o######################...",
    ".###o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######...",
    ".####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o######################...",
    ".###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".######o###o###o#o#o#o#o###o###o###o###o###o###o#####oooo######o###o###o###o###o###o###o######################...",
    ".###o#################################################oo######################################################...",
    ".#############################################################################################################...",
    ".###o#oooooooooooooooooooooooooooooooooooooooooooooo######oooooooooooooooooooooooooooooooooooooooooooooo######...",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    ".###o#oooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooo######...",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...",
    ".###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    ".#############################################################################################################...",
    ".###o#########################################################################################################...",
    ".####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################...",
    ".###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".######o###o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######################...",
    ".#############################################################################################################...",
    "..###########################################################################################################....",
    "...#########################################################################################################.....",
    "....#######################################################################################################......"
  ] };

  const crumble = { x: -4, y: -3, rows: [
    "...##...",
    "..#o##..",
    ".#o#o##.",
    "#o#o#o##",
    ".#o#o#o#",
    "..#o#o#.",
    "...#o#..",
    "....#..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 25, 1, 1);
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
    const k=(frame+20)%60;
    const pop=Math.max(0,Math.min(1,(k-9)/5,(48-k)/12));
    paint(bar);
    paint(wrap);
    rotate(piece,85,25,pop*.46,Math.round(14*pop),-Math.round(14*pop+5*Math.sin(pop*Math.PI)));
    if(k>=10&&k<23){
      const h=k-10;
      for(let i=0;i<4;i++)paint(crumble,74+Math.round(h*(i-1)*1.6),Math.round(29-18*Math.sin(h/4)+i*2));
    }
    return canvas;
  };
})();
return chocolate_mono;
},
function(){
const monowheel_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tyre = { x: -3, y: 1, rows: [
    ".......................................................############...#....................................................",
    "................................................####..##############.######................................................",
    ".............................................##################################............................................",
    ".........................................#########################################.........................................",
    "........................................#################o###o###o#################........................................",
    "....................................#..###################o#o#o#o######################....................................",
    "...................................########o#o#ooo#o###o#o#o#o#o#o#####ooo#o#o#o#########..................................",
    ".................................###########o#o#o#########o#############o#o#o#############.................................",
    "...............................##########o#o#o###o#######o#o#########o#o#o###oo######o######...............................",
    ".............................###############o#############o#o###########o#####################.............................",
    "...........................########o#o#####o#o#############o###########o#o###o#o#####o#o#######............................",
    "..........................##########o#######o#o#############o###########o#o###########o#########...........................",
    ".........................########oo##o#######o#o###########o#o###########o###########o###o#######..........................",
    "........................########o#############o#o###########o#o#########o#o#########o#o###o########........................",
    ".......................####o#o#o#o#o###########o#o###########o###########o###########o#o#o#ooo######.......................",
    "......................########o#o###############o#o#########o#o#########o#o#########o#o###############.....................",
    ".....................########o#o#o###############o###########o#o#########o###########o#######o#########....................",
    "....................############o#o###############o###########o###########o#########o#o#################...................",
    "..................#####o#o#######o#o#####################################o#o#########o###########o#o#####..................",
    ".................#######o#########o#o#o#############o#o#o####o####o#o#o###o#########o#o###########o######..................",
    "................#####o#o#o###########o#o#########ooo#ooo#o##ooo##ooo#ooo#o###########o###########o#o#o####.................",
    "...............#######o###############o#o#####o#o#o#o#o#o##ooooo##o#o#o#o#o#o#######o#o#########o#o#o######................",
    "...............####ooo#o###############o###ooo#ooo#ooo#ooo##ooo##o#ooo#ooo#ooo#o###o#o###########o#o#o#o####...............",
    "..............######o#####################o#o#o#o#o#o#o#o####o####o#o#o#o#o#o#o#o###o###########o#####o######..............",
    ".............####o#o#o###################ooo#ooo#ooo#ooo#oo######ooo#ooo#ooo#ooo#oo############o#o###o#o#o####.............",
    ".............#######o#o#o#############o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#########o#o##############............",
    "............#######o#o#o#o#o#########o#ooo#ooo#ooo#######################o#ooo#ooo#ooo#########o#######o########...........",
    "...........#############o#o#o#o#####o#o#o#o#o#o#############################o#o#o#o#o#o#######o#o################..........",
    "..........###############o#o#o#o##oo#ooo#ooo#################.################oo#ooo#ooo#####o#o#################..........",
    ".........###################o#o###o#o#o#o#o##########.................##########o#o#o#o#o#####o###################.........",
    ".........####o#o####################oo#oo#########.......................##########ooo#######o#o#########o#ooo####.........",
    "........######o##################o####o#########...........................#########o####o####o###########o#o######........",
    "........#####o##################ooo##oo######.................................#######o##ooo##############o#o#o#####........",
    ".......#####o##################ooooo########...................................########ooooo############o#o###o#####.......",
    "......#####ooo#o############oo##ooo#######.......................................#######ooo##o#########o#o#o#o#o####.......",
    "......######################o####o#######.........................................#######o####o#########o############......",
    ".....####o#o#o#o#o#o#o#####o#oo#########...........................................##########ooo#######o#####o#o#o####.....",
    ".....#######o#o#o#o#o#o###o#o#o#o#####...............................................#####o#o#o#o#####o##############......",
    ".....######o#o#o#o#o#o#o#o#ooo#oo####.................................................#####ooo#ooo###o#o#######o#####......",
    ".....#################o###o#o#o######.................................................######o#o#o###o#o###############.....",
    "....#########o###########ooo#oo#####...................................................######ooo#oo##o#################....",
    "...#####################o#o#o######.....................................................######o#o#o#####################...",
    "...####o#o#############ooo#ooo####.......................................................####o#ooo#o###########o#o#o####...",
    "...###################o#o#o#o#####.......................................................#####o#o#o#o###########o#o#####...",
    "..#######o############oo#ooo#####.........................................................####oo#ooo###########o#ooo####...",
    "..####################o#o#o#####...........................................................#####o#o#o#########o#o########..",
    "..###o#o#o###########o#ooo#o####...........................................................####ooo#ooo#######o#o#o#o#o###..",
    "..################o###o#o#o#####...........................................................#####o#o#o#######o#o##########..",
    ".####o#o#o#o#o#o#o#o#ooo#oo####.............................................................#####ooo#o#####o#o###o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o####.............................................................####o#o#o#o###o#o#######o#####.",
    ".####o#o#o#o#o#o####oo#ooo####...............................................................####o#ooo###o#o#######o#o####.",
    ".#######o#o#########o#o#o#####...............................................................#####o#o#o###################.",
    "#####o###o#########o#ooo#o####...............................................................####ooo#ooo#################..",
    ".###################o#o#o####.................................................................####o#o#o##################..",
    "..#################ooo#oo####.................................................................#####ooo#o##################.",
    ".###################o#o#o####.................................................................####o#o#o####################",
    "#####o#############o#ooo#####.................................................................####oo#ooo#############o#####",
    "####################o#o#o####.................................................................####o#o#o###########o########",
    "###o#o#o################o####.................................................................###################o#o#o#####",
    "################o####o#######.................................................................#######o########o#o#o########",
    "#####o#######o#o#o##ooo######.................................................................######ooo####o#o#o#o###o#####",
    "############o#o#o##ooooo####...................................................................####ooooo##o#o#o############",
    "###o#o#o#o#o#o#o####ooo######.................................................................######ooo##o#o#o#####o#o#####",
    "########o#o#o########o#######.................................................................#######o####o################",
    "#####o#o#o###################.................................................................####o##################o#####",
    "########o###########o#o#o####.................................................................####o#o#o####################",
    "###o#o#o###########ooo#oo####.................................................................#####ooo#o###########o#o#####",
    "####################o#o#o####.................................................................####o#o#o###################.",
    ".##################o#ooo#####.................................................................####oo#ooo#################..",
    "..##################o#o#o####.................................................................####o#o#o###################.",
    "..#####o###########ooo#ooo####...............................................................####o#ooo#o#########o#o#o#####",
    ".###################o#o#o#####...............................................................#####o#o#o#########o#o#######.",
    ".####o#########o#o###ooo#o####...............................................................####ooo#oo####o#o#o#o#o#o####.",
    ".#####o#######o#o###o#o#o#o####.............................................................####o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o###o#o#####o#ooo#####.............................................................####oo#ooo#o#o#o#o#o#o#o#o####.",
    "..##########o#o#######o#o#o#####...........................................................#####o#o#o###o################..",
    "..###o#o#o#o#o#######ooo#ooo####...........................................................####o#ooo#o###########o#o#o###..",
    "..########o#o#########o#o#o#####...........................................................#####o#o#o####################..",
    "...####ooo#o###########ooo#oo####.........................................................#####ooo#oo############o#o#####..",
    "...#####o#o###########o#o#o#o#####.......................................................#####o#o#o#o###################...",
    "...######o#############o#ooo#o####.......................................................####ooo#ooo#############o######...",
    "...#####################o#o#o######.....................................................######o#o#o#####################...",
    "....#################o##oo#ooo######...................................................#####oo#ooo###########o#########....",
    ".....###############o#o###o#o#o######.................................................######o#o#o###o#################.....",
    "......#############o#o###ooo#ooo#####.................................................####oo#ooo#o#o#o#o#o#o#o########.....",
    "......##############o#####o#o#o#o#####...............................................#####o#o#o#o###o#o#o#o#o#o#######.....",
    ".....####o#o#o#####o#######ooo##########...........................................#########oo#o#####o#o#o#o#o#o#o####.....",
    "......############o#########o####o#######.........................................#######o####o######################......",
    ".......######o###o#o#########o##ooo#######.......................................#######ooo##oo##############oo######......",
    ".......#####o###o#o############ooooo########...................................########ooooo##################o#####.......",
    "........###o#o#o#o##############ooo##o#######.................................######oo##ooo################o#o#o###........",
    "........######o#o###########o####o####o#########...........................#########o####o##################o######........",
    ".........####ooo#o#########o#o#######ooo##########.......................#########oo#oo######################o####.........",
    ".........###################o#####o#o#o#o#o##########.................##########o#o#o#o#o###o#o###################.........",
    "..........#####o###########o#o#####ooo#ooo#oo################.#################ooo#ooo#oo##o#o#o#o###############..........",
    "..........################o#o#######o#o#o#o#o#o#############################o#o#o#o#o#o#####o#o#o#o#############...........",
    "...........################o#########ooo#ooo#ooo#o#######################ooo#ooo#ooo#o#########o#o#o#o#########............",
    "............##############o#o#########o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#############o#o#o#######.............",
    ".............####o#o#o###o#o############oo#ooo#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#################o#o#o#o####.............",
    "..............######o#####o###########o###o#o#o#o#o#o#o#o####o####o#o#o#o#o#o#o#o#####################o######..............",
    "...............######o###o###########o#o###o#ooo#ooo#ooo#o##ooo##ooo#ooo#ooo#ooo###o#################oo#####...............",
    "................######o#o#o#########o#o#######o#o#o#o#o#o##ooooo##o#o#o#o#o#o#####o#o###############o#######...............",
    ".................####o#o#o#o#########o###########o#ooo#ooo##ooo##o#ooo#ooo#########o#o###########o#o#o#####................",
    "..................######o###########o#o#########o###o#o#o####o####o#o#o#############o#o#o#########o#######.................",
    "..................#######o###########o#########o#o#####################################o#o#######o#######..................",
    "...................#################o#o#########o###########o###########o###############o#o############....................",
    "....................#########o#o#####o###########o#########o#o###########o###############o#o#o########.....................",
    ".....................###############o#o#########o#o#########o#o#########o#o###############o#o########......................",
    ".......................######ooo#o###o###########o###########o###########o#o#############o#o#o######.......................",
    "........................########o###o#o#########o#o#########o#o###########o#o#############o########........................",
    "..........................#####o#o#o#o#o#########o###########o#o###########o#o#######o#ooo#o######.........................",
    "...........................#########o###########o#o###########o#############o#o#######o##########..........................",
    "............................#########o#######o###o#o###########o#############o#o#####o##########...........................",
    ".............................#####################o###########o#o#############o###############.............................",
    "...............................######o#####ooo#o#o#o#o#######o#o#o#####o#o#o#o#o#o##########...............................",
    ".................................#############o#o#o#############o#########o#o#o###########.................................",
    "..................................###########o###oo######o###o###o#######oo##o##########...................................",
    "....................................######################o#o#o#o###################..#....................................",
    "........................................###########o#####o#o#o#o#o#################........................................",
    ".........................................#########################################.........................................",
    "............................................##################################.............................................",
    "................................................######.##############..####................................................",
    "....................................................#...############......................................................."
  ] };

  const seat = { x: 18, y: 30, rows: [
    "................####...........................................................",
    "..............#########........................................................",
    "............############.......................................................",
    "...........##############......................................................",
    "..........#####o###o######.....................................................",
    ".........#####o#o#o#o#o####.......................##############...............",
    "........#####o###o###o######...................####################............",
    ".......#####o#o#o#o#o#o#o####.................######################...........",
    "......#####o###o###o###o######...............########################..........",
    ".....###o#o#o#ooooo#o#o#o#o###...............########################..........",
    ".....####o###o#ooo###o###o#####..............########################..........",
    ".....#####o#o#ooooo#o#o#o#o####.............##########################.........",
    "......#####o###o#ooo###o###o####.............##########################........",
    "......####o#o#ooooooo#o#o#o#####.............###########################.......",
    "......#######o#ooo#o#o###o######.............###########################.......",
    "......####o#o#ooooooo#o#o###o####.............######################o###.......",
    ".......####o###o#ooo#######o#####..............##################o#o#o###......",
    ".......###o#o#o#oooo##o#o#o#o#####................###########ooooooooo###......",
    ".......######o##oo#ooo###o###o####.......................######o#o#o####.......",
    ".......#####o#o#ooooooo#o#o#o#o###.......................####oo#ooo#o###.......",
    "........###o###o#ooo#o#o###o#######.....................#####o#o#o#o####.......",
    "........####o#o#ooooooo#o#o###o####.....................###oooooooo####........",
    "........#####o###o#ooo#######o#####....................####o#o#o#o####.........",
    "........####o#o#o#oooo##o#o#o#o#####...................###o#ooo#oo####.........",
    ".........######o##oo#ooo###o###o####..................#####o#o#o#o###..........",
    ".........###o#o#o#ooooo#o#o#o#o#o####................####oooooooo####..........",
    ".........####o###o#ooo#o#o###o###########################o#o#o#o####...........",
    "..........####o#o#ooooooo#o#o###o#######################ooo#ooo####............",
    "..........#####o###o#ooo#######o#######################o#o#o#o#####............",
    "..........####o#o#oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooo######...........",
    "..........#######o##oo#ooo###o###o###o###o###o###o#####o#o#o#o#######..........",
    "..........####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o###o#####.........",
    "...........####o###o#ooo###o###o###o###o###o###o#####o#o#o#o###o#######........",
    "...........###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###oooooooo####o#o#####.......",
    "...........######o###o#ooo###o###o###o###o###o#####o#o#o#o#######o######.......",
    "...........#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#####ooo#ooo###o#o#o#o####......",
    "............###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#####o###o#####......",
    "............####o#o#o#ooooooooooooooooooooooooo###oooooooo##o#o#o#o#o####......",
    "............#####o###o#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#####o###o###o####.....",
    "............####o#o#o#oooooooooooooooooooooooo##ooo#ooo#####o#o#o#o#o#####.....",
    ".............######o###o#ooo#ooo#ooo#ooo#ooo#####o#o#o#####o###o###o######.....",
    ".............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo###o#o#o#o#o#o#####.....",
    ".............####o###o###o###o###o###o###o#####o#o#o#o###o###o###o###o####.....",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#oo##o#o#o#o#o#o#o#####.....",
    "..............#####o###o###o###o###o###########o#o#o#######o###o###o#####......",
    "..............####o#o#o#o#o#o#o#o#o#######o######oooo###o#o#o#o#o#o#o####......",
    "...............######o###o###o###o#####o#o#o#o#####o#####o###o###o######.......",
    "................####o#o#o#o#o#o#o####ooooooooooo######o#o#o#o#o#o#o####........",
    ".................######o###o###o#####ooo#o#o#ooo#######o###o###o######.........",
    "..................######o#o#o#o#o##oooo#######oooo####o#o#o#o#o#o####..........",
    ".......####........######o###o#####o#o#########o#o###o###o###o######...........",
    "....###############..#####o#o#o###ooo####o######ooo###o#o#o#o#o####............",
    "...###############################oo####ooo######oo###############.............",
    "..#####oo#o#######################ooo##ooooo####ooo##############..............",
    ".####o#o#o#o#o#o#o###############o#o####ooo######o#o############...............",
    ".###o#o#o#o#o#o#o#o#o#o#o#########ooo####o######ooo############................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#############oo###.........................",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo###########ooo##########..................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#########o#o##################...........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#######oooo##o###################.......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#ooo#####o#o#o#o###############....",
    "..#####oo#ooo#ooo#ooo#ooo#ooo#ooo####ooooooooooo###oo#ooo#ooo#ooo#oo########...",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####..",
    "....##############o#o#o#o#o#o#o#o#o#######o#######o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".......##################o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...........#####################o#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "..................#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".........................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "................................#######################o#o#o#o#o#o#o#o#o#o####.",
    ".......................................#####################o#ooo#ooo#ooo#####.",
    "...............................................######################o#o#####..",
    "......................................................######################...",
    "............................................................###############....",
    "....................................................................####......."
  ] };

  const guard = { x: 2, y: -3, rows: [
    ".................................................###################.......................................................",
    ".............................................############################..................................................",
    ".........................................###################################...............................................",
    "......................................###############o###o###o#################............................................",
    "....................................############o#o#o#o#o#o#o#o#o#o#o#o##########..........................................",
    ".................................##########o###o###o###o###o###o###o###o############.......................................",
    "...............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......................................",
    ".............................########o###o###o###o###o###o###o###o###o###o###o#########....................................",
    "............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................................",
    "..........................#########o###o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o######.................................",
    ".........................#####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#######...............................",
    ".......................######o###o###o###o#o#o#ooooooooooooooooooo#o#o#o#o###o###o###o#######..............................",
    "......................######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####.............................",
    ".....................######o###o###o###ooooooooooooooooooooooooooooo###o#o#o#o#o###o###o#######............................",
    "...................#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#ooo#o#o#o#ooooooooo#o#o#o#o#####...........................",
    "..................#######o###o###oooooooooo##o###o###o###o###o###o###o###o###o#o#o#o#o###o#######..........................",
    ".................#####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#####.........................",
    "................#######o###o###oooooo##o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#######........................",
    "...............#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#####.......................",
    "..............#######o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#######......................",
    ".............#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#####.....................",
    "............#######o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#######....................",
    "...........#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####...................",
    "...........######o###o#o#o###o###o###o###o###o###o#######################o###o###o###o###o#o#o###o######...................",
    "..........####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#ooooo#o#o####..................",
    ".........######o###o#o#o###o###o###o###o###o###################################o###o###o###o#o#o###o######.................",
    "........####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o############...............############o#o#o#o#o#o#o#ooo#o#o#o###.................",
    "........#####o###o#o#o###o###o###o###o##########........................#########o###o###o###o#o#o###o#####................",
    ".......#####o#o#o#ooo#o#o#o#o#o#o#o#o########..............................#########o#o#o#o#o#o#ooo#o#o#####...............",
    ".......####o###o#o#o###o###o###o###########...................................#########o###o###o#o#o###o####...............",
    "......####o#o#o#ooo#o#o#o#o#o#o#o#######........................................######o#o#o#o#o#ooooo#o#o####..............",
    ".....####o###o#o#o###o###o###o########............................................#######o###o###o#o#o###o####.............",
    ".....#####o#o#ooooo#o#o#o#o#o#o#####...............................................#####o#o#o#o#o#ooooo#o#####.............",
    ".....######o###o###o###o###o#######..................................................######o###o###o#o#o#######............",
    "....####o#o#ooooo#o#o#o#o#o######.....................................................######o#o#o#o#ooo#o#o####............",
    "....#####o###o#o#o###o###o######........................................................#####o###o###o#o#o#####............",
    "...#####o#o#ooo#o#o#o#o#o#####...........................................................#####o#o#o#ooooo#######...........",
    "...####o###o#o#o###o###o#####.............................................................#####o###o##############.........",
    "..####o#o#o#o#o#o#o#o#o#####...............................................................###o#o#o#################.......",
    "..#######o###o###o###o#####.................................................................#########o######o########......",
    "..####o#o#o#o#o#o#o#o####...................................................................########o###ooooooooo#####.....",
    ".######o###o###o###o####.....................................................................######o###ooooooooooo#####....",
    ".#####o#o#o#o#o#o#o####......................................................................###o#o###ooooooooooooo#####...",
    ".####o###o###o###o#####.....................................................................#####o###ooooooooooooooo#####..",
    ".###o#o#o#o#o#o#o#####......................................................................####oo##ooooooooo#ooooooo####..",
    "#######o###o###o#####......................................................................####o#o##oooooooo#oooooooo#####.",
    "####o#o#o#o#o#o#####.......................................................................###ooo###ooooooo#ooooooooo#####.",
    "#####o###o###o#####........................................................................####o#o##oooooo#oooooooooo#####.",
    "####o#o#o#o#o#o####........................................................................###o#o##oooooo#oooooooooooo####.",
    ".##########o######........................................................................###o#o#o##oooo#oooooooooooo##o###",
    "..###############..........................................................................###ooo###ooo#ooooooooooooo#####.",
    "...#############...........................................................................####o#o##ooooooooooooooooo#####.",
    "......#########............................................................................###o#oo##ooooooooooooooooo#####.",
    "...........###.............................................................................####o#o###ooooooooooooooo######.",
    "............................................................................................###oo#o###ooooooooooooo######..",
    "............................................................................................#####o#o###ooooooooooo#######..",
    ".............................................................................................###ooo#o###ooooooooo###o###...",
    "..............................................................................................#####o#o######o##########....",
    "...............................................................................................####oo#oo##############.....",
    "................................................................................................#####o#o#o#o#o#o#####......",
    ".................................................................................................#########o#########.......",
    "...................................................................................................###############.........",
    ".....................................................................................................###########...........",
    "..........................................................................................................#................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 21, 1, 1);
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
    const t=frame%48,a=t*Math.PI/24;
    spin(tyre,58,62,a);
    rotate(seat,60,82,.1*Math.sin(2*a),0,Math.round(2*Math.sin(3*a)));
    paint(guard);
    if(t%24<5)glint(113,39,6);
    return canvas;
  };
})();
return monowheel_mono;
},
function(){
const strawberryplant_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const leaves = { x: -7, y: -4, rows: [
    "...........................................................#..................................................................",
    "..........................................................###.................................................................",
    ".........................................................#####................................................................",
    "........................................................#######...............................................................",
    ".......................................................#########..............................................................",
    "......................................................#####o#####.............................................................",
    "......................................................#####oo#####............................................................",
    ".....................................................####ooooo#####...........................................................",
    "...................................................#######o#o#######..........................................................",
    "..................................................#####o#ooooo#o#####.........................................................",
    "................................................########o#ooo###o######.......................................................",
    "...............................................######o#o#ooooo#o#o#o####......................................................",
    "..............................................##########o#o#o############.....................................................",
    ".............................................####o#o#o#o#ooooo#o#o#o#o####....................................................",
    "............................................####o###o#o#o#ooo###o###o######...................................................",
    "...........................................####o#o#o#o#o#ooooo#o#o#o#o#o####..................................................",
    "..........................................##########o#o#o#o#o################.................................................",
    "..........................................#####o#o#o#o#o#ooooo#o#o#o#o#o#o####................................................",
    "..........................................####ooo#o#o#o#o#ooo###o###o##oo#####................................................",
    ".......................................########ooo#o#o#o#ooooo#o#o#o#ooo#o######..............................................",
    "......................................##########ooo#o#o#o#o#o########oo##########.............................................",
    ".................................#...##########o#ooo#o#o#ooooo#o#o#ooo#o#o########...##.......................................",
    "................................###.##########o#o#ooo#o#o#ooo###o#ooo###o###o######.####......................................",
    "...............................##########o#o#o#o#o#ooo#o#ooooo#o#ooo#o#o#o#o#o###########.....................................",
    "..........................###.################o#o#o#ooo#o#o#o###oo########################...########.........................",
    ".....................####################o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#######o####.#########################..........",
    "...............#############################o#o#o#o#o#o#ooooooo#o###o###o###o#######o###################################......",
    "..........#######################o#o#####o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#o#####################################...",
    ".......#####################################ooo#o#o#o#o#o#ooo############oo#################################################..",
    ".....##############o#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#ooooo#o#o#o#o#ooo#o#o#o#####o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "...#########o###o###o###o##oo###o###o#####o#o#ooo#o#o#o#o#ooo###o###o#ooo###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o###o#####",
    "..#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#######o#o#ooo#o#o#o#ooooo#o#o#o#ooo#o#o#o#o#o###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o###.",
    ".###########################o#############o#o#o#o#ooo#o#o#o#o######oo###############o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#ooo#o#ooooo#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#####.",
    "####o#ooo###o###o###o###o###oo##o#######o#o#o#o#o#o#ooo#o#ooo###ooo#o###o###o###o###o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo###o###..",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#ooooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o####..",
    ".#####o#o#o#o################o############o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o############...",
    ".####o#ooooooooo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#####o#o#ooo#o#o#o#o#o#ooooooo#o#o#o#o#####...",
    "..######o#ooo#ooo###o###o###o#o#o#######o#ooo#o#o#o#o#o#o#ooo###o###o###o##oo###o###o#o#o#o#o#o#o#o#o#ooo#ooo###o###o#####....",
    "...####o#o#o#ooooooooo#o#o#o#ooo#o#o###o#o#ooo#o#o#o#o#o#ooooo#o#o#o#o#o#ooo#o#o###o#o#o#ooo#o#o#ooooooooo#o#o#o#o#o#o###.....",
    "...#######o#o#o#o#o#o#o#######o#############ooo#o#o#o#o#o#o#o###########oo##########o#o#ooo#o#o#o#o#o#o#################......",
    "....#####o#o#o#o#ooooooooo#o#ooo#o#o###o#o#o#o#ooo#o#o#o#ooooo#o#o#o#ooo#o#o#o#o###o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o###.......",
    "....####o###o#o#o#o#o#ooo#ooo##oo###o###o###o#o#ooo#o#o#o#ooo###o###ooo#o###o#####o#o#o#ooooo#ooo###o###o###o###o######.......",
    ".....####o#o#o#o#o#o#o#ooooooo#o#o#o#o###o#o#o#o#ooo#o#o#ooooo#o#o#ooo#o#o#o#o###o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o####........",
    "......########o#o#o#o#o#o#o#o#ooo#############o#o#o#ooo#o#o#o####oo###############o#o#o#o#o#o########################.........",
    ".......####o#o#o#o#o#o#o#o#ooooooooo#o#####o#o#o#o#o#ooo#ooooo#ooo#o#o#o#o#o####oo#ooooooooo#o#o#o#o#o#o#o#o#o#o####..........",
    ".......#####o#o#o#o#o#o#o#o#o#ooo#ooo#######o###o#o#o#ooo#ooo#ooo###o###o#######o#ooo#ooo#ooo###o###o###o###o######...........",
    "........#####o#o#o#o#o#o#o#ooo#o#ooooooo###o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o###ooooooooo#o#ooo#o#o#o#o#o#o#o#o####............",
    ".........#######o#o#o#o#o#ooo#o#o#o#o#o#o#########o#o#o#o#ooo#################ooo#o##########oo##################.............",
    ".........####o#o#o#o#o#o#ooo#o#o#o#o#ooooo###o#o#o#o#o#o#ooooo#o#o#o#o#o#o###ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#####.............",
    "..........######o#o#o#ooo#o#o#o#o#o#o#ooo#o#####o###o#o#o#ooo###o###o#######o#ooooo#o###o###o###ooo#o###o#######..............",
    "...........####o#o#o#ooo#####o########oo#ooo###o#o#o#o#o#ooooo#o#o#o#o####oooo#o#ooo#o#o#o#o#o#o#o#ooo#o#o#####...............",
    "...........#######o#oo##################o#o#o#########o#o#o#o#############o#########oo##############ooo#######................",
    "............#####ooo#############oooo####o#o#o#####o#o#o#ooooo#o#o#o####oo#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#####.................",
    ".............#####o#####oooooooooooooo####o#o#o#####o###o#ooo###o#######oo##o###o###o##oo###o###o###o###o###..................",
    "..............########oooooooooooooooooo###o#ooo#######o#o#o#o#o#######o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#####...................",
    "...............######ooooooooooooooooooo####ooo#o#########################oo##############oo##############....................",
    "................####ooooooooooooooooooooo###oo#o#o#o###############o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#####.....................",
    "...............####oooooooooooooooooooooo###o#o#o#o#o###########o###o###o###ooo#o###o###o###ooo#o###o###......................",
    "...............####ooooooooooooooooooooooo###o#o#o#o#o#o#########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####.....................",
    "...............###oooooooooooooooooooooooo###################.#################oo########################.....................",
    "..............####oooooooooooooooooooooooo################.....####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####.....................",
    "..............####ooooooooooooooooooooooo#####oooooo#####.......####o###o###o###o##oo###o###o###########......................",
    "..........########ooooooooooooooooooooo####ooooooooooo####.......######o#o#o#o#o#o#ooo#o#o#o#o#o#######.......................",
    "........##########oooooooooooooooooooo###oooooooooooooo####.......###################oo###############........................",
    "......###############oooooooooooooooo###oooooooooooooooo####.......######o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".....##################ooooooooo#ooo###oooooooooooooooooo####........#######o###o###o###o###o#######..........................",
    "....#####oooooooooo#####oooooooo#oo###oooooooooooooooooooo###.........#######o#o#o#o#o#o#o#o#o#####...........................",
    "...####oooooooooooooo####ooooooo#oo##ooooooooooooooooooooo####..........##########################............................",
    "...###ooooooooooooooooo####ooooo#o###ooooooooooooooooooooo####............#######################.............................",
    "..####ooooooooooooooooooo###ooo#####ooooooooooooooooooooooo###..............###################...............................",
    "..###ooooooooooooooooooooo###oo####oooooooooooooooooooooooo###.................##############.................................",
    ".####oooooooooooooooooooooo##########oooooooooooooooooooooo####....................#######....................................",
    ".####ooooooooooooooooooooo#############ooooooooooooooooooooo####..............................................................",
    "..###oooooooooooooooooooo###o#o#o#o#o###ooooooooooooooooooooo###..............................................................",
    "..###ooooooooooooooooooo###ooo#ooo#ooo###oooooooooooooooooooo####.............................................................",
    ".####oooooooooooooooooo###o#o#o#o#o#o#o###ooooooooooooooooooo####.............................................................",
    "####ooooooooooooo##oooo##o#####o#o#o#o#o##ooooo#ooooooooooooo####.............................................................",
    "####oooooooooooooo###o##o#####o#o#o#o#o#o######oooooooooooooo####.............................................................",
    "###ooooooooooooooooo####oo##oo#ooo#oo##oo####oooooooooooooooo####.............................................................",
    "###ooooooooooooooooooo##o#o#o#o#o#o#####o#######ooooooooooooo###..............................................................",
    "###ooooooooooooooooooo###o#o#o#o#o#o##############oooooooooo####..............................................................",
    "###oooooooooooooooooo###o#o#o#o#o#o#o###o###ooo#####ooooooo####...............................................................",
    "###ooooooooooooooooooo##oo#ooo#ooo#ooo#oo##oooooo#####oooo####................................................................",
    "####oooooooooooooooooo##o#o#o#o#o#o#o#o#o##oooooooo####oo####.................................................................",
    "####oooooooooooooooooo###o#o#o#o#o#o#o#o###oooooooooo#######..................................................................",
    ".####ooooooooooooooooo##o#o#o#o#o#o#o#o#o##ooooooooooo#####...................................................................",
    "..###oooooooooooooooooo##o#o###o#o#ooo#o##ooooooooooooo###....................................................................",
    "..####ooooooooooooooooo###o#o#####o#o#o###ooooooooooooo####...................................................................",
    "...####ooooooooooooooooo###o#o#o#o#o#o###ooooooooooooooo####..................................................................",
    "....#####ooooooooooooo######o#o#o#o#o###oooooooooooooooo####..................................................................",
    ".....#######ooooooo######o######o#######ooooooooooooooooo###..................................................................",
    "......##################o##o###########o#oooooooooooooooo####.................................................................",
    "........#############ooo##oooooo#oooo##o#oooooooooooooooo####.................................................................",
    "........####ooooooooooo##oooooooooooo##o##ooooooooooooooo####.................................................................",
    "........###ooooooooooo#oooooooooooooo##oo#ooooooooooooooo####.................................................................",
    "........###oooooooooooooooooooooooooo##oooooooooooooooooo####.................................................................",
    ".......####oooooooooooooooooooooooooo##oooooooooooooooooo####.................................................................",
    ".......####oooooooooooooooooooooooooo##oooooooooooooooooo###..................................................................",
    ".......####oooooooooooooooooooooooooo##ooooooooooooooooo####..................................................................",
    ".......####ooooooooooooooooooooooooo###ooooooooooooooooo####..................................................................",
    "........###ooooooooooooooooooooooooo###oooooooooooooooo####...................................................................",
    "........####oooooooooooooooooooooooo##oooooooooooooooo####....................................................................",
    "........####ooooooooooooooooooooooo###oooooooooooooo#####.....................................................................",
    ".........####oooooooooooooooooooooo###oooooooooooo######......................................................................",
    "..........####oooooooooooooooooooo###ooooooooooooo#####.......................................................................",
    "...........#######oooooooooooooooo####ooooooooooo####.........................................................................",
    "............######ooooooooooooooo#######oooooooo####..........................................................................",
    ".............#######ooooooooooo############ooo#####...........................................................................",
    "................#####ooooooooo#####...############............................................................................",
    "..................######oo########.....##########.............................................................................",
    "...................#############.........######...............................................................................",
    "....................###########...............................................................................................",
    "......................#######................................................................................................."
  ] };

  const fruit = { x: -34, y: -2, rows: [
    "........................................................##...........",
    "............##......................##...............######..........",
    "...........#####...................####...........##########.........",
    "..........########................######.......##############........",
    ".........###########.............#########..################.........",
    ".........#############..........####o###############o#o####..........",
    "..........#############...################################...........",
    "..........####o#o#################o#o#o#o#####o#o#o#o#####...........",
    "..........###############################################............",
    "...........###o#o#o#o########+####o#o#o#o#o#o#o#o#o#####.............",
    "...........################################################..........",
    "............####o#o#o#o#o#######o#o#o#o#o#o#o#o#o##############......",
    "..........#############################oooo#####################.....",
    ".........#######o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o##########....",
    ".......#####################ooooo####o############################...",
    ".....#########o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o######....",
    "...######################oo###########o##########################....",
    "..########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o########+###....",
    ".#####################oo##############o####################+++####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#####o#o#o#o#o####+o++####..",
    ".######################################o###################+++++###..",
    "..##################o#o#o###########o#o#o##+o#########o#o###o+o+####.",
    ".####o+o+o+###################+++##########++o++#############++++####",
    ".###o+o+o+o+ooooo+o########+o+o+o+####o###o+o+o+o+o+########o+++o####",
    "####+o+o+o+ooooo+o+o#####++o+++o+++#######+o+++o++#o++++###++++++####",
    "####o+ooo+ooooooo+ooo##oo+o+o+o+o+o+#####+o+o+o+ooooo+o+o+o+o+o+o+###",
    "####+o+o+ooooo+o+o#ooo#o+o+++o+++o+++###+o+++o++#ooo#o++++++++++++###",
    "###+o+o+ooooo+o+o+#ooo#+o+o+o+o+o+o+o+#+o+o+o+o+#ooo#+++o+++o+++o+###",
    "####+o+o+ooo+o+o+o#ooo#o+++o+++o+++o+++o+++o+++o#ooo#+++++++++++++###",
    "####o+ooooooo+ooo+#ooo#oo+o+o+o+o+o#o+o+o+o+o+o+#ooo#+o+o+o+o+o+o+###",
    "####+o+ooooo+o+o+o#####o+o+++o+++ooooo+++o+++o++#####o++++++++++++###",
    "####o+o+ooo+o+o+o+o###o+o+o+o+o+o#ooo#o+o+o+o+o+o###o+++o+++o+++o+###",
    "####+o+ooooo+o+o+o+o#o+o+++o+++o+#ooo#+o+++o+++o++#o++++++++++++++###",
    ".###o+ooooooo+ooo+ooo+ooo+o+o+o+o#ooo#o+o+o+o+o+o+o+o+o+o+o+o+o+o+###",
    ".###+o+ooooo+o+o+o+o+o+o+o+++o+++#ooo#+++o+++o+++o+++o+#++++++++++###",
    ".####+o+ooo+o+o+o+o+o+o+o+o+o+o+o#####o+o+o+o+o+o+o+o+ooo+++o+++o####",
    ".####o+o+o+o+o#o+o+o+o+o+++o+++o++###++o+++o+++o+++o+#ooo#+++++++####",
    "..###+ooo+ooooooo+ooo+ooo+o+o+o+o+o#o+o+o+o+o+o+o+o+o#ooo#o+o+o+o####",
    "..####+o+o+o#ooo#o+o+o+o+o+#+o+++o+++o+++o+++o+++o+++#ooo#+++++++###.",
    "..####o+o+o+#ooo#+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o#ooo#++o+++o###.",
    "...###+o+o+o#ooo#o+o+o+o+#ooo#+o+++o+++o+++#+++o+++o+#####++++++####.",
    "...####oo+oo#ooo#+ooo+ooo#ooo#o+o+o+o+o+o+ooo+o+o+o+o+###+o+o+o+####.",
    "....###o+o+o#####o+o+o+o+#ooo#+++o+++o+++#ooo#+++o+++o+#++++++++###..",
    "....####o+o+o###o+o+o+o+o#ooo#o+o+o+o+o+o#ooo#o+o+o+o+++o+++o++####..",
    ".....###+++o++#o+++o+++o+#####+o+++o+++o+#ooo#+o+++o+++++++++++###...",
    ".....####+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o#ooo#o+o+o+o+o+o+o+o+####...",
    "......###o+++o+++o+++o+++o+#+o+++o+++o+++#####+++o+++o++++++++####...",
    "......####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+o+o+o+o+++o+++o####....",
    ".......###+o+++o+++o+++o+++o+++o+++o+++o+++#+++o+++o+++++++++###.....",
    ".......####+o+o+o+o+o+o+#+o+o+o+o+o+o+o+o+o+o+#+o+o+o+o+o+o+####.....",
    "........####+o+++o+++o+ooo+++o+++o+++o+++o+++ooo+o+++o++++++###......",
    "........####o+o+o+o+o+#ooo#+o+o+o+o+o+o+o+o+#ooo#+o+o+++o++####......",
    ".........####++o+++o++#ooo#o+++o+++o+++o+++o#ooo#++o++++++####.......",
    "..........####o+o+o+o+#ooo#+o+o+o+o+o+o+o+o+#ooo#+o+o+o+o+###........",
    "...........###+++o+++o#ooo#++o+++o++#o+++o++#ooo#o+++o+++###.........",
    "............###+o+o+o+#####+o+o+o+ooooo+o+o+#####+o+o+++####.........",
    "............####+++o+++###+o+++o++#ooo#o+++o+###+++o+++####..........",
    ".............####+o+o+o+#+o+o+o+o+#ooo#+o+o+o+#+o+o+o+####...........",
    "..............####++++++++++++++++#ooo#+++++++++++++++###............",
    "...............####+o+++o+++o+++o+#ooo#+o+++o+++o+++o###.............",
    "................###+++++++++++++++#####+++++++++++++###..............",
    ".................###o+o+o+o+o+o+o+o###o+o+o+o+o+o+o###...............",
    "..................####++++++++++++++#++++++++++++####................",
    "...................####+o+++o+++o+++o+++o+++o+++####.................",
    "....................####+++++++++++++++++++++++####..................",
    ".....................####+o+o+o+o+o+o+o+o+o+o#####...................",
    "......................#####+++++++++++++++++#####....................",
    ".......................#####o+++o+++o+++o+######.....................",
    ".........................######+++++++++#######......................",
    "..........................###################........................",
    "...........................################..........................",
    ".............................############............................",
    "................................#######.............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 21, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+47)%84;
    const ripe=Math.min(1,k/47,(84-k)/17),rise=Math.round(13*ripe);
    paint(leaves);
    for(let r of [3,1])for(let i=0;i<=31;i++){
      const y=Math.round(48-10*Math.sin(i*Math.PI/31)+rise*i/31);
      for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)dot(50+i+u,y+v,r===3?'#':'o');
    }
    const w=Math.round(35+32*ripe),h=Math.round(37+34*ripe);
    for(let j=0;j<h;j++){
      const row=fruit.rows[Math.floor(j*fruit.rows.length/h)];
      for(let i=0;i<w;i++){
        const c=row[Math.floor(i*row.length/w)];
        const green=j/h<2-2*ripe;
        dot(80+i-Math.floor(w/2),37+rise+j,green&&c==='+'&&(i-j)%3?'o':c);
      }
    }
    return canvas;
  };
})();
return strawberryplant_mono;
},
function(){
const toolbox_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lid = { x: -1, y: 12, rows: [
    ".......................................#############################################.......................................",
    "....................................###################################################....................................",
    "...................................#####################################################...................................",
    "..................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................",
    ".................................########oooooooooooooooooooooooooooooooooooooooo#########.................................",
    ".................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................................",
    ".................................#########################################################.................................",
    "................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###................................",
    "................................###########################################################................................",
    "................................###o#o#o###########################################o#o#o###................................",
    "................................###########################################################................................",
    "................................###o#o###############################################o#o###................................",
    "................................###########.....................................###########................................",
    "................................###o#o#####.....................................#####o#o###................................",
    "................................###########.....................................###########................................",
    "................................###o#o#####.....................................#####o#o###................................",
    "................................###########.....................................###########................................",
    "................................###o#o#####.....................................#####o#o###................................",
    "................................###########.....................................###########................................",
    ".........##########################o#o###############################################o#o##########################.........",
    ".......#############################################################################################################.......",
    ".....#################################################################################################################.....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".###o#o#o#o#####################################################################################################o#o#o#o###.",
    ".####o#o###########################################################################################################o#o####.",
    "####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "###o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o###",
    "####o###o#o#o#################################################################################################o#o#o########",
    "###o#o##oooo###################################################################################################oooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o###o####",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    "####o###o#o#####################################################################################################o#o########",
    "###o#o##ooo#####################################################################################################ooo##o#o###",
    ".###o###o#o#####################################################################################################o#o###o###.",
    ".####o##ooo#####################################################################################################ooo##o####.",
    "..######o#o#####################################################################################################o#o######..",
    "..######ooo#####################################################################################################ooo######..",
    "...#######o#####################################################################################################o#######...",
    "....#####oo#####################################################################################################oo#####....",
    ".....#################################################################################################################.....",
    ".......#############################################################################################################.......",
    ".........#########################################################################################################.........",
    "...........#####################################################################################################...........",
    ".............#################################################################################################............."
  ] };

  const tools = { x: 0, y: 0, rows: [
    "................................................######..................................................#.............",
    ".............................................############...........................................#########.........",
    "...........................................################.......................................#############.......",
    "........................................#####################....................................#######o#######......",
    "......................................#########o#o#o#o#########.................................#################.....",
    "....................................########o#ooooooo#ooo#######...............................###o#o#o#o#o#o#o###....",
    ".................................##########o#o#ooooo#o#o#o#o#####.............................###o###o###o###o#####...",
    "...............................#########ooo#ooooooooooo#ooo#o#####...........................###o#o#o#o#o#o#o#o#o###..",
    "............................#########o#o#ooooooooooo#o#o#o#o#o#####.........................########################..",
    "..........................#########oo#ooooooooooooooo#ooo#ooo#oo####........................####o#ooo#o#o#o#o#o#o####.",
    "........................#########o#o#ooooooooooooo#o#o#o#o#o#o#o#####......................######o#ooo###o###o###o###.",
    ".....................#########o#ooooooooooooooo#ooo#ooo#ooo#ooo#oo####.....................###o#ooooooo#o#o#o#o#o####.",
    "...................########o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####...................#######o#o#o###############.",
    ".................#########ooo#ooooooooooooooo#ooo#o#o#o#o#ooo#ooo#o####...................####o#ooooo#o#o#o#o#o#o#o###",
    "..............#########o#o#ooooooooooooo#o#o#o#o#############o#o#o#o####.................####o#ooo#o#o###o###o###o####",
    "............########ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o###.................###o#ooooooo#o#o#o#o#o#o####.",
    ".........##########o#ooooooooooooooo#o#o#o#o###############o#o#o#o#o#####...............#######o#o###################.",
    ".......#########o#ooooooooooooooo#ooo#ooo#o#o#o#o#o###########ooo#ooo####..............###o#ooooooo#o#o#o#o#o#o#o####.",
    ".....########o#o#ooooooooooooo#o#o#o#o#############################o#o###..............######o#ooo###o###o###o###o###.",
    "...#########ooo#ooooooooooooooo#ooo#o#o#o#o#o#o#######..#################.............####o#ooooo#o#o#o#o#o#o#o#o###..",
    "..#######o#o#o#ooooooooooo#o#o#o#o##################........############..............#######o#o####################..",
    ".#####ooo#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#######.............########...............####ooooooo#o#o#o#o#o#o#o####...",
    "###o#o#o#o#o#o#o#ooo#o#o#o#o#o##################...................###...............####o#ooo#o#o###o###o###o#####...",
    "####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o########.....................................####o#ooooo#o#o#o#o#o#o#o#o###....",
    ".####o###o#o#o#o#o#o#o#o###################o####....................................#####o#o#o####################....",
    ".#########ooo#ooo#ooo#o#o#o#o#o#o#o#####o#o#o###...................................###o#ooooooo#o#o#o#o#o#o#o####.....",
    ".####o#####o#o#o#o#o#####################o###o###..................................#####oo#ooo###o###o###o######......",
    "..###oo###o#ooo#ooo#o#o#o#o#o#o#o#####o#o#o#o####.................................####o#ooooo#o#o#o#o#o#o#o#o###......",
    "..#####o###o#o#####################ooo#o###o#####.................................#####o#o#o###################.......",
    "...###oo####o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#o###...............................###o#ooooooo#o#o#o#o#o#o#o####.......",
    "...####o###########################oooo##o###o####...............................####o#ooo###o###o###o###o####........",
    "....####oo####o#o#o#o#o#o#########o#ooo#o#o#o#o####.............................####o#ooooo#o#o#o#o#o#o#o#o###........",
    "....###o#o###################..####ooooo###o###o###.............................#####o#o#o###################.........",
    "....####o#####o#o#o#o######.....####ooooo#o#o#o####........................##..###o#ooooooo#o#o#o#o#o#o#o####.........",
    ".....####o###############.......#####ooo#o###o######....................#########o##oo#ooo###o###o###o######..........",
    ".....####oo#####o#######.........###ooooo#o#o#o#o###...................###########ooooooo#o#o#o#o#o#o#o#o###..........",
    "......###o#o###o#o####...........#####ooo##o###o#####.................#####o#######o#o#o###################...........",
    "......####oo####o#####...........###o#ooo#o#o#o#o####.................####ooo#o#####ooo#o#o#o#o#o#o#o#o###............",
    "......#####o#####o####............###o#ooo###o###o###.................###o#o#o#o#####o###o###o###o###o####............",
    ".......###o#oo##oo####............####ooooo#o#o#o#o###...............###ooo#ooo#ooo#####o#o#o#o#o#o#o#o###............",
    ".......####o#o#o#####..............####ooooo###o######................###o#o#o#o#o#o#####################.............",
    "........###oo#######...............###o#ooo#o#o#o#o####...............####ooo#ooo#ooo#######o#o#o#o#o####.............",
    "........###########................#####ooo##o###o#####...............#####o#o#o#o#o#o#o#####o###o######..............",
    ".........#########..................####ooooo#o#o#o####................#####ooo#ooo#ooo#oo######o#o####...............",
    "..........######....................###o#ooo###o###o####................#########o#o#o#o#o#o###########...............",
    "...........##........................###ooooo#o#o#o#o###.................###########o#ooo#ooo#########................",
    ".....................................####ooooo###o###o###.................#############o#o#o#o#o######................",
    "......................................####ooo#o#o#o#o####.................####o#o#o#####ooo#ooo#oo####................",
    "......................................#####ooo#o###o#####.................###############o#o#o#o#o####................",
    "......................................####ooooo#o#o#o#o###...............#####o###o###o#####o#ooo#o###................",
    ".......................................#####ooo##o###o####................###################o#o#o#o###...............",
    ".......................................###o#ooo#o#o#o#o####...............####o#o#o#o#o#o#o###o#ooo###................",
    "........................................###ooooo###o###o###...............#####################o#o####................",
    "........................................####ooooo#o#o#o####................#######o###o###o####oo#####................",
    "........................................#####ooo#o###o######................#########################.................",
    ".........................................###o#ooo#o#o#o#o###................########o#o#o#o#########..................",
    ".........................................#####ooo##o###o####................###o#################.....................",
    "..........................................####ooo#o#o#o#o####..............####oooo############.......................",
    "..........................................###o#ooo###o###o###..............####ooo#o##########........................",
    "..........................................####ooooo#o#o#o#o###............####ooooooo########.........................",
    "...........................................####ooo#o###o######...........####o#o#o#o######............................",
    "...........................................###o#ooo#o#o#o#o###...........###oooooooo####..............................",
    "...........................................#####ooo##o###o#####.........#####ooo#o#####...............................",
    "............................................####ooooo#o#o#o####.........###oooooooo###................................",
    "............................................###o#ooo###o###o####.......####o#o#o#o####................................",
    ".............................................###ooooo#o#o#o#o###.......###oooooooo###.................................",
    ".............................................####ooooo###o###o###.....#####ooo#o#####.................................",
    ".............................................###o#ooo#o#o#o#o####.....###oooooooo###..................................",
    "..............................................#####ooo#o###o#####....####o#o#o#o####..................................",
    "..............................................####ooooo#o#o#o#o###...###oooooooo###...................................",
    "...............................................####oooo##o###o####..#####ooo#o#####...................................",
    "...............................................###o#ooo#o#o#o#o####.###oooooooo###....................................",
    "...............................................####ooooo###o###o#######ooo#o#o####....................................",
    "................................................####ooooo#o#o#o#######ooooooo####.....................................",
    "................................................#####ooo#o###o#########ooo#o####......................................",
    ".................................................###ooooo#o#o#o#o####ooooooo####......................................",
    ".................................................#####ooo##o###o#####ooo#o#o###.......................................",
    ".................................................###o#ooo#o#o#o#o###ooooooo####.......................................",
    "..................................................###o#ooo###o#####o#ooo#o####........................................",
    "..................................................####ooooo#o#o#o##ooooooo####........................................",
    "...................................................####ooooo###o###ooo#o#o###.........................................",
    "...................................................###o#ooo#o#o###ooooooo####.........................................",
    "...................................................#####ooo##o###o#o#o#o####..........................................",
    "....................................................####ooooo#o##ooooooo####..........................................",
    "....................................................###o#ooo#####ooo#o#o###...........................................",
    ".....................................................###o#o#o###ooooooo####...........................................",
    ".....................................................####o###o###o#o#o####............................................",
    ".....................................................###o#o#o#o##ooooo####............................................",
    "......................................................#####o#######o#####.............................................",
    "......................................................####o#o#o#########..............................................",
    ".......................................................######o###o######..............................................",
    ".......................................................###o#o#o#o#o#o###..............................................",
    "........................................................###o###o###o###...............................................",
    "........................................................####o#o#o#o####...............................................",
    ".........................................................#############................................................",
    "..........................................................###########.................................................",
    "............................................................#######...................................................",
    "...............................................................#......................................................"
  ] };

  const chest = { x: -1, y: 61, rows: [
    ".....................##############.....................................................##############.....................",
    "...................##################.................................................##################...................",
    "..................####################...............................................####################..................",
    "........##############o#o#o#o#o#o#o#####################################################o#o#o#o#o#o#o##############........",
    "......###############o#o#o#o#o#o#o#o###################################################o#o#o#o#o#o#o#o###############......",
    "....################o#################################################################################o################....",
    "...#####################################################################################################################...",
    "..##########o###o#####o#################o###o###o###########################o###o###o###############o#######o###o########..",
    "..#####o#o#o#o#o#o####o##########o#####o#o#o#o#o#########################o#o#o#o#o#o#####o##########o####o#o#o#o#o#o#####..",
    ".#######oooooooooo####o##########o####ooooooooooo########################oooooooooooo####o##########o####oooooooooo#######.",
    ".######ooooooooooo####oooooooooooo####ooooooooooo########################oooooooooooo####oooooooooooo####ooooooooooo######.",
    "########oooooooooo####ooo#ooo#ooo#####ooooooooooo#######o#o#o#o#o#o######oooooooooooo#####ooo#ooo#ooo####ooooooooo##o######",
    "###o###o#o#o#o#o#o####oooooooooooo#####o#o#o#o#o#########################o#o#o#o#o#o#####oooooooooooo####o#o#o#o#o#o###o###",
    "######o#o#o#o#o#o#####o#ooo#ooo#oo####o#o#o#o#o#o#########################o#o#o#o#o#o####oo#ooo#ooo#o#####o#o#o#o#o#o######",
    "###o###o#o#o#o#o#o####oooooooooooo#####o#o#o#o#o#########################o#o#o#o#o#o#####oooooooooooo####o#o#o#o#o#o###o###",
    "########o###o###o#####ooo#ooo#ooo#######o###o###o#######################o###o###o###o#####ooo#ooo#ooo#######o###o###o######",
    "###o###o#o#o#o#o#o####oooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooooooo####o#o#o#o#o#o###o###",
    "######o#o#o#o#o#o#####o#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#o#####o#o#o#o#o#o######",
    "###o###o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o###o###",
    "########o###o###o###o###################o###o###o###o###o###o###o###o###o###o###o###o#################o#####o###o###o######",
    "###o###o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o###o###",
    "######o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o######",
    "###o###o#o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#oo##o#o#o#o#o#o###o###",
    "########o###o###o###o#############o#####o###o###o###o###o###o###o###o###o###o###o###o###o#############o#####o###o###o######",
    "###o###o#o#o#o#o#o#################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################o#o#o#o#o#o###o###",
    "######o#o#o#o#o#o###o#############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############o###o#o#o#o#o#o######",
    "###o###o#o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#oo##o#o#o#o#o#o###o###",
    "########o###o###o###o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#####o###o###o######",
    "###o###o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o###o###",
    "######o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o######",
    "###o###o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o###o###",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o######",
    "###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######",
    "###o#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####o###",
    "########o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o########",
    "###o#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####o###",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######",
    "###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o######",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###",
    "##################################################################################################################o########",
    "###o###############################################################################################################o###o###",
    "###########################################################################################################################",
    "###o#o###############################################################################################################o#o###",
    "###########################################################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#########################################################################################################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#######################################################################################################################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    "......###############################################################################################################......",
    "........###########################################################################################################........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+29)%60;
    const open=Math.max(0,Math.min(1,(k-5)/9,(55-k)/11));
    const rise=Math.max(0,Math.min(1,(k-12)/11,(46-k)/9));
    paint(lid,0,Math.round(16*(1-open)));
    if(rise>0){
      const shift=Math.round(62*(1-rise));
      paint(tools,0,0,(x,y,c)=>{if(y+shift<74)dot(x,y+shift,c);});
    }
    paint(chest);
    if(k>=23&&k<32)glint(15+5*(k-23),23-Math.round((k-23)*1.7),6);
    return canvas;
  };
})();
return toolbox_mono;
},
function(){
const aimreticle_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const corner = { x: -3, y: -3, rows: [
    "............##############################...",
    "...........################################..",
    "..........##################################.",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "........###oooooooooooooooooooooooooooooo####",
    ".......###o#ooooooooooooooooooooooooooo#o####",
    "......###ooooooooooooooooooooooooooooooo#####",
    ".....###o#ooooooooooooooooooooooooooooo#o####",
    "....###ooooo#ooooooooooooooooooooooooo#oo####",
    "...###o#oo######o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..###oooo###o###oooooooooooooooooooo#oooo####",
    ".###o#ooo##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooo##ooooo##ooooooooooooooooo#oooooo####",
    "####ooooo##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oooooo###o###oo#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooo####################################",
    "###ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####ooooo#o#o#o##############################",
    "###ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooo#o#o#o#############################.",
    "###ooooooooooooo#o#o#######################..",
    "####ooooo#o#o#o###########################...",
    "###ooooooooooooo#o#o###......................",
    "####ooooo#o#o#o########......................",
    "###ooooooooooooo#o#o###......................",
    "####ooooo#o#o#o########......................",
    "###ooooooooooooo#o#o###......................",
    "####ooooo#o#o#o########......................",
    "###ooooooooooooo#o#o###......................",
    "####ooooo#o#o#o########......................",
    "###ooooooooooo#o#o#o###......................",
    "####ooooo#o#o#o########......................",
    "###ooooooooo##oo#o#o###......................",
    "####ooooo#o###o########......................",
    "###ooooooo##oooo#o#o###......................",
    "####ooooo###o#o########......................",
    "###ooooo##oooooo#o#o###......................",
    "####oooo##o#o#o########......................",
    "###oooo#oooooooo#o#o###......................",
    "####oo#oo#o#o#o########......................",
    "###oo#oooooooooo#o#o###......................",
    "######o#o#o#o#o########......................",
    "#################o#####......................",
    ".#####################.......................",
    "..###################........................",
    "...#################........................."
  ] };

  const cross = { x: 18, y: 18, rows: [
    "..........................................#..........................................",
    "......................................#########......................................",
    ".....................................###########.....................................",
    "....................................######o######....................................",
    "...................................####o#o#o#o####...................................",
    "..................................####ooo#ooo#o####..................................",
    "..................................###o#o#o#o#o#o###..................................",
    "..................................####o#o#o#o#o####..................................",
    "..................................###o#o#o#o#o#o###..................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".........###########################o#ooo#ooo#ooo###########################.........",
    ".....################################ooooo#o#o#o################################.....",
    "....################################o#ooo#o#o#o#o################################....",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#######ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    ".####o#o#oooooooooooooooooooooooo####o####o####o####oooooooooooooooooooooooo#o#o####.",
    ".###o#o#ooooooooooooooooooooooooo###o###ooooo###o###ooooooooooooooooooooooooo#o#o###.",
    ".####o#o#oooooooooooooooooooooooo######ooooooo######oooooooooooooooooooooooo#o#o####.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o##ooooooo##o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##ooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###ooooo###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####o####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....################################o#ooo#ooo#ooo################################....",
    ".....################################ooooo#o#o#o################################.....",
    ".........###########################o#ooo#o#o#o#o###########################.........",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#ooo#ooo###.................................",
    ".................................####ooooo#o#o#o####.................................",
    ".................................###o#ooo#o#o#o#o###.................................",
    "..................................###o#o#o#o#o#o###..................................",
    "..................................####ooo#ooo#oo###..................................",
    "..................................###o#o#o#o#o#o###..................................",
    "..................................####o#o#o#o#o####..................................",
    "...................................####o#o#o#o####...................................",
    "....................................######o######....................................",
    ".....................................###########.....................................",
    "......................................#########......................................",
    "..........................................#.........................................."
  ] };

  const lock = { x: 27, y: 27, rows: [
    ".........................#################.........................",
    "......................#######################......................",
    "....................###########################....................",
    "..................###############################..................",
    "................###########o#o#o#o#o#o#o###########................",
    "...............#####################################...............",
    ".............########o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    "............##########o###o#o#o#o#o#o#o#o#o###o########............",
    "...........######o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######...........",
    "..........############o#o#o#o#o###o#o#o#o#o#o############..........",
    ".........######o#o#ooo#ooo#o#o#####o#o#ooo#ooo#o#o#o######.........",
    "........######o###o#o#o###o###########o###o#o#o#o#o########........",
    ".......######o#o#ooo#o#o#o#o#########o#o#o#o#ooo#o#o#o######.......",
    "......##########o#o#############################o#o##########......",
    "......#####o#o#ooo#o#o#o########oo#########o#o#ooo#ooo#o#####......",
    ".....#####o###o#o#o###o#########o#o###########o###o#o#o#######.....",
    "....#####o#o#ooo#o#o##########oooooo###########o#ooo#o#o#o#####....",
    "....########o#o###############ooo#o#o###############o#o########....",
    "...######o#ooo#o#o##########oooooooooo###########o#ooo#o#o######...",
    "...#######o#o#o#############ooooo#o#o#o###########o###o#o#o#####...",
    "..#####o#ooo#o#o##########oooooooooooooo###########o#ooo#o#o#####..",
    "..########o#o#############ooooooo#o#o#o#o#############o#o########..",
    ".######o#o#o#o#o########oooooooooooooooooo#########o#o#ooo#o######.",
    ".#####o#o#o###o#########ooooooooo#o#o#o#o#o###########o#o#o#######.",
    ".####o#o#ooo#o########oooooooooooooooooooooo#########o#o#ooo#o####.",
    "########o#o###########ooooooooooo#o#o#o#o#o#o###########o#o########",
    "#####o#ooo#o#o######oooooooooooo##oooooooooooo#######o#ooo#o#o#####",
    "######o#o#o#########ooooooooooo#####o#o#o#o#o#o#######o###o###o####",
    "#####o#o#o#o######oooooooooooo######oooooooooooo#######o#ooo#o#####",
    "########o#########ooooooooooo#########o#o#o#o#o#o#########o########",
    "#####o#ooo######oooooooooooo####oo####oooooooooooo#####o#o#o#o#####",
    "######o#o#######ooooooooooo####oooo#####o#o#o#o#o#o#######o###o####",
    "#####o#o######oooooooooooo####oooooo####oooooooooooo#####ooo#o#####",
    "##############o#o#o#o#o#o####oooooooo###############o#####o########",
    "#####o#oo#####oooooooooooo####ooooooo####o#o#o#o#o#oo######o#o#####",
    "######o#o#######o#o#o#o#o#o####ooooo######o###o###o#######o###o####",
    "#####o#o#o######oooooooooooo####ooo####o#o#o#o#o#oo######ooo#o#####",
    "########o#########o#o#o#o#o#o####o##############o#########o########",
    "#####o#ooo#o######oooooooooooo#######o#o#o#o#o#oo######o#o#o#o#####",
    "######o#o#o#########o#o#o#o#o#o#######o###o###o#######o###o###o####",
    "#####o#o#ooo#o######oooooooooooo###o#o#o#o#o#oo######o#o#ooo#o#####",
    "########o#o###########o#o#o#o#o#o###########o###########o#o########",
    ".####o#ooo#o#o########oooooooooooo#o#o#o#o#oo########o#ooo#o#o####.",
    ".#####o#o#o###o#########o#o#o#o#o#o###o###o###########o#o#o#######.",
    ".######o#ooo#o#o########oooooooooo#o#o#o#oo########o#o#o#o#o######.",
    "..########o#o#############o#o#o#o#######o#############o#o########..",
    "..#####o#o#ooo#o##########oooooooo#o#o#oo##########o#o#ooo#o#####..",
    "...#######o#o#o#############o#o#o#o###o###########o###o#o#o#####...",
    "...######o#o#ooo#o##########oooooo#o#oo##########o#o#ooo#o######...",
    "....########o#o###############o#o###o###############o#o########....",
    "....#####o#o#o#ooo#o##########oooo#oo##########o#o#ooo#o#o#####....",
    ".....#####o###o#o#o###o#########o#o###########o###o#o#o#######.....",
    "......#####o#ooo#ooo#o#o########ooo########o#o#o#ooo#o#o#####......",
    "......##########o#o#############################o#o##########......",
    ".......######o#o#o#ooo#o#o#o###########o#o#o#o#ooo#o#o######.......",
    "........######o###o#o#o###o###########o###o#o#o#o#o########........",
    ".........######o#o#o#ooo#ooo#o#######o#o#ooo#ooo#o#o######.........",
    "..........############o#o#o#o#o#####o#o#o#o#o############..........",
    "...........######o#o#o#ooo#ooo#oo##ooo#ooo#o#o#o#o######...........",
    "............##########o###o#o#o#o#o#o#o#o#o###o########............",
    ".............########o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    "...............#####################################...............",
    "................###########o#o#o#o#o#o#o###########................",
    "..................###############################..................",
    "....................###########################....................",
    "......................#######################......................",
    ".........................#################........................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+25)%48;
    const pinch=Math.round(9*Math.max(0,Math.min(1,(k-4)/13,(46-k)/10)));
    paint(cross);
    for(let i=0;i<4;i++){
      paint(corner,0,0,(x,y,c)=>{
        x+=pinch;
        y+=pinch;
        for(let j=0;j<i;j++)[x,y]=[120-y,x];
        dot(x,y,c);
      });
    }
    if(k>=16&&k<37){
      paint(lock);
      if(k<24)glint(56,55,k<20?8:3);
    }
    return canvas;
  };
})();
return aimreticle_mono;
},
function(){
const wallet_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const back = { x: 0, y: 29, rows: [
    "...........##############################################################################################...........",
    "........####################################################################################################........",
    "......########################################################################################################......",
    ".....##########################################################################################################.....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "..####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    ".#####o#o#o###############################################################################################o#o#o####.",
    ".####o#######################################################################################################o#####.",
    ".###o#o#####################################################################################################o#o####.",
    "####################################################################################################################",
    "####o#o#######################################################################################################o#o###",
    "#####o#######################################################################################################o######",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#########################################################################################################o#o###",
    "####################################################################################################################",
    "####o#########################################################################################################o#o###",
    "#####o##############################################################################################################",
    "####o#o#######################################################################################################o#o###",
    ".##################################################################################################################.",
    ".###o#o#####################################################################################################o#o####.",
    ".####o#######################################################################################################o#####.",
    "..####o#o###################################################################################################o#o###..",
    "..################################################################################################################..",
    "...#####o#o#o###########################################################################################o#o#o####...",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "......########################################################################################################......",
    "........####################################################################################################........",
    "...........##############################################################################################..........."
  ] };

  const card = { x: 22, y: 5, rows: [
    "......#########################################################################......",
    "....#############################################################################....",
    "...###############################################################################...",
    "..#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####################################################################################",
    "#################################################################################o###",
    "#####################################################################################",
    "###o#############################################################################o###",
    "#####################################################################################",
    "#################################################################################o###",
    "#####################################################################################",
    "###o#############################################################################o###",
    "#####################################################################################",
    "#################################################################################o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###########o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#################o#o#o###",
    "####o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#####o#o#o#####o#o####",
    "#####o###o#######################o###o###o###o###o#####o#o#o#o###################o###",
    "####o#o#o#o####oooo#ooooooooo###o#o#o#o#o#o#o#o#o#o###o#ooo#oo####o#o#o#o#o#####o####",
    "###o#o#o#o#o##oo#oo##ooo#ooo#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#################o#o###",
    "####o#o#o#o###ooooo#ooooooo#####o#o#o#o#o#o#o#o#o#o##ooooooooo##o#o#o#o#o#o#o###o####",
    "#####o###o#####o#o###o#o#o###o###o###o###o###o###o###o#o#o#o#o###################o###",
    "####o#o#o#o###ooooo#ooooooo#oo##o#o#o#o#o#o#o#o#o###ooo#ooo#o###o#o#o#o#o#o#o###o####",
    "###o#o#o#o#o##oo#oo##ooo#oo##o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#################o#o###",
    "####o#o#o#o###ooooo#ooooooo#oo##o#o#o#o#o#o#o#o#o#o##ooooooooo##o#o#o#o#o#o#o###o####",
    "#####o###o#####o#o###o#o#o###o###o###o###o###o###o###o#o#o#o#o###################o###",
    "####o#o#o#o###ooooo#ooooooo#oo##o#o#o#o#o#o#o#o#o#o###o#ooo#oo####o#o#o#o#o#####o####",
    "###o#o#o#o#o###o#oo##############o#o#o#o#o#o#o#o#o#o###o#o#o#o#################o#o###",
    "####o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o###ooooooo#####o#o#o#####o#o####",
    "#####o###o###o###################o###o###o###o###o###o#####o#################o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###########o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...###############################################################################...",
    "....#############################################################################....",
    "......#########################################################################......"
  ] };

  const wallet = { x: 0, y: 48, rows: [
    "...........###################################################################################################...........",
    "........#########################################################################################################........",
    "......#############################################################################################################......",
    ".....###############################################################################################################.....",
    "....#########o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####################....",
    "...#######o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..#######o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################..",
    "..######ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########################.",
    ".#######o#o#ooooooo#####ooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#o#o#o#o#####.",
    ".######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################.",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########################",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o##########",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############o##########",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########################",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o##########",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o###o##############o##########",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o#o#o#o#o#########################",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o#######o#o###o#o#######o###o#########################",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#######oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o#o#o#o##############o##########",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo###########oo###o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o###o#######o###o###o###o###o###o###o###o###o###o###o#####o###########o#####o###o##############o##########",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############o###o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############o###o#o#o#########################",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo###########oo###o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o#####o###########o#####o###o#########################",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############o###o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o#o#o#o##############o##########",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo#######ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o###o#######o###o###o###o###o###o###o###o###o###o###o#######o#o###o#o#######o###o##############o##########",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o#o#o#o#o#########################",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o###o#########################",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o##########",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############o##########",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########################",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o##########",
    "######o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############o##########",
    "########o#o#ooooooo#####ooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#o#o#o#o######",
    "#######o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################",
    ".###o###ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.",
    ".########o#o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########################.",
    ".#####o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    "..#####################################################################################################################..",
    "..####o#o#o#####################################################################################################o#o####..",
    "...###################################################################################################################...",
    "....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######....",
    ".....###############################################################################################################.....",
    "......#############################################################################################################......",
    "........#########################################################################################################........",
    "...........###################################################################################################..........."
  ] };

  const strap = { x: 61, y: 64, rows: [
    ".............#####################################.............",
    "..........###########################################..........",
    "........###############################################........",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    ".....#####################################################.....",
    "....#####o#o############oooooooooooooooooooooooooooooo#####....",
    "...#####o#########o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####o#o####ooooooooo####ooooooooooooooooooooooooooo#o####...",
    "..##########o#o#o###o#o#o####################################..",
    "..###o#o###ooo#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".###o#####o#######o#######o#####o###o###o###o###o###o###o#####.",
    ".####o###oo####ooo#ooo####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o#####ooo#o#o#o#####o#################################.",
    "###o####oo###ooooooo#ooo###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o###o###ooooooo#o#o#o###o###o###o###o###o###o###o###o######",
    "###o###oo##ooooooooooo#ooo##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "########o###ooooooo#o#o#o###o##################################",
    "###o###oo##o#ooooooo#ooo#o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o#o#ooo#o#o#o#o#o###o#####o###o###o###o###o###o######",
    "###o###oo##ooo#ooo#ooo#ooo##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "########o###o#o#o#o#o#o#o###o##################################",
    "###o###oo##o#ooo#ooo#oo##o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o###o###o#o#o#o#o###o###o###o###o###o###o###o###o###o######",
    "###o####oo##oo#ooo#o###oo##oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".#######o#####o#o###o#o#####o#################################.",
    ".####o###oo####o###o#o####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#####o#######o#######o#####o###o###o###o###o###o###o#####.",
    "..###o#o###ooo#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..##########o#o#o###o#o#o####################################..",
    "...####o#o####ooooooooo################################o####...",
    "...#####o#########o#########################################...",
    "....#####o#o###############################################....",
    ".....#####################################################.....",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "........###############################################........",
    "..........###########################################..........",
    ".............#####################################............."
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
    const k=(frame+23)%60;
    const out=Math.max(0,Math.min(1,(k-9)/13,(45-k)/10));
    const lift=Math.max(0,Math.min(1,k/8,(51-k)/7));
    paint(back);
    paint(card,0,Math.round(46*(1-out)));
    paint(wallet);
    rotate(strap,108,82,.72*lift);
    if(k>=51&&k<56)glint(78,77,6);
    return canvas;
  };
})();
return wallet_mono;
}
]);
