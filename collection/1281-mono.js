window.pixelBatch("1281-mono",[
function(){
const hamster_plain_mono = (() => {
  // ハムスター　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: 0, y: 40, rows: [
    "................................#################....................................................................",
    "...........................#############################.............................................................",
    ".......................######################################........................................................",
    ".....................############################################....................................................",
    "...................##################################################................................................",
    ".................#############o#o#o#o#o#o#o#o#o#o#o#####################.............................................",
    "...............##########o###o###o###o###o###o###o###o###o################...........................................",
    "..............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############........................................",
    ".............##########o###o###o###o###o###o###o###o###o###o###o###############......................................",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############....................................",
    "...........######o###o###o###o###o###o###o###o#o#o###o###o###o###o###o#############..................................",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##########................................",
    "..........#####o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###########..............................",
    ".........#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##########............................",
    "........#####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#########..........................",
    "........######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#########.........................",
    ".......########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#########........................",
    ".......#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######.......................",
    "......#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########......................",
    "......####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######.....................",
    ".....######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########....................",
    ".....#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####...................",
    "....#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####..................",
    "....####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####.................",
    "...########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####................",
    "...#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######................",
    "...######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o########...............",
    "..######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#o#o#o######..............",
    "..#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o###o#######..............",
    "..####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#####.............",
    "..#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o######.............",
    ".#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o######............",
    ".######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o###o########.........",
    ".#####o#o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###########.......",
    ".####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#######o########.....",
    "######o#o#o#ooo#ooooooooooooo###ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooo#oo#####....",
    "#######o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o###o#o####...",
    "######o#o#ooo#ooooooooooooooo#########ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo####ooo####..",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#########o#o#oooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#####o#o###..",
    "####o#o#ooo#oooooooooooooooooooooo######oooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo###o#o####.",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o##########.",
    "####o#o#o#ooooooooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo#####o###.",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o########.",
    "####o#o#ooo#ooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooo#oo#o###",
    "#######o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#oooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooo###.",
    "#####o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o####.",
    "####o#o#ooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooo####.",
    "#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o###..",
    "####o#ooo#oooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooo####..",
    "#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o####...",
    "####o#o#ooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooo#####....",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####oooooooooooooooooooooooooooooooooooooooooooooooooo######o########.....",
    "######ooo#oooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooo###########.......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.........",
    "######o#ooo#ooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####ooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.........",
    ".#####o#o#ooo#oooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........",
    ".####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..........",
    ".#####o#o#o#ooo#oooooooo##oooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooo#o####..........",
    "..#####o###o###o#o#o###o#####o#o#o#o#o#o#ooo#oooo##ooooooooooooooooooooooooooooooooooooooooooooo#ooo#######..........",
    "..######o#o#o#o#ooooooo##o#oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...........",
    "..#######o###o###o#o#o#o#o###o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo########...........",
    "...#####o#o#o#o#o#ooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo#o####............",
    "...########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooo#############ooo###o#####............",
    "....######o#o#o#o#o#oooooooooooooo#############ooooooooooooooooooooooooooooooo######o#o########oo#o#####.............",
    ".....########o###o###o#o#o#o#o#o######o##########o#ooooooooooooooooooooooooo###ooooooooooo#o#####o######.............",
    "......######o#o#o#o#o#ooooo#oo###oooooooooooooo####oooooooooooooooooooooooo##oooooooooooooooooo########..............",
    "......#########o###o###o###o###ooooooooooooooo#o#####ooo#ooooooooooooooooo##oooooooooooooooooo#o######...............",
    ".......#######o#o#o#o#o#o#o###oooooooooooooooooooo###ooooooooooooooooooooo#oooooooooooooooooooooo#####...............",
    "........#########o###o###o###ooooooooooooooooooo#o###o#ooo#ooo#ooo#ooooooo##oooooooooooooooooo#o#####................",
    "..........########o#o#o#o#o###ooooooooooooooooooooo##oooooooooooooooooooo##ooooooooooooooooooooooo###................",
    "...........############o#####o#ooooooooooooooo#o#o#o###o#ooo#ooo#ooo#ooo#o###o#oooo#ooooo##o#o#o####.................",
    "............##########o#o#o###ooooooo#ooooo#ooooooo###o#o#o#oooooooooooooo##oooooo###ooo###oooooo###.................",
    "..............###########o#####o#o#o###o#o###o#o#o###o###o###o###o###o###o###o#o#o#####o#####o#o####.................",
    "................###############ooooo####oo####oooo####o#o#o#o#o#o#o#o#o#######ooooo###ooo###ooo####..................",
    "..................###############o#o#####o#####o#######o###o###o#################o#o###o#o########...................",
    "....................##############oooo###ooo##########################################o##########....................",
    ".......................########################################################################......................",
    "...........................#################################################....#############........................",
    "................................#####################################.................#..............................",
    "........................................##################..........................................................."
  ] };

  const head = { x: 4, y: -1, rows: [
    ".....................############....................................................................................",
    "..................##################.................................................................................",
    "................######################...............................................................................",
    "..............##########################.............................................................................",
    "............############oooo##############...............................................#...........................",
    "...........########o#o#o#o#o#o#o#o#########.........................................###########......................",
    ".........########oooooooooooooooooooo#######......................................###############....................",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#######...................................#########o#########..................",
    ".......#######oooooooooooooooooooooooooo###################################....#####ooo#ooo#ooo#####.................",
    ".......######o#o#o#ooooooooooo#o#o#o#o#o###########################################o#o#o#o#o#o#o#####................",
    "......#####ooooooooooooooooooooooooooooooo########################################o#o#o#o#o#o#o#o#####...............",
    ".....######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#####..............",
    "....#####ooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o##############o##########ooo#####.............",
    "....#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#####............",
    "...#####ooooooooooooooooooooooooooooooooooooo###o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o########ooooo####o#o####............",
    "...####o#o#ooooooooo#########o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o###########o###o#o####...........",
    "..#####oooooooooooo#############ooooooooooooo####oooooooooooooooooooooooooooooooo#o#o###########o###ooo###...........",
    "..#####o#oooooooo##################o#o#o#o#o#o###ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########o###o#####..........",
    ".#####oooooooooo###################ooooooooooo####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###########o#o####..........",
    ".######o#oooooo######oooooooo########o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######o###o#o###..........",
    ".####ooooooooo######ooo#ooo#ooo######ooooooooo####ooooooooooooooooooooooooooooooooooooooo#o######oo##oo####..........",
    "#####o#o#oooo######ooo#o#o#o#o#o#######o#o#o#o####oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###..........",
    "#####oooooooo#####ooo#ooo#ooo#ooo#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########o####..........",
    "#####o#ooooo#####ooo#o#o#o#o#o#o#o#####o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o####.........",
    "#####ooooooo#####oo#ooo#ooo#ooo#ooo####ooooooo####ooooooooooooooooooooooooooooooooooooooooooooo######oo####..........",
    "#####o#ooooo#####o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###..........",
    "#####ooooooo######ooo#ooo#ooo#ooo#o###oooooooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o####..........",
    "#####o#ooooo#####o#o#o#o#o#o#####o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###..........",
    "#####ooooooo####ooo#ooo#ooo##########ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooo#o########..........",
    "#####o#ooooo#####o#o#o#o#o#o#########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#######..........",
    ".####ooooooo####o#ooo#####oo########ooooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#######...........",
    ".####o#o#ooo#####o#o#####o#o#o#######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o######...........",
    ".#####oooooo#####oo#####oooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    ".######o#ooo#####o#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o######...........",
    "..####ooooooo##########oooooooooooooooooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#####...........",
    "..#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o###o###o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#####..........",
    "...#####ooooooooooooooooooooooooooooooooooo#ooooooooooo#ooooooooo#ooooooooooooooooooooooooooooooooooo######..........",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#####..........",
    "....#####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o####..........",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o######.........",
    ".....#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#######........",
    ".......#####o#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#o#######.......",
    ".......####o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o######.......",
    "......######oo#oo#oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######......",
    "......#####o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o######.....",
    ".....#####o#o#oo###oo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#o#####.....",
    ".....######o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#####....",
    ".....#####ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o######...",
    "....######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####...",
    "....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####..",
    "...#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####..",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######.",
    "...#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooo#oooooooooo#ooo#ooo#o########.",
    "...#####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooo###o#o#####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#o#o###o#o#o######.",
    "...#####o#o#o#ooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo##ooooooo#o#####.",
    "...######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo#ooo#ooo#####..",
    "...#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooo#o####..",
    "....#####o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooo#o#o#o#o#o#####..",
    "....####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo###ooooooo#oooooo##############.",
    "....#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo####oooo####ooooo#ooooo#########",
    "....######o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooo#############ooooooooooo#o#######.",
    ".....####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####################ooooooooooo#o#####....",
    ".....#####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########oo######ooooooooooo#o######....",
    "......#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######oooooooooooooooooooooo######.....",
    "......######o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo#o#####.....",
    ".......######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####......",
    "........######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######.......",
    "........#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######........",
    ".........#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######.........",
    "..........#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######..........",
    "...........#######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######...........",
    "............#######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######............",
    ".............#######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.............",
    "..............#########o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########..............",
    "...............#########o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o########................",
    "................###########o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o##########.................",
    "..................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...................",
    "....................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....................",
    ".......................#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.......................",
    ".........................####################################o#o#o##########################.........................",
    "............................#############################################################............................",
    ".................................#####################################################...............................",
    "..........................................########################################...................................",
    "....................................................#######################.........................................."
  ] };

  const cheek = { x: 13, y: 47, rows: [
    ".........................oo...........................",
    "...................#ooo#ooo#ooo#o.....................",
    "................oooooooooooooooooooo..................",
    "..............ooo#ooooooooooooooooooo#................",
    ".............ooooooooooooooooooooooooooo..............",
    "......##...#oooooooooooooooooooooooooooooo............",
    "....#####.oooooooooooooooooooooooooooooooooo..........",
    "...#######ooooooooooooooooooooooooooooooooooo.........",
    "..######oooooooooooooooooooooooooooooooooooooo........",
    ".#######oooooooooooooooooooooooooooooooooooooooo......",
    ".######ooooooooooooooooooooooooooooooooooooooooo......",
    "######ooooooooooooooooooooooooooooooooooooooooooo.....",
    "#####.oooooooooooooooooooooooooooooooooooooooooooo....",
    "#####oooooooooooooooooooooo#o#o#o#o###oooooooooooo....",
    "#####ooooooooooooooooooooooooo##ooo##oooooooooooooo...",
    "####o#ooooooooooooooooooo#o#o###o#o#o#o#ooooooooooo...",
    "####ooooooooooooooooooooooooo#oooo#oooooooooooooooo...",
    "#########oooooooooooooooooo#o#o#o#o#o#ooooooooooooo...",
    "####ooooo######ooooooooooooooooooooooooooooooooooooo..",
    "####o#ooooooooo######oooooooooooooooooooooooooooooo...",
    "####oooooooooooooooo####oooooooooooooooooooooooooooo..",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo#..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..##ooo#oooooooooo###oooooooooooooooooooooooooooooo#o.",
    "..###oooooooo#####ooooooooooooooooooooooooooooooooooo.",
    "..####ooo####oooooooooooooooooooooooooooooooooooo#ooo#",
    "...######oooooooooooooooooooooooooooooooooooooooooooo#",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#o.",
    "....###ooooooooooooooooooooooooooooooooooooooooooooo..",
    ".....###o#ooo#ooooooooooooooooooooooooooooooo#ooo#oo..",
    ".....####oooooooooooooooooooooooooooooooooooooooooo...",
    "......####o#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo...",
    ".......####ooooooooooooooooooooooooooooooooooooooo....",
    "........######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo.....",
    ".........######oooooooooooooooooooooooooooooooo.......",
    "...........######oo#ooo#ooo#ooo#ooo#ooo#ooo#o#........",
    "............########ooooooooooooooooooooooo##.........",
    "..............################ooo#ooo######...........",
    "...............##########################.............",
    "..................#####################...............",
    ".....................###############.................."
  ] };

  const eyes = { x: 56, y: 37, rows: [
    ".........#....................................#......",
    "......#######...............................#####....",
    "....###########............................#######...",
    "...#############..........................#########..",
    "...########o####..........................#########..",
    "..#######ooooo###........................###########.",
    ".########ooooo####.......................#####ooo###.",
    ".#######ooooooo###.......................#####ooo###.",
    ".########ooooo####.......................#####ooo###.",
    ".########ooooo####......................#############",
    ".########ooo######.......................###########.",
    "###################......................###########.",
    ".#################.......................###########.",
    ".#################.......................###########.",
    ".####ooo##########........................#########..",
    ".####ooo##########........................#########..",
    ".####ooo##########.........................#ooo###...",
    "..###############...........................#####....",
    "...#############..............................#......",
    "...#############.....................................",
    "....###ooo#####......................................",
    "......#######........................................",
    ".........#..........................................."
  ] };

  const blink = { x: 56, y: 44, rows: [
    "............................................######...",
    "..........................................#########..",
    ".....#########...........................###########.",
    "...#############........................####.....####",
    "..###############.......................###.......###",
    ".#####.......#####.......................#.........#.",
    "####...........####..................................",
    ".#...............#..................................."
  ] };

  const nose = { x: 84, y: 54, rows: [
    "..############..",
    ".###ooooooo####.",
    "#o#ooo#o#o#o#o##",
    ".#ooo#ooo#ooo##.",
    "..#o#o#o#o#o##..",
    "...#ooo#ooo##...",
    "....#o#o#o##....",
    ".....######.....",
    "......####......"
  ] };

  const paw = { x: 50, y: 74, rows: [
    "........................########.........",
    ".....................##############......",
    "..................##################.....",
    "...............#############o########....",
    ".............##########o#ooo#ooo######...",
    "..........#########oooo#ooooo#ooooo####..",
    "........#########o#o#o###o#o###o#o#o####.",
    ".....#########oooooooooo#ooooo#oooooo####",
    "...##########ooo#ooooooo#ooo#o#o#ooo#####",
    "..#######oooooooooooooooo#ooooo#ooooo####",
    ".######o#o#ooooooooooooo###o#o###o#o####.",
    "###ooooooooooooooooooooooo#ooooooooo####.",
    "###o#ooooooooooooooooooooo#o#ooo#ooo####.",
    "###oooooooooooooooooooooooooooooooo####..",
    "###ooooooooooooooooooooooo#o#o#o#o####...",
    "###oooooooooooooooooooooooooooooo####....",
    "###ooooooooooooooooooooo#ooo#ooo####.....",
    "####ooooooooooooooooooooooooooo####......",
    "#####ooooooooooooooo#o#o#o#o#o####.......",
    ".####ooooooooooooooooooooooo#####........",
    "..###ooo#ooooooo#ooo#ooo#o######.........",
    "...###oooooooooooooooooo#######..........",
    "....#####o#o#o#o#o#o#########............",
    ".....#####ooooooo###########.............",
    "......###################................",
    ".......################..................",
    "........###########......................"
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

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64;
    const puff=pulse(t,5,16,21,31)+.7*pulse(t,34,42,46,55);
    const shut=pulse(t,18,20,22,24)+pulse(t,48,49,50,52);
    const twitch=t%16,n=twitch<7?R(sin(twitch*2)):0;
    paint(body);
    paint(head);
    stretch(cheek,64,61,1+puff*.21,1+puff*.15);
    if(shut>.8)paint(blink);
    else stretch(eyes,81,48,1,1-shut);
    paint(nose,0,n);
    paint(paw);
    return canvas;
  };
})();
return hamster_plain_mono;
},
function(){
const beaver_plain_mono = (() => {
  // ビーバー　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -1, y: 60, rows: [
    "...........##########..........................................",
    ".........################......................................",
    ".......####################....................................",
    ".....########################..................................",
    "....###########################................................",
    "...########o#o#o#o#o#o##########...............................",
    "...#############o#o###############.............................",
    "..#####o#ooo#oooo###oo#o#o#########............................",
    ".########oo#o#o#o#o#o#o#o############..........................",
    ".####o#o#ooo#o#o##o##ooo#o#o#o########.........................",
    "#######ooo##o#o##oo###o#oo#o###########........................",
    "#####o#oooo##o##oooo#o####oo#o#o#o#######......................",
    "########o#o####oo#o#o#o##oo#o#o###########.....................",
    "#####o#o#o#o#####o#o#o##o##o#o#o#o#o########...................",
    "######o#o#o##oo###o#o##oo###o#o##o###########..................",
    "#####o###o##oooo###o##oo#ooo####oooo#o#########................",
    "######o####oo#o#o####oo#o#o#o##oo#o#o#############.............",
    "#####o#o###o#o#o#o#####o#o#o##o##o#o#o#o#o#############........",
    "#########o##o#o#o##oo###o#o##oo###o#o######################....",
    "#####o##oooo##oo##oo#oo##o##oooo#o####oo#o#o#o###############..",
    "########o#o#o####oo#o#o####oo#o#o#o##oo#o#o###################.",
    "#####o#o#o#o#o###o#o#o#o#####o#o#o##o##o#o#o#o#o#o#o##########.",
    ".#########o#o##o##o#o#o##oo###o#o##oo###o#o##oo################",
    ".######o#ooo##oo#o###o##oooo###o##oo#ooo####oooo#o#o#o#o#o#####",
    "..########o##oo#o#o####oo#o#o####oo#o#o#o##oo#o#o#o###o########",
    "..#####o#o##oo#o#o#o###o#o#o#o#####o#o#o##o##o#o#o##oo#o#o#####",
    "...###########o#o#o##o##o#o#o##oo###o#o##oo###o#o##oo#o#######.",
    "...######o#o#o#o#o##oooo##oo##oo#oo##o##oooo#o####oo#ooo#o####.",
    "....############o##oo#o#o####oo#o#o####oo#o#o#o##oo#o#o#######.",
    ".....######o#o#o#o#o#o#o#o###o#o#o#o#####o#o#o##o##o#o#o######.",
    "......##############o#o#o##o##o#o#o##oo###o#o##oo###o#o#######.",
    ".......######o#o#o#o#ooo##oo#o###o##oooo###o##oo#ooo###o######.",
    "........################o#o#o#o####oo#o#o#o##oo#o############..",
    ".........########o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####..",
    "..........###################################################..",
    "............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    ".............###############################################...",
    "...............################o#o#o#o#o#o#o#o#############....",
    "..................#######################################......",
    "....................###################################........",
    ".......................##############################..........",
    "...........................#####################...............",
    "......................................#........................"
  ] };

  const body = { x: 23, y: 31, rows: [
    ".................................##########..........................................",
    ".............................##################......................................",
    "..........................#######################....................................",
    "........................###########################..................................",
    "......................###############################................................",
    "....................###################################..............................",
    "...................##########o#o#o#o#o#o#o#o#o#o########.............................",
    ".................#####################o#o#################...........................",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........................",
    "...............#############o###o#o#o#o#o###o###############.........................",
    "..............#######o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#######........................",
    ".............###########o#o#o#o#o#o#o#o#o#o#o#o##############........................",
    "............#######o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######.......................",
    "...........#############o#o#o#o#o#o#o#o#o###o##################......................",
    "..........#######o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######.....................",
    ".........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o##################....................",
    ".........######o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####....................",
    "........############o#o#o#o#o#o#o#o#o#o#o###o#####################...................",
    "........#####o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######...................",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################..................",
    "......#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################.................",
    ".....######o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################................",
    "....#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################...............",
    "...######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...............",
    "...####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..##########o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######################..............",
    "..#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..............",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".#######o#o#o#o#o#o###########o#o#o#o###o###o###o######################..............",
    ".######o#o#ooo#oo##############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".#######o#o#o#o#################o#o#o#o#o#o#o#o#o#o#####################.............",
    ".####o#o#o#o#o###ooooooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".#######o###o###o#o#o#o#o#o#o#o#####o###o###o###o#######################.............",
    "#####o#o#o#o#oo##o#o#o#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "########o#o#oo##o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####################.............",
    "#####o#o#o#oo##o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "########o#o#####o###o###o###o###o#######o###o###o#######################.............",
    "#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###################.............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "########o###o###o###o###o###o###o#######o###o###o###o###################.............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###################.............",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "########o###o###o###o###o###o###o#######o###o###o###o##################..............",
    "#####o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o##################..............",
    ".####o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".###########o###o###o###o###o###o###########o###o###o####################............",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "..##########o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#######################.........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######........",
    "...#################o###o###o###o#######o###o###o#############################.......",
    "...######o#o#############o#o#o#o#o#####o#o#o#o#o#############o#o#######o#######......",
    "....######################o#o#o#o#####o#o#o#o#o#####################o#o#########.....",
    "....#########o#o#o#o#o#####o#o#o#o###o#o#o#o#o###o#o#o#o#o###########o#ooo###o###....",
    ".....#######################o###o###o###o###o#############################o#######...",
    "......#######o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o###o###o#######..",
    ".......#######o###o#o#o###o###o#o#o#o#o#o#########o###o#o#o###o#####################.",
    "........###o#ooooo#o#ooooo#o###o#o#o#o#o#o#o###o#ooooo#o#ooooo#o#####o#######o######.",
    ".......#################o###################################o########################",
    ".......####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o##oo###o#####",
    ".......###o###o###o###o###o###o###############o###o###o###o###o###o#######oo#########",
    "......#####o#o#o###o#o###o#o#o#o#########o#####o#o#o###o#o###o#o#o#o#######o#o######.",
    "......#############################################################################..",
    ".......####o#o#o###o#o###o#o#o#o###############o#o#o###o#o###o#o#o#o##############...",
    "........######o####oo#o##oo###o###################o####oo#o##oo###o##############....",
    ".........####o#o#o##oo#o##oo#o###################o#o#o##oo#o##oo#o##############.....",
    "..........########################............########################...............",
    "...........######################..............######################................",
    "............####################................####################.................",
    ".............##################..................##################.................."
  ] };

  const head = { x: 40, y: 16, rows: [
    "...........................................................#.......................",
    ".......................................................#########...................",
    "......................................................###########..................",
    "............#######.................#######.........###############................",
    "..........############.........############################o########...............",
    "........################....##########################o#o#o#o#o#o###...............",
    ".......####################################################o#o#o#o###..............",
    "......######ooo#ooo#############################################o#####.............",
    ".....####o#o#o#o#o#o#o################################################.............",
    "....####o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###########o####............",
    "...####o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o#########o###............",
    "..####o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o##########............",
    "..###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#############............",
    ".#####o#o#o#o#####o#o#o#ooo#o###o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o########............",
    ".####o#o#o#o#########o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    ".###ooo#oo###oooooo###o#oooooo###oooooooooooooooooooooooooooo#o#o#######...........",
    "#####o#o#o##o##########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "####o#o#o##o############o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######..........",
    "#####o#o##o##############o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "####ooo#o###############ooo#ooo###ooooooooooooooooooooooooooooooo#o#o#####.........",
    "#####o#o#################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "####o#o#o###############o#o#o#o####oo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o######........",
    "#####o#o#################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".###ooo#o###############ooo#ooo###ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".####o#o###########o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    ".#####o#o#########o#o#o#o#o#o#o###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..#####o#o#########o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "..####o#ooo######oo#ooo#oooo###oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "...####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "......####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".......####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############....",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooo#######...",
    "..........####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###############o#o#o###ooooooooo#o####..",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#########################ooooooooooo######.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#########oooooooo##########ooooo#o#ooo###o###.",
    "........#####o###o#o#o#o#o#o#o#o#o#o#######o#o#ooo#o#o#o#o#######oo###############.",
    "........####o#o#o#o#o#ooo#o#o#o#o#o#####ooooooooooooooooooooo###o###o###o###o######",
    ".......############o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#o#o#o####################.",
    "......######o#o#o#o#o#ooo#o#o#o#o###ooooooooooooooooooooooooo#####o###o###o###o###.",
    "......#######o###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#oo######################",
    ".....#####o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooo#######o#######o######",
    ".....################o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#######################",
    "......########o#o#o#o#o#o#o#o#o##oooooooooooooooooo###ooooooo###o##################",
    "......#######o###o###o#o#o#######o#ooo#ooo#ooo#ooo#####ooo#oo####o#################",
    ".......#####o#o#o#o#o#o#o#o#o######ooooooooo###oooo###ooooooo###ooooooo#ooooo######",
    "......#################o#o#o#o###oo######ooo###o#ooo#ooo#ooo#####o#o#o#o#o#o#o####.",
    "......####o#o#o#o#o#o#o#o#o#o####ooooooo###o###ooooooooooooo###ooooooooooooooo####.",
    ".....####o###o###o###o###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o####.",
    "......########o#o#o#o#o#o#o#o####oooooooooooooooo###oooooooo###ooooooooooooooo###..",
    "......#######################o###o#o#ooo#ooo#ooo#####ooo#ooo###o#o#o#o#o#o#o#o###..",
    ".......#######o#o#o#o#o#o#o#o#o##ooooooo###oooooo###oooooooo###oooooooooooooo####..",
    "........#####o###o###o###o###o#####o####oo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o####...",
    ".......#####o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooo####ooooooooooooo####...",
    "........#############################o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####....",
    "........######o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooo###oooooooooooo#####.....",
    ".........########o###o###o###o###o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######.....",
    "..........########o#o#o#o#o#o#o#o#o####ooooooooooooooooooo##ooooooooooo######......",
    "...........##############################o#o#o#o#o#o#o#o#o#####o#o#o########.......",
    "............########o#o#o#o#o#o#o#o#o######ooooooooooooo###################........",
    ".............############o###o###o###o#########o#o#o#o#####oo#############.........",
    "...............###########o#o#o#o#o#o#o#o##################ooo###########..........",
    ".................#######################################o##ooooooo#o####...........",
    "...................###########o#o#o#o#o#o#o#o#o#####ooooo##ooooooooo###............",
    ".....................################o###o###o#####oooooo##ooooooo#o###............",
    ".......................#################o#o#o#o#o##oooooo##ooooooooo###............",
    ".........................##########################oooooo##ooooooooo###............",
    "............................#######################oooooo##oooooo#oo###............",
    "................................###################oooooo##ooooooooo###............",
    "....................................###############oooooo##ooooooooo###............",
    "................................................###oooooo##oooooooo####............",
    ".................................................#####oooo####oooo####.............",
    "..................................................###################..............",
    "...................................................#################...............",
    ".....................................................######..######................",
    ".......................................................###.....###................."
  ] };

  const eye = { x: 79, y: 36, rows: [
    "..........o#.........",
    "......oo#######......",
    ".....#o#########.....",
    "....oo###########....",
    "...#o#######ooo###...",
    "..ooo######ooooo##o..",
    "..o########ooooo###..",
    ".ooo#######ooooo###o.",
    ".#o########oooo#####.",
    ".ooo#######ooo#####o.",
    ".#o#################.",
    "oooo###############oo",
    ".#o#################.",
    ".ooo###############o.",
    ".#o#################.",
    ".oooo###oo########oo.",
    "..o#o#####oo######o..",
    "..oooo###########oo..",
    "...#o#o##ooo####o#...",
    "....oooo#######oo....",
    ".....#o#o#o#o#o#.....",
    "......ooooooooo......",
    "..........o.........."
  ] };

  const lid = { x: 79, y: 42, rows: [
    "..................#..",
    "..#..............###.",
    ".####...........#####",
    "######........######.",
    ".########...########.",
    "..#################..",
    "...###############...",
    "....oo###########....",
    "......ooo######......",
    "........#oo##........"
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const sweep=pulse(t,4,20,23,43)+.35*pulse(t,44,49,49,56);
    const lift=R(6*sweep);
    paint(tail,0,0,(x,y,c)=>dot(x,y-R(lift*max(0,48-x)/19),c));
    paint(body);
    paint(head);
    const blink=pulse(t,19,21,23,25)+pulse(t,48,49,49,51);
    if(blink>.8)paint(lid);
    else stretch(eye,90,46,1,1-blink);
    return canvas;
  };
})();
return beaver_plain_mono;
},
function(){
const guineapig_mono = (() => {
  // モルモット　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 13, y: 79, rows: [
    "...............................................................................##................",
    "..............................................................................####...............",
    "............................................................................#######..............",
    "..........................................................................##########.............",
    "...............................##.......................................#######o######...........",
    "..............................####.....................................#######o#o#########.......",
    "............................#######...................................#####o#o#o#o###########....",
    "..........................##########.................................#####o#o#o#o#o###########...",
    "........................#######o######........................##....###o#o#o#o#o#o#o#o#########..",
    "...........##..........#######o###########...................####...####o#o#o#o#o#o#o#o#o#o#####.",
    "..........####........#####o#o#o#o###########..............#######..#####o#o#o#o#o#o#o#o#o#o#####",
    "........#######......#####o#o#o#o#o###########...........##########.####o#o#o#o#o#o###o#o#o#o####",
    "......##########....###o#o#o#o#o#o#o#o#########........#######oo#########o#o#o###o#o##oo#o#o#o###",
    "....########o#####..######o###o###o###o###o#####......######o#o#o#######o#o#o#o##oo#o#ooo#o#o####",
    "...######ooooo###########o#o#o#o#o#o#o#o#o#o#####....#####oooooooo#######o#o#o#o##oo###o#o#o#####",
    "..######o#o#o#o#########o#o#o#o#o#o###o#o#o#o####...####o#o#o#o#o#o#########o#o#o#o#o###o#o#####.",
    ".####ooooooooooo#########o#o#o###o#o##oo#o#o#o###..###oooooooooooooooo#########################..",
    "####o#o#o#o#o#o#o#o#######o###o##oo###oo##o######..#####o#o#o#o#o#o#o#o#o#o###################...",
    "####oooooooooooooooooooo###o#o#o##oo###o#o#o#####..####ooooooooooooooooooooo#################....",
    "####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#####...#####o#o#o###o#o#o#o#o#o################......",
    "####ooooooo#oooo#oooooooo######################....####ooooooo##ooo##oooooooo###.................",
    "####o#o#o#o##oo###o#o#o#o#####################......####o#o#o#o#ooo##oo#o#o#o###.................",
    ".###oooooooo#oooo#oooooooo###################.......###oooooooo##ooo##oooooo####.................",
    ".###o#o#o#o###o#o##oo#o#o##################.........####o#o#o#o###o#o#o#o#o####..................",
    ".###ooooooooo#oooo#ooooo####........................##########################...................",
    ".##########################..........................########################....................",
    "..########################............................######################.....................",
    "...######################..............................###################.......................",
    "....###################.........................................................................."
  ] };

  const cavy = { x: -1, y: 12, rows: [
    "........................................................................##################..................................",
    "....................................................................##########################..............................",
    "..................................................................##############################............................",
    "................................................................##################################..........................",
    "..............................................................##############o#o#o#o#o#o############.........................",
    "............................................................###########o#o#o#ooo#o#o#o#o#o#o#########.......................",
    "..........................................................##########o#o#ooo#o#o#o#o#o#ooo#o#o#########......................",
    "........................................................#########ooo#ooooo#o#o#o#o#o#o#ooooo#ooo########....................",
    ".......................................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o########...................",
    ".....................................................########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o########..................",
    "...................................................#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######.................",
    "......................................####################oo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#####.................",
    ".................................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####................",
    "..............................#########################o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####...............",
    "............................##########################o#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#####..............",
    ".........................#################oo#ooo#ooo###########o#o#o#o#o#o###########o#ooooooooooooooooo######..............",
    ".......................#############o#o#o#####o#o#o###############o#o#o################oooooooooooooooo#o######.............",
    ".....................############o############ooo######o#o#o#######o#o###################ooooooooooooooo#o######............",
    "....................##########o##############oo#######o#ooo###o###############o###o###o###ooooooooooooo#o#o#####............",
    "..................#########o#o###o#o#o#o#o##ooo####o#ooooooo#o#o###########o#o#o#o#o#o#o###ooooooooooooooooo#####...........",
    ".................#########o################oo#o####oooooooo#################################ooooooooooooo#o#o####...........",
    "................#######o#o###o#o#o#o#o#o##oooo###ooooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o######..........",
    "...............#######o#o#########o#o####oo#oo###oooooo###o###o###o#######o###o###o###o###o##oooooooooooooo#o#####..........",
    "..............#######oo##o#o#o#o#o#o#o######o###oooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#####.........",
    ".............#######o#######o#o#o#o#########o##oooo###o#o#o#o##################################oooooooooooooo#o####.........",
    "............#######oo##o#o#o#o#o#o#o###########ooo#o#o#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o###o#ooooooooooooo#o######........",
    "...........#####o#o#######o#o#o#o#############ooooo#o#o#o#o#o#o###o#######o###o###o###o#######o#ooooooooooooo#o#####........",
    "..........#######oo##o#o#o#o#o#o#o###o#o######oooo#o#ooo#####ooo#o#o#o#####o#o#o#o#o#o#o########oooooooooooooooo#####.......",
    ".........#######o#####o#o#o#o#o#o#############ooo###o#####o###o#o################################oooooooooooo#o######.......",
    "........#######oo##o#o#o#o#o#o#o#o#o#o####o##o#o#o#ooo#ooo#oo##ooo#o#o###########################ooooooooooooo#o#####.......",
    "........######o#######o#o#o#o#o###########o###o###o#o#o#o#o#o###o#o##############################oooooooooooooo#o#####......",
    ".......######oo##o#o#o#o#o#o#o#o#o#o#o####o##o#o#o#o#ooo#ooo#o#o#ooo#o############################oooooooooooooo######......",
    ".......#####o#######o#o#o#o###############o#########o#o#o#o#o###o#o###############################ooooooooooooo#o#####......",
    "......#####o###o#o#o#o#o#o#o#o#o#o#o#o###oo####o#o#ooo#ooo#ooo##oo#o#o############################oooooooooooooo#o####......",
    "......####o#o#####o#o#o#o################o####o###o#o#o#o#o#o#o#o#o###############################ooooooooooooooo######.....",
    ".....#####oo###o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#ooo#ooo#o############################oooooooooooooooo######....",
    ".....#####oo######o#o#######################o###############o#o#o#o###############################ooooooooooooooo#o#####....",
    "....#####o###o#o#o#o#o#o#o#o#o#o#o#o########oo#####o#o#o#o#o#o#ooo#o#o############################oooooooooooooooo#o#####...",
    "....####o#######o#o#########################ooo#######o###o###o#o#o###############################ooooooooooooooooo######...",
    "...######o###o#o#o#o#o#o#o#o#o#o#o#o#######oooooo######o#o#o#ooo#ooo#o############################oooooooooooooooooo######..",
    "...#####o##################################oooooooo###########o#o#o##############################oooooooooooooooooooo#####..",
    "..#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo#####o#o#o#ooo#o#o###########################ooooooooooooooooooo#o####..",
    "..######o###################################ooooooo#o#o###o###o###o#############################ooooooooooooooooooooo######.",
    "..####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo#ooooo#####o#o#o#o###########################ooooooooooooooooooooo#o#####.",
    "..####o####################################oooooooo#o#o#o######################################oooooooooooooooooooooo#o####.",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o########oooooooo#ooo#ooo#####o#o#o#########################ooooooooooooooooooooooooo#####.",
    ".#####o###################################ooooooooo#o#o#o#o##########################oo#####ooooooooooooooooooooooooo#o####.",
    ".####oo####o#o#o#o#o#o#o#o#o#o#o##########oooooooo#ooooooooooo#####################oooo###ooooooooooooooooooooooooooooo#####",
    ".#####o###################################ooooooooo#o#o#o#o#o#o#####o#ooooooo###ooooooooooooooooooooooooooooooooooooo#o#####",
    ".####o###o#o#o#o#o#o#o#o#o#o#o###########ooooooooo#ooo#ooo#ooo#ooo#o#o#ooooo##oooooooooooooooooooooooooooooooooooooooo######",
    "########################################ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o####.",
    "#####o###o#o#o#o#o#o#o#o#o#o############oooooooooooooooooooooooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#oo####.",
    "########################################o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#ooooooo#o####.",
    "#####o###o#ooo#o#o#o#o#o###############ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#ooo#ooo#ooooooooooooooooooooooooooo###ooooo#o#####.",
    "###########oo###########################ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo##oo##oooooooooooooooooooooooooo####ooo##o######.",
    "#########o#o#o#o#o#o#o#o##############oooooooooo#ooooooooooooooooo#o#o#o#oo#ooo#ooooooooooooooooooooooooooo###ooo##o#o####..",
    "####o##oo#oo#oo#######################ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#oo#ooo#ooooooooooooooooooo##ooooo####ooo##o#o#####..",
    "######oo#ooooo#o#o#o#o################oooooooooo#o#ooo#ooo#ooo#ooo#o#o#o#oooooooooooooooooooooooo################o#o#####...",
    "####o####oo##########################oo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooo#########oooo#o#o######...",
    "#####o###o#o#o#o#o#o#################ooooooooooo#o#ooooooooooo#ooo#o#o#oooooooooooooooooooooooooooo#######oooooo#ooo####....",
    "####o#################################ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "#####o###o#o#o#o#o#o#################ooooooooo#o#o#ooo#ooo#ooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#####.....",
    "####o################################oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o######.....",
    "#####o#######o#o#o###########oo######ooooooooo#o#o#o#o#o#o#ooo#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######......",
    "##############################o#######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.......",
    "#####o###########o###################ooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#######.......",
    ".#####o#######################o######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######........",
    ".####oo######################oo######ooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#######.........",
    ".#####o#######################o#######ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######..........",
    "..#####o###################o###ooo####oooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#########...........",
    "..######o###################o#o###o###o#ooo#ooo#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o##########.............",
    "..#####o#o###################ooo###o##oooooooooooo#ooooo#o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo##########..............",
    "...#####o#o###################o#o######oo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#########................",
    "...######o#o####################o######ooooooooooooooooo#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o##########..................",
    "....######o#o#################o#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#########....................",
    ".....#####oo#o################o#########oooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo##########......................",
    "......######o#o########################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###########........................",
    "......#######o#o#############o########oooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o############..........................",
    ".......#########o#o##################oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############............................",
    "........#########ooo#oo##############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##################..............................",
    "..........##########o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.................................",
    "............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################....................................",
    ".............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################........................................",
    "...............##############ooo#ooo#ooo#ooo#ooo#ooo#ooo########################............................................",
    ".................###################o#o#o#o#o#o##########################...................................................",
    "....................#################################################.......................................................",
    "......................###########################################...........................................................",
    "..........................##################################................................................................",
    "...............................######################......................................................................."
  ] };

  const eye = { x: 75, y: 35, rows: [
    ".........o.........",
    "......o#o###o......",
    "....ooo#######o....",
    "...#o###########...",
    "..ooo######ooo##o..",
    "..o#######ooooo##..",
    ".oo#######ooooo###.",
    ".oo#######ooooo###.",
    ".oo#######oooo####.",
    ".#o#######ooo#####.",
    "oo#################",
    ".oo###############.",
    ".oo###############.",
    ".#o####o##########.",
    ".oo###ooo#########.",
    "..o####o#########..",
    "..ooo###########o..",
    "...#o###ooo#####...",
    "....ooo#######o....",
    "......o#oo##o......",
    ".........o........."
  ] };

  const blink = { x: 74, y: 42, rows: [
    "..................o..",
    "..o..............ooo.",
    ".oooo...........ooooo",
    "oooooo........oooooo.",
    ".ooooooo....ooooooo..",
    "..oooooooooooooooo...",
    "...oooooooooooooo....",
    "....oooooooooooo.....",
    ".....oooooooooo......",
    "........oooo........."
  ] };

  const nose = { x: 85, y: 52, rows: [
    ".......................######......",
    "....................############...",
    "...................##############..",
    "..................#####ooo#ooo####.",
    ".................###ooooooo#o#o####",
    "................##oo#ooo#ooo#ooo###",
    ".................###o#o#o#o#o#o###.",
    "####..............##oo#ooo#ooo###..",
    "...######..........###o#o#o#o###...",
    ".........######.....##oo#ooo###....",
    "..........###.####...#########.....",
    "...........#..........#######......",
    "................##....#####........",
    "............####......####.........",
    ".........###.........###...........",
    ".....####............###...........",
    "...##.................#............"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,breath=(1-cos(t*PI/15))/2;
    const sniff=R(sin(t*PI/3)*pulse(t%30,2,5,13,17));
    const y=-2*R(1.5*breath);
    paint(feet);
    stretch(cavy,60,88,1,1+.05*breath);
    paint(t===21||t===22||t===47?blink:eye,0,y);
    paint(nose,0,R(y*.5)+2*sniff);
    return canvas;
  };
})();
return guineapig_mono;
},
function(){
const ferret_mono = (() => {
  // フェレット　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -2, y: 43, rows: [
    "........####................................",
    "......########..............................",
    "....############............................",
    "...##############...........................",
    "...#######o######...........................",
    "..################..........................",
    "..######o###o#####..........................",
    ".########o#o#######.........................",
    ".#####o#ooo#o#o####.........................",
    "#########o##########........................",
    "########o#ooo#######........................",
    "#######o#o#o#o######........................",
    "######o#o#ooo#o#####........................",
    "#########o#o#o#######.......................",
    "####o#o#o#o#o#o######.......................",
    "#######o#o#o#o#######.......................",
    "####o#o#o#o#o#o#o####.......................",
    "#########o###o########......................",
    "####o###o#o#ooo#o#####......................",
    "#########o#o#ooo#######.....................",
    "####o#o#o#o#o#o#o######.....................",
    "#########o###o#########.....................",
    "########o#o#o#ooo#######....................",
    "#########o#o#o#o########.............#......",
    "######o#o#o#o#o#o#o######..........#####....",
    ".############o###o########.......########...",
    ".#######o#o#o#o#ooo#o########.###########...",
    ".##########o#o#o#o#o######################..",
    "..####o#o#o#o#o#o#o#o#o#############o#####..",
    "..###########o###o########################..",
    "..######o###o#o#o#o#o#o#o#######o###o#####..",
    "...##########o#o#o#o#o#o###################.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "....#############o###o###o###o###o#########.",
    "....########o###o#o#o#o#o#o#o#o#o###o######.",
    ".....##############o#o#o#o#o#o#o###########.",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "......###################o###o#############.",
    ".......#########o###o###o#o#o#o#o###o######.",
    "........####################################",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..........##################################",
    "...........#########o###o###o###o###o#######",
    "............###############################.",
    ".............#############o#o#o############.",
    "...............###########################..",
    ".................#######################....",
    "...................###################......",
    ".......................############........."
  ] };

  const paws = { x: 16, y: 56, rows: [
    "............##................................................................................",
    "...........#######...........................................##...............................",
    "..........###########.......................................#######...........................",
    ".........################..................................############.......................",
    ".........###################..............................################....................",
    ".........#####o###o##########.............................####o##############.................",
    ".........#####################............................####################................",
    "..........######o###o###o######............................#####o###o###o######...............",
    "..........#####################............................#####################..............",
    "..........####o###o###o###o####............................#######o###o###o#####..............",
    "........##.####################....................##......#####################..............",
    ".......#########o###o###o#######..................#######...####o###o###o###o###..............",
    "......##########################.................################################.............",
    ".....#############o#o#o#o#o#####................##################o#o#o#o#o######.............",
    ".....####o###########o###o######................#####o###############o###o#######.............",
    ".....###o#o#o#o#########o###o###................####o#o#o#########o#o#o#o#o#o####.............",
    ".....############################...............#################################.............",
    ".....###o#o#o#o#o#o#o#####o######...............####o#o#o#o#o#o#o###o#o#o#o######.............",
    "....#####o###o###o###o###o#######..............######o###o###o#######o###o########............",
    "....####o#o#o#o#o#o#o###o###o####..............#####o#o#o#o#o#o#o###o#o#o#o#o#####............",
    "....#############################..............###################################............",
    "....####o#o#o#o#o#o#o###o#o######..............###o#o#o#o#o#o#o#######o#o#o#######............",
    "....#####o#o#o#o#o#######o########.............######o#o#o#o#o#######o###o########............",
    "....####o#o#o#o#o#o#o###o###o#####.............###o#o#o#o#o#o#o#####o#o#o#o#o#####............",
    "....#####o#o#o#o#o###################..........######o#o#o#o######################............",
    "...#####o#o#o#o#o#o#####o#o###o#######........####o#o#o#o#o#o#o#######o#o#o###o######.........",
    "...######o#o#o#o#o#######o#############.......#######o#o#o#o#o###########o############........",
    "...#####o#o#o#o#o#o#####o###o###o#######......####o#o#o#o#o#o#o#####o###o#o#o###########......",
    "...######o#o#o#o#########################.....#######o#o#o###############################.....",
    "...###o#o#o#o#o#o#o###o#o#o###o###o#######....####o#o#o#o#o#o#########o#o#o###o###o#######....",
    "...######o#o#o###o#########################...###o###o#o#o###o###########o#################...",
    "...###o#o#o#o#o#o#o#####o###ooooooooo#######..####o#o#o#o#o#o#######o###o###o###o###o#######..",
    "..#######o#o#o#######################o###############o#o#####################o#o#o#o#o######..",
    "..####o#o#o#o#o#o#####o###o###o###o###ooo#########o#o#o#o#o#o#########o###o###o###o###oo#####.",
    "..#######o#o#o###o###############################o###o#o#o#############################o######",
    "..####o#o#o#o#o#o#######o###o#######o###o#######o#o#o#o#o#o#o###########o###o#######o###o#####",
    "..#######o#o#########################################o#o######################################",
    ".#####o#o#o#o#o#o#o#o#####o###o#######o#########o#o#o#o#o#o#o#o#######o###o###o#######o###o###",
    ".####o###o#o#o###o###o###########################o###o###o###o################################",
    ".###o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o############################.",
    "#########o##################################################################################..",
    "####o#o#o#o#o#ooo#ooo#o#o#################.#####o#o#o#ooo#ooo#ooo#o########################...",
    "#####o###o###o###o###o######...............######o###o###o###o###o########################....",
    "####o#o#o#o#o#o###o#o#ooo####..............###o#o#o#o#o#o#o#o#o#ooo#####......................",
    "#############################..............#############################......................",
    "####o#o#o#o#o#o###o#o#o#o###...............###o#o#o#o#o#o#####o#o#o####.......................",
    "#####o###o###o#######o######...............######o###o###o###o###o#####.......................",
    "####o#o#o#o#o#o###o#o#o#####...............#####o#o#o#o#o#####o#o#o####.......................",
    ".##########################.................##########################........................",
    "..########################...................########################.........................",
    "...######################.....................######################..........................",
    "....####################.......................####################..........................."
  ] };

  const back = { x: 17, y: 25, rows: [
    "......................................................................######.............",
    "...................................................................############..........",
    ".................................................................################........",
    "...............................................................###################.......",
    "..............................................................#####################......",
    ".............................................................###########o###o#######.....",
    "...........................................................########o#o#o#o#o#o#######....",
    "..........................................................############################...",
    ".........................................................######o#o#o#o#o#o#o#o#o######...",
    "........................................................########o###o###o###o###o######..",
    ".......................................................######o#o#o#o#o#o#o#o#o#o#o#####..",
    ".......................................................#################################.",
    "......................................................#####o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".....................................................#######o###o###o###o###o###o#######.",
    "...................######............................######o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "................#############.......................############o#o######################",
    "..............####################..................#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#####",
    "............########################...............#####o###o#o#o#o#o#o#o###o###o###o####",
    "...........############################............####o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#####",
    "..........###############################.........##########o#o#o#o#o#o#o#o##############",
    ".........######o#o#o#o#o#o#o###############.......#####o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "........########o#o#o#o#o#o#o###o##############.########o#o#o#o#o#o#o#o#o#o#o#o#o########",
    ".......######o#ooo#ooo#ooo#ooo#o#o#o#################o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    ".......#########o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "......#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###########ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    ".....#######o#o#o#o#o#ooo#o#o#o#o#o#o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.",
    ".....######ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o####.",
    "....########o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###########.",
    "....#####o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#####..",
    "...#####o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o######..",
    "...######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..",
    "...#######o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########..",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######...",
    "..######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###o#####...",
    "..#####o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####....",
    "..######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo##########....",
    ".######o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.....",
    ".#######o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#######.....",
    ".####o#ooo#ooo#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####......",
    ".#######o#o#############o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o########......",
    ".####o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o######.......",
    "########o#####o#o#o#######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####........",
    "#####o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#o#####........",
    "############o#o#o#o#o#o#####o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######.........",
    "#####o#o#o#o#ooo#ooo#oo##o#o#ooo#ooooooo#ooooooooooooooooooooooooooo#ooo#o######.........",
    "############o#o#o#o#o#o#####o#o#o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######..........",
    "#####o#o#o#o#o#o#o#o###o#o###o#o#o#ooo#ooo#ooooooooooooooooooooooo#ooo#o######...........",
    "####################################o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#########...........",
    "#####o#o#o#o#o#o#o#o#o#####o###o#o#o#ooo#ooo#ooo#ooooooooooooooo#ooo#o#o#####............",
    "########o###o###o###o###o###########o###o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#######.............",
    "#####o#o#o#o#o#o#o#o#o#o#############o#o#o#ooo#ooo#ooooooooooo#ooo#o#o######.............",
    "############################################o#o#o#o#o#o#ooo#o#o#o##########..............",
    "#####o#o#o#o#o#o#o#o#o###################o#o#ooo#ooo#ooo#ooo#ooo#o#o######...............",
    ".#######o###o###o###o#######################o###o#o#o#o#o#o#o#o#o########................",
    ".####o#o#o#o#o#o#o#o#######........############o#o#ooo#ooo#ooo#o#o######.................",
    ".#######################..............##############o#o#o#o############..................",
    ".####o#o#o#o#o#o#o#####.................###########o#ooo#o#o##########...................",
    ".#######o###o###o######...................###########################....................",
    ".####o#o#o#o#o#o######......................#######################......................",
    "..###################..........................##################........................",
    "..##################.............................##############..........................",
    "...################..................................#######.............................",
    ".....#############.......................................................................",
    "........#########........................................................................",
    "............###.........................................................................."
  ] };

  const head = { x: 50, y: 15, rows: [
    ".............#########.................................................",
    "..........###############..............................................",
    "........###################..................#.........................",
    ".......###########################################.....................",
    "......#########ooooo################################...................",
    ".....######oooooooooooo######################o#######..................",
    "....######ooooooooooooooo#######################o#####.................",
    "...######ooooooooooooooooo#####o#o#o###################................",
    "...#####ooooooooooooooooooo#####o#o#o#o#o#o#############...............",
    "..#####ooooooooo#ooooooooooo#####o###o###o###o##########...............",
    "..####oooooo#########ooooooo####o#o#o#o#ooo#o#o##########..............",
    ".#####ooooo###########ooooooo######o###o###o#o#o#o#######..............",
    ".#####oooo#########o###oooooo#####o#o#o#o#o#ooooo#o######..............",
    ".####oooo###############ooooo####o###o###o###o#o#o########.............",
    "#####ooo######o##########ooooo####o#o#o#o#o#o#o#ooo#o######............",
    "#####ooo#####o#o#o###o###ooooo#####o###o###o###o#ooo#o#####............",
    "#####ooo####o#ooo#ooo#o##ooooo####o#o#o#o#o#o#o#o#ooo#o#####...........",
    "#####ooo###o#o#o#o#o#o###ooooo###o###o###o###o###o#o#o#######..........",
    "#####oo##oo#ooo#ooo#ooo###oooo####o#o#o#o#o#o#o#o#o#ooo######..........",
    "#####ooo###o#o#o#o#o#o###oooo######o###o###o##oo#ooo#ooo######.........",
    "#####ooo##ooo#ooo#ooo#o##oooo###o#o#o#o#o#o#o#o#ooooooooo#####.........",
    "#####ooo###o#o#o#o#o#o###ooo#####o###o###o###o###o#o#o#o#o#####........",
    ".####ooo####ooo#ooo#oo###oo#o#o#o#o#o#o#ooooooooooooooooo#o####........",
    ".####oooo####o#o#o#o####oo#o###o###ooooooooooooooooooooo#o######.......",
    ".#####oooo####ooo#oo###oooo#o#o#ooooooooooooooooooooooooooo#####.......",
    "..####ooooo###########oooo###ooooooooooooooooooooooooo###########......",
    "..#####ooooo#########oooo#o#oooooooooo####ooooooooo#######ooo####......",
    "...####ooooooooo#ooooooo#oooooooo##########################o######.....",
    "...#####oooooooooooooooooooooo#############################oo#####.....",
    "....#####oooooooooooooooooo##################################o#####....",
    "....######ooooooooooo#ooo###################################o#o#####...",
    "....########oooooooo##oo#############################################..",
    "....###########oooo#######################################ooooo######..",
    "....#####################################################ooooooo######.",
    "....######o###############################################ooooo#o#####.",
    ".....####o#o#############################################o#o#o#o#o#####",
    ".....#####o#oooooo########################################o#o#o#o######",
    ".....####o###o#o##########################ooooooooooooo######o#########",
    ".....#####o#o#oo#######################ooooooooooooooooo###############",
    ".....######o#o#######################oooooooooooooooooooo##############",
    ".....#####o#o######################oooooooooooooooooooooo###o#ooo######",
    ".....########o####################oooooooooooooooooooooo###ooo#o#o#####",
    "......####o#o#o#################oooooooooo######ooooooo###ooooooo#####.",
    "......#####o#o#o##############oooooo######oooooooooooo####oo#ooo######.",
    "......######o#o#oo#########ooooooooooooooooooo##ooooo####oooooooo####..",
    "......#######o###o##########oooooooooooooooo############oooo#o#######..",
    ".......#####o#o#o#ooo#######oooooooooooooo###o#########oooooooo#####...",
    ".......######o#o#o#o#o######oooooooooooo##ooooo#######oooooo#o######...",
    ".......#####o#o#o#o#ooo####oooooooooo###ooooooooooooooooooooo######....",
    "........#####o###o###o#o###o#ooooooo##oooooooooooooooo#o#o#o######.....",
    "........######o#o#o#o#ooooooooooooooooooooooooooooooooooooo#######.....",
    ".........######o#o#o#o#o#ooo#ooo#ooooooooooooooo#ooo#ooo#o#######......",
    "..........######o#o#o#o#o#ooooooooooooooooooooooooooooooo#######.......",
    "...........######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#########........",
    "............########o#o#o#o#o#ooooooooooooooooooooooo########..........",
    ".............########o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o########...........",
    "..............##########o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "................#############o###o###o###o###o###########..............",
    ".................#################o#o#o#o#o############................",
    "...................###################################.................",
    "......................##############################...................",
    "...........................######################......................",
    "...............................##############.........................."
  ] };

  const eye = { x: 81, y: 39, rows: [
    "........o#.......",
    ".....o#######....",
    "...oo#########...",
    "..oo######o####..",
    "..o######ooo####.",
    ".oo#####ooooo###.",
    ".oo######ooo####.",
    ".o########o######",
    "ooo#############o",
    ".oo#############.",
    ".oo#############.",
    ".ooo###########o.",
    "..ooo##ooo####o..",
    "..oooo#######oo..",
    "...oooooo#oooo...",
    ".....ooooooo.....",
    "........o........"
  ] };

  const shut = { x: 82, y: 44, rows: [
    ".............oo.",
    ".oo.........oooo",
    "oooo......ooooo.",
    ".ooooooooooooo..",
    "..ooooooooooo...",
    "....ooooooo....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 22, 1, 1);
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
    const t=frame%60;
    const reach=pulse(t,4,17,23,35)+.5*pulse(t,36,42,44,50);
    const dx=2*R(2*reach),dy=-2*R(3*reach);
    const lift=2*R(3*pulse(t,13,28,33,45));
    paint(tail,0,-lift);
    paint(paws);
    paint(back);
    paint(head,dx,dy);
    paint(t===26||t===27||t===49?shut:eye,dx,dy);
    return canvas;
  };
})();
return ferret_mono;
},
function(){
const leopard_mono = (() => {
  // ヒョウ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const curl0 = { x: -7, y: 15, rows: [
    "...............#########...............................",
    "............###############............................",
    "..........###################..........................",
    ".........#####################.........................",
    "........#######ooo#############........................",
    ".......#######o#################.......................",
    "......#####o#oo######oo##########......................",
    ".....#####o#o#o#######ooo#########.....................",
    "....#####ooooo##########oo########.....................",
    "....####o#o#o#o####################....................",
    "...######ooo#oo####################....................",
    "...#####o#o#o#o####################....................",
    "..#####ooooooooooo##################...................",
    "..####o#o#o#o#o#####################...................",
    "..####oo#ooo#oo#####################...................",
    ".#####o#o#o#o#o####################....................",
    ".####ooooooooo#####################....................",
    ".#####o#o#o#o######################....................",
    ".####ooo#ooo#o####################.....................",
    ".#####o#o#o#o#####################.....................",
    "####ooooooooo####################......................",
    "####o#o#o#o#o####.##############.......................",
    "#####ooo#ooo#####..############........................",
    "####o#o#o#o#o####...##########.........................",
    "####ooooooooo####....########..........................",
    "####o#o#o#o#o####.......##.............................",
    "#####oo##########......................................",
    "####o############......................................",
    "####o#############.....................................",
    "####o##############....................................",
    "#####oo###########.....................................",
    "####o#o#o#o######......................................",
    "####ooooooooo####......................................",
    "####o#o#o#o#o####......................................",
    ".####ooo#ooo#o####.....................................",
    ".#####o#o#o#o#####.....................................",
    ".####oooo##########....................................",
    ".###################...................................",
    ".##################....................................",
    ".#################.....................................",
    ".#################.....................................",
    ".#########o#o#####.....................................",
    "..####oo#ooo#oo####...........................#........",
    "..####o#o#o#o#o####........................#######.....",
    "..####oooo###oo####.......................#########....",
    "..############o####......................###########...",
    "..###########oo####.....................######o######..",
    "...#######o#o#o#####...................#####o#o#o#####.",
    "...####ooooooooo####...................####ooooooo####.",
    "...#####o#o#o#o#####..................######o#o#o#####.",
    "...####o#ooo########..................####oo#ooo#oo####",
    "...#####o#o##########.................####o#o#o#o#o####",
    "....####o############................####ooooooooo####.",
    "....#################................#####o#o#o#o#####.",
    "....#################...............#####ooo#ooo#o####.",
    ".....#########o#o#####.............#####o#o#o#o#o####..",
    ".....#######oooooo#####...........#####oooooooooo####..",
    ".....#####o#o#o#o#o#####.........#####o#o#o#o#o######..",
    "......####oo#ooo#oo#######...#########oo#ooo#ooo####...",
    "......####o#o#o#o#o###################o#o#o#o#o#####...",
    "......#####oooooooo################oooooooooooo####....",
    ".......#####o#o#o#################o#o#o#o#o#o######....",
    ".......######ooo#o#####o#o###ooo#ooo#ooo#ooo######.....",
    "........######o#o#####o#o#o#o#o#o#o#o#o#o#o######......",
    ".........#####oo######ooooooooooooooooooooo#####.......",
    "..........####o#######o#o#o#o#o#o#o#o#o#o######........",
    "..........###########ooo#ooo#ooo#ooo#ooo######.........",
    "...........#########o#o#o#o#o#o#o#o#o#o######..........",
    "............######oooooooooooooooooooo######...........",
    ".............#######o#o#o#o#o#o#o#o########............",
    "..............########oo#ooo#ooo#o########.............",
    "................##########o#o############..............",
    ".................######################................",
    "...................##################..................",
    "......................############.....................",
    "..........................####........................."
  ] };

  const curl1 = { x: -6, y: 15, rows: [
    "................#########.............................",
    ".............###############..........................",
    "...........###################........................",
    "..........#####################.......................",
    ".........#######ooo#############......................",
    "........#######o#################.....................",
    ".......#####ooo#######oo##########....................",
    "......#####o#o#o#######o#o#########...................",
    ".....#####ooooo##########oo########...................",
    "....#####o#o#o#o####################..................",
    "....####ooo#ooo#####################..................",
    "...######o#o#o#o####################..................",
    "...####oooooooooooo##################.................",
    "..#####o#o#o#o#o#####################.................",
    "..####o#ooo#ooo######################.................",
    "..#####o#o#o#o######################..................",
    ".####oooooooooo#####################..................",
    ".####o#o#o#o#o######################..................",
    ".####oo#ooo#oo#####################...................",
    ".####o#o#o#o#o#####################...................",
    ".####ooooooooo####################....................",
    ".####o#o#o#o#o####.##############.....................",
    "####ooo#ooo#o####...############......................",
    "#####o#o#o#o#####....##########.......................",
    "####ooooooooo####.....########........................",
    "#####o#o#o#o#####........##...........................",
    "####ooo#####o####.....................................",
    "#####o###########.....................................",
    "####o#############....................................",
    "#####o#############...................................",
    "####ooo###########....................................",
    "#####o#o#o#######.....................................",
    "####ooooooooo####.....................................",
    "#####o#o#o#o#####.....................................",
    ".####oo#ooo#oo####....................................",
    ".####o#o#o#o#o####....................................",
    ".####oooo##########...................................",
    ".####o##############..................................",
    ".##################...................................",
    ".#################....................................",
    ".#################....................................",
    ".####o#####o#o####....................................",
    "..####o#ooo#ooo####..........................#........",
    "..#####o#o#o#o#####.......................#######.....",
    "..####oooo###oo####......................#########....",
    "..#################.....................###########...",
    "..###########oo####....................######o######..",
    "...########o#o#o####..................#####o#o#o#####.",
    "...####ooooooooo####..................####ooooooo####.",
    "...####o#o#o#o######.................######o#o#o#####.",
    "...#####ooo#o#######.................####oo#ooo#oo####",
    "...####o#o###########................####o#o#o#o#o####",
    "....####o############...............####ooooooooo####.",
    "....#################...............#####o#o#o#o#####.",
    "....############o####..............#####ooo#ooo#o####.",
    ".....##########o#o####............#####o#o#o#o#o####..",
    ".....#######oooooo#####...........####oooooooooo####..",
    ".....######o#o#o#o######........#######o#o#o#o######..",
    "......####o#ooo#ooo#######...########oo#ooo#ooo####...",
    "......#####o#o#o#o#o#################o#o#o#o#o#####...",
    "......#####oooooooo################ooooooooooo####....",
    ".......####o#o#o#o###############o#o#o#o#o#o######....",
    ".......#####ooo#oo######oo###oo#ooo#ooo#ooo######.....",
    "........#####o#o#######o#o#o#o#o#o#o#o#o#o#o####......",
    ".........####ooo######ooooooooooooooooooooo#####......",
    ".........############o#o#o#o#o#o#o#o#o#o#######.......",
    "..........##########ooo#ooo#ooo#ooo#ooo#######........",
    "...........########o#o#o#o#o#o#o#o#o#o#######.........",
    "............######oooooooooooooooooooo######..........",
    ".............########o#o#o#o#o#o#o#o######............",
    "..............########o#ooo#ooo#o########.............",
    "................#########o#o#o##########..............",
    ".................######################...............",
    "...................#################..................",
    "......................###########.....................",
    ".........................#####........................"
  ] };

  const curl2 = { x: -5, y: 15, rows: [
    ".................#########...........................",
    "..............###############........................",
    "............###################......................",
    "..........######################.....................",
    ".........########ooo#############....................",
    "........########o#################...................",
    ".......######o#oo######oo##########..................",
    "......######o#o#o#######ooo#########.................",
    ".....#####oooooo##########oo########.................",
    ".....#####o#o#o#o####################................",
    "....#####o#ooo#oo####################................",
    "....####o#o#o#o#o####################................",
    "...#####oooooooooooo##################...............",
    "...#####o#o#o#o#o#####################...............",
    "..#####ooo#ooo#o######################...............",
    "..####o#o#o#o#o######################................",
    "..####ooooooooo######################................",
    ".#####o#o#o#o#o######################................",
    ".####o#ooo#ooo####.#################.................",
    ".#####o#o#o#o#####.#################.................",
    ".####ooooooooo####.################..................",
    ".#####o#o#o#o#####..##############...................",
    ".####o#ooo#ooo####...############....................",
    ".#####o#o#o#o#####....##########.....................",
    "####ooooooooo####......########......................",
    "####o#o#o#o#o####.........##.........................",
    "####oo######o####....................................",
    "####o############....................................",
    "####o#############...................................",
    "####o##############..................................",
    "####oo############...................................",
    "####o#o#o#o######....................................",
    "####oooooooooo####...................................",
    ".#####o#o#o#o#####...................................",
    ".####o#ooo#ooo####...................................",
    ".#####o#o#o#o#####...................................",
    ".####oooo##########..................................",
    ".###################.................................",
    ".##################..................................",
    ".#################...................................",
    ".#################...................................",
    ".#########o#o#####...................................",
    "..#####ooo#ooo#####.........................#........",
    "..####o#o#o#o#o####......................#######.....",
    "..####oooo###oo####.....................#########....",
    "..############o####....................###########...",
    "..###########o#####...................######o######..",
    "...#######o#o#o#####.................#####o#o#o#####.",
    "...####ooooooooo####.................####ooooooo####.",
    "...#####o#o#o#o#####................######o#o#o#####.",
    "...####ooo#oo#######................####oo#ooo#oo####",
    "...#####o#o##########...............####o#o#o#o#o####",
    "....####o############..............####ooooooooo####.",
    "....#################..............#####o#o#o#o#####.",
    "....############o####.............#####ooo#ooo#o####.",
    ".....#########o#o#####............####o#o#o#o#o####..",
    ".....#######oooooo#####..........#####ooooooooo####..",
    ".....#####o#o#o#o#o#####.......#######o#o#o#o######..",
    "......#####ooo#ooo########..########oo#ooo#ooo####...",
    "......####o#o#o#o#o#################o#o#o#o#o#####...",
    "......#####oooooooo###############ooooooooooo####....",
    ".......#####o#o#o###############o#o#o#o#o#o######....",
    ".......#####oo#ooo#####ooo##oo#ooo#ooo#ooo######.....",
    "........####o#o#o#####o#o#o#o#o#o#o#o#o#o#o####......",
    "........#####ooo######oooooooooooooooooooo#####......",
    ".........#####o#######o#o#o#o#o#o#o#o#o#o#####.......",
    "..........##########oo#ooo#ooo#ooo#ooo#o#####........",
    "...........#########o#o#o#o#o#o#o#o#o#######.........",
    "............######ooooooooooooooooooo######..........",
    ".............#######o#o#o#o#o#o#o#o#######...........",
    "..............#######o#ooo#ooo#oo########............",
    "...............###########o#o##########..............",
    "................######################...............",
    "..................##################.................",
    ".....................############....................",
    ".........................####........................"
  ] };

  const curl3 = { x: -4, y: 15, rows: [
    "..................#########.........................",
    "...............###############......................",
    "............####################....................",
    "...........######################...................",
    "..........########ooo#############..................",
    ".........######o#o#################.................",
    "........######ooo#######oo##########................",
    ".......######o#o#o#######o#o#########...............",
    "......#####oooooo##########oo########...............",
    ".....######o#o#o#o####################..............",
    "....######ooo#ooo#####################..............",
    "....#####o#o#o#o#o####################..............",
    "...#####ooooooooooooo##################.............",
    "...####o#o#o#o#o#o#####################.............",
    "...####oo#ooo#ooo######################.............",
    "..#####o#o#o#o#o######################..............",
    "..####ooooooooo#######################..............",
    "..#####o#o#o#o########################..............",
    "..####ooo#ooo#o####.#################...............",
    ".####o#o#o#o#o####..#################...............",
    ".####ooooooooo####..################................",
    ".####o#o#o#o#o####...##############.................",
    ".#####ooo#ooo#####....############..................",
    ".####o#o#o#o#o####.....##########...................",
    ".####ooooooooo####......########....................",
    ".####o#o#o#o#o####.........##.......................",
    "####o#o#####o####...................................",
    "#####o###########...................................",
    "####o#############..................................",
    "#####o#############.................................",
    "####o#o###########..................................",
    "#####o#o#o#######...................................",
    ".####ooooooooo####..................................",
    ".####o#o#o#o#o####..................................",
    ".#####ooo#ooo#####..................................",
    ".####o#o#o#o#o####..................................",
    ".####oooo##########.................................",
    ".####o##############................................",
    ".##################.................................",
    ".#################..................................",
    ".#################..................................",
    ".####o#####o#o####..................................",
    "..####ooo#ooo#o####........................#........",
    "..#####o#o#o#o#####.....................#######.....",
    "..####oooo###oo####....................#########....",
    "..#################...................###########...",
    "..############o####..................######o######..",
    "...########o#o#o####................#####o#o#o#####.",
    "...####ooooooooo####................####ooooooo####.",
    "...####o#o#o#o######...............######o#o#o#####.",
    "...####oo#ooo#######...............####oo#ooo#oo####",
    "...####o#o###########..............####o#o#o#o#o####",
    "....####o############.............####ooooooooo####.",
    "....#################.............#####o#o#o#o#####.",
    "....############o####............#####ooo#ooo#o####.",
    ".....##########o#o####...........####o#o#o#o#o####..",
    ".....#######oooooo#####.........#####ooooooooo####..",
    ".....######o#o#o#o######......#######o#o#o#o######..",
    "......####ooo#ooo#o######...#######oo#ooo#ooo####...",
    "......#####o#o#o#o#o###############o#o#o#o#o#####...",
    "......#####oooooooo##############ooooooooooo####....",
    ".......####o#o#o#o#############o#o#o#o#o#o######....",
    ".......#####o#ooo######oo###o#ooo#ooo#ooo######.....",
    "........#####o#o#######o#o#o#o#o#o#o#o#o#o####......",
    "........#####ooo######ooooooooooooooooooo#####......",
    ".........############o#o#o#o#o#o#o#o#o#o#####.......",
    "..........##########o#ooo#ooo#ooo#ooo#o#####........",
    "...........########o#o#o#o#o#o#o#o#o#o#####.........",
    "............######oooooooooooooooooo######..........",
    ".............######o#o#o#o#o#o#o#o#######...........",
    "..............########ooo#ooo#oo########............",
    "...............##########o#o###########.............",
    "................#####################...............",
    "..................#################.................",
    ".....................###########....................",
    ".........................####......................."
  ] };

  const curl4 = { x: -2, y: 15, rows: [
    "..................#########.......................",
    "...............###############....................",
    "............####################..................",
    "..........#######################.................",
    ".........#########ooo#############................",
    "........#######o#o#################...............",
    ".......######oo#oo######oo##########..............",
    "......#####o#o#o#o#######ooo#########.............",
    "......####ooooooo##########oo########.............",
    ".....######o#o#o#o####################............",
    "....#####oo#ooo#oo####################............",
    "...######o#o#o#o#o####################............",
    "...####oooooooooooooo##################...........",
    "..#####o#o#o#o#o#o#####################...........",
    "..####o#ooo#ooo########################...........",
    "..#####o#o#o#o########################............",
    ".####oooooooooo#######################............",
    ".####o#o#o#o#o########################............",
    ".####oo#ooo#oo####..#################.............",
    ".####o#o#o#o#o####..#################.............",
    "####ooooooooo####...################..............",
    "#####o#o#o#o#####....##############...............",
    "####ooo#ooo#o####.....############................",
    "#####o#o#o#o#####......##########.................",
    "####ooooooooo####.......########..................",
    "#####o#o#o#o#####..........##.....................",
    "####oo######o####.................................",
    "#################.................................",
    "#################.................................",
    "##################................................",
    "####oo###########.................................",
    "#####o#o#o#######.................................",
    "####ooooooooo####.................................",
    "#####o#o#o#o#####.................................",
    "####ooo#ooo#o####.................................",
    "#####o#o#o#o#####.................................",
    "####oooo##########................................",
    "###################...............................",
    "##################................................",
    "#################.................................",
    "#################.................................",
    ".########o#o#o####................................",
    ".####oo#ooo#oo####.......................#........",
    ".####o#o#o#o#o####....................#######.....",
    ".####oooo###oo####...................#########....",
    ".############o####..................###########...",
    ".###########oo####.................######o######..",
    "..#######o#o#o#####...............#####o#o#o#####.",
    "..####ooooooooo####...............####ooooooo####.",
    "..#####o#o#o#o#####..............######o#o#o#####.",
    "..####o#ooo########..............####oo#ooo#oo####",
    "..#####o#o##########.............####o#o#o#o#o####",
    "...####o############............####ooooooooo####.",
    "...#################............#####o#o#o#o#####.",
    "...#################...........#####ooo#ooo#o####.",
    "....#########o#o#####..........####o#o#o#o#o####..",
    "....#######oooooo#####........#####ooooooooo####..",
    "....#####o#o#o#o#o#####......######o#o#o#o######..",
    ".....####oo#ooo#oo######..#######oo#ooo#ooo####...",
    ".....####o#o#o#o#o###############o#o#o#o#o#####...",
    ".....#####oooooooo#############ooooooooooo####....",
    "......#####o#o#o###############o#o#o#o#o######....",
    "......######ooo#o#####o###o#ooo#ooo#ooo######.....",
    ".......####o#o#o#####o#o#o#o#o#o#o#o#o#o####......",
    ".......#####ooo######oooooooooooooooooo#####......",
    "........#####o#######o#o#o#o#o#o#o#o#o#####.......",
    ".........###########ooo#ooo#ooo#ooo#o#####........",
    "..........#########o#o#o#o#o#o#o#o#o#####.........",
    "...........######ooooooooooooooooo######..........",
    "............#######o#o#o#o#o#o#o#######...........",
    ".............#######ooo#ooo#oo########............",
    "..............#########o#o###########.............",
    "...............####################...............",
    ".................################.................",
    "....................##########....................",
    ".......................####......................."
  ] };

  const curl5 = { x: -1, y: 15, rows: [
    "..................##########.....................",
    "...............################..................",
    ".............####################................",
    "...........#######################...............",
    "..........########oooo#############..............",
    ".........#######o#o#################.............",
    "........#######ooo#######oo##########............",
    ".......#####o#o#o#o#######o#o#########...........",
    "......#####ooooooo##########oo########...........",
    ".....#####o#o#o#o#o####################..........",
    "....#####o#ooo#ooo#####################..........",
    "....####o#o#o#o#o#o####################..........",
    "...#####oooooooooooooo##################.........",
    "...#####o#o#o#o#o#o#####################.........",
    "..#####ooo#ooo#oo#######################.........",
    "..####o#o#o#o#o########################..........",
    "..####ooooooooo########################..........",
    ".#####o#o#o#o#o####.###################..........",
    ".####o#ooo#ooo#####..#################...........",
    ".#####o#o#o#o#####...#################...........",
    "####oooooooooo####...################............",
    "####o#o#o#o#o####.....##############.............",
    "####oo#ooo#oo####......############..............",
    "####o#o#o#o#o####.......##########...............",
    "####ooooooooo####........########................",
    "####o#o#o#o#o####...........##...................",
    "####oo#####oo####................................",
    "####o############................................",
    "#################................................",
    "####o#############...............................",
    "####oo###########................................",
    "####o#o#o########................................",
    "####ooooooooo####................................",
    "####o#o#o#o#o####................................",
    "####oo#ooo#oo####................................",
    "####o#o#o#o#o####................................",
    "####oooo##########...............................",
    "####o##############..............................",
    "##################...............................",
    "#################................................",
    "#################................................",
    ".#########o#o#####...............................",
    ".####o#ooo#ooo####......................#........",
    ".#####o#o#o#o#####...................#######.....",
    ".####oooo###oo####..................#########....",
    ".#################.................###########...",
    ".###########oo####................######o######..",
    "..########o#o#o####..............#####o#o#o#####.",
    "..####ooooooooo####..............####ooooooo####.",
    "..####o#o#o#o######.............######o#o#o#####.",
    "..#####ooo#o#######.............####oo#ooo#oo####",
    "..####o#o###########............####o#o#o#o#o####",
    "...####o############...........####ooooooooo####.",
    "...#################...........#####o#o#o#o#####.",
    "...############o####..........#####ooo#ooo#o####.",
    "....##########o#o####.........####o#o#o#o#o####..",
    "....#######oooooo#####.......#####ooooooooo####..",
    "....######o#o#o#o######.....######o#o#o#o#o####..",
    ".....####o#ooo#ooo######..######oo#ooo#ooo####...",
    ".....#####o#o#o#o#o#############o#o#o#o#o#####...",
    ".....#####oooooooo############ooooooooooo#####...",
    "......####o#o#o#o#############o#o#o#o#o######....",
    "......#####ooo#oo######o###ooo#ooo#ooo#o####.....",
    ".......#####o#o#######o#o#o#o#o#o#o#o#o#####.....",
    ".......#####ooo######ooooooooooooooooo#####......",
    "........############o#o#o#o#o#o#o#o#o#####.......",
    ".........##########ooo#ooo#ooo#ooo#o#####........",
    "..........########o#o#o#o#o#o#o#o#o#####.........",
    "...........######ooooooooooooooooo#####..........",
    "............######o#o#o#o#o#o#o#######...........",
    ".............#######oo#ooo#ooo#######............",
    "..............##########o#o#########.............",
    "...............####################..............",
    ".................################................",
    "....................##########...................",
    ".......................####......................"
  ] };

  const curl6 = { x: 0, y: 15, rows: [
    "...................##########...................",
    "................################................",
    ".............#####################..............",
    "............#######################.............",
    "...........########oooo#############............",
    "..........#######o#o#################...........",
    ".........#####ooo#oo######oo##########..........",
    "........#####o#o#o#o#######ooo#########.........",
    ".......#####ooooooo##########oo########.........",
    "......#####o#o#o#o#o####################........",
    ".....#####ooo#ooo#oo####################........",
    "....#####o#o#o#o#o#o####################........",
    "...#####ooooooooooooooo##################.......",
    "...####o#o#o#o#o#o#o#####################.......",
    "...####oo#ooo#ooo########################.......",
    "..#####o#o#o#o#o########################........",
    "..####ooooooooo#########################........",
    "..#####o#o#o#o######.###################........",
    ".#####ooo#ooo######...#################.........",
    ".####o#o#o#o#o####....#################.........",
    ".####ooooooooo####....################..........",
    "#####o#o#o#o#o####.....##############...........",
    "####o#ooo#ooo####.......############............",
    "#####o#o#o#o#####........##########.............",
    "####ooooooooo####.........########..............",
    "#####o#o#o#o#####............##.................",
    "####o######oo####...............................",
    "#################...............................",
    "#################...............................",
    "##################..............................",
    "####o############...............................",
    "#####o#o#o#######...............................",
    "####ooooooooo####...............................",
    "#####o#o#o#o#####...............................",
    "####o#ooo#ooo####...............................",
    "#####o#o#o#o#####...............................",
    "####oooo##########..............................",
    "###################.............................",
    "##################..............................",
    "#################...............................",
    "#################...............................",
    ".########o#o#o####..............................",
    ".#####ooo#ooo#####.....................#........",
    ".####o#o#o#o#o####..................#######.....",
    ".####oooo###oo####.................#########....",
    ".############o####................###########...",
    ".###########o#####...............######o######..",
    "..#######o#o#o#####.............#####o#o#o#####.",
    "..####ooooooooo####.............####ooooooo####.",
    "..#####o#o#o#o#####............######o#o#o#####.",
    "..####ooo#oo#######............####oo#ooo#oo####",
    "..#####o#o##########...........####o#o#o#o#o####",
    "...####o############..........####ooooooooo####.",
    "...#################..........#####o#o#o#o#####.",
    "...############o####.........#####ooo#ooo#o####.",
    "....#########o#o#####........####o#o#o#o#o####..",
    "....#######oooooo#####......#####ooooooooo####..",
    "....#####o#o#o#o#######....######o#o#o#o#o####..",
    ".....#####ooo#ooo#######.######oo#ooo#ooo####...",
    ".....####o#o#o#o#o#############o#o#o#o#o#####...",
    ".....#####oooooooo############oooooooooo#####...",
    "......#####o#o#o#############o#o#o#o#o#o####....",
    "......#####oo#ooo#####o###ooo#ooo#ooo#o#####....",
    ".......####o#o#o#####o#o#o#o#o#o#o#o#o#####.....",
    ".......#####ooo######oooooooooooooooo#####......",
    "........#####o#######o#o#o#o#o#o#o#o#####.......",
    ".........##########oo#ooo#ooo#ooo#o#####........",
    "..........#########o#o#o#o#o#o#o#o#####.........",
    "...........######oooooooooooooooo#####..........",
    "............#####o#o#o#o#o#o#o#######...........",
    ".............######oo#ooo#ooo#######............",
    "..............#########o#o#########.............",
    "...............###################..............",
    "................################................",
    "...................##########...................",
    "......................####......................"
  ] };

  const legs = { x: 41, y: 56, rows: [
    "....########...............................########...................",
    "...#################......................#################...........",
    "..###################....................###################..........",
    ".#####################..................#####################.........",
    ".#####o###o###o###o####.................######o###o###o#######........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".###o###o###o###o######.................####o###o###o###o#####........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".#####o###o###o###o####.................######o###o###o#######........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".###o###o###o###o######.................####o###o###o###o#####........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".#####o###o###o###o####.................######o###o###o#######........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".###o###o###o###o######.................####o###o###o###o#####........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".#####o###o###o###o####.................######o###o###o#######........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".###o###o###o###o######.................####o###o###o###o#####........",
    ".####o#o#o#o#o#o#o#####.................###o#o#o#o#o#o#o#o####........",
    ".#####o###o###o###o###..................######o###o###o######.........",
    ".####o#o#o#o#o#o#o####..................###o#ooo#o#o#o#o#o###.........",
    ".###o###o###o###o#####..................####o#o#o###o###o####.........",
    ".####o#o#o#o#o#o#o####..................###o#ooo#o#o#o#o#o###.........",
    ".#####o###o###o###o###..................######o###o###o######.........",
    ".####o#o#o#o#o#o#o####..................###o#ooo#o#o#o#o#o###.........",
    ".###o###o###o###o#####..................####o#o#o###o###o####.........",
    ".####o#o#o#o#o#o#o####..................###o#ooo#o#o#o#o#o###.........",
    ".#####o###o#######o###..................######o#######o######.........",
    ".####o###########o####..................###o#o#########o#o###.........",
    ".###o#################..................####o###########o####.........",
    ".################o####..................###o###########o#o###.........",
    ".#################o###..................##############o######.........",
    ".####oo####o#o#o#o#####.................###o#o#####o#o#o#o####........",
    ".###o#o#o###o###o#######................####o###o###o###o######.......",
    ".####ooo#o#o#o#o#o########..............###o#o#o#o#o#o#o#########.....",
    ".#####o###o###o###o########.............######o###o###o###o#######....",
    ".####ooo#o#o#o#o#o#o#o######............###o#o#o#o#o#o#o#o#o#o#####...",
    ".###o#o#o###o###o###o###o####...........####o###o###o###o###o#######..",
    "#####ooo#o#o#o#o#o#o#o#o#o###..........####o#o#o#o#o#o#o#o#o#o#o####..",
    "######o###o###o###o###o#######.........#######o###o###o###o###o######.",
    "#####o#o#ooo#ooo#ooo#o#o#o####.........####o#o#o#ooo#ooo#ooo#o#o#o###.",
    "####o###o#o#o#o#o#o#o###o######........#####o#o#o#o#o#o#o#o#o###o#####",
    "###o#o#ooo#ooo#ooo#ooo#o#o#o###........####o#o#ooo#ooo#ooo#o#o#o#o####",
    "######o###o###o###o###o###o####........###o###o###o###o###o###o###o###",
    "#####o#o#o#o#o#o#o#o#o#o#o#####........####o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o###o###o###o###o###o######........#####o###o###o###o###o###o#####",
    ".####o#o#o#o#o#o#o#o#o#o#o####..........###o#o#o#o#o#o#o#o#o#o#o#####.",
    "..###########################............###########################..",
    "...#########################..............#########################...",
    "....#######################................#######################....",
    ".....#####################..................#####################....."
  ] };

  const body = { x: 19, y: 38, rows: [
    ".....................................................................##..........",
    "............................#####################..................######........",
    "........................##############################............########.......",
    ".....................#####################################################.......",
    "...................########################################################......",
    ".................#################oo#ooo#ooo#########################oo####......",
    "................##########o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#####.....",
    "...............########o#o#o#o#ooooooooooooo#o#o#o#o#o#o#########o#o#o#o####.....",
    "..............########o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".............######o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####....",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "...........######o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######...",
    "..........######o#o##########oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...",
    ".........######o#oo###########oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o####...",
    ".........#####o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "........#####o#o#oo####ooo####oooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####..",
    "........######o#ooo###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    ".......######oooooo###ooooo###oooooooooooooooooooooooooooooooooo#ooo#ooo#oo#####.",
    ".......#####o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".......####o#oooooo###########oooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####",
    "......######o#o#o#o#o#o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######",
    "......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    ".....#######o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######",
    ".....#######ooooooooooooooo##ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "....########o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....#######ooo#########ooo#o###ooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "....######o#o###########o#o#o#########o#ooo#ooo#ooo#ooo###########ooo#o#o#o#####.",
    "....#####ooo#####ooo#####ooo###########ooooooo#####################o#ooo#oo#####.",
    "....####o#o#####o#o#o#####o#o#####o#####o#o#o#######################o#o#o#o#####.",
    "...####ooooo###ooo#ooo###o#ooo###o#o###ooooo###oooooooooooooooooo####o#o#o#####..",
    "...#####o#o#####o#o#o#####o#o#####o#####ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..",
    "...###oooooo###ooooooo###ooo#o#########ooooooooo#ooooooooooooooo#####ooo#o#####..",
    "..####o#o#o#####o#o#o#####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####...",
    "..###o#ooooo#####o#o#o#ooo#oo###oooooooooooooo#oo#########ooooooo####o#o######...",
    "...###o#o#o#o#########o#o#o#o###ooo#ooo#ooo#ooo#############o#o#o###o#o#o####....",
    "...##ooooooooo#######ooo#ooo###ooooooooooooooooo####ooo####ooooo#####ooo#####....",
    "...###o#o###o#o#o#o#o#o#o#o####oooooooooooooooo#####o#o#####o#o#o###o#o#####.....",
    "...##o#oo###oooooooooo#ooo#o####oooooooooooooo#o###ooo#o###ooo#oo##o#o######.....",
    "...###o#######o#o#o#o#o#o#o######oooooooooooooo#####o#o###o#o#o#o###o######......",
    "....#oooo###oooooooo#ooo#oo#####oooooooooooooooo####ooo###oooooo###o######.......",
    "....##o#o###o#o#o#o#o#o#o#o####oooooooooooooooo#o#########o#o#o#o#########.......",
    "....#o#ooooooooooooooo#ooo###ooooooooooooooooo#oo#########oooo#o#########........",
    "....##o#o#o#o#o#o#o#o#o#o####oooooooooooooooooo#o#o#o#o#o#o#o#o#########.........",
    "....#ooooo#ooooooooo#ooo#o###ooooooooooooooooooo#ooo#ooooooo#ooo#######..........",
    "....##o#######o#o#o#o#o#o###ooooooooooooooooo#o#o#######o#o#o#o#######...........",
    "....#o#o#####ooooo#ooo#oo####ooooooooooooooo###ooo#####ooooooo#o#####............",
    "....##o#######o#o#o#o#o#o###o#o#oooooooooooo####o#######o#o#o#o#####.............",
    "....#ooo#####ooooooo#ooo###o#ooo#ooo#ooooooo###o#o#####ooooo#ooo####.............",
    "....##o#######o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#######o#o#o#o#####.............",
    "....#o#ooo#oooooo##ooo#o###############o#o#o###ooooo#oooooo#oo#o###..............",
    "....##o#o#o#o#o#####o#o#########################o#o#o#o#o#####o####..............",
    "...##ooooooooo#######oo########################o#ooooooo#######o###..............",
    "..####o#o#o#o#o#####o#o#########################o#o#o#o#o#####o#####.............",
    ".###oo#oooooooooo##ooo####...##################ooooooooooo##oo#o######...........",
    ".###o#o#o#o#o#o#o#o#o########..............#####o#o#o#o#o#o#o#o########..........",
    ".####ooooooooooo#ooo#o#########............####o#ooooooooooo#ooo#oo######........",
    ".###o#o#o#o#oooooooooo##########...........#####o#o#o#ooooooooooo#o#o#####.......",
    "####oo#ooooooooooooooooooo#######..........####ooooooooooooooooooooooo#####......",
    "####o#o#ooooooooooooooooooo#o#####.........###o#o#ooooooooooooooooooo#o#####.....",
    "#####ooooooooooooooooooooooo#oo####........###oooooooooooooooooooooooooo####.....",
    "####o#ooooooooooooooooooooooo#o#####.......###o#ooooooooooooooooooooooo#o####....",
    "####ooooooooooo#oooooooooooooo#oo####......####oooooooooo#oooooooooooooooo####...",
    "####o#oooooooo###ooooo#oooooo#o#o####......###o#oooooooo###ooooo#oooooo#o#####...",
    "#####ooooooooo###ooooo#ooooooooo#o###......####ooooooooo###ooooo#ooooooo#oo###...",
    "####o#oooooooo###oooooo#ooooo#o#o####......#####oooooooo###oooooo#ooooo#o#o###...",
    "####ooooooooooo###ooooo#oooooo#ooo###......####oooooooooo###ooooo#oooooooo####...",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o####.......####o#o#o#o#o###o#o#o#o#o#o#o#####...",
    ".####ooo#ooo#oo###oo#ooo#ooo#ooo#####.......#####ooo#ooo#####ooo#o#o#ooo#o####...",
    "..####o#o#o#o#o###o#o#o###o#o#o#####.........#####o#o#o#o###o#o#o###o#o#o####....",
    "...################################...........##############################.....",
    "....##############################.............############################......",
    ".....############################...............##########################.......",
    "......#########################..................########################........"
  ] };

  const head = { x: 41, y: 8, rows: [
    "...............###########..........................................................",
    ".............################.............................#.........................",
    "...........####################.......................#########.....................",
    "..........#######################...................#############...................",
    ".........#########################................#################.................",
    "........#########oooooo############..............###################................",
    ".......#######o#o#o#o#o#o#o#########............##########o##########...............",
    "......#######ooooooooooooooooo#######..########.#######ooo#o#o#######...............",
    ".....#######o#o#o#o#o#o#o#o#o#o#######################o#o#############..............",
    "....#######oooooooooooooooooooooo####################ooo###############.............",
    "....######o#o#o#o#o#o#o#o#o#o#o#o###########################o##########.............",
    "...######oooooooooo##ooooooooooooo#########################ooo##########............",
    "...#####o#o#o#o#########o#o#o#o#o#o#####o#o#o#o#o###########o#o#########............",
    "..######oooooo###########oooooooooo######ooooooo#o#o#########o#o########............",
    "..######o#o#o###############o#o#o#o#####o#ooo#ooo#ooo#o#######o#########............",
    ".######ooooo###############ooooooooo#####ooooooooooooo#ooo##############............",
    ".#######o#o#####o#o#o#########o#o#o###############o#o#o#o#o##############...........",
    ".#####ooooo####o#ooo#oo######oooooooo#############oooooooo#o############............",
    ".#####o#o#####o#o#o#o#o#######o#o#o#o#######o#####ooo#ooo#o#o###########............",
    "######oooo###o#ooo#ooo#oo#####ooooo#######ooooo###oooooooooooo##########............",
    "######o#o#####o#o#o#o#o#o#######o#o#######o#o#o###o#o#o###o#o#o#########............",
    "######ooo####ooo#ooo#ooo#o#####oooo#######oo#oo###ooooo###oooooo########............",
    "######o#o###o#o#o#o#o###o#######o#o#o#######o###o#ooo#o###ooo#o#o######.............",
    "######ooo###oo#ooo#ooo#########ooooo############oooooooooooooooooo#####.............",
    "######o#o###o#o#o#o#o###########o#o#############o#o#o#o#o#o#o#o#o#o#####............",
    ".#####ooo####ooo#ooo##########oooooo####oooooooooooooooooooooooooo#o####............",
    ".#####o#o#####o#o#o#o###o#####o#o#o#####o#ooo#ooo#ooo#ooo#oo##ooo#o######...........",
    ".######ooo###o#ooo#o###ooo###oooooo#####ooooooooooooooooooo###oooo#o#####...........",
    ".#######o#####o#o#o###o#o#####o#o#######o#o#o#o#o#o#o#o#o#o#####o#o#o####...........",
    "..#####oooo###oo#ooo#ooooo##ooooo######ooooooooooooooooooooo###ooo#o######..........",
    "..######o#o###o#o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo###o#o#######..........",
    "...#####oooo######oooooooooooooo######oooooooooooooooooooooooo#oooo#######..........",
    "...#######o#o#####o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "....######oooo##ooooooooooooooo#########oooooooooooooooooooooooooooo#o#####.........",
    "....########o#o#o#o#o#o#o#ooo##########oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.........",
    ".....#######ooooooooooooooooooo#######oooooooooooooooooooooooooooooooo######........",
    "......########o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......########oooo##ooooooooooooooooooooooooooooooooooooooooooooooo#o#o####........",
    "........##############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.......",
    "........#############ooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.......",
    "........##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "........#####o######ooo#########oooooooooooooooooooooooooooooooooooooo#o#######.....",
    ".......#####o#oo##ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo################....",
    ".......#####oooooooooo####ooo####ooooooooooooooooooooooooooooo###################...",
    ".......#####o#o#o#o#o#####o#o#####o#o#o#o#o#o#o#ooooooooooooo########ooo##########..",
    ".......####o#ooooooooo###ooo#o###ooooooooooooooooooooooooooo#####oooooooo#########..",
    "......######o#ooo#ooo#####o#o#####ooo#ooo#ooooooooooooooooo#####oooooooo###########.",
    "......#####ooooooooooooo##ooo####oooooooooooooooooooooooooo######oooo##############.",
    ".......#######o#o#o#o#o#########o#o#o#oooooooooooooooooooooo#######################.",
    ".......#######oooooooooo########oooooooooooooooooooooooooooo#######################.",
    "........######ooo#ooo#ooo#ooo#oooooooooooooooooooooo###oooooo#######################",
    ".......#####oo#ooooooooooooooooooooooooooooooooooooo###oooooo#######################",
    ".......#####o#o#o#o#o#o#o#o#o#oooooooooooooooooooooo###ooooooo################o####.",
    "......#####o#o#o#ooooooooooooooooooooooooooooo###oooooooooooooo##############o#####.",
    ".......#######o#o#ooo#ooo#oooooooooooooooooooo###ooooo###ooooooo###########oo######.",
    ".......########ooo#oooo######################o###ooooo###ooooooo#########ooooo#####.",
    "........######o#o#o#o#o#o#o#oooooooooooooooooooooo##oo###oooooo#######o##oo#o#####..",
    "........#####o#o#o#o#oooooooooooooooooooooooooooo####ooooooooo####ooo#####oo######..",
    "........####o#o#o#o#o#ooo#ooo#oooooooooooo##oooooo#####ooooo#############oo######...",
    ".........##########ooo#oooooooooooooooo###ooooooooo#####################oo#######...",
    ".........###########o#o#o#o#o#o#oooo###oooooooooooooo##########oo#####ooo#######....",
    "..........###########o#o#o#o#o#o#####oooooooooooooooooo######ooooooooooo#######.....",
    "............############o#o#o#####o#ooooooooooooooooooooooooooooooooo#o#######......",
    "................########oo#o###ooo#oooooooooooooooooooooooooooooooo##########.......",
    "..................########o#o#o#o#o#o#o#ooooooooooooooooooooooooo##########.........",
    "....................#########o#o#o#o#o#o#o#o#ooooooooooooooo#o#o##########..........",
    ".....................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########............",
    ".......................############ooo#ooo#ooo#ooo#ooo#ooo############..............",
    "........................################o#o#o#o#o#o################.................",
    "..........................#######################################...................",
    ".............................#################################......................",
    "................................############################........................",
    "....................................###################............................."
  ] };

  const eye = { x: 81, y: 34, rows: [
    "...........o..........",
    ".......oooo#oooo......",
    ".##..ooo#######ooo....",
    "#####o###########oo...",
    ".############ooo#ooo..",
    "..##########ooooo#oo..",
    "..oo########ooooo##oo.",
    "..oo#######oooooo##oo.",
    "..oo#######ooooo###oo.",
    "..oo#######ooo#####oo.",
    ".oo#################oo",
    "..oo###############oo.",
    "..oo###############oo.",
    "..oo###o######oo###oo.",
    "..oo####o#####o####oo.",
    "...oo####ooooo####oo..",
    "...ooo###########ooo..",
    "....oo###ooo#####oo...",
    ".....ooo#######ooo....",
    ".......oooo#oooo......",
    "...........o.........."
  ] };

  const lid = { x: 82, y: 41, rows: [
    "..................#..",
    "..#..............###.",
    ".###...........######",
    "######.......#######.",
    ".##################..",
    "..################...",
    "...##############....",
    "....###########......",
    "......########......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 22, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,a=t*PI/32;
    const curl=[curl0,curl1,curl2,curl3,curl4,curl5,curl6];
    paint(curl[3+R(3*sin(a-.52))],0,R(2*sin(a))*2);
    paint(legs);
    paint(body);
    paint(head);
    const shut=pulse(t,21,23,24,26)+pulse(t,52,53,54,56);
    if(shut>.8)paint(lid);
    else stretch(eye,92,44,1,1-shut);
    return canvas;
  };
})();
return leopard_mono;
},
function(){
const owl_plain_mono = (() => {
  // フクロウ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: 5, y: 33, rows: [
    "...............................................###############.................................................",
    "..........................................#########################............................................",
    "......................................#################################........................................",
    "...................................#######################################.....................................",
    ".................................############################################..................................",
    "...............................#############o###o###o###o###o###o##############................................",
    ".............................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..............................",
    "...........................###########o###o###o###o###o###o###o###o###o###########.............................",
    ".........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........................",
    "........................########o###o###o###o###o###o###o###o###o###o###o###o#########.........................",
    "......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................",
    ".....................#########o###o###o###o###o###o###o###o###o###o###o###o###o#########.......................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    "...................#########o###o###o###o###o###o###o###o###o###o###o###o###o###o##########....................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    ".................#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######..................",
    ".............#..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...#.............",
    "............############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.###............",
    "...........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "..........############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########..........",
    ".........####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.........",
    "........####o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######........",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".......#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####......",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###.....",
    "....#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo###o#o#o#o#o#o#o#o#o#####....",
    "....####o###o###o###o###o#######o###o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o######....",
    "...####o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o####...",
    "...###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####...",
    "..#####o#o#o#o#o#o#o#o#o#o#####oooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#o#o###o###o###o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o#o#o###o####..",
    "..###o#o###ooooo#o#o#o#o#o#####oooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#ooooo###o#o###..",
    "..####o#####o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#####o###o###o#o#o###o######..",
    ".####o#o#o###ooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooo###o#o#o####.",
    ".#######o#######o#o#o#o#o######oo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo###o#o#o#o#o#o#####o###o#####.",
    ".####o#o#o#o#o##oooooo###o#o###oooooooooooooooooooooooooooooooooooooooooooooooooo##o#o###oooooo##o#o#o#o#o####.",
    ".#####o###o#o#o###########o###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#####o###########o#o#o###o###.",
    ".####o#o###ooooo#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#ooooo###o#o####.",
    ".###o###o###o#o#o###o#o#o######oo#ooo#ooooooooooooooooooooooooooooooooooooooooooo###o###o###o###o#o#####o#####.",
    ".####o#o#o###ooooooooooo#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#ooooooooooo###o#o#o####.",
    ".#####o###o###o#o#o#o#o###o###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#####o###o###.",
    ".####o#o#o#o#o##ooooo##o#o#####oooooooooooooooooooooooooooooooooooooooooooooooooo####o#o##ooooo##o#o#o#o#o#####",
    ".###o###o#o#o###########o######oo#ooooooooooooooooooooooooooooooooooooooooooooooo###o###o#######o#o#o###o#####.",
    ".####o#o###ooooo#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#ooooo###o#o####.",
    ".#####o#####o#o###o#o#o###o###o#o#oooooooooooooooooooooooooooooooooooooooooooooooo####o###o###o#o#o###o###o###.",
    ".####o#o#o###ooooooooo#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooooooooo###o#o#o####.",
    ".###o###o#####o#o#o#o###o#####ooo#oooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o#o#o###o###o#####.",
    ".####o#o#o#o#o##ooo#oo#o#o###ooooooooooooo#ooooooooooo#ooooooooooo#ooooooooooo#ooo###o#o#oo#ooo##o#o#o#o#o####.",
    ".#####o###o###o#######o#######o#o#ooooooooo##ooo#oooooo##ooo#oooooo##ooo#oooooo##o####o###o#######o###o###o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo#o#o#ooooooo#o#o#ooooooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o###o###o###o###o###o###o#oooooooooooooo####oooooooo####oooooooo####oooooooo########o###o###o###o###o#####.",
    ".####o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooooo#ooooooooooo#ooooooooooo#ooooooooooo#o###o#o#o#o#o#o#o#o#o#o####.",
    ".#####o###o###o###o###o#######o#o#oooooooooooo#ooooooooooo#ooooooooooo#ooooooooooo#o######o###o###o###o#######.",
    ".####o#o#o#o#o#o#o#o#o#o###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o####.",
    ".#######o###o###o###o#######o##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###o###o###o#####.",
    ".####o#o#o#o#o#o#o#o#o###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o####.",
    ".#####o###o###o###o#######o###o#o#ooooooooooooo#oooooo#oooo#oooooo#oooo#oooooo#oooooo#o###o###o###o###o###o###.",
    ".####o###o#o#o#o#o#o###o#o#o#o#ooooooooooooooooo#ooooooooooo#ooooooooooo#ooooooooooooooo###o#o#o#o#o#o###o####.",
    "####o###o###o###o#######o###o##oo#ooooooooooooooo#####ooooooo#####ooooooo#####ooooooo#ooo#######o###o##########",
    "#########o#o#o#######o#o#o#o#o#ooooooooooooooooooo#o#ooooooooo#o#ooooooooo#o#ooooooooooooo#####o#o#o#o#########",
    ".#########o###########o###o###o#o#o#oooooooooooooo###ooooooooo###ooooooooo###oooooo#o#o###o#######o###o#######.",
    "..#######o#########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######o#######..",
    "...#################o###o###o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o###o#############.#...",
    "......#############o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###########......",
    ".......######..#######o###o###o###o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o###o#############.......",
    "........##.....######o#o#o#o#o#o#ooooooooooooooooooo#ooooooooooo#ooooooooooooooooooo#o#o#o#o#######..##........",
    "................########o###o###o##oo#ooo#ooooooooooo#ooooooooooo#ooooooooooo#ooo#o#o###o#########.............",
    ".................######o#o#o#o#o#o#ooooooooooooooooooo#o#o#ooooooo#o#o#ooooooooooo#o#o#o#o#######..............",
    "..................########o###o###o###o#o#o#o#o#o#ooooo###ooooooooo###o#o#o#o#o#o#o###o#########...............",
    "...................######o#o#o#o#o#o#ooooooooooooooooooo#ooooooooooo#ooooooooooo#o#o#o#o#######................",
    "....................########o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#########.................",
    ".....................########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#########..................",
    "......................########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########....................",
    ".....................##########o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o###########....................",
    ".....................###o###########o###o###o###o###o###o###o###o###o###o###o#########o####....................",
    ".....................###oo#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#o###....................",
    "....................####o#ooo#############o###o###o###o###o###o###o###o###########o#o###o###...................",
    ".....................####oooo################o#o#o#o#o#o#o#o#o#o#o#o#############ooo#o#####....................",
    ".....................###o#o#o###o#o###############################################o#oo#####....................",
    ".....................###oo##o###oo##o######################################o#o###o#o#o#####....................",
    "......................#######o#######o####################################o###o###o###o###.....................",
    "......................#######o#######o#######o########################o#######o#######o###.....................",
    ".......................#########################.########################################......................",
    "........................########################.................########################......................",
    "...........................####....####....####.....................####....####....####.......................",
    "............................###.....###.....###......................###.....###.....###.......................",
    ".............................#.......#.......#........................#.......#.......#........................"
  ] };

  const mask = { x: 4, y: -1, rows: [
    "...................................................####################.............................................",
    "............................................################################........................................",
    "........................................########################################....................................",
    ".....................................##############################################.................................",
    "..................................##########################o#o######################...............................",
    "................................###############o###o###o###o###o###o###o################............................",
    "..............................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..........................",
    "............................#############o###o###o###o###o#o#o#o#o#o#o###o###o###o##########........................",
    "..........................##########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###########......................",
    ".........................##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########.....................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................",
    ".....................########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..................",
    "....................########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o########.................",
    "...................########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o########..............",
    "...............#######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.............",
    "..............#########o#o#o#o#o#o#o#o#o#o###o#o###o#o#####o#o#o#####o#o###o#o###o#o#o#o#o#o#o#o########............",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    ".............########o#o#o#o#o#o###o#o###o#o#####o#o#o#####o#o#o#####o#o#o#####o#o#####o###o#o#o#o########..........",
    "............######o#ooo#ooo#ooo#o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#############ooo#o#o#o#####..........",
    "...........########o#o#o#o#o#o#o#o#######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#########o#o#o#######.........",
    "..........######o#o#o#o#o#o#o#o#################o#oo##o#o#o#o#o#o#o#o#o#o#ooo##oo#ooo##oo#oo####o#o#o#o#####........",
    ".........########o#o#o#o#o#o###########o#########oooo##o#o#o#o#o#o#o#o#o#ooo###o#############o#####o#o######........",
    ".........#####o#ooo#ooo#oo######oooooooo#oooooo###oooo##ooo#ooo#ooo#ooooooo####################o####o#o######.......",
    "........#######o#o#o#o#o#####o#o#################o#ooooo#o#o#o#o#o#o#ooooo#############################o#####.......",
    "........####o#o#o#o#o#####ooo######################o#oooooo#o#o#o#o#ooooo#############################o#o#####......",
    ".......######o#o#o#o#####o#o##########################oooooo#o#o#o#ooooo###########################o#####o####......",
    "......######o#o#ooo####ooo##############################ooooooo#ooooooo#############################o###o######.....",
    "......#####o###o#o#####o#################################ooooo#o#ooooo#########################################.....",
    ".....#####o#o#o#o###o#o####################################oooooooooo#####################################o#####....",
    ".....########o#o###o#o#######################################oooooo######################################o######....",
    "....######o#ooo###ooo#########################################oooo########################################o######...",
    "....#######o#o###o#o###########################################oo##########################################o#####...",
    "....####o#o#o#####o#####################################################################################o###o####...",
    "...######o#o#o###o################################################################################################..",
    "...#####o#o#o##ooo#################################################o########################################o#####..",
    "...####o###o###o###################################################o#####################################o########..",
    "..######o#o###ooo###########################################################################################o######.",
    "..#######o#####o#############################################################################################o#####.",
    "..####o#o#o##ooo#################################################o########################################o########.",
    ".######o#####o#####################################################################################################.",
    ".#####o#o#####o###########################################################################################o###o####.",
    ".########o###o###############################################################################################o#####.",
    ".#####o#oo##ooo###################################################o#######################################o###o#####",
    ".######o#o###o######################################################################################################",
    "######o#o###o#o###################################################o#######################################o###o#####",
    "#####o###o###o############################################################################################oo########",
    "######o#oo##ooo###########################################################################################o###o#####",
    "#######o###o#oo#####################################################################################################",
    "######o#o###o#o################################################oo#########################################o###o#####",
    "#####o###o###o#################################################ooo###########################################o######",
    "####o#o#oo##ooo##############################################oooooo#######################################o###o#####",
    "#######o#o###o###############################################ooooooo#o###################################o#####o####",
    "####o#o#o###o#oo###########################################oooooooooo#o##################################oo###o#####",
    "#####o###o###o#o###########################################ooooo#o#o#o#o#################################o###o######",
    "####o#o#o####oooo########################################oo#ooo#ooo#ooo#################################oo##o#o#####",
    "#######o#####o#oo##########################################o#o#o#o#o#o#o################################oo#####o####",
    "####o#o#o#o###oooo#########################################oo#ooo#ooo#oo###############################oo###o#o#####",
    "#####o###o#####o#o###########################################o#o#o#o###o##############################oo#####o######",
    "######o#o#o###ooooo#########################################ooo#ooo###################################ooo###o#o#####",
    "#######o###o###o#ooo#########################################o#o#o#####o#############################ooo###o########",
    "######o#o#o#o##oo#ooo#########################################ooo#####o#############################ooo###o#o#o####.",
    ".####o###o###o###o#ooo#####################################o###o#o###o###o#########################ooo###o###o#####.",
    ".#####o#o#o#o####oooooo###################################oo####o###oo###oo#######################ooo#o###o#o######.",
    ".######o###o#####o#o#ooo#################################ooo###o#####o###oooo###################oooo#o#####o######..",
    "..####o#o#o#o#o###oooooooo#############################oooooo######oo###o#oooo#################oooooo###o#o#o#####..",
    "..#######o###o#####o#ooooooo#########################ooooooo#######o###o#oooooooo###########oooooooo#####o#######...",
    "...#####o#o#o#o#o###oooooooooo#####################oooooooo#####ooo######ooooooooooooo#ooooooooooo####o#o#o######...",
    "...########o###o#####o#o#oooooooo###############oooooooo#o#######o#########o#ooooooooooooooooooo#######o########....",
    "....######o#o#o#o#o####oo#oooooooooooooo#ooooooooooooooo####o#########o#####o#ooooooooooooooooo#####o#o#o######.....",
    ".....########o###o#######o#ooooooooooooooooooooooooooo#######o#######o#######o#o#ooooooooooo#o#######o#########.....",
    ".....#######o#o#o#o#o#####o#ooooooooooooooooooooooo#o#####o#o#o#####o#o#o#o###o#ooooooooooooo###o#o#o#o#######......",
    "......#########o###o###o###o#o#o#ooooooooooooooo#o#o###o###o###o###o###o###o#######o#o#o#######o###o#########.......",
    ".......#######o#o#o#o#o#o#####o#o#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#########........",
    "........#########o###o###o###########o#o#o###########o###o###o#######o###o###o###o#######o###o###o#########.........",
    "..........########o#o#o#o#o#o#o#################o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "...........########o###o###o###o###o#######o###o###o###o#######################o###o###o###############.............",
    "............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################################..............",
    "..............###############o###o###o###o###o###o##############..##################################................",
    "................################o#o#o#o#o#o###################.......############################...................",
    "..................#########################################..............####################.......................",
    "....................####################################.........................#####..............................",
    "........................#############################...............................................................",
    "............................####################...................................................................."
  ] };

  const eyes = { x: 26, y: 28, rows: [
    "...................#..............................................................",
    ".............#############.......................................#................",
    "...........####ooooooooo####................................###########...........",
    ".........###ooooooooooooooo###............................####ooooooo####.........",
    "........###ooooooooooooooooo###.........................###ooooooooooooo###.......",
    ".......##oooooooooooo#oooooooo##.......................###ooooooooooooooo###......",
    "......##oooooo#o##########ooooo##.....................##oooooo#o#o###oooooo##.....",
    ".....##oooooooo#############oooo##...................##oooooooo#########oooo##....",
    "....##oooo#o##################ooo##.................##oooo#o#o######ooooooooo##...",
    "...##ooooooo###################ooo##................##ooooooo######oooooooooo##...",
    "...##ooo#o#o##########ooooo####ooo##...............##ooo#o#o#######ooooooo#ooo##..",
    "..##ooooooo##########ooooooo####ooo##..............#ooooooo########ooooooo##oo##..",
    "..#ooooo#o###########ooooooo#####o###.............##oooo#o#########ooooooo###o###.",
    ".##ooooooo###########ooooooo#####oo###............##oooooo#########ooooooo###oo##.",
    ".##ooo#o#############ooooooo#######o##............#ooo#o#o#########oooooo####o###.",
    ".#ooooooo############ooooooo######oo##............#ooooooo#########ooo#######oo##.",
    ".#oooo#o#############oooooo########o##............#ooo#o#o#########ooo#######o###.",
    ".#ooooooo############ooo##########oo##...........##oooooo#####################oo##",
    ".#oooo#o#############ooo###########o##............###o#o#o###################o###.",
    "##oooooo###########################oo##...........##oooooo###################oo##.",
    ".##o#o#o###########################o##............###o#o#o###################o###.",
    ".##oooooo#########################oo##............##oooooo####o##############oo##.",
    ".##o#o#o###########################o##............###o#o#o###ooo#############o###.",
    ".##oooooo#######o#################oo##.............##oooooo#ooooo###########oo##..",
    ".##o#o#o#######ooo#################o##.............##o#o#o#o#ooo###########o#o##..",
    ".###oooooo####ooooo##############oo###..............##ooooooo#o###########ooo##...",
    "..###o#o#o#####ooo###############o###...............###o#o#o#o###ooo#####o#o###...",
    "..##ooooooo#####o###############ooo##................###ooooooo#########ooo###....",
    "...##o#o#o#o###################o#o##..................###o#o#o#o#o###o#o#o###.....",
    "...###oooooo###################oo###...................###ooooooooooooooo###......",
    "....###o#o#o###################o###.....................#####o#o#o#o#o#####.......",
    ".....##oooooooo####ooo######oooo##........................#######o#######.........",
    "......###o#o#o#o###########o#o###...........................###########...........",
    ".......###ooooooooooo#ooooooo###.................................#................",
    "........###o#o#o#o#o#o#o#o#o###...................................................",
    ".........#####ooooooooooo#####....................................................",
    "...........########o########......................................................",
    ".............#############........................................................",
    "...................#.............................................................."
  ] };

  const blink = { x: 26, y: 28, rows: [
    "...................#..............................................................",
    ".............#############.......................................#................",
    "...........########o########................................###########...........",
    ".........#####ooooooooooo#####............................#######o#######.........",
    "........###ooo#ooo#ooo#ooo#o###.........................####oo#ooo#ooo#####.......",
    ".......###ooooooooooooooooooo###.......................###ooooooooooooooo###......",
    "......###ooo#ooo#ooo#ooo#ooo#o###.....................###ooo#ooo#ooo#ooo#o###.....",
    ".....##ooooooooooooooooooooooooo##...................###ooooooooooooooooooo###....",
    "....###ooo#ooo#ooo#ooo#ooo#ooo#o###.................###ooo#ooo#ooo#ooo#ooo#o###...",
    "...###ooooooooooooooooooooooooooo###................##ooooooooooooooooooooooo##...",
    "...##ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##...............##ooo#ooo#ooo#ooo#ooo#ooo#o##..",
    "..##ooooooooooooooooooooooooooooooo##..............##ooooooooooooooooooooooooo##..",
    "..##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.............##oo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    ".###ooooooooooooooooooooooooooooooo###............##ooooooooooooooooooooooooooo##.",
    ".##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##............###ooo#ooo#ooo#ooo#ooo#ooo#oo##.",
    ".##ooooooooooooooooooooooooooooooooo##............##o##oooooooooooooooooooooo#o##.",
    ".##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##............######oo#ooo#ooo#ooo#ooo#o#####.",
    ".##o##ooooooooooooooooooooooooooo##o##...........########ooooooooooooooooo########",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo######............#########o#ooo#ooo#ooo#########.",
    "#########ooooooooooooooooooooo#########...........##o########oooooooooo#######o##.",
    ".##########ooo#ooo#ooo#ooo#o##########............##oo#######################o###.",
    ".##o#########ooooooooooooo#########o##............##ooo#####################ooo##.",
    ".##o###############o##############oo##............###ooo###################o#oo##.",
    ".##ooo##########################oooo##.............##ooooo###############ooooo##..",
    ".##ooo#o#######################ooo#o##.............##o#ooo#o###########ooo#ooo##..",
    ".###oooooo###################oooooo###..............##ooooooooooo#ooooooooooo##...",
    "..###ooo#ooo##############oo#ooo#oo##...............###o#ooo#ooo#ooo#ooo#ooo###...",
    "..##ooooooooooooooo#ooooooooooooooo##................###ooooooooooooooooooo###....",
    "...##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##..................###o#ooo#ooo#ooo#ooo###.....",
    "...###ooooooooooooooooooooooooooo###...................###ooooooooooooooo###......",
    "....###o#ooo#ooo#ooo#ooo#ooo#ooo###.....................#####ooo#ooo#oo####.......",
    ".....##ooooooooooooooooooooooooo##........................#######o#######.........",
    "......###o#ooo#ooo#ooo#ooo#ooo###...........................###########...........",
    ".......###ooooooooooooooooooo###.................................#................",
    "........###o#ooo#ooo#ooo#ooo###...................................................",
    ".........#####ooooooooooo#####....................................................",
    "...........########o########......................................................",
    ".............#############........................................................",
    "...................#.............................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 17, 1, 1);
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
    const t=frame%72;
    const lean=pulse(t,5,17,28,39)-.65*pulse(t,39,48,56,65);
    const shut=pulse(t,24,26,27,29)+pulse(t,55,57,59,62);
    paint(body);
    const nod=R(3*lean),dx=R(.72*nod);
    const tilt=(x,y,c)=>dot(x+dx,y+R(nod*(x-63)*.042),c);
    paint(mask,0,0,tilt);
    paint(shut>.5?blink:eyes,0,0,tilt);
    return canvas;
  };
})();
return owl_plain_mono;
},
function(){
const budgie_mono = (() => {
  // セキセイインコ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 0, y: 59, rows: [
    "........................................##........................",
    ".......................................#####......................",
    "......................................########....................",
    ".....................................###########..................",
    "....................................####o#########................",
    "...................................####o###o########..............",
    "...................................###o#o#ooo########.............",
    "..................................#######o#o#o##########..........",
    ".................................#####o#ooo#ooo#o#########........",
    ".................................######o#o#o#o#o###o#######.......",
    "................................####o#ooo#ooo#ooo#o#o#########....",
    "...............................######o#o#o#o#o#o#o#o#o#########...",
    "...............................###o#ooo#ooo#ooo#ooo#o#o#o#######..",
    "..............................#####o#o#o#o#o#o#o#o#o###o###o#####.",
    ".............................#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#####",
    ".............................####o#o#o#o#o#o#o#o#o###o###o###o####",
    "............................####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o####.",
    "...........................####o###o#o#o#ooo#o#o###o###o###o####..",
    "..........................####o#o#ooo#ooooooo#o#o#o#o#o#o#o####...",
    "..........................###o###o#o#o#ooo#o#o###o###o###o#####...",
    ".........................#####o#ooo#ooooooo#o#o#o#o#o#o#o#####....",
    "........................#######o#o#o#ooo#o#o#######o###o######....",
    "........................####o#ooo#ooooooo#o#o#####o#o#o#o####.....",
    ".......................######o#o#o#ooo#o#o#######o###o######......",
    "......................####o#ooo#ooooooo#o#o#####o#o#o#o####.......",
    ".....................######o#o#o#ooo#o#o#######o###o#######.......",
    ".....................###o#ooo#ooooooo#o#o#####o#o#o#o#####........",
    "....................#####o#o#o#ooo#o#o#######o###o###o####........",
    "...................#####ooo#ooooooo#o#o#####o#o#o#o#o####.........",
    "...................####o#o#o#ooo#o#o#######o###o###o####..........",
    "..................####o#o#ooooooo#ooo#####o#o#o#o#o####...........",
    ".................####o#o#o#ooo#o#o#######o###o###o#####...........",
    ".................###o#o#ooooooo#ooo#####o#o#o#o#o#####............",
    "................#######o#ooo#o#o#######o###o###o#####.............",
    "...............#####o#ooooooo#ooo#####o#o#o#o#o#o####.............",
    "..............#######o#ooo#o#o#######o###o###o######..............",
    "..............####o#ooooooo#ooo#####o#o#o#o#o#o####...............",
    ".............######o#ooo#o#o#######o###o###o######................",
    ".............###o#ooooooo#ooo#####o#o#o#o#o#o#####................",
    "............#####o#ooo#o#o#o#####o###o###o#######.................",
    "...........#####ooo#ooo#ooo#####o#o#o#o#o#o#####..................",
    "..........#####o#o#o#o#o#o#####o###o###o#######...................",
    "..........####ooo#ooo#ooo###o#o#o#o#o#########....................",
    ".........####o#o#o#o#o#o#####o###o##########......................",
    "........####o#o#ooo#ooo#####o#o###########........................",
    "........###o#o#o#ooo#o#####o###########...........................",
    ".......###o#o#ooooooo#####o##########.............................",
    "......#####o#o#ooo#o##############................................",
    ".....#####o#ooooooo###o########...................................",
    ".....######o#ooo#############.....................................",
    "....####o#ooooo#o###o#####........................................",
    "...######o#ooo##########..........................................",
    "...###o#ooooo#o###o####...........................................",
    "..#####o#ooo###o######............................................",
    ".#####o#ooo#o#o#o####.............................................",
    "#####o###o###o######..............................................",
    "####o#o#o#o#o#o####...............................................",
    ".######o###o######................................................",
    "..########o#o####.................................................",
    "...#############..................................................",
    ".....##########...................................................",
    "........######....................................................",
    "...........##....................................................."
  ] };

  const chest = { x: 25, y: 26, rows: [
    "...........................................##########.............................",
    "........................................################..........................",
    ".....................................#####################........................",
    "...................................#########################......................",
    ".................................#############o#o#############....................",
    "...............................############o#o#o#o#o#o##########..................",
    ".............................#############o###o###o###o##########.................",
    "...........................##########o#o#o#o#o#o#o#o#o#o#o########................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    ".......................#######o###o###o###o###o###o###o###o###o######.............",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..................########o###o###o###o###o###o###o###o###o###o###o######.........",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.......",
    "..............########o###o###o###o###o###o###o###o###o###o###o###o#o######.......",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo#####......",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#####.....",
    "...........#######o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o####.....",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooo#####....",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#####...",
    ".........#####o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooo####...",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#####..",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo####..",
    "......########o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#####..",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo####..",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o####.",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooo####.",
    ".....#####o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o####.",
    "....#####o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooo####.",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "...######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...#######o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "...####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "..#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    ".######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    ".####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    ".####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#######",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o######.",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#####..",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o###o####...",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#####....",
    ".######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#ooooooooooooooo#o######....",
    "..########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o######.....",
    "...######o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#ooooo#ooooooooooo#o#o#####.....",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#####......",
    "....#######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o######......",
    ".....#########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    "......#########o#o#o#o#o#o#o#o#ooooo#ooooooooooooooooooooooooo#o#o#o######........",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    ".........########o#o#o#o#o#o#o#o#o#o#ooo#o#ooooooooooooo#o#o#o#o#o######..........",
    "..........############o###o###o###o###o###o#o#o#o#o#o#o#o#o###o########...........",
    "............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............",
    "..............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..........",
    "................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#####.........",
    "..................################o###o###o###o###o#############o#o#o#####........",
    "..................#########################o#####################oooooo###........",
    ".................#################################################o#o#o####.......",
    "...............#####oooo###oo######################################ooooo####......",
    "..............######o#o###o#####o#o#################################o#o#o###......",
    ".............####oooooo##oo#####oooooo#######oooooo#################oooooo###.....",
    ".............###o#o#o#o###o#######o#o#o#######o#o####...##############o#o####.....",
    "............###ooooooooo###o######oooooo######ooo####......#....######ooo###......",
    "...........#####o#o#o###############o#o#############.............###########......",
    "...........###ooooo#################ooooo##########...............#########.......",
    "..........####o#o#o#################o#o#o#########.................#.#####........",
    "..........###ooooo###...#############ooooo###..#.......................#..........",
    "...........###o#o####......#....######o#o###......................................",
    "...........####o####.............######o####......................................",
    "............#######...............#########.......................................",
    ".............#####.................#.#####........................................",
    "...............#.......................#.........................................."
  ] };

  const wing = { x: 13, y: 31, rows: [
    "...........................................########................",
    "........................................#############..............",
    ".....................................##################............",
    "...................................######################..........",
    "..................................########################.........",
    "................................###########################........",
    "...............................########o#o#o#o#o#o#o########.......",
    ".............................###########o###o###o###o#######.......",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#####......",
    "...........................#####o#o#o#o#o#o#o#o#o#o###########.....",
    "..........................######oooooooooooooooooooo#o#o#o#####....",
    ".........................######oo#ooo#ooo#ooo#ooo#ooo###o######....",
    "........................####o##ooooooooooooooooooooo#o#o#o######...",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    ".......................#####oooooooooooooooooooooooooo#o#o#o####...",
    "......................#######oooo#ooo#ooo#ooo#ooo#ooo###o########..",
    ".....................########o#ooooooooooooooooooooooo#o#o#o#####..",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#o#############.",
    "....................#####o#####ooooooooooooooooooooooo#o#o#o######.",
    "...................######o######ooooooooo#ooo#ooo#ooo###o###o#####.",
    "..................#######ooo###########ooooooooooooooo#o#o#o#o####.",
    "..................########o#o###########o#o#o#o#o#o#o#o###########.",
    ".................#########o#oo##########ooooo##ooooooooo#o#o#o####.",
    "................###########oo#oo################o#ooo#o#o###o######",
    "................######o#####ooooooo##############oooooo##o#o#o#####",
    "...............#######o######oooooo###############o################",
    "...............#######ooo###########o######################o#o#####",
    "..............#########oo###################################o######",
    "..............#####o###o#oo##########ooooo##ooo##########o#o#o####.",
    ".............###########o#o#o#################o#########o#########.",
    "............#######o#####ooooooo##############oooo####oooo#o#o####.",
    "............#######o######ooooooo##############oo######oo###o#####.",
    "...........########ooo###########o######################oo#o######.",
    "...........#########o#o###########o#####################o########..",
    "..........#####o####o##o##########ooooo##ooo##########oooo#o#####..",
    "..........######o####oo#o#################ooo#########ooo########..",
    "..........#####o######ooooooo##############oooo####ooooooo#o####...",
    ".........##############oooooo###############o#######o#o#o#######...",
    ".........####o#o#o############o######################ooooo######...",
    "........########o##############o####################o#ooo######....",
    "........#####o#o#o#oo##########ooooo##ooo##########ooooo#o#####....",
    ".......###########o#o#o#################o#########o#o#########.....",
    ".......######o#o#o#o#o#ooo##############oooo####oooooo#o#####......",
    ".......#####o###o#o#o#ooo#################o#######ooo########......",
    "......#####o#o#o#o#oooooo#########################oo#o######.......",
    "......##########o#o#o#o#####o#####################o########........",
    ".....######o#o#o#o#oooo####ooo###ooooo##########oo#o######.........",
    ".....#######o###o#ooo#####ooo###o#ooo##########oo########..........",
    ".....####o#o#o#oooooo###oooo###ooooo###oo####o#o########...........",
    "....##########o#o#o#####o#o###o#o#####o#o##############............",
    "....#####o#o#o#ooooo###ooo###oooo####o#o#o#o#o#o######.............",
    "....####o###o#ooo#o###ooo###o#oo####o#o#o###o#######...............",
    "...######o#ooooooo###ooo###oooo####ooo#o#o#o#######................",
    "...#########o#o#o###o#o###o#o#####o###############.................",
    "..#####o#o#o#ooo###ooo###oooo####o#o#o#o#o#######..................",
    "..######o###o#o###ooo###o#oo####o###o###o#######...................",
    "..#####o#o#ooo###ooo###ooo#####o#o#o#o#########....................",
    "..########o#o###o#o###o#o####################......................",
    ".######o#o#o###o#o###o#o#####o#o#o##########.......................",
    ".#######o#####o#####o#######o#############.........................",
    ".####o#o#o###o#o###o#o###o#o############...........................",
    ".#####################################.............................",
    "#####o#o#o#o#o#o#o#o#o##############...............................",
    "####o###o###o####################..................................",
    ".##############################....................................",
    ".###########################.......................................",
    "..#######################..........................................",
    "....################..............................................."
  ] };

  const head = { x: 35, y: -2, rows: [
    "..................................##################.................................",
    "..............................##########################.............................",
    "...........................################################..........................",
    ".........................#####################################.......................",
    ".......................###############o#o#o#####################.....................",
    ".....................############ooo#ooo#ooo#ooo#ooo#o############...................",
    "...................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.................",
    "..................#########ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#oo########................",
    ".................#######o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#o#o#o#######...............",
    "...............#######oo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#######..............",
    "..............########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o########............",
    ".............######ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo########...........",
    "............######o#o#o#o###o#o#ooo#ooo#ooo#ooooooooooooooooooooo#o#o#####...........",
    "...........######ooo#ooo#####ooooooooooooooooooooooooooooooooooooooo#o#####..........",
    "...........#####o#o#o#o#######o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#####.........",
    "..........#####ooo#ooo#o#####ooooooooooooooooooooooooooooooooooooooooo#o#####........",
    ".........#####o#o#o#o#o#######o#ooo#ooo#ooooooooooooooooooooooooooooooo#######.......",
    "........#####ooo#ooo#oooo#####oooooooooooooooooooooooooooooooooooooooooo######.......",
    "........######o#o#o#o#o#o#######o#o#o#ooooooooooooooooooooooooooooooooo#o######......",
    ".......#####oo#ooo#ooo#ooo###########ooooooooooooooooooooooooooooooooooooo#####......",
    ".......#####o#o#o#o#o#o#ooo###########ooooooooooooooooooooooooooooooooooo#o#####.....",
    "......#####o#ooo#ooo##oooooo###########ooooooooooooooooooooooooooooooooooooo####.....",
    "......####o#o#o#o#o#####o#ooo##########oooooooooooooooooooooooooooooooooo#o######....",
    ".....######ooo#ooo######ooooooo########oooooooooooooooooooooooooooooooooooooo####....",
    ".....#####o#o#o#o#o#####ooo#oooooo######ooooooooooooooooooooooooooooooooooo#o#####...",
    "....#####ooo#ooo#oo######oooooooooo######ooooooooooooooooooooooooooooooooooo######...",
    "....####o#o#o#o#o#oo######o#o#o#o#oo######ooooooooooooooooooooooooooooooooo#o#####...",
    "...#####oo#ooo#oooooo######oooooooooo####ooooooooooooooooooooooooooooooooooooo#####..",
    "...#####o#o#o#o#ooo#o###########oooooo##ooooooooooooooooooooooooooooooooooo#o######..",
    "...####o#ooo#ooooooooo###########oooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..######o#o#o#o###o#ooo###########ooooooooooooooooooooooooooooooooooooooooooo#o####..",
    "..#####ooo#ooo####oooooo##########oooooooooooooooooooooooooooooooooooooooooooo######.",
    "..####o#o#o#o#######oooooo########ooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..####oo#ooo#o#####oooooooooo######oooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####o#o#o#o#######o#o#o#o#o#######ooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".######ooo#oooo#####ooooooooooo######oooooooooooooooooooooooooooooooooooo#oooo#o####.",
    ".#####o#o#o#o#o#######o#ooo#ooo#####ooooooooooooooooooooooooooooooooo#########o#####.",
    ".#####oo#ooo#ooo###########oooooo##ooo#oooooooooooooooooooooooooooo######o##########.",
    ".#####o#o#o#o#ooo###########o#o#ooooo###oooooooooooooooooooooooooo####o#o#o#########.",
    ".####o#ooo##oooooo###########ooooooo#####oooooooooooooooooooooooo##o#ooo#o#####o####.",
    "######o#o####oo#ooo##########ooooooo#####oooooooooooooooooooooooo###ooo#o###########.",
    "#####ooo######ooooooo########oooooo#######oooooooooooooooooooooo###ooo#o#o#####o####.",
    "######o#o#####o#o#ooooo#######oooo#########oooooooooooooooooooooo###o#o#o#o###o#####.",
    "####oo#oo######oooooooooo######oo####o######oooooooooooooooooooo###o#o#o#o#o#o#o####.",
    "####o#o#o#######ooo#ooo#oo######o###o#######oooooooooooooooooooo######o#o#o#o#######.",
    "#####ooo#########oooooooooo####o####o########ooooooooooooooooooo#########o##########.",
    "####o#o###############o#o#o###o###############oooooooooooooooooo####o#########o#o####",
    "####oo#oo##############ooooooo####o###########ooooooooooooooooooo##ooo#oo#oooo#oo####",
    "####o#o#o###############ooo#ooo###############ooooooooooooooooooo###o#o#o#ooooo#o####",
    "#####ooo#o##############oooooooo#############oooooooooooooooooooo####ooo#ooooooo#o###",
    "####o#o#o#o#############o#o#o#o#############oooooooooooooooooooooo####o#o#o#ooooo####",
    "#####o#ooo#o######o######oooooooo###########oooooooooooooooooooooo###o#ooo#ooooooo###",
    "######o#o#o#o#############o#ooo#oo#########oooooooooooooooooooooooo###o#o#o#o#o#o####",
    ".####ooo#ooo#o##############oooooo########oooooooooooooooooooooooooo##oo#ooo#ooo#####",
    ".#####o#o#o#o#o###############o#o#o#######ooooooo#oooooooooo#ooooooo####o#o#o#o#o####",
    ".######ooo#ooo#o##############oooooo#####ooooooo###ooooooo#####oooooo###oo#ooo#oo####",
    "..####o#o#o#o#o#o############oo#ooo#####ooo#ooo#####oooooo#####oooo#oo####o#o#o#o###.",
    "..#####o#ooo#ooo#oooo#######ooooooooo###ooooooo#####ooooo#######ooooooo###oo#ooo####.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#########o#o#######o#o#o#o#####o#o#####.",
    "...#####oo#ooo#ooo#oooooooooooooooooooooooooooo#####oooooo#####oooooooooo####o#o####.",
    "....######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo##oo#ooo#ooo#o#####o####..",
    "....######oo#ooo#ooo#ooooooooooooooooooooooooooo###ooooooooooooooooooooo###########..",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "......######oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#####..####....",
    ".......#######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######....#.....",
    "........#######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#oo#######...........",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............",
    "..........#########ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#oo#######.............",
    "............########o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#######...............",
    ".............##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########................",
    "...............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................",
    ".................##############ooo#ooo#ooo#ooo#ooo#ooo#o##########...................",
    "...................###################o#o#o#o#o#o#o#############.....................",
    ".....................#########################################.......................",
    "........................####################################.........................",
    "............................#############################............................",
    ".................................#####################...............................",
    ".........................................#######....................................."
  ] };

  const eye = { x: 77, y: 17, rows: [
    ".............#.............",
    ".........#########.........",
    ".......######o######.......",
    ".....####ooooo#ooo####.....",
    "....###ooo#########o###....",
    "...###oo################...",
    "...##oo##########o######...",
    "..##oo#########ooooo#####..",
    "..##oo#########ooooo#####..",
    ".##oo#########ooooooo#####.",
    ".##oo#########oooooo######.",
    ".##oo#########oooooo######.",
    ".##oo#########oooo########.",
    "##oo#######################",
    ".##oo#####################.",
    ".##oo#####################.",
    ".##oo#####################.",
    ".##oo#####################.",
    "..##oo##o################..",
    "..##oo##o################..",
    "...##oo##ooo#####oo#####...",
    "...###oo####o#o#o#######...",
    "....###ooo#########o###....",
    ".....####ooooo#ooo####.....",
    ".......######o######.......",
    ".........#########.........",
    ".............#............."
  ] };

  const lid = { x: 79, y: 29, rows: [
    "..#.................#..",
    ".###..............####.",
    "#####............######",
    ".######........#######.",
    "..###################..",
    "...#################...",
    "....###############....",
    ".....#############.....",
    "......##########.......",
    "...........#..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 18, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const bob=pulse(t,6,11,12,19)+pulse(t,20,24,25,31);
    const dx=2*R(bob),dy=2*R(bob*3);
    paint(tail,0,-2*R(2*sin(t*PI/15)));
    paint(chest);
    paint(wing);
    paint(head,dx,dy);
    paint(t===11||t===12||t===42||t===43?lid:eye,dx,dy);
    return canvas;
  };
})();
return budgie_mono;
},
function(){
const stagbeetle_plain_mono = (() => {
  // クワガタムシ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: 0, y: 7, rows: [
    "......................................................##..##.......................",
    "....................................................#########......................",
    "...................................................###########.....................",
    "..................................................###########......................",
    "................................................############.......................",
    "..............................................###############......................",
    ".............................................#####o#o#o#######.............##..##..",
    "...........................................######o###########............#########.",
    ".........................................#######o#o######.##............###########",
    "........................................###############................###########.",
    ".......................................#####o#o#o#####...............#####o######..",
    "..##..#####....#.......................######o#######...............#####o########.",
    ".#################....................####o#o######...............######o#o########",
    "###################...................###########...............##################.",
    ".#######o#o#########...................###########.............#######o#o#####.##..",
    "..#######o###o#######..................###########............#######o######.......",
    ".#######o#o#o#o#o#####.................###o########...........####o#o######........",
    "#######################.................###o###o###..........#############.........",
    ".#################o#####................####o######..........#####o#####...........",
    "..##..###########oo######................####o#o####.........###########...........",
    "..........########ooo#####...............###o#ooo###.........###o#######...........",
    "..........#########oo######..............######o####.........###########...........",
    "..........####.###o#ooo####...............####o#o####........###o#o#####...........",
    "..........###..######oo#####..............###o##oo###........####o#o####...........",
    "...........#....####o#ooo####.............####o#ooo###.......###o#ooo###...........",
    ".................######oo#####.............####o#o####.......######o####...........",
    "..................####o#ooo####............###o#ooo###.......###o#ooo###...........",
    "...................######oo#####............#####oo####......####o#o####...........",
    "....................####o#ooo####...........####o#o####......###o#ooo###...........",
    ".....................######oo#####..........###o###o###......######o####...........",
    "......................####o#ooo###...........###o#ooo###.....###o#ooo###...........",
    "......................#######oo####..........####o#oo###.....####o#o####...........",
    ".......................#####o#oo####.........###o#o#o####....###o#ooo###...........",
    "........................#######oo####.........#####oo####....######o####...........",
    ".........................#####o#oo####........####o#oo###....###o#ooo###...........",
    "..........................#######oo###.........######o####...####o#o####...........",
    "...........................#####o#o####........###o#o#o###...###o#o#o###...........",
    "............................##########..........###o#####.....#####o###............",
    ".............................#########..........####o####.....####o####............",
    "..............................#######............#######.......#######.............",
    "...............................#####..............#####.........#####..............",
    ".................................#..................#.............#................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    "...................................................................................",
    ".................................#..................#.............#................",
    "...............................#####..............#####.........#####..............",
    "..............................#######............#######.......#######.............",
    ".............................#########..........####o####.....####o####............",
    "............................##########..........###o#####.....#####o###............",
    "...........................#####o#o####........###o#o#o###...###o#o#o###...........",
    "..........................#######oo###.........######o####...####o#o####...........",
    ".........................#####o#oo####........####o#oo###....###o#ooo###...........",
    "........................#######oo####.........#####oo####....######o####...........",
    ".......................#####o#oo####.........###o#o#o####....###o#ooo###...........",
    "......................#######oo####..........####o#oo###.....####o#o####...........",
    "......................####o#ooo###...........###o#ooo###.....###o#ooo###...........",
    ".....................######oo#####..........###o###o###......######o####...........",
    "....................####o#ooo####...........####o#o####......###o#ooo###...........",
    "...................######oo#####............#####oo####......####o#o####...........",
    "..................####o#ooo####............###o#ooo###.......###o#ooo###...........",
    ".................######oo#####.............####o#o####.......######o####...........",
    "...........#....####o#ooo####.............####o#ooo###.......###o#ooo###...........",
    "..........###..######oo#####..............###o##oo###........####o#o####...........",
    "..........####.###o#ooo####...............####o#o####........###o#o#####...........",
    "..........#########oo######..............######o####.........###########...........",
    "..........########ooo#####...............###o#ooo###.........###o###o###...........",
    "..##..###########oo######................####o#o####.........###########...........",
    ".#################o#####................####o######..........#####o#####...........",
    "#######################.................###o###o###..........#############.........",
    ".#######o#o#o#o#o#####.................###o########...........####o#o######........",
    "..#######o###o#######..................######o####............#######o######.......",
    ".#######o#o#########...................###########.............#######o#o#####.##..",
    "###################...................###########...............##################.",
    ".#################....................####o#o######...............######o#o########",
    "..##..######...#.......................######o#######...............#####o########.",
    ".......................................#####o#o#o#####...............#####o######..",
    "........................................###############................###########.",
    ".........................................#######o#o######.##............###########",
    "...........................................######o###########............#########.",
    ".............................................#####o#o#o#######.............##..##..",
    "..............................................###############......................",
    "................................................############.......................",
    "..................................................###########......................",
    "...................................................###########.....................",
    "....................................................#########......................",
    "......................................................##..##......................."
  ] };

  const body = { x: -2, y: 27, rows: [
    "....................................####################..........................................",
    ".............................#################################....................................",
    ".........................########################################.................................",
    "......................#############################################...............................",
    "....................#################################################.....#########...............",
    "..................####################################################...############.............",
    "................############o###o###o###o###o###o###o###o###o###o######################...........",
    "..............#####################################o###o################################..........",
    "............##########o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooooooo#o#o#o#####o#o#o#o#o######.........",
    "...........##################o###o#o#o#o#o#o#o######oooooooooooo##########################........",
    "..........##########o###o#o#o#ooooooooo#ooo#oo##o##ooooooooooooooo######o###o###o#o#o######.......",
    ".........##############o###ooooooooooooo#o#o#o#####ooooo###o##ooooo############o###o########......",
    "........######o#o#o#o#o#ooooooooooooooooo#ooo#####o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o####.....",
    ".......##########o###o#ooooooooo#o#o#o#o#o#o#o#######o###o###o###oo######o###o#o#o#o#o########....",
    "......######o###o#o#ooooooooooo#ooo#ooo#ooo#o#o#####o#o#ooooo#o#o#o#####o#o#ooooooooooo#o#####....",
    "......#########o###ooooooo#o#o#o#o#o###o###o#######o###o###o###o#######o###o#ooo#ooo###o######....",
    ".....#####o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o#o####...",
    "....#########o###ooooo#o#o#o#o###o###o###o###o#######o###o###o###o#######o#o#o###o###o#########...",
    "....########o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o######...",
    "...########o###o#o#o#o#o###o###o###o###o###o#######o###o###o###o#######o#o#o###o###o###o#######...",
    "...#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####...",
    "...##########o#o#o#o#o###o###o###o###o###o#o#o#######o###o###o###o#######o###o###o###o##########..",
    "..######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######..",
    "..#########o###o###o###o###o###o#o#o#o#o###o###o###o###o###o###o#######o###o###o###o###o########..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".########o###o###o###o#o#o#o#o###o###o#o#o###o#######o###o###o###o##############################..",
    ".#######o#o#o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#####o###o###o###o###o###o####.",
    ".######o###o###o#o#o###o#o#o#o#o###o###o###o#o#o#################################################.",
    "######o#o#ooo#o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#########o#o#o#o####.",
    "#########o###o#o#o#o#o###o###o#o#o#o#o###o###o###################################################.",
    "########o#o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#######################o###o####.",
    "##################################################################################################",
    "##################################################o#o#o#o#o#o#o#o#####################o#o#o#o#####",
    "##################################################################################################",
    "####################################################o###o###o###o#######o###########o###o###o#####",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#########o#####o#o#o#o####.",
    "###############################################################################ooo###############.",
    "########o###o###o###o###o###o###o###o###o###o#######o###o###o###o########o####ooooo#####o###o####.",
    "#########################################################################o#####ooo###############.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#########o#####o#o#o#o###..",
    ".########################################################################o######################..",
    ".#######o###o#o#o#o#o###o###o###o###o###o###o#######o###o###o###o########o##############o#######..",
    ".##############o###o#####################################################o######################..",
    "..####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o###o##ooo######o#o#o####...",
    "..#########o#####o###########o###o###o#####################################o###################...",
    "..######o###oo##o###o###o###o###o###o###o###o#######o###o###o###o###########ooo#oo######o######...",
    "...##########o#########o######################################################################....",
    "...#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#######o#o#o#o#o###....",
    "....###########o#####o###########o###o########################################################....",
    "....########o###oo##o#o#o###o###o###o###o###o#######o###o###o###o#######o###o###o###o###o#####....",
    ".....##############o#######o#################################################################.....",
    "......######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o####.....",
    ".......################o#############o######################################################......",
    ".......#########o###o###ooooo###o###o###o###o###o###o###o###o###o#######o###o###o###o######.......",
    "........#####################o#o##########################################################........",
    ".........#########o#o#o#o#o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#ooo#o#o####################.........",
    "...........########################################o###########o########################..........",
    "............############o###o###o###o###o#######o###ooooooooooo#o#######.#############............",
    "..............#########################################################.......###.................",
    "................####################o#o#o#o###o#o#o#o#o#o#o#o#o#######............................",
    "..................###################################################.............................",
    "....................################################################..............................",
    "........................##########################################................................",
    "...............................################################..................................."
  ] };

  const upper = { x: 78, y: 34, rows: [
    "....................######.....................",
    "................##############.................",
    "..............###################..............",
    "............#######################............",
    "...........#########################...........",
    "..........######o#o#o#o#o#o#o#o#######.........",
    ".........##########o#o#o#o#o###########........",
    "........####o###ooooooooooooooo#o#######.......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#######......",
    "......####o#ooo#o#o#o#o#o#o#o#o#ooo#o#####.....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...######o#o#o#o#o#o#o#o#o#o#o##############...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###########################################..",
    "..######o###o###o#######o###o#######o###o####..",
    ".#############################################.",
    ".###o#o#o#o#o#o#########o#o#############o#####.",
    ".####################.#########....###########.",
    "####o###o###o#####....#########......##########",
    "##################.....#######.........########",
    "####o#o#####o####.......#####...........######.",
    ".###############.........###..............###..",
    "..#############...........#................#...",
    "...#######.###.................................",
    "....#####...#..................................",
    ".....###.......................................",
    "......#........................................"
  ] };

  const lower = { x: 78, y: 59, rows: [
    "......#........................................",
    ".....###.......................................",
    "....#####...#..................................",
    "...#######.###.................................",
    "..####o########...........#................#...",
    ".###############.........###..............###..",
    "####o#######o####.......#####...........######.",
    "##################.....#######.........########",
    "####o#o#o###o#o###....####o####......#####o####",
    ".###################..#########....###########.",
    ".###o###o###o###########o###############o#####.",
    ".#############################################.",
    "..####o#o#o#o#o#o#######o#o#o#######o#o#o####..",
    "..###########################################..",
    "...###o#o#o#o#o#o#o#o###o###o###o###o###o####..",
    "...######o#o#o#o#o#o#o#o#o#o#o##############...",
    "....####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "......######ooo#o#o#o#o#o#o#o#o#ooo#o#####.....",
    ".......######o#o#o#o#o#o#o#o#o#o#o#######......",
    "........####o#o#ooooooooooooooo#o#o#####.......",
    ".........##########o#o#o#o#o###########........",
    "..........######o###o###o###o#########.........",
    "...........#########################...........",
    "............#######################............",
    "..............###################..............",
    "................##############.................",
    "....................######....................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 19, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const open=pulse(t,3,14,16,21)+.7*pulse(t,24,32,33,39),spread=R(6*open);
    for(const d of [-1,1]){
      const x=87+R(2*sin(t*PI/7))*2;
      stroke(73,60+d*12,x,60+d*35,3);
      stroke(73,60+d*12,x,60+d*35,0,'o');
      stroke(x,60+d*35,x+9,60+d*42,2);
      disk(x+9,60+d*42,3);
    }
    paint(legs);
    paint(body);
    rotate(upper,83,54,-spread*.064);
    rotate(lower,83,66,spread*.064);
    return canvas;
  };
})();
return stagbeetle_plain_mono;
},
function(){
const cicada_mono = (() => {
  // セミ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: 24, y: 49, rows: [
    "............................................................................#............................",
    "..........................................................................#####..........................",
    ".........................................................................#######.........................",
    ".........................................................................########........................",
    "........................................................................###oo####........................",
    "................................................................#.......###ooo####.......................",
    "..............................................................#####......###o#o###.......................",
    ".............................................................#######.....###o#####.......................",
    ".....................................................#.......###o###......###oo####......................",
    "...................................................#####....###o#o###.....###o#####......................",
    "..................................................#######...###oo####......###o#o###.....................",
    "..............................#...................#######....###o#####.....###oo####.....................",
    "............................#####................###o#o###...###o#o###.....###ooo####....................",
    "...........................#######...............###oo####...###oo#####.....###o#o###....................",
    "...........................###o###.........#.....###o#o###....###oo####.....###oo#o###...................",
    "..........................###o#o###......#####...###o#####....###o#o###......###o#####...................",
    "..........................###oo####.....#######..###o#o###....###oo####......###o#o###...................",
    "..........................###o#####.....#######...###o#####....###o#####......###o#####..................",
    ".........................###o#o###.....###o#o###..###oo####....###o#o###......###oo####..................",
    ".........................###o#####.....###oo####..###o#o###....###oo####.......###oo#####................",
    ".........................###o#o###.....###o#o###..###oo####.....###oo####......###o#o#######.............",
    ".........................###oo####....###oo#####..###o#####.....###o#o###......###oo#o#########..........",
    "........................###oo#o###....###oo####...###oo####.....###oo#o###......###oo#o#o#########.......",
    "........................###o#####.....###o#o###...###o#o###......###o#####......#######o###o########.....",
    "........................###oo####.....###oo####...###oo####......###o#o###.......#####o#o#o#o#o#######...",
    "........................###o#o###.....###o#####...###o#####......###oo#####.......#######o###o###o#####..",
    "........................###oo####.....###oo####....###o#o###......###oo####.........########o#o#o#o####..",
    ".......................###oo####.....###oo#o###....###oo####......###o#o###...........#########o########.",
    ".......................###o#o###.....###o#o###.....###o#o###......###oo#o###.............##############..",
    ".......................###o#####.....###oo####.....###o#####.......###o#####................############.",
    ".......................###o#o###.....###o#o###.....###o#o###.......###o#o###...................#########.",
    ".......................###oo####.....###o#####.....###oo####........###o#####.....................#######",
    "......................###oo####......###o#o###.....###o#o###........###oo####........................###.",
    "......................###o#####.....###o#o###......###o#####........###o#o###.........................#..",
    "......................###oo####.....###oo####......###o#o###.........###o#o###...........................",
    "......................###o#o###.....###o#####.......###o#####........###o#####......####.................",
    ".....................###ooo####.....###oo####.......###oo####........###o#o###############...............",
    ".....................###oo####......###o#o###.......###o#o####.......###oo#################..............",
    ".....................###o#o###......###oo####.......###oo########.....###oo#########o#o####..............",
    ".....................###o#####......###o#####.......###o###o#######...###o#o###o###o########.............",
    ".....................###o#o###.....###o#o###.........###o#o#o#########.###o#o#o#o#o#o######..............",
    "...................####o#o###......###o#####.........####o###o############o##o###o##########.............",
    ".................######oo####......###o#o###..........######o#o#o#o#########o#o#############.............",
    "...............########o#####......###oo####...........########o###o#########################............",
    ".............#######o#o#o###.......###o#o###.............#########o#o################....###.............",
    "..........#######o###o######......###oo#####................###################...........#..............",
    "........########o#o#o######.......###oo####...................############...............................",
    "......#########o###o######........###o#o###......................##########..............................",
    "....######o#o#o#o#######..........###oo####........................########..............................",
    "...######o###o########............###o#####..........................#######.............................",
    "..####o#o#o#o#######..............###oo####.............................###..............................",
    "..#####o##########...............###oo#o#########........................#...............................",
    ".#######o#######.................###o#o##############....................................................",
    "..###########....................###oo#################..................................................",
    "..#########......................###o#o#o#o#o#o#o#######.................................................",
    ".########.........................#####o###o###o###o####.................................................",
    "#######...........................########o#o#o#o#o######................................................",
    ".###...............................##############o######.................................................",
    "..#..................................####################................................................",
    ".........................................################................................................",
    ".................................................#########...............................................",
    "......................................................###................................................",
    ".......................................................#................................................."
  ] };

  const belly = { x: 10, y: 36, rows: [
    "............................................############..............................",
    ".......................................#####################..........................",
    "....................................###########################.......................",
    "..................................###############################.....................",
    "...............................####################################...................",
    ".............................###############o###o###o###o############.................",
    "............................##########################################................",
    "..........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............",
    ".........................################################################.............",
    ".......................#########o###o###o###o###o###o###o###o###o##########...........",
    "......................######################################################..........",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "...................##########################################################.........",
    "..................##########o###o###o###o###o#o#o#o#o#o#o#o#o###o###o###o#####........",
    ".................##########################o#o#o#o#o#o#o#o#o#o#o###############.......",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...............######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.....",
    "..............######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########....",
    ".............####################o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o############....",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...........##################o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o############..",
    "..........######o###o###o###o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    ".........##################o#o#o#o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###########.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#######o#o######oo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "........###############o#o#o#o#o#o#o#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#########.",
    ".......#####o###o###o#o#o#o#o#o#o#o#o####oo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    ".......##############o#o#o#o###o#o#o######oo#o#o#####o#o#o#o#o#o#o#o#o#o#o############",
    "......######o#o#o#o#o#o#o#o#####o#o#o#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....##############o#o#o#o#######o#o#o#####o#o#o#######o#o#o#o#o#o#o#o#o##############",
    ".....#######o###o#o###o#o#o#####o#o#o######oo#o#o#######o#o#o#o#o#o#o#o#o###o###o####.",
    "....#############o#####o#o#o#####o#o#o#######o#o#o#####o#o#o#o#o#o#o#o###############.",
    "....####o#o#o#o#o#######o#o######oo#o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o######.",
    "...############o#o#####o#o#o#######o#o#o#####o#o#o#######o#o#o#o#o###################.",
    "...#####o###o#o#o#o####oo#o#o#####o#o#o#o#####o#o#o#######o#o#o#o###o###o###o#######..",
    "..###########o#o#o#######o#o#o#####o#o#o#######o#o#o#######o#o#o####################..",
    "..####o#o#####o#o#o#####o#o#o#o#####o#o#o#######o#o#o#######o#o#o#o#o#o#o#o#o######...",
    ".##############o#o#o#####o#o#o#######o#o#o#######o#o#o#############################...",
    ".#######o#####o#o#o#o####oo#o#o#######o#o#o#######o#o#o#########o###o###o#########....",
    "#########o#####o#o#o#######o#o#o#########o#o#######o#o#o#########################.....",
    "####o#o#o######oo#o#o#######o#o#o#########o#o#######o#o#o###o#o#o#o#o#o#o#######......",
    "#######o#o#######o#o#o#########o#o#########o#o#####o###########################.......",
    ".#######o#o#####o#o#o#o#########o#o#########o#o#o###o###o###o###o###o#########........",
    ".######o#o#o#########o#o#########o#o#######o#o##############################..........",
    "..####o#o#o#o###########o#########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "..#####o#o#o#o###########o#######o#o#o####################################............",
    "...#####o#o#o#o###########o#o###o###o###o###o###o###o###o###o###########..............",
    "...####o#o#o#o#o######################################################................",
    "...#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..................",
    "....#############################################################.....................",
    "....############o###o###o###o###o###o###o######################.......................",
    ".....#######################################################..........................",
    "......###################################################.............................",
    "........#############################################.................................",
    "..........######################################......................................",
    "................#########################............................................."
  ] };

  const thorax = { x: 42, y: 15, rows: [
    "........................................................#...........................",
    "..................................................###############...................",
    "................................................##################..................",
    "..............................................#####################.................",
    ".............................................######oo#ooo#ooo########...............",
    "............................................#####o#o#o#o###o#o#o######..............",
    ".................................#.........#####o#o#############o################...",
    ".........................######################o#o###############o################..",
    "......................######################o#oo###################oo##############.",
    "....................#########o###############o######################################",
    "..................######o#ooooo#o#o#########o########o##############################",
    "................#####o#o#ooo#ooo#o#########o#######ooooo############################",
    "...............###o#o#oooooooooooo########ooo###o#ooooooo#############oo##o########.",
    ".............####o#o#o#o#o#o#o#o#########o#o######ooooooo##############o###########.",
    "............####o#ooooooooooooooo#########o######ooooooooo#########################.",
    "...........####o#ooo#ooo#ooo#ooo#####o###o########ooooooo##################o#######.",
    "..........####ooooooooooo#o#o#o#####oo##o#o###o###ooooooo###############o#########..",
    ".........####o#o#o#o#o#o#o#o#o#######o###o#########ooooo####o#####################..",
    "........####ooooooooo#o#o#o#o#######oo##o#o##########o#####ooo##########o#########..",
    ".......####o#ooo#o#o#o#o#o#o#######o#o###o##################o####################...",
    "......####o#o#ooo#o#o#o#o#o#######o#o##oo###o####################################...",
    "......#####o#o#o#o#o#o#o#o#######o#o#o###o######################################....",
    ".....#####o#o#o#o#o#o#o#o#o#####o#o#o###o#o#############################o######.....",
    "....#####o#o#o#o#o#o#o#o#o#o#####o#o#o###o#########################o#######o###.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o###o###################ooo###o######.....",
    "...######o#o#o#o#o#o#o#o#o#o#o#####o#o###o#######################ooo###########.....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#####################ooo#############....",
    "...######o#o#o#o#o#o#o#o#o#o#o#######o###o#o###################ooo#####o########....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo###o#############ooo#####oo##o#####....",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o###########o#################ooo################....",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o###########o#################o###########o#####....",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o###########o##################################....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#oo###################oo###o#o#####....",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###############o##############....",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#############o#####ooo#o#####....",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#o###o#o#o#####o#o########....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######oo#ooo#ooo######ooooooo#####.....",
    ".############o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o######......",
    "####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#oo#############ooooooooo######......",
    ".##############o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o###o###o#o#o#o#o#o#o######......",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooooooo#o#ooooooooooo#o#o#####......",
    ".################o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o############......",
    ".#######o###o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooooooooooooooo#o#o#########......",
    ".####################o#o#o#o#o#o#o#o#o#####o###o###o#o#o#o#o#o#o###o##########......",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooooooooooo#o#o##########.......",
    ".############################o#########################o#o###################.......",
    "..######o###o###o###o###o###o###o###o#####o#o#o#o#o#o#ooooo#o#o#o#######o####.......",
    "..#########################################o###o###o###o###############o####........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#################o#####........",
    "...########################################################################.........",
    "...#####o###o###o###o###o###o###o###o#########o#o#o#################o#o###..........",
    "...############################################o###o###############o######..........",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#######o#o#o#o#o####...........",
    "....####################################################################............",
    ".....#######o###o###o###o###o###o###o#######o#########o#o#o#o#o########.............",
    "......################################################################..............",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################................",
    ".......###########################################################..................",
    "........########o###o###o###o###o###o###o###o###o###o#########......................",
    ".........#################################################..........................",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................",
    "...........#############################################............................",
    "............########o###o###o###o###o###o###o##########.............................",
    ".............#########################################..............................",
    "...............#########o#o#o#o#o#o#o#o#o#o#########................................",
    "................###################################.................................",
    "..................###############################...................................",
    "....................###########################.....................................",
    "......................#######################.......................................",
    ".........................#################..........................................",
    ".................................#.................................................."
  ] };

  const wing = { x: 0, y: 29, rows: [
    "..........................................................#########..........................",
    ".....................................................####################....................",
    "..................................................############################...............",
    "...............................................##########o#o#o#o#o#o#############............",
    ".............................................#######ooooooooooooooooooooooo########..........",
    "...........................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    ".........................................#####oooooooooooooooooooooo#o#ooooooooooo####.......",
    ".......................................######o#o#o#o#o#o#ooooooooooo#o#o#ooo#o#o#o#o###......",
    ".....................................#####oooooooo#o#ooooooooooooooo##ooooooooooooooo###.....",
    "...................................######o#o#o#o#o#oooooooooooooooooo###oooo#o#o#o#o#o###....",
    "..................................####ooooooooooooooooooooooooooooooo#o#oooooooooooooooo##...",
    "................................#####o#o#o#o#ooooooooooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o###..",
    "...............................####ooo.ooo.oooooooo#o#.ooo.ooooooooo######oooo.ooo.oooooo###.",
    "..............................###o#o#o#o#ooooooo.oo###oo.o#o#o#############o#o#o#o#o#o#o#o##.",
    "............................####oo.ooo.ooooooo.ooo.#o#.oooo#########oo.oo#o#####oooooooooo###",
    "...........................####o#o#o#ooooooo#ooo#ooo###########o#o#o#o#o###o#########o#o#o###",
    "..........................###o.ooo.ooooooo.ooo.ooooo#######ooo.ooo.ooo.oo##o#o.o#######ooo###",
    "........................#####o#o#ooooooo.ooo.ooo#######o#o#o#o#o#o#o#o#o###o#o#o#o#o#########",
    ".......................#####oo.ooooooo.ooo.oooo##o###o.ooo.ooo.ooo.ooo#o####oo.ooo.oooo##oo##",
    "......................###o###ooooooo#ooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###",
    ".....................###oo.o#ooooo.ooo.oooo####oo#.ooo.ooo.ooo.ooo.oooo##o.##o.ooo.ooooooo###",
    "....................###o#o#ooooo.ooo.o#o#####o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###",
    "...................###.ooooooooooo.oooo####oo#o##o.ooo.ooo.ooo.ooo.oo##ooo.o#ooooo.oo##ooo##.",
    "..................###o#ooooooo###ooo#####o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#####o#####o####.",
    ".................###oo.ooooooo.##o#o###ooo.oo##ooo.ooo.ooo.ooo.ooooo##.ooo.oo###oo###oooo##..",
    "................###o#ooooooo.ooo#o###o#o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###..",
    "...............###.ooooooo.oooo#o###oo.ooo.o##.ooo.ooo.ooo.oooooo###oo.ooo.ooo####.oooo###...",
    "..............###o#ooooo#ooo#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o###....",
    ".............###oooooo.ooo.oo##o#o.ooo.oooo#oo.ooo.ooo.oooo######o.ooo.oooo###.ooo.oo###.....",
    ".............##o#ooooooo.o#o###o#o#o#o#o#o###o#o#o#o#o#########o#o#o#o#o#o###o#o#o#o###......",
    "............##.ooooooo.ooo####o##o.ooo.#o##ooo.oooooooo####ooo.ooo.ooooo###ooo.ooo.###.......",
    "...........##o#ooooo#ooo#####o###o#o#o#o###o#o#o#######o#o#o#o#o#o#o#o#####o#o#o#o###........",
    "..........###ooooo.ooooo##.o#o#ooo.oooo##o.oooo##o#############oooooo###oo.ooo.oo###.........",
    ".........####ooooooo.o###o#o###o#o#o#o###o#o#####o#o#o#################o#o#o#o#o###..........",
    ".........##ooooooo.oo###oo.oo#.ooo.ooo##o######o#o#ooo.ooo.ooo.##o###o.ooo.ooo####...........",
    "........###ooooo#o#o###o#o#o###o#o###########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####.............",
    ".......###oooo.oooo##o.ooo#o#o.oooooo####o.ooo.oo##ooo.ooo.ooo.oo#.ooo.ooo.####..............",
    "......###ooooo#o#o###o#o#o###o#o###o###o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o####...............",
    "......##oooooo##oooooo.oooo#oo####o##o.ooo.ooo.#o#.ooo.ooo.oooo##o.ooo.oo###.................",
    ".....###oooo#o#####o#o#o#o#######o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#####..................",
    "....###ooo.ooo######oo.o######.ooo#ooo.ooo.ooo#o#o.ooo.ooo.oo##ooo.oo#####...................",
    "....###o#o#o###o#o###o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####.....................",
    "...###oooo.o##.ooo.o#o###o.ooo.oo#.ooo.ooo.ooo#o#o.ooo.oooo##o.ooo####.......................",
    "...##o#o#o###o#o#o#o#o###o#o#o#o###o#o#o#o#o#o###o#o#o#o#####o#o#####........................",
    "..###ooooo##oo.oooooo##ooo.oooo##o.ooo.ooo.oo#o#oo.ooo.ooo#ooo.####..........................",
    "..###o#o###o#o#o#o#####o#o#o#o###o#o#o#o#o#o#####o#o#o#o#o#o######...........................",
    ".###oooo##.ooo.oo###o#.ooo.ooo#ooo.ooo.ooo.ooo##oo.ooo.ooo.#####.............................",
    ".####o###o#o#o#o#######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o######...............................",
    ".##oooo#oo.ooo###o.#o#.ooo.oo#.ooo.ooo.ooo.o#o#ooo.ooo.#####.................................",
    "###o#o#o#o#o#####o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o######...................................",
    "##oooooooooo##.ooo.#o#.oooo##o.ooo.ooo.ooo.oo##ooo.#####.....................................",
    "###o#o#o#o###o#o#o#####o#o###o#o#o#o#o#o#o#####o######.......................................",
    "##ooooooo###oo.ooo.o##.ooo#ooo.ooo.ooo.ooo.###.#####.........................................",
    "###o#o#o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######...........................................",
    "##ooooo##o.ooo.ooo#o#o.oo#.ooo.ooo.ooo.ooo######.............................................",
    "###o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o########...............................................",
    "###oo###oo.ooo.ooo###oo####ooo.ooo.oo######..................................................",
    "###o#o#o###o#o#o#########o#o#o#o#o#######....................................................",
    ".###ooooooo#####oooooo#oooooooo#######.......................................................",
    "..###o#o#o#o#o#o#o#####o#o#########..........................................................",
    "...####oooooooooooo###o#########.............................................................",
    "....#########################................................................................",
    "......###################....................................................................",
    ".........###########........................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,a=t*PI/24;
    const buzz=t%3===1&&t<31;
    const lift=R(1.5*sin(a))-(buzz?1:0);
    paint(legs);
    stretch(belly,83,63,buzz ? .93 : 1,1,0,buzz?2:0);
    paint(thorax);
    paint(wing,0,2*lift);
    return canvas;
  };
})();
return cicada_mono;
},
function(){
const earthworm_mono = (() => {
  // ミミズ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };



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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, cos, PI, floor, min, max, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%60)*PI/30;
    function segment(u){
      const phase=a-6*u, arch=(1-cos(u*3.1*PI))/2;
      const x=8+100*u+4.2*sin(phase);
      const y=88-27*arch-36*u**8+5.7*cos(a-7*u);
      const belt=u>=.62&&u<=.78;
      const r=4+4.4*min(1,u*5)+(belt?2.6:0)+1.2*cos(phase);
      return {x,y,r,belt};
    }
    const line=Array.from({length:121},(_,i)=>segment(i/120));
    for(const {x,y,r} of line)disk(x,y,R(r)+3);
    const depth=new Float32Array(canvas.width*canvas.height);
    for(const {x,y,r,belt} of line){
      const u=R(x),v=R(y);
      for(let j=-R(r);j<=R(r);j++){
        const w=floor(sqrt(max(0,(r+.25)**2-j*j)));
        for(let i=-w;i<=w;i++){
          const k=(v+j)*canvas.width+u+i;
          const h=1.12-(i*i+j*j)/(r*r);
          if(h<depth[k])continue;
          depth[k]=h;
          const d=(j+i*.52)/r;
          const n=d>.55?13:d>.16?9:d<-.65?8:5;
          dot(u+i,v+j,shade(u+i,v+j,belt?max(1,n-5):n));
        }
      }
    }
    for(let i=5;i<=115;i+=5){
      const {x,y,r,belt}=line[i];
      const angle=Math.atan2(line[i+1].y-line[i-1].y,line[i+1].x-line[i-1].x);
      const dx=cos(angle),dy=sin(angle);
      for(let j=-R(r)+1;j<=R(r)-1;j++){
        const bow=2.3*(1-(j/r)**2);
        const u=R(x-j*dy+bow*dx),v=R(y+j*dx+bow*dy);
        if(!belt||i===75||i===90)dot(u,v,'#');
        if(j<=1)dot(R(u-dx),R(v-dy),'o');
      }
    }
    for(let i=2;i<=119;i++){
      const {x,y,r,belt}=line[i];
      if(!belt&&i%5<2)continue;
      disk(x-.4*r,y-.45*r,belt?1:0,'o');
    }
    const tip=line[120];
    disk(tip.x-2,tip.y-4,2,'o');
    return canvas;
  };
})();
return earthworm_mono;
}
]);
