window.pixelBatch("641-mono",[
function(){
const fieldmedic_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const medic = { x: -4, y: -3, rows: [
    "........................................###################........................................",
    "..................................###############################..................................",
    "..............................#######################################..............................",
    "...........................#############################################...........................",
    ".........................###########o#o#o#o#o#o#o#o#o#o#o#o#o#############.........................",
    ".......................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......................",
    ".....................########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########.....................",
    "....................#######o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................",
    "...................#####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...................",
    ".................######o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "................#####oo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.................",
    "...............######o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "..............####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#####...............",
    ".............####o###o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#######..............",
    "............####o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#####.............",
    "............#########o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#########............",
    "...........###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#####...........",
    "..........#######o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o###o######...........",
    ".........#####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#o#o#o####..........",
    ".........###########oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o###########..........",
    "........####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#####.........",
    "........#####o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o###o###o####.........",
    ".......#####o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#o#o#o#o####........",
    ".......##########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#############........",
    ".......###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#####.......",
    "......#######o##oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o###o###o######.......",
    "......####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o###.......",
    "......##########oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o###############......",
    ".....#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o####......",
    ".....####o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o###o###o#######......",
    ".....#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o########......",
    ".....############o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o#################......",
    ".....###o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################.....",
    "....#####o#########################o#o#o#o#o#o#o#o#o#o#o#################################o######...",
    "...#######o#o#o#################################################################o#o#o#o###ooo####..",
    "..#####o#o#############################################################o###o#########o#o#o#o#o####.",
    ".####oooooooooooo#####o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo###.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############..",
    "..###############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###################...",
    "...########################oooooooooooooooooooooooooooooooooooooooo###########################.....",
    ".....##################################################################################o####.......",
    "........###########################################################################oooooo###.......",
    "........#######ooo#oo#########################################################ooo##oooooo###.......",
    "........######oooooo#oooooo########################################ooooooo####ooo##oooooo###.......",
    "........#######o#o#####o#o#########o#o#o#o#ooooooo#########ooooooooooooooo####ooo##oooooo###.......",
    "........#####oooo##oo#oooooo######ooo#ooo#oooooooo####ooo##oooooooooooooo###########ooooo###.......",
    ".........####o#o###ooo#ooo#o#######o#o#o#o#ooooooo####ooo##ooooooooooooooo#########oooooo###.......",
    ".........####oo##ooooo##oooo#######ooooooooooooooo####ooo##ooooooooooooooo#########oooooo###.......",
    ".........####o#o#o#o#o###o#o#######o#o#o#o#oooooo###########oooooooooooooo#########oooooo###.......",
    "..........###ooooooooooooooo#######oo#ooo#oooooooo#########ooooooooooooooo#########oooooo###.......",
    "..........###o#ooo#ooo#ooo#o#########o#o#o#ooooooo#########oooooooooooooooo#######ooooooo###.......",
    "..........###ooooooooooooooo########oooooooooooooo#########oooooooooooooooo#ooo###oooooo####.......",
    "..........#####o#o#o#o#o#o###########o#o#o#ooooooo#########ooooooooooooooooo#####ooooooo####.......",
    "...........###ooooooooooooo###########ooo#ooooooooo#######oooooooooooooooooooo#ooooooooo###........",
    "...........####ooo#ooo#ooo###########o#o#o#o#o#oooo#ooo###ooooooooooooooooooooooooooooo####........",
    "............#####ooooooo#############oo#ooo#ooo#oooo#####oooooooooooooooooooooooooooooo####........",
    ".............########################o#o#o#o#o#o#ooooo#oooooooooooooooooooooooooooooooo###.........",
    "..............########################ooo#ooo#oooooooooooooooo#######ooooooooooooooooo####.........",
    "..............#########################o#o#o#o#oooooooooooooo#########ooooooooooooooo####..........",
    "............#############################oo#oooooooooooooooooo#######ooooooooooooooo####...........",
    "...........########o#######################oooooooooooooooooooooooooooooooooooooooo#####...........",
    "..........####o#o#o#o######################ooooooooooooooooooooooooooooooooooooooo######...........",
    ".........####o#o#o#o#o#######################oooooooooooooooooooooooooooooooooooo########..........",
    ".........###o#o#o#o#o#o#######################oooooooooooooooooooooooooooooooooo####o####..........",
    "........###o###o###o###o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####.........",
    ".......#####o#o#o#o#o#o#o#o#####################o#ooo#ooo#ooo#ooo#ooo#ooo#o#######o#o#####.........",
    ".......####o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o####.........",
    "......####o#o#o#o#o#o#o#o#o#o#o##################oooooooooooooooooooo#########o#o#o#o#o####........",
    "......#####o###o###o###o###o###o###o###################o#o#o#o#############o#o#o#o#o#o#####........",
    ".....#############################o#o#o#o#o#############################o#o#o#o#o#o#o#o####........",
    "....#################################o###o#######o#################o#o#o#o#o#o#o#o#o#o#o###........",
    "....###ooooooooooooooooooooooooooo##o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...###ooooooooooooooooooooooooooooo####o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...###ooooooooooooooooooooooooooooo###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...###ooooooooooooooooooooooooooooo##o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...###ooooooooooooooooooooooooooooo###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...###ooooooooooooooooooooooooooooo####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...###ooooooooooooooooooooooooooooo#######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "...###ooooooooooooooooooooooooooooo##o#######o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "...###ooooooooooooooooo#ooooooooooo###o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "...###oo#o#o#o#o#o###########o#o#oo##o#o#######o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "....###oooooooooo######o######oooo##o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "....###############ooo#ooo#o#########o#o#o#######o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".....############ooooooooooooo####o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "......#####o#####o#o#o#o#o#o#o#####o#o#o#o#o#######o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......####o#o##ooooooooooooooooo##o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###.......",
    ".......####o###ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#####o###o###o#####o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......#######ooooooooooooooooooo###o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####.......",
    "........###o###o#o#o#######o#o#o###o###################o###o###o#####o#o#o#o#o#o#o#o#o#o####.......",
    ".........#####o######oooooooooooo#######################o#o#o#o#o#####################o#####.......",
    ".........####o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#oo########o###o###o#####################o####.......",
    "..........####ooooooooooooooooooo####oooooooooooo#########o#o#o#o#####################o#####.......",
    "...........####o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo###########o###o#######################o####.......",
    "...........###oooooo#########oooo####oooooooooooo###########o#o#o#####################o####........",
    "...........####ooo#ooo#ooo#ooo#o#####o#ooo#ooo#oo############o#########################o###........",
    "............###ooooooooooooooooo######################################################o####........",
    "............#####o#o#o#o#o#o#o#####o###############o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".............####ooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".............######ooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "............####o######o######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "............#####o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "............##############################################################################.........",
    ".............############################################################################..........",
    "..............##########################################################################...........",
    "...............##########o###o###o###o###o###o###############o###o###o###o###o#########............",
    "......................####o#o#o#o#o#o#o#o#o#o####........###o#o#o#o#o#o#o#o#o#o#o###...............",
    "......................#############################......#############################.............",
    "......................##############################.....##############################............",
    ".....................####o###o###o###o###o###o#######...#####o###o###o###o###o###o######...........",
    ".....................###o#ooooooooooooooo#o#o#o#o####...####ooooooooooooooo#o#o#o#o#o###...........",
    "....................###o###o###o###o###o###o###o######.####o###o###o###o###o###o###o#####..........",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "....................#####o###o###o###o###o###o###o####.######o###o###o###o###o###o###o###..........",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "....................###o###o###o###o###o###o###o######.####o###o###o###o###o###o###o#####..........",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "....................#####o###o###o###o###o###o###o####.######o###o###o###o###o###o###o###..........",
    "....................##############################o###.###o#########################o####..........",
    ".....................################################...################################...........",
    ".....................################################...################################...........",
    "......................##############################.....##############################............",
    ".......................############################.......############################.............",
    ".........................########################...........########################..............."
  ] };

  const bag = { x: 34, y: 71, rows: [
    "....#####################################################....",
    "..#########################################################..",
    ".###########################################################.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######ooooooooooooooooooooooooooooooooooooooooooo###########",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "##########################oooooooooo#########################",
    "####o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o####",
    "###o###o###o###o###o###o##oooooooooo###o###o###o###o###o#####",
    "####o#o#o#####o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#######o#o####",
    "##########################oooooooooo#########################",
    "####o#o###o#o###o#o#o#o#o#ooooooooooo#o#o#o#o#o##oo###o#o####",
    "###########o##############oooooooooo#############o#o#########",
    "##########ooo#############oooooooooo#############ooo#########",
    "#####o#####o#####ooooooooooooooooooooooooooo#o###o#o#####o###",
    "####o#o###o#o###o#ooooooooooooooooooooooooooo#o##oo###o#o####",
    "###o###o###o###o##oooooooooooooooooooooooooo#####o#o###o#####",
    "####o#o###ooo###o#ooooooooooooooooooooooooooo#o##ooo##o#o####",
    "#####o#####o#####ooooooooooooooooooooooooooo#o###o#o#####o###",
    "####o#o###o#o###o#ooooooooooooooooooooooooooo#o##oo###o#o####",
    "###o###o###o###o##oooooooooooooooooooooooooo#####o#o###o#####",
    "####o#o###ooo###o#ooooooooooooooooooooooooooo#o##ooo##o#o####",
    "#####o###########ooooooooooooooooooooooooooo#o###########o###",
    "####o#o#o#####o#o#ooooooooooooooooooooooooooo#o#######o#o####",
    "###o###o###o###o###o###o##oooooooooo###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###ooooooooooo#o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o####",
    "###o###o###o###o###o###o##oooooooooo###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###ooooooooooo#o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o####",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...#######################################################...",
    "....#####################################################....",
    ".......###############################################......."
  ] };

  const roll = { x: 55, y: 50, rows: [
    "......................#..............",
    ".......####################..........",
    "....#########################........",
    "...###################o########......",
    "..#####ooooooo####o#ooo#ooo#####.....",
    ".####oooooooo###ooooooooooooo####....",
    ".###oooooooo###oo#ooo#ooo#ooo#####...",
    ".###oooooooo##oooooooo#oooooooo###...",
    "###oooooooo##oo#ooo#######o#ooo####..",
    "###oooooooo##ooooo####o####ooooo###..",
    "###ooooooo##o#ooo###o#o#o###o#ooo###.",
    "###ooooooo##oooo###ooo#ooo###oooo###.",
    "###ooooooo##ooo###o#######o##oo#o###.",
    "###ooooooo##oooo##oo#####oo##oooo###.",
    "###oooooo##oo#o###o#######o###ooo####",
    "###ooooooo##oooo###o#####o###oooo###.",
    "###ooooooo##ooo###o#######o##oo#o###.",
    "###ooooooo##oooo##oooo#oooo##oooo###.",
    "###ooooooo##o#ooo###o#o#o###o#ooo###.",
    "###oooooooo##ooooo#########ooooo###..",
    ".###ooo#o#o##oo#ooo#######o#ooo####..",
    ".###oooooooo##oooooooo#oooooooo###...",
    ".####oo#o#o####oo#ooo#ooo#ooo#####...",
    "..#####oooooo###ooooooooooooo####....",
    "...###############o#ooo#ooo#####.....",
    "....##################o########......",
    ".......######################........",
    "..................#########..........",
    "......................#.............."
  ] };

  const hand = { x: 75, y: 58, rows: [
    ".............#.............",
    ".........#########.........",
    ".......#############.......",
    ".....########o########.....",
    "....#####oo#ooo#oo#####....",
    "...####ooooooooooooo####...",
    "..####o#o#o#o#o#o#o#o####..",
    "..###ooooooooooooooooo###..",
    ".####oo#ooo#ooo#ooo#oo####.",
    ".#######ooooooooooooooo###.",
    ".###o#o#######o#o#o#o#o###.",
    ".###ooooooooo####oooooo###.",
    "####ooo#ooo#ooo#ooo#ooo####",
    ".###ooooooooooooooooooo###.",
    ".###o#####o#o#o#o#o#o#o###.",
    ".###oooo#####oooooooooo###.",
    ".####oo#ooo#####ooo#oo####.",
    "..###ooooooooooooooooo###..",
    "..####o#o#o#o#o#o#o#o####..",
    "...####ooooooooooooo####...",
    "....#####oo#ooo#oo#####....",
    ".....########o########.....",
    ".......#############.......",
    ".........#########.........",
    ".............#............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 22, 1, 1);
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
    const t=frame%56,lift=pulse(t,4,16,42,51),pull=pulse(t,14,25,32,44);
    const h=R((1-lift)*27),dx=R(27*pull);
    paint(medic);
    if(lift>0){
      stroke(71,76,88+dx,67+h,10);
      stroke(71,67+h,88+dx,70+h,9);
      stroke(71,67+h,88+dx,70+h,6,'o');
      paint(roll,0,h);
    }
    paint(bag);
    paint(hand,dx,h-2);
    return canvas;
  };
})();
return fieldmedic_mono;
},
function(){
const flyingclog_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 179;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const eyes = { x: 20, y: 24, rows: [
    "..................#.............................#..................",
    "..............#########.....................#########..............",
    "............#############.................#############............",
    "..........########o########.............########o########..........",
    ".........######o#o#o#o######...........######o#o#o#o######.........",
    "........####o#ooo#o#o#o#o####.........####o#ooo#o#o#o#o####........",
    ".......####ooo#ooo#o#o#o#o####.......####o#ooo#ooo#o#o#o####.......",
    "......####ooooooooooooo#ooo####.....####ooooooooooo#ooo#o####......",
    "......###o#o#o#o#o#o#o#o#o#o###.....###o#o#o#o#o#o#o#o#o#o###......",
    ".....##ooooooooooooooooo##o#o###...##ooooooooooooooooo##o#o###.....",
    "....###ooo#ooooooo#oo############.###o#ooooooo#ooo#############....",
    "....##oooooooooooooo#########o###.##oooooooooooooo#############....",
    "...##o#o#o#ooooo#o#################o#o#o#ooooo#o################...",
    "...##oooooooooooooo###########o####oooooooooooooo###########o###...",
    "..###o#ooo#ooo#ooo#################ooo#ooo#ooo#o#################..",
    "..##oooooooooooooo################oooooooooooooo#############o###..",
    "..###o#o#o#o#o#o###################o#o#o#o#o#o###################..",
    ".###ooooooooooooo##################oooooooooooo###################.",
    ".###oo#ooo#ooo#oo#######ooo########ooo#ooo#ooo########ooo#########.",
    ".###ooooooooooooo#######ooo#####o##oooooooooooo#######ooo#####o###.",
    ".##o#o#o#o#o#o#o########ooo########o#o#o#o#o#o########ooo#########.",
    ".###oooooooooooo###################ooooooooooo####################.",
    ".###oo#ooo#ooo#oo##################ooo#ooo#ooo####################.",
    ".###ooooooooooooo###############o##oooooooooooo###############o###.",
    ".####o#o#o#o#o#o###################o#o#o#o#o#o####################.",
    "####ooooooooooooo###############o###ooooooooooo###############o####",
    ".####o#ooo#ooo#oo##################ooo#ooo#ooo####################.",
    ".###oooooooooooooo##############o##ooooooooooooo#############oo###.",
    ".####o#o#o#o#o#o#o#############o###o#o#o#o#o#o#o#############o####.",
    ".###o#ooooooooooooo###########o#o###ooooooooooooo###########o#o###.",
    ".####o#ooo#ooo#ooo#############o###o#o#ooo#ooo#oo############o####.",
    ".###oooooooooooooooo##ooo####oo#o###oooooooooooooo##ooo#####ooo###.",
    ".####o#o#o#o#o#o#o#o#########o#o###o#o#o#o#o#o#o#o#########o#o####.",
    ".#####o#o#ooooooooooo#o###o#o#o#####o#o#ooooooooooo#o###o#o#o#####.",
    "..###o#o#o#ooo#ooo#o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#o#o#o#o#o#o###..",
    "..###oo#ooo#ooooooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....####ooo#ooo#ooo#ooo#ooo#oo###.###oo#ooo#ooo#ooo#ooo#ooo####....",
    "....#####o#o#o#o#o#o#o#o#o#o#####.#####o#o#o#o#o#o#o#o#o#o#####....",
    ".....###o#o#o#o#o#o#o#o#o#o#o###...###o#o#o#o#o#o#o#o#o#o#o###.....",
    "......###o#o#o#o#o#o#o#o#o#o###.....###o#o#o#o#o#o#o#o#o#o###......",
    "......####o#ooo#ooo#ooo#ooo####.....####ooo#ooo#ooo#ooo#o####......",
    ".......####o#o#o#o#o#o#o#o####.......####o#o#o#o#o#o#o#o####.......",
    "........####o#o#o#o#o#o#o####.........####o#o#o#o#o#o#o####........",
    ".........######o#o#o#o######...........######o#o#o#o######.........",
    "..........########o########.............########o########..........",
    "............#############.................#############............",
    "..............#########.....................#########..............",
    "..................#.............................#.................."
  ] };

  const clog = { x: 6, y: 50, rows: [
    "....#.........................................................................................................................",
    "...###........................................................................................................................",
    "..#####......................................................############.....................................................",
    ".#######..................................................###################............................................#....",
    ".########...............................................#######################.........................................###...",
    ".###oo####............................................########o#o#oooo###########......................................#####..",
    ".####o#####........................................##############o#o#o#o#o########....................................#######.",
    ".###o#o#####.....................................#####o#o#o#o#o#ooo#ooo#ooo#o#######..................................###o###.",
    ".######o######.................................####o###o###o#ooooooooooo#o#o#o#######................................####o###.",
    ".###o#o#oo#####.............................####o#o#o#o#ooooooooooooooooooooooooo#####...............................###oo###.",
    ".###############..........................#############ooooooooooooooooooooo#o#o#o#####.............................#####o###.",
    ".###ooo#o#o#o#####.....................###o#o#o#o#o#ooooooooooooooooooooooooooo#ooo######...........................####oo###.",
    ".####o#o###o#o#####................####o###o###o###ooooooooooooooooooooooooooooo#o#o######.........................####o#o####",
    ".###ooooooo#o#o######..........#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo####........................#####oo####",
    ".####o#o#o#o####################################oooooooooo#o#o#o#o#o#o#o#ooooooooo#o#o#o####......................#######o####",
    ".###ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o####.....................####o#oo####",
    ".####o#o#o#o#o#o###o###o###o###o###o###o###o##oooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####..................####o#o#o####",
    ".###ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#####.................###oooooo####",
    ".####o#o#o#o#o#o#o#o###########################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............#####o#o#o####",
    ".###ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#oo####..............####o#o#oo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######...........####o###o#o####",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo####ooooooooooooooooooooo#####.........####ooo#oooo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#######.....#####o###o#o#o####",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############o#ooo#ooo#ooo#ooo#ooo#oo##############ooo#o#o#oo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o####",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooooooooooooooooo#oooooooo#######oooo#o#oooooo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o####",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#o#ooo#oo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o###o#o#o#o###.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#o#o###.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#oo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooo##ooooooooooooooooooo#o#o#o#o#o#ooooooooooo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#####.",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#################ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#o#o#o#o#o#o#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####..",
    "####oooooooooooooooooooooooooooooooooooooooo###oooooooo###ooo#ooo#ooo#ooo#ooo###ooooo###oooooooooooooooooooooooooooo###o####..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#######o####..",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####o#####o#o#o#o#o#o#ooo#o###ooo#ooo#ooo#ooo#o####oo###o#####..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###o#o#o#####o###...",
    "####oooooooooooooooooooooooooooooooooooooooooooooooo##ooo#o#ooooooooooooo#ooo#ooo##oooooooooooo###########oooooooo###oo####...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####...",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#ooo#ooo#ooo#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo###....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####o#####o#ooo#ooo#ooooooooooooooooooooooooooooo####ooo###.....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####.....",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo##o###oo#o###......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####......",
    "####oooooooooooooooooooooooooo##ooooooooooo####ooooooooooooo#######o#######oooooooooooooooooooooooooo####oo####ooooo####......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####o#o#####.......",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########o#ooo#ooo######oo#ooo###........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#######o#o#o####........",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooo###################oooooooooooooooooooooooooo#####ooooooo####.........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o####..........",
    "####ooo#ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########ooo#ooo#####..........",
    "#####o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#####...........",
    "####oooooooooo#################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########ooooooooooo####............",
    "#####o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#####.............",
    "####ooo#ooo#ooo#ooo#ooo##########################oo#ooo#ooo#ooo#ooo#ooo#ooo#oo##############o#o#o#o#ooo#ooo#####..............",
    "#####o#o#o#o###o###o#o#o#o#o#o#########################################################o###o###o###o#o#o#o#####...............",
    "###oooooooooo#o#o#o#o#o#o#oooooooooooo######################################o#o#o#o#o#o#o#o#o#o#o#ooooooo#####................",
    "#####o#o#o#o###########################o#o#o#o#o###################################################o#o#o#####.................",
    ".####oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo#####...................",
    "..###o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o######....................",
    "..####ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooo#######.....................",
    "...####o#o#o#o#o#o#o#o#o#o###################################################o#o#o#o#o#o#o#o#o#########.......................",
    "....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########.........................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..........................",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.............................",
    "......########################################################################################................................",
    ".......####################################################################################...................................",
    "........##############################################################################........................................",
    ".........#######################################################################.............................................."
  ] };

  const aft = { x: -2, y: 39, rows: [
    ".......##....................................",
    "......####...................................",
    ".....######..................................",
    "....####o###.................................",
    "...####oo####................................",
    "..####oooo###................................",
    "..###ooooo####...............................",
    ".####oooooo####..............................",
    ".###oooooooo####.............................",
    ".###ooooooooo####............................",
    ".###oooooooooo####...........................",
    ".###ooooooooooo####..........................",
    ".###oooooooooooo####.........................",
    ".####oooooooooooo####........................",
    ".####ooooooooooooo####.......................",
    ".####oooooooooooooo####......................",
    "..####oooooooooooooo#####....................",
    "..####ooooooooooooooo#####...................",
    "...####oooooooooooooooo#####.................",
    "....###ooooooooooooooooo#####................",
    "....####o#ooooooooooooooo######..............",
    "...########oooooooooooooooo#####.............",
    "..###########ooooooooooooooo#####............",
    ".####oooo######oooooooooooooo#####...........",
    "####ooooooo#####ooooooooooooooo####..........",
    "####ooooooooo####ooooooooooooooo####.........",
    "####oooooooooo#####oooooooooooooo####........",
    ".###ooooooooooo#####oooooooooooooo####.......",
    ".####oooooooooooo#####oooooooooooooo###......",
    ".####oooooooooooooo#####ooooooooooooo###.....",
    "..####oooooooooooooo#####oooooooooooo####....",
    "...####oooooooooooooo#####oooooooooooo####...",
    "....####ooo##oooooooooo####oooooooooooo####..",
    ".....##########ooooooooo##oo#o#o#ooooooo###..",
    "......###########oooooooooo#o#o#o#oooooo####.",
    ".....#####ooo######ooooooo#o#o#o#o#oooooo###.",
    ".....###ooooooo######oooooo#ooooo#o#ooooo####",
    ".....###ooooooooo######ooo#o#ooooo#o#oooo####",
    ".....###ooooooooooo#####ooo#ooooooo#o#ooo####",
    ".....####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####",
    "......####oooooooooooo#oooo#ooooooooo#ooo####",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........####ooooooooooooooooooooooooo#ooo####",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..........#####oooooooooooooooooooooooooo####",
    "...........########o#o#o#o#o#o#o#o#o#o######.",
    "............############ooooooooooooo######..",
    "..............############################...",
    "................########################.....",
    "....................###################......",
    "...........................#########........."
  ] };

  const fore = { x: 81, y: 28, rows: [
    "............................###.....",
    "...........................#####....",
    "..........................#######...",
    ".........................####o####..",
    ".........................###ooo###..",
    "........................####ooo####.",
    "........................###ooooo####",
    ".......................####ooooo####",
    "......................####oooooo####",
    ".....................####ooooooo####",
    "....................####oooooooo####",
    "...................####ooooooooo####",
    "...................###oooooooooo####",
    "..................####oooooooooo###.",
    ".................####oooooooooo####.",
    "...............####oooooooooooo####.",
    "..............####ooooooooooooo###..",
    ".............####ooooooooooooo####..",
    "............####oooooooooooo#####...",
    "...........####ooooooooooo########..",
    "..........####ooooooooooo##########.",
    ".........####oooooooooo#####oooo####",
    "........###ooooooooooo#####oooooo###",
    ".......###ooooooooooo####oooooooo###",
    "......###ooooooooooo####oooooooo####",
    ".....###oooooooooo#####ooooooooo####",
    "....####ooooooooo####oooooooooo####.",
    "...####ooooooooo####ooooooooooo####.",
    "..####ooooooooo####ooooooo#ooo####..",
    "..####oooooo#ooo##oooooo####o####...",
    "..###oooo#o#o#ooooooooo#########....",
    ".####ooo#o#o#o#oooooo###########....",
    ".###ooooo#o#o#o#ooo######oooo####...",
    ".###oooo#ooooo#ooo#####oooooo####...",
    ".###o#o#o#o#o#o#o#####o#o#o#o####...",
    "####oo#o#ooooo#ooo##ooooooooo###....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".###oo#oooooooooooooooooooo####.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#####......",
    ".###oooooooooooooooooooo#####.......",
    "..####o#o#o#o#o#o#o#o#######........",
    "...####oooooooooo##########.........",
    "....#####################...........",
    ".....###################............",
    "......###############...............",
    "........#######....................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 23, 1, 1);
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
    const t=frame%48,lift=pulse(t,6,16,32,44),kick=pulse(t,2,6,7,13);
    const y=-R(16*lift),beat=sin(t*PI/4)*lift;
    rotate(fore,87,66,-.45*beat,0,y);
    paint(eyes,0,y-R(11*kick+2*beat));
    rotate(clog,109,107,.12*kick,0,y);
    rotate(aft,33,78,.61*beat,0,y-R(9*kick));
    return canvas;
  };
})();
return flyingclog_mono;
},
function(){
const fiddlercrab_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 182;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: -1, y: 75, rows: [
    "..........................##........##.........#..........................................................",
    "........................######....######.....#####........................................................",
    "......................#########..########...#######..........#........#........##.........................",
    "....................######o#########o#####.#########.......#####....#####....######.......................",
    "..................######ooooo######oooo#######ooo###......#######..#######..########......................",
    "...............#######o#o#o#o#####o#o#o#######o#o####....#############o#########o#####....................",
    ".............#######oo#ooo#oo####o#ooo######oo#oo###.....###oo#######o#o#######ooo#####...................",
    "............######o#o#o#o#o#####o#o#o#######o#o#####....####o#o#####o#o#o#####o#o#o######.................",
    "...........#####ooooooooooo###ooooooo#####ooooo####.....###o#ooo#####ooo#o####oo#ooo######................",
    "..........##########o#o#######o#o#o#######o#o#####.......###o#o#o#####o#o#o#####o#o#o#o#####..............",
    "..........#####o####oo######oo#ooo######oo#ooo###........####o#ooo#####ooo#o####oo#ooo#o#####.............",
    ".........#####o#o#########o#o#o#o#######o#o#o###..........####o#o#o#####o#o#o#####o#o#########............",
    ".........####ooo#o########oooooo######oooooo####...........###oo#ooo#####ooo#o#####o#####o#####...........",
    "........####o#o#o#o###########o#######o#o#o####............#####o#o#######o#o#o#########o#o#####..........",
    "........#####o#ooo#######o##########oo#ooo####..............###ooo#oo######ooo#o#######ooooo####..........",
    ".......###o###o#o#######o#o#########o#o#o####................###o#o#o#######o#o#######o#o#o#o####.........",
    ".......###o####o#######o#ooo########oooo####.................####ooo#o#################ooooo#####.........",
    ".......###o###########o#o#o#o##############...................####o#o#o#########o#######o#o###o###........",
    "......###o#ooo#########ooo#o#######o######.....................####ooo########ooooo######o########........",
    "......####o#o#######o###o#o#######o#o####......................###o#o#o#######o#o#o###########o####.......",
    "......###ooooo######o####o#######ooo#o###.......................###o#oo######ooooooo#######o#ooo###.......",
    ".....###o#o#o###.###o###########o#o#o#o###......................##############o#o#o#########o#o#o###......",
    ".....###oo#oo######ooo#o#########o#ooo###........................######o######ooooo##o######oo#oo###......",
    "....####o#o#o#######o#o#######o###o#o####.........................####o#o#######o#############o#o####.....",
    "....###ooooo######oooooo######o####o#####.........................###ooooo###########oo######ooo#o###.....",
    "....####o#o#######o#o#o#######o#########.........................###o#o#o#o#######o#o#o#######o#o#o###....",
    "...####ooo####.####ooo#######o#ooo#####...........................###ooooo#########ooo#o#######ooo#####...",
    "...###o#o#o#######o#o#######o#o#o###..............................####o#o###o#######o#o#o#######o#o####...",
    "...###ooooo######ooooo######ooooo###..............................#####o#####o#######ooo#######o#ooo####..",
    "..####o#o#######o#o#o#######o#o#o###...............................#########o#o#######o#o#######o#o#o###..",
    "..###o#ooo######oo#oo######ooo#o###.................................#######ooo#######o#ooo######oo#oo####.",
    ".###o#o#o#######o#o#o#######o#o####....................................#####o#o#######o#o#o#######o#o####.",
    ".###ooooo######ooooo######ooooo###......................................###o#ooo#######o#ooo#####ooo#oo###",
    ".###o#o#o#######o#o#######o#o#o###.......................................###o#o#o#######o#o#######o#o#o###",
    "###ooo#o#######ooo#######o#ooo###........................................###oo#ooo######oo#oo######ooo###.",
    "####o#o#######o#o#o#######o#o####.........................................####o#o#o#####o#o#o#######o####.",
    ".###ooo######oooooo#####ooooo###..........................................####oo#oo######ooo#o##########..",
    ".#############o#o#######o#o#o###...........................................#####o#o#######o#o###..#####...",
    "..#######..####oo######ooo#oo###............................................###ooo#oo######o####....#.....",
    "...#####...#############o#o####..............................................###o#o#o##########...........",
    ".....#......#######..###ooo####..............................................####ooo###..#####............",
    ".............#####...#########................................................####o####....#..............",
    "...............#......#######..................................................#######....................",
    ".......................#####....................................................#####.....................",
    ".........................#........................................................#......................."
  ] };

  const body = { x: 11, y: 24, rows: [
    "........................#....................#...........................",
    ".....................#######..............#######........................",
    "...................###########..........###########......................",
    "..................######o######........######o######.....................",
    ".................#####ooo##o####......####ooo#o#o####....................",
    "................####oooo#########....####oooo#########...................",
    "................####ooo##########....###ooo###########...................",
    "...............###oooo############..###oooo############..................",
    "...............###ooo#############..###oo#o############..................",
    "..............###oooo#################oooo##############.................",
    "..............###oo#o#####ooo#########o#oo#####ooo######.................",
    "..............###oooo#####ooo#########oooo#####ooo######.................",
    "..............####ooo#####ooo#########ooo######ooo######.................",
    "..............###ooo##################ooo###############.................",
    ".............###ooo#o###########o####oo#oo###########o###................",
    "..............###oooo#################oooo##############.................",
    "..............####ooo#################ooo###############.................",
    "..............###oooo#################oooo##############.................",
    "..............###oo#oo################o#ooo#########o###.................",
    "..............###ooooo#########o######ooooo#########o###.................",
    "...............###ooo#o#ooo###o###..###oo#oo#ooo###o###..................",
    "...............###oooooo#####oo###..###oooooo#####oo###..................",
    "................####ooo#oo##oo###....###ooo#ooo#ooo###...................",
    "................####ooooooooo####....####ooooooooo####...................",
    ".................#####ooo#oo####......####ooo#ooo####....................",
    ".................#######o#######....#.#######o#######....................",
    ".................###o#######o############o#######o###....................",
    ".................###oooo#oooo############oooo#oooo###....................",
    ".................###o#o#o#o#o#######o#####o#o#o#o####....................",
    ".................###ooooooooo##ooo#ooo###ooooooooo#####..................",
    "...............#####ooo#ooo#o###o#o#o#o##oo#ooo#oo########...............",
    "..............######ooooooooo##oooooooo##ooooooooo##o######..............",
    "............########o#o#o#o#o###o#o#o#o###o#o#o#o###o#o######............",
    "...........#####oo##ooooooooo##ooo#ooo###ooooooooo##oo#oo#####...........",
    "..........####o#o##oooooooo#o###o#o#o#o##oo#ooo#oo##o#o#o#o####..........",
    "........#####oooooooooooooooo##oooooooo##ooooooooo##oooooooo#####........",
    ".......#####o#ooooooooooooo#o###o#o#o#o###o#o#o#o###o#o#o#o#o#####.......",
    ".......####ooooooooo#ooooooo###ooo#ooo#o##ooooooo##ooo#ooo#ooo####.......",
    "......####o#ooooo#o##oo#ooo###o#o#o#o#o###o#ooo#o###o#o#o#o#o#o####......",
    ".....###ooooooooooo###ooooo###oooooooooo###ooooo###oooooooooooooo###.....",
    "....####o#ooooo#o#o#####o#####o#o#o#o#o#o#########o#o#o#o#o#o#o#o####....",
    "...####ooo#ooo#ooo#oo#######oo#ooo#ooo#ooo#######o#ooo#ooo#ooo#ooo####...",
    "...###o#o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..####oooooooo#o#o#o#o#ooooooooooo#o#o#o#o#o#oooooooooooooooooooooo####..",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#ooooooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oooooooooooooo#oooooooooooooooooooooo###oooooooooooooooooooooooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###oooooooooooooooooooooooooooo##########ooooooooooooooooooooooo#o#ooo###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o###o###.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#oo###.",
    ".###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###.",
    "..###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#oo####..",
    "...###o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####...",
    "....####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####....",
    ".....####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#oooo###.....",
    "......######o##oooooo###o###o###o###o###o###o###ooooooooo###o#o####......",
    ".......####o#o#ooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooo#o#ooo####.......",
    ".......#####o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#####.......",
    "........#####o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#ooo#####........",
    "..........######o###o###ooooooooooooooooooooo###o###o###o#o####..........",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####...........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######..............",
    "...............#########o###o###o###o###o###o###o#########...............",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#########..................",
    "....................##########o#o#o#o#o##############....................",
    ".......................###########################.......................",
    "...........................###################...........................",
    "....................................#...................................."
  ] };

  const small = { x: -4, y: 43, rows: [
    "............................#..........",
    "......#....................###.........",
    ".....###..................#####........",
    "....#####................#######.......",
    "...#######..............####o###.......",
    "..#########............####o#####......",
    "..####o#####..........####o#o####......",
    "..###o#o#####........####o#o#o###......",
    ".#####o#o#####......####o#o#o####......",
    ".######o#######....####o###o#####......",
    ".###o#o#o#o#####..####o#o#o#o#####.....",
    "#####o#o#o#o#########o#o#o#o#o####.....",
    "####o#o#ooo#o#######o#o#o#o#o#####.....",
    "#######ooooo#######o###o###o######.....",
    "####o#o#ooo#o#o###o#o#o#o#o#o#####.....",
    "###o#o#ooooo#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#####.....",
    "###o###o#ooo###o###o###o###o######.....",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#####.....",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#####.....",
    "#######o#ooo###o###o###o###o#####......",
    ".###o#o#o#ooo#o#o#o#o#o#o#o#o####......",
    ".####o#o#o#ooo#o#o#o#o#o#o#o#####......",
    "..####o#o#o#ooo#o#o#o#o#o#o#o###.......",
    "...####o###o#ooo###o###o###o####.......",
    "....####o#o#o#o#o#o#o#o#o#o####........",
    "....#####o#o#o#o#o#o#o#o#o#####........",
    ".....#####o#o#o#o#o#o#o#o#####.........",
    "......#####o###o###o###o#####..........",
    "......########o#o#o#o##########........",
    ".......##################o#o#####......",
    ".......###o#############ooo#o#####.....",
    ".......####o#o#######o#o#o#o#o#####....",
    "........###oo#ooo#ooo#ooo#ooo#ooo###...",
    ".........####o#o#o#o#o#o#o#o#o#o#o###..",
    "..........####o#ooo#ooo#ooo#ooo#ooo###.",
    "...........######o#o#o#o#o#o#o#o#o####.",
    "............######ooo#ooo#ooo#ooo#o###.",
    "..............#####o#o#o#o#o#o#o#o#o###",
    "................#####oo#ooo#ooo#ooo###.",
    ".................######o#o#o#o#o#o####.",
    "...................#######ooo#ooo#o###.",
    ".....................######o#o#o#o###..",
    ".......................######oo#####...",
    ".........................##########....",
    "..........................########.....",
    ".............................##........"
  ] };

  const great = { x: 63, y: 4, rows: [
    "......................................##.............................",
    ".....................................####............................",
    "....................................#######..........................",
    "...................................#########.........................",
    "...................................###########.......................",
    "....................................###o#o#####......................",
    "....................................####o#o#####.....................",
    "....................................#####o#o#####....................",
    ".....................................###o###o#####...................",
    ".....................................####o#o#o######.................",
    ".....................................#####o#o#o######................",
    ".....................................####o#o#o#o#o####...............",
    "......................................######o#o#o######..............",
    "......................................###o#o#ooo#o#o####.............",
    "......................................####o#ooooo#o#o####............",
    "......................................#####o#ooooo#o#o####...........",
    "............................##........######ooooooo#o#####...........",
    "...........................####........####o#ooooooo#o#####..........",
    ".........................#######.......###o#o#ooooooo#o#####.........",
    "........................#########......####o#o#ooooooo#o#####........",
    ".......................#####o####......#####o###ooooo###o####........",
    "......................#####o#####......####o#o#o#ooooo#o######.......",
    ".....................#####o#o####......###o#o#o#ooooooo#o######......",
    "....................#####o#o#####......####o#o#o#ooooooo#o#o###......",
    "...................#####o###o####......#####o###o#ooooooo#######.....",
    "..................#####o#o#o#o###......####o#o#o#o#ooooo###o#####....",
    ".................#####o#o#o#o####......###o#o#o#o#ooooooo########....",
    "................#####o#o#o#o#o####....#####o#o#o#o#ooooooo#o#o###....",
    "...............#####o###o###o#####....######o###o###ooooo#########...",
    "...............####o#o#ooo#o#o####....###o#o#o#o#o#o#ooooo#o######...",
    "..............####o#o#o#o#o#o#o####..#####o#o#o#o#o#oooooo#########..",
    ".............####o#o#o#ooo#o#o#o#########o#o#o#o#o#o#ooooo#o#o#o###..",
    "............####o###o#o#o###o###########o###o###o###oooooo#########..",
    "............###o#o#o#ooooo#o#o#o#######o#o#o#o#o#o#o#ooooooo###o####.",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#########.",
    "...........####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o####.",
    "..........######o###o#o#o###o###o###o###o###o###o###o#ooooo#########.",
    "..........###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#####",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo##########",
    ".........####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#####",
    ".........###o###o#o#o#o#o###o###o###o###o###o###o###oooooo###########",
    "........#####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o#####",
    "........####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo###########",
    "........#####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#####",
    "........####o###ooo#o#o#o#o#o###o###o###o###o###o##oooooo############",
    "........###o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooooo###o###o#####",
    "........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o############",
    "........###o#o#ooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........####o###ooo#o###o###o#o#o###o###o###o###o###o###o###########.",
    "........###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.",
    "........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    "........###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "........####o###ooooo###o##oo###o###o###o###o###o###o###o##########..",
    "........#####o#o#ooooo#ooooooooo#o#o#o#o#o#o#o#o#ooo#o#o###o#######..",
    "........####o#o#o#ooooooooooooooo#o#o#o#o#o#o#ooo#o#o#o#o#########...",
    "........#####o#o#o#ooooooooooooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o####...",
    ".........###o###o###ooooo##oo###o###o###o#ooo###o###o###o########....",
    ".........######o###o#ooooo#o###o###o###o###o###o###o###o###o#####....",
    "..........############oooooo####################################.....",
    "..........#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "..........################ooooooooo############################......",
    "...........####o###o###o###oooooooooo##o###o###o###o###o######.......",
    "............##################oooooooo#######################........",
    "............#####o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o####.........",
    ".............##############################################..........",
    "...........########o###o###o###o###o###o###o###o###o######...........",
    "..........###############################################............",
    "........######oo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "......######o#o#o#####################################...............",
    ".....######o#o#o#o#####o###o###o###o###o###o#########................",
    "....######o#o#o#o#o#################################.................",
    "...####o#ooo#ooo#ooo#o#######o#o#o#o#o#o##########...................",
    "..####o#o#o#o#o#o#o#o#o########################......................",
    "..###o#o#o#o#o#o#o#o#o#o#o###################........................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###########...........................",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.............................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o######.................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o########..................................",
    ".####ooo#ooo#ooo#ooo#ooo#o#######....................................",
    ".###o#o#o#o#o#o#o#o#o#o########......................................",
    ".####o#o#o#o#o#o#o#o#o#######........................................",
    ".#####o#o#o#o#o#o#o#o######..........................................",
    "..###ooo#ooo#ooo#oo######............................................",
    "..####o#o#o#o#o#o#######.............................................",
    "...######o#o#o#o######...............................................",
    "....########o#######.................................................",
    ".....##############..................................................",
    ".......##########....................................................",
    "...........##........................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 34, 1, 1);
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
    const t=frame%54,wave=pulse(t,6,17,31,47);
    paint(legs);
    paint(body);
    rotate(small,26,82,.26*sin(t*PI/6.75));
    rotate(great,74,82,.29-.8*wave,R(11*wave),-R(9*wave));
    return canvas;
  };
})();
return fiddlercrab_mono;
},
function(){
const eyepatch_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const patch = { x: 8, y: 27, rows: [
    ".............................................########################......................................",
    "....................................#########################################..............................",
    "...............................###################################################.........................",
    "..........................############################################################.....................",
    "......................####################################################################.................",
    "...................##########################################################################..............",
    "...............#############################o#ooo#ooo#ooo#ooo#ooo#ooo##########################............",
    ".............########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################.........",
    "..........#####################ooooooooooooooooooooooooooooooooooooooooooooooooooo##################.......",
    ".......####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.....",
    ".....##################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############....",
    "....###############o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o############...",
    "...##############oooooooooooooooooooo########################################ooooooooooooooooo###########..",
    "..#############o#o#o#o#o#o#o#o#####################################################o#o#o#o#o#o#o##########.",
    ".###########o#ooo#ooo#ooo#o################ooo####ooo####ooo##########################ooo#ooo#ooo#########.",
    ".##########o#o#o#o#o#o##############ooo#########################ooo######################o#o#o#o#o########.",
    ".########ooooooooooo#########ooo#######################################ooo#################oooooooo#######.",
    ".########o#o#o#o######ooo#####################################################ooo############o#o#o#########",
    ".######oo#ooo#oooo###################################################################ooo#######oo##########",
    ".########o#o###############################################################################################",
    "#########oo################################################################################################",
    "###########################################################################################################",
    "###########################################################################################################",
    "#########o#################################################################################################",
    "########o#o##################################oooooooooooo##################################################",
    "#########o###############################ooooo#o#o#o#o#ooooo#o#############################################",
    "########o#o###########################ooooooooooooooooooooooooooo###############################o##########",
    "#########o###########################ooooo#ooo#ooo#ooo#ooo#ooo#ooo#############################o#o#########",
    "########o#o########################ooooooooooooooooooooooooooooooooo############################o##########",
    "#########o########################oo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#########################o#o#########",
    "##########o#######################ooooooooooooooooooooooooooooooooooooo#######################o#o##########",
    "#########o#o#####################o#ooo#ooooooooooooooooooooooooooo#ooo#o#######################o##########.",
    "##########o#####################ooooooooooooooooooooooooooooooooooooooooo#####################o#o#########.",
    "#########o#o###################o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#####################o##########.",
    "##########o####################ooooooooooooooooooooooooooooooooooooooooooo####################o#o#########.",
    ".########o#o###################ooooooooooooooooooooooooooooooooooooooo#ooo#####################o##########.",
    ".#########o##################oooooooooooooooooooooooooooooooooooooooooooooo###################o#o#########.",
    ".##########o#################o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#################o#o##########.",
    ".#########o#o################ooooooooo#oooooooooooooooooooooo#oooooooooooooo##################o###########.",
    ".##########o################oo#ooooo######ooooooooooooooooo######ooooooooo#o#################o#o#########..",
    ".#########o#o###############oooooooo##########ooooooooooooo##########oooooooo#################o##########..",
    ".##########o#o###############o#o#o##############oooooooooo#############o#o#o#################o#o#########..",
    ".###########o##############ooooooo###############oooooooo###############ooooo###############o#o##########..",
    ".##########o#o#############ooo#ooo###############oooooooo###############oo#oo################o##########...",
    ".###########o##############ooooooo###############oooooooo###############ooooo###############o#o#########...",
    "..###########o#############o#o#o#o###############oooooooo################o#o###############o#o##########...",
    "..##########o#o############oooooo#################oooooo#################oooo###############o###########...",
    "..###########o#############ooo#ooo###############oooooooo###############oo#oo##############o#o#########....",
    "..############o#############oooooo###############oooooooo###############ooooo###############o##########....",
    "..###########o#o#############o#o#o###############oooooooo################o#o###############o###########....",
    "...###########o#############oooooo###############oooooooo###############oooo##############o#o#########.....",
    "...############o#############o#ooo##############oo#o#ooooo#############ooo#o###############o##########.....",
    "...###########o#o############ooooooo###########oooo###ooooo###########ooooo###############o###########.....",
    "...############o#o#############o#o#o###########o#o#####o#o#############o#o###############o#o#########......",
    "....############o##############ooooooo#######ooooo#####oooooo#######oooooo################o##########......",
    "....###########o#o##############oo#ooo#oo##ooo#ooo######oo#ooo#o#o#ooo#oo################o###########......",
    "....############o#o##############oooooooooooooooo#######oooooooooooooooo################o#o#########.......",
    ".....############o#o#################o#o#o#o#o#o#########o#o#o#o#o#o#o#################o#o##########.......",
    ".....#############o####################oooooooooooooooooooooooooooooo###################o##########........",
    "......###########o#o###################ooo#ooo#ooo#ooo#ooo#ooo#ooo#####################o#o#########........",
    "......############o#o##################ooooooooooooooooooooooooooo####################o#o#########.........",
    "......#############o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o##########.........",
    ".......#############o##################oooooo#oooooo#oooooo#oooooo####################o##########..........",
    ".......##############o#################ooo#o###ooo#####ooo###o#ooo###################o#o#########..........",
    "........############o#o################ooooo###oooo###oooo###ooooo##################o#o#########...........",
    "........#############o#o###############o#o#o###o#o#####o#o###o#o#o#################o#o#########............",
    "........##############o#o##############ooooo###oooo###oooo###ooooo##################o##########............",
    ".........##############o#o#############ooo#o###ooo#####ooo###o#ooo#################o##########.............",
    "..........##############o#o############ooooo###oooo###oooo###ooooo################o#o#########.............",
    "..........###############o#o#####################################################o#o#########..............",
    "...........###############o#####################################################o#o#########...............",
    "............###############o###################################################o#o#########................",
    "............################o#################################################o#o#########.................",
    ".............##############o#o###############################################o#o##########.................",
    "..............##############o#o#o###########################################o#o##########..................",
    "..............#################o#o#########################################o#o##########...................",
    "...............#################o#o#######################################o#o##########....................",
    "................#################o#o#####################################o#o##########.....................",
    ".................#################o#o###################################o#o##########......................",
    "..................#################o#o#o###############################o#o##########.......................",
    "...................#################o#o#o###########################o#o#o##########........................",
    "....................###################o#o#o#####################o#o#o#o##########.........................",
    ".....................###################o#o#o#o###############o#o#o#o############..........................",
    "......................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o############...........................",
    ".......................#####################o#o#o#o#o#o#o#o#o#o#o##############............................",
    ".........................######################o#o#o#o#o#o#o#o################.............................",
    "..........................##################################################...............................",
    "...........................################################################................................",
    ".............................############################################..................................",
    "..............................##########################################...................................",
    ".................................#####################################.....................................",
    "..................................##################################.......................................",
    "....................................##############################.........................................",
    ".......................................########################............................................",
    "...........................................#################...............................................",
    "...............................................########...................................................."
  ] };

  const clasp = { x: 87, y: 26, rows: [
    "........###################......",
    "......#######################....",
    ".....#########################...",
    "....####oo#ooo#ooo#ooo#ooo#####..",
    "...###o#o#o#ooooooooooooo#o#o###.",
    "...###ooooooooooooooooooooooo###.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o####",
    "..###o#ooo##############oo#ooo###",
    "..####o#o#################o#o####",
    "..########################oooo###",
    ".#########################o#o####",
    ".##########################ooo###",
    "#####ooooooooooooo########o#o####",
    ".#########################oooo###",
    ".#########################o#o####",
    "..#########################ooo###",
    "..####o#o#################o#o####",
    "..###oooo#################oooo###",
    "..####o#o#################o#o####",
    "..###o#ooo###############o#ooo###",
    "..####o#o#o#############o#o#o####",
    "..###ooooooooooooooooooooooooo###",
    "...###o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...####ooo#ooo#ooo#ooo#ooo#oo###.",
    "....####o#o#o#o#o#o#o#o#o#o####..",
    ".....#########################...",
    "......#######################....",
    "........###################......"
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,latched=pulse(t,5,18,51,58),arc=R(35+26*latched);
    for(const [r,c]of [[8,'#'],[2,'o'],[1,'#']]){
      for(let j=0;j<=arc*2;j++){
        const a=PI+j*.0275;
        disk(60+54*cos(a),48+sin(a)*(25+16*latched),r,c);
      }
    }
    paint(patch);
    paint(clasp,R(9*(1-latched)),-R(20*(1-latched)));
    for(const [x,start]of [[49,19],[72,26],[49,33],[72,40]]){
      if(t>=start&&t<start+7){
        disk(x,73,4,'o');
        glint(x+1,72,6);
      }
    }
    return canvas;
  };
})();
return eyepatch_mono;
},
function(){
const anmitsu_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const dessert = { x: -3, y: 11, rows: [
    "..............................................................................#..................................................",
    ".......................................................................###############...........................................",
    "....................................................................#####################........................................",
    ".................................................................#############o#############.....................................",
    "...............................................................########o#o#o#o#o#o#o#o########...................................",
    "..............................................................######o#o#o#o#o#o#o#o#o#o#o######..................................",
    "............................................................#######o#ooo#ooooooo#o#o#o#o#o#######................................",
    "...........................................................#####o#o#ooooooooooooo#o#o#o#o#o#o#####...............................",
    "..........................................................#####ooo#ooooooooooooooo#ooo#o#o#o#o#####..............................",
    ".........................................................###o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####.............................",
    "........................................................###o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#####............................",
    ".......................................................###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........................",
    "......................................................###o#ooooooo#ooo#ooo#ooooooo#ooo#ooo#o#o#o#o#o###..........................",
    ".....................................................###o#o#ooooo#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.........................",
    "....................................#...............###o#ooooooo#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#####........................",
    ".............................###############........##o#o#ooooo#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####........................",
    "...........................###################.....##o#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.......................",
    "........................#########################.####o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......................",
    ".......................##########o###o###o###########ooo#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###.###..................",
    ".....................###############################o#o#ooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "...................######o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########................",
    "................####################################o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "...............####o#####o###o###o#####o#####o####oo#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########..................",
    "..............####################################o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..................",
    ".............##o#ooo#o#o#o###o###o#o#ooo#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############................",
    ".............###o###################o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################..............",
    "............###o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooooo######.............",
    ".............#############o###################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo#o######............",
    ".............##o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooooooooooooooo####...........",
    ".............#####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooo#o#o####..........",
    "............#######o###o###o#o#o#o#####o###o###o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooooooooooooooo###..........",
    "............######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooo#o#####.........",
    "............###o#o#o#ooo#o#o#o###o###o#o#ooo#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###oooooooooooooooooooooo###.........",
    "...........#########o###################o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooo#o####........",
    "...........########o#o#o#o#o#o#ooo#o###o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooooooooooooooooooooo###........",
    "...........###################o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooo#o####........",
    "...........####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooooooooooo###........",
    "...........#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooo#o####........",
    "...........########o#######################o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########ooooooooooooooooooooooooo###.......",
    "..........########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############ooooooooooooooooooo#o####........",
    ".........######o#o###ooooooooooo#######o###########o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o###o#o####oooooooooooooooooooo###........",
    "........########o###o#o#o#o#o#######ooo#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o############oooooooooooooo#o#o####........",
    ".......###oo###o###oooooooooo####ooooooooooooo#####o#o#o#ooo#o###########ooo#oo##o#o#o#o###o#o#o####oooooooooooooooooo####.......",
    "......###ooo########o#o#o#o####oooooooooooooo#o#####o#o#o#o#################o#o###o#ooo#o#o#o#######ooooooooooo#o#o#o######......",
    ".....###oooo######ooooooooo###ooooooooooooooooooo####o#o#o#####ooooooooo#####o##oo#ooooooo#ooo#o#o###oooooooooooooooo##oo###.....",
    "....###oooo#######o#o#o#o#o##oooooooooooooooooo#o#####o#o####oooooooooo#o#######o#ooooooo#o#o#o######oooooooo#o#o#o####ooo###....",
    "...####ooo#######ooooooooo##oooooooooooooooooooooo###o#o###ooooooooooooooooo###o#o#ooooo#o#o#o#o#o#o##oooooooooooooo###ooo####...",
    "...###ooo#######o#######o##oooooooooooooooooooooo#o###o###ooooooooooooooo#o#o###o#o#ooo#o#o#o#o#######o#o#o#o#o#o#o#####ooo###...",
    "..###oooo##o###oooooooo####oooooooooooooooooooooooo######oooooooooooooooooooo##ooo#ooo#ooo#ooo#o#o#o##oooooooooooo######oooo###..",
    "..###ooo########o#o#o#o#o##oooooooooooooooooooooo#o#####ooooooooooooooooooo#o###o#o#o#o#o#o#o#o#######o#o#o#o#o##########ooo###..",
    "..###ooo########ooooooooo##ooooooooooooooooooooooooo###ooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooo###########ooo###..",
    "..###ooo########o#o#o#o#o#ooooooooooooooooooooooo#o####oooooooooooooooooooooo#####o#o#o#o#o#o#####################o######ooo###..",
    ".###ooo##o#o#o##ooooooooo##ooooooooooooooooooooooooo###oooooooooooooooooooooo##o#o#ooo#ooo#ooo#o#o#o###########oooo##o#o##ooo###.",
    ".####ooo########o#o#o#o###ooooooooooooooooooooooo#o#o##oooooooooooooooooooooo#######o#o#o#o###########o#o#o#o#o#o########ooo####.",
    "#####oo######o###oooooooo##ooooooooooooooooooooooooo##ooooooooooooooooooooooo##o#o#o#o#o#o#o#o#ooo#o##ooooooo#oooo###o###o#o#####",
    "#####o##o#########o#o#o#o##oooooooooooooooooooooo#o####oooooooooooooooooooooo##################oo#####o#o#o#o#o#o########o#######",
    ".######ooo#o#o###oooooooo##ooooooooooooooooooooooooo##oooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o###oooooooo#oooo###o##ooo#####.",
    ".#######ooo#######o#o#o#o###ooooooooooooooooooo#o#o####oooooooooooooooooooooo#o###############o#####o#o#o#o#o#o#o######ooo######.",
    "..######oooo#o##############ooooooooooooooooooooooo####oooooooooooooooooooooooo####o#o#o#o#o#o#o######################oooo######.",
    "..#######oooo###############o#ooooooooooooooo#o#o#o#####ooooooooooooooooooo#o#o######################################oooo######..",
    "..########oooo#o#############ooooooooooooooooooooo#####ooooooooooooooooooooooooo#####o#o#o#o#o#############o#o#o#o##oooo#######..",
    "...###o####ooooo##############o#o#o#ooo#o#o#o#o#o#######o#ooooooooooooooo#o#o#o####################################oooo###o###...",
    "...####o#####oooo####o###o####ooooooooooooooooooo####o##ooooooooooooooooooooooo##################o###o###o###o###ooooo###o####...",
    "....####o#####ooooo#############o#o#o#o#o#o#o#o###########o#ooooooooooo#o#o#o##################################oooooo###o#####...",
    "....#####o#####oooooo##o#o#o#####ooooooooooooo#####o#o###ooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo####o#o###....",
    ".....#####o######oooooo#############o#o#o#o###############o#o#o#o#o#o#o#o#o#o##############################ooooooo####o######....",
    ".....####o#o#######ooooooo###o#########o#########o###o#####ooooooooooooooooo#####o###o###o###o###o###o##oooooooo#####o#o####.....",
    "......####o#o#o######oooooooo#################################o#o#o#o#o#o############################ooooooooo####o#o#o#####.....",
    "......#####o#o#o#######oooooooooo##o#o###o#o#o#o#o#o#o#o#o#####ooooooooo#####o#o#o#o#o#o#o#o#o####oooooooooo#####o#o#o#o###......",
    ".......#######o###########ooooooooooo########################################################oooooooooooo#####o###o###o####......",
    ".......####o#o#o#############ooooooooooooo#######o###o###o###o###########o###o###o######oooooooooooooo#########ooo#o#o#####......",
    "........####o#o#o####ooo#########ooooooooooooooooo###############################ooooooooooooooooo############ooooo#o#####.......",
    ".........####o#o#o####oooo###########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#####ooooo#o#o###........",
    ".........#####o###o####oooo###o###########ooooooooooooooooooooooooooooooooooooooooooooooo#############o#####oooo##o######........",
    "..........#####o#o#o####oooo#o#o#o################ooooooooooooooooooooooooooooooo##############ooo#o#o#####ooooo#o#o####.........",
    "...........###o#o#o#o####oooo#o#o#o###oo####################################################ooooo#o#o#####ooooo#o#o#####.........",
    "...........####o#o#o#o#####ooo#o#o#####ooooooo######################################oooo####oooo#o#o#####ooo#o#o#o#o###..........",
    "............######o###o#####oooo##o#####ooo#o#o#o###ooooo#################o###ooooo#o#o#####ooo###o####oooo###o###o####..........",
    ".............####o#o#o#o#####ooooo#o####ooooooooo###oooooooooo###oooooooooo###ooooooooo###oooooo#o####oooo#o#o#o#o####...........",
    ".............#####o#o#o#o#####ooooo#o###ooooo#ooo###ooooo#ooo#####ooo#ooo#o###ooooooo#o###ooooo#o####oooo#o#o#o#o####............",
    "..............#####o#o#o#o#####ooooo#o###oooooooo####ooooooooo###ooooooooo####oooooooo###ooooooo####oooo#o#o#o#o#####............",
    "...............#######o###o#####oooo######ooooo#o#####ooo#o#o#####ooo#o#o#####ooo#o#o####oooo#o####oooo###o###o#####.............",
    "................#####o#o#o#o#####ooooo####oooooooo###ooooooooo###ooooooooo###oooooooo###ooooooo###oooo#o#o#o#o#o###..............",
    ".................###o#o#o#o#o#####oooooo###oooooo#####ooooooo#####ooo#ooo####oooo#oo###oooooo###ooooo#o#o#o#o#o####..............",
    "..................###o#o#o#o#o#####ooooo###oooooooo###oooooooo###oooooooo###oooooooo###oooooo##ooooo#o#o#o#o#o####...............",
    "...................###o#######o######oooo###ooooo#o###ooooo#o#####ooo#o#o###ooooo#o###ooooo###ooooo#######o######................",
    "....................###o#o###o#o#####oooo####oooooo###oooooooo###oooooooo###oooooo####oooo###ooooo#o###o#o#o####.................",
    ".....................###o#o###o#o#####oooo####ooooo###ooooooo#####ooo#ooo###ooooo####oooo###ooooo###o#o#o#o####..................",
    "......................###o#o#####o#####ooo####oooooo###ooooooo###ooooooo###oooooo###ooooo##ooooo###o#o#o#o#####..................",
    ".......................#######o###o###o#o#o###o#ooo#####ooo#o#####ooo#o#####ooo#o###ooo#o###o#####o###o#######...................",
    "........................#####o#o#####o#ooooo###ooooo###ooooooo###ooooooo###ooooo###ooooooooo##oo#o#o#o#o#####....................",
    ".........................#####o#o#o###ooo#oo###oo#oo###oooooo#####ooo#oo###ooooo###oooooo###o#o#o#o#o#o#####.....................",
    "..........................#####o#o#o#o##ooooo#ooooooo###oooooo###oooooo###ooooooo#ooooo###oooooo#o#o#o#####......................",
    "...........................#######o###o#####o#o#o#o#o###o#ooo#####ooo#o###ooo#o#o#o#####o#o#o#o###o#######.......................",
    "............................#####o#o#o#oooo####ooooooo#ooooooo###ooooooo#oooooooo####ooooooooooo#o#o#####........................",
    ".............................#######o#ooo#ooo#####ooo#ooo#ooo#####ooo#ooo#ooo#####ooo#ooo#ooo#o#o#o#####.........................",
    "...............................######o#ooooooooooo######oooooo###oooooo#######oooooooooooooooooo#o#####..........................",
    "................................######o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#######...........................",
    "..................................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.............................",
    "...................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    ".....................................#######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########...............................",
    ".....................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................................",
    "....................................##############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######...................................",
    "...................................#####ooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....................................",
    "..................................###o#ooooooooo###########ooo#ooo#ooo#ooo#ooo#o#########o###....................................",
    ".................................###o#o#oooooooooooo##############o#o#o###############o#o#o###...................................",
    "..................................###o#o#o#o#ooooooooooo###########################o#o#o#o###....................................",
    "...................................#####o#o#o#o#o#o#o#ooooooo################oo#o#o#o#o#####.....................................",
    "....................................#######o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#######......................................",
    ".....................................###########o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###########.......................................",
    "........................................#######################o#######################..........................................",
    "...........................................#########################################.............................................",
    ".................................................#############################...................................................",
    "...............................................................#................................................................."
  ] };

  const syrup = { x: 23, y: 48, rows: [
    "...........................................######......",
    ".........................................##########....",
    "..........#######......................#############...",
    "........############.................################..",
    "......###############...............##################.",
    ".....##################............####################",
    "....####################..........#####################",
    "...#########oooo#########........###########ooo########",
    "..######oooo####oooo######......############o#########.",
    ".#####oo###################.....###########oo#########.",
    "############################...#########o#o###########.",
    "############################..#########oooo###########.",
    "#############################.########o#o############..",
    ".####################################o#oo############..",
    ".###################################o#o#############...",
    ".####################################oo########...#....",
    ".############################################..........",
    "..##########################################...........",
    "..########......############################...........",
    "...####...........#########################............",
    "....#..............#######################.............",
    "....................#####################..............",
    ".....................####################..............",
    "......................##################...............",
    ".......................################................",
    "........................##############.................",
    ".........................############..................",
    "..........................##########...................",
    "...........................########....................",
    ".............................####......................"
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

  const { round:R, floor, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,coat=pulse(t,9,26,48,61);
    paint(dessert);
    if(coat>0)stretch(syrup,25,58,coat,1);
    if(t<32){
      const x=27+R(coat*44),y=R(min(1,t/10)**2*58),top=4+max(0,t-23)*7;
      stroke(x,top,x,y,5);
      stroke(x-2,top,x-2,y,0,'o');
      disk(x,y,6);
    }
    if(t>25&&t<53){
      const y=min(83,69+floor(1.15*(t-26)));
      stroke(54,69,54,y,3);
      disk(54,y,5);
      disk(52,y-1,1,'o');
    }
    return canvas;
  };
})();
return anmitsu_mono;
},
function(){
const windsurf_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 176;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sail = { x: 8, y: -3, rows: [
    "........................................................#.#####...................................",
    "....................................................############..................................",
    "...................................................##############.................................",
    "..................................................################................................",
    ".................................................###o#####o###o###................................",
    "................................................#########o#o#######...............................",
    "................................................########ooo#o######...............................",
    "...............................................#########oo#o###o####..............................",
    "...............................................###o#####o#o#o#######..............................",
    "..............................................##########oo#o########..............................",
    ".............................................###########ooo#o###o####.............................",
    ".............................................###########oo#o###o#####.............................",
    "............................................############o#o#o###o#####............................",
    "............................................#########o##oo#o#####o####............................",
    "...........................................#########o###ooo#o###o#o###............................",
    "..........................................#############ooo#o###o#######...........................",
    "..........................................########o#o##oo#o###o#o#o####...........................",
    ".........................................########ooo###o#o#o#####o######..........................",
    "........................................########oooo###oooo###o#o#o#####..........................",
    "........................................########ooo####o#o#o###o###o####..........................",
    ".......................................########ooo##o##oo#o###o#o#o#o####.........................",
    ".......................................########ooo#oo##o#o#o#####o###o###.........................",
    "......................................########ooo#ooo##oooo###o#o#o#o####.........................",
    ".....................................########oooo##o###o#o#o###o###o######........................",
    ".....................................#######oooo#oooo##oo#o###o#o#o#o#o###........................",
    "....................................########ooo##o#oo##o#o#o#####o###o#####.......................",
    "....................................#######oooo#ooooo##oooo###o#o#o#o#o####.......................",
    "...................................########ooo#o#o#o###o#o#o###o###o###o###.......................",
    "..................................########ooo##oooooo##oo#o###o#o#o#o#o#####......................",
    "..................................#######oooo##ooo#oo##o#o#o#####o###o######......................",
    ".................................########ooo##ooooooo##oooo###o#o#o#o#o#o####.....................",
    ".................................#######oooo#o#o#o#o###o#o#o###o###o###o#####.....................",
    "................................########ooo#ooooooooo##oo#o###o#o#o#o#o#o####.....................",
    "................................#######ooo##oo#ooo#oo##o#o#o#####o###o###o####....................",
    "...............................#######oooo#oooooooooo#o#ooo###o#o#o#o#o#o#o###....................",
    "..............................########ooo##o#o#o#o#o##oo#o#####o###o###o#######...................",
    "..............................#######oooo#oooooooooo##o#o#o###o#o#o#o#o#o#o####...................",
    ".............................#######oooo#o#ooo#ooo#o##oo#o###o###o###o###o#####...................",
    ".............................#######ooo##ooooooooooo##o#ooo###o#o#o#o#o#o#o#####..................",
    "............................#######ooo###o#o#o#o#o#o##oo#o#####o###o###o###o####..................",
    "...........................########ooo##oooooooooooo##o#o#o###o#o#o#o#o#o#o#o###..................",
    "...........................#######ooo##ooo#ooo#ooo#o##oo#o###o###o###o###o##########..............",
    "..........................#######oooo#ooooooooooo#####o#ooo###o#o#o#o#o#o#o#o########.............",
    "..........................#######ooo###o#o#o##########oo#o#####o###o###o##############............",
    ".........................#######ooo##oooo#######o#o###o#o#o###o#o#o#o#########oooooo##............",
    ".........................#######ooo##########o###o####oo#o###o##########oo#ooo#ooo#o##............",
    "........................#######oooo#####o#o#o#o#o#o###o#ooo#######oooooooooooooooooo###...........",
    ".......................#######oooo#o###o###o###o###o##oo#o###ooo#ooo#ooo#oooooooooooo##...........",
    "......................########ooo#o#o#o#o#o#o#########o#o#o##ooooooooooooooooooooooooo#...........",
    "......................#######ooooo###o###########o#o##oo#o###o#oooooooooooooooooooooo##...........",
    ".....................#######ooooo#o#########oooooooo##o#ooo##oooooooooooooooooooooooo###..........",
    ".....................#######oooo######oo#ooo#ooo#ooo##oo#o###ooooooooooooooooooooooo####..........",
    "....................#######oooo#oooooooooooooooooooo#oo#o#o##ooooooooooooooooooooooooo##..........",
    "....................#######ooo##oo#ooo#ooo#ooooooooo#o#o#o###ooooooooooooo#ooo#ooo#ooo##..........",
    "...................#######ooo##ooooooooooooooooooooo#oo#ooo##ooooooooooooooooooooooooo###.........",
    "..................#######oooo##o#oooooooooooooooooo##o#o#o##oooo#ooooooo#ooo#ooo#ooo#o###.........",
    "..................#######ooo#oooooooooooooooooooooo##oo#o###oooooooooooooooooooooooooo###.........",
    ".................#######oooooooooooooooooooooooooo###o#o#o##oo#ooooooo#ooo#ooo#ooo#ooo###.........",
    ".................#######ooooooooooooooooooooooooooo##oo#oo##ooooooooooooooooooooooooooo##.........",
    "................#######ooooooooooooooooooooo#ooo#oo##o#o#o###ooooooo#ooo#ooo#oo###oo#oo###........",
    "...............#######ooooooooooooooooooooooooooooo##oo#o###ooooooooooooooo#########ooo###........",
    "...............######ooooooooo#ooooooooooo#ooo#ooo###o#o#o##oooooo#ooo#########o#o##oo#o##........",
    "..............#######oooo#ooooooooooooooooooooooooo##oo#oo##oooooo##########ooo#ooo##ooo##........",
    "..............######oooo##oo#ooooooooooo#ooo#ooo#oo##o#o#o##oo#########o#o#o#o#o#o###ooo###.......",
    ".............#######ooo##oooooooooooooooooooooooooo##oo#o#########ooo#ooo#ooo#o#####oooo###.......",
    ".............######ooo###o#ooooooooooo#ooo#ooo#ooo#############o#o#o#o#o#o#########ooo#oo##.......",
    "............#######oooo#ooooooooooooooooooooooooo#########o#ooo#ooo#ooo########oooooooooo##.......",
    "...........#######ooo##o#ooooooooooo#ooo#ooo#########o#o#o#o#o#o#o#########o#ooo#ooo#ooo###.......",
    "...........######oooo##ooooooooooooooooo##########ooo#ooo#ooo##########oooooooooooooooooo###......",
    "..........#######ooo###ooooooooooo#o#########o#o#o#o#o#o#o#########ooo#ooo#ooo#ooo#ooo#oo###......",
    "..........######ooo###oooooooooo########ooo#ooo#ooo#oo########oooooooooooooooooooooooooooo##......",
    ".........#######ooo##ooooooo#########o#o#o#o#o#o#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.....",
    "........#######oooo#ooooo#######o#ooo#ooo#ooo#########o#o###oooooooooooooooooooooooooooooo###.....",
    ".......#######oooo##ooo######o#o#o#o#o#o#########o##oo#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.....",
    ".......######oooo##oooo##oo#ooo#ooo##########ooooo##ooo#o##oooooooooooooooooooooooooooooooo###....",
    "......#######ooo###ooo###o#o#o#o#########ooo#ooo#o##oo#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###....",
    "......######oooo##ooooo###oo########oooooooooooooo##o#o#o##oooooooooooooooooooooooooooooooo####...",
    ".....#######ooo##oooooo#########oo#ooo#ooo#ooo#ooo##oo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    ".....######oooo##oooooooo###oooooooooooooooooooooo##ooo#o##oooooooooooooooooooooooooooooooo####...",
    "....######oooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo##oo#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo########..",
    "...#######ooo##ooooooooooooooooooooooooooooooooooo##o#o#o##oooooooooooooooooooooooooooo#####o###..",
    "...########o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooo##oo#o###ooo#ooo#ooo#ooo#ooo#ooo#oo####o#######.",
    "..########o#o#o#o####ooooooooooooooooooooooooooooo##ooo#o##oooooooooooooooooooooooo#######o#o####.",
    "..#########o###o#########ooo#ooo#ooo#ooo#ooooooooo##oo#o###o#ooo#ooo#ooo#ooo#ooo###########o#####.",
    ".#######o#o#o#o#######o####ooooooooooooooooooooooo##o#o#o##ooooooooooooooooooo##########o#o#o#####",
    "#########o###o###########o#####ooo#ooo#ooooooooooo##oo#o###ooo#ooo#ooo#ooo#o#########o###o###o####",
    "######o#o#o#o#o#o#o##############ooooooooooooooooo##ooo#o##ooooooooooooooo##########o#o#o#o######.",
    ".######o###o###o###o#################ooo#ooo#ooo#o##oo#o###o#ooo#ooo#ooo###########o###o########..",
    "..########o#o#o#o#o#o#o#########o#o####ooooooooooo#oo#o#o##ooooooooooo##########o#o#o#o########...",
    "...##########o###o###o###o#################ooo#ooo#o#o#o###ooo#ooo###########o###o###o########....",
    ".....###########o#o#o#o#o#o#o#########o######ooooo#oooo#o##oooooo###########o#o#o#o########.......",
    ".......############o###o###o###o#################o#o#o#o###o#oo############o###o##########........",
    "...........#########o#o#o#o#o#o#o###########o######oo#o#o##oo###########o#o#o#o########...........",
    ".............############o###o###o###########o#####o#o#o#############o###o###########.............",
    "................##########o#o#o#o#o#o#o#########o##oooo###########o#o#o#o#o########...............",
    "...................############o###o###o###########o#o#o###########o###o#########.................",
    ".....................###########o#o#o#o#o#o#o######oo#o#######o#o#o#o#o########...................",
    "........................#############o###o###o#####o#o#o#####o###o##########......................",
    "...........................###########o#o#o#o#o#o###ooo###o#o#o#o##########.......................",
    "..............................#############o###o###o#o#o###o###o########..........................",
    "................................##########o#o#o#o###o#o###o#o#########............................",
    "....................................#########o#####o#o#o############..............................",
    "......................................##########o###ooo##########.................................",
    ".........................................##########o#o#o########..................................",
    "............................................########o#o######.....................................",
    "..............................................#######o#####.......................................",
    ".................................................########.........................................",
    "...................................................#####..........................................",
    ".....................................................#............................................"
  ] };

  const board = { x: 0, y: 82, rows: [
    "..........................................................................................................................#...",
    ".........................................................................................................................###..",
    "........................................................................................................................#####.",
    "...............................#######.................................................................................#######",
    ".............................###########..............................................................................########",
    "...........................##############............................................................................####o####",
    "..........................#####o#o#o#o####..........................................................................#####o####",
    ".........................#####o#o#o#o#o####........................................................................####oo####.",
    "........................#####o#o#o#o#o#o####.....................................................................######o#o###.",
    ".......................#####ooo#ooo#ooo#o####..................................................................######oooo####.",
    "......................#####o#o#o#o#o#o#o#o####..............................................................#########o#o#####.",
    ".....................#####o#o#o#######o#o#o###...........................................................#########ooo#ooo###..",
    "....................#####o#o#o#########o#o#o###.......................................................###########o#o#o#o####..",
    "....................####ooo#############ooo####.................................................##############oooooooooo###...",
    "...####################o#o#o#############o#o###############################################################o#o#o#oooooo####...",
    "..######################################################################################################o#ooo#ooooooooo###....",
    ".##################################################################################################o#o#o#o#ooooooooooo####....",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o####......",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#o####.......",
    ".####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o####........",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####o#o#o####..........",
    ".#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo##########oo######...........",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###############o######............",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooo#################################################oooo######.............",
    "..###o#o#o#o#o#o###################################################################################o#o#o########..............",
    "..####ooo#ooo#oo##############################################################################ooo#ooo#o#######................",
    "..#####o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########....................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############......................",
    "...###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##############........................",
    "....#################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################...........................",
    ".....##########################################################################################...............................",
    "......#####################################################################################...................................",
    "......................################################################################........................................",
    ".....................................................########################................................................."
  ] };

  const spray = { x: -6, y: 93, rows: [
    "......######........######......................",
    ".....#########....###########...................",
    "....############.#############..................",
    "...#####oo######################................",
    "..####ooooooo######oooooooo######...............",
    ".####ooo#ooo#oo###oo#ooo#ooo######..............",
    ".###ooooooooooooooooooooooooooo####.............",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo#o####............",
    "####ooooooooooooooooooooooooooooo####...........",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..........",
    "####ooooooooooooooooooooooooooooooo####.........",
    "####oo#ooo#ooo#ooo#ooo##oo#ooo#ooo#o####........",
    "####ooooooooooooooooo#o#o#ooooooooooo####.......",
    "#####ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o####......",
    ".###ooooo#o#ooooooooooooooo#ooooooooooo####.....",
    ".####o#ooo#ooo###o##oo#ooo#ooo##oo#ooo#o####....",
    ".####oooooooooooo#ooooooooooooo#ooooooooo####...",
    "..###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    "...########ooooooooooooooooooooooooooooooo####..",
    "....###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".....##############ooooooooooooooooooooooooo####",
    "........###############o#ooo#ooo#ooo#ooo#o#####.",
    ".............################oooooooo#########..",
    "................#############################...",
    "....................########################....",
    ".........................###############........"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,a=t*PI/24,gust=pulse(t,4,17,27,42),y=R(2*sin(a*2));
    rotate(sail,61,98,.23*gust-.07,0,y);
    paint(board,0,y);
    const age=t%12;
    paint(spray,-R(age*1.03),y-R(2*gust));
    if(age<10){
      const x=9-2*age,v=94-R(.46*age*(10-age));
      disk(x,v,4);
      disk(x,v-1,2,'o');
    }
    return canvas;
  };
})();
return windsurf_mono;
},
function(){
const wisteria_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 173;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stem = { x: -3, y: -9, rows: [
    "..............................................###........................................................................................",
    ".............................................#######...........................................####......................................",
    "............................................#########.....................................##########.....................................",
    "...........................................############.................................#############....................................",
    "...........................................###oo#o######..............................################...................................",
    "..........................................####o###o######............................#######o#o#o#o###..................##...............",
    "..........................................###oo####o#o####..........................#####ooooooo#o#####..............########............",
    ".........................................#####o###o#o#o####........................#####o#o#o#o###o####...........############...........",
    ".........................................###ooo####o#o#o####......................####ooo#ooooo####o###.........########oo#####..........",
    ".......................###########.......###o#o#o#####oo#####....................#####o#o###ooo###o####......#########o#o#o####..........",
    "......................################..####ooooo##o#ooo#o####...................###oo#ooo#ooo###o#o###...#########o#o#o#o#####..........",
    ".....................#######################o#o#oo##ooo#o#o###..................####o#o#o###o###o#o#############o#o#o#o#o########........",
    "....................########################oooooo###o#o#o#####................####oooo#ooo####o#o#o#########o#ooo#ooo#o##########.......",
    "....................######o###o###o#############oo##o#o##oo####................#####o#o###o###o###o#######o#o#o#o#o#o#o####oo#######.....",
    "....................###ooo#o#o#o#ooo#o#####oooo####ooo#ooo#o####...............###oo#ooo#oo#oooooooo#####o#o#o#o#o#o#o######oooo#####....",
    "....................####o###o#o#o#o#o#o#####o#o#o##o##ooo#o#####...............###o#o#o###o###o#o#o#####o#o#o#o#o#o#o###o###o#o#o#####...",
    "....................###ooo#####o#ooo#o#o###oooooooo##o#o#o#o####...............###ooo#ooo####o#o#o#o###o#######ooo#o###o#o#oooooooo####..",
    "....................####o#o#######o###o#####o###o#o###o###o#####...............###o#o#o#ooooooooooo###o###############o###oo####o#o####..",
    "....................####oooooo###ooo#ooo###oooo###oo##oo#ooo####...............###oooo#oo##o#o#o#o#####################o#oo#ooo###oo####.",
    ".....................###o#o#ooo###o#o#o#o###o#o#o####oo#ooo#o###..............####o#o##o##o#o#o#o#o###########o#o#####o#ooo#ooo#o###o####",
    ".................########ooooooo##oo#ooo####ooooooooo##o#o#o####..........#########ooo#####o#o#o#o#######oo####ooo###o#ooo##o#ooooooo####",
    ".............#############o#o#o#o#o###o#####o#o#o#o#o###o#o#####......##############ooooooooooo#######o##oo#o###o#####o###oo#o####o#o####",
    "...........##############oooo#########oo#o###oo##oooo##ooo#o####..#############o###ooo###o#o#o#o#####o###ooooo##oo###o#o#oo##ooo####o####",
    ".........#####################o#o#oo##o#o#o###o#o####o#oo#o###############o#o#o#o###o###o#o#o#o#####o#o##oo#o#o#####o#o#ooo##o##o#o#o####",
    "........#######o#o#o#o#o##ooooooooooo#o##oo###oooooo##o##o#o###########ooo#ooo#oo######o#o#o#######o#o##o#ooooo######o#ooo#ooo##ooooo####",
    "......########oo##o###o#####o#o#o#o###o###oo####o#o#oo####o#######o#o#o#o#o#o#o#o#################o###oo####o#o#######oo##ooo#o#####o###.",
    ".....######o#o#ooo#ooo#o####oo#####ooooo###o####ooooooo##o#####o#o#o#o#o#o#o#o#o#o#################o#oo##oo#oooo#####o#o#ooo##oooo######.",
    "....######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o##oo#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o###############o#ooo##oo###o#o#####o#ooo###o#o#o#####.",
    "...####o#o#o#o#ooo#o#o#o#o###oooooooooooo##o#o#####oooo##o##oo#ooo#ooo#ooo#ooo#ooo##########..###o#ooo###ooooo#oo######ooo#o###ooooo###..",
    "...###o#######o##oo##oo##oo###o#o#o#######oo##########o#####o#o#o#o#o#o#o#o#o############....#####oo##o#o#o#o#o#o######o##o####oo#o####..",
    "...####o#########ooo#ooo#ooo####ooo#ooooooooo##############o#o#o#o#o#o#o#o###########........####o#o#o#o####oooooo#######o#o####oo####...",
    "....####o##ooo####o###o#o#o#o#####o#o#o#o#o#oo############o#o#o#o#o#o#############...........###o#o#ooo###o###o#o###ooo###o#o###o####....",
    "....####ooooooooo#o###o####o#o#####ooooooooooo#####ooo###o#ooo#ooo############...............####o#ooo#o##oo##oooo###ooo#####o#oo####....",
    ".....#####o#o#o###oooo#o###o############o#o#######o#o#o#o#o#o#############...................#####ooo#o###o#o###o#####ooo#####o#####.....",
    "......###oooooo##oooo##ooooo#####################o#o#o#o#o############.......................####ooo#o#oooooooo#oo#####oooo########......",
    "......####o#o###o#o###o#o##ooooo################o#o#o#############...........................#####o#o#ooo###o#o#o###o###o#o#o#####.......",
    ".......####oo#oooo##oooo##ooooo####ooo#ooo#ooo#ooo############................................###o#o#ooo##o##oooo####o####ooo####........",
    "........######o#o###o#o###o#o#o###o#o#o#o#o#o#############....................................####o##oo###o###o#o#####o#####o###.........",
    ".......######oooo#oooo#ooooooo###o#o#o#o##############........................................#####ooo#o##oooo#####o#o#o####o###.........",
    "....############o#o#o#o#o#o#####o#o#o#############.............................................###ooo#o###o#o#o#####o#o#o###o###.........",
    "...########o#####ooooooooo#####oo############..................................................####o#o#o##ooooo########o#o#o####.........",
    "..######o#o#o############################.......................................................######o###o#o#o################..........",
    ".####o#o#o#o#o#o#####################............................................................####o#o###ooo################...........",
    ".###o#o#o#o#o#o#o#o##############.................................................................####o#####o####..##########............",
    ".###oo#ooo#ooo#ooo###########.....................................................................#####o##ooo###.........................",
    "####o#o#o#o#o#o###########.........................................................................#######o####..........................",
    ".####o#o#o#o##########..............................................................................#####oo####..........................",
    ".###o#o#o##########..................................................................................#########...........................",
    ".######o########......................................................................................#######............................",
    "..###########...........................................................................................####.............................",
    "...########..............................................................................................##..............................",
    "......##................................................................................................................................."
  ] };

  const left = { x: -1, y: 26, rows: [
    "........................#........................",
    ".......##..............###.......................",
    ".....#######..........#####......................",
    "....#########.........#####......................",
    "...###o#o#####........#####......................",
    "..###ooo#ooo######....#####............#####.....",
    ".###o#o#o#o#o########.#####..#####...########....",
    ".##ooooooo#ooo#############.############oo####...",
    "####o#ooooo#o#o#o#o###################o#o#o####..",
    "##oo#ooooooo#ooo#ooo#########ooo#ooo#ooo#ooo####.",
    "##o#o#o#ooo#o#o#o#o#o#######o#o#o#o#o#o#ooooo###.",
    "###oooooooooo######oo##########ooo#ooo#ooooooo##.",
    "##o#o#o#oooo####o#########o#o##oo#o#o#ooooo#o####",
    "###o#oooooo##ooooooo###ooooooo##oooo#ooooooo#oo##",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o##oooo#ooo#o#o#o##",
    ".###oo#ooo##oo#ooo#ooo#ooo#ooo#o#oooooo#oo#ooo###",
    "..##o#o#oo##o#o#ooo#o#o#o#ooooo##oooooo#o#o#o#o##",
    "..###ooooo#ooooooooooooooooooooo##oooooo#ooo#oo##",
    "...###o#o###o#o#ooooo#o#ooooo#o###o#o#o###o#o#o##",
    "..#####ooo#ooo#ooooooo#ooooooo#o###ooooo#o#ooo###",
    "..####o#o###o#o#ooooooooooo#o#o###o#ooo###o#o####",
    "..####oo#o##oooooooooooo#ooooooo##oo#ooo#ooo#o###",
    "..##o###o#o###o#o#o#o#oo##o#o#o#####o#o#o#o#o###.",
    "..###o#ooo#o#o#ooooooooo#o#ooo#o#####o#ooo#oo###.",
    "..##o###o#####o#o#o#ooo###o#o#o###o###o#o#o####..",
    "..###oo#########oooooooo#ooooooo###o#####oo####..",
    "..####o#o#oooo####o#o#o###o#o#o#####ooo#####o##..",
    "...####oooooo##o###ooo#ooo#ooo##oo###o#o###o####.",
    "...###o#ooo#o#o#####o#o#o#o#o###o#o##o##o#o#o###.",
    "....##oo#ooo#ooo#oo##ooooooooo#ooooo###o#ooo####.",
    "....####o#o###o###o###o#o#o#o#ooooo###o#o#o#o##..",
    "....###o#o###o#o#o#oo###oo####oooo#o##o##o#o###..",
    "...#####o#o#o#o###o#ooo######oooo#o##oo#o#o####..",
    "...######ooo#ooo##oo#ooo###o#ooo#ooo#ooo#ooo###..",
    "...###o#o#o#o#o#####o#o#o#oo##o#o#o###o#o#o###...",
    "...######o#o########ooooooo#oo#ooo###o#o#o####...",
    "...###o#############o#o#ooo#o#o#o#####o#o#####...",
    "....###o#oooo##o#oo##ooooo#o#ooo#o##o#########...",
    "....####o#o###o#o#o###o#o###o#o#o##oo#o###o###...",
    ".....####ooo#o#o#o#o###ooooooo#o##ooo##o#o####...",
    "......##o#o###o#ooooo#o#o#o#o#o##oooo#o#o#o###...",
    "......###o#o#oooooooo##o#ooo#o##ooooo##o#o####...",
    "......####o###o#o#oooo##o#o#o###o#o#o###o#o###...",
    "......###o#o#o#o#ooooo##oo#######o#o#o#o#o###....",
    ".....#####o###o#ooo#ooo#####o#o###o#o#o#o####....",
    ".....######o##oo#ooooooo#ooo#oo####o#o#o#o##.....",
    ".....###o#######o#o#o#o###o#o###o#####o#o##......",
    ".....####ooooo###o#o#ooo#o#o#o###o#o########.....",
    ".....###o#o#ooo###o#o#o###o#o###o#ooo#######.....",
    ".....####oooooo#o##o#ooooooo######oooo#o####.....",
    "......######o#o#o#####o#o#o#o#o####o####o###.....",
    ".......##o#ooo#o###o###o#o#o###o#o###o#o#o##.....",
    ".......###o#o###o###o###o#o###o#o#####o#o###.....",
    "........###o###o###o#o#######ooooo###o#o####.....",
    "........####o###o###o#oo###oooooo#######o###.....",
    ".......####o#o#o###o#ooooooooooo#o###o#o###......",
    ".......#####o#o#####o#o#oooo#oo#o###o#o####......",
    ".......##o#######o###oooooo##ooo#o#o#o#o##.......",
    ".......######oooooo###o#o#o#o#o#o#########.......",
    ".......##o#ooooooo#o###ooo#o#o#o##oo###o##.......",
    ".......###o#ooo#######o#oo##o#o###ooo#o###.......",
    "........###o#o###o#o###o#ooo#oo##oo##o#o##.......",
    "........####o###o#o#o###o#o#o###ooo#o#####.......",
    ".........##o###o#ooo#o###o#o###oooo##o#o##.......",
    ".........#######ooooo#o#o#o#####ooo###o###.......",
    "..........#####o#ooooooo#######o#oo##o####.......",
    "..........######o#ooooooo#o#o###o###o#####.......",
    "..........#####o#ooooooo#o#o#######o#o###........",
    "...........#####o#o#ooo###o#o###########.........",
    "............#####o#ooooo#o#o###.#######..........",
    "...............#####o#o###o#o##...####...........",
    "................#####o#ooo#o###.....#............",
    "..................####o#o#o#####.................",
    "..................#####o#o######.................",
    ".................#######o###o####................",
    "................###########o####.................",
    "................####o###########.................",
    "...............####o#o#########..................",
    "................####o#########...................",
    "................#########..#.....................",
    ".................#######.........................",
    "..................#####..........................",
    "....................#............................"
  ] };

  const right = { x: 71, y: 13, rows: [
    "........................#........................",
    ".......##..............###.......................",
    ".....#######..........#####......................",
    "....#########.........#####......................",
    "...####ooo####........#####......................",
    "..####o#o#o#######....#####............#####.....",
    ".####ooo#ooo#########.#####..#####...########....",
    ".###o#ooo#o#o##############.############o#o###...",
    "###ooooooo#ooo#ooo#o###################ooo#o###..",
    "##o#o#ooooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o###.",
    "##oo#ooooooo#ooo#ooo#######o#ooo#ooo#ooo#ooo#o##.",
    "##o#o#o#ooo#o#######o#########ooo#o#o#o#ooooo###.",
    "###ooooooooo####o########o#oo##ooo#ooo#ooooooo###",
    "####o#o#ooo###o#o#o#####o#o#o###ooo#o#ooooo#o#o##",
    "###o#ooooo##ooooooooooooooooooo##ooooooooooo#oo##",
    ".###o#o#o###o#o#o#o#o#o#o#ooo#o##oooooo#o#o#o#o##",
    "..##oo#ooo#ooooooo#ooo#ooooooo#o#oooooo#oo#ooo###",
    "..####o#oo##o#ooooo#o#o#ooooo#o###o#ooo###o#o#o##",
    "..###ooo#o#ooooooooooooooooooooo##oooooo#ooo#oo##",
    ".#####o#o###o#o#ooooooooooo#o#o###o#o#o###o#o####",
    ".######ooo##oo#ooooooooooo#ooo#o###ooooo#o#ooo###",
    ".###o#o#o###o#o#ooo#oooo##o#o#o###o#o#o##oo#o####",
    ".######o#oo##ooooooooooo#ooooooo###o#ooo#ooo####.",
    "..##o###o#o###o#o#o#o#o###o#o#o#######o#o#o#o###.",
    "..###o##oo#####ooo#ooooo#o#ooo#o#o#####ooo#o####.",
    "...###o#########o#o#ooo###o#o#o###o#####o#o#####.",
    "...###oo#oooo####ooooooo#oooooo##ooo############.",
    "...###o#o#o###o#####o#o#o#o#o#o#ooo#######o#o###.",
    "..#####o#oo##o###o##oo#ooo#ooo##oooo##o##o#o####.",
    "..######o#o#o#o###o###o#o#o#o##oooo###o#o#o#o##..",
    "..###o#o#ooo#ooo#ooo##ooooooo#oo#ooo##o##ooo###..",
    "..##o###o#o#o#o###o#o###o#o###o#o#o###o#o#o####..",
    "..###o###o#o#o#####oooo######o#ooo#o#o#o#o#o###..",
    "..####o###o#o###o###o#o#####o#o#o#o###o#o#o####..",
    "..###ooo######oo#o###oooooo##ooo#oo###oo#o#####..",
    "...###o#o#o###o#o#o#o#o#o###o#o#o###o###o###o##..",
    "....###o#oo##o#ooo###o#ooo#ooo#oo##ooo#####o###..",
    "....####o#o###ooooo###o#o#o#o#o#o###oo##o#o#o##..",
    "....###o#oo##ooooooo##oo#ooo#ooo##oooo###ooo###..",
    "....####o#o###o#ooooo###o#o#o#o###o#o#o#o#o####..",
    "...######o###o#ooooooo#ooo#oo####o#o#oo##o#o###..",
    "...###o#o#o###o#ooo#oo##o#o###o###o#o#o#o#o###...",
    "...######ooo##oo#oooooo######oo######ooo#oo###...",
    "....##o#########o#o#o#o###o#o#o#o#o###o#o####....",
    "....###o#####o##oo#ooooo#o#ooo#####o###o######...",
    ".....###o#o#oo####o#o#o###o#o###o###o#####o###...",
    ".....####oooo##o###o#ooo#ooo#o#o#oo#o####o####...",
    "......##o#o#o#o#o###o#o#o#o#o###o#o###o#o#o###...",
    "......###o#o#o#o#####o#ooo#oo##ooo#####o#o####...",
    ".....#####o#o#o#o#o#####o#o###ooo#o###o#o#o##....",
    ".....####o#o#o#o##oo#o###oo##ooo#oo##o#o#o###....",
    ".....#####o#o#o#####o#o####o#oo#o#o#o#o#o####....",
    ".....##o###o#####o#o#ooo##o##o#o#o###o#o####.....",
    ".....###o######oooo#o#o#ooo#o#o#o#####o#o###.....",
    ".....####oooooo######ooooo#o#ooo###o########.....",
    ".....###o#o#oo##o#o###o#o###o#o#o##ooo##o###.....",
    "......###o#oo##o#o#o###o#o#o#o#o##oo#o#o#o##.....",
    ".......###o#o#o#ooo#o###o#o#o#o##ooo##o#o###.....",
    ".......####o##oooooo#o#o#ooo#o##oooo#o#o#o##.....",
    ".......#######o#ooooo###o#o#o###o#o#####o###.....",
    ".......####o###o#oooooo##o#######ooo#o#o####.....",
    "......########o#oooooooo####o###o#o#ooo#o###.....",
    "......###o#o##oo#ooooooo#ooo#o###o#o#o#o###......",
    "......##########o#o#o#o###o#o###o###o#####.......",
    ".......##o#######o#ooooo#o#o#o#o#o###o####.......",
    ".......###o#ooo###o#ooo###o#o####oo########......",
    "........###ooooo###o#ooo#ooo######o####o###......",
    "........####o#o#o###o#o#o#o#o#o#o###o######......",
    ".........##o#oo##o#o#o#o#o#o###o#o###o#o###......",
    "........############o###o#o##oooo#####o####......",
    ".......######o#o#o#o#o###o##oooooo###o#o##.......",
    ".......#####o###o###o#o####oooooo###o#####.......",
    ".......##o###o#######oooooo#oo#o#o#o#o###........",
    ".......###o#####ooo###o#ooo#o#o#o#########.......",
    ".......####ooooooooo#o#ooo###o#o##########.......",
    ".......#####o#oo######o#o###o#o###o#######.......",
    "........###o#oo##o#o###o#o#o#o#o#oo##o#o##.......",
    ".........####o##o#o#o###o#o#o#o#ooo###o###.......",
    ".........####o#o#ooo#o###o#o#o##ooo##o#o##.......",
    ".........###o###ooooo#o#o#o#####o#o#o#####.......",
    "..........###o#o#oooooo########o#o###o####.......",
    "..........######o#oooooo####o#####o###o##........",
    "...........######o#ooooo#o#o#######o#o###........",
    "............####o#o#o#o###o#o##.####o###.........",
    "..............###o#o#ooo#o#o###..######..........",
    "...............#####o#o###o#####..####...........",
    "................#####o#ooo#o####.................",
    ".................#####o#o#o######................",
    "................#######o#o######.................",
    "................####o###########.................",
    "...............####o#o#########..................",
    "................####o#########...................",
    "................#########..#.....................",
    ".................#######.........................",
    "..................#####..........................",
    "....................#............................"
  ] };

  const middle = { x: 36, y: 14, rows: [
    "........................#........................",
    ".......##..............###.......................",
    ".....#######..........#####......................",
    "....#########.........#####......................",
    "...####o#o####........#####......................",
    "..###oo#ooo#######....#####............#####.....",
    ".####o#o#o#o#########.#####..#####...########....",
    ".##oo#ooo#ooo##############.############o#o###...",
    "###o#ooooo#o#o#o#o#o###################o#o#o###..",
    "##o#ooooooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#o###.",
    "###o#o#ooooo#o#o#o#o#######o#o#o#o#o#o#o#ooo#o##.",
    "##ooo#ooooooo######oo#########ooo#ooo#ooooooo###.",
    "###o#o#ooooo#############o#o###ooo#o#o#ooooo#o###",
    "####ooooooo##ooooooo###ooooooo##ooo#ooooooo#ooo##",
    "###o#o#o#o###o#o#o#o#o#o#o#o#o###ooooooooo#o#o###",
    ".###o#oooo##o#ooo#ooo#ooo#ooo#oo#oooooo#o#ooo#o##",
    "..###o#ooo#o#o#ooo#o#o#o#ooooo#o#o#oooo##o#o#o###",
    "..###oo#oo#ooooooooooooooooooooo##ooooo##oo#ooo##",
    "..###o#o#o#o#o#ooooooo#ooooo#o#o###o#o#o#o#o#o###",
    "..####oooo#oo#ooooooooooooooo#oo##oooooo##ooo####",
    ".######o#o###o#ooo#ooooooo#o#o#o###o#o#o#o#o#o###",
    ".###o#o#oo##oooooooooooo#ooooooo##o#oooo#oo#oo###",
    ".######o#o###o#o#o#o#ooo#o#o#o#o###o#o#o#o#o####.",
    ".###o##oo#oo##oooooooooo##ooo#oo######ooo#ooo###.",
    "..###o###o#####o#o#ooo#o#o#o#o#o###o###o#o#o####.",
    "..###oo#########oooooooo#ooooooo#o##o###ooo#####.",
    "...##o#o#o#oo####o#o#o#o#o#o#o###o###o##########.",
    "...###o#ooooo#o####oo#ooooooo#o#o#oo######o#o###.",
    "...####o#o#o#o###o###o#o#o#o#o##oo#o#####o#o####.",
    "..######ooo##oo##oo##ooooooooo#oooo###o#ooo#o###.",
    "..#####o#o###o###o#o###o#o#o##oooo#o#####o#o####.",
    "..##o###o#ooo#o###ooo###o#o###ooo#oo##o#o#o#o##..",
    "..###o###o#o#o#o###o#o#######o#o#o#o###ooo#o###..",
    "..##ooo#ooo#ooo###o#oooo###o#oo#ooo##oo#ooo####..",
    "..###o###o#o#######o#o#o#o###o#o#o###o#o#o#####..",
    "..####o#######ooo###o#ooooo#o#ooo#o###o#o###o##..",
    "...####oo####o#o#o###o#ooo#o#o#o#o##o##o###o###..",
    "....##o#ooo##oo#ooo##oo#oo##ooo#oo#ooo####o#o##..",
    "....###o#o###o#ooooo###o#o#o#o#o###ooo#o#o#o###..",
    "....####o#o#o#oooooo##ooo#ooo#oo##oooo##o#o#o##..",
    "....###o#o###o#oooooo##o#o#o#o###o#ooo###o#o###..",
    "...#####ooo##oo#oooooo##ooo#o####oo#ooo#ooo####..",
    "...######o###o#o#o#o#o###o#########o#o#o#o#o###..",
    "...###o###o###ooo#ooooo#######o#####o#o#o#o###...",
    "...####o#######o#o#ooo#o#o#o#o###o###o#o#o####...",
    "...###o#o####o##ooo#oooo#oo#ooo###o#####oo####...",
    "....###o#o#ooo###o#o#o#o#o#o#o#####oo#########...",
    "....####o#oooo#####oo#oo#oooo###o###o#o###o###...",
    ".....####o#oo##o#####o#o#o#o#o#o#o#####o#o####...",
    ".....###o#ooo#o###o##oo#ooo#o###ooo###o#o#o###...",
    "......###o#o#o#o###o###o#o#o##oooo#####o#o####...",
    ".....#####o#o#o###o#o###o#o##oooo#o#####o#o###...",
    ".....##o#o#o#o#o###o#o######oooo#o###o#o#o###....",
    ".....#####o#o#o#####oooo##oo#oo#ooo###o#o####....",
    ".....##o###o#o#####o#o#o#oo##o#o#o###o#o#o##.....",
    ".....###o#######ooo#o#ooooo#o#o#o#####o#o###.....",
    ".....##o#o#ooo#######o#ooo###o#o#o#o###o####.....",
    ".....###o#ooo###ooo##oo#oo##ooo#o##oo#######.....",
    "......#####o###o#o#o###o#o#o#o#o##oo###o####.....",
    ".......###oo##o#ooo#o#o#o#o#o#o##ooo##o#o###.....",
    "......###o#o###ooooo#o#o#o#o#o##oooo#o#o#o##.....",
    "......####o##oo#oooooo##ooo#o###oooo##o#o###.....",
    ".....######o###o#ooooo###o#########o###o####.....",
    ".....###o#####o#oooooooo####o###o#o##oo#o###.....",
    ".....######o###o#o#ooooo#o#o#o###o#o#o#o###......",
    ".....###o#######oooooooo#oo#oo######o#o#####.....",
    ".....############o#o#o#o#o#o#o##############.....",
    "......##o#ooooo###o#oooo##o#o####oo#####o###.....",
    "......###o#oooo####o#o#o#o#o######oo###o#o##.....",
    ".......###o#oo##o###ooo#ooo#o#o#o##o##o#o###.....",
    ".......####o###o#####o#o#o#o###ooo#####o####.....",
    "........##o#o#o#o#####o#o#o##ooooo####o#o###.....",
    ".......####o#o#o###o#o###o##oooooo###o#o####.....",
    ".......#####o#o#o###o#o####oooooo###ooo#o##......",
    ".......####o#########o#o##o#oo#o#o#o###o###......",
    "......####o#####o###o#ooooo#o#o#o###o#o###.......",
    "......###o##ooooooo##o#ooo###o#o#####o####.......",
    ".......###ooooooo#####o#oo##o#o#o#oo######.......",
    ".......####o#oo########o#o#o#o#o##ooo##o##.......",
    "........##o#oo##o#o#o###o#o#o#o##oo#o#o####......",
    "........#######o#o#o#o#o#o#o#o##ooo##o#####......",
    ".........###o###ooooo###o#o#o##oooo#o#o####......",
    "........#######ooooooo###o#####o#o#####o##.......",
    ".......###o#o###oooooooo####o###o#o#o#o###.......",
    ".......########o#o#ooooooo#o#####o##oo####.......",
    ".......###o#####o#oooooo##o#o#####o#o#o##........",
    ".......####o#####o#o#ooo#o#o###o###o######.......",
    ".......###o#ooo###o#oooo##o#o##oo#########.......",
    "........####oooo###o#o#o#o#o##oooooo#o####.......",
    "........####ooo#####o#o###o######oo#o#o###.......",
    ".........##o#o#######o#o#o#o###o##o####o##.......",
    ".........###o###o#####o#o#o###o#o###o#o###.......",
    "..........###o###o#######o###ooo#####o####.......",
    "..........##o#o#o###o#o####oooooo###o#o###.......",
    "..........#####o#######o#ooooooo###o#####........",
    "...........###########ooooo#ooo#o###o###.........",
    "............#####.###o#oooo##o#o########.........",
    "..................####o#oo##o#o########..........",
    ".................######o#o#o##########...........",
    "..................######o#o#o#o###...............",
    "..................#######o#o#o###................",
    ".................#######o#o######................",
    "................################.................",
    "................####o###########.................",
    "...............####o#o#########..................",
    "................####o#########...................",
    "................#########..#.....................",
    ".................#######.........................",
    "..................#####..........................",
    "....................#............................"
  ] };

  const petal = { x: -10, y: -8, rows: [
    "...######...#####....",
    "..################...",
    ".####ooo######o####..",
    "###oooooooooooooo###.",
    "###o#ooo#o#o#ooo####.",
    "##oooooooooooooooo##.",
    "##oo#ooooooooooo#o###",
    "##oooooooooooooooo###",
    "###o#o#ooooooo#o#o###",
    "###ooooooooo#ooooo##.",
    ".##o#ooo#ooo#ooo#o##.",
    "..##oooooooo#oooo###.",
    "...####o#o###o#o####.",
    "....###oooo#ooooo##..",
    ".....####ooo#ooo###..",
    "......###oooooo###...",
    ".......####o#o###....",
    "........###oo###.....",
    ".........######......",
    "...........###......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 26, 1, 1);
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
    const t=frame%72,a=t*PI/36;
    paint(stem);
    for(const [flowers,phase]of [[left,.1],[right,1.7],[middle,.85]]){
      paint(flowers,0,0,(x,y,c)=>{
        const j=y-flowers.y;
        dot(x+R(.13*j*sin(2*a-.035*j-phase)),y,c);
      });
    }
    if(t>27&&t<59){
      const age=t-28;
      rotate(petal,0,0,.2*age,101+R(sin(age*.33)*11),70+R(1.63*age));
    }
    return canvas;
  };
})();
return wisteria_mono;
},
function(){
const notifier_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tray = { x: 4, y: 53, rows: [
    "...........############################################################################################...........",
    "........##################################################################################################........",
    "......######################################################################################################......",
    ".....########################################################################################################.....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..##############################################################################################################..",
    ".#####o#o#o###########################################################################################o#o#o#o####.",
    ".####o###o###############################################################################################o###o###.",
    ".###o#o#o#################################################################################################o#o####.",
    "##################################################################################################################",
    "####o#o#####################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#######################################################################################################o#o###",
    "##################################################################################################################",
    "####o#######################################################################################################o#o###",
    "#####o#######################################################################################################o####",
    "####o#o#####################################################################################################o#o###",
    "##################################################################################################################",
    "####o#o###################################################################################################o#o#o###",
    "#####o###################################################################################################o###o####",
    "####o#o#o###############################################################################################o#o#o#o###",
    "##################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".################################################################################################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...############################################################################################################...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".....########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.....",
    "......######################################################################################################......",
    "........##################################################################################################........",
    "...........############################################################################################..........."
  ] };

  const back = { x: 29, y: 21, rows: [
    "...........################################################################...........",
    "........######################################################################........",
    "......##########################################################################......",
    ".....############################################################################.....",
    "....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########....",
    "...#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#####",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####",
    "####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####",
    "####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    ".####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######...",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....############################################################################.....",
    "......##########################################################################......",
    "........######################################################################........",
    "...........################################################################..........."
  ] };

  const card = { x: 11, y: 37, rows: [
    "...........################################################################...........",
    "........######################################################################........",
    "......##########################################################################......",
    ".....############################################################################.....",
    "....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########....",
    "...#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#####",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#####",
    "#####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....############################################################################.....",
    "......##########################################################################......",
    "........######################################################################........",
    "...........################################################################..........."
  ] };

  const lip = { x: 0, y: 73, rows: [
    "...##################################................................................##################################...",
    "..####################################..............................................####################################..",
    ".######################################............................................######################################.",
    "########################################..........................................########################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o###o###o###o###o###o###o#######.........................................###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#######oooooooooooooooooooooooooo#########.......................................########oooooooooooooooooooooooooo#######",
    "####o#ooooooooooooooooooooooooooooo#o#####.......................................###o#o#ooooooooooooooooooooooooooooo#####",
    "#####o#ooooooooooooooooooooooooooo###o####......................................#####o##ooooooooooooooooooooooooooo##o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####....................................#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "################################ooo###########...............................##########ooo################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#########################################o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o###o###o###o###o###o###ooooo###o#######################################o###ooooo###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####################################o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o######################ooo###############################################ooo##################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o##oo###o###o###o###o###o##oooo#o###o###o###o###o###o###o###o###o###o###o#oooo##o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o##########################oooooo##################################oooooo#####################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o##oo###o###o###o###o###o###o###ooooooooooooooooooooooooooooooooooooooooo###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o#############################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o#############################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o#############################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o###o##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "##############oo##########################################################################################################",
    "######o###o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "################o#########################################################################################################",
    "####o###o###o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    ".########################################################################################################################.",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "..######################################################################################################################..",
    "..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..",
    "...####################################################################################################################...",
    "....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######....",
    ".....################################################################################################################.....",
    ".......############################################################################################################.......",
    "........##########################################################################################################........",
    "...........####################################################################################################..........."
  ] };

  const badge = { x: 74, y: 2, rows: [
    ".........................#.........................",
    "...................#############...................",
    "................###################................",
    "..............#######################..............",
    "............#######o###o###o###o#######............",
    "...........#####o#o#o#o#o#o#o#o#o#o#####...........",
    "..........###############################..........",
    ".........#####o#ooo#ooo#ooo#o#o#o#o#o#####.........",
    "........#######o#o#o#o#o#o#o#o#o###o#######........",
    ".......###o#o#ooo#ooooooo#ooo#o#o#o#o#o#o###.......",
    "......#####o#o#o#o#ooooo#o#o#o#o#############......",
    ".....#####o#ooo#ooooooooooo#ooo#o#o#o#o#o#####.....",
    "....#####o#o#o#ooooooooo#o#o#o#o#o#o###o#######....",
    "....####o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o####....",
    "...######o#o#ooooooooooo#o#o#o#o#o##############...",
    "...###o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o###...",
    "..#####o#o#ooooooooooooo#o#o#o#o#o#o###o###o#####..",
    "..####ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o####..",
    "..#####o#ooooooooooooooo#o#o#o#o#o#o#############..",
    ".###o#o#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o###.",
    ".######o#ooooooo#o#o#o#o#o#o#o#o#o#o###o###o######.",
    ".###o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###.",
    ".######o#ooooo#o#o#o#o#o#o#o#o#o#o#o##############.",
    ".###o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###.",
    ".######o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o###o######.",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    ".###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###.",
    ".######o###o#o#o#o#o#o#o#o#o#o#o###o###o###o######.",
    ".###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###.",
    ".############o#o#o#o#o#o#o#o#o####################.",
    ".###o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###.",
    "..#####o###o###o#o#o#o#o#o#o###o###o###o###o#####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####..",
    "..###################################oo##########..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###...",
    "...####o###o###o###o###o###o###o###oo##o###o####...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####....",
    "....##############################o#oo#########....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#####.....",
    "......#####o###o###o###o###o###ooooo###o#####......",
    ".......###o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o###.......",
    "........#####################oo############........",
    ".........#####o#o#o#o#o#o#o#ooo#o#o#o#####.........",
    "..........#####o###o###o###o###o###o#####..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#####...........",
    "............###########################............",
    "..............#######################..............",
    "................###################................",
    "...................#############...................",
    ".........................#........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 21, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+26)%60;
    const first=pulse(k,4,9,10,16),second=pulse(k,16,21,22,28);
    const s=pulse(k,2,8,44,51)*(.86+.33*(first+second));
    paint(tray);
    paint(back);
    paint(card,0,-R(25*pulse(k,25,36,46,57)));
    paint(lip);
    if(s>0)stretch(badge,99,27,s,s);
    return canvas;
  };
})();
return notifier_mono;
},
function(){
const deflect_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 177;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sword = { x: -3, y: 0, rows: [
    "...........................................................................................................##...",
    "........................................................................................................######..",
    "......................................................................................................#########.",
    "...................................................................................................#############",
    "................................................................................................##########o#####",
    "..............................................................................................#########ooooo####",
    "...........................................................................................###########ooo#oo###.",
    ".........................................................................................#########oooooooooo###.",
    ".......................................................................................#########ooo#ooo#o#o####.",
    "......................................................................................#######ooooooooooo#oo####.",
    ".....................................................................................#####ooo#ooo#ooo#o#o#o####.",
    "....................................................................................###ooooooooooooooo#oooo###..",
    "...................................................................................###o#ooo#ooo#ooo#o#o#ooo###..",
    "..................................................................................###ooooooooooooooo#ooo#o####..",
    ".................................................................................###o#ooo#ooo#ooo#o#o#o#o#####..",
    "................................................................................###ooooooooooooooo#ooo#ooo###...",
    "...............................................................................###o#ooooooo#ooo#o#o#o#o#oo###...",
    "..............................................................................###ooooooooooooooo#ooo#oooo####...",
    ".............................................................................###o#ooooooo#ooo#o#o#o#o#ooo####...",
    "............................................................................###ooooooooooooooo#ooo#ooo#oo####...",
    "...........................................................................###o#ooooooo#ooo#o###o#o#o#o#o###....",
    "..........................................................................###ooooooooooooooo##o##ooo#oooo###....",
    ".........................................................................###o#ooooooo#ooo#o##oooo#o#o#oo####....",
    "........................................................................###ooooooooooooooo##oooooo#ooooo####....",
    ".......................................................................###o#ooooooo#ooo#o##oooo#o#o###o#####....",
    "......................................................................###ooooooooooooooo##oooooo#ooo#ooo###.....",
    ".....................................................................###o#ooooooo#ooo#o##oooo#o#o#o#o#oo###.....",
    "....................................................................###ooooooooooooooo##oooooo#ooo#o#oo####.....",
    "...................................................................###o#ooooooo#ooo#o##oooo#o#o###o##oo####.....",
    "..................................................................###ooooooooooooooo##oooooo#ooo#o#o#oo###......",
    ".................................................................###o#ooooooo#ooo#o##oooo#o#o#o#o#o#o#o###......",
    "................................................................###ooooooooooooooo##oooooo#ooo#o#o#ooo####......",
    "...............................................................###o#ooooooo#ooo#o##oooo#o#o###o###o#oo####......",
    "..............................................................###ooooooooooooooo##oooooo#ooo#o#o#oooo####.......",
    ".............................................................###o#ooooooo#ooo#o###ooo#o#o#o#o#o#o#oo####........",
    "............................................................###ooooooooooooooo##oooooo#ooo#o#o#oooo####.........",
    "...........................................................###o#ooooooo#ooo#o##oooo#o#o#o#o###o#oo####..........",
    "..........................................................###ooooooooooooooo##oooooo#ooo#o#o#oooo####...........",
    ".........................................................###o#ooo#ooo#ooo#o##oooo#o#o#o#o#o#o#oo####............",
    ".....................#..................................###ooooooooooooooo##oooooo#ooo#o#o#o#oo####.............",
    "....................###................................###o#ooo#ooo#ooo#o###ooo#o#o#o#o###o#ooo####.............",
    "...................#####..............................###ooooooooooooooo###ooooo#ooo#o#o#o#ooo####..............",
    "..................#######............................###o#ooo#ooo#ooo#oo##ooo#o#o#o#o#o#o#ooo####...............",
    "..................###o####..........................###oooooooooooooooo##ooooo#ooo#o#o#o#ooo####................",
    "..................####o###.........................###o#ooo#ooo#ooo#oo##ooo#o#o#o#o###o#ooo####.................",
    "..................###oo####.......................###oooooooooooooooo##ooooo#ooo#o#o#o#ooo####..................",
    "..................####o####......................###o#ooo#ooo#ooo#oo##ooooo#o#o#o#o#o#ooo####...................",
    "..................###oooo###....................###oooooooooooooooo##ooooo#ooo#o#o#o#ooo####....................",
    "..................####o#o####..................###o#ooo#ooo#ooo#oo##ooooo#o#o#o###o##oo####.....................",
    "..................###ooo#o###.................###oooooooooooooooo##ooooo#ooo#o#o#o#oooo####.....................",
    "..................####o#o#####...............###o#ooo#ooo#ooo#oo##ooooo#o#o#o#o#o#o#o#####......................",
    "..................###o#oooo####.............###oooooooooooooooo##ooooo#ooo#o#o#o#o#oo####.......................",
    "..................####o#o#o####............###o#ooo#ooo#ooo#oo##ooooo#o#o#o###o###o#####........................",
    ".................####o#o#ooo####..........###oooooooooooooooo##ooooo#ooo#o#o#o#o#oo####.........................",
    ".................#######o#o#o####........###o#ooo#ooo#ooo#oo##ooooo#o#o#o#o#o#o#o#####..........................",
    ".................####o#o#oooo####.......###oooooooooooooooo##ooooo#ooo#o#o#o#o#oo####...........................",
    ".................#####o###o#o#####.....###o#ooo#ooo#ooo#oo##ooooo#o#o#o###o###o#o###............................",
    ".................####o#o#ooo#oo###....###oooooooooooooooo###oooo#ooo#o#o#o#o#ooo####............................",
    ".................#######o#ooo#o####..###o#ooo#ooo#ooo#oo###oooo#o#o#o#o#o#o#o#o####.............................",
    ".................####o#o#o#ooooo#######oooooooooooooooo###oooo#ooo#o#o#o#o#ooo####..............................",
    ".................#####o###o#ooo#######o#ooo#ooo#ooo#oo###oooo#o#o#o###o###o#o####...............................",
    ".................####o#o#o#o#ooo#o###ooo#oooooooooooo###oooo#ooo#o#o#o#o#ooo####................................",
    ".................#######o###o#ooo#o###########ooo#oo###oooo#o#o#o#o#o#o#o#o####.................................",
    ".................###oo#o#o#o#oooo#######o#######ooo###oooo#ooo#ooo#o#o#ooo####..................................",
    "..................####o###o###o#####o#o#o#o#o#########ooo#o#o#o###o###o#o####...................................",
    "...................####o#o#o#o####oo#ooo#ooo#oo######ooo#ooo#ooo#o#o#oooo####...................................",
    "....................####o###o###o#o###########o#o###o#o#o#o#o#o#o#o#o#oo####....................................",
    ".....................######o###ooo#############ooo###o#ooo#ooo#o#o#o#oo####.....................................",
    "......................########o#o###############o#o###o#o#o###o###o#oo####......................................",
    "........................######oo#################oo###oo#ooo#o#o#o#oo####.......................................",
    ".........................#####o###################o###o#o#o#o#o#o#oo####........................................",
    ".........................####oo#####ooooo#########oo###ooo#o#o#o#oo####.........................................",
    ".........................###o######ooooooo##########o#####o###o#oo####..........................................",
    ".........................####o#####ooooooo#########o###o#o#o#o#ooo####..........................................",
    ".........................###o######ooooooo##########o###o#o#o#ooo####...........................................",
    ".........................###oo#####ooooooo#########oo##o#o#o#ooo####............................................",
    "........................####o######ooooooo#######o##o#####o###o####.............................................",
    ".........................####o######ooooo#######o##o#####o#o#o####..............................................",
    ".........................###o##################o####o#####o#o####...............................................",
    ".........................###oo################o####oo######o####................................................",
    ".........................###o################o######o##########.................................................",
    ".........................####oo#############oo####oo###o########................................................",
    "........................######o############o######o###ooo#########..............................................",
    "........................######oo##########o######oo###ooooooo########...........................................",
    ".......................#######o#o########o######o#o###ooooo#o#o#######..........................................",
    "......................#####o###o#o######o######o#o###o#o#ooooooo#########.......................................",
    ".....................#######o###o#o###########o#o###o###o#ooooo#o#o#######......................................",
    "....................####oo#o#o####oooooo#oooooo####ooooo#oooooooooooo######.....................................",
    "...................####ooooo########o#o#o#o#o#######o#o#o#o#ooooooo#o#o#####....................................",
    "..................#####ooooooo#o######################oo#o#o#ooooooooooo#####...................................",
    ".................#######ooooooooo###############.#######o#o#o#o#ooooooo#o####...................................",
    ".................####o#o#o#ooooooooo#o#o#o####....######ooooooooooooooooo####...................................",
    "................##############oooooooo########.....#.#####o#o#o#o#o#ooo#o####...................................",
    "...............####ooo#o#o#o#o#o#ooooooo#####.........####oo#ooo#ooo#ooo####....................................",
    "..............####ooooo#o###o###o##ooooo####...........#####o#o#o#o#o#o#o###....................................",
    ".............####o#ooooooo#o#o#o#o#o#oo####.............####ooooooooooooo###....................................",
    "............########oooooooo##############...............#####o#o#o#o#o#####....................................",
    ".........######o#o#o#o#ooooooo#o#o#o#####.................###ooo#ooo#ooo####....................................",
    ".......#############o###ooooooooo###o###..................####o#o#o#o#o#####....................................",
    "......#######o#######o#o#o#ooooooo#o####...................####ooooooooo####....................................",
    ".....#####o#o#o#o#############ooooo####.....................####o#o#o#o####.....................................",
    "....###o#ooo##oo#ooo###o#o#o#o#ooo####.......................####ooo#ooo###.....................................",
    "...###o#o#########o#o###o###o###o####........................#####o#o#o####.....................................",
    "..###ooo###########ooo##oo#o#o#o####..........................####ooooo####.....................................",
    "..####o####o########o###oooo#######............................#####o#o####.....................................",
    ".####oo##ooooo#######oo##ooooo####..............................###o#oo####.....................................",
    ".###o####ooooo########o##ooooo###................................###o#o###......................................",
    ".###oo##ooooooo######oo##o#oo####................................####oo###......................................",
    ".###o####ooooo########o#########..................................####o###......................................",
    "###o#####ooooo#####o##oo#######....................................#######......................................",
    ".###o######o######o###o#######......................................#####.......................................",
    ".###oo###########o###oo######........................................###........................................",
    ".###o###########o#####o#####..........................................#.........................................",
    ".####oo########o#####oo####.....................................................................................",
    "..####o#######o#####o#####......................................................................................",
    "..###ooo#####o#####ooo###.......................................................................................",
    "...###o#o#########o#o###........................................................................................",
    "....###o#ooo##oo#ooo###.........................................................................................",
    ".....#####o#o#o#o#####..........................................................................................",
    "......#######o#######...........................................................................................",
    ".......#############............................................................................................",
    ".........#########..............................................................................................",
    ".............#.................................................................................................."
  ] };

  const light = { x: -17, y: -17, rows: [
    ".................#.................",
    "............###########............",
    "..........###############..........",
    "........###################........",
    ".......######o#o#o#o#o######.......",
    "......######o###o###o###o####......",
    ".....####o#o###########o#o####.....",
    "....######o####o#o########o####....",
    "...####o#o##oooooooooo###o#o####...",
    "...#####o#ooooooooooo#o#####o###...",
    "..###o#o#oooooooooooooooo##o#o###..",
    "..####o##oooooooooooooo#oo#######..",
    ".####o##oooooooooooooooooo###o####.",
    ".###o###ooooooooooooooo#o#o#######.",
    ".####o##ooooooooooooooooooo##o####.",
    ".######oooooooooooooooooooo###o###.",
    ".####o##ooooooooooooooooooo##o####.",
    "####o###ooooooooooooooo#o#o########",
    ".####o##ooooooooooooooooooo##o####.",
    ".#######ooooooooooooooo#ooo###o###.",
    ".####o##ooooooooooooooooooo#oo####.",
    ".###o###o#ooooooooooo#o#o#oooo####.",
    ".####o###ooooooooooooooooooooo####.",
    "..####o##oo#ooooooo#ooo#ooooo####..",
    "..###o#o##oooooooooooooooooo#o###..",
    "...#####o###o#o#o#o#o#o#ooo#o###...",
    "...####o#o###ooooooooo#ooo#o####...",
    "....######o######o####ooo#o####....",
    ".....####o#o###########o#o####.....",
    "......######o###o###o###o####......",
    ".......######o#o#o#o#o######.......",
    "........###################........",
    "..........###############..........",
    "............###########............",
    ".................#................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 30, 1, 1);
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,parry=pulse(t,11,17,20,33);
    rotate(sword,36,78,.19-.47*parry);
    if(t>=4&&t<=28){
      const age=t-17,x=68+R(abs(age)*3.46),y=55-R(max(0,age)*4.5);
      const dx=age<0?17:-14,dy=age<0?0:19;
      stroke(x,y,x+dx,y+dy,5);
      stroke(x,y,x+dx,y+dy,2,'o');
      paint(light,x,y);
    }
    if(t>=17&&t<26){
      const age=t-17;
      for(const [u,v]of [[2,1],[-1,-1],[0,-2],[1,2],[-2,0]]){
        const x=62+R(2.2*age*u),y=55+R(2.2*age*v);
        disk(x,y,age<4?5:3);
        disk(x,y,age<4?3:1,'o');
      }
      if(age<=4)glint(61,54,14-2*age);
    }
    return canvas;
  };
})();
return deflect_mono;
},
function(){
const filesort_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 179;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const red = { x: -5, y: 56, rows: [
    ".....##################...........",
    "...######################.........",
    "..########################........",
    ".####o#o#o#o#o#o#o#o#o#####.......",
    ".##########################.......",
    "###o###o###o###o###o###o####......",
    "############################......",
    "###o#o#o#o#o#o#o#o#o#o#o####......",
    "############################......",
    "###o###o###o###o###o###o#####.....",
    "###############################...",
    "################################..",
    "########o###o###o###o###o###o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "#####ooooooooooooooooooooooo##o###",
    "###o#ooooooooooooooooooooooo#o####",
    "####o###o###o###o###o###o###o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######o###o###o###o###o###o###o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o###o###o###o###o###o###o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######oo##ooooooooooooo###o###o###",
    "###o#ooo#ooooooooooooooo#o#o#o####",
    "####o#ooo#ooooooooooooo#o###o#####",
    "###o#ooo#ooooooooooooooo#o#o#o####",
    "######oo##o###o###o###o###o###o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo###o###o###o###o###o#####",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "######oo##o###o###o###o###o###o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo###o###o###o###o###o#####",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "######oo##o###o###o###o###o###o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo###o###o###o###o###o#####",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "######oo##o###o###o###o###o###o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo###o###o###o###o###o#####",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "######oo##o###############o###o###",
    "###o#o#o#o#o###########o#o#o#o####",
    "####o###o###############o###o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######o###o###o###o###o###o###o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o###o###o###o###o###o###o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######o###o###o###o###o###o###o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#######################o#####",
    "###o#o#######################o####",
    "######o###o###o###o###o###o###o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###o###o###o###o###o###o###o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..##############################..",
    "...############################...",
    ".....########################....."
  ] };

  const gold = { x: -5, y: 34, rows: [
    ".....##################...........",
    "...######################.........",
    "..########################........",
    ".####o#o#o#o#o#o#o#o#o#####.......",
    ".###o#o#o#o#o#o#o#o#o#o####.......",
    "###o#ooo#ooo#ooo#ooo#ooo####......",
    "####o#o#o#o#o#o#o#o#o#o#o###......",
    "###o#o#o#o#o#o#o#o#o#o#o####......",
    "####o#o#o#o#o#o#o#o#o#o#o###......",
    "###o#ooo#ooo#ooo#ooo#ooo#####.....",
    "####o##########################...",
    "################################..",
    "######o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####oooooooooooooooooooooooooo###.",
    "####ooooooooooooooooooooooooo#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#ooooooooooooo#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#ooooooooooooo#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#ooo#o#############o#o#o#o###",
    "###ooooooooo###########oooooooo###",
    "####o#o#o#o#############o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    "####o#o#####################o#o###",
    "###oooo#####################ooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooo###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooooooooo####.",
    "..##############################..",
    "...############################...",
    ".....########################....."
  ] };

  const blue = { x: -5, y: 12, rows: [
    ".....##################...........",
    "...######################.........",
    "..########################........",
    ".####o#o#o#o#o#o#o#o#o#####.......",
    ".##########################.......",
    "###o#o#o#o#o#o#o#o#o#o#o####......",
    "######o###o###o###o###o#####......",
    "###o#o#o#o#o#o#o#o#o#o#o####......",
    "############################......",
    "###o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###############################...",
    "################################..",
    "######o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "####ooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooo#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#ooooooooooooo#o#o#o#o###",
    "###o#ooo#ooooooooooooooo#o#o#o####",
    "####o#ooo#ooooooooooooo#o#o#o#o###",
    "###o#ooo#ooooooooooooooo#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooo#o#############o#o#o#o###",
    "###o#o#o#o#o###########o#o#o#o####",
    "####o#o#o#o#############o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#####################o#o###",
    "###o#o#######################o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..##############################..",
    "...############################...",
    ".....########################....."
  ] };

  const arrow = { x: 89, y: 23, rows: [
    "................##################...............",
    "...............####################..............",
    "..............######################.............",
    ".............###o#o#o#o#o#o#o#o#o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#o#o#o#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    ".............####o#ooo#o#o#o#o#o#####............",
    ".............###o#ooooo#o#o#o###o####............",
    ".............###oo#ooo#ooo#o#o#oo####............",
    ".............###o#ooooo#o#o#####o####............",
    "...##############o#ooo#o#o#o#o#o##############...",
    "..##############o#ooooo#o#o#o###o##############..",
    ".###############oo#ooo#ooo#o#o#oo###############.",
    "####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#####..",
    "...#####o#o#ooooooooooo#o#o#o#o#o#o#o#####o###...",
    "....###o#o#ooooooooooo#o#o#o#o#o#o#o#####o####...",
    "....####o#o#ooooooooo#o#o#o#o#o#o#o#####o####....",
    ".....####o#ooo#ooo#ooo#ooo#ooo#ooo#o###oo###.....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.....",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#########......",
    "........####o#o#o#o#o#o#o#o#o#o#o#####o###.......",
    "........####oo#ooo#ooo#ooo#ooo#oo###oo###........",
    ".........#####o#o#o#o#o#o#o#o#o#####o####........",
    "..........###o#o#o#o#o#o#o#o#o#o###o####.........",
    "..........####o#o#o#o#o#o#o#o#o###o#####.........",
    "...........####ooo#ooo#ooo#ooo###o#####..........",
    "............####o#o#o#o#o#o#o#########...........",
    ".............####o#o#o#o#o#o#####o###............",
    "..............####o#o#o#o#o#####o####............",
    "..............#####ooo#ooo#####o####.............",
    "...............#####o#o#o#o###o####..............",
    "................###o#o#o#o###o#####..............",
    "................####o#o#o#########...............",
    ".................####o#o####oo###................",
    "..................####o#####o####................",
    "...................####o###o####.................",
    "....................####o#o####..................",
    "....................####oo#####..................",
    ".....................#########...................",
    "......................#######....................",
    ".......................#####.....................",
    "........................###......................",
    ".........................#......................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 25, 1, 1);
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
    const t=frame%60,one=pulse(t,4,17,45,56),two=pulse(t,17,30,41,47);
    const shift=R(32*one),lift=R(11*sin(one*PI)),pass=R(32*two),rise=R(13*sin(two*PI));
    paint(blue,shift+pass,-lift-rise);
    paint(gold,64-pass,rise);
    paint(red,32-shift,lift);
    paint(arrow,0,R(9*pulse(t,3,24,35,46)));
    return canvas;
  };
})();
return filesort_mono;
}
]);
