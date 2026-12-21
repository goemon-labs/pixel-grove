window.pixelBatch("521-mono",[
function(){
const sumo_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const leg = { x: -7, y: 71, rows: [
    "...............................########.......................",
    "...........................################...................",
    "........................######################................",
    "......................##########################..............",
    ".....................#######ooooooooooooo#########............",
    "....................######o#o#o#o#o#o#o#o#o#o######...........",
    "...................####oooooooooooooooooooooooo######.........",
    "..................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#####........",
    ".................####ooooooooooooooooooooooooooooo#####.......",
    "................####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#####......",
    "...............####oooooooooooooooooooooooooooooooooo####.....",
    "..............####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####....",
    "..............###oooooooooooooooooooooooooooooooooooooo####...",
    ".............#####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".............####oooooooooooooooooooooooooooooooooooooooo###..",
    ".............###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "............####oooooooooooooooooooooooooooooooooooooooooo####",
    "............####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............####ooooooooooooooooooooooooooooooooooooooooooo###",
    "............####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "............####ooooooooooooooooooooooooooooooooooooooooooo###",
    "............####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............###oooooooooooooooooooooooooooooooooooooooooooo###",
    "............###oo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "............###oooooooooooooooooooooooooooooooooooooooooooo###",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............###ooooooooooooo#o#oooooooooooooooooooooooooooo###",
    "............###oo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o###",
    "...........####ooooooooooooooo#ooo#ooo#oooooooooooooooooooo###",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.",
    ".......########ooooooooooooooooo#o#o#o#o#o##################..",
    "......#########oo#ooo#ooo#ooo#o#o#o#o#o#o##################...",
    ".....#####oooooooooooooooooooooooo#ooo#ooo#############.......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...####ooooooooooooooooooooooooooo#o#o#o#o###.................",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.................",
    ".####ooooooooooooooooooooooooooooo#ooo#ooo###.................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "####oooooooooooooooooooooooooooooooo#o#o#o###.................",
    "####o#ooo##oo#o#o#ooo#ooo#ooo#o#o#o#o#o#o####.................",
    "####oooooo#oooo##oooo#oooo#ooo#ooo#ooo#oo####.................",
    "####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "####ooooooo#oo#o###o#o#o#o#o#o#o#o#o#o#o#####.................",
    "####o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o####.................",
    ".###oooooo#o#o#oo##ooo##oo#ooo#ooo#ooo#oo####.................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "..####ooooooooooooooooooooooooooooooooooo####.................",
    "...#########################################..................",
    "....#######################################...................",
    ".....#####################################....................",
    ".......##################################....................."
  ] };

  const base = { x: 49, y: 71, rows: [
    "......................########..............................",
    "..................################..........................",
    "................####################........................",
    ".............#########################......................",
    "............########oooooooooooo########....................",
    "...........#######o#o#o#o#o#o#o#o#o######...................",
    ".........######oooooooooooooooooooooo#####..................",
    "........######ooo#ooo#ooo#ooo#ooo#ooo#o####.................",
    ".......####ooooooooooooooooooooooooooooo####................",
    "......####o#o#o#o#o#o#o#o#o#o#ooooooooo#o###................",
    ".....####ooooooooooooooooooooooooooooooooo###...............",
    "....####o#ooo#ooo#ooo#ooo#ooooooooooooooo#####..............",
    "...####oooooooooooooooooooooooooooooooooooo####.............",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo####.............",
    "..###ooooooooooooooooooooooooooooooooooooooo###.............",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo####............",
    "####oooooooooooooooooooooooooooooooooooooooo####............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####............",
    "###ooooooooooooooooooooooooooooooooooooooooo####............",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo###............",
    "###oooooooooooooooooooooooooooooooooooooooooo###............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............",
    "###oooooooooooooooooooooooooooooooooooooooooo###............",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#o#########o#ooo###............",
    "###oooooooooooooooooooooooooooooooooooooooooo###............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "###ooooooooooooooooooooooooooo#o#oooooooooooo####...........",
    "###oo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo####...........",
    "###ooooooooooooooooooo#ooo#ooo#oooooooooooooo####...........",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..#################o#o#o#o#o#oooooooooooooooo########.......",
    "...#################o#o#o#o#o#ooo#ooo#ooo#ooo#########......",
    ".......#############oo#ooo#ooooooooooooooooooooooo#####.....",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "................#####o#o#o#oooooooooooooooooooooooooo####...",
    "................####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    "................####oo#ooo#oooooooooooooooooooooooooooo###..",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "................#####o#o#ooooooooooooooooooooooooooooooo###.",
    ".................###o#o#o#o#o#ooo#ooo#o#o#oo##ooo#ooo#oo####",
    ".................###oo#ooo#ooo#ooo#oooo#oooo#oooo#oooooo####",
    ".................###o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#####",
    ".................####o#o#o#o#o#o#o#o#o#o#o###o#o#ooooooo####",
    ".................###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#oo###.",
    ".................###oo#ooo#ooo#ooo#oo##ooo#ooo##oo#oooo####.",
    ".................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".................###oooooooooooooooooooooooooooooooooo####..",
    ".................########################################...",
    "..................######################################....",
    "...................####################################.....",
    "....................#################################......."
  ] };

  const wrestler = { x: 7, y: -3, rows: [
    ".......................................#...................................................................",
    "................................###############............................................................",
    ".............................#####################.........................................................",
    "...........................#########################.......................................................",
    "..........................#############ooo###########......................................................",
    ".........................###########o#o###############.....................................................",
    "........................########oooo###################....................................................",
    "........................######o########################....................................................",
    ".......................#################################...................................................",
    "........................###############################....................................................",
    "........................###############################....................................................",
    ".........................##############################....................................................",
    "..........................#############################....................................................",
    "...........................#######################o####....................................................",
    ".............................##################ooooo#####..................................................",
    "...........................#########o#o#o#o#o#o#o#o#########...............................................",
    "........................############ooooooooooooooo############............................................",
    "......................###########################################..........................................",
    ".....................#############################################.........................................",
    "...................#################o#o#############################.......................................",
    "..................#############ooo###################################......................................",
    "................##############o########################################....................................",
    "...............###########oo############################################...................................",
    "..............############o##o###########################################..................................",
    ".............##########oo###o#############################################.................................",
    "............##########o####o###############################################................................",
    "...........##########o####o#################################################...............................",
    "..........##########o###oo#####oo############################################..............................",
    "..........#########o###oo######ooooooooo#####################################..............................",
    ".........#########o###oo######ooooooooooooooooooooooooo#######################.............................",
    "........#########o###oo#######ooooooooooooooooooooooooooooooooooo##############............................",
    "........########o#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########...........................",
    ".......#########o############ooooooooooo##oooooooooooooooooooooooooooooooooo######.........................",
    ".......######################ooooooooo######oooooooooooooooooooooooooooooooo#######........................",
    ".......######################ooooooooo########oooooooooooooooooooooooooooo#########........................",
    "......######################o#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#o#############.......................",
    "......######################oooooooooo#############oooooooooooooooooo##############........................",
    "......######################oooooooooo###############oooooooooooooo################........................",
    "......#####################oooooooooooo################oooooooooo################o#........................",
    "......#####################oo#ooo#ooo#ooo##############oo#ooo#ooo##############oo##........................",
    "......#####################ooooooooooooooooo############oooooooo############ooooooo#.......................",
    ".....#######################oooooooooooooooooo#########oooooooooo#########oooooooooo#......................",
    "......#########o#############ooooooooooooooooooo#######oooooooooo#######oooooooooooo#......................",
    "......########o###########o###ooo#ooo#ooo#ooo##oo#o###ooo#ooo#ooo#o###ooo#ooo#ooo#oo#......................",
    "......########oo####ooooooo###oooooooooooooo#####oooooooooooooooooooooo#####ooooooooo#.....................",
    "......#######oo#oo###oo#ooo###ooooooooooooo###ooo#oooooooooooooooooooo###ooo#oooooooo#.....................",
    "......#######oooo#oo##oooooo##ooooooooooooo###ooo#oooooooooooooooooooo###ooo#oooooooo#.....................",
    "......########o###o#o#o#o#o###ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo####ooo##ooo#ooo##....................",
    ".......#####ooo#oooooo#oooooo##ooooooooooo#########oooooooooooooooooo#########oooooooo#....................",
    ".......######oo#ooo#ooo#ooo###ooooooooooooo#######oooooooooooooooooooo#######ooooooooo#....................",
    ".......######ooooooooooooooo##ooooooooooooo#######oooooooooooooooooooo#######ooooooooo#....................",
    "........######o#o#o#o#o#o#o###ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#########ooo#ooo##....................",
    "........######ooooooooooooo###oooooooooooooo#####oooooooooo#ooooooooooo#####oooooooooo#....................",
    ".........#####o#ooo#ooo#ooo##ooooooooooooooooo#ooooooooooooo#oooooooooooo#oooooooooooo######...............",
    "..........#####ooooooooooo###ooooooooooooooooooooooooooooo####oooooooooooooooooooooooo##########...........",
    "..........########o#o#o#####o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#############.........",
    "...........#########o######ooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo####o#########.......",
    ".........################oooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#oooooooo#####......",
    "........#####o#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooo####.....",
    ".......#####o#o#####o#o#o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#####ooo#ooo#ooo#o#o#o#o#o#o#o###ooo#ooo#o####....",
    "......####oooooo#####ooooooooooooooooooooooooooooooooooo##########oooooooooooooooooooooo##ooooooooooo###...",
    ".....####oo#ooo#oo####o#o#o#oooooooooooooooooooooooooo#############ooooooooooooooooooooo##ooo#ooooooo####..",
    "....####ooooooooooo####oooooooooooooooooooooooooooooo#####oooo####oooooooooooooooooooooo##oo##oo#ooooo###..",
    "...#####o#o#o#o#o#o#o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o###o#o#o###.",
    "...###oooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#oo##ooo###.",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooo##ooo#ooo#oooo###.",
    "..###oooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#ooo##oooo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oo##oo##ooo#ooo#oo###",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#ooo##ooooo###.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo##oooooo#oooooo###.",
    ".###ooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#o###.",
    "###oooooooooooooooooo#############oooooooo##ooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo###..",
    ".###ooo#ooo#ooo#oo###################oo#o##ooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo####..",
    ".###ooooooooooooo####ooooooooooooo####ooo##oooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo####..",
    ".###o#o#o#o#o#o####oo#ooo#ooo#ooo#oo####o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#ooo#ooo#o######..",
    ".###oooooooooo###ooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooo###oooooooooooo######...",
    ".###ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo####ooooooooooooooooooooooooooooooooooooooo###ooooooooooo####o###...",
    "..###oooooooo##ooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooo#########o#######oo###....",
    "..####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#oo####o###########o#o####....",
    "...###oooooo##ooooooooooooooooooooooooooo##oooooooooooooooo######ooooooooooooo####oooooooo#ooooooo####.....",
    "...#####ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o####......",
    "....####ooo##ooooooooooo#oooo#oooo#ooooooo##ooooooooooooooooooooooooooooooo####ooooooooooooooooo####.......",
    ".....#####o###ooo#ooo#oo##ooo#ooo##oo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o######........",
    "......####oo##ooooooooo#oooo#oooo#ooooooo##ooooooooooooooooooooooooooo#########ooooooooooooo######.........",
    ".......#######o#ooo#ooo#ooo##oo#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o####################o##########...........",
    "........#######oooooooo#oooo#oooo#oooooo##oooooooooooooooooooo#########o#o#o#o################.............",
    ".........#######o#ooo#o#o#oo##ooo#ooo#o###########o#########################################...............",
    "..........#######ooooo#oooo#oooo#ooooo#########################o###o###o###o###o###o#######................",
    "...........#########oo##ooo#ooo##oo###############################################o#######.................",
    "...........####o#####ooooooooooooo#####o#o#o####oooooooooooooo#####o#o#o#o#o#o#o#o#o#o####.................",
    "............###############o####################o#o#o#o#o#o#o###################o########..................",
    ".............######o###############o###o###o#######################o###o###o#o#o###o####...................",
    "..............############o#o#################o###########################o#o##########....................",
    "..............#####o#o#o#o#o#ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#####....................",
    "...............###################o#o#o#########o###o###o###o#####o#o#################.....................",
    "................#######o###o###o###o###ooo#o###o#o#o#o#o#o#o#o#o###o###o###o###o#####......................",
    ".................#############################o###o###o###o###o#####################.......................",
    "...................####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####.........................",
    "....................############################o###o###o###o####################..........................",
    ".....................######o###o###o###o###o###o#o#o#o#o#o#o#o#o###o###o########...........................",
    ".......................#######################o###o###o###o###o###############.............................",
    ".........................########o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o########...............................",
    "...........................#####################o###o###o###o#############.................................",
    ".............................##############o###o#o#o#o#o#o#o#o#o########...................................",
    "................................##############o###o###o###o###o######......................................",
    "...................................############o#o#o#o#o#o#o#o####.........................................",
    ".......................................###########################.........................................",
    ".............................................####################..........................................",
    "...............................................################............................................"
  ] };

  const sand = { x: -4, y: 93, rows: [
    ".......................###................",
    "...###.............###########............",
    "..#####...........######o######...........",
    ".#######.........####ooo#ooo####..........",
    "###ooo###.......###ooooooooooo###.........",
    "###ooo###......####ooo#ooo#ooo####........",
    "###ooo######..###ooooooooooooooo###.......",
    ".################ooo#ooo#ooo#ooo###.......",
    "..########o#####ooooooooooooooooo##.......",
    "...####ooo#ooo##oo#ooo#ooo#ooo#oo####.....",
    "...###ooooooooo#ooooooooooooooooo#####....",
    "...##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...",
    "...##oooooooooooooooooooooooooooooooo###..",
    "..###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "..##ooooooooooooooooooooooooooooooooooo##.",
    "..###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##.",
    "...##oooooooooooooooooooooooooooooooooo###",
    "...##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##",
    "...###ooooooooooooooooooooooooooooooooo###",
    "....###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##.",
    ".....#####o#ooooooooooo#o#ooooooooooooo##.",
    "......######oo#ooo#ooo#####ooo#ooo#ooo###.",
    ".........###ooooooooooo#####ooooooooo###..",
    "..........###ooo#ooo#o###.###ooo#ooo###...",
    "...........###ooooooo###...#####o#####....",
    "............#####o#####.....#########.....",
    ".............#########.........###........",
    "................###......................."
  ] };

  const puff = { x: -5, y: -5, rows: [
    ".....#.....",
    "..#######..",
    ".####o####.",
    ".###ooo###.",
    ".##ooooo##.",
    "##o#o#o#o##",
    ".##ooooo##.",
    ".###ooo###.",
    ".####o####.",
    "..#######..",
    ".....#....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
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
    const k=(frame+21)%60;
    const lift=Math.max(0,Math.min(1,(k-8)/13,(35-k)/5));
    const squat=Math.max(0,1-Math.abs(k-36)/7);
    paint(base);
    rotate(leg,40,83,1.34*lift,-Math.round(5*lift),-Math.round(5*lift));
    rotate(wrestler,59,82,.18*lift,Math.round(7*lift),Math.round(9*squat-5*lift));
    if(k>=35&&k<45){
      const age=k-35;
      paint(sand,-Math.round(1.65*age),4-Math.round(7*Math.sin(age*.3)));
      paint(puff,30+2*age,114-Math.round(9*Math.sin(age*.3)));
    }
    return canvas;
  };
})();
return sumo_mono;
},
function(){
const quartzslug_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 169;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -3, y: 36, rows: [
    "..........................................................................................#######......................",
    "......................................................................................###############..................",
    "....................................................................................###################................",
    "...................................................................................########ooooo#########..............",
    ".................................................................................#######o#o#o#o#o#o#######.............",
    "................................................................................#####ooooooooooooooooo#####............",
    "...............................................................................#####o#o#o#o#o#o#o#o#o#o#####...........",
    "..............................................................................####ooooooooooooooooooooooo####..........",
    ".............................................................................#####o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "............................................................................####ooooooooooooooooooooooooooo####........",
    "...........................................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "..........................................................................####ooooooooooooooooooooooooooooooo####......",
    "..........................................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".........................................................................####oooooooooooooooooooooooooooooooooo###.....",
    "........................................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".......................................................................####ooooooooooooooooooooooooooooooooooooo####...",
    "......................................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".................................................###................#####oooooooooooooooooooooooooooooooooooooooo####..",
    "..........................................###################....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......................................#################################ooooooooooooooooooooooooooooooooooooooooooo###..",
    "....................................##############o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".................................##########ooooooooooooooooo######ooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "...............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".............................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o####",
    "..........................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooo####oooooooooooo###",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#o#o#o#o#o####",
    ".......................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#####oooooooooooooo###",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o####",
    ".....................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#######o#ooo#ooo#ooo#ooo###",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o####",
    "...................####ooooooooooooooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooooooo##ooooooooooooooooooo###",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...............####ooooooooooo#o#ooooooo#o#ooooo#o#o#o#ooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..............####o###o#o#o#o#o###o#o#o###o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".............####ooo#o#o#ooo#o#o#ooo#o#o#o#o#ooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    ".............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "............####oo#o#o#o#ooooo#o#ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "...........#####o#o###o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...........###oo#ooo#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooo####################oooooooooooooooooooooooooooooooo###..",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#ooo#ooo#ooo#oo########o#o#o#o#o#o#o#o#o#o#o#o####..",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oooooooooooooooooooooooooooooooooooo######oooo#ooo#ooo#ooo#o###..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo######o#o#o#o#o#o####..",
    ".......###oooooooooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oooooooo###..",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o####..",
    ".....####o#o#o#o#o#o#o#o#o#o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...",
    "....####o#o#o#o#o#o#o#o#o#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###...",
    "....###o#o#o#o#o#o#o#o#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####...",
    "..######o#o#o#o#o#####o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####....",
    ".######o#o#o#o#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####....",
    "######o#o#o#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "......###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    ".........###################o#o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o###########...........",
    "..............############################################################################################.............",
    "...................######################################..................############################................",
    "..........................######################......................................############....................."
  ] };

  const quartz = { x: 10, y: 6, rows: [
    "...................................#.....................................",
    "..................................###....................................",
    ".................................#####...................................",
    "................................#######..................................",
    "...............................####o####.................................",
    "..............................####ooo####................................",
    ".............................####ooooo###................................",
    ".............................###ooooooo###...............................",
    "............................###ooooo#o#####..............................",
    "...........................###oooooooooo####.............................",
    "..........................#####ooo#o#o#o#####............................",
    ".........................####ooooooooooooo####...........................",
    "........................#####ooooo#o#o#o#o####...........................",
    "........................###oooooooooooooooo####..........................",
    ".......................####ooooo#o#o#o#o#o#o####.........................",
    "......................###oooooooooooooooooooo###.........................",
    ".....................####o#ooo#o#o#o#o#o#o#o#o###........................",
    "....................####oooooooooooooooooooooo####.......................",
    "...................####o#ooooo#o#o#o#o#o#o#o#o#####......................",
    "...................###oooooooooooooooooooooooooo####.....................",
    "..................###o#ooooo#o#o#o#o#o#o#o#o#o#o####.....................",
    ".................###ooooooooooooooooooooooooooooo####....................",
    "................###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o####.....##............",
    "...............####oooooooooooooooooooooooooooooooo####...####...........",
    "..............#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..######..........",
    "..............####o####ooooooooooooooooooooooo####o#############.........",
    "...............####o#o#####o#o#o#o#o#o#o#o#######o#########o#####........",
    "...............###o#ooo#ooo###ooooooooo#####o#o#o#o######ooooo####.......",
    "...............####o#o#o#o#o#o###########o#o#o#o#o######oooo#o####.......",
    "........##.....###oooooooooooooooo##o#o#o#o#o#o#o#o####oooooooo####......",
    ".......####....####o#o#o#o#o#o#o#oo##o###o###o###o###ooooo#o#o#o####.....",
    "......#######..#####ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o##oooooooooooo####....",
    ".....####o#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###ooo#o#o#o#o#o###....",
    "....####ooo########oooooooooooooooooo#o#o#o#o#o#o####ooooooooooooo####...",
    "....###ooooo#######o#o#o#o#o#o#o#ooo#o###o###o###o###o#o#o#o#o#o#o#####..",
    "...####ooooooo######ooo#ooo#ooo#ooooo#o#o#o#o#o#o###oooooooooooooooo###..",
    "...####ooo#o#o#o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####.",
    "..####ooooooooooo##oooooooooooooooo#o#o#o#o#o#o#o###oooooooooooooooo#####",
    "..###ooooo#o#o#o#####o#o#o#o#o#oooo##o###o###o#######o#o#o#o#o##########.",
    ".####oooooooooooo###ooo#ooo#ooo#ooo#o#o#o#o#o########ooooo######o#o#####.",
    ".####ooooo#o#o#o#####o#o#o#o#o#ooooo#o#o#o#o####o#####o####o#o#o#o#o####.",
    "####ooooooooooooo###ooooooooooooooo#o#o#o#o####ooo##ooooo#o#o#o#o#o####..",
    "#####ooo#o#o#o#o#o###o#o#o#o#o#oooo##o###o####oooo###ooo#o###o###o####...",
    "####o#o####ooooooo##ooo#ooo#ooo#ooo#o#o#o###ooooooo##oooo#o#o#o#o#####...",
    ".####o#o#o###########o#o#o#o#o#ooooo#o#o###ooooo#o#o##oo#o#o#o#o#o###....",
    "..####oooooooooooo##ooooooooooooooo#o#o###oooooooooo####o#o#o#o#o####....",
    "...####o#o#o#o#oo####o#o#o#o#o#oooo##o###ooooo#o#o#o#####o###o######.....",
    "....####ooo#ooo######oo#ooo#ooooooo#o###oooooooooooooo##o#o#o#o#####.....",
    ".....####o#o#o###oo####o#o#o#o#ooo#o###ooooo#o#o#o#o#o###o#o#o#o###......",
    ".....####ooooo##oooo######ooooooooo####ooooooooooooooo####o#o#o####......",
    "......#####o###ooooo#o#######o#ooo###o##o##o#o#o#############o####.......",
    ".......#######oooooooooo#######oooo##oo#ooo##o####o#o#o###o#o#####.......",
    "........#####ooooo#o#o#o#o######oo###o#o#o#ooooo#o#o#o###o#o#o###........",
    "........####ooooooooooooooooo####oo##oooooooooo#o#o#o###o#o#o###.........",
    "........#####ooo#o#o#o#o#o#o#########o#o#o#ooo###o#######o######.........",
    ".........###ooo#######o#####o#o###o##oo#ooooooo#o#o#o###o#o#####.........",
    "..........###o#o#o#o#ooo#o#o#o#o#####o#o#o#ooo#o#o#o###o#o#####..........",
    "...........###ooooooooooo#o#o#o######oooooooo#o#o#o###########...........",
    "...........####o#o#o#ooooo###o#######o#o#ooooo###o###########............",
    "............####ooo#ooooo#o#o#o#o####oo#ooooo#o#o#o########..............",
    ".............####o#o#o#ooo#o#o#o#####o#o#ooo#o#o#o#######................",
    "..............####ooooooooo#o#o#o####oooooooo#o#o#o#####.................",
    "...............####o#o#oooo##o###o###o#oooo##o###o####...................",
    "................####ooo#ooo#o#o#o####oo#ooo#o#o#o####....................",
    ".................####o#ooooo#o#o#####o#ooooo#o######.....................",
    "..................####o#ooo#o#o######oooooo#o######......................",
    "...................##############o###o###o########.......................",
    "....................####################o#o######........................",
    ".....................##########################..........................",
    ".........................##########.#########............................",
    ".................................#....######.............................",
    "..........................................#.............................."
  ] };

  const left = { x: 50, y: -1, rows: [
    "..................#......................",
    ".............###########.................",
    "..........#################..............",
    ".........###################.............",
    "........#####oo##############............",
    "......#####o########o##########..........",
    ".....####oo#####ooooooooo#######.........",
    ".....####o####ooooooooooooo#####.........",
    "....###ooo###oooooooooooo#oo#####........",
    "...####o####oooooooooo############.......",
    "..####o####oooooooooo##############......",
    "..###o#o##ooooooooooo###o#####o####......",
    "..###oo###oooooooooo##ooooo########......",
    ".####o###oooooooooo###ooooo#########.....",
    ".###ooo##oooooooooo##ooooooo########.....",
    ".####o###oooooooooo###oooooo########.....",
    ".###ooo##oooooooooo###oooooo########.....",
    ".####o##ooooooooooo#####oooo####o###.....",
    "####ooo##ooooooooo###################....",
    ".####o###oooooooooo#################.....",
    ".###ooo##oooooooooo#################.....",
    ".####o###oooooooooo#################.....",
    ".###ooo###ooooooooo#################.....",
    ".####o#o##ooooooooo#################.....",
    "..###ooo###ooooooooo###############......",
    "..###o#o####ooooooooo##############......",
    "..####o#oo###oooooooo##ooo#########......",
    "...####o#o####oooooooo############.......",
    "....###ooooo####ooooooooo####o###........",
    ".....####o#o########o###########.........",
    ".....####oo#ooo###########o#####.........",
    "......#####o#o#o#o#o#o#o#o###o###........",
    "........#####ooooooooooo####o####........",
    ".........##################o#o###........",
    "..........##############ooo#ooo###.......",
    ".............######o#o#o#o#o#o####.......",
    "...............###ooooooo#ooo#o###.......",
    "................###o#ooo#o#o#o#o###......",
    "................####ooo#ooo#ooo####......",
    "................###o#ooo#o#o#o#o####.....",
    ".................###o#ooo#ooo#ooo###.....",
    ".................####o#o#o#o#o#o####.....",
    ".................###ooooooo#ooo#oo###....",
    "..................###o#ooo#o#o#o#o###....",
    "..................####ooo#ooo#ooo####....",
    "..................###o#ooo#o#o#o#o####...",
    "...................###o#ooo#ooo#ooo###...",
    "...................####o#o#o#o#o#o####...",
    "...................###ooo#ooo#ooo#oo###..",
    "....................###o#ooo#o#o#o#o###..",
    "....................####ooo#ooo#ooo####..",
    "....................###o#ooo#o#o#o#o####.",
    ".....................###o#ooo#ooo#ooo###.",
    ".....................####o#o#o#o#o#o####.",
    ".....................###ooo#ooo#ooo#oo###",
    "......................###o#ooo#o#o#o#o###",
    "......................####ooo#ooo#ooo###.",
    ".......................####o#o#o#o#o####.",
    ".......................###o#ooo#ooo#o###.",
    "........................###o#o#o#o#o###..",
    "........................####o#ooo#o####..",
    ".........................######o######...",
    "..........................###########....",
    "............................#######......",
    "...............................#........."
  ] };

  const right = { x: 86, y: -4, rows: [
    "..................#..................",
    ".............###########.............",
    "..........#################..........",
    ".........#########o#########.........",
    "........#####o###############........",
    "......######o#######o##########......",
    ".....####o#o####ooooooooo#######.....",
    ".....###ooo###ooooooooooooo#####.....",
    "....###o#o###oooooooooooo#oo#####....",
    "...###o#o###oooooooooo############...",
    "..#####o###oooooooooo##############..",
    "..###ooo##ooooooooooo###o#####o####..",
    "..###o####oooooooooo##ooooo########..",
    ".###ooo##oooooooooo###ooooo#########.",
    ".####o###oooooooooo##ooooooo########.",
    ".###ooo##oooooooooo###oooooo########.",
    ".####o###oooooooooo###oooooo########.",
    ".###oo##ooooooooooo#####oooo####o###.",
    "###o#o###ooooooooo###################",
    ".###ooo##oooooooooo#################.",
    ".####o###oooooooooo#################.",
    ".###ooo##oooooooooo#################.",
    ".####o####ooooooooo#################.",
    ".###oooo##ooooooooo#################.",
    "..###o#o###ooooooooo###############..",
    "..###oo#o###ooooooooo##############..",
    "..#####o#o###oooooooo##ooo#########..",
    "...###ooooo###oooooooo########o###...",
    "....###o#o#o####ooooooooo####o###....",
    ".....###ooo#o#######o#######o###.....",
    ".....####o#o#o#############o####.....",
    "......#####ooooooooo#ooooo#####......",
    "......#######o#o#o#o#o#o#####........",
    "......###o########o#########.........",
    "......###o#oo##############..........",
    ".....###o#ooo#ooo##oo###.............",
    ".....####o#o#o#o#o#o####.............",
    ".....###ooooooo#ooo#o###.............",
    ".....####o#o#o#o#o#o####.............",
    ".....###o#ooo#ooo#ooo###.............",
    "....###o#ooo#o#o#o#o###..............",
    "....####ooo#ooo#ooo####..............",
    "....###o#ooo#o#o#o#o###..............",
    "....###oo#ooo#ooo#oo###..............",
    "...####o#ooo#o#o#o#o###..............",
    "...###o#ooo#ooo#ooo###...............",
    "...####o#o#o#o#o#o####...............",
    "...###ooooooo#ooo#o###...............",
    "...####o#o#o#o#o#o####...............",
    "..###oo#ooo#ooo#oo###................",
    "..###o#ooo#o#o#o#o###................",
    "..####ooo#ooo#ooo####................",
    "..###o#ooo#o#o#o#o###................",
    "..###oo#ooo#ooo#oo###................",
    ".####o#o#o#o#o#o####.................",
    ".###o#ooo#ooo#ooo###.................",
    ".####o#o#o#o#o#o####.................",
    "..###oo#ooo#ooo####..................",
    "..###o#o#o#o#o#o###..................",
    "..####ooo#ooo#oo###..................",
    "...####o#o#o#o####...................",
    "...#####ooo#oo####...................",
    "....#############....................",
    ".....###########.....................",
    ".......#######.......................",
    "..........#.........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 37, 1, 1);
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
    const t=frame%54,a=t*Math.PI/27;
    const x=Math.round(4*Math.sin(a)), y=Math.round(4*Math.cos(a));
    rotate(left,81,54,-.13*Math.sin(a),x,y);
    rotate(right,96,52,.15*Math.sin(a+1),x,y);
    const w=body.rows[0].length,h=body.rows.length;
    for(let j=y;j<h;j++){
      const row=body.rows[Math.floor((j-y)*h/(h-y))];
      for(let i=-x;i<w+x;i++)
        dot(body.x+i,body.y+j,row[Math.floor((i+x)*w/(w+2*x))]);
    }
    const bump=Math.round(3*Math.sin(a-1)+y*.4);
    paint(quartz,-x,bump);
    for(const [u,v,start] of [[18,38,3],[45,11,15],[70,31,27]]){
      if(t>start&&t<start+8)glint(u-x,v+bump,6);
    }
    return canvas;
  };
})();
return quartzslug_mono;
},
function(){
const robin_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 38, y: 75, rows: [
    "...#................................#....................",
    ".#####............................#####..................",
    ".##o##............................##o##..................",
    "###o###..........................##o#o##.................",
    "##ooo##..........................##ooo##.................",
    ".##o#o##..........................###o###................",
    ".##ooo##..........................##ooo##................",
    ".##o#o##..........................###o###................",
    "..##ooo##..........................##ooo##...............",
    "..###o###..........................##o#o##...............",
    "..##ooo##..........................##ooo##...............",
    "..###o###..........................##o#o##...............",
    "...##ooo##..........................##ooo##..............",
    "...##o#o##..........................###o###..............",
    "...##ooo##..........................##ooo##..............",
    "....###o###..........................##o#o##.............",
    "....##ooo##..........................##ooo##.............",
    "....###o###..........................##o#o##.............",
    ".....##ooo##..........................##ooo##............",
    ".....##o#o##..........................###o###............",
    ".....##o#####.........................##o#####...........",
    ".....#############....................#############......",
    ".....###oo###########.................###oo###########...",
    "....###o#o#####o#o#####..............####o#o###o#o######.",
    "..####ooo#oo###oooooo##............####oo#ooo###oooooo##.",
    ".####o#o#o#o###o#o#o#o##..........###o#o#o#o#o###o#o#o###",
    ".###ooo###o#oo###oooo##...........##ooo#####ooo###oooo##.",
    "###o#o#####o#o#########..........##o#o#######o##########.",
    ".##oo###.###o#o######.............##o####.####oo######...",
    ".######...###o#o##................######...####o###......",
    "...##......###o##...................##......######.......",
    "............#####............................#####.......",
    "..............#................................#........."
  ] };

  const bird = { x: -3, y: 3, rows: [
    ".....................................................................###############.........................................",
    ".................................................................#######################.....................................",
    "..............................................................############################...................................",
    "............................................................############o#o#o#o#o###########.................................",
    "..........................................................#########ooo#ooo#ooo#ooo#ooo########...............................",
    "........................................................########o#o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    ".......................................................######o#o#o#o#ooooooooooooooo#o#o#o######.............................",
    "......................................................######o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o####............................",
    "....................................................#####o#ooo#ooooooooooooooooooooooooooo#ooo#####..........................",
    "...................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "..................................................#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    ".................................................#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    "................................................#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    "...............................................#######o###o#o#o###o###o###o###o###o###o###o###o###o####......................",
    "...............................................####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "..............................................######o##oo#o#o###o###o###o###o#o#o#o#o###o###o###o###o###.....................",
    ".............................................####o#o#o#ooo#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#####....................",
    "............................................######o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o######....................",
    "............................................#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o####...................",
    "............................................####o###o###o###o###o#o#o#o#o#o#o#o#o###########o#o#o###o#####...................",
    "...........................................####o#o#o#o#o#o#o#o#ooooooooooooooooo#############ooooo#o#o#####..................",
    "...........................................###o###o###o###o###o#o#o#o#o#o#o#o#o###o#######o###o#o#o###o####..................",
    "..........................................#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o##o##o########o##o#ooo#o#####..................",
    "......##..................................######o###o###o###o#o#o#o#o#o#o#o#o##o#ooooo##########o#o#o######..................",
    ".....#####...............................####o#o#o#o#o#o#o#ooooooooooooooooo##o##ooooo########o##ooo#o#o###..................",
    "....########............................######o###o###o###o#o#o#o#o#o#o#o#o###o#ooooooo#######o###o#o#o#####.................",
    "...############........................####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#oo##o###ooooo#########o##oo#o#o####.................",
    "...#####o########.....................######o###o###o###o#o#o#o#o#o#o#o#o#o######oooooooo######o##o#o#######.................",
    "..#####o#o#########...................###o#o#o#o#o#o#o#o#oooooooooooooooooo##o#####o##ooo######o##oooo#o####.................",
    "..####o###o###########...............#####o###o###o###o#o#o#o#o#o#o#o#o#o#o###########ooo#########o#o#o#####.................",
    ".####o#o#o#o#o#o########............#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o##o###################o##o#o#o####.................",
    ".#######o###o###o#########.........#####o###o###o###o###o#o#o#o#o#o#o#o#o#o####################o##o#o###o###.................",
    ".####o#ooo#o#o#o#o#o########......#####o#o#o#o#o#o#o#oooooooooooooooooooooo##o#################o##oooooo#####................",
    "######o##oo###o###o############..#####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#######################o#o#o######................",
    "###o#o#o#o#ooo#o#o#o#o#o#############o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oo##o#################o##oo#oo######................",
    "####o###o###ooo#o###o###o###########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o###o###############o###o#o###########.............",
    ".####o#o#o#o#ooooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo##o###############o##oooo###oo########...........",
    ".#####o###o###o#ooo###o###o#######o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#######ooo########........",
    "..###o###o#o#o#o#ooo#o#o#o#o#####o#o#o#o###########o#ooo#ooo#ooo#ooo#ooo#ooo#o##o###ooo#####o##o#oo##########oooo######......",
    "..##########o###o###oo##o#######o###o###################o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o#o################ooo######...",
    "..#########o#o#o#o#o#ooo#o#####o#o###########o###########ooooooooooooooooooooooo#############ooooo##################oo######.",
    "...###o#######o###o###o#oo####o###########o###o###o#########o#o#o#o#o#o#o#o#o#o#o###########o#o#o############################",
    "...####o#######o#o#o#o#o#####o#o#####o#o#ooooooooo#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#oo#########################.",
    "....####o###########o#######o#######o#ooooooooooooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    "....#####o#o#######o#o#####o#####o#ooooooooooooooooooo#o#o####oooooooooooooooooooooooooooooooooooooooooooo#####..............",
    ".....#####o###o#######o###o#######ooooooo#o###o###oo##o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".....####o#o#o#o#########o#####o#ooooooo#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###..............",
    ".....#######o###o#######o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "......###o#o#o#o#o#o###o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#ooooooooooooooooooooooo#o###..............",
    "......####o###o###o#######o##oooooo###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#ooo#####.............",
    ".......####o#o#o#o#o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.............",
    ".......#####o###o#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".......####o#o#o#o#####o#ooooo#o###o#o#o###o#o#o###o#o#o#o#o###ooooooooooo#ooo#ooooooooooooooooooooooooooooo####.............",
    "........######o###o###o##oooo#o#######o#######o#######o###o#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".........######o#o###o#ooooo#o#####o#o#####o#o#####o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.............",
    "..........######o###o#o#ooo#o#####o#o#o###o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "...........########o#o#ooo#o#o###o#o#o###o#o#o#####o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "............######o###ooo#o#######o#######o#######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.............",
    ".............####o#o#o#o#o#o###o#o#o#####o#o#####o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.............",
    "............####o#o#o#o#o#####o#o#o#####o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "...........####o#o#o#o#o###ooo#o#o#####o#o#o###o#o#o#o#o#o###ooooooooooooooooooooooooooo#ooooo#ooooooooooooo####.............",
    ".........#####o###o###o##ooo##o#######o###o###o###o###o#####o#o###o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#ooo#####.............",
    "........#####o#o#o#o###ooo#o#o#######o#o#o###o#o#o#o#o#o#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo####.............",
    ".......#####o#o#o#o#ooo###o#o#######o#o#o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o###.............",
    "......#####o#o####ooo##o#o#########o#o#o###o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooo#o####.............",
    ".....#####o######oo###o###########o###o###o###o###o######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####.............",
    "....#####o#o#######o#o#########o#o#######o#o#o#o#o#o####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o####.............",
    "...###o#o#o#o###o#o#o#######o#o#o#######o#o#o#o#o#o####oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo######..............",
    "....#####o#o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    ".....#####o###o###o###o###o###o#######o###o###o######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o####..............",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o####...............",
    ".......###########o#o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####...............",
    ".........##############o#o#o#o#o#o#o###########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###................",
    "...........#################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######................",
    "...............#########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.................",
    "...................#####o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..................",
    "....................###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..................",
    "....................######o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...................",
    ".....................####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####....................",
    "......................######o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######.....................",
    ".......................####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####......................",
    "........................######o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#######.......................",
    ".........................######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######........................",
    "..........................######o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#######.........................",
    "...........................########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o########...........................",
    ".............................#########o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#########.............................",
    "..............................###########o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o###########..............................",
    "................................################o###o###o###o###o###o###o###o################................................",
    "...................................##########################o#o#o#o######################...................................",
    "......................................#################################################......................................",
    "..........................................#########################################..........................................",
    ".................................................############################................................................"
  ] };

  const lower = { x: 92, y: 42, rows: [
    ".##############............",
    "##########################.",
    "###ooooooo#o#o#############",
    "##ooo#ooooooooooo#ooo#ooo##",
    "###o#o#o#o#o#o#ooooooo#####",
    "####ooo#ooo#ooo#ooo#o#####.",
    ".####o#o#o#o#o#o#o######...",
    "...###ooo#ooo#oo######.....",
    "....###o#o#o#o######.......",
    ".....###ooo######..........",
    "......#########............",
    ".......######.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 35, 1, 1);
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
    const t=frame%48,a=Math.PI*Math.min(t,19)/19;
    const y=-Math.round(Math.sin(a)*22),x=Math.round(Math.sin(2*a)*4);
    const chirp=Math.max(0,1-Math.abs(t-27)/4,1-Math.abs(t-37)/4);
    paint(feet,x,y+Math.round(.34*y));
    rotate(lower,96,45,.55*chirp,x,y);
    paint(bird,x,y);
    if(chirp>.5)for(let j=0;j<6;j++)dot(102+j,48,'o');
    return canvas;
  };
})();
return robin_mono;
},
function(){
const grapnel_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const coil = { x: -1, y: 57, rows: [
    ".......................................#...............................................",
    "...........................#########################...................................",
    ".......................#################################...............................",
    "...................#########################################...........................",
    "................###########o###o#o#o#o#o###o#o#o#o#o###########........................",
    "..............##########o#o#o#o#o#o#o#o###o#o#o#o#o###o##########......................",
    "............#########ooo#ooo##oo#ooo#oo##ooo#ooo#o#o#ooo#ooo#######....................",
    "..........######o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o########..................",
    ".........######o#o###o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o###o######.................",
    ".......#####o#o#o#o###o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#####...............",
    "......#######ooo#ooo#ooo#oo##########################o###ooo#ooo#ooo#####..............",
    ".....#####o###o#o#o###o#################################o#o#o#o#o#o#o#####.............",
    "....#####o#o###o#o###########################################o#o###########............",
    "...#####o#o#o###o###############################################o#o#o#o#####...........",
    "..####oo#ooo#oo################o##oo#ooo#ooo##oo#ooo#ooo#########ooo#ooo#####..........",
    "..######o#o#o###############o#o#o#o#o#o#o#o###o#o#o#o#o###o#########o#o#o####..........",
    ".####o#####o#############o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#########o####.........",
    ".###o#o#o###########o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#############.........",
    ".####ooo#ooo######oo#oo##ooo#ooo#ooo#ooo###o#ooo#oo##ooo#ooo#ooo###o#####oo###.........",
    ".###o#o#o#o#o###o#o#o#o###o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o###o###.........",
    "#######o#o#######o#o#o#o#o#o#o###########################o###o#o#o#o#o#o#######........",
    ".###o#########o###o#o#o###o#################################o#o#o#o#o#o#o#####.........",
    ".####ooo#####ooo##oo#oo##########################################ooo###########........",
    ".###o#o#####o#o#o###o###############################################o#o#o#o#####.......",
    ".####o#####o#o#o#o#################o###o#o#####o#####o#o#o#o#########o#o#o#o#####......",
    "..####o#####o#o#o###############o#o#o#o#o###o#o#o#o###o#o#o###o#########o#o#o####......",
    "..#######oo###oo#############ooo#ooo##oo###ooooooooo##oo#o#o#ooo#ooo#########o####.....",
    "...#####o#o#o###########o#o#o#o#o#o#o#o###o#o#o#o#o#o#####o#o#o#o#o#o#############.....",
    "....#####o#o#o#o#######o#o###o#o#o#o#o#o###ooo#ooo#oo####o#o#o#o#o#o###o#####o####.....",
    ".....###o#o#o#o#o###o#o#o#o###o#o#o###o###o#o#o#o#o#o###o#o#o#o#o###o#o#o#o###o###.....",
    "....#######o#oo######ooo#ooo#ooo#oo######ooooooooooooo#######o###ooo#ooo#ooo#######....",
    ".....###o#########o###o#o#o###o#############o#o#ooo#o###########o#o#o#o#o#o#o#####.....",
    ".....####o#o#####o#o###o#o#################ooo#ooo#ooo###############o#o###########....",
    ".....###o#o#####o#o#o###o#################o#o#o#o#o#o#o#################o#o#o#o#####...",
    ".....####oo###oo#ooo#oo###################o#ooooooooooo##################ooo#ooo#####..",
    "......####o#####o#o#o#########################o#o#o#o#o###################o#o#o#o####..",
    "......#######o#####o#######################o#o#ooo#ooo#o#########################o####.",
    ".......#####o#o#o#############################o#o#ooo#o###################o#o#o#######.",
    "........#####ooo#ooo#######################oo#ooooooooooo##################o#ooo#oo###.",
    ".........###o#o#o#o#o#######################o#o#o#o#o#o#o###################o#o#o#o###.",
    "........#######o#o#o########################o##ooo#ooo#oo##################o###o#o#o###",
    ".........###o###############################o###o#o#o#o#o#################o#o#####o###.",
    ".........####ooo#ooo#oo######################o#ooooooooooo################oo#ooo######.",
    ".........###o#o#o#o#o#o#o#######################o#o#ooo#o#############o#o###o#o#o#o###.",
    ".........####o#o#o#o#####o###################o##oo#ooo#ooo###########o#o#o###o#o#o####.",
    "..........####o#######o#o#o#o#o###############o#o#o#o#o#o#o#####o#o###o#o#o###o#o####..",
    "..........#######ooo#ooo#ooo##oo#oo###########o##oooooooooo##ooo#ooo##oo#ooo###o#####..",
    "...........#####o#o#o#o#o#####o#o#o#o#o#o#o###o###o#o#o#o#o#####o#o#o###o#o#o#######...",
    "............#####ooo#o#o###o#o#o#o#o#o#o#o#o###o#o#ooo#ooo#o###o#o#o#o#o#o#o#o#####....",
    ".............#####ooo#####o#o#o#o#o###o#o#o#####o#o#o#ooo#o#####o#o#o###o#ooo#####.....",
    "..............####oo#ooo#ooo#ooo#o#o#ooo#ooo###oo#oooooooooo###o#ooo#oo##ooo#####......",
    "...............#######ooooo#o#o###o#o#o#o#o#o###o###o#o#o#o#o###o#o#o#ooo#o#####.......",
    ".................######o#ooooo###o#o#o#o#o###o##oo#ooo#ooo#oo##o#o#ooooo######.........",
    "..................######o#o#ooooo#o#o#o#o###o###o###o#o#o#o#o##oooo#o#o######..........",
    "....................#######o##oooooooooo##oo#o##oo##ooooooooo##o#ooo#######............",
    "......................##########o#o#ooooooooooo###o#o#o#ooo#o############..............",
    "........................###########o#o###o#o#o###o##oo#ooo#ooo#########................",
    "...........................#######################o###o#o#o#o#######...................",
    "...............................###################oo#oooooooooo###.....................",
    "...................................###############o#o#o#o#o#o#o###.....................",
    "...............................................####ooo#ooo#ooo###......................",
    "................................................####o#o#o#o#o####......................",
    "................................................###ooooooooooo###......................",
    ".................................................###o#o#o#o#o###.......................",
    ".................................................####o#ooo#o####.......................",
    "..................................................######o######........................",
    "...................................................###########.........................",
    ".....................................................#######...........................",
    "........................................................#.............................."
  ] };

  const hook = { x: 50, y: -1, rows: [
    ".........................########.........................................",
    ".....................################.....................................",
    "..................######################..................................",
    "................##########################................................",
    "...............########ooooooooooooo########..............................",
    ".............########o#o#o#o#o#o#o#o#o#######.............................",
    "............#####oo#ooo#ooo#ooo#ooo#ooo#o#####............................",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "..........####oooooooooooooooooooooooooooooo####.#........................",
    ".........####o#o#o#o#ooooooooooooooooooooo#o##########....................",
    "........####ooo#ooooooooooooooooooooooooooo#o###########..................",
    ".......####o#o#ooooooooooo#o#o#o#o#o#ooooo#######o#######.................",
    "......####oooooooooooooooooooooooooooooooo###oo#oooooo####................",
    ".....####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###########o#o#####...............",
    "....####ooo#ooooooo#ooo#ooo#ooo#ooo#ooo########o####ooo#####..............",
    "....###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o###o#o####..............",
    "...####ooooooooooooooooooooooo###########o##ooooooo##ooooo###.............",
    "...####o#ooooo#o#o#o#o#o#o###############o##oo#ooo###o#o#o#####...........",
    "..####o#ooooooo#ooo#ooo####################ooooooooo##o#oo######..........",
    ".####o#ooooo#o#o#o#o#o###################o###ooo#oo##o#o#o#######.........",
    ".####ooooooooooooooo########.###########oo##ooooooo##oooooo##o####........",
    ".####ooooo#o#o#o#o########..#############o###o#ooo###o#o#o##oo#####.......",
    "####ooooooo#ooo#o######...######ooo#ooo##oo####o####ooo#oo##ooo#####......",
    "#####ooo#o#o#o#o#####....######o#o#o#o###o#o#######o#o#o#o##oooo#####.....",
    "###oooooooooooo#####....####ooooooooo####oooooo#oooooooooo##oooooo####....",
    "####oooo#o#o#o####.....####o#o#o#o#o##oo###o#o#o#o#o#o#o###o#ooooo####....",
    "###oooo#ooo#o####.....####o#ooo#ooo##ooo####ooo#ooo#ooo#####ooooooo####...",
    "###ooo#o#o#o####......###o#o#o#o#o##oooo#####o#o#o#o#o#######o#ooooo###...",
    "####ooooooo####......####oooooooo##oooo#o####ooooooooo#######ooooooo####..",
    "#####o#o#o####......#####o#o#o#o###ooo###o#######o#############ooooo####..",
    "####ooo#o####.......####ooo#ooo###ooo#o#o#o#o#########o#########ooooo###..",
    "#####o#o####........###o#o#o#o###ooo#o#o#o#o#o#o###o#o#o###.#####oooo####.",
    "####oooo####.......####oooooo###ooo#o#o#o#o#o#o##ooooooo####.###ooooo####.",
    ".####o#o###........####o#o#o###ooo###o###o###o###o#o#o#o####.####o#ooo###.",
    ".###ooo####....#...###o#ooo###ooo#o#o#o#o#o#o####oo#ooo#####.####ooooo###.",
    ".####o####...##########o#o###ooo#o#o#o#o#o#o#####o#o#o#o####..###o#ooo###.",
    ".###oo####..##########ooo###ooo#o#o#o#o#o#o#####oooooooo####..###oooooo###",
    ".####o###..####o#######o###ooo###o###o###o#######o#o#o#o###...###o#oooo###",
    ".###o####..###ooo#####o###ooooo#o#o#o#o#o#######ooo#ooo####...###oo#ooo###",
    ".#######..###ooo#o###o###ooooo#o#o#o#o#o###.###o#o#o#o#####...###o#oooo###",
    ".#######...###ooooo#######ooo#o#o#o#o#o###.####ooooooo####....###oooooo###",
    "..#####....####o#o#o#########o###o###o###.#####o#o#o#o###.....###o#oooo###",
    "...###.....#####oooooo########o#o#o#o###.####oo#ooo#o####....####oo#ooo##.",
    "....#.....#######ooo#oo###o####o#o#o###.#####o#o#o#o####.....####o#oooo##.",
    ".........####oo###oooooo########o#o###.####oooooooo####......###ooooooo##.",
    ".........###oo#o###o#o#o#########o###.#####o#o#o#o####......#####o#ooo###.",
    "........###oooooo###oooooo######o###.####oo#ooo#o####.......####oooooo###.",
    ".......####o#ooo#####ooo#oo########.#####o#o#o#o####.......####o#ooooo###.",
    ".......###oooooo######oooooo######.####ooooooo#####........####oooooo###..",
    ".......####ooo#########o#o#o###########o#o#o######........#####o#oooo###..",
    ".......###ooooo###o#o###oooooo#######oo#oo#######.........###oo#oooo####..",
    ".......###oo#oo####o#o###ooo#oo######o#########..........####o#ooooo###...",
    "......###oooooo###o#o#o###oooooo#############............###ooooooo####...",
    ".......####ooo#######o#####o#o#o############............#####ooooo####....",
    ".......###ooooo#######o######ooooo#######...............####ooooooo###....",
    ".......###oo#oo###############oo#oo###..................###o#ooo#o####....",
    ".......###ooooo###########o####ooo###..................####ooooooo###.....",
    ".......####ooo###########o###########..................####o#o#o#####.....",
    "........###oo#o#o#o#o#o#o#o#o#######...................###o#ooo#####......",
    ".........######o###o###o###o#######...................#####o#o#o####......",
    ".........#####o#o#o#o#o#o#o######.....................####ooooo####.......",
    "..........#######o###o###o#####.......................###o#o#o####........",
    "...........#####o#o#o#o#o#####.......................####oo#oo####........",
    "............#################........................####o#o#####.........",
    "..............#############..........................###oooo####..........",
    "...............###########...........................####o#####...........",
    "....................#...............................####ooo###............",
    "....................................................###o#o###.............",
    "....................................................###oo###..............",
    "...................................................####o###...............",
    "...................................................#######................",
    "....................................................#####.................",
    ".....................................................###..................",
    "......................................................#..................."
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
    const pull=Math.max(0,Math.min(1,(k-8)/7,(52-k)/20));
    const x=Math.round((pull-1)*37),y=Math.round((1-pull)*26);
    paint(coil);
    for(const r of [7,4]){
      for(let j=0;j<=65;j++){
        const u=j/65;
        const cx=Math.round(46+(24+x)*u+(1-pull)*26*Math.sin(Math.PI*u)),cy=Math.round(96+(y-45)*u);
        for(let i=-r;i<=r;i++)for(let v=-r;v<=r;v++)
          if(i*i+v*v<=r*r)dot(cx+i,cy+v,r===7||(2*cx+2*i-cy-v)%13===0?'#':'o');
      }
    }
    rotate(hook,70,51,.35*(pull-1),x,y);
    if(k>14&&k<20)glint(98,16,6);
    return canvas;
  };
})();
return grapnel_mono;
},
function(){
const fruitcrepe_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cone = { x: 7, y: -2, rows: [
    "............................................##########....................................................",
    ".........................................################.................................................",
    "........................................###################...............................................",
    "......................................#########o#o#o########..............................................",
    ".....................................#########o###o###o######.............................................",
    "...................................######o#o#o#o#o#o#o#o#o####............................................",
    "..................................######o###o###o###o###o######...........................................",
    "................................#######o#o#o#o#o#o#o#o#o#o#o####..........................................",
    "...............................#######o###o###o###o###o###o######.........................................",
    "..............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####........................................",
    ".............................#######o#o#o###o###o###o###o###o######............#..........................",
    "............................#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####......###########.....................",
    "...........................#######o#oooo##o###o###o#o#o###o###o#####...#################..................",
    ".....................#....#####o#o#ooooo#o#o#o#o#o#ooo#o#o#o#o#o#####.#########o#########.................",
    "................################o#oooo##o###oo##o###ooo#o###o###o#########o#o#o#o#o#o#####................",
    "..............###############o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o######oo###########o######..............",
    "............##################o##ooo##oo##o###oo##o###o###o###o#######o########o########o####.............",
    "...........######oooo#oooo#####o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###oo####ooooooooo####oo###.............",
    "..........######o#########o#####ooo#o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo#####o###............",
    ".........####o#######o######oo###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo###ooooooooooooooo####o###...........",
    "........####o####ooooooooo####o###o###o###o###o###o###o###o###o########ooooooooooooooooo########..........",
    "........###oo##ooooooooooooo##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o###ooooooooooooooooooo###o###..........",
    ".......#######ooo#ooo#ooo#ooo#######o###o###o###o###o##oo###o#####o###ooo#ooo#o#o#ooo#ooo###o###..........",
    ".......######ooooooooooooooooo##o##o#o#o#o#o#o#ooo#o#o#o#o#o#o###o###ooooooooooooooooooooo###o###.........",
    "......####o##oooooooo#oooooooo##o#####o###o###o##oo###o###o###o#####ooooooooooo#ooooooooooo######.........",
    "......###o##ooooooooooooooooooo##o###o#o#ooo#o#o#o#o#o#o#o#o#o###o##oooooooooo#o#oooooooooo##o###.........",
    "......######o#ooo#oo###oo#ooo#o#####o###o#ooo###o###o###o###o#######o#ooo#ooo#####ooo#ooo#o######.........",
    "......###o##oooooooo#o#oooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooooooooo#o#oooooooooo##o###.........",
    "......######oooooooo###oooooooo#####o#o###o###o###o###o###o#####o##oooooooo#o#####o#oooooooo##o###........",
    ".....###o##oooooo#oo#o#oo#oooooo##o##o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooooo###o#o#o###oooooo##o###.........",
    "......######o#oo###########oo#o#####o###o###o###o###o###o#o#o#######o#ooo#o#########o#ooo#o######.........",
    "......###o##ooooo##o#o#o##ooooo##o###o#o#o#o#o#o#o#o#o#o#ooo#o###o##oooooo#ooooooooo#oooooo##o####........",
    "......######oooo#ooooooooo#oooo#######o###o###o###oo##o###o###o#####ooooooooooooooooo#ooooo########.......",
    "......###o##ooooooooooooooooooo##o###o#o#o#ooo#o#o#ooo#o#o#o#o###o###oooooooooooo############o######......",
    ".....#####o###ooo#ooo#ooo#ooo###o###o###o###oo##o###o###o###o#####o###ooo#ooo#o#############o########.....",
    "....#########ooooooooooooooooo##o##o#o#o#o#o#ooo#o#o#o#o#o#o#o#o######ooooooo####o#oo##ooo############....",
    "...###########ooooooooooooooo#########o###o###o###o###o###o###o########ooooo####o#########o############...",
    "..######o##oo##ooooooooooooo##oo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo###ooo###o######o######o###oo######..",
    ".#######o###o#####ooo#ooo#####o#########o###o###o###o###o###o#######o#####o#######ooo#ooo#######o########.",
    "#######ooo###o#######o######oo###o#####o#o#o#o#o#o#o#o#o#o#o#o#######o######o###ooooooooooo######o#######.",
    "######o#o#o#####o#########o#####o#o#######o###o###o###o###o###o###o###o#####o##oooooo#oooooo##o###o#######",
    "#######ooooo#####oooo#oooo#####oooooo####o#o#o#o#o#o#o#o#o#o#o###oooo###o##o###ooooooooooooo###o##o#######",
    ".#######o#o#o#################o#o#o#o#######o###o###o###o###o###o#o#o#########ooo#oo###oo#ooo#####o######.",
    "..######oo#ooo#o###########ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o####oo#ooo#####o##oooooo#o#oooooo##o########..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#####o#o#o#o#o#####oooooo###oooooo###########..",
    "..#######ooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o####oooooooooo##o##oooo#oo#o#oo#oooo##o######...",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o#####o#o#o#o#o#o#####oo###########oo##########...",
    "....#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o####oo#ooo#ooo#oo##o##ooo##o#o#o##ooo##o######....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#####oo#ooooooooo#oo########.....",
    ".....######ooooooooooooooooooooooooooooooooooooooo########ooooooooooooooo##o###ooooooooooooo###o#####.....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o##oo#ooo#ooo#oo##o#####......",
    "......######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##o###ooooooooooo#########......",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo##########.......",
    ".......######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o######o######o######.......",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#########o#######........",
    "........#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#oo##ooo#######.........",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.........",
    ".........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############..........",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "..........######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######...........",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "...........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "............#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.............",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..............",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "..............######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######................",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    "................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    ".................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................",
    "..................#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######....................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................",
    "....................######oooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    ".....................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######.......................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......................",
    "......................######oooooooooooooooooooooooooooooooooooooooooooooooo######........................",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........................",
    ".......................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.........................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "........................######oooooooooooooooooooooooooooooooooooooooooooo######..........................",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................",
    ".........................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######...........................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "..........................######ooooooooooooooooooooooooooooooooooooooo#######............................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............................",
    "...........................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.............................",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............................",
    "............................######ooooooooooooooooooooooooooooooooooo######...............................",
    ".............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............................",
    ".............................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######................................",
    "..............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................................",
    "..............................######ooooooooooooooooooooooooooooooo######.................................",
    "...............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................................",
    "...............................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..................................",
    "................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................................",
    "................................######oooooooooooooooooooooooooo#######...................................",
    ".................................#######o#o#o#o#o#o#o#o#o#o#o#o#######....................................",
    ".................................#######oo#ooo#ooo#ooo#ooo#ooo########....................................",
    "..................................######o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    "..................................#######ooooooooooooooooooooo######......................................",
    "...................................#######o#o#o#o#o#o#o#o#o#o#######......................................",
    "....................................#######ooo#ooo#ooo#ooo#oo######.......................................",
    "....................................######o#o#o#o#o#o#o#o#o########.......................................",
    "....................................#######ooooooooooooooooo######........................................",
    ".....................................#######o#o#o#o#o#o#o#o#######........................................",
    "......................................######oo#ooo#ooo#ooo#######.........................................",
    "......................................######o#o#o#o#o#o#o#######..........................................",
    ".......................................######ooooooooooooo######..........................................",
    ".......................................#######o#o#o#o#o#o######...........................................",
    "........................................#######ooo#ooo#o#######...........................................",
    "........................................########o#o#o#o#######............................................",
    ".........................................######oooooooo######.............................................",
    ".........................................#######o#o#o#o######.............................................",
    "..........................................##################..............................................",
    "..........................................##################..............................................",
    "...........................................################...............................................",
    "............................................##############................................................",
    ".............................................############.................................................",
    "..............................................##########.................................................."
  ] };

  const cream = { x: 39, y: 1, rows: [
    "............................##........................",
    "...........................####.......................",
    "..........................######......................",
    ".........................#########....................",
    ".........................####o#####...................",
    ".........................####oo#####..................",
    ".........................####oooo####.................",
    ".........................####ooooo####................",
    ".........................####oooooo####...............",
    ".........................###oooooooo####..............",
    ".........................###ooooooooo####.............",
    "........................####oooooooooo####............",
    "........................###oooooooooooo###............",
    "......................#####oooooooooooo####...........",
    "....................######oooooooooooooo####..........",
    "...................######oooo#o#oooooooo####..........",
    "..................#####ooooo#o#o#ooo#oooo###..........",
    ".................####oooooooo###ooo###ooo####.........",
    "................####oooooooo##oooooo#ooooo###.........",
    "...............####oooooooo#o#o#ooo#o#o#oo####........",
    "..............####oooooooo#o###ooooo###ooo####........",
    "..............###oooooooo#o###ooooo#o#o#oo####........",
    ".............####ooooooo#o###ooooooo##ooooo###........",
    ".............####oooo#o#####ooooooo###ooooo###........",
    ".............####ooo#o###o#ooooooo#o#o#oooo####.......",
    ".............###o#o#o###o#ooooooo#o#o#ooooo####.......",
    ".............####oo##ooo#ooooooo#o#o#ooooooo###.......",
    ".............###o###o#ooooooo#o#o#o#oooooooo####......",
    ".............####o#o#ooooooo#o###o#ooooooooo#####.....",
    "............####o#ooooo#o#o#o###o#ooooooooo#o#####....",
    "...........####ooooo#ooo#oo###oo#ooooooooooo#oo####...",
    "..........##o#o#o#o#o#o#####o#o#ooooooooooo###oo####..",
    ".........##o#o#o#o#######o#o#ooooooooooooo###o#oo####.",
    "........##o#########o#o#o#ooooooooooooooo#o#o#oooo###.",
    "........##oo#ooo#ooo#ooooooooooooooooooo#o#o#ooooo####",
    ".......#####o#o#o#ooooooooooooooooooooo#o###oooooo####",
    ".......###oooooooooooooooooooooooooooo#o###oooooooo###",
    "......####ooooooooooooooooooooooooo#o#o###ooooooooo###",
    ".....####ooooooooooooooooooooooo#ooo###o#oooooooooo###",
    "....####ooooooooooooooooooo#o#o#o#####o#ooooooooooo###",
    "...####ooooooooooooo#o#o#o#o#o#####o#o#oooooooooooo###",
    "...###ooooooooo#o#o#o#o#o#######o#o#oooooooooooooo####",
    "..####oooooo#ooo#ooo#######o#ooo#ooooooooooooooooo####",
    "..###oooo#o#o#########o#o#o#o#oooooooooooooooooooo####",
    ".####ooo#o#####o#o#o#o#o#o#ooooooooooooooooooooooo###.",
    ".###ooooo#o#o#o#o#o#ooooooooooooooooooooooooooooo####.",
    "####oooooooo#oooooooooooooooooooooooooooooooooooo###..",
    "####oooooooooooooooooooooooooooooooooooooooooooo####..",
    "###ooooooooooooooooooooooooooooooooooooooooooooo####..",
    "###oooooooooooooooooooooooooooooooooooooooooooo####...",
    "###oooooooooooooooooooooooooooooooooooooooooooo####...",
    "###ooooooooooooooooooooooooooooooooooooooooooo####....",
    "###ooooooooooooooooooooooooooooooooooooooooooo###.....",
    "###oooooooooooooooooooooooooooooooooooooooooo####.....",
    "###oooooooooooooooooooooooooooooooooooooooooo###......",
    "###ooooooooooooooooooooooooooooooooooooooooo####......",
    ".##########oooooooooooooooooooooooooooooooo####.......",
    "..###......#######ooooooooooooooooooooooooo###........",
    "...#..............########oooooooooooooooo####........",
    "..........................#######oooooooo####.........",
    ".................................###########..........",
    "......................................#####...........",
    ".......................................###............",
    "........................................#............."
  ] };

  const berry = { x: 21, y: 18, rows: [
    "...............########.........................",
    "............###################.................",
    "..........########################..............",
    ".........###########################............",
    "........########o###o###o############...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#######.........",
    "......####o###o###o###o###o###o###o#####........",
    ".....####o#o#o#o#ooooooo#o#o#o#o#o#o#####.......",
    "....####o###o###ooooooooo###o###o###o#####......",
    "...####o#o#o#o#ooooooooooo#o#o#o#o#o#o#####.....",
    "...###o###o##oooooo#o#o#o#o###o###o###o#####....",
    "..#####o#o#ooooooooooooooooooo#o#o#o#o#o#####...",
    "..######o###ooo#o#o#o#o#o#o#o#o#o###o###o####...",
    ".####o#o#o#o#ooooooo#ooooooooooooo#o#o#o#o####..",
    ".#####o###o###o#o#o###o#o#o#o#o#o#o###o###o###..",
    ".####o#o#o#ooooooooo#ooooooooooooooo#o#o#o#####.",
    ".###o###o###o#o#o#o#o#ooooo#o#o#o#o#o###o######.",
    "#####o#o#o#oooooooooooooooo#oooooooo#o#o#o#o####",
    "######o###o#o#o#o#o#ooooooo#ooooo#o###o###o#####",
    "#####o#o#o#ooooooooooooooooooooooo#ooo#o#o#o####",
    "####o###o###o#o#o#o#ooooooooooo#o###o###o###o###",
    "###o#o#o#o#ooooo#ooooooooooooooooo#ooo#o#o#o####",
    "######o###o#o#o###o#ooooooooo#o#o#o#o#o###o#####",
    "###o#o#o#ooooooo#ooooooooooooooooooooo#o#o#o####",
    "####o###o#o#o#o#o#o#ooo#ooooo#o#o#o#o###o###o###",
    "###o#o#o#oooooooooooooo#oooooooooooooo#o#o#o####",
    "######o###o#o#o#o#ooooo#ooo#o#o#o#o###o###o#####",
    "###o#o#o#oooooooooooooo#oooooo#ooooo#o#o#o#o####",
    "####o###o#o#o#o#o#ooooooo#o#o###o#o#o###o#######",
    "#####o#o#ooooooooooooooooooooo#ooooo#o#o#o#o####",
    "##########o#o#o#o#ooooo#o#o#o###o#o###o###o####.",
    "#####o#o#oooo#oooooooooooooooooooo#o#o#o#o#####.",
    ".###o###o#o#o#o#o#ooooo#o#o#o#o#o###o###o#####..",
    ".####o#o#oooo#ooooo#oooooooooooo#o#o#o#o#o####..",
    ".#####o###o#o#o#ooo#o#o#o#o#o#o###o###o######...",
    ".####o#o#o#oooooooo##ooooooooo#o#o#o#o#o#####...",
    ".#######o###o#o#ooo###o#o###o###o###o#######....",
    "..###o#o#o#ooooooooooooooo#o#o#o#o#o#o#o####....",
    "..####o###o#o#o#o#o#o#o#o#####o###o###o####.....",
    "..#####o#o#ooooooooooooooo#o#o#o#o#o#o####......",
    "...#####o###o#o#o#o#o#o#o###o###o###o####.......",
    "...####o#o#o#ooooooooo#o#o#o#o#o#o#o####........",
    "...#######o###o#o#o###o###o###o########.........",
    "....###o#o#o#ooooo#o#o#o#o#o#o#o######..........",
    "....####o###o#o#o###o###o###o########...........",
    ".....####o#o#o#o#o#o#o#o#o#o#######.............",
    ".....#####o###o###o###o###o#######..............",
    "......###o#o#o#o#o#o#o#o#o#######...............",
    "......######o###o###o##########.................",
    ".......####o#o#o#o#o#o#######...................",
    "........######o###o########.....................",
    ".........################.......................",
    "..........#############.........................",
    "...........##########..........................."
  ] };

  const paper = { x: 6, y: 33, rows: [
    ".......................................................................................................##...",
    "......................................................................................................####..",
    "....................................................................................................#######.",
    "..................................................................................................##########",
    ".................................................................................................######o####",
    "...............................................................................................######o#####.",
    ".............................................................................................######oooo###..",
    "...........................................................................................######o#o#o####..",
    ".........................................................................................#######ooo#oo####..",
    "...##..................................................................................########o#o#o#####...",
    "..#####...............................................................................######ooooo#ooo####...",
    ".########...........................................................................#######o#o#o#o#o####....",
    "############......................................................................#######oo#o#o#o#oo###.....",
    "#####o########..................................................................#######o#o#ooo#o#o#####.....",
    ".####oooo#######...............................................................######oooo#ooooooo#o###......",
    "..###o#o#o#########..........................................................######o#o#o#ooooo#o#o####......",
    "..####ooo#o#o########......................................................#######ooo#ooooooo#o#oo###.......",
    "...####o#o#o#o#o#######..................................................########o#o#ooooooo#o#o#####.......",
    "...####oooooo#ooo########...............................................######ooo#ooooooo#ooo#ooo###........",
    "....###o#o#o#o#o#o#o########..........................................#######o#o#ooooooo#o#o#o#o####........",
    "....####ooooo#o#o#o#o#########......................................######ooo#o#ooooo#o#o#o#o#oo###.........",
    ".....####o#o#o#o#o#o#o#o#########..................................######o#o#ooooooo#o#o#o#o#o#####.........",
    ".....####oooo#ooo#ooo#ooo#o#######...............................######oo#ooooooooooo#ooo#ooo#o###..........",
    "......#####o#o#o#o#o#o#o#o#o#########..........................######o#o#ooooooo#o#o#o#o#o#o#o####..........",
    "......####ooooo#o#o#o#o#o#o#o#o########......................######oo#o#ooooooo#o#o#o#o#o#o#oo###...........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o########.................########o#ooooooo#o#o#o#o#o#o#o#o#####...........",
    "........###oooooo#ooo#ooo#ooo#ooo#oo#######..............#######o#ooooooooooo#ooo#ooo#ooooooo###............",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o########..........#######o#ooooooo#o#o#o#o#o#o#o#o#o#o####............",
    ".........###ooooooo#o#o#o#o#o#o#o#o#o#o#########......######o#o#ooooooo#o#o#o#o#o#o#oooooooo###.............",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "..........###oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#############ooooooooooo#ooo#ooo#oooooooooooo####..............",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o######..............",
    "...........####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooooo#o#o#o#o#o#o#oooooooooo#######...............",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#########...............",
    "............####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooooooooooo###########................",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#############.................",
    ".............####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#oooooooo########o#o####.................",
    "..............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.................",
    "..............######ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#########o#o#o#####..................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o###o###...................",
    "...............#########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#######o#o#o#o#o#o####...................",
    "................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o####....................",
    "................####o########oooo#ooo#ooo#ooo#ooo#ooo#oooooooo########o#o#o#o#o#o#o#####....................",
    ".................####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o###o###o#####.....................",
    "..................####o#o#########o#o#o#o#o#o#o#o#ooooooo#########o#o#o#o#o#o#o#o#o####.....................",
    "..................#####o#o#o#######o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o####......................",
    "...................###o#o#o#o#########ooo#ooo#ooooooo#######o#o#o#o#o#o#o#o#ooo#o#####......................",
    "...................######o###o###########o#o#o#o#o###########o###o###o###o#ooooo#o###.......................",
    "....................###oo#o#o#o#o#########oooooo########o#o#o#o#o#o#o#o#ooooooo#o####.......................",
    "....................#####o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#ooooooo#o####........................",
    ".....................#####o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#ooooooo#o#o#####........................",
    "......................###o###o###o###o###########o###o###o###o###ooooooooo###o#####.........................",
    "......................####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o####.........................",
    ".......................####o#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#ooooooooo#o#o#o#o####..........................",
    ".......................#####o#ooooo#o#o#o#o#o#o#o#########o#ooooooo#o#o#o#o#o#####..........................",
    "........................###o#o#ooooooo###o###o#######o######oooo#o###o###o###o###...........................",
    "........................####o#o#ooooooooo#o#o#####o#ooo#o####oo#o#o#o#o#o#o#o####...........................",
    ".........................####o#o#o#ooooooo#o#####o#o###o#o#####o#o#o#o#o#o#o####............................",
    "..........................###oo#o#o#ooooooooo##ooo#######ooo##o#o#o#o#o#o#o####.............................",
    "..........................#######o###o#ooooo###o##ooo######o#####o###o###o#####.............................",
    "..........................####o#o#o#o#o#o#oo##o##ooooo######o###o#o#o#o#o#o####.............................",
    "...........................####o#o#o#o#o#o#o###o#ooooo#####o###o#o#o#o#o#o####..............................",
    "...........................####oo#o#o#o#o#o###oo#ooooo#####oo###o#o#o#o#o#####..............................",
    "............................#####o###o###o###o####ooo####o###o###o###o#######...............................",
    ".............................###o#o#o#o#o#o###o#########o###o###o#o#o#o#o###................................",
    ".............................####o#o#o#o#o#o###o#######o###o###o#o#o#o#o####................................",
    "..............................###oo#o#o#o#o###oo######o####oo###o#o#o#o#####................................",
    "..............................#######o###o#####o#####o#####o#####o###o#####.................................",
    "...............................####oo#o#o#o#o###oo#######oo###o#o#o#o#o###..................................",
    "...............................####o#o#o#o#o#####o#o###o#o#####o#o#o#o####..................................",
    "................................####o#o#o#o#o#####ooooooo#####o#o#o#o####...................................",
    ".................................####o###o###o#######o#######o###o#######...................................",
    ".................................####oo#o#o#o#o#o#########o#o#o#o#o#o###....................................",
    "..................................###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####....................................",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................................",
    "...................................####o#o###o###o###o###o###o###o#####.....................................",
    "...................................####oo#o#o#####o#o#o#o#o#o#o#o#o###......................................",
    "....................................#####o#o#o#o#####o#o#o#o#o#o#o####......................................",
    "....................................####o#o#o#o#o#o#o#####o#o#o#o####.......................................",
    ".....................................####o###o###o###o#######o#######.......................................",
    ".....................................####oo#o#o#o#o#o#o#o#o#####o###........................................",
    "......................................#####o#o#o#o#o#o#o#o#o#o#o####........................................",
    ".......................................###ooo#o#o#o#o#o#o#o#o#o####.........................................",
    ".......................................####o#o###o###o###o###o#####.........................................",
    "........................................###oo#o#o#o#o#o#o#o#o#####..........................................",
    "........................................#####o#o#o#o#############...........................................",
    ".........................................#######################............................................",
    "..........................................#####################.............................................",
    "...........................................################.................................................",
    "............................................######.........................................................."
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
    const a=(frame%54)*Math.PI/27;
    const dip=(.5-.5*Math.cos(a))**2;
    paint(cone);
    paint(cream,Math.round(2*dip),4-Math.round(11*dip));
    rotate(berry,42,45,.21*dip,Math.round(4*dip),Math.round(16*dip));
    paint(paper);
    return canvas;
  };
})();
return fruitcrepe_mono;
},
function(){
const cementmixer_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const chassis = { x: 4, y: 16, rows: [
    "..........................................................................#############################...............",
    ".........................................................................################################.............",
    "........................................................................##################################............",
    ".......................................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    ".......................................................................####o###o###o###o###o###o###o###o####..........",
    ".......................................................................###o#ooooooooooooooooooooooooo#o#o####.........",
    ".......................................................................####ooooooooooooooooooooooooooo#o#o####........",
    ".......................................................................###o#ooooooooooooooooooooooooo#o#o#o####.......",
    ".......................................................................####o###o###o###o###o###o###o###o###o###.......",
    ".......................................................................###o#o#o#####################o#o#o#o#####......",
    ".......................................................................####o#o#######################o#o#o#o#####.....",
    ".......................................................................###o#o###ooooooooooooooooooo###o#o#o#o####.....",
    ".......................................................................####o#####o#o#o#ooooooooo#o#o###o###o#####.....",
    ".......................................................................###o#o###ooooooooooooooo###oo####o#o#o#####....",
    ".......................................................................####o#o###o#o#o#oooooooo####o###o#o#o#o####....",
    ".......................................................................###o#o###oooooooooooooooo###oo###o#o#o#o####...",
    ".......................................................................####o#####o#o#ooooooooooo###o#o#####o#######...",
    ".......................................................................###o#o###oooooooooooooooo####oo####o#o#o####...",
    ".......................................................................####o#o###o#o#ooooooooo#o#####o###o#o#o#o###...",
    ".......................................................................###o#o###ooooooooooooooooo###ooo###o#o#o#####..",
    ".......................................................................####o#####o#ooooooooo#o#o#####o#o###o###o####..",
    ".......................................................................###o#o###oooooooooooooooooo###ooo####o#o#o###..",
    ".......................................................................####o#o###ooooooooo#o#o#o#o###o#o###o#o#o####..",
    ".......................................................................###o#o###ooooooooooooooooooo###ooo###o#o#o####.",
    ".......................................................................####o#####ooooooo#o#o#o#o#o#####o#######o#####.",
    ".......................................................................###o#o###ooooooooooooooooooo###oooo##o#o#o####.",
    ".......................................................................####o#o###ooooo#o#o#o#o#o#o#####o#o###o#o#o###.",
    ".......................................................................###o#o###oooooooooooooooooooo###oooo###o#o####.",
    ".......................................................................####o#####ooo#o#o#o#o#o#o#o#o###o#o#####o#####.",
    ".......................................................................###o#o###oooooooooooooooooooo####oooo##o#o####.",
    ".......................................................................####o#o###o#o#o#o#o#o#o#o#o#o#####o#o###o#o####",
    ".......................................................................###o#o###ooooooooooooooooooooo###ooooo###o#####",
    ".......................................................................####o#####o#o#o#o#o#o#o#o#o#o#o###o#o##########",
    ".......................................................................###o#o###################################o#####",
    ".......................................................................####o#o#################################o#o####",
    ".......................................................................###o#o#o###############################o#o#####",
    ".......................................................................####o###o###o###o###o###o###o###o###o###o######",
    "........##################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "......#####################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o####",
    ".....#####################################################################o#o#o#o#########o#o#o#o#o#o#################",
    ".....######################################################################o###o###########o###o###o####ooooooo#######",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#########o#o#o#o#o#o##ooooooooo######",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo######",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooo######",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#######o###o###o###o###o###ooooooooo######",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#######",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o###o#o#o#o#o#o#o#o#o#o#o###########o####",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####",
    "...########################################################################o#######o###o###o###o###o###o###o###o######",
    "..########################################################################o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####",
    ".##########################################################################o#o#######################o#o#o#o#o#o#o####",
    "####o#o#o#o#######o#######o#o#o#o#o#o#o#o#o#######o#######o#o#o#o#o#o#o###o#o#o#o#o#o#o#######o#######o#o#o#o#o#o#####",
    "###o###o#########o#o###########o###o###o#########o#o###########o###o###o###o###o###o#########o#o###########o###o######",
    "####o#o###o#######o#######o###o#o#o#o#o###o#######o#######o###o#o#o#o#o###o#o#o#o#o###o#######o#######o###o#o#o#o#####",
    "#####o###o#o#############o#o#####o###o###o#o#############o#o#####o###o#####o#o#o#o###o#o#############o#o###o#o#o#o####",
    "####o#####o###############o#####o#o#o#####o###############o#####o#o#o#o###o#o#o#o#####o###############o#####o#o#o#####",
    "###o###############################o###############################o###o###o###o###############################o######",
    "####o#########ooooooooo#########o#o#o#########ooooooooo#########o#o#o#o###o#o#o#o#########ooooooooo#########o#o#o#####",
    "#############o#o#o#o#o#o#########o###########o#o#o#o#o#o#########o###o#####o#o#o#########o#o#o#o#o#o#########o#o#o####",
    "############ooo#######ooo#########o#########ooo#######ooo#########o#o#o#################ooo#######ooo#################",
    "###########o#o#########o#o#################o#o#########o#o#########o###o###############o#o#########o#o################",
    "######oo##ooo###o###o###ooo###oo##o###oo##ooo###o###o###ooo###oo##o#o#o#o#########oo##ooo###o###o###ooo###oo##########",
    "###########o#########o###o#################o#########o###o###########o###o###o#########o#########o###o###########o####",
    ".#########oo##o###o###o##oo###############oo##o###o###o##oo###########################oo##o###o###o##oo##############.",
    "..#########o#####ooo#####o#################o#####ooo#####o#############################o#####ooo#####o##############..",
    ".########oo#####ooooo#####oo#############oo#####ooooo#####oo#########################oo#####ooooo#####oo###########...",
    "..#########o#####ooo#####o#################o#####ooo#####o#########...........#########o#####ooo#####o#########.......",
    "..########oo##o###o###o##oo###############oo##o###o###o##oo########...........########oo##o###o###o##oo########.......",
    "..#########o###o#########o#################o###o#########o#########...........#########o###o#########o#########.......",
    "..####oo##ooo###o###o###ooo###oo######oo##ooo###o###o###ooo###oo###...........####oo##ooo###o###o###ooo###oo###.......",
    "..#########o#o#########o#o#################o#o#########o#o#########...........#########o#o#########o#o#########.......",
    "...#########ooo#######ooo#########.#########ooo#######ooo#########.............#########ooo#######ooo#########........",
    "...##########o#o#o#o#o#o##########.##########o#o#o#o#o#o##########.............##########o#o#o#o#o#o##########........",
    "....##########ooooooooo##########...##########ooooooooo##########...............##########ooooooooo##########.........",
    "....#############################...#############################...............#############################.........",
    ".....#####o###############o#####.....#####o###############o#####.................#####o###############o#####..........",
    "......###o#o#############o#o###.......###o#o#############o#o###...................###o#o#############o#o###...........",
    ".......###o#######o#######o###.........###o#######o#######o###.....................###o#######o#######o###............",
    "........#########o#o#########...........#########o#o#########.......................#########o#o#########.............",
    ".........#########o#########.............#########o#########.........................#########o#########..............",
    "...........###############.................###############.............................###############................",
    ".............###########.....................###########.................................###########..................",
    "..................#...............................#...........................................#......................."
  ] };

  const drum = { x: 0, y: -2, rows: [
    "........................#####.....................................................",
    "......................############................................................",
    "....................####################..........................................",
    "..................#############################...................................",
    "................#######oooooooo######################.............................",
    "..............#######ooooooooo####ooo####################.........................",
    ".............######oooooooooo####oooooooooo###############........................",
    "..........#######oooooooooooooooooooooooooooooooo##########.......................",
    "........#######oooooooooooooooooooooooooooooooooooooooo#####......................",
    ".......######ooooooooooooo###oooooooooooooooooooooooooooo#####....................",
    "....#######ooooooooooooo####oooooooooooooooooooooooooooooo#####...................",
    "...######oooooooooooooo####ooooooooooooooooooooooooooooooo######..................",
    "..#####ooooooooooooooo####ooooooooooooooooooooooooooooooo####o###.................",
    ".####oooooooooooooooo####ooooooooooooooooooooooooooooooo####ooo####...............",
    "###o+ooooooooooooooo####ooooooooooooooooooooooooooooooo####oooo#####..............",
    "####ooooooooooooooo####ooooooooooooooooooooooooooooooo####ooooooo#####............",
    "####oo+ooo+ooooooo####ooooooooooooooooooooooooooooooo####ooooooooo#####...........",
    "####oooooooooooooo###ooooooooooooooooooooooooooooooo####ooooooooooo#####..........",
    ".###+ooo+ooo+ooo+###ooooooooooooooooooooooooooooooo####oooooooooooooo####.........",
    ".###oooooooooooo####oooooooooooooooooooooooooooooo####oooooooooooooooo#####.......",
    ".###oo+ooo+ooo+o###ooo+oooooooooooooooooooooooooo####oooooooooooooooooo#####......",
    ".####oooooooooo###oooooooooooooooooooooooooooooo####ooooooooooooooooooooo####.....",
    ".####ooo+ooo+o####oo+ooo+ooo+ooooooooooooooooooo###ooooooooooooooooooooooo####....",
    ".####ooooooooo###oooooooooooooooooooooooooooooo###ooooooooooooooooooooooooo####...",
    "..###o+ooo+oo####o+ooo+ooo+ooo+ooo+ooooooooooo####oooooooooooooooooooooooooo####..",
    "..###oooooooo###ooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooo####.",
    "..###ooo+ooo####+ooo+ooo+ooo+ooo+ooo+ooo+oooo###ooooooooooooooooooooooooooooo####.",
    "..###ooooooo###ooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooo###.",
    "..####+ooo+o###ooo+ooo+ooo+ooo+ooo+ooo+ooo+####ooooooooooooooooooooooooooooooo####",
    "..####ooooo####ooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooo####",
    "..####+o+oo###oo+ooo+ooo+ooo+ooo+ooo+ooo+o###ooo+ooo+ooooooooooooooooooooooooo####",
    "...###ooo+o###ooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooo####",
    "...###+o+o+###+ooo+ooo+ooo+ooo+ooo+ooo+o####oooooo+ooo+ooo+oooooooooooooooo#oo####",
    "...###o+oo####o+oooooooooooooooooooooooo###oooooooooooooooooooooooooooooooo#oo####",
    "...####o+o###o+o+o+o+ooo+ooo+ooo+ooo+oo###oooooo+ooo+ooo+ooo+ooo+ooooooooo#ooo####",
    "...####oo+###+ooo+ooo+oooooooooooooooo####oooooooooooooooooooooooooooooooo#ooo####",
    "...####o+o###o+o+o+o+o+o+o+ooo+ooo+ooo###ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo#ooo####",
    "....###+oo###oo+ooo+ooo+ooo+ooooooooo####oooooooooooooooooooooooooooooooo#oooo###.",
    "....###o+o+#+o+o+o+o+o+o+o+o+o+o+ooo+###oooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+#oo+####.",
    "....###oo+ooo+ooo+ooo+ooo+ooo+ooo+oo###oooooooooooooooooooooooooooooooooo#ooo####.",
    "....###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o#o+oo####.",
    ".....###ooo+ooo+ooo+ooo+ooo+ooo+ooo###oooooooooooooooooooooooooooooooooo#oooo###..",
    "......###o+o+o+o+o+o+o+o+o+o+o+o+o+###oooo+o+ooo+ooo+ooo+ooo+ooo+ooo+oo##ooo####..",
    ".......###ooo+ooo+ooo+ooo+ooo+ooo+###oooo+ooo+ooooooooooooooooooooooooo#oooo###...",
    ".......####o+o+o+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo#ooo+####...",
    "........####ooo+ooo+ooo+ooo+ooo+o###ooooooo+ooo+ooo+ooooooooooooooooo##oooo###....",
    ".........####o+o+o+o+o+o+o+o+o+o+###oooo+o+o+o+o+o+o+o+o+ooo+ooo+ooo+#oo+o####....",
    "..........####ooo+ooo+ooo+ooo+oo###oooooo+ooo+ooo+ooo+ooo+oooooooooo#ooooo####....",
    "...........####o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o+o+o+o+ooo+##o+oo####.....",
    "............###+ooo+ooo+ooo+ooo####oooo+ooo+ooo+ooo+ooo+ooo+ooo+oo##ooooo####.....",
    ".............###+o+o+o+o+o+o+o+###oooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+ooo####......",
    ".............####+ooo+ooo+ooo+o###ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo#ooo+oo###.......",
    "..............####+o+o+o+o+o+o####oooo+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+####.......",
    "...............####+ooo+ooo+oo###oooooo+ooo+ooo+ooo+ooo+ooo+ooo#ooo+oo####........",
    "................####+o+o+o+o+####ooo+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+####.........",
    ".................####+ooo+ooo###ooooo+ooo+ooo+ooo+ooo+ooo+oo##ooo+ooo###..........",
    "..................####+o+o+o+###oooo+o+o+o+o+o+o+o+o+o+o+o+##o+o+o+o####..........",
    "...................###o+ooo+####ooo+ooo+ooo+ooo+ooo+ooo+oo#+ooo+ooo####...........",
    "....................#####o+o###ooooo+o+o+o+o+o+o+o+o+o+o##+o+o+o+o####............",
    ".....................##########oooooo+ooo+ooo+ooo+ooo+##o+ooo+ooo####.............",
    "......................#########ooo+o+o+o+o+o+o+o+o+###+o+o+o+o+o####..............",
    "........................########o#o+ooo+ooo+ooo+####ooo+ooo+oo#####...............",
    "...........................##########o+o+o#######o+o+o+o+o+o+#####................",
    "..............................##########o+ooo+ooo+ooo+ooo+oo#####.................",
    ".................................##########o+o+o+o+o+o+o+o######..................",
    "....................................##########o+ooo+ooo+######....................",
    ".......................................##########o+##########.....................",
    "..........................................#################.......................",
    ".............................................############.........................",
    "................................................######............................"
  ] };

  const chute = { x: -5, y: 24, rows: [
    "......##...................................",
    ".....####..................................",
    "....#######................................",
    "...##########..............................",
    "..####o#######.............................",
    "..###ooo#o#####............................",
    ".###ooooo#o######..........................",
    "###ooooooooo#######........................",
    "####ooooooooo#o######......................",
    "#####oooo##ooo#o######.....................",
    ".###o#o######oo#o#######...................",
    ".####o###oo###oooo########.................",
    ".#######o#o####oooo#o######................",
    ".####o###oooo####ooo#o######...............",
    "..####o###o#o#o####oooo#######.............",
    "..###o#o####ooooo###oooo#o########.........",
    "..####o#o#####o#o#####ooo##########........",
    "...####o#o####oooooo###o#####o######.......",
    "...###o#o#o#####o#o#o#####o#o#o#o####......",
    "...####o#o#o#o####oooo###oooo#oooo####.....",
    "....####o#o#o#o#####o###o#ooo#####o####....",
    ".....######o#o#o#######ooooooo#####o###....",
    "......######o#o#o#o#####oooooo####o####....",
    ".......########o#o#o###ooooooo####oo####...",
    ".........#######o#o###o###ooo###o###o###...",
    "...........########o###oo######o###o#####..",
    ".............#######o###o#####o###o###o###.",
    "...............########oo####o####oo#######",
    ".................#######o#########o#######.",
    "..................#######o#oo##ooo#######..",
    "....................######o#o#o#o#######...",
    "......................#######o#########....",
    "........................#############......",
    ".........................###########.......",
    "............................#####..........",
    ".............................###..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 34, 1, 1);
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
    const t=frame%48;
    paint(chassis);
    paint(drum,0,0,(x,y,color)=>{
      const band=(x-.58*y-.0072*(y-31)**2+120+2.2*t)%26.4;
      if(band<11&&x>13&&x<69&&color!=='#'){
        if(color==='+'||y-x*.34>22||((x+2*y)%5<3))color='#';
      }
      dot(x,y,color);
    });
    const lower=Math.max(0,Math.min(1,(t-8)/10,(40-t)/12));
    rotate(chute,24,48,-1.1*lower);
    return canvas;
  };
})();
return cementmixer_mono;
},
function(){
const pinecone_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 171;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const core = { x: -10, y: 16, rows: [
    "..................................................................#..................................................................",
    "...........................................................###############...........................................................",
    "........................................................#####################........................................................",
    "......................................................#########################......................................................",
    "....................................................#############################....................................................",
    "..................................................#################################..................................................",
    ".................................................###################################.................................................",
    "...............................................#######################################...............................................",
    "..............................................#########################################..............................................",
    ".............................................###########################################.............................................",
    "............................................#############################################............................................",
    "...........................................###############################################...........................................",
    "..........................................#################################################..........................................",
    ".........................................###################################################.........................................",
    "........................................#####################################################........................................",
    "........................................#####################################################........................................",
    ".......................................#######################################################.......................................",
    "......................................#########################################################......................................",
    "......................................#########################################################......................................",
    ".....................................###########################################################.....................................",
    "....................................#############################################################....................................",
    "....................................#############################################################....................................",
    "...................................###############################################################...................................",
    "...................................###############################################################...................................",
    "..................................#################################################################..................................",
    "..................................#################################################################..................................",
    ".................................###################################################################.................................",
    ".................................###################################################################.................................",
    ".................................###################################################################.................................",
    "................................#####################################################################................................",
    "...........#....................#####################################################################....................#...........",
    "..........###...................#####################################################################...................###..........",
    ".........#####.................#######################################################################.................#####.........",
    ".........#####.................#######################################################################.................#####.........",
    ".........######................#######################################################################................######.........",
    ".........######................#######################################################################................######.........",
    "..........##o##................#######################################################################................##o##..........",
    "..........##o##...............#########################################################################...............##o##..........",
    "..........##oo##..............#########################################################################..............##oo##..........",
    "..........##oo##..............#########################################################################..............##oo##..........",
    "..........###o##..............#########################################################################..............##o###..........",
    "..........###oo##.............#########################################################################.............##oo###..........",
    "..........###oo##.............#########################################################################.............##oo###..........",
    "...........###o##.............#########################################################################.............##o###...........",
    "...........##oo###............#########################################################################............###o###...........",
    "...........###oo##............#########################################################################............##oo###...........",
    "...........####o##............#########################################################################............##o####...........",
    "...........###ooo##..........###########################################################################..........##ooo###...........",
    "............####o##...........#########################################################################...........##oo###............",
    "............##o#oo##..........#########################################################################..........##oo#o##............",
    "............###o#o##..........#########################################################################..........##o#o###............",
    "............####oo###.........#########################################################################.........###oo####............",
    ".....#.......####oo##.........#########################################################################.........##o##o##.......#.....",
    "....###......###o#o###........#########################################################################........###o#o###......###....",
    "...#####.....####ooo##........#########################################################################........##ooo####.....#####...",
    "...######....###o#oo###.......#########################################################################.......###oo#o###....######...",
    "...######.....###o##o##.......#########################################################################.......##oo#####.....######...",
    "....##o###....####o#o###......#########################################################################......###o#o####....###o##....",
    "....##oo###...###o#ooo##.......#######################################################################.......##ooo#o###...###oo##....",
    "....###oo##....###o#oo###......#######################################################################......###oo#o###....##oo###....",
    "....###oo###...######oo###.....#######################################################################.....###o##o####...###oo###....",
    ".....###o####..###o#o#oo##.....#######################################################################.....##oo#o#o###..####o###.....",
    ".....####o####..###o#o#oo##....#######################################################################....##oo#o#o###..####o####.....",
    ".....###o#o####.####o#o#o###....#####################################################################....###o#o#o####.####o#o###.....",
    "......###o#o#########o##oo##....#####################################################################....##ooo###o#######o#####......",
    "......####o#o#######o#o#ooo##...#####################################################################...##ooo#o#o#######o#o####......",
    ".......##o#o#o#######o#o#oo###...###################################################################...###oo#o#o#######o#o#o##.......",
    ".......###o#o#oo####o#o#o#oo###..###################################################################..###oo#o#o#o####oo#o#o###.......",
    ".......######o#oo####o###o#oo###.###################################################################.###oo###o######oo###o####.......",
    "........##o#o#o#ooo###o#o#o#oo###.#################################################################.###oo#o#o#o###ooo#o#o#o##........",
    "..##....###o#o#o#ooo###o#o#o#oo#######################################################################oo#o#o#o###ooo#o#o#o###....##..",
    ".######..###o#o#o#ooo###o#o#o#oo#####################################################################oo#o#o#o###ooo#o#o#o###..######.",
    "#############o###o###o###o###o#oo###################################################################oo###o###o#o#o###o###############",
    "####o#########o#o#o#o###o#o#o#o#oo#################################################################oo#o#o#o#o###o#o#o#o#########o####",
    ".##o#o#o#######o#o#o#o###o#o#o#o#ooo#############################################################ooo#o#o#o#o###o#o#o#o#######o#o#o##.",
    ".###o#o#o#o#o#####o#o#o###o#o#o#o#ooo###########################################################ooo#o#o#o#o###o#o#o#####o#o#o#o#o###.",
    "..#oooooooo##o###############o###o##oo#########################################################ooo###o###o###o#######o###ooooooooo#..",
    "..####o#o#ooooooooo#########o#o#o#o#ooo#######################################################ooo#o#o#o#o#########ooooooooo#o#o####..",
    "...####o#o#o#o#o#ooooooo#####o#o#o#o#o#o#####################################################o#o#o#o#o#o#####ooooooo#o#o#o#o#o####...",
    "...###o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o###################################################o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o###...",
    "....#####o###o###o###o###o#######o###o#######################################################o###o###o###o###o###o###o###o###o###....",
    ".....###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###################################################o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###.....",
    "......###o#o#o#o#o#o#o#o#########o#o#o#o#o#################################################o#o#o#o#o#########o#o#o#o#o#o#o#o###......",
    ".......###o#o#o#o#o#o#######ooo###o#o#o#o#o###############################################o#o#o#o#o###ooo#######o#o#o#o#o#o###.......",
    "........#####o###o#######ooooo#######o###o###############################################o###o###o###o##ooo######o###o#######........",
    ".........#####o#o#o###o#ooo#o#o#o#####o#o#o#o###########################################o#o#o#o#####o#o#o#ooo#o###o#o#o#####.........",
    "...........####o###o#o#ooo#o#o#o#o#####o#o#o#o#########################################o#o#o#o#####o#o#o#o#ooo#o#o###o####...........",
    ".............#####o#ooo#o#o#o#o#o#o#o#####o#o#o#o###################################o#o#o#o#####o#o#o#o#o#o#o#ooo#o#####.............",
    "..............###o##oo###o###o###o###o###########o###################################o#######o###o###o###o###o#ooo#####..............",
    ".............###o#ooo#o#o#o#o#o#o#o#o#o#o#o###############################################o#o#o#o#o#o#o#o#o#o#o#ooo#o###.............",
    "............###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###............",
    "............##o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###############################################o#o#o#o#o#o#o#o#o#o#o#o#ooo####............",
    ".............####o###o###o###o###o###o#############.....#####################.....###############o###o###o###o###o#o####.............",
    "..............##o###o#o#o#o#o#################.............###o#o###o#o###.............#################o#o#o#o#o###o##..............",
    "..............#oo########################.................###o#o#o#o#o###...................########################oo#..............",
    "..............#o###################.......................####o#o#o#o####.........................###################o#..............",
    "...............#..........................................###o###o###o###............................................#...............",
    "..........................................................####o#o#o#o####............................................................",
    "..........................................................###o#o#o#o#o###............................................................",
    "..........................................................####o#o#o#o####............................................................",
    "..........................................................###o###o###o###............................................................",
    "..........................................................####o#o#o#o####............................................................",
    "...........................................................####o#o#o####.............................................................",
    "...........................................................###o#o#o#o###.............................................................",
    "...........................................................######o######.............................................................",
    "............................................................###########..............................................................",
    ".............................................................#########...............................................................",
    "..............................................................#######................................................................",
    ".................................................................#..................................................................."
  ] };

  const tip = { x: 38, y: -2, rows: [
    "............#######.................",
    ".........#############..............",
    "........#################...........",
    "......#####################.........",
    ".....######o###o###o########........",
    "....######ooooooooooooo#######......",
    "...######o#o#o#ooooo#o#o#######.....",
    "...###o#ooo#ooooooooooo#ooo#####....",
    "..#####o#o#o#ooooooooooo#o#o#####...",
    "..####ooooooooooooooooooooooo#####..",
    ".####o#o#ooooo#o#o#o#o#o#o#o#o#####.",
    ".####oo#ooooooo#ooo#ooo#ooo#ooo#####",
    ".####o#ooooo#o#o###o#o#o#o#o#o#o####",
    "####ooooooooooo##oooo##oooooooo#####",
    "######oo#o#o###o#o#o#o###o#o########",
    "########ooo#ooo#ooo#ooo#ooo#########",
    "###########o#o#o#o#o#o#o#o##########",
    ".###o#######oooooooooooo###########.",
    ".##############o#o#o#o#############.",
    ".#####o#o########oo#########o#o####.",
    "..#####o###o###############o######..",
    "...###o#o#o#o###########o#o#o####...",
    "...##############################...",
    "....####o#o#o#o#o#o#o#o#o#o#####....",
    ".....######o###o###o###o###o###.....",
    "......####o#o#o#o#o#o#o#o#o####.....",
    ".......############o##########......",
    ".......#####o#o#o#o#o#o#o####.......",
    "........#######o###o###o####........",
    ".........#####o#o#ooo#o####.........",
    "..........################..........",
    "...........#####o#o#o####...........",
    "............#######o####............",
    ".............#####o####.............",
    "..............########..............",
    "...............######...............",
    ".................###................",
    "..................#................."
  ] };

  const crown = { x: 20, y: 13, rows: [
    "...............................#####.....................................",
    ".............................###########.................................",
    "............................#############................................",
    "..........................#################..............................",
    "..........#####..........#####o#o#o#o#######.........#####...............",
    "........###########.....#####o#o#o#o#o########....###########............",
    ".......#############...#####ooooooooooooo######..#############...........",
    "......################.######o#o#ooooooo#o######################.........",
    ".....#####o#o#o#o#########ooo#ooooooooooo#ooo#######o#o#o#o######........",
    "....#####o#o#o#o#o#######o#o#ooooo#o#ooo#o#o#o#######o#o#o#o######.......",
    "...###o#ooooooooooooo####oooooooooooooooooooo###o#ooooooooooooo####......",
    "..#####o#o#ooooooooo#o###o#ooooo#o#o#o#o#o#o#####o#o#ooooooooo#o####.....",
    ".#####ooo#ooooooooooo#####ooooooo#oo##ooo#oo###oo#ooooooooooooooo####....",
    ".####o#o#ooooo#ooooo#####ooooo#o#o###o#o#o#####o#o#ooooo#ooooo#o#o####...",
    ".###ooooooooooooooooo###oooooooo###oooo##oo###ooooooooooooooooooooo####..",
    ".####o#ooooo#o#o#o#o######oo#o###o#o#o#o#######o#ooooo#o#o#o#o#o#o#o####.",
    "####o#ooooooo#o###ooo#######o#ooo#ooo#ooo#####ooooooo#oo###oo#ooo#ooo####",
    "#####ooooo#o#o#####o###########o#o#o#o#o#o###ooooo#o#o###o###o#o#o#o#####",
    "####oooooooo##oooo##oo##o######oooooooooo###oooooooo###oooo##oooooo######",
    "#####ooo#o###o#o#o#o#o###########o#o#o########oo#o###o#o#o#o###o########.",
    "########o#ooo#ooo#ooo#####o#o######oo##########oo#ooo#ooo#ooo#ooo#######.",
    "#########o#o#o#o#o#o#o###o###o###################o#o#o#o#o#o#o##########.",
    ".###o#######ooooooooo#####o#o#o#o#######o###o######oooooooooo###########.",
    ".############o#o#o#o#################################o#o#o#############..",
    ".#####o#o######oo###########o#o#o#o#o#o#o#####o#o######oo#######o#o####..",
    "..#######o###################o###o###o###o###o###o###########o###o####...",
    "..####o#o#o#o#######o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#######o#o#o#####...",
    "...##################################################################....",
    "....####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###.....",
    "....#####o###o###o###o###########o###o###o#######o###o###o###o######.....",
    ".....#####o#o#o#ooo#o#o#o#######o#o#ooo#o#######o#o#o#o#o#o#o#o####......",
    "......###########o###################o############################.......",
    ".......#####o#o#o#o#o#o####..#####o#o#o####..#####o#o#o#o#o#o#####.......",
    "........#####o###o###o#####...#######o#####...###o###o###o#######........",
    ".........###o#o#o#o#o#####.....#####o#####....####o#o#o#o#o#####.........",
    ".........################.......#########......################..........",
    "..........####o#o#o#o####........#######........####o#o#o#####...........",
    "...........######o######..........#####..........####o###o###............",
    "............####o#o####............###...........#####o#o####............",
    ".............##########.............#.............##########.............",
    "..............########.............................########..............",
    "...............######...............................######...............",
    "................####.................................####................",
    ".................##...................................##................."
  ] };

  const mid = { x: 10, y: 34, rows: [
    "...............................####.................####.....................................",
    "............................###########..........###########.................................",
    "...........................##############.......##############...............................",
    "..........................################.....################..............................",
    "..........####...........######o###o########..#####o###o#########.........####...............",
    ".......###########......####o#ooooooooo###########ooooooooo#o#####.....##########............",
    "......##############...######o#o#ooo#o#o#########o#o#ooooo#o#######..##############..........",
    ".....################.####o#ooo#ooooooooooo#####ooo#ooooooooooo#####################.........",
    "....#######o###o###########o#o#ooooooooooo#o###o#o#ooooooooooo#o###########o##########.......",
    "...#####ooooooooo#########ooooooooooooooooo###oooooooooooooooooooo####o#ooooooooo######......",
    "..#####o#o#ooooo#o#######o#o#ooooo#o#o#o#o#####o#ooooo#o#o#o#o#o#o#####o#o#ooo#o#o######.....",
    ".#####o#ooooooooooo#o###ooo#ooooooo#ooo#oo###oo#ooooooo#ooo#ooo#o###ooo#ooooooooooo#o####....",
    ".####o#o#ooooooooooo#o###o#ooooo#o#o###o#o###o#ooooo#o#o###o#o#o###o#o#o#ooooooooo#o######...",
    ".###ooooooooooooooooo###oooooooooo#####ooo##ooooooooooo##o##oooo###oooooooooooooooooooo###...",
    "#####o#o#ooo#o#o#o#o#####ooooo#o###o#o#######ooooo#o###o#o###o#####o#ooooo#o#o#o#o#o#o#####..",
    "####ooo#ooo#ooo#ooo#o####oooooo##oo#ooo######oooooo##oo#ooo##oo###o#ooooooo#ooo#ooo#ooo#####.",
    "#####o#ooo#o#o#o#o#o#######o#o#o#o#o#o#o#######o#o#o#o#o#o#o#######ooooo#o#o###o#o#o#o#o#####",
    "####oooooooooo##o##oo#######ooooooooooooo#######oooooooooooooo###oooooooooo#####ooooooooo####",
    "#####ooo#o#o###o#o#############o#o#o#o#o###########o#o#o#o#o#o###ooooo#o#####o###o#o#o#######",
    "#####oooooo##oo#ooo##o##o########oo#ooo#o###o#######ooo#ooo######oooooo##oo#ooo##oo#ooo######",
    "#######o#o#o#o#o#o#o#######o#######o#o#########o#######o#o#########o#o#o#o#o#o#o###o########.",
    "#########ooooooooooooo####o#o#######o#########o#o#######o############oooooooooooooo#########.",
    "###########o#o#o#o#o#o#################################################o#o#o#o#o#o##########.",
    ".###o#######ooo#ooo#o#####o#o#o#o#######o#o###o#o#o#o#######o###o#######ooo#ooo#######o####..",
    ".######o#######o#o#########o###o###o###o###o###o###o#######o#######o#######o#o#############..",
    "..####o#o#######oo######o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o######o######o#o#o###...",
    "..###################################o####################################################...",
    "...#####o#o#o#######o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#o#######o#o#o####....",
    "....###o###o###o#o#o###o#######o###o#o#o###o#######o###o###o#######o###o###o###o###o####.....",
    "....####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######o#o#o#o#o#o#####o#o#o#o#ooo#o#o#o#####.....",
    ".....############o###################o#####################################o###########......",
    "......####o#o#o#o#o#o#o#o#######o#o#o#o#o####..#####o#o#o#o#o#######o#o#o#o#o#o#o#o###.......",
    ".......####o###o###o###o####.######o###o#####...#######o###o###########o###o###o######.......",
    ".......#####o#o#o#o#o#o#####..####o#o#o#####.....###o#o#o#o####..###o#o#o#ooo#o#o####........",
    "........###################....############......#############...##########o########.........",
    ".........#####o#o#o#o#o####....#####o#o####.......####o#o####.....####o#o#o#o#o####..........",
    "..........#####o###o######......##########.........####o####.......####o###o######...........",
    "...........#####o#o#o####........########...........#######........#####o#o#o#####...........",
    "............#############.........######.............#####..........#############............",
    ".............#####o#####...........####...............###............#####o#####.............",
    "..............#####o###.............##.................#.............##########..............",
    "...............########...............................................########...............",
    "................######.................................................######................",
    ".................####...................................................####.................",
    "..................##.....................................................##.................."
  ] };

  const low = { x: 4, y: 51, rows: [
    "................................................####.....................................................",
    "..............................................#########..................................................",
    "............................................#############................................................",
    "...........................................################..............................................",
    "............................#####.........######o#o#o#######.......#####.................................",
    "..........................##########.....######o#o#o#o#######....##########..............................",
    ".........................############...####o#ooo#ooo#ooo#####..#############............................",
    "........................###############.#####o#o#ooooooo#o####################...........................",
    "........#####..........#####o#o#o##########ooooooooooooooooo######o#o#o#o######........#####.............",
    "......##########......#######o#o#o#########o#o#ooo#o#ooo#o#o#######o#o#o#o######.....##########..........",
    ".....#############...#####ooo#ooooooo#####ooo#ooo#ooo#ooo#ooo###o#ooooooo#ooo####..#############.........",
    "....#####################o#o#ooooooooo#####o#ooooo#o#o#o#o#o#####o#ooooooooo#o###################........",
    "...#####o#o#o#o#########ooooooooooooooo###oooooooooo##ooooo###ooooooooooooooooo#######o#o#o#o#####.......",
    "..#######o#o#o#o#########o#ooooo#ooooo#####ooooo#o###o#o#o#####o#ooooo#ooooo#o#o#######o#o#o#o#####......",
    ".#####ooo#ooooooo#o####oo#ooooooo#ooo#####ooo#oo###oo#o###o###ooooooo#ooo#ooo#oo####o#ooooooo#oo####.....",
    ".####o#o#ooooooooo#o###o#ooooo#o#o#o#o#####o#o###o#o#o#o#####o#ooooo#o#o#o#o#o#####o#o#ooooooooo#o###....",
    "####oooooooooooooooo###oooooooooo###oo######ooooooooooooo###ooooooooooo##oooooo###ooooooooooooooooo###...",
    "#####o#o#ooo#ooooo#o###ooooo#o###o###o#########o#o#o#o#o#####ooooo#o###o###o#o###o#o#ooooo#ooooo#o#####..",
    "####o#ooooooo#ooo#oo##ooooooo###o#oo############o#ooo#ooo###ooooo#o###ooo##oo###o#ooooooo#ooo#ooo#oo####.",
    "#####o#ooo#o#o#o#o######oo#o###o#o#o#####o#########o#o#######ooo#o#o#o#o#o#######o#ooooo#o#o#o#o#o#o#####",
    "####oooooooooo###ooo######oooooooooooo####o#o######ooo#########ooooooooooooo####oooooooooo##ooooooooo####",
    "#####ooooo#o###o###o#######o#o#o#o#o#o###########################o#o#o#o#o#o###ooooo#o#o###o#o#o#o#o#####",
    "####ooooo#o###ooo##o##########ooo#ooo#####o#o#o#o#######o###o#####ooo#ooo#o###ooooooo###o#ooo#ooo#o######",
    "#####ooo#o#o#o#o#o#############o#o#o#########o###o###########o#######o#o#########o#o###o#o#o###o#o#######",
    "########oooooooooooo####o#o######ooo####o###o#o#o#o#o#o#o###o#o######ooo#########ooooooooooooo#oo#######.",
    "#########o#o#o#o#o#o###############################################################o#o#o#o#o#o##########.",
    ".###o######oo#ooo#oo####o#o#o#o#######o#o#####o#o#o#o#o#o#####o#o#o#######o###o#####o#ooo#ooo###########.",
    ".####o#######o#o#o#######o###o#######o###o###o###o###o###o###o###o#######o#############o#o#######o#####..",
    ".#####o#o######oo#####o###o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#####o#o#o#o#o#o#o###o#o#o####ooo######o#o####..",
    "..###################################################o################################################...",
    "...###o#o#o#########o#o#####o#o#o#o#o#o#o#######o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#######o#o#o####....",
    "...######o###o#######o#######o###o#o#o###########o###o###########o###o###o#######o###o#######o#######....",
    "....####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###.#####o#o#o####.####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####.....",
    ".....############o#################o########..#############..######################################......",
    ".....#####o#o#o#o#o#o#o#######o#o#o#o#o####....#####o#####...#####o#o#o#o#######o#o#o#o#o#o#o#o####......",
    "......#######o###o###o###########o###o#####.....#########.....#######o###########o###o###o###o####.......",
    ".......#####o#o#o#o#o#o####.####o#o#o#####.......#######.......###o#o#o#o###.#####o#o#o#o#o#o####........",
    "........##################...############.........#####........#############..##################.........",
    ".........#####o#o#o#o#####....####o#o####..........###..........####o#o####....###o#o#o#o#o####..........",
    "..........#######o###o###......#########............#............####o####.....######o###o#####..........",
    "...........#####o#o#o####.......#######...........................#######.......####o#o#o#####...........",
    "............############.........#####.............................#####........#############............",
    ".............#####o#####..........###...............................###..........#####o#####.............",
    "..............#########............#.................................#............###o#####..............",
    "...............########...........................................................########...............",
    "................######.............................................................######................",
    ".................####...............................................................####.................",
    "..................##.................................................................##.................."
  ] };

  const base = { x: 13, y: 68, rows: [
    ".........######.....................................................######.............",
    ".......###########...............................................###########...........",
    "......##############........#######.............######..........##############.........",
    ".....################.....###########.........###########......################........",
    "....###################..##############......##############...###################......",
    "...####o#ooo#ooo#o#######################...################.####o#o#ooo#ooo######.....",
    "..######o#o#ooo#o#o#########o###o#########.#####o###o###########o#o#o#ooo#o#o######....",
    ".####oooooooooooooooo######ooooooooooo#########ooooooooo#######ooooooooooooooooo####...",
    ".#####o#o#ooooooooo#o#####o#o#ooooo#o#o#######o#o#ooooo#o#######o#ooooooooooo#o#####...",
    ".####ooo#ooo#ooooooo#o###ooo#ooooooooooo#####ooo#oooooooooo###oo#ooooooooooo#ooo#####..",
    ".###o#o#ooo#o#o#o#o#o###o#o#ooooooooooo#####o#o#ooooooooooo###o#ooooo#o#o#o#o#o#o#####.",
    ".###ooooooooooo##oooo##ooooooooooooooooo###ooooooooooooooo###oooooooooo###ooooooooo###.",
    "####o#ooo#o#o###o#o#o###o#ooooo#o#o#o#o#####o#ooooo#o#o#o#####ooooo#o###o###o#o#o######",
    "#####ooo#oo##ooo#o#####o#ooooooo#o###oo###oooooo#ooo###o#####oooooo###oo#o###ooo######.",
    "######o#o###o#o#o#o#####ooooo#o###o###o###ooooo#o#o#####o#####ooo###o#o#o#o###o#######.",
    "#########ooooooooooo###ooooooo##oooo##o##ooooooo###oooo#########oooooooooooooo########.",
    ".#########o#o#o#o#o######oo#o#o#o#o#o######oo#o###o#o#o###########o#o#o#o#o###########.",
    ".####o#######ooo#oo########o#ooo#ooo#o#######ooo#ooo#ooo#####o#####o#ooo#o#######o###..",
    ".###############o#############o#o#o#o#o#########o#o#o#o#o###o#########o#########o####..",
    "..#####o#o######o######o######oooooooo###o#######ooooooo#####o#o######o######o#o####...",
    "...###############################o#################o##############################....",
    "...####o#o#o#o#####o#####o#o######o########o#o###############o#o#o#o#####o#o#o#####....",
    "....####o###o###o###o###o###o###############o###o#######o#######o###o#o#o###o#####.....",
    ".....####o#o#o#o#o#o#o###o#o#o#o#####o#o###o#o#o#o#####o#o#####o#o#o#o#o#o#o#o###......",
    "......############################o#################o#################o##########......",
    "......#####o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####.......",
    ".......#####o###o###o#######o###o#o#o###o#######o###o###o#######o###o#o#o######........",
    "........#####o#o#o#o#o#######o#o#o#o#o#o#####o#o#o#ooo#o#o#######o#o#o#o#o####.........",
    ".........#########o#################################o#################o######..........",
    "..........#####o#o#o#####.###o#o#o#o#o#o#######o#o#o#o#o#####.#####o#o#o####...........",
    "...........#####o#######..######o###o######.####o###o#######...#####o#######...........",
    "............#####o#o###....####o#o#o#o####...####o#o#o#####....####o#o#####............",
    ".............##########.....#############....#############......##########.............",
    "..............########.......####o#o#####.....#####o#o####.......########..............",
    "...............######.........##########.......#####o####.........######...............",
    "................####...........########.........########...........####................",
    ".................##.............######...........######.............##.................",
    ".................................####.............####.................................",
    "..................................##...............##.................................."
  ] };

  const seed = { x: -9, y: -18, rows: [
    "......................###..",
    ".....................#####.",
    "....................######.",
    "...................#######.",
    "..................#######..",
    ".................#######...",
    "...........###############.",
    "..........#################",
    "........####ooo#o###ooo#o##",
    ".....#######oooo##ooooooo##",
    "....########o#o###o#o#o####",
    "...##########oo#ooooooo###.",
    "..##############ooo#oo###..",
    ".######o#o#o###oooooo###...",
    ".#######o###o###o#o####....",
    ".####o#ooo#o#o##o#####.....",
    ".#####ooo#o#o#######.......",
    "#####ooo#o#o#o#####........",
    "####oo##o###o######........",
    "#####o#o#o#o#o#####........",
    ".#####o#o#o#o#####.........",
    ".####o#o#o#o#o####.........",
    ".#######o###o#####.........",
    ".######o#o#o######.........",
    "..###############..........",
    "...#############...........",
    "....###########............",
    ".....#########.............",
    "........###................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 27, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+36)%72;
    paint(core);
    [tip,crown,mid,low,base].forEach((part,i)=>{
      const spread=Math.max(0,Math.min(1,(k-26+5*i)/9,(70-k-3*i)/9));
      const h=part.rows.length,lift=Math.round(6*spread);
      for(let j=-lift;j<h;j++){
        const v=Math.floor((j+lift)*h/(h+lift)),row=part.rows[v];
        const width=1+(1-v/h)*spread*.29;
        const half=Math.ceil(row.length*width/2);
        for(let x=-half;x<=half;x++){
          const c=row[Math.round(56+x/width)-part.x];
          if(c)dot(56+x,part.y+j,c);
        }
      }
    });
    if(k>=30&&k<56){
      const age=k-30;
      spin(seed,0,0,age*.29,99+Math.round(age*.44),70+Math.round(age*1.35-13*Math.sin(age*.24)));
    }
    return canvas;
  };
})();
return pinecone_mono;
},
function(){
const handplane_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plane = { x: -1, y: 3, rows: [
    "...............................................##...............................................................",
    ".............................................######.............................................................",
    "............................................########............................................................",
    "..........................########........###########...........................................................",
    "........................###########.....#############...........................................................",
    "......................###############.##########o#####..........................................................",
    ".....................########o#o#############o#oo#####..........................................................",
    "...................#######o###o###o#########o#o#o######.........................................................",
    "..................#####o#o#o#o#o#o####oo#ooooooooo#####.........................................................",
    ".................#######o###o###o#####o#o#ooooo#o#o#####........................................................",
    "................#####o#o#o#ooo#########o#ooooooooo######........................................................",
    "...............#######o##oooo#######o#o#o#ooooooo#o######.......................................................",
    "...............####o#o#ooooo######oooooo#ooooooooooo#####.......................................................",
    "..............######o#oooooo####o#o#ooooo#ooooooo#o#o#####......................................................",
    ".............####o#o#ooooo#####ooooooooo#o#ooooooo#oo#####......................................................",
    ".............#####o##ooo##o#####o#ooooooo#o#ooooooo#o######.....................................................",
    ".............####o#ooooo#o#o###ooooooooooooooooooooooo#####.....................................................",
    "............####o###ooo#o#######o#o#ooooooo#ooooooo#o#o#####....................................................",
    "............#####o#ooooo#o#o####oo#ooooooo#o#ooooooooo######....................................................",
    "............######o#ooo###o#######o#ooooooo#o#ooooooo#o######...................................................",
    "............###o#o#ooooo#o#o#####ooooooooooo#ooooooooooo#####...................................................",
    "............####o###ooo#o#########o#o#ooooo#o#ooooooo#o#o####...................................................",
    "............###o#o#ooooo#o#o#######ooo#ooooo#o#ooooooo#oo#####..................................................",
    "............######o#ooo###o#########o#ooooooo#ooooooooo#o######.................................................",
    "............###o#o#ooooo#o#o#######ooooooooooooooooooooooo#####.................................................",
    "............####o###ooooo###########o#o#ooooo#o#ooooooo#o#o#####................................................",
    "............###o#o#o#ooo#o#o########oo#ooooooo#o#ooooooooo######................................................",
    "............######o##ooo##o#########o#o#ooooooo#ooooooooo#o#####...........................#....................",
    "............#####o#o#ooo#o#o#########ooooooooooo#ooooooooooo#####....................#############..............",
    "............####o###ooooo###o###o#####o#o#ooooo#o#ooooooo#o#o####..................#################............",
    "............#####o#o#ooo#o#o#####o#####ooo#ooooo#ooooooooo#oo#####...............##########o##########..........",
    ".............#####o##oooo#o#######o###o#o#ooooo#o#ooooooooo#o#####..............######o#o#o#o#o#o######.........",
    ".............####o#o#ooooo#o#####o#####ooooooooo#ooooooooooooo#####............####o#ooooooooooo#ooo####........",
    ".............###o###o###################o#o#ooooo#o#ooooooo#o#o####...........####o#ooooooooooooo#o#o####.......",
    ".............####o#o##########################oooo#ooooooooooo######.........###oo#ooooooooooooooo#ooo####......",
    ".............#####o############################oo#o#ooooooooo#o#####........####o#ooooo#o#o#o#o#o#o#o#o####.....",
    ".............####o#o############################oooo#ooooooooooo#####......####o#ooooooo#ooo#ooo#ooo#ooo####....",
    "..............######o############################oo#ooooooooo#o#o####......###o#ooooo#o#o#o#o#o#o#o#o#o#o###....",
    "..............###o#o#ooo#o#o#o#o#o###############o#o#ooooooooo#oo#####.....####ooooooo#ooo#ooo#ooo#ooo#oo###....",
    "..............####o###o#o#o#o#o#o#o#o############oo#o#ooooo#o#o#o#####.....###ooooo#o#o#o#o#o#o#o#o#o#o#o###....",
    "..............#####o#ooo#o#o#o#o#o#o#####o########oo#ooooooooooooo#####...###ooooooo#ooo#ooo#ooo#ooo#ooo#o###...",
    "..............######o#o#o###o###o#####o#o#o#o######oo#ooooo#o#o#o#o####....###o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "..............#####o#ooo#o#o#o#o#o###ooooooooo#####o#o#ooo#ooo#ooo######...####ooo#ooo#ooo#ooo#ooo#ooo#oo###....",
    "..............####o###o#o#o#o#o#o#o###o#o#o########oo#o#ooo#o#o#o#o#####...###o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...............####o#ooo#o#o#o#o#o###ooooo##oo######oooooooooooooooo#####..####o#ooo#ooo#ooo#ooo#ooo#ooo####....",
    "...............#####o#o#o###o###o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o####...####o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...............####o#ooo#o#o#o#o#o###oo##ooooo#######o#o#o#ooo#ooo#oo#####...###oo#ooo#ooo#ooo#ooo#ooo####......",
    "...............###o###o#o#o#o#o#o#o#####o#o#o########oo#o#o#o#o#o#o#o#####....####o#o#o#o#o#o#o#o#o#o####.......",
    "...............####o#ooo#o#o#o#o#o###ooooooooo########oo#ooooooooooooo#####....####o#ooo#ooo#ooo#ooo####........",
    "...............#####ooo#o###o###o#####o#o#o#o###o#####o#o#o#o#o#o#o#o#o####.....######o#o#o#o#o#o######.........",
    "...............####o#ooo#o#o#o#o#o#o#####o#####o#o#####o#o#ooo#ooo#ooo######.....##########o##########..........",
    "...............###o###o#o#o#o#o#o#o#o#########o#o#######o#o#o#o#o#o#o#o#####......###################...........",
    "...............####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#######ooooooooooooooo#####.....###o#o#o###o#o#o###...........",
    "...............#####o###o###o###o###o###o###o###o#######o#o#o#o#o#o#o#o#o####.....######o###o###o####...........",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#oo#####....###o#o#o#o#o#o#o###...........",
    "..............####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####....####o###o###o######...........",
    ".......############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#ooooooooooooo###########o#o#o#o#o#o#o########......",
    ".....#######################################################################################################....",
    "....#########################################################################################################...",
    "...###########################################################################################################..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    ".#####o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###############################################################################################################",
    ".###############################################################################################################",
    ".###############################################################################################################",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####oooooooooooooooooooooooooo################ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####o#ooo#ooo#ooo#oo######ooo#ooo#ooo#ooo#ooo#ooo#ooo##############oo#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    ".#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "...###########################################################################################################..",
    "..############################################################################################################..",
    ".##############################################################################################################.",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    ".##############################################################################################################.",
    "..############################################################################################################..",
    "...##########################################################################################################..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 29, 1, 1);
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
    const k=(frame+27)%48;
    const stroke=Math.max(0,Math.min(1,(k-4)/22,(46-k)/8));
    const shift=Math.round(stroke*15);
    paint(plane,shift);
    const end=Math.round(70*Math.max(0,Math.min(1,(k-4)/24))),start=Math.max(0,(k-32)*7);
    for(const radius of [7,5,2]){
      for(let j=start;j<end;j++){
        const a=(j-12)*.143,r=19.8-.257*(j-12);
        const x=shift+(j<12?62+Math.round(.92*j):73+Math.round(r*Math.sin(a)));
        const y=j<12?64-Math.round(2.2*j):18+Math.round(r*Math.cos(a));
        for(let i=-radius;i<=radius;i++)for(let v=-radius;v<=radius;v++){
          if(i*i+v*v<=radius*radius)dot(x+i,y+v,radius===7||radius===5&&(x+y+i+v)%3===0?'#':'o');
        }
      }
    }
    return canvas;
  };
})();
return handplane_mono;
},
function(){
const criticalgem_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const target = { x: 7, y: 7, rows: [
    "....................................................###...................................................",
    "...................................................#####..................................................",
    "..................................................#######.................................................",
    ".................................................#########................................................",
    "................................................###########...............................................",
    "...............................................#############..............................................",
    "..............................................#######o#######.............................................",
    ".............................................#######o#o#######............................................",
    "............................................#######o#o#o#######...........................................",
    "...........................................#######o#o###o#######..........................................",
    "..........................................#######o###o###o#######.........................................",
    ".........................................#######o#o#o#o###o#######........................................",
    "........................................#######o#oo##o###o#o#######.......................................",
    ".......................................#######o#o#o#o###o###o#######......................................",
    "......................................#######o#ooo###o###o#o#o#######.....................................",
    ".....................................#######o#ooooo#o#o###o###o#######....................................",
    "....................................#######o#oooooo##o#o#o#o#o#o#######...................................",
    "...................................#######o#ooooo###o#######o###o#######..................................",
    "..................................#######o#ooooooo#o###o#o#o#o#o#o#######.................................",
    ".................................#######o#ooooo#o#########o###o###o#######................................",
    "................................#######o#ooooooo#o#######o#o#o#o#o#o#######...............................",
    "...............................#######o#ooooo#o#o###########o###o###o#######..............................",
    "..............................#######o#ooooooo#o#####o#####o#o#o#o#o#o#######.............................",
    ".............................#######o#o#o#o#o#o#######o#######o###o###o#######............................",
    "............................#######o#ooo#ooo#o#####o#o#o#####o#o#o#o#o#o#######...........................",
    "...........................#######o#o#o#o#o#o#######o###o#####o#o###o###o#######..........................",
    "..........................#######o#ooo#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#######.........................",
    ".........................#######o#ooooo#o#o#######o###o###o#####o#o#o#o###o#######........................",
    "........................#######o#ooooo#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#######.......................",
    ".......................#######o#ooooo#o#o#######o###o###o###o#####o#o#o#o#o#o#######......................",
    "......................#######o#ooooo#o#o#####o#o#o#o###o#o#o#o#####o#o#o#o#o#o#######.....................",
    ".....................######oo#ooooo#o#o#######o###o#######o###o#####o#o#o#o#o#o#######....................",
    "....................#######o#ooooo#o#o#####o#o#o#o#######o#o#o#o#####o#o#o#o#o#o#######...................",
    "...................#######ooooooo#o#o#######o###o###oo######o###o#####o#o#o#o#o#########..................",
    "..................#######o#ooooo#o#o#####o#o#o#o###oooo####o#o#o#o#####o#o#o#o#o#o#######.................",
    ".................#######o#ooooo#o#o#######o###o###oooooo######o###o#####o#o#o#o###########................",
    "................#######ooooooo#o#o#####o#o#o#o###oooooooo####o#o#o#o#####o#o#o#o#o#o#######...............",
    "...............######ooooooooooooo######o###o###oooooooooo######o###o#####o#o#o#############..............",
    "..............#######o#ooooooo#o#####o#o#o#o###ooooo#oooooo####o#o#o#o#####o#o#o#o#o#o#######.............",
    ".............#######o#ooooooo#o#######o###o###ooooo#o#oooooo######o###o#####o#o#o#############............",
    "............#######ooooooo#o#o#####o#o#o#o###ooooooo#oooooooo####o#o#o#o#####o#o#o#o#o#o#######...........",
    "...........#######o#ooooo#ooo#######o###o###ooooo#o#o#o#oooooo######o###o#####o#o###############..........",
    "..........#######o#ooooooo#o#####o#o#o#o###ooooo#o#o#o#o#oooooo####o#o#o#o#####o#o#o#o#o#o#######.........",
    ".........#######o#ooooo#o#oo######o###o###ooooo#o#o#o#o#o#oooooo######o###o#####o#################........",
    "........#######ooooooooo#o#####o#o#o#o###ooooooo#ooo##oo#oooooooo####o#o#o#o#####o#o#o#o#o#o#######.......",
    ".......#######o#ooooo#o#o#######o###o###ooooo#o#o#o#####o#o#oooooo######o###o#####o#################......",
    "......#######o#ooooooo#o#####o#o#o#o###ooooo#o#o#o#######o#o#oooooo####o#o#o#o#####o#o#o#o#o#o#######.....",
    ".....#######o#ooooo#o#o#######o###o###ooooo#o#o#o#########o#o#oooooo######o###o#######################....",
    "....#######ooooooooooo#####o#o#o#o###ooooooo#ooo##########oo#oooooooo####o#o#o#o#####o#o#o#o#o#o#######...",
    "...#######o#o#ooo#o#o#######o###o###ooooo#o#o#o#####oo######o#o#oooooo######o###o#######################..",
    "..#######o#ooo#ooo#o#####o#o#o#o###ooooo#o#o#o#####oooo######o#o#oooooo####o#o#o#o#####o#o#o#o#o#o#######.",
    ".#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#####oooooo######o#o#oooooo######o###o#######################",
    "#######o###############o#o#o#o###ooooooo#ooo#####oooooooo#####oo#oooooooo####o#o#o#o###############o######",
    "######o#o#o#o#o#o#######o###o###ooooo#o#o#o#####oooooooooo######o#o#oooooo######o###o#####o#o#o#o#o#o#####",
    "#######oo##############o#o#o#o###ooooo#o#o#o#####ooooooooo#####o#o#o#ooooo###o#o#o#o###############o######",
    ".#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#####ooooooo#####o#o#o#ooooo#####o###o#######################",
    "..#######ooooooooooo#####o#o#o#o###ooooo#ooo#o#####ooooo#####ooo#ooooooo###o#o#o#o#####o#o#o#o#o#o#######.",
    "...#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#####ooo#####o#o#o#ooooo#####o###o#######################..",
    "....#######ooo#ooo#ooo#####o#o#o#o###ooooo#o#o#o#####o#####o#o#o#ooooo###o#o#o#o#####o#o#o#o#o#o#######...",
    ".....#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#########o#o#o#ooooo#####o###o#######################....",
    "......#######ooooooooooo#####o#o#o#o###ooooo#ooo#o#######ooo#ooooooo###o#o#o#o#####o#o#o#o#o#o#######.....",
    ".......#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#####o#o#o#ooooo#####o###o#####o#################......",
    "........#######ooo#ooo#o#o#####o#o#o#o###ooooo#o#o#o###o#o#o#ooooo###o#o#o#o#####o#o#o#o#o#o#######.......",
    ".........#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#o#o#o#ooooo#####o###o#####o#################........",
    "..........#######ooooooooo#o#####o#o#o#o###ooooo#ooo#ooo#ooooooo###o#o#o#o#####o#o#o#o#o#o#######.........",
    "...........#######o#o#o#o#o#o#######o###o###ooooo#o#o#o#o#ooooo#####o###o#####o#o###############..........",
    "............#######ooo#ooo#o#o#####o#o#o#o###ooooo#o#o#o#ooooo###o#o#o#o#####o#o#o#o#o#o#######...........",
    ".............#######o#o#o#o#o#o#######o###o###ooooo#o#o#ooooo#####o###o#####o#o#o#############............",
    "..............#######ooooo#o#o#o#####o#o#o#o###ooooo#ooooooo###o#o#o#o#####o#o#o#o#o#o#######.............",
    "...............#######o#o#o#o#o#o#######o###o###ooooo#ooooo#####o###o#####o#o#o#############..............",
    "................#######ooo#o#o#o#o#####o#o#o#o###ooooooooo###o#o#o#o#####o#o#o#o#o#o#######...............",
    ".................#######o#o#o#o#o#o#######o###o###ooooooo#####o###o#####o#o#o#o###########................",
    "..................#######ooo#o#o#o#o#####o#o#o#o###ooooo###o#o#o#o#####o#o#o#o#o#o#######.................",
    "...................#######o#o#o#o#o#o#######o###o###ooo#####o###o#####o#o#o#o#o#########..................",
    "....................#######o#o#o#o#o#o#####o#o#o#o###o###o#o#o#o#####o#o#o#o#o#o#######...................",
    ".....................#######o#o#o#o#o#o#######o###o#######o###o#####o#o#o#o#o#o#######....................",
    "......................#######o#o#o#o#o#o#####o#o#o#o###o#o#o#o#####o#o#o#o#o#o#######.....................",
    ".......................#########o#o#o#o#o#######o###o###o###o#####o#o#o#o#o#o#######......................",
    "........................#######o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#ooo#o#######.......................",
    ".........................#########o###o#o#o#######o###o###o#####o#o#o#o#o#o#######........................",
    "..........................#######o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#ooo#o#######.........................",
    "..........................##########o###o#o#o#######o###o#####o#o#o#o#o#o########.........................",
    "...........................########o#o#o#o#o#o#####o#o#o#####o#ooo#ooo#o########..........................",
    "............................##########o###o###o#######o#####o#o#o#o#o#o########...........................",
    ".............................########o#o#o#o#o#o#####o#####o#ooo#ooo#o########............................",
    "..............................##########o###o###o#########o#o#o#o#o#o########.............................",
    "...............................########o#o#o#o#o#o#######o#ooo#ooo#o########..............................",
    "................................##########o###o###########o#o#o#o#o########...............................",
    ".................................########o#o#o#o#o#o###o#ooo#ooo#o########................................",
    "..................................##########o###o###o#o###o#o#o#o########.................................",
    "...................................########o#o#o#o###o#o#o#ooo#o########..................................",
    "....................................##########o###o#o#o#o#o#o#o########...................................",
    ".....................................########o#o#o###oo##ooo#o########....................................",
    "......................................##########o###o#o#o#o#o########.....................................",
    ".......................................########o#o###o##oo#o########......................................",
    "........................................##########o#o#o#o#o########.......................................",
    ".........................................########o###oo##o########........................................",
    "..........................................##########o#o#o########.........................................",
    "...........................................########o#o#o########..........................................",
    "............................................########o#o########...........................................",
    ".............................................########o########............................................",
    "..............................................###############.............................................",
    "...............................................#############..............................................",
    "................................................###########...............................................",
    ".................................................#########................................................",
    "..................................................#######.................................................",
    "...................................................#####..................................................",
    "....................................................###..................................................."
  ] };

  const slash = { x: 1, y: -1, rows: [
    ".....................................................................................................................###.",
    "...................................................................................................................######",
    "..................................................................................................................####o##",
    "................................................................................................................####o####",
    "...............................................................................................................####ooo##.",
    ".............................................................................................................#####ooo###.",
    "............................................................................................................#####ooo###..",
    "..........................................................................................................####o#ooo###...",
    ".........................................................................................................####o#ooo####...",
    ".......................................................................................................#####o#ooo####....",
    "......................................................................................................####oooooo####.....",
    "....................................................................................................####o#ooooo#o##......",
    "...................................................................................................####ooooooo#o###......",
    "..................................................................................................####o#ooooo#o###.......",
    "................................................................................................#####oooooooooo##........",
    "...............................................................................................#####o#ooooooo####........",
    ".............................................................................................####o#oooooooooo###.........",
    "............................................................................................####o#ooooooooo####..........",
    "...........................................................................................###oo#ooooooooooo##...........",
    ".........................................................................................#####o#ooooooooo#o###...........",
    "........................................................................................####oo#ooooooooooo###............",
    ".......................................................................................###o#o#ooooooooo#o###.............",
    ".....................................................................................####ooo#ooooooooooo###..............",
    "....................................................................................####o#ooooooooooo#o####..............",
    "...................................................................................####ooooooooooooooo####...............",
    ".................................................................................#####o#ooooooooooo#o####................",
    "................................................................................#####ooooooooooooooo####.................",
    "...............................................................................###o#o#ooooooooooooo#o##..................",
    "..............................................................................###o#ooooooooooooooo#o###..................",
    "............................................................................####o#o#ooooooooooooo#o###...................",
    "...........................................................................####o#ooooooooooooooo#o###....................",
    "..........................................................................####o#ooooooooooooooo#o###.....................",
    ".........................................................................###oo#ooooooooooooooo#oo##......................",
    "........................................................................####o#ooooooooooooooo#o####......................",
    "......................................................................####oo#ooooooooooooooo#oo###.......................",
    ".....................................................................#####o#ooooooooooooooo#o####........................",
    "....................................................................###ooo#ooooooooooooooo#oo###.........................",
    "...................................................................###o#o#ooooooooooooooo#o####..........................",
    "..................................................................###ooo#ooooooooooooooo#oo###...........................",
    ".................................................................###o#o#ooooooooooooooo#o#o##............................",
    "................................................................###ooo#ooooooooooooooooooo###............................",
    "..............................................................####o#ooooooooooooooooooo#o###.............................",
    ".............................................................####ooooooooooooooooooooooo###..............................",
    "............................................................####o#ooooooooooooooooooo#o###...............................",
    "...........................................................####ooooooooooooooooooooooo###................................",
    "..........................................................####o#ooooooooooooooooooo#o###.................................",
    ".........................................................####ooooooooooooooooooooooo###..................................",
    "........................................................####o#ooooooooooooooooooo#o###...................................",
    ".......................................................####ooooooooooooooooooooooo###....................................",
    "......................................................####o#ooooooooooooooooooo#o####....................................",
    ".....................................................####ooooooooooooooooooooooo####.....................................",
    "....................................................####o#ooooooooooooooooooo#o####......................................",
    "...................................................####ooooooooooooooooooooooo####.......................................",
    "..................................................####o#ooooooooooooooooooo#o####........................................",
    ".................................................####ooooooooooooooooooooooo####.........................................",
    "................................................####o#ooooooooooooooooooo#o####..........................................",
    "...............................................####ooooooooooooooooooooooo####...........................................",
    "..............................................####o#ooooooooooooooooooo#o####............................................",
    ".............................................####ooooooooooooooooooooooo####.............................................",
    "............................................####o#ooooooooooooooooooo#o####..............................................",
    "...........................................####ooooooooooooooooooooooo####...............................................",
    "..........................................####o#ooooooooooooooooooo#o####................................................",
    ".........................................####ooooooooooooooooooooooo####.................................................",
    "........................................####o#ooooooooooooooooooo#o####..................................................",
    "........................................###ooooooooooooooooooooooo####...................................................",
    ".......................................###o#ooooooooooooooooooo#o####....................................................",
    "......................................###ooooooooooooooooooooooo####.....................................................",
    ".....................................###o#ooooooooooooooooooo#o####......................................................",
    "....................................###ooooooooooooooooooooooo####.......................................................",
    "...................................###o#ooooooooooooooooooooo####........................................................",
    "..................................###ooooooooooooooooooooooo####.........................................................",
    ".................................###o#ooooooooooooooooooooo####..........................................................",
    ".................................##ooooooooooooooooooooooo####...........................................................",
    "................................####ooooooooooooooooooo#o####............................................................",
    "...............................###oooooooooooooooooooooo####.............................................................",
    "..............................####ooooooooooooooooooo#o####..............................................................",
    ".............................###oooooooooooooooooooooo####...............................................................",
    "............................####o#ooooooooooooooooo#o####................................................................",
    "............................##oo#ooooooooooooooooooo####.................................................................",
    "...........................###o#ooooooooooooooooo#o###...................................................................",
    "..........................###o#ooooooooooooooooooo###....................................................................",
    ".........................###o#ooooooooooooooooo#o###.....................................................................",
    "........................###o#ooooooooooooooooooo###......................................................................",
    "........................##o#ooooooooooooooooo#o###.......................................................................",
    ".......................####ooooooooooooooooooo###........................................................................",
    "......................####ooooooooooooooooo#o###.........................................................................",
    ".....................####oooooooooooooooooo####..........................................................................",
    "....................####ooooooooooooooooo#####...........................................................................",
    "....................###oooooooooooooooooo###.............................................................................",
    "...................###ooooooooooooooooo####..............................................................................",
    "..................###oooooooooooooooooo###...............................................................................",
    ".................###o#ooooooooooooooo####................................................................................",
    ".................##ooooooooooooooooo####.................................................................................",
    "................####ooooooooooooooo###...................................................................................",
    "...............###oooooooooooooo#o###....................................................................................",
    "..............####ooooooooooooo#o###.....................................................................................",
    "..............##oooooooooooooo#####......................................................................................",
    ".............###ooooooooooooo#####.......................................................................................",
    "............###ooooooooooooo####.........................................................................................",
    "...........###ooooooooooooo####..........................................................................................",
    "...........##o#ooooooooooo####...........................................................................................",
    "..........####ooooooooooo###.............................................................................................",
    ".........####ooooooooooo###..............................................................................................",
    ".........###ooooooooo#####...............................................................................................",
    "........###oooooooooo####................................................................................................",
    ".......###ooooooooo####..................................................................................................",
    "......###ooooooooo####...................................................................................................",
    "......##ooooooooo###.....................................................................................................",
    ".....###oooooo#####......................................................................................................",
    "....####ooooo#####.......................................................................................................",
    "....##oooooo####.........................................................................................................",
    "...###ooooo####..........................................................................................................",
    "..###oooo####............................................................................................................",
    "..##ooo#####.............................................................................................................",
    ".###oo####...............................................................................................................",
    "###oo####................................................................................................................",
    "#######..................................................................................................................",
    "######...................................................................................................................",
    ".###....................................................................................................................."
  ] };

  const ray = { x: -9, y: 4, rows: [
    "........###........",
    ".......#####.......",
    ".......##o##.......",
    ".......##o##.......",
    ".......######......",
    "......###oo##......",
    "......##o#o##......",
    "......##ooo##......",
    "......##o#o###.....",
    ".....###oo#o##.....",
    ".....###o#o###.....",
    ".....##ooooo##.....",
    ".....##oo#o####....",
    "....###ooo#oo##....",
    "....##o#o#o#o##....",
    "....##oooooo###....",
    "....##ooo#o#o###...",
    "...###oooo#ooo##...",
    "...##oo#o#o#o###...",
    "...##ooooooo#o###..",
    "...###ooo#o#o#o##..",
    "..###ooooo#ooo###..",
    "..##ooo#o#o#o#o##..",
    "..##oooooooo#oo###.",
    "..##o#ooo#o#o#o###.",
    ".###oooooo#ooo#o##.",
    ".###ooo#o#o#o#o###.",
    ".##ooooooooo#ooo###",
    ".##oo#ooo#o#o#o#o##",
    "###ooooooo#ooo#oo##",
    "##o#ooo#o#o#o#o#o##",
    "###ooooooooo#ooo###",
    ".###o#ooo#o#o#o#o##",
    "..##oooooo#ooo#o###",
    "..###oo#o#o#o#o###.",
    "...##ooooooo#oo##..",
    "...###ooo#o#o####..",
    "....##oooo#oo###...",
    "....####o#o#o##....",
    ".....##ooooo###....",
    ".....###o#o###.....",
    "......##ooo##......",
    "......###o###......",
    ".......#####.......",
    "........###........"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 21, 1, 1);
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
    const k=(frame+14)%48;
    const hit=Math.max(0,Math.min(1,(k-12)/5,(42-k)/13));
    const gap=Math.round(hit*11);
    paint(target,0,0,(x,y,c)=>{
      const side=x+y<120?-1:1;
      const edge=gap&&Math.abs(x+y-119.5)<2;
      dot(x+side*gap,y+side*Math.round(4*hit),edge?'o':c);
    });
    if(k>=14&&k<=25){
      const pulse=Math.round(9*Math.sin((k-14)*Math.PI/11));
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.2;
        spin(ray,0,60,a,60+Math.round(pulse*Math.sin(a)),-2-Math.round(pulse*Math.cos(a)));
      }
      for(let i=-pulse-4;i<=pulse+4;i++)for(let j=-pulse-4;j<=pulse+4;j++)
        if(i*i+j*j<=(pulse+4)**2)dot(60+i,58+j,'o');
      glint(60,58,pulse+11);
    }
    if(k>=6&&k<=17){
      const head=(k-6)*16;
      paint(slash,0,0,(x,y,c)=>{if(y<=head&&y>=head-111)dot(x,y,c);});
    }
    return canvas;
  };
})();
return criticalgem_mono;
},
function(){
const pipette_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pool = { x: -2, y: 71, rows: [
    ".......................................#.......................................",
    "............................#######################............................",
    "........................###############################........................",
    ".....................##################o##################.....................",
    "..................##########o#ooooooooooooooo#ooo#o##########..................",
    "................#########ooooooooooooooooooo#o#o#o#o#o#########................",
    "..............#######oooooooooooooooooooooooooo#ooo#ooo#oo#######..............",
    "............#######ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######............",
    "...........#####o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#####...........",
    ".........######ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "........#####oooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oo#####........",
    ".......####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......####ooooooooooo#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo####......",
    "......###o#ooooooooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".....###ooooooooooo#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###.....",
    "....###o#o#ooooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....###oo#ooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo###....",
    "...####o#ooooooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####o#ooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####..",
    "..#####o#ooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####ooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.",
    ".####o#ooooooo#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.",
    "#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######",
    ".###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o###.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.",
    ".###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o########.",
    ".#####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#####.",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#########..",
    "..####o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o####..",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o############...",
    "....####o#o#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####o#o####....",
    "....###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###############....",
    ".....#####o#o#o#######ooo#ooo#o#o#o#o#o#o#o#o#o#ooooooooo#######o#o#o#####.....",
    "......###################o#o#o#o#o#o#o#o#o#ooooooo#o#o###################......",
    ".......#####o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#####.......",
    "........###############################o###############################........",
    ".........#####o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#####.........",
    "...........#########################################################...........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "..............###################################################..............",
    "................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########................",
    "..................###########################################..................",
    ".....................#####################################.....................",
    "........................###############################........................",
    "............................#######################............................",
    ".......................................#......................................."
  ] };

  const pipet = { x: 30, y: -2, rows: [
    "..............................................................###########...................",
    "...........................................................#################................",
    ".........................................................#####################..............",
    ".......................................................#########o#o#o###########............",
    "......................................................###########################...........",
    ".....................................................#####o#o#o#o#o#o#o#o#o#o#####..........",
    "....................................................###############################.........",
    "...................................................#####o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..................................................###################################.......",
    ".................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...............................................################o#o#o#o#o#o#############.....",
    "..............................................####o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#####....",
    ".............................................##############o#o#ooooooooooo#o#############...",
    "............................................####o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o####...",
    "...........................................##############o#o#ooooooooooooo#o#o############..",
    "..........................................####o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o###..",
    ".........................................##############o#o#ooooo#o#o#o#o#o#o#o#############.",
    "........................................####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..............................#........##############o#o#ooooo#o#o#o#o#o#o#o#o#############.",
    "...........................#######....####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".........................###########.##############o#o#ooooooo#o#o#o#o#o#o#o#o##############",
    "........................######o#########o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".......................####o#o#o#o###############o#o#ooooooo#o#o#o#o#o#o#o#o#o##############",
    ".......................###o#o#o#o#o###o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "......................###o#o#o#ooo#o###########o#o#ooooooo#o#o#o#o#o#o#o#o#o################",
    "......................####o#o#ooooo#o###o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###",
    "......................###o#o#o#ooooo#o#######o#o#ooooooo#o#o#o#o#o#o#o#o#o##################",
    ".....................###o#o#o#o#ooooo#o###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####",
    "......................###o#o#o#o#ooooo#o###o#o#ooooooo#o#o#o#o#o#o#o#o#o####################",
    "......................####o#o#o#o#ooooo#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####",
    "......................###o#o#o#o#o#ooooo#o###o#ooooo#o#o#o#o#o#o#o#o#o#####################.",
    ".......................###o#o#o#o#o#ooooo#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####.",
    ".......................####o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#######################.",
    "........................####o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####..",
    ".........................####o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#######################...",
    "..........................####o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###....",
    "...........................####o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#######################.....",
    "............................####o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###......",
    "............................#####o#o#o#o#o#ooooo#o###o#o#o#o#o#######################.......",
    "...........................#######o#o#o#o#o#ooooo#o###o#o#o#o#o#o###o#o#o#o#o#o#o####.......",
    "..........................####oo###o#o#o#o#o#ooooo#o###o#o#o########################........",
    ".........................####oooo###o#o#o#o#o#ooooo#o###o#o#o#o###o#o#o#o#o#o#o####.........",
    "........................#####o#o#o###o#o#o#o#o#ooooo#o###o########################..........",
    "........................###oooooooo###o#o#o#o#o#ooooo#o###o#o###o#o#o#o#o#o#o####...........",
    ".......................###oo#ooo#ooo###o#o#o#o#o#ooooo#o########################............",
    "......................###oooooooo#ooo###o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o####.............",
    ".....................####o#o#o#o#o#ooo###o#o#o#o#o#ooooo#o####################..............",
    "....................####ooooooooooo#ooo###o#o#o#o#o#ooo#o#o###o#o#o#o#o#o####...............",
    "...................####o#ooo#ooooooo#ooo###o#o#o#o#o#o#o#o#o################................",
    "..................####ooooo#ooooooooooooo###o#o#o#o#o#o#o#o#o###o#o#o#o####.................",
    ".................####o#o#o#o#ooooooooooooo###o#o#o#o#o#o#o#o#o############..................",
    "................####ooooooooo#oooooooooooo####o#o#o#o#o#o#o#o#o###o#o####...................",
    "...............####o#ooo#ooooo#oooooooooo######o#o#o#o#o#o#o#o#o########....................",
    "..............####ooooooooooooo#oooooooo####o###o#o#o#o#o#o#o#o#o######.....................",
    ".............####o#o#o#o#oooooooooooooo####ooo###o#o#o#o#o#o#o#o#o####......................",
    "............####ooooooo#oooooooooooooo####ooooo###o#o#o#o#o#o#o#o#o####.....................",
    "...........####o#ooo#ooo#ooooooooooooo###ooooooo###o#o#o#o#o#o#o#o#o####....................",
    "...........###ooooooooooo#oooooooooo####ooooooooo###o#o#o#o#o#o#o#o#o###....................",
    "..........###o#o#o#o#ooooo#oooooooo####ooooooo#o#o###o#o#o#o#o#o#o#o#o###...................",
    ".........###ooooo#oooooooooooooooo####ooooooooooooo###o#o#o#o#o#o#o#o####...................",
    "........###o#ooo#o#oooooooooooooo####ooooooo#ooo#ooo###o#o#o#o#o#o#o#o###...................",
    ".......###ooooooooo#oooooooooooo####ooooooooooooooooo###o#o#o#o#o#o#o#o###..................",
    "......###o#o#o#o#ooo#oooooooooo####ooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o###...................",
    "......###oooooooooooo#oooooooo####ooooooooooooooooo#######o#o#o#o#o#o####...................",
    "......###ooo#oooooooooooooooo####ooooooo#ooo#ooo#o####.####o#o#o#o#o#o###...................",
    "......###ooooooooooooooooooo###oooooooooooooooooo####...####o#o#o#o#o###....................",
    "......###o#o#o#oooooooooooo####ooooo#o#o#o#o#o#o####.....####o#o#o#o####....................",
    "......###ooooooooooooooooo####ooooooooooooooooo####.......######o######.....................",
    "......###ooo#oooooooooooo####ooo#ooo#ooo#ooo#o####.........###########......................",
    "......###ooooooooooooooo####ooooooooooooooooo####............#######........................",
    "......###o#o#oooooooooo####ooo#o#o#o#o#o#o#o####................#...........................",
    "......###ooooooooooooo###oooooooooooooooooo####.............................................",
    ".....####oooooooooooo###oooo#ooo#ooo#ooo######..............................................",
    ".....###oooooooooooo###ooooooooooooooooo#####...............................................",
    "....#####o#oooooooo###oo#o#o#o#o#o#o#o#####.................................................",
    "....###ooooooooooooo#ooooooooooooooooo####..................................................",
    "...####o#ooooooooooooooo#ooo#ooo#ooo#####...................................................",
    "...###oooooooooooooooooooooooooooooo####....................................................",
    "..#####o#ooooooooo#o#o#o#o#o#o#o#o#####.....................................................",
    "..###ooooooooooooooooooooooooooooo####......................................................",
    ".####ooooooooooo#ooo#ooo#ooo#ooo#####.......................................................",
    ".###oooooooooooooooooooooooooooo####........................................................",
    "#####o#ooo#o#o#o#o#o##############..........................................................",
    "###ooooooooooooooooo#############...........................................................",
    ".####ooo#ooo#ooo#oo#############............................................................",
    "..###oooooooooooo##############.............................................................",
    "...####o#o#o#o#o#####.......................................................................",
    "....###oooooooo#####........................................................................",
    ".....####ooo######..........................................................................",
    "......###ooo#####...........................................................................",
    ".......#########............................................................................",
    "........######..............................................................................",
    ".........####...............................................................................",
    "..........##................................................................................"
  ] };

  const liquid = { x: 38, y: 43, rows: [
    "...........................#o.............",
    "..........................###o............",
    ".........................#o#o#o...........",
    "........................#o#o#ooo..........",
    ".......................#o#o#ooooo.........",
    "......................###o##ooo##o........",
    ".....................#o#o#ooooo#o#o.......",
    "....................#o#o#ooooo#o#o#o......",
    "...................#o#o#ooooo#o#o#o#o.....",
    "..................###o##ooo##o###o###o....",
    ".................#o#o#ooooo#o#o#o#o#o#o...",
    "................#o#o#ooooo#o#o#o#o#o#o#o..",
    "...............#o#o#ooooo#o#o#o#o#o#o#o#o.",
    "..............###o##ooo##o###o###o###o###o",
    ".............#o#o#ooooo#o#o#o#o#o#o#o#o#o.",
    "............#o#o#ooooo#o#o#o#o#o#o#o#o#o..",
    "...........#o#o#ooooo#o#o#o#o#o#o#o#o#o...",
    "..........###o##ooo##o###o###o###o###o....",
    ".........#o#o#ooooo#o#o#o#o#o#o#o#o#o.....",
    "........#o#o#ooooo#o#o#o#o#o#o#o#o#o......",
    ".......#o#o#ooooo#o#o#o#o#o#o#o#o#o.......",
    "......###o##ooo##o###o###o###o###o........",
    "......o#o#ooooo#o#o#o#o#o#o#o#o#o.........",
    "......#o#ooooo#o#o#o#o#o#o#o#o#o..........",
    "......o#ooooo#o#o#o#o#o#o#o#o#............",
    "......###ooo#o###o###o###o###.............",
    "......o#ooo#o#o#o#o#o#o#o#o#..............",
    "......#ooooo#o#o#o#o#o#o#o#...............",
    ".....#ooooo#o#o#o#o#o#o#o#................",
    ".....ooooo###o###o###o###.................",
    "....o#ooo#o#o#o#o#o#o#o#..................",
    "....#ooo#o#o#o#o#o#o#o#...................",
    "...#ooooo#o#o#o#o#o#o#....................",
    "...#ooo##o###o###o###.....................",
    "..ooooo#o#o#..............................",
    "..#ooo#o#o#...............................",
    ".#o#o#o#o#................................",
    "#o###o##..................................",
    ".#o#o#o...................................",
    ".o#o#.....................................",
    "..o#......................................"
  ] };

  const drop = { x: 28, y: 74, rows: [
    "........#........",
    ".....#######.....",
    "....#########....",
    "...#####o#####...",
    "..###ooo#o#o###..",
    ".###ooooooo#o###.",
    ".###oooooo#o####.",
    ".###ooooo#o#o###.",
    "###o#ooo#o#o#o###",
    ".###ooo#ooo#o###.",
    ".####o#o#o#o####.",
    ".###o#o#o#o#o###.",
    "..###o#o#o#o###..",
    "...#####o#####...",
    "....#########....",
    ".....#######.....",
    "........#........"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 17, 1, 1);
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
    const k=(frame+30)%54;
    const y=Math.round(13*Math.max(0,Math.min(1,(k-2)/7,(30-k)/8)));
    paint(pool);
    paint(pipet,0,y);
    const fill=Math.round(44*Math.max(0,Math.min(1,(k-9)/10,(42-k)/9)));
    paint(liquid,0,0,(x,v,c)=>{if(v>84-fill)dot(x,v+y,c);});
    if(k>=35&&k<45)paint(drop,0,Math.round((k-35)**2/6.3));
    if(k>=45&&k<51)for(let x=28;x<46;x++)dot(x,94,'o');
    return canvas;
  };
})();
return pipette_mono;
}
]);
