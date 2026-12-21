window.pixelBatch("901-mono",[
function(){
const frog_plain_mono = (() => {
  // カエル　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -1, y: 40, rows: [
    "............................................####################............................................................",
    ".......................................##############################.......................................................",
    "...................................#####################################....................................................",
    ".................................################o#o#o#o#o#o##############..................................................",
    "...............................###########o#o#o#o#o#o#o#o#o#o#o#o#o#########................................................",
    "............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............................................",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................................",
    ".........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........................................",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........................................",
    ".....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......................................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......................................",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................................",
    ".................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................................",
    "...............#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................................",
    ".............##########o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................................",
    "............########o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o####.................................",
    "...........######o#ooooooooo#o#o#o#o#######o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o####................................",
    ".........#####o#ooo#ooo#ooo#ooo#o#o#o#o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###................................",
    "........#####ooooooooooooooooooooo#o#o#o#####o#o#o#ooooooooooooooooooooooooooooooooo#o#o#####...............................",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####..............................",
    "......#####ooooooooooo#ooooooooooooo#o#o#o#####o#ooooooooooooooooooooooooooooooooooooo#o#o######............................",
    ".....#####o#ooo#ooo#o###ooo#ooo#ooo#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######..........................",
    ".....####ooooooooooo#####ooooooooooooo#o#o#o####oooooooooooooooooooooooooooooooooooooooo#o#o#######.........................",
    "....####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########........................",
    "...####ooooo###ooooooo#ooooooooooooooooo#o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####o#####.......................",
    "...###o#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#####......................",
    "..####oooooo###ooo#ooooooo#o#o#o#o#o#ooooo#o#o#o##ooooooooooooooooooooooooooooooooooooo####o#o#o#o#####.....................",
    "..####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o###o######.....................",
    ".####ooooooooooo#####o#o#o#o#o#o#o#o#o#o#ooo#o#o###ooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o####....................",
    ".####oo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o###....................",
    ".####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#####...................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o####...................",
    ".###oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o###...................",
    "####ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o####...................",
    "####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o####..................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o#####..................",
    "####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o####..................",
    ".###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o#####..................",
    ".###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o####oooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o####..................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o###o##oo###o#####..................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o###ooooooooooooooooooooooooooooooo###o#o#o#o#ooooo#o#o####..................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#ooo#o#o#o###..................",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooo###o#o#o#o#ooooo#o#o####..................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o###o#ooo###o#####..................",
    "...####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooo##o#o#o#o#ooooo#o#o####..................",
    "...#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#ooo#o#o#o###..................",
    "....#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooo##o#o#o#o#ooooo#o#o####..................",
    ".....#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o###o#ooo###o#####..................",
    "......#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooo####o#o#o#ooooo#o#o####..................",
    ".......#####o#######o#######o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#ooo#o#o#o###..................",
    "........###################o#o#o#o#o#o#o#####oooooooooooooooooooooooooooooooooooooo####o#o#o#ooooo#o#o####..................",
    ".......#####o###############o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o#ooo###o######.................",
    "......#####o#o#o#################o#o######oooooooooooooooooooooooooooooooooooooooooo###o#o#o#ooooo#o#o#####.................",
    "......####o#o#o#o###########o#o#o#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#ooo#o#o#o####.................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#########o#o#ooooooooooooooooooooooooooooooooooooooooo###o#o#o#ooooo#o#o#o#####...............",
    "....####o#o#o#o#o#o#o#o#############o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o#oooo##o#########..............",
    "...####o#o#ooo#o#o###############o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo###o#o#o#o#ooooo#o#o#######.............",
    "...###o#o#ooooooo#o#o#o#o#########o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#ooooo#o#o#o######...........",
    "..#####ooooooooooooooo#o#o#o#######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#ooooo#o#o#o#######.........",
    "..####ooooo#ooooooooooo#o#o#o#o#######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#oooo##o###o#######........",
    ".####ooooo#o#o#o#ooooooo#o#o#o#o#######o#o#o#o#o#oooooooooooooooooooooooooooooooooooo##o#o#o#o###o#ooooo#o#o#o#o#####.......",
    ".####oooo#o#o#o#o#o#ooo#o#o#o#o#o#o#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#####o#oooo##o#o#o#o######.....",
    ".####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#oooooooooooooooooooooooooooooooo####o#o#o#o#####o#oo####o#o#o#o######....",
    ".#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o###o#######o#######o###o########...",
    ".####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#o#o#oooooooooooooooooooooooo##########o#o#o#o#####o#o#######o#o#o#o####..",
    ".#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#######..####o#o#o#o#o#####o#o#o#####o#o#o#o####.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o##########....#####o#o#o#o#o###o#o#o#o#####o#o#o#o####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o###############.......###o###o###o#######o###o#######o###o###",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o############################.........####o#o#o#o#o#o###o#o#o#o#####o#o#o####",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#########################.............###o#o#o#o#o#o#o###o#o#o#o#####o#o#####",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.................####o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................................##########o###o###o###o###o#########..",
    ".......############################################....................................##################################...",
    "........##########################################......................................################################....",
    "..........#######################################.........................................############################......",
    "..............................##################..................................................###############..........."
  ] };

  const throat = { x: 56, y: 51, rows: [
    "......................#......................",
    "................######o######................",
    "..............###ooooooooooo###..............",
    "............##ooooooooooooooooo##............",
    "...........#ooooooooooooooooooooo#...........",
    ".........##ooooooooooooooooooooooo##.........",
    "........##ooooooooooooooooooooooooo##........",
    ".......##ooooooooooooooooooooooooooo##.......",
    "......##ooooooooooooooooooooooooooooo##......",
    "......#ooooooooooooooooooooooooooooooo#......",
    ".....##ooooooooooooooooooooooooooooooo##.....",
    "....##ooooooooooooooooooooooooooooooooo##....",
    "....##ooooooooooooooooooooooooooooooooo##....",
    "...##ooooooooooooooooooooooooooooooooooo##...",
    "...##ooooooooooooooooooooooooooooooooooo##...",
    "..##ooooooooooooooooooooooooooooooooooooo##..",
    "..##ooooooooooooooooooooooooooooooooooooo##..",
    "..##ooooooooooooooooooooooooooooooooooooo##..",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    "###ooooooooooooooooooooooooooooooooooooooo###",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##o#ooooooooooooooooooooooooooooooooooo#o##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    ".##o#ooooooooooooooooooooooooooooooooooo#o##.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    "..###o#ooooooooooooooooooooooooooooooo#o###..",
    "..##ooooooooooooooooooooooooooooooooooooo##..",
    "..###o#o#ooooooooooooooooooooooooooo#o#o###..",
    "...##ooooooooooooooooooooooooooooooooooo##...",
    "...##o#o#o#ooooooooooooooooooooooo#o#o#o##...",
    "....##ooooooooooooooooooooooooooooooooo##....",
    "....###o#o#o#ooooooooooooooooooo#o#o#o###....",
    ".....##oooooooooooooooooooooooooooo#oo##.....",
    "......###o#o#o#o#o#o#ooo#o#o#o#o#o#o###......",
    "......###oo#ooooooooooooooooooooo#oo###......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........###oooo#ooooooooooooo#oooo###........",
    ".........####o#o#o#o#o#o#o#o#o#o####.........",
    "...........###ooooo#o#o#o#ooooo###...........",
    "............#####o#o#o#o#o#o#####............",
    "..............########o########..............",
    "................#############................",
    "......................#......................"
  ] };

  const front = { x: 38, y: 53, rows: [
    ".............##..................................",
    "...........#######...............................",
    "..........###########............................",
    ".........###############.........................",
    "........####o#o############......................",
    ".......####o#o#o#o###########....................",
    "......####ooo#ooo#ooo#########...................",
    ".....####o#o#o#o#o#o#o#o#######..................",
    ".....###o#o#o#o#o#o#o#o#o#o#####.................",
    "....#####o#o#o#o#o#o#o#o#o#o####.................",
    "...####oo#ooo#ooo#ooo#ooo#o####..................",
    "...####o#o#o#o#o#o#o#o#o#o####...................",
    "..####o#o#o#o#ooo#o#o#o#o#####...................",
    "..###o#o#o#o#ooo#o#o#o#o#o###....................",
    ".#####ooo#ooooooo#ooo#ooo####....................",
    ".####o#o#o#ooooo#o#o#o#o####.....................",
    ".###o#o#ooooooooo#o#o#o#####.....................",
    ".####o#ooooooooo#o#o#o#o####.....................",
    "####o#ooooooooooo#ooo#oo###......................",
    "#####o#ooo#o#o#o#o#o#o#####......................",
    "####o#ooooooooo#o#o#o#o###.......................",
    "###o#ooooooo#ooo#o#o#o####.......................",
    "###oo#ooooooooooo#ooo#####.......................",
    "###o#ooooo#o#o#o#o#o#o####.......................",
    "####ooooooooooo#o#o#o####........................",
    "###o#ooo#ooo#ooo#o#o#o###........................",
    "###oo#ooooooooooo#ooo####........................",
    "###o#o#o#o#o#o#o#o#o#####........................",
    "####o#o#ooooooo#o#o#o####........................",
    "###o#o#o#ooo#ooo#o#o#####........................",
    "####o#ooooooooooo#ooo####........................",
    "#####o#o#o#o#o#o#o#o#####........................",
    "####o#o#ooooooo#o#o#o####........................",
    ".####o#o#ooo#ooo#o#o#####........................",
    ".###o#ooooooooooo#ooo####........................",
    ".####o#o#o#o#o#o#o#o#o###........................",
    ".#####o#ooooooooo#o#o#####.......................",
    "..###o#o#ooo#ooo#o#o#o####.......................",
    "..####ooo#ooooooooooo#o###.......................",
    "..#####o#o#o#o#o#o#o#o#####......................",
    "...###o#o#ooooooooo#o#o#####.....................",
    "...####o#o#o#ooo#ooo#o#o####.....................",
    "...####oo#ooooooooooo#ooo#####...................",
    "....###o#o#o#o#o#o#o#o#o#o######.................",
    "....####o#o#ooooooooooo#o#o#######...............",
    ".....####o#o#ooo#ooo#ooo#o#o#######..............",
    "......####ooo#ooooooooooo#ooo#######.............",
    "......#####o#o#o#o#o#o#o#o#o#o#o######...........",
    ".......###o#o#ooooooooooooo#o#o#o######..........",
    ".......####o#o#o#ooo#ooo#ooo#o#o#o#o#####........",
    "........####o#ooooooooooooooo#ooo#ooo#####.......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......######o#ooooooooo#ooooooo#o#o#o#o#####.....",
    ".....####o#o#ooo#o#o#oo##ooo#ooo#o#o#o#o#####....",
    "....####o#ooooooo##oo#oo##ooooooooooo#ooo#####...",
    "...####o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o####...",
    "..####o#o#o#o#o###o#o#o#o###o#o#o#ooo#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####.",
    ".#####ooo#ooo#o###ooo#ooo#oo##ooo#ooo#ooo#ooo###.",
    ".####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#o#o#o###o#o#o#o#o#o#####o#o#o#o#o#o#o####",
    "..###############o#o#o#o#o#########o#o#o#o#o#####",
    "...###############ooo#ooo#############ooo#oo####.",
    "....###############o#o#o#####..################..",
    ".....#######...#############......############...",
    "................###########..........########....",
    ".................########........................",
    "...................###..........................."
  ] };

  const head = { x: 13, y: 2, rows: [
    "........................##############......................................####..............................",
    ".....................###################................................#############.........................",
    "...................#######################...........................##################.......................",
    ".................#########oo#ooo#oo#########.......................######################.....................",
    "................########o#o#o#o#o#o#o#o#######....................########o#o#o#o#o########...................",
    "...............#####oo#ooo#ooooooo#ooo#oo######.................#######ooo#ooo#ooo#ooo######..................",
    "..............####o#o#o#o#ooooooo#o#o#o#o#o#####...............#####o#o#o#o#o#o#o#o#o#o######.................",
    ".............####ooo#ooooooooooooooooooooooo######............#####o#ooo#ooooooooooo#ooo#o####................",
    "............####o#o#ooooooooooooo#ooo#ooo#ooo######..........#####o#o#ooo#ooooooo#ooo#o#o#o####...............",
    "...........####ooooooooooooooooooooooooooooooo#o####........####oo#ooooooooooooooooooooooo#o####..............",
    "..........####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####......#####o#o#o#ooooooooo#o#o#o#o#o#o#o####.............",
    ".........####ooooooooooooooooooooooooooooooooooo#o####....####oo#ooooooooooooooooooooooooooo#o####............",
    "........####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...#####o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o###............",
    "........###ooooooooooooooooooooooooooooooooooooooo#o###..###oo#ooooooooooooooooooooooooooooooo#####...........",
    ".......#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".......###oooooooooooooooooooooooooooooooooooooooooo#######o#ooooooooooooooooooooooooooooooooooo####..........",
    "......####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.........",
    "......###ooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooooooooooooooooooooooooooooo###.........",
    ".....####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#o####........",
    ".....###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###........",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "....###oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo###.......",
    "...#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.......",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o###.......",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####......",
    "...###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####......",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o####......",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####......",
    "...###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###......",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###......",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.....",
    "...###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.....",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####....",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#oo###....",
    "..####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####..",
    "#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#oo###oo#ooo#ooo#ooo#o###ooo#ooo#ooo#o#oo#oo####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o#o#o#o#o#o#o#####o#o#o#o#o#o#oo#oo#o####.",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oo#oo#oo####.",
    "####o#o#o#o#o#ooo#oo#oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o####.",
    "###o#ooo#ooo##oo#oo#oo#oo#oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#o###.",
    "####o#o#o#o##oo#oo#oo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###ooo#ooo##oo#oo#oo#oo#oo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo####",
    "####o#o#o#o#o#oo#oo#oo#oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####",
    "#####ooo#ooo#oo#oo#oo#oo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#ooo#o####",
    "####o#o#o#o#o#ooo#oo#oo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o####.",
    ".###oo#ooo#ooo#ooo#ooo#ooooo#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#ooo#ooo###.",
    ".#####o#o#o#o#o#o#o#o#o#o#ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####oo#o#o#o#o####.",
    ".####ooo#ooo#ooo#ooo#ooo#ooooooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo#######oooooo#ooo#####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#oooo############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo########ooooo#o#o#o#####..",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#oooooo##############ooo#ooo#ooo#ooo#ooo#ooo#ooooo##########oooooooo#ooo#o###...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#oooooooo######################o#o#o#ooo#################ooooooo#o#o#o#o####...",
    ".....####ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooo#######################################oooooooooooo#ooo#o####....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooo##############################ooooooooooooo#o#o#o#o####.....",
    ".......####ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooooooooooo##########ooooooooooooooooooooooo#ooo#oo####.....",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####......",
    ".........######o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####.......",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####........",
    "............#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####.........",
    "..............############o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#######..........",
    "................#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo######............",
    "....................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    ".......................################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########..............",
    "...........................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    "...............................###################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo############..................",
    "...................................###########################o#o#o#o#o###################....................",
    ".........................................##############################################.......................",
    "..............................................#####################################...........................",
    "......................................................#######################................................."
  ] };

  const open = { x: 28, y: 11, rows: [
    "...................#...............................................................",
    ".............#############.........................................................",
    "...........########o########......................................#................",
    ".........#####ooooooooooo#####...............................###########...........",
    "........###oooooooooo#oooooo###............................#######o#######.........",
    ".......###ooooooo#########ooo###.........................####ooooooooooo####.......",
    "......###oooooo#############oo###.......................###ooooooooo#ooooo###......",
    ".....##ooooooo###############ooo##.....................###ooooooo#######ooo###.....",
    "....###oooooo#################oo###...................###oooooo#########o#oo###....",
    "...###oooooo#############o#####oo###.................###oooooo########ooooooo###...",
    "...##oooooo############ooooo####oo##.................##oooooo########ooooooooo##...",
    "..##ooooooo###########ooooooo###ooo##...............##oooooo#########ooooooo#oo##..",
    "..##oooooo############ooooooo####oo##...............##oooooo########ooooooooooo##..",
    ".###oooooo###########ooooooooo###oo###.............##oooooo##########ooooooo##oo##.",
    ".##oooooo#############ooooooo#####oo##.............##oooooo##########ooooooo##oo##.",
    ".##oooooo#############ooooooo#####oo##.............##oooooo#######ooo#ooooo###oo##.",
    ".##oooooo##########ooo#ooooo######oo##.............##oooooo#######ooo###o#####oo##.",
    ".##oooooo##########ooo###o########oo##.............##oooooo#######ooo#########oo##.",
    ".##oooooo##########ooo############oo##............##oooooo#####################oo##",
    "##oooooo###########################oo##............##oooooo###################oo##.",
    ".##oooooo#########################oo##.............##oooooo###################oo##.",
    ".##oooooo#########################oo##.............##oooooo###################oo##.",
    ".##oooooo#########################oo##.............##oooooo###################oo##.",
    ".##oooooo#########################oo##.............##oooooo####o##############oo##.",
    ".##oooooo#########################oo##..............##oooooo##ooo#######o####oo##..",
    ".###oooooo#######################oo###..............##oooooo###o#o#####o#o###oo##..",
    "..##oooooo###oo##################oo##................##oooooo##ooooooooooo##oo##...",
    "..##ooooooo##o#o###########o####ooo##................###oooooo###o#o#o#o###oo###...",
    "...##oooooo##oooo#########ooo###oo##..................###oooooo###ooooo###oo###....",
    "...###oooooo###o#o#######o#o###oo###...................###ooooooo#######ooo###.....",
    "....###oooooo##ooooooooooooo##oo###.....................###ooooooooo#ooooo###......",
    ".....##ooooooo###o#o#o#o#o###ooo##.......................####ooooooooooo####.......",
    "......###oooooo###ooooooo###oo###..........................#######o#######.........",
    ".......###ooooooo#########ooo###.............................###########...........",
    "........###oooooooooo#oooooo###...................................#................",
    ".........#####ooooooooooo#####.....................................................",
    "...........########o########.......................................................",
    ".............#############.........................................................",
    "...................#..............................................................."
  ] };

  const shut = { x: 33, y: 26, rows: [
    ".........................#..............................................#..",
    "........................###............................................###.",
    "..#....................#####.....................#....................#####",
    ".###..................######....................###..................######",
    "######..............#######....................######..............#######.",
    ".######............#######......................######............#######..",
    "..########.......########........................########.......########...",
    "...####################...........................####################.....",
    "....##################.............................##################......",
    ".....################...............................################.......",
    ".......############...................................############.........",
    ".........########.......................................########..........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const gulp=pulse(t,4,12,15,22)+.72*pulse(t,28,35,37,45);
    paint(body);
    stretch(throat,65,76,1+.28*gulp,1+.16*gulp);
    paint(front);
    paint(head);
    paint([25,26,49,50].includes(t)?shut:open);
    return canvas;
  };
})();
return frog_plain_mono;
},
function(){
const snake_mono = (() => {
  // ヘビ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const coils = { x: 1, y: 36, rows: [
    "......#........................................................................................................",
    ".....###.......................................................................................................",
    "....#####......................................................................................................",
    "...#######.....................................................................................................",
    "...###o###.....................................................................................................",
    "..#########....................................................................................................",
    "..####o#####...................................................................................................",
    "..#####o####...................................................................................................",
    "..####o######..................................................................................................",
    "..###o#o#o###..................................................................................................",
    "..####o#o#####.................................................................................................",
    ".####o#o#o####.................................................................................................",
    ".#####o###o####........................................###########.............................................",
    ".####o#o#o#o####..................................####################.........................................",
    ".###o#o#o#o#o###...............................#########################.......................................",
    ".####o#o#o#o#####...........................##############################.....................................",
    ".#####o###o#######.......................#############o###o###o###o#########...................................",
    "#####o#o#o#o#o#####...................###########o#o#o#o#o#o#o#o#o#o#o#######..................................",
    "####o#o#o#o#o#o#####..............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................",
    "#####o#o#o#o#o#o#######.......#############o#o#o#ooooooooooooo#o#o#o#o#o#o#####................................",
    "######o###o###o###########################ooooooooooooooooo#o#o#o#o###o###o#####...............................",
    "#####o#o#o#o#o#o#o###################o#ooooooooooooooooooooooooooooo#o#o#o#o#####..............................",
    "####o#o#o#o#o#o#o#o#o#############o#ooooooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#####.............................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#####............................",
    "######o###o###o###o###o###o###o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####...........................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####...........................",
    "####o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    "###o#o#ooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###..........................",
    "######o#o#o###ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o#######.........................",
    "###o#o#ooooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o####.........................",
    "####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o###.........................",
    "###o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#####################################......................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o###############...................",
    "#####o#ooooooooooooooooooooooooooooooooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...............",
    "#####o#ooooooooooooooooooo#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".#####o###o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o######............",
    ".####o#o#oooooooooo##########o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######...........",
    ".#####o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o######..........",
    ".####o#o#o#o#oo######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.........",
    "..####o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o####........",
    "..#####o#o#o#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.......",
    "...###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o####......",
    "...####o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.....",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o####....",
    "....#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####...",
    "....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#ooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####o#o#########o#o#ooo#ooo#o#o#o#o#o#o#o####",
    ".####ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###o###o#o#o###o###o#o#ooo#o#ooo#o#o#o#o#o#o#####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###ooo#o#######o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o####",
    ".####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###o#o#o#o#o#o#o#o#o#######o#o#o#o#####o#o####",
    ".####o#o#oo#oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o###",
    ".#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o#o#o####",
    ".####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#####",
    "..####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o####",
    "..###o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o####.",
    "..####o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#ooo#o#o#####.",
    "...####o#o#o#o#o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#ooo#o#o#o###..",
    "...#####o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#ooooo#o#o#o####..",
    "....#####o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#ooooooo#o#o#o####...",
    ".....###o#o#o#o#o#o#ooo#o#########################################################o#o#o#oo#oooo#o#o#o#o####....",
    ".....####o#o#o#o#o#o#ooooooo#o###############################################o###o#ooooooo#ooo#o#o#o#o####.....",
    "......######o#o#o#o#o#o#ooooooo#o#o###################################o#o#o#o#oo#oooooooooo#o#o#o#o#o####......",
    ".......######o#o#o#o#o#o#o#oooo#oooooooo#o#o#o#o###o#o#o#o###o#o#o#o###ooooooooo#ooooooooo###o#o#o######.......",
    "........######o#o#o#o#o#o#o#oooooooooooo#ooooooooo#ooooooooo#ooooooooo#ooooooooo#oooooo#o#o#o#o#o######........",
    ".........########o#o#o#o#o#o#o#ooooooooo##oooooooo#ooooooooo#ooooooooo#ooooooooo##oo#o#o#o#o#o#o######.........",
    "...........#######o#o#o#o#o#o#o#o#o#ooooo#oooooooo#ooooooooo#ooooooooo#oooooooooo#o#o#o#o#o#o########..........",
    "............#########o#o#o#o#o#o#o#o#o#o#oooooooooo#oooooooo#oooooooooo#oooo#o#o#o#o#o#o#o#########............",
    "..............############o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o##########..............",
    "................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#############................",
    "...................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...................",
    ".......................########################o#o#o#o#o#o#o#o#o#o#o#####################......................",
    "............................##########################################################.........................",
    ".................................################################################..............................",
    ".........................................#################################....................................."
  ] };

  const neck = { x: 3, y: 32, rows: [
    ".....................................................###############......",
    ".......................................##############################.....",
    "......................................################################....",
    ".....................................##################################...",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".......................................###oo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    "........................................####o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "........................................#####o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".........................................#####o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..........................................####oo#ooo#ooo#ooo#ooo#ooo#####.",
    "..........................................####o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...........................................####o#o#o#o#o#o#o#o#o#o#o#o###.",
    "............................................####o#o#o#o#o#o#o#o#o#o#o####.",
    "............................................#####ooo#ooo#ooooooo#ooo#o###.",
    ".............................................###o#o#o#o#o#ooooooooo#o#####",
    ".............................................####o#o###o#ooooooooooo#o####",
    "..............................................####o#o#o#o#ooooooooo#o#####",
    "..............................................####oo#o#o#ooooooooooo#o####",
    "..............................................####o#o###o#ooooooooooo#####",
    "...............................................####o#o###o#ooooooooo#o####",
    "...............................................#####o#o#o#o#ooooooooo#o###",
    "...............................................####o#oo##ooooooooooo#oo###",
    "...............................................#####o#o#o#o#ooooooooo#o###",
    "................................................###o#o###o#ooooooooo#o####",
    "................................................####o#o###o#ooooooooo#o###",
    "................................................###o#ooo#ooooooooooo#oo###",
    "................................................####o#o###o#ooooooooo#####",
    "................................................###o#o#o#o#ooooooooo#o####",
    "...............................................#####o#o########oooooo#####",
    "...............................................####o#ooo#oooooo######o####",
    "...............................................###o#o#o#o#o#ooooooo#o#####",
    "...............................................####o#o#oo##ooooooooo#o####",
    "..............................................####o#o#o#o#o#ooooooo#o####.",
    ".............................................####ooo#oooo#oooooooooo#o###.",
    ".............................................#####o#o#oo##ooooooooo#o####.",
    "............................................#####o#o#o#o#o#ooooooo#o#####.",
    "..........................................######o#o#o#o#############o####.",
    ".........................................#####oo#ooo#ooo#ooooooooooo####..",
    "......................................########o#o#ooo#oo##ooooooo#o#####..",
    "....................................#########o#o#ooooooo#ooooooooo#o####..",
    "................................##########o#o#o#ooo#ooo#o#ooooooo#o####...",
    "...........##############################ooo#oooooooooo##ooooooo#ooo###...",
    ".........#############################o#o#ooo#ooo#ooo#o#ooooooooo#o####...",
    ".......############################o#o#ooooooooooooooo#oooo######o####....",
    "......######################o#o#o#o#ooo#ooo#ooo#ooo#o#######ooo#o#####....",
    ".....#####oo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo##oooooooooo#o###.....",
    "....####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooo#o#o####.....",
    "...####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#ooooooooo#o####......",
    "..####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o##oooooooo#o#####......",
    "..###ooo#ooo#ooooooooooooooooooooooooooooooooooo#o##oooooooo#ooo###.......",
    ".#####o#o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o##ooooo####o#o####.......",
    ".####o#o#o#ooooooooooooooooooooooooooooooooo#o#o##oo####oo#o#o####........",
    "####o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#####ooooo#o#o####.........",
    "#####ooo#ooooooooooooooooooooooooooooooo#ooo#o##oooooooo#ooo####..........",
    "####o#o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##oooooooo#o#o#####..........",
    "#####o#ooooooooooooooooooooooo#o#o#o#o#o#o#o##oooooooo#o#o#####...........",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#o#o#####............",
    "#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooo###ooo#####.............",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo###o#o#o#####..............",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###o#o#o#o#####...............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo##ooo#o#o#o#####................",
    "..####oo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo#ooo#ooo#####.................",
    "...#####o#o#o#o#o#o#o#o#o#o#o####oooooooooo#o#o#o######...................",
    "....#####o#o#o#o#o#o#o#o#o####oooooooooo#o#o#o#o######....................",
    ".....#####o#o#o#o#o#o#o#o##oooooooo#o#o#o#o#o########.....................",
    "......####oo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#######.......................",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#########...........................",
    ".........#########o#o#o#o#o#o#o#o############.............................",
    "..........#############o#o#################...............................",
    "............############################..................................",
    "...............#####################......................................",
    "...................############..........................................."
  ] };

  const head = { x: 26, y: 0, rows: [
    ".............................########.................................................",
    ".......................#####################..........................................",
    ".....................###########################......................................",
    "..................##################################..................................",
    "................###########o#o#o#o#o#o#o##############................................",
    "..............########o#ooo#ooooooooooo#ooo#oo###########.............................",
    ".............######o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o########............................",
    "............######ooo#ooooooooooooooooooooooooooo#ooo#######..........................",
    "...........######o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o########........................",
    "..........####o#ooooooooooooooooooooooooooooooooooooooo#o#######......................",
    ".........####o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#o#######.....................",
    "........####o#ooooooooooooooooooooooooooooooooooooooooooo#ooo######...................",
    ".......####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "......####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.................",
    ".....####o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####................",
    "....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...............",
    "....###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "...#####ooooooooooooooooooooooooooooooooo#o#ooo#ooo#ooo#ooooooooooo#o####.............",
    "..#####o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "..####oooooooooooooooooooooooooooooo###########oo#ooo#ooo#ooo#ooo#ooo#o####...........",
    "..###o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#########o#####o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".####oo#ooooooooooooooooooooooooooo######ooooo##ooo#ooo#ooo#ooo#ooo#ooo#o####.........",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".###o#ooooooooooooooooooooooooooo#######ooooooo###ooo#ooo#ooo#ooo#ooo#ooo#o####.......",
    ".####o#o#ooooo#o#o#o#o#o#o#o#o#o#########ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "####ooooooooooooooooooooooo#ooo#o########ooooo####o#ooo#ooo#ooo#ooo#ooo#ooo#o###......",
    "#####o#o#ooo#ooo#ooo#ooo#o#o#o#o#########ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "####o#ooooooooooooooooooo#ooo#ooo########ooo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o###o#o#o#o####....",
    "####ooooooooooooooooooo#ooo#ooo#o#################o#ooo#ooo#ooo#ooo#####ooo#o#o####...",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#####o#o#o###o####..",
    ".###o#ooooooooooo#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#ooo#o###ooo#oo###o####..",
    ".####o#o#o#o#o#o#o#o#o###o#o#o#o###################o#o#o#o#o#o#o#o###o#o#o#o###o#####.",
    ".####oo#ooo#ooo#ooo#oo#oo#oo#oo#o#################o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.",
    ".####o#o#o#o#o#o#o#oo#oo#oo#oo#o#o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#####ooo#ooo#ooo#oo#oo#oo#oo#ooo#o###oo###oo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "..###o#o#o#o#o#o#oo#oo#oo#oo#oo##o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..####o#ooo#ooo#oo#oo#oo#oo#oo##ooo####ooo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########",
    "...####o#o#o#o#o##oo#oo#oo#oo##o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####",
    "...####oo#ooo#ooo#o#oo#oo#oo#oooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o###",
    "....###o#o#o#o#o#o#o#ooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####",
    "....####ooo#ooo#ooo#ooooooooooooooo#########ooo#ooo#ooo#ooo#ooo#ooo#o########oo#oo####",
    ".....####o#o#o#o#o#o#o#oooooooooooooo############o#o#o#o#o#o#o#o###########ooo#o#o####",
    "......####ooo#ooo#ooo#ooooooooooooooooo##################################oooo#ooo####.",
    ".......####o#o#o#o#o#o#oooooooooooooooooooo###########################oooooooo#o#####.",
    ".......#####ooo#ooo#ooo#ooooooooooooooooooooooooo###############ooooooooooo#ooo#o###..",
    "........#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###...",
    ".........#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####...",
    "..........#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####....",
    "...........#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.....",
    "............#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o######......",
    ".............#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#####........",
    "..............#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#######.........",
    "...............######oo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#########..........",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "..................#########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########..............",
    "....................#############o#o#o#o#o#o#o#o#o#o#o################................",
    "......................#############################################...................",
    ".........................######################################.......................",
    ".............................##############################...........................",
    "......................................############...................................."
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,sway=R(3.4*sin(t*PI/24));
    const taste=pulse(t,6,10,12,16)+pulse(t,15,18,20,24);
    paint(coils);
    paint(neck,0,0,(x,y,c)=>dot(x+R(sway*max(0,80-y)/46),y,c));
    paint(head,sway);
    if(taste>0){
      const x=100+sway+R(13*taste);
      stroke(100+sway,42,x,45,2);
      if(taste>.55){
        stroke(x,45,x+7,41,1);
        stroke(x,45,x+7,50,1);
      }
      stroke(100+sway,42,x,45,0,'o');
    }
    return canvas;
  };
})();
return snake_mono;
},
function(){
const tortoise_mono = (() => {
  // リクガメ　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: -2, y: 66, rows: [
    ".........#####...............#####............................#####...........#####.......................",
    "........###############.....###############..................###############.###############..............",
    ".......#########################################............#####################################.........",
    "......###########################################..........#######################################........",
    "......###o#o#o#o#o################################.........####o#o#o#o#############################.......",
    "......####ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o####........###ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#####......",
    "......###o#o#o#o#o#o#o#o#o#o#######################........####o#o#o#o#o#o#o#o#o####################......",
    "......####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####........###o#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o###......",
    ".....####o#o#o#o#o#o#o#o#o#o#######################.......#####o#o#o#o#o#o#o#o#o####################......",
    ".....#####ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o####.......####ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o###......",
    ".....####o#o#o#o#o#o#o#o#o#o#######################.......#####o#o#o#o#o#o#o#o#o####################......",
    ".....#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####.......####o#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o###......",
    ".....####o#o#o#o#o#o#o#o#o#o#######################.......#####o#o#o#o#o#o#o#o#o####################......",
    ".....###o#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o####.......####ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o###......",
    ".....####o#o#o#o#o#o#o#o#o#o########################......###o#o#o#o#o#o#o#o#o#o#####################.....",
    ".....###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####......###oo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o####.....",
    "...######o#o#o#o#o#o#o#o#o#o########################......###o#o#o#o#o#o#o#o#########################.....",
    "..############ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o#####.....#####ooo#ooo#o###################o#o#o#o####.....",
    ".####################o#o#o#o#################################o#o#####################################.....",
    ".###############################o#o#o#o#o#o#o#o###########################################o#o#o#o####.....",
    "#####################################################################################################.....",
    ".#########################################################################################o#o#o#o####.....",
    ".####################################################################################################.....",
    "..####################################################################################o#####o########.....",
    "...###################################################################################################....",
    "...####o######################################################################ooo###o###o#####o########...",
    "...####o#o#o#############################################################o#o#o#o############o###########..",
    "...###o#o#o#o#o#o#o#############################################ooo#ooo#ooo#ooo#o###oooo##oooo##oooo#####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#######################o#######o#o#o#o#o#o#o#o#o#o#o#####ooo##oo#oo##ooo#####.",
    "...###ooo#o###o####oo#####o#####o##ooooo#ooooo#ooooo#######oo#ooo#ooo#ooo#o#o#ooo###ooooo#ooooo#ooooo#####",
    "...####o#o#o#####o#####o###########ooo###o#oo##ooo#oo######o#o#o###o#####o#####o####oo#oo##ooo##oo#oo#####",
    "...###o#o#o#o###o#o###o#o###o###o##oooo##oooo##oooooo#######ooo#o####oo##o##o#######oooo##oooo##oooooo####",
    "...####o#o#o#o#o###o#####o#o###############################o#o#o#o###o#o###o#o###o###ooo##oo#o###ooo#o####",
    "...###ooo#ooo#o##o#####o##o##o#############################oo#ooo#ooo###o#o###oo##########################",
    "...####o#o#o#o#ooo###o#oo##ooo#########################.###o#o#o#o#o#####o##o############################.",
    "...#####o#o#o##ooooo#ooooo#ooooo######################..####ooo#ooo#oooo##oooo##oooo####################..",
    "....###o#o#o#o#o#ooo#ooo#o#o#ooo#####...................#####o#o#o###ooo##oo#oo##ooo###################...",
    "....####o#ooo##ooooo#ooooo#ooooo#####....................###o#ooo#o#ooooo#ooooo#ooooo#####................",
    ".....####o#o###ooo###o#oo##ooo#oo####....................####o#o#o##oo#oo##ooo##oo#oo#####................",
    "......####o#o##oooo##oooo##oooooo####.....................####o#oo##oooo##oooo##oooooo####................",
    ".......##############################......................####o#o###ooo##oo#o###ooo#o####................",
    "........############################........................##############################................",
    ".........##########################..........................############################.................",
    "..........########################............................##########################..................",
    "...............................................................########################..................."
  ] };

  const face = { x: 53, y: 29, rows: [
    ".......................................###############.................",
    "....................................#####################..............",
    "..................................#########################............",
    "................................############o#o#o#o##########..........",
    "...............................######ooo#ooo#ooo#ooo#oo#######.........",
    "..............................######o#o#o#ooo#ooo#o#o#o#o######........",
    ".............................####oooooooooooooooooooooooooo#####.......",
    "............................####o#o#ooooooooooo#ooo#ooo#o#o#o####......",
    "...........................####o#ooooooooooooooooooooooooooo#o####.....",
    "..........................####o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o###.....",
    ".........................####oooooooooooooooooooooooooooooooooo####....",
    "........................####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####...",
    "........................###o#ooooooooooooooooooooooo#ooooooooooo####...",
    ".......................#####o#ooooooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o####..",
    "......................####oooooooooooooooooooooooooooooooooooooooo###..",
    ".....................#####o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".....................####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..................####ooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#oo####",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####",
    "........##########oooooooooooooooooooooooooooooooooooooooooo#oooooo####",
    "...#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oo#oo#ooo#ooo#ooo#ooo#ooo#oo########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#ooo#o###o#o#o#o#o#o#o#####o####",
    "###ooooooooooooooooooooooooooooo#oo#oo#oo#ooo######oooooooo######oo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#oo#oo#o###################o#o###.",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#oooo#oo###############oo#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o########oo#o#o####..",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o###...",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o####....",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o######......",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo########.......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#########.........",
    "###ooooooooooooooooooooooooooooooooooooo#####################..........",
    "####o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o########################............",
    "###o#ooo#ooo#ooo#ooo#ooooooooooo#o######################...............",
    "####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#################.....................",
    "###oooooooooooooooooooooooooooo#######.................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o######....................................",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo######.....................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####.......................................",
    "###ooooooooooooooooooooooo#####........................................",
    "####o#o#o#o#o#o#o#o#o#o#######.........................................",
    "###o#ooo#ooo#ooo#ooo#o#######..........................................",
    ".##########################............................................",
    "..#######################..............................................",
    "...####################................................................",
    "..........##########..................................................."
  ] };

  const eye = { x: 93, y: 41, rows: [
    "......#......",
    "....#####....",
    "...#######...",
    "..#########..",
    ".###########.",
    ".#####ooo###.",
    ".#####ooo###.",
    ".#####ooo###.",
    "#############",
    ".###########.",
    ".###########.",
    ".###########.",
    ".###########.",
    "..#########..",
    "...#ooo###...",
    "....#####....",
    "......#......"
  ] };

  const blink = { x: 92, y: 47, rows: [
    ".............#.",
    "............###",
    ".##.......####.",
    "######.######..",
    ".###########...",
    "..#########....",
    ".....###......."
  ] };

  const shell = { x: -2, y: 10, rows: [
    "...........................................###############......................................",
    "......................................#########################.................................",
    "...................................##############################...............................",
    ".................................#################o#o##############.............................",
    "..............................#######################################...........................",
    ".............................#########o#####o###############o#o########.........................",
    "...........................########################o#o#o################........................",
    ".........................#######o###############ooo#ooo#oo######o#o######.......................",
    "........................#####################o#ooooooooo#o#o##############......................",
    ".......................#####o#o#####oo##o#ooooooooooooooo#ooo#####o#o#o####.....................",
    "......................###########ooooo###ooooooooooooo#o#o#o#o#o############....................",
    ".....................#####o#o###oooooo##ooooooooooooooooooo#ooo#o#####o#o####...................",
    "....................###########oooooo####ooooooo#ooo#ooo#ooo#o#o##############..................",
    "...................#####o#o###ooooooo##oooooooooo#o#ooo#ooooo#ooo###oo##o#o####.................",
    "..................###########ooo#o#o###ooooo#o#o#o#o#o#o#o#o#o#o####ooo#########................",
    ".................#####o#o###ooo#o#o#####ooooo#ooooooooooooooooo#oo##oooo##o#o####...............",
    "................###########ooo#o###o###ooooo#ooo#ooo#ooo#o#o#o#o#o##ooooo#########..............",
    "...............#####o#o###ooo#ooo#oo##ooooooo#ooooooooooooooooooo###oooooo##o#o###..............",
    "..............###########ooo#o#o#o#o###ooooo#o#o#o#o#o#o#o#o#o#o#o##oooooo#########.............",
    "..............####o#o###ooo#ooo#ooo###ooooooooooooooooooooo#ooo#ooo##oooooo###o#####............",
    ".............##########ooo#o#o#o#o#####ooooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo########............",
    "............####o#o###ooo#ooooooooo###ooooo#ooooooooooooooo#ooooo#o##oooooooo#o#o####...........",
    "...........############o#o#o#o###o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oooo########...........",
    "...........###o#o#o###o#ooo#ooo#oo###oooooo#ooooooooooooooooooooooo##oooo#oooo##o#####..........",
    "..........###########o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#ooo#ooo#o#o##oooo#oooo#######..........",
    "..........####o#o###o#ooooooooooo###o#ooooo#ooooooooooooo#ooooooo#oo##ooo#oooooo##o####.........",
    ".........##########o#o#o#o#o#o#o#o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#oooo######.........",
    ".........###o#o###o#ooo#ooo#o#o#o###ooooooooooo#ooooo#ooooooooo#oo######o#o#o#ooo######.........",
    "........#########o#o#o#o#o#o#o#o#####ooo#ooo#ooo#o#o#ooo#ooo#o#o#############o#o########........",
    "........####o#####ooooooo#ooooo#######ooo#ooooooooooooooo#ooo#######o#o###o#o#o#o###o###........",
    ".......##########o###o###o#o#o###########o#o#o#o#o#o#o#o#o#o#####o##oo###########o#######.......",
    ".......###o#o###ooo#o#o#ooo#o#####o#o#######ooo#ooooooo#ooo#####o#ooooo#o#####o#o########.......",
    "......#########o#o#o#o#o#o#####o#ooo#o#######o#o#o#o#o#o#######ooooooooo#######o#o#######.......",
    "......####o###ooooooooo#o#####ooooooooooo######oo#ooo#######o#ooooooooooo#o#####o#o#######......",
    "......#######o#o#o#o#o#o#####o#ooooooooo#o#o#######o#####o##oooooooo#oooooo######o########......",
    ".....#######o#o#o#o#o#o#####ooooooooooooooo#o###########o#ooooooo#o#o#o#ooooo#o###o#######......",
    ".....######o#o#o#o#o#####o#ooooooo#o#ooooooooo#o#######ooooooooo#o###o#o#oooo##o###o######......",
    ".....###o#####o#o#o#####o#ooooooooooooooooooooooo###o#ooooooo#ooo#ooo#ooo#ooooo#o###o######.....",
    "....###################o#ooooo#o#o###o#o#ooooooo#####ooooooo#o###o#o#o###o#ooooo#o#########.....",
    "....####o###########o#ooooooooooo#ooo#o#ooooooooo###ooooo#o#o#o#o#o#o#o#o#o#ooooo##########.....",
    "....########oo#o#####ooooooo#o#o#o#o#o#o#o#o#ooo###o##oo#o###o#o#o#o#o#o###o#ooo###########.....",
    "....####o##ooooooo####ooooooo#ooooooooooooo#ooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#####....",
    "...########ooooooo###o#o#o###o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o##########....",
    "...########ooooooo####o#ooo#ooooooooooooooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####....",
    "...#######oooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o############....",
    "...###o###ooo#o#o#o###ooooo#ooooooooooooooo#ooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o###....",
    "..#######ooooo#o#####o#o#o###o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o##########....",
    "..####o##oooo#o#o#o###o#ooooooooooooooooooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####...",
    "..#######ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#############...",
    "..######ooooo#ooo#o###ooooooooooooooooooooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o####...",
    "..######ooo##o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o###o#o###############...",
    ".#######ooo#o#o#o#o###o#ooooooooooooooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####...",
    ".########o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#o#o#o###o#o###o#############...",
    ".#######o#ooo#ooo#o###ooooooo#ooooooooo#ooooo#ooo###o#o#o#ooo#o#o#ooo#ooo#ooo#o#o###o#o#o####...",
    ".##############o#o#####o#o#o#o###o#o#o###o#o#o#o#####o###o#o#o###o###o#o#o#o#o###############...",
    ".#######o#o#o#o#o#o###o#o#ooooooo#ooo#ooooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######...",
    ".######o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#########o###o#o#o#o#o#o#o###o###o##############..",
    ".#####o#o#o#o#o#o#o###ooo#ooooooooooooooo#ooo######o####o#o#o#ooo#ooo#o#o#o#o#o###############..",
    ".########o###o###o#####o#o#o#o#o#o#o#o#o#o#o######ooo####o###o###o#o#o###o#############o#o####..",
    "######################o#o#o#o#o#ooooooo#o#o#####ooooooo###o#o#o#o#o##############o###ooooo####..",
    "#####o###################o#o#o#o#o#o#o#o#o#####oooo#oooo#####################o#o#o###ooooo####..",
    "####ooooooo################oo#ooo#ooo#ooo#####ooooo####################ooooooooooo###oooooo###..",
    "####oooooooo#####################################################o#o###o#o#o#oooooo###oo#o#####.",
    "####ooooooooo###oooooo####################################oooooooooo###oooooooooooo###ooooo####.",
    "#####o#oooooo###oooooooo#o#o###o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#####o#o#o###.",
    "####oooooooooo###ooooooooooo###ooooooooooooooooooo#ooooooooooooooooo###oooooooooooo###oooooo###.",
    ".####o#o#o#o#o###ooooooooooo###oooooooooooooooooo###oooooooooooooooo#####o#o#o#o#o#####o#o#o####",
    ".###oooooooooo###ooooooooooo###oooooooooooooooooo###ooooooooooooooooo###oooooooooooo###ooooo####",
    ".####o#o#o#o#o###o#o#o#o#o#o#####oooooooooooooooo###oooooooo#o#o#o#o#####o#o#o#o#o#o###o#o#####.",
    ".###oooooooooo###oooooooooooo###ooooooooooooooooo####oooooooooooooooo###oooooooooooo###oo#####..",
    ".####o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o##########..",
    "..######ooooooo###ooooooooooo###oooooooooooooooooo###oooooooooooooooo####ooooooooooo##########..",
    "...########o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o###########...",
    "....##########oo#oooooooooooo####ooooooooooooooooo###ooooooooooooooooo###oooooo#######o#####....",
    "......#############o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o###############.....",
    ".........##############ooooooo###oooooooooooooooooo###ooooooooooooooooo#########o#o#######......",
    "............#################o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#######################.......",
    ".............######################oooooooooooooooo###ooooooo#############o#o#o########.........",
    "...............######################################################################...........",
    "..................################################################o#o##############.............",
    ".....................############################################################...............",
    "..........................####################################################..................",
    "...............................##########################################.......................",
    ".....................................#############################.............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 21, 1, 1);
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
    const t=frame%68, peek=pulse(t,6,23,41,60);
    const dx=R(6*peek)-2,dy=R(-4*peek);
    paint(legs);
    paint(face,dx,dy);
    paint(t>=32&&t<=34?blink:eye,dx,dy);
    paint(shell);
    return canvas;
  };
})();
return tortoise_mono;
},
function(){
const mole_mono = (() => {
  // モグラ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const mole = { x: -4, y: 14, rows: [
    "..............................................................................############..............................",
    "...........................................................................#################............................",
    ".........................................................................#####################..........................",
    ".......................................................................#########o#o#o#o########.........................",
    "......................................................................##########################........................",
    "....................................................................######o#o#o#o#o#o#o#o#o######.......................",
    "...................................................................###############################......................",
    "..................................................................######o#o#o#o#ooooooo#o#o#o#o####.....................",
    ".................................................................###########oooooooooooo#o##########....................",
    "................................................................####o#o#o#ooooooooooooooooooo#o#o####...................",
    "...............................................................##########ooooooooo#o#o#o#o#o#o########..................",
    ".............................................................#####o#o#ooooooooooooooooooooooooo#o#o####.................",
    "............................................................#########o#ooooo#o#o#o#o#o#o#o#o#o#o#######.................",
    "...........................................................#####o#o#ooooooooooooooooooooooooooooo#o#o###................",
    "..........................................................#########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "....................................#################....#####o#o#ooooooooooooooooooooooooooooooooo#o####...............",
    "................................#################################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    ".............................###############################o#o#ooooooooooooooooooooooo#ooooo#ooooo#o#o####.............",
    "..........................#################o###o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######.............",
    "........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#ooooooo#o#ooo#ooooo#o#####............",
    ".......................############o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o######............",
    "......................######o#o#ooooooooooooooooooooo#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o####...........",
    "....................###########o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "...................#####o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####..........",
    "..................###########o#ooooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".................#####o#o#ooooooooooooooooooooooo#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "................#########o#ooo#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "................####o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "...............########o#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o######........",
    "..............####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####........",
    ".............##########ooo#o#o#o#o#o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####.......",
    ".............#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo##o#o#o#o#o#o#o#o#####......",
    "............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o#o######......",
    "............####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo##o#o#o#o#o#o#o#o#o####.....",
    "............#######o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#######.....",
    ".....####..#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#####....",
    "....######.########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o########....",
    "...###########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#ooooooooo#o####...",
    "..###############o#o###o###o###o###o###o###o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#ooo#ooo#ooo#####...",
    ".#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooooooooooooooooo#####..",
    ".################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#ooo#ooo#ooo#oo#####..",
    "####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo###..",
    "###############o###o###o#######o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo####o#o#o#ooo#ooo#ooo#ooo#ooo#oo####.",
    "####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo#oo####oooooooooooooooooooooooooo####.",
    "###############o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo#oo#o#oo####o#ooo#ooo#ooo#ooo#ooo#####.",
    ".###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#ooooooo###oooooooooooooooooooo###.",
    ".##############o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo###.",
    ".#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########ooooooooooooooooooooooooo####",
    "..###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#########ooo#ooo#ooo#ooo#o####",
    "..####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooo####",
    "...################o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o####oo#ooo#ooo#ooo#ooo####",
    "....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#######ooooooooooooooooooooo####",
    ".....##############o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#ooooooo####.",
    ".......################o###o#######o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#oo####.",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo##ooooooo####ooooooo####.",
    ".........################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo######o######ooo#ooo#####.",
    "...........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo###########ooooooo#o###..",
    "...........################o###o###o###o###o###o###o###o#########o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########ooo#ooo######..",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo###ooooooooooo####...",
    "...........######################o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o###....",
    "............###############################o###o#######################o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oo########.....",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o####.....",
    "............###############################################################o#o#o#o#o#o#o#o#o#o#ooo#oo#############......",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".............##################################################################o#o#o#o#o#o#######################.......",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    "..............###################################################################o#o#########################o####......",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###......",
    "..............#############################################################################################o#o#####.....",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o####.....",
    "................#######################################################################################o#o#o#o#o###.....",
    ".................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################ooo#ooo#ooo#####....",
    ".................################################################################################o#o###o#o###o#o####....",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..################o#o####################...",
    "..................#######################################################..................####o###ooo###ooo###oooo##...",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.......................####ooooo#ooooo#ooooooo###..",
    "...................###############################################..........................###o#ooooo##oooo##oooooo##..",
    "....................##############o#o#o#o#o#o##################..............................#####ooooo##oooo##ooooo###.",
    ".....................#####o################################...................................#####ooooo##oooo###ooo###.",
    "......................#####ooo#########################........................................#####oooo###ooo####ooo##.",
    ".......................#####ooo####ooo#####o######..............................................#####ooo####ooo#####o###",
    ".........................####oo#####oo#########...................................................####oo##o##oo#########",
    "..........................####oo#o###o########.....................................................####oo##o##o########.",
    "............................###o#########..##........................................................###o#########..##..",
    ".............................###########..............................................................###########.......",
    "..............................#######.#................................................................#######.#........",
    "...............................####.....................................................................####............",
    "................................#........................................................................#.............."
  ] };

  const nose = { x: 91, y: 44, rows: [
    "..................#######...........",
    "...............#############........",
    ".............#################......",
    "............###################.....",
    "..........########o#o#o#o#######....",
    ".........######ooo#ooo#ooo#oo####...",
    "........######o#ooooooo#o#o#o#####..",
    ".......####ooooooooooooo#o#o#oo####.",
    "......####o#ooooooooooo#o###o#o####.",
    ".....####o#ooooooo#o#o#o#o#o#o#o####",
    "....####ooooooo#o#o#o#o#####o#o#####",
    "...####ooooooooo#o#o#o#######o#o####",
    "..####ooooo#o#o#o###o#######o######.",
    ".####o#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "###ooooooooooooooo#o#o#o#o#o#o####..",
    "####o#o#o#o#o#o#o#o#o###o########...",
    "####oo#ooo#ooo#ooo#ooo#ooo######....",
    ".###o#o#o#o#o#o################.....",
    ".###ooooooo##################.......",
    ".###o#o#####################........",
    ".################...#####...........",
    "..###########.......................",
    "...#######..........................",
    "....##.............................."
  ] };

  const paw = { x: 30, y: 51, rows: [
    "...............####...................................",
    "............###########...............................",
    "..........###############.............................",
    ".........#################............................",
    "........######o#o#o#o#######..........................",
    ".......######o###o###o#######.........................",
    "......####o#o#o#o#o#o#o#o#####........................",
    ".....######o###o###o###o#######.......................",
    "....####o#o#o#o#o#o#o#o#o#o#####......................",
    "...######o###o###o###o###o#######.....................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "..#####o###o###o###o###o###o######....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".####o###o###o###o###o###o###o#####...................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "#######o###o###o###o###o###o###o#####.................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "#####o###o###o###o###o###o#######o####................",
    "####o#o#o#o#o#o#o#o#o##################...............",
    "###o###o###o###o###o####################..............",
    "####o#o#o#o#o#o#o#######oooooooooo#######.............",
    "#####o###o###o#######o#o#o#o#o#o#o#o######............",
    "####o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo####...........",
    "###o###o###o#######o#o#o#o#o#ooooo#o#o#o####..........",
    "####o#o#o#o#o###ooooooooooooooooooooooooo####.........",
    "#####o###o#####o#o#o#o#ooooooooooo#o#o#o#o####........",
    "####o#o#o#o###o#ooo#ooooooooooo#ooo#ooo#oo#####.......",
    ".######o#####o#o#o#ooooooo#o#o#o#o#o#o#o#########.....",
    ".###o#o#o####ooooooooooooooooooooo####o##ooooo####....",
    ".####o#######o#o#ooooo#o#o#o#o#o########oooooooo###...",
    ".#####o#o###ooo#ooooooo#oo####o##ooooo##ooooooooo##...",
    "..#####o###o#o#ooooo#o#o########ooooo##oooooooooo###..",
    "..####o####ooooooo####o##ooooo##ooooo#oooooooooooo##..",
    "...########o#o#o########ooooo##oooooo##ooooooooooo###.",
    "...###o#####ooo##ooooo##ooooo#ooooooo##oooooooooooo##.",
    "....#######o#o##ooooo##oooooo##ooooooo#o#oooooooooo###",
    ".....#####oooo##ooooo#ooooooo##ooooooo##ooooooooooo###",
    "......#####o###oooooo##ooooooo#o#oooooo##ooo#oooooo###",
    ".......#######ooooooo##ooooooo##ooo#oooo##oooooooooo##",
    ".........######ooooooo#o#oooooo##ooo#oooo##ooooooooo##",
    "..........#####ooooooo##oooooooo##oooooooo##oooooooo##",
    "...........####o#oooooo##ooo#oooo##oooooooo###oooooo##",
    ".............###ooo#oooo##oooooooo##oooooooo###ooooo##",
    "..............###ooo#oooo##oooooooo###oooooo####oooo##",
    "...............###oooooooo##oooooooo###ooooo######oo##",
    "................###oooooooo###oooooo####oooo##.####o##",
    ".................###oooooooo###ooooo######oo##...#####",
    "..................####oooooo####oooo##.####o##....###.",
    "...................####ooooo######oo##...#####.....#..",
    ".....................###oooo##.####o##....###.........",
    "......................####oo##...#####.....#..........",
    ".......................####o##....###.................",
    ".........................#####.....#..................",
    "..........................###.........................",
    "...........................#.........................."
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
    const t=frame%48,sniff=sin(t*PI/4);
    const push=pulse(t,14,20,21,27)+pulse(t,25,30,31,36);
    paint(mole);
    paint(nose,R(1.5*sniff),R(2*sniff));
    rotate(paw,47,70,-.21*push,R(4*push));
    return canvas;
  };
})();
return mole_mono;
},
function(){
const tanuki_mono = (() => {
  // タヌキ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -1, y: 12, rows: [
    "..............####.................................",
    "...........###########.............................",
    ".........################..........................",
    ".......####################........................",
    "......######o#o#o#o#########.......................",
    ".....######o#################......................",
    "....####o#o###################.....................",
    "...####o#o######oooooo#########....................",
    "...###o#o####oooooooooo##########..................",
    "..#####o####oooooooooo############.................",
    ".#####o####ooooo###################................",
    ".####o####oooo#################o####...............",
    ".###o####oooo###################o###...............",
    ".####o###ooo#####################o###..............",
    "####o###oooo####################o#o###.............",
    "########ooo################o#o#o#o#o###............",
    "####o###ooo#################o#o#o#o#####...........",
    "###o###oooo##################o#o#o#o#####..........",
    "####o##ooo####################o#o#o#o#####.........",
    "###o###ooo#####################o#o#o#o#####........",
    "########o###########o#o#o#o#o#o#o#o#o#o####........",
    "###o#################o#o#o#o#o#o#o#o#o#o####.......",
    "############o#o#######o#o#o#o#o#o#o#o#o#o####......",
    "###o#########o#o#o#####o#o#o#o#o#o#o#o#o#o####.....",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..###o#o#o#o#o#o#ooooo#o#o#o#ooo#o#o#o#o#o#o#o#####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..#####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....###o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...............#######o#o#o#o#o#o#o#o#o#o####......",
    "................#######o#o#o#o#o#o#o#o######.......",
    "..................##########o#o#o#o########........",
    "....................######################.........",
    "......................###################..........",
    ".........................#############............."
  ] };

  const body = { x: 13, y: 27, rows: [
    "...............................############################.......................................",
    "...........................###################################....................................",
    "........................#########################################.................................",
    "......................##############o#o#o#o#o#o#o#o#o#o############...............................",
    "....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.............................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    ".................########o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................",
    "...............######o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "............#####o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "..........#####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    "........#####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".......####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    ".....####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "....#####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###................",
    "...####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..#####o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    "..####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..###o#o#oo#ooo#o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".#####o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".####o#o#oooo#oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".###o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..............",
    ".####o#o#ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####.............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o####.............",
    "###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#####.............",
    "####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o####.............",
    "###o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#####.............",
    "####o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.............",
    "###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#####.###.........",
    "####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#########........",
    "###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o###########.......",
    "####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###########......",
    "#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o############......",
    "####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###########......",
    "#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o############......",
    ".###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#############......",
    ".####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o############......",
    ".#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#############......",
    "..###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o##############......",
    "..####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o############.......",
    "..#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#############.......",
    "...###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o##############.......",
    "...####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#############.......",
    "...#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o##############.......",
    "....###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o###############.......",
    "....####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o################.......",
    "....#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#################.......",
    ".....###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o##################.......",
    ".....####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o###################.......",
    ".....###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####################.......",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####################.......",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####################.......",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.......",
    ".....###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o###################........",
    ".....######o#o#o###o#o#o#########################o#o#o###o#o###o#o#o#o####################........",
    ".....###o###o#o###o#o#o#########################o#o#o#####o#####o#o#o#o###################........",
    "....###############o#o#o#########################o#o#o###########o#o#o####################........",
    "....####o###########o#o###################....####o#o###########o#o#o#######################......",
    "....#################o#o###################...###o#o#o###########o#o#o#######################.....",
    "....####o###########o#o#####################..####o#o#############o#o#########################....",
    "....#################o#o#####################..####o#o#############o#o#########################...",
    "....####o#############o#######################.###o#o#############o#o###########################..",
    "....###o###o###########o###########################o#o##o##########o#############################.",
    "....####o##o########################################o#o#o###########o#o###########################",
    "....###o#o#o###########o###########################o#o##o############o#o##########################",
    "....####o##o############o###########################o#o#o#############o###########################",
    "....###o#o#o#############o#####################..####o##o############o#o#########################.",
    "....####o##o##############o###################...###o#o#o#############o#o#######################..",
    "....#####o########o######o#o#################....####o#########o#######o#o#####################...",
    "....####o#########o#####o#o#o###############......####o###############o#o#o###################....",
    ".....####o#########o###o#o#o####..................###o##########o####o#o#o####....................",
    ".....#################o#o#o#o###..................####o#########o###o#o#o#####....................",
    "......###o#o#o#o#o#o#o#o#o#o####...................####o#o#o#o#o#o#o#o#o#####.....................",
    ".......########################....................#########################......................",
    "........######################......................#######################.......................",
    ".........####################........................#####################........................",
    "..........##################..........................#################..........................."
  ] };

  const farEar = { x: 85, y: 9, rows: [
    "................#................",
    "...........###########...........",
    ".........###############.........",
    ".......#########o#########.......",
    "......#######o#o#o#o#######......",
    ".....#####o#o#o#o#o#o#o#####.....",
    "....####oo#oo##########oo####....",
    "...#####o#o###o#o#o#####o#####...",
    "...####o#o###ooo#ooo#####o####...",
    "..####o#o###o#o#o#o#######o####..",
    "..###o#o###ooo#############o###..",
    ".#####o###o#o###################.",
    ".####o###ooo####################.",
    ".###o#o###o#################o###.",
    ".###oo##oo#o################o###.",
    ".###o#o#o#o#################o###.",
    "###o#o###o###################o###",
    ".###o#o#####################o###.",
    ".###oo######################o###.",
    ".###o#o#####################o###.",
    ".####o##########################.",
    ".#####o#########################.",
    "..###o#o###################o###..",
    "..####o#o#################o####..",
    "...####o#o###############o####...",
    "...#####o#o#############o#####...",
    "....####oo#oo##########oo####....",
    ".....#####o#o#o#o#o#o#o#####.....",
    "......#######o#o#o#o#######......",
    ".......#########o#########.......",
    ".........###############.........",
    "...........###########...........",
    "................#................"
  ] };

  const face = { x: 30, y: 11, rows: [
    ".........................................##############.........................................",
    ".....................................#######################....................................",
    "..................................############################..................................",
    "...............................################o#################...............................",
    ".............................##########oo#ooo#ooo#ooo#ooo##########.............................",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#########...........................",
    ".........................########oo#ooo#ooo#ooooooooooooooo#ooo#######..........................",
    "........................#######o#o#o#o#ooooo#ooo#ooo#ooo#ooo#o#o#o#####.........................",
    ".......................#####o#ooo#ooooooooooooooooooooooooooooooo#o######.......................",
    ".....................######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######......................",
    "....................#####oo#oooooooooooooooooooooooooooooooooooooooooo#####.....................",
    "...................######o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o#o####....................",
    "..................####ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...................",
    ".................####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...................",
    "................####ooo#ooooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###..................",
    "...............####o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.................",
    "..............####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####................",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    ".............###ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###...............",
    "............#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "............###oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.............",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "..........####o#ooooooooooo#ooo#o########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####............",
    "..........###o#o#ooo#ooo#o#o#o###############o#o#o#o#ooo#o#o#o#o#o#o#######o#o#o####............",
    ".........#####ooooooooooo#oo##################ooo#ooooooo#ooo#ooo####ooooo####ooo####...........",
    ".........####o#o#o#o#o#o#o#######################o#ooooo#o#o#o#o###o#####o#o###o#####...........",
    "........####ooo#ooooooo###############ooooo######oo#ooooooo#oo####oo#######oo###oo###...........",
    "........#####o#o#ooo#o###############o#####o#######ooooooo#o#####o###########o########..........",
    "........###oo#ooooooo##############oo#######oo#####oooooo#oo#####o#####ooo###o########..........",
    "........###o#o#o#o#o###############o#########o######oooooo#######o####ooooo############.........",
    ".......#####ooo#ooo###############o#####ooo###o######ooooo######o#####ooooo############.........",
    ".......####o#o#o#o###############o#####ooooo##########ooo#############ooooo############.........",
    ".......###ooo#ooo################o#####ooooo###########oo##############ooo##############........",
    "......#####o#o#o#################o#####ooooo###########ooo##############################........",
    ".....####oo#oo##########################ooo###########ooooo######################oo#o###........",
    "....#####o#o#o########################################oooooo#####################o#o#####.......",
    "....###oo#ooo#oo#####################################ooooooo####################ooooo#####......",
    "...####o#o#o#o#oo###################################oooooooooo#######oooo#######oooooo#####.....",
    "..###oo#ooo#oooooo#################################oooooooo#ooo################oooooooo#####....",
    ".####o#o#o#o#oooooo###################oooo#########oooo########################ooooooo#o#####...",
    "###oo#ooo#ooooooooooooooooooo#####################ooo##ooooo##################ooooooooooo#####..",
    ".####o#o#o#ooooooooooooooo#ooo###################ooo#ooooooooo###############ooooooooooo#o#####.",
    "..####o#oooooooooooooo#oo#oo#oo#################ooo####ooooo################ooooooooooo#######..",
    "...####o#oooooooooooo#oo#oo#oo#o################ooo#################o#####oooooooooooooo#####...",
    "...#####oooooooooooo#oo#oo#oo#oo###############ooo###################o###ooooooooooooooo####....",
    "..#####ooooooooooooooo#oo#oo#oo#o#############ooooo#################ooooooooooooooooooooo####...",
    ".####ooooooooooooooooooo#oo#oo#oooo##########oooooo#################oooooooooooooooooooooo####..",
    "###o#o#ooooooooooooooooooo#oooooooooo########ooooooo###############ooooooooooooooooooooo#o#####.",
    ".###o#ooooooooooooooooooooooooooooooooo#####ooooooooo##############oooooooooooooooooooooo#oo####",
    "..#####o#oooooooooooooooooooooooooooooooo##oooooooo##oo#############oooooooooooooooooo#o#o#####.",
    "...#####oooooooooooooooooooooooooooooooooooooooooo####oooo#########oooooooooooooooooooo#oo####..",
    "....#####o#oooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooo#o#o#####...",
    ".....#####ooo#oooooooooooooooooooooooooooooooooooooo#######o#####oooooooooooooooo#ooo#o#####....",
    "......#####o#o#oooooooooooooooooooooooooooooooooooooo#####oooooooooooooooooooooo#o#o#o#####.....",
    ".......#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####......",
    "........#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.......",
    ".........######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######.........",
    "...........######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..........",
    "............########ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo######............",
    "..............#######o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#######.............",
    "................#######oo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo########...............",
    ".................##########o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "....................#########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########...................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....................",
    "........................##############ooo#ooo#ooo#ooo#ooo#o#############........................",
    "...........................###########################################..........................",
    "..............................####################################..............................",
    "..................................############################..................................",
    "........................................################........................................"
  ] };

  const ear = { x: 28, y: 5, rows: [
    "..................##..................",
    "............#############.............",
    ".........###################..........",
    ".......######################.........",
    "......########o#o#o#o#o########.......",
    ".....######o#o#o#o#o#o#o#o######......",
    "....#####oo#ooooooooooo#ooo######.....",
    "...####o#o#ooooooooooooo#o#o#o####....",
    "..####o#o#ooooooooooooo#o#o#o#o###....",
    "..#####o#ooooooo#o#o#o#o#o#o#o#o###...",
    ".####oo#oooooo##########ooo#ooo#####..",
    ".####o#ooooo#############o#o#o#o#####.",
    ".###o#ooooo###############o#o#o#o####.",
    "#####ooooo#################o#o#o#o####",
    "####ooooo###################ooo#oo####",
    "#####o#o#####################o#o#o####",
    "####o#o#######################o#o#o###",
    "#####o#o#########o###o#######o#o#o####",
    "####ooo#######o#o#o#o#o#o####oo#oo####",
    "#####o#########################o#o####",
    ".###o#o#######o#o#o#o#o#o#####o#o####.",
    ".####o#o#####o###o###o###o###o#o#####.",
    ".####oo#####o#o#o#o#o#o#o#o##oo#####..",
    "..#####o###########################...",
    "...###o#o#####o#o#o#o#o#o#########....",
    "...####o#o###o###o###o###o#######.....",
    "....####ooo###o#o#o#o#o#o######.......",
    ".....####o#o#################.........",
    "......######o##############...........",
    ".......######o#o#o#######.............",
    ".........##############...............",
    "..........############................",
    "............#######...................",
    "..............####...................."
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
    const t=frame%60;
    const flick=pulse(t,5,9,10,16)+.7*pulse(t,36,39,40,45);
    rotate(tail,40,55,.135*sin(t*PI/30));
    paint(body);
    paint(farEar,R(2*flick),R(2*flick));
    paint(face);
    rotate(ear,55,30,-.29*flick);
    return canvas;
  };
})();
return tanuki_mono;
},
function(){
const duck_mono = (() => {
  // アヒル　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 23, y: 79, rows: [
    "................##.....................................##...........................",
    "..............#####..................................#####..........................",
    "............########...............................########.........................",
    "...........##########.............................##########........................",
    "........#######o#o###..........................########o####........................",
    ".......#######o#o####.........................######o###o###........................",
    "......#####ooo#ooo###........................######o#o#o####........................",
    ".....#####o#o#o#o####.......................####o#o#o#o#o###........................",
    "....###o#ooo#ooo#o###......................####o#o#o#o#o####........................",
    "....####o#o#o#o#o####......................#####o###o###o###........................",
    "....####oo#ooo#ooo###......................####o#o#o#o#o####........................",
    "....####o#o#o#o#o####......................#####o#o#o#o#o###........................",
    "....#####ooo#ooo#o###......................####o#o#o#o#o####........................",
    "....####o#o#o#o#o####......................#####o###o###o###........................",
    "....####oo#ooo#ooo####.....................####o#o#o#o#o#####.......................",
    "....####o#o#o#o#o#####.....................#####o#o#o#o#o####.......................",
    "....#####ooo#ooo#o####.....................####o#o#o#o#o#####.......................",
    ".....###o#o#o#o#o#####......................####o###o###o####.......................",
    ".....###oooooo#ooo####......................###o#o#o#o#o#####.......................",
    ".....###o#o#o#o#o#####......................####ooo#o#o#o####.......................",
    ".....####ooo#ooo#o####......................###o#o#o#o#o#####.......................",
    ".....###o#ooo#o#o#####......................####o#o#o###o####.......................",
    ".....###oo#ooo#ooo######....................###o#ooo#o#o#######.....................",
    ".....###o#ooo#o#o###########................####o#o#o#o#o##########.................",
    ".....####ooo#ooo#o############..............###o#ooo#o#o#############...............",
    ".....###o#o#o#o#o#o#o############...........####o###o###o###o###########............",
    ".....###oo#ooo#ooo#ooo#ooo#########.........###o#o#o#o#o#o#o#o#o##########..........",
    "....####o#o###o###o#o#o#o#o#o########......#####o#o#o###o#o#o#o#o#o#########........",
    "....###o#ooo##oo###o#ooo#ooo#oo#######.....####o#o###o#####o#o#o#o#o#o#######.......",
    "...#####o#o#o###o#o###o#o#o#o#o#o#######..######o#######o###o###o###o###o######.....",
    "..#####ooo#ooo#ooo#oo###oo#ooo#ooo#o#########o#o#o#o###o#o#o###o#o#o#o#o#o######....",
    "..####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#######o#o#o#o#o###o#o#o#####o#o#o#o#o######...",
    ".####ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#oo######o#o#o#o#o###o#o#o#o###o#o#o#o#o#o####..",
    "####o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#####o###o###o#######o###o#######o###o######.",
    "###ooo#ooo#ooo#oo##ooo#ooo#ooo##oo#ooo#oo####o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o####",
    ".#####o#o#o#o#o#o###o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o###############",
    "..#######ooo#ooo#ooo#ooo#ooo#ooo###############o#o#o#o#o#o#o#o#o#o#o#o#############.",
    "...#########o#o#o#o#o#o#o#o#o#o#####################o###o###o###o###o#############..",
    ".....######################ooo#oo#########..#######################o#o#o#########...",
    ".......##############################.........##############################........",
    ".........###########################............###########################.........",
    "............#####......############................#####......############..........",
    "..............................####...................................####..........."
  ] };

  const body = { x: -1, y: 36, rows: [
    "..................................................................#####..............................",
    ".................................................................##########..........................",
    "................................................................#############........................",
    "..............................................................#################......................",
    ".............................................................#####ooooooo#######.....................",
    "...........................................................#####oooooooooooo######...................",
    "...##.....................##############.................######ooooooooooooooo#####..................",
    "..###########################################...........#####oooooooooooooooooo#####.................",
    ".################################################......#####ooooooooooooooooooooo#####...............",
    "####################################################.#####oooooooooooooooooooooooo#####..............",
    "####oooo#############oooooooooooooooooooooo##############oooooooooooooooooooooooooo#####.............",
    "####ooooooooooooooooooooooooooooooooooooooooooo########oooooooooooooooooooooooooooooo####............",
    "####oooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooo####...........",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".####ooooooooooooooooooooooooooo###################oooooooooooooooooooooooooooooooooooooooo###.......",
    "..###oooooooooooooooooooooo###########################ooooooooooooooooooooooooooooooooooooo####......",
    "..###oooo#o#oooooooooo###############ooooooooooo#########ooooooooooooooooooooooooooooooooooo####.....",
    "..####oooooooooooo############oooooooooooooooooooooo#######oooooooooooooooooooooooooooooooooo###.....",
    "..####ooo#o#o#o##########oooooooooooooooooooooooooooooo#####ooooooooooooooooooooooooooooooooo####....",
    "..####oooooooo######ooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooo###....",
    "...###ooo#o#o##oooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooo####...",
    "...####oooooo###oooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooo###...",
    "...####oooo#o###oooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooo####..",
    "....###oooooo###ooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooo####..",
    "....###oooo#o###oooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooo###..",
    "....####ooooo###oooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooo####.",
    "....####ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooo####.",
    ".....###oooooo###ooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooo###.",
    ".....####oooo#o##ooo#ooooooooooooooooooooooo##ooooooo#oooooooooooo###oooooooooooooooooooooooooooo###.",
    ".....####oooooo###ooo#ooooooooooooooooooooooo###ooo##oooooooooooooo##oooooooooooooooooooooooooooo####",
    "......####ooo#o####ooo##oooooooo#oooooooooooooo#####ooooooooooooooo###ooooooooooooooooooooooooooo####",
    "......####ooooooo##oooo###ooooo##oooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooo#oo####",
    ".......####oooo#o###ooooo###o###ooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooo###",
    ".......####ooooooo####oooooo##oooooooooooooooooooooooooooooooo#ooooo##oooooooooooooooooooooooo#ooo###",
    "........####ooo#o#o####ooooooo##ooooooooooooooooooooooooooooo#o#oooo##oooooooooooooooooooooooooooo###",
    "........####ooooooooo###ooooooo##ooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooo#ooo###",
    ".........####oooo#o#o####ooooooo##oooooooo##ooooooooooooooo#o#o#ooo###ooooooooooooooooooooooo#oooo###",
    "..........###oooooooooo###oooooooo###oo####ooooooooooooooo#ooo#oooo###oooooooooooooooooooooo#o#ooo###",
    "..........####ooo#o#o#o####oooooooooo###ooooooooooooooooo#o#o#ooooo###o#o#o#o#o#o#o#o#ooooooo#oooo###",
    "...........###oooooooooo###ooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooo#oooo####",
    "...........####oooo#o#o#o###ooooooooooooooo#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#o#o#o#o#ooooo#o#ooo####",
    "............###ooooooooooo####oooooooooooo#ooo#ooo#ooo#ooo#oooooo##ooooooooooooooooooooooo#o#oooo####",
    "............####ooo#o#o#o#o#####ooooooooooo#o#o#o#o#o#o#o#ooooo#####o#o#o#o#o#o#o#o#o#ooo#o#o#ooo###.",
    ".............####oooooooooooo##########ooooooooooooooooooooooo####oooooooooooooooooooooo#o#o#oooo###.",
    ".............####oooo#o#o#o#o###########ooooo#o#o#o#oooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####.",
    "..............####oooooooooooooooooooo#####oooooooooooooo######ooooooooooooooooooooooo#o#o#ooooo###..",
    "...............####oooo#o#o#o#o#o#o#o#o#########oooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####..",
    "................####ooooooooooooooooooooo##################ooooooooooooooooooooooo#o#o#o#o#oooo###...",
    ".................####oooo#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####...",
    "..................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#oooo####....",
    "...................####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###.....",
    "....................####oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo###......",
    ".....................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####......",
    "......................#####ooooooo#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo####.......",
    ".......................######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####........",
    ".........................#####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####.........",
    "..........................######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#####..........",
    "...........................#######oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#####...........",
    ".............................########oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######............",
    "...............................#########oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooo######..............",
    ".................................##########oooooooooooo#o#o#o#o#o#o#o#oooooooo########...............",
    "...................................############oooooooooooooooooooooooooooo#########.................",
    "......................................##############oooooooooooooooooo############...................",
    ".........................................#######################################.....................",
    "............................................#################################........................",
    ".................................................########################............................",
    ".........................................................#########..................................."
  ] };

  const head = { x: 40, y: 1, rows: [
    ".........................#########............................",
    "....................###################.......................",
    "..................########################....................",
    "...............#############################..................",
    "..............################################................",
    "............#############ooooooooo##############..............",
    "...........#########oooooooooooooooooo###########.............",
    "..........########ooooooooooooooooooooooo#########............",
    ".........#######oooooooooooooooooooooooooooo#######...........",
    "........######ooooooooooooooooooooooooooooooo#######..........",
    ".......######oooooooooooooooooooooooooooooooooo######.........",
    "......######oooooooooooooooooooooooooooooooooooo######........",
    ".....######oooooooooooooooooooooooooooooooooooooo######.......",
    ".....#####oooooooooooooooooooooooooooooooooooooooo######......",
    "....#####oooooooooooooooooooooooooooooooooooooooooo######.....",
    "...######ooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "...#####oooooooooooooooooooooooooooooooooooooooooooo######....",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "..#####oooooooooooooooooooooooooooooo#oooooooooooooooo#####...",
    ".######oooooooooooooooooooooooooooo#####oooooooooooooo#####...",
    ".#####oooooooooooooooooooooooooooo##o####ooooooooooooo######..",
    ".#####ooooooooooooooooooooooooooo##ooo####ooooooooooooo#####..",
    ".#####oooooooooooooooooooooooooo##ooooo####oooooooooooo#####..",
    "#####ooooooooooooooooooooooooooo###ooooo###oooooooooooo######.",
    "#####ooooooooooooooooooooooooooo####oooo###ooooooooooooo#####.",
    "#####ooooooooooooooooooooooooooo#####ooo###ooooooooooooo#####.",
    "#####oooooooooooooooooooooooooo#############oooooooooooo#####.",
    "#####ooooooooooooooooooooooooooo###########ooooooooooooo#####.",
    "#####ooooooooooooooooooooooooooo###########ooooooooooooo#####.",
    "#####ooooooooooooooooooooooooooo###########ooooooooooooo######",
    "####oooooooooooooooooooooooooooo###########oooooooooooooo#####",
    "#####oooooooooooooooooooooooooooo#########ooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooo#ooo###oooooooooooooooo#####",
    "#####oooooooooooooooooooooooooooooo#####ooooooooooooooooo#####",
    "#####oooooooooooooooooooooooooooooooo#oooooooooooooooooo#####.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####oooooooooooooooo#oo#oo#ooooooooooooooooooooooooooo#####.",
    ".#####ooooooooooooooo#oo#oo#oo#ooooooooooooooooooooooooo#####.",
    ".#####oooooooooooooo#oo#oo#oo#oo#oooooooooooooooooooooo######.",
    "..#####o#oooooooooo#oo#oo#oo#oo#ooooooooooooooooooooooo#####..",
    "..#####oooooooooooooo#oo#oo#oo#oooooooooooooooooooooooo#####..",
    "...#####oo#ooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...######oooooooooooooooooooooooooooooooooooooooooooo######...",
    "....#####o#o#o#oooooooooooooooooooooooooooooooooooooo#####....",
    "....######oooooooooooooooooooooooooooooooooooooooooo######....",
    ".....######ooo#ooo#ooooooooooooooooooooooooooooooooo#####.....",
    "......#####oooooooooooooooooooooooooooooooooooooooo######.....",
    "......#######o#o#o#o#o#o#o#ooooooooooooooooooooooo######......",
    ".......#####oooooooooooooooooooooooooooooooooooooo#####.......",
    "........####oo#ooo#ooo#ooo#ooo#ooo#oooooooooooooo######.......",
    "........#####oooooooooooooooooooooooooooooooooooo#####........",
    ".........####o#o#o#o#o#o#o#o#o#o#ooooooooooooooo######........",
    ".........####ooooooooooooooooooooooooooooooooooo#####.........",
    "..........###o#ooo#ooo#oooooooooooooooooooooooo######.........",
    "..........###oooooooooooooooooooooooooooooooooo#####..........",
    "..........###o#o#o#oooooooooooooooooooooooooooo#####..........",
    "..........###oooooooooooooooooooooooooooooooooo#####..........",
    "..........###o#oooooooooooooooooooooooooooooooo#####..........",
    "...........###oooooooooooooooooooooooooooooooo#####...........",
    "............#...#ooooooooooooooooooooooooooooo#####...........",
    "..................oooooooooooooooooooooooooooo#####...........",
    "....................oooooooooooooooooooooooooo#####...........",
    "......................ooooooooooooooooooooooooo#####..........",
    "........................ooooooooooooooooooooooo#####..........",
    "..........................ooooooooooooooooooooo#####..........",
    "............................oooooooooooooooo....###...........",
    "..............................oooooooo...........#............"
  ] };

  const lower = { x: 82, y: 33, rows: [
    "...#################.....................",
    "..####################################...",
    ".######################################..",
    "########################################.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####..",
    ".####o#o#o#ooo#o#o#o#o#o#o#ooooo#o####...",
    "..######o#o#o#ooooooooooooooo#o#o####....",
    "...######o#o#o#o#o#o#o#o#o#o#o######.....",
    "....########o#o#o#o#o#o#o#o########......",
    ".....##############o#o############.......",
    ".......#########################.........",
    "..........####################...........",
    "..............#############.............."
  ] };

  const bill = { x: 82, y: 21, rows: [
    "........##................................",
    "......#######.............................",
    ".....#########............................",
    "....###########...........................",
    "...####ooooo#####.........................",
    "..#####o#o#o######........................",
    "..###ooooooooo#########...................",
    ".####o#o#o#o#o#################...........",
    ".####oooooooooooo###################......",
    ".####o#o#o#o#o#o#o#o##################....",
    ".###ooooooooo###ooooooooooo############...",
    "#####o#o#o#o#####ooooooo#o#o#o#o########..",
    "####ooooooooo###oooooooooooooooooooo#####.",
    "#####o#o#o#o#o#o#ooooooooooooooo#o#o#o####",
    "###ooooooooooooooooooooooooooooooooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###ooo####oooooooooooooooooooo#####oooo###",
    "###o#o#o#######################o#o#o#o####",
    ".######ooooooooooooooooooooooooooooo#####.",
    "..###########o#o#o#o#o#o#o#o#o#o########..",
    "...####################################...",
    ".....################################.....",
    ".........#########################........",
    "................############.............."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const quack=pulse(t,7,11,13,19)+pulse(t,19,22,23,30);
    const x=R(4*quack);
    paint(feet);
    paint(body);
    paint(head,x);
    for(let j=0;j<R(9*quack);j++)stroke(89+x+j,39+j,113+x-j,39+j,1);
    rotate(lower,89,38,.30*quack,x,R(2*quack));
    paint(bill,x);
    return canvas;
  };
})();
return duck_mono;
},
function(){
const swan_mono = (() => {
  // ハクチョウ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -3, y: 68, rows: [
    "............................###############...................................................................",
    "...####################################################.......................................................",
    "..###########################################################.................................................",
    ".################################################################.............................................",
    "###############ooooooooooooooooooooooooooooooooooo##################..........................................",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooo############........................................",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.......................................",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......................................",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.................................",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...............#.........",
    ".....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########......###........",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.......",
    "......####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "........###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".........###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..........####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "...........####oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".............###o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "..............###oo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...............#####o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "................####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..................####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...................##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "....................##o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".....................##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###.",
    "......................##o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.",
    "......................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###..",
    ".......................###o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####..",
    "........................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#ooo####...",
    ".........................#####oo#oo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#oo#oooo###....",
    "...........................###o#oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#oo#oooo###.....",
    "............................###oo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#oo#oo#oooooo####......",
    ".............................####oo#oo#oo#oooooooooooooooooooooooooooooooooooooooooooo#oo#oo#oooooo####.......",
    "...............................####oo#oo#oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#oo#oo#oooooo####........",
    "................................#####oo#oo#oo#oo#oo#ooooooooooooooooooooooo#oo#oo#oo#oo#oooooooo#####.........",
    ".................................#######o#oo#oo#oo#oo#oo#oo#oo#oo#oo#oo#oo#oo#oo#oo#o#o#oooooo######..........",
    "...................................#######ooooooo#oo#oo#oo#oo#oo#oo#oo#oo#oo#oo#ooooooooooo########...........",
    ".....................................#########o#o#o#o##oo#oo#oo#oo#oo#oo##o#o#o#o#oooooo#########.............",
    "........................................#########ooooooooooooooooooooooooooooooooooo###########...............",
    "..........................................##############o#o#o#o#o#o#o#o#ooooo################.................",
    "..............................................############################################....................",
    "..................................................####################################........................",
    "........................................................#########################............................."
  ] };

  const neck = { x: 53, y: 1, rows: [
    "...................#####.............................................",
    ".............##################......................................",
    "...........#######################...................................",
    ".........#######ooooooooooo##########................................",
    "........####ooooooooooooooooooooo#####...............................",
    ".......###ooooooooooooooooooooooooo#####.............................",
    ".....####oooooooooooooooooooooooooooo#####...........................",
    "....###oooooooooooooooooooooooooooooooo####..........................",
    "...###ooooooooooooooooooooooooooooooooooo###.........................",
    "...##ooooooooooooooooooooooooooooooooooooo###........................",
    "..###oooooooooooooooooooooooooooooooooooooo###.......................",
    ".###oooooooooooooooooooooooooooooooooooooooo###......................",
    ".###oooooooooooooooooooooooooo#oooooooooo#######.....................",
    ".##ooooooooooooooooooooooooo#####oooo############....................",
    "###oooooooooooooooooooooooo###ooo#################...................",
    "###ooooooooooooooooooooooo####ooo#################...................",
    "###ooooooooooooooooooooooo####ooo##################..................",
    "###ooooooooooooooooooooooo#########################..................",
    "###ooooooooooooooooooooooo##########################.................",
    "###ooooooooooooooooooooooo###########################................",
    ".##o#oooooooooooooooooooooo###########################...............",
    ".###o#oooooooooooooooooooooo######################o####..............",
    "..##oooooooooooooooooooooooooo#oo################oooo###.............",
    "..####o#oooooooooooooooooooooooooo#############oo#o#o###.............",
    "...###oo#oooooooooooooooooooooooooo###########oooooo#oo##............",
    "....####o#o#o#oooooooooooooooooooooo##########ooooo#o#o###...........",
    ".....###ooooooooooooooooooooooooooooo#######oooooooooooo###..........",
    "......####o#o#o#o#o#o#o#o#oooooooooooo######o#o#ooooo#o#o###.........",
    ".......####o#ooo#ooo#ooo#ooooooooooooo####oo#ooo#ooooooo#o##.........",
    "........######ooo#o#o#o#o#o#o#ooooooooo###o#o#o#o#ooooo#o####........",
    "..........########oooooooooooooooooooooo##oooo#oooooooooooo###.......",
    "............##########o#o#o#o#oooooooooo####o#o#o#o#ooooo#o####......",
    "................#########ooo#oooooooooooo####ooo#ooo#ooooooo###......",
    "....................########o#o#oooooooooo####o#o#o#o#ooooo#o###.....",
    "........................####ooooooooooooooo###oooo##oooooooooo###....",
    "..........................####o#ooooooooooo#####o#o###o#ooo#o#o##....",
    "...........................##ooo#ooooooooooo#####ooo##oo#ooo#oo###...",
    "...........................##oo#oooooooooooo######o#o###o#ooo#o####..",
    "...........................##oooooooooooooooo#####oooo##ooooooooo##..",
    "...........................##oo#ooooooooooooo#######o#o###o#ooo#o###.",
    "...........................##ooo#oooooooooooo###.####ooo##oo#ooo#o##.",
    "..........................###ooooooooooooooooo##..####o#o###o#o#o####",
    "..........................###ooooooooooooooooo###..####oooo#o########",
    "..........................##oooooooooooooooooo###...######o##########",
    ".........................###oooooooooooooooooo###.....####oo######o##",
    ".........................##oooo#ooooooooooooooo##......#####o#o#o#o##",
    "........................###oooooooooooooooooooo##........#######o####",
    "........................##ooooo#ooooooooooooooo##..........#########.",
    ".......................###oooooo#oooooooooooooo##.............#####..",
    ".......................##oooooo#ooooooooooooooo##....................",
    "......................###oooooooooooooooooooooo##....................",
    "......................##ooooo#o#o#ooooooooooooo##....................",
    ".....................###oooo#ooo#oooooooooooooo##....................",
    "....................###oooooo#o#o#oooooooooooo###....................",
    "....................###ooooooooooooooooooooooo###....................",
    "...................###ooooo#o#o#o#oooooooooooo###....................",
    "...................###oooooo#ooo#ooooooooooooo##.....................",
    "...................##oooooo#o#o#o#ooooooo#oooo##.....................",
    "..................###oooooooooooooooooooooooo###.....................",
    ".................###ooooo#o#o#o#o#ooooo#ooooo##......................",
    ".................###oooo#ooo#ooo#oooooooooooo##......................",
    ".................##oooooo#o#o#o#ooooo#oooooo###......................",
    "................###ooooooooooooooooooooooooo##.......................",
    "................##ooooo#o#o#o#o#ooooooooooo###.......................",
    "...............###oooooo#ooo#ooo#oooooooooo###.......................",
    "...............###ooooo#o#o#o#o#ooooo#ooooo##........................",
    "...............##oooooooooooooooooooooooooo##........................",
    "...............##oooo#o#o#o#o#ooooo#oooooo###........................",
    "..............###ooooooo#ooo#ooooooooooooo###........................",
    "..............###oooo#o#o#o#o#oooooooooooo###........................",
    "..............##oooooooooooooooooooooooooo##.........................",
    "..............##ooooo#o#o#o#o#ooooo#oooooo##.........................",
    "..............##oooo#ooo#ooo#ooooooooooooo##.........................",
    "..............##ooooo#o#o#o#oooooooooooooo###........................",
    "..............##oooooooooooooooooooooooooo###........................",
    "..............##ooooo#o#o#o#ooooooo#oooooo###........................",
    "..............##oooo#ooo#oooooooooooooooooo##........................",
    "..............##ooooo#o#o#o#ooooooooo#ooooo###.......................",
    "..............##oooooooooooooooooooooooooooo##.......................",
    "..............##ooooo#o#o#ooooooooooooo#oooo###......................",
    "..............###ooooooo#oooooooooooooooooooo##......................",
    "..............###oooo#o#o#ooooooooooooooooooo###.....................",
    "...............##ooooooooooooooooooooooooooooo###....................",
    "...............##oooooo#o#ooooooooooooooooooooo##....................",
    "...............###oooooo#oooooooooooooooooooooo###...................",
    "................##ooooo#o#oooooooooooooo......###....................",
    "................##ooooooooooooooo..............#.....................",
    "................###oooo#o#...........................................",
    ".................#####..#o...........................................",
    "..................###....#o..........................................",
    "...................#.....oo..........................................",
    "..........................o.........................................."
  ] };

  const wing = { x: 2, y: 40, rows: [
    "..................#.........................................................",
    ".................###........................................................",
    "................#####.......................................................",
    "................##o####.....................................................",
    "................###o####....................................................",
    "................##oooo###...................................................",
    "................##oo#oo####.................................................",
    "................##oooooo####................................................",
    "................###ooooo#o####..............................................",
    "................##ooooooooo#####............................................",
    "................##oooooooooo######..........................................",
    "................##ooooooooooooo#####........................................",
    "................###o#ooooooooo#o######......................................",
    "................###oooo#ooooooooooo#####....................................",
    "................###o#ooo#ooooooooooo######..................................",
    ".................##oooooo#ooooooooooooo######...............................",
    "...##............##o#ooooo#ooooooooooo#o#######.............................",
    "..####...........###ooooooo#oooooooooooooooo#####...........................",
    ".#######.........####ooooooo#ooooooooooooooo#o#####.........................",
    ".###o#####........##ooooooooo#oooooooooooooooooo#####.......................",
    ".####o######......###ooooooooooo#ooooooooooooooo#o#####.....................",
    "..##ooooo####.....###oooooo#ooooo#oooooooooooooooooo#####...................",
    "..###ooo#oo####....##ooooooo#ooooooo#ooooooooooooooooo####..................",
    "..##oooooooo#####..###ooooooo#ooooooo#o#oooooooooooooooo####................",
    "..###o#ooo#o#o#####.###ooooooo#ooooooooo#ooooooooooooooo#####...............",
    "..###ooooooooooo#######oooooooo#ooooooooooo#ooooooooooooooo###..............",
    "...##ooooooo#ooo#o######oooooooo#ooooooooooo#o#ooooooooooooo###.............",
    "...##ooooooooooooooo####ooooooooo#ooooooooooooo#ooooooooooooo###............",
    "...####ooooooo#o#o#o#####ooooooooooo#ooooooooooo#ooooooooooooo###...........",
    "....##ooooooooooooooooo##oooooo#ooooo#ooooooooooo#o#oooooooooooo##..........",
    "....###o#ooooooo#ooo#ooo##oooooo#ooooooo#ooooooooooo#ooooooooooo###.........",
    "....###oooooooooooooooooooooooooo#ooooooo#o#ooooooooo#ooooooooooo###........",
    ".....##o#o#ooooooo#o#o#o#o#ooooooo#ooooooooo#ooooooooo#ooooooooooo###.......",
    ".....###ooooooooooooooooooooooooooo#ooooooooooo#ooooooooooooooooooo###......",
    "......###ooo#ooooooo#ooo#ooooooooooo#ooooooooooo#o#ooooooooooooooooo##......",
    "......###oooooooooooooooooooooooooooo#ooooooooooooo#oooooooooooooooo###.....",
    "..##...##o#o#o#ooooooo#o#o#o#ooooooooooo#ooooooooooo#ooooooooooooooo####....",
    ".#####.###ooooooooooooooooooooooooo#ooooo#ooooooooooo#o#oooooooooooooo##....",
    "###########o#ooo#ooooooooooo#ooooooo#ooooooo#ooooooooooo#ooooooooooooo###...",
    "###oo#######ooooooooooooooooooooooooo#ooooooo#o#ooooooooo#ooooooooooooo##...",
    ".####o#######o#o#o#o#ooooooo#o#o#ooooo#ooooooooo#ooooooooo#ooooooooooo####..",
    ".###ooooo####ooooooooooooooooooooo##ooo#ooooooooooo#ooooooooo#ooooooooo###..",
    "..###ooo#oo####o#ooo#ooooooooooo#oo##ooo#ooooooooooo#o#oooooo#oooooooooo##..",
    "...##oooooooo###oooooooooooooooooooo##ooo#ooooooooooooo#ooooo#oooooooooo###.",
    "...####o#o#o#o###o#o#o#o#ooooooooooo#o##oooo#ooooooooooo#oooo#oooooooooo###.",
    "....###oooooooooo#ooooooooooooooooooooo###ooo#oooooooooo##o#o#ooooooooooo##.",
    ".....####ooo#ooo#oo##ooo#ooo#oooooooooooo##ooooo#oooooo#######oooooooooo###.",
    "......##ooooooooooooooooooooooooooooooooooo##oooo#o#oo##ooo###ooooooooooo##.",
    ".......##o#o###o#o#o#o#o#o#o#o#oooooooooooooo####ooo###ooooooo#ooooooooo####",
    ".......###oooo##oooooooooooooooooooooooooooooooo####ooo#ooooooooooooooooo###",
    "........###o#ooo##oo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#ooooooooooooo####",
    ".........###ooooo##oooooooooooooooooooooooooooooooooooooooo#ooooooooooooo###",
    "..........###o#o#o###o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#ooooooo#o#o####",
    "...........###oooooo###oooooooooooooooooooooooooooooooooooooo#o#ooooooooo###",
    ".............####ooo#o###ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooooo#ooo#ooo###.",
    "..............###ooooooo###oooooooooooooooooooooooooooooooooooooo#ooooooo##.",
    "...............####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "................####ooooooooo####ooooooooooooooooooooooooooooooooooooooo##..",
    ".................#####oo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    "...................####oooooooooooo#####oooooooooooooooooooooooooooooo###...",
    "....................#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "......................######oooooooooooooooooooooooooooooooooooooooo###.....",
    "........................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###......",
    "..........................#######oooooooooooooooooooooooooooooooo####.......",
    "............................#########o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "...............................#########oooooooooooooooooooo######..........",
    "..................................###############ooo############............",
    "......................................#######################...............",
    "...........................................###############.................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 19, 1, 1);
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
    const t=frame%72,bow=pulse(t,9,28,33,52),ruffle=pulse(t,24,33,36,49);
    paint(body);
    paint(neck,0,0,(x,y,c)=>dot(x-R(bow*max(0,71-y)*.12),y+R(bow*2),c));
    paint(wing,0,0,(x,y,c)=>dot(x,y-R(max(0,64-x)*.137*ruffle),c));
    return canvas;
  };
})();
return swan_mono;
},
function(){
const pigeon_mono = (() => {
  // ハト　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const base = { x: -2, y: 55, rows: [
    "........................................###............................................................",
    ".......................................#####...........................................................",
    "......................................#######..........................................................",
    ".....................................##########........................................................",
    "...................................#####o#o#####.......................................................",
    "..................................###############......................................................",
    ".................................#####o#o#o#o#####.....................................................",
    "................................#######o###o########...................................................",
    "...............................#####o#o#o#o#o#o######..................................................",
    ".............................##########################................................................",
    "............................######o#o#o#ooo#o#o#o#o#####...............................................",
    "..........................#####o###o###o###o###o###o#####..............................................",
    ".........................#####o#o#o#o#o#o#o#o#o#o#o#o######............................................",
    "........................#############o######################...........................................",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................................",
    "......................#####o###o#o#o###o###o###o###o###o#######........................................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................................",
    "...................############o##############oo##################.....................................",
    "..................####o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o######....................................",
    ".................######o###o###o###o###o###oo##o###o###o###o########...................................",
    "...............#####o#o#ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o####..................................",
    "..............###########o##############oo############################.................................",
    "............######o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####................................",
    "...........########o#o#o###o###o###o#ooo###o###o###o###o###o###o######.................................",
    "..........######o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######..................................",
    ".........##########o##############oo################################...................................",
    "........####o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o##########....................................",
    "......#####o###o###o###o###o##oo###o###o###o###o###o###o########.......................................",
    ".....#####o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#########.................#.......................",
    "....#########o#############ooo#############################..................#####.....................",
    "...#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o########...................#######....................",
    "..#####o#o#o###o###o###ooo#o###o###o###o###o###########....................####o####...................",
    ".###o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o##########......................###ooo###...................",
    "..#####o#############oo###########################........................###o#o#o###..................",
    "...#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o######o###.........................###oo#oo###..................",
    "....#######o###o#ooo###o###o###o###o#######o#o###.........................###o#o#o###..................",
    ".....###o#o#o#o#ooo#o#o#o#o#o#o#o#o#######ooo####.........................####ooo####..................",
    "....##########ooo##########################o#o####.........................####o#o####.................",
    "...###o#o#o#ooo#o#o#o#o#o#o#o#############o#ooo###.........................###o#ooo###.................",
    "..#####o###oo##o###o###o###o########...####o#o####.........................####o#o####.................",
    ".###o#o#o#ooo#o#o#o#o#o#o#########.....###ooo#o###.........................###ooo#o###.................",
    "###############################........####o#o####.........................####o#o####.................",
    ".#####o#o#o#o#o#o#o#o########..........###o#ooo###.........................###o#ooo###.................",
    "..#####o###o###o###########............####o#o#o###........................####o#o#o###................",
    "...#####o#o#o#o##########...............###oo#oo###.........................###oo#oo###................",
    "....##################..................###o#o#o###.........................###o#o#o###................",
    "......##############....................####ooo####.........................####ooo####................",
    ".......##########.......................###o#o#o###.........................###o#o#o###................",
    ".........######.........................###oo#oo###.........................###oo#oo###................",
    "..........###...........................###o#o#o###.........................###o#o#o###................",
    ".........................................###oo##o#####.......................###oo##o#####.............",
    ".........................................################....................################..........",
    ".........................................#####oo############.................#####oo############.......",
    ".........................................####o#o#o############...............####o#o#o############.....",
    "........................................######o#ooo#####o#######............######o#ooo#####o#######...",
    ".......................................####o###o#o#o#o#####o#####..........####o###o#o#o#o#####o#####..",
    "......................................####ooo#####ooo#oo####o#####........####ooo#####ooo#oo####o#####.",
    ".....................................####o#o#######o#o#o#o########.......####o#o#######o#o#o#o########.",
    "....................................####ooo##########oo#ooo########.....####ooo##########oo#ooo########",
    "...................................####o#o####..#######o#o#o#o####.....####o#o####..#######o#o#o#o####.",
    "...................................###ooo####......#######ooo#o###.....###ooo####......#######ooo#o###.",
    "..................................###o#o####.........######o#o#o###...###o#o####.........######o#o#o###",
    "...................................###o####............######oo###.....###o####............######oo###.",
    "...................................#######...............#########.....#######...............#########.",
    "....................................#####..................######.......#####..................######..",
    "......................................#......................##...........#......................##...."
  ] };

  const chest = { x: 10, y: 18, rows: [
    ".............................................................................#####.................",
    "........................................................................######o#o##................",
    "....................................................................################...............",
    "...............................................................#####o#o#o#o#o#o#o####..............",
    "...........................................................###########################.............",
    "......................................................######o#o#o#o#o#o#o#o#o#o#o#o###.............",
    ".................................................#####################################.............",
    "..............................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "...........................................###########################################.............",
    "..........................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    ".........................................##############################################............",
    "........................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "........................................###o#o#########################################............",
    ".......................................####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##............",
    "......................................#####o#o##########################################...........",
    "......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........",
    "......................................###o#o#o##########################################...........",
    ".....................................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "....................................#####o#o#o###########################################..........",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...................................####o#o#o#o############################################.........",
    "...................................####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "...................................####o#o#o#o#############################################........",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".................................####o#o#o#o#o##############################################.......",
    "................................####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "................................###o#o#o#o#o#o###############################################......",
    "...............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "..............................#####o#o#o#o#o######o###############################oo##o##o####.....",
    "..............................####ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###.....",
    ".............................####o#o#o#o#o#o#######o#o##############################o####o#####....",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o####....",
    "..........................#####o#o#o#o#o#o#o#############oo##o#########oo##o###############o####...",
    ".........................#####ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oo####...",
    "........................#####o#o#o#o#o#o#o#################o###oo##o#####o#################o####...",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".....................######o#o#o#o#o#o#o#o#######################o#########o###############o#o###..",
    "....................######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#ooo####..",
    "..................#####o#o#o#o#o#o#o#o#o###############o####################o#o############o#o####.",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#####.",
    "...............######o#o#o#o#o#o#o#o#o##################o#o############################o#o#o#o####.",
    "..............#####oo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o###.",
    ".............######o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o####.",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o####",
    "..........#####o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#####o#o#o#o#o#o#o#o#o#o#######",
    ".........#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooooooooooo#o####",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o####",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o####",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooo##ooooo#o#o#####.",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o###o#####..",
    "....######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo##o#oo###o#o####..",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o###...",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####...",
    ".........######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o##....",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o###.....",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....",
    "...............#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o####......",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.......",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o##........",
    "...................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##.........",
    ".....................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o##..........",
    "......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################...........",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o##............",
    "........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o##.............",
    ".........................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o##..............",
    "..........................#####o#o#o#o#o#######o#o#o#o#o#o#########################................",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.................",
    ".............................######o#o#o#o#o###o###o###o###o###o###o###o###o####...................",
    "..............................########ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....................",
    "................................#########o#o#o##############################.......................",
    ".................................#############o#o#o#o#o#o#o#o#o#o#o#o#o###.........................",
    "...................................####################o###o###o###o####...........................",
    ".......................................###################o#o#######...............................",
    "..........................................#####################...................................."
  ] };

  const wing = { x: 7, y: 41, rows: [
    ".............................................##############................",
    ".........................................#####################.............",
    "......................................##########################...........",
    "....................................##############o#o#o##########..........",
    "..................................#########ooo#ooo#ooo#ooo#o######.........",
    "................................########o#o#o#o#ooooo#o#o#o#o#######.......",
    "..............................#######ooooooooooooooooooooooooooo#####......",
    ".............................#######o#o#ooooooooooooooooooooo#o#o#####.....",
    "............................#####o#ooooooooooooooooooooooooooooooo#####....",
    "...........................#####o#o#ooooooooooo#ooo#ooo#ooooooo#o#o####....",
    "..........................####oooooooooooooooooooooooooooooooooooooo####...",
    "........................######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####..",
    ".......................#####oo#ooo#oooooooooooooooooooooooooooooooooo####..",
    "......................####o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    ".....................####ooo######oooooooooooooooooooooooooooooooooooo####.",
    "....................####o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "...................####ooo#########ooo#ooooooooo#ooooooooo#ooooooooooo####.",
    "..................####o#o#o#########ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#o#o####",
    "..................###ooooooo########oo#ooooooooo#ooooooooo#oooooooooooo####",
    ".................###o#o#o#o#o#######o#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o####",
    "................###ooo#ooo#oo########ooo#ooooo#ooo#ooooo#ooo#ooooo#ooo#####",
    "...............#####o#o#o#o#o########oo###o###o#ooo###o#ooo###o###o#o#o###.",
    "..............####oooooooooooo########ooooooooooooooooooooooooooooooooo###.",
    ".............#####o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###.",
    "............####o######ooo#ooo#o#######ooooooooooooooooooooooooooo#ooo####.",
    "............####o#######o#o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    "...........####o########ooooooooo#######oooooooooooooooooooooooooooooo###..",
    "..........####o#o#########o#o#o#o#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####..",
    "..........###o#oo##########ooo#ooo#######o#ooo#ooo#ooo#ooo#ooo#ooo#oo###...",
    ".........#####o#o###########o#o#o#########o#o#o#o#o#o#o#o#o###o#o#o#####...",
    "........####oooo#o########ooooooooo#######ooooooooooooooo###ooooooo####....",
    "........####o#o########ooo####o#o#o#########o#o#o#o#o#o###o#o#o#o#####.....",
    ".......####ooo#o#o#ooooo#######ooo#o#########o#oo######ooo#ooo#oo####......",
    "......####o#o#o##oooo###########o#o###############o#o#o#o#o#o#o#####.......",
    "......###ooooo#ooo#o#o##########ooooo#######ooooooooooooooooooo####........",
    ".....#####o##oo###################o#o#########o#o#o#o#o#o#o#o#####.........",
    ".....###oo#o#o#o#o#o#o#o###########ooo#######o#ooo#ooo#ooo#o#####..........",
    "....####o#o###o###o###o###########o#o#########o#o#o#o#o#o#######...........",
    "...####ooo#o#o#o#o#o#o#o#o#########oooo#######ooooooooooo######............",
    "...###o#o#########################o#o#o#######o#o#o#o########..............",
    "..#####o#o#o#o#o#o#ooo#ooo#oo######ooo#o#####o#oo###########...............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################.................",
    ".####ooooooooooooo######################################...................",
    ".###o#o#o###########################################.......................",
    "############################################...............................",
    ".#######################...................................................",
    "..############.............................................................",
    "...####...................................................................."
  ] };

  const head = { x: 45, y: 1, rows: [
    ".........................#############......................................",
    "....................######################..................................",
    "..................##########################................................",
    "...............###############################..............................",
    ".............##########o#o#o#o#o#o#o#o#o########............................",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#######..........................",
    "..........#######o#o#o#ooooooooooooooo#o#o#o#######.........................",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "........#####o#o#ooooooooooooooooooooooooo#o#o#o#####.......................",
    ".......#####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#####......................",
    ".......####o#o#ooooooooooooooooooooooooooooo#o#o#o#####.....................",
    "......####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    ".....####o#o#ooooooooooooooooooooooooooooooooo#o#o#o####....................",
    "....####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "....#####o#oooooooooooooooooooooo#oooooooooooooo#o#o#o###...................",
    "...#####o#o#ooooo#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#####..................",
    "...####o#ooooooooooooooooooo#####o#####o#o#ooooooo#o#o####..................",
    "...###o#o#o#ooo#o#o#o#o#o#o###ooo##oo###o#o#o#o#o#o#o#o####.................",
    "..#####o#ooooooooooooooo#o###ooo#####o###o#o#o#o#o#o#o#####.................",
    "..####o#o#o#ooo#o#o#o#o#o###o#o#######o###o#o#o#o#o#o#o####.................",
    "..###o#o#ooooooooo#o#o#o###ooo####ooo##o###o#o#o#o#o#o#o###.................",
    ".#####o#o#o#o#o#o#o#o#o#o##oo#####ooo##o##o#o#o###ooooooo##.................",
    ".####o#ooooooo#o#o#o#o#o###ooo####ooo##o###o#o##ooooooooooo###..............",
    ".#####o#o#o#o#o#o#o#o#o###o#o###########o###o###ooooooooooo######...........",
    ".####o#ooo#o#o#o#o#o#o#o###ooo#########o###o###ooooooooooooo######..........",
    ".###o#o#o#o#o#o#o#o#o#o#o##oo##########o##o#o###ooooooooooo#########........",
    ".####o#o#o#o#o#o#o#o#o#o###ooo#########o###o###ooooooooooooo#o#o#####.......",
    ".###o#o#o#o#o#o#o#o#o#o#o###o#o#ooo###o###o#######ooooooo##############.....",
    "#####o#o#o#o#o#o#o#o#o#o#o###ooo#####o###o#####o#o#o#o#o#o#o#o#o#o#o####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o###ooo##oo###o#o########ooooooo###############...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#####o#o#o#o#ooooooooo#o#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#############################..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......###########..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    "..#####.........o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "..#####....................o#o#o#o#o#o#o#o#o#o#o#o####......................",
    "....#.................................o#o#o#o#o#o#####......................",
    "..............................................#######.......................",
    "...............................................######.......................",
    "...............................................#####........................",
    ".................................................#.........................."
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
    const t=frame%42;
    const step=pulse(t,3,7,9,17)+pulse(t,21,25,27,35),puff=sin(t*PI/21);
    paint(base);
    stretch(chest,52,91,1+.035*puff,1-.026*puff);
    paint(wing);
    paint(head,R(6*step),R(4*step));
    return canvas;
  };
})();
return pigeon_mono;
},
function(){
const sparrow_mono = (() => {
  // スズメ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: 36, y: 88, rows: [
    "...........#...............................#................",
    ".........#####...........................#####..............",
    ".........##o##...........................##o##..............",
    "........##o#o##.........................##o#o##.............",
    "........###o###.........................###o###.............",
    "........##ooo##.........................##ooo##.............",
    "........###o###.........................###o###.............",
    "........##o#o##.........................##o#o##.............",
    ".......##o#o##.........................##o#o##..............",
    ".......###oo##.........................###oo##..............",
    ".......##o#o##.........................##o#o##..............",
    ".......##oo###.........................##oo###..............",
    ".......##o#o##.........................##o#o##..............",
    ".......###oo##.........................###oo##..............",
    ".......##o#o##.........................##o#o##..............",
    ".......##oo###.........................##oo###..............",
    "......###o###.........................###o###...............",
    "......#######.........................#######...............",
    "......########........................########..............",
    "......###ooo####......................###ooo####............",
    "....#####o########..................#####o########..........",
    "...###oooo#####o#####..............###oooo#####o#####.......",
    "..###o#o#########o#####...........###o#o#########o#####.....",
    ".###oooo#########oo#o####........###oooo#########oo#o####...",
    ".##o#o####.######o#o#o#####......##o#o####.######o#o#o#####.",
    "##oooo###....#####ooo#ooo##.....##oooo###....#####ooo#ooo##.",
    ".##o####......#######o#o#o##.....##o####......#######o#o#o##",
    ".######.......##########o##......######.......##########o##.",
    "...##..........############........##..........############.",
    "................###....##.......................###....##...",
    ".................#...............................#.........."
  ] };

  const tail = { x: -2, y: 55, rows: [
    "........##...............................................",
    ".......#####.............................................",
    "......########...........................................",
    ".....###########.........................................",
    "....####o#o########......................................",
    "...#################.....................................",
    "..####o#o#o#o#o########..................................",
    ".######o###o###o#########................................",
    "####o#o#o#o#o#o#o#o########..............................",
    "############oo###############............................",
    ".#####o#o#o#ooo#o#o#o#o########..........................",
    "..#####o###o###ooo#o###o##########.......................",
    "..####o#o#o#o#o#ooo#o#o#o#o########......................",
    "...################oo#################...................",
    "....####o#o#o#o#o#o#ooooo#o#o#o#########.................",
    "...########o###o###o###oo##o###o##########...............",
    "..######o#o#o#o#o#o#o#o#ooo#o#o#o#o#########.............",
    ".########o#################oo#################...........",
    "####o#o#o#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o########........",
    ".######o###o#o#o###o###o###o###oo##o###o##########.......",
    "..######o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o########....",
    "...################o##############ooo#################...",
    "....##########o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o######..",
    ".......########o###o###o###o###o###o##oo###o###o########.",
    ".........#########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............###############o#o###########################",
    "..............##########o#o#o#ooo#o#o#o#o#o#o#o#o#o#####.",
    ".................##########o###o#o#o###o###o###o###o###..",
    "...................#########o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".....................#################################...",
    "........................########o#o#o#o#o#o#o#o#o#####...",
    "..........................#########o###o###o###o#####....",
    "............................##########o#o#o#o#o#o###.....",
    "...............................#####################.....",
    ".................................#########o#o#o####......",
    "....................................###############......",
    "......................................############.......",
    "........................................#########........",
    "...........................................#####.........",
    ".............................................##.........."
  ] };

  const bird = { x: 16, y: 7, rows: [
    "............................................###############................................................",
    "........................................##########################.........................................",
    ".....................................##################################....................................",
    "..................................###############o#o#####################..................................",
    ".................................#########o#ooo#ooo#ooo#ooo#oo##############...............................",
    "...............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "..............................######o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o########............................",
    ".............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................",
    "...........................#####ooo#ooo#ooooooooooooooooooooooooooooooo#ooo######..........................",
    "..........................#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####........................",
    ".........................#####o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####.......................",
    "........................#####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    ".......................#####ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo####.....................",
    ".......................####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    "......................####o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    ".....................####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "....................####ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..................",
    "....................###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "...................#####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.................",
    "..................#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#####................",
    "..................###oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o######o######o#ooo#ooo####................",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#o#o#o#o####...............",
    ".................#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o#############o#o#o#o#o###...............",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############o#o#o#o#####..............",
    "................####ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo##oo###############oo#ooo#o####..............",
    "................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################o#o#o#o###..............",
    "...............#####ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o######oo#######ooo#######o#o#o#o####..............",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############oo#######ooo########o###o#o####.............",
    "...............###ooooooooooooooooo#ooo#ooo#oo#################oo#######ooo#############oo####.............",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o####################oo##############################.............",
    "..............####ooooooooooooooo#o#o#o########################oo##############################............",
    "..............#####o#o#o#o#o#o#o#o#o###########################oo#################################.........",
    "..............###oooooooooooooo#oo#####################oooooo##oo###################################.......",
    "..............###o#o#o#o#o#o#o#o#################oooooooooooo##o######################oo###############....",
    ".............###ooooooooo#o#o################ooooooooooooooooo##oo######################ooo#############...",
    ".............####o#o#o#o#o#o##############oooooooooooooooooooo###o#########################ooo###########..",
    ".............###ooo#ooo#oo##############oooooo#oooooooooooooooo###o###ooo#####################ooo#########.",
    "............###o#o#o#o#o##############ooooo#######oooooooooooooo###o#############################oo########",
    "...........###o#o#o#o###############oooooo#########oooooooooooooo######o##################################.",
    "..........#####o#o#o#o############ooooooo###########ooooooooooooooo#########o############################..",
    ".........####oo#ooo##############ooooooo#############oooooooooooooooooo#oooo############################...",
    "........#####o#o#o##################oooo#############oooooooooooooooooooooo###########################.....",
    "........####o#o#######o#o#o#o#o########o#############ooooooooooooooooooooo#########################........",
    ".......####o#o#####o#o#o#o#o#o#o#o###################oooooooooooooooooooo########################..........",
    "......####o#oo####o#o#o#o#ooo#o#o#o#o#################ooooooooooooooooooo#################o#o###...........",
    "......#####o#######o###o###ooo#ooo#o#################ooooooooooooooooooo################oo#o####...........",
    "......####o#####o#o#o#o#o#o#ooooo#o#o#o#o############oooooooooooooooooo#################o#o#o###...........",
    ".....####o#####o#ooo#o#o#o#o#o#o#o#o#o#o#o###########ooooooooooooooooo#################ooo#o####...........",
    ".....###oo####o#ooooooo#o#o#o#o#o#o#o#o#o#o##########oooooooooooooooo##################oooo#o###...........",
    "....###########ooooooooo###o###o###o###o###o########oooooooooooooooo##################oooo#o####...........",
    "....########o#o#ooooooooooo#o#o#o#o#o#o#o#o#o######ooooooooooooooooo##################ooooo#o###...........",
    "....#######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o####ooooooooooooooooo##################ooooo#o####...........",
    "....######o#o#o#o#ooooooooooooooooo#o#o#o#o#o####ooooooooooooooooo###################oooooo#o###...........",
    "...########o###o###o#oooooooooooooooo##o###o#####oooooooooooooooo###################oooooo#o####...........",
    "...#####o#o#o###o#o#o#o#ooooooooooooooooo#o#o#o###oooooooooooooo####################ooooooo#####...........",
    "...####o#o#o#######o#o#o#o#ooooooooooooooo#o#o####ooooooooooooo####################ooooooooo####...........",
    "...#####o#o###########o#o#o#o#ooooooooooooo#o#o###oooooooooooooo###################oooooooo#####...........",
    "...####o###o###########o###o###o#ooooooooooo###o##ooooooooooooooo#################oooooooo#o###............",
    "..####o#o#o#o#############o#o#o#o#o#ooooooooo#o###oooooooooooooooo################ooooooooo####............",
    "..#####o#o#o#o###############o#o#o#o#o#ooooo#o#o##ooooooooooooooooo##############ooooooooo#####............",
    "..####o#o#o#o#o#o#############o#o#o#o#o#ooo#o#o###ooooooooooooooooo#############ooooooooooo####............",
    ".######o###o###o###o###############o###o###o######oooooooooooooooooo######oo###ooooooooooo####.............",
    ".###o#o#o#o#o#o#o#o#o#o#################o#o#o#o##oooooooooooooooooooo####oooooooooooooooooo###.............",
    ".####o#o#o#o#o#o#o#o#o#o#######o#########o#o#o###ooooooooooooooooooooo###ooooooooooooooooo####.............",
    "####o#o#o#o#o#o#o#o#o#o#o#o###o###########o#o###ooooooooooooooooooooooo#oooooooooooooooooo###..............",
    "#######o###o#o#o###o#o#o###o#o#############o####ooooooooooooooooooooooooooooooooooooooooo####..............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####oooooooooooooooooooooooooooooooooooooooooo####..............",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooo####...............",
    "####o#o#o#ooo#o#o#ooo#o#o#ooo#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooo####...............",
    "###o###o#o#o###o#o#o###o#o#o###o###o###o####oooooooooooooooooooooooooooooooooooooooooooo###................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooo####................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooooooooooooooooooooooooooooooooooooo####.................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooooooooooooooooo####.................",
    "###o###o###o###o###o###o###o###o#######oooooooooooooooooooooooooooooooooooooooooooooo####..................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o########oooooooooooooooooooooooooooooooooooooooooooooooo###...................",
    "###o#o#o#o#o#o#o#o#o#o#o##########oooooooooooooooooooooooooooooooooooooooooooooooooo####...................",
    "####o#o#o#o#o#o#o#o############oooooooooooooooooooooooooooooooooooooooooooooooooooo####....................",
    ".###########################oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.....................",
    "..######################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......................",
    "...##########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.......................",
    ".......#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......................",
    "........#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#####........................",
    ".........#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........................",
    "..........#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#ooooo#####..........................",
    "...........#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........................",
    "............#####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#ooooo#####............................",
    ".............#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo######..............................",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######...............................",
    "...............#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#o######................................",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####..................................",
    ".................#######o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#######...................................",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    ".....................########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.......................................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#########........................................",
    ".........................###########o#o#o#o#o#o#o#o#o############..........................................",
    "...........................####################################............................................",
    "..............................##############################...............................................",
    "..................................######################...................................................",
    ".......................................############........................................................"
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
    const t=frame%48;
    const hop=pulse(t,5,9,10,14)+.69*pulse(t,16,19,20,23),y=-R(9*hop);
    const perk=pulse(t,15,24,28,38);
    paint(legs,0,y+R(3*hop));
    rotate(tail,39,76,.33*perk,0,y);
    paint(bird,0,y+R(2*pulse(t,13,14,15,17)));
    return canvas;
  };
})();
return sparrow_mono;
},
function(){
const crow_mono = (() => {
  // カラス　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -3, y: 22, rows: [
    ".....................................................................................######..............",
    "..........................................................................##################.............",
    "..............................................................###############################............",
    "........................................................######################################...........",
    ".......................................................########################################..........",
    "......................................................#########################################..........",
    ".....................................................###########################################.........",
    "....................................................#############################################........",
    "....................................................#############################################........",
    "...................................................##########o#o#o#o#o############################.......",
    "..................................................################################################.......",
    ".................................................############o###o###o###o###o#####################......",
    ".................................................##################################################......",
    "................................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....",
    "...............................................#####################################################.....",
    "...............................................##########o#o#o###o###o###o###o###o###o###o###########....",
    "..............................................##########o###o###o###o################################....",
    "..............................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    ".............................................#####o###o###o###o###o###o###############################...",
    "............................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########..",
    "...........................................#####o###o###o###o###o###o###o###o##########################..",
    "...........................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..",
    "..........................................####o###o#o#o#o#o###o###o###o###o############################..",
    "..........................................#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o###o###o###o###o##########.",
    ".........................................###o#ooo#ooo#ooo#ooo###o###o###o###o###########################.",
    "........................................#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".......................................###o#o#o#o#o###o###o###o###o###o###o###o#########################.",
    "......................................#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o###########",
    ".....................................###o#ooo###o###o###o###o###o###o###o###o###########o#####o##########",
    ".....................................##ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "....................................##o#o#o###o###o###o###o###o###o###o###o###o#########o#o#o#o##########",
    "...................................##ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#######",
    "..................................##o#ooo###o###o###o###o###o###o###o###o###o###########o#o#o#o##########",
    ".................................##ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".................................#o#o#o###o#######o###o###o#######o###o###o#############o#o#o#o#o########",
    "................................#o#ooo#o#o#o#####o#o###o#o#o#####o#o#o#o#o#o#o###o###o###o#o#o#o#o#######",
    "...............................#o#ooo###o#######o#######o#######o###o###o###o###########o#o#o#o#o########",
    "...............................##o#o#####o#######o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..............................####################################o###o###o###############o#o#o#o########",
    ".............................##o###################################o#o#o#o###o###o###o###o#o#o#o#o#######",
    ".............................#######################################o###o#################o#o#o##########",
    "............................#o###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "............................######o#######o#######o#######o###o###o###o###################o#o#o##########",
    "...........................##o###ooo#####o#o#####o#o####oo#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o########.",
    "..........................##o###o#######o#######o#######o###o###o###o#####################o#o#o#########.",
    "..........................#o####oo#####o#o#####o#o####o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".........................#o###########o#######o#####o#####o###o###o#######################o#o#o########..",
    "........................######o##o###o#o####oo#####oo##o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#########..",
    ".......................#########o###o#######o#####o#o###o###o###o#######################o#o#o##########..",
    "......................######oo#o###ooo####oo#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    ".....................#######o#o###o#######o#####o#o###o###o#############################o#o###########...",
    "....................#######o#o###ooo####oo####oo#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#######....",
    "....................######o#o#################o#o###o###################################o#o##########....",
    "...................######o#o####o#####o#####oo#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "..................######o#o###################o#o#####################################o#o##########......",
    ".................######ooo####o#####o########o###############o###o###o###o###o###o###o#o#o#########......",
    "................######o#o###################o#######################################o#o###########.......",
    "...............#######oo####o##############o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "..............################o###########o#####################################################.........",
    "..............######o########o###############################o###o###o###o###o###o###o#########..........",
    ".............###############o#########o#######################################################...........",
    "............##############o#########oo#######################o#o#o#o#o#o#o#o#o#o#o#o#########............",
    "...........#############o###########o#######################################################.............",
    "..........#############o###########o#############################o###o###o###o#############..............",
    ".........#############o#########o#########################################################...............",
    "........#############o#########o###################################o#o#o#o#o#############................",
    ".......#############o#########o#######...##############################################..................",
    ".......###########oo#########o#######....############################################....................",
    "......############o#######o########......############################################....................",
    ".....###########oo#######o########........#########....###############################...................",
    "....####################o########.........#########........###########################...................",
    "...##########oo########o########..........#########.............##########...#########...................",
    "...#########o#########o#######............#########..........................#########...................",
    "..#########oo################.............#########..........................#########...................",
    "..##########################..............####o####..........................#########...................",
    ".##########################...............####o####..........................####o####...................",
    ".#########################................####o####..........................#########...................",
    "########################..................#####o###..........................#####o###...................",
    "#######################....................#########..........................####o####..................",
    ".####################......................####o####..........................####o####..................",
    "..##################.......................####oo####.........................####oo####.................",
    "...####..##########........................#####oo#####.......................#####oo#####...............",
    "........##########........................########o#######...................################............",
    "........########.........................##########oo#######................##########oo#######..........",
    ".........######.........................############o#########.............############oo########........",
    "..........####.........................###############o#########..........###############o#########......",
    "...........##.........................##################o########........#################o#########.....",
    ".....................................########...########oo########......########...########oo########....",
    "....................................########......################.....########......################....",
    ".....................................######........################.....######........################...",
    "......................................####..........##############.......####..........##############....",
    ".......................................##...........##############........##...........##############....",
    ".....................................................############.......................############.....",
    "......................................................#####..##..........................#####..##.......",
    ".......................................................###................................###............",
    "........................................................#..................................#............."
  ] };

  const skull = { x: 39, y: 6, rows: [
    ".........................#############......................",
    ".....................####################...................",
    "..................##########################................",
    "................#############################...............",
    "...............###############################..............",
    ".............###################################............",
    "............##############ooooooooo##############...........",
    "...........###########oooooooooooooooo############..........",
    "..........###########oooooooooooooooooo############.........",
    ".........##########ooooooooo#o#o#o#ooo#o#o##########........",
    "........##########ooooo#o###o###o###o###o############.......",
    ".......##########ooooo#o#o#o#o#o#o#o#o#o#o#o##########......",
    "......##########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    ".....###########o###o###o###o###o###o###o###o###########....",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o########...",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#####################...",
    "...#########o###o###o###o###o###o###o#####################..",
    "..#########o#o#o#o#o#o#o#o#o#o#o##########################..",
    "..########o#o#o#o#o#o#o#o##################################.",
    "..#######o#o#o#o#o#o#######################################.",
    ".###########o###o###o######################################.",
    ".########o#o#o#o#o#o#o#####################################.",
    ".#######o#o#o#o#o#o#o######################################.",
    ".########o#o#o#o#o#########################################.",
    "########o###o###############################################",
    "#######o#o#o#o##############################################",
    "########o#o################################################.",
    "#######o#########oo########################################.",
    "##################o#o#o####################################.",
    "###################o###o###################################.",
    "##############o#o###o#####o################################.",
    "##################oo#oo###oo##############################..",
    "############################o#############################..",
    "#############################o#o#####o#o#################...",
    ".###############################o#o#o###################....",
    "..#####################################################.....",
    "...####################################################.....",
    "....##################################################......",
    "......###############################################.......",
    "........#############################################.......",
    ".........###########################################........",
    "...........########################################.........",
    ".............#####################################..........",
    "..............####################################..........",
    "................#################################...........",
    "..................##############################............",
    "...................############################.............",
    ".....................#########################..............",
    ".......................#####################................",
    "........................###################.................",
    "..........................#######....#####..................",
    "............................####.......##...................",
    ".............................##............................."
  ] };

  const eye = { x: 65, y: 20, rows: [
    ".........#.........",
    ".....#########.....",
    "....###########....",
    "...###oooo#oo###...",
    "..###oo##########..",
    ".###oo############.",
    ".##oo#####ooo#####.",
    ".##oo#####ooo#####.",
    ".###o#####ooo#####.",
    "##oo###############",
    ".##oo#############.",
    ".##oo#############.",
    ".###o#############.",
    ".###oo##ooo#######.",
    "..####o##########..",
    "...###oooo#oo###...",
    "....#####o#####....",
    ".....#########.....",
    ".........#........."
  ] };

  const blink = { x: 66, y: 29, rows: [
    ".............oo.",
    ".oo.........#ooo",
    "ooooo....oooooo.",
    ".o#o#o#o#o#o#o..",
    "..ooooooooooo...",
    ".....ooo#o......"
  ] };

  const lower = { x: 81, y: 31, rows: [
    "...##########.............................",
    "..############################............",
    ".######################################...",
    "########################################..",
    "#####o#o#o#o#o#o#o#o#####################.",
    ".#########################################",
    ".####o###o###o###o###o###o###o###o###o###.",
    ".########oooooooooooooooooooooooo########.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####################################...",
    "..#######o###o###o###o###o###o########....",
    "..###################################.....",
    "...####o#o#o#ooooooooo#o#o#o#o######......",
    "...###############################........",
    "....#####o###o###o###o###########.........",
    ".....##########################...........",
    "......#######################.............",
    ".......####################...............",
    "..........#############..................."
  ] };

  const bill = { x: 80, y: 22, rows: [
    ".............#######..........................",
    "..........###############.....................",
    ".......#####################..................",
    "......#########################...............",
    ".....############################.............",
    "....##############################............",
    "...############o#o#o#o##############..........",
    "..########o#ooooooooooo#o#o##########.........",
    ".########o#o#o#o#o#o#ooooooo#o#########.......",
    "######o#o#o#o#o#o###o#o#o#ooo#o#########......",
    "###########o#o#######o#o#o#o#o#o#o#######.....",
    "####################o#o#o#o#o#o#o#o#######....",
    "###########################o#o#o#o#o#######...",
    "############################################..",
    ".###########################################..",
    "..###########################################.",
    "...###########################################",
    ".....#########################################",
    ".........####################################.",
    "................############################..",
    "........................................###..."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54;
    const caw=pulse(t,5,9,13,18)+.72*pulse(t,17,22,24,29);
    const y=-R(3*caw);
    paint(body);
    paint(skull,0,y);
    paint(t===34||t===35?blink:eye,0,y);
    for(let j=0;j<R(caw*11);j++)stroke(87+j,36+y+j,110-j,36+y+j,1);
    rotate(lower,86,35,.42*caw,0,y+R(2*caw));
    paint(bill,0,y);
    if(caw>.55)stroke(95,40+y,105,41+y,caw>.85?1:0,'o');
    return canvas;
  };
})();
return crow_mono;
}
]);
