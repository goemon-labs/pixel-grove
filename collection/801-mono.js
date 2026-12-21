window.pixelBatch("801-mono",[
function(){
const capybara_plain_mono = (() => {
  // カピバラ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const farEar = { x: 72, y: 7, rows: [
    ".......##########........",
    "......#############......",
    ".....###############.....",
    "....#####o###########....",
    "...###o#o#o#o#o#o#####...",
    "..#########ooo#########..",
    ".#####o#ooo##oooo#o####..",
    ".####o##oo#######o######.",
    "####o#ooo#########o#o###.",
    "#######o#################",
    "####o#o#o#########o#o####",
    "#####o###################",
    "####o#o#o#########o#o####",
    "#########################",
    "####o#o#o#########o#o####",
    "#####o###o#######o#######",
    "####o#o#o#o#####o#o#o####",
    "#########################",
    "####o#o#o#o#o#o#o#o#o###.",
    "#####o###o###o###o######.",
    ".###o#o#o#o#o#o#o#o#####.",
    ".#######################.",
    ".#####o#o#o#o#o#o#o####..",
    ".####o###o###o###o#####..",
    "..####o#o#o#o#o#o#o####..",
    "..####################...",
    "..####o#o#o##########....",
    "...#################.....",
    "....###############......",
    ".....###########.........",
    "......####..............."
  ] };

  const turnedEar = { x: 76, y: 9, rows: [
    ".............#######.......",
    "...........##########......",
    ".........#############.....",
    "........###############....",
    ".......#####o#o#o#o#o###...",
    "......#####o#o#o#o#o#o###..",
    ".....#####o#ooooooo#o#####.",
    "....######ooo##o###o######.",
    "...#####ooo#o#o#o#o#o#o####",
    "..#####ooo#o#o#o#o#o#o#####",
    "..####o#o#o#o#o###o#o#o####",
    ".######o###o#######o#######",
    ".###o#o#o###########o#o###.",
    "#####o#o###########o#o####.",
    "####o#o#############o#####.",
    "#######o###########o#####..",
    "####o#o###########o#o####..",
    "#####o###########o#o####...",
    "####o###########o#o####....",
    "###############o######.....",
    "####o#######o#o#o####......",
    "#####o#o#o#o#o#o####.......",
    ".###o#o#o#o#o#o####........",
    ".#################.........",
    "..###############..........",
    "...############............",
    "....##########............."
  ] };

  const body = { x: -1, y: 14, rows: [
    ".....................................................................#################..........................................",
    "..................................................................########################......................................",
    "...............................................................##############################...................................",
    ".............................................................############o#o#o#o#o##############................................",
    "............................................................########o#o#o#o#o#o#o#o#o#o############.............................",
    "..........................................................#######o#o#o#o#ooo#ooo#ooo#ooo#o#o#########...........................",
    ".........................................................#######o###o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................",
    "........................................................#####o#o#o#ooo#ooooooooooooooooooo#ooo#o########........................",
    ".......................................................#####o#o#o#o#ooo#ooooooooooooooo#ooo#o#o#o#o######.......................",
    ".................................##########.......#########o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#####.....................",
    "...........................#################################o#o#o#ooooooooooo#o#o#ooooo#o#o#o#o#o#o#o#######....................",
    "......................###################################o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#####...................",
    "...................###################################o#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####..................",
    ".................##############o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#####.................",
    "...............#############o###o#o#o#o#o###o###o###o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "..............#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...............",
    ".............#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####...............",
    "...........######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####..............",
    "..........######o###o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".........####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooo#ooo#ooooooo#o#o#o###.............",
    "........####o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#####............",
    ".......####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####...........",
    ".......#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####...........",
    "......#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####..........",
    ".....#####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".....####o#o#ooooooooooooooooooo#ooooooooooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####........",
    "....####o###o#ooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####......",
    "...####o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.....",
    "...#####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####....",
    "...####o#ooooooooooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###...",
    "..######o#o#ooooo#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################..",
    "..###o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o###########o####..",
    "..####o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###############o####.",
    ".####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#####ooooo#######o###.",
    ".#######o#ooooo#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################ooooooo##########.",
    ".####o#ooooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooooooooooo#ooo#ooo#o#####o#o#o#o#######ooooo#######o####",
    ".###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###################o#####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#################o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#####o#o#o#o#o#o#o#############o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#####o###o###o###o###o###o#######o#####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o###o#o#o###o#o#o#o#o#o#o#o###o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#######################################",
    "###o#o#ooo#ooo##########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#####o#o#o####",
    "####o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o###o#######o###o###o###o###o#####",
    "###o#ooo#ooo##oo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#####o#o#o#o#o#o#o#o#####o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################################.",
    "###o#o#ooo##oo#ooo#ooo#ooo###o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#####o#o#o#o#o#######o#o###.",
    "####o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###########o###########o####.",
    "###o#ooo###o#ooo#ooo#ooo#oo###oo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#################o#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################ooo##########.",
    "#####o#oo##ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#####o#o#o#o#o#o#o###ooooo#o#o#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o###o###o####.",
    "#####o#o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".###o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#####..",
    ".####o#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooo#o#######o#o#o#o#o#o#o#o#o#o#####...",
    ".###o#o###o#o#o#o#o#o#o#o#o#####o#o#o#####o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o###o###o#o###....",
    ".####o#o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo#####ooo#ooooooooooooooooooooooo#########o#o#o#o#o#o#o#o###.....",
    ".###########o#o#o#o#o#o#o#o#####o#o###o#o###o#o#o#o#####o###o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o###############o###o#####......",
    "..###o#o#o#o#o#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#####ooo#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####.......",
    "..####o###o###o###o#o#o#o#o###o#o#o#o###o#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "..#####o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####oo#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#########.........",
    "...#####################o#######o#o#o###o###o#o#o#o###o#o###o#################o#o#o#o#o#o###o###o###o###o#############..........",
    "...####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooooo############################............",
    "...#######o###o###o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#o#o##########################...............",
    "...####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooo#########o#o#o#o#o#o####..................",
    "....####o###############o###o###o###o###o###o#####################################o##########################...................",
    "....###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o###...................",
    "....####o#o###o###o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o##########################...................",
    "....#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###..####o#o#o#o#o#o###...................",
    "....####o###############o###o###o###o###o###o###o###o###o###o#########o#############o####..##################...................",
    ".....####o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#ooo#o#o#o#o#o#o#####..####o#o#o#o#o#####...................",
    ".....###o#o###o###o###o#o#############o#o#o#o#o#o#o###########o###o###o###o###o###o#o####..#######o#o#o######...................",
    ".....####o#o#o#o#o#o#o#o#######################################o###o#ooo#o#o#o#o#o#o#####..####o#o#o#o#o#####...................",
    ".....###o###############o###..############################.###########o#############o####..#####o###o########...................",
    ".....####o#o#o#o#o#o#o#o####......#######o#####o#o#####.....###o###o#ooo#o#o#o#o#o#o#####..####o#o#o#o#o####....................",
    ".....#####o###o###o###o#o###........######o#o#o######.......####o#o###o###o###o###o#o####..#####o#o#o#o#####....................",
    ".....####o#o#o#o#o#o#o#o#####.......#####o#o#o#o#o####......#####o#o#ooo#o#o#o#o#o#o#####..####o#o#o#o#o#####...................",
    ".....###################o####.......########o##########......###o###################o####..#####o###o#########..................",
    ".....####o#o#o#o#o#o#o#o#o###........####o#o#o#o########.....####o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#######.................",
    ".....#####o###o###o###o#######.......#####o#o#o#o########....#####o###o###o###o###o#o####...####o#o#o#o#########................",
    "......###o#o#o#o#o#o#o#o#o####.......####o#o#o#o#o###o####...####o#o#o#o#o#o#o#o#o#o#o###...###o#o#o#o#o#o#o#####...............",
    "......##########################.....######################...########o###################..######################..............",
    "......###o#o#o#o#o#o#o#o#o#o#####....####o#o#o#o#o###o#o###...###o#o#o#o#o#o#o#o#o#o#o#####.###o#o#o#o#o#####o####..............",
    "......####o###o###o###o###o#o#####...#######################..####o###o#o#o###o###o################################.............",
    "......###o#o#o#o#o#o#o#o#o#o#o#####...###o#o#o#o#o#####o####...####o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o###o#####.............",
    "......#############################...######################...#########################o##########################.............",
    "......#####o#o#o#####o#####o#o#o####...####################....####o#o#o#o#####o#####o#o#o########################..............",
    "......####o###o#o#####o#######o#o###....##################......######o#o#o#####o#####o#o#o######################...............",
    ".......####o#o#o#o###o#o###o#o#o####.....################.......#####o#o#o#o###o#o###o#o#o#o###.################................",
    ".......#####o###o###########o#######......##############.........#######o#######o#######o######..##############.................",
    ".......####o#o#o#o###o#o###o#o#o####.............................####o#o#o#o###o#o###o#o#o#####.................................",
    "........###########################...............................############################..................................",
    ".........#########################.................................##########################...................................",
    "..........#######################...................................########################....................................",
    "...........####################.......................................#####################....................................."
  ] };

  const ear = { x: 45, y: 9, rows: [
    "..........###.............",
    ".......##########.........",
    "......############........",
    ".....###############......",
    "....#####o#o#o#o#####.....",
    "...#####o#o#o#o#o#####....",
    "..#####ooo#ooooooo#####...",
    ".#####o#ooooo#ooo#o####...",
    ".####o#ooo#####ooo#o####..",
    "####o#ooo#######ooo#o####.",
    "####oooo#########o#ooo###.",
    "####o#o###########o#o#####",
    "###o#oo###oo#######o#o####",
    "####ooo###o#########o#o###",
    "####oo###o#########ooo####",
    "####o#o#############o#o###",
    "#####o###o#########o#o####",
    ".###o#o###o#########o#o###",
    ".####o#o##o########ooo####",
    ".#####o###o#######o#o#####",
    "..#####o#########o#o#o###.",
    "..####o#o#######o#o#o####.",
    "...####ooo#####ooo#oo####.",
    "....####o#o#o#o#o#o#####..",
    ".....####o#o#o#o#o#####...",
    "......####o#o#########....",
    "......########...####.....",
    ".......######.....##......",
    "........####..............",
    ".........##..............."
  ] };

  const halfEar = { x: 42, y: 10, rows: [
    "...........####............",
    ".......###########.........",
    "......#############........",
    ".....###############.......",
    "....#####o#o#o#o#####......",
    "...####oo#ooo#ooo#####.....",
    "..###o#o#ooooooo#o#####....",
    ".#####o#ooo#o#ooo#o#####...",
    ".####o#ooo#####o#o#o#####..",
    "####o#ooo#######o#ooo####..",
    "#####ooo###########o#o####.",
    "####o#o#############o#o###.",
    "###o#ooo###o#######o#o#####",
    "####o#o###o#########o#o####",
    "#####oo##o###########o#o###",
    "####o#o##oo#########o#o####",
    ".####o#o###########o#o#o###",
    ".#####oo##oo#######oo#oo###",
    ".####o#o###o#######o#o#####",
    "..####o#o###o#####o#o#o####",
    "...####o#o#########o#o####.",
    "...####oo#oo######ooo#####.",
    "....#####o#o#o###o#o#o###..",
    ".....#####o#o#o#o#o#####...",
    "......#####o#o#o#######....",
    ".......#####o#o##....#.....",
    "........#########..........",
    "..........######...........",
    "...........####............",
    ".............#............."
  ] };

  const flickEar = { x: 40, y: 11, rows: [
    "............##..............",
    "........#########...........",
    "......#############.........",
    ".....###############........",
    "....#####oo#ooo######.......",
    "...####o#o#o#o#o#o####......",
    "..####o#o#ooooooo#o####.....",
    ".####o#ooooo#o#o#o#o####....",
    "####ooo#ooo###o#ooo#o####...",
    "#####o#o#########o#o#o####..",
    "####o#oo##########o#o#o###..",
    "###o#ooo###########o#o#####.",
    "####ooo####oo#######ooo####.",
    "###o#oo####o#########o#o###.",
    "####o#o###o#########o#o####.",
    "#####ooo#############o#o####",
    "####ooo###o#########ooo#####",
    ".####o#o###o#########o#o####",
    ".#####o#o##oo#######o#o####.",
    "..#####o#o###o#####o#o#o###.",
    "...#####ooo#########ooo####.",
    "....#####o#o#######o#o####..",
    ".....#####o#o#o#o#o#o####...",
    "......#####o#o#o#o###..#....",
    ".......#####ooo#oo#.........",
    "........#######o###.........",
    ".........##########.........",
    "...........#######..........",
    ".............####...........",
    "...............#............"
  ] };

  const open = { x: 74, y: 34, rows: [
    "...#######..",
    ".##########.",
    ".###########",
    "#.####ooo##.",
    ".#####ooo###",
    ".#####ooo###",
    ".###########",
    ".###########",
    ".###########",
    "..#########.",
    "..##ooo####.",
    "...#######..",
    "......#....."
  ] };

  const half = { x: 73, y: 38, rows: [
    ".#############.",
    "###############",
    ".########o####.",
    "...#####ooo#...",
    "..#######o###..",
    "...#########...",
    "...#########...",
    "....#######....",
    ".......#......."
  ] };

  const closed = { x: 72, y: 39, rows: [
    ".##..........##.",
    "####........####",
    ".##############.",
    "..############..",
    "...#########....",
    ".......#........"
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

  const { round:R, abs, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72;
    const flick=pulse(t,6,9,10,15)+.6*pulse(t,17,19,20,24);
    const far=pulse(t,43,46,47,52);
    if(far>.66)paint(turnedEar);
    else paint(farEar,R(4*far));
    paint(body);
    paint(flick>.77?flickEar:flick>.29?halfEar:ear);
    const blink=min(abs(t-32.5),abs(t-60.5));
    paint(blink<1?closed:blink<2?half:open);
    return canvas;
  };
})();
return capybara_plain_mono;
},
function(){
const dog_mono = (() => {
  // 犬　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -3, y: 25, rows: [
    ".......#...............................",
    "......###..............................",
    ".....#####.............................",
    "....#######............................",
    "...####o####...........................",
    "...#####o###...........................",
    "..#####oo####..........................",
    "..####o#o####..........................",
    "..###o#o#o####.........................",
    ".#####o#o#o####........................",
    ".####o#ooo#####........................",
    ".#####o#o#o#####.......................",
    ".####o#ooo#o####.......................",
    ".###o#o#o#o#o####......................",
    "####oooooo#ooo###......................",
    "####o#o#o#o#o#####.....................",
    "#####ooooooo#o#####....................",
    "####o#ooo#ooo#o####....................",
    "####oo#ooooooo#o####...................",
    "####o#ooo#o#o#o#o####..................",
    "#####o#ooooooo#o#o####.................",
    "####o#o#o#ooo#o#o#o####................",
    "####oo#ooooooooooo#o#####..............",
    "####o#o#ooo#o#o#o#o#o######............",
    ".####o#o#ooooooooooo#o#######..........",
    ".###o#o#o#ooo##oo#ooo#o########........",
    ".####o#ooooooo#ooooooo#ooo########.....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#########...",
    "..###o#o#o##o#oo##oooooooo#o#o#######..",
    "..####o#o##o##oo##ooo#ooo#o#o#o#######.",
    "..#####oo#oo#oo#oooooooooooooo#ooo#####",
    "...#######o####oo#o#o#o#o#o#o#o#o#o####",
    "....###o#o###ooooooooooooooooooo#o#####",
    "....####o#o#o#ooo#ooo#ooo#ooo#o#o#o####",
    ".....###oo#ooo#ooooooooooooooo#ooo#####",
    "......####o#o#o#o#o#o#ooo#o#o#o#o#o####",
    "......#####o#o#o#o#o#ooooooo#o#o#o#####",
    ".......#####o#o#o#o#o#ooo#o#o#o#o#o####",
    "........####oo#ooo#ooo#ooo#ooo#ooo#####",
    ".........#####o#o#o#o#o#o#o#o#o#o#o####",
    "..........#####o#o#o#o#o#o#o#o#o#o#####",
    "...........#####o#o#o#o#o#o#o#o#o#o####",
    "............#####o#ooo#ooo#ooo#ooo#####",
    ".............#######o#o#o#o#o#o#o#o####",
    "..............#######o#o#o#o#o#o#o#####",
    "................########o#o#o#o#o#o####",
    "..................#########ooo#ooo#####",
    "...................####################",
    "......................################.",
    ".........................############..",
    ".............................#######..."
  ] };

  const pup = { x: 11, y: 7, rows: [
    "..........................................................#################...................................",
    "......................................................#########################...###########.................",
    "...................................................############################################...............",
    ".................................................#############o#o#o##############################.............",
    "...............................................########oooooooooooooooooooooo########o#o#o########............",
    ".............................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####################...........",
    ".........................................##.#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o####..........",
    "....................................############o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o################.........",
    "..................................#############ooooooooooooooooooooooooooooooooooooooo#####o#o#o#o####........",
    ".................................#################o#o#o#o#ooooooooooooooooooooooo#o#o#o################.......",
    "...............................########o#o#o#######ooo#ooooooooooooooooooooooooooooooo#oo####o#ooo#o###.......",
    "..............................######################o#ooooooooooo#o#ooooooooooooooooo#o#o#######o#######......",
    ".............................######o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooo####o#ooo#####.....",
    "............................############o#o#########ooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#####o#o######.....",
    "...........................####o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#o###o#o#o#o###.....",
    "..........................##########ooo#o#########o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#####o#######....",
    ".........................####o#o#ooooooo#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooo###ooo#o####....",
    "........................########ooooooo###########o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#####o#o######...",
    "........................###o#o#ooooooo#o#o#o#o###o#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#oo####o###o#ooo#####...",
    ".......................#######ooooo#o###########o#o#o#o#o#o#o#####o#o#ooooooooooo#o#o#####o###o###o#o######...",
    "......................#####o#ooooo#o#o#o#o#o#o##oooooooooooo###ooo###oooooooooooooooooooooooo##o##oo#o#o###...",
    ".....................#######ooo#o#o#############o#o#o#o#o#####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#####o#######..",
    ".....................####o#ooooo#o#o#o#o#o#o####oo#ooo#oo##ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#o###ooo#o####..",
    "....................######ooooo#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o###o#######..",
    "....................###o#ooooo#o#o#o#o#o#o#o###oooooooooooooooo#ooooooooooooooooooooooooo#####ooo####o#o####..",
    "...................######oooo#o#o###############o#o#o#o#o#o#o#####o#o#o#ooooooooooo#o#o#########o###o#######..",
    "...................####ooooo#o#o#o#o#o#o#o#o###ooo#ooo#ooo#o#######ooo#ooooooooooo#ooo##########oo##oo#o#####.",
    "..................######ooo#o#o#o###############o#o#o#o#o#o#########o#o#ooooooooooo#o#o####ooo##o############.",
    "..................###o#ooo#o#o#o#o#o#o#o#o#o###ooooooooooo###########oooooooooooooooooo####ooo##oo###o#o#####.",
    ".................######oooo#o#o#o###############o#o#o#o#o######ooo####o#ooooooooooo#o#o####ooo##o#o##########.",
    ".................####ooooo#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#####ooo###o#ooooooooooooooo###########o#####o#o###.",
    "................######ooo#o#o#o#################o#o#o#o#o######ooo####o#ooooooooooooo#o#########o#o##########.",
    "................#####ooooo#o#o#o#o#o#o#o#o#o###oooooooooo#############ooooooooooooooooo#########oooo###o#o####",
    "................#####oooo#o#o#o#################o#o#o#o#o#############o#ooooooooooooo#o#########o#o###########",
    "...............####o#ooo#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo###########o#ooooo####################oo#o###o#o####",
    "...............#######o#o#o#o###################o#o#o#o#o#############oooo###############ooo####o#o#o#########",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo###########oooo#######ooooo#########ooooooo####o####",
    "..............########o#o#o#o###################o#o#o#o#o#o#########oooo#####oooooooooo#####o#ooooooo#########",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#o#ooo###ooooo####oooooooooooo####oooooooooo########",
    "..............######o#o#o#o#####################o#o#o#o#o#o#o#####oooooo#####oooo###ooo#####ooooooooooo#######",
    "..............###o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooo#oooooooo####################oooooooooooo######",
    ".............#######o#o#o#######################o#o#o#o#o#o#oooooooooooo####################ooo#o#o#o#o#o#####",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#oooooooooooooo###################oo#ooo#ooo#oo#####",
    ".............#######o#o#######################o#o#o#o#o#o#o#ooooooooooooo##################oooo#o#o#o#ooo#####",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooooooooooooo#################ooooooooooooooo####",
    "...........###################################o#o#o#o#o#o#o#ooooooooooooooo###############ooooooooooooooo####.",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#oooooooooooooooo###############oooooooooooooooo####",
    ".........#####################################o#o#o#o#oooooooooooooooooooooo#############ooooo#oooooooooo#####",
    "........#####o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooo#oooooooo###########oooo####oooooooooo####",
    "........####o#######o###############o########oooooooooooooooooooooo####ooooooo#########oooo####oooooooooo#####",
    ".......####ooo###o#o#o#o#o#o#o#o#o#ooo#o#o##ooooooooooooooooooooooo######ooooooo###############ooooooooooo####",
    "......####o#oo########o###########o#########ooooooooooooooooooooooo################oo##########oooooooooo####.",
    ".....####oooooo##o#o#o#o#o#o#o#o#ooo#o#o###oooooooooooooooooooooooo############################ooooooooooo###.",
    ".....###o#o#o#o#########o#o#####o#########o#oooooooooooooooooooooooo###########################oooooooooo####.",
    "....####oooooooo###o#o#o#o#ooo#o#o#o#o#####ooooooooooooooooooooooooo##########################ooooooooooo####.",
    "....####o#o#ooo###########################o#oooooooooooooooooooooooo##########################ooooooooooo###..",
    "...####o#oooooooo####o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooo#########################oooooooooo####..",
    "...###o#o#o#o#o#o#######################o#o#o#ooo#ooooooooooooooooooo########################oooooooooo####...",
    "..#####oooooooooooo####o#o#o#o#o#########o#ooo#oooooooooooooooooooooo########################ooooooooo#####...",
    "..####o#ooo#ooo#ooo#################ooo###o#o#ooooo#oooooooooooooooooo######################oooooooooo####....",
    "..###ooo#ooooooooooooo#############ooooo###oooooooooooooooooooooooooooo#####################ooooooooo####.....",
    "..####o#ooo#o#ooo#o#o#o#########o#o#o#o#o###o#o#ooooo#o#o#ooooooooooooo####################ooooooooo####......",
    ".####o#ooooooooooooooooooooooooooooooooooo###o#ooooooooooooooooooooooooo##################ooooooooo####.......",
    ".#####ooo#ooooo#####ooo#ooo#ooo#ooo#ooo#ooo#####o#ooooo#ooo#ooo#ooooooooo#################o#ooooo#####........",
    ".####ooo#oooooo######oooooooooooooooooooooooo###oooooooooooooooooooooooooo###############oooooooo####.........",
    ".###o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#oo####o#ooooo#o#o#o#o#o#o#o#o#o#############ooooooo#####..........",
    ".###oo#ooo#ooo#ooo######oo#ooo#ooooooo#ooo#oooo####ooo#oooooooooooooooooooooo########ooooo#oo######...........",
    ".###o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#o#oooooooo######o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########............",
    "#####ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooooooooo#####oooooooooooooooooooooooooooo#############..............",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#oooooooo########o#o#o#ooooooo#o#o#o#o#o###############..............",
    "####oo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooooooo##########oo#ooo#ooo#ooo#ooo#########o#o#o####..............",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#oooooo###oo#########o#o#o#o#o#############o###o#####..............",
    "#####ooo#o#o#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooooo###ooooo#######################o#o#o#o#o#o####..............",
    "####o#o#o###o###o#o#o#####o#o#o#o#o#o#o#o#o#o#oooo###oooooooo###################################..............",
    ".###oo#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooooooo#######o#o#o#o#o#o####..............",
    ".###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#oooooooo###ooooooooooooooooooooo########o###o###o#####..............",
    ".####ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooooo###oooooooooooooooooooo########o#o#o#o#o#o#####.............",
    ".###o#o#o###o###o###o#######o###o###o###o###o#oooo###oooooooooooooooooooo###.####################.............",
    ".####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#oooo###ooooooooooooooooooo###.####o#o#o#o#o#o#####.............",
    ".#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo###oooooooooooooooooo###..#####o###o###o######.............",
    ".####ooo#o#o#o#o#o#o#####ooo#ooo#o#o#o#o#o#o#o#o#oo###oooooooooooooooooo###..####o#o#o#o#o#o#####.............",
    "..####o#o###o###o#######o#o#o#o#o#o#o#o#o###o###o##o###ooooooooooooooooo###..####################.............",
    "..###o#o#o#o#o#o#o#o################oo#ooo#ooo#ooo#o###oooooooooooooooo####..####o#o#o#o#o#o#####.............",
    "..####o#o#o#o#o#o#o####################################oooooooooooooooo###...#####o###o###o######.............",
    "..###ooo#o#o#o#o#o#####################################oooooooooooooooo###...####o#o#o#o#o#o#####.............",
    "..####o#o###o###o########...########################o###oooooooooooooo####...####################.............",
    "..###o#o#o#o#o#o#o#o#####...###o#o#o#o#o#o#o############oooooooooo#ooo####...####o#o#o#o#o#o#####.............",
    "..####o#o#o#o#o#o#o#o####...######o###o###o#########o###ooooooooo#o#oo####...#####o###o###o######.............",
    "..###ooo#o###############...###o#o#ooooooooo#########o#o#oo##########o###....####o#oooooooooo#####............",
    "..####o#######oooo#######...######o#o#o#o#o#o#######o#########oooo#######....#######o#o#o#o#o######...........",
    "..###o####oooooooooooo####..###o#ooooooooooooo#######o####oooooooooooo####...####ooooooooooooooo####..........",
    "..######oooooooooooooooo###.######o#o#o#o#o#o#o#####o###oooooooooooooooo###..#####o#o#o#o#o#o#o#####..........",
    "..#####oooooooooooooooooo######o#ooooooooooooo#o#######oooooooooooooooooo###.####ooooooooooooooo####..........",
    "..####ooooooooooooooooooo#########o#o#o#o#o#o#########ooooooooooooooooooo#########o#o#o#o###o#o#####..........",
    "..###oooooooooooooooooooo######o#oooooooo#oooo#o#####oooooooooooooooooooo########o#ooooooo#ooo#o####..........",
    "..###oooooooooooooooooooo#########o#o#o#o#####o######oooooooooooooooooooo#########o#o#o#o#o#o#o#####..........",
    "..###ooooooooooooooo#oooo######o#o#o#o#o#o#o#o#######ooooooooooooooo#oooo########o#o#o#o#o###o#o####..........",
    "..##ooooooooo#oooooo#oooo###########################ooooooooo#oooooo#oooo##########################...........",
    "..###oooooooo#oooooo#oooo########################.###oooooooo#oooooo#oooo#########################............",
    "..###oooooooo#ooooooo#ooo#o#####################..###oooooooo#ooooooo#ooo#o######################.............",
    "..####oooooooo#oooooo#ooo#o####################...####oooooooo#oooooo#ooo#####.#################..............",
    "..####oooooooo#oooooo#oo######.########...........####oooooooo#oooooo#oo#####...########......................",
    "..###########################.....................##########################..................................",
    "...#########################.......................########################...................................",
    "....#######################.........................######################....................................",
    ".....#####################...........................####################....................................."
  ] };

  const tongue = { x: 82, y: 58, rows: [
    "...........########...",
    "...#################..",
    "..###################.",
    ".#####################",
    "###o#o#o#####o#o#o####",
    "###oo#ooo###o#ooo#o###",
    "###o#o#o#####o#o#o####",
    "####ooo#o###ooo#ooo###",
    "###o#o#o#####o#o#o####",
    "###oo#ooo###o#ooo#o###",
    "#####ooo#####o#o#o####",
    "####ooooo###ooo#ooo###",
    "#####ooo#####o#o#o####",
    "####o#ooo###o#ooo#####",
    ".####ooooo#o#o#o#o####",
    ".####oooooo#ooo#oo###.",
    ".####ooooooo#o#o#####.",
    "..####ooooooo#ooo###..",
    "...####o#ooo#o#o####..",
    "...#####ooo#ooo####...",
    "....#####o#o#o####....",
    ".....############.....",
    "......##########......",
    "........#######.......",
    ".........####........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 24, 1, 1);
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

  const { sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,wave=sin(t*PI/6);
    rotate(tail,28,57,.43*wave);
    paint(pup);
    const pant=pulse(t,5,12,33,44);
    if(pant)stretch(tongue,92,62,.9+.1*pant,pant*(.85+.15*wave));
    return canvas;
  };
})();
return dog_mono;
},
function(){
const cat_mono = (() => {
  // 猫　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 2, y: 5, rows: [
    "....................########............",
    ".................#############..........",
    "................###############.........",
    "..............#######o#o########........",
    ".............#####o#o#o#o#o######.......",
    "............#####o#o#o#o#o#o#o####......",
    "...........#####o#############o####.....",
    "..........#####o#o##################....",
    ".........#####o#o########oo#####o####...",
    ".........####o#o#o########oo#########...",
    "........####o#o#o###########oo########..",
    ".......####o#o#o#o###########oo#######..",
    ".......#####o#o#o#############oo#######.",
    "......#####o#o#o#o#############o#######.",
    "......####o#o#o#o#o############oo######.",
    ".....####o#o#o#o#o#o#o##########o######.",
    ".....#####o#o#o#o#o#o#o#################",
    ".....####o#o#o#o#o#o#o##################",
    "....####o#o#o#o#o#o#o###############o###",
    "....###o#o#o#o#o###o####################",
    "....####o#o#########################o###",
    "...####o################################",
    "...#####################o###############",
    "...################################o####",
    "...###o###################o#####o#o####.",
    "..###################.#####o#o#o#o#####.",
    "..####o##############..#####o#o#o#####..",
    "..##########o########...#####o#o#####...",
    "..####o#####o#o#o####....###########....",
    "..###o#o#o#o#o#o#####.....#########.....",
    ".#####o#o#ooo#o#o###.......#######......",
    ".####o#o#o#o#o#o####....................",
    ".#####o#o#ooo#o#o###....................",
    ".####o#o#ooo#o#o####....................",
    ".#####o#o#o#o#o#o###....................",
    ".####o#o#o#o#o#o####....................",
    ".###o#o#o#o#o#######....................",
    ".####o#o############....................",
    ".###o###############....................",
    ".###################....................",
    ".###################....................",
    ".###################....................",
    ".###################....................",
    ".###################....................",
    "####################....................",
    "###############o####....................",
    "####o#####o#o#o#o###....................",
    "#####o#o#o#o#o#o####....................",
    ".###o#o#o#o#o#o#o###....................",
    ".####o#o#o#o#o#o#####...................",
    ".###o#o#o#o#o#o#o####...................",
    ".####o#o#o#o#o#######...................",
    ".###o#o#o#############..................",
    ".#####################..................",
    ".#######################................",
    ".##########################.............",
    ".###################o#########..........",
    ".####################o##########........",
    "..##################o#o#o#########......",
    "..###############o#o#o#o#o#o#######.....",
    "..########o#o#o#o#o#o#o#o#o#o#o#####....",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...###o#o#o#o#o#o#o###o#o#o#o#o#o####...",
    "...####o#o#o#o#o#######o#o#o#o#o#o####..",
    "....####o#o#o#o#########o#o#o#o#o#####..",
    "....#####o#o#o#########o#o#o#o#o#####...",
    ".....###o#o#o###########o#o#o#o#####....",
    ".....####o#o#o#########o#o#o#o#####.....",
    "......####o#o###########o#o#o#o###......",
    ".......####o#o#########o#o#o#o####......",
    "........####o###########o#o#o####.......",
    ".........####o#########o#o#o####........",
    "..........############o#o#o####.........",
    "...........##########o#o#o#####.........",
    "............########o#o#o#####..........",
    ".............################...........",
    "...............#############............",
    ".................##########.............",
    ".....................#####.............."
  ] };

  const tabby = { x: 12, y: 3, rows: [
    "...................................##........................................................##.............",
    "..................................####......................................................####............",
    ".................................######....................................................######...........",
    "................................#########.................................................########..........",
    "................................###oo######.............................................#####oo###..........",
    "................................###o#o######...........................................######o####..........",
    "................................###oo#oo#####.........................................#####oo#o###..........",
    "................................###o#o#o#######.....................................#####o#o#o####..........",
    "................................###oo###ooo######..................................#####ooo###o###..........",
    "................................###o#####o#o######................................#####o#o########..........",
    "................................###oo#####ooo######..............................#####ooo#####o####.........",
    "................................###o#######o#o#######..........................######o#o###########.........",
    "................................###oo#######ooooo#####.......###############..#####oooo#######o####.........",
    "................................###o###oo####o#o#o######..#######################o#o#o#####o#######.........",
    "................................###oo###oo####ooo#oo############################o#ooo#####o###o####.........",
    "................................###o#####oo####o#o#o#############o#o#o#o#######o#o#o#####o#########.........",
    "................................###oo###o#oo###oooooooo####ooooooooooooooooooooooooo###oo#o###o####.........",
    "................................###o#######oo####o#######o#o#o#######o#o#o#######o####oo###########.........",
    "................................###o####o#o#oo####o#######ooo#oo######ooo#o##########oo#o#o####o###.........",
    "...............................####o#####o###o#####o#####o#o#o#o#####o#o#o###########o###o#####o###.........",
    "...............................####o####o#o#o#o###ooo####ooooooo#####oooooo#####o###o#o#o#o####o###.........",
    "...............................####o###o###o###o#o#o#o#####o#o#o#####o#o#o#####o#o#o###o###o###o###.........",
    "...............................####o####o#o#o#o#o#ooo#####ooo#ooo#####ooo#o###ooo#o#o#o#o#o####o###.........",
    "...............................####o#####o###o#o#o#o#o#####o#o#o#####o#o#o#####o#o#o#o###o#####o###.........",
    "...............................####o####o#o#oooooooooooo###oooooo####ooooo###oooooooooo#o#o####o###.........",
    "...............................####o###o###o#o#o#o#o#o#o###o#o#o#o###o#o#o###o#o#o#o#o#o###o###o####........",
    "...............................####o####o#ooo#ooo#ooo#ooo##oo#ooo###o#ooo###o#ooo#ooo#ooo#o####o####........",
    "...............................####o#####o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#####o####........",
    "...............................####oo#ooooooooooooooooooooo#oooooo##oooooo#oooooooooooooooooo#oo####........",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...............................####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo####........",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...............................####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.......",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "..............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "..............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "..............................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###......",
    ".............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".............................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "............................#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.....",
    "............................####o#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#oo###.....",
    "........................#######o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#########o#o###.....",
    ".....................##########ooo#########oooooooooooooooooooooooooooooooooooooooooooo##########ooo###.....",
    "...................############o#############o#o#o#o#ooooooooooooooooooooooooooooooooooo#########o#o######..",
    ".................#########o#o##oo#####o#######ooo#oooooooooooooooooooo###oooooooooooooooooo#o#ooo#oo#######.",
    "...............########o#o#o###o###########o####oooooooooooooooooooo######oooooooooooooooooo#o#o############",
    "..............######o#ooooooo##oo##############oooooooooooooooooooo###ooo###oooooooooooooooo###############.",
    ".............######o#o#####o###o#o#o################ooooooooooooo############oooooooooo###################..",
    "...........#####o#o########oo###o#o#####o##############oooooooooooo#########oooooooo##############oo###.....",
    "..........#####o#o#o#######o#####o##########oo##########oooooooooooo#######oooooooo##########ooo#o#o###.....",
    ".........#####ooooooo######ooo##ooo########oooooooo####oooooooooooooo#####ooooooooo#####oooooooooooo###.....",
    "........#####o#o#o#o#o#####o#o###o#########ooooooooooooooo##oooooooo######ooooooo####ooooooooooo#o#####.....",
    ".......#####oooooooooo#####ooo####o#####o#ooooooooooooooo####ooooo#####o#####oo#####ooooooooooooo#o####.....",
    "......#####o#o#o#o#o#o#####o#o###o#o#o#o#oooooooo######ooo############ooo##########o######oooooo#o####......",
    "......####ooo####ooooooo###oooo###ooooo###########ooooooooo##########ooooo########ooooooo################...",
    ".....############o#o#o#o###o#o#o#########oooooooooooooooooooo######ooooooooo####oooooooooooooooo#o########..",
    "....####o########oooooooo##ooooo###oo#ooo#ooooooooooo##ooooooooooooooooooooooooooooo##ooooooooooo########...",
    "....###o#o#######o#o#o#o###o#o#o#####o#o#o#oooooooo###ooooooooooooooooooooooooooooooo###oooooo#o####........",
    "...#####oooo#####ooooooooo#ooooooo###oooooooooooo##ooooooooooooooooooooooooooooooooooooo##oooooo####........",
    "...####o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#oo###ooooooooooooooooooooooooooooooooooooooo####o#####.........",
    "..####o#ooooo####ooooooooooooooooooo###oo#oo###ooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "..###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o###o#ooooooooooooooooooooooooooooooooooooooooooo#o#######.........",
    "..####ooooooooo##ooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooo#########........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#####.#####.......",
    ".###o#oooooooooooooooooooooooooooooooooo######ooo#ooooooooooooooooooooooooooooooooooo#oo######....##........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#ooooooooooooooooooooooooo#o#o#o######................",
    "####o#o#o#o#o#o###o#o#o#o#o#o#oooooooooooooo#####oooooooooooooooooooooooooooooooooo########.................",
    "#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.................",
    "####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#oooooooo########o#ooo#ooo#ooo#ooo#oo##########o####.................",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo###################################o#####.................",
    "####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#oooooooooooooo##########################o#o#o#o####.................",
    "###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o###o###o#######.................",
    "####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o###o#o#o#o#o####.................",
    "###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######o###o#####.................",
    "####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#oooooooo#oooooooooooooooooooooo#o#####o#o#o#o#o####.................",
    "###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o###o#######.................",
    "####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooo###ooooooooooooooooooooo#o###o#o#o#o#o#o####.................",
    "#####o#o#o###o###o#######o###o###o###o###o###o#####ooo#ooo#ooo#ooo#ooo#o#####o###o###o#####.................",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooo#o###o#o#o#o#o#o####.................",
    "#####o#o###########################################o#o#o#o#o#o#o#o#o#o#o###o###o###o#######.................",
    ".###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooo#o#####o#o#o#o#o#o####.................",
    ".####o#o#o###o###o#######o###o###o###o###o###o#####ooo#ooo#ooo#ooo#o#o#o#####o###o###o#####.................",
    ".#####o#o#o#o#o#o#o#o###############o#o#o#o#o#o#####ooooooooooooooo#o#o###o#o#o#o#o#o#o####.................",
    ".####o#o#############################################o#o#o#o#o#o#o#o#o#####o###o###o#######.................",
    "..####o#o#o#o#o#o#o#o###############################ooooooooooooooo#o#####o#o#o#o#o#o#o####.................",
    "..###o###o###o###o###########o###o###o###o###########o#ooo#ooo#ooo#o#o#######o###o###o#####.................",
    "..####o#o#o#o#o#o#o#o#########o#o#o#o#o#o###########o#ooooooooooo#o#o#####o#o#o#o#o#o#o####.................",
    "..#############################o###o###o###############o#o#o#o#o#o#o#######o###o###o#######.................",
    "...###o#o#o#o#o#o#o###########o#o#o#o#o#o#####.#######o#ooooo#o#o#o#o#####o#o#o#o#o#o#o####.................",
    "...######o###o###o###########o###o###o###o###########o#o#o#o#o#o#o#o#########o###o###o######................",
    "...###o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o###########o#ooo#o#o#o#o#o#####o#o#o#o#o#o#o#o####...............",
    "...##################o#########o###o###o###o#########o#o#o#o#o#o#o#o#######o###o###o###o######..............",
    "...###o#o###########o#########o#ooooooooooooo#######o#o###########o#o#######ooooooooooooo#o####.............",
    "...####o###ooooooo#############ooo#ooo#ooo#ooo#####o####ooooooo####o########oo#ooo#ooo#ooo######............",
    "...###o##oooooooooooo#########ooooooooooooooooo#######oooooooooooo##o######oooooooooooooooo#####............",
    "...####oooooooooooooooo########o#o#o#o#o#o#o#o#o####oooooooooooooooo#######o#o#o#o#o#o#o#o#o####............",
    "...###oooooooooooooooooo######ooooooooooooooooo####oooooooooooooooooo######oooooooooooooooo#o####...........",
    "...###ooooooooooooooooooo######ooo#ooo#o#o#ooo#####ooooooooooooooooooo#####ooo#ooo#oo##ooo#######...........",
    "...###ooooooooooooooooooo#####oooooooooo#oooooo####ooooooooooooooooooo#####oooooooooo#ooooo#o####...........",
    "...##oooooooooooooooooooo######o#o#o#o#o#o#o#o#o##oooooooooooooooooooo#####o#o#o#o#o###o#o#o####............",
    "...###oooooooooo#oooo#ooo#####ooooooooooo#ooo#o####oooooooooo#oooo#ooo##o###oooooooooo#oooo#o###............",
    "...###oooooooooo#oooo#ooo##o####oo#ooo#oo##o#o#####oooooooooo#oooo#ooo#######o#ooo#ooo#ooo######............",
    "...####ooooooooo#oooo#ooo#####o#o#o#o#o#o#o#o#######ooooooooo#oooo#ooo##o###o#o#o#o#o###o#o####.............",
    "...####ooooooooo#ooooo#oo##o########################ooooooooo#ooooo#oo########################..............",
    "...#####oooooooo#ooooo#oo#######################.####oooooooo#ooooo#oo##o####################...............",
    "...#####oooooooo#ooooo#oo######################..####oooooooo#ooooo#oo######################................",
    "...###o######################################....#########################################..................",
    "...##########################....................#########################..................................",
    "....########################......................#######################...................................",
    ".....######################........................#####################....................................",
    "......####################..........................###################....................................."
  ] };

  const eyes = { x: 58, y: 32, rows: [
    ".........#..............................#.........",
    ".....#########......................#########.....",
    "....###########....................###########....",
    "...###o#########..................###o#########...",
    "..###o###########................###o###########..",
    ".###o#############..............###o#############.",
    ".##oo#####ooo#####..............##oo#####ooo#####.",
    ".##oo#####ooo#####..............##oo#####ooo#####.",
    ".##oo#####ooo#####..............##oo#####ooo#####.",
    "##oo###############............##oo###############",
    ".##oo#############..............##oo#############.",
    ".##oo#############..............##oo#############.",
    ".##oo#############..............##oo#############.",
    ".###o#############..............###o#############.",
    "..###o###########................###o###########..",
    "...###o#ooo#####..................###o#ooo#####...",
    "....###########....................###########....",
    ".....#########......................#########.....",
    ".........#..............................#........."
  ] };

  const blink = { x: 58, y: 38, rows: [
    "..#............##................#............##..",
    ".####........#####..............####........#####.",
    "######.....########............######.....########",
    ".#################..............#################.",
    "..###############................###############..",
    "...#############..................#############...",
    "....##########.....................##########.....",
    "......######.........................######......."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,a=t*PI/32;
    paint(tail,0,0,(x,y,c)=>dot(x+R((68-y)*.14*sin(2*a-.032*y)),y,c));
    paint(tabby);
    paint(t>=20&&t<=22||t===50||t===51?blink:eyes);
    return canvas;
  };
})();
return cat_mono;
},
function(){
const rabbit_plain_mono = (() => {
  // ウサギ　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const far = { x: 62, y: -2, rows: [
    "..............................#####..........",
    "............................#########........",
    "..........................############.......",
    ".........................###############.....",
    "........................#####ooo#ooo#####....",
    ".......................####oooooooooo#####...",
    "......................#####o#o#o#o#o#o#####..",
    ".....................####ooooooooooooooo###..",
    "....................#####ooo#ooooooo#ooo####.",
    "...................####oooooooooooooooooo###.",
    "..................#####o#o#ooooooooo#o#o#####",
    ".................####oooooooooooooooooooo####",
    "................#####ooo#ooooooooooo#ooo#o###",
    "................###ooooooooooooooooooooooo###",
    "...............####o#o#ooooooooooo#o#o#o#o###",
    "..............####oooooooooooooooooooooooo###",
    "..............###ooo#ooooooooooooooo#ooo#o###",
    ".............####oooooooooooooooo#oooooooo###",
    "............#####o#ooooooooooo#o#o#o#o#o#o###",
    "............####ooooooooooooo#o#o#oooooooo###",
    "...........####o#ooooooooooo#o#o#o#o#ooo#o###",
    "...........###ooooooooooooooo#ooo#ooooooo####",
    "..........#####o#ooooooooo#o#o#o#o#o#o#o#####",
    "..........###oooooooooooooo#o#o#o#ooooooo####",
    ".........####ooooooooooooo#o#o#o#ooo#ooo####.",
    ".........###ooooooooooooo#ooo#ooo#ooooooo###.",
    "........#####o#ooooooooo#o#o#o#o#o#o#o#o####.",
    "........###oooooooooooo#o#ooooo#oooooooo####.",
    ".......####o#ooooooooo#o#o#o#o#o#ooo#ooo###..",
    ".......####oooooooooo#ooooooo#ooooooooo####..",
    ".......####o#ooooooooo#o#o#o#o#o#o#o#o#####..",
    "......####ooooooooooo#o#ooo#o#o#ooooooo###...",
    "......###ooooooooooo#o#o#o#o#o#o#ooo#o####...",
    "......###oooooooooooo#ooooooo#oooooooo###....",
    ".....####o#ooooooo#o#o#o#o#o#o#o#o#o#o###....",
    ".....###ooooooooooo#o#ooo#o#o#ooooooo####....",
    "....#####ooooooooo#o#o#o#o#o#ooo#ooo####.....",
    "....####ooooooooo#ooooooo#oooooooooo####.....",
    "....###o#ooooooo#o#o#o#o#o#o#o#o#o#o###......",
    "...####oooooooooo#ooooo#o#o#ooooooo####......",
    "...####o#ooooooo#o#o#o#o#o#o#ooo#oo###.......",
    "...###ooooooooooo#ooooooo#oooooooo####.......",
    "...####ooooo#o#o#o#o#o#o#o#o#o#o#o###........",
    "..####ooooooooo#ooooo#o#ooooooooo####........",
    "..####oooooo#o#o#o#o#o#o#ooo#ooo####.........",
    "..###oooooooooooooooo#oooooooooo####.........",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".####oooooooo#ooooo#ooooooooooo###...........",
    ".####ooo#ooo#o#o#o#o#ooo#ooo#o####...........",
    ".###ooooooooo#ooo#ooooooooooo####............",
    ".####o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".###oooooooooooooooooooooooo####.............",
    "#####ooo#ooo#o#o#ooo#ooo#oo####..............",
    "####oooooooooooooooooooooo####...............",
    "#####o#o#o#o#o#o#o#o#o#o#o###................",
    "###oooooooooooooooooooooo####................",
    ".####ooo#ooo#ooo#ooo#ooo####.................",
    "..####ooooooooooooooooo####..................",
    "...######o#o#o#o#o#o#o####...................",
    "....#####oooooooooooo####....................",
    ".....#####oo#ooo#ooo####.....................",
    ".......#####oooooo#####......................",
    "........#####o#o######.......................",
    ".........###########.........................",
    "...........########..........................",
    "............######...........................",
    ".............###............................."
  ] };

  const bun = { x: -2, y: 29, rows: [
    ".................................................................####.............................................",
    "..........................................................#######################.................................",
    ".......................................................###############################............................",
    "....................................................#####################################.........................",
    "..................................................##########oooooooooooooo#################.......................",
    ".................................................#######oooooooooooooooooooooooooooo########......................",
    "...............................................#######ooooooooooooooooooooooooooooooooo#######....................",
    "..............................................#####ooooooooooooooooooooooooooooooooooooooo#####...................",
    ".............................................#####oooooooooooooooooooooooooooooooooooooooooo#####.................",
    "............................................####ooooooooooooooooooooooooooooooooooooooooooooo#####................",
    "...........................................####oooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "..........................................####oooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    ".........................................####oooooooooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "........................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "........................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    ".......................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    ".......................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    "......................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    ".....................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".....................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    ".....................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "....................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "....................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo####......",
    "....................................###oooooooooooooooooooooooooooo#oooooooooooooooooooooooooooo#####oooo###......",
    "....................................###ooooooooooooooooooooooooo#######oooooooooooooooooooooooo#######ooo####.....",
    "...................................####oooooooooooooooooooooooo#########ooooooooooooooooooooooo#######oooo###.....",
    "...................................####ooooooooooooooooooooooo###########ooooooooooooooooooooo#########ooo####....",
    "...................................####ooooooooooooooooooooooo###########ooooooooooooooooooooo####ooo##ooo####....",
    ".................................######oooooooooooooooooooooo#############oooooooooooooooooooo####ooo##oooo###....",
    "...............................########oooooooooooooooooooooo######ooo####oooooooooooooooooooo####ooo##oooo####...",
    "..............................#########oooooooooooooooooooooo######ooo####ooooooooooooooooooo###########ooo####...",
    ".............................######o##ooooooooooooooooooooooo######ooo####oooooooooooooooooooo#########ooooo###...",
    "............................#####ooo##oooooooooooooooooooooo###############ooooooooooooooooooo#########ooooo###...",
    "..........................#####o#oo###ooooooooooooooooooooooo#############oooooooooooooooooooo#########ooooo####..",
    ".........................#####ooooo###ooooooooooooooooooooooo#############oooooooooooooooooooo#########ooooo####..",
    "........................#####o#oooo##oooooooooooooooooooooooo#############ooooooooooooooooooooo#######ooooooo###..",
    ".......................####oooooooo##oooooooooooooooooooooooo#############ooooooooooooooooooooo#ooo###ooooooo####.",
    ".......................####o#oooooo##ooo#ooooooooooooooooooooo###########ooooooooooooooooooooooo#####ooo#oooo####.",
    "......................###ooooooooo###ooooooooooooooooooooooooo###########ooooooooooooooooooooooooo#oooooooooo####.",
    ".....................####o#ooooooo###ooo#ooooooooooo#o#o#o#o#oo##ooo####oooooooooooooooooooooooooooooo#o#o#ooo###.",
    "....................####oooooooooo###oooooooooooooo#ooo#ooo#oooo#######oooooooooooooooooooooooooooooooo#ooo#oo###.",
    "...................####o#ooooooooo###ooo#ooooooooo#o#o#o#o#o#o#oooo#oooooooooooooooooooooooooooooooooo#o#o#ooo####",
    "...................###oooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo####",
    "................#######o#ooooooooo###ooo#o#ooooooo#o#o#o#o#o#o#ooooooooooooooooooooo###ooooooooooooooooo#ooooo####",
    "..............#######oooooooooooooo##oooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#####oooooooooooooooooooooo####",
    ".............########o#oooooooooooo##ooo#ooo#ooooooo#o#o#o#o#oooooooooooooooooooooo######ooo##oooooooooooooooo####",
    "............########ooooooooooooo#####ooooooooooooooooooooooooooooooooooooo##ooooo###o#########ooooooooooooooo###.",
    "...........####oo####o#ooooooo########oo#o#o#o#ooooooooooooooooooooooooooo##########ooo#######oooooooooooooooo###.",
    "........######ooo##oooooooooo###oooo###oooooooooooooooooooooooooooooooooooo########ooooo#####oooooooooooooooo####.",
    ".......######ooo###o#ooooooo##oo#ooo###o#ooo#ooo#ooooooooooooooooooooooooooo######oooooooooooooooooooooo#oooo####.",
    "......######oooo###oooooooo##oooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".....#####oooooo###o#ooooo###o#ooooooo###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooo###...",
    "....###ooooooooo##ooooooo##oooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...###oooooooooo###o#ooo##oo#ooooooooooo###ooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooooooooo####....",
    "..###oooooooooo###ooooo##oooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".####oooooooooo####o#oo##o#ooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#####......",
    ".###ooooooooooo###oooo##oooooooooooooooooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "####ooooooooooo####o#o#o#oooooooooooooooooooo########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo######........",
    "####ooooooooooo###ooo##ooooooooooooooooooooooooo########ooooooooooooooooooooooooooooooooooooooooo#######..........",
    "###oooooooooooo####o###o#o#oooooooooooooooooooooooo##########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#########...........",
    "###oooooooooooo###ooo#ooooooooooooooooooooooooooooooooo#############ooooooooooooooooooooo############.............",
    "###oooooooooooo####o##oo#ooooooooooooooooooooooooooooooo#o#########################################...............",
    "###ooooooooooooo##oo##oooooooooooooooooooooooooooooooooooo#o##oo################################..................",
    "###ooooooooooooo###o###o#o#ooooooooooooooooooooooooooooo#o#o##oooooooooo##############oooooo####..................",
    "###ooooooooooooo###o##oooooooooooooooooooooooooooooooooooo#o##oooooooooooo##oo#ooooooooooooo######................",
    "####oo#ooooooooo###o##oo#ooo#ooooooooooooooooooooooooooo###o##oooooooooooo###o#ooooooooooooo#########.............",
    "####ooooooooooooo##o##ooooooooooooooooooooooooooooooooooo##o##oooooooooooo##oo#oooooooooooooooooo#####............",
    ".####o#o#o#o#o#o#######o#o#o#ooooooooooooooooooooo#o#o#o###o##oooooooooooo#####ooo#ooooooooooooooooo###...........",
    "..####o#ooo#ooo#o#####oooooooooooooooooooooooooooooooooo##oo#oo#oooooooooo##o##oooooooooooooooooooooo###..........",
    "...###oo#o#o#o#o#o####oo#ooo#ooooooooooooooooooo#ooo#ooo###o#ooooooooooooo#####ooo#ooooooooooooooooooo###.........",
    "...###oooooooooooo####ooooooooooooooooooooooooooooooooo##ooo#ooooooooooooo##o##oooooooooooooooooooooooo###........",
    "..####oo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#ooooooooooooo#####ooo#o#oooooooooooooooooo###........",
    "..####o#ooo#ooo#ooo####oooooooooooooooooooooooooooo##########oo#oooooooooo######ooooooo#oooo#oooo#ooooo###........",
    "..####oo#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#oo##########ooo#ooo#ooo#oooooooooooooo####ooooooo#o#oooo#ooooo###........",
    "...###oooooooooooooooo##ooooooooooo########oooooooooooooooo##ooooooooooooooooooooo##oooooooo##ooo##ooo###.........",
    "...####ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oooooooooooooooooo##oooooooo#oooo#oo###..........",
    "....###oooo#ooo#ooo#ooo##oooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooo###################...........",
    "....####oooooooooooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#oooooooooooooooooooo#################............",
    ".....#####oooooooooo#######oooooooooooooooooooooooooooooooo##oooooooooooooooooooooooo###############..............",
    "......#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#ooo#oooo#ooooo#########....................",
    ".......#################.####ooooooooooooooooooo#oooooooooo#ooooooooooo#oo#oooo#ooooo#######......................",
    ".........############.....####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo##ooo##ooo####..........................",
    "...........#######.........####oooooooooooooooooo#ooooooooooo#ooooooooooooo#oooo#oo###............................",
    "............................#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#######################.............................",
    ".............................####ooooooooooooooooo#oooooooooo#######################..............................",
    "..............................####################################################................................",
    ".................................######################################...........................................",
    "..................................##################################.............................................."
  ] };

  const near = { x: 16, y: -1, rows: [
    ".........##########...........................",
    ".......##############.........................",
    "......################........................",
    ".....#####ooooooo#######......................",
    "....####oooooooooooo#####.....................",
    "...####ooooooooooooooo####....................",
    "..####ooooooooooooooooo####...................",
    "..###ooooooooooooooooooo####..................",
    ".####oooooooooooooooooooo####.................",
    ".####ooooo#o#ooooooooooooo####................",
    ".###ooooooooooooooooooooooo####...............",
    ".###oooo#o#o#ooooooooooooooo####..............",
    "####ooooooooooooooooooooooooo####.............",
    "####oooo#o#o#ooooooooooooooooo###.............",
    "####ooooooooo#ooo#oooooooooooo####............",
    "####oooo#o#o#o#o#o#o#oooooooooo####...........",
    "####ooooooooooo#ooo#oooooooooooo###...........",
    "####oooo#o#o#o#o#o#o#o#ooooooooo####..........",
    "####ooooooooo#ooooooo#ooooooooooo###..........",
    ".###oooo#o#o#o#o#o#ooo#o#ooooooooo###.........",
    ".###ooooooooooo#ooooooo#oooooooooo####........",
    ".####ooo#o#o#o#o#o#o#o#o#oooooooooo###........",
    ".####oooooooooooo#ooooooo#ooooooooo####.......",
    ".####ooo#o#o#o#o#o#o#o#ooo#ooooooooo###.......",
    "..###oooooooooo#ooo#ooooooo#oooooooo####......",
    "..####oo#o#o#o#o#o#o#o#o#o#o#oooooooo###......",
    "..####ooooooooooo#ooo#ooooooo#ooooooo####.....",
    "...###oooo#o#o#o#o#o#o#o#o#o#oooooooo####.....",
    "...####oooooooooooo#ooo#oooooooooooooo###.....",
    "...####ooo#o#o#o#o#o#o#o#o#o#o#ooooooo####....",
    "....###oooooooooooooo#ooo#ooooooooooooo###....",
    "....####oooo#o#o#o#o#o#o#o#ooo#oooooooo###....",
    ".....###ooooooooooo#ooo#ooo#ooooooooooo####...",
    ".....####ooo#o#o#ooo#o#o#o#o#o#o#ooooooo###...",
    "......###oooooooooooo#ooo#ooooooo#oooooo###...",
    "......####oooo#o#ooooo#o#o#o#o#ooooooooo####..",
    ".......###ooooooooooooo#ooo#oooooooooooo####..",
    ".......####ooooo#o#ooo#o#o#o#o#o#o#oooooo###..",
    "........####ooooooooooooo#ooo#ooooooooooo###..",
    ".........###oooo#o#ooooo#o#o#o#ooo#oooooo####.",
    ".........####oooooooooooooo#ooo#ooo#ooooo####.",
    "..........####oooo#ooooooo#o#o#o#o#o#ooooo###.",
    "...........####oooooooooooooo#oooooooooooo###.",
    "............####oooo#o#ooooo#o#o#o#o#ooooo###.",
    ".............###ooooooooooooooo#ooo#oooooo####",
    "..............###ooooo#o#ooooo#o#o#o#ooooo####",
    "..............####ooooooooooooooo#ooo#oooo####",
    "...............#####oooooo#o#ooo#o#o#ooooo####",
    "................#####oooooooooooooo#oooooo####",
    ".................#####oooooooo#o#oooooooooo###",
    "..................######ooooooooooooooooooo###",
    "....................#####oooooooooooooooooo###",
    ".....................######ooooooooooooooo####",
    ".......................######oooooooooooo####.",
    "........................#######ooooooooo####..",
    "..........................#################...",
    "............................##############....",
    "..............................###########.....",
    "................................#######......."
  ] };

  const nose = { x: 76, y: 67, rows: [
    "..##########..",
    ".############.",
    "##o#o#o#o#o###",
    ".##o#o#o#o####",
    "..##o#o#o####.",
    "...####o####..",
    "....##o####...",
    ".....#####....",
    "......###.....",
    ".......#......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 20, 1, 1);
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
    const t=frame%68,a=pulse(t,6,12,14,24),b=pulse(t,24,29,32,44);
    rotate(far,75,51,.33*b);
    paint(bun);
    rotate(near,50,47,-.37*a+.1*b);
    paint(nose,0,t%17===2||t%17===5?-2:0);
    return canvas;
  };
})();
return rabbit_plain_mono;
},
function(){
const horse_mono = (() => {
  // 馬　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 0, y: 44, rows: [
    ".....................########..........",
    "...................#############.......",
    "..................################.....",
    "................###################....",
    "...............##############o#o####...",
    "..............##########o#ooo########..",
    ".............########o#o#o###########..",
    ".............#######ooo#o#############.",
    "............#######o###o##############.",
    "...........#######ooo#o#####o#########.",
    "...........######o#o#o#o###o##########.",
    "..........#######oo#o#o##oo############",
    "..........#########o#####o#############",
    "..........######o#o#o#o#o#############.",
    ".........######o#o#o#o#o#############..",
    ".........######oo#o#o###############...",
    ".........######o###o###############....",
    "........######o#o#o#o#o##########......",
    "........#######o#o#o############.......",
    "........######o#o#o#ooo########........",
    "........#######o###o#o#########........",
    ".......#######o#o#o############........",
    ".......######o#o#o#o#o########.........",
    ".......######oo#o#o##o########.........",
    ".......######o#o###o#o#######..........",
    ".......#######o#o#o##########..........",
    ".......######o#o#o###########..........",
    "......#######oo#o#o#o########..........",
    "......#######o#o############...........",
    "......########o#o###o#######...........",
    "......#######o#o#o##########...........",
    "......######o#o#o###o#######...........",
    "......#########o###o#######............",
    "......######o#o#o##########............",
    ".....########o#o###o#######............",
    ".....######oo#o############............",
    ".....######o#######o######.............",
    ".....######oo#o###o#######.............",
    "....#######o#o############.............",
    "....######o#o#####o#######.............",
    "....#######o#####o#######..............",
    "....########o############..............",
    "...######o#o#####o#######..............",
    "...#####o#o#####o#######...............",
    "...############o########...............",
    "..#####################................",
    "..#####################................",
    ".#####################.................",
    ".#####################.................",
    "#####################..................",
    ".###################...................",
    "..####..###########....................",
    "...##...##########.....................",
    ".......##########......................",
    ".......#########.......................",
    "........#######........................",
    ".........####..........................",
    "..........##..........................."
  ] };

  const body = { x: 14, y: 12, rows: [
    ".................................................###########............................",
    "...............................................###############..........................",
    ".............................................###################........................",
    "............................................#####################.......................",
    "..........................................########################......................",
    ".........................................##########################.....................",
    "........................................############################....................",
    ".......................................###############oo##o#o##############.............",
    "......................................#############o#o######################............",
    ".....................................#############o###o######################...........",
    "....................................#############o###o#####o#######o#o#o#o####..........",
    "...................................#############o#########o#######o#o#o#o#o####.........",
    "..................................#############o#####o###o#######o#o#o#o#o#o###.........",
    ".................................#############o#####o###########o#o#o#o#o#o#o###........",
    ".................................##################o#####o#####o#o#o#o#o#o#o#####.......",
    "..................................############o####o####o#######o#o#o#o#o#o#o#####......",
    "...................................##########o#####o###########o#o#o#o#o#o#o#o####......",
    "....................................##############o#####o#####o#o#o#o#o#o#o#o#o####.....",
    "...................................##############o#####o#####o#o#o#o#o#o#o#o#o#####.....",
    "..................................##########o#########o#####o#o#o#o#o#o#o#o#o#o#####....",
    ".................................##########o#####o###########o#o#o#o#o#o#o#o#o#o####....",
    "................................################o#####o#####o#o#o#o#o#o#o#o#o#o#o###....",
    "...............................############o#########o#####o#o#o#o#o#o#o#o#o#o#o#####...",
    "..............................############o####o####o#####o#o#ooo#o#o#o#o#o#o#o#o####...",
    "...............................##########o#####o###o#######o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".....................##########.##############o###o#######o#ooo#ooo#o#o#o#o#o#o#o#####..",
    ".................########################o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..............##########################o###o###########o#ooooooooo#o#o#o#o#o#o#o#o####.",
    ".............##########################o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...........#########o#o#o#o#o#o#######o###o###o#######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o####.",
    "..........#######o#o#o#o#o#o#o#######o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".........#####o#ooooooooooooo#######o###o###o#########o#ooooooooooooo#o#o#o#o#o#o#o#####",
    "........#####ooooooooooooooo#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".......#####oooooooooooooooo########################ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####",
    "......#####ooooooo#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....#####oooooooooooooooo#######################oooooooooooooooooooooo#o#o#o#o#o#o#o###",
    "....#####ooooo#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....####ooooooo#ooo#ooo#oo####################o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###",
    "...####o#ooo#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..####o#ooooooooooooooooooooo##############oooooooooooooooooooooooooooo#o#o#o#o#o#o#o###",
    "..###o#ooooo#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".#####o#ooo#ooo#ooo#ooo##oo#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###",
    ".####o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####",
    ".###o#oooooooooooooooooo###oooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###",
    ".####o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####",
    "####o#o#ooo#o#o#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o####",
    "####o#ooooooo#o#o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o####",
    "####o#o#ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o#o#o#o#o###.",
    ".#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o#o#o#o#o#o###.",
    "..####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o####.",
    "..###o#o#o#o###o###o###o#######o###o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o###.",
    "..####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o####.",
    "...####o#o###o###o###o#######o###o###o###o###o###o###o###o###o#######o###o###o#o#o#####.",
    "...#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####.",
    "....###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o#o#####.",
    "....####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####.",
    ".....####o#o#o###o###o#####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.",
    ".....#####o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o####.",
    "......#####o###o###o###########o#o#o###o###o###o###o###o###o#o#o#o#####o###o#o#o#o#####.",
    "......####o#o#o#o#o#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#ooo#o#o####.",
    ".......####o#o###o#####o#############o#o#o#o#o###o###o#o#o#o#########o###o###o###o####..",
    "........####o#o#o#o###o#####o#o###########o#o#o#o#o#o#o###############o#o#o#o#o#o#o###..",
    ".........######o#####o#########o#####################################o#o###o###o#o####..",
    ".........###o#o#o#o#o#########o#o#o#o#o#####################o###.#####o#o#o#o#o#o#o###..",
    ".........####o###o#o#####.#############################o########.####o###o###o###o####..",
    "........####o#o#o#o#o###..####o#o#o#o#o####....###o#o#o#o#o#####..####o#o#o#o#o#o#o###..",
    "........#######o#o#o####..#####o###o#######....####o###o###o####..###o#o###o###o#o####..",
    "........####o#o#o#o####...####o#o#o#o#o####....###o#o#ooo#o#####..####o#o#ooo#o#o#####..",
    "........###o#o###o#####...#################....########o########..###o###o#o#o###o####..",
    "........####o#o#o######...####o#o#o#o#o####....###o#o#o#o#o#####..####o#o#ooo#o#######..",
    ".......####o###o#######...#####o###o#######....####o###o###o####..###o#####o##########..",
    ".......#####o#o##o#####...####o#ooo#o#o####....###o#o#ooo#o#####..########o#o##o######..",
    ".......##oo##o##oo#####...#######o#########....#################..###o#oo#####oo######..",
    ".......##ooo###ooo#####...####o#ooo#o#o####....###o#o#o#o#o#####..#####ooo###ooo######..",
    ".......##ooooooooo#####...#####o#o#o#######....####o###o###o####..#####ooooooooo#####...",
    ".......##ooooooooo#####...####o#ooo#o#o###.....###o#o#o#o#o####...#####ooooooooo#####...",
    "......###ooooooooo#####..########o########....#################...#####ooooooooo#####...",
    "......###ooooooooo#####..#####o#ooo#o#o###....####o#o#o#o#o####...#####ooooooooo#####...",
    "......###ooooooooo#####..######o#o#o######....#####o###o###o###...#####ooooooooo#####...",
    "......###ooooooooo#####..#####o#ooo#o#o###....####o#o#o#o#o####...#####ooooooooo#####...",
    "......###ooooooooo#####..#################....#################...#####ooooooooo#####...",
    ".....####ooooooooo#####..#################....#################....####ooooooooo####....",
    ".....####ooooooooo#####..#################....#################....####ooooooooo###.....",
    ".....####ooooooooo#####..#################....#################....####ooooooooo###.....",
    ".....####ooooo#########..########o########....#######o#########....####ooooo#######.....",
    "......#################..#####ooooo#o#####....#####oooooo######....################.....",
    "......#################..######o###o#######...#####o###o########...################.....",
    "......#################..#####o#o#o#o#o####...######o#o#o#o#####...#################....",
    ".....########o########..###################..###################...######o###o######....",
    ".....#####ooooo#o#####..####################.####################..#####ooooo#o#####....",
    ".....######o###o#######.####################.####################..########o###o#####...",
    ".....#####o#o#o#o#o####.####################.####################..#####o#o#o#o#o####...",
    "....###################..##################...##################..###################...",
    "....####################.#################....#################...####################..",
    "....####################..###############......###############....####################..",
    "....####################...#############........#############.....####################..",
    ".....##################............................................##################...",
    ".....#################.............................................#################....",
    "......###############...............................................###############.....",
    ".......#############.................................................#############......"
  ] };

  const head = { x: 65, y: 0, rows: [
    ".........................................#..................",
    "........................................###.................",
    "...##..................................#####................",
    "..####................................#######...............",
    ".######..............................#########..............",
    "########.............................####o#####.............",
    "####o#####...........................###o#o####.............",
    ".####o#####.........................#####o#o####............",
    ".###o#o######.......................####o#o#o###............",
    ".####o#o######.....................####o#o#o####............",
    ".#####o#o######....................###o#o#o#o####...........",
    "..###o#o#o######...##########.....#####o#o#o#####...........",
    "..####o#o#o#o##################...####o###o#o####...........",
    "..#####o#o#o#o#######################o#o#o#o#####...........",
    "..####ooo#o#o#o#####################o#o###o#o####...........",
    "...####ooo#o#########################o###o#o#####...........",
    "...###o#o#o#########################o#####o#o####...........",
    "...####oooo#######oo#ooo#ooo#o#######o###o#o####............",
    "...#####o#######o#############o###########o#o###............",
    "....###o#####ooo#########################o#o####............",
    "....########o#############################o#####............",
    "....#######o###########################o#o#o####............",
    "....####################################o#o####.............",
    ".....################o###################o#####.............",
    "....##################o#o#######oooo####o#o####.............",
    "....#####################o#######ooo#o#o#o####..............",
    "...#######o################o#####oooo#o#o#####..............",
    "...######o#o#######o########oo##oooooo#o#o####..............",
    "....######o#############o##oooooooooo#o#o####...............",
    ".....####o#####o#########ooooooooooooo#o#####...............",
    ".....###o#o###o###########o#ooooooooo#o#o#####..............",
    "....#####o#o#o#############ooooooooooo#o#o####..............",
    "...#####o#o#o#o#####ooo###o#ooooooooooo#o#o####.............",
    "...####o#o#o#oo#####ooo###oo#ooooooooo#o#o#o####............",
    "...###o#o#o#o#o#####ooo###o#o#ooooooooo#o#o#o####...........",
    "..#####o#o#ooo#############ooooooooooo#o#o#o#o###...........",
    "..####o#o#o#o#o###########o#o#ooooooooo#o#o#o#####..........",
    "..###o#o#ooo#oo###########oo#ooooooooooo#o#o#o#####.........",
    ".#####o#o#o#o#o###########o#o#ooooooooooo#o#o#o####.........",
    ".####o#o#o#ooo#############ooo#ooooooooooo#o#o#o####........",
    ".###o#o#o#o#o#o###########o#o#o#ooooooooooo#o#o#o####.......",
    ".####o#o#ooo#ooo##ooo####o#o#o#ooooooooooo#o#o#o#o####......",
    ".###o#o#o#o#o#o#o#######o#o#o#o#ooooooooooo#o#o#o#####......",
    ".####o#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooooooo#o#o#o#####.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o####.....",
    ".####o#o#ooooooooo#o#o#o#o#o#o#o#ooooooooooooo#o#o#o####....",
    ".#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..###o#o#ooooooooo#o#o#o#o#o#o#ooooooooooooooooooooo#o####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooo#oooo#####.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####.",
    "....#####o#o#o#o#o#o#o#o#o#oooooooooooooooooooo#####oo#o###.",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "......#####o#o#o#o#o#o#o#o#oooooooooooooooooooo#####oo#o####",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###",
    "........#######o#o#o#o#o#o#oooooo#ooooooooooooooo#oooo#o####",
    "..........########o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###",
    "...........########o#o#o#o#oooooo####ooooooooooooooooo#o####",
    "..............########o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####",
    "................#########o#o#o#oooo###############oooo#o###.",
    "..................########o#o#o#o#o#o###############o#o####.",
    "....................#########o#o#ooooooo##########oo#o####..",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".........................########o#o#ooooooooooo#o#o####....",
    "...........................#######o#o#o#o#o#o#o#o######.....",
    ".............................########o#o#o#o#o########......",
    "...............................######################.......",
    ".................................##################.........",
    "...................................##############...........",
    "......................................#######..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 25, 1, 1);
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
    const t=frame%72,swish=pulse(t,7,16,24,36),dip=pulse(t,32,45,49,65);
    paint(tail,0,0,(x,y,c)=>{
      const wave=.17*(y-48)*sin(t*PI/8+(y-tail.y)*.042)-4;
      dot(x+R(wave*swish),y,c);
    });
    paint(body);
    rotate(head,78,37,dip*.29,0,R(dip*4));
    return canvas;
  };
})();
return horse_mono;
},
function(){
const cow_mono = (() => {
  // 牛　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -4, y: 44, rows: [
    ".........................##########.......",
    ".......................##############.....",
    ".....................##################...",
    "....................#####oooooooooo#####..",
    "...................####o#o#o#o#o#o#o#####.",
    "..................####oooooooooooooooo###.",
    ".................####o#ooo#ooo#ooo#ooo####",
    "................####oooooooooooooooooo###.",
    "...............####o#o#o###########o#####.",
    "...............###oooooo################..",
    "..............###o#ooo#################...",
    "..............###ooooo####.........##.....",
    "..............###o#o#o###.................",
    ".............###oooooo###.................",
    ".............###oo#oo###..................",
    ".............###ooooo###..................",
    "............###o#o#o###...................",
    "............###ooooo###...................",
    "............###ooo#o###...................",
    "............###ooooo###...................",
    "............###o#o#o###...................",
    "...........###ooooo###....................",
    "...........####ooo####....................",
    "...........###ooooo###....................",
    "...........####o#o####....................",
    "...........###ooooo###....................",
    "...........####ooo####....................",
    "..........###oooooo###....................",
    "..........###o#o#o###.....................",
    "..........###ooooo###.....................",
    "..........###o#ooo###.....................",
    "..........#####ooo###.....................",
    "..........#######o###.....................",
    ".........########o###.....................",
    ".........###########......................",
    "........############......................",
    ".......#############......................",
    ".......#############......................",
    "......##############......................",
    ".....#########o######.....................",
    ".....########o#######.....................",
    ".....################.....................",
    "....#########o########....................",
    "....#########o########....................",
    "....##################....................",
    "....########o#########....................",
    "...###################....................",
    "...########o##########....................",
    "...########o##########....................",
    "...##################.....................",
    "...##################.....................",
    "...#################......................",
    "..#################.......................",
    "..################........................",
    ".################.........................",
    ".###############..........................",
    "###############...........................",
    ".############.............................",
    "..#########...............................",
    "...####..................................."
  ] };

  const cow = { x: 11, y: 2, rows: [
    "........................................##.........................................................##...............",
    ".......................................####.......................................................####..............",
    "......................................######.....................................................######.............",
    ".....................................########...................................................########............",
    "....................................####o####...................................................####o####...........",
    "...................................####ooo###...................................................###ooo####..........",
    "..................................####o#o####...................................................####o#o####.........",
    "..................................###ooooo###...................................................###ooooo###.........",
    ".................................#####o#o####...................................................####o#o#####........",
    ".................................###oooooo####.................................................####oooooo###........",
    "................................####o#o#o#####.................................................#####o#o#o####.......",
    "................................####oooooo####.................................................####oooooo####.......",
    "................................####o#o#o#o###.......................##........................###o#o#o#o####.......",
    "................................###oooooooo####................#################..............####oooooooo###.......",
    "................................####o#o#o#o####............##########################.........####o#o#o#o####.......",
    "................................###ooooooooo####........################################.....####ooooooooo###.......",
    "................................####ooo#o#o#o###......#################o##################...###o#o#o#ooo####.......",
    "................................###oooooooooo#####..#########ooo###############oooo#############oooooooooo###.......",
    "............................########o#ooo#o#o#############oooo################oooooooo##########o#o#ooo#o########...",
    "...........................###########ooooooooo########oooo#######o######o####ooooooooooo#####ooooooooo###########..",
    "..........................##################o#o#o####oooo########ooo##oooo###oooooooooooooo#####o##################.",
    ".........................#####################oo####ooo##########oooooooooo#oooooooooooooooo########################",
    ".........................#########################ooo#############oooooooooooooooooooooooooooo######################",
    ".........................########################ooo##############ooooooooooooooooooooooooooooo#####################",
    ".........................#######################oo#################ooooooooooooooooooooooooooooo####################",
    ".........................######################oo##################oooooooooooooooooooooooooooooo###################",
    "..........................######o##############oo####################ooooooooooooooooooooooooooooo##########o######.",
    "..........................######oo############oo######################ooooooooooooooooooooooooooooo######o#oo######.",
    "..........................########o#o########oo########################oooooooooooooooo#######ooooo#####o#o########.",
    "..........................########ooooo######oo########################ooooooooooooooo##ooooo##ooooo##ooooo########.",
    "...........................#######o#o#o#o###oo##########################ooooooooooooo##ooooooooooooo####o#o#######..",
    "...........................########ooo#oo###oo###############o##########oooooooooooooooooooo#oooooooo###oo########..",
    "...........................#########o#o#o##oo#############oooo#oo########ooooooooooooooooo#####oooooo###o#########..",
    "......................###############oooo##oo###########ooo#######o######oooooooooooooooo#######oooooo###########...",
    "...................########################oo##########ooo#########o#####ooooooooooooooo#########ooooo##########....",
    "................###########################oo##########ooo#########o#####ooooooooooooooo####ooo##ooooo##########....",
    "...............##########oooooo###########oo##########ooo#####ooo###o####ooooooooooooooo####ooo##ooooo#########.....",
    ".............#######oooooooooooo##########oo##########ooo#####ooo###o####ooooooooooooooo####ooo##oooooo#######......",
    "............######ooooooooooooooo#########oo##########ooo#####ooo###o###ooooooooooooooo###########ooooo######.......",
    "...........#####oooo########oooooo########oo#########ooo#############o##oooooooooooooooo#########oooooo#####........",
    "..........####ooo###########oooooooo######oo##########ooo###########o###oooooooooooooooo#########oooooo####.........",
    ".........####ooo############ooooooooooo###oo##########ooo###########o##ooooooooooooooooo#########oooooo####.........",
    "........####oo##############ooooooooooo###oo##########ooo###########o##ooooooooooooooooo#########oooooo####.........",
    ".......####oo##########oo###ooooooooooo###oo###########ooo#########o###oooooooooooooooooo#ooo###ooooooo####.........",
    "......####oo########o#o#o###ooooooooooo##ooo###########ooo##ooo####o##oooooooooooooooooooo#####oooooooo####.........",
    "......###oo#######oo#ooo####ooooooooooo###o#############ooo#######o###oooooooooooooooooooooo#oooooooooo####.........",
    ".....####oo#######o#o########oooooooooo###oo##############oooo#oo####oooooooooooooooooooooooooooooooooo####.........",
    "....####oo######oo#oo########oooooooooo###ooo################o######ooooooooooooooooooooooooooooooooooo####.........",
    "....###oo#######o#o##########oooooooooo###ooo######################oooooooooooooooooooooooooooooooooooo####.........",
    "...####oo#####oo#o###########oooooooooo###oooo###################oooooooooooooooooooooooooooooooooooooo###..........",
    "...###oo######o###############oooooooooo##oooo##################ooooooooooooooooooooooooooooooooooooooo###..........",
    "..####oo######################oooooooooo##ooooo###############ooooooooooooooooooooooooooooooooooooooooo###..........",
    "..####o#######################oooooooooo###ooooo############oooooooooooooooooooooooooooooooooooooooooo####..........",
    "..###oo########################ooooooooo###ooooo##########oooooooooooooooooooooooooooooooooooooooooooo###...........",
    ".####oo########################oooooooooo##oooooo#######oooooooooooooooooooooooooooooooooooooooooooooo###...........",
    ".####o#########################oooooooooo###ooooo#####ooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    ".###oo#########################ooooooooooo##oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooo###............",
    ".###oo########################oooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "####o#########################ooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooo###.............",
    "####o#########################oooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "####o########################ooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    "####o#######################ooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "###########################ooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooo###................",
    "####o####################oooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooo####.................",
    "####o####################ooooooooooooooooooooooo#####ooooooooooooooooooooooooooooooooooooooooo####..................",
    "####o####################ooooooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooo####...................",
    "####o####################oooooooooooooooooooo##oooo#######ooooooooooooooooooooooooooooooooo#####....................",
    "####o###################ooooooooooooooooo##########oo##########ooooooooooooooooooooooooo#######.....................",
    "####o###################ooooooooooooooo##############ooo#############ooooooooooooooo##########......................",
    "####oo##################oooooooooooooo################ooooo#################################........................",
    "####oo##################ooooooooooooo##################ooooooooooo########################..........................",
    "####oo#####o############ooooooooooooo##################ooooooooooooooooo###################.........................",
    ".###oo######o#o#########oooooooooooo####################oooooooooooooooo########o#o#o#o#####........................",
    ".###oo########oo########oooooooooooo####################oooooooooooooooo###.###o#ooo#ooo####........................",
    ".###oo##########o#######ooooooo#o#o#####################ooooooooooooooo####.####o#o#o#o#o###........................",
    ".####o###########o######oooooo#ooo#oo####################oooooooooooooo####.###ooo#ooo#oo###........................",
    ".####oo###########o####oooo#o#o#o#o#o#o##################oooooooooooooo####.####o#o#o#o#o###........................",
    ".####oo############o###oooooooooooooooooo#################ooooooooooooo####.###o#ooo#ooo####........................",
    "..###oo################oo#o#o#o#o#o#o#o#o#o###############ooooooooooooo###..####o#o#o#o#o###........................",
    "..###oo#############o##ooo#ooo#ooo#ooo#ooo#o##############ooooooooooooo###..###ooo#ooo#oo###........................",
    "..####o#############o#o#o#o#o#o#o#o#o#o#o#o#o##############oooooooooooo###..####o#o#o#o#o###........................",
    "..####o#############ooooooooooooooooooooooooooo############ooooooooooo####..###o#ooo#ooo####........................",
    "..####o###############oooooooooooo##########################oooooooooo####..####o#o#o#o#o###........................",
    "..####oo############oo######################################oooooooooo####..###ooo#ooo#oo###........................",
    "..####oo###########oo#######################################oooooooooo####..####o#o#o#o#o###........................",
    "..####oo##########ooo################ooo#ooo#ooo#o#########ooooooooooo###...###o#ooo#ooo####........................",
    "..####oo########ooooo#####o#o#o#o#o#o#o###o#o#o#o#########oooooooooooo###...####o#o#o#o#o###........................",
    "..####oo######ooooooo####o#ooo##oo#ooo#####ooo#ooo#######oooooooooooo####...###ooo#ooo#oo###........................",
    "..####oo####ooooooooo#####o#o#####o#o###o###o#o#o#######ooooooooooooo####...####o#o#o#o#o###........................",
    "..####ooooooooooooooo######o###o##oo#o#o#o#o#ooo#######oooooooooooooo####...###o#ooo#ooo####........................",
    "...###ooooooooooooooo#########o#o#o#o###o###o###########ooooooooooooo####...####o#o#o#o#o###........................",
    "...###ooooooooooooooo##########o###ooo#o#o#o############ooooooooooooo###....###ooo#ooo#oo###........................",
    "...###ooooooooooooooo####..###o#o#####o#o#o#####..######ooooooooooooo###....####o#o#o#o#o###........................",
    "...###ooooooooooooooo####...###o#######o#o#####...######ooooooooooooo###....###o#ooo#ooo####........................",
    "...###ooooooooooooooo####...##o#o#o#o###o###......######oooooooooooo####....####o#o#o#o#o###........................",
    "...###ooooooooooooooo####...###o###ooo#o#o##......######oooooooooooo####....###ooo#ooo#oo###........................",
    "...###ooooooooooooooo####...############o###......######oooooooooooo####....################........................",
    "...###ooooooooooooooo####...################......######oooooooooooo####....################........................",
    "...######################...################.......####################.....################........................",
    "...######################...#####o#o#o#o#####......####################.....#####o#o#o#o#####.......................",
    "...######################...####o#o#o#o#o####......####################.....####o#o#o#o#o####.......................",
    "...######ooo#ooo#ooo#####...#####ooo#ooo#####......######ooo#ooo#ooo####....#####ooo#ooo#####.......................",
    "...#####o#o#o#o#o#o#o###...##################......#####o#o#o#o#o#o#o###...##################.......................",
    "...######o#o#o#o#o#o####...###################.....######o#o#o#o#o#o####...###################......................",
    "..######################...###################....######################...###################......................",
    "..#######################..##########o########....#######################..##########o########......................",
    "..############o##########..###########o#######....############o##########..###########o#######......................",
    "..#######################..##################.....#######################..##################.......................",
    "..############o##########...##########o#####......############o##########...##########o#####........................",
    "..#############o########....###############.......#############o########....###############.........................",
    "...####################......#############.........####################......#############..........................",
    "...###################........###########..........###################........###########...........................",
    "....#################...............................#################...............................................",
    ".....###############.................................###############................................................"
  ] };

  const jaw = { x: 55, y: 44, rows: [
    "......................###############################.............",
    ".............###########################################..........",
    ".........#################################################........",
    "........##########################oo#ooo#ooo#ooo#o#########.......",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    ".....######ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####.....",
    "....######o#o#ooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####....",
    "...####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo####...",
    "..####o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..###o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####.",
    ".#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.",
    ".####ooooooooooooooo#ooooooooooooooooooooooooooo#ooooooo#ooo#o####",
    "####o#ooooooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#####",
    "####oo#ooooooooo#########ooooooooooooooooooo#########ooooo#ooo####",
    "####o#o#ooo#ooo##########oo#ooo#ooo#ooo#ooo##########oo#o#o#o#o###",
    "###o#oooooooooo###########ooooooooooooooooo###########oooooo#oo###",
    "####o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o###########o#o#o#o#o###",
    "###ooo#ooooooooo#oo######ooooooooooooooooooo#oo######ooooo#ooo####",
    "####o#o#ooo#ooo#o#o#####ooo#ooo#ooo#ooo#ooo#o#o#####ooo#o#o#o#####",
    "#####ooo#ooooooooooo#ooooooooooooooooooooooooooo#ooooooo#ooo#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###.",
    "####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####.",
    ".####ooo#ooo#ooo#oooooooooooooooooooooooooooo#oo#ooo#ooo#ooo#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###..",
    "..###o#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#o#######ooo#ooo#ooo#o####..",
    "..####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#########o#o#o#o#o#o#o#####..",
    "...####o#ooo#ooo#ooo#ooo###################o#ooo#ooo#ooo#oo####...",
    "....####o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o###....",
    "....####oo#ooo#ooo#ooo#ooo#o#########o#ooo#ooo#ooo#ooo#ooo####....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "......#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####......",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "........#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####........",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "...........###########oo#ooo#ooo#ooo#ooo#ooo#ooo#######...........",
    ".............#################o#o#o#o#o#o#o###########............",
    "................####################################..............",
    "...................###############################................",
    ".........................######################...................",
    "....................................####.........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 28, 1, 1);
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%68,wave=pulse(t,32,42,49,64),chew=t<42?sin(t*PI/7):0;
    rotate(tail,22,49,.2*wave);
    paint(cow);
    paint(jaw,R(2*chew),R(2*(1-abs(chew))));
    return canvas;
  };
})();
return cow_mono;
},
function(){
const pig_mono = (() => {
  // 豚　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const curl = { x: -5, y: 22, rows: [
    "......#...................................",
    "....#####.................................",
    "...#######................................",
    "..#########...............................",
    "..####o####......#######..................",
    ".###ooooo###...###########................",
    ".###o#o#o###.###############..............",
    "###ooo#o###.#####o#ooo#o######............",
    "####o#o#########o#o#o#o#o######...........",
    "###ooooo######oooooooooooooo####..........",
    "####o#o#######o#o#o#o#o#o#o#o###..........",
    "###ooo#o####oo#ooooooo#ooo#ooo###.........",
    "####o#o#####o#o#ooo#####o#o#o####.........",
    "###ooooo###ooooo#o########ooooo###........",
    "####o#o#####o#o#o#########o#o#o###........",
    "###ooo#o###ooo#oo##.....###ooo#o###.......",
    "####o#o###o#o#oo##......####o#o####.......",
    "###ooooo##oooooo##......###ooooo###.......",
    "####o#ooo#o#o#oo##......####o#o####.......",
    ".###oo#oo##ooo#o##.....####ooo#o###.......",
    ".###o#o#ooo#o#oo##.....###o#o#o###........",
    ".###oooooooooooo###...####ooooo###........",
    "..####o#ooo#o#oo##########o#o#o###........",
    "..#####ooooooo#oo#######oo#ooo###.........",
    "...#####o#ooo#o#o#######o#o#o####.........",
    "....####oooooooooooooooooooo####..........",
    ".....#####o#ooo#ooo#ooooo#o####...........",
    "......#####ooooooooooo#ooo####............",
    ".......#####o#o#ooo#o#o#o####.............",
    "........#####oooooooooo#####..............",
    ".........#####o#o#oo#######...............",
    "...........####ooo#oo####.................",
    "............####o#o#o###..................",
    "............####oooooo###.................",
    ".............###o#o#o#o####...............",
    "..............###o#ooooo####..............",
    "..............####o#o#o#o######...........",
    "...............####oooooooo##########.....",
    "................####o#o#o#ooo##########...",
    ".................####o#ooo#oooo#########..",
    "..................######o#o#o#ooooo#o####.",
    "...................#####oooooooooooooo###.",
    ".....................#####o#o#o#o#o#o#o###",
    "......................######oo#ooo#ooo###.",
    "........................########o#o#o####.",
    "..........................##############..",
    "............................###########...",
    "...............................######....."
  ] };

  const pig = { x: 10, y: 7, rows: [
    ".................................................................................................##..........",
    "................................................................................................####.........",
    "................................######.........................................................######........",
    "...............................###########....................................................########.......",
    "..............................###############...............................................######o####......",
    ".............................##################...........................................#######o#o####.....",
    ".............................####oo#ooo##########........................................#####o#ooo#####.....",
    ".............................####o#o#o#o#o########......................................#####o#o#o#o####.....",
    ".............................####ooooooooooooo#####....................................#####o#ooo#ooo####....",
    ".............................####o#o#o#o#o#o#o#o#####................................######o#o#o#o#o#####....",
    ".............................####oo#ooo#ooo#ooo#o#####..............................#####oo#ooo#ooo#oo###....",
    ".............................####o#o#o#ooo#o#o#o#o#####.........#############.....#####o#o#o#o#o#o#o#o###....",
    ".............................####oooooo#oooooooooooo####....##########################ooo#ooo#o#o#ooo####....",
    ".............................####o#o#o#o#o#ooo#o#o#o#####.###########################o#o#o#o#o###o#o#o####...",
    "..............................###oo#ooo#o#o#ooo#ooo#oo##############ooooo###############ooo#o#o#ooo#oo####...",
    "..............................###o#o#o#o#o#o#ooo#o#o#o########oo#ooo#ooo#ooo#o###########o#o###o#o#o#o####...",
    "..............................###oooooo#o#o#o#ooooooooo####oooooooooooooooooooooooooo#######o#o#o#ooo#####...",
    "..............................#####o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###....",
    "..............................####o#ooo#o#o#o#o#ooo#ooo####oooooooooooooooooooooooooooooooo#####ooo#oo###....",
    "...............................####o#o#o#o#o#o#o#ooo#o#o#####ooo#ooo#ooooooooooooooo#ooo#ooo#####o#o#o###....",
    "...............................###ooooooo#o#o#o#ooooooooo###oooooooooooooooooooooooooooooooooo####ooo####....",
    "...............................####o#o#o#o#o#o#o#o#ooo#o#o###o#ooooooooooooooooooooooooo#o#o#o#o###o#####....",
    "...............................#####ooo#o#o#o#o#ooo#ooo#oo###oooooooooooooooooooooooooooooooooooo###o###.....",
    "................................###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooo#ooo#o######.....",
    "................................####ooooo#o#o#o#o#oooooooo###oooooooooooooooooooooooooooooooo#ooooo#####.....",
    "................................#####o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o#o#o#o#o#######o#o####.....",
    "...........................##########oo#o#o#o#o#o#o#ooo#ooo##oooooooooooooooooooooooooooooo#####ooooo###.....",
    "........................#############o#o#o#o#o#o#o#o#ooo#o###ooooooooooooooo#ooo#ooo#ooo#o###ooo#ooo#####....",
    "......................################ooo#o#o#o#o#ooooooooo##ooooooooooooooooooooooooooooo###ooo#ooooo###....",
    "....................###########o#o#o###o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o#o#o#o###ooo#o#o#o####...",
    "..................########oooooooooo####ooo#o#o#o#o#ooo#oo###oooooooooooooooooooooooooooo#########ooooo####..",
    ".................######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o####ooo#oooooooo#ooo#ooo#ooo#ooo#o#######ooo#oo####..",
    "...............######ooooooooooooooooo###oooo#o#oooooooo###oo#####oooooooooooooooooooooooo#######ooooooo###..",
    "..............#####o#o#o#o#o#ooooooooo###o#o#o#o#o#o#o####oo#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o####.",
    ".............#####ooooooooooooooooooooo###o#ooo#ooo#oo###oo#########oooooooooooooooooooooooooo##oooooooo####.",
    "............#####o#o#o#o#ooooooooooooooo###o#o#o#o#o#o###oo####ooo###ooo#ooo#ooo#ooo#ooo#oo######ooo#ooo####.",
    "...........####ooooooooooooooooooooooooo####ooooooooo###ooo####ooo##ooooooooooooooooooooooooo#ooooooooooo###.",
    "..........#####o#o#o#ooooooooooooooooooo#####o#o#o#o###oooo####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".........####ooooooooooooooooooooooooooo########ooo###oooo###########oooooooooooooooooooooooooooooooooooo####",
    ".........####o#o#o#ooooooooooooooooooooo##oo#####o###oooooo##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "........####oooooooooooooooooooooooooooo##oooo######ooooooo#########oooooooooooooooooooooooooooooooooooooo###",
    ".......####o#o#o#ooooooooooooooooooooooo###o#o#####ooooo#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "......####oooooooooooooooooooooooooooooo##oooooo##ooooooooo#########oooooooooooooooooooooooooooooooooooooo###",
    "......###o#o#o#ooooooooooooooooooooooooo##oo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    ".....####ooooooooooooooooooooooooooooooo##ooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooo###",
    "....#####o#o#ooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "....####oooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "...####o#o#ooooooooooooooooooooooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "...####oooooooooooooooooooooooooooooooooo##oooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooo###",
    "...####o#o#ooooooooooooooooooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..####ooooooooooooooooooooooooooooooooooo##oooooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooo###",
    "..#####o#ooooooooooooooooooooooooo#o#o#o#####ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "..###oooooooooooooooooooooooooooooooooooo###ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#ooooooooooooooooooooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooooooooooooooooooooooooooo##ooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo###.",
    ".####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###oooooooooooooooooooooooooooooooooooooo##ooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####oooooooooooooooooooooooooooooooooooooo###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###..",
    "####oooooooooooooooooooooooooooooooooooooo###oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "###oooooooooooooooooooooooooooooooooooooooo##oo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###....",
    "###oooooooooooooooooooooooooooooooooooooooo###ooo#ooo#oooooooooooooo####ooooooooooooooooooooooooooooo####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "###oooooooooooooooooooooooooooooooooooooooooo##oooo#ooo#oooooooooooooo########ooo####oooooooooooooo####......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#ooo#oo###############oo#ooo#ooo#o####.......",
    "###ooooooooooooooooooooooooooooooooooooooooooo###oooo#ooo#ooo#ooooooooooo############oooooooooooo####........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######.........",
    "####oooooooooooooooooooooooooooooooooooooooooooo####ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#oooooo#####..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######...........",
    "####o#oooooooooooooooooo##oooooooooooooooooooooooo######ooooo#ooo#ooo#ooo#ooo#ooo#ooooooo########............",
    "#######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............",
    ".###o##ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o###oo########ooooooooooooooooooooo##########................",
    ".######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#############ooo#ooo###############..................",
    ".###o##ooooooooooooooooo##ooo#ooo#ooo#ooo#ooo#ooo###oooooooo#############################....................",
    ".######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#################o###o###....................",
    ".######ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo#ooooooooooo###o####....................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o###o#o###....................",
    "..#####ooooooooooooooooo#oooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooo#oooooooo####ooo####....................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#####o#o#o###....................",
    "..#####ooooooooooooooooo#oooooooooooooooo#o#o#o#o###ooooooooooooooooo#ooooo#####o#o#o####....................",
    "...####o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#######o#o#o#o###....................",
    "...####oooooooooooooooo################oooooooooooo#oooooooooooooooo########o#ooo#ooo####....................",
    "...####o#o#o#o#o#o#o#o#######################o#o#o###o#o#o#o#o#o#o#o#########o#o#o#o#o###....................",
    "....###oooooooooooooooo#########o#o#################oooooooooooooooo########o#o#o#o#o####....................",
    "....###o#o#o#o#o#o#o#o####..###o#o#o#o#o#############o#o#o#o#o#o#o#o####.####o#o#o#o#o###....................",
    ".....##oooooooooooooooo###..###oo#ooo#ooo###########oooooooooooooooo###..###o#ooo#ooo####....................",
    ".....##o#o#o#o#o#o#o#o###...################....#####o#o#o#o#o#o#o#o##...################....................",
    ".....##oooooooooooooooo##...#################.....##oooooooooooooooo##...#################...................",
    ".....##o#o#o#o#o#o#o#o###...#################.....###o#o#o#o#o#o#o#o##...#################...................",
    ".....##o#################..###o#o#o#o#o#o#o###....##o#################..####o#o#o#o#o#o####..................",
    ".....#####################.###################....#####################.###################..................",
    ".....###o#o#o#o#o#o#o#o###.#####o###o###o#####....####o#o#o#o#o#o#o####.####o###o###o######..................",
    "....##########################################...##########################################..................",
    "....####o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###...###o#o#o#o#ooo#o#o#o#######o#o#o#o#o#o####..................",
    "....############o##########.#################....############o##########.#################...................",
    "....####o#o#o#o#o#o#o#o####.#################....###o#o#o#o#ooo#o#o#o###.#################...................",
    "....###########oo##########..###############.....###########oo##########..###############....................",
    ".....###o#o#o#ooo#o#o#o###.....###########........####o#o#o#o#o#o#o####.....###########......................",
    ".....##########o##########........................##########o##########......................................",
    "......###################..........................###################.......................................",
    "........###############..............................###############........................................."
  ] };

  const nose = { x: 73, y: 43, rows: [
    ".........................#.#.......................",
    ".................###################...............",
    "..............#############o###########............",
    "...........#########o#o#o#o#o#o#o#o#######.........",
    ".........#######ooooooooooooooooooooooo####........",
    "........######ooooooooooooooo#o#o#o#o#o#o####......",
    "......######ooooooooooooooooooooooooooooooo###.....",
    ".....#####o#ooooo###o#o#o#o#o#o#o#o###o#o#o#o##....",
    "....#####ooooooo#####ooooooooooooo#####ooooooo##...",
    "...#####o#ooooo#######o#o#o#o#o#o#######o#o#o#o##..",
    "...#####ooooooo#######ooooooooooo#######ooooooo##..",
    "..######o#o#o###########o#o#o#o###########o#o#o###.",
    ".####o#ooooooo#########ooooooooo#########ooooooo##.",
    ".###o###o#o#o###########o#o#o#o###########o#o#o###.",
    ".#####oooooooo#########ooooooooo#########oooooooo##",
    ".###o###o#o#o###########o#o#o#o###########o#o#o###.",
    "###o#o#ooooooo#########ooooooooo#########ooooooo###",
    ".###o###o#o#o###########o#o#o#o###########o#o#o###.",
    ".####o##ooooooo##o####ooooooooooo#oo####ooooooo###.",
    ".###o#o#o#o#o#o###o###o#o#o#o#o#o###o###o#o#o#o###.",
    ".####o#o#ooooooo#####ooooooooooooo#####ooooooo####.",
    "..####o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o####..",
    "...####o#o##ooooooooooooooooooooooooooooooo#####...",
    "...#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "....#####o#o####ooooooooooooooooooooooo########....",
    ".....#####o#o#o#####o#o#o#o#o#o#o#o#####o#####.....",
    "......#####o#o#o#o#########o#########o#o#####......",
    "........######o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".........########o#o#o#o#o#o#o#o#o########.........",
    "...........#############################...........",
    "..............#######################..............",
    ".................#################.................",
    ".........................#........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 25, 1, 1);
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
    const t=frame%56,sniff=pulse(t,4,7,10,14)+pulse(t,16,20,21,28);
    const curlUp=pulse(t,18,27,37,52);
    rotate(curl,29,60,-.26*curlUp+.08*sin(t*PI/7));
    paint(pig);
    rotate(nose,81,60,-.12*sniff,0,2-R(2*sniff));
    return canvas;
  };
})();
return pig_mono;
},
function(){
const sheep_mono = (() => {
  // 羊　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hooves = { x: 11, y: 67, rows: [
    "..........................#################.........................#################...",
    ".........................###################.......................###################..",
    "........................#####################.....................#####################.",
    ".......................###o#o#o#o#o#o#o#o#####...................###o#o#o#o#o#o#o#o#####",
    ".......................####o#o#o#o#o#o#o#o####...................####o#o#o#o#o#o#o#o####",
    ".......................#####o###o###o###o#####...................#######o###o###o#######",
    "...#################...####o#o#o#o#o#o#o#o####...####################o#o#o#o#o#o#o#o####",
    "..###################..#####o#o#o#o#o#o#o#####..######################o#o#o#o#o#o#o#####",
    ".#####################.####o#o#o#o#o#o#o#o####.######################o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#########o###o###o###o#########o#o#o#o#o#o#o#o#######o###o###o#######",
    "####oo#ooo#ooo#ooo#########o#o#o#o#o#o#o#o#########ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####.",
    "####ooooooooooooooo####.###o#o#o#o#o#o#o#o###.####ooooooooooooooo####o#o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o####.####o###o###o###o####.####o#o#o#o#o#o#o#o#######o###o###o######.",
    "####oo#ooo#ooo#ooo#####.###o#o#o#o#o#o#o#o###.#####ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o####.####o#o#o#o#o#o#o####.####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####.",
    "####ooooooooooooooo####.###o#o#o#o#o#o#o#o###.####ooooooooooooooo####o#o#o#o#o#o#o#o###.",
    ".###o#o#o#o#o#o#o#o###..####o###o###o###o####..###o#o#o#o#o#o#o#o#######o###o###o######.",
    ".###oo#ooo#ooo#ooo####..#####o#o#o#o#o#o#o###..####ooo#ooo#ooo#oo######o#o#o#o#o#o#o###.",
    ".###o#o#o#o#o#o#o#o###..####o#o#o#o#o#o#o####..###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####.",
    ".###ooooooooooooooo###..#####o#o#o#o#o#o#####..###ooooooooooooooo######o#o#o#o#o#o#####.",
    ".###o#o#o#o#o#o#o#o###..####o#o#o###o###o####..###o#o#o#o#o#o#o#o#######o###o###o######.",
    ".###oo#ooo#ooo#ooo####..#####ooo#o#o#o#o#####..####ooo#ooo#ooo#oo######ooo#o#o#o#o#####.",
    ".###o#o#o#o#o#o#o#o###..####o#ooo#o#o#o#o####..###o#o#o#o#o#o#o#o#####o#ooo#o#o#o#o####.",
    ".####oooooooooooooo###..#####o#o#o#o#o#o#####..####oooooooooooooo######o#o#o#o#o#o#####.",
    ".#####o#o#o#o#o#o#####...###o##oo###o###o####..#####o#o#o#o#o#o#########oo##o###o######.",
    ".####o#ooo#ooo#ooo####...####o#o#o#o#o#o#####..####ooo#ooo#ooo#o#######o#o#o#o#o#o#####.",
    ".#####ooo#o#o#o#o#####...###############o###...#####ooo#o#o#o#o###################o###..",
    ".####ooooooooooooo####...###################...####ooooooooooooo######################..",
    ".#####ooo#o#o#o#o#####...###o###o#######o###...#####ooo#o#o#o#o###########o###########..",
    ".####o#ooo#ooo#ooo####...#######o###########...####ooooooo#ooo#o##########o###########..",
    "..####o#o#o#o#o#o#####...###o##o########o###....####o#o#o#o#o#o#######o##o########o###..",
    "..###ooooooooooooo####...######o############....###ooooooooooooo#########o############..",
    "..###################.....##############o###....###################.##################..",
    "..###o###########o###.....##################....###o###########o###.##################..",
    "..#######o###########.....#################.....#######o###########.#################...",
    "..###o###o#######o###......###############......###o###o#######o###..###############....",
    "..######o############......##############.......######o############..##############.....",
    "..######o########o###.......############........######o########o###...############......",
    "...##################........##########..........##################....##########.......",
    "...##################.........########...........##################.....########........",
    "...#################.............................#################......................",
    "....###############...............................###############.......................",
    "....##############................................##############........................",
    ".....############..................................############.........................",
    "......##########....................................##########..........................",
    ".......########......................................########..........................."
  ] };

  const fleece = { x: -3, y: 11, rows: [
    ".......................................................#########.......................................",
    "....................................................###############....................................",
    "......................................####........###################..................................",
    "...................................###########...#####################.................................",
    ".................................##############.#####oooooooooooo###############.......................",
    "...............................####################oooooooooooooooo################....................",
    "..............................######oooooooo######ooooooooooooooooooo################..................",
    ".............................#####oooooooooooo##ooooooooooooooooooooooooooooo##########................",
    "............................####ooooooooooooooooooooooooooooo#######oooooooooooooo######...............",
    "...........................####ooooooooooooooooooooooooooooo##ooooo#oooooooooooooooo#####..............",
    "..........................####ooooooooooooooooooooooooooooo##oooooo#oooooooooooooooooo####.............",
    ".........................####oooooooooooooooooooooooooooooo#ooooooo#ooooooooooooooooooo####............",
    ".....................#######oooooooooooooooooooooooooooooo##ooooooo#oooooooooooooooooooo####...........",
    "..................##########ooooooooooo#######oooooooooooo#oooooooooooo#o#ooooooooooooooo####..........",
    ".................##########ooooooooooo##ooooo#oooooooooooo#ooooooooooooooooooooooooooooooo####.........",
    "...............#########ooooooooooooo##oooooo#oooooooooooo#oooooooooo#o#ooooooooooooooooooo####........",
    "..............######ooooooooooooooooo#ooooooo#ooooooooooooo#oooooooooooooooooooooooooooooooo####.......",
    ".............#####oooooooooooooooooo##ooooooo#ooooooooooooo#o#o#o#o#o#oooooooooooooooooooooo####.......",
    "............####oooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "...........####ooooooooooooooooooooo#oooooooooooo#o#ooooooooo#o#o#o#ooooooooooooooooooooooooo####......",
    "..........####oooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "..........###oooooooooooooooooooooooo#ooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".........####oooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "........####ooooooooooooooooooooooooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".......####ooooooo#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".......####oooooo##ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".......####ooooo##oooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    ".......####ooooo#ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    ".......####oooo##ooooooo#oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    ".......####oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "........###oooo#ooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "........####ooo#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "........####oo###oooo##oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "........####o##o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".......####oo#ooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..###ooooooooooooooooooooooooooooooooooooooooooo#######oooooooooooooooooooooooooooooooooooooooooo###...",
    ".####oooooooooooooooooooooooooooooooooooooooooo##ooooo#oooooooooooooooooooooooooooooooooooooooooo###...",
    ".###oooooooooooooooooooooooooooooooooooooooooo##oooooo#ooooooooooooooooooooooooooooooooooooooooo####...",
    ".###oooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooo####...",
    "####ooooooooooooooooooooooooooooooooooooooooo##ooooooo#ooooooooooooooooooooooooooooooooooooooooo####...",
    "####ooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#oooooooooooooooooooooooooooooooooooo###....",
    "####ooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "####ooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#oooooooooooooooooooooooooooooooooooo####...",
    "####oooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "####ooooooooooooooooooooo#######oooooooooooooo##o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo####..",
    "####oooooooooooooooooooo##ooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "####ooooooooooooooooooo##oooooo#ooooooooooooooo#o#o#o#oooooooooooooooooooooooooooooooooooooooooooo####.",
    ".###ooooooooooooooooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".####ooooo#######ooooo##ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####oooo##ooooo#ooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..####oo##oooooo#ooooo#oooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..####oo#ooooooo#ooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...######ooooooo#oooo#o#ooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "....####ooooooooooooooo#oooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo###",
    ".....###ooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooooooooooooooooo#o#o####",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "......###oooooooo#o#ooo#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o####",
    ".....####ooooooooooooooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#oo###.",
    ".....###o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o###.",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".....####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o####..",
    ".....####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo########oooo#ooo#ooo#####..",
    "......####o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###...",
    "......####oooooooooooooooo##ooooo#ooooooooooooooooooooooooooooooooooooooooo##oooooo#oooooooooooo####...",
    "......####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".......####o#ooo#ooo#ooo##oo#ooooooooooooooooooo#ooo##oo#oo##ooo#ooo#ooo#o###ooo#oo##ooooooo#o####.....",
    "........####o#o#o#o#o#o###o#o#ooo#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o######......",
    ".........###oooooooooooo#oooooooooooooooooooooooooo#ooooooo#oooooooooooooo#oooooooooooooooo#####.......",
    ".........#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o######........",
    "..........#####o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#o#ooo#ooo#ooooooo#ooo#oo##ooo#ooooooo######.........",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "............#########oooo#oooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooo####..............",
    "..............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##..................",
    "...............###########oooooooooo#ooo#ooo#ooo#oo#oooooooooooo#ooo#ooo#ooo#ooo####...................",
    "..................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    "...........................#####oooooooooooooooooooooooooooo##oooooooooooooo######.....................",
    "............................######o#o#o#o#o#o#o#o#o#################o#o##########......................",
    ".............................########ooo#ooo#oo##########.#####################........................",
    "...............................########################.....#################..........................",
    "................................####################............##########.............................",
    "...................................##############......................................................"
  ] };

  const far = { x: 98, y: 26, rows: [
    "......#########...............",
    "....##############............",
    "...################...........",
    "..######ooooo########.........",
    ".####o#o#o#o#o#o######........",
    ".###oooooooooooooo#####.......",
    ".####o#o#o#o#o#o#o#o####......",
    "####ooooooooooooooooo####.....",
    "#####o#o#o#o#o#o#o#o#o####....",
    "####ooo#o#o#o#ooooooooo####...",
    "#####o#######o###o#o#o#####...",
    ".###ooo#o#####o#o#oooooo####..",
    ".####o#o#o#o###o#o#o#o#o####..",
    ".####oooo#o#o#####o#ooooo####.",
    "..###o#o#o###o#######o#o#o###.",
    "..####ooooo#o#o#o#o#o#oooo###.",
    "...####o#o#o#o#o#o#o#o#o#o####",
    "....###oooooo#o#o#o#o#oooo####",
    ".....####o#o#o###o###o#o#o####",
    "......####ooooooooo#o#o#ooo###",
    ".......####o#o#o#o#o#o#o#o####",
    "........#####ooooooooooooo####",
    ".........########o#o#o#o#####.",
    "..........##################..",
    "............###############...",
    "..............############...."
  ] };

  const ear = { x: 45, y: 26, rows: [
    "...............#########......",
    "............##############....",
    "...........################...",
    ".........########ooooo######..",
    "........######o#o#o#o#o#o####.",
    ".......#####oooooooooooooo###.",
    "......####o#o#o#o#o#o#o#o####.",
    ".....####ooooooooooooooooo####",
    "....####o#o#o#o#o#o#o#o#o#####",
    "...####ooooooooo#o#o#o#ooo####",
    "...#####o#o#o#o###o###o#o#####",
    "..####oooooo#o#o#####o#ooo###.",
    "..####o#o#o#o#o###o#o#o#o####.",
    ".####ooooo#o#####o#o#oooo####.",
    ".###o#o#o#o###o###o#o#o#o###..",
    ".###oooo#o#o#o#o#o#ooooo####..",
    "####o#o#o#o#o#o#o#o#o#o####...",
    "####oooo#o#o#o#o#oooooo###....",
    "####o#o###o###o#o#o#o####.....",
    "###ooo#o#o#ooooooooo####......",
    "####o#o#o#o#o#o#o#o####.......",
    "###oooooooooooooo#####........",
    ".#####o#o#o#o########.........",
    "..##################..........",
    "...###############............",
    "....############.............."
  ] };

  const face = { x: 52, y: 4, rows: [
    "................................#########.......................",
    "..............................##############....................",
    "................########....##################..................",
    "..............############.########ooo#########.................",
    ".............##################ooooooooooo######................",
    "...........######oooooo######ooooooooooooooo#####...............",
    "..........#####oooooooooo###oooooooooooooooooo####..............",
    ".........####oooooooooooooooooooooooooooooooooo####.............",
    "........####oooooooooooooooooooooooooooooooooooo######..........",
    "........###ooooooooooooooooooooooooooooooooooooo########........",
    ".......####ooooooooooooooooooooooooooooooooooooo#########.......",
    ".......###ooooooooooooooooooo#######oooooooooooooooo######......",
    ".......###oooooooooooooooooo##oooooooooooooooooooooooo#####.....",
    ".......###ooooooooooooooooo##ooooooooooooooooooooooooooo####....",
    "......####ooooooooooooooooo#ooooooooooooooooooooooooooooo####...",
    ".....#####ooooooooooooooooo#oooooooooooooooooooooooooooooo####..",
    "....######ooooooooooooooooo#ooooooooooooooooooooooooooooooo###..",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo####",
    "###oooooooooo###oooooooooooooooooooooooooooooooooooooooooooo###.",
    "####ooooooo##oo##ooooooooooooooooooooooooo#o#o#o#o#o#o#oooo####.",
    ".###oooooo##ooooo#oooooooooooooooooooooooooooooooooooooooo####..",
    "..###ooooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#oooo####...",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooo######....",
    "...####oooooooooooooooooooooooooooooooo##ooo#o#o#o#ooo#####.....",
    "....####oooooooooooooo#ooooooooooooooo####ooooooooooo#####......",
    ".....####oooooooooooo###ooooooooooooo#######ooooooo#######......",
    "......###ooooooooooo#####ooooooooooo###oo#################......",
    ".......####ooooooo########oooooooo####oo#o###########o####......",
    "........##############oo############ooooooooo######oo#####......",
    "........#############o#oo##########ooo#ooo#ooo#ooo#o#o####......",
    "........###o#####oooooooooo######oooooooooooooooooooooo###......",
    "........###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####......",
    "........###oo#ooo#ooo#ooooo#oooooooooooooooooooooo#oo#o###......",
    "........#####o#o#o#o#o#oo######ooo#ooo#ooo#ooo#oo####o####......",
    "........####ooooooooooooo#####oooooooooooooooooo##ooooo####.....",
    "........#####o#o#o#o#ooo###ooo#o#ooo#ooo#ooo#ooo##oooo#####.....",
    "........####o#ooo#oooooo###ooo#ooooooooooooooooo##ooo#o####.....",
    "........#####o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#############.....",
    ".........###ooooooooooo#########oooooooooooooooo#####oo####.....",
    ".........####o#o#o#o#ooo#######o#ooo#ooo#ooo#ooo#####o#####.....",
    ".........###o#ooo#oooooo#######ooooooooooooooooo######o####.....",
    ".........####o#o#o#o#o#o#######ooo#ooo#ooo#ooo#oo####o#####.....",
    ".........####ooooooooooooooo##oooooooooooooooooooo#oooo####.....",
    "..........###o#o#o#o#ooo######oo#ooooooooooooooo#ooo#o#####.....",
    "..........####ooo#o#ooooooo#ooooooooooooooooooooooooo#o####.....",
    "..........#####o#o#o#o#ooo#ooo#ooooooooooooooooooo#o#o####......",
    "..........####o#o#o#o#o#oooooooooooooooo#oooooooooooooo###......",
    "...........####o###o###o#ooo#oooooooo#######oooooooo#o####......",
    "...........####oo#o#o#oooooooooooooo#########oooooooo#####......",
    "............###o#o#o#o#ooo#oooooooooo#######oooooooo#o####......",
    "............####ooooooooooooooooooooooo###oooooooooooo###.......",
    ".............####o#o#o#o#ooo#oooooooooo###oooooooooo#####.......",
    ".............#####ooo#ooooooooooooooooo###oooo#oooooo####.......",
    "..............#####o#o#ooo#oooooooo##o##########oooo####........",
    "..............####oooooooooooooooo#############ooooo####........",
    "...............####o#o#o#ooo#oooooo###########oooo#o###.........",
    "................####o#ooo#oooooooooo###oooo#ooooo#o####.........",
    ".................####o#o#o#ooo#ooooooooooooooooo#o####..........",
    "..................####oooooooooooooooooooooooooooo###...........",
    "...................####o#o#o#o#o#ooo#ooooo#o#o#o####............",
    "....................####o#ooo#ooo#ooo#ooo#ooo#oo####............",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#####.............",
    "......................######ooooooooooooooooo#####..............",
    ".......................########o#o#o#o#o#o#######...............",
    ".........................######################.................",
    "..........................####################..................",
    ".............................###############....................",
    "................................#########......................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,puff=R(1+sin(t*PI/15));
    const flick=pulse(t,10,14,16,23)+pulse(t,38,43,44,49);
    paint(hooves);
    stretch(fleece,46,86,1+puff*.022,1+puff*.029);
    rotate(far,103,33,.31*flick,0,-2*puff);
    rotate(ear,69,34,-.42*flick,0,-2*puff);
    paint(face,0,-2*puff);
    return canvas;
  };
})();
return sheep_mono;
},
function(){
const chicken_mono = (() => {
  // ニワトリ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 30, y: 74, rows: [
    "........................................#......................",
    ".....................................#######...................",
    "....................................#########..................",
    "...................................#####o#####.................",
    "...................................####o#o####.................",
    "...................................###ooo#o###.................",
    "............#.....................###o#o#o#o###................",
    ".........#######..................###oo#ooo####................",
    "........#########.................###o#o#o#o###................",
    ".......#####o#####................####ooo#oo###................",
    ".......####o#o####................###o#o#o#o###................",
    ".......###o#ooo###................###oo#ooo####................",
    "......###o#o#o#o###...............###o#o#o#o###................",
    "......####ooo#oo###...............####ooo#oo###................",
    "......###o#o#o#o###...............###o#o#o#o###................",
    "......###oo#ooo####...............###oo#ooo####................",
    "......###o#o#o#o###...............###o#o#o#o###................",
    "......####ooo#oo###...............####ooo#oo###................",
    "......###o#o#o#o###...............###o#o#o#o###................",
    "......###oo#ooo####...............###oo#ooo####................",
    "......###o#o#o#o###...............###ooo#o#o###................",
    "......####ooo#oo###...............####ooo#oo###................",
    "......###o#o#o#o###...............###ooo#o#o###................",
    "......###oo#ooo####...............###oo#ooo####................",
    "......###o#o#o#o###...............###ooo#o#o###................",
    "......####ooo#oo###...............####ooo#oo###......#####.....",
    "......###ooo#o#o###...............###ooo#o#o################...",
    "......###oo#ooo####...............###oo#ooo##################..",
    "......###ooo#o#o###...............###ooo#############o#o#o####.",
    "......####ooo#oo###...............###########oooooooooooooo###.",
    "......###ooo#o#o###...............###########o#o#o#o#o#o#o#o###",
    "......###oo#ooo####......#####....######oo#####oooooooooooo###.",
    "......###ooo#o#o################.######o#o#o#######o#o#o#o####.",
    "......####ooo#oo######################ooooooooo#####o########..",
    "......###ooo#############o#o#o#####o###o#o#o#o#o#o##########...",
    "......###o#######oooooooooooooo###ooo###oooooooooooo######.....",
    "......###########o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o####.....",
    "......######oo#####oooooooooooo##ooooo######ooooooooooo###.....",
    ".....######o#o#o#######o#o#o#o###o#o###########o#o#o#o#o###....",
    "....######ooooooooo#####o#######oooo#####.#######oooooo###.....",
    "...####o###o#o#o#o#o#o###########o#####.....#########o####.....",
    "..####ooo###oooooooooooo##############.........##########......",
    ".####o#o#o#####o#o#o#o#o#o####.######............#######.......",
    ".###oooooo######ooooooooooo###...##.................##.........",
    "###o#o#o###########o#o#o#o#o###................................",
    ".###oooo#####.#######oooooo###.................................",
    ".####o#####.....#########o####.................................",
    "..########.........##########..................................",
    "...######............#######...................................",
    ".....##.................##....................................."
  ] };

  const hen = { x: -3, y: 24, rows: [
    ".....................########.......................................................................",
    "....................##########......................................................................",
    "...................#############....................................................................",
    "..................###############...................................................................",
    ".................#################..................................................................",
    "................#######ooooooo#####.................................................................",
    "...............#######ooo#o#o#oo####................................................................",
    "...............########o#o#o#o#######...............................................................",
    "..............########o#o#o#o#o######...............................................................",
    "..........#################o#o#o######..............................................................",
    "........####################o#o########............................................###..............",
    ".......######################o#o########.....................................##########.............",
    "......########################o#o#######..............................##################............",
    ".....##########################o#o#######.......................#########################...........",
    "....############################o#########................######################oooooo####..........",
    "...#######oooooooo#o#############o########............####################ooooooooooooo####.........",
    "..#######oo######oo########################.......#################ooooooooooooooooooooo####........",
    "..#######o###o###o###o###o##################....#############oooooooooooooooooooooooooooo###........",
    ".###########################################.###########ooooooooooooooooooooooooooooooooo####.......",
    ".##############o#o#o#o#o#o#o########################oooooooooooooooooooooooooooooooooooooo####......",
    ".################################################ooooooooooooooooooooooooooooooooooooooooo####......",
    "..###################o###o###o################ooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "..##########################################oooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "..########################################oooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "..######################################oooooooooooo#######ooooooooooooooooooooooooooooooooo####....",
    "...####################################ooooooooo###############oooooooooooooooooooooooooooooo####...",
    "....#################################ooooooooo####################ooooooooooooooooooooooooooo####...",
    "....###################o###o###o####oooooooo######ooooooooooo#######oooooooooooooooooooooooooo###...",
    ".....##############################ooooooo######o#o#ooooooooo#o#o####ooooooooooooooooooooooooo####..",
    ".....############o###o###o###o####ooooooo####oooooooooooooooooooooo###oooooooooooooooooooooooo####..",
    "....#############################oooooo#####o#o#ooooooooooooooooo#o####oooooooooooooooooooooooo###..",
    "...############o###o###o###o####oooooo####ooooooooooooooooooooooooooo###ooooooooooooooooooooooo####.",
    "..#######ooooooo###############ooooo####o#o#o#ooooooooooooooooooooo#o####oooooooooooooooooooooo####.",
    ".#######oo###o##oo###o###o#####oooo####oooooooooooooooooooooooooooooooo##ooooooooooooooooooooooo###.",
    ".#############################ooo#####o#o#ooooooooooooooooooooooooo#o#o###oooooooooooooooooooooo###.",
    "###########o###o###o###o######o#####oooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooo####",
    "##################################o#o#o#ooooooooooooooooo##oooooooo#o#o###oooooooooooooooooooooo####",
    ".###############################oooooooooooooooooooo##o###oooooooooooooo###ooooooooooooooooooooo####",
    ".#############################o#o#o#ooooooooooooooooo###ooooooooooo#o#o####ooooooooooooooooooooo####",
    ".##########################ooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooo###",
    "..####################o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o####oooooooooooooooooooooo###",
    "..################oooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooo###",
    "...#################o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###ooooooooooooooooooooooo###",
    "....################ooooooooooooooooooooooo#ooooooooooooooooooooooooooo###ooooooooooooooooooooooo###",
    ".....#################o#o#o#o#o#ooooooooo##ooooooooo#oo#o#o#o#o#o#o#o#o###ooooooooooooooooooooooo###",
    "......################oooooooooooooooooo##ooooooooo#ooooooooo#ooooooooo##oooooooooooooooooooooooo###",
    ".......#################o#o#o#o#o#o#o#####o#o#o#o###o#o#o#o###o#o#o#o####oooooooooooooooooooooooo###",
    "........################oooooooooooo###oooooooooo##ooooooooo#oooooooo###ooooooooooooooooooooooooo###",
    "..........################o###########o#o#o#o#o###o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooo####",
    "............#############ooooooooooooooooooooo###ooooooooo##oooooooo###ooooooooooooooooooooooooo####",
    "..............############o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o###ooooooooooooooooooooooo#oo####",
    "...................######oooooooooooo########ooooooooooo##oooooooo###ooooooooooooooooooooooooooo###.",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###ooooooooooooooooooooooooo#oo###.",
    ".......................#####ooooooooooooooooooooooooo###ooooooo####ooooooooooooooooooooooooo#oo####.",
    "........................############o#o#o#o#o#o#######o#o#o#o####oooooooooooooooooooooooooo#o#o####.",
    ".........................###########oooooooooooooooooooooooo####ooooooooooooooooooooooooooooooo###..",
    "..........................##########o#o#o#o#o#o#o#o#o#o#o######oooooooooooooooooooooooooo#o#oo####..",
    "............................####oo###ooooooooooooooooo#######ooooooooooooooooooooooooooo#ooo#o####..",
    "............................####ooo#####o#o#o#o############oooooooooooooooooooooooooooo#o#o#oo###...",
    ".............................####ooo####################ooooooooooooooooooooooooooooooooooooo####...",
    ".............................####oooo###############ooooooooooooooooooooooooooooooooo#o#o#ooo###....",
    "..............................####oooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo####....",
    "...............................###ooooooo#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#ooo####.....",
    "...............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "................................####ooooooo#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#oooo####......",
    ".................................###oooooooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#oooo####.......",
    "..................................###oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####........",
    "..................................####ooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "...................................####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####..........",
    "....................................####oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo####...........",
    ".....................................#####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####............",
    "......................................######oooooooooooooooooooooooooooooooooooooo#####.............",
    "........................................#####oooooooooooo#o#o#o#o#o#o#o#oooooooo######..............",
    ".........................................#######ooooooooooooooooooooooooooooo#######................",
    "...........................................#########oooooooooooooooooooooo#########.................",
    "............................................################oooo#################...................",
    "...............................................################################.....................",
    "..................................................##########################........................",
    "......................................................#################............................."
  ] };

  const neck = { x: 44, y: -2, rows: [
    ".......................#######........................................",
    "......................#########.........#####.........................",
    ".....................###########......#########.......................",
    "....................######o######....###########......................",
    "...................######o###o####..#############.....................",
    "..................####o#o#o#o#o#########o#o#o#####....................",
    "..................################################....................",
    ".................#####o#o#ooo#o#o#####o#ooo#o#o####...................",
    ".............########o###oo#oo###o###o##oooooo######..................",
    "............########o#o#ooo#o#o#o###o#ooooooooo#o###..................",
    "...........#############oo############oooo#oo########.................",
    "..........######o###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####.................",
    ".........####o###o###o###o###o###o###ooo#o###o###o###.................",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####.................",
    ".........############################o###############.................",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    ".........####o###o###o###o###o###o###o###o###o###o###.................",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    ".........############################################.................",
    "..........####o#o#o#o#o#o#################o#o#o#o####.................",
    "..........#######o###########################o######..................",
    "...........###o#o#o##########ooooooooooo############..................",
    "...........############oooooooooooooooooooo#########..................",
    "............####o####ooooooooooooooooooooooooo#####...................",
    ".............######oooooooooooooooooooooooooooo####...................",
    "..............####oooooooooooooooooooooooooooooo####..................",
    ".............####ooooooo#oooooooooooooooooooooooo####.................",
    "............####oooooooooooooooooooooooooooooooooo####................",
    "...........####ooooooo#oooooooooooooooooooooooooooo####...............",
    "...........###oooooooooooooooooooooo#oooooooooooooo####...............",
    "..........####oooooo#oooooooooooo#######oooooooooooo###...............",
    "..........###ooooooooooooooooooo#########ooooooooooo####..............",
    ".........####ooooo#o#ooooooooooo#########ooooooooooo####..............",
    ".........###ooooooooooooooooooo#####ooo###oooooooooo####..............",
    "........####oooooo#o#oooooooooo#####ooo###ooooooooo#####..............",
    "........####ooooooooooooooooooo#####ooo###oooooooo########............",
    "........###ooooo#o#ooooooooooo#############ooooo###o#o######..........",
    ".......####oooooooooooooooooooo###########ooooo###oooooo#####.........",
    ".......####ooooo#o#oooooooooooo###########oooo###o#o#o#o#######.......",
    ".......####oooooooooooooooooooo###########ooo###ooooooooooo#####......",
    ".......###oooooo#o#ooooooooooooo#########ooo###o#o#o#ooo#o#o######....",
    ".......###oooooooooooooooooooooo##ooo####ooo###ooooooooooooooo#####...",
    "......####oooooo#o#oooooooooooooo#######ooooo##o#o#o#o#o#o#o#o######..",
    "......####oooooooooooooooooooooooooo#oooooooo###########ooooooooo####.",
    "......####oooo#o#o#oooooooooooooooooooooooooo####o#o#o#o#########o####",
    "......###ooooooooooooooooooooooooooooooooooooo##oooooooooooooooo#####.",
    "......###ooooo#o#o#ooooooo#o#o#o#o#o#ooooooooo###o#o#o#o#o#o########..",
    ".....####oooooooooooooooo#ooo#ooo#ooo#ooooooooo##ooooooooo#########...",
    ".....####ooooo#o#o#ooooooo#o#o#o#o#o#ooooooooo#####o#o#o#########.....",
    ".....###oooooooooooooooooooooooooooooooooooo######ooo##########.......",
    ".....###oooooo#o#o#ooooooooooooooooooooooo##################..........",
    "....####oooooooooooooooooooooooooooooooooo####o#o#########............",
    "....####oooo#o#o#o#ooo#ooooooooooooooooooo################............",
    "....###ooooooooooooooo#ooooooooooooooooooo####o#o#o#o#o###............",
    "...####ooooo#o#o#o#oooo#oooo#ooooooooooooo#########o######............",
    "...###ooooooooooooooooo#ooo#oooooooooooooo####o#o#ooo#o####...........",
    "..####oooo#o#o#o#oooooo#oo#ooooooooooooooo#########o######............",
    "..####oooooooooooooooooo##oooooooooooooooo####o#o#ooo#o###............",
    ".####ooooooooooooooooooo#ooooooooooooooooo#########o######............",
    ".###oooooooooooooooooooooooooooooooooooooo####o#o#ooo#o###............",
    "############oooooooooooooooooooooooooooooo#########o######............",
    ".###########oooooooooooooooooooooooooooooo##o#o#o#ooo####.............",
    "..##########oooooooooooooooooooooooooooooo###############.............",
    "...#########ooooooooooooooooooo##ooooooooo##o#o#o#o#o###..............",
    "........####ooooooo###ooooooooo###oooooooo##############..............",
    "........####ooooo######ooooooo######oooooo##o#o#o#o####...............",
    "........####ooo#########oooooo#######ooooo############................",
    "........####o###########ooooo####.#####ooo###########.................",
    "........##########....###oooo###...#####oo#########...................",
    ".........########.....####oo####....#########..#......................",
    "..........#####........####o####......######..........................",
    "...........##...........#######........####...........................",
    ".........................#####..........##............................",
    "..........................###.........................................",
    "...........................#.........................................."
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
    const t=frame%60,nod=pulse(t,8,13,14,22)+pulse(t,23,28,30,40);
    paint(feet);
    paint(hen);
    rotate(neck,70,51,nod*.22,R(nod*6),R(4*nod));
    return canvas;
  };
})();
return chicken_mono;
},
function(){
const chick_mono = (() => {
  // ヒヨコ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chick = { x: 11, y: 0, rows: [
    "...............................................###.............................................",
    ".............................................#######...........................................",
    ".............................##########.....##########.........................................",
    "............................##############.############........................................",
    "...........................###################ooo#o#####.......................................",
    "..........................###oooooooo#########ooooooo####......................................",
    "..........................####o#ooo#ooo######oo#ooo#oo####.....................................",
    "...........................####ooooooooooo###oooooooooo####....................................",
    "............................####o#ooo#ooo#oo##ooo#ooo#oo####...................................",
    ".............................####oooooooooooooooooooooooo######................................",
    "..............................####o#ooooooo#ooo#ooooooo#o###########...........................",
    ".............................######ooooooooooooooooooooooo#############........................",
    "...........................#########o#ooooooo#ooooooo#ooo################......................",
    ".........................###########ooooooooooooooooooooooooooooo##########....................",
    ".......................#########ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o########..................",
    "......................######ooooooooooooooooooooooooooooooooooooooooooo#######.................",
    "....................######ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo######................",
    "...................#####ooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    "..................######ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.............",
    ".................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "................####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####...........",
    "...............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "..............####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.........",
    ".............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "............####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.......",
    "............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "...........#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####......",
    "..........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "..........####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.....",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".........###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "........###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####..",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooo####..",
    ".......#####ooo#oooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#####oooooo#oo###..",
    ".......###ooooooooooooooooooooooooooooooo#######ooooooooooooooooooooooooooo#######oooooooo####.",
    "......####ooo#oooooooooooooooooooooooooo#########oooooooooooooooooooooooooo#######ooo#ooo#####.",
    "......####ooooooooooooooooooooooooooooo###########oooooooooooooooooooooooo#########oooooooo###.",
    "......####o#ooooooooooooooooooooooooooo###########oooooooooooooooooooooooo####ooo##oooo#ooo####",
    "......###ooooooooooooooooooooooooooooo#############ooooooooooooooooooooooo####ooo##oooooooo####",
    "......####ooo#oooooooooooooooooooooooo######ooo####ooooooooooooooooooooooo####ooo##oo#ooo#o####",
    "......###ooooooooooooooooooooooooooooo######ooo####oooooooooooooooooooooo###########ooooooo####",
    "......###oo#oooooooooooooooooooooooooo######ooo####ooooooooooooooooooooooo#########oooo#ooo####",
    "......###oooooooooooooooooooooooooooo###############oooooooooooooooooooooo#########ooooooooo###",
    "......####ooo#oooooooooooooooooooooooo#############ooooooooooooooooooooooo#########oo#ooo#oo###",
    "......###ooooooooooooooooooooooooooooo#############ooooooooooooooooooooooo#########ooooooooo###",
    "......###oo#oooooooooooooooooooooooooo#############oooooooooooooooooooooooo#######o#ooo#ooo####",
    "......###ooooooooooooooooooooooooooooo#############oooooooooooooooooooooooo#ooo###oooooooooo###",
    "......####ooo#ooooooooooooooooooooooooo###########oooooooooooooooooooooooooo######ooo#ooo#oo###",
    "......####ooooooooooooooooooooooooooooo###########oooooooooooooooooooooooooooo#oooooooooooo####",
    "......####o#oooooooooooooooooooooooooooo##ooo####oooooooooooooooooooooooooooooo#ooo#ooo#ooo####",
    "......####ooooooooooooooooooooooooooooooo#######oooooooooooooooooooooooooooooooo#ooo#oooooo####",
    ".....#####ooo#ooooooooooo#o#o#o#o#oooooooooo#oooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####",
    ".....######ooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####",
    ".....###o###ooo#ooooooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#oo#####",
    "....####o###oooooooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#####",
    "....####o###o#ooo#ooooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#####.",
    "....###ooo###ooooooooooooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "...#####o####oo#ooo#ooo#o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.",
    "...####oooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    "...#####o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######..",
    "...###oooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..",
    "...###o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o####..",
    "..####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###...",
    "..####o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###...",
    "..###oooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oo####...",
    "..####o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#####...",
    "..###oooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooo###....",
    ".#####o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o####....",
    ".####ooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooo######oooooooo###....",
    ".#####o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o#o####....",
    ".####oooooooooooooooooo#######oooooooooooooooooooooooooooooooooooooo########ooooooooooo####....",
    ".###o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########oooo#o#o#o#o#o####....",
    ".###oooooooooooooooooooooooo#############oooooooooooooo###############ooooooooooooooooo####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################ooooooooooo#o#o#o#o#o####....",
    "####ooooooooooooooooooooooooooooooooo#######################ooooooooooooooooooooooooooo####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o####....",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o####....",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o####....",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o####....",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o####....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o###.....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#####.....",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o####......",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o###.......",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o####........",
    ".....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#####.........",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#####...........",
    "........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#####.............",
    "...........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o############..........",
    ".............#######oooooooooooooooooooooooooooooooooooooooooooooooooooo######oo######.........",
    "..............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o###.........",
    ".................#########ooooooooooooooooooooooooooooooooooooooooo########ooo#ooo####.........",
    "...................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o####........",
    ".....................#################ooooooooooooooooooo############oooo########oo###.........",
    "........................##########################################o#ooo#o#o#o#####o###.........",
    "..........................#####################################ooo#ooooooo#ooo########.........",
    ".........................#####o#########o#o#o#################o#o#o#o#o#o#ooo#o#o####..........",
    ".........................###oooooooo#######o#ooo#o###......#####ooooooooooooooooo###...........",
    ".........................###o#o#o#o#o#o#######o#o###........######o#o#o#o#o#o#o#o####..........",
    "........................###ooo#ooooooo#ooo######o###.........##########ooo#ooo#oo###...........",
    ".........................###o#o#o#o#ooooo#o#o#######...........###########o#o#o#o###...........",
    ".........................###ooooooooooooooooooo####...............###########oo#####...........",
    ".........................#####o#o#o#o#o#o#o#o#o###....................#############............",
    "..........................######oo#ooo#ooo#ooo#o###......................#########.............",
    "...........................#########o#o#o#o#o#o###...........................##................",
    ".............................##########oooooooo###.............................................",
    "................................############o#####.............................................",
    "....................................#############..............................................",
    ".......................................#########...............................................",
    "...........................................##.................................................."
  ] };

  const backWing = { x: 77, y: 59, rows: [
    ".............############...........",
    "........###################.........",
    ".....########################.......",
    "...###############o#o##########.....",
    "..#########ooo#ooo#ooo#ooo######....",
    ".#######o#o#o#o#o#o#o#o#o#o######...",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#oo###",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..###ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#####ooo#ooo#ooo#oo###oo#ooo#####.",
    "...###o#o#o#o#o#o#o#o#o#####o#####..",
    "...###oo#ooo#ooo#ooo#ooo#o#######...",
    "...###o#o#o#o#o#o#o#o#o#o#o#####....",
    "...####ooo#ooo#ooo#ooo#ooo####......",
    "...#####o#o#o#o#o#o#o#o#o#o###......",
    "....###o#ooo#ooo#ooo#ooo#oo###......",
    "....####o#o#o#o#o#o#o#o#o#o###......",
    "....####oo#ooo#ooo#ooo#ooo####......",
    "....####o#o#o#o#o#o#o#o#o####.......",
    ".....####ooo#ooo#ooo#ooo####........",
    ".....###o#o#o#o#o#o#o#o####.........",
    ".....###oo#ooo#ooo#oo#####..........",
    "......######o#o#o########...........",
    ".......#################............",
    "........###############.............",
    "..........##########................"
  ] };

  const wing = { x: 2, y: 55, rows: [
    "......................############...............",
    "...................##################............",
    ".................#####################...........",
    "................#########o#o#o#o########.........",
    "..............#######oooooooooooooo######........",
    ".............######o#o#o#o#o#o#o#o#o######.......",
    "............#####oooooooooooooooooooooo####......",
    "...........####o#o#o#o#o#ooooooooooooo#o####.....",
    "..........####ooooooooooooooooooooooooooo####....",
    ".........####o#o#o#o#ooooooooooooooooooo#o####...",
    "........####ooooooooooooooooooooooooooooooo####..",
    ".......####o#o#o#o#ooooooooooooooooooooooo#o####.",
    "......####oooooooooooooooooooooooooooooooooo####.",
    "......###o#o#o#o#ooooooooooooooooooooooooo#o####.",
    ".....####oooooooooooooooooooooooooooooooooooo###.",
    ".....####o#o#o#ooooooooooooooooooooooooooooo#####",
    "....####ooooooooooooooooooooooooooooooooooooo####",
    "....###o#o#o#ooooooooooooooooooo#o#o#ooooooo#####",
    "...####oooooooooooooooooooooooooooooooooooooo####",
    "...####o#o#o#ooooooooo#ooooo#o#o#o#o#o#o#o#o#####",
    "..####ooooooooooooooooooooooooooooooooooooooo####",
    "..###o#o#o#ooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooo#ooooooooooooooooooooooo###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####oooooooooooooo##oooooooooooooo#ooooooooo####.",
    ".####o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o###..",
    ".####ooooooooo#o##oooooooooooooo##ooooooooo####..",
    "..#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...############oooooooooooooooo#oooooooooo####...",
    "....###########o#o#o#o#o#o#o#o###o#o#o#o#o###....",
    ".....#########ooooooooooooooo##oooooooooo####....",
    "...........####o#o#o#o#o#o#o###o#o#o#o#o####.....",
    "...........####ooooooooooooo#oooooooooo####......",
    "............###o#o#o#o#o#o###o#o#o#o#o####.......",
    "............####oooooooooo###oooooooo####........",
    ".............######o#o#o#######o#o######.........",
    "..............#########################..........",
    "...............############.##########...........",
    ".................#########...#######.............",
    "..............................####..............."
  ] };

  const chin = { x: 62, y: 52, rows: [
    "...######################...",
    "..########################..",
    ".##########################.",
    "####o#o#o#o#o#o#o#o#o#o#####",
    ".####o###o###o###o###o######",
    ".#####o#o#o#o#o#o#o#o#o####.",
    "..#####o###o###o###o#######.",
    "...#####o#o#o#o#o#o#o#####..",
    "....#####o###o###o###o###...",
    ".....#####o#o#o#o#o#o###....",
    "......#####o###o###o####....",
    ".......#####o#o#o#o####.....",
    "........##############......",
    ".........############.......",
    "...........#########........",
    ".............#####.........."
  ] };

  const beak = { x: 58, y: 43, rows: [
    "..............######..............",
    "...........############...........",
    ".........################.........",
    "........##################........",
    ".......######oooooooo#######......",
    "......#####o#ooooooo#o#o#####.....",
    ".....####oo#ooooooooooo#o#####....",
    "....#####o#ooooooooo#o#o#o#####...",
    "...####ooooooooooooooooooooo####..",
    "..#####o#ooooo#o#o#o#o#o#o#o####..",
    ".####oo#ooooooo#ooo#ooo#ooo#oo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooo#####.",
    ".######o#o#o#o#o#o#o#o#o########..",
    "..###########oo#ooo############...",
    "...##########################.....",
    ".....######################.......",
    ".........##############..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 17, 1, 1);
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

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,flap=pulse(t,4,9,26,32);
    const angle=flap*(.68+.6*cos(t*PI/3));
    rotate(backWing,86,67,-angle*.8);
    paint(chick);
    rotate(wing,37,67,angle);
    const peep=pulse(t,8,11,14,17)+pulse(t,19,21,23,27);
    if(peep)disk(75,57,8);
    paint(chin,0,R(6*peep));
    paint(beak);
    return canvas;
  };
})();
return chick_mono;
}
]);
