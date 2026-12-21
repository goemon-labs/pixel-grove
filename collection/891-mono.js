window.pixelBatch("891-mono",[
function(){
const home_mono = (() => {
  // ホーム　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const walls = { x: 13, y: 11, rows: [
    "...............................................#...............................................",
    ".............................................#####.............................................",
    "............................................#######............................................",
    "...........................................#########...........................................",
    "..........................................###########..........................................",
    "........................................######o#o######........................................",
    ".......................................######ooo#o######.......................................",
    "......................................######o#o#o#o######......................................",
    ".....................................######ooooooooo######.....................................",
    "....................................######o#o#o#o#o#o######....................................",
    "...................................######ooo#ooo#ooo#o######...................................",
    "..................................######o#o#o#o#o#o#o#o######..................................",
    ".................................######ooooooo#ooooooooo######.................................",
    "................................######o#o#o#o#o#o#o#o#o#o######................................",
    "...............................######ooo#ooo#ooo#ooo#ooo#o######...............................",
    "..............................######o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    ".............................######ooooooo#ooo#ooo#ooooooooo######.............................",
    "............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o######............................",
    "...........................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####...........................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........................",
    "........................######oooooooo#ooo#ooo#ooo#ooo#oooooooooo######........................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................",
    "......................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######......................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....................",
    "....................######oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo######....................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...................",
    "..................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "................######oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo######................",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "..............#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..............",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "...........######ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo######...........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".........######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".......######ooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo######.......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".....######o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...######ooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo######...",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "####oooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######",
    "####oo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#####",
    "####o#o#o#o#o#o#o#o#oooooooooooooo###########################oooooooooooooo#o#o#o#o#o#o#o######",
    "####oo#ooo#ooo#ooo#ooooooooooooo###############################ooooooooooooooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#ooooooooooooo#################################ooooooooooooo#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooo#ooo#ooo#o#####",
    "####o#o#o#o#o#o#oooooooooooooo######o###o###o###o###o###o###o####oooooooooooooo#o#o#o#o#o######",
    "####oo#ooo#ooo#oooooooooooooo####o#o#o#ooo#ooo#ooo#ooo#ooo#o#o####oooooooooooooooo#ooo#ooo#####",
    "####o#o#o#o#o#ooooooooooooooo#####ooooooooooooooooooooo#o#o###o###ooooooooooooooo#o#o#o#o######",
    "#####ooo#oooooooooooooooooooo####ooooooooooooooooooooooo#ooo#o####oooooooooooooooooo#ooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#ooooooooooooooooooooo#o#o#o#####ooooooooooooooooooo#o#o######",
    "####oo#oooooooooooooooooooooo####ooooo#ooo#ooo#ooo#ooo#ooo#o#o####oooooooooooooooooooo#ooo#####",
    "####o#o#ooooooooooooooooooooo#####ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooooooo#ooo#ooo#ooo#ooo#ooo#o####oooooooooooooooooooooo#o#####",
    "####o#o#ooooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####ooooo#ooo#ooo#ooo#ooo#ooo#o#o####oooooooooooooooooooooooo#####",
    "####o#o#ooooooooooooooooooooo#####ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooooooo#ooo#ooo#ooo#ooo#ooo#o####oooooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####ooooo#ooo#ooo#ooo#ooo#ooo#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooooooo#ooo#ooo#ooo#ooo#o#o#o####oooooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o#o#o#o###o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####ooooo#ooo#ooo#ooo#ooo#o#o#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####ooo#o#o#o#o#o#o#o#o#o###o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooooooo#ooo#ooo#ooo#o#o#o#o#o####oooooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o#o###o###o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####ooooo#ooo#ooo#ooo#o#o#o#o#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####ooo#o#o#o#o#o#o#o###o###o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####oooooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#o#o#o#o#o#o#o#o###o###o###o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####o#o#o#o#o#o#o###o###o###o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#o#o#o#o#o#o###o###o###o###o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####o#o#o#o#o###o###o###o###o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooooooooooo###o#o#o#o#o###o###o###o###o###o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####o#o#o###o###o###o###o###o###o###ooooooooooooooooooo#o#o######",
    "#####oooooooooooooooooooooooo####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooo#ooo#o#####",
    "####o#o#ooooooooooooooooooooo###o#o#o###o###o###o###o###o###o#####ooooooooooooooooooo#o#o######",
    "####ooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo#####",
    "####o#o#o#ooooooooooooooooooo#####o###o###o###o###o###o###o#o#o###ooooooooooooooooo#o#o#o######",
    "#####ooo#oooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####oooooooooooooooooo#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o###o######",
    "#####oooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####ooooooooooooooooo####ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o#o#o###o#o#o#o#o#o#o#o#####o#o######",
    "#####ooo#ooo#####################o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######################ooo#o#####",
    ".#####o#o#o#####################o###o###o###o###o###o###o###o#######################o#o#o#####.",
    ".#####ooooooo####################o#o#o#o#o#o#o#ooooooooooooooo#####################oooooo#####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#######ooo#ooo#ooo#ooo#ooo#oo##################################ooo#ooo#ooo#ooo#ooo#oo######..",
    "...#########################################################################################...",
    "....#######################################################################################....",
    ".....#####################################################################################.....",
    "......###################################################################################......",
    "........###############################################################################........"
  ] };

  const roof = { x: -2, y: -2, rows: [
    "..............................................................#..............................................................",
    ".........................................................###########.........................................................",
    ".......................................................###############.......................................................",
    ".....................................................###################.....................................................",
    "....................................................#####################....................................................",
    "...................................................#######o#o#o#o#o#######...................................................",
    "..................................................#######o#o#o#o#o#########..................................................",
    ".................................................#######o#o#ooo#ooo#o#######.................................................",
    "...............................................########o#o#o#o#o#o#o##########...............................................",
    "..............................................########o#o#ooo#ooo#ooo#o########..............................................",
    ".............................................########o#o#o#o#ooo#o#o#o##########.............................................",
    "............................................######o#ooo#ooo#ooooooo#ooo#o#o######............................................",
    "...........................................########o#o#ooo#o#o#o#ooo#o#o###o######...........................................",
    "..........................................######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o######..........................................",
    ".........................................########o#ooooo#o#o#o#o#o#ooo#o#o###o######.........................................",
    "........................................######o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o######........................................",
    ".......................................########o#ooooo#o#o#o#o#o#o#o#ooo#o#o###o######.......................................",
    "......................................######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######......................................",
    ".....................................########o#ooooo#o#o#o#o#o#o#o#o#o#ooo#o#o###o######.....................................",
    "....................................######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######....................................",
    "...................................########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................................",
    "..................................######o#ooooooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o######..................................",
    "................................#########o#ooooo#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#o#o#o#######................................",
    "...............................#######o#ooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooooooo#o#o#######...............................",
    "..............................#########o#ooooooo#o#o#o#o#o#o###o###o#o#o#o#o#o#ooo#o#o#o#######..............................",
    ".............................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooooooo#o#o#######.............................",
    "............................#########o#ooooooo#o#o#o#o###o###o###o###o#o#o#o#o#o#ooo#o#o#o#######............................",
    "...........................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#o#o#######...........................",
    "..........................#########o#ooooooo#o#o#o#o###o###o###o###o###o#o#o#o#o#o#ooo#o#o#o#######..........................",
    ".........................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#o#o#######.........................",
    "........................#########o#ooooooo#o#o#o#o###o###o###o###o###o###o#o#o#o#o#o#ooo#o#o#o#######........................",
    ".......................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#######.......................",
    "......................#########o#ooooooo#o#o#o#o###o###o###o#######o###o###o#o#o#o#o#o#o#o#o#o#o#######......................",
    ".....................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#######.....................",
    "....................#########o#ooooooo#o#o#o#o###o###o###o###########o###o###o#o#o#o#o#o#o#o#o#o#o#######....................",
    "...................#######o#ooooooooooo#ooo#o#o#o#o#o#o#o###########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#######...................",
    ".................##########o#ooooooo#o#o#o#o###o###o###o###############o###o###o#o#o#o#o#o#o#o#o#o#o########.................",
    "................########o#ooooooooooo#ooo#o#o#o#o#o#o#o###############o#o#o#o###o#ooo#ooo#ooo#ooo#ooo########................",
    "...............##########o#ooooooo#o#o#o#o###o###o###o###################o###o###o#o#o#o#o#o#o#o#o#o#o########...............",
    "..............######o#o#ooooooooooo#ooo#o#o#o#o#o#o#o###################o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#o######..............",
    ".............######o###o#ooooooo#o#o#o#o###o###o###o#######################o###o###o#o#o#o#o#o#o#o#o#o#o########.............",
    "............######o#o#ooooooooooo#ooo#o#o#o#o#o#o#o##########...##########o#o#o#o#####ooo#ooo#ooo#ooo#ooo#o######............",
    "...........######o###ooooooo#o#o#o#o#o###o###o###o##########.....############o###o#####o#o#o#o#o#o#o#o#o#o########...........",
    "..........######o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o##########.......##########o#o#o#o#####ooo#ooo#ooo#ooo#ooo#o######..........",
    ".........######o#o#ooooooo#o#o#o#o#o###o###o###o##########.........############o###o#####o#o#o#o#o#o#o#o#o#o########.........",
    "........######o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o##########...........##########o#o#o#o#####ooo#ooo#ooo#ooo#ooo#o######........",
    ".......######o#o#ooooo#o#o#o#o#o#o###o###o###o##########.............############o###o#####o#o#o#o#o#o#o#o#o#o########.......",
    "......######o#o#ooooooo#ooo#ooo#o#o#o#o#ooo#o##########...............##########o#o#o#o#####ooo#ooo#ooo#ooo#ooo#o######......",
    ".....######o#o#ooooo#o#o#o#o#o#o###o###o##############.................############o###o#####o#o#o#o#o#o#o#o#o#o########.....",
    "....######o#o#ooooooo#ooo#ooo#o#o#o#o#ooo############...................############o#o#o#####ooo#ooo#ooo#ooo#ooo#o######....",
    "...######o#o#ooooo#o#o#o#o#o#o###o###o##############.....................############o###o#######o#o#o#o#o#o#o#o#o########...",
    "...#####o#o#ooooooo#ooo#ooo#o#o#o#o#ooo############.......................############o#o#o#####ooo#ooo#ooo#ooo#ooo#o#####...",
    "..#######o#o#ooo#o#o#o#o#o#o###o###o##############.........................############o###o#######o#o#o#o#o#o#o#o#o#######..",
    "..######o#ooo#ooo#ooo#ooo#o#o#o#o#ooo############...........................############o#o#o#####ooo#ooo#ooo#ooo#ooo######..",
    ".######o#o#o#o#o#o#o#o#o#o###o###o##############.............................############o###o#######o#o#o#o#o#o#o#o#o######.",
    ".#######ooo#ooo#ooo#ooo#o#o#o#o#ooo###########.................................###########o#o#o#####ooo#ooo#ooo#ooo#o#######.",
    ".######o#o#o#o#o#o#o#o#o###o###o#############...................................###########o###o#######o#o#o#o#o#o#o#o######.",
    ".#####ooo#ooo#ooo#ooo#o#o#o#o#ooo###########.....................................###########o#o#o#####ooo#ooo#ooo#ooo#o#####.",
    ".######o#o#o#o#o#o#o#o###o###o#############.......................................###########o###o#######o#o#o#o#o#o#o######.",
    "########ooo#ooo#ooo#o#o#o#o#ooo###########.........................................###########o#o#o#####o#o#ooo#ooo#o########",
    ".######o#o#o#o#o#o#o###o###o#############...........................................###########o###o#######o#o#o#o#o########.",
    ".#######o#ooo#ooo#o#o#o#o#ooo###########.............................................###########o#o#o#####o#o#####o#o#######.",
    ".########o#o#o#o#o###o###o#############...............................................###########o###o######################.",
    ".#######o#o#o#o#o#o#o#o#o#o###########.................................................###########o#o#o###########o#o#######.",
    ".##########o###o###o###o#############...................................................###########o###o#######o###o########.",
    "..########o#o#o#o#o#o#o#o###########.....................................................###########o#o#o#o#o#o#o#o########..",
    "..###########o###o#o#o#############.......................................................###########o###o###o###o#########..",
    "...###########ooooo#o#############.........................................................#############o#o#o#o###########...",
    "...##############################...........................................................###############o##############...",
    "....###########################...............................................................###########################....",
    ".....#########################.................................................................#########################.....",
    "......#######################...................................................................#######################......",
    ".......#####################.....................................................................#####################.......",
    "........###################.......................................................................###################........",
    "..........###############...........................................................................###############..........",
    "............###########...............................................................................###########............",
    ".................#.........................................................................................#................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 27, 1, 1);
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
    const t=frame%48;
    const up=pulse(t,6,12,13,19)-.32*pulse(t,17,20,21,25)+.33*pulse(t,21,25,26,31);
    paint(walls);
    paint(roof,0,-R(up*7));
    return canvas;
  };
})();
return home_mono;
},
function(){
const user_mono = (() => {
  // ユーザー　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shoulders = { x: -1, y: 55, rows: [
    "..................................................#####################....................................................",
    "..........................................####################################.............................................",
    ".....................................##############################################........................................",
    "..................................####################################################.....................................",
    "...............................##########################################################..................................",
    "............................################################################################...............................",
    "..........................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.............................",
    "........................########################################################################...........................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................",
    ".....................#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################.......................",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#########......................",
    ".................#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################....................",
    "................#########o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#########..................",
    "...............#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.................",
    "..............#######o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######................",
    ".............###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############...............",
    "............#######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o########.............",
    "...........#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############............",
    "..........#######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######............",
    "..........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...........",
    ".........######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#####..........",
    "........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.........",
    "........#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######........",
    ".......###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########........",
    "......#####o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.......",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    ".....######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    "....#####o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "...######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    "...####o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    "..#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    ".######o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    ".######o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    ".####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####",
    "####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo###############",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####",
    "##########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo###################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####",
    "####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "##########################################################################################################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###########o#############################################################################################################.",
    ".######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######.",
    "..##############o#o#o#################################################################################o#o#o##############..",
    "..#####o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#####..",
    "...###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....###################################################################################################################....",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "......###############################################################################################################......",
    ".......#############################################################################################################.......",
    ".........##########################################################################################################........",
    "...........######################################################################################################..........",
    ".............#################################################################################################............."
  ] };

  const glow = { x: 15, y: 75, rows: [
    "...................ooo..",
    "................ooooooo.",
    "...............ooooooooo",
    ".............oooooooooo.",
    "...........ooooooooooo..",
    "..........oooooooooo....",
    ".........oooooooo.......",
    "........ooooooo.........",
    ".......ooooooo..........",
    "......oooooo............",
    ".....oooooo.............",
    ".....ooooo..............",
    "....oooooo..............",
    "....ooooo...............",
    "...ooooo................",
    "...ooooo................",
    "..oooooo................",
    "..ooooo.................",
    "...ooo..................",
    "....o...................",
    "........................",
    "..o.....................",
    ".ooo....................",
    ".ooo....................",
    "ooo.....................",
    "ooo.....................",
    ".o......................"
  ] };

  const head = { x: 24, y: 0, rows: [
    "...................................###...................................",
    "...........................###################...........................",
    "........................#########################........................",
    "......................#############################......................",
    "...................###################################...................",
    "..................############o#o#o#o#o#o#o############..................",
    "................###########o#o#o#o#o#o#o#o#o#o###########................",
    "...............#########ooo#ooo#ooo#ooo#ooo#ooo#o#########...............",
    "..............#######o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#######..............",
    "............########o#o#o#o#ooooooooooo#o#o#o#o#o#o#o########............",
    "...........########o#o#o#ooooooooooooo#o#o#o#o#o#o###o########...........",
    "..........#######oo#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o########..........",
    ".........########o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###o########.........",
    ".........#######o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#######.........",
    "........#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######........",
    ".......######oo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#######.......",
    "......#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######......",
    "......######o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o######......",
    ".....######o#o#ooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o######.....",
    "....######o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o######....",
    "....#####o#o#ooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########....",
    "....######o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######....",
    "...######o#ooooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "...#####ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#####...",
    "..#######o#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########..",
    "..######o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o########..",
    "..#####o#ooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########..",
    ".#######ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#######.",
    ".######o#ooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############.",
    ".#####o#o#ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###o#####.",
    ".######o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########.",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############.",
    ".#####o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########.",
    "#####oo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o######",
    "#######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############",
    "######o#o#o#ooooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o######",
    ".######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############.",
    ".#####o#ooo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############.",
    ".#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#######.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####ooo#########.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo#########..",
    "..######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo#o######..",
    "..#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######ooo##########..",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o#######...",
    "...######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##oooo##########...",
    "....######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o######....",
    "....#######o###o###o###o#o#o#o#o#o#o###o###o###o#######ooo###########....",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o##########....",
    ".....########o###o###o###o###o###o###o###o###o######ooooo###########.....",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o########......",
    "......#########o###o###o###o###o###o###o###o#####ooooo#############......",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o###########.......",
    "........#############o###o###o###o###o#######oooooo##############........",
    ".........#########o#o#ooo#o#o#o#o#o#o#o#o#ooooooooo#o#o#########.........",
    ".........##############o#o##############oooooooo################.........",
    "..........############o###o###o###o###ooooooo#o###o############..........",
    "...........#################oo#ooo######ooo###################...........",
    "............############o#o#o#o#o#ooo#o#o#o#o#o#o############............",
    "..............#############################################..............",
    "...............###############o###o###o###o###############...............",
    "................#########################################................",
    "..................#####################################..................",
    "...................###################################...................",
    "......................#############################......................",
    "........................#########################........................",
    "...........................###################...........................",
    "...................................###..................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 23, 1, 1);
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
    const t=frame%56,breathe=t*PI/28;
    paint(shoulders);
    paint(glow,R(3*sin(breathe-1.4)));
    paint(head,0,R(3.5*sin(breathe)));
    return canvas;
  };
})();
return user_mono;
},
function(){
const menu_mono = (() => {
  // メニュー　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const line = { x: 0, y: 0, rows: [
    ".............###############################################################################################.............",
    "..........#####################################################################################################..........",
    "........#########################################################################################################........",
    "......#############################################################################################################......",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######....",
    "...######o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oo###o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.",
    "..#####################################################################################################################..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######..",
    "...######o###################################################################################################o#o######...",
    "...#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######...",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    ".....###############################################################################################################.....",
    "......#############################################################################################################......",
    "........#########################################################################################################........",
    "..........#####################################################################################################..........",
    ".............###############################################################################################............."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%44;
    const slide=pulse(t,5,11,14,22),follow=pulse(t,9,16,18,26),settle=pulse(t,21,26,27,33);
    paint(line,R(-4.5*follow+2.2*settle));
    paint(line,R(4.5*slide-2.2*settle),42);
    paint(line,R(-4.5*follow+2.2*settle),84);
    return canvas;
  };
})();
return menu_mono;
},
function(){
const close_mono = (() => {
  // 閉じる　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cross = { x: -1, y: -1, rows: [
    ".......................###.......................................................................###.......................",
    ".................###############...........................................................###############.................",
    "..............#####################.....................................................#####################..............",
    "............#########################.................................................#########################............",
    "...........###########################...............................................###########################...........",
    "..........#############################.............................................#############################..........",
    "........###############o###o#############.........................................#############o###o###############........",
    ".......###################################.......................................###################################.......",
    "......###########o#o#o#o#o#o#o###o#########.....................................#########o###o#o#o#o#o#o#o###########......",
    "......######################################...................................######################################......",
    ".....##########o#o#o#ooooo#o#o#o#o#o#########.................................#########o#o#o#o#o#ooo#o#o#o#o##########.....",
    "....##############ooooooooo###################...............................#################oooooo###################....",
    "...##########o#ooooooooooooo#o#o#o#o#o#########.............................#########o#o#o#ooooooooooo#o#o#o#o##########...",
    "...############oooooooooooo#o###################...........................################oooooooooo###o###############...",
    "..#########o#ooooooooooooo#o#ooo#o#o#o#o#########.........................#########o#o#o#ooooooooooo#o#o#o#o#o#o#o#######..",
    "..###########oooooooo#o###o##ooo##################.......................################oooooooo#o###o###o#####o#o######..",
    "..#######o#ooooooooo#o#o#o#o#ooooo#o#o#o#o#########.....................#########o#o#o#ooooooo#o#ooo#o#o#o#o#oooooo######..",
    ".##########oooooo###o#o#o#o#o##ooo##################...................################oooooo###o#o#o###o###o#o#o#o#######.",
    ".######o#o#ooooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#########.................#########o#o#o#ooooooo#o#o#o#o#o#o#ooooooooo#o######.",
    ".#########oooooo##o#o#o#o#o#o#o##ooo##################...............################oooooo#o#o#o#o#o#o#ooo#ooo#o#o#######.",
    ".########ooooooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#########.............#########o#o#o#ooooooo#o#ooo#ooo#ooo#ooooooooooo######.",
    ".#########ooooo#o#o#o#o#o#o#o#o#o##ooo##################...........################oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######o#ooooooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#########.........#########o#o#o#o#ooooo#o#o#o#o#o#o#o#o#oooooooooooo#####.",
    "#########oooooo###o#o#o#o#o#o#o#o#o##ooo##################.......#################ooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######",
    "#########ooooo#o#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#########.....#########o#o#o#o#ooooo#o#ooo#ooo#ooo#ooo#ooooooooooo#######",
    "##########ooo###o#o#o#o#o#o#o#o#o#o#o##ooo##################...#################ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#########.#########o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#oooooooooooo#####.",
    ".#############o#o#o#o#o#o#o#o#o#o#o#o#o##ooo######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".########o##oooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo###o###o###############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo######.",
    ".#########o#o#o#o###o###o###o###o###o###o##ooo######################################o###o###o###o###o###o#o#o#o#o#o#######.",
    ".######ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..#######ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#oo######..",
    "..######o#o#o#o#o#o#o###o###o###o###o###o###o#############################ooo###o###o###o###o###o###o#o#o#o#o#o#o#o######..",
    "..#######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#######..",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "...#######oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo########...",
    "....########o#o#o#o#o#o#o###o###o###o###o###o###o#######################o###o###o###o###o###o###o#o#o#o#o#o#o#o########....",
    ".....#######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo########.....",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "......########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#########......",
    ".......#########o#o#o#o#o#o#o###o###o###o###o###o###o###################o###o###o###o###o###o#o#o#o#o#o#o#o#########.......",
    "........########oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########........",
    ".........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........",
    "..........########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#########..........",
    "...........#########o#o#o#o#o#o#o###o###o###o###o###o###o###########o###o###o###o###o###o#o#o#o#o#o#o#o#########...........",
    "............########oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########............",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.............",
    "..............########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#########..............",
    "...............#########o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#########...............",
    "................########oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########................",
    ".................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "..................########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#########..................",
    "...................#########o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#########...................",
    "....................########oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########....................",
    ".....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....................",
    "......................########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#########......................",
    ".......................#########o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#########.......................",
    "........................###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########........................",
    ".........................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........................",
    "..........................###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########..........................",
    "...........................#########################o###o###o###o###o###o###o###################...........................",
    "..........................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########..........................",
    ".........................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###################.........................",
    "........................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########........................",
    ".......................#########################o###o###o###o###o###o###o###o#ooo###################.......................",
    "......................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########......................",
    ".....................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###################.....................",
    "....................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########....................",
    "...................#########################o###o###o###o###o###o###o###o###o###o#ooo###################...................",
    "..................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########..................",
    ".................###############o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###################.................",
    "................#########o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########................",
    "...............###############ooooo#####o###o###o###o###o###o###o###o###o###o###o###o#ooo###################...............",
    "..............#########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########..............",
    ".............###############ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###################.............",
    "............#########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########............",
    "...........###############ooooo#####o###o###o###o###o###o#o#o#o#o###o###o###o###o###o###o#ooo###################...........",
    "..........#########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########..........",
    ".........###############ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###################.........",
    "........#########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########........",
    ".......###############ooooo#####o###o###o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#ooo###################.......",
    "......#########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#########......",
    "......##############ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##################......",
    ".....########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o########.....",
    "....##############ooooo#####o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#ooo##################....",
    "...########o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o########...",
    "...#############ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#################...",
    "..#######o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo##oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#######..",
    "..############ooooo#####o###o###o###o###o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o###o###o###o###o###o#ooo#######o#o######..",
    "..#########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###ooo#######..",
    ".#############ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######.",
    ".########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo##########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo######.",
    ".###################o###o###o###o###o###o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o###o###o###o###o###o###o#ooo#o#o#o#######.",
    ".######o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo##############oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oo#####.",
    ".##########ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".########ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#########.########oo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#ooooooo#ooo######.",
    "###########ooo######o###o###o###o###o#o#o#o#o#o#o#o#########...#########o#o#o#o#o#o#o###o###o###o###o###o#o#o#o#o#o#o######",
    "#######o###ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo#########.....########oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oo######",
    "##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".########o###o#ooo#o#o#o#o#o#o#o#ooooooooooo#ooo#########.........########oo#ooo#ooooooooo#o#o#o#o#o#o#o#ooooooo#ooo######.",
    ".#############o#o###o###o###o###o#o#o#o#o#o#o#o#########...........#########o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#####.",
    ".######o###ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########.............########oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#oo#####.",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".########ooo#ooooooo#o#o#o#o#ooooooooooo#ooo#########.................########oo#ooo#ooooooooo#o#o#o#o#ooooooooo#ooo######.",
    ".#######o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#########...................#########o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#######.",
    "..######oo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#########.....................########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#######ooo#ooooooooooooooooooooooo#ooo#########.........................########oo#ooo#ooooooooooooooooooooooo#o#######..",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "...########ooo#ooo#ooo#ooo#ooo#ooo#ooo#########.............................########oo#ooooooo#ooo#ooo#ooooooo#oo#######...",
    "....########o#o#o#o#o#o#o#o#o#ooo#o#o#########...............................#########o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    ".....########ooo#ooooooo#ooooooo#ooo#########.................................########oo#ooo#ooo#ooo#ooo#ooo#oo#######.....",
    "......########o#o#o#o#ooooo#o#o#o#o#########...................................#########o#o#o#o#o#o#o#o#o#o#o########......",
    "......#########ooo#ooo#ooo#ooo#ooo#########.....................................#########o#ooo#ooo#ooo#ooo#o#########......",
    ".......###########o#o#o#o#o#o#o###########.......................................###########o#o#o#o#o#o#o###########.......",
    "........#############ooo#ooo#############.........................................############oo#ooo#oo############........",
    "..........#############################.............................................#############################..........",
    "...........###########################...............................................###########################...........",
    "............#########################.................................................#########################............",
    "..............#####################.....................................................#####################..............",
    ".................###############...........................................................###############.................",
    ".......................###.......................................................................###......................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 23, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const spin=pulse(t,5,14,15,22)-.39*pulse(t,18,22,23,28)+.17*pulse(t,24,28,29,35);
    rotate(cross,60,60,spin*.15);
    return canvas;
  };
})();
return close_mono;
},
function(){
const checkmark_mono = (() => {
  // チェックマーク　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const tick = { x: -2, y: 5, rows: [
    ".........................................................................................................#.....................",
    "...................................................................................................#############...............",
    ".................................................................................................#################.............",
    "...............................................................................................#####################...........",
    ".............................................................................................############+############.........",
    "............................................................................................########+++o+++o+++########........",
    "...........................................................................................#######o+o+o+o+o+o+o+o#######.......",
    "..........................................................................................######+++++o+o+o+o+o+++++######......",
    ".........................................................................................######+o+ooooooo+o+o+o+o+o+######.....",
    "........................................................................................######+o+o+o+ooo+o+o+o+o+++o+######....",
    ".......................................................................................######+o+ooooooooooooo+ooo+o+o+#####....",
    "......................................................................................######+++o+ooooooooo+o+o+o+o+++++#####...",
    ".....................................................................................######+o+ooooooooooooooo+o+o+o+o+o#####...",
    "....................................................................................######+o+o+ooooooooo+o+o+o+o+o+o+++o#####..",
    "...................................................................................######+o+ooooooooooooooooo+ooo+ooo+o+#####..",
    "..................................................................................######+++o+ooooooo+o+o+o+o+o+o+o+o+++++#####.",
    ".................................................................................######+o+ooooooooooooooooooo+o+o+o+o+o+o#####.",
    "................................................................................######+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+++o+#####.",
    "................................................................................#####+o+ooooooooooooooooooooo+ooo+ooo+o+o#####.",
    "...............................................................................#####+++++ooooooo+o+o+o+o+o+o+o+o+o+o+++++#####.",
    "..............................................................................######o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+####.",
    ".............................................................................######o+++ooooooo+o+o+o+o+o+o+o+o+o+o+o+++o+######",
    "............................................................................######o+ooooooooooooooooooooo+ooo+ooo+ooo+o+o#####.",
    "...........................................................................######++++ooooooo+o+o+o+o+o+o+o+o+o+o+o+o+++++#####.",
    "..........................................................................######o+ooooooooooooooooooooo+o+o+o+o+o+ooo+o+o#####.",
    ".........................................................................######o+++ooooooo+o+o+o+o+o+o+o+o+o+o+o+o#o+++o+#####.",
    ".........................................................................#####o+ooooooooooooooooooooo+ooo+ooo+ooooo+o+o+######.",
    "........................................................................#####++++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o#+++++++######.",
    ".......................................................................######+o+ooooooooooooooooooo+o+o+o+o+o+ooo+o+o+o######..",
    "......................................................................######+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o#o+++o+++######..",
    ".....................................................................######+o+ooooooooooooooooooo+ooo+ooo+ooooo+o+o+o+######...",
    "....................................................................######+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o#o+++++++#######...",
    "...................................................................######+o+ooooooooooooooooooo+o+o+o+o+o+ooo+o+o+o+#######....",
    "..................................................................######+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o#o+++o+++########....",
    ".................................................................######+o+ooooooooooooooooooo+ooo+ooo+ooo+o+o+o+o+o#######.....",
    ".....................#...........................................#####+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++#######......",
    "...............#############....................................#####+o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o#######.......",
    ".............#################.................................######++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o#######........",
    "...........#####################..............................######o+ooooooooooooooooooooooo+ooo+ooo+o+o+o+o+o########........",
    ".........###########+#############...........................######++++o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++########.........",
    "........#######+o+ooo+o+o+#########.........................######o+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o########..........",
    ".......######++o+o+o+o+o+++o########.......................######++o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o########...........",
    "......#####+o+ooooooooooo+o+o+#######.....................######o+ooooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+#######............",
    ".....#####+++o+o+o+o+o+o+o+o+++#######....................#####++++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+++++++++#######.............",
    "....#####+o+ooooooooooooooo+o+o+#######..................#####o+o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+#######..............",
    "....####+++o+o+o+ooooooo+o+o+o+o+#######................######+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+#######...............",
    "...####+o+ooooooooooooooooooo+o+o+#######..............######+o+ooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+########...............",
    "...####++++o+ooooooooooooo+o+o+o+++#######............######+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+++++++++########................",
    "..####o+o+o+ooooooooooooooooooo+o+o+#######..........######+o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+########.................",
    "..####+o+o+ooooooooooooo+o+o+o+o+o+o+#######........######+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+########..................",
    ".####+o+o+ooooooooooooooooooooooo+o+o+#######......######+o+ooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+########...................",
    ".####++++ooooooo+o+o+o+o+o#o+o+o+o+o+++#######....######+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o++++++++++#######....................",
    ".####+o+o+ooooooooooooooooooooooooo+o+o+#######...#####+o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o#######.....................",
    ".####++o+ooooooo+o+o+o+o+ooooo+o+o+o+o+o+#######.#####+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++#######......................",
    ".####+o+ooooooooooooooooooooooooooooo+o+o+############o+ooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+o#######.......................",
    ".###++++oooooo+o+o+o+o+o+o+ooo#o+o+o+o+o+++##########++o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++########.......................",
    "#####+o+ooooo+o+o+ooooooooooooooooooooo+o+o+########o+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o########........................",
    ".####++o+ooo+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+######o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++########.........................",
    ".####+o+o+ooo+ooo+ooooooooooooooooooooooo+o+o+####o+ooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+o########..........................",
    ".####++++++o+o+o+o+o+o+o+o+o+o+ooo#o+o+o+o+o+++##++o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o++++++++########...........................",
    ".####+o+o+o+o+o+o+o+o+ooooooooooooooooooooo+o+o+o+o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+#######............................",
    ".#####+o+++o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+++o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++#######.............................",
    ".#####o+o+o+o+ooo+ooo+ooooooooooooooooooooooo+o+o+ooooooooooooooooooo+ooo+ooo+ooo+o+o+o+o+#######..............................",
    "..#####++++++o+o+o+o+o+o+o+o+o+o+o+ooo#o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+++++++++#######...............................",
    "..#####+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooo+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+########...............................",
    "...#####+++o+++o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++########................................",
    "...######+o+o+o+o+ooo+ooo+ooooooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+o+########.................................",
    "....######+++++++o+o+o+o+o+o+o+o+o+o+o+ooo#o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+++++++++########..................................",
    "....#######+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o#######...................................",
    ".....#######+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o#######....................................",
    "......#######+o+o+o+o+ooo+ooo+ooooooooooooooooooooooooooooooo+ooo+ooo+ooo+o+o+o+o+o#######.....................................",
    ".......######++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++#######......................................",
    "........######o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o########......................................",
    ".........######o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o########.......................................",
    ".........#######o+o+o+o+o+ooo+ooo+ooooooooooooooooooooooooooo+ooo+ooo+o+o+o+o+o########........................................",
    "..........#######++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++########.........................................",
    "...........#######o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o########..........................................",
    "............#######o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++oo+#######...........................................",
    ".............#######o+o+o+o+o+ooo+ooo+ooooooooooooooooooo+ooo+ooo+o+o+o+ooo+#######............................................",
    "..............#######++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++#++#######.............................................",
    "...............#######o+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+ooo+#######..............................................",
    "................#######o+++o+o+o+#+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++oo+########..............................................",
    ".................#######o+o+o+o+o##oo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+ooo+########...............................................",
    "..................#######++++++o+o##+o+o+o+o+o+o+o+o+o+o+o+o+o++++++#o+########................................................",
    "...................#######o+o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+########.................................................",
    "....................#######o+++o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+++o++oo++#######..................................................",
    ".....................#######o+o+o+o+o#ooo+ooo+ooo+ooo+ooo+o+o+o+ooo+o#######...................................................",
    "......................#######++++++o+##o+o+o+o+o+o+o+o+o+o++++++#o++#######....................................................",
    "......................########o+o+o+o+##o+o+o+o+o+o+o+o+o+o+o+ooo+o#######.....................................................",
    ".......................########o+++o+o+#+o+o+o+o+o+o+o+o+++o++oo++########.....................................................",
    "........................########o+o+o+o+#+ooo+ooo+ooo+o+o+o+ooo+o########......................................................",
    ".........................########++++++o+#+++o+o+o+o+++##++++o++########.......................................................",
    "..........................########o+o+o+o##+o+o+o+o+o+##o+o+o+o########........................................................",
    "...........................########o+++o++##+++o+++o+##o+++o++########.........................................................",
    "............................########o+o+o+o##+o+o+o##+o+o+o+o########..........................................................",
    ".............................########++++++++###++##+++++o++########...........................................................",
    "..............................########o+o+o+o+o+###+o+o+o+o########............................................................",
    "...............................########o+++o+++o+++o+++o++########.............................................................",
    "................................#########+o+o+o+o+o+o+o+#########..............................................................",
    ".................................##########+++++++++++##########...............................................................",
    "..................................##############o##############................................................................",
    "...................................###########################.................................................................",
    "....................................#########################..................................................................",
    "......................................#####################....................................................................",
    "........................................#################......................................................................",
    "..........................................#############........................................................................",
    "................................................#.............................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 22, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(tick,0,0,(x,y,c)=>{
      const d=x+R(y/2)-R(2.1*(t*2-4)+7);
      dot(x,y,c==='+'&&t>=6&&t<=30&&d>=0&&d<7?'o':c);
    });
    return canvas;
  };
})();
return checkmark_mono;
},
function(){
const plus_mono = (() => {
  // プラス　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plus = { x: 0, y: 0, rows: [
    "..............................................#############################..............................................",
    "............................................#################################............................................",
    "..........................................#####################################..........................................",
    ".........................................#######################################.........................................",
    "........................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........................................",
    ".......................................#####o#ooooooooooooooooooooooooooooooo#####.......................................",
    ".......................................####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######.......................................",
    "......................................####o#ooooooooooooooooooooooooooooooooo#o####......................................",
    "......................................#####o#o#o#ooooooooooooooo#o#o#o#o#o#o#######......................................",
    ".....................................#####ooo#ooooooooooooooooooooooooooooooo#o#####.....................................",
    ".....................................####o#o#ooooooooooooooooooooo#o#o#o#o#o########.....................................",
    ".....................................####oo#ooooooooooooooooooooooooooooooooo#o#####.....................................",
    ".....................................####o#o#ooooooooooooooooooo#o#o#o#o#o#o########.....................................",
    ".....................................#####ooooooooooooooooooooooooooooooooooo#o#####.....................................",
    ".....................................####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oo#ooooooooooooooooooooooooooooooooo#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................#####ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oo#ooooooooooooooooooooooooooooo#o#o#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooooooooooooooooooooooo#o#o#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooooooooooooooooooooooo#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooooooooooooooooooooooo#o#o#o#####.....................................",
    ".....................................####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....................................",
    ".....................................####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooooooooooooooooooooooo#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".........#################################ooooooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#################################.........",
    ".......##################################o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######################################.......",
    ".....####################################oooooooooooooooooooooooooooooooo#o#o#o#####################################.....",
    "....#####################################o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o###o#########################################....",
    "...#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#ooooooooooooooooooooooooooooooooooo#######...",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooo####..",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#oooooooooooooooooooooooooooooooooooooooo####.",
    "#####o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooo####",
    "#####ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooo####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####",
    "#######o#o#####o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o#o#########################o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#######",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.",
    ".############o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o##########.",
    "..####o###o###o###o###o###o###o###o###o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o####..",
    "..#########################################ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################..",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "....#####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########################################....",
    ".....#####################################ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################.....",
    ".......##################################o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######################################.......",
    ".........################################oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#################################.........",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................####oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....................................",
    ".....................................#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....................................####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo########.....................................",
    ".....................................####oo#ooooooooo#o#o#o#o#o#o#o#o#o#ooooo#o#####.....................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo########.....................................",
    ".....................................#####ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#####.....................................",
    ".....................................####o#o#o#ooo#ooo#o#o#o#o#o#o#o#ooooo#o########.....................................",
    ".....................................####oo#ooooooooo#o#o#o#o#o#o#o#ooooo#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#o###o###o###o###ooooo###o########.....................................",
    ".....................................#####ooo#ooooooo#o#o#o#o#o#o#o#ooo#o#o#o#o#####.....................................",
    ".....................................####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".....................................#######o###o###o###o###o###o###o###o###o#######.....................................",
    "......................................###########o#################################......................................",
    "......................................####o###o###ooo#ooo#ooo#ooo#ooo#o###o###o####......................................",
    ".......................................###########################################.......................................",
    ".......................................#####o###o###o###o###o###o###o###o###o#####.......................................",
    "........................................#########################################........................................",
    ".........................................#######################################.........................................",
    "..........................................#####################################..........................................",
    "............................................#################################............................................",
    "..............................................#############################.............................................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const reach=pulse(t,5,12,14,23)-.52*pulse(t,19,23,24,30);
    const h=R(4.4*reach);
    paint(plus,0,0,(x,y,c)=>{
      if(y<=27 || y>=93) dot(x,y+(y<60?-h:h),c);
      else dot(x,y,c);
      if(y===27 || y===93) {
        for(let n=0;n<h;n++) {
          const j=y+(y===27?-n:n);
          const row=plus.rows[j-plus.y];
          dot(x,j,row[x-plus.x]);
        }
      }
    });
    return canvas;
  };
})();
return plus_mono;
},
function(){
const minus_mono = (() => {
  // マイナス　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bar = { x: 0, y: 38, rows: [
    ".............###############################################################################################.............",
    "..........#####################################################################################################..........",
    "........#########################################################################################################........",
    "......#############################################################################################################......",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######....",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...",
    "..#####ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".####o#o#o#ooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo####",
    "#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####",
    "####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo####",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####",
    "####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o####",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######",
    ".#######################################################################################################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.",
    ".#######################################################################################################################.",
    "..########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##ooo##o########..",
    "..#####################################################################################################o#o#############..",
    "...#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#######...",
    "...###################################################################################################################...",
    "....##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########....",
    ".....###############################################################################################################.....",
    "......#############################################################################################################......",
    "........#########################################################################################################........",
    "..........#####################################################################################################..........",
    ".............###############################################################################################............."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40;
    const contract=pulse(t,4,10,11,18)-.33*pulse(t,14,19,20,25);
    const inset=R(contract*7.8), lift=R(contract*1.3);
    for(let y=bar.y-lift;y<bar.y+bar.rows.length+lift;y++){
      const v=y<55?y+lift:y>63?y-lift:y;
      const row=bar.rows[v-bar.y];
      for(let x=bar.x+inset;x<bar.x+row.length-inset;x++){
        const u=x<38?x-inset:x>84?x+inset:x;
        dot(x,y,row[u-bar.x]);
      }
    }
    return canvas;
  };
})();
return minus_mono;
},
function(){
const warning_mono = (() => {
  // 警告　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const warn = { x: -3, y: 1, rows: [
    "............................................................#######............................................................",
    "..........................................................###########..........................................................",
    "........................................................###############........................................................",
    ".......................................................#################.......................................................",
    ".....................................................########o###o########.....................................................",
    "....................................................#######################....................................................",
    "...................................................######o#o#o#o#o#o#o######...................................................",
    "...................................................#########o#o#o#o#########...................................................",
    "..................................................#######o#o#o#o#o#o#o#######..................................................",
    ".................................................#########o#ooooooo#o#########.................................................",
    ".................................................######o#o#ooooooooooo#o######.................................................",
    "................................................########o#o#ooooooooo#o########................................................",
    "................................................#####o###ooooooooooooo###o#####................................................",
    "...............................................#########ooooooooooooooo#########...............................................",
    "...............................................####o#o#ooooooooooooooooo#o#o####...............................................",
    "..............................................########o#ooo#ooo#ooo#ooo#o########..............................................",
    ".............................................########o#ooooooooooooooooo#o########.............................................",
    ".............................................#########ooooooooooooooooooo#########.............................................",
    "............................................#####o#ooooooooooooooooooooooo#o#o#####............................................",
    "............................................########ooooooo#ooooooo#ooo#ooo########............................................",
    "...........................................######o#o#ooooooooooooooooooooo#o#o######...........................................",
    "...........................................#########o#ooo#ooooooooooo#ooo#o#########...........................................",
    "..........................................#####o#o#ooooooooooooooooooooooooooo#o#####..........................................",
    "..........................................########o#ooo#ooo#ooooooo#ooo#ooo#o########..........................................",
    ".........................................########o#ooooooooooooooooooooooooo+o########.........................................",
    ".........................................#######o#ooo#ooo#ooooooooooo#ooo#o+o+o#######.........................................",
    "........................................#####o#ooooooooooooooooooooooooooo+o+o+o#o#####........................................",
    ".......................................#########ooooooo#ooooooooooooooo#ooo+o+o+########.......................................",
    ".......................................######o#ooooooooooooooooooooooooooooo+o+o+o######.......................................",
    "......................................########ooooooo#ooooooooooooooooooo#ooo+o+o########......................................",
    "......................................#####o#o#ooooooooooooooooooooooooooooooo+o+o#o#####......................................",
    ".....................................#########ooooo#ooooooooooooooooooooooo#o+o+o+########.....................................",
    ".....................................####o###ooooooooooooooooooooooooooooooooo+o+o+##o####.....................................",
    "....................................########ooooooooo#ooooooooooooooooooo#ooo#o+o+o########....................................",
    "...................................######o#ooooooooooooooooooooooooooooooooooooo+o+o#o######...................................",
    "...................................#########ooooooo#ooooooooooooooooooooooo#ooo+o+o+########...................................",
    "..................................#######o#ooooooooooooooooooooooooooooooooooooo+o+o+o#######..................................",
    "..................................########ooooooo#ooooooooooooooooooooooooooo#ooo+o+o+#######..................................",
    ".................................######o#ooooooooooooooooooooooooooooooooooooooooo+o+o#o######.................................",
    "................................##########ooooo#ooooooooooooooooooooooooooooooo#ooo+o+o########................................",
    "................................#####o###ooooooooooooooooooooooooooooooooooooooooo+o+o+##o#####................................",
    "...............................#########ooooooooo#ooooooooooooooooooooooooooo#ooo#o+o+o+########...............................",
    "...............................######o#ooooooooooooooooooooooooooooooooooooooooooooo+o+o#o######...............................",
    "..............................########ooooooooo#ooooooooooooooooooooooooooooooo#ooo+o+o+o########..............................",
    "..............................#######o#ooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#######..............................",
    ".............................#########ooooooo#ooooooooooooooooooooooooooooooooooo#ooo+o+o+########.............................",
    ".............................####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo+o+o#o#o####.............................",
    "............................########ooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo+o+o########............................",
    "............................#####o###ooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#####............................",
    "...........................#########ooooooooo#ooooooooooooooooooooooooooooooooooo#ooo#o+o+o+########...........................",
    "..........................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#####..........................",
    "..........................########ooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o+o+o########..........................",
    ".........................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o########.........................",
    ".........................#######ooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo+o+o+########.........................",
    "........................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#####........................",
    "........................#######oooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo+o+o########........................",
    ".......................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o#o######.......................",
    "......................########ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o+o+o+#########......................",
    "......................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#####......................",
    ".....................########oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o+o+o#########.....................",
    ".....................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o########.....................",
    "....................########ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo+o+o+o########....................",
    "....................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#####....................",
    "...................########oooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o+o+o#########...................",
    "...................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o#o######...................",
    "..................########ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o+o+o+o########..................",
    "..................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#####..................",
    ".................########oooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o+o+o+########.................",
    "................#####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o###o#####................",
    "................########ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o+o+o########................",
    "...............######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o######...............",
    "...............#########ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o+o+o+########...............",
    "..............#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#######..............",
    "..............########ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o+o+o########..............",
    ".............######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o######.............",
    "............##########ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o+o+o+#########............",
    "............#####o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o###o#####............",
    "...........#########ooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o+o+o#########...........",
    "...........####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#o####...........",
    "..........########o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o+o+o+o########..........",
    ".........########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o########.........",
    ".........#########ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o+o+o#########.........",
    "........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o#o#o#####........",
    "........########ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o+o+o+o########........",
    ".......######o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+##o######.......",
    ".......#########o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o+o+o#########.......",
    "......#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o#o#o#####......",
    "......########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o+o+o+o########......",
    ".....########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o########.....",
    ".....#########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o+o+o+########.....",
    "....#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o#o#o#####....",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+o#o#########...",
    "...######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######...",
    "..##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    "..#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####..",
    "..########o#o#o#o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o########..",
    ".########o#ooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooooo#o########.",
    ".#########o#o#o#o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#########.",
    ".####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "##########o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#ooo#ooo#o#o#o#o##########",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    ".#############################################################################################################################.",
    ".########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.",
    "..###########################################################################################################################..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...#########################################################################################################################...",
    "....#######################################################################################################################....",
    ".....#####################################################################################################################.....",
    "......###################################################################################################################......",
    "........###############################################################################################################........",
    "...........#########################################################################################################..........."
  ] };

  const mark = { x: 51, y: 34, rows: [
    "......#######......",
    "...#############...",
    "..###############..",
    ".#################.",
    ".#####o###########.",
    ".####ooo##########.",
    "####ooo############",
    "####oo#############",
    "####o##############",
    "###ooo#############",
    "####o##############",
    "###ooo#############",
    "####o##############",
    ".##o#o#############",
    ".###o##############",
    ".##o#o############.",
    "..##o#############.",
    "..#o#o############.",
    "..##o#############.",
    "..################.",
    "..################.",
    "..################.",
    "..################.",
    "...##############..",
    "...##############..",
    "...##############..",
    "...##############..",
    "...##############..",
    "...##############..",
    "...##############..",
    "...#############...",
    "....############...",
    "....############...",
    "....############...",
    "....###########....",
    ".....#########.....",
    "......#######......",
    "...................",
    "...................",
    "...................",
    "...................",
    ".......#####.......",
    ".....#########.....",
    "...#############...",
    "..###############..",
    "..####o##########..",
    ".#####o###########.",
    ".###oo#oo#########.",
    "######o############",
    "######o############",
    "###################",
    "###################",
    "###################",
    ".#################.",
    ".###########o#####.",
    "..#########o#####..",
    "..########o######..",
    "...#############...",
    ".....#########.....",
    ".......#####......."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42;
    const jump=pulse(t,6,11,12,17)+.5*pulse(t,16,20,21,26);
    paint(warn,0,0,(x,y,c)=>{
      const flare=jump>.7 || (jump>.24 && (x+y)%3===0);
      dot(x,y,flare && c==='+'?'o':c);
    });
    paint(mark,0,-R(jump*8));
    return canvas;
  };
})();
return warning_mono;
},
function(){
const help_mono = (() => {
  // ヘルプ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const disc = { x: -1, y: -1, rows: [
    "......................................................###############......................................................",
    "................................................###########################................................................",
    "............................................###################################............................................",
    ".........................................#########################################.........................................",
    ".......................................######################o######################.......................................",
    "....................................################o###o###o###o###o##################....................................",
    "..................................#############o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#############..................................",
    "................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############................................",
    "...............................##########o#o#ooooooooooooooooooooooooooooooo#o#o#o##########...............................",
    ".............................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.............................",
    "...........................##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o##########...........................",
    "..........................########o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..........................",
    ".........................########o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########.........................",
    ".......................#########o#o#o#o#o#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.......................",
    "......................#######o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######......................",
    ".....................#######o#o#o#o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.....................",
    "....................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######....................",
    "...................#########o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...................",
    "..................#######o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######..................",
    ".................#######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.................",
    "................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######................",
    "...............#########o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...............",
    "..............#######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######..............",
    ".............#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.............",
    ".............######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.............",
    "............########o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "...........######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######...........",
    "..........######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######..........",
    "..........#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..........",
    ".........#######o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........",
    ".........####o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.........",
    "........######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    ".......######o#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#o######.......",
    ".......#####o###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#########.......",
    "......#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#####......",
    "......####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".....######o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooooooooooo#o######.....",
    ".....#######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#########.....",
    ".....####o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######.....",
    "....######o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    "....#####o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooooo#o#####....",
    "...#########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#o#o#########...",
    "...######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o########...",
    "...#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########...",
    "..#####o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#####..",
    "..########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o########..",
    "..#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o#####..",
    "..####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########..",
    ".######o#ooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#########ooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################.",
    ".####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########.",
    ".####o#ooooooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o#o#ooo#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################.",
    "#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############",
    "#####o#ooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######################",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o################",
    "#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##########################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "############o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##########################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    ".###############o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########.",
    ".#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".###############o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#############################.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oo#########.",
    "..########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o########..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######..",
    "..##################o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#####################o##########..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#########..",
    "...#######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#########...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######...",
    "...#####################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######################o###########...",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#########....",
    "....##########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o#o##########....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo########.....",
    ".....#######################o###o###o###o###o###o###o###o###o###o###o###o###o###o#########################o###########.....",
    ".....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo############.....",
    "......############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########o#o##########......",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#######......",
    ".......#############################o###o###o###o###o###o###o###o###o###o###o#########################o#o###########.......",
    ".......########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#oooo###########.......",
    "........##############o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#############oooo###########........",
    ".........######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o########.........",
    ".........###########o###########################o###o###o###o###o#################################oooo############.........",
    "..........#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#oooo############..........",
    "..........############o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o#############ooooo############..........",
    "...........########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o##########...........",
    "............##################################################################################oooo#############............",
    ".............##########oo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####ooooo#############.............",
    ".............###########o#############o###o###o###o###o###o###o###o###o###o################ooooo##############.............",
    "..............#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o###########..............",
    "...............###########o#############################################################ooooo###############...............",
    "................###########ooo#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###ooooo###############................",
    ".................#############o#####################################################o#ooooo###############.................",
    "..................###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo###o###########..................",
    "...................#############o###############################################o#o#o#o#################...................",
    "....................###############o###o###o###o###o###o###o###o###o###o#######ooo#oo##################....................",
    ".....................###############o#o#########################################o#####################.....................",
    "......................###########o###ooooo###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###########......................",
    ".......................###################o#########################################################.......................",
    ".........................###################oo#o##################################################.........................",
    "..........................######################o#o#o############################################..........................",
    "...........................##############o###o###o###ooooo###o###o###o###o###o###o##############...........................",
    ".............................#################################################################.............................",
    "...............................#############################################################...............................",
    "................................###########################################################................................",
    "..................................###########################o###########################..................................",
    "....................................###################################################....................................",
    ".......................................#############################################.......................................",
    ".........................................#########################################.........................................",
    "............................................###################################............................................",
    "................................................###########################................................................",
    "......................................................###############......................................................"
  ] };

  const hook = { x: 27, y: 14, rows: [
    ".................................#########............................",
    "............................##################........................",
    "........................#########################.....................",
    "......................##############################..................",
    "....................###########oooooooooo#############................",
    "..................#########ooooooooooooooooooo#########...............",
    "................########ooooooooooooooooooooooooo########.............",
    "..............#######ooooooooooooooooooooooooooooo#o######............",
    ".............######oooooooooooooooooooooooooooooooooo######...........",
    "............#####oooooooooooooooooooooooooooooooooooooo#####..........",
    "...........#####ooooooooooooooooooooooooooooooooooooooo######.........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooo#####........",
    ".........####oooooooooooooooooooooooooooooooooooooooooooo######.......",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooo#o#####....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..####ooooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooooo#####..",
    "..####oooooooooooooooooooo#ooo#oo########o#ooooooooooooooooooo#o####..",
    "..###oooooooooooooooooooo#o#o###############ooooooooooooooooooo#####..",
    ".####ooooooooooooooooooooooo#################ooooooooooooooooooo####..",
    ".####oooooooooooooooooo#o#####################ooooooooooooooooo#o####.",
    ".###oooooooooooooooooo#oo#####################ooooooooooooooooooo####.",
    ".###ooooooooooooooooo#o#######################ooooooooooooooooo#o####.",
    "####oooooooooooooooooooo######################ooooooooooooooooooo####.",
    "####ooooooooooooooooo#o#######################ooooooooooooooooo#o#####",
    "####oooooooooooooooooo############.....######oooooooooooooooooooo#####",
    "####ooooooooooooooooo#o########......######oooooooooooooooooooo#o#####",
    ".####ooooooooooooooooo#######.......######ooooooooooooooooooooooo#####",
    ".#####ooooooooooooo#o#######......######ooooooooooooooooooooooo#o#####",
    ".####ooooooooooooooooo######....######oooooooooooooooooooooooo#o######",
    ".#####ooo#ooooooo#o#o#######...#####ooooooooooooooooooooooooooo#######",
    "..####ooooooooooooooo######...####oooooooooooooooooooooooooooooo######",
    "..######o#o#o#o#o#o########..###ooooooooooooooooooooooooooooo#o#######",
    "..######oo#ooo#ooo#########.###ooooooooooooooooooooooooooooooo#######.",
    "..########o#o#o#o#############ooooooooooooooooooooooooooooooo#o######.",
    "...##########o###############ooooooooooooooooooooooooooooooooo#######.",
    "...#########################ooooooooooooooooooooooooooooooo#o########.",
    "....#######################ooooooooooooooooooooooooooooooo#o########..",
    ".....######################oooooooooooooooooooooooooooo#o#o#########..",
    "......####################oooooooooooooooooooooooooooooooo#########...",
    ".......###################ooooooooooooooooooooooooooo#o#o##########...",
    "........#############.###ooooooooooooooooooooooooo#ooo#o##########....",
    "..........#########..####oooooooooooooooooooooooo#o#o#o##########.....",
    "..............#......####ooooooooooooooooooooooooooooo##########......",
    ".....................###ooooooooooooooooooooo#o#o#o############.......",
    ".....................###oooooooooooooooooooooo#ooo############........",
    "....................####ooooooooooooooooooo#o#o##############.........",
    "....................####oooooooooooooooooooooo##############..........",
    "....................####ooooooooooooooooo#o################...........",
    "....................####oooooooooooooooooo################............",
    ".....................####oooooooooooooooo#o##############.............",
    ".....................####ooooooooooooooooo#############...............",
    ".....................#####ooooooooooooo#o############.................",
    ".....................####o#ooooooooooo#ooo#########...................",
    "......................####o#ooooooooo#o#o########.....................",
    "......................#####ooooooooooooo#######.......................",
    "......................######o#o#o#o#o#o########.......................",
    ".......................######o#ooo#ooo########........................",
    ".......................#######################........................",
    "........................#####################.........................",
    ".........................###################..........................",
    "..........................#################...........................",
    "...........................###############............................",
    "............................#############.............................",
    "..............................#########...............................",
    "..................................#..................................."
  ] };

  const point = { x: 47, y: 83, rows: [
    "............##.............",
    "........####o#####.........",
    ".......#oooooooooo##.......",
    ".....##oooooooooooo##......",
    "....#oooooooooooooooo#.....",
    "....#oooooooooooooooo##....",
    "...#oooooooooooooooooo##...",
    "..##ooooooooooooooooo#o##..",
    "..##ooooooooooooooooooo##..",
    ".##oooooooooooooooooooo###.",
    ".###ooooooooooooooooooo###.",
    ".###ooooooooooooooooo#o###.",
    ".###ooooooooooooooooooo###.",
    ".###ooooooooooooooooo#o###.",
    "####ooooooooooooooooooo####",
    ".###o#ooooooooooooo#o#o###.",
    ".####ooooooooooooooooo####.",
    ".#####o#o#o#o#o#o#o#o#####.",
    ".#####ooooooooooooooo#####.",
    ".#######o#o#o#o#o#o#######.",
    "..#######ooooooooo#######..",
    "..#######################..",
    "...#####################...",
    "....###################....",
    ".....#################.....",
    "......###############......",
    ".......#############.......",
    ".........#########.........",
    ".............#............."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const lean=pulse(t,8,17,21,35);
    const bounce=pulse(t,25,30,31,37)-.42*pulse(t,34,38,39,43);
    paint(disc);
    rotate(hook,60,75,.11*lean,0,-4);
    paint(point,0,-R(4.5*bounce));
    return canvas;
  };
})();
return help_mono;
},
function(){
const loading_mono = (() => {
  // 読み込み中　12fps・24コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 150;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const rays = { x: 1, y: 1, rows: [
    "........................................................#######........................................................",
    "......................................................###########......................................................",
    ".....................................................####+++++####.....................................................",
    ".....................................................###+++++oo###.....................................................",
    "....................................................###+++++oooo###....................................................",
    "....................................................##+++++oooooo##....................................................",
    "....................................................##++++ooooooo##....................................................",
    "..............................#######...............##+++oooooooo##...............#######..............................",
    "............................###########.............##+++oooooooo##.............###########............................",
    "...........................####+++++####............##+++oooooooo##............####+++++####...........................",
    "...........................##++++++ooo##............##+++oooooooo##............##++++++ooo##...........................",
    "..........................###+++++oooo###...........##+++oooooooo##...........###+++++oooo###..........................",
    "..........................##+++++oooooo##...........##+++oooooooo##...........##+++++oooooo##..........................",
    "..........................##++++ooooooo###..........##+++oooooooo##..........###++++ooooooo##..........................",
    "..........................##+++ooooooooo###.........##+++oooooooo##.........###+++++ooooooo##..........................",
    "..........................##++ooooooooooo##.........##+++oooooooo##.........##+++++oooooooo##..........................",
    "..........................##+oooooooooooo###........##+++oooooooo##........###+++++oooooooo##..........................",
    "..........................###ooooooooooooo##........##+++oooooooo##........##+++++oooooooo###..........................",
    "...........................##+oooooooooooo###.......##+++oooooooo##.......###++++ooooooooo##...........................",
    "...........................###ooooooooooooo##.......##+++oooooooo##.......##+++++oooooooo###...........................",
    "............................##+ooooooooooooo##......##+++oooooooo##......##+++++ooooooooo##............................",
    "............................###ooooooooooooo###.....##+++oooooooo##.....###+++++oooooooo###............................",
    ".............................###ooooooooooooo##.....##+++oooooooo##.....##+++++oooooooo###.............................",
    "..............................##ooooooooooooo###....##+++oooooooo##....###+++++oooooooo##..............................",
    "..............................###ooooooooooooo##....##+++oooooooo##....##+++++oooooooo###..............................",
    "...............................##+oooooooooooo###...##+++oooooooo##...###++++ooooooooo##...............................",
    "...........#######.............###ooooooooooooo##...##++ooooooooo##...##+++++oooooooo###.............#######...........",
    ".........###########............###ooooooooooooo##..##+oooooooooo##..##+++++oooooooo###............###########.........",
    "........####+++++#####...........##ooooooooooooo##..###ooooooooo###..##+++++oooooooo##...........#####+++++####........",
    "........##++++++oo+####..........###oooooooooooo##...###ooooooo###...##++++oooooooo###..........####+++++++oo##........",
    ".......###+++++ooooo+####.........##oooooooooooo##...####ooooo####...##+++ooooooooo##.........####++++++++ooo###.......",
    ".......##+++++oooooooo#####.......###ooooooooooo##....###########....##++ooooooooo###.......#####++++++++ooooo##.......",
    ".......##++++ooooooooooo####.......##+oooooooooo##......#######......##+oooooooooo##.......####++++++++ooooooo##.......",
    ".......##+++ooooooooooooo+####.....###ooooooooo###...................###ooooooooo###.....####+++++++++oooooooo##.......",
    ".......##++oooooooooooooooo#####....###ooooooo###.....................###ooooooo###....#####++++++++oooooooooo##.......",
    ".......##+ooooooooooooooooooo#####...####ooo####.......................####ooo####...#####++++++++oooooooooooo##.......",
    ".......###ooooooooooooooooooooo####...#########.........................#########...####++++++++ooooooooooooo###.......",
    "........##oooooooooooooooooooooo+###....#####.............................#####....###+++++++++oooooooooooooo##........",
    "........####oooooooooooooooooooooo###.............................................###++++++++oooooooooooooo####........",
    ".........#####ooooooooooooooooooooo##.............................................##+++++++oooooooooooooo#####.........",
    "...........####oooooooooooooooooooo###...........................................###+++++ooooooooooooooo####...........",
    ".............####ooooooooooooooooooo##...........................................##+++++oooooooooooooo####.............",
    "..............#####ooooooooooooooooo##...........................................##++++ooooooooooooo#####..............",
    "................####oooooooooooooooo##...........................................##+++ooooooooooooo####................",
    "..................####ooooooooooooo###...........................................###+oooooooooooo####..................",
    "....................####ooooooooooo##.............................................##ooooooooooo####....................",
    ".....................#####oooooooo###.............................................###oooooooo#####.....................",
    ".......................####oooooo###...............................................###oooooo####.......................",
    ".........................##########.................................................##########.........................",
    "...........................#######...................................................#######...........................",
    ".......................................................................................................................",
    ".......................................................................................................................",
    "....#########################.............................................................#########################....",
    "..#############################.........................................................#############################..",
    ".####+++++++++++++++++++++++####.......................................................####+++++++++++++++++++++++####.",
    ".###++++++++++++++++++++++++o###.......................................................###+++++++++++++++++++++++oo###.",
    "###++++++++++++++++++++++++ooo###.....................................................###+++++++++++++++++++++++oooo###",
    "##++++++++++++++++++++++++ooooo##.....................................................##+++++oooooooooooooooooooooooo##",
    "##+++++oooooooooooooooooooooooo##.....................................................##++++ooooooooooooooooooooooooo##",
    "##++++ooooooooooooooooooooooooo##.....................................................##+++oooooooooooooooooooooooooo##",
    "##+++oooooooooooooooooooooooooo##.....................................................##++ooooooooooooooooooooooooooo##",
    "##++ooooooooooooooooooooooooooo##.....................................................##+oooooooooooooooooooooooooooo##",
    "###ooooooooooooooooooooooooooo###.....................................................###ooooooooooooooooooooooooooo###",
    ".###ooooooooooooooooooooooooo###.......................................................###ooooooooooooooooooooooooo###.",
    ".####ooooooooooooooooooooooo####.......................................................####ooooooooooooooooooooooo####.",
    "..#############################.........................................................#############################..",
    "....#########################.............................................................#########################....",
    ".......................................................................................................................",
    ".......................................................................................................................",
    "...........................#######...................................................#######...........................",
    ".........................##########.................................................##########.........................",
    ".......................####++++++###...............................................###++++++####.......................",
    ".....................#####++++++oo###.............................................###++++++oo#####.....................",
    "....................####+++++++oooo##.............................................##++++++ooooo####....................",
    "..................####++++++++ooooo###...........................................###+++++ooooooo+####..................",
    "................####+++++++++ooooooo##...........................................##+++++oooooooooo+####................",
    "..............#####++++++++ooooooooo##...........................................##++++ooooooooooooo#####..............",
    ".............####++++++++ooooooooooo##...........................................##+++oooooooooooooooo####.............",
    "...........####+++++++++ooooooooooo###...........................................###+oooooooooooooooooo+####...........",
    ".........#####++++++++ooooooooooooo##.............................................##ooooooooooooooooooooo#####.........",
    "........####++++++++oooooooooooooo###.............................................###oooooooooooooooooooooo####........",
    "........##++++++++ooooooooooooooo###....#####.............................#####....###ooooooooooooooooooooooo##........",
    ".......###+++++++oooooooooooooo####...#########.........................#########...####ooooooooooooooooooooo###.......",
    ".......##++++++oooooooooooooo#####...####+++####.......................####+++####...#####oooooooooooooooooooo##.......",
    ".......##++++oooooooooooooo#####....###++++++o###.....................###++++++o###....#####oooooooooooooooooo##.......",
    ".......##+++oooooooooooooo####.....###++++++ooo###...................###++++++ooo###.....####ooooooooooooooooo##.......",
    ".......##++ooooooooooooo####.......##++++++ooooo##......#######......##++++++ooooo##.......####ooooooooooooooo##.......",
    ".......##+oooooooooooo#####.......###+++++oooooo##....###########....##+++++oooooo###.......#####ooooooooooooo##.......",
    ".......###ooooooooooo####.........##+++++ooooooo##...####+++++####...##++++oooooooo##.........####ooooooooooo###.......",
    "........##ooooooooo####..........###++++oooooooo##...###++++++o###...##+++ooooooooo###..........####ooooooooo##........",
    "........####ooooo#####...........##+++++oooooooo##..###++++++ooo###..##++ooooooooooo##...........#####ooooo####........",
    ".........###########............###++++ooooooooo##..##++++++ooooo##..##+oooooooooooo###............###########.........",
    "...........#######.............###+++++oooooooo##...##+++++oooooo##...##ooooooooooooo###.............#######...........",
    "...............................##+++++oooooooo###...##++++ooooooo##...###ooooooooooooo##...............................",
    "..............................###+++++oooooooo##....##++++ooooooo##....##ooooooooooooo###..............................",
    "..............................##+++++oooooooo###....##++++ooooooo##....###ooooooooooooo##..............................",
    ".............................###++++ooooooooo##.....##++++ooooooo##.....##+oooooooooooo###.............................",
    "............................###+++++oooooooo###.....##++++ooooooo##.....###ooooooooooooo###............................",
    "............................##+++++ooooooooo##......##++++ooooooo##......##+ooooooooooooo##............................",
    "...........................###+++++oooooooo##.......##++++ooooooo##.......##ooooooooooooo###...........................",
    "...........................##+++++oooooooo###.......##++++ooooooo##.......###ooooooooooooo##...........................",
    "..........................###+++++oooooooo##........##++++ooooooo##........##ooooooooooooo###..........................",
    "..........................##+++++oooooooo###........##++++ooooooo##........###ooooooooooooo##..........................",
    "..........................##++++ooooooooo##.........##++++ooooooo##.........##+oooooooooooo##..........................",
    "..........................##++++oooooooo###.........##++++ooooooo##.........###oooooooooooo##..........................",
    "..........................##+++oooooooo###..........##++++ooooooo##..........###ooooooooooo##..........................",
    "..........................##++ooooooooo##...........##++++ooooooo##...........##ooooooooooo##..........................",
    "..........................###ooooooooo###...........##++++ooooooo##...........###ooooooooo###..........................",
    "...........................##ooooooooo##............##++++ooooooo##............##ooooooooo##...........................",
    "...........................####ooooo####............##++++ooooooo##............####ooooo####...........................",
    "............................###########.............##++++ooooooo##.............###########............................",
    "..............................#######...............##++++ooooooo##...............#######..............................",
    "....................................................##+++oooooooo##....................................................",
    "....................................................##++ooooooooo##....................................................",
    "....................................................###ooooooooo###....................................................",
    ".....................................................###ooooooo###.....................................................",
    ".....................................................####ooooo####.....................................................",
    "......................................................###########......................................................",
    "........................................................#######........................................................"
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

  const { round:R, PI, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const step=floor((frame%24)/2);
    const grid=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const density=[0,16,15,14,13,12,11,9,8,6,4,2];
    paint(rays,0,0,(x,y,c)=>{
      if(c==='#'){dot(x,y,c);return;}
      const index=R(Math.atan2(x-60,60-y)*6/PI);
      const shade=density[(index+24-step)%12]-(c==='+'?3:0);
      dot(x,y,grid[(x&3)+4*(y&3)]<shade?'#':'o');
    });
    return canvas;
  };
})();
return loading_mono;
}
]);
