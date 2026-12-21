window.pixelBatch("1001-mono",[
function(){
const baby_mono = (() => {
  // 赤ちゃん　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const backArm = { x: 65, y: 58, rows: [
    ".....................................######.............",
    "...................................##########...........",
    "...###...........................#############..........",
    "..#########.....................################........",
    ".###############...............#####o#ooo#oo######......",
    "######################........#####ooo#ooooooo#####.....",
    "####o#o#o##################..#####o#o###ooooo#######....",
    "#####o#o#o#o#o###################oooo###ooooo##oo####...",
    "####o#o#o#o#o#o#o#o###############ooo###ooooo#ooo####...",
    ".####o#o#o#o#o#o#o#o#o#o########oooooo###ooo#oooooo###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooo###oooooooo#o####.",
    ".####o#o#o#o#o#ooooooooo#o#o####oooooo######ooooo##o###.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#######oo##oo####",
    ".####o#o#o#o#o#oooooooooooooo##oooooooooo######ooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o###o#oooooooooo##ooo#o#####",
    "..###o#o#o#o#o#oooooooooooooo##oooooooooooooooooooooo###",
    "..####o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooo#ooo###",
    "..###o#o#o#o#o#ooooooooooooooo##ooooooooooooooooooooo###",
    "..####o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooo#o#o###",
    "..#####o#o#o#o#o#ooooooooooooo###ooooooooooooooooooo####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooooooo#ooo#oo####",
    "...####o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo####",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooo####.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo######.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooo#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o######...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o##################....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o################.....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    "....#############################################.......",
    ".....##########################################.........",
    "......#######################################...........",
    ".......#################................................"
  ] };

  const seat = { x: 13, y: 50, rows: [
    "..................................................#................................................",
    ".............######........................###############.........................................",
    "............###################..........###################.......................................",
    "...........#######################################o###########.....................................",
    "..........##################################ooooooooooooo#######...................................",
    ".........###oo#ooo#ooo#oo################ooooooooooooooooooo#####..................................",
    "........####o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooo#####................................",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooo#####...............................",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooo###...............................",
    "......#####ooo#ooo#ooo#ooo#ooo#oo##ooooooooooooooooooooooooooooooo###..............................",
    ".....#####o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooo###.............................",
    ".....####o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooo####............................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooo###............................",
    "....####oo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooooooooooooooooooooo####...........................",
    "....####o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###...........................",
    "...####o#o#o#o#o#ooooooooooooo##ooooooooooooooooooooooooooooooooooooo###...........................",
    "...#####o#o#o#o#o#ooo#ooo#ooo###ooooooooooooooooooooooooooooooooooooo###...........................",
    "...####ooo#ooo#ooooooooooooooo##ooooooooooooooooooooooooooooooooooooo###...........................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooo###..........................",
    "..#####o#o#o#o#ooooooooooooooo##ooooooooooooooooooooooooooooooooooooo###...........................",
    "..####o#o#o#o#ooo#ooo#ooo#ooo###ooooooooooooooooooooooooooooooooooooo###...........................",
    "..###o#ooo#ooo#ooooooooooooooo##ooooooooooooooooooooooooooooooooooooo###...........................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###...........................",
    ".####o#o#o#o#ooooooooooooooooo###ooooooooooooooooooooooooooooooooooo####...........................",
    ".#####o#o#o#o#ooo#ooo#ooo#ooo#o##oooooooooooooooooooooooooooooooo#oo#####..........................",
    ".####o#ooo#oooooooooooooooooooo###ooooooooooooooooooooooooooooooooo######..........................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooooooooooooooooooooooooo#ooo#######..........#..............",
    ".####o#o#o#o#oooooooooooooooooooo##ooooooooooooooooooooooooooooooo###o#####....##########..........",
    ".###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo###ooo#ooooooooooooooooooooo#ooo###o#o####################........",
    ".###oo#ooo#ooooooooooooooooooooooo####ooooooooooooooooooooooooo####ooo#o############o#######.......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo#o#ooooooooo#o#oooo####o#o#o#o#######o#o#ooo#o####......",
    "#####o#o#o#o#oooooooooooooooooooooooo####ooooooo#ooo#ooooooo####o##############ooooooooooo####.....",
    "####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#####ooooooooooooo#####o###############oooooooooooooo###....",
    "####oo#ooo#oooooooooooooooooooooooooooooo#########o#########o######ooooooo###oooooooooooooooo###...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#####oooooooooo##oooooooo#ooooooooo##...",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#oooooooo###ooooooooooo##oooooooo###oooooooo###..",
    "####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooo#o#o##oooo#ooo###ooo#ooooo##..",
    "###ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooo###oooooo#ooo#o###ooo###oo###oo###oooo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o###o#oo###ooo#ooo###oooo###.",
    "###o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooo#########oo#ooo#ooo##oooo###ooooooo###oooo###.",
    "####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############o#o#o#o###ooooo#ooooooooo#oooooo##.",
    "###ooo#ooo#ooo#ooo#ooooooooooooooooooooooooo#ooooo###ooooooooo###o#ooo#o##ooooooooooooooooooooo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#ooooooooo###o#o#o###o#ooooooooooooooooooo###.",
    "#####o#o#o#o#o#o#o#o#ooooooooooooooo###############oooooooooooooo##o#oo##ooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#######ooooooo###oooooooooooooooo##o#o###ooooooooooo#ooooooooo###.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooooooooo##oooooooo#ooooooooo#oo#o##ooooooooooooooooooooo###.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooooo##o#oooooo###oooooooo###o###o#ooooo#o#o#o#o#ooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooo#o##oooo#ooo###ooo#ooooo#ooo##ooooooooooooooooooooo###.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o###ooo###oo###oo###oooo##o###ooo#o#o#o#o#o#o#o#o#o###.",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo##oooooo#ooo#oo##oooo###ooo#ooo###oooo###o###ooooooooooooooooooo####.",
    "...#####o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#o###ooo###ooooooo###oooo##o#o###o#o#o#o#o#o#o#o#o####..",
    "....###o#o#o#o#o#o#o#o#o#o#o###ooooo#ooo#ooo###ooooo#ooooooooo#oooooo#oo###ooooooooooooooooooo###..",
    ".....###o#o#o#o#o#o#o#o#o#o#o##oooo#o#o#o#o#o##ooooooooooooooooooooo##o#o###o#ooo#ooo#ooo#ooo###...",
    ".....####o#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#oo##ooooooooooooooooooooo###ooo###ooooooooooooooo####...",
    "......######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#ooooooooooooooooooooo#########o#o#o#o#o#o#o####....",
    ".......######o#o#o#o#o#o#o#o###o#ooo#ooo#ooo###ooooooooooooooooooooo###########ooooooooooo####.....",
    "........######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o##oo#ooooo#o#o#o#oooooo##o#o#o#o###o#ooo#ooo####......",
    "..........######oo#ooo#ooo#oo##ooo#ooo#ooo#oo##ooooooooooooooooooooo###ooo#o########o#######.......",
    "...........#########o#o#o#o#o###o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#ooo########################........",
    ".............##########o#o#o#o###ooo#ooo#ooo###ooooooooooooooooooooo#####################..........",
    "..............####################o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o###########......#..............",
    ".................##################ooo#ooo#ooo##ooooooooooooooooooo#######.........................",
    "....................################o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###.............................",
    "..........................###########ooo#ooo#oo##ooooooooooooooooo###..............................",
    ".................................#######o#o#o#o###ooo#ooo#ooo#ooo####..............................",
    "..................................##########o######ooooooooooooo####...............................",
    "....................................################o#o#o#o#o#o####................................",
    "......................................###############ooooooooo####.................................",
    "............................................#.....###############..................................",
    "...................................................#############...................................",
    ".....................................................#########.....................................",
    ".........................................................#........................................."
  ] };

  const head = { x: 6, y: -1, rows: [
    "..................................................##########......................................",
    "...............................................################...................................",
    ".............................................###################..................................",
    "...........................................############o##########................................",
    "..........................................######o#o#o#o#o#o#o######...............................",
    "......................................###########oooooo##o###o######..............................",
    ".................................###########ooooooooooooo#o#o#o#o####.............................",
    ".............................##############ooooooooooooo###o###o######............................",
    "...........................###############ooooooo#o#o#o#o#o#o#o#o#o######.........................",
    "........................###########o#o###ooooo###o###o###o###o###o##########......................",
    "......................#########oooooo###ooooo#o#o#o#o#o#o#o#o#o#o#o##########.....................",
    ".....................########ooo#ooo###ooo#o###o###o###o###o###o###o###o#######...................",
    "....................######oooooooooo##ooooo#o#o#o#o#########o#o#o#o#o##ooo######..................",
    "..................#######o#o#o#o#o####oooo###o###############o###o#####o#o#o######................",
    ".................#####ooooooooooooo##oooo#o#o#o######oooo#####o#o#o#o##ooooooo#####...............",
    "................#####ooo#ooo#ooo#oo##ooo###o######oooooooooo###o###o###ooooo#oo#####..............",
    "...............####oooooooooooooooo##oooo#o#o####ooooooooooo####o#o####oooooooooo####.............",
    "..............#####o#o#o#o#o#o#oooo###o##o######ooooooooooooo####o####oooooooo#o#o####............",
    ".............####ooooooooooooooooooo##o#o#o#o###oooooooooooooo#######oooooooooooooo####...........",
    ".............####ooo#ooo#ooo#ooooooo###o###o###oooooooooooooooo#####oooooooooooo#ooo###...........",
    "............####ooooooooooooooooooooo###o#o#o##ooooooooooooooooo###oooooooooooooooooo###..........",
    "...........####o#o#o#o#o#o#ooooooooooo###o#####ooooooooooooooooooooooooooooooooooo#o#####.........",
    "...........###oooooooooooooooooooooooo####o#o###oooooooooooooooooooooooooooooooooooooo####........",
    "..........####oo#ooo#ooo#oooooooooooooo####o####oooooooooooooooooooooooooooooooooooo#oo###........",
    "..........###ooooooooooooooooooooooooooo####o####oooooooooooooooooooooooooooooooooooooo####.......",
    ".........####o#o#o#o#o#ooooooooooooooooooo#######ooooooooooooooooooooooooooooooooooooo#o###.......",
    ".........###ooooooooooooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooo####......",
    "........#####ooo#ooo#oooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooo####......",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "........###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "........###o#ooo#ooooooooooooooooooooo#######oooooooooooooooooooooooooooo#######oooooooooo###.....",
    ".......####ooooooooooooooooooooooooo##########ooooooooooooooooooooooooo##########ooooooooo####....",
    ".......####o#o#o#o#oooooooooooooooo############ooooooooooooooooooooooo############oooooooo####....",
    ".......####ooooooooooooooooooooooo#####ooooo##ooooooooooooooooooooooo#####ooooo##oooooooooo###....",
    ".......####o#ooo#oooooooooooooooooo##ooooooooooooooooooooooooooooooooo##ooooooooooooooooooo###....",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".......####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".......###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "......###########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".....#######o######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "....#####o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..###ooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..###o#o#######o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".###ooo########oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".####o#########o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".###oo###oooo###ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".########o#o#####o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "###oo###oooooo###ooooo##ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooo####.",
    ".####o#o#o#o#o###o#o###ooooooooooooo#ooooooooooooooooooooooo#oo##ooooooooooooooooo#o#o#o#ooo#o###.",
    ".###oooooooooo###oooo##oooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#o###o#o###ooooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####",
    ".###ooooooooooo#ooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..###o#o#o#o#o#o#o#o##oooooo#o#o#o#o#o#o#o#o#ooooo######################oooooooo#o#o#o#o#o#o#o####",
    "..###ooooooooooooooo##ooooooooooooooooooooooooooo########################ooooooooooooooooooooo####",
    "...####o#o#o#o#o#o###o#ooooo#o#o#o#o#o#o#o#o#oooo########################ooooooooo#o#o#o#ooo#o###.",
    "...####ooooooooooo###ooooooooooooooooooooooooooooo######################oooooooooooooooooooooo###.",
    "....#####o#o#o#o#####ooo#ooo#o#o#o#o#o#o#o#o#ooooo######################oooooooooooooooooooo#####.",
    ".....#######o######oooooooooooooooooooooooooooooooo#####################ooooooooooooooooooooo####.",
    "......###########o#o#o#o#o#ooooooooo#oooooooooooooo######o#o#o#o#######ooooooooooooooooo#o#o####..",
    "........######oooooooooooooooooooooooooooooooooooooo##oooooooooooo#####ooooooooooooooooooooo####..",
    "...........####o#ooo#ooo#ooo#ooooooooooooooooooooooo###o#o#o#o#o#o####oooooooooooooooooo#oo####...",
    "............####ooooooooooooooooooooooooooooooooooooo###ooooooooooo##ooooooooooooooooooooo####....",
    ".............####o#o#o#o#o#o#o#ooooooooooooooooooooooo###o#o#o#o#o##oooooooooooooooo#o#o#o###.....",
    "..............####ooooooooooooooooooooooooooooooooooooo###ooooooo##ooooooooooooooooooooo####......",
    "...............####o#ooo#ooo#ooo#ooooooooooooooooooooooo#####o#o##oooooooooo#ooo#ooo#oo####.......",
    "................#####ooooooooooooooooooooooooooooooooooooo#######ooooooooooooooooooooo####........",
    ".................######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####.........",
    "..................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "....................#######o#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#oo########...........",
    ".....................#########oooooooooooooooooooooooooooooooooooooooooooooo#########.............",
    ".......................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    ".........................#############ooooooooooooooooooooooooooooo##############.................",
    "............................#####################ooo#ooo######################....................",
    "...............................############################################.......................",
    "...................................####################################...........................",
    "..........................................######################.................................."
  ] };

  const open = { x: 42, y: 35, rows: [
    "......#..................................#.....",
    "....#####..............................#####...",
    "...#######............................#######..",
    "..#########...........................#######..",
    ".###########.........................#########.",
    ".#####ooo###.........................####ooo##.",
    ".#####ooo###.........................####ooo##.",
    ".#####ooo###.........................####ooo##.",
    "#############.......................###########",
    ".###########.........................#########.",
    ".###o#######.........................##o######.",
    ".##ooo######.........................#ooo#####.",
    ".###o#######.........................##o######.",
    "..#########...........................#######..",
    "...#ooo###............................#ooo###..",
    "....#####..............................#####...",
    "......#..................................#....."
  ] };

  const blink = { x: 40, y: 41, rows: [
    ".....#######............................#######.....",
    "....##########.........................##########...",
    "...############.......................############..",
    "..##############.....................##############.",
    ".################...................################",
    "######.....######..................######.....######",
    ".###.........###....................###.........###.",
    "..#...........#......................#...........#.."
  ] };

  const arm = { x: 12, y: 65, rows: [
    "................#............................",
    "...........###########.......................",
    ".........###############.....................",
    ".......###################...................",
    "......#####oooooo#ooo######..................",
    ".....####ooooooooo#o#o#o####.................",
    "....####ooooooooooo#ooo#o####................",
    "...####ooooooo#o#o#o#o#o#o####...............",
    "...###ooooooo#ooo#ooo#ooo#o###...............",
    "..###ooooo#o#o#o#o#o#o#o#o#o###..............",
    ".####oooooo#ooo#ooo#ooo#ooo#########.........",
    ".####ooo#o#o#o#o#o#o#o#o########o#####.......",
    ".###ooooo#ooo#ooo#ooo#o######ooooooo###......",
    ".###oooo#o#o#o#o#o#o#o###########ooooo##.....",
    ".###ooo#ooo#ooo#ooo#o###oo########ooooo##....",
    "###ooooo#o#o#o#o#o#o###o###########oooo###...",
    ".###ooooo#ooo#ooo#o###oooo##oooo###ooooo###..",
    ".####o#o#o#o#o#o#o###o#ooooooooo###ooooo###..",
    ".###ooo#ooo#ooo#oo##ooooooooooo####oooooo###.",
    ".####o#o#o#o#o#o#o###o#oooo#######ooooooo###.",
    ".#####ooo#ooo#ooo###oooooo#######oooooo#####.",
    "..###o#o#o#o#o#o#o##oo#oooo#####ooooo##oo###.",
    "...###o#ooo#ooo#o##ooooooooooooooooooooooo###",
    "...####o#o#o#o#o#o###o#o#ooooooooooooooo####.",
    "....####o#ooo#ooo###ooooooooooooooooooooo###.",
    ".....####o#o#o#o#o##oo#ooo#oooooooo#####o###.",
    "......######ooo#oo##ooooooooooooooooooooo###.",
    ".......##############o#o#o#o#o#ooo#o#o#o###..",
    ".........#############ooooooooooooooooo####..",
    "...........############ooo#ooo#ooo#ooo####...",
    "................#...####ooooooooooooo####....",
    ".....................######o#o#o#o######.....",
    "......................########o########......",
    ".......................###############.......",
    ".........................###########.........",
    "..............................#.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 16, 1, 1);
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
    const t=frame%48, wave=sin(t*PI/12);
    paint(backArm,0,-R(5*wave));
    paint(seat);
    paint(head);
    paint([10,11,35,36].includes(t)?blink:open);
    paint(arm,0,R(6*wave));
    return canvas;
  };
})();
return baby_mono;
},
function(){
const man_mono = (() => {
  // 男性　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const jeans = { x: 24, y: 75, rows: [
    ".................#############.....................#############............",
    "...############################......############################...........",
    "..##############################....##############################..........",
    ".################################..################################.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####.#################################.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####.#######o###o###o###o###o###o#####.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####.#################################.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o####..#######o###o###o###o###o###o####..........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o###..####o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o####..#######o########################..........",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o###..####o#ooo#o#o#o#o#o#o#o#o#o#o###..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o####..#######o###o###o###o###o###o####..........",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o###..####o#ooo#o#o#o#o#o#o#o#o#o#####..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o####...######o########################..........",
    "####o#ooo#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".####o#o#o#o###o#o#o#o#o#o#o####...######oo##o###o###o###o###o####..........",
    ".###o#o#o#o#o###o#o#o#o#o#o#####...###o#o#o#o#o###o#o#o#o#o#o#####..........",
    ".####o#ooo#o#o###o#o#o#o#o#o####...#######o#######################..........",
    ".###o#o#o#o#o#o#o###o#o#o#######...##############################...........",
    ".####o#ooo#o#o#o#o###o###o#o####...##############################...........",
    ".###o#o#o#o#o#o#o#o#####o#o#####...####ooooooooooooooooooooooo###...........",
    ".####o#ooo#o#o#o#o#o#o#o#o#o####...####o#ooooooooooooooooooo#o###...........",
    ".##############################....####oo#ooo#ooo#ooo#ooo#ooo####...........",
    ".##############################....################################.........",
    ".####ooooooooooooooooooooooo###....##################################.......",
    ".####o#ooooooooooooooooooo#o###.....###################################.....",
    ".#####ooo#ooo#ooo#ooo#ooo#oo###.....####################################....",
    ".################################...#########o#o#o#o#o#o#o###############...",
    ".##################################.#######oooooooooooooooooooo###########..",
    "..###########################################o#o#o#o#o#o#o#o#o#o##########..",
    "..########################################################ooo#ooo##########.",
    "..#########o#o#o#o#o#o#o#######################################o###########.",
    "..#######oooooooooooooooooooo###############################################",
    "..#########o#o#o#o#o#o#o#o#o#o##############################################",
    "..######################o#ooo#oo#########oooooooooooooooooooooooooo#########",
    "..###########################o##############################################",
    "...#########################################################################",
    "...########################################################################.",
    "...####oooooooooooooooooooooooooo#########################################..",
    "...######################################################################...",
    "...######################################################...................",
    "...######################################...................................",
    "....####################################....................................",
    ".....##################################.....................................",
    "......#################....................................................."
  ] };

  const tee = { x: 26, y: 46, rows: [
    "......................................#......................................",
    ".................................###########.................................",
    "..............................#################..............................",
    ".............................#########o#################.....................",
    ".................################ooo#ooo#ooo################.................",
    "................###############ooooooooooooooo################...............",
    ".............################o#o#o#o#o#o#o#o#o#o################.............",
    "............######oooooooo##ooooooooooooooooooooo##ooooooo#######............",
    "..........#######o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o######...........",
    "........#######ooooooooo###ooooooooooooooooooooooo###oooooooooo####..........",
    "......#######o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####.........",
    "....#######ooooooooooooo##ooooooooooooooooooooooooo##oooooooooooo####........",
    "...######o#ooooooooooooo##oo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o####.......",
    "..#####oooooooooooooooo##ooooooooooooooooooooooooooo##ooooooooooooo####......",
    ".####o#o#o#o#ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o####.....",
    "###ooooooooooooooooooooo##ooooooooooooooooooooooooo##oooooooooooooooo####....",
    "#####o#o#o#o#ooooooooooo##oo#ooo#ooo#ooo#ooo#ooo#oo##ooo#o#o#o#o#o#o#o###....",
    "####oooooooooooooooooooo###ooooooooooooooooooooooo###ooo#o#ooooooooooo####...",
    "#####o#o#o#o#oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o##ooo#o####o#o#o#o#o####...",
    "####oooooooooooooooooooooo##ooooooooooooooooooooo##oooo#o###ooooooooooo####..",
    ".####o#o#o#o#o#ooooooo#ooo###ooo#ooo#ooo#ooo#ooo###ooo#oo####o#o#o#o#o#####..",
    ".###oooooooooooooooooo#oooo####ooooooooooooooo####ooo##oo###oooooooooooo###..",
    ".####o#o#o#o#o#oooooooo##oooo####o#o#o#o#o#o####ooooo#ooo####o#o#o#o#o#o####.",
    ".###oooooooooooooooooooo#ooooo########o########oooo##oooo###oooooooooooo####.",
    ".####o#o#o#o#o#oooooooooo##oooooo###########oooooo##oooooo###o#o#o#o#o#o####.",
    ".####ooooooooooooooooooooo##oooooooooo#ooooooooo###ooooooo###oooooooooooo###.",
    ".####o#o#o#o#o#o#ooooooooooo##ooooooooooooooooo##ooooooooo###o#o#o###o#o#####",
    ".####ooooooooooooooooooooooooo####ooooooooo####ooooooooooo###o########ooo####",
    "..###o#o#o#o#o#o#ooooooooooooooooo#########ooooooooooooooo###########o#o#####",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooo########ooooooo####",
    "..###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#####",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.",
    "..###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#################..",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooo##############...",
    "..#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o###o#o#o#o####...",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooo###...",
    "..#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o###o#o#o#o####...",
    "...###ooooooooooooooooooo#ooooooooooooooooooooooooooo#oooooo###oooooooo###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####...",
    "...###ooooooooooooooooooooooooooooo#o#o#o#oooooooooooooooooo###ooooooooo###..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####...",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo###...",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o####...",
    ".....##########################################################oooooooo###...",
    "......#########################################################o#o#o#o####...",
    "..........###############################################.####oooooooo###....",
    ".....................############################.........#####o#o#o#####....",
    "...........................................................####ooooo####.....",
    "............................................................#####o#####......",
    ".............................................................#########.......",
    "..............................................................#######........",
    ".................................................................#..........."
  ] };

  const arm = { x: 16, y: 55, rows: [
    ".............###########...........",
    "...........################........",
    "..........###################......",
    "........########oooooo########.....",
    ".......#####ooooooooooooo######....",
    "......#####ooooooooooooooooo####...",
    ".....####oooooooooooooooooooo####..",
    "....####oooooooooooooooooooooo###..",
    "....###ooooooooooooooooooooooo###..",
    "...####ooo#ooooooooooooooooooo###..",
    "..####ooo#oooooooooooooooooooo####.",
    "..###ooooo#ooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooo####.",
    ".####ooo#o#ooooooooooooooooooo####.",
    ".###ooooo#ooooooooooooooooooooo###.",
    "####oooo#o#oooooooooooooooooooo###.",
    "####ooooooooooooooooooooooooooo###.",
    "####oo#o#o#oooooooo##########oo####",
    "####ooooo###########o#ooo#ooo#o####",
    "###ooo#o#o#o#o#o#o#o#o#o#o#o#oo####",
    "###oooooooooooooooooooooooooooo####",
    "###oooooooooooooo#################.",
    "#################################..",
    ".###############################...",
    "..#########oooooooooooooo####......",
    "...######o#ooooooooooo#o#####......",
    "....####ooooooooooooooooo###.......",
    "....####oo#ooooooooooo#oo###.......",
    "....####oooooooooooooooo####.......",
    "....#####o#ooooooooooo######.......",
    "....####oooooooooooooo#######......",
    "....####oo#oooooooooo###o####......",
    "....####oooooooooooo###ooo###......",
    "....###o#o#oooooooo####o#o###......",
    "....####ooooooooooo###oooo###......",
    ".....####o#oooooooo####ooo###......",
    "......####oooooooooo###ooo###......",
    ".......####o#o#o#o#o###o#o###......",
    "........###oooooooooo#ooo####......",
    ".........####o#ooo#ooo#o####.......",
    "..........#####oooooooo####........",
    "...........###############.........",
    "............#############..........",
    ".............###########...........",
    "................#######............"
  ] };

  const head = { x: 5, y: -1, rows: [
    "................................................................##....................................",
    "........................................#########............######...................................",
    "......................................#############.......##########....#####.........................",
    ".....................................################..#########################......................",
    "....................................#############################################.....................",
    "...................................###############################################....................",
    "....................##########....#################################################...................",
    "...................#################################################################..................",
    "..................###################################################################.................",
    ".................#######################################################################..............",
    "................#############################################################################.........",
    "...............###############################o###############################################........",
    "..............###############################o#################################################.......",
    "..............####################o###################o#############o#o#o#o#o#o#################......",
    ".............####################o#######o#o#####o#o#o#o###########o#ooo#ooo#ooo################......",
    "........########################o#o#####o#o#o#ooo#o#o#o#############o#o#o#o#o#o#o##############.......",
    ".....########################oooooo####o#o#o#ooo#o#o#o##########################oo############........",
    "....#######################oooo###o###o###ooo#o###o###############################o############.......",
    "...#######################oo#o#o#o#o#o#o#ooo#o#o#o#o##############################oo#############.....",
    "..#######################oo#o#o#o#o#o#o#ooo#o#o#o#o#################################o##############...",
    "..######################oo#o#o#o#o#o#ooo#o#o#o#o#o##################################oo##############..",
    "...####################o##o###o###o##oo###o###o######################################################.",
    "....#############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######################################################",
    ".....###########o#o###o#o#o#o#o#o#o#o#o#o#o#o#######o#################################################",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo################################################.",
    "......########o###o###o###o###o#######o###########o#################################################..",
    ".....######o#o#o#o#o#o#o#o#o#o#o###o#o###########o#################################################...",
    "....##########o#o#o#o#o#o#o#o#o###o#o###########o#################################################....",
    "....#############o#o#o#o#o#o#####o################################################################....",
    "...###################o###o######################################o###############################.....",
    "..###################o#o#o######################################ooooo###########################......",
    ".###################o#o#o#######################################ooooooo#########################......",
    "#####################o#oooo####################################oooooooooo########o###############.....",
    "######################o#o############################o########ooooooooooooo#####ooo##############.....",
    ".####################ooo###########################ooo######oooooooooooooo#####oooooo############.....",
    "..################o#o#o###########################o########oooooooooooooo#########ooo#############....",
    "...##############ooooo####################################oooooooooooooooo#########oo#############....",
    ".....###########o#o#o#################################oo#ooooooooooooooooooooo####ooo############.....",
    "......########oo#oo#################################ooooooooooooooooooooooooooooooooo####..#####......",
    ".....#########o#o#######################oo##o###ooooooooooooooooooooooooooooooooooooo####....##.......",
    ".....#########oo###########o############oooooooooooooooooooooooooooooooooooooooooooooo###.............",
    "....####################o#o#o#o#########ooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "....###################ooooooooo#######ooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "....##################ooo##oo#ooo######ooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "...##################oooo#o#oooooo#####ooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "...###################o###o###o#o######oooooooooooooooooooooooooooooooooooooooooooooo#o###............",
    "....#################oo#ooooo#oooo####ooooooooooooooooooooooooooooooooooooooooooooooooo###............",
    ".....###############o#ooo#ooo##oo#o###ooooooooooooooooooooooooooooooooooooooooooooooo#o###............",
    "......####..#########oooooooo##ooo####ooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    ".............#########o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooo#o####...........",
    ".............########ooooooo#ooooo##oooooooooooooooooooooooooooo##ooooooooooooooooooooo####...........",
    "..............########ooo#ooo#ooo###ooooooooooooooooooooooooooooo##oooooooooooooo#ooo#o####...........",
    "...............########ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "................########o#o#o#o###o#o#ooo#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o####...........",
    ".................##########o#####ooooooooooooooooooooooooooooooooooooo##ooooooooooooooo####...........",
    "..................##############o#ooo#o#o#o#o#o#oooooooooo##ooooooooo####oooooooo#ooo#o###............",
    "...................############oooooooooooooooooooooooooo#####oooo######oooooooooooooo####............",
    ".....................#########o#o#o#o#o#o#o#o#oooooooooooo#############oooooooooo#o#o#####............",
    ".......................######oooooooooooooooooooooooooooooo###########oooooooooooooooo###.............",
    "........................######ooo#ooo#ooo#oooooooooooooooooooo#####oooooooooooooo#ooo####.............",
    ".........................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "..........................######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#####..............",
    "............................#####oooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    ".............................######oo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#####................",
    "..............................#######oooooooooooooooooooooooooooooooooooooooooooo####.................",
    "................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    ".................................##########oooooooooooooooooooooooooooooooooo######...................",
    "...................................############oo#ooo#ooo#ooo#ooo#ooo#ooo#o#######....................",
    "......................................###############oooooooooooooooooo##########.....................",
    "........................................#######################################.......................",
    "............................................#################################.........................",
    ".................................................########################.............................",
    "...........................................................########..................................."
  ] };

  const eyes = { x: 50, y: 38, rows: [
    "...............................#....",
    ".....#.......................#####..",
    "...#####.....................#####..",
    "..#######...................###ooo#.",
    ".####ooo##..................###ooo#.",
    ".####ooo##..................###ooo#.",
    ".####ooo##.................#########",
    "###########.................#######.",
    ".#########..................#######.",
    ".#########..................#######.",
    ".#########...................ooo##..",
    "..#ooo###....................#####..",
    "...#####.......................#....",
    ".....#.............................."
  ] };

  const blink = { x: 48, y: 43, rows: [
    ".............................##.....##.",
    ".##........##...............###########",
    "##############...............#########.",
    ".############.................#######..",
    "..##########.....................#.....",
    "......#................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 19, 1, 1);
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
    const t=frame%60, a=t*PI/15, y=R(1.8*sin(a));
    paint(jeans);
    paint(tee,0,y);
    paint(arm,0,R(1.8*sin(a-.6)));
    paint(head,0,y);
    paint([16,17,49,50].includes(t)?blink:eyes,0,y);
    return canvas;
  };
})();
return man_mono;
},
function(){
const woman_mono = (() => {
  // 女性　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hairBack = { x: 5, y: 20, rows: [
    "..................................................#####################################....................",
    "..............##########################################################################...................",
    ".............############################################################################..................",
    "............##############################################################################.................",
    "...........################################################################################................",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###................",
    "..........##################################################################################...............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    ".........####################################################################################..............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..............",
    ".........###########o#########################################################################.............",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "........############o#o#######################################################################.............",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "........############o#o########################################################################............",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".......###########o#o#o#o######################################################################............",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............",
    ".......###########o#o#o#o#o#####################################################################...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".......###########o#o#o#o#o#####################################################################...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".......########oo#o#o#o#o#o#o###################################################################...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####...........",
    ".......########oo#o#o#o#o#o#o#o#######################################################o#o#######...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####...........",
    ".......########oo#o#o#o#o#o#o#o#######################################################o#o########..........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..........",
    ".......########oo#o#o#o#o#o#o#o#######################################################o#o########..........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####..........",
    ".......#######ooo#o#o#o#o#o#o#o#######################################################o#o########..........",
    ".......####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..........",
    "......########ooo#o#o#o#o#o#o#########################################################o#o########..........",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###..........",
    "......########ooo#o#o#o#o#o#o#########################################################o#o########..........",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###..........",
    "......######o#ooo#o#o#o#o#o###########################################################o#o########..........",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###..........",
    "......######o#ooo#o#o#o#o#o#############################################################o#########.........",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.........",
    "......######o#ooo#o#o#o#o#o#############################################################o#########.........",
    ".....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".....#######o#o#o#o#o#o#o###############################################################o#########.........",
    ".....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####........",
    ".....#####o#o#o#o#o#o#o#o###############################################################o#o########........",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###........",
    "....######o#ooo#o#o#o#o#################################################################o#o########........",
    "....###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...#######ooo#o#o#o#o#o###################################################################o#o#######.......",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####......",
    "..##############o#o#o#o###################################################################o#o########......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.....",
    ".#############o#o#o#o#######################################################################o#o#######.....",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###....",
    ".#############################################################################################o#########...",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#######################################################################################################.",
    ".....####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    "....######################################################################################################.",
    "....#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################o#o#o#o#o#o#########..",
    ".....###################################################################################################...",
    "......##########################################################.......##############################......",
    ".......###......######################################...........................###################.......",
    ".................###############################........................................###########........",
    "..................##########################..................................................####........."
  ] };

  const legs = { x: 33, y: 91, rows: [
    ".......###########...................###########................",
    ".....###############...............###############..............",
    "....#################.............#################.............",
    "....###oo#ooo#ooo####.............####ooo#ooo#oo###.............",
    "...###ooooooooooooo###...........###ooooooooooooo###............",
    "...###o#o#o#o#o#o#o###...........###o#o#o#o#o#o#o###............",
    "...###ooooooooooooo###...........###ooooooooooooo###............",
    "...###ooo#ooo#ooo#o###...........###o#ooo#ooo#ooo###............",
    "...###ooooooooooooo###...........###ooooooooooooo###............",
    "...###o#o#o#o#o#o#o###...........###o#o#o#o#o#o#o###............",
    "...###ooooooooooooo###...........###ooooooooooooo###............",
    "...###ooo#ooo#ooo#o###...........###o#ooo#ooo#ooo####...........",
    "...###ooooooooooooo###..........########################........",
    "...###o#o#o#o#o#o#o###.........###########################......",
    "...###ooooooooooooo###........##############################....",
    "...###ooo#ooo#ooo#o####.......######o#o#o#o##################...",
    "..########################....#####ooo#ooo#ooo#ooo#o##########..",
    ".###########################..######o#o#o#o#o#o#o#ooo##########.",
    "#############################################ooo#oooooo#########",
    "######o#o#o#o#####################################oooooo########",
    "#####o#ooo#ooo#ooo#ooo##############################ooo#########",
    "######o#o#o#o#o#o#o#ooo#########################################",
    "##############oo#oooooooo#######################################",
    "####################oooooo##########oooooooooooooooooooo########",
    "######################ooo#######################################",
    "###############################################################.",
    "##############################################################..",
    "######oooooooooooooooooooo###################################...",
    "############################################################....",
    "#################################...............................",
    ".###############################................................",
    "..#############################.................................",
    "...###########################.................................."
  ] };

  const dress = { x: 17, y: 51, rows: [
    "...................................................############..................",
    ".............................###################################.................",
    "..................###############################################................",
    ".................#################################################...............",
    "................########################oo#ooo#ooo#ooo#o##########...............",
    "...............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...............",
    "...............####o#o#o#o#o#o#o#o################################...............",
    "...............###o#o#o#o#o#o######################oooooooooo#####...............",
    "...............####ooo#ooo#o############oooooooooooooooooooo######...............",
    "..............####o#o#o#o#o##oooooooooooooooooooooooooooooo###o####..............",
    "..............#####o#o#o#o#o###ooooooooooooooooooooooooooo###o#####..............",
    "..............####o#o#ooo#ooo###ooooooooooooooooooooooooo###o#o####..............",
    "..............###o#ooo#ooooooo###ooooooooooooooooooooooo###ooo#####..............",
    "..............####o#o#o#o#o#o#o###ooooooooooooooooooooo###o#o#o####..............",
    "..............###o#o#o#o#ooooooo###ooooooooooooooooooo###o#o#o#####..............",
    "..............####o#o#o#o#ooo#ooo###ooooooooooooooooo###o#o#o#o####..............",
    ".............####o#ooo#oooooooooooo##ooooooooooooooo###ooo#ooo#o###..............",
    ".............#####o#o#o#o#o#o#o#o#o####oooooooooooo###o#o#o#o#o####..............",
    ".............####o#o#o#o#o#oooooooooo###oooooooooo###o#o#o#o#o#o###..............",
    ".............###o#o#o#o#o#o#o#ooo#ooo####oooooooo###o#o#o#o#o#o####..............",
    ".............###oo#ooo#ooo#oooooooooooo###oooooo###ooo#ooo#ooo#o###..............",
    ".............###o#o#o#o#o#o#o#o#o#o#o#o####oooo###o#o#o#o#o#o#o#####.............",
    ".............####o#o#o#o#o#o#o#oooooooooo###oo###o#o#o#o#o#o#o#o####.............",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#############################.............",
    "............########################################################.............",
    "............########################################################.............",
    "............########################################################.............",
    "...........##############################ooooooooooooooooooooooo#####............",
    "...........####o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo###............",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#####...........",
    "..........###o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".........#####o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o###o###o#o#o#o#o#o####..........",
    ".........###oo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o####.........",
    "........####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o###.........",
    "........###o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#####o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o###o###o###o#o#o#o#o####........",
    "......#####ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo####.......",
    "......####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o####......",
    ".....####o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".....###o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#####.....",
    "....####oo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#oo###.....",
    "....####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o####....",
    "...####o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o###...",
    "..#####ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o####..",
    ".####o#o#o#o#o###o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####.",
    "####o#o#o#o#o#o#o######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o####",
    "###ooo#ooo#ooo#ooo#ooo###########o#ooo#ooo#ooo#ooo##########oo#ooo#ooo#ooo#oo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..",
    "...###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...",
    "....#######################ooo#ooo#ooo#ooo##################################.....",
    ".......###############################################################...........",
    "...........####################################################..................",
    "...................#################################............................."
  ] };

  const arms = { x: 14, y: 54, rows: [
    ".............#####....................................................#####.............",
    "...........##########..............................................##########...........",
    ".........#############............................................#############.........",
    "........################........................................################........",
    ".......######o#o#o#######......................................######o#o#o#o#####.......",
    "......####ooo#ooo#ooo#####....................................#####oo#ooo#ooo#####......",
    ".....####o#o#o#ooo#o#o#####..................................####o#o#o#ooo#o#o#####.....",
    "....####ooo#ooooooo#ooo####..................................###ooo#ooooooo#ooo#####....",
    "...####o#o#ooooooo#o#o#o####................................###o#o#o#o#ooooooo#o#####...",
    "...###ooo#ooooooo#ooo#oo####................................####o#ooo#ooooooooooo####...",
    "..#####o#ooooo#o#o#o#o#o####................................#####o#o#o#o#o#ooooo#o####..",
    "..###oo#ooooooo#ooo#ooo####..................................###ooo#ooo#ooo#ooooooo###..",
    ".####o#ooooo#o#o#o#o#o#####..................................####o#o#o#o#o#o#ooo#o#####.",
    ".#####ooooooo#ooo#ooo#o####..................................#####ooo#ooo#ooo#ooo#o####.",
    ".####o#ooo#o#o#o#o#o#o#####..................................####o#o#o#o#o#o#o#o#o#####.",
    ".###ooo#ooo#ooo#ooo#ooo###....................................###oo#ooo#ooo#ooo#ooo####.",
    ".####o###o#o#o#o#o#o#o####....................................###o#o#o#o#o#o#o#o###o###.",
    ".###o#oo###oo#ooo#ooo#####....................................####ooo#ooo#ooo###o#oo###.",
    ".####o#o#o#####o#o#o#o####....................................#####o#o#o#o###o#o#o#o###.",
    ".###ooo#ooo#oo###oo#oo####....................................####o#ooo###o#ooo#ooo####.",
    "..#######o#o#o#o###o#####......................................####o###o#o#o#o#o######..",
    "...########oo#ooo#ooo####......................................####oo#ooo#ooo########...",
    "....###########o#o#o####........................................###o#o#o#o##########....",
    "....###oo########oo#o###........................................####ooo########oo####...",
    "...####o#ooo############........................................#############ooo#####...",
    "...###oooooooooo#######..........................................#######oooooooooo###...",
    "..#####o#o#o#o#o#o####............................................#####o#o#o#o#o#o####..",
    "..###ooooooooooooo###..............................................###oooooooooooo####..",
    ".####ooo#ooo#ooo#####..............................................####o#oo##ooo#oo####.",
    ".####oooooo###ooo###................................................###ooo###oooooo####.",
    ".####o#o#o#####o####................................................#####o###o#o#o#o###.",
    "####ooooooo###oo###..................................................###oo###ooooooo####",
    "#####ooo#oo###o####..................................................####o###ooo#ooo####",
    "####ooooooo#######....................................................###o###ooooooo####",
    "#####o#o#o########....................................................#######o#o#o#o####",
    "####oooooooo#o###......................................................###o#oooooooo####",
    "#####ooo#ooo#####......................................................####o#ooo#ooo####",
    ".####ooooooo####........................................................####ooooooo####.",
    "..#####o#o#####..........................................................####o#o#o####..",
    "...###########............................................................###########...",
    "....#########..............................................................#########....",
    ".....#######................................................................#######.....",
    "........#......................................................................#........"
  ] };

  const head = { x: 12, y: -1, rows: [
    "...........................................#############................................",
    ".................................############################...........................",
    "...........................#####################################........................",
    "........................##########################################......................",
    "......................##################o#o#o#o#o#o#o#o#o############...................",
    "....................###########o###o###o###o###o###o###o###o##########..................",
    "..................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "................#########o###o###o###o###o###o###o###o###o###o###o########..............",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..............#####o###o###o###o###o###o###o###o###o#o#o###o###o###o########............",
    "............######o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####...........",
    "...........######o###o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o###o###o####..........",
    "..........####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o####.........",
    ".........######o###o###o###o#o#o#o#o#o#ooo#o###o###o#######o###o###o###o###o####........",
    "........####o#o#o#o#o#o#o#ooo#ooo#ooooooooo#o#o#o#o#o#####o#o#o#o#ooooo#o#o#o####.......",
    ".......######o###o###o#o#o#o#o#o#o#ooooooo###o###o#######o###o###o#o#o###o###o###.......",
    "......####o#o#o#o#o#ooo#ooo#ooo#ooooooooo#o#o#o#o#######o#o#o#o#o#ooooooo#o#o#o###......",
    "......#####o###o###o#o#o#o#ooooo#o#oo##o###o###########o###o###o###o#o#o###o#######.....",
    ".....#####o#o#o#o#ooo#ooo#ooooooo#ooo#o#o#o#o#######o#o#o#ooo#o#o#o#ooooooo#o#o#####....",
    "....#####o###o###o#o#o#o#ooooooo#o###o###o###########o###oo##o###o###o#o#o###o######....",
    "...#####o#o#o#o#ooo#ooo#ooooooo#ooo#o#o#########o#o#o#o#ooo#o#o#o#o#o#ooooooo#o#o####...",
    "...####o###o###o#o#o#ooooooooo#o###o###########o###o###oo##o###o###o###o#o#o###o#####...",
    "...###o#o#o#o#ooo#ooooooooooo#ooo###########o#o#o#o#o#ooo#o#o###o#o#o#o#ooooo#o#o#####..",
    "..#######o###o#o#o#ooooooooo#o###########o###o###o###oo##o#######o###o###o#o#o###o####..",
    "..####o#o#o#ooo#ooooooooooo#o#########o#o#o#o#o#o#o#ooo#o#o#######o#o#o#ooooooo#o#o###..",
    ".######o###o#o#o#ooooooooo#########o###o###o###o##oo###o#####oo####o###o#o#o#o#o#######.",
    ".#####o#o#ooo#ooooooooooo#######o#o#o#o#o#o#o#o#ooo#o#o#o###oooo####o#o#o#ooooo#o#o####.",
    ".####o###o#o#o#ooooooo###########o###o###o###o#ooo###o#####oooooo####o###o#o#o#o#o#####.",
    "####o#o#o#o#ooo#ooooo#######o#o#o#o#o#o#o#o#ooooo#o#o#####oooooooo####o#o#ooooooo#o####.",
    "#######o#o#o#o#o#ooo#######o###o###o###o###ooo#o###o#####oooooooooo####o###o#o#o###o####",
    "####o#o#o#ooo#ooo#o#####o#o#o#o#o#o#o#o#ooooo#o#o#o####ooooooooooooo####o#o#ooooo#o#####",
    "#####o###o#o#o#o#o#######o###o###o###o#ooo###o#######oooooooooooooooo####o###o#o#o######",
    "####o#o#ooo#ooo#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#####oooooooooooooooooo####o#o#o#o#o#####",
    "###o###o#o#o#o#####o###o###o###o##oo###o###o######ooooooooooooooooooooo####o###o###o####",
    "####o#o#o#ooo#####o#o#o#o#o#o#ooooo#o#o#o#o#####oooooooooooooooooooooooo####o#o#o#o#o###",
    "#####o###o#o#####o###o###o##ooo##o###o########ooooooooooooooooooooooooooo####o###o######",
    "####o#o#ooo#####o#o#o#o#o#ooo#o#o#o#o#######ooooooooooooooooooooooooooooooo#####o#o#o###",
    "#######o#o#####o###o###ooo#o###o###o######oooooooooooooooooooooooooooooooooo#######o####",
    "####o#o#o#####o#o#o#ooo#o#o#o#o#o#######oooooooooooooooooooooooooooooooooooooo#########.",
    "#####o###o###o###o#ooo###o###o########oooooooooooooooooooooooooooooooooooooooooo######..",
    "####o#o#o###o#o#ooo#o#o#o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".######o###o###oo##o###o###o#####oooooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".###o#o#o#o#ooo#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".####o###o##oo###o###o###o###o##ooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".#####o#o#ooo#o#o#o#ooo#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "..#####o#ooo###o###o#o#o###o####oooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "..####o#ooo#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "...######o###o###o##oo###o#####ooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "...###o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "....#######o###o###oo##o###o###oooooooooooooooooooooooooooooooooooooooooooooooo###......",
    ".....#####o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooo###......",
    "......#######o###o##oo###o#####ooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o##......",
    "......####o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooo#.....",
    ".......####o###o###oo##o######oo#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o##......",
    ".......#####o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooo#ooooooooo#o###.......",
    "........#####o###o##oo###o#####o#o#o#o#o#ooooooooooooooo##oooooo####oooooooo###.........",
    "........####o#o#o#o#ooo#o#o##oooooooooooooooooooooooooo#####oo#####oooooooo###..........",
    "........#######o###o#o#o#####o#ooooo#ooooooooooooooooooo##########oooooooo###...........",
    ".........###o#o#o#o#ooo#o#o##oooooooooooooooooooooooooooo########oooooooo###............",
    ".........####o###o###o###o###o#ooo#oooooooooooooooooooooooo####oooooooo####.............",
    "..........####o#o#o#ooo#o####ooooooooooooooooooooooooooooooooooooooooo####..............",
    "..........#####o###o##oo#####o#o#o#o#o#o#ooo#ooooooooooooooooooooooo#####...............",
    "...........###o#o#o#o#ooo#o####ooooooooooooooooooooooooooooooooooo#####.................",
    "...........######o###o#o#o#######o#ooo#ooo#ooo#ooooooooooooooooo######..................",
    "............####o#o#o#ooo#o#########ooooooooooooooooooooooooo#######....................",
    ".............######o###oo################o#o#o#o#o#o#o#o##########......................",
    ".............#####o#o#o#ooo####..###############o###############........................",
    "..............#######o###o######....#########################...........................",
    "...............#####o#o#o#o#o####......###################..............................",
    "................#######o###o#####...............#.......................................",
    ".................#####o#o#o#o#####......................................................",
    "..................#######o###o####......................................................",
    "....................########o#o###......................................................",
    ".....................#############......................................................",
    ".......................##########.......................................................",
    "..........................######........................................................",
    ".............................##........................................................."
  ] };

  const eyes = { x: 49, y: 35, rows: [
    ".............#...........................#.",
    "...........####........................####",
    "....##########..................##########.",
    "...##########..................##########..",
    "..##########..................##########...",
    ".##########..................##########....",
    "######ooo##.................######ooo##....",
    ".#####ooo##..................#####ooo##....",
    "..####ooo##...................####ooo##....",
    ".###########.................###########...",
    "..#########...................#########....",
    "..##o######...................##o######....",
    "..#ooo#####...................#ooo#####....",
    "..##o######...................##o######....",
    "...#ooo###.....................#ooo###.....",
    "....#####.......................#####......",
    "......#...........................#........"
  ] };

  const shut = { x: 49, y: 42, rows: [
    "............#...........................#.",
    ".#.........###...............#.........###",
    "###.......####..............###.......####",
    ".####...#####................####...#####.",
    "..##########..................##########..",
    "...#######.....................#######....",
    "....####........................####......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 19, 1, 1);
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
    const t=frame%64, a=t*PI/32, wind=.82*sin(a)+.24*sin(2*a);
    paint(hairBack,0,0,(x,y,c)=>dot(x+R(max(0,y-39)*.14*wind),y,c));
    paint(legs);
    paint(dress,0,0,(x,y,c)=>dot(x+R(max(0,y-76)*.18*sin(a-.85)),y,c));
    paint(arms);
    paint(head);
    paint([19,20,53,54].includes(t)?shut:eyes);
    return canvas;
  };
})();
return woman_mono;
},
function(){
const grandpa_mono = (() => {
  // おじいさん　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: 10, y: 47, rows: [
    "....................................#################........................................",
    "..............................############################...................................",
    "...........................##################################................................",
    "........................###################o#o##################.............................",
    "......................############ooo#ooo#ooo#ooo#ooo#oo###########..........................",
    "...............##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "............##############o#ooo#ooo#ooo#ooo#ooo#ooo##################........................",
    "...........################o#o#o#o#o#o#o#o############################.......................",
    "..........######oooooooo###oo#ooo#ooo####################ooooooooo####.......................",
    ".........######o#o#o#o#o###o#o#o#o#o############oooooooooooooooooo#################..........",
    "........####ooooooooooooo###ooo#ooo###ooooooooooooooooooooooooooo#####################.......",
    ".......####o#o#o#ooooo#o#####o#o#o#o###oooooooooooooooooooooooooo######################......",
    "......###oooooooooooooooo###o#ooo#ooo###ooooooooooooooooooooooooo##oo####oooooooooo#####.....",
    ".....####ooooooooooooo#o#####o#o#o#o#o###ooooooooooooooooooooooo###o#o####ooooooooooo####....",
    "....####oooooooooooooooooo##ooo#ooo###o###oooooooooooooooooooooo####ooo###oooooooooooo###....",
    "...####o#ooooooooooooo#o#o###ooo#ooo###o###ooooooooooooooooooooo###o#o#o###ooooooooooo###....",
    "...###oooooooooooooooooooo###oooooooo###oo##ooooooooooooooooooo###ooo#o#o###ooooooooooo###...",
    "..#####o#ooooooooooooooo#o###o#o#o#o#o###o###oooooooooooooooooo####o#o######ooooooooooo###...",
    "..###ooooooooooooooooooooo###oooooooooo####o##ooooooooooooooooo##oo#o####o##ooooooooooo###...",
    ".####o#ooooooooooooooooo#o###ooo#ooo#ooo#######ooooooooooooooo###o#o#####o###oooooooooo###...",
    ".####oooooooooooooooooooooo##oooooooooooo####o##oooooooooooooo##o#oo###oo#o##oooooooooo###...",
    ".####o#ooooooooooooooooo#o###o#o#o#o#o#o#o#######ooooooooooooo###o#####o#o####ooooooooo###...",
    ".###ooooooooooooooooooooooo###ooooooooooooo####o##ooooooooooo###oo####o#ooo###ooooooooo###...",
    "#####o#ooooooooooooooooo#o####oo#ooo#ooo#ooo#######oooooooooo########o#o#o#o##ooooooooo###...",
    "####ooooooooooooooooooooooo###ooooooooooooooo####o##ooooooooo##oo###o#ooo#oo###oooooooo###...",
    "#####o#ooooooooooooooooo#o#o###o#o#o#o#o#o#o#o#######ooooooo###o###o#o#o#o#o###oooooooo###...",
    "###ooooooooooooooooooooooooo##ooooooooooooooooo####o##oooooo########ooo#ooo#o##oooooooo###...",
    "###o#o#o#o#o#o#ooooooooo#o#o##oo#ooo#ooo#ooo#ooo#######ooooo##o####o#o#o#o#o###oooooooo###...",
    "###oo######ooooooooooooooooo###oooooooooooooooooo####o##ooo#######ooo#ooo#ooo###ooooooo###...",
    "###o###################o#o#o###o#o#o#o#o#o#o#o#o#o#######oo######o#o#o#o#o#o##########o####..",
    "###oo##########################oooooooooooooooooooo####o########ooo#ooo#ooo#o###############.",
    "###o#o#o#o#####################o#ooo#ooo#ooo#ooo#ooo###########o#o#o#o#o#o#o################.",
    "###ooooooooooooooooooo######o##oooooooooooooooooooo######o####ooo#ooo#ooo#ooo###ooooo###o###.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#########o#o#o#o#o#o#o#o##ooo####o####.",
    "###oooooooooooooooooooooooooo###oooooooooooooooooo##ooo######oo#ooo#ooo#ooo#oo########ooo###.",
    ".################o#o#o#o#o#o#####ooo#ooo#ooo#ooo#oo##o#######ooo#o#o#o#o#o#o#o#####o#ooo#o###",
    "..##############################ooooooooooooooooooo#####o##oooooo#ooo#ooo#ooo###ooooooooo###.",
    "...######o#####################o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o###o#o#o#o####.",
    "......###oooooooooooooo#######ooooooooooooooooooooooooooo#ooooo#ooo#ooo#ooo#oo##ooooooooo###.",
    "......###ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#o#o#o#o#o#o#o###ooo#ooo####.",
    ".....###ooooooooooooo#ooo##oo#ooo#ooo#ooo#ooooooooooo#oooo#oooooo#ooo#ooo#ooo###oooooooo####.",
    "......###o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###..",
    "......###oooooooooooo#oo##o#ooo#ooo#ooo#ooo#ooo#ooo##o##oo##ooo#ooo#ooo#ooo#oo##ooooooo###...",
    "......###ooo#ooo#ooo##oo###o#o#o#o#o#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o#o#o#o#o#####ooo#o####...",
    "......####ooooooooooo#o###ooo#ooo#ooo#ooo#ooo#ooo#o##o##o##oo#ooo#ooo#ooo#ooo#####o######....",
    ".......####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o############.....",
    ".......####ooooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo##ooo#ooo#ooo#ooo#o#########.......",
    "........#####ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..#..........",
    ".........#######o###############################################################.............",
    "..........#####################################################################..............",
    "............###################################################################..............",
    ".............####o#o#ooo#o#o#o#o#o#o#o#o#############o#o#ooo#o#o#o#o#o#o#o#o###..............",
    ".............###o#o#ooooo#o#o#o#o#o#o#o####......###o#o#ooooo#o#o#o#o#o#o#o####..............",
    ".............########o#o#o###o###o###o#####......##############################..............",
    ".............###o#o####oo#o#o#o#####o#o####......################################............",
    ".............####o#o#o#####o#o###o#o#o#o###.....###################################..........",
    ".............###o#o#ooooo#####o#o#o#o#o####.....####################################.........",
    ".............##############################.....#########o#o#o#o#o#o#o###############........",
    ".............################################...########ooo#ooo#ooo#ooo#oo############.......",
    "............###################################.#########o#o#o#o#o#o#o#o#o#o###########......",
    "............##########################################################ooo#ooo###########.....",
    "............#########o#o#o#o#o#o#o#########################################o#############....",
    "............########ooo#ooo#ooo#ooo#oo###################################################....",
    "............#########o#o#o#o#o#o#o#o#o#o#################################################....",
    "............######################ooo#ooo################################################....",
    "............###########################o###############ooooooooooooooooooooooooooo########...",
    "............#############################################################################....",
    "............#############################################################################....",
    "............#############################################################################....",
    "............#######ooooooooooooooooooooooooooo##########################################.....",
    "............###########################################################################......",
    "............##########################################################################.......",
    "............#########################################........................................",
    ".............#######################################.........................................",
    "..............#####################################..........................................",
    "...............###################################..........................................."
  ] };

  const head = { x: 8, y: 0, rows: [
    ".................................................######################...........................",
    "..........................................#################################.......................",
    "......................................########################################....................",
    "...................................#####################oooooooooo###############.................",
    "...............................################o#o#o#o#o#o#ooo#o#o#o#o#o##########................",
    "...........................####################oooooooooooooooooooooooooooooo#######..............",
    ".........................#######################oooooooooooooooooooooooooo#ooo#######.............",
    "......................############oooooooooo###oooooooooooooooooooooooooooooooooo#####............",
    ".....................########o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooo#o#o#####...........",
    "....................######ooooooooooooooo####ooooooooooooooooooooooooooooooooooooooo####..........",
    "...................######o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooo#oo####.........",
    "..................####ooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooo####........",
    "........#############o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooo#o#####.......",
    ".......#############ooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "......#############o#o#o#o#ooo#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooo#oo####.....",
    ".....###oooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    ".....####o#o#o#o#o#o#o#ooooooo#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooo#o####....",
    "......###oooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "......#####o#o#o#o#o#ooooooo#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".....#####oooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "....#####o#o#o#o#ooooooooooo#o#o#o###oooooooooooooooo##o###o###o###o###ooooooooooooooooooo#o####..",
    "...####ooooooooooooooooooooooooooo##ooooooooooooooo#o#ooooooooooooooooo#o#ooooooooooooooooooo###..",
    "..#####o#o#o#ooooooooooooooo#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###..",
    "..####oooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#o#o#ooooooooooooooooo#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####ooooooooooooooooooooooooooooo##ooooooooooooooooooo#o#o#o#o#o#o#oooooooooooooooooooooooooo###.",
    ".####o#o#o#ooooooooooooo#o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "####ooooooooooooooooooo##ooooooooo##oooooooooooooooo#####ooooooooooooooooooo#####ooooooooooooo####",
    "#####o#o#ooooooooo#####o#o#o#o#o#o###ooooooooo#############ooooooooooooooo##############oooo#o####",
    "###oooooooooooo#####oooooooooooooo###ooooooo########ooooo###ooooooooooooo###ooooo#########oooo####",
    "###o#o#ooooo#####o#o#o#o#o#o#o#o#o###oooooo###oooooooooooo##ooooooooooooo##ooooooooooooo###ooo####",
    "###ooooooooo#oooooooooooooooooooooo##oooo####oooooooooooooo##ooooooooooo##ooooooooooooooo###ooo###",
    "###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####oo###ooooooooooooooo##ooooooooooooo##ooooooooooooooo###o####",
    "###ooooooo#oooooooooooooooooooooooo###o###ooooooooooooooo###ooooooooooooo###ooooooooooooooo###o###",
    "###o#o#o###o#o#o#ooo#o#o#o#o#o#o#o####o##ooooooooooo#######ooooooooooooooo#######ooooooooooo######",
    "###ooooo#ooooooooooooooooooooooooooo####oooooo###########ooooooooooooooooooo###########oooooo#####",
    "###o#o###o#o#ooooo#o#o#o#o#o#o#o###o#####oooo#######ooooooooooooooooooooooooooooo#######oooo######",
    "###ooo#ooooooooooooooooo#ooooooo##########oo###ooo#ooooooooooooooooooooooooooooooo#ooo####o###o###",
    "#####o#o#o#ooooo#o#o#########o#o######oo#######o#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#####o####",
    "####oooooooooooooo######o######o#####ooooo##ooo###ooo#ooooooooooooooooooooooooo###ooo#oooo#oooo###",
    ".####o#o#ooooo#o#####o#o#o#o#######ooooooooo#oo###ooo#oo#ooo#ooo#ooo#ooo#ooo#oo###ooo#oo#o#o#o####",
    ".####ooooooooooo###oooo#oooooo#####oooooooooooo###ooo#ooooooooooooooooooooooooo###ooo#ooooooooo###",
    ".####o#o#o#o#o#o###o#o###o#o#o#####ooooooo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#########ooo#ooo####",
    "..###oooooooooo###oo######ooooo####oooooooooooo#######ooooooooooooooooooooooooo#######oooooooo####",
    "..#####o#o#o#o###o#####o###o#o#o###ooooooooo#oo#######oo#ooo#ooo#ooo#ooo#ooo#oo#######oo#o#o#o####",
    "...###ooooooooo##o####ooo###oooo####ooooooooooo#######ooooooooooooooooooooooooo#######ooooooooo###",
    "...####o#o#o#o###o###o#o#o###o#o####oooooo#ooo#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#ooo#ooo####",
    "....###ooooooo##ooooooooooo###ooo###oooooooooooooo#ooooooooooooooooooooooooooooooo#oooooooooooo###",
    "....#####o#o#o###o#o#o#o#o#o#o#o#####ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    ".....####oooooo##ooooooooooooooo###oooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooooo###",
    "......#####o#o###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####",
    ".......####oooo###ooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "........#####o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    ".........####ooo###ooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..........#####o#####o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo###.",
    "...........####ooo######o######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "............#####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".............#####oooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "..............#######o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "................##########oooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooo####...",
    ".................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o####....",
    "...................####.####oooooooooooooooooooooooooooo#####oooooooooo####ooooooooooooooo####....",
    ".....................#...####o#ooo#ooo#ooo#ooo#ooo#ooo#oo#######oo#o#######ooo#ooo#ooo#oo####.....",
    "..........................####oooooooooooooooooooooooooooo###############ooooooooooooooo####......",
    "...........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#####.......",
    "............................######ooooooooooooooooooooooooooooo######oooooooooooooooo#####........",
    ".............................#######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..........",
    "...............................#######ooooooooooooooooooooooooooooooooooooooooooo######...........",
    "................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "..................................###############oooooooooooooooooooooooo###########..............",
    "....................................##############################################................",
    "........................................#######################################...................",
    "............................................################################......................",
    "..........................................................###########............................."
  ] };

  const mustache = { x: 41, y: 37, rows: [
    "..................................#.............................",
    "..............................#########.........................",
    "............................#############.......................",
    "...........................#####o#o#######......................",
    "..........................###oooooooooo####.....................",
    ".....................#######ooooooooo#o#####....................",
    "...................########oooooooooooooo###....................",
    "................############ooooooooo#o#o#####..................",
    "...............########oo##ooooooooooooooo######................",
    ".............#######o#oooo##o#o#o#o#o#o#o#########..............",
    "............######oooooooo##ooooooooooooo##oo#######.......##...",
    "...##....#######o#o#oooooo####o#o#o#o#o#####o#o###############..",
    "..############ooooooooooooo###ooooooooo###ooooooo##############.",
    ".#############o#o#ooooooooo#######o######oooo#o#o###############",
    "###########ooooooooooooooooooo#########ooooooooooooooo###ooo####",
    "####o#o#o#o#o#ooooooooooo#o#o#o#o###o#o#ooooooooo#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".#####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..###oooooooooooooooo##oooooooooooooooooooooo##ooooooooooo###...",
    "..####o#o#o#o#oooo####o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o###....",
    "...####ooooooooo###oooooooooooo#####oooooooooooooo##ooo####.....",
    "....####o#o#o###o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#####......",
    ".....####oooooooooooooooooo######.#####oooooooooooo######.......",
    "......######o#o#o#o#o#o#o#######...#####################........",
    ".......#######ooooooo#########......###################.........",
    "........#####################.........###############...........",
    "..........################...............########...............",
    "............###########........................................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const nod=pulse(t,5,13,16,25)+.6*pulse(t,24,30,31,39);
    const x=R(2*nod), y=R(4*nod);
    paint(body);
    paint(head,x,y);
    paint(mustache,x,y+3+R(1.4*sin(t*PI/10)));
    return canvas;
  };
})();
return grandpa_mono;
},
function(){
const grandma_mono = (() => {
  // おばあさん　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const skirt = { x: 18, y: 73, rows: [
    "...........#####################################################.............",
    "..........#######################################################............",
    ".........#########################################################...........",
    "........###########################################################..........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".......####o###o###o###o###o###o###o###o###o###o###o###o###o###o####.........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".......#############################################################.........",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "......#####o###o###o###o###o###o###o###o###o###o###o###o###o###o#####........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o####........",
    "......################################################################.......",
    ".....#####o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#####.......",
    ".....######o###o###o###o###o#######o###o###o#######o###o#o#o###o######.......",
    ".....###o#o#o#o#####o#o#o#o#o#####o#o#o#o#ooo###o#o#o#o#ooo###o#o#o####......",
    ".....######################################o#############o#############......",
    "....####o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#ooo#####o#o####......",
    "....###o###o#o#o#######o###o#######o###o###o#######o###o#######o###o####.....",
    "....####o#o#ooo#######o#o#ooo#######o#o#o#o#o#####o#o#o#o#o#####o#o#####.....",
    "...##########o#############o############################################.....",
    "...#####o#o#ooo#######o#o#o#o#######o#o#o#o#######o#o#o#o#######o#o#o####....",
    "...####o###o#o#########o###o###########o###o#######o###o###########o#####....",
    "...###o#o#o#ooo#######o#o#ooo#######o#o#o#o#########o#o#o#########o#o####....",
    "..###########o#############o#############o#############o##################...",
    "..####o#o#o#o###########o#o###########o#ooo#########o#o#o#########o#o#####...",
    "..#####o###o###########o###o###########o#o#############o###########o######...",
    ".#####o#o#o#o###########o#o###########o#ooo#########o#ooo#########o#o#o####..",
    ".##########################################################################..",
    ".###o#o#ooooo###########o#o###########o#o#o###########o#o######oooo#o#o####..",
    ".######o###ooooooo#o###o###o###o###o###o###o###o###o###ooooooooo###o###o####.",
    "####o#o#o#o#o#o#o#ooooooooooooooooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#####.",
    "###################################o#######################################..",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    "..#################o###o###o###o###o###o###o###o###o###o#################....",
    "...###########################o#o#o#o#o#o#o#o#o#o########################....",
    ".......#######################################################o###########...",
    "........####################################################ooooo##########..",
    "........#####################oooooo##########################oooooo#########.",
    "........#######################ooooo###########################ooooo########.",
    "........#########################oo##############################oo##########",
    "........#####################################################################",
    ".......######################################################################",
    ".......######################################################################",
    ".......######################################################################",
    ".......######################################################################",
    "........####################################################################.",
    ".........##################################################################..",
    "..........################################################################..."
  ] };

  const coat = { x: 20, y: 46, rows: [
    "...............................############.............................",
    ".......................##########################.......................",
    "...................#################################....................",
    "................#########################################...............",
    "..............#############o#o#o#o#o#o#o#o#o#o############..............",
    "............#########oo#ooo#ooo#ooo#ooo####################.............",
    "...........########o#o#o#o##################################............",
    ".........######oo#ooo########################ooooooooooo#####...........",
    "........#####o#o#o#o#############ooooooooooooooooooooooo######..........",
    ".......#####ooo#ooo##oooooooooooooooooooooooooooooooooo###o####.........",
    "......#####o#o#o#o#o###oooooooooooooooooooooooooooooooo##o#o####........",
    ".....#####ooo#ooo#ooo###oooooooooooooooooooooooooooooo####ooo####.......",
    "....#####o#o#o#o#o#o#o###ooooooooooooooooooooooooooooo###o#o#o####......",
    "....####ooo#ooo#ooo#ooo####oooooooooooooooooooooooooo###ooo#ooo###......",
    "...####o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooo##o#o#o#o#o###.....",
    "..####ooo#ooo#oooooooooooo###ooooooooooooooooooooooo###oo#ooo#oo####....",
    "..#####ooo#ooo#ooo#ooo#ooo#####ooooooooooooooooooooo###o#o#o#o#o####....",
    "..###oo#oooooooooooooooooooo####ooooooooooooooooooo###o#ooo#ooo#o####...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooo####o#o#o#o#o#o###...",
    ".#####ooooooooooooooooooooooooo####oooooooooooooooo###ooo#ooo#ooo####...",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#o####oooooooooooooo###o#o#o#o#o#o#o####..",
    ".###ooo#oooooooooooooooooooooooooo###ooooooooooooo##ooo#ooo#ooo#ooo###..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooooo####o#o#o#o#o#o#o####..",
    "####o#ooooooooooooooooooooooooooooooo###ooooooooo##oo#ooo#ooo#ooo#o####.",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooo###o#o#o#o#o#o#o#o#####.",
    "####ooo#ooooooooooooooooooooooooooooooo####ooooo##o#ooo#ooo#ooo#ooo####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooo####o#o#o#o#o#o#o#o#o###.",
    "###oo#oooooooooooooooooooooooooooooooo##o####o####ooo#ooo#ooo#ooo#oo###.",
    "###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#######o#o#o#o#o#o#o#o#o#o###.",
    "####ooo#oooooooooooooooooooooooooooooo##o#######ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#oooooooooooooooooooooooooooooooooo##ooo##oo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooooooooooooooooooooooooooooooooooo#oo##ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#oooooooooooooooooooooooooooooooooo##ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o###o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#oooooooooooooooooooooooooooooo##o###o#o#ooo#ooo#ooo#ooo#ooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooooooooooooooooooooooooooo#ooo###o##oo#ooo#ooo#ooo#ooo#ooo#oo####",
    "#####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo##oo###o#ooo#ooo#ooo#ooo#ooo#####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#oo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#########.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########oo#ooo###############..",
    "..#####################o#o#o#o#o#o#o#o#o####..#######################...",
    "...########################################....###################......",
    "....######################################......###########.............",
    ".............############################........####...................",
    "..............................##########................................"
  ] };

  const left = { x: 62, y: 56, rows: [
    "...................########...........",
    "..................###########.........",
    ".................#############........",
    "................######o#o######.......",
    "...............######o###o######......",
    "..............####o#o#o#o#o#o####.....",
    "..............###o#o#o#o#o#o#o####....",
    ".............###o#o#o#o#o#o#o#o####...",
    "............#####o###o###o###o#####...",
    "...........#####o#o#o#o#o#o#o#o#####..",
    "...........####o#o#o#o#o#o#o#o#o#####.",
    "..........####o#o#o#o#o#o#o#o#o#o####.",
    "..........###o###o##oo###o###o###o###.",
    ".........###o#o#o#ooooo#o#o#o#o#o#####",
    "........#####o#o#ooooooo#o#o#o#o#o####",
    ".......#####o#o#o#ooooo#o#o#o#o#o#####",
    ".......######o###ooooooo#o###o###o####",
    ".....###########o#ooooooo#o#o#o#o#####",
    "....#######o#######ooooo#o#o#o#o#o####",
    "...####ooooooooo###oooooo#o#o#o#o#####",
    "..#####o#o#o#o#o####oooo#o###o###o####",
    ".####ooo###ooooooo###oooo#o#o#o#o####.",
    ".########ooo#ooo#oo##ooooo#o#o#o#####.",
    ".###ooooooooooooooo##oooo#o#o#o#o####.",
    "###o#o#o#o#o#o#o#o#o##oooo###o######..",
    ".###ooooooooooooooo##oooooo#o#o####...",
    ".####ooo#ooo#ooo#oo##ooooo#o#o####....",
    ".####ooooooooooooo###oooooo#o####.....",
    "..#####o#o#o#o#o#####ooooo######......",
    "...####ooooooooo####o#oo#######.......",
    "....#######o##################........",
    ".....#######################..........",
    ".......##################.............",
    "...........#..########................",
    "...............###...................."
  ] };

  const right = { x: 16, y: 55, rows: [
    "............#####............................",
    "..........##########.........................",
    ".........############........................",
    ".......###############.......................",
    "......#####ooooooo#####......................",
    ".....######o#o#o#o#o####.....................",
    "....####o#ooo#ooo#ooo####....................",
    "....#####o#o#o#o#o#o#####....................",
    "...####oooooooooooooo####....................",
    "..#####o#o#ooooo#o#o#####....................",
    "..####ooo#ooooooo#ooo####....................",
    ".####o#o#o#ooo#o#o#o#####....................",
    ".####oooooooooooooooo####....................",
    ".####o#o#ooo#o#o#o#o#####....................",
    "####o#ooooooo#ooo#ooo#########...............",
    "#####o#ooooo#o#o#o#o#####o#####..............",
    "####ooooooooooooooooo###ooo#####.#...........",
    "###o#o#o#o#o#o#o#o#o#o#ooooo##########.......",
    "###oo#ooo#ooo#ooo#ooo#ooooooo###########.....",
    "###o#o#o#o#o#o#o#o#o#oooooo######o#######....",
    "###ooooooooooooooooooooooo###ooooooooo####...",
    "#####o#o#o#o#o#o#o#o#oooo####ooo#ooo#oo####..",
    "####o#ooo#ooo#ooo#ooo#oo###ooooooooooooo####.",
    ".####o#o#o#o#o#o#o#o#ooo###ooo#ooo#ooo#oo###.",
    ".###oooooooooooooooooooo##ooooooooo#########.",
    ".####o#o#o#o#o#o#o#o#oo##ooo#ooo#ooo#ooo#o###",
    "..####ooo#ooo#ooo#oooooo##ooooooooooooooo###.",
    "..#####o#o#o#o#o#o#o#ooo###ooo#ooo#ooo#oo###.",
    "...####ooooooooooooooooo###ooooooooooooo####.",
    "....#####o#o#o#o#o#oooooo####ooo#ooo#oo####..",
    ".....#####ooo#ooo#ooooooo####ooooooooo####...",
    "......#####o#o#o#o#o#ooo#o#######o#######....",
    ".......###############o#################.....",
    ".........#############################.......",
    "..........##################.....#...........",
    "...................########.................."
  ] };

  const head = { x: 5, y: 0, rows: [
    "...................#..........................####################.............................",
    "..............###########................#############################.........................",
    "...........#################.........####################################......................",
    "..........#########o#########....################ooooooooooooo#############....................",
    "........######o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o##########..................",
    ".......######ooooooo#ooo#oo############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########................",
    "......####o#ooooooo###o#o#o#########o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#######...............",
    ".....####ooooooooooooooooo######oooooooooooooooooooooooooooooooooooooooooooo######.............",
    "....####ooooooooooo#ooo#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######............",
    "....###oooooooooooooooo####o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#oo#####...........",
    "...###ooooooooooo#ooo#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#o#o#o####..........",
    "..####ooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "..###oooooooooo#ooo#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o####........",
    "..###oooooooooooooo###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.......",
    ".###ooooooooo#ooo#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooooo#o#o#o####......",
    ".###ooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".###ooooooo#ooo#o###o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#ooooo#o#o#o###.....",
    ".###oooooooooooo##oo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#ooo#ooooooo#oo####....",
    ".###ooooo#ooo#o###o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o####....",
    "###oooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#oooooooooooooo####...",
    ".###ooooooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o###o#o#o#o###o#o#ooooo#o#o####..",
    ".###oooooooooo###ooooooooooooooooooooooooooooooooooooooo#ooo#o###ooo#ooo#o#o#ooo#ooooooo#####..",
    ".###ooooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooo#o####..",
    ".###ooooooooo###oooooooooooooooooooooooooooooooooooooooooooo##ooooooo#oooooo#ooooooooooooo####.",
    ".###o#o###o#o###o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o###o#o#o#####o#o###o#o#ooooo#o#####.",
    "..###ooo#ooo###o#ooooooooooooooooooooooooooooooo#ooo#ooo###o#ooo#oo######ooo##oo#ooooooo#oo###.",
    "..####o###o#####o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o###o#o#o#o####o##o#o#o###o#o#ooooo#o###.",
    "..####oooooo###ooooooooooooooooooooooooooooooooooooooo###oooooooo###oo###ooooo#oooooooooooo####",
    "...###o#o#o#####ooo#ooooooooooooooooooo#o#o#o#o#o#o#o###o#o#o#o####oooo###o#o#o#o#o#ooooo#o####",
    "....###o#ooo##oooooooooooooooooooooooooo#ooo#ooo#oo##ooo#ooo#oo###oooooo##oo#ooo#ooo#ooo#oo####",
    "....####o#o###o#o#ooooooooooooooo#ooo#o#o#o#o#o#o###o#o#o#o#o####oooooooo###o#o###o#o#ooo#o####",
    ".....####ooo##ooooooooooooooooooooooooooooooooo###oooooooooo####ooooooooo###ooooo#ooooooooo####",
    "......####o###o#ooo#ooooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o######ooooooooooo####o#o#o#o#ooo#o####",
    ".......#######oooooooooooooo#ooo#ooo#ooo#oo###oo#ooo#ooo#####oooooooooooooo##ooo#ooo#ooo#oo####",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o######oooooooooooooooo###o#o#o#o#o#o#o####",
    "..........#####oooooooooooooooooooooo###oooooooooooo#####ooooooooooooooooooo####ooooooooooo####",
    "...........#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######oooooooooooooooooooooo#######o#o#o#o####",
    "...........####o#ooo#ooo#ooo######oo#ooo#ooo#ooo#######ooooooooooooooooooooooo####oo#ooo#oo####",
    "............####o#o#o#o#o#####o#o#o#o#o#o#o#o########oooooooooooooooooooooooooo#####o#o#o#o####",
    "............###oooooooooooooo#ooooooooooooo######oooooooooooooooooooooooooooooooo####oooooo###.",
    "............####o#o#o#o#o#########o#o#o#o######ooooooooooooooooooooooooooooooooooo######o#o###.",
    "............#####ooo#ooo#####o#####o#oo######oooooooooooooooooooooooooooooooooooooo###########.",
    ".............###o#o#o#o###ooo#ooo###o#####ooooooooooooooooooooooooooooooooooooooooooo########..",
    ".............###oooooo###ooooooooo######oooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".............#####o#o###o#o###o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "..............###ooo###oooo#o#oooooo##oooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "..............####o#o##oo##oo##oo#oo##oooooooooooooooooooooooooooooooooooooooooooooooooo##.....",
    "..............####ooo##o##ooooo#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "...............#######o#o#o#o#o###o#o##oooooooooooooooooooooooooooooooooooooooooooooooo##......",
    "................###o###ooooooooooooo##ooooooooooooooooooooooo##oooooooooooooooooooooooo##......",
    "................####o##oo#ooo#ooo#oo##ooooooooooooooooooooooooo##ooooooooooooooooooooo##.......",
    ".................###o##ooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooo##.......",
    ".................#######o#o#o#o#o#o###ooo#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o##........",
    "..................#######ooooooooo###ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#oo#.......",
    "...................#######ooo#ooo###o#o#o#o#o#o#o#oooooooooooooooooooo#oooooooo#o#o#o##........",
    "....................#########o#####ooooooooooooooooooooo##ooooooooooo###ooooooooooooo#.........",
    ".....................#############o#o#o#o#o#o#o#ooooooo####oooooooo####oooooooooooo##..........",
    "......................##.#####oooooooooooooo#ooooooooooo#####oooo#####ooooooooooo##............",
    "...........................####oo#ooo#ooo#ooooooooooooooo############ooooooooooo##.............",
    "............................####oooooooooooooooooooooooooo##########ooooooooooo##..............",
    ".............................#####o#o#o#o#o#ooooooooooooooooo####ooooooooooooo##...............",
    "..............................#####ooooooooooooooooooooooooooooooooooooooooo###................",
    "...............................#######ooo#ooo#oooooooooooooooooooooooooooo####.................",
    ".................................######ooooooooooooooooooooooooooooooooo####...................",
    "...................................#######o#o#o#o#o#o#ooooooooooooooo#####.....................",
    ".....................................########ooooooooooooooooooo########.......................",
    ".......................................###############o###############.........................",
    "..........................................#########################............................",
    ".............................................###################...............................",
    "......................................................#........................................"
  ] };

  const eyes = { x: 50, y: 39, rows: [
    "................................#....",
    "..............................#####..",
    "....#........................###ooo#.",
    "..#####......................###ooo#.",
    ".###ooo#.....................###ooo#.",
    ".###ooo#....................#########",
    ".###ooo#.....................#######.",
    "#########....................#######.",
    ".#######.....................#######.",
    ".#######......................#####..",
    ".#######........................#....",
    "..#####..............................",
    "....#................................"
  ] };

  const smile = { x: 47, y: 43, rows: [
    ".....######......................######....",
    "...##########...................#########..",
    "..############................############.",
    ".#####....#####..............#####....#####",
    ".###........###..............###........###",
    "###..........#..............###..........#.",
    ".#...........................#............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 18, 1, 1);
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
    const t=frame%54, greet=pulse(t,3,12,28,39), bow=pulse(t,9,17,22,33);
    const join=R(8*greet), x=R(6*bow), y=R(4*bow);
    paint(skirt);
    paint(coat,0,0,(u,v,c)=>dot(u+R(bow*(84-v)/7),v,c));
    paint(left,x-join,y-R(greet*2));
    paint(right,x+join,y-R(greet*2));
    paint(head,x,y);
    paint(greet>.68?smile:eyes,x,y);
    return canvas;
  };
})();
return grandma_mono;
},
function(){
const student_mono = (() => {
  // 学生　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: 34, y: 81, rows: [
    "....#############..................#############....",
    "...###############................###############...",
    "..#################..............#################..",
    ".####o#o#o#o#o#o####............#####o#o#o#o#o#####.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####ooo#ooo#ooo####............###o#ooo#ooo#ooo###.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####o#o#o#o#o#o####............###o#o#o#o#o#o#o###.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####ooo#ooo#ooo####............###o#ooo#ooo#ooo###.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####o#o#o#o#o#o####............###o#o#o#o#o#o#o###.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####ooo#ooo#ooo####............###o#ooo#ooo#ooo###.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####o#o#o#o#o#o####............###o#o#o#o#o#o#o###.",
    ".###ooooooooooooo###............###ooooooooooooo###.",
    ".####ooo#ooo#ooo####............###o#ooo#ooo#ooo###.",
    ".###################............###################.",
    "#####################..........#####################",
    "###oo#########oooo###..........###oo#########oooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "###ooooooooooooooo###..........###ooooooooooooooo###",
    "#####################..........#####################",
    ".###################............###################.",
    "..#################..............#################.."
  ] };

  const socks = { x: 38, y: 102, rows: [
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo",
    "ooooooooooooo..................ooooooooooooo"
  ] };

  const feet = { x: 31, y: 105, rows: [
    "....#####################..........#####################..........",
    "...#########################......#########################.......",
    "..############################...############################.....",
    ".##############################.##############################....",
    ".##############################################################...",
    ".###############################################################..",
    ".######oooooooooo#####################oooooooooo#################.",
    ".#####o#o#o#o#o#o#####ooo#############o#o#o#o#o#o####ooo##########",
    ".######oooooooooo####oooooo###########oooooooooo####oooooo########",
    "######################oooooo#########################oooooo#######",
    "########################ooo############################ooo########",
    "##################################################################",
    "######ooooooooooooooooooooo##########ooooooooooooooooooooo########",
    "##################################################################",
    "#################################################################.",
    ".###############################################################..",
    "..##############################.##############################...",
    "...############################...############################...."
  ] };

  const uniform = { x: 16, y: 54, rows: [
    ".....................................................############.......................",
    "..............................####################################......................",
    "..................#################################################.....................",
    ".................###################################################....................",
    "................#########################oooooooooooooooooooooooo###....................",
    "...............###ooooooooooooooooooooooooooooooooooooooooooooooo###....................",
    "......#############oooooooooooooooooooooooooooooooooooooooooooooo###.#############......",
    "....###############oooooooooooooooooooooooooooooooooooooooooooooo###################....",
    "...################oooooooooooooooooooooooooooooooooooooooooooooo####################...",
    "..####oooooooooo###oooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooo####..",
    ".###oooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooo###.",
    ".###ooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooo###.",
    "###oooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooo###",
    "###oooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooo###",
    "###oooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooo###",
    "###oooo#ooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooo###",
    "###ooo#o#oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooo###o#oooooooooooooo###",
    "###oooo#ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooo##ooo#ooooooooooooo###",
    "###o#o#o#oooooooo###oooooooooooooooooooooooooooooooooooooooooooooo###o#oooooooooooooo###",
    "###oo#o#ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooo##o#o#ooooooooooooo###",
    "###ooo#o#oooooooo###oooooooooooooooooooooooooooooooooooooooooooooo##oo#oooooooooooooo###",
    "###oooo#ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooo###oo#ooooooooooooo###",
    "###ooo#o#ooooooooo##oooooooo#o#o#o#o#ooooooooooooooooooooooooooooo###o#oooooooooooooo###",
    "###oooo#oooooooooo##ooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooo###oooooooooooooooo###",
    "####################oooo#o#o#o#ooo#o#o#ooooooooooooooooooooooooooo######################",
    "####################oooooooooooooooooooooooooooooooooooooooooooooo######################",
    ".###################oooo#ooooooooooooooooooooooooooooooooooooooooo#####################.",
    ".####ooooooooooooo##################################################ooooooooooooooo####.",
    ".######################################################################################.",
    ".###########################################ooo#o##oooo#o#ooooo#o######################.",
    ".######################o####oo#o####oo#o####oo#o####oo#o###ooo#o#######################.",
    "..####################o#####o#o#o###o#o#o###o#o#o###o#o#o###o#o#o#####################..",
    "...#####oo#ooo#oo####o#o###ooo#o####oo#o####oo#o####oo#o#o###o#o#o######oo#ooo#oo####...",
    "....###ooooooooooo##ooo####oooo#####ooo#o###ooo#o####oo#oo####o#ooo##oo#oooooooooo###...",
    "....###o#o#o#o#o#o###o####oo#o#o###ooo#o#####o#o#####ooo#o####oo#o#######o#o#o#o####....",
    "....###o#ooooooooo##o#o###o#o#o####oo#o######oo#o#####o#o#o###ooo#o###oo#oooooooo###....",
    "...####o#o#ooo#ooo###o###ooo#o#####o#o#o#####o#o#o####oo#o#####ooo#o###o#o#ooo#oo###....",
    "....###o##oooooooo##o####oo#ooo####oooo######oo#oo####ooooo#####ooo####ooooooooo####....",
    "....###o###o#o#o#o#########o#o#####o#o#o#####o#o#o#####o#o#######o#o###o#o#o#o#o###.....",
    "....###oo#oooooooo##o#####o#o#######o#o#######o#o#######o#o#####o#o#o###ooooooo###......",
    "....####oo#ooo#oo########o#o#o#####o#o#o#####o#o#o#####o#o#o#####o#o#o#####o######......",
    ".....###ooooooooo#########o#o#######ooo#######o#o#######ooo#######o#o############.......",
    "......###o#o#o#o###########o#########o#########o#########o#########o###########.........",
    "......######o#################################################################..........",
    ".......######################################################################...........",
    ".........###################################################################............",
    "............#...######################################################..................",
    "............................................#..........................................."
  ] };

  const collar = { x: 29, y: 53, rows: [
    "...............................###########################...",
    "...########################################################..",
    "..##########################################################.",
    ".############################################################",
    "###o#o#o#o#o#o#o#o#o###############################o#o#o#####",
    "####o###o###o###o####ooooooooooooooooooooooooooo####o#######.",
    ".####o#o#o#o#o#o#o#o###oooooooooooooooooooooooo####o#o#o###..",
    "..#######oo#############oooooooooooooooooooooo#############..",
    "...####o#ooo#o#o#o#o#o###oooooooooooooooooooo####o#o#o####...",
    "...#####o##oo###o###o#####oooooooooooooooooo####o#ooo#####...",
    "....#####o#o#ooo#o#o#o#o####ooooooooooooooo####o#ooo#####....",
    ".....#########oo#############ooooooooooooo######o########....",
    ".....####o#o#o#ooo#o#o#o#o####ooooooooooo####ooo#o#o####.....",
    "......######o###ooooo###o######o############ooo#o#######.....",
    ".......####o#o#o#o#ooo#o#o#o###############ooo#o#o#####......",
    "........##############ooo#######ooooooo#o#############.......",
    "........#####o#o#o#o#o#ooooo#o##oooooooooo###o#o#o####.......",
    ".........###o###o###o###o##oo###o#o#o#o#o###o###o####........",
    "..........#######o#o#o#o#o#o#o##oooooooooo###o######.........",
    "...........#######################o#o#o#o##########..........",
    "............###########o#o#o#o####################...........",
    "..............##############o####################............",
    ".................###############oo#ooo#ooo#####..............",
    ".....................###########o#o#o#o#o#o###...............",
    "........................#######o#ooo#ooo#oo###...............",
    "...........................#####o#o#o#o#o#o####..............",
    "...........................####ooo#ooo#ooo#####..............",
    "...........................###o#o#o#o#o#o#o####..............",
    "...........................###oo#oo###oo#ooo###..............",
    "..........................####o#o#######o#o####..............",
    "..........................###o#o#########o#o####.............",
    "..........................####o#####.###########.............",
    ".........................####o#####....#########.............",
    ".........................########.......#######..............",
    "..........................######..........####...............",
    "...........................####............##................",
    "............................##..............................."
  ] };

  const bob = { x: 13, y: 3, rows: [
    ".....................................#####################..................................",
    "...............................###############################..............................",
    "...........................######################################...........................",
    "........................###########################################.........................",
    ".....................################################################.......................",
    "...................####################################################.....................",
    "..................###############o#o#o#o#o#o#o#o#o#######################...................",
    "................##########################################################..................",
    "...............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.................",
    "..............##############################################################................",
    ".............##########o#o#o#o#o#o#o#o#o#o#o#o#o#############################...............",
    "............##################################################################..............",
    "...........########o#o#o#o#o#o#o###############################################.............",
    "..........################################o#o#o#o#o#o#o#o#o#####################............",
    ".........########o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#################...........",
    ".........#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..........",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o############..........",
    ".......#####################o#o#ooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o############.........",
    ".......########o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############........",
    "......##################o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........",
    "......#######o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###########.......",
    ".....#################o#ooooooo#o###o#o#############o#o#o#o#o#######o#o#o#o##########.......",
    ".....########o#o#o#o#o#ooooooo#####o#####################################o#o##########......",
    ".....#############o#o#ooooo#o#########################################################......",
    "....#######o#o#o#o#o#o#ooo#o##########################################################......",
    "....##############o#o#o#o##############################################################.....",
    "....#######o#o#o#o#o#o#o#####################################o#########################.....",
    "....############o#o#o#o###############o######################o#########################.....",
    "...######o#o#o#o#o#o#o###############oo#####################ooo########################.....",
    "...###########o#o#o##################oo#####################ooo########################.....",
    "...######o#o#o#o#o##################oooo####################ooo#########################....",
    "...###########o#o###################oooo###################ooooo########################....",
    "...######o#o#o#o###################ooooo###################ooooo########################....",
    "...################################oooooooooooo#ooooooooooooooooooooooooo###############....",
    "...######o#o#o#o##################ooooooo########ooooooooooooooooooo####################....",
    "..###############################ooo############ooooooooooooooo#########################....",
    "..#######o#ooo#o#################oo############ooooooooooooooo############oo############....",
    "..##########o####################ooo##########ooooooooooooooooo##########oooo###########....",
    "..#######o#ooo#o#################oooo####ooo##oooooooooooooooooo####ooo##ooooo##########....",
    "..##########o###################ooooo####ooo##oooooooooooooooooo####ooo##oooo############...",
    "..#######o#ooo#o#o##############ooooo####ooo##oooooooooooooooooo####ooo##oooooo##########...",
    "..##########o###################oooo###########oooooooooooooooo###########ooo#o###o######...",
    "..#######o#o#o#o#o#############oooooo#########oooooooooooooooooo#########oooooo###o######...",
    "..#########o###################oooooo#########oooooooooooooooooo#########oooo#o###o######...",
    "..#######o#o#o#o#o#############oooooo#########oooooooooooooooooo#########oooooo##########...",
    "..#########o###################oooooo#########oooooooooooooooooo#########oo#o#o###o#######..",
    "..#######o#o#o#o#o############oooooooo#ooo###oooooooooooooooooooo#ooo###ooooooo###o#######..",
    "..############################ooooooooo#####oooooooooooooooooooooo#####oo#ooo#o###o#######..",
    "..#######o#o#o#o#o############ooooooooooo#ooooooooooooo#oooooooooooo#oooooooooo####o######..",
    ".#############################o#o#o#o#o#ooooooooooooo#####ooooooooooooo#o#o#o#o###########..",
    ".########o#o#o#o#o###########ooo#ooo#ooo#ooooooooooo#######ooooooooooooo#ooo#oo####o######..",
    ".#############################o#o#o#o#o#oooooooooooo#######oooooooooooo#o#o#o#o############.",
    ".########o#o#o#o#o#o#########oooooooooooooooooooooo#########ooooooooooooooooooo####o#######.",
    ".###############o#o#o#o#####o#o#o#o#oooooooooooooooo#######oooooooooo#o#o#o#o##############.",
    ".########o#o#o#o#ooo#ooo#oo##ooooooooooooooooooooooo##ooo##ooooooooooooooooooo#####o#######.",
    ".###################o#o#o#o###ooo#ooo#ooooooooooooooo#####ooooooooooo#ooo#ooo##############.",
    ".######o#o#o#o#o#o#o#o##oo#####oooooooooooooooooooooooo#oooooooooooooooooooo################",
    "################################o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#################",
    "#################################ooooooooooooooooooooooooooooooooooooooooo##################",
    "###################################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####################",
    ".#####################################oooooooooooooooooooooooooooooooo#####################.",
    "..########################################o#o#o#o#o#o#o#o#o#o#o#o#o#######################..",
    "...############################################oooooooooooooooo##########################...",
    ".....##################################################################################.....",
    "........##########################################################################..........",
    ".............##########################....#######################....#.....................",
    ".........................#.................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 21, 1, 1);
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
    const tiptoe=pulse(t,3,10,16,24)+.45*pulse(t,24,28,29,34);
    const y=-R(6.5*tiptoe);
    paint(legs,0,y);
    paint(socks);
    paint(feet);
    paint(uniform,0,y);
    paint(collar,0,y+2-R(4*pulse(t,19,23,24,28)));
    paint(bob,0,y-1);
    return canvas;
  };
})();
return student_mono;
},
function(){
const officeworker_mono = (() => {
  // 会社員　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const trousers = { x: 20, y: 78, rows: [
    ".....############.....................############.......................",
    "....#########################........#########################...........",
    "...###########################......###########################..........",
    "..#############################....#############################.........",
    "..##############################...##############################........",
    "..####o#o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..##############################...##############################........",
    "..####o#o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..##############################...##############################........",
    "..####o#o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..##############################...##############################........",
    "..####o#o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..##############################...##############################........",
    "..####o#o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..#########o###o################...########o###o#################........",
    "..####o#o#o#ooo#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..#######o###o###o##############...######o###oo##o###############........",
    "..####o#o#o#ooo#o#o#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".##########o#o#o################..#########o##oo###o#############........",
    ".#####o#o#o#ooo#o#o#o#o#o#o#####..####o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".########o###o###o##############..#######o###oo##o###############........",
    ".#####o#o#o#ooo#o#o#o#o#o#o#####..####o#o#o#o#ooo#o#o#o#o#o#o####........",
    ".##########o##oo###o############..#############o###o#############........",
    ".#####o#o###o#o#o#o#o#o#o#o#####..####o#o#o###ooo#o#o#o#o#o#o####........",
    ".########o###oo##o###o##########..#######o#####o#o###o###########........",
    ".#####o#o#o#o###o#o#o#o#o#o#####..####o#o#o#o###o#o#o#o#o#o#o####........",
    ".##########o#######o############..#########o#######o###o#########........",
    ".###############################..###############################........",
    ".##################################################################......",
    ".###################################################################.....",
    ".####################################################################....",
    ".#####################################################################...",
    ".########o#o#o#o#o#o####ooo################o#o#o#o#o#o###ooo###########..",
    ".######################ooooooo##########################ooooooo#########.",
    ".#######################ooooooo##########################ooooooo########.",
    ".##########################ooo##############################ooo##########",
    ".########################################################################",
    "#########################################################################",
    "#########################################################################",
    "########################################################################.",
    "########################################################################.",
    ".######################################################################..",
    "..####################################################################...",
    "...##################################################################...."
  ] };

  const jacket = { x: 14, y: 50, rows: [
    "......................................................########....................",
    "..............................########...######################...................",
    "..........................######################################..................",
    "...................##############################################.................",
    "..................###############################################.................",
    ".................##############ooooooooooooooo###################.................",
    "................################oooooooooooooooooooooooooooo######................",
    ".......#############o#o#o########oooooooooooooooooooooooooo################.......",
    "....##################################oooooooooooooooooooo###o################....",
    "...#################o#o#####o#o#########oooooooooooooooooo##o#o################...",
    "..#########################o#o#o#o#######oooooooooooooooo####o##################..",
    ".#####o#o#o#o#o#o###o#o#o###o#o#o#o#o#o###ooooooooooooooo###o#o#o###o#o#o#o#o####.",
    ".######o###o###o#############o#o#o#o#o#o##oooooooooooooo###o#o#o#o#####o###o#####.",
    ".###o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o####oooooooooooo###o#o#o#o#####o#o#o#o####.",
    "#############################o#o#o#o#o#o###oooooooooooo######o####################",
    "####ooo#o#o#o#o#####o#o#oo####o#o#o#o#o#o##ooooooooooo####o#o#######o#o#o#o#o#o###",
    "###o#o#o###o###o##########o##o#o#o#o#o#o###ooooooooooo###o#o#o#####o###o###o######",
    "####ooo#o#o#o#o#####o#o####oo#o#o#o#o#o#o###ooooooooo###o#o#o#o###o#o#o#o#o#o#o###",
    "#####o###################o#ooo#o#o#o#o#o####ooooooooo####o###o####################",
    "####ooo#o#o#o#o#####o#o###o#ooo#o#o#o#o#o###oooooooo####o#o#o#######o#o#o#o#o#o###",
    "###o#o#o###o###o###########o#ooo#o#o#o#o#o###ooooooo###o#o#o#######o###o###o######",
    "####ooo#o#o#o#o#####o#o#o#####ooo#o#o#o#o####oooooo###o#o#o###o#####o#o#o#o#o#o###",
    "#####o#########################ooo#o#o#o#o###oooooo##o###o########################",
    "####ooooo#o#o#o#####o#o#o#o#####ooo#o#o#o#o##ooooo####o#o###o#o#o###o#o#o#o#o#o###",
    "###o#o#o###o###o#################ooo#o#o#o####ooo####o#o###########o###o###o######",
    "####ooooo#o#o#o###o#o#o#o#o#o#####ooo#o#o#o###ooo###o#o###o#ooooo###o#o#o#o#o#o###",
    "#####o#o############################oo#o#o#o##oo#####o##ooooooooo#################",
    "####ooooo#o#o#o###o#o#o#o#o#o#o#o####oo#o#o###oo##o#o##oooooooooo###o#o#o#o#o#o###",
    "###o#o#o###o###o#######################o#o#o#######o####oooo###########o###o######",
    "####ooooo#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#######o###o#o#o#o#o#o###o#o#o#o#o#o###",
    "#########################################o#o#####o################################",
    "##################o#o#o#o#o#o#o#o#o#o#o###o#o###o###o#o#o#o#o#o#o#################",
    ".##ooooooooooooo#####################################################oooooooooo##.",
    ".##oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o####oooooooooo##.",
    ".##oooooooooooo######################################################oooooooooo##.",
    ".##oooooooooooo###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o##oooooooooo##.",
    "..##############################################################################..",
    "...###o###########o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o########o###...",
    "...####o#o#o#o#########################################################o#o#o###...",
    "...###ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###oooooo###...",
    "..###ooo#ooo#oo#######################################################oo#ooo####..",
    "...###ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o###oooooo###...",
    "...####o#o#o#o##############################.########################o#o#o#o###...",
    "...###oooooooooo###########################...######################oooooooo###...",
    "...###oo#ooo#ooo##########################.....##################ooo#ooo#ooo###...",
    "....###ooooooooo#########################.......##################ooooooooo###....",
    "....#####o#o#o#####.........############.........######........####o#o#o#o####....",
    ".....####ooooo####..............................................####ooooo####.....",
    "......#####o#####................................................#####o#####......",
    ".......#########..................................................#########.......",
    "........#######....................................................#######........",
    "...........#..........................................................#..........."
  ] };

  const tie = { x: 52, y: 57, rows: [
    "...##############.....",
    "..################....",
    ".##################...",
    "###o#o#o#o#o#o#o####..",
    "####o#o#o#o#o#o#####..",
    ".####o#o#o#o#o#o####..",
    ".#####o#o#o#o#o####...",
    ".####o#o#o#o#o#####...",
    "..####o#o#o#o#o####...",
    "..#####o#o#o#o#####...",
    "..####o#o#o#o#o#####..",
    "..##################..",
    "..##################..",
    "..#############o####..",
    "..####ooooooooooo###..",
    "..#####o#ooo#o#o#####.",
    "...###ooooooo#ooo####.",
    "...####o#ooo#o#o#####.",
    "...###oooooooooooo###.",
    "...####o#ooo#o#o#o###.",
    "...###ooooooo#ooo#####",
    "...####o#ooo#o#o#o####",
    "...###oooooooooooo####",
    "...####o#o#o#o#o#o####",
    "...####oo#ooo#ooo#####",
    "....#####o#o#o#o#####.",
    ".....####ooooooo####..",
    "......#####o#o#####...",
    ".......####oo#####....",
    "........#########.....",
    ".........#######......",
    "..........#####.......",
    "...........###........",
    "............#........."
  ] };

  const head = { x: 10, y: 0, rows: [
    "....................................###############...................................",
    "..............................##########################..............................",
    "...........................################################...........................",
    "........................##############################################................",
    "......................###################################################.............",
    "....................#######################################################...........",
    "..................###########################################################.........",
    ".................#############################################################........",
    "...............################################################################.......",
    "..............######################o#o#o#o#o#o#o#o#o#o######oo#o###############......",
    ".............######################o###o###o###o###o###o#####o#o#o#o#############.....",
    "............##################o#o#o#o#o#o#ooo#o#o#o#o#########ooo#ooo#############....",
    "...........###########################ooooo######################o#o#o#o###########...",
    "..........################o#o#o#o#o#ooo#o#o#o#o#####################ooo#o###########..",
    ".........##################o###o###o###o###o#########################o#o#o##########..",
    "........##############o#o#ooo#o#o#o#o#o#o#o############################oo#o##########.",
    ".......###################oooo###########################################o#o#########.",
    "......##############o#o#ooooo#o#o#o#o#o#######oo#########################oo#o#########",
    ".....##############o###ooooo###o###o#########o#o###########################o#o########",
    ".....#############o#ooooooo#o#o#o#o#o######ooooo###########################oo#o#######",
    "....################ooooo################o#o#o###############################o########",
    "...#############o#ooooooo#o#o#o#o#o####oooooo################################oo#######",
    "...############o#ooooo#o###o###o#####o#o#o############################################",
    "..##############ooooo#o#o#o#o#o#o##ooooooo#####################o######################",
    "..###############oo##############o#o#o#o######################ooo#####################",
    "..############o#o#o#o#o#o#o#oooooooooo#######################ooooo####################",
    ".##############o###o###o###o#o#o#o##########################ooooooo###################",
    ".###########o#o#o#o#o#o#ooooooooo##########################ooooooooo##################",
    ".####################o#o#o#o#o############################ooooooooooo#################",
    ".###########o#o#o#ooooooooo##############################ooooooooooooo################",
    ".##########o###o#o#o#o#o###############################oooooooooooooooo###############",
    ".###########o#ooooooo################################ooooooooooooooooooo#############.",
    "#############o#o#o#################################ooooooooooooooooooooo#############.",
    "##########o#o#ooo################################ooooooooooooo#####oooooo############.",
    "###########o###o###############################oooooooooooooo##########ooo##########..",
    "##########o#o###################################oooooooooooooo##########ooo#########..",
    "###############################################ooooooooooooooooooo#####ooooo########..",
    ".####################o#####################oooooooooooooooooooooooooooooooooo######...",
    ".#################oo#ooo###########ooooooooooooooooooooooooooooooooooooooooo#o####....",
    ".################ooooooooo########ooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".################o#o#o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".##############oooo####ooooo#####oooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".##############o#o###o###ooo####oooooooooooooooooooooooooooooooooooooooooooo#ooo###...",
    "..#############oo##oooo#oooo####oooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..#############o###o#o###o#o####oooooooooooooooooooooooooooooooooooooooooooo#o#o###...",
    "..#############oooooooo#oooo###ooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...############o#ooo#oo##ooo###ooooooooooooooooooooooooooooooooooooooooooooo#ooo###...",
    "...############ooooooo##oooo##oooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "....#############o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooo#o#o###...",
    ".....############ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".....#############oo#ooo#####ooooooooooooooooooooooooooooooooo##oooooooooooo#oo####...",
    "......###############o#####ooooooooooooooooooooooo##oooooooo#####oooooooooooooo###....",
    ".......####################o#o#o#oooooooooooooooo###############oooooooo#o#o#o####....",
    "........###########oo#oooooooooooooooooooooooooooo#############ooooooooooooooo####....",
    ".........#########oo#ooo#ooo#ooo#oooooooooooooooooo##########ooooooooooo#ooo#o###.....",
    "..........##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "...........###..#####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o####......",
    ".................######oooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "...................######ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#o####........",
    "....................########ooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "......................#########o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o######..........",
    "........................###########oooooooooooooooooooooooooooooooooo######...........",
    "..........................###############ooo#ooo#ooo#ooo#ooo#ooo#o########............",
    ".............................###################ooooooooooooo############.............",
    "................................######################################................",
    ".....................................###############################..................",
    "............................................#####################....................."
  ] };

  const open = { x: 49, y: 38, rows: [
    "....#.......................#....",
    "..#####...................#####..",
    ".###ooo#.................###ooo#.",
    ".###ooo#.................###ooo#.",
    ".###ooo#.................###ooo#.",
    "#########...............#########",
    ".#######.................#######.",
    ".#######.................#######.",
    ".#######.................#######.",
    "..#####...................#####..",
    "....#.......................#...."
  ] };

  const closed = { x: 47, y: 42, rows: [
    ".##.......##.............##.......##.",
    "#############...........#############",
    ".###########.............###########.",
    "..#########...............#########..",
    "......#.......................#......"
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
    const t=frame%60, bow=pulse(t,5,17,27,42);
    const lean=.18*bow, x=R(13*bow), y=R(6*bow);
    paint(trousers);
    paint(jacket,0,0,(u,v,c)=>dot(u+R((88-v)*.33*bow),v+R(2*bow),c));
    const swing=pulse(t,9,20,30,45);
    paint(tie,0,0,(u,v,c)=>dot(u+R(9*bow+(v-63)*.38*swing),v+R(2*bow),c));
    rotate(head,57,43,lean,x,y);
    rotate(bow>.5?closed:open,57,43,lean,x,y);
    return canvas;
  };
})();
return officeworker_mono;
},
function(){
const doctor_mono = (() => {
  // 医師　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const scrubs = { x: 23, y: 54, rows: [
    "...............###################################...................",
    ".............#######################################.................",
    "............#########################################................",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..............",
    ".........###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    ".........####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".........###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o###.............",
    ".........####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#ooooo####.............",
    ".........###o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#ooooo#o###.............",
    ".........####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooooo#o####.............",
    ".........###o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#ooooo#o#o###.............",
    ".........####o#o#o#o#o#o#ooooooo#o#o#o#o#o#ooooo#o#o####.............",
    ".........###o#o#o#o#o#o#o#o#ooooo#o#o#o#o#ooooo#o#o#o###.............",
    ".........####o#o#o#o#o#o#o#o#ooooo#o#o#o#ooooo#o#o#o####.............",
    ".........###o#o#o#o#o#o#o#o#o#ooooo#o#o#ooooo#o#o#o#o###.............",
    ".........####o#o#o#o#o#o#o#o#o#ooooooo#ooooo#o#o#o#o####.............",
    ".........###o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o###.............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o####.............",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###.............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o####.............",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###..........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###.........",
    "..###o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.........",
    "..####o#o#o#o#######################################o#o#o###.........",
    "..###o#ooo#o#o#####################################o#o#o####.........",
    "..####o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o###.........",
    "..###o#ooo#o#o#o#o#o#o#o#o###....####ooooo#o#o#o#o#o#o#o####.........",
    "..####o#o#o#o#o#o#o#o#o#o####....###o#o#o#o#o#o#o#o#o#o#o###.........",
    "..###o#ooo#o#o#o#o#o#o#o#o###....####ooooo#o#o#o#o#o#o#o####.........",
    "..####o#o#o#o#o#o#o#o#o#o####....###o#o#o#o#o#o#o#o#o#o#o###.........",
    "..###ooooo#o#o#o#o#o#o#o#o###....####ooo#o#o#o#o#o#o#o#o####.........",
    "..#############################..#############################.......",
    "..##############################################################.....",
    ".###ooooooooooooooooooooo##########ooooooooooooooooooooo#########....",
    ".###ooooooooooooooooooooooooo######ooooooooooooooooooooooooo######...",
    ".###ooooooooooooooooooooooooooo####ooooooooooooooooooooooooooo#####..",
    ".###ooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooo####.",
    ".###ooo#o#o#ooooooooooooooooooooo##oo#o#o#ooooooooooooooooooooooo###.",
    "####oo#ooo#ooo#ooooooooooooooooo###ooo#ooo#oooooooooooooooooooooo####",
    "####ooo#o#o#o#o#o#oooooooooooooo###oo#o#o#o#o#o#ooooooooooooooooo####",
    "####oooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooo####",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#oo###oo#o#o#o#o#o#o#o#o#o#o#o#o#ooo###.",
    "####################################################################.",
    ".##################################################################..",
    "..################################################################...",
    "...##############################################################...."
  ] };

  const wave = { x: 62, y: 52, rows: [
    "..........######......................",
    ".........########.....................",
    ".......############...................",
    "......##############..................",
    ".....####ooooooo#####.................",
    "....####oooooooooo####................",
    "...####oooooooooooo####...............",
    "..####oooooooooooooo###...............",
    "..####oooo#ooooooooo####..............",
    ".####oooooooooooooooo####.............",
    ".####ooo#o#ooooooooooo###.............",
    ".###oooooooooooooooooo####............",
    "####oo#o#o#o#ooooooooo####............",
    "###oooo#ooo#ooooooooooo####...........",
    "####oo#o#o#o#oooooooooo####...........",
    ".###oooooooooooooooooooo###...........",
    ".####ooo#o#o#ooooooooooo####..........",
    "..###oo#ooo#ooooooooooooo####.........",
    "..####oo#o#o#o#oooooooooo####.........",
    "...###oooooooooooooooooooo####........",
    "...####ooo#o#o#ooooooooooo####........",
    "....###oooo#ooo#ooooooooo######.......",
    "....####oo#o#o#o#ooooo###oo####.......",
    "....####ooooooooooo####ooooo####......",
    ".....###oo#o#o#o####oooooooo####......",
    ".....####oo#oo###oooooooooooo####.....",
    "......###ooo###o#o#oooooooooo####.....",
    "......####oooooooooooooooooooo####....",
    ".......###oo#o#o#o#ooooooooooo#####...",
    ".......####oooo#ooo#oooooooo########..",
    "........###o#o#o#o#ooooooo#####o####..",
    "........####ooooooooooo#######ooo####.",
    ".........###oo#oooooo######o#o#o#o###.",
    ".........####ooooo#######ooooo#ooo###.",
    ".........####ooo#######o#o#o#oo##o###.",
    "..........##########ooooo##oooo#oo###.",
    "...........########o#o#o###o#o#o#o####",
    "............#######ooooo#ooooooo#o###.",
    ".............##.###o#oo##ooo#ooo#o###.",
    "................###oooo#oooooooooo###.",
    "................###o#o###o#o#o#o#o###.",
    "................####ooo#ooooooooo####.",
    ".................####oo##ooo#ooo####..",
    ".................####oo#oooooooo####..",
    "..................#######o#o#o#####...",
    "...................####ooooooo####....",
    "....................######o######.....",
    ".....................###########......",
    ".......................#######........",
    "..........................#..........."
  ] };

  const coat = { x: 6, y: 51, rows: [
    ".........................................##.......................#..................",
    ".....................................#######.....................###.................",
    ".................................############...................#####................",
    ".................######......#################.................########..............",
    "..............#########################oooo###.................###oo####.............",
    "............#######################oooooooo###.................####o#####............",
    "..........###############################oo###.................###oo######...........",
    ".........######oooooooooo#################o###.................###oo#######..........",
    "........#####ooooooooooooo#####oo###oooo#######...............####o#########.........",
    ".......####ooooooooooooooo##o##o#####o#oo######...............###############........",
    "......####oooooooooooooooo##o########oooo######...............####o###########.......",
    ".....####ooooooooooooooooo##oo#######ooo#######...............#################......",
    "....####oooooooooooooooooo##oo######ooooo######...............#################......",
    "....###ooooooooooooooooooo##ooo#####oo#ooo#####...............###o##o##########......",
    "...####ooooooooooooooooooo##ooo#####oooooo#####...............######o###########.....",
    "...###oooooooooooooooooooo##oo#######ooo#o#####...............######o###########.....",
    "..####oooooooooooooooooooo##oo#####oooooo######...............#####ooo##########.....",
    "..####oooooooooooooooooooo##oo#####ooo#oo######..............######ooo##########.....",
    "..###ooooooooooooooooooooo##oo#####ooooo########.............######ooo##########.....",
    ".####ooooooooooooooooooooo##oo#####o#ooo########.............#####oooo##########.....",
    ".####ooooooooooooooooooooo##o#######oooo########.............#####oooo######o###.....",
    ".###oooooooooooooooooooooo##########oo##########.............#####ooooo##########....",
    ".###oooooooooooooooooooooo###########o##########.............#####ooooo#####o####....",
    ".###oooo#ooooooooooooooooo###o#############o####.............####oooooo##########....",
    ".###oooooooooooooooooooooo###oo###########oo####.............####oooooo#####oo###....",
    "####oooo#o#ooooooooooooooo###ooo#########o#o####.............####ooooo#####o#o###....",
    "####oooooooooooooooooooooo###oooo#######ooooo###.............###oooooo#####ooo###....",
    "####oooo#o#ooooooooooooooo###oooooo######ooo#####...........####ooooo######o#o####...",
    "####oooooooooooooooooooooo###ooooooo####ooooo####...........####ooo#######oooo####...",
    "####oooo#o#ooooooooooooooo###oooooo########oo####...........###ooo#########o#o####...",
    ".###ooo#########oooooooooo###ooooo####o####ooo###...........###oo#####o###oooo####...",
    ".###oo#o#o#ooooo#########o###oooo###ooooo####o###..........####o#####ooo##oo#oo###...",
    ".###oooooooooooooooooooooo###oooo##ooo#ooo##oo####.........#########ooooo##oooo###...",
    ".###oo#o#o#o#o#o#o#o#o#o#o###oooo##oo###oo###o####..........#####oo##ooo###o#o#####..",
    ".###oooooooooooooooooooooo###ooo##oo#####oo#######..........####ooo###o###ooooo####..",
    "..##########oooo#o#o#o#o#o###oooo##oo###oo#######...........###o#ooo#####ooo#oo####..",
    "...################ooooooo###oooo##ooo#ooo##o#####.........####ooooooo#oooooooo####..",
    "....#########################oooo###ooooo###oo####.........####o#ooooooooooo#o#o###..",
    "......####ooooo#######################o####ooo####.........####ooooooooooooooooo###..",
    "......###ooo#ooo###o#o#####oooooooo#######oooo####.........####o#ooooooooooo#ooo###..",
    "......###ooooooooo#ooo##oooooooooooooo#o#ooooo####.........###oooooooooooooooooo####.",
    "......###o#o#o#o#o###o##oooooooooooooooo#oooooo###.........####o#ooooooooooo#o#o####.",
    ".....###ooooooooooo#ooo##oooooooooooooo#ooooooo###.........###oooooooooooooooooo####.",
    "......###ooo#ooo#oo##o##ooooooooooooooo#ooooooo###.........###oo#ooooooooooo#ooo####.",
    "......###ooooooooooo#o##ooooooooooooooo#ooooooo###.........###ooooooooooooooooooo###.",
    "......###o#o#o#o#o#o#o##ooooooooo#######ooooooo####.......#####o#o#o#o#o#o#o#o#o####.",
    "......####ooooooooooo###ooo#######ooooooooooooo####.......####ooooooooooooooooooo####",
    ".......####o#ooo#ooo###oooooooooooooooooooooooo####.......####oo#ooo#ooo#ooo#ooo#####",
    "........####ooooooo###ooooooooooooooooooooooooo####.......####ooooooooooooooooooo####",
    ".........######o#####oooooooooooooooooooooooooo####.......###########################",
    "..........#########################################........#########################.",
    "...........#######################################..........#######################..",
    "...............##################################............#####################...",
    ".................###############################....................................."
  ] };

  const head = { x: 9, y: -2, rows: [
    "...............................................##..........................................",
    "..............................................####.........................................",
    "............................................#######........................................",
    "..........................................##########.............######....................",
    ".........................................############...################...................",
    "...................##########..........######o#o#o#######################..................",
    "..................########################################################.................",
    ".................##########################o#o#o#o###########o#o#o#o#o####.................",
    "................#########################################################..................",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...........",
    "..................##################################################################.......",
    "...............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################......",
    ".............#########################################################################.....",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".........###################################o#########################################.....",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......#################################o#ooo#######o#o#o#o#o###o###################.......",
    "......#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#o#o#o#o#####........",
    ".....#####################o#ooooo#####ooo#o#o#o#o#o#o#o#########o#o#o##############........",
    ".....####o#o#o#o#o#o#o#o#ooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o####.......",
    "....##############o#o#ooooooooo###o#o#o#o#o#########################o#o#############.......",
    "...####o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#####......",
    "...###############ooooooooo#o#o#o#o#o#o###############################o#o#o###########.....",
    "..#####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####.....",
    "..##############ooooo#o#o#o#o#o#o#o#######################################o############....",
    ".####o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".#############o#o#o#o#o#o#o#o#o#o#######################################################...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "############o#o#o#o#o#o#o#o#o######################o######################################.",
    "#####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####ooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "##########o#o#o#o#####ooo########################oooooooo##################################",
    "#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o####oooooooooooo#######o###o#o#o#o#o#o#o#o#####",
    "########o#o#########oo#########################ooooooooooooooo############################.",
    "###o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#####o###ooooooooooooooooooo#########o#o#o#o#o#o#o###..",
    "#################oo#########################ooooooooooooooooooooooo##oo##################..",
    "###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o####o#########ooooooooooooooo#####oooo###o#o#o#o#o####...",
    "##############oo#####################o###########ooooooooooooo##########o###############...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############ooooooooooooooo##########o###o#o#o#####....",
    "###########oo#######################oo######ooooooooooooooooooooooo#####ooo###########.....",
    "#####o#o#ooo#o#o#o#o###o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooo###o#o###......",
    ".#################################ooooooooooooooooooooooooooooooooooooooooooo########......",
    ".####o#o#o#o#o#o#####o#####o#o###ooooooooooooooooooooooooooooooooooooooooooooo######.......",
    ".#################o#o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".####o#o#o#o#o##ooooo#ooooo#####ooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "..#############oo#oo###oo#oo###oooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "..#####o#o#o###ooo##oo##oooo##ooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "...#############o###o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "...####o#o#o##oooooooooo#oooo##oooooooooooooooooooooooooooooooooooooooooooooooo##..........",
    "....###########oo#ooo#ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooo##..........",
    ".....####o#o###ooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    ".....###########o#o#o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooo#oo##...........",
    "......#####o#o##ooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooo#...........",
    ".......###########ooo#ooo#####ooo#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o##..........",
    "........#####o#o#####o#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#...........",
    ".........#################o#o#o#o#o#o#o#oooooooooooooooooooooo##ooooooooooo####............",
    "..........#######o#o######ooooooooooooooooooooooo##oooooooooo####oooooooooo##..............",
    "............##############ooo#ooo#oooooooooooooo#####oooooo#####oooooooooo##...............",
    "..............###########oooooooooooooooooooooooo##############oooooooooo###...............",
    "................########o#o#o#o#o#o#o#oooooooooooo############oooooooooo###................",
    "..................########oooooooooooooooooooooooooo########ooooooooooo###.................",
    ".....................######oo#ooo#ooo#ooo#ooooooooooooooooooooooooooo###...................",
    "........................#####ooooooooooooooooooooooooooooooooooooooo###....................",
    ".........................#####o#o#o#o#o#o#o#o#ooooooooooooooooooo#####.....................",
    "..........................#######oooooooooooooooooooooooooooooo######......................",
    "............................#######oo#ooo#ooo#ooo#ooo#ooo#oo#######........................",
    "..............................#########ooooooooooooooooo#########..........................",
    "................................###############################............................",
    "...................................#########################...............................",
    "......................................###################..................................",
    "...............................................#..........................................."
  ] };

  const look = { x: 47, y: 37, rows: [
    ".....#........................#....",
    "...#####....................#####..",
    "..#######...................#####..",
    ".####ooo##.................###ooo#.",
    ".####ooo##.................###ooo#.",
    ".####ooo##.................###ooo#.",
    "###########...............#########",
    ".#########.................#######.",
    ".#########.................#######.",
    ".#########.................#######.",
    "..#ooo###...................ooo##..",
    "...#####....................#####..",
    ".....#........................#...."
  ] };

  const closed = { x: 46, y: 42, rows: [
    ".###########..............###########.",
    "#############............#############",
    ".###########..............###########."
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
    const t=frame%56, lift=pulse(t,6,16,30,42);
    paint(scrubs);
    rotate(wave,75,64,-1.35*lift);
    paint(coat);
    paint(head);
    paint([15,16,45,46].includes(t)?closed:look);
    return canvas;
  };
})();
return doctor_mono;
},
function(){
const police_mono = (() => {
  // 警察官　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: 25, y: 50, rows: [
    "...................................#########........................................",
    "...........................########################.................................",
    ".......................################################.............................",
    "....................######################################..........................",
    ".................###############o#o#o#o#o#o#o#o##############.......................",
    "..............###########o#o#o#o#o#o#o#o#o####################......................",
    "............##########o#o#o#o#o#o###############################....................",
    "..........#########o#o#o#######################o#o#o#o#o##########..................",
    "........########o#o#####################o###o###o###o#####o#o######.................",
    ".......######o#o#o#######################o#o#o#o#o#o#o###o#o#o######................",
    ".....#######o#o#o#####o###o#############################o#o#o#o#o####...............",
    "....#####o#o#o#o#o#####o#o###############################o#o#o#o#o####..............",
    "...#####o#o#o#o#o#o#####o######ooooooooooooooooooooo####o#o#o#o#o#o####.............",
    "..#####oooooooooooooo####o#o####ooooooooooooooooooo####o#o#o#o#o#o#o####............",
    ".#####o#o#o#o#o#o#o#o#o###o#######oooooooooooooooo####o#o#o#o#o#o#o#o####...........",
    "###o#o#o#ooo#ooo#ooo#ooo#####o#####oooooooooooooo####o#o#o#o#o#o#o#o#o####..........",
    "####o#o#o#o#o#o#o#o#o#o#o#######o###oooooooooooo######o#o#o#o#o#o#o#o#o####.........",
    "###o#o#oooooooooooooooooooo####o#o####ooooooooo######o#o#o#o#o#o#o#o#o#o###.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#######o####ooo#ooo######o#o#o#o#o#o#o#o#o#o#####........",
    "###o#o#o#ooo#ooo#ooo#ooo#ooo#o###o#o########o######o#o#o#o#o#o#o#o#o#o#o####........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#############o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "###o#o#ooooooooooooooooooooooooo#####o#o#########ooo#o#o#o#o#o#o#o#o#o#o#o####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####################o#o#o#o#o#o#o#####......",
    "###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o##########oo#o#o#o###o#o#o#o#o#o#o#####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "###o#o#ooooooooooooooooooooooooooooooo#########oo#oo#o#o#o###o#o#o#o#o#o#o######....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o###o#o#o#o#o#o#########....",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo##oo#o#o#o#o#o#o#o#o######oo#####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###########o#o#o######oooooo####...",
    "###o#ooooooooooooooooooooooooooooooooooo#####ooooooooo#o#o#o#o#o####oooooooo######..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o###oooooooo####o###..",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#o#o#o#o#o###oooooo######o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o###oo######o#o#o#####",
    "###o#o#########################################################o#######o#o#o#o#o####",
    "####o###############################oooooooooooo################o###o#o#o#o#o######.",
    "###o################################oooooooooooo###############o#o#o#o#o#o########..",
    "####o###############################ooo#######oo################o#o#o#o##########...",
    "###o################################ooo#######oo###############o#o#o#o#######o###...",
    "####o###############################ooo#######oo################o#o#######o#o#o###..",
    ".###################################ooo#######oo#######################oooooooo###..",
    "..##################################oooooooooooo#######################oo#ooo#o###..",
    "...#################################oooooooooooo###############o#######oooooooo###..",
    ".....###################################################################o#o#o#o####.",
    ".....####o#ooo#o#o#o#o#o#o#o#o###################o###########o#o####o###ooooooo###..",
    ".....#######o#####################.#########o#o#####################o###o#ooo#o###..",
    ".....####o#ooo#o#o#o#o#o#o#o#o####....###o#ooooo#o#o#o#o#o#o#o#o####o###ooooooo###..",
    ".....#######o#####################....######o#o#####################o###o#o#o#o###..",
    ".....####o#ooo#o#o#o#o#o#o#o#o####....###o#ooooo#o#o#o#o#o#o#o#o#####ooooooooo###...",
    ".....#######o#####################....######o#o#######################ooo#ooo####...",
    ".....####ooooo#o#o#o#o#o#o#o#o####....###o#ooooo#o#o#o#o#o#o#o#o#######ooooo####....",
    ".....#####o#o#####################....######o######################.###########.....",
    ".....####ooooo#o#o#o#o#o#o#o#o####....###o#ooo#o#o#o#o#o#o#o#o#o###..#########......",
    ".....#####o#o#####################....######o######################...#######.......",
    ".....####ooooo#o#o#o#o#o#o#o#o####....###o#ooo#o#o#o#o#o#o#o#o#o###......#..........",
    ".....#####o#o#####################....######o######################.................",
    ".....##############################...##############################................",
    ".....################################.################################..............",
    "....###################################################################.............",
    "....####################################################################............",
    "....#######o#ooo#ooo#ooo#####################ooo#ooo#ooo#################...........",
    "....######o#o#o#o#o#o#o#o###oo##############o#o#o#o#o#o#o####oo###########..........",
    "....#######ooo#ooo#ooo#o###oooooo###########oo#ooo#ooo#oo###oooooo#########.........",
    "....########################ooooooo##########################ooooooo########........",
    "....##########################oooooo###########################oooooo#######........",
    "....#############################oo###############################oo########........",
    "....#########################################################################.......",
    "....#########################################################################.......",
    "....########################################################################........",
    "....########################################################################........",
    ".....######################################################################.........",
    "......####################################################################..........",
    ".......##################################################################..........."
  ] };

  const face = { x: 23, y: 13, rows: [
    ".......................................#...................................",
    "..............................###################..........................",
    "...........................#########################.......................",
    "........................###############################....................",
    "......................#########ooooooooooooooooo#########..................",
    "....................########ooo#ooo#ooo#ooo#ooo#ooo########................",
    "..................######ooooooooooooooooooooooooooooooo######..............",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "...............#####ooooooooooooooooooooooooooooooooooooooo#####...........",
    "..............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..........",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o####........",
    "...........####ooooooooooooooooooooooooooooooooooooo#########ooo####.......",
    "..........####o#ooo#ooo#ooo#ooo#ooo#oooooooo##################o#o####......",
    ".........####oooooooooooooooooooooo############################ooo####.....",
    ".........###o#o#o#o#o#o#o#o#####################################o#o###.....",
    "........###ooooooo##############################################oooo###....",
    ".################################################################oo#####...",
    "##################################################################ooo###...",
    ".###################################################################o####..",
    ".#################################ooo###############################oo###..",
    ".################################ooooo##############################oo###..",
    ".##############################ooooooooo###########oooooo############oo###.",
    ".###############################ooooooooo#########ooooooo#############o###.",
    ".###################################ooooooo#####ooooooo#########ooo#######.",
    ".##########################oo#########oooooo###ooooooo########ooooooooo###.",
    ".#########################ooooo########oooooooooooooooo###ooo#ooooooooo###.",
    "..######################oooooooooo####ooooooooooooooooooooo#####ooooooo###.",
    "..#########o###########ooooooooo#####oooooooooooooooooooooo#####oooooooo###",
    "..######ooo#ooo#######o#ooooooo#######oooooooooooooooooooo###ooo#oooooo###.",
    "..#####ooooooooo####oooooooooo####ooo##ooooooooooooooooooo###ooo#oooooo###.",
    "..####o#o#o#o#o#o###o#o#oooooo####ooo##ooooooooooooooooooo###ooo#oooooo###.",
    "..####ooo####oooo##ooooooooooo####ooo##oooooooooooooooooo#########ooooo###.",
    "..####o###o###o#o###ooo#ooooo###########oooooooooooooooooo#######oooooo###.",
    "..###oooooooo#oooo##oooooooooo#########ooooooooooooooooooo#######oooooo###.",
    "..####o#o#o#o###o###o#o#oooooo#########ooooooooooooooooooo#######ooooo###..",
    "...###ooooooooooo##ooooooooooo#########ooooooooooooooooooooooo##oooooo###..",
    "...###o#ooo#ooo#o###ooo#ooooooo#ooo###ooooooooooooooooooooo#####ooooo####..",
    "....###ooooooooo##oooooooooooooo#####oooooooooooooooooooooooo#ooooooo###...",
    "....####o#o#o#o###o#o#o#o#oooooooo#oooooooooooooooooooooooooooooooooo###...",
    ".....######o#####ooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "......##########ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo###.....",
    "........#####ooooooooooooooooooooooooooooooooooooooo##ooooooooooooo###.....",
    "..........####o#o#o#o#o#o#o#ooooooooooooooo##oooo######ooooooooooo###......",
    "...........####ooooooooooooooooooooooooooo############ooooooooooo###.......",
    "............####ooo#ooo#ooo#ooooooooooooooo##########ooooooooooo###........",
    ".............####oooooooooooooooooooooooooooo#####ooooooooooooo###.........",
    "..............######o#o#o#o#o#o#o#ooooooooooooooooooooooooooo####..........",
    "...............#####oooooooooooooooooooooooooooooooooooooooo####...........",
    ".................#####o#ooo#ooo#ooo#oooooooooooooooooooooo####.............",
    "..................######ooooooooooooooooooooooooooooooo######..............",
    "....................########o#o#o#o#o#o#o#o#o#ooo#o########................",
    "......................#########ooooooooooooooooo#########..................",
    "........................###############################....................",
    "...........................#########################.......................",
    "..............................###################..........................",
    ".......................................#..................................."
  ] };

  const cap = { x: 12, y: -1, rows: [
    "........................................######.....................................................",
    "..................................####################.............................................",
    "..............................############################.........................................",
    "..........................####################################.....................................",
    "........................############o#o#o#o#o#o#o#o############....................................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#########..................................",
    "...................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o############................................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o########.............................",
    "................########o#o#o#o#o#o#o#oooooooooooooo#####ooooooo########...........................",
    "..............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#o#o#########........................",
    "............########o#o#o#o#o#ooooooooooooooooooo#####ooo#ooooooo#o##########......................",
    "..........#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o#o#ooooooooooo#o############...................",
    ".........#######o#o#o#o#o#ooooooooooooooooooooo##oooooooooooooooooooooo###########.................",
    ".......######o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#####o#ooooooo#ooooooo#o#o###o#########..............",
    "......######o#o#o#o#o#o#ooooooooooooooooooooooo###oooooooooo#oooooooo#oo####o#o########............",
    ".....######o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#####o#oooooo###oooo#o#o#o###o#o#o#########..........",
    "....####o#o#o#o#o#o#oooooooooooooooooooooooooooo##ooooooooo###oooooooooo####o#o#o#o#######.........",
    "...####o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###o#o#############o#o#o###o#o#o#o#o#o#####........",
    "...###o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o###ooooo###########ooo#oo##o#o#o#o#o#o#o#####.......",
    "..#####o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o#oooo########o#o#o#####o#o#o#o#o#o#o####.......",
    "..####o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o####ooooooo#####oooooooo#############o#o#o###.......",
    ".####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooo########o#o#o######################.......",
    ".#####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o########oooooo#######o#ooo#o######################......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#oo##ooo###o#o#o#########################....",
    "####o#o#ooooooooooooo#o#o#o#o#o#o#o#o##############oooooooooooooooooooo#########################...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############oo###o#o#o#ooo#o#o#o#o#o###########################..",
    "####o#o#ooooooooo#o#o#o#o#o#o#o############oooooo##oo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#########.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###########ooooooooo#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o########.",
    ".#####o#ooooo#o#o#o#o#o#o###########oooooooooo########ooooooooooooo###ooooooooooooooooooooo########",
    "..###o#o#o#o#o#o#o#o#o##########ooooooooooo##############o#o#o#o#o#######################o#o#######",
    "..####o#o#o#o#o#o#o##########ooooooooooo##################ooo#ooo#########################ooo######",
    "...####o#o#o#o#o##########oooooooooo#######################o#o#o###########################o#######",
    "...#####o#o#o##########oooooooooo###########################ooo###################################.",
    "...####o#o#o#######ooooooooooo####################################################################.",
    "....####o#o#####oooooooooo#######################################################################..",
    "....#####o####ooooooooo#########################################################################...",
    ".....###o####oooooo############################################################################....",
    ".....####o####oo#############################################################################......",
    "......####o#########################################################...............................",
    "......#####o##############################.........................................................",
    "......####o#o##########################............................................................",
    ".......#############################...............................................................",
    "........#########################..................................................................",
    ".........######.##############.....................................................................",
    "..........##.....##########........................................................................",
    "..................######...........................................................................",
    "...................##.............................................................................."
  ] };

  const rest = { x: 18, y: 58, rows: [
    ".......############.......",
    ".....################.....",
    "....##################....",
    "...#####ooo#ooo#oo#####...",
    "..#####o#o#o#o#o#o#o####..",
    ".#####ooo#ooooooo#ooo####.",
    ".####o#o#o#ooooo#o#o#o###.",
    "####ooo#ooooooo#ooo#oo####",
    "###o#o#ooooooo#o#o#o#o####",
    "###oo#ooooooo#ooo#ooo#o###",
    "###o#ooooo#o#o#o#o#o#o####",
    "####ooooooo#ooo#ooo#ooo###",
    "###o#ooo#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#o###",
    "###o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo###",
    "###o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#o###",
    "###o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo###",
    "###o#########o#o#o#o#o####",
    "######################o###",
    "####ooooooooo#############",
    "###ooooooooooooooooooo####",
    ".###ooooooooooooooooooo###",
    ".############ooooooooo###.",
    "..#######################.",
    "...#####ooo#o###########..",
    "....##################....",
    "....#################.....",
    "...####o#o#o#o#o#o####....",
    "...###ooooooooooooo###....",
    "...###oo#ooo#ooo##o###....",
    "...###ooooooooooo#o###....",
    "..###o#o#o#o#o#o###o###...",
    "...###oooooooooo##o###....",
    "...###oo#ooo#ooo#oo###....",
    "...###oooooooooo#oo###....",
    "...####o#o#o#o#o#o####....",
    "....###ooooooooooo###.....",
    "....#####ooo#ooo#####.....",
    ".....####ooooooo####......",
    "......#############.......",
    ".......###########........",
    ".........#######..........",
    "............#............."
  ] };

  const half = { x: 0, y: 54, rows: [
    ".................................#####.........",
    "........#####................###########.......",
    "......##########.........################......",
    ".....#############...#####################.....",
    "....###########################o#o#o#o#####....",
    "...####ooooooo##############ooo#ooo#ooo#####...",
    "..#####o#o#o#o#o#########o#o#o#o#o#o#o#o#####..",
    ".####ooooooooooo##o##o##o#o#o#o#o#o#o#o#o####..",
    ".###oo#ooo#ooo#o####ooo##o#o#o#ooooo#o#o#o####.",
    ".###oooooooooooo####ooo##oo#ooooooo#ooo#oo####.",
    "#####o#o#o#o#o######ooo##ooooo#o#o#o#o#o#o####.",
    "####ooooooooooo####ooo##o#o#o#o#o#o#o#o#o#o####",
    "####oo#ooo#ooo#####ooo###o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooo####ooo##ooo#ooo#ooo#ooo#ooo####",
    "#####o#o#o#o#o####oooo###o#o#o#o#o#o#o#o#o#####",
    ".###oooooooooo####ooo###o#o#o#o#o#o#o#o#o#o####",
    ".###oo#ooo#ooo####ooo##o#o#o#o#o#o#o#o#o#o#o###",
    ".####ooooooooo####ooo###ooo#ooo#ooo#ooo#ooo####",
    "..###o#o#o#o#o###oooo##o#o#o#o#o#o#o#o#o#o#####",
    "...###ooooooo####ooo##o#o#o#o#o#o#o#o#o#o#o####",
    "...####ooo#oo####ooo###o#o#o#o#o#o#o#o#o#o#####",
    "....####ooooo####ooo##o#ooo#ooo#ooo#ooo#ooo####",
    ".....######o####ooo##o#o#o#o#o#o#o#o#o#o#o####.",
    "......##########ooo###o#o#o#o#o#o#o#o#o#o#####.",
    ".......#########ooo##o#o#o#o#o#o#o#o#o#o#o####.",
    ".........########o##ooo#ooo#ooo#ooo#ooo#oo###..",
    "...........##########o#o#o#o#o#o#o#o#o#o#####..",
    "............######o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".............##########o#o#o#o#o#o#o#o#o####...",
    "..............############o#ooo#ooo#ooo####....",
    "................###############o#o#o######.....",
    "....................#####################......",
    "........................################.......",
    "...........................############........",
    "...............................######.........."
  ] };

  const up = { x: 8, y: 29, rows: [
    ".....................######..........",
    "....................########.........",
    "..................###########........",
    ".................#############.......",
    "................#####oooooo####......",
    "...............####ooo#ooo#o####.....",
    "..............####ooooooooooo###.....",
    ".............####o#o#ooooo#o####.....",
    "............####ooooooo#ooooo###.....",
    "...........####ooo#ooo#ooo#o####.....",
    "..........####ooooooo#oooooo###......",
    ".........####o#o#oo##ooo#o#####......",
    ".........###oooooo##oooo######.......",
    "........####oo#oo##ooo#o#####........",
    ".......####ooooo#ooooooo####.........",
    ".......####o#oo#oooo#o#o###..........",
    "......###ooooo#oooooooo####..........",
    "......###o#ooooooo#ooo#####..........",
    "......###oooooooooooooo###...........",
    ".....####o#ooooooo#o#o####...........",
    ".....####ooooooooooooo####...........",
    ".....###oo#ooooooo#ooo###............",
    "....####ooooooooooooo####............",
    "...##########ooo#o#o#o###............",
    "..###############ooooo###............",
    "..###o#o#o###############............",
    "..####o###o#o#o###########...........",
    "..#############o#o#o#######..........",
    "..#####ooo##########o#o#####.........",
    "..####oooooooo#########o####.........",
    ".######oooooooooooo#########.........",
    ".#########oooooooooooo#####..........",
    ".#####o#######ooooooooo####..........",
    ".####o#o#o#########ooo#####..........",
    ".#####o#ooo#o##############..........",
    ".####o#ooooo#o#o#o##########.........",
    ".###o#o#ooo#o#o#o#o#o#o#########.....",
    ".####o#ooooo#o#o#o#o#o############...",
    ".###o#ooooo#o#o#o#o#o#o#o##########..",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o######.",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "....######o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".....######o#o#o#o#o#o#o#o#o#o#o####.",
    "......########o#o#o#o#o#o#o#o#o#o###.",
    "........#########o#o#o#o#o#o#o#o####.",
    "..........############o#o#o#o#o#o###.",
    "............###############o#o#o####.",
    "...............#####################.",
    "...................################..",
    ".......................###########...",
    "............................#####...."
  ] };

  const salute = { x: 8, y: 29, rows: [
    "................................######.....",
    ".............................##########....",
    "..........................##############...",
    "........................#################..",
    ".....................##########ooooooo####.",
    "....................########oo#ooo#ooo#####",
    "..................#######ooooooooooooooo###",
    "................#######o#o#o#o#ooooooo#o###",
    "..............#######oooooooooooo##ooooo###",
    ".............######ooo#ooo#ooo###ooooo#####",
    "...........######ooooooooooo###oooooooo###.",
    "..........#####o#o#o#ooooo##oooo#o#o######.",
    ".........#####ooooooooo###ooooooooo######..",
    "........####oo#oooooo##ooooooo#ooo######...",
    "........###ooooooo###oooooooooooo######....",
    ".......####o#ooo###ooooo#o#o#o#######......",
    "......###ooooo##oooooooooooooo#####........",
    "......###o#ooooooooooo#ooo#o######.........",
    "......###oooooooooooooooooo#####...........",
    ".....####o#ooooooo#o#o#o#o#####............",
    ".....####ooooooooooooooo######.............",
    ".....###oo#ooooooo#ooo######...............",
    "....####ooooooooooooo######................",
    "...##########ooo#o#o#o###..................",
    "..###############ooooo###..................",
    "..###o#o#o###############..................",
    "..####o###o#o#o###########.................",
    "..#############o#o#o#######................",
    "..#####ooo##########o#o#####...............",
    "..####oooooooo#########o####...............",
    ".######oooooooooooo#########...............",
    ".#########oooooooooooo#####................",
    ".#####o#######ooooooooo####................",
    ".####o#o#o#########ooo#####................",
    ".#####o#ooo#o##############................",
    ".####o#ooooo#o#o#o##########...............",
    ".###o#o#ooo#o#o#o#o#o#o#########...........",
    ".####o#ooooo#o#o#o#o#o############.........",
    ".###o#ooooo#o#o#o#o#o#o#o##########........",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o######.......",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o####......",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "....######o#o#o#o#o#o#o#o#o#o#o#o###.......",
    ".....######o#o#o#o#o#o#o#o#o#o#o####.......",
    "......########o#o#o#o#o#o#o#o#o#o###.......",
    "........#########o#o#o#o#o#o#o#o####.......",
    "..........############o#o#o#o#o#o###.......",
    "............###############o#o#o####.......",
    "...............#####################.......",
    "...................################........",
    ".......................###########.........",
    "............................#####.........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 19, 1, 1);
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
    const step=R(5*pulse(frame%48,4,12,25,35));
    paint(body);
    paint(face);
    paint(cap);
    if(step<2)paint(rest,-4*step,-2*step);
    else if(step===2)paint(half);
    else if(step===3)paint(up);
    else paint(salute,2*(step-5),2*(5-step));
    return canvas;
  };
})();
return police_mono;
},
function(){
const builder_mono = (() => {
  // 作業員　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 22, y: 98, rows: [
    "...##########################............##########################............",
    "..############################..........############################...........",
    ".##############################........##############################..........",
    "################################......################################.........",
    "################################......################################.........",
    "##################################....##################################.......",
    "#########o#o#o#o#o#o#o##############..#########o#o#o#o#o#o#o##############.....",
    "########ooo#ooo#ooo#ooo##############.#######oo#ooo#ooo#ooo#oo#############....",
    "#########o#o#o#o#o#o#o#########################o#o#o#o#o#o#o################...",
    "#############################################################################..",
    "########################oooo##################################oooo############.",
    "#######################ooooooooo#############################ooooooooo#########",
    "########################ooooooooo#############################ooooooooo########",
    "############################oooo##################################oooo#########",
    "###############################################################################",
    "###############################################################################",
    "#######ooooooooooooooooooooooooooo###########ooooooooooooooooooooooooooo#######",
    "###############################################################################",
    "###############################################################################",
    ".#############################################################################.",
    "..#####################################.#####################################..",
    "...###################################...###################################..."
  ] };

  const pants = { x: 22, y: 75, rows: [
    "....#########################.............#########################......",
    "...###########################...........###########################.....",
    "..#############################.........#############################....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o####.......####o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo###.......###ooo#ooo#ooo#ooo#ooo#ooo#o###...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o####.......####o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o###.......###o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o####.......####o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo####......###ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####......####o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####......###o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####......####o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo####......###ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o###......####o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####......###o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".####o#o###o#o#o#o#o#o#o#o#o#o###......####o#o###o#o#o#o#o#o#o#o#o#o###..",
    ".###o#o####oo#ooo#ooo#ooo#ooo#####.....###ooo#####ooo#ooo#ooo#ooo#oo####.",
    "#####o#o#####o#o#o#o#o#o#o#o#o####....#####o#o#####o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#####o#o#o#o#o#####o#####....####o#o#o#####o#o#o#o#o#####o#####.",
    "#####o#o#o#######o###########o####....#####o#o#o#######o###########o####.",
    "####o#ooo#oo################o#####....####ooo#ooo#################oo####.",
    "#####o#o#o#o#o###########o#o#o####....#####o#o#o#o#o###########o#o#o####.",
    "####o#o#o#o#o#o#####o#o#o#o#o#o###....####o#o#o#o#o#o#####o#o#o#o#o#o###.",
    "#####o#o#o#o#o#ooooooo#o#o#o#o####....#####o#o#o#o#o#ooooooo#o#o#o#o####.",
    "####o#ooo#ooooooo#ooo#ooo#ooo#o###....####ooo#ooooooooooo#ooo#ooo#ooo###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o####...####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#o####...####ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###################################...###################################",
    ".#################################.....#################################.",
    "..###############################.......###############################..",
    "...#############################.........#############################..."
  ] };

  const jacket = { x: 9, y: 46, rows: [
    "....................................................................####..........................",
    "...............................................................##########.........................",
    ".........................................................#################........................",
    "....................................................#######################.......................",
    "..............................................####################o#o#o####.......................",
    "...............######...................####################oo#ooo#ooo#o###.......######..........",
    "............############...........#####################o#o#o#o#o#o#o#o#####...############.......",
    "...........##############....####################o#o#o#o#o#o#o#o#o#####o####..##############......",
    ".........#########o#########################o#o#o#o#o#o#o###############o####################.....",
    "........#######ooo#ooo#################ooo#ooo#ooo###############################o#ooo#oo#####....",
    ".......#####o#o#o#o#o#o###########o#o#o#o#######################################o#o#o#o#o#o####...",
    "......####oo#ooo#ooo#ooo#####o#o#o#o#########################################ooo#ooo#ooo#ooo####..",
    ".....#####o#o#o#o#o#o#o#o###o#o#o#o#####################################o###o#o#o#o#o#o#o#o#o###..",
    "....####oo#ooooooooooo#ooo###o#ooo#########################################ooo#ooooooo#ooo#oo####.",
    "....####o#o#o#o#ooo#o#o#o#o###o#o#o###############################o#######o#o#o#o#o#ooo#o#o#o####.",
    "...###oo#ooooooooooo#ooo#oo####o#o#o##############oo##############o######ooooooooooooooo#ooo#o####",
    "...###o#o#ooooooo#ooo#o#o#o###o#o#o#o##############oo############o########o#ooooo#ooo#o#o#o#o#####",
    "...####ooooooooooooooo#ooo#####ooo#ooo#o############oo###########o#######o#ooooooooooooooo#ooo####",
    "..####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#############o#########oo########o#o#o#o#o#o#o#o#o#o#####",
    "..####oo#ooooooooooo#ooo#oo####o#o#o#o#o#o#############oo#######o########ooooooooooooooo#ooo#o####",
    "..####o#o#ooo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#############oo#####oo#########ooo#ooo#ooo#ooo#o#o#####",
    "..#####ooooooooooooooo#ooo#####ooo#ooo#ooo#ooo############o####o#####o###o#ooooooooooooooo#ooo####",
    "..####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o############oo##o########o#o#o#o#o#o#o#o#o#o#o#####",
    "..###ooooooooooooooooooo#oo####o#o#o#o#o#o#o#o#o############ooo######o###ooooooooooooooo#ooo#o####",
    "..####o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o##########oo#####o###o#ooo#ooo#o#o#o#o#o#o#####",
    ".##############################ooo#ooo#ooo#ooo#ooo#oo###############o#############################",
    ".#############################o#o#o#o#o#o#o#o#o#o#o#o#o#############o#############################",
    ".####ooooooooooooooooooooo#####o#o#################o#o#o###########o####ooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###ooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooo#####ooo##oo#ooo#ooo#oo##ooo#ooo#########oo###ooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###ooooooooooooooooooooo#####",
    "###############################o#o###o#o#o#o#o#o###o#o#o#o#######o#o##############################",
    "##############################o#o#o###############o#o#o#o#o###o#o#o###############################",
    "####oo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#o###ooo#ooo#ooo#ooo#ooo#ooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#################################################################################################",
    "..###############################################################################################.",
    "...#########ooo#####################################oooooooooooo###############ooo##############..",
    ".......#####o#o#o#o#################################o#########o###############o#o#o#o#o########...",
    ".......###ooooooooooo################################o########oo#############ooooooooooo###.......",
    "......####ooo#ooo#ooo###############################o#########o#############o#ooo#ooo#ooo###......",
    "......###oooooooooo#oo##############################oo########oo############oo#oooooooooo###......",
    "......####o#o#o#o###################################o#o#o#o#o#o#############o###o#o#o#o#o###......",
    "......###ooooooooo###o###############################ooo#ooo#ooo############o###ooooooooo###......",
    ".....###o#ooo#ooo#####o####################################################oo###o#ooo#ooo####.....",
    "......###ooooooooo###o######################################################o###ooooooooo###......",
    "......####o#o#o#o########..........................##############........###o###o#o#o#o#o###......",
    "......###ooooooooo###o###................................................###o###ooooooooo###......",
    "......####ooo#ooo#o#o####................................................###o##oo#ooo#ooo###......",
    ".......###ooooooooooo###..................................................###ooooooooooo###.......",
    ".......#####o#o#o#o#####..................................................####o#o#o#o#o####.......",
    "........####ooooooo####....................................................####ooooooo####........",
    ".........######o######......................................................######o######.........",
    "..........###########........................................................###########..........",
    "............#######............................................................#######............",
    "...............#..................................................................#..............."
  ] };

  const face = { x: 18, y: 12, rows: [
    ".......................................#.....................................",
    "..............................###################............................",
    "..........................###########################........................",
    ".......................################o################.....................",
    ".....................##########o#o#o#o#o#o#o#o#o##########...................",
    "...................#######ooooooooooooooooooooooooooo#######.................",
    ".................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...............",
    "...............######ooooooooooooooooooooooooooooooooooooo######.............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".################ooooooooooo############################oooooo####...........",
    "#########################################################ooo#oo####..........",
    ".#########################################################oooooo####.........",
    ".##########################################################o#o#o#o###........",
    ".###########################################################ooooooo###.......",
    ".############################################################ooo#ooo###......",
    ".#############################################################ooooooo###.....",
    ".###############################################################oo#o#####....",
    "..###############################################################ooooo###....",
    "..################################################################oo#oo###...",
    "..#################################################################oooo###...",
    "..#########################################################ooo######oo#o###..",
    "..#################################oooooooo################ooooooo###ooo###..",
    "..#################################ooooooooooooo###############ooooooooo####.",
    "..######################################oooooooooooooo##############ooooo###.",
    "...########################ooo###########ooooooooooooooooo###########ooo####.",
    "...######################oooooooooo#####ooooooooooooooooooooooo#####ooooo###.",
    "...###################ooooooooooooo#ooooooooooooooooooooooooooo#ooooooooo###.",
    "...###################ooooooooooo#####ooooooooooooooooooooooo#####ooooooo###.",
    "..###########o#########ooooooooo#######ooooooooooooooooooooo#######ooooooo###",
    "...#######ooooooo#####ooooooooo####ooo##ooooooooooooooooooo####ooo##ooooo###.",
    "...######ooo#ooo#o###oooooooooo####ooo##ooooooooooooooooooo####ooo##ooooo###.",
    "...#####oooo##ooooo###ooooooooo####ooo##ooooooooooooooooooo####ooo##oooooo##.",
    "...####o#o#####o#o#o###ooooooo###########ooooooooooooooooo###########oooo###.",
    "...####oo##ooo##oooo##ooooooooo#########ooooooooooooooooooo#########ooooo###.",
    "...####o##oo#oo##ooo##ooooooooo#########ooooooooooooooooooo#########ooooo###.",
    "...###oooooooooo#oooo##oooooooo#########ooooooooooooooooooo#########ooooo##..",
    "....###o#o#o#o#o###o###ooooooooo#ooo###ooooooooooooooooooooo#ooo###oooooo##..",
    "....###ooooooooooooo##ooooooooooo#####ooooooooooooooooooooooo#####oooooo##...",
    "....###o#ooo#ooo#ooo##oo#oooooooooo#ooooooooooooooooooooooooooo#oooooooo##...",
    "....####ooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo#....",
    ".....####o#o#o#o#o###o#o#oooooooooooooooooooooooo##########oooooooooooo##....",
    "......####ooooooo###ooooooooooooooooooo#####################oooooooooo##.....",
    ".......######o#####o#ooo#ooooooooooooo#ooooooooooooooooooo##oooooooooo#......",
    "........##########oooooooooooooooooooo##oooooooooooooooooo#oooooooooo#.......",
    ".........######o#o#o#o#o#o#o#oooooooooo##oooooooooooooooo##ooooooooo#........",
    "...........####ooooooooooooooooooooooooo##oooooooooooooo##ooooooooo#.........",
    "............#####ooo#ooo#ooo#oooooooooooo#oooooooooooooo#ooooooooo#..........",
    ".............####ooooooooooooooooooooooooo#oooooooooooo#ooooooooo#...........",
    "..............#####o#o#o#o#o#o#o#oooooooooo##oooooooo##oooooooo##............",
    "...............######ooooooooooooooooooooooo###oooo###ooooooo###.............",
    ".................######o#ooo#ooo#ooo#oooooooo########oooooo###...............",
    "...................#######oooooooooooooooooooooooooooooo####.................",
    ".....................##########o#o#o#o#o#o#o#o#oo#########...................",
    ".......................################o################.....................",
    "..........................###########################........................",
    "..............................###################............................",
    ".......................................#....................................."
  ] };

  const hardhat = { x: 7, y: -2, rows: [
    "...........................................######........................................................",
    "...................................#########################.............................................",
    "..............................###################################........................................",
    "..........................##########################################.....................................",
    ".......................#####################o#o#o#o#o##################..................................",
    ".....................####################ooooooooooooooo#################................................",
    "...................#############o#o#####o#o#o#ooo#o#o#o#o###o#o############..............................",
    ".................###########oo#ooo###o#ooo#ooooooooooo#ooo###o#ooo###########............................",
    "................##########o#o#o#o#o#######o#o#ooooooo#o#o#o###o#o#o#o##########..........................",
    "..............########ooooooooooooooo######ooooooooooooooooo###ooooooooo#########........................",
    ".............#######o#o#o#o#o#ooo#ooo#o#######o#o#ooooo#o#o#o###o#o#o#o#o#########.......................",
    "............#######ooo#ooo#ooooooooooooooo#####ooo#ooooooo#ooo###o#ooo#ooo#o#######......................",
    "...........#######o#o#o#ooo#ooo#ooo#ooo#ooo#####o#o#o#ooo#o#o#o###o#o#o#o#o#o#######.....................",
    "..........######oooooooooooooooooooooooooooooo###ooooooooooooooo##ooooooooooooo######....................",
    ".........#######o#o#o#ooo#ooooooo#ooo#ooo#ooo#o###o#o#o#ooo#o#o#####o#o#o#o#o#o#######...................",
    "........#######ooo#oooooooooooooooooooooooooooooo##ooo#ooooooo#oo###oo#ooo#ooo#oo######..................",
    ".......#######o#o#o#ooooooooooooooo#ooo#ooo#ooo#oo##o#o#ooooo#o#o###o#o#o###o#o#o#######.................",
    ".......#####oooooooooooooooooooooooooooooooooooooo###ooooooooooooo###ooooo##ooooooo######................",
    "......######o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o###o#o#ooooo#o#o###o#o#o#o#o#o#o######................",
    "......#####ooo#oooooooooooooooooooooooooooooooooooo####ooo#ooo#ooo#####ooo##oo#ooo#oo#####...............",
    ".....#####o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#ooooo#o#o###o#o#o###o#o#o#o#####...............",
    ".....####ooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo##oooooo#ooooooooo#####..............",
    "....######o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#ooo#o#o###o#o#o#o#o#o#o#o#o####..............",
    "....####oo#oooooooooooooooooooooooooooooooooooooooooo###oo#ooooooo#o###ooo#oo##ooo#ooo##########.........",
    "...#####o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#ooo#o#o#####o#o#o###o#o#o#o############......",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooo###ooooooo#ooooooooo#############....",
    "...#####o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#################################################...",
    "..#####ooo#ooooooooooooooooooooooooooooooooooo#oo########################################o#oo#########...",
    "..####o#o#o#ooooooo#ooo#ooo#ooo#ooo#o###################################################o#o#o#o#o######..",
    "..####ooooooooooooooooooooooooo########################################oooooooooooooooooooooooooooo####..",
    ".#####o#o#ooo#ooo#ooo#ooo#####################ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".######ooo#ooooooo#o###################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".#####o#o#o#o#o#################o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####ooooooo#############oooooooooooooooooooooooooooooooooooooooooooooooooooooo##############ooooooo#####",
    ".#####o###############ooooooooooooooooooo#o#o#o#o#o#o###################################################.",
    "#####o##########oooooooooooooooooooooo##################################################################.",
    "############o#ooooooooooooooo#o#o#o#o##################################################################..",
    "#####o###ooooooooooooooooooooooooooooo###############################################################....",
    "######o#o#o#o#ooooo#o#o#o#o#o#o#o############################################################............",
    "#####o#ooo#ooo#ooo#ooo#ooo###################################################............................",
    "######o#o#o#o#o#o#o#o#########################################...........................................",
    "#####ooooooooooo##############################...........................................................",
    "######o#o###########################.....................................................................",
    "###############################..........................................................................",
    ".########################................................................................................",
    ".##################......................................................................................",
    "..############...........................................................................................",
    "....####................................................................................................."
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
    const t=frame%40, squat=pulse(t,3,12,16,25), y=R(6.6*squat);
    paint(pants,0,y);
    paint(feet,0,3);
    paint(jacket,0,y);
    paint(face,R(2*squat),y);
    const lag=R(6.6*pulse(t,6,15,17,28)-2.2*pulse(t,28,31,32,36));
    paint(hardhat,R(2*squat),lag);
    return canvas;
  };
})();
return builder_mono;
}
]);
