window.pixelBatch("671-mono",[
function(){
const boxer_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 6, y: 82, rows: [
    "............########.................................########...............",
    ".........##############...........................##############............",
    "........################.........................################...........",
    ".......#####oooooooo#####.......................#####oooooooo#####..........",
    "......#####o#o#o#o#o#o####.....................####o#o#o#o#o#o#####.........",
    "......###oooooooooooooo###.....................###oooooooooooooo###.........",
    "......###o#o#o#o#o#o#o####.....................####o#o#o#o#o#o#o###.........",
    ".....###oooooooooooooooo###...................###oooooooooooooooo###........",
    ".....####o#o#o#o#o#o#o#o###...................###o#o#o#o#o#o#o#o####........",
    ".....###oooooooooooooooo###...................###oooooooooooooooo###........",
    ".....####o#o#o#o#o#o#o#o###...................###o#o#o#o#o#o#o#o####........",
    ".....###oooooooooooooooo###...................###oooooooooooooooo###........",
    ".....####o#o#o#o#o#o#o#o###...................###o#o#o#o#o#o#o#o####........",
    ".....###oooooooooooooooo###...................###oooooooooooooooo###........",
    ".....####o#o#o#o#o#o#o#o###...................###o#o#o#o#o#o#o#o####........",
    ".....###oooooooooooooooo###...................###oooooooooooooooo###........",
    ".....####o#o#o#o#o#o#o#o###...................###o#o#o#o#o#o#o#o####........",
    ".....###oooooooooooooooo###...................###oooooooooooooooo###........",
    "....###################o###..................##################o####........",
    "...########################.................########################........",
    "..#####o###o###o###o#######................####o###o###o###o########........",
    "..####o#o#o#ooooooooo#o####................###o#o#o#ooooooooo#o#####........",
    ".##########################...............##########################........",
    ".###o#o#o#o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#o#o#o###........",
    ".######o###ooooooooo###o###...............#####o###o#oooooooo##o####........",
    ".###o#o#o#o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#o#o#o###........",
    ".##########################...............##########################........",
    ".###o#o#o#o#ooooooooo#o#######............####o#o#o#ooooooooo#o#o######.....",
    ".###############################..........###############################...",
    ".################################.........################################..",
    ".#################################........#################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###........####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###################################......###################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o####......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###################################......###################################",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###........####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooo###........###ooooooooooooooooooooooooooo###.",
    "..###############################..........###############################..",
    "...#############################............#############################...",
    ".....#########################................#########################....."
  ] };

  const fighter = { x: -1, y: -3, rows: [
    "..............................#######################................................",
    ".........................##################################..........................",
    "......................########################################.......................",
    "....................################o###o###o###################.....................",
    "...................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########................",
    "................#######o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#########..............",
    "..............######o###o###oooooooooooooooooooooo##o###o###o###o#######.............",
    ".............######o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####............",
    "............######o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####...........",
    "...........####o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######.........",
    "..........######o###oooooooooooooooooo##o#oooooooo##o###o###o###o###o########........",
    ".........####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".........###o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "........#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".......#####o##ooooooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###.....",
    ".......####o#ooooooo#o#o#o#######################################################....",
    "......####o#o#ooooo#o#o#o#########################################################...",
    "......###o#o#ooooo#o#o#o#o###################################################o####...",
    ".....#######ooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######..",
    ".....####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "....####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "....####o#ooooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###.",
    "...####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...####o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#####oooooo##########o###o###o###ooooooooooooooooooooooooooooooooooooooooooo#o####",
    "...####o#ooo#####o#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "..####o#o#o###o#o#o#o###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o####",
    "..#####o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..######o###o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "..#####o###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..####o###o#o#o#o#o#o#o#o###o#o#o####################################################",
    "..###o#o##ooooooo#ooooooo##o#o#o#o##################################################.",
    "..########o#o#########o#o###o###o##################################################..",
    "..###o###oooo#########oooo###o#o#o###ooo#########ooooooooooooooo#########ooooooo###..",
    "..####o###o#############o###o#o#o####oo#oo##########ooo#ooo#ooo#oo##########ooo####..",
    "..###o###oo#############oo###o#o#o###oooooooo#######ooooooooooooooooo#######oooo###..",
    "..########o#############o###o###o#####ooo#ooo##oo##oo#ooo#ooo#ooo#ooo##oo##oo#oo###..",
    "..###o###oo#############oo###o#o#o###ooooooo#####ooooooooooooooooooo#####ooooooo####.",
    "..######o#################o###o#o####oo#ooo#######o#ooo#ooo#ooo#ooo#######o#ooo#####.",
    "..###o###oo#############oo###o#o#o###ooooo#########ooooooooooooooo#########ooooo####.",
    "..########o#############o###o###o#####ooo#####ooo##oo#ooo#ooo#ooo#####ooo##oo#oo####.",
    "..###o###oo#############oo###o#o#o###ooooo####ooo##ooooooooooooooo####ooo##ooooo###..",
    "..####o###o#############o###o#o#o####oo#oo####ooo###ooo#ooo#ooo#oo####ooo###ooo####..",
    "..###o###oooo#########oooo###o#o#o###oooo###########ooooooooooooo###########oooo###..",
    "..########o#o#########o#o###o###o#####ooo##########oo#ooo#ooo#ooo##########oo#oo###..",
    "..###o#o##ooooooo#ooooooo##o#o#o#o###ooooo#########ooooooooooooooo#########ooooo###..",
    "..####o###o#o#o#o#o#o#o#o###o#o#o####oo#oo##########ooo#ooo#ooo#oo##########ooo####..",
    "..#####o###ooooooooooooo###o#o#o#o###ooooo#########ooooooooooooooo#########oooo####..",
    "...#####o###o#o#o#o#o#o#####o###o#####ooo#o#ooo###ooo#ooo#ooo#ooo#o#ooo###ooo#o####..",
    "...####o#o###ooooooooo###o#o#o#o#o###ooooooo#####ooooooooooooooooooo#####oooooo###...",
    "...#####o#o###o#o#o#o###o#o#o#o#o####oo#ooo#oo##ooo#ooo#ooo#ooo#ooo#oo##ooo#oo####...",
    "....###o#o#o#####o#####o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooo####...",
    "....####o###o###########o###o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####....",
    "....#####o#o#o#o###o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooo####....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#########ooo#ooo#ooo#o####....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo###########ooooooooooo####.....",
    ".....#######o###o###o###o###o###o#####ooo#ooo#ooo#ooo#o#########o#ooo#ooo#o####......",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooo###.......",
    "......##############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......##############################oooooooooooooooooooooooooooooooooooo####........",
    "........################o###o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.........",
    ".........############o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooo#####..........",
    "............###oo#########o###o###o#######o#ooo#ooo#ooo#ooo#ooo#ooo#######...........",
    "............###oooo######o#o#o#o#o#o#o#######oooooooooooooooooooo#######.............",
    "...........####ooooo########o###o###o###############o#ooo##############..............",
    "...........####ooooooo#########o#o#o#o#o#o###########################................",
    "...........###oooooooooo##########o###o###o###o################oo####................",
    "...........###oooooooooooo#################################oooooo####................",
    "..........####oooooooooooooo############################oooooooooo###................",
    "..........####oooooooooooooooo######################oooooooooooooo####...............",
    "..........###oooooooooooooooooo####################ooooooooooooooo####...............",
    "..........###ooooooooooooooooooooo##############ooooooooooooooooooo###...............",
    ".........####oooooooooooooooooooooooo#######ooooooooooooooooooooooo####..............",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    ".........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    ".........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............",
    ".........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "........####################################################################.........",
    "........#####################################################################........",
    ".......#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o####......",
    "......###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###......",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#######.....",
    "....#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o####.....",
    "....######o###o##ooo##o###o###o###o###o###o###o###o###o###o##ooo##o###o###o#####.....",
    "....###o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####....",
    "...#####o###o###ooo#o###o###o###o###o###o###o###o###o###o###o#ooo###o###o###o####....",
    "...####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o####...",
    "..####o###o###ooooo###o###o###o###o###o###o###o###o###o###o###ooooo###o###o#######...",
    "..###o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####..",
    ".#######o###o#oooo##o###o###o###o###o#######o###o###o###o###o##ooo##o###o###o######..",
    ".####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###..",
    "######o###o###oo##o###o###o###o###o###########o###o###o###o###o#ooo###o###o###o#####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###################o###o###o###o#######..######o###o###o###o######################..",
    "..#####################################....#######################################...",
    "...###################################......#####################################....",
    "...........##########################........############################............",
    "...........................#########..........##########............................."
  ] };

  const far = { x: 59, y: 38, rows: [
    "........................#.....................",
    "..................#############...............",
    "................#################.............",
    "..............#####################...........",
    "............#######oooooooo##########.........",
    "...........####o#ooooooooooo#o#o######........",
    "..........####ooooooooooooooo###o######.......",
    ".........##o#ooooooooooooooo#o#o#o#o####......",
    "........##o#ooooooooooooooo#o#o###o######.....",
    ".......##ooo#ooooooo#ooo#ooo#ooo#o#o#o####....",
    ".......#o#o#ooooooo#o#o#o#o#o#o#o###o#####....",
    "......###o#ooooooo#o#o#o#o#o#o#o#o#o#o#####...",
    "......##o#ooooooo#o#o#o#o#o#o#o#o#o###o####...",
    ".....##o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o####..",
    ".....###o#ooooo#o#o#o#o#o#o#o#o#o###o###o###..",
    "....###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    "....###o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###.",
    "....##########o#o#o#o#o#o#o#o#o#o###o###o####.",
    "....#############o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...#######o#######o#o#o#o#o#o#o#o#o###o######.",
    "...####o#o#o#o###ooo#ooo#ooo#ooo#o#o#o#o#o####",
    "..######o###o#####o#o#o#o#o#o#o#o###o###o####.",
    ".####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#####o###o#o#o#####o#o#o#o#o#o###o###o######.",
    ".####o#o#o#ooo#o###o#ooo#ooo#o#o#o#o#o#o#o###.",
    ".###o###o###ooo#o###o#o#o#o#o###o###o###o####.",
    ".####o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#####.",
    "######o###o###oo####o#o###o###o###o###o#####..",
    ".####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####..",
    ".###o###o###o#######o###o###o###o###o######...",
    ".####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####...",
    ".#####o###o###o###########o###o###o###o###....",
    ".####o#o#o#o#o#o###########o#o#o#o#o#o####....",
    "..######o###o#######o#######o###o###o####.....",
    "...####o#o#o#o###o#o#o#o###o#o#o#o#o####......",
    "...#######o#######o###o###o###o########.......",
    "....#############o#o#o#o#o#o#o#o#######.......",
    ".....###############o###o###o##########.......",
    ".......######ooo#################o#####.......",
    ".........####ooooo#############ooo#####.......",
    ".........####ooooooooooo#ooooooooo#####.......",
    ".........##############################.......",
    ".........##############################.......",
    "..........############################........",
    "..........############################........",
    "...........##########################.........",
    ".............######################..........."
  ] };

  const near = { x: 5, y: 34, rows: [
    ".....................#........................",
    "...............#############..................",
    ".............#################................",
    "...........##########o##########..............",
    ".........#######ooooooo#o#########............",
    "........####oooooooooooo#o#o#o#####...........",
    ".......###o#ooooooooooooo#o###o#####..........",
    "......###o#ooooooooooooo#o#o#o#o#####.........",
    ".....###o#ooooooooooooo#o#o#o###o#####........",
    "....###ooooooooooo#ooo#ooo#ooo#o#o#####.......",
    "....##o#ooooooo#o#o#o#o#o#o#o#o###o####.......",
    "...##o#ooooooo#o#o#o#o#o#o#o#o#o#o#o####......",
    "...#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o###......",
    "..##oo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o###.....",
    "..##o#ooooooo#o#o#o#o#o#o#o#o#o###o######.....",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#####....",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#####o######....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...",
    "###o#o#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o###...",
    ".#####o#o#o#o#o#o#o#o#o#o#o###o###o###o#####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####.",
    ".###o###o#o#o#o#o#o#o#o#o#o#####oo##o###o####.",
    ".####o#ooo#ooo#ooo#ooo#ooo###o#ooo#o#o#o#o###.",
    ".#####o###o#o#o#o#o#o#o#o#o###o#o#o###o######.",
    ".####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###.",
    "..######o###o###o###o###o###o#o#o###o###o#####",
    "..###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###.",
    "...###o###o#######o###o###o###o###o###o######.",
    "...####o#o#o#######o#o#o#o###o#o#o#o#o#o#o###.",
    "....####o###o###########o#######o###o###o####.",
    "....#####o#o#o###########o#####o#o#o#o#o#####.",
    ".....#####o###o###########o###o###o###o#####..",
    "......#####o#o#o#o#o#o###o#o###o#o#o#o#o###...",
    "......######o###o###o###o###o###o###o######...",
    "......#######o#o#o#o#o#o#o#o#o#####o######....",
    "......############o###o###o##############.....",
    "......####ooo########o########o########.......",
    "......####ooooo#############ooo#####..........",
    "......####ooooooooooo#ooooooooo#####..........",
    "......##############################..........",
    "......##############################..........",
    ".......############################...........",
    ".......############################...........",
    "........##########################............",
    "..........######################.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 24, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,punch=pulse(t%24,5,9,10,16),bob=R(3*sin(t*PI/6));
    const lean=R(7*punch),x=R((t<24?16:23)*punch),y=bob-R(11*punch);
    paint(feet);
    paint(fighter,lean,bob);
    stroke(65+lean,69+bob,82+x,60+y,11);
    stroke(65+lean,69+bob,82+x,60+y,7,'o');
    paint(far,x+6,y+4);
    paint(near,lean-6+R(2*punch),bob+6+R(4*punch));
    return canvas;
  };
})();
return boxer_mono;
},
function(){
const frostpuff_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 172;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 17, y: 93, rows: [
    "...............#.....................................................#...............",
    "..........###########...........................................###########..........",
    "........###############.......................................###############........",
    ".......#################.....................................#################.......",
    ".....#####################.................................#####################.....",
    "....#######################...............................#######################....",
    "...#########################.............................#########################...",
    "...#########################.............................#########################...",
    "..###########################...........................###########################..",
    "..###########################...........................###########################..",
    ".#######ooooooo###############.........................#######ooooooo###############.",
    ".#######o#o#o#o###############.........................#######o#o#o#o###############.",
    ".#######ooooooo###############.........................#######ooooooo###############.",
    ".#############################.........................#############################.",
    "###############################.......................###############################",
    ".#############################.........................#############################.",
    ".#############################.........................#############################.",
    ".#############################.........................#############################.",
    ".#############################.........................#############################.",
    "..#####################o#####...........................#####################o#####..",
    "..####################o######...........................####################o######..",
    "...#################oo######.............................#################oo######...",
    "...################oo#######.............................################oo#######...",
    "....##############oo#######...............................##############oo#######....",
    ".....#####################.................................#####################.....",
    ".......#################.....................................#################.......",
    "........###############.......................................###############........",
    "..........###########...........................................###########..........",
    "...............#.....................................................#..............."
  ] };

  const ears = { x: 1, y: -3, rows: [
    "...###.......................................................................................................###...",
    "..#######.................................................................................................#######..",
    ".##########.............................................................................................##########.",
    "##############.......................................................................................##############",
    "###o#o##########...................................................................................##########o#o###",
    "####o###o########.................................................................................##########o######",
    "###o#o#o#o#o#######.............................................................................#######o#o#o#o#o###",
    "#####################.........................................................................#####################",
    "###o#o#o#o#o#o#o######.......................................................................######o#o#o#o#o#o#o###",
    "####o###o###o###o#######...................................................................#########o###o###o######",
    "###o#o#o#o#o#o#o#o#o#####.................................................................#####o#o#o#o#o#o#o#o#o###",
    "##########################...............................................................##########################",
    "###o#o#o#o#o#o#o#o#o#o#####.............................................................#####o#o#o#o#o#o#o#o#o#o###",
    "####o###o###o###o###o#######...........................................................#####o###o###o###o#o#o######",
    "#####o#ooo#o#o#o#o#o#o#o#####.........................................................#####o#o#o#o#o#o#o#ooo#o#####",
    "########o#o###################.......................................................###################o#o########",
    "#####o#ooooooo#o#o#o#o#o#o#####.....................................................#####o#o#o#o#o#o#ooooooo#o#####",
    ".###o###o#o#o###o###o###o#######...................................................#####o###o###o###o#o#o#o#o#####.",
    ".####o#ooooooooo#o#o#o#o#o#o#####.................................................#####o#o#o#o#o#o#ooooooooo#o####.",
    ".#######o#o#o#####################...............................................#####################o#o#o#######.",
    ".####o#oooooo####o#o#o#o#o#o#o####...............................................####o#o#o#o#o#o#oo###oooooo#o####.",
    "..######o#o#o#####o#o###o###o######.............................................####o###o###o###o#####o#o###o####..",
    "..#####o#oooooo####o#o#o#o#o#o#o####...........................................####o#o#o#o#o#o#o####oooooo#o#####..",
    "..########o#o#o#####o###############...........................................###############o#####o#o#o########..",
    "...####o#o#oooooo####o#o#o#o#o#o#o###.........................................###o#o#o#o#o#o#o####oooooo#o#o####...",
    "...#####o###o#o#o#o#####o###o###o#####.......................................#######o###o###o#####o#o#o#o#######...",
    "....###o#o#ooooooooo#####o#o#o#o#o####.......................................####o#o#o#o#o#o####oooooooo#o#o###....",
    "....##########o#o#o#o##################.....................................##############o#####o#o#o##########....",
    ".....####o#o#ooooooooo####oo#o#o#o#o###.....................................###o#o#o#o#ooo###ooooooooo#o#o####.....",
    "......######o###o#o#o#o#####o###o#######...................................#####o###o#######o#o#o#o#o###o####......",
    "......#####o#o#ooooooooo#####o#o#o#o####...................................####o#o#o#o#####ooooooooo#o#o#####......",
    ".......###########o#o#o#o###############...................................###############o#o#o#o###########.......",
    "........#####o#o#oooooooooo####o#o#o#####.................................#####o#o#o#####ooooooooo#o#o#####........",
    ".........#######o###o#o#o#o#####o###o####.................................######o#######o#o#o#o#o###o#####.........",
    "..........#####o#o#o#oooooooo####o#o#o###.................................###o#o#o#####ooooooo#o#o#o#####..........",
    "...........#############o#o#o############.................................############o#o#o#############...........",
    "............#####o#o#o#o#oooooo####o#o####...............................####o#o####oooooo#o#o#o#o#####............",
    ".............#######o###o###o#o#####o#####...............................###########o#o#o###o###o#####.............",
    "..............#######o#o#o#o#o#ooo###o####...............................####o####oo#o#o#o#o#o#######..............",
    "................##########################...............................##########################................",
    ".................##########o#o#o#o#o#o####...............................####o###o#o#o#o##########.................",
    "...................#############o###o#####...............................#######o###o###########...................",
    ".....................#####################...............................#####################.....................",
    "........................#################.................................#################........................",
    "...........................#############...................................#############...........................",
    "................................#######.....................................#######................................"
  ] };

  const fur = { x: -7, y: 7, rows: [
    "..........................................................................#######......................................................",
    ".......................................................................###########.....................................................",
    ".....................................................................##############....................................................",
    "..........................................................######....########oooo####...................................................",
    ".........................................##.............#########.#######oooooooo####..................................................",
    ".......................................#######.........################ooooooooooo####.................................................",
    "......................................##########......#####oooo######oooooooooooooo###.................................................",
    ".....................................############....####ooooooo###oooooooooooooooo###.................................................",
    "....................................####oooo######..####ooooooooooooooooooooooooooo####...#######......................................",
    "...................................####ooooooo#########oooooooooooooooooooooooooooo################....................................",
    "...................................###oooooooooo######ooooooooooooooooooooooooooooo#################...................................",
    "...................................###ooooooooooo####oooooooooooooooooooooooooooooo##################..................................",
    "..................................####oooooooooooo###oooooooooooooooooooooooooooooo#####oooooooooo####.................................",
    "..................................####ooooooooooooo#ooooooooooooooooooooooooooooooo#ooooooooooooooo###.................................",
    "..................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####................................",
    "..........................#######.###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####................................",
    ".........................############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############.....................",
    "........................#############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################...................",
    ".......................##############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###################..................",
    "......................####ooo#ooo#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooo######.................",
    ".....................####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####................",
    ".....................#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####................",
    ".....................####ooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####................",
    ".....................#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####................",
    ".....................####o#ooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.................",
    ".....................#####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.................",
    "............#############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..................",
    "...........###############ooo#ooo#ooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...................",
    "..........#################ooooooooooooo#ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...................",
    ".........#####o#o#o#######o#o#o#o#o#ooooo#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########...............",
    "........#####ooo#ooo#ooo#ooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#############.............",
    "........####o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########............",
    ".......####ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "........#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    ".........###o#o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".........####o#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "...........###oo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "...........#####o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooo####.........",
    "............####oo#ooo#ooo#ooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "..........########o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#####...........",
    "........##########oo#ooo#ooooooooooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..........",
    ".......###########o#o#o#o#ooo#ooo#ooooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo##########........",
    "......#####ooo#ooo#ooo#ooo#ooooooooooooooooooooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#########......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    "....#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooooooooo#####....",
    "....####o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#oooooooooooo####...",
    "....###ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#oooooo####..",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo###.",
    ".....####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo####",
    ".....#####o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo####",
    "......#####ooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "........#####ooo#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".........#####o#o#o#o#o#o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    ".......########ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########....",
    ".....###########o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo############.....",
    "....#########ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.......",
    "...#######o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "..#####ooo#ooo#ooo#o#o#ooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "#####ooo#ooo#ooo#ooo#ooo#ooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "..####oo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "...#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooooooooooo####....",
    "....#####o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oooooooooooo####....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#oooooooooooooooooooooooooooooo#oooooooooooooo#o#o#o#o#o#o#oooooooooo####.....",
    "......#########o#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#oooooooooooooooooooooo##ooooo####oooooooooooooo#ooo#ooo#ooooooooooo#####......",
    "........##########o#o#o#o#ooo#ooo#ooooooooooooo#o#o#o#o#o#oooooooooooooooooooo####oo#####oooooooooooooooo#o#o#o#o#oooo##########.......",
    "..........#######o#ooo#ooo#ooooooooooooooooooooooo#ooo#oooooooooooooooooooooooo#########ooooooooooooooooooooooooooooo##########........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........",
    "..........####oo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooo####............",
    ".........#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####...........",
    ".........###oo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "........#####ooo#ooo#ooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "........####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.........",
    ".........####o#ooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...........######ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooo####.......",
    "............##########o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###........",
    ".............##############ooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo####........",
    "...............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.........",
    "...................######ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooo################..........",
    "...................#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo###############...........",
    "..................#####ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############............",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................",
    ".................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######...................",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##..................",
    "................####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o##...................",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##....................",
    "................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o##.....................",
    ".................#######o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####......................",
    "..................###################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############.......................",
    "...................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############........................",
    ".....................################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#ooo#o############.........................",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.#######..........................",
    "................................####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo###..................................",
    ".................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................................",
    ".................................####ooo#ooo#oo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#o#o#####..................................",
    "..................................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###...................................",
    "...................................#################oo#ooo#ooo#ooo##oo#ooo#ooo#oo######ooo#ooo#oo###...................................",
    "....................................################o#o#o#o#o#o#o#####o#o#o#o#o###########o#o#o#####...................................",
    "......................................#######...#####ooo#ooo#ooo######oo#ooo#oo####..######o#oo####....................................",
    "................................................####o#o#o#o#o#o#########o#o#o#####....############.....................................",
    ".................................................###oo#ooo#oo#####..####oo#o#####......##########......................................",
    ".................................................#####o#o#o######....###########.........#######.......................................",
    "..................................................####oo########......#########.............##.........................................",
    "...................................................############........######..........................................................",
    "....................................................#########..........................................................................",
    ".....................................................######............................................................................"
  ] };

  const eyes = { x: 54, y: 57, rows: [
    ".......#................................#.......",
    "....#######..........................#######....",
    "...#########........................#########...",
    "..###########......................###########..",
    "..###########......................###########..",
    ".#############....................#############.",
    ".######ooo####....................######ooo####.",
    ".######ooo####....................######ooo####.",
    ".######ooo####....................######ooo####.",
    "###############..................###############",
    ".#############....................#############.",
    ".#############....................#############.",
    ".#############....................#############.",
    ".#############....................#############.",
    "..###########......................###########..",
    "..###########......................###########..",
    "...##ooo####........................##ooo####...",
    "....#######..........................#######....",
    ".......#................................#......."
  ] };

  const snow = { x: 35, y: 32, rows: [
    "................................ooooooooooooo...............................",
    "...........................oooooooooooooooooooooo...........................",
    "........................oooooooooooooooooooooooooooo........................",
    "......................ooooooooooooooooooooooooooooooooo.....................",
    "....................ooooooooooooooooooooooooooooooooooooo...................",
    "..................oooooooooooooooooooooooooooooooooooooooo..................",
    "................oooooooooooooooooooooooooooooooooooooooooooo................",
    "...............oooooooooooooooooooooooooooooooooooooooooooooo...............",
    ".............ooooooooooooooooooooooooooooooooooooooooooooooooooo............",
    "............oooooooooooooooooooooooooooooooooooooooooooooooooooooo..........",
    "...........ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo........",
    ".........oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.......",
    "........oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo......",
    ".......oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.....",
    "......ooooooooooooooooooooooooooooo#o#o#oooooooooooooooooooooooooooooooo....",
    ".....oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    "....ooooooooooooooooooooooooooo#ooooooooooo#ooooooooooooooooooooooooooooo...",
    "...ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo..",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "...oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#oooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooo",
    "oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..#o#ooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooo.",
    "...#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#..",
    "...o#o#ooooooooo#ooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooo#o..",
    "....##o##oo#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo##...",
    ".....o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#..o#o#ooooooooooooooooooo#o#...",
    "......##o###o###o###o#o#o#o#o#o#o#o#o#o#o###....o###o#o#o#o#o#o#o#o#o###....",
    "........#o#o#o..#o#ooooooooooooooooooo#o#o#......o#o#ooooooooooooooo#o#.....",
    ".................#o##oo#ooo#ooo#ooo###o###........o###o#ooo#ooo#o#o###......",
    "..................#o#o#ooooooooooo#o#o#o#..........o#o#o#ooooo#o#o#o#.......",
    "...................#o###o###o###o###o##.............o###o###o###o###........",
    ".....................o#o#o#o#o#o#o#o#.................#o#o#o#o#o#...........",
    ".......................###o###o###........................o###.............."
  ] };

  const snowballs = { x: 14, y: 14, rows: [
    "......................................#........................................................",
    "...................................#######.....................................................",
    "..................................#########....................................................",
    ".................................##ooooooo##...................................................",
    "................................##oo#ooo#oo##..................................................",
    "................................##ooooooooo##..................................................",
    "................................###ooo#ooo###..................................................",
    "...............................##ooooooooooo##.................................................",
    "................................##oo#ooo#oo##..................................................",
    "................................##ooooooooo##..................................................",
    "................................###ooo#ooo###..................................................",
    ".................................##ooooooo##...................................................",
    "..................................####o####............................................#.......",
    "...................................#######..........................................#######....",
    "......................................#............................................####o####...",
    "..................................................................................##ooooooo##..",
    ".................................................................................##o#ooo#ooo##.",
    ".................................................................................##ooooooooo##.",
    ".................................................................................##ooo#ooo#o##.",
    "................................................................................##ooooooooooo##",
    ".................................................................................##o#ooo#ooo##.",
    ".................................................................................##ooooooooo##.",
    ".................................................................................##ooo#ooo#o##.",
    "..................................................................................##ooooooo##..",
    ".......#...........................................................................####o####...",
    "....#######.........................................................................#######....",
    "...####o####...........................................................................#.......",
    "..##ooooooo##..................................................................................",
    ".##o#ooo#ooo##.................................................................................",
    ".##ooooooooo##.................................................................................",
    ".##ooo#ooo#o##.................................................................................",
    "##ooooooooooo##................................................................................",
    ".##o#ooo#ooo##.................................................................................",
    ".##ooooooooo##.................................................................................",
    ".##ooo#ooo#o##.................................................................................",
    "..##ooooooo##..................................................................................",
    "...####o####...................................................................................",
    "....#######....................................................................................",
    ".......#......................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 26, 1, 1);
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

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,shake=pulse(t,5,10,24,30),x=R(4*sin(2.2*t)*shake);
    const show=pulse(t,13,24,47,58);
    paint(feet);
    paint(ears,-x,abs(x));
    paint(fur,x);
    paint(eyes,x);
    paint(snow,0,0,(u,v,c)=>{
      const y=v-R(24*show);
      const row=fur.rows[y-fur.y];
      if(row&&row[u-fur.x]&&row[u-fur.x]!=='.'&&row[u-fur.x]!=='#')dot(u+x,y,c);
    });
    if(t<27||t>54)paint(snowballs,-x);
    for(const [start,d]of [[10,-1],[14,1],[19,-1],[23,1]]){
      const age=t-start;
      if(age<0||age>=19)continue;
      const u=60+d*R(29+33*sin(age*.11)),v=32+R(age*.29*(age-5));
      disk(u,v,5);
      disk(u,v-1,3,'o');
    }
    return canvas;
  };
})();
return frostpuff_mono;
},
function(){
const zebra_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 178;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -6, y: 50, rows: [
    ".............................###...",
    "..........................#######..",
    ".......................###########.",
    ".....................##############",
    "....................###############",
    "..................#################",
    ".................##################",
    "................###################",
    "...............####################",
    "..............#####o##############.",
    "..............####oo#############..",
    ".............####oo#############...",
    "............####oo###########......",
    "............####o#########.........",
    "...........####o#########..........",
    "...........###o#########...........",
    "..........###o#########............",
    "..........###o#########............",
    "..........###o#########............",
    "..........###o########.............",
    "..........##oo########.............",
    "..........##o#########.............",
    ".........###o########..............",
    ".........###o########..............",
    ".........###o########..............",
    ".........###o########..............",
    ".........###o#######...............",
    ".........###o#######...............",
    ".........##oo#######...............",
    ".........##o########...............",
    ".........##o########...............",
    "........###o########...............",
    "........###o########...............",
    "........###########................",
    "........###########................",
    "........###########................",
    ".......############................",
    "......#############................",
    ".....#############.................",
    "....##############.................",
    "...###############.................",
    "..###############..................",
    ".################..................",
    "#################..................",
    "################...................",
    "################...................",
    "###############....................",
    "###############....................",
    ".#############.....................",
    ".############......................",
    "..##########.......................",
    "...########........................",
    "....######.........................",
    "......##..........................."
  ] };

  const body = { x: 11, y: 39, rows: [
    "..........................###################.......................................................................",
    "......................############################..................................................................",
    "...................###################################..............................................................",
    ".................#############ooooooooooo################...........................................................",
    "...............#########oooooooooooooooooooooooo###################.................................................",
    ".............########oo########oooo########oooo#####################................................................",
    "............######ooooo########oooo########oooo#####################................................................",
    "...........#####ooooooo########oooo########oooo########ooo##########................................................",
    "..........####ooooooooo########oooo########oooo########oooo#########................................................",
    ".........####ooo#oooooo########oooo########oooo########oooo#########................................................",
    "........####ooo###ooooo########oooo########oooo########oooo#########................................................",
    ".......###o########ooooo#######ooooo#######ooooo#######ooooo#########...............................................",
    "......####o########ooooo#######ooooo#######ooooo#######ooooo##########..............................................",
    ".....####oo########ooooo#######ooooo#######ooooo#######ooooo###########.............................................",
    ".....###ooo########ooooo#######ooooo#######ooooo#######ooooo#######o####............................................",
    "....###ooo#########ooooo#######ooooo#######ooooo#######ooooo#######oo###............................................",
    "...####oo##########ooooo#######ooooo#######ooooo#######ooooo#######oo####...........................................",
    "...###oo###o#######ooooo#######ooooo#######ooooo#######ooooo#######oo####...........................................",
    "...###oo###o#######ooooo#######ooooo#######ooooo#######ooooo#######oo####...........................................",
    "..####oo###o#######oooooo######oooooo######oooooo######oooooo######ooo###...........................................",
    "..###oo####o#######oooooo######oooooo######oooooo######oooooo######ooo###...........................................",
    "..###oo###ooo######oooooo######oooooo######oooooo######oooooo######ooo###...........................................",
    ".####oo###ooo######oooooo#######ooooo#######ooooo#######ooooo#######oo###...........................................",
    ".####oo###ooo#######ooooo#######ooooo#######ooooo#######ooooo#######oo###...........................................",
    ".####oo###ooo#######ooooo#######ooooo#######ooooo#######ooooo#######oo###...........................................",
    ".###oo####ooo#######oooooo######oooooo######oooooo######oooooo######oo###...........................................",
    ".###oo###ooooo######oooooo######oooooo######oooooo######oooooo######oo###...........................................",
    ".###oo###ooooo######oooooo######oooooo######oooooo######oooooo######oo###...........................................",
    ".###oo###ooooo######oooooo######oooooo######oooooo######oooooo######oo###...........................................",
    ".###ooo#oooooo#######ooooo#######ooooo#######ooooo#######ooooo#######o###...........................................",
    ".###oooooooooo#######ooooo#######ooooo#######ooooo#######ooooo###########...........................................",
    ".###oooooooooo#######ooooo#######ooooo#######ooooo#######ooooo###########...........................................",
    ".###oooooooooo#######ooooo#######ooooo#######ooooo#######ooooo##########............................................",
    ".####ooooooooo#######ooooo#######ooooo#######ooooo#######ooooo##########............................................",
    "..###ooooooooo#######ooooo#######ooooo#######ooooo#######ooooo##########............................................",
    "..###oooooo#oo#######ooooo#######ooooo#######ooooo#######ooooo##########............................................",
    "..####oooo#o#o#######ooooo#######ooooo#######ooooo#######ooooo#########.............................................",
    "..#####oooo#o########ooooo#######ooooo#######ooooo#######ooooo#########.............................................",
    "..#####ooooo#o#o#####ooooo#######ooooo#######ooooo#######ooooo#########.............................................",
    "..###o##ooooo#o#o####oooo########oooo########oooo########oooo##########.............................................",
    "..###oo###ooo##o#o#o#oooo########oooo########oooo########oooo##########.............................................",
    "..###ooo###oo###o###o##oo#######ooooo#######ooooo#######ooooo##########.............................................",
    "..###oooo##########o#o#o#o######oooo########oooo########oooo###########.............................................",
    "..###ooooo##########o#o#o#o#o#o#ooo#########ooo#########ooo############.............................................",
    "..###o##############oooo#o#o#o#o#o#o#o#o#o#ooooooo#####oo##############.............................................",
    "..###oo#################oo##o###o###o###o###oooooooo##################..............................................",
    ".####oo#####################oooooo#o#o#o#o#oooooooo###################..............................................",
    ".####oo###########oo#################ooooooo######################o###..............................................",
    ".####oo########ooooo#####o############################ooo#####oo#oo###..............................................",
    ".####oo####oooooooo###o#o#o#o####################ooooooo####o#o#o#####..............................................",
    ".####oooooooooooooo####o#o#o#o############oooooooooooooo###o#o#o#o####..............................................",
    ".####oooooooooooooo###o#o#o#o####.....####oooooooooooooo##o#o#o#o#o###..............................................",
    ".####ooooooooooooo###ooo#ooo#o###.....####ooooooooooooo###oo#ooo#oo###..............................................",
    ".####ooooooooooooo####o#o#o#o####.....####ooooooooooooo###o#o#o#o#o###....#...........#...........#.................",
    ".####oooooooooooo######o#o#o#o###.....####oooooooooooo#####o#o#o#o####...###.........###.........###................",
    ".####oooooooooooo#####o#o#o#o####.....####oooooooooooo######o#o#o#o###..#####.......#####.......#####...............",
    ".###ooooooooooooo#####oo#ooo#o###.....###ooooooooooooo#####o#ooo#oo###..######......######......######..............",
    ".###oooooooooooo######o#o#o#o####.....###oooooooooooo#######o#o#o#o###...######......######......######..........#..",
    ".############ooo##################....############ooo##################..######......######......######.........###.",
    ".############oo###################....############oo###################..###o###.....###o###.....###o###.......#####",
    ".############oo###################....############oo###################...###o###.....###o###.....###o###.....######",
    ".############oo###.###############....############oo###.###############...####o###...#####o###...#####o###...###o###",
    ".###oooooooooo####.####o#o#o#o####....###oooooooooo####.###o#o#o#o#####...###o#o###.#####o#o###.#####o#o###.###o####",
    ".###oooooooooo###..###o#o#o#o#####....###oooooooooo###..####o#o#o#o####....###o#o#####o###o#o#####o###o#o#####o#o##.",
    ".###ooooooooo####..###oo#ooo#o####....###ooooooooo####..###o#ooo#oo####....####o#o###o#o###o#o###o#o###o#o###o#o###.",
    ".###ooooooooo####..###o#o#o#o#####....###ooooooooo####..####o#o#o#o####.....##o#o#o#o#o###o#o#o#o#o###o#o#o#o#o####.",
    "####oooooooo####..#####o#o#o#o####...####oooooooo####..####o#o#o#o#####.....###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###.",
    "####ooooooooo####.####o#o#o#o#o####..####ooooooooo####.#####o#o#o#o#####....####o#o#o#o#####o#o#o#o#####o#o#o#o####.",
    "####################################.####################################....##o#o#o#o#o###o#o#o#o#o###o#o#o#o#o##..",
    "####################################.####################################....###o#o#o#o#####o#o#o#o#####o#o#o#o###..",
    "####################################.####################################....####o#o#o#######o#o#o#######o#o#o####..",
    "##########################################################################....##o#o#o#o#####o#o#o#o#####o#o#o#o###..",
    "##########################################################################....###o#o#o#######o#o#o#######o#o#o####..",
    "###########################################################################....###o#o#o##..###o#o#o##..###o#o#o##...",
    "###########################################################################....##o#o#o###..##o#o#o###..##o#o#o###...",
    ".####################################.####################################......#########...#########...#########...",
    "..################..################...################..################........#######.....#######.....#######....",
    "...##############....##############.....##############....##############............###.........###.........###....."
  ] };

  const neck = { x: 49, y: 2, rows: [
    "...................###..........................................................",
    "..................#######.................###...................................",
    ".................##########..............#####..................................",
    "................###o#ooo####............#######.................................",
    "...............###o#o#o#o####..........###o#o###................................",
    "...............###ooooooooo###........###o#o#o###...............................",
    "...............###o#o#o#o#o####......###o#o#o#o##...............................",
    "...............###oo#ooo#ooo####.....####o#o#o####..............................",
    "...............###o#o#o#o#o#o####....###o#o#o#o###..............................",
    "................##oooooooooooo###....##o#o#o#o#o##..............................",
    "................####o#o#o#o#o#o###...###o#o#o#o###..............................",
    ".................##o#ooo#ooo#ooo##..###o#o#o#o#o###.............................",
    ".................###o#o#o#o#o#o####.####o#o#o#o####.............................",
    "..................##ooooooooooooo##.###o#o#o#o#o###.............................",
    "..................####o#o#o#o#o#o#######o#o#o#o####.............................",
    "..................####oo#ooo#ooo#######o#o#o#o#o###.............................",
    "..................####o#o#o#o#o#o#######o#o#o#o###..............................",
    "..................#####ooooooooo#######o#o#o#o#o##..............................",
    "..................######o#o#o#o##ooo####o#o#o#####..............................",
    ".............##...#######ooo#####ooooo#o#o#o######..............................",
    "............####..########o#########oo##o#o#######..............................",
    "............#####.#####o##############o##########...............................",
    "............##########o#################o#########..............................",
    "............########oo#############################.............................",
    "............#######oo##########oo############ooo####............................",
    "............######ooooo#########ooo#########ooooo#####..........................",
    "............#####ooooooo#########oooo######oooooo######.........................",
    "............####ooooooooo#########oooooo##oooooo###o#####.......................",
    "...........####ooooooooooo#########oooooooooooo#####o#####......................",
    "...........###ooooo##oooooo#########ooooooo#ooo######o#####.....................",
    "......###.###ooooo####oooooo########ooooo#####oo######oo####....................",
    ".....########oooo######oooooo########ooo#######oo#####ooo#####..................",
    ".....#######oooo########oooooo########o####ooo##oo#####ooo#####.................",
    ".....######oooo##########oooooo############ooo##ooo#####oooo#####...............",
    ".....######ooo#############ooooo###########ooo##ooo######oooo#####..............",
    ".....#####oooooo############ooooo################ooo######oo#o#####.............",
    ".....#####ooooooo############ooooo##############ooooo#####oo#########...........",
    ".....####oooooooooo###########ooooo#############oooooo#####o#o#o######..........",
    ".....###oooooooooooo###########ooooo############ooooooo################.........",
    "....####oooo##ooooooo############oooo####ooo###ooooooo#####o#o#o#o#o####........",
    ".#######ooo#####ooooooo###########oooo##o#####oooooooo###################.......",
    "#######ooo#######ooooooo###########oooooooo#ooooooooo######o#o#o#o#o#o####......",
    "#######oo##########ooooooo##########ooooooooooooooooo######################.....",
    "######oo#############oooooo##########ooooooooooooooo#####o#o#o#o#ooo#o#o####....",
    ".#####o###############oooooo##########ooooooooooooo#############ooooo###o###....",
    ".####oooo###############oooooo########ooooooooooooo######o#o#o#ooooooo#o#####...",
    ".####oooooo###############ooooo######ooooooooooooo#####o########ooooo#########..",
    ".####oooooooo##############oooooo####ooooooooooooo#####o#o#o#o#o#ooo#o#o#oo###..",
    ".####oooooooooo##############ooooo##ooooooooooooo#####oo##################o####.",
    ".###ooooooooooooo##############ooooooooooooooooo######oo#o#o#o#o#o#o#o#o#o#o###.",
    "####ooooooooooooooo#############oooooooooooooooo#####oo####################o####",
    "####oooooooooooooooo##############ooooooooooooooo###oooo#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooo#############ooooooooooooooo#oooo####################oo###",
    "####oooooooooooooooooooo###########ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#oo###",
    ".###oo##oooooooooooooooooo########oooo###ooooooooooooo################ooo##oo###",
    ".###oo#####ooooooooooooooooo#####oooo######ooooooooooo#o#o#o#o#o#ooooooo#o#oo###",
    ".####o#######ooooooooooooooooo##oooo##########oooooooo########oooo#########o####",
    "..###o##########oooooooooooooooooooo############oooooo#o#o#o#o#o#o#o#o#o#o#o####",
    "..###o############ooooooooooooooooo####...########ooooo###################o####.",
    "..###################ooooooooooooo####......#########ooo#o#o#o#o#o#o#o#o#oo###..",
    "..####o#################ooooooooo####.........#########ooo###############o####..",
    "...###o###################ooooooo####............########ooo#o#o#o#o#o#o#####...",
    "...##########################ooo####...............#########ooo######o######....",
    "...################################...................########oooooo#######.....",
    "....##############################......................#################.......",
    "....########oo####################.........................#############........",
    "....########oooo#################............................#########..........",
    ".....#######ooooooo#############...............................####.............",
    ".....#######ooooooooo###########................................................",
    ".....########ooooooooooo#######.................................................",
    "......#######ooooooooooooo####..................................................",
    "......#######ooooooooooooo###...................................................",
    "......#######oooooooooooo####...................................................",
    ".......#######oooooooooo####....................................................",
    ".......#######ooooooooo####.....................................................",
    ".......####o##ooooo#######......................................................",
    "........###oo#o##########.......................................................",
    "........################........................................................",
    ".........############...........................................................",
    "..........########..............................................................",
    "...........###.................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 29, 1, 1);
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

  const { round:R, sin, cos, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,dip=pulse(t,5,24,36,54),chew=sin(t*PI/3)*pulse(t,32,36,61,68);
    const angle=1.04*dip+.04*chew;
    rotate(tail,23,55,.25*sin(t*PI/12));
    paint(body);
    rotate(neck,68,59,angle);
    if(t>28&&t<66){
      const x=68+R(48*cos(angle)+3*sin(angle)),y=59+R(48*sin(angle)-3*cos(angle));
      const len=max(4,R((66-t)*.43));
      stroke(x,y,x+2,y+len,3);
      stroke(x,y,x+10,y+len,2);
      stroke(x,y,x+9,y+len,0,'o');
    }
    return canvas;
  };
})();
return zebra_mono;
},
function(){
const armillary_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const axis = { x: 5, y: -8, rows: [
    "....................................................................................#..........................",
    "...................................................................................###.........................",
    "..................................................................................#####........................",
    ".................................................................................#######.......................",
    "................................................................................####o####......................",
    "................................................................................###o#o###......................",
    "...............................................................................###o#o#o###.....................",
    "..............................................................................####ooooo####....................",
    ".............................................................................#####ooo#o#####...................",
    ".............................................................................####ooo#ooo####...................",
    "............................................................................####o#o#o#o#o####..................",
    "...........................................................................####ooooooooooo####.................",
    "..........................................................................####o#ooo#o#o#o#o####................",
    ".......................................................#.................####ooo#ooo#ooo#oo####................",
    ".............................................#####################........####o#o#o#o#o#o#o####................",
    ".........................................#############################.....####ooooooooooo####.................",
    "......................................###################################...####o#o#o#o#o####..................",
    "...................................##########ooo#ooooooooooooo#ooo###############ooo#ooo#####..................",
    ".................................#########ooo#oo##ooo#ooo#ooo##oo#ooo#############o#o#o#####...................",
    "...............................#######oooo#ooooo##ooooooooooo#oooooo#oooo########ooooooo###....................",
    ".............................#######ooo#oo##ooo#o#o#ooooooo#o#o#ooo##oo#ooo#######o#o#o###.....................",
    "...........................######ooooooooo##ooooo#ooooooooooo#ooooo##ooooooo##oo###o#o####.....................",
    "..........................#####oo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o###o#o###o####......................",
    "........................#####oooooooooooooo#oo###################oo#ooooooo##o#ooo##o###.......................",
    ".......................#####o###ooo#ooo#oo###########################oo#oo##o#o#o#######.......................",
    "......................####oooo#oooooooo#################################oo###ooo#########......................",
    "....................######ooo#o#o#ooo#########...................###########o#o####o#######....................",
    "...................#####ooooooo#ooo#######...........................######ooo#o##ooooo#####...................",
    "..................####o##oo#ooo#o#######...............................###o#o#o###o#oo##o####..................",
    ".................####oooo#ooooo######..................................###oo#oo##oooo#oooo####.................",
    "................####o#ooo##oo######...................................####o#o#o###oo##ooo#o####................",
    "...............####ooooooo#o#####.....................................###o#ooo#####o#ooooo#o####...............",
    "..............####ooooo#ooo#####.....................................###o#o#o#######ooo#o#oo#####..............",
    ".............####ooooooooo####......................................#####ooo####.####ooo#ooo#o####.............",
    ".............###o#ooooooo####.......................................####o#o####...####o#oo##o#####.............",
    "............###oooooooo#####.......................................####ooo#o###....#####oo#o#o#o###............",
    "...........#####ooo#oo####.........................................###o#o#o###.......#####o###o#####...........",
    "..........####o#oooooo###.........................................###ooo#oo###........###o#o#o#######..........",
    "..........####oo##ooo###..........................................####o#o####..........#####o###o####..........",
    ".........###ooooo##o###..........................................####o#ooo###...........###o###o#o####.........",
    "........####ooo#ooo####..........................................###o#o#o###............######o###o####........",
    "........###ooooooo####..........................................###o#ooo####.............####o#o#o#o###........",
    ".......###ooo#ooo####...........................................####o#o####...............######o###o###.......",
    ".......###o##oooo###...........................................####ooo#####................####o########.......",
    "......###oo#o#######...........................................###o#o#o###.................#######o######......",
    "......###ooooo#o###...........................................###ooo#o###...................###o#o#o#o###......",
    ".....###o#ooo#o###............................................####o#o####....................###o###o#####.....",
    ".....###ooooooo###...........................................###oo#oo###.....................####o#o#o####.....",
    "....####ooo#oo###............................................###o#o#o###......................####o###o####....",
    "....###ooooooo###...........................................###o#ooo###.......................###o#ooooo###....",
    "....###oo#ooo###...........................................#####o#o####........................###ooo######....",
    "...###ooooooo###...........................................####ooo####.........................####o#o#o####...",
    "...###o#ooo#####..........................................####o#o#o###.........................#######o#####...",
    "...###oooooo###...........................................###ooo#o###...........................###o#o#o####...",
    "..####ooo#oo###..........................................###o#o#o####...........................####o###o####..",
    "..###o###oo###...........................................###oo#oo###.............................####o###o###..",
    "..###oo#######..........................................####o#o#####.............................############..",
    "..###oooooo###..........................................###o#ooo###..............................####o#o#o###..",
    ".###o#ooo#o###.........................................###o#o#o###...............................###o###o#####.",
    ".###oooooo###..........................................####ooo####................................###o#o#o####.",
    ".###ooo#oo###.........................................####o#o####.................................####o###o###.",
    ".######ooo###.........................................###ooo#o###.................................###o#o######.",
    ".###o########........................................###o#o#o###..................................############.",
    ".###oooooo###.......................................####oo#oo###..................................###o#o#o####.",
    ".###ooo#oo###.......................................####o#o####...................................####o###o###.",
    ".###oooooo###......................................###oo#ooo###...................................###o#o#o####.",
    ".###o#ooo####......................................###o#o#o###....................................######o#####.",
    ".###oooooo###.....................................###o#ooo####....................................###o#o#o####.",
    "####oooooo###.....................................####o#o####.....................................####ooooo####",
    ".###oooooo###....................................####ooo#o###.....................................###o#o#o####.",
    ".###o#ooo####....................................###o#o#o###......................................######o#####.",
    ".###oooooo###...................................###ooo#oo###......................................###o#o#o####.",
    ".###ooo#oo###...................................####o#o####.......................................####o###o###.",
    ".###oooooo###..................................###oo#oo####.......................................###o#o#o####.",
    ".###o########..................................###o#o#o###........................................############.",
    ".######ooo###.................................###o#ooo###.........................................###o#o######.",
    ".###ooo#oo###.................................####o#o####.........................................####o###o###.",
    ".###oooooo###................................####ooo####..........................................###o#o#o####.",
    ".###o#ooo#o###...............................###o#o#o###.........................................###o###o#####.",
    "..###oooooo###..............................###ooo#o###..........................................####o#o#o###..",
    "..###oo#######.............................#####o#o####..........................................#####o######..",
    "..###o###oo###.............................###oo#oo###...........................................####o###o###..",
    "..####ooo#oo###...........................####o#o#o###..........................................####o###o####..",
    "...###oooooo###...........................###o#ooo###...........................................###o#o#o####...",
    "...###o#ooo#####.........................###o#o#o####..........................................#######o#####...",
    "...###ooooooo###.........................####ooo####...........................................####o#o#o####...",
    "....###oo#ooo###........................####o#o#####...........................................###ooo######....",
    "....###ooooooo###.......................###ooo#o###...........................................###o#ooooo###....",
    "....####ooo#oo###......................###o#o#o###............................................####o###o####....",
    ".....###ooooooo###.....................###oo#oo###...........................................####o#o#o####.....",
    ".....###o#ooo#o###....................####o#o####............................................###o###o#####.....",
    "......###ooooooo###...................###o#ooo###...........................................###o#o#o#o###......",
    "......###oo#o#######.................###o#o#o###...........................................#######o######......",
    ".......###o###ooo###................#####ooo####...........................................####o########.......",
    ".......###o#o#ooo####...............####o#o####...........................................######o###o###.......",
    "........###ooooooo####.............####ooo#o###..........................................####o#o#o#o###........",
    "........####ooo#ooo####............###o#o#o###..........................................######o###o####........",
    ".........###ooooo##o###...........###ooo#o####..........................................###o###o#o####.........",
    "..........####o###ooo###..........####o#o####..........................................#####o###o####..........",
    "..........####o#oooooo###........###oo#ooo###.........................................###o#o#o#######..........",
    "...........#####ooo#o#####.......###o#o#o###.........................................#####o###o#####...........",
    "............###ooooo#oo#####....###o#ooo####.......................................#####oo#o#o#o###............",
    ".............###o#o#oo##o####...####o#o####.......................................######oo##o#####.............",
    ".............####o#ooo#o#o####.####ooo#####......................................####o#o#ooo#o####.............",
    "..............####oo##o###o#######o#o#o###.....................................#######o###oo#####..............",
    "...............####o#o#o#o#o#####ooo#o###.....................................#####o#o#o#o#o####...............",
    "................####o###o###o###o#o#o####...................................############o######................",
    ".................####o#o###o#o##oo#oo###..................................#######o#o###o#o####.................",
    "..................####o###o#####o#o#o###...............................#######o###o##########..................",
    "...................######o#o###o#ooo######...........................########o###o#o#o######...................",
    "....................############o#o###########...................###########o###o###o######....................",
    "......................#####o###ooo###o###################################o#o#o#o#o#o#####......................",
    ".......................#######o#o#o##oo###############################o##oo###o###o#####.......................",
    ".......................######ooo#o##oo#o#o###o###################o###o#o#ooo#o#o#o#####........................",
    "......................####o###o#o###o###o###o###o###o###o###o###o###o###o#o#o########..........................",
    "......................###ooo###oo##ooo#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#ooo#o######...........................",
    ".....................###o#o#o#########o#######o###o###oo##o###o###o###o###o#######.............................",
    "....................#####ooo###########o#o#o#o#o###o#o#o#o#o###o#o#o#o#o########...............................",
    "...................#####ooo#o###############o#######o##oo###o###o###o#########.................................",
    "...................###ooooooooo###.##########o#o#o#o#o#o#o#o#o#o#o##########...................................",
    "..................####o#o#o#o#o####...###################################......................................",
    ".................####ooooooo#ooo####.....#############################.........................................",
    "................####o#ooo#o#o#o#o####........#####################.............................................",
    "...............####oooooooooooooo####..................#.......................................................",
    "................####o#o#o#o#o#o#o####..........................................................................",
    ".................####ooo#ooo#ooo####...........................................................................",
    "..................####o#o#o#o#o####............................................................................",
    "..................####ooooooooo####............................................................................",
    "...................#####o#o#o#####.............................................................................",
    "....................###o#ooo#o###..............................................................................",
    "....................####o#o#o###...............................................................................",
    ".....................####ooo####...............................................................................",
    "......................####o####................................................................................",
    ".......................###o###.................................................................................",
    ".......................#######.................................................................................",
    "........................#####..................................................................................",
    ".........................###...................................................................................",
    "..........................#...................................................................................."
  ] };

  const far = { x: 5, y: 5, rows: [
    "...........................########...........................................................................",
    ".........................#############........................................................................",
    "........................################......................................................................",
    ".......................#####o#o#o#o#######....................................................................",
    ".......................###oo#ooo#ooo#o#####...................................................................",
    "......................####ooooooooo#o#o######.................................................................",
    "......................###oooooooooooooooo#####................................................................",
    ".......................###o#o#o#o#o#ooooo#o####...............................................................",
    ".......................####o#######o#ooooooo####..............................................................",
    "........................##############o#ooo#o####.............................................................",
    ".........................##############ooooooo#####...........................................................",
    "...........................#.......#######o#o#o#####..........................................................",
    ".....................................#####oo#ooo#####.........................................................",
    ".......................................#####o#o#o#####........................................................",
    "........................................#####oooooo####.......................................................",
    "..........................................####o#ooo#####......................................................",
    "...........................................####o#ooo#####.....................................................",
    "............................................####o#ooo#####............................#############...........",
    ".............................................####oooooo####......................#####################........",
    "..............................................####o#o#o####..................###########################......",
    "...............................................####o#ooo####..............############oo#ooo#ooo#oo#######....",
    "................................................####o#o#o####..........###########o#o#o#o#o#o#o#o#o#o######...",
    ".................................................####ooooo####......#########ooooooooooooooooooooooooooo####..",
    "..................................................####ooo#o####...########o#o#o#ooooooo#o#o#o#o#o#ooooo#o####.",
    "...................................................###oo#ooo###########o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "...................................................#####ooo#o#######o#o#o#ooooo#o#o#o#o#############o#ooo#o###",
    "....................................................####oooooo####oooooooooooooooo###################oooooo###",
    ".....................................................#####ooo#####o#ooooo#o#o###########################o####.",
    "......................................................####ooooo###oooooo#o#############............##########.",
    ".....................................................#####o#ooo###o#o#o###########...................#######..",
    "...................................................########oooooo##oo#########........................#####...",
    ".................................................#######o###o#o#o#########..............................#.....",
    "...............................................######ooo#o###ooo#o######......................................",
    "..............................................######o#ooo#o###ooo#o###........................................",
    "............................................#####ooooooooooo##ooooo####.......................................",
    "..........................................######o#ooo#o#o#######ooo####.......................................",
    ".........................................#####oo#ooo#ooo#########ooo####......................................",
    ".......................................#####o#o#ooo#o#######.###o#o#o####.....................................",
    ".....................................######ooooooooo######....###ooooo###.....................................",
    "....................................######o#ooo#o#######......####ooo#o###....................................",
    "..................................#####o#ooooooo######.........###ooooo###....................................",
    ".................................#####o#ooo#o#######...........#####ooo####...................................",
    "...............................#####ooooooooo#####..............###ooooo####..................................",
    "..............................######o#ooo#o#####.................###o#o#o###..................................",
    ".............................####ooooooo#######..................####ooo#o###.................................",
    "...........................#####o#ooo#o######.....................####ooo####.................................",
    "..........................#####ooooooo#####.......................###oooooo###................................",
    ".........................#####o#ooo#o#####.........................###o#o#o###................................",
    "........................#####oooooo#####...........................####o#ooo###...............................",
    "......................######ooo#o######.............................####ooo#####..............................",
    ".....................#####ooooooo####................................###ooooo###..............................",
    "....................####o#ooo#o#####.................................###o#ooo####.............................",
    "...................####o#ooo#o#####...................................###ooo#o###.............................",
    "..................####o#ooo#o####.....................................####ooo#o###............................",
    ".................####oooooo#####.......................................###ooooo###............................",
    "................####o#ooo######........................................###o#ooo####...........................",
    "...............####o#ooo#####...........................................###o#ooo###...........................",
    "..............####o#o#o#####............................................####ooo#o###..........................",
    ".............####oooooo####..............................................###ooooo###..........................",
    "............####o#o#o#####...............................................###o#o#o###..........................",
    "...........####o#ooo#####.................................................###ooo#o###.........................",
    "..........####o#o#o#####..................................................####ooo####.........................",
    ".........####ooooo#####....................................................###ooooo###........................",
    "........####o#o#o####......................................................###o#o#o###........................",
    ".......####o#ooo####.......................................................###oooooo###.......................",
    ".......###o#ooo####.........................................................####ooo####.......................",
    "......###oooooo####.........................................................###oooooo###......................",
    ".....#####ooo#####...........................................................###o#o#o###......................",
    ".....####ooo#####............................................................####ooo####......................",
    "....####ooo#o###.............................................................###o#ooo####.....................",
    "...####ooooo###...............................................................###ooooo###.....................",
    "...###o#o#o####...............................................................####ooo####.....................",
    "..###oooooo###................................................................###oooooo###....................",
    "..####ooo####..................................................................###o#o#o###....................",
    ".###oooooo###..................................................................###ooooo###....................",
    ".###o#o#o###....................................................................####ooo####...................",
    ".####ooo####....................................................................###o#ooo###...................",
    "####ooo####.....................................................................####ooo####...................",
    "###ooooo###.....................................................................###ooooo###...................",
    "####ooo####......................................................................###o#o#o###..................",
    "###o#ooo###......................................................................####ooo####..................",
    "####ooo####......................................................................###o#o#o###..................",
    "###ooooo###......................................................................###ooooo###..................",
    "####ooo#o###......................................................................####ooo####.................",
    ".####ooo####......................................................................###ooo#o###.................",
    ".#####o####.......................................................................####ooo####.................",
    "..####o####.......................................................................###ooooo###.................",
    "...#######........................................................................####ooo####.................",
    "....#####.........................................................................###ooo#o###.................",
    "......#............................................................................###o#o#o###................",
    "...................................................................................###ooooo###................",
    "...................................................................................###o#o#o###................",
    "...................................................................................###ooooo###................",
    "...................................................................................###o#o#o###................",
    "...................................................................................###ooooo###................",
    "...................................................................................###o#o#o###................",
    "...................................................................................###ooooo###................",
    "..................................................................................####ooo#o###................",
    "..................................................................................###ooooo###.................",
    "..................................................................................####ooo####.................",
    ".................................................................................####ooo#o###.................",
    "................................................................................####o#ooo####.................",
    "...............................................................................####oooooo###..................",
    "...............................................................................###o#ooo#####..................",
    "..............................................................................###oooooo####...................",
    "...............................................................................###o#o#####....................",
    "...............................................................................####oo####.....................",
    "................................................................................########......................",
    ".................................................................................######.......................",
    "...................................................................................##........................."
  ] };

  const near = { x: 6, y: 6, rows: [
    ".........................##...................................................................................",
    ".......................######.................................................................................",
    "......................########................................................................................",
    ".....................####oo####...............................................................................",
    "....................#####o#o###...............................................................................",
    "...................####oooooo###..............................................................................",
    "..................#####ooo#o###...............................................................................",
    "..................###oooooo####...............................................................................",
    ".................####ooo#o####................................................................................",
    ".................###ooooo####.................................................................................",
    ".................####ooo####..................................................................................",
    ".................###ooo#o###..................................................................................",
    "................###o#ooo####..................................................................................",
    "................###ooooo###...................................................................................",
    "................###o#o#o###...................................................................................",
    "................####ooo####...................................................................................",
    "................###o#o#o###...................................................................................",
    "................###ooooo###...................................................................................",
    "................###o#o#o###...................................................................................",
    "................####ooo####...................................................................................",
    "................###o#o#o###............................................................................#......",
    ".................###ooooo###.........................................................................#####....",
    ".................####ooo####........................................................................#######...",
    ".................###ooo#o###.......................................................................#########..",
    ".................####ooo####.......................................................................####o#####.",
    ".................###ooooo###......................................................................###ooooo###.",
    ".................####ooo####......................................................................###o#ooo####",
    "..................###ooooo###......................................................................###o#ooo###",
    "..................###o#o#o###......................................................................####ooo####",
    "..................###ooooo###......................................................................###ooooo###",
    "..................###o#o#o###......................................................................####ooo####",
    "...................###o#ooo###.....................................................................###o#ooo###",
    "...................####ooo####.....................................................................####ooo####",
    "...................###ooooo###....................................................................###ooooo###.",
    "...................####ooo####....................................................................###o#o#o###.",
    "....................####ooo####..................................................................###oooooo###.",
    "....................###o#o#o###..................................................................####ooo####..",
    "....................###oooooo###................................................................###oooooo###..",
    ".....................####ooo####...............................................................####o#o#o###...",
    ".....................###ooo#o###...............................................................###o#ooo####...",
    ".....................####ooo#o###.............................................................###o#ooo####....",
    "......................###ooooo###............................................................####ooooo###.....",
    "......................###o#o#o###...........................................................#####ooo#####.....",
    "......................###oooooo###.........................................................#####ooo#o###......",
    ".......................####ooo####.........................................................####ooo#o###.......",
    ".......................###oooooo###.......................................................###oooooo####.......",
    "........................###o#o#o###......................................................####o#o#o####........",
    "........................####ooo####....................................................#####ooo#o####.........",
    ".........................####ooo####..................................................#####o#o#o####..........",
    ".........................###ooooo###.................................................####oooooo####...........",
    "..........................###o#o#o###...............................................#####o#o#o####............",
    "..........................###ooooo###..............................................#####ooo#o####.............",
    "..........................###o#ooo####............................................#####o#o#o####..............",
    "...........................###ooooo###...........................................####oooooo####...............",
    "...........................####ooo#o###........................................######ooo#o####................",
    "............................####ooo####.......................................######ooo#o####.................",
    "............................###o#ooo####.....................................####o#ooo#o####..................",
    ".............................###ooooo###...................................#####ooooooo####...................",
    ".............................####ooo#o###.................................#####o#ooo#o####....................",
    "..............................###ooooo###................................####oo#ooo######.....................",
    "..............................#####ooo####.............................######o#ooo######......................",
    "...............................###ooooo####...........................#####ooooooo####........................",
    "................................###o#o#o###.........................#####o#ooo#o#####.........................",
    "................................####ooo#o###.......................#####ooooooo#####..........................",
    ".................................####ooo####.....................######o#ooo#o#####...........................",
    ".................................###oooooo###..................######oooooooo####.............................",
    "..................................###o#o#o###.................#####o#ooo#o######..............................",
    "..................................####o#ooo###..............#####oo#ooo#oo#####...............................",
    "...................................####ooo#####...........#######o#ooo#o#####.................................",
    "....................................###ooooo###.........######ooooooooo#####..................................",
    "....................................###o#ooo####......#######o#ooo#o######....................................",
    ".....................................###ooo#o###....######o#ooooooo######.....................................",
    ".....................................####o#o#o###.#######o#ooo#o#o#####.......................................",
    "......................................###ooooo########oooooooooo#####.........................................",
    ".......................................####ooo#######o#o#ooo#o######..........................................",
    ".......................................#####ooo###o#ooooooo#o#####............................................",
    "........................................###o#ooo###o#ooo#o######..............................................",
    "......................................######ooooo###ooooo######...............................................",
    ".....#..............................#########o#o#o###o#######.................................................",
    "...#####........................#########oo##oooooo########...................................................",
    "..#######...................###########o#o#o###ooo#o#####.....................................................",
    ".####o#####............#############oooooooo###ooooo####......................................................",
    ".####o###########################o#o#ooooo#o#####ooo#####.....................................................",
    "####ooo#o###################ooo#ooo#ooo#ooo#####oooooo####....................................................",
    "###o#ooo#o#############o#o#o#o#ooooo#o#o#o#######o#ooo#####...................................................",
    ".###ooooooooooooooooooooooooooooooooooo###########oooooo###...................................................",
    ".####o#ooooo#o#o#o#o#o#ooooooo#o#o#o########...####o#ooo####..................................................",
    "..####o#ooooooooooooooooooo#ooo#o#########......####ooo#o####.................................................",
    "...######o#o#o#o#o#o#o#o#o#o###########..........####o#o#o####................................................",
    "....#######ooooooooooooo############..............###oooooo####...............................................",
    "......###########################..................####o#o#o####..............................................",
    "........#####################......................#####ooo#o####.............................................",
    "...........#############............................#####ooo#o####............................................",
    ".....................................................####oooooo####...........................................",
    "......................................................#####ooo#o####..........................................",
    ".......................................................#####ooo#o#####........................................",
    "........................................................#####o#o#o#####.......................................",
    ".........................................................####ooooooo#####.....................................",
    "..........................................................#####o#o#o#######.......#...........................",
    "...........................................................#####ooooooo##############.........................",
    ".............................................................####o#ooo#o##############........................",
    "..............................................................####ooooooooo#######o####.......................",
    "...............................................................####o#ooooo#o#o#o#o#o###.......................",
    "................................................................#####oo#ooo#ooo#ooo#o###......................",
    ".................................................................######o#o#ooooooooo####......................",
    "...................................................................#####oooooooooooo###.......................",
    "....................................................................#######o#o#o#o#####.......................",
    "......................................................................################........................",
    "........................................................................#############.........................",
    "...........................................................................########..........................."
  ] };

  const earth = { x: 28, y: 28, rows: [
    "................................#................................",
    ".........................###############.........................",
    "......................#####################......................",
    "...................#############o#############...................",
    ".................###############################.................",
    "................######o#o#o#o#o#o#o#o#o#o#o######................",
    "..............#######o###o###oooooo##o###o#########..............",
    ".............#####o#o#o#ooooooooooooo#o#ooo#o#o#####.............",
    "............##########ooooooooooooo######ooo#########............",
    "...........#####o#o#ooooooooooooo#o#o#o#o#ooooo#o#####...........",
    "..........#######o#ooooooooooooooo###o###ooooooo#o#####..........",
    ".........###o#o#ooooooooooooooooooo#o#o#o#ooooooo#o#o###.........",
    "........########oooooooo#ooo#ooo#ooo#######o#ooo#o#######........",
    ".......#####ooooooooooooooooooooooo#o#o#o#ooooooooo#o#####.......",
    "......#######oooooooooooooooooo##o###o###o#oooooooo##o#####......",
    "......####o#ooooooooooooooooo#o#o#o#o#o#ooooooooooooo#o####......",
    ".....#######oooo#ooo#ooo#ooo##########oo#ooo#ooo#ooo########.....",
    "....####o#ooooooooooooooooooo#o#o#o#ooooooooooooooooo#o#o####....",
    "....#####o#ooooooooooooooooo#o###ooooooooooooooooooooo###o###....",
    "...#####o#ooooooooooooooooo#o#o#o#ooooooooooooooooooooo#o#####...",
    "...######ooooooo#ooo#ooo#oo#######oo#ooo#ooo#ooo#ooo#oo#######...",
    "...###o#ooooooooooooooooooo#o#o#o#ooooooooooooooooooooooo#o###...",
    "..###o##oooooooooooooooooo###o###ooooooooooooooooooooooo#o#####..",
    "..####o#ooooooooooo#o#o#o#o#o#o#o#ooooooo#ooooooooooooo#o#o####..",
    "..#####o#ooo#ooo#ooo##############oo#ooo#####ooo#ooo###########..",
    ".###o#ooooooooooooooo#o#o#o#o#o#ooooooo#o#o#ooooooo#o#o#o#o#o###.",
    ".####o#ooooooooooooo#o###o###o##oooooo###o###ooooo###o###o######.",
    ".###o#o#ooooooooooooo#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".########ooo#ooo#ooo##########oo#ooo############################.",
    ".###o#o#ooooooooooooo#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o###ooooooooooo#o###o##oooooooooo###o###o###o###o###o######.",
    ".###o#o#o#ooooooooooo#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o###.",
    "###########o#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#####################",
    ".###o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###.",
    ".####o###o###ooooooooooooooooooooooooooooooo#o###o###o##########.",
    ".###o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#####o###.",
    ".##################o#ooo#ooo#oo##ooo#ooo#ooo####################.",
    ".###o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o###o#o###.",
    ".####o###o###o###o###ooooooooooooooooooooooo#o###o###o##########.",
    ".###o#o#o#o#o#o#o#o#ooooooooooooo#ooooooooooo#o#o#o#o#####o#o###.",
    "..###################ooo#ooo#ooo###o#ooo#ooo###################..",
    "..####o#o#o#o#o#o#o#ooooooooooooo#ooooooooooooo#o#o#o#####o####..",
    "..###o###o###o###o###oooooooooo##o#ooooooooooooooo#######o#####..",
    "...###o#o#o#o#o#o#o#ooooooooooo#o#ooooooooooooooooo#####o#o###...",
    "...##################ooo#ooo#######o#ooo#ooo#ooo##############...",
    "...#####o#o#o#o#o#o#ooooooooo#o#o#ooooooooooooooo#o#####o#####...",
    "....#####o###o###o###ooooooooo###o#ooooooooooooo#o#######o###....",
    "....####o#o#o#o#o#o#o#ooooooo#o#o#ooooooooooooo#o#####o#o####....",
    ".....##################o#ooo#######o#ooo#ooo#oo#############.....",
    "......####o#o#o#o#o#o#o#ooooo#o#o#ooooooooooooo#####o#o####......",
    "......#######o###o###o##oooo#o###o#ooooooooooo#######o#####......",
    ".......#####o#o#o#o#o#o#ooooo#o#o#ooooooooo#######o#o#####.......",
    "........##################oo#######o#oo##################........",
    ".........###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#######o#o#o###.........",
    "..........#######o###o###o###o###o###o#######o###o#####..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#########o#o#o#####...........",
    "............#########################################............",
    ".............#####o#o#o#o#o#o#o#########o#o#o#o#####.............",
    "..............#######o###o###o#######o###o#########..............",
    "................######o#o#o#o#o#o#o#o#o#o#o######................",
    ".................###############################.................",
    "...................#############o#############...................",
    "......................#####################......................",
    ".........................###############.........................",
    "................................#................................"
  ] };

  const sun = { x: -14, y: -15, rows: [
    "..............#..............",
    ".............###.............",
    "............#ooo#............",
    "......###..##o#o##..###......",
    ".....#o#o###ooo#o###ooo#.....",
    ".....##o#o#o#o#o#o#o#o##.....",
    ".....#oooo#########oooo#.....",
    ".....##o#############o##.....",
    "....##o####ooooooo####o##....",
    ".####o###ooooooo#ooo###o####.",
    "#ooooo##ooooooooooooo##ooooo#",
    "#o#o#####ooooooo#o#o#####o#o#",
    "#oo#o##ooooooooooooooo##ooo##",
    ".##o###o#ooooooo#ooo#o###o##.",
    "..#oo##ooooooooooooooo##oo#..",
    "..#o###o#o#ooo#o#o#o#o####...",
    "..##o##ooooooooooooooo##oo#..",
    ".##o###o#ooo#ooo#ooo#o###o##.",
    "#oooo##ooooooooooooooo##oooo#",
    "#o#o#####o#o#o#o#o#o#####o#o#",
    "#oo#oo##ooooooooooooo###ooo##",
    ".####o###ooo#ooo#ooo###o####.",
    "....##o####ooooooo####o##....",
    ".....##o#############o##.....",
    ".....#o#oo##########ooo#.....",
    ".....##o#o#o#o#o#o#o#o##.....",
    ".....#ooo###ooooo###ooo#.....",
    "......###..##o#o##..###......",
    "............#oo##............",
    ".............###.............",
    "..............#.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 27, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,a=t*PI/36;
    const u=57*cos(a),v=19*sin(a),turn=-.53;
    const x=60+R(u*cos(turn)-v*sin(turn)),y=60+R(u*sin(turn)+v*cos(turn));
    paint(axis);
    paint(far);
    if(sin(a)<0)paint(sun,x,y);
    paint(earth);
    paint(near);
    if(sin(a)>=0){
      paint(sun,x,y);
      if(t>12&&t<24)glint(x-4,y-4,8);
    }
    return canvas;
  };
})();
return armillary_mono;
},
function(){
const oden_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pot = { x: -5, y: 31, rows: [
    "...............#####################################################################################################...............",
    "..............#######################################################################################################..............",
    ".............#########################################################################################################.............",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "............###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###............",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "...........####ooo#oooooooooooooooooooooooooooooooooooooooooo##o#o#o##oooooooooooooooooooooooooooooooooooooooooooo#o####...........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........####o#ooo###########################################o#ooo##########################################oo#ooo####...........",
    "...........###o#o#o#############################################o#o#############################################o#o#o###...........",
    "...........####ooo###o#o#o#o#o#o#o#################o#o#o#o#o###o#o#o###o#o#o#o#o#######o#######o#o#o#o#o#o#o####oo#oo###...........",
    "..........####o#o#o###o#o#o#o#o#o#########o#########o#o#o#o#o###o#o###o#o#o#o#####ooooo#ooooo#####o#o#o#o#o#o###o#o#o####..........",
    "..........####oo#oo##o#o#o#o#o######ooooooooooooo######o#o#o###o#ooo###o#o#o####ooo#########ooo####o#o#o#o#o#o###ooo#####..........",
    "..........####o#o#######o###o#####ooo#ooo#ooo#ooo#oo####o###o###o#o#####o######ooo###########ooo####o###o###o#####o#o####..........",
    "..........###o#ooo###o#o#o#o###ooooooooooooooooooooooo###o#o###o#o#o###o#o###oooo####o#o#o####oooo###o#o#o#o#o###o#ooo###..........",
    "..........####o#o#####o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo###o#o###o#o###o#o####ooo####o#o#o#o####ooo####o#o#o#o#####o#o####..........",
    "..........###ooo#o###o#o#o###ooooooooooooo#ooooooooooooo###o###o#ooo###o#o##ooo###oo#ooo#ooo####ooo##o#o#o#o#o###ooo#o###..........",
    ".........#####o#o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#####o##oooo###o#ooo#o#o#o###oooo####o###o#####o#o#####.........",
    ".........####o#oo####o#o###ooooooooooooooo#ooooooooooooooo#####o#o#o###o###oooo##o#ooo#o#o#o#o##oooo###o#o#o#o#####ooo####.........",
    ".........###o#o#o###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o#o###o#o##oooo###o#o#o#o#o#o###oooo##o#o#o#o#o###o#o#####.........",
    ".........####ooo#####o#o###ooooooooooooooo#ooooooooooooooo#####o#ooo###o###ooo###ooo#ooo#ooo#oo##ooo###o#o#o#o####oo#oo###.........",
    ".........###o#o#o###o#####ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#####o#o#######ooooo###o#o#o#o#o#o###ooooo###o###o#####o#o#o###.........",
    "........####oo#oo##o#o#o###ooooooooooooooooooooooooooooooo#####o#o#o###o###oooo##o#o#o#o#o#o#o##oooo###o#o#o#o#o###ooo#####........",
    "........####o#o#o###o#o#o###ooo#ooo#ooo#o#o#ooo#ooo#ooo#oo##o###o#o###o#o##oooo###o#o#o#o#o#o###oooo##o#o#o#o#o###o#o#o####........",
    "........#####ooo###o#o#o###ooooooooooooooooooooooooooooooo#####o#ooo###o###oooo###oo#ooo#ooo####oooo###o#o#o#o#o###o#oo####........",
    "........####o#o#####o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#####o##ooooo####o#o#o#o####ooooo####o###o#######o#o####........",
    "........###ooo#o###o#o#o#####ooooooooooooooooooooooooooo#######o#o#o###o#o##ooooo####o#o#o####ooooo##o#o#o#o#o#o###ooo#o###........",
    ".......#####o#o###o#o#o#o#####o#ooo#ooo#ooo#oo##ooo#ooo#####o###o#o###o#o####ooooo###########ooooo####o#o#o#o#o#o###o#o#####.......",
    ".......####o#ooo###o#o#o###o###oooooooooooooo###oooooo###o#####o#ooo###o#o###oooooo#########oooooo###o#o#o#o#o#o###o#ooo####.......",
    ".......#####o#o#####o###o###o#####ooo#ooo#oo######oo####o###o###o#o#####o######oooooooo#oooooooo####o###o###o###o###o#o#####.......",
    ".......####ooo#####o#o#o####oo######ooooooo############oo######o#o#o###o#o#o####ooooooooooooooo####o#o#o#o#o#o#o####oo#oo###.......",
    ".......###o#o#o#############o#o#o#############o#####o#o#o#######o#o###############ooooooooooo#######################o#o#o###.......",
    "......####oo#oo##############ooo#oo##########o#o##oo#ooo#######o#ooo###################o#############################ooo#####......",
    "......####o#o#o###o#o#o#o#o###o#o#o#o#o#####o#######o#o###o#o###o#o###o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#####o#o####......",
    "......#####ooo###ooooooooooo####oo#ooo#####o#o#o###oo####oooo##o#o#o##ooooooooooooooooo#ooooooooooooooooooooooooooo##o#oo####......",
    "......####o#o###o#o#o#o#o#o#o#####o#o#####o#o#o#o#######o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####......",
    "......###ooo#o###oooooooooooooo##########o#o#o#o######ooooooo##o#ooo##ooooooooooooooooooooooooooooooooooooooooooooo##ooo#o###......",
    "......####o#o#####o#o#o#o#o#o#o#o#######o###o###o###o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####......",
    ".....####o#ooo#########################o#o#o#o#o#o#############o#o#o#################################################o#ooo####.....",
    ".....#####o#o###o#####################o#o#ooo#o#o#o#############o#o###############################################o###o#o#####.....",
    ".....####ooo#####o#o#o#o#o#o#o#o#o###o#o#ooo#o###o#####o#o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o####.....",
    ".....###o#o#o###o###o###o###o###o###o###oo##o###o#######o###o###o#o#####o###o###o###o###o###o###o###o###o###o###o#####o#o#o###.....",
    ".....###oo#oo####o#o#o#o#o#o#o#o###o#o#ooo#o###o#o#o###o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo####.....",
    "....####o#o#o###o#o#o#o#o#o#o#o###o#o#ooo#o###o#o#o#####o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####....",
    "....#####ooo###o#o#o#o#o#o#o#o###o#o#ooo#o###o#o#o#o#####o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo####....",
    "....####o#o#o###o###o###o###o###o###oo##o###o###o###o###o###o###o#o####oooooooooooooooo#o###o###o###o###o###o###o#####o#o#o####....",
    "....###ooo#o###o#o#o#o#o#o#o###o#o#ooo#o###o#o#o#o#o#o###o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###....",
    "....####o#o#####o#o#o#o#o#o###o#o#ooo#o###o#o#o#o#o#o#####o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####....",
    "....###o#ooo###o#o#o#o#o#o###o#o#ooo#o###o#o#o#o#o#o#o###o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###....",
    "...#####o#o#####o###o###o###o###ooo#o###o###o###o###o#######o###o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o#o#####...",
    "...####ooo#o###o#o#o#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o####...",
    "...###o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####...",
    "...###oo#oo####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo####...",
    "...###o#o#o#####o###o###o###o#o#o###o###o###o###o###o###o###o###o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###...",
    "..#####ooo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo####..",
    "..####o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####..",
    "..####oo#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####..",
    "..####o#o#######o###############################################o#o#####o###o###o###o###o###o###o###o###o###o###o###o#####o#o####..",
    "..###o#ooo###o#o#o#o###########################################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###..",
    ".#####o#o#######################################################o#o#######################################################o#o#####.",
    ".####ooo#oo####################################################o#ooo#####################################################ooo#o####.",
    ".#####o#o#o#####################################################o#o#####################################################o#o#o#####.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####oo#ooo#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########ooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#o##ooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooooooooo###ooo#ooo#ooo#oo####",
    "####o###############o#o#o#o#o#########################################################################o#o#o#o#################o####",
    "###ooo#o#o#o#o#o#o##oooo#oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#oooo###o#o#o#o#o#o#o#####",
    "####o#o###o###o#####o#######o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#####o###o###o###o####",
    "###o#o#o#o#o#o#o#o##o#######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#oo####",
    "####o###############o###o###o#####oooooooooo###########oooo#################ooooooooooooooooo###########o#o###################o####",
    "###ooo#o#o#o#o#o#o#####ooo#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####o#o#o#o#o#o#o#####",
    "####o#o###o###o#####o###o###o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#######o###o###o###o####",
    "###o#o#o#o#o#o#o#o##o#######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#oo####",
    "####o###############o#######o#########################################################################o#####o#################o####",
    "###ooo#o#o#o#o#o#o##oooo#oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#oooo###o#o#o#o#o#o#o#####",
    "####o#o###o###o#####o#o#o#o#o#####o###############################o###o###o###o###o###o###o###o###o###o#o#o#o#####o###o###o###o####",
    "###o#o#o#o#o#o#o#o##ooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o#o###ooooooooo###o#o#o#o#o#o#oo####",
    "####o###############o#o#o#o#o#########################################################################o#o#o#o#################o####",
    "###ooo#o#o#o#o#o#o##ooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#####",
    "####o#o###o###o#####o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#####o###o###o###o####",
    "###o#o#o#o#o#o#o#o##ooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#oo####",
    "####o#########################################################################################################################o####",
    "###ooo#ooo#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########ooo#ooo#ooo#ooo#####",
    "###################################################################################################################################",
    ".#################################################################################################################################.",
    "..###############################################################################################################################..",
    "...#############################################################################################################################..."
  ] };

  const fishCake = { x: 58, y: 18, rows: [
    ".............................................#.....",
    "...........................................#####...",
    "..........................................#######..",
    ".........................................####o####.",
    "........................................#####o####.",
    "........................................###oo#oo###",
    ".......................................####o#o#o###",
    ".......................................###o#ooo###.",
    "......................................#####o#o####.",
    "......................................####ooo####..",
    ".....................................####o#o#o###..",
    ".....................................###ooo#o###...",
    "....................................###o#o#o####...",
    "....................................###oo#oo###....",
    "...................................####o#o#o###....",
    "...................................###o#ooo###.....",
    "..................................###o#o#o####.....",
    "..................................####ooo####......",
    "..................................###o#o#o###......",
    ".................................###ooo#o###.......",
    "................................#####o#o####.......",
    "................................###oo#oo###........",
    "...............................####o#o#o###........",
    "...............................###o#ooo###.........",
    "..............................#####o#o####.........",
    "..........................########ooo####..........",
    ".......................##############o###..........",
    "......................#########o#########..........",
    "...................#######oo#ooo#ooo######.........",
    "..................######ooooooooooooooo####........",
    ".................######o#o#o#o###o#o#o#o####.......",
    "................######ooooo#########ooooo####......",
    "...............######ooo#o###########ooo#o####.....",
    "...............#####ooooo#############ooooo###.....",
    "..............#######o#o###############o#o####.....",
    "..............###o##oooo###############oooo###.....",
    ".............######o#oo##################ooo###....",
    ".............###oo##oooo###############oooo###.....",
    "............#####o###o#o###############o#o####.....",
    "............###ooo##ooooo#############ooooo###.....",
    "...........####o#####ooo#o###########ooo#o#####....",
    "...........###ooo#o###ooooo#########ooooo#######...",
    "..........#####o#o#####o#o#o#o###o#o#o#o###o####...",
    ".........####oo#o#o#o###ooooooooooooooo###o####....",
    ".........####o#o###o######oo#ooo#ooo#####o####.....",
    "........####ooo#o#o#o#o########o########oo####.....",
    "........###o#o###o###o###o###########o###o###......",
    ".......####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".......####o###o###o###o###o###o###o###o####.......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "......###o###oo##o###o###o###o#o#o###o#####........",
    ".....####oo#ooooo#o#o#o#o#o#o#o#o#o#o#o###.........",
    ".....######ooooo###o###o###o#o#o###o######.........",
    "....####o#ooooo#o#o#o#o#o#o#o#ooo#o#o####..........",
    "....#####o#ooo###o###o###o###o###o#######..........",
    "...####oo#ooo#o#o#o#o#o#o#o#ooo#o#o#o###...........",
    "...####o#oooo##o###o###o###o#o#o###o####...........",
    "..####ooooooo#o#o#o#o#o#o#ooo#o#o#o####............",
    "..###o#oooo##o###o###o###o#o#o###o#####............",
    ".####ooooo####o#o#o#o#o#ooo#o#o#o#o###.............",
    "#####ooooo#########o###o#o#o###o#####..............",
    "###oooooooo########oo#o#o#o#o#o#o####..............",
    ".####o#o#o#o###########o#o###o######...............",
    "..###oooooooooo############ooooo####...............",
    "..#####o#o#o#o#o#o#################................",
    "...####oooooooooooooo##############................",
    "....#####o#o#o#o#o#o#o#o#o########.................",
    ".....#####oooooooooooooooooooo###..................",
    "......#####o#o#o#o#o#o#o#o#o#####..................",
    ".......######oooooooooooooooo###...................",
    "........#######o#o#o#o#o#o#o####...................",
    ".......###o########oooooooo####....................",
    ".......####o#o################.....................",
    "......####ooo################......................",
    "......###o#o#o##############.......................",
    ".....###ooo#oo###..................................",
    ".....####o#o####...................................",
    "......####oo####...................................",
    "......#########....................................",
    ".......#######.....................................",
    "........#####......................................",
    "..........#........................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 27, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,lift=pulse(t,6,23,37,56);
    paint(pot);
    rotate(fishCake,83,61,.18*lift,R(7*lift),-R(30*lift));
    for(const start of [22,32]){
      const age=t-start;
      if(age<0||age>9)continue;
      const y=56+R(age*age*.3);
      disk(75,y,5);
      disk(75,y-1,2,'o');
    }
    return canvas;
  };
})();
return oden_mono;
},
function(){
const pipeorgan_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const casework = { x: -4, y: -3, rows: [
    "...............................................................###...............................................................",
    "..............................................................#####..............................................................",
    ".............................................................########............................................................",
    "...........................................................###########...........................................................",
    ".........................................................#######o#######.........................................................",
    "........................................................#####o###o#######........................................................",
    "......................................................#####################......................................................",
    ".....................................................########################....................................................",
    "...................................................#########o#ooo#oo##########...................................................",
    "..................................................#########o#o#o#o#######o######.................................................",
    "................................................######o#o###ooooooo#o###o#o######................................................",
    "..........#...................................#########o###ooooo#o#o###o###o#######...................................#..........",
    ".........###.................................#######o#o#o##oooooo#o#o##oo#o#o#o######................................###.........",
    "........#####..............................######o###ooo###ooooo#o#######oo##o########..............................#####........",
    "........#####.............................######o#o#ooo#o###ooooooo#o###o#ooo#o#o######.............................#####........",
    ".......#######..........................#######o##ooo##o###ooooo#o#o###o###ooooo#########..........................#######.......",
    "......####o####.......................######o#o#ooo#o#o#o###############o#o#o#ooo#o#o######.......................####o####......",
    "......###o#o###......................########o#ooo###o###################o###o##oo###o######......................###o#o###......",
    ".....####ooo####....................######o#oo####################################ooo#o#######...................####ooo####.....",
    "....#####ooo#####.................#########oo##############ooooo#o#o###############oo##o#######.................#####ooo#####....",
    "....###oo#ooo####...............######o#o#oo###oo#ooo#o####oooooooooo#####ooo#ooo###ooo#o#o######...............###oo#ooo####....",
    "...####o#o#o#o####.............######o###oo####o#o#o#o#####ooooooooo#####o#o#o###o###ooo#o#########............####o#o#o#o####...",
    "..####ooooooooo####..........#######o#ooo#o###ooooo#o#o#####ooooooo#o###ooooooo#o###o#o#ooo#o#######..........####ooooooooo####..",
    "..#####ooo#o#o#####.........#######o#ooo###o###ooooo###o###ooooo#o#o#####ooooo#o#######o#ooo###o######........#####ooo#o#o#####..",
    ".#####ooo#ooo#oo####......######o#o#ooo#o#o###ooooooo#o####oooooo#o#o###ooooo#o#o###o#o#o#ooo#o#o######......#####ooo#ooo#oo####.",
    "#####o#o#o#o#o#o####....#########ooo#o###o#####ooooo#o#####ooooo#o#######ooooo###o#######o###oo##o#######...#####o#o#o#o#o#o####.",
    ".####ooooooooooo####...#######o#ooo#o#o#o#####ooooo#o#o#####ooooooo#o###ooooooo#o#######o#o#o#ooo#o#o#####...####ooooooooooo####.",
    "..#####o#o#o#o#####...#####o###oo##o###o#######ooooo###o###ooooo#o#o#####ooooo#o###########o###ooo#o########..#####o#o#o#o#####..",
    "..####ooo#ooo#o####.######o#ooo#o#o#o#o####################oooooo#o#o#####################o#o#o#o#ooo#o###########ooo#ooo#o####..",
    "...####o#o#o#o###########o##oo###o###o#####################ooooo#o###########################o###o##oo###o#########o#o#o#o####...",
    "...####ooooooo##########o#ooo#o#o###########################ooooooo#o###############o###########o#o#ooo#o#o########ooooooo###....",
    "....#####o#o###########ooooo###o###############ooooo###o###ooooo#o#o#####ooooo#o###################o##ooo##o#########o#o#####....",
    "...#####o#ooo#######o#ooo#o#o#o###ooo#ooo#####ooooooooo####oooooo#o#o###ooooooooo#####ooo#ooo#####o#o#o#ooo#o#######o#ooo#####...",
    "..#######o#o#########oo##o###o###o#o#o#o#o####ooooooooo####ooooo#o######oooooooooo###o#o#o#o#o#######o###ooo#o#######o#o#######..",
    ".##################oooo#o#o#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o#####o#o#o#oooo##################.",
    "#######################o###o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o###########o###o#####################",
    "###oo#ooo#ooo#ooo###o#o#o#o#######ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o#########o#o#o##oo#ooo#ooo#ooo####",
    "###o#o#o#o#o#o#o#o###o###o#######ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o###########o#####o#o#o#o#o#o#o#o###",
    "###ooooooooooooooo##o#o##########oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###########o#o##ooooooooooooooo###",
    "#################################ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o###############o#####################",
    ".###################o#########o###############ooooooo#o####oooooo#o#o###ooooo#o#o#################o#o###########################.",
    "..###ooooo#o###o#############o#################ooooo#o#####ooooo#o#######ooooo###o###############o###o###########ooooo#o###o####.",
    "..####ooo#o#o#o###############o###############ooooo#o#o#####ooooooo#o###ooooooo#o#################################ooo#o#o#o#####.",
    "..###ooooo#o###o#################ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#####################ooooo#o###o####.",
    "..####ooo#o#o#o#######ooo#ooo####oooooooooo###ooooooo#o####oooooo#o#o###ooooo#o#o####oooooooooo####oo#ooo#o#######ooo#o#o#o#####.",
    "..###ooooo#o###o#####o#o#o###o###ooooooooo#####ooooo#o#####ooooo#o#######ooooo###o###ooooooooo#####o#o#o#o#######ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o#######ooo#o#o#o#####.",
    "..###ooooo#o###o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o#####ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o###o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#######ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o###o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o#####ooooo#o###o####.",
    "..####ooo#o#o#o###################ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###############o###ooo#o#o#o#####.",
    "..###ooooo#o###o#################ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o###################ooooo#o###o####.",
    "..####ooo#o#o#o##################oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###############o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o#####ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooooooo#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooooo###o###ooo#o#o#o#####.",
    "..###ooooo#o###o####oooooooooo###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o####ooooooooo######ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o###o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o#####ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o###o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####ooooo###o###ooooo#o#o#####ooooo#o#####ooooo#o#######ooooo###o###ooooo#o#o#####ooooo#o#######ooooo#o###o####.",
    "..####ooo#o#o#o#####ooooooo#o####oooooo#o#o###ooooo#o#o#####ooooooo#o###ooooooo#o####oooooo#o#o###ooooo#o#o###o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####o#o#o#o#####o#o#o#o#######o#o#o###o###o#o#o#o#o#####o#o#o#o#####o#o#o#o#######o#o#o###o#####ooooo#o###o####.",
    "..####ooo#o#o#o#####o#ooo#o#o#####ooo#ooo#o###ooo#ooo#o####oo#ooo#o#o###o#ooo#o#o#####ooo#ooo#o###ooo#ooo#o###o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####o#o#o###o###o#o#o#o#o#####o#o#o#o#####o#o#o#o#######o#o#o###o###o#o#o#o#o#####o#o#o#o#######ooooo#o###o####.",
    "..####ooo#o#o#o###############################################################################################o###ooo#o#o#o#####.",
    "..###ooooo#o###o#################################################################################################ooooo#o###o####.",
    "..####ooo#o#o#o###############################################################################################o###ooo#o#o#o#####.",
    "..###ooooo#o###o#################################################################################################ooooo#o###o####.",
    "..####ooo#o#o#o###############################################################################################o###ooo#o#o#o#####.",
    "..###ooooo#o###o#################################################################################################ooooo#o###o####.",
    "..####ooo#o#o#o###############################################################################################o###ooo#o#o#o#####.",
    "..###ooooo#o###o#################################################################################################ooooo#o###o####.",
    "..####ooo#o#o#o###############################################################################################o###ooo#o#o#o#####.",
    "..###ooooo#o###o#################################################################################################ooooo#o###o####.",
    "..####ooo#o#o#o#####o#ooo#ooo#####ooo#ooo#o###ooo#ooo#oo###oo#ooo#ooo###o#ooo#ooo#####ooo#ooo#o###ooo#ooo#oo##o###ooo#o#o#o#####.",
    "..###ooooo#o###o#####o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#####ooooo#o###o####.",
    "..####ooo#o#o#o#####oooooooooo###oooooooooo###oooooooooo###oooooooooo###oooooooooo###oooooooooo###oooooooooo##o###ooo#o#o#o#####.",
    ".##################o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####################.",
    "####################ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo####################",
    "###o#o#o#o#o#o#o#o###o#ooo#ooo#####ooo#ooo#####ooo#ooo#o#o##oo#ooo#oo####o#ooo#ooo#####ooo#ooo#####ooo#ooo#o###o#o#o#o#o#o#o#o###",
    "###ooooooooooooooo###oooooooooo#o#ooooooooo#o##oooooooooo#o#ooooooooo#o##oooooooooo#o#ooooooooo#o##oooooooooo##ooooooooooooooo###",
    "###o#o#o#o#o#o#o#o#####o#o#o###o###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###o###o#o#o###o###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o###",
    "####################o#ooooooo#o#o#ooooooo#o#o#o#ooooooo#o#o#ooooooo#o#o#o#ooooooo#o#o#ooooooo#o#o#o#ooooooo#o####################",
    ".###############################################################################################################################.",
    "..####ooo###############################################################################################################o#o#####.",
    "..###oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####.",
    "..####ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#####.",
    "..###oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o####.",
    "..####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "..###oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.",
    "..####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "..###oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####.",
    "..####ooo###############################################################################################################o#o#####.",
    "..###ooooo#############################################################################################################o###o####.",
    "..####ooo#o#o######################################################################################################oo#o#o#o#####.",
    "..###ooooo#o#######################################################################################################ooo#o###o####.",
    "..####ooo#o#o######################################################################################################oo#o#o#o#####.",
    "..###ooooo#o#######################################################################################################ooo#o###o####.",
    "..####ooo#o#o######################################################################################################oo#o#o#o#####.",
    "..###ooooo#o#######################################################################################################ooo#o###o####.",
    "..####ooo#o#o######################################################################################################oo#o#o#o#####.",
    "..###ooooo#o#######################################################################################################ooo#o###o####.",
    "..####ooo#o#o######################################################################################################oo#o#o#o#####.",
    "..###ooooo#o#######################################################################################################ooo#o###o####.",
    "..####ooo#o#o######################################################################################################oo#o#o#o#####.",
    "..###o#o#o#o#o#####################################################################################################o#o#o#o#o####.",
    "..####o#o#o#o#######################################################################################################o#o#o#o#####.",
    "..###o#o#o#o#o#####################################################################################################o#o#o#o#o####.",
    "..####o#o#o#o#######################################################################################################o#o#o#o#####.",
    "..###o#o#o#o#o#####################################################################################################o#o#o#o#o####.",
    "..####o#o#o#o#######################################################################################################o#o#o#o#####.",
    "..###o#o#o#o#o#####################################################################################################o#o#o#o#o####.",
    ".###############################################################################################################################.",
    "#################################################################################################################################",
    "###oo#ooo#ooo######################################################################################################oo#ooo#ooo####",
    "###o#o#o#o#o#o#####################################################################################################o#o#o#o#o#o###",
    "###ooooooooooo#####################################################################################################ooooooooooo###",
    "#################################################################################################################################",
    ".###############################################################################################################################.",
    "..###o#o#o#o#o#####################################################################################################o#o#o#o#o####.",
    "..####o#o#o#o#######################################################################################################o#o#o#o#####.",
    "..##############################################################################################################################.",
    "..##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.",
    "..##############################################################################################################################.",
    "...############################################################################################################################..",
    "....##########################################################################################################################...",
    ".....########################################################################################################################...."
  ] };

  const key = { x: 12, y: 92, rows: [
    ".############.",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#oooooooooooo#",
    "#o#o#o#o#o#o##",
    "##ooo#ooo#ooo#",
    "###o#o#o#o#o##",
    ".############."
  ] };

  const sharp = { x: 21, y: 92, rows: [
    ".#######.",
    "#########",
    "##o######",
    "###o#####",
    "##o######",
    "###o#####",
    "##o######",
    "###o#####",
    "##o######",
    "###o#####",
    "#########",
    "#########",
    "#########",
    "#########",
    ".#######."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 23, 1, 1);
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

  const { round:R, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,keyIndex=[0,2,4,6,5,3,1,2][floor(t/8)];
    const held=pulse(t%8,0,2,5,7);
    paint(casework);
    for(let i=0;i<7;i++){
      paint(key,14*i,keyIndex===i?R(4*held):0);
      if(i===keyIndex&&held>.1){
        const x=21+13*i;
        for(let j=0;j<8;j++)stroke(x-4,64+j,x+4,64+j,0,'o');
        if(held===1)glint(x,67,8);
      }
    }
    for(const i of [0,1,3,4,5])paint(sharp,14*i);
    return canvas;
  };
})();
return pipeorgan_mono;
},
function(){
const moonlake_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 171;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shore = { x: -6, y: 6, rows: [
    ".....................................................................#########............................................................",
    ".................................................................#################........................................................",
    "..............................................................#######################.....................................................",
    "............................................................#########ooooooooo#########...................................................",
    "..........................................................#######ooo#ooo#ooo#ooo#o#######.................................................",
    "........................................................######ooooooooooooooooooooooo######...............................................",
    ".......................................................######ooooooooooooooooooooo#o#o######..............................................",
    "......................................................####ooooooooooooooooooooooooooooooo####.............................................",
    ".....................................................####ooooooooooooooooooooooooooooooo#o####............................................",
    "....................................................####ooooooooooooooooooooooooooooooooooo####...........................................",
    "...................................................####ooooooooooooooooooooooooooooooooo#o#o####..........................................",
    "..................................................###ooooooooooooooooooooooooooooooooooooooooo###.........................................",
    ".................................................####ooooooooooooooooooooooooooooooooooooooo#oo###........................................",
    "................................................####ooooooooooooooooooooooooooooooooooooooooooo####.......................................",
    "...............................................####ooooooooooooooooooooooooooooooooooooooooo#o#o####......................................",
    "...............................................###ooooooooooooooooooooooooooooooooooooooooooooooo###......##..............................",
    "..............................................###ooooooooooooooooooooooooooooooooooooooooooo#ooo#o###....####.............................",
    "..............................................###ooooooooooooooooooooooooooooooooooooooooooooooooo###..#######............................",
    ".............................................####ooooooooooooooooooooooooooooooooooooooooooooo#o#o#############...........................",
    ".............................................###ooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#####..........................",
    "............................................###o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####ooo#####.........................",
    "............................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooo#####........................",
    "............................................###ooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#ooooooo#####.......................",
    "...........................................###oooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooo#####......................",
    "...........................................###oooooooooooooooooooooooooooooooooooooooooooooooooo#o####oooooooooo####......................",
    "..................................##.......###ooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#ooo####.....................",
    ".................................####......####ooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooo##o#######.....................",
    "................................######....###ooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#ooo#o#o#o####.....................",
    "..............................#########...###ooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o#o#o###o######....................",
    ".............................#####o#####..###oooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#o#o#o#o#####....................",
    "............................#####ooo#####.###o#oooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o###o###o####....................",
    "...........................#####ooooo########ooooooooooooooooooooooooooooooooooooooooooooooooo####o#ooo#o#o#o#o#o#o####...................",
    "..........................#####oooooo########oooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o###o###o#######...................",
    ".........................###o#ooooooooo######oooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o####...................",
    ".........................####oooooooooo######o#oooooooooooooooooooooooooooooooooooooooooooo######o###o###o###o###o######..................",
    "........................####ooo#ooooooooo####ooooooooooooooooooooooooooooooooooooooooooooo####o#ooo#o#o#o#ooo#o#o#o#####..................",
    "........................###o###o##oooooo######oo#oooooooooooooooooooooooooooooooooooooooo######o#o#o###o##oo###o###o#####.................",
    "........................####o#o#o#ooo#ooo#####oooooooooooooooooooooooooooooooooooooooooo####o#ooo#o#o#o#o#o#o#o#o#o#o#####................",
    ".......................######o###o#o#o#ooo#####o#oooooooooooooooooooooooooooooooooooooo######o#o#o###o###o###o###o###o#####...............",
    ".......................###o#o#o#o#o#ooo#ooo###oooooooooooooooooooooooooooooooooooooooo##o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####..............",
    ".......................####o###o###o#o#o#o#o###o#oooooooooooooooooooooooooooooooooooo######o#o#o#o#o###o###o###o###o###o#####.............",
    "......................####o#o#o#o#o#o#ooo#o####oooooooooooooooooooooooooooooooooooooo###o#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#####............",
    "......................###o###o###o###o#o#o#o#####o#ooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#o#o###o###o###o###o#####...........",
    "......................####o#o#o#o#o#ooo#ooo#o####ooooooooooooooooooooooooooooooooooo####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".....................######o###o###o###o#o#o######oo#ooooooooooooooooooooooooooooooo###o#o#o#o#o###o#o#o###o###o###o###o###o####..........",
    ".....................#####o#o#o#ooo#o#o#o#ooo#o####oooooooooooooooooooooooooooooooo###o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####..........",
    "...........##.......#########o###o###o###o#o#o#######o#oooooooooooooooooooooooooooo##o###o#o#o###o###o###o###o###o###o###o######..........",
    "..........####.....#########o#o#o#o#o#o#o#o#ooo#o####ooooooooooooooooooooooooooooo####o#ooo#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o######.........",
    ".........#####....#########o###o###o###o###o#o#o######oo#ooooooooooooooooooooooooo#####o###o##oo##oo###o###o###o#######o###o#####.........",
    ".........#####...###o#####o#o#o#o#o#o#o#o#ooo#ooo#o####oooooooooooooooooooooooooo###o#ooo#o#ooo#ooo###o#o#o#o#o#o#o###o#o#o#######........",
    "........#######.#####o###########o###o###o#o#o#o#o#######o#o#oooooooooooooooooooo####o#o#o###o###o#######o###o###o#######o########........",
    ".........#####.###o#o#########o#o#o#ooo#o#o#ooo#ooo#o###oooooooooooooooooooooooo##o#ooo#o#ooo#o#o#o###o#o#o#o#o#o#o###o#o##########.......",
    "........#######################o###o#ooo###o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#oo####o#o#o#ooo###o#######o###o###########o###########.......",
    "........############o###########o###o#o#o#ooo#ooo#o#o####oooooooooooooooooooo###o#o#o#o#ooo#o#o#o#o###o#o#o#o###o#######o#o#########......",
    ".......##############################o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o###o###o#######################o##########......",
    "........######################o#####o#ooo#o#o#o#ooo#o#o###ooooooooooooooooo###o#o#o#o#o#o#o###o#o#########o#############o###########......",
    "........###############o###############o###o###o#o#o###o#####ooo#ooo#ooo#o#####o###o###o#######o###########o###########o###o###o#####.....",
    ".......#############o#o#############o#o#ooo#o#o#o#ooo#o#######ooooooooooo###o#o#o#o#o#o#o#####o#o###############o#######o#o#o###o####.....",
    ".....################o###############o###o###o#o#o#o#o###########o#o#o#o#####o###o###o###########o#######################o#######o####....",
    "....##################################################################################################################################....",
    "...###################################################################################################################################....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..#################################################################################################o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "..####ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..######################################################################################################################################..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..#######################################################################################oooooooooooo####################################.",
    ".#######o###o###o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.",
    ".########################################################################################################################################.",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    ".#########################################################################################################################################",
    ".#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#oo##o###o########.",
    ".#######################################################################################################################################..",
    ".#####o###o###ooo#ooo#ooo#ooo#oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####...",
    ".######################################################################################################################################...",
    ".###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oooooooooooooooooo##o######...",
    ".#####################################################################################################################################....",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.....",
    "#####################################################################################################################################.....",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######......",
    "####################################################################################################################################......",
    "######o##oooooooooooooooooooooooooooooooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####.......",
    "##################################################################################################################################........",
    ".#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#o###o###o####.........",
    "..###############################################################################################################################.........",
    "...#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..........",
    "....###########################################################################################################################...........",
    "......######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#############............",
    "........###################o#o#o#o#o#o#o#o#o#####################################################o#o#o#o#o#o#o###############.............",
    ".........#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########...............",
    "..........#############################################################################################################...................",
    "............########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...................",
    "..............########################################################################################################....................",
    "...............#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######....................",
    "................#####################################################################################################.....................",
    ".................#############################################################o#ooo#ooo#ooo#########################......................",
    "..................#################################################################################################.......................",
    "...................###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################...........................",
    "....................###################################################################################...................................",
    ".....................#############################################################################........................................",
    "......................############################################################################........................................",
    ".........................#################o###ooo#ooo#ooo#o###o###o###o###o###o###o###o###o######.........................................",
    "................................################################################################..........................................",
    "......................................#########################################################...........................................",
    "..........................................###################################################.............................................",
    "...........................................###o###o###o###o###o###o###o###o###o###o#########..............................................",
    "............................................###############################################...............................................",
    ".............................................#############################################................................................",
    "..............................................##########################################..................................................",
    "...............................................###############o###o#################......................................................",
    "..................................................##############################..........................................................",
    ".......................................................######################.............................................................",
    "...........................................................##############.................................................................",
    "................................................................#####....................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 24, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,a=t*PI/36;
    paint(shore);
    for(let i=0;i<8;i++){
      const swing=4.3*sin(2*a+1.3*i),w=R((41-3.8*i)*(.83+.25*cos(4*a+i)));
      const x=R(66-w/2+swing),y=72+5*i,gap=R(2.2*((t+5*i)%13));
      for(let j=0;j<w;j++){
        if(j>=gap&&j<gap+4)continue;
        dot(x+j,y,'o');
        if(i<6&&j>=4&&j<w-4)dot(x+j,y+1,'o');
        if(i<3&&j%4!==0)dot(x+j,y-1,'o');
      }
    }
    if(t>8&&t<17)glint(47,83,6);
    if(t>40&&t<50)glint(72,98,5);
    return canvas;
  };
})();
return moonlake_mono;
},
function(){
const alarmclock_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const dial = { x: 8, y: 2, rows: [
    "...............................................###########...............................................",
    ".........................................#######################.........................................",
    "......................................#############################......................................",
    "...................................############ooooooooooo############...................................",
    "................................#########o#o#o#o#o#o#o#o#o#o#o#o#########................................",
    "..............................########ooooooooooooooooooooooooooooo########..............................",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "..........................######ooooooooooooooooooooooooooooooooooooooooo######..........................",
    ".........................######o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o######.........................",
    ".......................#####oooooooooooooo#####################oooooooooooooo#####.......................",
    "......................#####o#o#o#o#o#o#############################o#o#o#o#o#o#####......................",
    ".....................####oooooooooo#############....#....#############oooooooooo####.....................",
    "....................#####o#o#o#o#########################################o#o#o#o#####....................",
    "..................#####oooooooo###########################################oooooooo#####..................",
    ".................######o#o#o#################################################o#o#o######.................",
    "................####ooooooo#################o#o#o#o#o#o#o#o#o#################ooooooo####................",
    "...............####o#o#o#o###############o###o###o###o###o###o###o#############o#o#o#o####...............",
    "...............###ooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooooooo###...............",
    "..............###o#o#o#############ooo#o###o###o###o###o###o###o###o###o###########o#o#o###..............",
    ".............####ooooo##########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########ooooo####.............",
    "............#####o#o#########ooooooooo###o###o###o###o###o###o###o###o###o###########o#o#####............",
    "...........####ooooo########ooooooooo#o#o#o###################o#o#o#o#o#o#o#o########ooooo####...........",
    "...........####o#o#o######ooooooo##o###o###########################o###o###o#########o#o#o####...........",
    "..........###oooooo#####ooooooo#o#o#o######oo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#####oooooo###..........",
    "..........###o#o#o#####ooooo#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#########o###o###o#####o#o#o###..........",
    ".........###oooooo####ooooo#o#o######oo#ooo##################oo#ooo#######o#o#o#o#o####oooooo###.........",
    ".........####o#o####ooooo##o#######o#o#o#########################o#o#o#####o###o###o#####o#o####.........",
    "........###ooooo###oooooo#o#o#####ooo#######ooooooo###ooooooo######oo#oo####o#o#o#o#o####ooooo###........",
    "........###o#o####oooo###o#####o#o######oooooooooo#####oooooooooo######o#o###o###o###o#####o#o###........",
    ".......###oooo###oooo#o#o#####o#o#####oooooooooooo#####oooooooooooo#####ooo#####o#o#o#o####oooo###.......",
    ".......####o#o##oooo###o#####o#o####oooooooooooooo#####oooooooooooo######o#o#######o###o###o#o####.......",
    "........###oo##oooo#o#o####oo#####oooooooooooooooo#####ooooooooooo#########oo#####o#o#o#o###oo###........",
    "........#######ooo###o#####o####oo##oooooooooooooo#####ooooooooooo###o#######o#######o###o#######........",
    ".........#####ooo#o#o####oo####oo####ooooooooooooo#####oooooooooo###ooo######oo#####o#o#o#o#####.........",
    "..........###oooo##o#####o####oooo###oooooooooooooo###oooooooooo###o#o#o#######o#######o###o###..........",
    ".........###ooooo#o####oo###ooooooo###oooooooooooooo#oooooooooo###ooo#oo###oo###o#####o#o#o#o###.........",
    "........####ooo##o#####o###oooooooo####ooooooooooooooooooooooooo###o#o#o###ooo###o#######o#######........",
    "........###oooo#o####oo###oooooooooo###oooooooooooooooooooooooooo###ooo###ooooo###o#####o#o#o####........",
    ".......####ooo#o#####o###oooooooooooo#ooooooooooooooooooooooooooo####o###ooooooo###o###o###o######.......",
    "......####ooooo#o##oo###oooooooooooooooooooooooooooooooooooooooooo#######oooooooo##oo###o#o#o#o####......",
    "......###ooooo#####o####ooooooooooooooooooooooooooooooooooooooooooo#####ooooooooo####o###o###o#####......",
    ".....#####ooo#o###o####oooooooooooooooooooooooooooooooooooooooooooo####ooooooooooo###oo###o#o#o#####.....",
    ".....####oooo####o#o##oooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooo##o#o###o###o####.....",
    ".....###ooooo#####o##oooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooo##oo####o#o#o###.....",
    "....#####ooo#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####o###o###....",
    "....####ooo#o###oo##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o###o#o#o####....",
    "...####ooooo###o####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o####o#####o######...",
    "...###o#ooo#o##oo##ooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo##o###o#o#o#o###...",
    "...#####ooo####o###ooooo####ooooooooooooooooooooooooooooooooooooooooooooooooo####ooooo###o###o###o####...",
    "..####ooooo###o###ooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo##oo###o#o#o####..",
    "..#####ooo#o###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####o###o###..",
    "..####ooooo###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o#o#o####..",
    "..###o#ooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####o#####..",
    ".#####ooooo##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#o#o#####.",
    ".#####oooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###o####.",
    ".###o#ooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o#o#o###.",
    ".####ooooo###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####o######.",
    ".###o#ooo###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#o#o###.",
    ".#####ooo####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o###o####.",
    ".###o#ooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o#o#o###.",
    ".####ooooo###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####o######.",
    ".###o#ooo###oo##o######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o###o###o#o#o###.",
    ".#####ooo####o##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########o###o###o####.",
    "####o#ooo##oo############ooooooooooooooooooooooooooooooooooooooooooooooooooooooo############o###ooo#o####",
    ".####o#o#o###o##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########o#####o######.",
    ".###o#o#o###oo##o######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o###o###ooo#o###.",
    ".######o#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#o#o####.",
    ".###o#o#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###ooo#o###.",
    ".####o###o###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####o######.",
    ".###o#o#o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###ooo#o###.",
    ".######o#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#o#o####.",
    ".###o#o#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###ooo#o###.",
    ".####o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####o######.",
    ".#####o#o#o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#ooo#####.",
    "..#####o#####o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###o###..",
    "..####o#o#o###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o#o#o####..",
    "..###o###o#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o##oo#####..",
    "..####o#o#o###o###ooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo##oo###o#o#o####..",
    "...####o###o###o###ooooo####ooooooooooooooooooooooooooooooooooooooooooooooooo####ooooo###o#####o######...",
    "...###o#o#o#o##oo##ooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo##o###o#ooo#o###...",
    "...######o#####o####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o####o###o#o#o####...",
    "....####o#o#o###oo##o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###o#ooo####....",
    "....###o###o#####o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o###o#####....",
    ".....###o#o#o#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo####o#o#o###.....",
    ".....####o###o###o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#####o######.....",
    ".....#####o#o#o###o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo###o#ooo#####.....",
    "......#####o###o###o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#####o#o#o###......",
    "......####o#o#o#o##oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o#o#ooo####......",
    ".......######o###o###o###oooooooooooo#ooooooooooooooooooooooooooooo#oooooooooooo###o#####o##oo####.......",
    "........####o#o#o####oo###oooooooooo###ooooooooooooooooooooooooooo###oooooooooo###o#####o#ooo####........",
    "........#######o#######o###oooooooo####ooooooooooooooooooooooooooo####oooooooo###o#####o###o#####........",
    ".........###o#o#o#o####oo###ooooooo###oooooooooooooo#oooooooooooooo###ooooooo###o#####o#o#o#o###.........",
    "..........###o###o#######o####oooo###oooooooooooooo###oooooooooooooo###oooo####o#####o###o#####..........",
    "..........####o#o#o#o####oo####ooo###ooooooooooooo#####ooooooooooooo####oo###oo#####o#o#ooo####..........",
    "...........####o###o#######o####ooo#oooooooooooooo#####oooooooooooooo##oo####o#####o###o######...........",
    "............####o#o#o#o####oo#####oooooooooooooooo#####oooooooooooooooo####oo#####o#o#ooo####............",
    ".............####o###o#######o#o####oooooooooooooo#####oooooooooooooo####o#o#####o###o######.............",
    ".............#####o#o#o#o#####o#o#####oooooooooooo#####oooooooooooo#####ooo#####o#o#ooo#####.............",
    "..............#####o###o###o###o#o######oooooooooo#####oooooooooo######o#o#####o###o#######..............",
    ".............#######o#o#o#o#o#####ooo#######ooooooo###ooooooo######oo#oo####o#o#o#ooo#######.............",
    ".............########o###o###o#####o#o#o#########################o#o#o#######o###o##########.............",
    "............####oo####o#o#o#o#o######oo#ooo##################oo#ooo#######o#o#ooo#o####oo####............",
    "............###o#o#o###o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#######o###o#o#o#####o#o#o###............",
    "...........####oo#ooo###o#o#o#o#o#o#o######oo#ooo#ooo#ooo#ooo#######o#o#o#o#ooo#o###o#ooo#####...........",
    "...........####o#o#o#o#######o###o###o###########################o###o###o#o#o#####o#o#o#o####...........",
    "..........####ooooooooo#####o#o#o#o#o#o#o#o###################o#o#o#o#ooooo#o#####ooooooooo####..........",
    ".........####o#o#o#o#o#########o###o###o###o###o###o###o###o###o###o#o#o###o#######o#o#o#o#o####.........",
    ".........###o#ooo#ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o##########oo#ooo#ooo###.........",
    "........#####o#o#ooo#####..######o###o###o###o###o###o###o###o###o###o########..#####ooo#o#o#####........",
    "........###oooooooooo###....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....###oooooooooo###........",
    ".......####o#o#ooooo####......#########o###o###o###o###o###o###o###########......####ooooo#o#o####.......",
    ".......###ooo#oooooo###..........###########o#o#o#o#o#o#o#o#o###########..........####ooooooo#o###.......",
    "......#####o#o#ooo#####............###################################............#####ooo#o#o#####......",
    ".....####oooooooooo###................#############################................###oooooooooo####.....",
    ".....####o#o#ooooo####....................#####################....................####ooooo#o#o####.....",
    ".....###o#ooooooo####...............................#...............................####ooooo#ooo###.....",
    "....###o#o#ooooo####.................................................................####ooooo#o#o###....",
    "....###ooooooooo####.................................................................####ooooooooo###....",
    ".....####o#o#o#o###...................................................................###o#o#o#o####.....",
    ".....###o#ooo#o####...................................................................####ooo#ooo###.....",
    ".....####o#o#o####.....................................................................####o#o#o####.....",
    "......#####o#####.......................................................................#####o#####......",
    ".......#########.........................................................................#########.......",
    "........#######...........................................................................#######........",
    "...........#.................................................................................#..........."
  ] };

  const left = { x: 2, y: -1, rows: [
    "........................########....................",
    "....................################................",
    "..................####################..............",
    "...............#########################............",
    "..............########o#o#o#o#o#o#########..........",
    "............#########o###o###o###o#########.........",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#####........",
    "..........#####o#o#o#o#o#ooooo#o#o#o#o#o#######.....",
    ".........#####o#o#o#ooooooooooooooo#o#o#o########...",
    "........#####o###ooooooooooooooooooooo###o########..",
    ".......#####o#o#ooooooooooo#ooooooooooo#o####oo####.",
    "......#####o#o#ooooooo#o#o#o#o#o#ooooooo####oooo###.",
    ".....#####o#o#ooooooooooo#o#o#o#o#o#oooo###oooo#####",
    "....#####o###o#o#o#o#o###o###o###o###o####oooo#####.",
    "....####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o###ooooo######.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#######..",
    "...###o#o#ooooooo#o#o#o#o#o#o#o#o#o###oooo#######...",
    "..#######o#o#o###o###o###o###o###o###oooo#######....",
    "..####o#o#o#ooo#o#o#o#o#o#o#o#o#####oooo#######.....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o####ooooo######.......",
    ".###o#o#ooooo#o#o#o#o#o#o#o#o####oooo#######........",
    ".####o###o#o#o###o###o###o#####ooooo#######.........",
    "####o#o#ooo#o#o#o#o#o#o#o#o###oooo########..........",
    "#####o#o#o#o#o#o#o#o#o#o#o###oooo########...........",
    "####o#ooooo#o#o#o#o#o#o#o###oooo#######.............",
    "#####o#o#o###o###o###o#####oooo#######..............",
    "####o#o#o#o#o#o#o#o#o####oooo#######................",
    "###o#o#o#o#o#o#o#o#o####oooo#######.................",
    "####o#ooo#o#o#o#o#o####oooo#######..................",
    "#####o###o###o###o####oooo#######...................",
    "####o#o#o#o#o#o#o###ooooo######.....................",
    "#####o#o#o#o#o#####oooo#######......................",
    "####o#o#o#o#o####ooooo#######.......................",
    ".####o###o######oooo########........................",
    ".#####o#o#o####oooo########.........................",
    ".####o#o#o####oooo#######...........................",
    "..####o#o####oooo#######............................",
    "...########ooooo######..............................",
    "...#######oooo#######...............................",
    "....#####oooo#######................................",
    ".....###oooo#######.................................",
    "....#####oo#######..................................",
    ".....###########....................................",
    ".....##########.....................................",
    "......########......................................",
    ".......######.......................................",
    ".........##........................................."
  ] };

  const right = { x: 67, y: -1, rows: [
    "....................########........................",
    "................################....................",
    "..............####################..................",
    "............#########################...............",
    "..........#########o#o#o#o#o#o########..............",
    ".........#######o###o###o###o###o#######............",
    "........#####o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".....#######o#o#o#o#o#ooooo#o#o#o#o#o#####..........",
    "...########o#o#o#ooooooooooooooo#o#o#o#####.........",
    "..##########o##ooooooooooooooooooo##o#######........",
    ".####oo####o#ooooooooooooooooooooooo#o#o#####.......",
    ".###oooo####ooooooo#o#o#o#o#o#ooooooo#o#o#####......",
    "#####oooo###oooo#o#o#o#o#o#ooooooooooo#o#o#####.....",
    ".#####oooo######o###o###o###o#o#o#o#o###o#######....",
    ".######ooooo###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####....",
    "..#######oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...#######oooo###o#o#o#o#o#o#o#o#o#ooooooo#o#o###...",
    "....#######oooo#####o###o###o###o###o#o#o###o#####..",
    ".....#######oooo#####o#o#o#o#o#o#o#o#o#ooo#o#o####..",
    ".......######ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........#######oooo####o#o#o#o#o#o#o#o#ooooo#o#o###.",
    ".........#######ooooo###o###o###o###o###o#o#o######.",
    "..........########oooo###o#o#o#o#o#o#o#ooo#o#o#o####",
    "...........########oooo###o#o#o#o#o#o#o#o#o#o#o#####",
    ".............#######oooo###o#o#o#o#o#o#o#ooooo#o####",
    "..............#######oooo#######o###o###o#o#o#######",
    "................#######oooo####o#o#o#o#o#o#ooo#o####",
    ".................#######oooo####o#o#o#o#o#o#o#o#o###",
    "..................#######oooo####o#o#o#o#o#ooo#o####",
    "...................#######oooo######o###o###o###o###",
    ".....................######ooooo###o#o#o#o#o#o#o####",
    "......................#######oooo#####o#o#o#o#o#####",
    ".......................#######ooooo####o#o#o#o#o####",
    "........................########oooo####o###o######.",
    ".........................########oooo####o#o#o#####.",
    "...........................#######oooo####o#o#o####.",
    "............................#######oooo####o#o####..",
    "..............................######ooooo###o#####..",
    "...............................#######oooo#######...",
    "................................#######oooo#####....",
    ".................................#######oooo###.....",
    "..................................#######oo#####....",
    "....................................###########.....",
    ".....................................##########.....",
    "......................................########......",
    ".......................................######.......",
    ".........................................##........."
  ] };

  const hammer = { x: 47, y: -5, rows: [
    ".....#################.....",
    "...#####################...",
    "..#######################..",
    ".#####o#o#o#o#o#o#o#o#####.",
    ".####ooo#ooo#ooo#ooo#oo###.",
    "####ooooooooooooooo#o#o####",
    "###ooooooooooooooooooo#o###",
    "####o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo###",
    "####o#o#o#o#o#o#o#o#o#o####",
    ".###oo#ooo#ooo#ooo#ooo####.",
    ".#####o#o#o#o#o#o#o#o#####.",
    "..#######################..",
    "...#####################...",
    ".....#######oo########.....",
    ".........###o#o###.........",
    ".........####oo###.........",
    ".........###o#o###.........",
    ".........###oo####.........",
    ".........###o#o###.........",
    ".........####oo###.........",
    ".........###o#o###.........",
    ".........###oo####.........",
    ".........###o#o###.........",
    ".........####oo###.........",
    ".........###o#o###.........",
    ".........###oo####.........",
    ".........###o#o###.........",
    ".........####oo###.........",
    ".........###o#o###.........",
    "..........###o###..........",
    "..........#######..........",
    "...........#####...........",
    ".............#............."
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
    const t=frame%64,onset=pulse(t,2,24,51,63),d=t>=24&&t<51?sin(t*PI/2):0;
    paint(dial);
    rotate(left,31,28,.17*d);
    rotate(right,89,28,-.17*d);
    rotate(hammer,60,22,.59*d);
    stroke(60,65,60,36,2);
    const a=-.99+onset*1.52;
    stroke(60,65,60+R(24*sin(a)),65-R(24*cos(a)),4);
    disk(60,65,9);
    disk(60,64,6,'o');
    disk(60,65,3);
    return canvas;
  };
})();
return alarmclock_mono;
},
function(){
const digspot_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 177;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const mound = { x: -6, y: 58, rows: [
    "....................................................#..........................#.....................................................",
    "...................................................###........................###....................................................",
    "..................................................#####......................#####...................................................",
    "..................................................##o###............##.......######............##....................................",
    "..............................#..........##.......###o###..........####......##o####..........####...................................",
    ".............................###........####.....###o#o########################oo###........#######..................................",
    "............................#####......##############o#o#######################o#o#######.#####o###..................................",
    "............................##o###.....###o#########ooo###########o##o##########ooo##########oo###...................................",
    "...................##.......###o###...#####o#########o#o###o#o###o#o###o#######o#o#o#######o#o###....................................",
    "..................####......##ooo##.#######oo#######o#ooo##o###oo#o###ooo###o##oo#ooo#####ooo####....................................",
    ".................#######....###o#o###########o#o#####o#o#o###o#o#o#####o#o#####o#o#o#o###o#o#o####...................................",
    ".................###o#####..##o#oo######o####oo#oo##ooo#ooo#ooo#oo##o###ooo#o###ooo#ooo#ooo#o#######.................................",
    "..................###o#########o#o#####o#####o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#o#o#########................................",
    "...................###oo######ooo#oo######oo##ooo#ooo#ooo#ooo#ooo##oo#o###ooo#ooooooo#ooo#oo##ooo#####...............................",
    "...................####o#o#####o#o#o###o#o#o###o#o#o#o#ooo#o#o#o#######o#o#o#o#o#ooo#o#o#o#########o###............##................",
    "....................####ooo###ooooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#oo##o#o#ooo#ooooooo#ooo#ooo#o###o###..........####...............",
    ".............#......###o#o#o#o#ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#ooo#o###o#o#o###o#o###.......#######..............",
    "............###......###o#ooo#ooooooo#ooo#o###o#o#ooo#ooo#ooo#ooo#o###ooo##oo#ooo#ooooo####oo######oo#o###....#####o###..............",
    "...........#####......###o#o#o#o#ooo#o#o#o#######o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#oo##o#####o#o#o#o#####..####o####...............",
    "...........##o###......##oo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo###o#o#o#o#o#ooo#ooo#ooo###o#####o###ooo#########ooo##................",
    "..##.......##o####.....####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#######o#o#o#######o#o###................",
    ".####......###oo##.....###ooo#ooo#ooo#ooo#ooo###o#####ooo#ooo###o#ooo#ooo#ooo###o#ooo#oo###oo#o####oo#ooo###o#ooo####................",
    "#######....##o#o###....####o#o#o#o#o#o#o#o#o###o#o#o###o#o#####o#o#o#o#o#o#o#o#####o#o###o###o#o###ooo#o#o#o#o#o####.................",
    "#########..##oo#o###..######ooo#ooo#ooo#oo##o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#######o###ooo#ooo#ooo#ooo#ooo#o##..................",
    ".####o#######o#o#o#######o###o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o#o#o#ooo#o#o#o#o######...............",
    "..##o#o#######ooo#o#####o#oo###oo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o########..............",
    "..###o#o#####o#o#o#o###o#o#o#####o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o####.............",
    "...###o#ooo##oo#ooo#ooo#ooo###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo####..............",
    "...####o#o#o#ooo#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "....###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o######................",
    ".....##o#o#o#o#ooo#o#o#o#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o######............##...",
    "......##ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#o###oo###..........####..",
    "......###o#o#o#o#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####o###........#######.",
    ".......###ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#oo##.....#####o###.",
    ".......####o#o#o#o#ooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o###o#o###...#####o###..",
    "........##o#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#o#oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######ooo#o#######ooo###...",
    ".........####o#o#o#o#o#########o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####o#o####...",
    "..........####ooo#ooo#########o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo####o#ooo#o###ooo#o###...",
    "..........#######o#o#########o###o###o###o###o###########o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#o#o#o#o#o#o###....",
    "..........####o#######o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#oo##.....",
    ".........####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#o#######..",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#oo########.",
    "........#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#ooo#o#o#o#o#o#o###",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#o###.",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#o#o#####..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#####...",
    ".......######o###o###o###o###o##oooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o####.....",
    "......####o#o#ooooo#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#oo#######....",
    ".....############################################################################################################o#o#o#o#########....",
    "....####o#o#o###########o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o###o#o####....",
    "...###############################################################oooo#######################################oooo#################...",
    "..####o#o#o#o#o#######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o###...",
    ".##################################################################################################################################..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o####..",
    "..##################################################################################################################################.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####.",
    "....###############################################################################################################################..",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "......###########################################################################################################################....",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.....",
    "........#####################################################################################################################........",
    "..........################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############################..........",
    ".............##########################################################################################################..............",
    ".................################################################################################################....................",
    ".....................................................####################################################............................"
  ] };

  const mark = { x: 11, y: 26, rows: [
    ".........#...........................................#.........",
    "......#######.....................................#######......",
    "....###########.................................###########....",
    "...######o######...............................######o######...",
    "..####o###o######.............................####o###o######..",
    "..###o#o#o#o#o####...........................####o#o#o#o#o###..",
    ".###o###oo##o######.........................####o###oo##o#####.",
    ".####o#o#ooo#o#o#####.....................#####o#o#ooo#o#o####.",
    ".#####o###oo##o#######...................#####o###oo##o###o###.",
    "###o#o#o#o#ooo#o#o#####.................#####o#o#ooo#o#o#o#o###",
    ".###o###o###oo##o#######...............#####o###oo##o###o#####.",
    ".####o#o#o#o#ooo#o#o#####.............#####o#o#ooo#o#o#o#o####.",
    ".#####o###o###ooo#o#######...........#####o###oo##o###o###o###.",
    "..###o#o#o#o#o#ooo#o#o#####.........#####o#o#ooo#o#o#o#o#o###..",
    "..######o###o###ooo#o#######.......#####o###oo##o###o###o####..",
    "...####o#o#o#o#o#ooo#o#o#####.....#####o#o#ooo#o#o#o#o#o####...",
    "....######o###o###ooo#o#######...#####o###oo##o###o###o####....",
    ".....####o#o#o#o#o#ooo#o#o#####.#####o#o#ooo#o#o#o#o#o####.....",
    "......######o###o###ooo#o###########o###oo##o###o###o####......",
    ".......####o#o#o#o#o#ooo#o#o#######o#o#ooo#o#o#o#o#o####.......",
    "........######o###o###ooo#o#######o###oo##o###o###o####........",
    ".........####o#o#o#o#o#ooo#o#####o#o#ooo#o#o#o#o#o####.........",
    "..........######o###o###ooo#####o###oo##o###o###o####..........",
    "...........####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o####...........",
    "............######o###o#######o###o###o###o###o####............",
    ".............####o#o#o#o#####o#o#o#o#o#o#o#o#o####.............",
    "..............######o#######o###o###o###o###o####..............",
    "...............####o#o#####o#o#o#o#o#o#o#o#o####...............",
    "................##########o###o###o###o###o####................",
    ".................########o#o#o#o#o#o#o#o#o####.................",
    "..................######o###o###o###o###o####..................",
    ".................####o#o#o#o#o#o#o#o#o########.................",
    "................######o##oo###o###o#######o####................",
    "...............####o#o#ooo#o#o#o#o#o#####o#o####...............",
    "..............######o##oo###o###o######oo###o####..............",
    ".............####o#o#ooo#o#o#o#o#o#####ooo#o#o####.............",
    "............######o##oo###o###o#######o#ooo###o####............",
    "...........####o#o#ooo#o#o#o#o#o#####o#o#ooo#o#o####...........",
    "..........######o##oo###o###o#######o###o#ooo###o####..........",
    ".........####o#o#ooo#o#o#o#o#o#####o#o#o#o#ooo#o#o####.........",
    "........######o##oo###o###o#######o###o###o#ooo###o####........",
    ".......####o#o#ooo#o#o#o#o#o#######o#o#o#o#o#ooo#o#o####.......",
    "......######o##oo###o###o###########o###o###o#ooo###o####......",
    ".....####o#o#ooo#o#o#o#o#o#####.#####o#o#o#o#o#ooo#o#o####.....",
    "....######o##oo###o###o#######...#####o###o###o##oo###o####....",
    "...####o#o#ooo#o#o#o#o#o#####.....#####o#o#o#o#o#ooo#o#o####...",
    "..######o##oo###o###o#######.......#####o###o###o##oo###o####..",
    "..###o#o#ooo#o#o#o#o#o#####.........#####o#o#o#o#o#ooo#o#o###..",
    ".#####o##oo###o###o#######...........#####o###o###o##oo###o###.",
    ".####o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o####.",
    ".###o###o###o###o#######...............#####o###o###o###o#####.",
    "###o#o#o#o#o#o#o#o#####.................#####o#o#o#o#o#o#o#o###",
    ".#####o###o###o#######...................#####o###o###o###o###.",
    ".####o#o#o#o#o#o#####.....................#####o#o#o#o#o#o####.",
    ".###o###o###o######.........................####o###o###o#####.",
    "..###o#o#o#o#o####...........................####o#o#o#o#o###..",
    "..####o###o######.............................####o###o######..",
    "...######o######...............................######o######...",
    "....###########.................................###########....",
    "......#######.....................................#######......",
    ".........#...........................................#........."
  ] };

  const chest = { x: 30, y: 72, rows: [
    "...............#############################################..................",
    ".............#################################################................",
    "............###################################################...............",
    "...........#######ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#######..............",
    "..........#######o#o#o###o###o###o###o###o###o###o###o#o#o#######.............",
    ".........#####o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo##o#####............",
    ".........####oo##o#o#o##ooooooooooooooooooooooooooo##o#o#o##ooo###............",
    "........####ooo##ooooo##ooooooooooooooooooooooooooo##ooooo##ooo####...........",
    "........#####o###o#o#o###o###o###o###o###o###o###o###o#o#o###o#####...........",
    "........####o#o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo##o#o####...........",
    "........###o#####o#o#o#####o###o###o###o###o###o#####o#o#o#####o###...........",
    "........####o#o##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o####...........",
    "........#####o###o###o###o###o###o###o###o###o###o###o###o###o#####...........",
    "........####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####...........",
    "........###o#######o#######o###o###o###o###o###o#######o#######o###...........",
    "........####o#o###ooo###o#o#o#o#o#########o#o#o#o#o###ooo###o#o####...........",
    "........#####o#####o#####o###o###############o###o#####o#####o#####...........",
    "........####o#o#########o#o#o#o##ooooooooo##o#o#o#o#########o#o####...........",
    "........###o#####o###o#####o#####o#o#o#o#o#####o#####o###o#####o###...........",
    "........####o#o##ooooo##o#o#o###ooooooooooo###o#o#o##ooooo##o#o####...........",
    "........#########o#o#o###########o#o#####o###########o#o#o#########...........",
    "........#########oo#oo##########oooo####ooo##########oo#oo#########...........",
    "........#########o#o#o###########o#o#####o###########o#o#o#########...........",
    "........#########ooooo##########oooo####ooo##########ooooo#########...........",
    "........#####o###o#o#o###o###o###o#o#####o###o###o###o#o#o###o#####...........",
    "........####o#o##oo#oo##o#o#o###oooo####ooo###o#o#o##oo#oo##o#o####...#######.",
    "........###o#####o#o#o#####o#####o#o#####o#####o#####o#o#o#####o#######o###o##",
    "........####o#o##ooooo##o#o#o###oooo####ooo###o#o#o##ooooo##o#o#o#o#o#o#o#o##.",
    ".#####...####o###o#o#o###o###o###o#o#o#o#o###o###o##########################..",
    "##o#o#########o##oo#oo##o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##...",
    ".##o###o###o#######o#######o###o###########o###o###o###o###o###o###o###o##....",
    "...###o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#......",
    ".....##################################################################.......",
    ".......###o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#........",
    ".........##o###o###o###o###o###############o###o###o###o###o###o###o#.........",
    "...........###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    ".............#####################################################............",
    "...............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.............",
    ".................##o###o###o###o###o###o###o###o###o###o###o####..............",
    "...................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##...............",
    ".....................########################################.................",
    ".......................###o#o#o#o#o#o#############............................",
    ".........................#############........................................"
  ] };

  const spade = { x: 37, y: 0, rows: [
    ".........................................................................#.................",
    "....................................................................###########............",
    "..................................................................###############..........",
    "................................................................#########o#########........",
    "...............................................................#####ooooooooooo#####.......",
    "..............................................................####ooooooooooooooo####......",
    ".............................................................####oooooooooooo#ooo#####.....",
    "............................................................####oooooooooooooooooo#####....",
    "...........................................................####oooo#ooo#ooo#ooo###o#####...",
    "...........................................................###ooooooo#########oo#o#o####...",
    "..........................................................####ooo#oo############o###o####..",
    "..........................................................###oooooo##############o#o#o###..",
    ".........................................................###oooooo####.......#####o###o###.",
    ".........................................................###ooooo####.#.......#####o#o####.",
    ".........................................................###ooooo#########.....#####o#####.",
    ".........................................................###ooooo##########....####o#o####.",
    ".........................................................###ooo#o#####o#####...###o###o###.",
    "........................................................###oooooo####o#o#####..####o#o#o###",
    ".........................................................###o#ooo###o#o#o####..#####o#####.",
    ".........................................................###ooooo##ooo#ooo###..####o#o####.",
    ".........................................................###ooo#o###o#o#o#o###.###o###o###.",
    ".........................................................###ooooo####o#o#o#########o#o####.",
    ".........................................................###o#ooo#####o#o###########o#####.",
    "..........................................................###ooooo#####ooo#######o#o#o###..",
    "..........................................................###oo###o###############o######..",
    "..........................................................####oo#o#o###########o#o#o####...",
    ".........................................................#######o###o###o###o###o#######...",
    "........................................................####o####o#o#o#o#o#o#o#o#o#####....",
    "........................................................####oo####o###o###o###o#######.....",
    ".......................................................####o#o#####o#o#o#o#o#o#o#####......",
    "......................................................####o#o#o#####o###o###o#######.......",
    ".....................................................####o#ooo#ooo#######o#########........",
    "....................................................####o#ooo#o#o################..........",
    "....................................................###o#ooo#o#o#o#############............",
    "...................................................#####ooo#o#o#o####....#.................",
    "..................................................#####ooo#ooo#o####.......................",
    ".................................................#####ooo#o#o#o####........................",
    ".................................................####ooo#o#o#o#####........................",
    "................................................####o#o#o#o#o#####.........................",
    "...............................................####ooo#ooo#oo####..........................",
    "..............................................####o#o#o#o#o#####...........................",
    "..............................................###o#ooo#o#o#o###............................",
    ".............................................#####ooo#o#o#o####............................",
    "............................................####oooooo#ooo####.............................",
    "...................##......................#####ooo#o#o#o####..............................",
    "..................####....................#####ooo#o#o#o#####..............................",
    ".................######...................####o#o#o#o#o#####...............................",
    "................########.................####o#ooo#ooo#####................................",
    "...............#####o#####..............####o#o#o#o#o#####.................................",
    "..............####oo#o#####.............#####ooo#o#o#o###..................................",
    ".............#####o#o#o######..........#########o#o#o####..................................",
    ".............###oo#ooo#oo#####........#####o####oo#o####...................................",
    "............####o#o#o#o#o######......#####o#o#####o####....................................",
    "...........####o#ooooooo#ooo#####...#####o#o#o###o####.....................................",
    "..........####o#o#ooooo#o#o#o#####.#####o#o#o#o#######.....................................",
    "..........###o#ooooooooooo#ooo#########o#o#o#o#o#####......................................",
    ".........#####o#ooo#ooo#o#o#o#o#######o#o#o#o#o#####.......................................",
    "........#####ooo#ooooooooooo#ooo#####o#o#o#o#o#####........................................",
    "........####o#o#ooooooooooo#o#o#o###o#o#o#o#o#o####........................................",
    ".......####ooo#ooooooooooooooo#oo##o#o#o#o#o#o####.........................................",
    ".......###o#o#o#ooo#ooo#ooo#o#o#####o#o#o#o#o####..........................................",
    "......####oo#oooooooooooooooooo####o#o#o#o#o####...........................................",
    ".....#####o#o#ooooooooooooooooo###o#o#o#o#o####............................................",
    ".....####o#ooooooooooooooooooo###o#o#o#o#o#####............................................",
    "....####o#o#ooo#ooo#ooo#ooo#o###o#o#o#o#o######............................................",
    "....#####ooooooooooooooooooo###o#o#o#o#o#o#######..........................................",
    "...#####o#o#oooooooooooooooo##o#o#o#o#o#o###o######........................................",
    "...####ooo#ooooooooooooooooo###o#o#o#o#o###ooo######.......................................",
    "...###o#o#o#ooo#ooo#ooo#ooo###o#o#o#o#o###o#o#o######......................................",
    "..####oo#oooooooooooooooooo##o#o#o#o#o###ooo#ooo######.....................................",
    "..####o#o#oooooooooooooooooo##o#o#o#o#####o#o#o#o#o#####...................................",
    "..###o#ooooooooooooooooooooo###o#o#o####oo#ooo#ooo#o#####..................................",
    ".#####o#ooo#ooo#ooo#ooo#ooo#####o#o#####o#o#o#o#o#o#o#####.................................",
    ".####ooooooooooooooooooooooo#####o####oo#ooo#ooooooo#oo####................................",
    ".#####ooooooooooooooooooooo###########o#o#o#o#ooooo#o#o#####...............................",
    ".###oo#ooooooooooooooooooo###o#oo##ooo#ooo#ooooooo#ooo#oo####..............................",
    ".###o#o#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#ooooooo#o#o#o#o###...............................",
    ".####ooooooooooooooooooo#####ooo#ooo#ooo#ooooooo#ooo#ooo###................................",
    ".###o#o#ooooooooooooooo#####o#o#o#o#o#o#ooooo#o#o#o#o#o####................................",
    "####oo#ooooooooooooooo#####ooo#ooo#ooooooooooo#ooo#ooo####.................................",
    "####o#o#ooo#ooo#ooo#o#####o#o#o#o#o#ooooooo#o#o#o#o#o####..................................",
    "#####ooooooooooooooo#####ooo#ooo#ooooooo#ooo#ooo#ooo####...................................",
    "####o#o#ooooooooooo#####o#o#o#o#o#ooooo#o#o#o#o#o#o####....................................",
    ".###oo#ooooooooooo#####ooo#ooo#ooooooo#ooo#ooo#ooo####.....................................",
    ".###o#o#ooo#ooo#o#####o#o#o#o#ooooo#o#o#o#o#o#o#o####......................................",
    ".####ooooooooooo#####ooo#ooo#ooooooo#ooo#ooo#oo#####.......................................",
    ".###o#o#ooooooo#####o#o#o#ooooooo#o#o#o#o#o#o######........................................",
    ".####o#ooooooo#####ooo#ooooooooooo#ooo#ooo#oo#####.........................................",
    ".#####o#ooo#o#o###o#o#o#ooooo#o#o#o#o#o#o#o#####...........................................",
    "..###ooooooo#o###ooo#ooooooo#ooo#ooo#ooo#oo####............................................",
    "..####o#ooo#o###o#o#ooooooo#o#o#o#o#o#o#o#####.............................................",
    "..#####ooo#o###ooo#ooooooo#ooo#ooo#ooo#o#####..............................................",
    "...###o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#######...............................................",
    "...####o#ooo#ooo#ooooooo#ooo#ooo#ooo######.................................................",
    "....####o#o#o#o#o#ooo#o#o#o#o#o#o#o######..................................................",
    "....####oo#ooo#ooo#ooo#ooo#ooo#oo######....................................................",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o######......................................................",
    "......#####o#ooo#ooo#ooo#ooo########.......................................................",
    ".......#########o#o#o#o###########.........................................................",
    "........########################...........................................................",
    ".........#####################.............................................................",
    "............##############................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 36, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,scoop=pulse(t,12,25,41,55),dig=pulse(t,3,12,14,24);
    paint(mound);
    if(scoop>0)stretch(chest,60,98,1,scoop,-11,5);
    paint(mark,-R(9*scoop));
    rotate(spade,104,26,-.44*scoop,R(6*scoop),R(11*dig-16*scoop));
    if(t>16&&t<32){
      const age=t-17,x=69+2*age,y=76-R(.58*age*(14-age));
      disk(x,y,8);
      disk(x-2,y-3,3,'o');
      disk(x+13,y+9,4);
    }
    if(t>26&&t<37)glint(48,81,7);
    return canvas;
  };
})();
return digspot_mono;
},
function(){
const rotatephoto_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 181;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const photo = { x: 9, y: 7, rows: [
    ".......#######################################################################.......",
    "....#############################################################################....",
    "...###############################################################################...",
    "..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####oo##########################################################################o####",
    "###o#o#########################################################################o#o###",
    "#####oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o######",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "####oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o####",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o###",
    "####oo###oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o####",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o###",
    "####oo###oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o####",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o###",
    "####oo###oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o####",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o###",
    "####oo###oooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo####o####",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooooooooooooooooooooooooo###########ooooooooooooooooooooooooooooooo###o#o###",
    "####oo###oooo#ooo#ooo#ooo#ooo#oo#######o#######oo#ooo#ooo#ooo#ooo#ooo#oooooo####o####",
    "###o#o###ooooooooooooooooooooo#####ooooooooo#####ooooooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o#o#o####ooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooooooooooooooooooo###ooooooooooooooooo###ooooooooooooooooooooooooo###o#o###",
    "####oo###oooo#ooo#ooo#ooo#o###ooooooooooooooooooo###o#ooo#ooo#ooo#ooo#oooooo####o####",
    "###o#o###oooooooooooooooooo##ooooooooooooooooooooo##oooooooooooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o####ooooooooooooooooooooo####o###o#o#o#o#o#o#o#oooo##o######",
    "###o#o###ooooooooooooooooo##ooooooooooooooooooooooo##oo###oooooooooooooooooo###o#o###",
    "####oo###oooo#ooo#ooo#ooo###ooooooooooooooooooooooo#####o##oo#ooo#ooo#oooooo####o####",
    "###o#o###oooooooooooooooo##ooooooooooooooooooooooooo###ooo##oooooooooooooooo###o#o###",
    "#####oo##oooo#o#o#o#o#o#o##ooooooooooooooooooooooooo##ooo#o#o#o#o#o#o#o#oooo##o######",
    "###o#o###oooooooooooooooo##ooooooooooooooooooooooooo#ooooooo#ooooooooooooooo###o#o###",
    "####oo###oooooooooooooooo##oooooooooooooooooooooooo##oooooo###oooooooooooooo####o####",
    "###o#o###ooooooooooooooo##oooooooooooooooooooooooo##ooooooooo##ooooooooooooo###o#o###",
    "#####oo##oooooo#ooo#ooo#o##oooooooooooooooooooooo###ooooooooo###ooo#ooo#oooo##o######",
    "###o#o###oooooooooooooooo##oooooooooooooooooooooo#ooooooooooooo#oooooooooooo###o#o###",
    "####oo###oooooooooooooooo##ooooooooooooooooooooo##ooooooooooo#o##ooooooooooo####o####",
    "###o#o###oooooooooooooooo##oooooo#ooooooooooooo##ooooooooooooo#o##oooooooooo###o#o###",
    "#####oo##oooooo#ooo#ooo#o###oooo###ooooooooooo##ooooooooooooo#o#o#o#ooo#oooo##o######",
    "###o#o###ooooooooooooooooo##ooo##o##ooooooooo##ooooo#ooooooo#ooo#o#ooooooooo###o#o###",
    "####o####ooooooooooooooooo###o##o#o##ooooooo##ooo#o#o#ooooo#o#o#o###oooooooo####o####",
    "###o#o###oooooooooooooooooo####o#o#o##oooooo#o#ooo#ooo#ooooooo#ooo###ooooooo###o#o###",
    "######o##oooooo#ooo#ooo#ooo###o###o#o##oooo###o#o#o#o#o#ooo#o#o#o#o#####oooo##o######",
    "###o#o###ooooooooooooooooooo#o#o#o#o#o##oo###ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo###o#o###",
    "####o####oooooooooooooooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#######oooo####o####",
    "###o#o###ooooooooooooooooo#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo###o#o###",
    "######o##oooooo#ooo#ooo#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o########o#ooo##o######",
    "###o#o###ooooooooooooooo###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo##oo###o#o###",
    "####o####oooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oo###oo####o####",
    "###o#o###ooooooooooooo###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oooooo#ooo#oo####o###o###o###o#o#o#o#o#o#o#o#o#############o#####oo##o######",
    "###o#o###oooooooooooo##o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####ooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o################oo#######oo####o####",
    "###o#o###oooooooooo##o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o##oo###o#o###",
    "######o##oooooo#oo####o###o###o#o#o#o#o#o#o#o#################oo##########oo##o######",
    "###o#o###oooooooo##o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o##oo###o#o###",
    "####o####ooooooo##o#o#o#o#o#o#o#o#o#o#o##################ooo##############oo####o####",
    "###o#o###oooooo##o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oooooo###o###o###o###o#o#################oooo####################oo##o######",
    "###o#o###ooooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oooo#o#o#o#o#o#o#o#o#############oooooo##########################oo####o####",
    "###o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo###o###o###o############oooo###o#o#o###########################oo##o######",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#ooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo#o#o#o#o#o########ooo#######oo#oo##############################oo####o####",
    "###o#o###oo##o#o#o#o#o#o#o#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo###o###o######oo###########o#o#################################oo##o######",
    "###o#o###oo##o#o#o#o#o#ooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo#o#o#o####ooo##############ooo#################################oo####o####",
    "###o#o###oo##o#o#o#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo###o####o####################o#o###############################oo##o######",
    "###o#o###oo##o#o#ooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo#o###oo########################ooo#############################oo####o####",
    "###o#o###oo##o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo###oo############################o#o###########################oo##o######",
    "###o#o###oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo##o################################ooo#########################oo####o####",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo#####################################o#o#######################oo##o######",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo#######################################ooo#####################oo####o####",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo#######################################o#o#####################oo##o######",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo#######################################ooo#####################oo####o####",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##oo#######################################o#o#####################oo##o######",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "####o####oo#######################################oo######################oo####o####",
    "###o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o##oo###o#o###",
    "######o##ooo#############################################################ooo##o######",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###",
    "####o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o####",
    "###o#o#########################################################################o#o###",
    "######o#######################################################################o######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########..",
    "...###############################################################################...",
    "....#############################################################################....",
    ".......#######################################################################......."
  ] };

  const arrow = { x: 62, y: -2, rows: [
    ".............#########..................................................",
    ".......####################.............................................",
    "....###########################.........................................",
    "...##############################.......................................",
    "..#########o#o#o#o#o#o#o###########.....................................",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo########...................................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................................",
    "####ooo#ooooooooooooooooooooooo#oo######................................",
    "###o#o#ooooooooooooooooooooooooo#o#o#####...............................",
    "###oo#ooooooooooooooooooooooooooooooo######.............................",
    "###o#o#ooo#o#o#o#o#o#o#o#o#ooooooooo#o######............................",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o####...........................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o####..........................",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o####.........................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####........................",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o####.......................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###.......................",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o###......................",
    "#####################o#o#o#o#o#o#o#o#o#o#ooooo#####.....................",
    "####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo#####....................",
    "###o###o###o###o###o###o###o#o#o#o#o#o#o#o#ooo#o####....................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooooo####...................",
    "###############################o#o#o#o#o#o#ooooo#o###...................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oooooo####..................",
    "###o###o#o#########o###o###o###o#o#o#o#o#o#o#ooo#o#####.................",
    "###oo##################oo#o#o#o#o#ooo#ooo#ooo#ooo#o####.................",
    "#########################o#########o#o#o#o#o#ooooo#o###.................",
    ".###########################o#o#o#o#ooo#ooo#ooooooo#####................",
    "..######.............##########o###o#o#o#o#o#o#ooo#o####................",
    "...##...................######o#o#o#o#ooo#ooo#ooooooo###................",
    "..........................###########o#o#o#o#o#ooooo#####...............",
    "............................####o#o#ooo#ooo#ooo#ooo#o####..........##...",
    "............................#######o###o#o#o#o#ooooo#o###........#####..",
    ".............................#####o#o#ooo#ooo#ooooooo####......########.",
    ".............................####o#####o#o#o#o#o#ooo#o###.....##########",
    "..............................####o#o#o#ooo#ooo#oooooo####.#######o#####",
    "..............................#####o###o#o#o#o#o#ooo#o###########o#o###.",
    "...............................###o#o#ooo#ooo#ooo#ooo#########ooo#oo###.",
    "...............................########o#o#o#o#o#o#o#o#######o#o#o#####.",
    "...............................#####o#o#ooo#ooo#ooo#oo####o#ooo#ooo###..",
    "...............................####o###o#o#o#o#o#o#o#o###o#o#o###o####..",
    "...............................#####o#o#o#ooo#ooo#ooo#ooo#ooo#########..",
    "...............................##########o#o#o#o#o#o#o#o#o#o#####o####..",
    "............................########o#o#ooo#ooo#ooo#ooo#ooo#o###oo###...",
    ".....................##############o###o#o#o#o#o#o#o#o#o#o#o#########...",
    "....................################o#o#o#ooo#ooo#ooo#ooo#oo###oo####...",
    "...................######################o#o#o#o#o#o#o#o#o#o###o####....",
    "..................###oo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo###o#####....",
    "...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####....",
    "....................####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oo###.....",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.....",
    "......................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo####.....",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####......",
    ".........................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#####......",
    "..........................#######o#o#o#o#o#o#o#o#o#o#o#o#####o###.......",
    "............................#####oo#ooo#ooo#ooo#ooo#ooo#####oo###.......",
    ".............................######o#o#o#o#o#o#o#o#o#o#o###o#####.......",
    "...............................#####o#ooo#ooo#ooo#ooo#o###ooo####.......",
    "................................#######o#o#o#o#o#o#o#o#####o####........",
    "..................................######ooo#ooo#ooo#oo####o#####........",
    "...................................######o#o#o#o#o#o#o###o#o####........",
    "....................................######ooo#ooo#ooo#####oo###.........",
    "......................................#####o#o#o#o#o#####o#####.........",
    "........................................#####oo#ooo#o###ooo####.........",
    ".........................................######o#o#o#o#o#o####..........",
    "..........................................######o#ooo#ooo#####..........",
    "............................................#####o#o#o#o#o####..........",
    ".............................................#######ooo#oo###...........",
    "...............................................######o#o#####...........",
    "................................................######ooo####...........",
    ".................................................######o####............",
    "...................................................#########............",
    ".....................................................######.............",
    "......................................................####..............",
    ".......................................................##..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 29, 1, 1);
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
    const t=frame%64,q=pulse(t,7,29,47,60);
    rotate(photo,51,63,PI*.5*q*q*(3-2*q));
    paint(arrow,0,R(7*sin(PI*q)));
    if(t>=29&&t<=38)glint(98,24,8);
    return canvas;
  };
})();
return rotatephoto_mono;
}
]);
