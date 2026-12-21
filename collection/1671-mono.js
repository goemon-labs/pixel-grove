window.pixelBatch("1671-mono",[
function(){
const moose_mono = (() => {
  // ヘラジカ　12fps・76コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: 0, y: 28, rows: [
    "......................................................##############.............................",
    "..................................................#####################..........................",
    "................................................#########################........................",
    "..............................................#############################......................",
    "............................................################################.....................",
    "...........................................#########o#o#o#o#o#o#o#o#o########....................",
    ".........................................#####################################...................",
    ".......................................#########o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "....................................############################################.................",
    "..........................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "....................#################################o#o##########################...............",
    ".................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "...............################################o###o###o###o#######################..............",
    "...###........####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "..######.....##########################o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.............",
    ".#########..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "###################################o###o###o###o###o###o###o###o###o#################............",
    "####o#o#########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "###o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################...........",
    "####o#o#o#o###o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "###o###o###o#########o#o#o#o###o###o###o###o###o###o###o###o###########################..........",
    "####o#o#o#o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "#####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################..........",
    ".###o#ooo#o#o####oooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".######oo##o#####o#o###o###o###o###o###o###o###o###o###o################################.........",
    "..####o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################.........",
    "....####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".....######o###o###o###o#o#o###o###o###o###o###o###o####################################.........",
    "......########o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################################.........",
    "........####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".......####o#####o#o###o###o###o###o###o###o###o########################################.........",
    ".....#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "....#######o#####o#o#o#o#o#o#o#o###o#o#o#o###o#o#o######################################.........",
    "....####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...########o#######o###o###o###o###o###o###o###o########################################.........",
    "...#####o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...########o#####o#o#o#o#o#o#o#o#o#######o#o#o##########################################.........",
    "...#####o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "...########o#######o###o###o###o#######o###o###########################################..........",
    "...#####o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...##############o#o#o#o#o#o#o#o#o#######o#o###########################################..........",
    "...#####o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...################o###o###o###o#######o###o############################################.........",
    "....####o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    "....#############o#o#o#o#o#o#o###o#####o#o################################################.......",
    ".....#####o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    ".....##############o###o###############o###############o###################################......",
    "......######o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o####......",
    "......###########o###o###o###o###o#################o#####o#########################o#o#####......",
    ".......#####o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#####o#o#o#o#####o#o###.......",
    "........#########################################o###o#o###########################o######.......",
    "........########o###o#o#o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#####o#o#####.......",
    ".........############o###o###o###################################################o#o#o####.......",
    "...........#########o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#######o#o#o#####.......",
    "............###################################################################o###o######.......",
    "..............####o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#############o#o#o#o####........",
    "..............###o###o###o###################################################o#o#o#o#o###........",
    ".............#####o#o#o#o#o#o#########o#o#o#o#o#o#####o#o#o#o#o#o###########o#o#o#o#o####........",
    ".............##################################################################o###o#####........",
    ".............###ooo#o#ooo#o###########################ooo#o#ooo#o######..###o#o#o#o#o####........",
    "............#####o#o#o#o#o#############################o#o#o#o#######....####o#o#o#o####.........",
    "............####ooooooooo#o###...###o#oo##############ooooooooo#####.....###o#ooo#o#o###.........",
    "............####oooo#o#o######...######o###o###########ooo#o#o######.....######o###o####.........",
    "............####ooooooooo####....###o#o#o#o#####...###ooooooooo####......###o#o#o#o#o###.........",
    "............####oooo#o#o#o###....####o#o#o#o###....####ooo#o#o#####......####o#o#o#o#####........",
    ".............###ooooooooo####....###ooo#o#o####....####oooooo#o####......#####o#o#o#o####........",
    ".............####ooo#o#o#####...#####o#o#######....####ooo#o#######.......#####o###o#####........",
    ".............###ooooooooo####...####o#o#o#o###.....####oooooo#o####.......####o#o#o#o#####.......",
    ".............####ooo#o###o###...###o#o#o#o####.....####ooo#o#o#####........####o#o#o#o####.......",
    ".............####oooooo#o####...###oo#o#o#####.....####oooooooo####........#####ooo#o#o###.......",
    ".............####ooo#o#######..####o###o######.....#####oooo#o#####.........###o#o#o######.......",
    "..............###oooooo#o####..####oo########......#####ooooooo####.........####o#o#o######......",
    "..............###ooo#o#o#o####.##############.......####oooo#o#####.........#####o##########.....",
    "..............####ooooooo#####.###o#o#o#o####.......####ooooooo#####.........#####o#o#o#o####....",
    "..............####oooo#o##############ooo#####......####oooo#o######.........#########ooo#####...",
    "..............####ooooooo#########ooooo#o#o#o##.....####ooooooo#####..........####ooooo#o#o#o##..",
    "..............####oooo#o#o####.####o############....####oooo#o######...........####o############.",
    "..............####oooo############o#o#####o#o####...####oooo########..........####o#o#####o#o####",
    "...............##################################...################..........###################",
    "...............###o#o#o#o#o#######o#o#o#####o####...####o#o#o#o#o####..........###o#o#o#####o####",
    "...............########ooo#######################...#########ooo######..........#################",
    "...............###ooooo#o#o#o###################....####ooooo#o#o#o####..........###############.",
    "...............####o###########################......####o##############..........#############..",
    "...............###o#o#o###o#o#o###...................###o#o#o###o#o#o###.........................",
    "..............####o################.................####o################........................",
    "..............##o#o#o#o#####o#o####.................##o#o#o#o#####o#o####........................",
    "...............####################..................####################........................",
    "................###################...................###################........................",
    ".................#################.....................#################.........................",
    "..................###############.......................###############.........................."
  ] };

  const farHorn = { x: 75, y: 2, rows: [
    ".........................#.................",
    "........................###................",
    ".......................#####...............",
    "......................#######..............",
    "......................####o###.............",
    "......................###oo####............",
    ".....................#####o#####...........",
    ".......##............####o#o#####......#...",
    "......####...........#####o#o####.....###..",
    ".....######..........####ooo#o###....#####.",
    "....#########.......####o#o#o#####..#######",
    "....###########.....#####ooo#o####.########",
    ".....###########....####ooo#o#########o####",
    "......###ooo#####...###o#ooo#oo######oo####",
    "......####o#o###########o#ooo#o#####o#o###.",
    ".......####o#o#########ooooo#o#######o####.",
    ".......###o#o#o#######o#ooo#o#o#####o#####.",
    ".......####o#ooo#o###ooooooo#o###ooo#o###..",
    ".......#####o#o#o#o#o#ooo#o#o#o#o#o#o####..",
    "........###o#o#ooo#o#o#ooo#o#o#o#o#o#####..",
    "........####o#o#o#o#o#o#ooo#o#o#o#o#####...",
    "........###o#ooo#ooo#ooooooo#ooo#ooo####...",
    "........####o#o#o#o#o#ooo#o#o#o#o#o####....",
    ".......####o#o#o#o#ooooo#o#o#o#o#o####.....",
    ".......#####o#o#o#o#ooo#o#o#o#o#o####......",
    ".......###oo#ooo#ooooooo#ooo#ooo####.......",
    "......####o#o#o#o#ooo#o#o#o#o#o####........",
    "......#####o#o#ooooo#o#o#o#o######.........",
    ".....#####o#o#o#ooo#o#o#o#o######..........",
    ".....####ooooooooooo#ooo#o######...........",
    "....####o#ooo#ooo#o#o#o########............",
    "...####o#ooooo#o#o#o#o#######..............",
    "..####o#ooo#o#o#o#o########................",
    "..####oo#ooo#ooo#########..................",
    ".#####o#o#o#o##########....................",
    "###o#o#o#o#o#########......................",
    ".#################.........................",
    "..##############...........................",
    "...###########.............................",
    ".......#####..............................."
  ] };

  const face = { x: 44, y: 25, rows: [
    "........................###############........................................",
    "...................#######################.....................................",
    ".................###########################...................................",
    "...............###############################.................................",
    ".............###############o#o#o#o#o##########................................",
    "...........#####################################...............................",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    ".........##################o###o#o#o#o############.............................",
    "........######o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o######............................",
    ".......################o#o#o#o#o#o#o#o#o#o##########...........................",
    "......######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#####...........................",
    ".....##############o###o###o#o#o#o#o#o#o#o#o#########..........................",
    "....######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#####.........................",
    "....#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "...#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#####ooo#ooo#o######........................",
    "...############o###o###o#o#o#o#o###########o#o#o########.......................",
    "..######o#o#o#o#o#o#o#ooo#ooo#oo###########oooooo#o#####.......................",
    "..#############o#o#o#o#o#o#o#o#######o#o#####o#o#o########.....................",
    "..####o#o#o#o#o#o#o#ooo#ooo#ooo###o#ooo#o###ooooooo#o#######...................",
    ".##############o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o##########.................",
    ".#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#########...............",
    ".############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o###########...........",
    ".##########o###o###o###o###o###o###o###o###o###o###o#o#o##############.........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########........",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############......",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    ".##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###########....",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o######....",
    "#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o##########...",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o######..",
    "###############o###o###o###o###o###o###o###o###o#ooo#ooo#ooo#ooo#ooo#o#######..",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#####.",
    "###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo########.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#####ooooooooo######",
    "###############o###o###o###o###o###o###o###o#ooo#ooo#ooo#o#######o#o###########",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooo#########ooo###o######",
    "#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###########o###########",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#########ooo###o######",
    "#######################o###o###o###o###o###o#ooo#o#o#o#o#o#######o#o###########",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#####o#ooo#ooo######",
    ".######################o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo######",
    ".######################o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.",
    "..###################o###o###########################o#o#####o#o#o#o#o########.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################ooooooooo#o#####.",
    "...####################o###o###############o#################o#o#o#o#o#######..",
    "....######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#######ooo#ooo#ooo#o######..",
    ".....##################o#o#o#o###############o#o#ooo#o#o#o#o#o#o#o#o########...",
    "......######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#####...",
    ".......################o###o###o#################o#o#o#o#o#o#o#o#o#########....",
    "........########o#o#o#o#o#ooo#ooo#o#######o#o#o#o#o#o#ooo#ooo#ooo#o#######.....",
    ".........################o###o#o#########################################......",
    "..........##########o#o#ooo#o#ooo#o#####################o#o#o###########.......",
    "............###############o###o#######################################........",
    "...............#####o#o#o#o#o#o#o#o##################################..........",
    "................#########o###o#########......######################............",
    "................####o#o#o#o#ooo#o######............#############...............",
    "................###########o###########........................................",
    "................####o#o#o#o#o#o#o#####.........................................",
    "................######################.........................................",
    "................####o#o#o#o#o#o#o####..........................................",
    "................#####################..........................................",
    "................####o#####o#o#o#####...........................................",
    "................####################...........................................",
    ".................#########o#o######............................................",
    ".................#################.............................................",
    "..................########o#######.............................................",
    "....................#############..............................................",
    ".......................#########...............................................",
    ".......................#######.................................................",
    "........................#####..................................................",
    "..........................#...................................................."
  ] };

  const ear = { x: 33, y: 31, rows: [
    "...###########.......................",
    "..################...................",
    ".####################................",
    "####o#o################..............",
    "#####o#o#o#o#o#o#########............",
    "####o#o#o#o#o#o#o#o########..........",
    ".####o#o#ooooooo#o#o#o######.........",
    ".#####o#o#o#o#ooo#o#o#o######........",
    "..###o#o#o#o#o#o#ooooo#o######.......",
    "..####o#o#o#######o#ooo#o#o####......",
    "...####o#o#o#########ooo#o#o####.....",
    "...#####o#o#o#########o#o#o#o####....",
    "....###o#o#o###########o#ooo#o####...",
    "....####o#o#o###########o#o#o#o####..",
    ".....####o#o#o###########o#ooo#o###..",
    "......####o#o#o###########o#o#o#####.",
    ".......####o#o#o###########o#o#o####.",
    "........####o#o#o###########o#o#o####",
    ".........####o#o#o#o#######o#o#o####.",
    "..........######o#o#o#o#o#o#o######..",
    "...........########o#o#o#o########...",
    "............#####################....",
    "..............#################......",
    "................############........."
  ] };

  const palm = { x: 11, y: 0, rows: [
    "........................................##...........................",
    ".......................................####..........................",
    "...................##.................######.........................",
    "..................####...............########........................",
    ".................######.............####o####........................",
    "................########............###ooo####.......................",
    "................####o####..........#####o#####.......................",
    "................###ooo####.........###ooooo###............###........",
    "...##...........####o#o####.......####o#o#o###...........#####.......",
    "..####..........###ooooo###.......###oooooo####........########......",
    ".######.........####ooo#####.....#####ooooo####.......##########.....",
    "########........###oooooo####....####ooooooo###......#####oo####.....",
    "####o####.......####ooooo####....###o#ooooo#####....####o#o#####.....",
    "####oo#####....####ooooooo###....###oooooooo####...####ooooo####.....",
    ".###o#o#####...#####ooooo#####..####o#ooooo#o###..####o#o#o####......",
    ".####ooo#####..####oooooooo###..###oooooooooo########ooooooo###......",
    ".#####o#o#####.#####ooooo#o#########o#ooooo#o#######o#ooo#o####......",
    "..###oooooo########ooooooooo#######ooooooooooo######ooooooo####......",
    "..####o#o#o#########o#ooo#o#######o#o#ooooo#o#######ooooo#o####......",
    "..####oo#oooo#####ooooooooooo####ooooooooooooo####ooooooooo###.......",
    "...###o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooooo#o#####o#o#o#o#o###.......",
    "...####ooo#ooooooooooooooooooooooo#oooooooooooooooooooooooo###.......",
    "....####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#ooo#o#o#o#o#ooooo#o#o###.......",
    "....####oo#o#ooooooooooooooooooooo#ooooooooooooooooooooooo####.......",
    ".....###o#o#o#o#o#o#o#o#ooo#o#o#o###ooooo#o#o#o#o#ooo#o#o#####.......",
    ".....####ooo#o#ooooooooooooooooooooooooooooooooooooooooooo####.......",
    "......####o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#ooooo#o#o#o###.......",
    ".......###oo#o#o#o#oooooooooooooooooooooooooooooooooooooooo###.......",
    ".......#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "........####oo#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#oooo####......",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###......",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".............######ooooooooooooooooooooooooo#o#o#o#o#o#o#oooo####....",
    "..............##########o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####...",
    "................###############################ooooo#o#o#o#oooo####..",
    ".................#################################o#o#o#o#o#o#o#####.",
    "....................################################oooooo#oooooo####",
    "..........................#######............#########o#o#o#o#o#####.",
    ".................................................#######oooooo#####..",
    "...................................................#######o#o#####...",
    ".....................................................############....",
    ".......................................................########......",
    ".........................................................#####.......",
    "..........................................................###........"
  ] };

  const watch = { x: 75, y: 42, rows: [
    "....#####....",
    "...#######...",
    "..#########..",
    ".###########.",
    ".#####ooo###.",
    ".#####ooo###.",
    "######ooo####",
    "#############",
    "#############",
    ".###########.",
    ".###########.",
    ".###########.",
    "..#########..",
    "...oooooo#...",
    "....#####...."
  ] };

  const blink = { x: 74, y: 47, rows: [
    ".............#.",
    ".##.........###",
    "####......####.",
    ".############..",
    "..##########...",
    "....#######...."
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
    const t=frame%76,nod=pulse(t,6,23,29,51);
    const twitch=pulse(t,46,52,54,61)-.45*pulse(t,59,64,66,70);
    const lower=R(6.5*nod);
    paint(body);
    paint(farHorn,0,lower);
    paint(face,0,lower);
    rotate(ear,64,48,.46*twitch,0,lower);
    paint(palm,0,lower);
    paint(t>=22&&t<25?blink:watch,0,lower);
    return canvas;
  };
})();
return moose_mono;
},
function(){
const cockatoo_mono = (() => {
  // オウム　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 0, y: 57, rows: [
    ".........................................#......................",
    "........................................###.....................",
    ".......................................#####....................",
    "......................................#######...................",
    ".....................................####o####..................",
    ".....................................####o#####.................",
    "....................................####oooo####................",
    "....................................###o#o#o#####...............",
    "...................................####ooooooo####..............",
    "...................................####o#o#o#o#####.............",
    "..................................####oooooooooo####............",
    ".................................####o#o#o#o#o#o#####...........",
    ".................................####ooooooooooooo###...........",
    "................................#####o#o#o#o#o#o#o####..........",
    "................................###oooooooooooooooo####.........",
    "...............................####o#o#o#o#o#o#o#o#o####........",
    "..............................####ooooooooooooooooooo####.......",
    "..............................###o#o#o#o#o#o#o#o#o#o#o####......",
    ".............................####oooooooooooooooooooooo####.....",
    "............................#####o#o#o#o#o#o#o#o#o#o#o#o####....",
    "............................###oooooooooooooooooooooooooo###....",
    "...........................####o#o#o#o#o#o#o#ooooo#o#o#o#o###...",
    "..........................####ooooooooooooooooooooooooooooo###..",
    ".........................####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###.",
    ".........................###oooooooooooooooooooooooooooooooo####",
    "........................#####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o####",
    ".......................####oooooooooooooooooooooooooooooooo####.",
    "......................#####o#o#o#o#o##oooooooo#o#o#o#o#o#o####..",
    "......................###oooooooooooooooooooooooooooooooo####...",
    ".....................####o#o#o#o#o##oooooooo#o#o#o#o#o#o####....",
    "....................####oooooooooooooooooooooooooooooooo####....",
    "...................####o#o#o#o#o##oooooooooo#o#o#o#o#o#####.....",
    "..................####ooooooooo#ooooooooooooo#oooooooo####......",
    "..................#####o#o#o#o##oooooooooo#o#o#o#o#o#o###.......",
    ".................####oooooooo#ooooooooooooo#ooooooooo####.......",
    "................#####o#o#o#o##oooooooooooo#o#o#o#o#o####........",
    "...............####oooooooo#o#ooooooooooo#ooooooooo####.........",
    "..............#####o#o#o#o###ooooooooooo#o#o#o#o#o#####.........",
    "..............###oooooooo#o#ooooooooooo#oooooooooo####..........",
    ".............####o#o#o#o###ooooooooo#o#o#o#o#o#o#####...........",
    "............####ooooooo#o#ooooooooooo#oooooooooo####............",
    "...........####o#o#o#o###ooooooo#o#o#o#o#o#o#o#o###.............",
    "...........###ooooooo#o#ooooooooooooooooooooooo####.............",
    "..........###o#o#o#o####oooo#o#o#o#o#o#o#o#o#o####..............",
    ".........####oooooo#o#ooooooooo#ooooooooooooo####...............",
    "........#####o#o#o###ooo#o#o#o#o#o#o#o#o#o#o####................",
    ".......####oooooo#o#ooooooooo#oooooooooooo#####.................",
    ".......####o#o#####o#o#o#o#o#o#o#o#o#o#o######..................",
    "......###oooooo#o#ooooooooo#ooooooooooo######...................",
    ".....####o#o#####o#o#o#o#o#o#o#o#o#o#######.....................",
    "....####ooooo#o#ooooooooo#ooooooooo#######......................",
    "....###o#o#####o#o#o#o#o#o#o#o#o#o######........................",
    "...###ooooo#o#oooooooooooooooooo######..........................",
    "..#####o#####o#o#o#o#o#o#o#o#o#######...........................",
    ".####oooo#ooooooooo#oooooooo######..............................",
    ".####o#####o#o#o#o#o#o#o#o#######...............................",
    "###oooo#ooooooooo#ooooo########.................................",
    "#########o#o#o#o#o#o#########...................................",
    ".####ooooooooooooo#########.....................................",
    "..#######o#o#o###########.......................................",
    "...###################..........................................",
    ".....##############.............................................",
    "......##########................................................"
  ] };

  const chest = { x: 19, y: 34, rows: [
    "...............................##################...................................",
    "...........................###########################..............................",
    "........................################################............................",
    "......................#####################################.........................",
    "....................##############o#ooo#ooo#oo###############.......................",
    "..................###########oooooooooooooooooooooo############.....................",
    ".................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########...................",
    "...............########ooooooooooooooooooooooooooooooooooo#########.................",
    "..............#######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########................",
    ".............#######oooooooooooooooooooooooooooooooooooooooooo########..............",
    "............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######.............",
    "..........#######oooooooooooooooooooooooooooooooooooooooooooooooo#######............",
    ".........#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...........",
    "........######oooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    ".......#######ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo######.........",
    "......######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######........",
    ".....#######ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo######.......",
    "....######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    "....######ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#####......",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "...#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "..####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####...",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####oo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "######ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..####o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "..#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "...#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "....######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo######.",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#####.",
    ".....#####o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####..",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".......#####o#ooo#ooo#ooo#ooooooooooooooooooooooooooooo#ooooooooooooo#ooo#ooo#####..",
    ".......######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "........######o#ooo#ooo#ooo#ooooooooooooooooooooooooo#ooooooooooooo#ooo#ooo######...",
    ".........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "..........######o#ooo#ooo#ooo#ooooooooooooooooooo#o#ooooooooooooo#ooo#ooo#o#####....",
    "...........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "............######o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#oo#####.....",
    ".............######ooooooooooooooooooooooooooooooooooooooooo#oooooooooooo#####......",
    "..............######o#ooo#ooo#ooo#ooooooooooooooooooooooooo#ooooo#ooo#oo######......",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooo######.......",
    "................########ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#oo######........",
    ".................########oooooooooooooooooooooooooooooooooooooooooooo######.........",
    "...................########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..........",
    "....................#########ooooooooooooooooooooooooooooooooooooo#######...........",
    "......................##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########............",
    ".......................###########ooooooooooooooooooooooooooo##########.............",
    ".........................#############ooo#ooo#ooo#ooo#ooo############...............",
    "............................################oooooo#################.................",
    "..............................###################################...................",
    "................................###############################.....................",
    "...................................#########################........................",
    ".......................................################............................."
  ] };

  const wing = { x: 8, y: 45, rows: [
    "......................................#######..............",
    "...................................#############...........",
    "................................##################.........",
    "..............................#####################........",
    ".............................#########ooo#ooo#o#####.......",
    "...........................########o#o#o#o#o#o#o#####......",
    "..........................#####ooooooooooooooooooo####.....",
    ".........................######o#o#ooooooooooo#o#o#####....",
    "........................####o#ooooooooooooooooooo#oo####...",
    "......................#####o#o#ooooooooooooooooooo#o####...",
    ".....................####oooooooooooooooooooooooooooo####..",
    "....................#####o#ooooooooooooooooooooooooo#o###..",
    "...................####oo#ooooooooooooooooooooooooooo#####.",
    "...................####o#ooooooooooooooooooooooooooooo####.",
    "..................###oooooooooooooooooooooooooooooooooo###.",
    ".................####o#ooooooooooooooooooooooooooooooo#####",
    "................####o#ooooooooooooooooooooooooooooooooo####",
    "................###o#o#ooooooooooooooooooooooooooooooo#####",
    "...............####oooooooooooooooooooooooooooooooooooo####",
    "..............#####o#ooooooooooooo#ooooooooooooooooooo#####",
    "..............####ooooooooooooooooooooooooooooooooooo#o####",
    ".............####o#ooooooo#ooooooooooooooooooooooooooo#####",
    ".............###ooooooooooooooooooooooooooooooooooooooo####",
    "............#####o#ooooooooooo#ooooooooooooooooooooo#o####.",
    "............###oo#ooooooooooooooooooooooooooooooooooo#o###.",
    "...........####o#ooooooooooooooooooooooooooooooooooo#o####.",
    "...........###oooooooooooooooooooooooooooooooooooooooo####.",
    "..........#####o#ooooooooooooooooooo#ooooooooooooo#o#o###..",
    "..........####ooooooooooooooooooooo#ooooooooooooo#ooo####..",
    ".........####o#ooooooooooooooooooo#ooooooooooooo#o#o#####..",
    ".........###ooooooooooooooooooooo#ooooooooooooooooooo###...",
    "........#####o#ooooooooo#ooooo#o#ooooooooooooo#o#o#o####...",
    "........###oo#ooooooooo#o#ooo#ooooooo#ooooooo#o#o#o####....",
    ".......####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".......###ooooooooooo#ooo#o#ooooooooooooooooo#oooo####.....",
    "......#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....#####ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo####......",
    ".....####o#ooooo#o###o#o#o#o#o###o#o#o#o#o#o#o#o####.......",
    ".....###ooooooooo#ooooooooooooooooooooooooooooo####........",
    "....#####o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o####.........",
    "....###oo#ooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo####..........",
    "...####o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o####...........",
    "..####ooooooooooooooooooo#ooooooooooooooooo####............",
    "..#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..####ooo#ooo#ooo#oo##o#o#ooo#ooo#ooo#oo#####..............",
    ".####o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#####................",
    "####oooooooooooo###oo#oooooooooooooo######.................",
    "###o#o#o#o#o#######o#o#o#o#o#o#o#########..................",
    ".#####ooo#########ooo#ooo#ooo##########....................",
    "..###############o#o#o#o#############......................",
    "...################################........................",
    "....########...#################...........................",
    "................############..............................."
  ] };

  const feet = { x: 31, y: 90, rows: [
    "...............................................#.................",
    "...............#............................#######..............",
    "............#######........................#########.............",
    "...........####o####......................###o#o#o###............",
    "..........####o#o####.....................##o#o#o#o##............",
    "..........###o#o#o###.....................###o#o#o###............",
    "..........##o#o#o#o##....................###o#o#o#####...........",
    ".........##ooo#o#o#o##...................##ooo#o#o#o##...........",
    ".........###o#o#o#####...................###o#o#o#####...........",
    ".........##ooo#o#o#o##...................##ooo#o#o#o##...........",
    ".........###o#o#o#####...................#####o#o#######.........",
    ".........####o#o#o#o####...............###################.......",
    ".......#########o#########...........#####o#o#######o#o#####.....",
    ".....####ooo#########ooo####........###o#ooo#o#######ooo#o###....",
    "....####o#o#o#########o#o####......###o#o#o#o###o#o###o#o#o###...",
    "...####o#o#o####oo#####o#o####....###o#o#o#o###ooo#o###o#o#o###..",
    "..####o#o#o#o###o#o#####o#o####...##o#ooo#o###o#o#o#o###ooo#o##..",
    "..###ooo#ooo##ooooooo##o#ooo###..##o#ooo#o#####ooooooo###ooo#o##.",
    ".###o#ooo#######o#o#o###ooo#o###.###o#o#########o#o#o#####o#o###.",
    ".##o#ooo########oo#ooo###ooo#o#####o#o#o##.######o#ooo###o#o#o###",
    "##o#ooo###.#######o#o#####ooo#o###o#o#o##...######o#o#o###o#o#o##",
    "##oo#oo##...#####oooooo###oo#oo###oo#oo##....#####ooooo###oo#oo##",
    "##o#o#o##....#####o#o#o###o#o#o###o#o#o##.......##o#o#o###o#o#o##",
    "###o#o###.......###ooo#####o#o#####o#o##........###ooo#####o#o##.",
    ".###o###........##o#o#o#####o###.###o###.........###o###.###o###.",
    ".#######.........##ooo##.#######..#####..........###o###..#####..",
    "..#####..........###o###..#####.....#.............#####.....#....",
    "....#.............#####.....#.......................#............",
    "....................#............................................"
  ] };

  const crest = { x: 5, y: 8, rows: [
    "........................###########........................................",
    "....................######################.................................",
    "...................###########################.............................",
    "..................##############################...........................",
    ".................###o#o#o#o#o#o#o#o#o#o############........................",
    "............##########oo#ooo#ooo#ooo#ooo#ooo#########......................",
    "........################o#o#o#o#o#o#o#o#o#o#o#o########....................",
    "......###################oooooooooooooooooooooooo########..................",
    ".....###########o#o#o#o#########o#o#o#o#o#o#o#o#o#o#######.................",
    "....######oo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o######...............",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o######..............",
    "....#####ooooooooooooooooooooooooooooooo#o#oooooooooooooo#####.............",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####............",
    "...###########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo####...........",
    "..################o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####..........",
    ".##################ooooo#o#o#ooooooooooooooooooooo#ooooooooooo####.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o####........",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#ooo#ooo####.......",
    ".#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o####......",
    "..####oooooooooooooooooooooooooooooooooooo#ooooooooooooo#ooooooooo####.....",
    "...#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####....",
    "....#####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo###....",
    ".....#####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####...",
    "......#####ooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooo####..",
    ".......#######o#o#o#o#ooooooooooooooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o####..",
    "........#######o#ooo#ooo#ooooooooooooooooooooooo#ooo#o#o#ooo#ooo#ooo#o####.",
    "..........########o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...........#########ooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...............############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########.",
    "..................##################o#o#o#o#o#o#o#o#o#o##################..",
    ".....................###################################################...",
    ".........................############################################......",
    "..............................###############################.............."
  ] };

  const fan = { x: 8, y: 2, rows: [
    "..............................................##..........................",
    "..............................####...........######.......................",
    ".............................########.......#########.....................",
    "............................###########....############...................",
    "...........................##############..####o#o#######.................",
    "...........................####oooo#######.####ooooo######................",
    "................##.........####o#o#o#o#########o#o#o#o#####...............",
    "...............#####........###oooooooo########ooooooooo####..............",
    "..............########......###o#o#o#o#o#######o#o#o#o#o#####.............",
    ".............############...####oooooooooo#####ooooooooooo####............",
    ".............####o#########.#####o#o#o#o#o#####o#ooo#o#o#o#o###...........",
    "..............####ooo###########oooooooooooo###ooooooooooooo####..........",
    "...............####o#o#o#########o#o#o#o#o#o###o#ooooo#o#o#o#####.........",
    "...............####ooooooo#######ooooooooooooooooooooooooooooo####........",
    "................###o#o#o#o#o#####o#o#ooo#o#o#o###o#ooo#o#o#o#o####........",
    "................####ooooooooooo#ooooooooooooooo#ooooooooooooooo####.......",
    ".......###.......####o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#ooo#o#o#o#o###.......",
    "......########...####oooooooooooo#oooooooooooooooooooooooooooooo####......",
    ".....##################o#o#o#o#o#o#o#o#o#ooo#o#o###o#ooooo#o#o#o#####.....",
    "....##################ooooooooooooo#ooooooooooooo#ooooooooooooooo####.....",
    "....#####o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###.....",
    ".....####ooooooo#######oooooooooooooo#oooooooooooooooooooooooooooo####....",
    "......#####o#o#o#o#o#######o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o####....",
    ".......###ooooooooooooooo#ooooooooooooo#ooooooooooo#ooooooooooooooo####...",
    ".......####o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#####...",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".........####o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...###########ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo###..",
    "..###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".################oooooooooooooooo#ooooooooooooooooooooooooooooooooooo####.",
    "###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "####ooooooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####oooooooooooooooooooooo#o#ooooooooooooooooooooooooooo################.",
    "..###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################..",
    "...###ooooooooooooooooooooooooooooooooooooooooooo######################...",
    "...####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####################.........",
    "....####ooooooooooooooooooooooooooooooooo##############...................",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o###############.......................",
    "......######ooooooooooooooooooooo##############...........................",
    ".......########o#o#o#o#o#o#o###############...............................",
    ".........###############################..................................",
    "...........#########################......................................",
    ".............##################...........................................",
    "...................####..................................................."
  ] };

  const head = { x: 29, y: 18, rows: [
    "...................................##################..........................",
    ".............................#############################.....................",
    "..........................###################################..................",
    ".......................########################################................",
    "....................############o#ooo#ooo#ooo#ooo#ooo#o###########.............",
    "...................########oooooooooooooooooooooooooooooooo########............",
    "..................######ooo#ooo#ooo#ooooooooooooooooooo#ooo#oo######...........",
    "................######oooooooooooooooooooooooooooooooooooooooooo######.........",
    "...............#####o#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo######........",
    "..............#####oooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".............####oo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o####......",
    "............####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "...........####oo#ooo#ooooooooooooooooooooooooo#o#o#ooooooooooooo#ooo#o####....",
    "..........####oooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooooooooo###....",
    "..........###oo#ooo#ooooooooooooooooooooooo###o###o###o#ooooooooooo#ooo#####...",
    ".........####ooooooooooooooooooooooooooooo#o#ooooooo#o#o#oooooooooooooooo####..",
    "........####o#ooo#ooooooooooooooooooooooooo#ooo#o#o#o#o#ooooooooooooo#ooo####..",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".......#####ooo#ooooooooooooooooooooooooooo#o#o#ooo#ooo#o#ooooooooooooo#oo####.",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "......####ooo#ooooooooooooooooooooooooooo#ooooooooooooooooo#ooooooooooooo#o####",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "......###oo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#ooo####",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".....###o#ooooooooooooooooooooooooooo#o#ooooooooooooooooooooo#o#ooooooooo#oo###",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "....####ooo#ooooooooooooooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo####",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "....###oo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooo#ooooooooo#o####",
    "....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...#####ooooooooooooooooooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo####",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...###ooo#ooooooooooooooooooooooooooo#o#ooooooooooooooooooooo#o#ooooooooo#o####",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "..####o#ooo#ooooooooooooooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#o#o#ooooooo#ooo###.",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".#####ooo#ooo#ooo#ooo#ooooooooooooooooo#o#ooooooooooooooooo#o#ooooooooooo#####.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "####ooo#ooo#ooo#ooo#ooooo#ooooooooooooooo#o#o#o#ooo#ooo#o#o#ooooooooooo#o####..",
    "##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    ".#########ooo#ooo#ooo#ooooo#o#ooooooooooooo#o#o#o#o#o#o#o#ooooooooooo#oo####...",
    "..######oooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooo###....",
    "...#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooooooo#o#o#o#ooooooooooooo#ooo####....",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "....######ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooooooooooooooooo#ooo####......",
    ".....#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "......##############ooo#ooo#ooooooo#o#o#o#o#ooooooooooooooooooo#ooo####........",
    "........##############ooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "............############o#ooo#ooo#ooooooooooooooooooooooooooo#ooo####..........",
    ".................#########oooooooooooooooooooooooooooooooooooooo####...........",
    "....................########ooo#ooo#ooooooooooooooooooo#ooo#oo#####............",
    "......................#######ooooooooooooooooooooooooooooooo######.............",
    "........................########o#ooo#ooo#ooo#ooo#ooo#ooo########..............",
    "..........................########ooooooooooooooooooooo########................",
    "............................#############oo#ooo#oo############.................",
    "..............................##############################...................",
    ".................................########################......................",
    "....................................#################.........................."
  ] };

  const beak = { x: 85, y: 38, rows: [
    "...........##########..............",
    "........###############............",
    ".......##################..........",
    "......###########o#########........",
    ".....#######################.......",
    "....#####o#o#ooooooo#o#o#####......",
    "...#########ooo#ooo#oo########.....",
    "...######o#ooooooooooooo#o#####....",
    "...#####o#o#o#o#o#ooo#ooo#######...",
    "..#####o#o#ooo#ooo#ooooooo#o####...",
    "..########o#o#o#o#o#o#o#ooo######..",
    "..###o###o#o#o#o#o#o#o#o#ooo#o###..",
    "..########o#o#o#o#o#o#o#o#o#######.",
    "..###o#o#o#ooo#ooo#ooo#ooo#ooo####.",
    ".#########o#o#########o#o#o#o######",
    ".####o###o#######o###o#o#o#o#o#####",
    ".#########################o#o######",
    ".####o###############o#o#o#ooo#####",
    ".##################################",
    "#####o###o###o###o#######o###o#####",
    "###################################",
    "###o#o#o#o#o#o#o#o#o###o#o#o#o#o###",
    "###################################",
    "#########o###o###o#######o###o#####",
    ".##################################",
    "..###o###########o#o#o###o#o#o#####",
    "...###############################.",
    "....#####o#o#o#######o#######o####.",
    ".....############################..",
    "......###############o#####o#####..",
    ".......#########################...",
    "...........####...###o###o#####....",
    "..................#############....",
    "..................#####o#o####.....",
    "..................###########......",
    "..................##########.......",
    "..................#########........",
    "..................########.........",
    "...................######..........",
    "....................####...........",
    ".....................##............"
  ] };

  const watch = { x: 71, y: 38, rows: [
    ".....#######.....",
    "....#########....",
    "...#######ooo#...",
    "..#######ooooo#..",
    ".########ooooo##.",
    ".#######oooooo##.",
    ".#######ooooo###.",
    ".#######ooo#####.",
    "#################",
    ".###############.",
    ".###############.",
    ".###############.",
    ".###############.",
    "..#############..",
    "...###########...",
    "....##ooo####....",
    ".....#######....."
  ] };

  const wink = { x: 71, y: 45, rows: [
    ".##...........##.",
    "####.........####",
    ".#####.....#####.",
    "..#############..",
    "...###########...",
    ".....#######....."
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
    const t=frame%68,alert=pulse(t,6,17,26,40);
    paint(tail);
    paint(chest);
    paint(wing);
    paint(feet,0,2);
    if(alert>.42)stretch(fan,66,33,1,.56+alert*.55);
    else rotate(crest,66,33,.25*alert);
    paint(head);
    paint(beak);
    paint(t>=23&&t<26?wink:watch);
    return canvas;
  };
})();
return cockatoo_mono;
},
function(){
const ricefish_mono = (() => {
  // メダカ　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 0, y: 39, rows: [
    "....##..............................",
    "...#####............................",
    "..########..........................",
    ".##########.........................",
    ".###ooo######.......................",
    ".####o#o#######.....................",
    ".###oooooo#######...................",
    ".###oo#ooo#o#######.................",
    ".###ooo#oooooo########..............",
    ".####o#o###o#o#o#########...........",
    ".###ooooooo#oooooo###########.......",
    ".####o#ooo#ooo#ooo#o#############...",
    ".####oooooooooo#o#ooooo###########..",
    "..###o#o#o#o#o#o#o#o#o#o#o#########.",
    "..###oo#o#ooooooooo#o#oooooooooo####",
    "..#####ooo#o#o#ooo#ooo#o#o#ooo#o####",
    "..####ooooooo#o#o#ooooooo#oooooo####",
    "...####o#o#ooooo#o#o###o#o#o#o#o####",
    "...###ooooooooooooooooo#o#oooooo####",
    "...####ooo#ooo#ooo#ooooooo#ooo#o####",
    "...#####o#o#o#o#o#o#o#oooooooooo####",
    "...####o#o#o#o#o#o#o#o#o###o#o#o####",
    "...####ooooooooooooooooooooooooo###.",
    "...####ooo#ooo#ooo#ooo#o#o#ooo#o###.",
    "...###ooooooooooooooo#o#oooooooo###.",
    "...####o#o#o#o#o###o#o#o#o#o#o#o###.",
    "..####ooooo#o#ooooooooooo#oooooo###.",
    "..#####o#o#ooo#ooo#ooo#o#o#ooo#o###.",
    "..####ooooooooooooo#o#oooooooooo###.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..###oooooooooo#o#ooo#############..",
    ".####o#ooo#ooo#ooo###############...",
    ".####oooooo#ooo#################....",
    ".####o#o###o############............",
    ".###ooo#ooo########.................",
    ".###oo#oo########...................",
    "####oooo######......................",
    "#####o######........................",
    "####o######.........................",
    "#########...........................",
    ".######.............................",
    "..####..............................",
    "...##..............................."
  ] };

  const dorsal = { x: 26, y: 33, rows: [
    ".............#######.......................",
    ".........###############...................",
    "........####################...............",
    ".......#######################.............",
    "......#####ooooooooooo##########...........",
    ".....####o#o#o#o#o#o#o#o#o########.........",
    ".....###ooo#ooo#ooo#ooo#oooo#######........",
    "....#####o#o#o###o###o#o#o#o#o#######......",
    "....###oooooooo#ooo#ooooooooooooo#####.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...####oooooooo#ooooooooo#oooooooooo####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####ooo#ooooooooooooooo#oooooooooooo####.",
    "..#####o###o#o#o#o#o#o#o###o#o#o#o#o#o#####",
    "..###oooooooooooooooooooooooooooo#########.",
    ".####o#o#o#o#o#o#o#o#o#o#o###############..",
    ".####oooooooooooooooo###################...",
    ".####o#o#o#o#o#######################......",
    "####ooooo######################............",
    "#########################..................",
    ".#################.........................",
    "..###########..............................",
    "...####...................................."
  ] };

  const fin = { x: 27, y: 63, rows: [
    "...######.......................................",
    "..#################.............................",
    ".############################...................",
    "########################################........",
    "####oooooooooo###############################...",
    ".###o#o#o#o#o#o#o#o#o#o#######################..",
    ".####ooooooooooooooooooooooooooooo#############.",
    ".####oo#ooo#ooo##oo#o#o#ooo#ooo##oo#ooo#ooo#####",
    "..###ooooooooooo#ooooooooo#ooooo#ooooo#ooooo####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...###oooooooooooooo#ooooooooooooooooooooo####..",
    "...###o#ooo#ooo#ooo##oo###o#ooo#ooo###o#oo###...",
    "...####ooooooo#ooooooooo#ooooo#ooooo#oooo####...",
    "....####o#o#o###o#o#o#o#o#o#o###o#o#o#o#####....",
    "....####oooooo#ooo#ooooo#ooooo#ooooo#ooo####....",
    "....####ooo#o#o#ooo#ooo#ooo#o#o#ooo#ooo####.....",
    ".....###oooooooooo#ooooooooooooooooooo####......",
    ".....#####o#o#o#o#o#o###o#o#o#o#o###o####.......",
    "......###ooo#ooooooooo#ooooo#ooooo#oo####.......",
    "......##############ooo#ooo#ooo#ooo#####........",
    ".......###################oooooooo#####.........",
    "........##############################..........",
    ".........############################...........",
    ".......................############............."
  ] };

  const body = { x: 21, y: 37, rows: [
    ".......................................................##################..........................",
    "..................................................############################.....................",
    ".............................................#####################################............#....",
    "..........................................####################o###o###o##############.......####...",
    ".......................................##############o#o#o#o#o#o#o#o#o#o#o#o#o###################..",
    "....................................############o#o#o#o#o#o#o#o#o#o#o###########o#################.",
    ".................................###########oo#o#o#o#ooooooooooooooo#############oo##########o####.",
    "..............................##########o#o###o##oooooooooooo#o#o#o####ooooooo####o#o#######o####..",
    "...........................##########ooo#o#o#ooooooooooooooo#ooo#o###ooo#######o###o#ooo#ooo#####..",
    ".........................###########o#o#o#ooooooooooooo#o#o#o#o#o###oo##############o#o#o#o#o###...",
    "......................##########oo#o#o#ooooooooooooooooooooooooo###oo################oooooooo###...",
    "...................###########o###o##oooooooooo#o#o#o#o#o#o#o#o###ooo########ooo##o###o#o#o#####...",
    "................##########oo#o#o#o#ooooooooo#ooo#ooo#ooo#ooo##o###oo########ooooo########o######...",
    "............############o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o##ooo#######oooooo##o#############..",
    "........#############ooo#o#o#o#ooooooooooooooooooooooooooooo#oo##oo########oooooo############o####.",
    "...###############o###o###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o##oo########ooooo######o#####o#o####",
    "..#############o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#oo##oo##oo###################oo#ooo#oo####",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###################o#o#o#o#o####",
    "###ooooooo#o#o#o#o#ooooooooooooooooooooo#o#o#o#oooooooooooo#ooo##oo###################ooooooooo###.",
    "####o#o###o###o###o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o##ooo###############o##o#ooo#o#####.",
    "###o#ooo#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oooooo#ooo###oo##################oooooo#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#oooo##ooo#############o##oooooo#o####..",
    "###o#o#o#o#o#o#ooooooooooo#oooooooooooooooooooooooooooooooo#oooo###oo################oooooooo####..",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o###oo###ooo########ooo#o#o#o###...",
    "###o#ooooooooooo#ooooooooooooooo#ooooooo#oooooooooooooooooo##ooooo###ooo#######o###ooooooooo####...",
    "####o#ooooooooooo#ooooooooo#oooooooooooooooooooooooooooooooo#oooooo####ooooooo####ooooooo#o####....",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo#############oooooooooo###.....",
    "####o#o#o#o#ooo#o#ooooooooooooo#ooooooooooooooooooooooooooooo##ooooooo#########oooooooo#o#####.....",
    "###o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooo#####......",
    ".#############o#ooooooooooooooooooooooooooooooooooooooooooooooo##oo#ooooooooooooooooo#o#####.......",
    "..###############oooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo####........",
    "...#################o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.........",
    "..........#############o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..........",
    "...............###########o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####...........",
    "..................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    ".....................###########o#o#o#o#ooo#ooooooooooooooooooooooooooo#ooo#o#o######..............",
    "........................###########o#ooo#ooo#ooooooooooooooooooooooooooo#ooo########...............",
    "..........................############o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#########.................",
    ".............................###############ooooooooooooooooooooooooo###########...................",
    "................................##############################################.....................",
    "....................................#######################################........................",
    ".........................................###############################...........................",
    "...............................................###################................................."
  ] };

  const pectoral = { x: 57, y: 56, rows: [
    "..............##########...",
    "............#############..",
    "..........######o#ooo#####.",
    ".........####ooooooooooo###",
    "........####o#o#o#o#o#o####",
    ".......###oooooooooo#ooo##.",
    "......####ooo#ooo#o#o#o###.",
    ".....###oooooooo#oooooo##..",
    "....####o#o#o#o#o#o#o####..",
    "...###oooooooo#ooo#oo###...",
    "..####ooo#ooo#ooo#oo###....",
    "..##oooooo#ooo#ooooo##.....",
    ".###o#o###o#o#o#o#o###.....",
    ".##ooooo#ooo#oooo####......",
    ".##oo#ooo#ooo#oo####.......",
    "###oooooooooooo###.........",
    "####o#o#o#o#o####..........",
    "##ooooooooo#####...........",
    "##ooo#########.............",
    ".###########...............",
    "..#######.................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 22, 1, 1);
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
    const phase=(frame%42)*PI/21,dx=R(3.3*sin(phase)),y=R(2.2*sin(phase+.65));
    rotate(tail,30,60,.25*sin(phase*2),dx,y);
    rotate(dorsal,48,51,.18*sin(phase*2-1),dx,y);
    rotate(fin,59,67,-.16*sin(phase*2-1),dx,y);
    paint(body,dx,y);
    rotate(pectoral,78,60,-.35*sin(phase*2-.32),dx,y);
    return canvas;
  };
})();
return ricefish_mono;
},
function(){
const loach_mono = (() => {
  // ドジョウ　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const fish = { x: 0, y: 36, rows: [
    "..........................................................................#####################..........................",
    ".................................................................###################################.....................",
    "............................................................###########################################..................",
    ".........................................................################################################................",
    "......................................................#########################+++++++++###################..............",
    "....................................................###################++++++++++++++++++++++++++o###########............",
    "..................................................#################++++++++++++++++++++++++++ooooooooo#########..........",
    "..........######.................................##############+++++++++oooooooooooooo++o++ooooooo#ooooo########.........",
    "........############...........................#############++++++++oooo++#+++++++++++####oooo#########oo+#######........",
    ".......###############........................############+++++++++++++#######++++++++++ooooo###########oo++######.......",
    "......##################....................###########++++++++#++++++#########+++++++++oooo#########o###oo++######......",
    ".....#####o#o#o#o#########...............############++++++++#####++++o#######o+++++++++ooo#######ooooo###o+++######.....",
    "....###o###o###o###o#######...........############++++++++++#######++###########+++++++oooo#######oooooo##oo+++######....",
    "...#####o#o#o#o#o#o#o#o######.....##############+++++++++++#########++o#######o+++++o++oooo#######ooooo###oo++++#####....",
    "..#####o#o#o#o#o#o#o#o#o######################+++++++#++++++#######+++#########+++#####oooo##########o####oo+++++#####...",
    "..####ooo#o#o#o#o#o#o#o#o##################+++++++o#####o++++#####+++++#######o#o######oooo###############oo++++++#####..",
    ".######o#o#o#######o####################++#++++++#########+++++#++++++#o###o#+++++#####oooo###############oo++++++#####..",
    ".###o#o#o#ooo#o#o#o#################++++o###o++++#########+++++++#o#o#o+++++++o+++++o++#ooo###############o++++++++#####.",
    ".####o#o#o#o###o#o#o############+++++++#######++#############o###+++++++++++#####+++++##oooo#############oo++++++++#####.",
    "####o#ooo#o#o#ooo#o###+++++++#####++++++o###o++++#########o#++++++++o++++++#######+++#o#ooooo###ooo#####oo++++++++++####.",
    "#######o#o#####o#o#o##++++++#######+++++++#+++++##########++++++++#####+++#########++###++oooo#########oo+++++++++++#####",
    "####o#o#o#o#o#o#o#oo##+++++#########++++++o#o#o#o+o#####o++#+++++#######+++#######+++#o#+++ooooooo#ooooo++++++++++++#####",
    "#####o#o#o#####o#o#o#o++++++#########o###o#++++++++++#+++#####++++#####+++++#####++++###+++++ooooooooo+++#######++++#####",
    "####o#ooooo#o#o#o#oooo+++++#o#####o+++++o###o+++++++++++o#####o+++++o+++++++++o++++++#o#++++++ooooooo+++#########+++#####",
    "#######o#######o#o#o###o###++++#++#++++#######+++++++++#########+++++++++++++++++++++####+ooooooooooooo###########++#####",
    "####o#o#o#o#o#o#o#oooo++o###o+++o###o+o#######o+++++++++o#####o++++++++++++++++++++++oo###oooooooooooooo##+++++####+#####",
    "#####o#o#o#####o#o#o#o+#######++++#++++#######+++++++++++#####+++++++++++++++++ooooooo#####oooooooooooooooo+++++##+#####.",
    "####o#ooooo#o#ooo#o#oo++o###ooooooooooooo###o++++++++++++++#+++++++++++oooooooooooooooo#o#o#ooooooooooooooooo++++++#####.",
    "#######o#######o#o#o##++oo#o#ooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooo##ooooo#oooooooooooooo+++#####..",
    "####o#o#o#o#o#ooooo###++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++#######..",
    "#####o#o#o#####o#o####++oooooooooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#oooooooooo++++++++++#######...",
    ".###o#ooooo#o#o#o#o####+++++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++#########....",
    ".######o###o#######o#####++++++++++ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo++++################......",
    ".#####o#o#o#o#o#o#o###########+++++++++ooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++################.......",
    "..###o#o#o#o#o###o#o###############+++++++ooooooooooooooooooooooooooooooooooooooooooooooo++++++#################.........",
    "..####o#o#o#o#o#o#o#o#o###############+++++++oooooooooooooooooooooooooooooooooooooooo++++++++#################...........",
    "...####o###o###o###o####################++++++++oooooooooooooooooooooooooooooooooo+++++++++###############...............",
    "....######o#o#o#o#########################+++++++++oooooooooooooooooooooooooooo+++++++++###########......................",
    ".....#####################.......############++++++++++ooooooooooooooooooo+++++++++++############........................",
    "......#################.............############++++++++++++++ooooo+++++++++++++++#############..........................",
    "........############..................###############++++++++++++++++++++++++###############.............................",
    "..........#####..........................##################++++++++++++###################...............................",
    "...........................................############################################..................................",
    "..............................................######################################.....................................",
    "..................................................##############################.........................................",
    ".......................................................####################.............................................."
  ] };

  const paddle = { x: 59, y: 59, rows: [
    "..............########.....",
    "...........#############...",
    ".........########o#######..",
    "........######o#o#o#o#o###.",
    ".......####o#ooo#ooo#ooo###",
    "......####o#o#o#o#o#o#o####",
    ".....####o#o#o#ooooo#o#o##.",
    "....####o#o#o#o#ooo#o#o###.",
    "...###oo#ooooooooooo#o###..",
    "..####o#o#ooo#ooo###o####..",
    ".####o#o#ooooo#o#o#o####...",
    ".###o#o#ooo#o#o###o#o###...",
    ".##o#ooooooo#ooo#ooo###....",
    "####o#ooo#o#o#o#o#o###.....",
    "###o#ooooo#o#o#o#o####.....",
    "##o#o#o#o#o#o#o#o####......",
    "##oo#ooo#ooo#ooo####.......",
    "##o#o#o#o#o#o#o####........",
    "###o#o#o#o#o#o####.........",
    ".#####o#o#o######..........",
    "..##############...........",
    "....##########............."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave=(frame%44)*PI/22;
    paint(fish,0,0,(x,y,c)=>{
      const u=(x-60)/2.2,amount=max(0,16-u)/41;
      const v=y+R(10*amount*sin(u*.14+2.6+wave));
      const n=y<47?8:y<56?4:y<66?5:2;
      dot(x,v,c==='+'?shade(x,v,n):c);
    });
    rotate(paddle,78,62,.33*sin(wave+2.2),0,R(2.2*sin(wave+3.7)));
    const twitch=R(2.2*sin(wave));
    stroke(99,64,95+twitch,74,1);
    stroke(95+twitch,74,89+twitch,79,1);
    stroke(104,63,106,75,1);
    stroke(106,75,100-twitch,83,1);
    stroke(109,63,115,69,1);
    stroke(115,69,115+twitch,79,1);
    stroke(111,62,120,65+twitch,1);
    return canvas;
  };
})();
return loach_mono;
},
function(){
const cricket_mono = (() => {
  // コオロギ　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const farLegs = { x: 32, y: 46, rows: [
    "......................#.............................................................",
    "....................#####...........................................................",
    "....................######..........................................................",
    "...................###o###..........................................................",
    "...................########.........................................................",
    "..................##o#o#o##.........................................................",
    "..................##########........................................................",
    "..................####o#####........................................................",
    "..................###########.......................................................",
    ".................###o###o#o##.......................................................",
    ".................#############......................................................",
    ".................#########o###......................................................",
    "................###############.....................................................",
    "................##o#o##.##o#o##.....................................................",
    "................#######.########....................................................",
    "................##o####..#######....................................................",
    "...............#######...########...................................................",
    "...............###o###....##o#o##...................................................",
    "...............#######....########..................................................",
    "..............####o##......###o###..................................................",
    "..............#######......########.................................................",
    "..............##o#o##.......##o#o##.................................................",
    "..............#######.......########................................................",
    ".............#######.........#######................................................",
    ".............#######.........########...................#...........................",
    ".............###o###..........##o#o##.................#####.........................",
    "............#######...........########..#.............######........................",
    "............##o####............###o########..........########.......................",
    "............#######............######.#####..........#########......................",
    "...........###o###..............########o###..........##o#o###......................",
    "...........#######................#..#######..........#########.....................",
    "...........###o###...................#######...........###o#####....................",
    "...........#######...................#######............#########...................",
    "..........##o#o##...................##o#o##..............###o#o###..................",
    "..........#######...................#######...............#########.................",
    "..........####o##...................##o####................###o####.................",
    ".........#######....................#######................#########................",
    ".........###o###....................##o#o##.................####o####...............",
    ".........#######....................#######..................#########..............",
    ".........#######...................###o####...................####o####.............",
    "........#######....................#######.....................#########............",
    "........##o#o##....................###o###......................##o#o###............",
    "........#######....................########......................########...........",
    ".......###o###.....................###o####......................#####o##########...",
    ".......#######......................########......................#################.",
    ".......###o###......................####o####......................###o#o#o#o#o#o##.",
    "......########.......................#########......................################",
    "....######o##.........................####o########..................#####o###o####.",
    "..###########..........................##############.................#############.",
    ".###o#o#o###............................##o#o#o#o#o##...................#########...",
    ".###########............................##############..............................",
    "##o###o####..............................#####o###o##...............................",
    ".########.................................###########...............................",
    ".######.....................................#######.................................",
    "...##..............................................................................."
  ] };

  const abdomen = { x: 3, y: 45, rows: [
    "...............................................................###############..................",
    ".........................................................#########################..............",
    ".....................................................###############################............",
    ".................................................#####################################..........",
    "..............................................#########################################.........",
    "..........................................###############################################.......",
    ".......................................################o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "....................................#######################################################.....",
    "..................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...............................##############################################################...",
    "............................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".........................#####################################################################..",
    ".......................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...................############################################################################.",
    "..##.............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".#####........##################################################################################",
    "########....#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###############################################################################################",
    "..#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...#############################################################################################",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....############################################################################################",
    "...####o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "....############################################################################################",
    "....#####o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".....##########################################################################################.",
    ".....######o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......########################################################################################..",
    ".......######o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "........##############o#######o#######o#######o#######o#######o##############################...",
    ".......############o#ooo#o#o#ooo#o#o#ooo#o#o#ooo#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....#########################################o#######o#######o############################.....",
    "...################o#o#ooo#o#o#ooo#o#o#ooo#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..########################o#######o#####o#######o#######o#######o########################.......",
    ".##########...#######o#o#ooooo#o#ooo#o#o#ooo#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o######........",
    "..######.......#############o#######o#######o#######o#####o#######o####################.........",
    "...##...........#########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#ooo#o#o#o#o########..........",
    "..................##################################################o################...........",
    "....................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.............",
    "......................############################################################..............",
    "........................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    "...........................####################################################.................",
    ".............................###############################################....................",
    "................................##########################################......................",
    "....................................###################################.........................",
    "........................................############################............................",
    "..............................................################.................................."
  ] };

  const backWing = { x: 10, y: 39, rows: [
    ".....................................######........................",
    "................................################...................",
    ".............................#####################.................",
    "..........................##########################...............",
    "........................##########o#o#o#o#o#o#########.............",
    ".......................##########o###o###o###o##########...........",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "....................#######o###o###o###o###o###o###o######.........",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".................########o###o###o###o###o###o###o###o######.......",
    "................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o####......",
    "...............####o###o###o###o#o#o###o###o###o#o#o###o######.....",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "............#####o###o###o#o#o###o###o###o###o###o###o###o######...",
    "...........#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..........#####o###o#o#o###o###o###o###o###o###o###o###o###o######.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "........#####o###o#o#o###o###o###o###o###o###o###o###o###o###o####.",
    ".......#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......#####o###o###o###o###o###o###o###o###o###o###o###o########...",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    "....#####o###o###o###o###o###o###o###o###o###o###o############.....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.......",
    "..#####o###o###o###o###o###o###o###o###o##################.........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################............",
    ".####o###o###o###o###o###o#########################................",
    "##############################################.....................",
    ".#######################################...........................",
    "..##############################...................................",
    "...#################..............................................."
  ] };

  const wing = { x: 9, y: 47, rows: [
    "....................................###########..................",
    "................................###################..............",
    ".............................########################............",
    "...........................############################..........",
    "........................###########o#o#o#o#o#o#o#########........",
    ".......................#########o#o#o#o#o#o#o#o#o#o########......",
    ".....................########o#o#ooooooo#o#o#ooooo#o#o######.....",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "..................#######o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o####...",
    "................######o#o#o#o#o#o#o#o#o###############o#o#o####..",
    "...............######o#o#o#o#o#o#o####################oo###o####.",
    ".............#######o#o#o#o#o#o################o############o####",
    "............#####o#o#o#o#o#o#############ooo#ooo#o#o#############",
    "...........#####o#o#o#o#o###########o#o#o#o#o#o#o#o###o#o###o###.",
    "..........#####o#o#o#o#########ooo#ooo#o#o#o#o#o#o###o#o#o#o####.",
    "........######o#o#o########oo#ooo#o#o#o#o#o#o#o#####o#o#o#o#####.",
    ".......######o#o######o##ooo#o#o#o#o#o#ooo#ooo###o#o#o#o#o#####..",
    "......######o#o#######o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####...",
    ".....####o#o#########o#o#o#o#ooo#ooo#o#o#####o#o#o#o#o#o#####....",
    "....####o#########o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####.....",
    "...####o#######o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####......",
    "..####o#######o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#####.......",
    ".####o#####o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#######........",
    "####o#o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "..##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.............",
    "...##############o#o#o#o#o#o#o#o#o#o###############..............",
    ".....###########################################.................",
    "........#####################################....................",
    "..............##########################.........................",
    "........................######..................................."
  ] };

  const legs = { x: 5, y: 31, rows: [
    "....................................#######..............................................................",
    ".................................############............................................................",
    "................................##############...........................................................",
    "...............................#########o#######.........................................................",
    "...............................######o#o#o#o#####........................................................",
    "..............................##########o#o#o#####.......................................................",
    "..............................#####o#ooooooooo#####......................................................",
    "..............................######o#o#o#o#o#o#####.....................................................",
    ".............................######o#ooo#o#ooooo#####....................................................",
    ".............................#################o#o#####...................................................",
    ".............................####o###o#o#o#o#ooooo#####..................................................",
    "............................####o#######o###o###o#######.................................................",
    "............................###o#o###o#o#o#o#o#ooooo####.................................................",
    "............................######o#############o#o######................................................",
    "............................###o#o#o###o#o#####o#ooooo####...............................................",
    "...........................#####o###o###o#######o#o#o######..............................................",
    "...........................####o#o#oo####o#o###o#ooooo#o###..............................................",
    "...........................###o###o#o###############o#######.............................................",
    "........................#####o#o#o#o#####o#o#####o#ooooo#####............................................",
    ".......................#########o###########o#######o#o#o####............................................",
    "......................#######o#o#ooo#######o#o#####ooooo#o###............................................",
    ".......................#######o###o###################o#o#####...........................................",
    "........................#####o#o#oo###..###o#o#o###o#ooooo####...........................................",
    ".........................###o###o#o###..####o#######o#o#o######..........................................",
    ".........................####o#o#o####...####o#o#####o#o#o#####..........................................",
    "........................######o######.....#####################..........................................",
    ".....................######o#o#o#o###.....#####o#o###o#o#o#o####.........................................",
    "....................########o###o####......#####o#######o###o###.........................................",
    "...................########o#o#ooo###......####o#o#####ooo#o#####........................................",
    "....................##########o#o###........#####################........................................",
    ".....................######o#o#o####........#####o#o#####ooo#o###........................................",
    "......................######o###o###.........###o###o###o#o#o#####.......................................",
    "......................###o#o#o#o###..........####o#o#o#o#o#o#o####.......................................",
    "......................####o###o####..........#####################.......................................",
    "...................##.###o#o#ooo###...........#####o#o#o#o#o#o#####......................................",
    "..................######o###o#o####............#####o###o###o######......................................",
    ".................########o#o#oo###.............####o#o#o#o#o#o#o####.....................................",
    "..................########o###o###..............####################.....................................",
    "...................######o#o#o####...............####o#o#o#o#o#o####.....................................",
    "....................####o###o####.................######o###o###o####...................#................",
    "....................###o#o#ooo###.................#####o#o#o#o#o#####.................#####..............",
    "...................###o###o#o####..................#################.................#######.............",
    "................#######o#o#oo###....................#####o#o#o#o####................#########............",
    "...............#########o###o###.....................###############...............#####o####............",
    "..............#########o#o#o####.......................#############...............####o#o####...........",
    "...............#######o###o#####........................#############.............####o###o###...........",
    "................#####o#o#ooo###.........................#####ooo#o###.............###ooo#o###............",
    "..................######o#o####.........................####o###o###..............####o#o####............",
    ".................####o#o#ooo###........................####ooo#o####.............####o#o####.............",
    ".................#####o###o###........................####o###o####..............#####o#####.............",
    "..............##.####o#o#o####.......................####ooo#o####..............###o#o#o###..............",
    ".............#######o###o#####......................####o###o####...............####o######..............",
    "............#######o#o#ooo###......................####ooo#o####...............####ooo#o###..............",
    ".............#########o#o####.....................####o#o#o####................###o###o###...............",
    "..............#####o#o#ooo###....................####ooo#o####.................####o#o####...............",
    "...............#####o###o####....................###o#o#o#####................####o#o####................",
    "...............####o#o#o####....................###ooo#o#####.................###ooo#o###................",
    "...............###o###o#####...................#####o#o#####.................#####o#####.................",
    "...........###.####o#ooo####..................#####o#o#####..................####o#o####.................",
    "..........##########o#o####...................####o#o#####..................####o###o###.................",
    ".........########o#o#ooo###..................####o#o#####...................###ooo#o####.................",
    "..........########o###o####..................#####o######...................####o#o#####.................",
    "...........######o#o#o####....................###ooo#o####...................####ooo#o###................",
    ".............###o###o#####....................######o######..................#####o#o#####...............",
    "............#####o#o#o####.....................####ooo#o####..................#####o#o#####..............",
    "......############o#o#o###......................####o#o#####...................#####o#o####..............",
    "...############o#o#ooo###........................####ooo#o###...................###o#o#o####.............",
    "..##########o###o###o####.........................####o#o############............###o###o###########.....",
    ".######o#o#o#o#o#o#o#o###.........................#####o#o#############..........####ooo#o############...",
    ".#####o###o###o###o#####...........................#####o#o#############..........####o###o############..",
    ".####o#o#o#o#o#o#o#o####............................###o#o#o#o#o#o#o#####..........####o#o#o#o#o#o#o####.",
    "####o###o###o###o#######.............................###o###o###o###o####...........####o###o###o###o###.",
    ".####o#o#o#o#o#o#o#o###..............................####o#o#o#o#o#o#o####..........#####o#o#o#o#o#o#o###",
    ".#####o###o###o########...............................####o###o###o######............#####o###o###o#####.",
    ".######o#o#o##########.................................####o#o#o#o#o#####.............#####o#o#o#o#o####.",
    "..###################...................................################...............################..",
    "...###############.......................................##############.................##############...",
    "......######...............................................##########.....................##########....."
  ] };

  const head = { x: 66, y: 35, rows: [
    "....................#############...................",
    ".................####################...............",
    "...............########################.............",
    ".............############################...........",
    "...........###############o#o#############..........",
    "..........##################################........",
    ".........#######o#o#o#o#o#o#o#o#o#o#o########.......",
    "........#######o###o###o###o###o###o##########......",
    ".......#######o#o#o#o#ooo#ooooooooo#o#o#o#####......",
    "......#############ooooo#o#o#o#####o###########.....",
    ".....#######o#o#oooooooooooo#########oo#o#o#####....",
    "....#######o###ooooooooo#o#############o###o#####...",
    "....######o#o#ooooooo#ooo###############o#o######...",
    "...##########ooooo#o#o#o##########ooo####o########..",
    "...#####o#o#ooooo#o#oooo#########ooooo###oo#o#####..",
    "..#####o###ooooo#o#o#ooo#########ooooo###ooo######..",
    "..######o#ooooooo#ooooo#########oooooo####ooo######.",
    "..#######ooooo#o#o#o#o##########ooooo######o#######.",
    ".#####o#ooooo#o#o#ooooo#########ooo#######ooo#o####.",
    ".######o#ooo#o#o#o#o#oo###################oo#######.",
    ".#####o#o#ooo#ooo#ooooo###################ooo#o#####",
    "#########o#o#o#o#o#o#o#####################o########",
    "######o#o#o#o#o#o#ooooo###################ooo#o#####",
    "#######o#o#o#o#o#o#o#ooo#################ooo########",
    "######o#o#ooo#ooo#oooooo#################oooo#o#####",
    "#########o#o#o#o#o#o#o#o#################o##########",
    "####o#o#o#o#o#o#o#o#ooooo###############ooo#o#o#####",
    "#######o###o#o#o#o#o#ooo#o#############o#o#o########",
    "######o#o#o#o#ooo#ooo#oooooo##ooo####oooo#o#o#o#####",
    "###################o#o#o#o#o#o#####o#o#o###########.",
    "######o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o####.",
    "#######o###o###o###o###o##oo#ooo#ooo###o###o#######.",
    ".#####o#o#o#o#o#o#ooo#o#o#o#ooooooo#o#o#o#o#o######.",
    ".##################################################.",
    ".#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..#####o###o###o###o###o###o###o###o###o###o######..",
    "..######o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#####..",
    "...##########################o###################...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...",
    "....#######o###o###o###o###o###o###o#############...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######..",
    ".....##############################################.",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..",
    ".......########o###o###o###o###o###o###o######..#...",
    "........########o#o#o#o#o#o#o#o#o#o#o########.......",
    ".........###################################........",
    "...........################################.........",
    ".............############################...........",
    "...............########################.............",
    ".................####################...............",
    "....................#############..................."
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
    const t=frame%62,sing=pulse(t,4,10,28,35),brush=sing*sin(t*PI/2);
    paint(farLegs);
    rotate(backWing,68,60,.34*sing-.06*brush);
    paint(abdomen);
    rotate(wing,68,60,.22*sing+.08*brush);
    paint(legs);
    const twitch=R(6*sin(t*PI/31));
    stroke(92,49,83+twitch,33,2);
    stroke(83+twitch,33,68+twitch,21-twitch,1);
    stroke(68+twitch,21-twitch,49,21-twitch,1);
    stroke(49,21-twitch,40,26-twitch,1);
    stroke(99,49,104-twitch,33,2);
    stroke(104-twitch,33,113-twitch,23,1);
    stroke(113-twitch,23,119-twitch,23,1);
    paint(head);
    return canvas;
  };
})();
return cricket_mono;
},
function(){
const slug_mono = (() => {
  // ナメクジ　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const leftEye = { x: 54, y: 19, rows: [
    "............#######......................",
    ".........#############...................",
    "........###############..................",
    "......#######o#o#o#######................",
    ".....#####ooooooo#ooo#####...............",
    "....#####o#o###############..............",
    "...####oooo#################.............",
    "...####o#o##################.............",
    "..###oooo####################............",
    ".####o#o###########ooo########...........",
    ".###oooo##########ooooo#######...........",
    ".####o#o##########ooooo#######...........",
    "###ooooo##########ooooo####o###..........",
    "###o#o#o###########ooo#####o###..........",
    "###oooo########################..........",
    "###o#o#o###################o###..........",
    "###ooooo###################o###..........",
    "###o#o#o###################o###..........",
    "###ooooo###################o###..........",
    ".####o#o######################...........",
    ".###ooooo#################o###...........",
    ".####o#o#o###o#o#o#o#####o####...........",
    "..###oooooo#############oo###............",
    "...####o#o#o###########o####.............",
    "...####oooooooooo#oooooo####.............",
    "....#####o#o#o#o#o#o#o#####..............",
    ".....#####ooooooooooo#####...............",
    "......#######o#o#o########...............",
    "........##############oo###..............",
    ".........##########o#o#o###..............",
    "..........####o#o#o#o###o###.............",
    "..........###o#o#o#o#o######.............",
    "...........###ooo#ooo#o#o####............",
    "...........####ooo#o#o###o####...........",
    "............####o#o#o#o#o#o###...........",
    "............###o#o#o#o#o###o###..........",
    "............###oooooo#ooo#ooo###.........",
    ".............####ooo#o#o#o#o####.........",
    "..............####ooo#o#o#o#o####........",
    "..............###o#ooo#o#o###o####.......",
    "...............###ooo#ooo#ooo#o###.......",
    "................###o#o#o#o#o###o###......",
    "................####ooo#o#o#o###o###.....",
    ".................####ooo#o#o#o#o#o###....",
    "..................####ooo#ooo#o#o####....",
    "..................###o#ooo#o#o###o####...",
    "...................###o#ooo#o#o#o#o###...",
    "....................###o#o#o#o#o###o###..",
    "....................###oooooo#ooo#ooo###.",
    ".....................####ooo#o#o#o#o####.",
    "......................####ooo#o#o#o#o###.",
    "......................###o#ooo#o#o###o###",
    ".......................###ooo#ooo#ooo####",
    "........................###o#o#o#o#o####.",
    "........................####o#o#o#o#o###.",
    ".........................####o#o#o#o####.",
    "..........................####ooo#oo###..",
    "...........................###########...",
    "............................#########....",
    ".............................#######.....",
    "................................#........"
  ] };

  const rightEye = { x: 90, y: 19, rows: [
    "................#####..........",
    ".............###########.......",
    "............#############......",
    "..........#######o#o#######....",
    ".........#####oooooo#oo#####...",
    ".........####o#o############...",
    "........###ooooo######oooo###..",
    ".......####o#o#######ooooo####.",
    ".......###oooo#######ooooo####.",
    ".......####o#o#######ooooo####.",
    "......###ooooo########ooo##o###",
    "......###o#o###################",
    "......###ooooo#############o###",
    "......###o#o#o#############o###",
    "......###ooooo#############o###",
    ".......####o#o################.",
    ".......###oooooo#########oo###.",
    ".......####o#o#o#########o####.",
    "........###oooo#o#o#o#o#oo###..",
    ".........####o#o#o#o#o#o####...",
    ".........#####ooooooooo#####...",
    ".........########o#o#######....",
    "........####o#############.....",
    "........###ooo#o#####o###......",
    ".......###ooo#ooo#ooo####......",
    ".......####ooo#o#o###o###......",
    ".......###ooo#o#o#o#o###.......",
    "......###ooo#o#o#o######.......",
    "......####ooo#ooo#ooo###.......",
    ".....####ooo#o#o#o#o###........",
    ".....###ooo#o#o#o#o####........",
    "....###o#o#o#o#o######.........",
    "....###oo#ooo#ooo#o###.........",
    "...####ooo#o#o#o#o###..........",
    "...###ooo#o#o#o#o####..........",
    "..###o#o#o#o#o######...........",
    "..####ooo#ooo#o#o###...........",
    "..###ooo#o#o#o#o####...........",
    ".###ooo#o#o#o######............",
    ".####o#o#o#o###o###............",
    ".###ooooo#ooo#o###.............",
    "###ooo#o#o#o######.............",
    "####o#o#o#o#o####..............",
    "###ooo#o#o#o#o###..............",
    "###oo#ooo#ooo####..............",
    "###ooo#o#o#o#o###..............",
    "####o#o#o#o#o####..............",
    ".####o#o#o#o####...............",
    ".###o#ooo#ooo###...............",
    ".####o#o#o#o####...............",
    "..####o#o#o####................",
    "...###########.................",
    "....#########..................",
    ".....#######...................",
    "........#......................"
  ] };

  const body = { x: -1, y: 43, rows: [
    "...............................................................................................##########...............",
    "............................................................................................###############.............",
    "..........................................................................................###################...........",
    "........................................................................................#######################.........",
    "......................................................................................###########+++++##########........",
    ".....................................................................................########+++++++++++++#######.......",
    "....................................................................................#######+++++++++++++++++######......",
    "...................................................................................######++++oo#ooo#ooo++++++######.....",
    "..................................................................................######+++oooooooooooooo+++++######....",
    ".................................................................................######++#o#o#o#o#o#o#o#o#+++++#####....",
    "................................................................................######+oooooo+++++++++ooooo+++++#####...",
    "...............................................................................######+o#ooo+++++++++++++ooo#+++++####...",
    "...............................................................................#####+oooo+++++++++++++++++ooo++++#####..",
    "..............................................................................#####+o#o#++++++++++o#o#o++++#++++++####..",
    ".............................................................................#####++ooo+++++++++ooooooooo+++++++++#####.",
    "............................................................................#####++#oo+++++++++#ooo#ooo#oo++++++++#####.",
    ".....................................................###########...........######+oooo++++++++ooooooooooooo++++++++####.",
    ".................................................###############################+#o#o+++++++++ooooooooo#o#o++++++++####.",
    "...............................................################################++ooo++++++++++ooooooooooooo++++++++#####",
    ".............................................#################################++++o+++++++++++o#ooo#ooo#ooo++++++++#####",
    "............................................############++++#################+++++++++++++++++ooooooooooooo++++++++#####",
    "..........................................#########++++++++++++++++#######+++++++++++++++++++++#o#o#o#o#o#+++++++++#####",
    "........................................#########+++++++++++++++++++++++++++++++++++++++++++++++ooooooooo++++++++++#####",
    ".......................................########+++++++++++++++++++++++++++++++++++++++++++++++++++o#ooo+++++++++++++####",
    "......................................#######+++++ooooooooooooooo++++++++++++++++++ooo++++++++++++++++++++++++++++++####",
    ".....................................######++++#o#o#o#o#o#o#o#o#o#o+++++++++++++++o#o#o#o#++++++++++++++++++++++++++####",
    "....................................######+++ooooooooooooooooooooooo+++++++++++++++ooo#ooo#++++++++++++++++++++++++#####",
    "..................................#######++#ooo#ooo++++###++++++ooo+++++++++++++++++++o#o#+++++++++++++++#+++++++++#####",
    ".................................#######+ooooooo+###############+++++++++++++++++++++#####++++++++++++++###++++++++#####",
    "................................######+#o#o#o######################++++++++++++++++######+++++++##+++++###+++++++++####.",
    "..............................#######+ooooo##########################+++++++++++++######+++++++####+######+++++++++####.",
    ".............................#######ooo#oo##############################++++++++#######+++++++++#########+++++++++#####.",
    "............................#######ooooo################+#############################+++++++++++######+++++++++++#####.",
    "...........................######+o#o############++++++++++++++######################++++++++++++++##++++++++++++#####..",
    "..........................######+oooo#########++++++++++++++++++++##################+++++++++++++++++++++++++++++#####..",
    "........................########ooo#########++++++++++++++++++++++++##############++++++++++++++++++++++++++++++#####...",
    ".......................#######oooo#######++++++++++++++++++++++++++++++#########++++++++++++++++++++++++++++++++#####...",
    "......................########o#o######+++++++++++++++++++++################++++++++++++++++++++++++++++++++++++####....",
    "....................#######+oooo######+++++++++++++++o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++++++++++++++++++++++#####....",
    "...................#######+++o######+++++++++++###o###o###o###o###o###o###o###o###o##++++++++++++++++++++++++++####.....",
    ".................########+++#######+++++++#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#++++++++o#o#o#o#o#o#++####.....",
    "................#######++++######++++#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#############################+####.....",
    ".............#########++++######+o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#+#####.....",
    "...........#########+++++++###o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooo#o###o###oooooooooooo+####.....",
    ".......############++++o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".....############+################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    "...##########o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "..########o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".########o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+####....",
    ".####+++o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o+#####...",
    "#####++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+#####...",
    "#####++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+####....",
    "####+++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "####++++++ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#+++++####.....",
    "#####+++++ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++++++#####.....",
    ".#####++++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++++++++++++++++######......",
    ".#######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########......",
    "..#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#########.......",
    "...############################################################################################################.........",
    "....##########################################################################################################..........",
    "......######################################################################################################............",
    ".........#################################################################################################..............",
    "..............########################################################################################.................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 19, 1, 1);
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
    const t=frame%58,reach=sin(t*PI/29),tuck=pulse(t,9,16,18,23),x=R(3.5*reach);
    paint(rightEye,x,R(11*tuck));
    rotate(leftEye,82,62,.15*reach,x,R(13*tuck));
    resize(body,44,89,1+.05*reach,1-.055*reach,(u,v,c,X,Y)=>{
      const n=u>86&&v<81?4:v<66?6:v<75?8:10;
      dot(X,Y,c==='+'?shade(X,Y,n):c);
    });
    const phase=t*PI/14.5,tip=R(2*sin(phase));
    stroke(105+x,69,116+x,64+tip,1);
    stroke(103+x,75,114+x,77-tip,1);
    for(let i=0;i<6;i++){
      const u=24+13*i+R(2.3*sin(phase-i));
      for(let j=0;j<5;j++)dot(u+j,91+R(sin(phase-i)),shade(u+j,91,8));
    }
    return canvas;
  };
})();
return slug_mono;
},
function(){
const stomach_mono = (() => {
  // 胃　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const organ = { x: 0, y: 0, rows: [
    ".........................................########........................................................................",
    ".....................................###############.....................................................................",
    "...................................###################...................................................................",
    "..................................######################.................................................................",
    ".................................########################................................................................",
    "................................##########o#o#o###########...............................................................",
    "................................##########################...............................................................",
    "...............................#######o#o#o#o#o#o#o########..............................................................",
    "...............................############################..............................................................",
    "...............................#######o#o#o#o#o#o#o########..............................................................",
    "...............................####################oo######..............................................................",
    "...............................####+##ooo#o#o#o#oooo#+#####..............................................................",
    "...............................####+++##ooooooooo##+++#####..............................................................",
    "...............................####+++++++#####+++++++#####..............................................................",
    "...............................####+#o++++++++++++++++#####..............................................................",
    "...............................####+o#o#++++++++++++++#####..............................................................",
    "...............................####+####++o+++++++++++#####..............................................................",
    "...............................####+o#o#+ooo++++++++++#####..............................................................",
    "...............................####+#o##+o#o++++++++++#####..............................................................",
    "...............................####+o#o#+ooo++++++++++#####..............................................................",
    "...............................####+####+ooo++++++++++#####......................#############...........................",
    "...............................####+o#o#+ooo++++++++++#####...................####################.......................",
    "...............................####+#o##+o#o++++++++++#####................#########################.....................",
    "...............................####+o#o#+ooo++++++++++#####..............#############################...................",
    "...............................####+####+ooo++++++++++#####.............############++++++++############.................",
    "...............................####+o#o#+ooo++++++++++#####...........##########++++++++++++++++#########................",
    "...............................####+#o##+o#o++++++++++#####.........#########++++++++++++++++++++++########..............",
    "...............................####+o#o#+ooo++++++++++#####........########++++++++++++++++++++++++++#######.............",
    "...............................####+####+ooo++++++++++#####.......#######+++++++++++++++++++++++++++++#######............",
    "...............................####+o#o#+ooo+++++++#++#####......######+++++++++++++++++++++++++++++++++######...........",
    "...............................####+#o##+o#o+++++++#++#####.....######+++++++++++oooooooooooooo++++++++++######..........",
    "...............................####+o#o#+ooo+++++++#+++####....######++++++++++ooooooooooooooooooo++++++++######.........",
    "...............................####+####+ooo++++++++#++####...#####+++++++++#ooo#ooo#ooo#ooo#ooo#ooo+++++++######........",
    "...............................####+o#o#+ooo++++++++o++####..#####+++++++++ooooooooooooooooooooooooooo++++++######.......",
    "...............................####+#o##+o#o++++++++#o+##########++++++++oooooooooooooooooooooooooooooo++++++#####.......",
    "...............................####+o#o#+oooo++++++++#+#########++++++++oooooooooooooooo+++++++ooooooooo++++++#####......",
    "...............................####+#####+oo#++++++++##########++++++++o#ooo#oooooooooo++++++++++ooo#ooo#++++++####......",
    "...............................####+o#o#o+ooo+++++++++o#######+++++++oooooooooooooo++++++++++++++++ooooooo+++++#####.....",
    "...............................####+#o###+#ooo+++++++++######+++++++oooooooooooo+++++++++++++++++++++oooo+++++++#####....",
    "...............................####+o#o#o#+oooo+++++++++o#o++++++++oooooooooo++++++++++++++++++++++++++o++++++++#####....",
    "...............................###########++#ooo++++++++++#o#+++++oo#ooo+oo++++++++++++++++++++++++++++++++++++++#####...",
    "...............................#####o#o#o#o++ooooo++++++++++o#+++oooooo++++++++++++++++++++++++++++++++++++++++++#####...",
    "...............................######o###o##++#ooo#+++++++++++++oooooo++++++++++++++++++++++++++++++++++++++++++++####...",
    "...............................#####o#o#o#o#o+++oo++++++++++++++ooooo+++++++++++++++++++++++++++++++++++++++++++++#####..",
    "................................##############+++++++++++++++++o#ooo+++++++++++++++++++++++++++++++++++++++++++++++####..",
    "................................####o#o#o#o#o#o#++++++++++++++oooooo+++++++++++++++++++++++++++++++++++++++++++++#+#####.",
    "................................#####o###o###o###o++++++++++++ooooo++++++++++++++++++++++++++++++++++++++++++++++o+#####.",
    ".................................#####o#o#o#o#o#o#o#+++++++++ooooooo+++++++++++++++++++++++++++++++++++++++++++++#+#####.",
    ".................................######################+++++++ooooooo++++++++++++++++++++++++++++++++++++++++++++#++####.",
    "..................................####o#o#o#o#o#o#o#o#o#o++++++oooooo++++++++++++++++++++++++++++++++++++++++++++#++####.",
    "..................................#######o###o###o###o###o#+++++ooooo++++++++++++++++++++++++++++++++++++++++++++o++#####",
    "...................................#####o#o#o#o#o#o#o#o#o#o#++++ooooo++++++++++++++++++++++++++++++++++++++++++++#++#####",
    "...................................###########################++ooooo++++++++++++++++++++++++++++++++++++++++++++##+#####",
    "....................................######o#o#o#o#o#o#o#o#o#o#o++ooo+++++++++++++++++++++++++++++++++++++++++++++#o+#####",
    ".....................................########o###o###o###o###o##+++++++++++++++++++++++++++++++++++++++++++++++++o#+#####",
    "......................................########o#o#o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++++#o+#####",
    ".......................................##########################++++++++++++++++++++++++++++++++++++++++++++++++##+#####",
    ".........................................###########o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++#o++####",
    "..........................................###########o###o###o###o++++++++++++++++++++++++++++++++++++++++++++++#o#++####",
    "............................................############o#o#o#o#o#o+++++++++++++++++++++++++++++++++++++++++++++o#o++####",
    "...............................................####################+++++++++++++++++++++++++++++++++++++++++++++###+#####",
    ".................................................#########o#o#o#o#o#++++++++++++++++++++++++++++++++++++++++++++o#o+#####",
    ".....................................................########o###o##++++++++++++++++++++++++++++++++++++++++++++#o#+#####",
    ".......................................................#####o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++#o#o+#####",
    ".........................................................############++++++++++++++++++++++++++++++++++++++++++o##++#####",
    "..........................................................####o#o#o#o++++++++++++++++++++++++++++++++++++++++++#o#++#####",
    "...........................................................##o###o###o+++++++++++++++++++++++++++++++++++++++++##o++####.",
    "...........................................................###o#o#o#o#+++++++++++++++++++++++++++++++++o++++++o#o#++####.",
    "...........................................................###########++++++++++++++++++++++++++++++++#o#+++++#o##++####.",
    "............................................................##o#o#o#o#++++++++++++++++++++++++++++++++ooo+++++o#o#+#####.",
    "............................................................#####o###o++++++++++++++++++++++++++++++++#o#++++o###++#####.",
    "............................................................##o#o#o#o#+++++++++++++++++++++++++++++++ooo+++++#o#o++####..",
    "............................................................##########+++++++++++++++++++++++++++++++o#o++++###o#++####..",
    "............................................................##o#o#o#o#+++++++++++++++++++++++++++++++ooo++++o#o#o+#####..",
    "............................................................#####o###o++++++++++++++++++++++++++++++#o#+++++#o##++#####..",
    "...........................................................###o#o#o#o#++++++++++++++++++++++++++++++ooo++++#o#o#++####...",
    "....................###########............................###########+++++++++++++++++++++++++++++o#o+++++o###o+#####...",
    "..................#################........................###o#o#o#o++++++++++++++++++++++++++++++ooo++++o#o#o++#####...",
    "................######################....................###o###o###+++++++++++++++++++++++++++++#o#++++o###o#++####....",
    "..............##########################.................#####o#o#o#o++++++++++++++++++++++++++++oooo++++#o#o#++#####....",
    "............###########+++++##############..............############+++++++++++++++++++++++++++++o#o++++###o##++####.....",
    "...........########++++++++++++++###########...........#####o#o#o#o+++++++++++++++++++++++++++++ooo++++#o#o#o++#####.....",
    "..........#######+++++++#o###o#+++++###########......########o###o#++++++++++++++++++++++++++++o#o#++++##o###++####......",
    ".........######++++++#o#o#o#o#o#o#o+++######################o#o#o#++++++++++++++++++++++++++++oooo++++o#o#o#++#####......",
    "........######+++++##oo###############++#########################++++++++++++++++++++++++++++o#o#++++##o###o++####.......",
    ".......######+++++ooooooo#o#o#o#o#o#o#o#++################o#o#o#+++++++++++++++++++++++++++ooooo++++o#o#o#o++#####.......",
    ".......#####+++++o#ooo#+++++++++#o###o###o+++############o###o++++++++++++++++++++++++++++#o#o+++++##o###o++#####........",
    "......#####++++oooooo++++++++++++++#o#o#o#o#o#++++++o#o#o#o#o+++++++++++++++++++++++++++ooooo+++++o#o#o#o#+######........",
    "......####++++oo#oo++++++++++++++++++######################+++++++++++++++++++++++++++#o#o#o+++++##o###o#++#####.........",
    ".....#####++++ooo+++++++++++++++++++++o#o#o#o#o#o#o#o#o#++++++++++++++++++++++++++++ooooooo+++++o#o#o#o#++#####..........",
    "....#####++++o#oo++++++++++++++++++++++++o###o###o##+++++++++++++++++++++++++++++++o#o#o#++++++##o###o#++######..........",
    "....####+++++ooo++++++++++++++++++++++++++++o#o+++++++++++++++++++++++++++++++++++ooooo+++++++o#o#o#o#o+######...........",
    "...#####++++#oo+++++++++++++++++++++++++++++++###++++++++++++++++++++++++++++++++++o#+++++++###o###o##+######............",
    "...####++++oooo+++++++++++++++++++++++++++++++++o#+++++++++++++++++++++++++++++++++++++++++#o#o#o#o#o+######.............",
    "..#####++++ooo+++++++++++++++++++++++++++++++++++o#++++++++++++++++++++++++++++++++++++++o###o###o##+######..............",
    "..#####++++ooo+++#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#o#o#o#o#o+######...............",
    "..####+++++o#o+o###o###o###o###o###++++++++++++++++++++++++++++++++++++++++++++++++++##o###o###o#++######................",
    ".#####++++ooo+o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++#o#o#o#o#o#o#+#######.................",
    ".####+++++#ooo###o###o###o###o###o###o###o###o++++++++++++++++++++++++++++++++++#o###o###o###o#+#######..................",
    ".####++++++oo#o#o#o#o#o#o#o#o+++++o#o#o#o#o#o#o#o#++++++++++++++++++++++++++o#o#o#o#o#o#o#o#o+########...................",
    "#####++++++o###o###o###o###++##########o###o###o###o###o#+++++++++++++#o###o###o###o###o###o+#######.....................",
    "#####+++++o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+########......................",
    "####++++++###o###o###o###o###################o###o###o###o###o###o###o###o###o###o###o##+#########.......................",
    "####+++++#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+#########.........................",
    "####+++++##o###o###o###o######.....################o###o###o###o###o###o###o###o###o##########...........................",
    "####++++o#o#o#o#o#o#o#o#o#####.........#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.............................",
    "####++++#o###o###o###o########............###############o###o###o###o###o################...............................",
    "####+++#o#o#o#o#o#o#o#o#o#####...............###############o#o#o#o#o###################.................................",
    "####++++###o###o###o###o+#####..................######################################...................................",
    "#####++++#o#o#o#o#o#o#o#+#####.....................################################......................................",
    "#####++++o###o###o###o##+#####........................#########################..........................................",
    ".####+++++o#o#o#o#o#o#o++#####............................################...............................................",
    ".#####++++#o#######o###++#####...........................................................................................",
    "..####+++++#o#o#o#o#o#+++#####...........................................................................................",
    "..#####++++##o###o###++++#####...........................................................................................",
    "...#####++++o#o#o#o++++++#####...........................................................................................",
    "...######+++###o##++++++#####............................................................................................",
    "....#######++++++++++++######............................................................................................",
    ".....#######################.............................................................................................",
    ".......####################..............................................................................................",
    "........##################...............................................................................................",
    "..........##############.................................................................................................",
    ".............#########..................................................................................................."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,squeeze=pulse(t,3,18,25,43);
    organ.rows.forEach((row,j)=>{
      const y=organ.y+j;
      const wave=Math.exp(-(((y-29-(t-5)*2.17)/19)**2));
      const offset=R(7*squeeze*wave),w=row.length-2*offset;
      for(let i=0;i<w;i++){
        const k=R(i*(row.length-1)/(w-1)),c=row[k];
        if(c==='.')continue;
        const u=k+organ.x,x=i+organ.x+offset;
        const d=sqrt((u-82)**2+(y-48)**2);
        const n=u<55&&y<52?(u<46?5:8):d<19?2:d<33?4:y<97?6:9;
        dot(x,y,c==='+'?shade(x,y,n):c);
      }
    });
    return canvas;
  };
})();
return stomach_mono;
},
function(){
const heartorgan_mono = (() => {
  // 心臓　12fps・30コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const vessels = { x: 20, y: -2, rows: [
    "...........................................#..................................................",
    "........................................#######...............................................",
    "...........................#...........#########..............................................",
    "........................#######.......###########.............................................",
    ".......................#########.....####o###o####............................................",
    "......................###########...###############........#..................................",
    "...........#.........#############..###############.....#######...............................",
    ".......#########....######################o###o#####...#########..............................",
    ".....#############..################################..#####o#####.............................",
    "....####################o###o##########oo###o#######.###o#####o###............................",
    "...######o#o#o#####################################################...........................",
    "..####ooo#o#o#ooo######oo#o###o###########################o########...........................",
    "..#######################oo####ooooooooooo###o###o##################..........................",
    ".###########################ooooooooooooooooo#o#o#o#o#o#####o###o###..........................",
    ".######################o##oooooooooooooooooooooo###o###o############..........................",
    "####o#o#o#o#o#o#o#o###ooooooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#########..........................",
    "#######################ooooooo###o###o###o###ooooo###o###o###o######..........................",
    "####ooo#o#o#o#o#ooo###oooo##o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#####..........................",
    "#####ooo#######o#o####ooo##o###o###o###o###o###ooooo###o###o###o####..........................",
    "#######ooooooooo######oo##o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o####.........................",
    "###oo##############o##o##o###o###o###o###o###o###ooooo###o###o###o#########...................",
    "####ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#################..........",
    "###ooo#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o###ooo#o################################......",
    "###oo#ooo#ooo#ooo#oo##o#o#o#o#o#ooooooooooooooooooooo##############oooooooo##############.....",
    "###ooo#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#########ooooooooooooooooooooooo##########....",
    "####ooo#ooo#ooo#ooo###o#o#o#ooooooooo#o#o#o#o########ooooooooooooooooooooooooooo##o#o######...",
    "###ooo#o#o#o#o#o#o#o###o###o#o#o#o#o###o##########oooooooooooooooooo#o#o#o#oooo#############..",
    "###oo#ooo#ooo#ooo#oo##o#o#ooooo#o#o#o#o#o######oooooooooo#ooo#ooo#ooo#ooo#ooo#o##oo#o###o####.",
    "###ooo#o#o#o#o#o#o#o#####o#o#o###o###o#######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###.",
    "####ooo#ooo#ooo#ooo###o#ooooo#o#o#o#o#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o###oo###.",
    "###ooo#o#o#o#o#o#o#o###o#o#o###o###o#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###.",
    "###oo#ooo#ooo#ooo#oo##ooooo#o#o#o#o####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooo#o#o###o###",
    "###ooo#o#o#o#o#o#o#o###o#o###o###o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###.",
    "####ooo#ooo#ooo#ooo###ooo#o#o#o#o####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o###oo###.",
    "###ooo#o#o#o#o#o#o#o###o###o###o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###.",
    "###oo#ooo#ooo#ooo#oo##o#o#o#o#o####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o###o####.",
    "###ooo#o#o#o#o#o#o#o#####o###o#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o##############..",
    "####ooo#ooo#ooo#ooo###o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#o###o###o###ooo#ooo#o#####o#o######...",
    "###ooo#o#o#o#o#o#o#o###o###o#####o#ooooo#o#o#o#o#o#o#####o#o#o#o#o#########o#o#o##########....",
    "###oo#ooo#ooo#ooo#oo##o#o#o#o###o#ooooooo#ooo#ooo#o###ooo################################.....",
    "###ooo#o#o#o#o#o#o#o#####o#####o#ooooo#o#o#o#o#####o#################o###o##############......",
    "####ooo#ooo#ooo#ooo###o#o#o###o#ooooooo#ooo#o###ooo######oo#o#o#o#o#o#o#o#o#########..........",
    "###ooo#o#o#o#o#o#o#o###o#######o#ooooo#o#o#####o#######ooooo###o###o##########................",
    "###oo#ooo#ooo#ooo#oo##o#o#o###ooooooo#ooo#o#o#o#######o#ooo#o#o#o#o#o#o###o###................",
    "###ooo#o#o#o#o#o#o#o#####o###o#o#ooo#o#o###o#o##########ooo##o###o###o###o####................",
    "####ooo#ooo#ooo#ooo###o#o###ooo#ooooooo#o#o#o#####..####ooo#o#o#o#o#o#o#o#o####...............",
    "###ooo#o#o#o#o#o#o#o###o#####o#ooooo#o###o#o####....###o#o#o###o###o###o###o###...............",
    "###oo#ooo#ooo#ooo#ooo###o###o#ooooooo#o#o#oo###.....####o#o#o#o#o#o#o#o###o####...............",
    "###ooo#o#o#o#o#o#o#########o#o#ooooo#o#o#o#####.....#####o###o###o###o#########...............",
    ".###ooo#ooo#ooo#ooo#oo##o###ooo#ooo#o#o#oo####......####o#o#o#o#o#o#o#o#o#o####...............",
    ".####ooo#o#o#o#o#o###o#####o#o#ooooo###o#o###.......###o###o###o###o###o###o###...............",
    ".###o#ooo#ooo#ooo#oo##o####oo#oooooo##ooo####.......####o#o#o#o#o#o#o#o#o#o#o###..............",
    ".####ooo#o#o#o#o#o#o#######o#o#o#o###o#o#o###........####o###o###o###o##########..............",
    "..###oooooo#ooo#ooo#o#o###o#ooo#ooo#ooo#o###.........###o#o#o#o#o#o#o#o#o#o#o###..............",
    "..#####ooo#o#o#o#o#o###o###o#o#o#o###o#o####.........######o###o###o###o###o####..............",
    "...###ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo###.........###o#o#o#o#o#o#o#o#o#o####...............",
    "...####ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o####..........###o###o###o###o###o#####...............",
    "....####ooo#ooo#ooo#ooo###o#ooo#oo##ooo#o###..........####o#o#o#o#o#o#o#o######...............",
    "....#####ooo#o#o#o#o#o#####o#o#o###o#o#o###...........#####o###o###o###o###o###...............",
    ".....###o#ooo#ooo#ooo#oo###oo#ooo#ooo#oo###............###o#o#o#o#o#o#o#o#o###................",
    ".....####o#o#o#o#o#o#o#o###o#o#o###o#o#o###............######o###o###o###o####................",
    "......###oo#ooo#ooo#ooo#o###ooo#o#o#ooo####.............####o#o#o#o#o#o#o####.................",
    "......#####o#o#o#o#o#o#o#####o#o###o#o####...............######o###o###o#####.................",
    ".......###ooo#ooo#ooo#oo######ooo#ooo####.................####o#o#o#o#o######.................",
    ".......####o#o#o#o#o#o#o#########o######...................###############.#..................",
    "........####ooo#ooo#ooo####.###########.....................#############.....................",
    ".........######o#o#o######...#########........................#########.......................",
    "..........###############........#................................#...........................",
    "...........#############......................................................................",
    ".............#########........................................................................",
    ".................#............................................................................"
  ] };

  const atria = { x: 9, y: 29, rows: [
    "...................###########.......................................................................",
    "...............##################....................................................................",
    ".............######################..................................................................",
    "...........###########o###o##########..............###########.......................................",
    "..........#######o#o#o#o#o#o#o########.........###################...................................",
    ".........#####o#o#o#o#o#o#o#o#o#o#######.....#########################...............................",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#####..########ooooooooooo############..#########................",
    ".......#######o###o###o#o#o###o###o#############oooooooooooooooooo#####################..............",
    "......#####o#o#o#ooooooooooo#o#o#o#o#o#########ooooooooooooooooooooooo###################............",
    ".....#####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#####o#ooooooo#o#o#o#o#ooooooooooo#######o#########...........",
    ".....####o#o#ooooooooooooooooooo#o#o#o#o###ooooooo#ooo#ooo#ooo#ooooooooooooo#######o#o#####..........",
    "....######o##oo#ooo#o#o#o#o#o#o#o#o###o###o#ooo#o#o#o#o#o#o#o#o#o#o#ooooooooooo#############.........",
    "...####o#o#ooooooooo#ooo#ooo#ooo#ooo#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#####o#####........",
    "...###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#o#ooooooooooooo#o#o#o#o#ooooooooo#####o#####.......",
    "..#####o#ooooooooooooooooooooooooooo###ooooooo#ooooooooooooooooooooooo#ooo#ooooooooooo###o#####......",
    "..####o##oo#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#ooooooooooooooooooooo#o#o#o#o#o#ooo#o#o#########.....",
    "..###o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#ooo#o#ooooooo#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#####....",
    ".#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####....",
    ".####o#ooooooooooooooooooooo#o#o#o##oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o####...",
    ".#####o#ooo#o#o#o#o#o#o###o###o#####o#o#ooo#ooo#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######..",
    ".####o#ooooo#ooo#ooo#o#o#o#o#o#o#o###o#ooooooo#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o##oo#####..",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooo#o###o###########o#o#####o#o#o#o#o#o#o#o#o#o###o######..",
    "#####o#ooooooooooo#o#o#o#o#o#o#o###ooo#ooooooo#ooo#################oo##o#o#ooo#ooo#ooo#oo##o#o#o####.",
    "######o#o#o#o#o###o###o###o###o#####o#o#ooooo#o#o#####################o#####o#o#o#o#o#o#o###########.",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#ooooo#o#o#o###........############o###o#o#o#o#o#o###o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo###o#o####........###############o#####o#o#o#####o###o####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o###ooo#ooooooo#oo###.........####o#o#o#########oo##ooo###o#o#o#o#####",
    "######o###o###o###o###o###o###o###o#o#o#oo##o#o#o###.........#####################o##################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####.........####o#o#o#o#o#o###########o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o###.........###o###o###o###o###o###o###o###o###o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#oo###.........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o###o###o###o###o###o###o###o#o#o#o#o#o#o#o###..........######################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###............########o###o###o###o###o###o#######.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo##ooo#o###..............########o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####o###o###o###o###o###o###o#####o#o#o#o#o#o####................################################..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###..................######o#o#o#o#o#o#o#o#o#o####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####...................##########o###o###o###o#####...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo##ooo####......................#######o#o#o#o#o#o#o#####....",
    ".....#####o###o###o###o###o###o###o###o#o#o#o####.........................######################.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o######............................#######o#o#o#o#####......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o##############...............................######o###o#####.......",
    "........#####o#o#o#o#o#o#o#o##################..................................#######o#####........",
    ".........#############################...#.......................................###########.........",
    "..........#########################................................................########..........",
    "...........####################......................................................#####...........",
    ".............###########..............................................................###............"
  ] };

  const muscle = { x: 10, y: 46, rows: [
    ".....................#############.............................################.......................",
    ".................#####################......................#####################.....................",
    "...............##########################................###########################..................",
    ".............##############################............###############################................",
    "...........#############+++++++##############........#############++++++++++############..............",
    "..........#########+++++++++++++++++###########....###########++++++++++++++++++#########.............",
    ".........#######+++++++++++++++++++++++##########.#########+++++++++++++++++++++++########............",
    ".......#######++++++++++++++++++++++++++++##############++++++++++++++++++++++++++++########..........",
    "......#######++++++++++++ooo#ooo#o++++++++++##########++++++++++++++++++++++++++++++++#######.........",
    "......#####++++++++++oooooooooooooooo+++++++++#######++++++++++++++++oooooooooo++++++++######.........",
    ".....#####+++++++++ooooooooooo#ooo#ooo+++++++++##o###+++++++++++++++#o#o#o#o#o#o#++++++++#####........",
    "....#####++++++++oooooooooooooooooooooo+++++++##ooo###+++++++++++++ooooooooooooooo++++++++#####.......",
    "....#####+++++++#ooooooooooo#ooo#ooo#o++++++++###o#o##++++++++++++++#o++++++++oo#oo++++++++#####......",
    "...#####+++++++oooooooooo+++++++++ooo++++++++++##oooo##+++++++++++++++++++++++++oooo++++++++#####.....",
    "...####+++++++#ooo#oo++++++++++++++++++++++++++####o###+++++++++++++++++++++++++++#o#+++++++#####.....",
    "..#####++++++ooooooo++++++++++++++++++++++###+++##oooo##+++++++++++++++++++++++++++ooo+++++++#####....",
    "..####++++++++oo#o+++++++++++++++++++++++##o#######o#o##++++++++++++++++++++++++++++#oo+++++++####....",
    ".#####+++++++++o++++++++++++++++++++++++#oo##oooo####o##++++++++++++++++++++++++++++ooo+++++++#####...",
    ".#####++++++++++++++++++++++++++++++++###o#++####o#o#####++++++++++++++++++++++++++++o#o+++++++####...",
    ".####++++++++++++++++++++++++++++++++#oo##+++++++###ooo##+++++++++######+++++++++++++oooo++++++#####..",
    "#####+++++++++++++++++++++++++++++++#o##++++++++++#######+#########o#o#o###+++++++++++oo#+++++++####..",
    "#####+o++++++++++++++++++++++++++++#oo#+++++++++++##oo####ooooooooo#####ooo##++++++++++o++++++++####..",
    "#######+++++++++++++++++++++++++++++##++++++++++++#####o#o#########+++++###o###+++++++++++++++++#####.",
    "####o##+++++++++++++++++++++++++++++++++++++++++++##oo#####+++++++++++++++##ooo##+++++++++++++++#####.",
    "#######+++++++++++++++++++++++++++++++++++++++++++###o#o##++++++++++++++++++###o##+++++++++++++++####.",
    "######o++++++++++++++++++++++++++++++++++++++++++++##ooo##+++++++++++++++++++++##++++++++++++++++#####",
    "#######++++++++++++++++++++++++++++++++++++++++++++##o#o##+++++++++++++++++++++++++++++++++++++++#####",
    ".#######+++++++++++++++++++++++++++++++++++++++++++##ooo##+++++++++++++++++++++++++++++++++++++#+#####",
    ".#######+++++++++++++++++++++++++++++++++++++++++++##o####++++++++++++++++#++++++++++++++++++++#+#####",
    ".#####o#o++++++++++++++++++++++++++++++++++++++++++##o#o##+++++++++++++++#+++++++++++++++++++++#++####",
    ".########++++++++++++++++++++++++++++++++++++++++++##o#####+++++++++++++#++++++++++++++++++++++#++####",
    "..######o#++++++++++++++++++++++++++++++++++++++###oo#oo#oo#+++++++++++#+++++++++++++++++++++++#++####",
    "..########++++++++++++++++++++++++++++++++++++###o#####o###o##++++++++#++++++++++++++o+++++++++#++####",
    "..######o#o++++++++++++++++####++++++++++++####o###+##ooo##ooo##+++++#+++++++++++++++#o+++++++o#++####",
    "...#########++++++++++++++#o#o#######++++##o#o#o#+++###o#o###o#o###+#+++++++++++++++++#+++++++##++####",
    "...#####o###+++++++++++++++###ooooooo####ooo##o#+++++##ooo##+##oooo###++++++++++++++++o+++++++##o+####",
    "....#########+++++++++++++++++#######o#o####+###+++++##o#o###++####o#o####++++++++++++#o++++++###+####",
    "....######o#o#++++++++++++++++++++++#####+++#oo#++++++##ooo##+++++####oooo##+++++++++++o++++++o#o+####",
    ".....##########++++++++++++++++##+++++++++++#o#+++++++###o#o##++++++++###o#o#++++++++++o++++++###+####",
    ".....#######o###+++++++++++++###++++++++++++#o#++++++++##ooo###++++++++++##oo##++++++++#++++++##o+####",
    "......###########++++++++++###+++++++++++++###+++++++++####o####+++++++++++##o##+++++++o++++++##++####",
    "......######o#o#o#+++++++##++++++++++++++++#o#++++++++++##oooo###++++++++++++#oo#+++++++o+++++o#++####",
    ".......############+++++++++++++++++++++++#o##+++++++++++##o#o#####+++++++++++#o##++++++#++++###++####",
    ".......#########o###++++++++++++++++++++++#o#++++++++++++###o#ooo###+++++++++++#o#++++++o++++###+#####",
    "........#############+++++++++++++++++++++#o#+++++++++++++###o#o#o###+++++++++++#o#+++++#++++###+#####",
    ".........#####o#o#o#o#+++++++++++++++++++#o#+++++++++++++++#oo#oooo##++++++++++++#++++++o++++#o#+#####",
    "..........##############++++++++++++++###o##+++++++++++++++######o#o##++++++++++++++++++#++++###+#####",
    "...........#####o###o###o++++++++++###ooo##+++++++++++++++#oo#+##ooo##+++++++++++++++++#o+++o###+####.",
    "............###############++++++##o#o###+++++++++++++++++#o#++##o#o##+++++++++++++++++o++++####+####.",
    "............######o#o#o#o#o#++++#oo###+++++++++++++++++++#oo#+++##ooo##++++++++++++++++o++++o#o+#####.",
    ".............#################+++##++++++++++++++++++++++###++++###o###++++++++++++++++o++++###+#####.",
    "..............######o###o###o###+++++++++++++++++++++++++#oo#++++##ooo##++++++++++++++o#+++#o##+####..",
    "...............######+###########+++++++++++++++++++++++++#o#++++##o#o##++++++++++++++#++++####+####..",
    "................########o#o#o#o#o#o++++++++++++++++++++++++#o#++++##ooo##++++++++++++#o++++#o#o#####..",
    ".................####################++++++++++++++++++++++##o#+++###o###++++++++++++o++++####+#####..",
    "..................#######+##o###o###o###++++++++++++++++++++#o#++++##ooo##++++++++++o+++++##o#+####...",
    "....................######################+++++++++++++++++++###+++##o#o##++++++++++#++++##########...",
    ".....................#######+#o#o#o#o#o#o#o#+++++++++++++++++#oo#++##oooo##++++++++o+++++#o#o+#####...",
    ".......................#######+################+++++++++++++++#o#+++###o###+++++++#o++++#####+####....",
    "........................########+###o###o###o###o#+++++++++++++#++++###o##+++++++#o++++#o###o#####....",
    "..........................############################+++++++++++++++#####+++++++o++++######+####.....",
    "...........................#########+#o#o#o#o#o#o#o#o#o#o#+++++++++++++#+++++++++++++#o#o#o######.....",
    ".............................#########+#########################++++++++++++++++++#########+#####.....",
    "...............................#########+###o###o###o###o###o###o###o###o###o###o###o###o#######......",
    "................................###########+##############################################+#####......",
    "..................................###########+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "....................................############+########################################+#####.......",
    ".......................................############++###o###o###o###o###o###o###o###o###o#####........",
    ".........................................##############+#####################################.........",
    "............................................###############+o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..............................................#################++###########################..........",
    ".................................................####################++#o###o###o##########...........",
    ".....................................................#####################################............",
    "........................................................#################################.............",
    "............................................................###########################...............",
    "..................................................................####################................",
    ".........................................................................###########.................."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { min, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%30,upper=pulse(t,1,4,5,9);
    const lower=pulse(t,5,9,10,14)+.62*pulse(t,13,16,17,23);
    paint(vessels);
    stretch(atria,60,60,1-.11*upper,1-.12*upper);
    resize(muscle,60,54,1-.09*lower,1-.12*lower,(x,y,c,X,Y)=>{
      const d=min(sqrt((x-35)**2+(y-61)**2),sqrt((x-83)**2+(y-65)**2)+6);
      const n=d<10?4:d<21?7:d<35?9:12;
      dot(X,Y,c==='+'?shade(X,Y,n):c);
    });
    return canvas;
  };
})();
return heartorgan_mono;
},
function(){
const inhaler_mono = (() => {
  // 吸入器　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const canister = { x: 12, y: 2, rows: [
    ".......################################.......",
    ".....####################################.....",
    "....######################################....",
    "...########################################...",
    "..###oooooooooooooooooooooooooooooooooooo###..",
    ".####oooooooooooooooooooooooooooooooooooo####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "##############################################",
    "####o#########################################",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#######",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#######",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#######",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#######",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#######",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    "####ooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#######",
    "#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o##########",
    "####ooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "#####o#o#ooooo#o#o#o#o#o#o#o#o#o###o##########",
    ".####oooooooo#ooo#ooo#ooo#ooo#o#o#o###o######.",
    ".######o#ooooo#ooo#o#o#o#o#o#o#o#o#o#########.",
    "..######ooooooooooooooooooooooo#o#o#o#######..",
    "...########################################...",
    "....######################################....",
    ".....####################################.....",
    ".......################################......."
  ] };

  const puffer = { x: 0, y: 17, rows: [
    "..........###################################################..........................................",
    "........#######################################################........................................",
    "......###########################################################......................................",
    "....##############################################################.....................................",
    "...###########o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##########....................................",
    "...######o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...................................",
    "..###################################################################..................................",
    "..###################################################################..................................",
    ".#######o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######.................................",
    ".########o#o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o###o###o#########o######.................................",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................................",
    "###########o#o#ooooooo#o#ooo#o#o#o#o#o#o#o#o###################o#######................................",
    "######o#o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo######................................",
    "#########o#o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o###o###o#########o#######................................",
    "######o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo######................................",
    "###########o#o#ooooooo#o#ooo#o#o#o#o#o#o#o#o###################o#######................................",
    "######o#o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo######................................",
    "#########o#o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o###o###o#########o#######................................",
    "######o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo######................................",
    ".##########o#o#ooooooo#o#ooo#o#o#o#o#o#o#o#o###################o#######................................",
    ".#######o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oo##o####................................",
    ".########o#o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o###o###o#################................................",
    ".#################################################################o####................................",
    ".######o###############################################################................................",
    ".#####o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####................................",
    ".####o#o#o#o#####################################################o#####................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................................",
    ".######o###o###########################################################................................",
    ".#####o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####................................",
    ".######o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####................................",
    ".#####o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####................................",
    ".######o###o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############................................",
    ".#####o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####................................",
    ".######o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####................................",
    "..####o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####................................",
    "..#####o###o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    "..####o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...............................",
    "..#####o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...............................",
    "..####o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####...............................",
    "..#####o###o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    "..####o#o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...............................",
    "..#####o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...............................",
    "..######o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####...............................",
    "..#####o###o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    "..######o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...............................",
    "..#####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...............................",
    "..######o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####...............................",
    "..#####o###o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    "..######o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...............................",
    "...####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...............................",
    "...#####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####...............................",
    "...####o###o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    "...#####o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...............................",
    "...####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########.............................",
    "...#####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##########..........................",
    "...####o###o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################........................",
    "...#####o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o############......................",
    "...######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o############################.....",
    "...#####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###############################...",
    "...########o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################..",
    "...#####o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###########################oooo####.",
    "...######o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####oooooooooooooooooooo###o#o#o####.",
    "...#####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooo##oooooooo###",
    "...########o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooooooooooooooooooooo###o#o#o#o###",
    "....####o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooooooo###",
    "....#####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#ooo#ooo#ooo#ooo#ooo###o#o###o###",
    "....####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    "....#######o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#ooo#ooo#ooo#ooo#o###o#o###o###",
    "....####o#o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    "....#####o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#ooo#ooo#ooo#ooo#ooo###o#o###o###",
    "....####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    "....#######o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#ooo#ooo#ooo#ooo#o###o#o###o###",
    "....######o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    "....#####o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#ooo#ooo#ooo#ooo#ooo###o#o###o###",
    "....######o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    "....#######o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#ooo#ooo#ooo#ooo#o###o#o###o###",
    "....######o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    "....#####o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#ooo#ooo#ooo#ooo#ooo###o#o###o###",
    "....######o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#ooo#ooo#ooo#ooo#o###o#o###o###",
    ".....#####o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    ".....####o#o#o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#o#o#o#o#o#o#o#o#o#o###o#o###o###",
    ".....#####o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    ".....######o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o###o#o###o###",
    ".....#####o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###oooo###o###",
    ".....####o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#o#o#o#o#o#o#o#o#o#o###o#o###o###",
    ".....#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooo##oooo###o###",
    ".....######o#######o#################################################o#o#o#o#o#o#o#o#o#o#o###o#o###o###",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###oooooooo###",
    ".....######o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o#o#o####.",
    "......####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooo###oooo####.",
    "......#####o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################..",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################...",
    ".......####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o############################.....",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.........",
    "........#######o#######################################################################................",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................",
    ".........######ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.................",
    "..........######ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################..................",
    "............########################################################################...................",
    ".............######################################################################....................",
    "...............###################################################################.....................",
    ".................###############################################################.......................",
    "....................##########################################################........................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,press=pulse(t,7,13,21,28);
    paint(canister,0,R(10*press));
    paint(puffer);
    for(let i=0;i<4;i++){
      const age=t-11-i*2;
      if(age<0||age>8)continue;
      const x=102+R(2.4*age),y=92+R((i%3-1)*age*1.5);
      const r=age<7?5:3;
      disk(x,y,r);
      disk(x,y,r-1,'o');
      if(age<7){
        for(let k=-2;k<=2;k++)dot(x+k,y+3,shade(k,y,6));
        stroke(x-5,y,x-1,y,1,'o');
      }
    }
    return canvas;
  };
})();
return inhaler_mono;
},
function(){
const stretcher_mono = (() => {
  // ストレッチャー　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cot = { x: 0, y: 1, rows: [
    "..........................................................................................................######..........",
    ".......................................................................................................###########........",
    ".....................................................................................................###############......",
    "...................................................................................................##################.....",
    "..................................................................................................####################....",
    ".................................................................................................########o#o#o#o#######...",
    "...............................................................................................#######oooooooooooo#####...",
    ".............................................................................................########o#o#ooo#o#o#o######..",
    "............................................................................................#######oo#ooooooo#ooo#oo####..",
    "...........................................................................................########o#ooooooooo#o#o#o#####.",
    ".........................................................................................#######ooooooooooooooooooooo####.",
    ".......................................................................................########o#o#ooooooooo#o#o#o#o######",
    "......................................................................................########ooo#ooooooooooo#ooo#ooo#####",
    ".....................................................................................########o#ooooooooo#o#o#o#o#o#o######",
    "...................................................................................#######ooooooooooooooooooooooooooo#####",
    ".................................................................................########o#o#ooooooooo#o#o#o#o#o#o#o######",
    "................................................................................#######oo#ooooooooooooooo#ooo#ooo#ooo#####",
    "...............................................................................########o#ooooooooo#ooo#o#o#o#o#o#o#o######",
    ".............................................................................#######ooooooooooooooooooooooooooooooooo#####",
    "............................................................................#######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o######",
    "..........########################################################################ooooooooooo#ooooooo#ooo#ooo#oo##ooo#####",
    "........#########################################################################o#ooooooooo#o#ooo#o#o#o#o#o#o#####o######",
    "......########################################################################oooooooooooooooooooooooooooooooo####ooo#####",
    ".....########################################################################o#ooooooooooo#o#o#o#o#o#o#o#o#o#####o#o######",
    "....##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo######oo#oo#####.",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#ooo#o#o#o#o#o#o#o#######o#o#######.",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooo######..",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#######...",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#ooo#oo######ooo#oo######....",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooo#o#o#o#o#o#o#######o#o#o#######.....",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo######ooooooo######......",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######o#o#o#o#######.......",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo######oo#ooo#oo######........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#o#######.........",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####oooooooooo######..........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o#o#o#o#o#######...........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#oo######ooo#ooo#oo######............",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######o#o#o#o#o#######.............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo########oooooooooooooo####..............",
    "..#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#######o#o#o#o#o#o#o#o#############.....",
    "..#####################################################################################################################...",
    ".#######################################################################################################################..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##..",
    "###o#oooooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooooooooooo#o###.",
    "####oooooooooooooooooooooooo#######oooooooooooooooooooooooooooooooooooooooooooooooooooooo#######ooooooooooooooooooo#o####.",
    "###o#oooooooooooooooooooooo##ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo###ooooooooooooooooooo#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o###ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo###o#o#o#o#o#o#o#o#o#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o##oooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#####o#o#o#o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o###ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo###o#o#o#o#o#o#o#o#o#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#####o#o#o#o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo###o#o#o#o#o#o#o#o#o#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o###..",
    ".#######################################################################################################################..",
    "..#####################################################################################################################...",
    "....#################################################################################################################....."
  ] };

  const rail = { x: 12, y: 9, rows: [
    ".........##########################################################.........",
    "......################################################################......",
    ".....###################################################################....",
    "....#####################################################################...",
    "...#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######..",
    "..#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "..######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".####o#ooo#########################################################o#o#o####",
    "####ooo#oo##########################################################ooo#####",
    "#####o#oo##########################################################o#o#o####",
    "####o#ooo#################oo###################oo##o###############oo#oo####",
    "#####o#oo####.........###ooo#o###...........###ooo#o###........####o#o#o####",
    "####ooo#o####.........###ooo#o###...........###ooo#o###........#####ooo#####",
    "#####o#oo####.........###ooo#o###...........###ooo#o###........####o#o#o####",
    "####o#ooo####.........####oo#####...........###oo##o###........####oo#oo####",
    "#####o#oo####.........###ooo#o###...........###ooo#o###........####o#o#o####",
    "####ooo#o####.........###ooo#o###...........###ooo#o###........#####ooo#####",
    "#####o#oo####.........###ooo#o###...........###ooo#o###........####o#o#o####",
    "####o#ooo####.........####oo#####...........###oo##o###........####oo#oo####",
    "#####o#oo####.........###ooo#o###...........###ooo#o###........####o#o#o####",
    "####ooo#o####.........###ooo#o###...........###ooo#o###........#####ooo#####",
    "#####o#oo####.........###ooo#o###...........###ooo#o###........####o#o#o####",
    "####o#ooo####.........####oo#####...........###oo##o###........####oo#oo####",
    "#####o#oo################ooo#o#################ooo#o###############o#o#o####",
    "####ooo#o###########################################################ooo#####",
    "#####o#oo##########################################################o#o#o####",
    "####o#ooo##########################################################oo#oo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...######################################################################...",
    "....####################################################################....",
    "......#################################################################.....",
    ".........###########################################################........"
  ] };

  const caster = { x: -13, y: -5, rows: [
    "........###########........",
    ".......#############.......",
    "......###############......",
    ".....####oooo#o#######.....",
    ".....###oooo#o#o#o####.....",
    ".....###ooooo#o#######.....",
    ".....###oo#######o####.....",
    ".....#################.....",
    ".....######o#o#o######.....",
    "....###################....",
    "...####o###o###o###o####...",
    "..#######################..",
    "..###o#o###########o#o###..",
    ".###########o#o###########.",
    ".#########ooo#ooo#########.",
    "##########o#####o##########",
    "###o#o##oo##oo###oo##o#o###",
    "########o###o#o###o########",
    "###o####o##ooo####o####o###",
    "########o###o#o###o########",
    "###o#o##oo###o###oo##o#o###",
    "##########o#####o##########",
    ".#########ooo#ooo#########.",
    ".###########o#o###########.",
    "..###o#o###########o#o###..",
    "..#######################..",
    "...####o###o###o###o####...",
    "....###################....",
    ".....######o#o#o######.....",
    "......###############......",
    "........###########........",
    "..........#######.........."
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
    const t=frame%58,fold=pulse(t,2,17,23,42);
    const w=33+R(9*fold),y=48+R(21*fold);
    stroke(60-w,92,60+w,92,6);
    stroke(60-w,91,60+w,91,2,'o');
    for(const d of [-1,1]){
      const x=60-w*d,u=60+w*d;
      stroke(x,y,u,92,8);
      stroke(x,y,u,92,5,'o');
      stroke(x,y+3,u,95,2);
      stroke(x,y+2,u,94,0,'o');
      paint(caster,u,93);
    }
    const mid=R((92+y)/2);
    disk(60,mid,8);
    disk(60,mid,5,'o');
    disk(61,mid,3);
    dot(60,mid-1,'o');
    paint(cot,0,y-48);
    paint(rail,0,y-48);
    return canvas;
  };
})();
return stretcher_mono;
}
]);
