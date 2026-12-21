window.pixelBatch("981-mono",[
function(){
const helmet_mono = (() => {
  // 鉄兜　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const helm = { x: 0, y: 0, rows: [
    "................................................####################...............................................",
    "..........................................#################################........................................",
    ".......................................#######################################.....................................",
    "....................................#############################################..................................",
    "..................................###################o#o#o#o########################...............................",
    "................................##############o#o#o#o#o#o#o#o#o#o#o#o#o###############.............................",
    "..............................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...........................",
    "............................##########o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###########.........................",
    "...........................##########o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#o#o#o#o#o##########.......................",
    "..........................########o#o#o#o#o#ooooooooooooooooooo####oooo#o#o#o#o#o#o#o#########.....................",
    "........................#########o#o#o#o#o#ooo#ooo#ooo#ooooooooooo#####ooo#o#o#o#o#o#o#########....................",
    ".......................#######o#o#o#o#oooooooooooooooooooooooooooooo#####oooo#o#o#o#o#o#o#######...................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo########o#o#o#o#o#o#o########.................",
    ".....................#######o#o#o#ooooooooooooooooooooooooooooooooooooo#######o#o#o#o#o#o#o########................",
    "....................#######o#o#o#o#ooo#ooo#ooooooooooo#ooo#ooo#oooooooooo######o#o#o#o#o#o#o########...............",
    "...................#######o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#o######..............",
    "..................#######o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#ooooooooo#######o#o#o#o#o#o#o######.............",
    ".................#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o######............",
    "................#####o#o#o#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#####o#o#o#o#o#o#o######...........",
    "...............#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o######..........",
    "..............#######o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#####o#o#o#o#o#o#o#####..........",
    ".............#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#####.........",
    ".............######o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#####o#o#o#o#o#o#o#####........",
    "............######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o######........",
    "...........######o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o###o#o#o#o#o#o#o######.......",
    "...........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#####.......",
    "..........#####o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####o#o#o#o#o#o#o#####......",
    "..........######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o####......",
    ".........######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####o#o#o#o#o#o######.....",
    ".........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#o#o#o#####.....",
    "........#####o#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#####o#o#o#o#o#o#o#####....",
    "........####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o####....",
    ".......######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o######...",
    ".......#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#####...",
    "......#####o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####o#o#o#o#o#o#o####...",
    "......######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#o#o#o######..",
    "......#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#o#o#o#o#o#####..",
    ".....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o####..",
    ".....####o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###o#o#o#o#o#o#o######.",
    ".....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo#####o#o#o#o#####o#####.",
    "....#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####o#o##############.",
    "....####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo#o###o###########o#####.",
    "....#####o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#################o####.",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o##########################",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#####",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o################################",
    "...####o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####################################",
    "..######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########################################",
    "..#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################",
    "..######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############################################",
    "..#####o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##################################################",
    "..####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo######################################################",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################################################",
    ".#####o#o#oooooooooooooooooooooooooooooooooooooooooooo#############################################################",
    ".######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################################################################",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo################################################################.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################################.",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo################################################################.",
    ".######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo################################################################.",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo################################################################.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################################.",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo################################################################.",
    ".####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################################################################",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo#################################################################",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################################################",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo#################################################################",
    ".######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################################################################",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo#################################################################",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################################.",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooo################################################################.",
    ".######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############################################################..",
    "..####o#oooooooooooooooooooooooooooooooooooooooooo###############################################################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################################################...",
    "..####o#ooooooooooooooooooooooooooooooooooooooo#o###############################################################...",
    "..#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#############################################################....",
    "..####o#ooooooooooooooooooooooooooooooooooo#o#o#o##############################################################....",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################################....",
    "..####o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o##############################################################....",
    "..#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################################....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################################################....",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################################....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################################.....",
    "..#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############################################################.....",
    "..####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################################.....",
    "..#####o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########################################################......",
    "..####o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################################################......",
    ".######o#o###o#ooo###o#o#o#o#o#o#o#o#o###o###o###o###o######################################################.......",
    ".#####o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################################################........",
    ".######o#o#o###o###o#o#o#o#o#o#o###o###o###o###o###o###o##################################################.........",
    ".#####o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################..........",
    ".######o#o#o#o###o#o#o###o#######o###o###o###o###o###o###o###############################################..........",
    ".#####o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################...........",
    ".####o#o###o#o#o###o###o###o#o#####o###o###o###o###o###o###o###########################################............",
    ".#####o#####o#o#o#o#o#o###ooooo###o#o#o#o#######o#o#o#o#o#o#o#############################o#o#o#o#####.............",
    ".####o###########o###o#####ooo###o###o######o####o###o###o###o#######################o###o#o#o#o#####..............",
    ".#####o###########o#o#o#o###o###o#o#o#o#o##ooo##o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#####...............",
    "#####o#o###########o###o#######o###o###o###o#o#####o###o###o###o###########o###o###o###o#o#o#o#####................",
    "######o#oo##############o#o###o#o#o#o#o#o##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................",
    "#####o#o#ooo#################o###o###o######o####o###o###o###o###o###o###o###o###o###o###o#o######.................",
    "######o#o#oooo####################o#o#o#o#######o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "#####o#o#o#o#oooo##################################################o###o###o###o###o###o#o######...................",
    "####o#o#o#o#o#o#oooo################################################o#o#o#o#o#o#o#o#o#o#o######....................",
    ".####o#o#o#o#o#o#o#ooo###############################################o###o###o###o###o#o######.....................",
    ".#######o#o#o#o#o#o#o#ooo#o#######################################o#o#o#o#o#o#o#o#o#o#o######......................",
    "..#######o#o#o#o#o#o#o#o#ooooo#o###########################o###o###o###o###o###o###o#o######.......................",
    "...#######o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o######........................",
    "....#######o#o#o#o#o#o#o#o#o#o###o##oooooooooooooooooo###o###o###o###o###o###o###o#o#######........................",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........................",
    "......#########o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#######..........................",
    "........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........................",
    "..........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#o#######............................",
    "............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............................",
    "..............###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############...............................",
    "...................######################o#o#o#o#o#o#o#o#o#o#o#####################................................",
    "......................###########################################################..................................",
    "..........................#####################################################....................................",
    "..............................############################################.........................................",
    "....................................###############################................................................",
    ".................................................######............................................................"
  ] };

  const visor = { x: 29, y: 32, rows: [
    "......................................................................####...............",
    "..................................................................##########.............",
    "..............................................................################...........",
    ".........................................................########################........",
    ".....................................................#################o###o########......",
    ".................................................################o#o#o#o#o#o########.....",
    "............................................################o#o#o#o#o#o#o#o#o#o######....",
    "........................................###############o#o#o#o#o#o#o#ooooooo#o#o######...",
    "....................................##################o###o###o###o#ooooo#o#o#o###o####..",
    "...............................################o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o###..",
    "...........................###############o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o###o####..",
    ".......................################o#o#o#o#o#o#oooooooooooooooooooooooooooooo##o###..",
    "..................################o###o###o###o#o#ooooooooooooooo#o#o#o#o#o#o#####o####..",
    "..............###############o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#########o###..",
    "..........################o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#############o####..",
    "......###############o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooo################o####.",
    "...###############o###o###o###o#ooooooooooooooo#o#o#o#o#o#o#o#o###################o#####.",
    "..###########o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooo########################o####.",
    ".#######o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o###########################o#####.",
    "###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo###############################o####.",
    "######o###o###ooooooooooooo#o#o#o#o#o#o#o#o#o#o###################################o#####.",
    "#####o#o#oooooooooooooooooooooooooooooooooooo######################################o####.",
    ".###o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###########################################o###.",
    ".####o#o#o#oooooooooooooooooooooooooo##############################################o####.",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#######################################################.",
    ".####o#o#o#ooooooooooooooooooo#####################################################o####.",
    ".#####o#o#o#o#o#o#o#o#o#o###########################################################o###.",
    "..###o#o#o#o#oooooooooo############################################################o#####",
    "..####o###o###o#o#o############################################################oo########",
    "..#####o#o#o#o#o#o#########################################################ooooooo#o#####",
    "...###o#o#o#o#o#o######################################################oooooooooooo#o####",
    "...####o#o#o#o#o#o#################################################ooooooooooooooo#o#####",
    "...#######o###o###o############################################oooooooooooooooooo#o######",
    "...####o#o#o#o#o#o##########################################oooooooooooooooooooo#o#o#####",
    "....####o#o#o#o#o#o#####################################ooooooooooooooooooo#o#o#o#o#o####",
    "....#####o#o#o#o#o##################################oooooooooooooooooooooooooooo#o#o#o###",
    "....######o###o###o##############################oooooooooooooooooooo#o#o#o#o#o###o######",
    ".....####o#o#o#o#o###########################ooooooooooooooooooooooooooooooooo#o#o#o#o###",
    ".....#####o#o#o#o#o######################oooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####o#o#o#o#o###################ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###",
    "......####o###o###o##############oooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o######",
    "......#####o#o#o#o#o##########oooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#####",
    ".......###o#o#o#o#o#######ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o####",
    ".......####o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#########",
    "........######o###o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#oo########o##########",
    "........#####o#o#o#oooooooooooooooooooooooooooooooooooooooo###oooooooo#####o#o#o###o#####",
    ".........###o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#oo######o#o#oo######o#o#####o####",
    ".........####o#o#o#ooooooooooooooooooooooooooooo#ooooooooo#####oooooooo######o#####o####.",
    "..........####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#oo######o#o#o#o#######o###o#####.",
    "..........#####o#o#o#ooooooooooooooooooooooooo#####ooooooo######ooooooo######o#####o####.",
    "...........###o#o#o#o#o#o#o#o#o#o#o###o#o#o#oo######o#o#ooo#####o#o#o#o#####o#####o#####.",
    "...........####o#o#o#o#oooooooooooo###oooooooo#####oooooooo#####ooooooo######o###o#o###..",
    "............######o###o#o#o#o#o#oo######o#o#oo######o#o#o#o#####o#o#o#o###########o####..",
    ".............####o#o#o#o#ooooooooo#####oooooooo#####ooooooo#####oooooooo#########o#####..",
    ".............#####o#o#o#o#o#o#o#oo######o#o#o#o#####o#o#o#o#######o#o#o#########o#o####..",
    "..............#####o#o#o#o#ooooooo######ooooooo#####oooooooo#####ooo#o#o#######o#o####...",
    "...............###o###o###o#o#o#ooo#####o#o#o#o#####o#o#o#o#######o###o###############...",
    "...............####o#o#o#o#o#oooooo#####ooooooo######ooooooo#####o#o#o#o#o#####o#o###....",
    "................####o#o#o#o#o#o#o#o#####o#o#o#o#######o#o#o#o###o#o#o#o#o#o###o#o####....",
    ".................####o#o#o#o#o#oooo#####oooooooo#####ooooooooo#o#o#o#o#o#o#####o####.....",
    "..................####o###o###o#o#o#######o#o#o#######o#o#o#o#o###o###o#######o#####.....",
    "...................####o#o#o#o#o#ooo#####oooooooo###oooooooooo#o#o#o#o#o#o###o#o###......",
    "....................####o#o#o#o#o#o#######o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o####......",
    ".....................####o#o#o#o#o#o#####ooooooooooooooooooooo#o#o#o#o#o#####o####.......",
    "......................####o###o###o#o###o#o#o#o#o#o#o#o#o#o###o###o###o##########........",
    ".......................####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#####o#####........",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####.........",
    ".........................######o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#######o#####..........",
    "..........................########o###o###o###o###o#o#o###o###o###########o###...........",
    "...........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###............",
    ".............................#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.............",
    "..............................#######o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####..............",
    "................................######o###o###o###o###o###########o#######...............",
    ".................................########o#o#o#o#o#o#o#######o#o#o#o#####................",
    "...................................#########o#o#o#o#o#######o#o#o#o#####.................",
    ".....................................##########o#o#o#o###o#o#o#o#######..................",
    ".......................................###########o###o###o###o######....................",
    "..........................................###########o#o#o##########.....................",
    ".............................................#####################.......................",
    "................................................################.........................",
    "...................................................##########............................"
  ] };

  const hinge = { x: 24, y: 45, rows: [
    "................#................",
    "...........###########...........",
    ".........###############.........",
    ".......###################.......",
    "......######ooooooooo######......",
    ".....#####oooooooooooo######.....",
    "....####ooooooooooooooooo####....",
    "...####ooooooo#o###oooooo#####...",
    "...###ooooo#o#o###o#o#ooooo###...",
    "..####oooo#o#########o#ooo#####..",
    "..####ooo#o#####o#####o#o#o####..",
    ".####ooo#####o#o#o#o###o###o####.",
    ".###ooooo###ooooooooo###o#o#o###.",
    ".###oooo###ooooooo#o#o###o#o####.",
    ".###ooo#o##ooooooooooo##o#o#o###.",
    ".###oooo###ooooooo#o#o#####o####.",
    "####ooo###ooooooooooooo###o#o####",
    ".###oooo###o#o#o#o#o#o###o#o####.",
    ".###ooo#o##ooooooooooo##o#o#o###.",
    ".###oooo###o#o#o#o#o#o#####o####.",
    ".###ooooo###ooooooooo###o#o#o###.",
    ".####ooo#o###o#o#o#o###o#o#o####.",
    "..####o#o#o#####o#####o#o#o####..",
    "..#####o###o###########o#######..",
    "...###o#o#o#o#o###o#o#o#o#o###...",
    "...####o#o#o#o#o#o#o#o#o#o####...",
    "....####o#o#o#o#o#o#o#o#o####....",
    ".....######o###o###o########.....",
    "......######o#o#o#o#o######......",
    ".......###################.......",
    ".........###############.........",
    "...........###########...........",
    "................#................"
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
    const lift=pulse(frame%64,6,16,29,43);
    paint(helm);
    rotate(visor,40,61,-.043*R(5*lift));
    paint(hinge);
    return canvas;
  };
})();
return helmet_mono;
},
function(){
const breastplate_mono = (() => {
  // 鉄の鎧　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const steel = { x: -3, y: 3, rows: [
    "....................................###########.................................###########....................................",
    "..................................###############.............................###############..................................",
    ".................................#################...........................#################.................................",
    ".................................##################.........................##################.................................",
    "................................####oo+ooo+ooo#####.........................####oo+ooo+ooo#####................................",
    "................................####o+o#o+o+o+o#####.......................#####o+o+o+o#o+o####................................",
    "................................####+o###ooo+o+o#####.....................#####o+o+ooo###o+####................................",
    "...........................#########o#####ooo+o+o#####...................#####o+o+ooo#####o#########...........................",
    "........................############o#####ooooooo######.................######+oooooo#####+############........................",
    "......................##############o+#####oooo+o+#####.................#####+o+oooo#####+o##############......................",
    "....................################ooo#####oooo+o+#####...............#####+o+oooo#####+o+################....................",
    "..................###########+o+###+o+oo####ooooo+o+######...........######+o+ooooo####+o+o+###+o+###########..................",
    ".................#########+o+o+o###ooo#o#####ooooo+oo######.........######+ooooooo#####o#o+o###o+o+o+#########.................",
    "................#######+++o+++o+###+##########ooooo+o+###################+o+ooooo##########+###+++o+++o+#######................",
    "..............#######o+o+o+oooo#######o########ooooo+o+#################+o+ooooo########o#######oooo+o+o+o#######..............",
    ".............#######o+o+o+ooo+o######+oo##o#####ooooo+o+###############+o+o+ooo#####o##oo+######o+ooo+o+o+o#######.............",
    "............######+o+o+oooooooo#####ooooo##o#####ooooo+ooo###########o+ooooooo#####o##ooooo#####oooooooo+o+o+######............",
    "...........######+o+++o+ooooooo###o##+o+##o+######ooooo+o+o+#######+o+o+ooooo######+o##+o+##o###ooooooo+o+o+++######...........",
    "...........#####+o+oooooooooooo###+###o###ooo######ooooo+o+o+o+o+o+o+o+ooooo######+o+###o###+###oooooooooooo+o+#####...........",
    "..........#####+o+ooooooooooooo###o+#####+ooo+######ooooo+o+o+o+o+o+o+ooooo######+o+o+#####+o###ooooooooooooo+o+#####..........",
    ".........#####+o+ooooooooooooo####+ooo#oooooooo######ooooooooo+ooo+ooooooo######oo+ooo+o#o+oo####ooooooooooooo+o+#####.........",
    "........######o+++ooooooooo+o+####o+o+o+o+o+o+o+#######ooooooooooooooooo#######+o+o+o+o+o+o+o####+o+ooooooooo+o++######........",
    "........#####o+ooooooooooooooo####+ooooooooooooooo#######ooooooooooooo########+o+o+o+o+o+o+o+#####oooooooooooooo+o#####........",
    ".......#####o+ooo+ooooooo+ooo####+o+o+ooo+ooo+ooo+o########ooooooooo########o+o+o+o+o+o+o+o+o#####ooo+ooooooo+ooo+o#####.......",
    ".......####o+ooooooooooooooo#####o+ooooooooooooooooo#######################ooo+ooo+ooo+ooo+ooo+####ooooooooooooooo+o####.......",
    "......#####+++o+ooooo+o+o+o#####o+o+o+o+o+o+o+o+o+o+o+#######o############o+o+o+o+o+o+o+o+o+o+o#####o+o+o+ooooo+o+o+#####......",
    "......####+oooooooooooooooo####o+o+ooooooooooooooooooooo####ooo#########+o+o+o+o+o+o+o+o+o+o+o+o#####ooooooooooooooo+####......",
    ".....#####o+o+ooo+ooo+ooo+####o+o+ooo+ooo+oooooooooooooooo##ooo#######o+o+o+o+o+o+o+o+o+o+o+o+o+o####+ooo+ooo+ooo+o+o#####.....",
    ".....####o+oooooooooooooo####o+oooooooooooooooooooooooooooooooo##o+ooo+ooooooooooo+ooo+ooo+ooo+ooo####oooooooooooooo+o####.....",
    "....#####+o+o+o+o+o+o+o+o####+o+o+o+o+ooooooooooooooooooooo+ooo##+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+o####+o+o+o+o+o+o+++#####....",
    "....#####ooooooooooooooo####+o+oooooooooooooooooooooooooooooooo##o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+####ooooooooooooooo#####....",
    "....####o+ooo+ooo+ooo+oo###+o+ooo+ooooooooooooooooooo+ooo+ooooo##+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+####o+ooo+ooo+ooo+o####....",
    "...#####+ooooooooooo+o+####oooooooooooooooooooooooooooooooooooo###+ooo+ooo+ooo+ooo+ooo+ooooooo+ooo+o####+o+ooooooooooo+#####...",
    "...####+++o+o+o+++o#######o+o+o+o+ooooooooo+o+o+o+o+o+o+o+o+ooo###o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o#######++o+++o+o+o+####...",
    "...####o+o+o+o############+oooooooooooooooooooooooooooooooooooo###+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+############o+o+o+o####...",
    "..#####+o+###############+ooo+ooooooooooo+ooo+ooo+ooo+ooo+ooooo###o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+###############+o+#####..",
    "..#####o###########o+####o+oooooooooooooooooooooooooooooooooooo###+o+o+ooo+ooo+ooo+ooo+ooo+ooooooo+ooo####+o###########o#####..",
    "..############o+++ooo####+o+o+ooooooo+o+o+o+o+o+o+o+o+o+o+o+ooo###o+++++o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o###ooo+o++############..",
    ".##########o+ooooooo+###+oooooooooooooooooooooooooooooooooooooo###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+ooooooo+o##########.",
    ".#######o+oo#oo+o+o+####o+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+ooooo###o+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o+oo#oo+o#######.",
    ".#####+ooo#####o+o+o####ooooooooooooooooooooooooooooooooooooooo###+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+####o+o+o#####ooo+#####.",
    ".####+oo++##o##+++o+####o+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+ooooo###o+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+++o+##o##+ooo+####.",
    ".####o+o+##ooo##+o+o###oooooooooooooooooooooooooooooooooooooooo###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o+o+##ooo##+o+o####.",
    ".####+o+o+##o##########+o+ooo+ooo+ooooooooooooooooooooooooooooo###o+++++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+o+##########o##+o+o+####.",
    "#####o+o+##############oooooooooooooooooooooooooooooooooooooooo###+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o##############+o+o#####",
    "#####+#################+o+o+o+o+ooooooooooooooooooooooooooooooo###o+++++o+o+o+o+o+o+o+o+o+o+o+o+o+++++o+#################+#####",
    "###############o+o+####oooooooooooooooooooooooooooooooooooooooo####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o###############",
    "####o+###+o+o+o+o+o####oo+ooooooooooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+o+o+++++o+####o+o+o+o+o+###+#####",
    ".#####+o+o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooo###o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o####+o+o+o+o+o+o+#####.",
    ".#######++o+++o+++o####+o+ooooooooooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+o+o+++++o+####++o+++o+++o#######.",
    "..########+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o+o+o+########..",
    "...##########+o+o+o####oo+ooooooooooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+o+++++++o+####o+o+o+##########...",
    ".....###########+o+####ooooooooooooooooooooooooooooooooooooooo+o###o+o+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o####+o+###########.....",
    ".......################+o+ooooooooooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+o+++++++o+################.......",
    ".........##############ooooooooooooooooooooooooooooooooooooooo+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##############.........",
    "...........############+o+ooooooooooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+o+++++++o+############...........",
    "..............#########ooooooooooooooooooooooooooooooooooooooo+o###o+o+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o#########..............",
    ".................#######o+ooooooooooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+++++++++o#######.................",
    "...................#####oooooooooooooooooooooooooooooooooooooo+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####...................",
    "...................#####o+ooo+ooo+ooooooooooooooooooooooooooooo+###+++++o+o+o+o+o+o+o+o+o+o+o+++++++++o#####...................",
    "....................####oooooooooooooooooooooooooooooooooooooo+o###o+o+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+####....................",
    "....................####o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooo###o+++++o+o+o+o+o+o+o+o+o+o+o+++++++++#####....................",
    "....................#####ooooooooooooooooooooooooooooooooooooo+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####....................",
    ".....................####+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooooooo###o+++++o+o+o+o+o+o+o+o+o+o+++++++++o+####.....................",
    ".....................#####oooooooooooooooooooooooooooooooooooo+###+o+o+ooo+ooo+ooo+ooo+ooo+o+o+o+o+oo#####.....................",
    ".....................#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo###o+++++o+o+o+o+o+o+o+o+o++++++++#++o#####.....................",
    "......................####+oo##oooooooooooooooooooooooooooooooo###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o+####......................",
    "......................#####o####o+ooo+ooo+ooo+ooo+ooo+ooo+ooooo###o+++++o+o+o+o+o+o+o++++++++++###++#####......................",
    "......................#####oo####oooooooooooooooooooooooooooooo###+o+o+ooo+ooo+ooo+ooo+o+o+o+####o+o#####......................",
    ".......................####+o+####ooooo+o+o+o+o+o+o+o+o+o+o+ooo###o+++++o+o+o+o+o+o++++oo+++####++o+####.......................",
    ".......................#####+oo####oooooooooooooooooooooooooooo###+o+o+o+o+o+o+o+o+ooooo+o+####o+o+#####.......................",
    ".......................#####o+oo#####+ooooooo+ooo+ooo+ooo+ooooo###o+++++o+o+o+o+ooo++++++#####++++o#####.......................",
    "........................####oooooo######ooooooooooooooooooooooo###+ooo+ooo+ooooo+o+o+o#######o+ooo+####........................",
    "........................#####+o+o+o########+o+ooooo+o+o+o+o+ooo###o+o+o+ooooo++++++#########o+o+o+#####........................",
    ".......................######o+o+oooo#########ooooooooooooooooo###+o+ooooo+o+o+##########o+o+o+o+o######.......................",
    ".......................######+o+o+o+o+oo#########+ooo+ooo+ooooo###ooooo+o+++##########o+o+o+o+o+o#######.......................",
    "......................####+#####oo+ooo+oooo#########oooooooooooooooooo+oo##########ooo+ooo+ooo+#####+####......................",
    "......................####o########+o+o+o+o+o+#########+o+o+ooo##+o+o+##########o+o+o+o+o+o+########+####......................",
    "......................###oooo#########+o+o+o+oooo#########ooooo##o+##########o+o+o+o+o+o+#########+o+o###......................",
    ".....................####+o+o+o##########+o+o+o+o+oo#########oo###########o+o+o+o+o+o+##########o+o+o+####.....................",
    ".....................###+o+o+oooo###########oo+ooo+oooo###############+ooo+ooo+ooo+###########+ooooo+o####.....................",
    "......................#####+++o++ooo##########o+o+o+o+o+o+#########+o+o+o+o+o+o+###########ooooo++o######......................",
    ".......................########o+o+o+ooo#########o+o+o+o+oooo####o+o+o+o+o+o+o#########ooooo+o+o########.......................",
    "........................##########o+o+o+o+##########o+o+o+o+oo###+o+o+o+o+o##########oo+o+o+###########........................",
    "........................###o+#########+o+o+o+##########ooo+ooo+#oo+ooo+o##########+o+o+o+#########+o###........................",
    ".......................####+++o+##########o+++o+##########o+o+o+o+o+o##########+++o++#########o+++o+####.......................",
    ".......................###+o+ooooooo###########o+o+##########o+o+o##########+o+o+##########o+o+o+o+o####.......................",
    "......................####o+o+ooo+ooo+oo############o#####################o+###########+o+o+o+o+o+o+o####......................",
    "......................####+oooooooooooooooooo######################################o+o+o+o+o+o+o+o+o+####......................",
    "......................###+o+o+o+o+o+o+o+o+o+o+o+o##############################+++o+++o+++o+++o+++o+++###......................",
    ".....................####o+o+o+ooooooooooooooooooooooo####################+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.....................",
    ".....................###o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oo########o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+####.....................",
    "......................#####o+o+o+ooooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+######......................",
    ".......................########+++o++oooooo+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++ooooo+++o+########.......................",
    "........................##########+o+o+o+ooooo+ooooooooooooooo+o+o+o+o+o+o+o+o+o+ooooo+o+o+o###########........................",
    "........................###+o#########o+o+o+o+ooooo+o+ooo+ooo+o+o+o+o+o+o+o+ooooo+o+o+o+o#########o+###........................",
    ".......................####o+o+o##########+o+o+o+o+ooooo+ooooo+o+o+o+ooooooo+o+o+o+o+#########+o+o+o####.......................",
    ".......................###o+++o+o+o+###########+++o+++o+oooo++o++oooooo+++o+++o++##########+++o+++o+####.......................",
    "......................####+ooooooooooooo############+o+o+o+ooooooo+o+o+o+o+o###########o+o+o+o+o+o+o+####......................",
    "......................####ooo+ooo+ooo+ooo+ooo#############o+o+o+o+o+o+#############+o+o+o+o+o+o+o+o+o####......................",
    "......................###oooooooooooooooooooooooo##############################o+o+o+o+o+o+o+o+o+o+o+o###......................",
    ".....................####+o+++o+o+o+o+o+o+o+o+o+o+o+o+####################o+++o+++o+++o+++o+++o+++o+++####.....................",
    ".....................###+o+o+ooooo+ooooooooooooooooooooooooo########+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o####.....................",
    "......................#####+o+o+ooooo+o+o+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooo+o######......................",
    ".......................########o+o+o+ooooo+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+ooooooo+o+o########.......................",
    "........................##########o+++o+++ooooo+o+o+o+o+o+o+o+o+++o+++o+++o+++o++oooooo+++o+###########........................",
    "..........................############+o+o+o+ooooooo+ooooooooo+o+o+o+o+o+o+ooooooo+o+o+o+############..........................",
    ".............................#############o+o+o+o+ooooooo+ooo+o+o+o+o+ooooooo+o+o+o+o#############.............................",
    "................................###############o+o+o+o+ooooo+o+o+ooooooo+o+o+o+o+#############.................................",
    "....................................################++o+++o+ooooooo+++o+++o+###############....................................",
    "........................................##################+o+o+o+o+o+o#################........................................",
    ".............................................######################################............................................",
    ".................................................##############################................................................",
    "......................................................####################.....................................................",
    "............................................................########..........................................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64, line=(t-6)*4-3;
    paint(steel,0,0,(x,y,c)=>{
      const d=x+R(y/2)-line;
      const shine=t>=6&&t<44&&((d>=0&&d<6)||(d>=12&&d<18));
      dot(x,y,c==='+'&&shine?'o':c);
    });
    return canvas;
  };
})();
return breastplate_mono;
},
function(){
const boot_mono = (() => {
  // 革のブーツ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const boot = { x: 5, y: -2, rows: [
    "...........#################################......................................................................",
    ".....#################################################............................................................",
    "...##########################################################.....................................................",
    "..###############################################################.................................................",
    "..##################o#o#o#o#o#o#o#o################################...............................................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooo##################..............................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................................",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.............................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o######.............................................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............................................",
    ".#####o#ooo#ooooooooooooooooooooooooooo#ooooooo#ooo#o#o#o#o#o#o######.............................................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####.............................................",
    ".#####o#o#ooooooooooooooooooooooooooo#ooo#ooooooo#ooo#o#o#o#o#o######.............................................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............................................",
    ".#####o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.............................................",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####.............................................",
    ".#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######.............................................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............................................",
    ".#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.............................................",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####.............................................",
    "######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.............................................",
    "#####ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#####.............................................",
    "######o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o######.............................................",
    "#####o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#ooo#ooo#####.............................................",
    "######o#o#o#o#o#########o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o######.............................................",
    "#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#####.............................................",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o#######o######.............................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####.............................................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............................................",
    "#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####.............................................",
    "######o###o###o###o#o#o#######################o#o#o###o###o###o######.............................................",
    "#####o#o#o#o#oo#######################################oo#o#o#o#o#####.............................................",
    "######o#o###################################################o#o######.............................................",
    "#####################################################################.............................................",
    ".###################################################################..............................................",
    ".############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..............................................",
    "..########o########################################################...............................................",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................................................",
    "......####o###############o#o#o#o#o#o###########################..................................................",
    "......#####o#o#o#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o######..................................................",
    "......###########oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................................",
    ".....######o#o#ooooooooooooooooooooooooooooooooooooooo#o#o######..................................................",
    ".....#########o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................................",
    ".....######o#ooooooooooooooooooooooooooooooooooooooooo#o#o######..................................................",
    ".....#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................................",
    ".....######o#ooooooooooooooooooooooooooooooooooooooo#o#o#o######..................................................",
    ".....#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................................",
    ".....######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.................................................",
    ".....#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................................................",
    ".....######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######...............................................",
    ".....#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............................................",
    ".....######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######..............................................",
    ".....#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............................................",
    ".....######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####.............................................",
    ".....#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................................",
    ".....######ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o######............................................",
    ".....#####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####............................................",
    ".....######ooooooo##ooooooooooooooooooooooo######ooo#o#o#o#o#o#o######............................................",
    ".....#####o#o#o#o#######o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#####............................................",
    "....#####o#ooooooo#########oooooooooo#########oooooooo#o#o#o#o#o#####.............................................",
    "...#####o#o#o#o#o#o#############o###########ooo#o#o#o#o#o#o#o#o#o####.............................................",
    "..#####o#o#ooooooooooooo#################ooooooooooooooo#o#o#o#o#####.............................................",
    "..####o#o#o#o#o#o#o#o#o#o#o###########ooooo#o#o#o#o#o#o#o#o#o#o######.............................................",
    ".####o#o#o#o#oooooooooooooooooo###ooooooooooooo########ooo#o#o#o#####.............................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#########o#o#o#o#o#o#o#####............................................",
    ".######o#o#o#o#o#o#ooooooooooooooooooooo##########oooooooooo#o#o#o#####...........................................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#####..........................................",
    "..#####o#o#o#o#o#o#o#o#oooooooooo############ooo#o#o#o#o#o#o#o#o#o######..........................................",
    "..######o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#######........................................",
    "..#####o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o########......................................",
    "...#####o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...................................",
    "...####o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#############...............................",
    "...#####o#o#o###################o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o##################.........................",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o###################.....................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o####################.................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o####################..............",
    "....####o#o###########o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################............",
    "...######################o#o#o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o##############..........",
    "...#########################o#o#o#o#ooo#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........",
    "...####o#####o#o#o#o#o#######o#o#o#o#oooooooooo################ooooooooooooooooooo#o#o#o#o#o#o#o#o########........",
    "..######o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    "..#####o#o#o#o#o#o#o#o#o#o#####o#ooooooooooo#######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######......",
    "..####o#o#o#ooooooooooo#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o######.....",
    ".######o#o#o#o#o#o#o#ooooo#o#####o#o#ooooooo##ooooooooooooooooooooooooooooooooooooo##ooooooooooooooo#o#o#####.....",
    ".#####o#o#o#o#o#o#o#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo#o#o#o#####....",
    ".####o#o#o#o#o#o#o#o#o#o#ooo#o#####o#o#ooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooo#o#o####....",
    ".#####o#o#o#o#o#o#o#o#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o#o######...",
    "#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o#o#o#ooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooo#o#####...",
    "######o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooo#o#o#ooooooooo#o#o#####..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#ooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooo#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#oooooooooooooooooooooooo#oooooooooooooooooooooooooooooo#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#oooooooooooooo##ooooooooooooooooooooooooooooo#o#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o######",
    "####o#o#o#o#o#ooooooooooooo#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#######.",
    ".#####o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o########.",
    ".##################################################o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    "..######################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.",
    "..##################################oo#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..",
    "..################################o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#################..",
    "..###############################ooo#ooo#ooo#ooo#o##############################################################..",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###############################################o#o#######..",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo###########o#ooo#ooo#ooo#oo######################################ooo#o#######...",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o###########################o#o#o#o#o##########...",
    ".######################################################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############...",
    ".###########################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############....",
    ".################################################################o#ooo#ooo#ooo#ooo############################....",
    ".########ooooooooooooooooo###################################################################################.....",
    ".###########################################################################################################......",
    ".#####################################...#################################################################........",
    ".#####################################........#########################################################...........",
    ".#####################################.............#################################################..............",
    "..###################################..................##########################################.................",
    "..###################################.........................#############################.......................",
    "...#################################..............................................................................",
    ".....#############################................................................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 27, 1, 1);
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
    const t=frame%56;
    const lift=pulse(t,3,11,14,22)+.58*pulse(t,23,29,30,36);
    for(let y=boot.y-12;y<boot.y+boot.rows.length;y++){
      const slide=R((105-y)*lift*.103);
      for(let i=0;i<boot.rows[0].length;i++){
        const x=boot.x+i;
        const row=boot.rows[y-boot.y+R(max(0,94-x)*.107*lift)];
        if(row)dot(x+slide,y,row[i]);
      }
    }
    return canvas;
  };
})();
return boot_mono;
},
function(){
const glove_mono = (() => {
  // 革の手袋　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const palm = { x: 5, y: 35, rows: [
    ".......................................................................#####....................................",
    "..............................................................################..................................",
    ".....................................................##########################.................................",
    "............................................###################################.................................",
    "....................................############################################................................",
    "..........................############################################o###o#####.................#####..........",
    "..................#########################################o#o#o#o#o#o#o#o#o####...............#########........",
    ".........#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#####.............#############......",
    "....#####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........###############.....",
    "..################################o###o###o###o###o###o###o###o###o###o###o######..........#################....",
    ".######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........#######o#o#o#######...",
    ".#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........#######o#o#o#o######...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#####.......#######o#o#o#o#o######..",
    "######o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o######......#######o###o#o#o#######..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#####......####o#o#ooooo#ooo#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....######o#ooooo#o#o#o#o####.",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######...######o#ooooooooooo#o#####.",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...#####o#ooooo#o#o#o###o#####",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..#####o#ooooo#ooo#ooo#o######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.#####o#ooooo#o#o#o#o#o#o#####",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###########ooooooooooooooo#o######",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############ooooo#o#o#o#o#o###o#####",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#########ooooo#ooo#ooo#ooo#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooo#o#o#o#o#o#o#o######.",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####o#ooooooooooooooooo#o#o#####.",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#ooo#o#o#o#o#o#o#o#######..",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o######..",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "#####o#o#ooooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######oo##ooooooooooooooo#o#o#####...",
    "######o###o#o#o###o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o#o###o#o#o#o#o#o#o###o######...",
    "#####o#o#oooooo###oooooo#o#o#o#o#ooooooooooooooooo#o#ooooooooooooo#o#o########oo#ooo###o#ooo#ooo#o#o#o######....",
    "######o#o#o#o#o###o#ooo#o###o###o###o#o#o#o#o###o###o###o#o#o#o#o#o#########o#o#o#o#o###o#o#o#o#o#o#o#o#####....",
    ".####o#o#oooooo###oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#######ooooooooooooooo#ooooooo#o#o#o#####.....",
    ".#####o###o#o#o###o#o#o#o#o#o#o#o#################o#o#o#o#o###o#########o#o#o#o#o#o#o#o#o#o#o#o###o########.....",
    ".####o#o#o#oooo###oooooooooooooooooooo#o#o#ooooooooooooooooo#o#o#####ooo#ooooooo#ooo#ooo#ooo#o#o#o#o######......",
    ".#####o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".######o#o#oooo###oooooooooooooooooooooooooooooooooooooooo#o#o####oooooooooooooooooooooooooo#o#o#o#o#####.......",
    ".#####o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#ooo#o#o#o#o#o#o#o#o#o#o###o###o#####........",
    "..#####o#o#ooooo###ooooooooooooooooooooooooooooooooooooo#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######........",
    "..####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..#####o#o#o#ooo###ooooooooooooooooooooooooooooooooooo#o#o####oooooooooooooooooooooooooo#o#o#o#o######..........",
    "..########o###o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######ooo#o#o#o#o#o#o#o#o#o#o#o###o###o#######..........",
    "..#####o#o#o#oooo###oooooooooooooooooooooooooooooooo#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######...........",
    "...#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............",
    "...######o#o#o#ooo###ooooooooooooooooooooooooooooo#o#o#o###ooooooooooooooooooooo#o#o#o#o#o#o#######.............",
    "...#######o###o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo#o#o#o#o#o#o###o###o###o###o#######..............",
    "....#####o#o#o#oooo####ooooooooooooooooooooooooooo#o#o####oooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######...............",
    "....####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "....#####o#o#o#o#oooo####ooooooooooooooooooooooo#o#o#####ooooooooooo#o#o#o#o#o#o#o#o#o#o#######.................",
    ".....#####o###o###o#o#####o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o###o###o###o###o###o#######..................",
    ".....######o#o#o#o#oooo####ooooooooooooooooooooo#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######...................",
    ".....#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#########....................",
    "......#####o#o#o#o#o#oooo####ooooooooooooooooo#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o########......................",
    "......########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o##########.......................",
    ".......####o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........................",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........................",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.............................",
    "........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########...............................",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................................",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................................",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    "..........########o###o###o###o###o###o###o###o###o###o###o###o###o########.....................................",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......................................",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................................",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................................",
    ".............#####o###o###o###o###o###o###o###o###o###o###o###o###o######.......................................",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........................................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........................................",
    "................#######################################################.........................................",
    ".................######################################################.........................................",
    "..................####################################################..........................................",
    "...................##################################################...........................................",
    ".....................##############################################............................................."
  ] };

  const small = { x: 3, y: 20, rows: [
    ".........####............",
    "......#########..........",
    ".....###########.........",
    "....#############........",
    "...#####o#o#o#####.......",
    "..#####o#o#o#o#####......",
    ".#####o#ooo#o#o#o###.....",
    ".####o#ooooooo#o#####....",
    "####o#o#ooo#o#o#o#####...",
    "#####ooooooooo#o#o####...",
    "####o#ooooo#ooo#o#o###...",
    "###o#ooooooooooo#o#####..",
    "####o#ooo#o#o#o#o#o####..",
    "###o#ooooooooooo#o#####..",
    "####ooooooo#ooo#o#o####..",
    "#####ooooooooooo#o#o###..",
    "####o#ooo#o#o#o#o#o####..",
    "#####ooooooooooo#o#o###..",
    "####o#o#ooo#ooo#o#o####..",
    "#####ooooooooooo#o#o###..",
    "####o#o#o#o#o###o#o####..",
    ".####oooo#####oo#o#o####.",
    ".###o#o###o#ooo#o#o#####.",
    ".####ooooooooooo#o#o####.",
    ".###o#o#ooo#o#o#o#o#####.",
    ".####ooooooooooo#o#o####.",
    ".###o#o#ooo#ooo#o#o#####.",
    ".####o#ooooooooo#o#o####.",
    ".#####o#o#o#o#o#o#o#o###.",
    ".####o#ooooooooo#o#o####.",
    ".#####o#ooo#ooo#o#o#o###.",
    ".####o#o#o#o#####o#o####.",
    ".#####o#######o#o#o#o####",
    "..###o#o#o#o#o#o#o#o#####",
    "..####o#o#o#o#o#o#o#####.",
    "..###o#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o#####...",
    "...######o#o#o#######....",
    "....################.....",
    ".....#############.......",
    "......###########........"
  ] };

  const fourth = { x: 21, y: 8, rows: [
    "..........#####...........",
    "........#########.........",
    "......#############.......",
    ".....###############......",
    "....######o#o#o######.....",
    "...####o#o#o#o#o#o####....",
    "..####o#o#ooo#o#o#o####...",
    "..###o#o#ooooooo#o#o###...",
    ".#####o#o#ooo#o#o#o#####..",
    ".####o#ooooooooo#o#o#####.",
    "####o#ooooooo#ooo#o#o####.",
    "#####ooooooooooo#o#o#o###.",
    "####o#ooooo#o#o#o#o#o####.",
    "#####ooooooooooooo#o#o###.",
    "####o#ooooooo#ooo#o#o####.",
    "#####ooooooooooooo#o#o###.",
    "####o#ooooo#o#o#o#o#o####.",
    "#####ooooooooooo#o#o#o###.",
    "####o#ooo#ooo#ooo#o#o####.",
    "#####ooooooooooo#o#o#o###.",
    "####o#o#o#o#o#####o#o####.",
    "#####ooooo#####o#o#o#o###.",
    "####o#o###ooo#ooo#o#o####.",
    "#####ooooooooooo#o#o#o###.",
    "####o#o#ooooo#o#o#o#o####.",
    "#####ooooooooooo#o#o#o###.",
    "####o#ooo#ooo#ooo#o#o####.",
    ".####ooooooooooo#o#o#o####",
    ".###o#o#ooo#o#o#o#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#ooooooo#ooo#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#o#ooo#o#o#o#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#ooooooo#ooo#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#o#ooo#o#o#o#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#ooooooo#ooo#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#o#ooo#o#o#o#o#o#####",
    ".####ooooooooooo#o#o#o####",
    ".###o#ooo#ooo#o#o#o#o#####",
    ".####o#o#o#o#####o#o#o####",
    ".###o#o#o#####o#o#o#o#####",
    ".####o#o#o#o#o#o#o#o#o####",
    ".###o#o#o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#o#o####..",
    ".###o#o#o#o#o#o#o######...",
    "..#######o#o#o########....",
    "...##################.....",
    "....###############.......",
    "......###########........."
  ] };

  const middle = { x: 41, y: -1, rows: [
    "..........#####..........",
    "........#########........",
    "......#############......",
    ".....###############.....",
    "....#####o#o#o#o#####....",
    "...#####o#o#o#o#o#####...",
    "..#####o#ooooo#o#o#####..",
    "..####o#o#ooo#o#o#o####..",
    ".####o#ooooooooo#o#o####.",
    ".###o#o#ooooo#o#o#o#o###.",
    "#####o#ooooooooo#o#o#####",
    "####o#ooooooo#ooo#o#o####",
    "#####ooooooooooo#o#o#####",
    "####o#ooooo#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooooooo#ooo#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#ooo#o#o####",
    "###o#ooooooooo###o#o#####",
    "####o#o#o#####o#o#o#o####",
    "###o#oo###oooooo#o#o#####",
    "####o#ooo#ooooooo#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#ooo#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#ooo#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooo#o#o#####",
    "####o#ooo#ooo#o#o#o#o####",
    "###o#o#o#o#o#####o#o#####",
    "####o#o#####o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#####.",
    "###o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#####...",
    ".######o#o#o#o#######....",
    "..##################.....",
    "...###############.......",
    ".....###########........."
  ] };

  const index = { x: 61, y: 7, rows: [
    "............#####..........",
    "..........#########........",
    "........#############......",
    ".......###############.....",
    "......#####o#o#o#o#####....",
    ".....#####o#o#o#o#o#####...",
    "....#####o#ooooo#o#o####...",
    "...#####o#ooooooo#o#o####..",
    "...####o#ooooooooo#o#o####.",
    "..####o#o#ooooo#o#o#o#o###.",
    "..#####ooooooooooo#o#o####.",
    "..####o#ooooo#ooo#o#o#o####",
    "..###o#ooooooooooo#o#o#####",
    "..####o#ooooo#o#o#o#o#o####",
    "..###o#ooooooooooo#o#o#####",
    "..####ooooooo#ooo#o#o#o####",
    ".####o#ooooooooooo#o#o####.",
    ".#####o#ooo#o#o#o#o#o#o###.",
    ".####o#ooooooooooo#o#o####.",
    ".#####ooo#ooo#ooo#o#o#o###.",
    ".####o#oooooooo####o#o####.",
    ".#####o#o#o#####o#o#o#o###.",
    ".####o#o###ooooooo#o#o####.",
    ".#####ooo#ooooooo#o#o#o###.",
    ".####o#ooooooooooo#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o###.",
    ".####o#ooooooooooo#o#o####.",
    ".###o#ooo#ooo#ooo#o#o#####.",
    ".####ooooooooooo#o#o#o####.",
    ".###o#o#ooo#o#o#o#o#o#####.",
    ".####ooooooooooo#o#o#o####.",
    ".###o#ooooooo#ooo#o#o#####.",
    ".####ooooooooooo#o#o#o####.",
    ".###o#o#ooo#o#o#o#o#o#####.",
    ".####ooooooooooo#o#o#o####.",
    ".###o#ooooooo#ooo#o#o#####.",
    ".####ooooooooooo#o#o#o####.",
    ".###o#o#ooo#o#o#o#o#o#####.",
    ".####ooooooooooo#o#o#o####.",
    "####o#ooooooo#o#o#o#o#####.",
    "#####ooooooooooo#o#o#o###..",
    "####o#o#o#o#o#o#o#o#o####..",
    "#####ooooooooooo#o#o#o###..",
    "####o#ooo#ooo#o#o#o#o####..",
    "#####o#o#o#o#####o#o#o###..",
    "####o#o#####o#o#o#o#o####..",
    "#####o#o#o#o#o#o#o#o#o###..",
    "####o#o#o#o#o#o#o#o######..",
    "#####o#o#o#o#o#o#o######...",
    "####o#o#o#o#o#o#o######....",
    ".######o#o#o#o########.....",
    "..##################.......",
    "...###############.........",
    ".....###########..........."
  ] };

  const cuff = { x: 17, y: 89, rows: [
    "......####################################################......",
    "....########################################################....",
    "...##########################################################...",
    "..############################################################..",
    ".######ooooooooooooooooooooooooooooooooooooo#ooooooooooooo#####.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#o####.",
    "#####oooooooooooooooooooooooooooooooooooooo###oooooooooooooo####",
    "####o#o#ooooooooooooooooooooooooo#o#o#o#o#o###o#o#o#o#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooo###oooooooooooooo####",
    "####o#ooooooooooooooooooooooooooo#ooo#ooo#o###ooo#ooo#ooo#o#####",
    "#####oooooooooooooooooooooooooooooooooooooo###oooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooo###oooooooooooooo####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#o#####",
    "#####oooooooooooooooooooooooooooooooooooooo###oooooooooooo#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####",
    "#####o#####################################################o####",
    "####o###########################################################",
    "#####o#####################################################o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#ooo#o#ooo#o#ooo#o#ooo#o#ooo#o#ooo#o#ooo#o#ooo#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..############################################################..",
    "...##########################################################...",
    "....########################################################....",
    "......####################################################......"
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
    const t=frame%64;
    paint(palm);
    [small,fourth,middle,index].forEach((part,i)=>{
      const curl=pulse(t,3+i*3,10+i*3,24+i*3,33+i*3);
      const scale=1-.38*curl;
      stretch(part,48,59,1,scale);
      if(curl>.28){
        const y=59+R((part.y-59)*scale);
        const x=part.x+6, end=part.x+part.rows[0].length-7;
        const joint=y+10+R(4*curl);
        stroke(x,joint,end,joint,1);
        stroke(x,joint-2,end-2,joint-2,0,'o');
        stroke(x+1,y+7,x+4,y+6,1,'o');
      }
    });
    paint(cuff);
    return canvas;
  };
})();
return glove_mono;
},
function(){
const cloak_mono = (() => {
  // マント　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 169;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cloth = { x: 2, y: 15, rows: [
    "..............................................................................##########.......................................",
    "..............................................................############################.....................................",
    "...............................................############################################....................................",
    "......................................######################################################...................................",
    "....................................#########################################################..................................",
    "...................................######################################o###o###o###o########.................................",
    "..................................####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................................",
    ".................................######o###o###o###o###o###o###o###o###o###o###o###o###o########...............................",
    ".................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............................",
    "................................#####o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..............................",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............................",
    "...............................########o###o###o###o###o###o###o###o###o###o###o###o###o###o######.............................",
    "...............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####.............................",
    "..............................#######o###o###o###o###o###o###o#o#o###o###o###o###o###o###o###o#####............................",
    "..............................####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#o#o#o#o#o#o#ooo#o######............................",
    ".............................######o###o###o#o#o#o#o###o###o#o#o#######o###o###o###o###o#o#o#######............................",
    ".............................#####o#o#o#o#ooooooooooo#o#o#o#ooooo#o###o#o#ooo#o#o#o#o#o#ooooo#o#####...........................",
    ".............................####o###o###o#o#o#o#o#o#o###o###o#o#o#######o#o#o###o###o###o#o#o######...........................",
    "............................######o#o#o#ooooooooooooo#o#o#o#ooo#ooo#####o#o#o#o#o#o#o#o#ooooo#o#####...........................",
    "............................#######o###o#o#o#o#o#o#o###o###o#o#o#o#########o###o###o###o#o#o###o#####..........................",
    "............................####o#o#o#ooooooooooooooo#o#o#oooooooo######o#ooo#o#o#o#o#o#ooooo#o######..........................",
    "............................#####o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#######o#o#o###o###o###o#o#o#######..........................",
    "...........................#####o#o#o#ooooooooooooo#o#o#o#o#ooo#oo######o#o#o#o#o#o#o#o#ooooooo#o####..........................",
    "...........................########o###o#o#o#o#o#o#o###o###o#o#o#o#########o#o#o###o###o#o#o#o#o######.........................",
    "...........................#####o#o#ooooooooooooooo#o#o#o#oooooooo########ooo#o#o#o#o#o#ooooooo#o#####.........................",
    "...........................######o###o#o#o#o#o#o#o###o###o#o#o#o#o#######o#o#o###o###o###o#o#o###o####.........................",
    "..........................######o#o#ooooooooooooooo#o#o#ooo#ooo#oo########o#o#o#o#o#o#o#ooooooo#o#####.........................",
    "..........................#####o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#########o#o#o#######o#o#o#o#o#######........................",
    "..........................######o#o#ooooooooooooooo#o#o#oooooooooo########ooo#ooo#o###o#ooooooooo######........................",
    "..........................#######o###o#o#o#o#o#o#o###o###o#o#o#o###########o#o#o#o###o###o#o#o#o#o#####........................",
    "..........................####o#o#ooooooooooooooo#o#o#o#ooo#ooooo#########o#o#o#o#o###o#o#ooooooo#o####........................",
    "..........................#####o###o#o#o#o#o#o#o###o###o#o#o#oooo##########o#o#o###o###o###o#o#o#######........................",
    ".........................#####o#o#ooooooooooooooo#o#o#o#ooooooooo##########oo#ooo#o#####o#ooooooo#o#####.......................",
    ".........................########o#o#o#ooooo#o#o#####o#o#o#o#oooo############o#o#o#######o#o#o#o#o######.......................",
    ".........................#####o#o#oooooooooooooo##o#o#o#ooo#ooooo###########o#o#o#o#o###o#ooooooo#o#####.......................",
    ".........................######o###o#o#ooooo#o#o###o###o#o#o#ooo###########o#o#o#o#o#######o#o#o#o#o####.......................",
    ".........................#####o#o#oooooooooooooo##o#o#ooooooooooo###########o#ooo#o#o###o#ooooooooo######......................",
    "........................#####o###o#o#o#ooo#o#o#o#####o#o#o#ooo#o#############o#o#o#######o#o#o#o#o#######......................",
    "........................######o#ooooooooooooooo###o#o#o#ooooooo#o###########o#o#o#o#o#####ooooooooo######......................",
    "........................#######o#o#o#o#ooo#o#o#####o###o#ooooooo#############o#o#o#o#######o#o#o#o#o#####......................",
    "........................######o#ooooooooooooooo###o#o#ooooooooooo###########o#ooo#o#o#####o#ooooooo#o#####.....................",
    "........................#####o###o#o#o#ooo#o#o#######o#o#ooooooo#############o#o#o###o#######o#o#o########.....................",
    "........................####o#o#oooooooooooooo####o#o#o#ooooooo#o###########o#o#o#o#o#######ooooooo#o#####.....................",
    ".......................########o#o#o#ooooo#o#o#####o###o#ooooooo#############o#o#o#o#######o#o#o#o#o######.....................",
    ".......................#####o#oooooooooooooooo####o#oooooooooooooo##########o#ooo#o#o#######ooooooooo#####.....................",
    ".......................######o#o#o#o#ooooo#o#o#######o#o#ooooooo#o###########o#o#o#o#o#######o#o#o#o#o#####....................",
    ".......................#####o#oooooooooooooooo####o#ooo#ooooooo#oo##########o#o#o#o#o#########ooooooo######....................",
    ".......................####o###o#o#o#ooo#o#o#######o#o#o#ooooooo#o###########o#o#o#o###########o#o#o#######....................",
    "......................######o#ooooooooooooooo#####o#oooooooooooooo##########o#ooo#ooo#########ooooooo#o####....................",
    "......................#######o#o#o#ooooo#o#o#####o###o#o#ooooooo#o###########o#o#o#o#o#########o#o#o#o######...................",
    "......................####o#o#ooooooooooooooo#####o#ooo#ooooooo#oo##########o#o#ooo#o#########ooooooooo#####...................",
    "......................#####o#o#o#o#ooooo#o#o#######o#o#o#ooooooo#o#############o#o#o###########o#o#o#o#o####...................",
    ".....................#####o#oooooooooooooooo######o#oooooooooooooo##########o#ooooooo#o#########ooooooo######..................",
    ".....................########o#o#o#ooo#o#o#o#####o###o#o#ooooo#o#o###########o#o#o#o#o###########o#o#o#######..................",
    ".....................#####o#ooooooooooooooo#######o#ooo#ooooooo#oo##########o#o#ooo#o#o#########ooooooo#o####..................",
    "....................#######o#o#o#ooooo#o#o#########o#o#o#ooooo#o#o#############o#o#o#############o#o#o#o######.................",
    "....................######o#ooooooooooooooo#######oooooooooooooooo##########o#ooooooo#o###########ooooooo#####.................",
    "....................#####o#o#o#o#ooooo#o#o#######o#o#o#o#ooooo#o#o###########o#o#ooo#o###########o#o#o#o#o#####................",
    "...................#####o#ooooooooooooooo#######o#o#ooo#ooooooo#oo##########o#o#o#o#o#o###########ooooooo######................",
    "...................########o#o#o#ooo#o#o###########o#o#ooooooo#o#o#############o#ooo#o#############o#o#o#######................",
    "...................#####o#ooooooooooooooo#######o#oooooooooooooooo##########o#ooo#ooo#o###########ooooooooo#####...............",
    "..................#######o#o#o#ooooo#o#o#########o#o#o#ooooooo#o#o###########o#o#ooo#o###############o#o#o######...............",
    "..................######ooooooooooooooo#########o#o#ooo#ooooooo#oo##########o#o#o#o#o#o#############ooooooo######..............",
    ".................######o#o#o#o#ooo#o#o#o#######o###o#o#ooooooo#o###############o#ooo#o#o#############o#o#o#o#####..............",
    ".................#####o#ooooooooooooooo#########ooooooooooooooooo###########o#ooo#ooo#o#############o#ooooooo#####.............",
    ".................####o###o#o#ooooo#o#o###########o#o#o#ooooo#o#o#############o#o#ooo#o#o#############o#o#o#o#o####.............",
    "................######ooooooooooooooo###########ooo#ooooooooooo#o###########o#o#o#ooo#o#o#############ooooooo######............",
    "................#######o#o#o#ooo#o#o###########o#o#o#ooooooo#o#o###########o###o#o#o#o#o###############o#o#o#######............",
    "...............#####o#ooooooooooooo#o#########o#ooooooooooooooooo###########o#ooo#ooo#ooo#############o#ooooooo#####...........",
    "..............#######o#o#o#ooooo#o###############o#o#ooooooo#o#o#############o#o#o#o#o#o#################o#o#o#######..........",
    "..............######ooooooooooooo#o###########o#ooo#ooooooo#ooo#############o#o#o#ooo#o#o###############o#ooooo######..........",
    ".............######o#o#o#o#o#o#o###############o#o#o#ooooo#o#o#o###########o###o#o#o#o#o###############o###o#o#o######.........",
    "............######o#ooooooooooo#o#############ooooooooooooooooo###########o#o#ooo#ooo#ooo###############o#o#ooooo#####.........",
    "............#####o#o#o#o#o#o#o###o###########o#o#o#ooooooo#o#o###############o#o#o#ooo#o#o###############o###o#o#o#####........",
    "...........#####o#ooooooooooo#o#o###########o#o#ooo#ooooooo#ooo###########o#o#o#o#o#o#o#o#o###############o#ooooooo#####.......",
    "..........#####o###o#o#o#o#o###o###########o#o#o#o#ooooooo#o#o#############o###o#o#ooo#o#o#################o###o#o#o#####......",
    ".........#######ooooooooooo#o#o#############oooooooooooooooooo############o#o#ooo#ooooooo#o###############o#o#o#oooo######.....",
    "........#########o#o#o#o#o###o###############o#o#ooooooo#o#o#o###########o###o#o#o#o#o#o#o###################o###o#o#######....",
    ".......#######ooooooooo#o#o#o#############o#ooo#ooooooo#ooo#o#############o#o#o#o#o#ooo#o#o#o###############o#o#o#ooo######....",
    "......#########o#o#o###o###o###############o#o#o#o#ooo#o#o#o###############o#o#o#o#o#ooo#o#o###################o###o#o######...",
    ".....#######ooooooooo#o#o#o###############oooooooooooooooooo##############o#o#ooo#ooo#ooo#ooo#################o#o#o#o#o######..",
    "....#########o#o#o###o###o###############o#o#o#o#o#o#o#o#o#o#############o###o#o#o#o#ooo#o#o#o###############o###o###o########.",
    "...#######ooooooo#o#o#o#o###############o#o#ooo#ooo#ooo#ooo#############o#o#o#o#o#o#o#ooo#o#o#################o#######o#o#####.",
    "..#################o###o###############o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o###########################o#######",
    ".#####################o###############o#oooooooooooooooooo##############o#o#o#ooo#ooo#ooo#ooo#o#####################o#o#######.",
    ".########################################o#o#o#o#o#o#o#o#o###############o###o#o#o#o#o#o#o#o#o###################o############.",
    "####o#o#o#o#o#o#o#####################o#ooo#ooo#ooo#ooo#o###############o#o#o#o#o#o#o#o#o#o#o#o###############o#o############..",
    ".######o###o###o###o###################o#o#o#o#o#o#o#o#o###############o###o#o#o#o#o#o#o#o#o#o#############o###o###########....",
    ".#######o#o#o#o#o#o####o############ooooooooooooooooooo###############o#o#ooo#ooo#ooo#ooo#ooo#########o#o#o#o###########.......",
    "..#######o###o###o###o##o############o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#####o###o###o###########..........",
    "...#######o#o#o#o#o#o#o##oo#######o#ooo#ooo#ooo#ooo#o#################o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o##########............",
    "....#######o###o###o###o##oo#######o#o#o#o#o#o#o#o#o###################o###o#o#o#o#o#o#o#########################..............",
    ".....#########o#o#o#o#o#o#ooo#####ooooooooooooooooo#o#####################ooo#ooo#o#o#o########################................",
    "......###########o###o###o##oo#####o#o#o#o#o#o#o#o###########################o#o#o###########################..................",
    "........################o#o#o#oo####ooo#ooo#ooo#o###########o#o#o#o#o#o####################################....................",
    "..........#################o###ooo#####o#o#o#o#########o###o###o###o###o#o#############o#################......................",
    "............################o#o#oooo###########oo###o#o#o#o#o#o#o#o#o#o#o#o#o#########o#######.................................",
    "...............##############o###o#oooo#####oooo#o###o###o#######o###o###o###o###o##########...................................",
    ".....................#########o#o#o#o#ooooooo###o#o#o###############o#o#o#o#o#o#o#o########....................................",
    "........................###########o###o###o###o#######################o###o###o##########.....................................",
    ".........................#########o#o#o#o#o#o#o#########################################.......................................",
    "...........................##############o#############################################........................................",
    ".............................###########################.........####################..........................................",
    "...............................#####################.................##############............................................",
    ".................................################.......................#########..............................................",
    "...................................###########................................................................................."
  ] };

  const neck = { x: 31, y: -2, rows: [
    "......................#######################............................",
    "..................################################.......................",
    "................####################################.....................",
    "..............########################################...................",
    "............################o#o#o#o#o#o#o###############.................",
    "...........##########ooo#ooo#ooo#ooo#ooo#ooo#ooo##########...............",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.............",
    ".........######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########............",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".......######ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#######..........",
    "......######o#o#o#o#o#o#o#oooo###########oooo#o#o#o#o#o#o#######.........",
    ".....######ooo#ooo#ooo##ooo##################ooo#o#ooo#ooo#######........",
    ".....#####o#o#o#o#o####oo######################ooo##o#o#o#o######........",
    "....#####ooo#ooo#oo##ooo#########################ooo#ooo#ooo######.......",
    "....####o#o#o#o#o###oo#############################oo###o#o#o######......",
    "...#####oo#o###o###oo################################oo#oo#########......",
    "...#####o#o#######o####################################o############.....",
    "..#####o#ooo#####o#############################################o#####....",
    "..######o#o###################################################o######....",
    "..#####ooo#oo################################################o#oo#####...",
    ".#####o#o#o#o###############################################o#o#o#####...",
    ".#####oo#ooo#ooo#########################################ooo#ooo#o#####..",
    ".#####o#o#o#oooooo######################################ooooo#o#o######..",
    "#####o#ooo#ooooooooo##################################oooooooo#ooo######.",
    "######o#o#o#o#ooooooo###############################ooooooo#o#o#o#o#####.",
    "#####ooo#o#o#ooo#ooooooo##########################oooooo#ooo#ooo#ooo####.",
    "######o#####o#o#o#ooooooo########################oooooo#o#o#o#o#o#o######",
    ".######o###o###ooo#ooooooo#o###o########o######ooooooo#ooo#ooo#ooo#o#####",
    ".###############o#o#o#################o#o#o#o#o#ooo#o#o#o#o#o#o#o#######.",
    "..#######o#o#o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.",
    "...#############################o#####o#o#o#o#o#o#o#o#o#o#o#o##########..",
    "....#####o#o###o###o###o###o#o###########o#ooo#ooo#ooo#ooo#o##########...",
    ".....#####o#o#############o#################o#o#o#o#o#o#o###########.....",
    "......#####o#ooo#o#o#ooo#######################o#ooo#ooo##########.......",
    "......######o#o#####o#############...#############o#o###########.........",
    ".......######o#ooo#o############.......#######################...........",
    "........######o#o############.............##################.............",
    ".........##################..................#############...............",
    "..........##############........................########.................",
    "...........##########..............................###...................",
    "............#######......................................................",
    "..............##........................................................."
  ] };

  const clasp = { x: 52, y: 11, rows: [
    "..............#.............",
    ".............###............",
    "............#####...........",
    "...........#######..........",
    "..........#########.........",
    ".........####oo#####........",
    "........####oooo#####.......",
    ".......####oooooo#####......",
    "......####oooooooo#####.....",
    ".....####oooooooooo#####....",
    "....####oooooooooooo#####...",
    "...####oooooooooooooo#####..",
    "..####oooooooooooooooo#####.",
    ".####oooooooooooooooooo#####",
    "####o#ooo#ooo#ooo#ooo#oo####",
    ".####o#o###o#o#o#o###o#o####",
    "..####o#oo##ooo#oo##ooo####.",
    "...####o#o###o#o###o#o####..",
    "....####o#ooo#o###ooo####...",
    ".....####o#o#o##oo#o####....",
    "......####o#ooooooo####.....",
    ".......####o#ooo#o####......",
    ".......#####o#ooo#####......",
    "........#####o#o#####.......",
    ".........#####o#####........",
    "..........#########.........",
    "...........#######..........",
    "............#####...........",
    ".............###............",
    "..............#............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 25, 1, 1);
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
    const a=(frame%56)*PI/28;
    for(let y=cloth.y;y<cloth.y+cloth.rows.length+5;y++){
      const amplitude=max(0,y-24)/90;
      const dx=R(amplitude*(6*sin(a-(y-4)*.042)-7));
      for(let i=0;i<cloth.rows[0].length;i++){
        const x=cloth.x+i;
        const dy=R(amplitude*3.5*sin((x-10)*.079+2*a));
        const row=cloth.rows[y-dy-cloth.y];
        if(row)dot(x+dx,y,row[i]);
      }
    }
    paint(neck);
    paint(clasp);
    return canvas;
  };
})();
return cloak_mono;
},
function(){
const belt_mono = (() => {
  // 革のベルト　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const band = { x: 0, y: 18, rows: [
    "...............................................###################...............................................",
    "........................................#################################........................................",
    "...................................###########################################...................................",
    "...............................###################################################...............................",
    "............................#####################o###o###o###o###o###################............................",
    ".........................###############ooooooooooooooooooooooooooooooooo###############.........................",
    ".......................############oooooooo############################ooooooo############.......................",
    ".....................##########ooooooo#######################################oooooo#########.....................",
    "...................########oooooo################################################oooooo#######...................",
    ".................#######oooooo#######################################################ooooo######.................",
    "................#####oooooo#############################################################oooo#####................",
    "..............#####oooooo###################o#o#o#o#o#o#o#o#o#o#o#o#o#o###################oooo#####..............",
    ".............####oooooo##################o###o###o###o###o###o###o###o###o##################oooo####.............",
    "...........####oooooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############oooo####...........",
    "..........####ooooo############o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o############oooo###..........",
    ".........####ooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oooo###.........",
    "........####ooooo########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########ooo###........",
    ".......###oooooo########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#########ooo###.......",
    "......###oooooo########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########ooo###......",
    ".....###ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo###.....",
    ".....##ooooo#########o###o#o#o#o#o#o#o#o#o###########################o###o#o#o#o#o###o###o###o#########ooo##.....",
    "....###oooo#######o#o#o#ooo#ooo#ooo#o#o###################################o#o#o#ooo#o#o#o#o#o#o#o######oooo##....",
    "...###oooo#########o###o#o#o#o#o###o###########################################o###o###o###o###o########oooo##...",
    "...##ooooo######o#o#o#o#o#o#o#o#o###############################################o#o#o#o#o#o#o#o#o#o######ooo##...",
    "..###oooo########o###o###o###o###############.......................#################o###o###o###o########ooo##..",
    "..##oooo######o#o#o#o#o#o#o#o###########.................................###########o#o#o#o#o#o#o#o#o#####ooo##..",
    "..##oooo#######o###o###o#############.......................................###########o###o###o###o#####ooo###..",
    ".####oooo###o#o#o#o#o#o#o#########.............................................#########o#o#o#o#o#o#o#o#o#o#####.",
    ".######o#o###o###o###o#########...................................................#######o###o###o###o###o######.",
    ".#######o#o#o#o#o#o#o########.......................................................########o#o#o#o#o#o#o#######.",
    "###########o###o###o#######...........................................................#########o###o###o#########",
    "####o#####o#o#o#o#o######...............................................................######o#o#o#o############",
    "#####o#######o###o######.................................................................########o#########o#####",
    "####ooo#######o#o#####.....................................................................#####o########oo######",
    "#####o#o#######o#####.......................................................................#############o#o#####",
    "####o#o#o############...................................................................##############o#o#o######",
    "#####o#o#o#o#############..........................................................################o#o#o#o#o#####",
    "####ooooooo#oo################...............................................####################oo#ooo#ooo######",
    "#####ooooo#o#o#o#####################...............................###########################o#o#o#o#o#o#o#####",
    "####o#ooooooo#o#o#o#######################################################################o#o#o#o#o#o#ooooo######",
    "#####o#ooooooo#o#o#o#o#################################################################o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooo#ooo#ooo#####################################################ooo#ooo#ooo#ooo#ooooooooooo######",
    "#####o#o#o#ooooooo#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo######",
    "#####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo######",
    "#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    ".####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.",
    "..######ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo####..",
    "...######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####..",
    "...#######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####...",
    "....#######o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o######...",
    ".....#######ooo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooo#ooo######....",
    "......#######o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o######.....",
    ".......#######o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o######......",
    "........#######o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o########.......",
    ".........#######ooo#ooo#ooo#oo##################ooo#ooo#ooo#ooo#ooo#o###################ooo#ooo#o########........",
    "..........#########o#o#o#o#o#o#o#o#################################################o#o#o#o#o#o##########.........",
    "...........#########o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#########...........",
    ".............##########o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o##########.............",
    "..............##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########...............",
    "................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############................",
    "..................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..................",
    ".....................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.....................",
    ".......................###################o#ooo#ooo#ooo#ooo#ooo#ooo#o#####################.......................",
    "..........................#############################################################..........................",
    ".............................######################################################..............................",
    ".................................##############################################..................................",
    "......................................###################################........................................",
    "...............................................#################................................................."
  ] };

  const tail = { x: 55, y: 55, rows: [
    "............................................#####.................",
    "....................................##############................",
    ".............................######################...............",
    ".....................###############################..............",
    "..............###########################ooo#ooo#####.............",
    ".......###########################o#o#o#o#o#o#ooo######...........",
    "...######################o#ooo#ooo#ooo#ooooooooooo######..........",
    "..################o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo######.........",
    ".##########o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o####........",
    "####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.......",
    "###ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#o#####.....",
    "####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#####....",
    "###o#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo#oo####...",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..",
    "###ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#oo####.",
    "####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#######ooo#ooo#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#########o#o#o######.",
    "###ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#########oo##########ooo#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######o#oo#######oo#o#o####...",
    "###o#ooo#ooo#ooo#ooo#ooo#######o#o#########o#o#######oooooo####...",
    "####o#o#o#o#o#o#o#o#o#o#########o#o#######o#o#o#####o##oo#####....",
    "###ooo#ooo#ooo#ooo#ooo##########oo#########ooo#oo#oooooo#o###.....",
    "####o#o#o#o#o#o#o#o#o#oo#######oo#oo#####oo#o#o#ooo#ooo#o####.....",
    "###o#ooo#ooo#ooo#ooo#ooo#######o#ooooo#ooooo#ooo#o#ooo#o####......",
    "####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o###o####.......",
    "###ooo#ooo#ooo#ooo#ooo#oooo#oo#ooo#ooo#ooo#o#o#ooo#o#o#####.......",
    "####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o###o#ooooo#o#######........",
    "###o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o###.........",
    "####o#o#o#o#o#o#o#o############ooooooo##############o###..........",
    "###ooo#ooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o####..........",
    "####o#o#o#o###o##ooooooo##o###o###o###o###o#o#o#o#o####...........",
    "###o#ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#ooo#ooo##########............",
    "####o#o#o#o#####################o#o#o################.............",
    "###ooo#ooo#ooo#o#o#o#o#o#o#ooo######################..............",
    "####o#o#o#o#o#o###o#o#o#########################..................",
    "###o#ooo#ooo#ooo#########################.........................",
    "####o#o#o#########################................................",
    "############################......................................",
    ".####################.............................................",
    "..############....................................................",
    "...####..........................................................."
  ] };

  const keeper = { x: 59, y: 55, rows: [
    ".....########.....",
    "...############...",
    "..##############..",
    ".################.",
    ".####ooo#ooo#####.",
    "####o#o#o#o#o#####",
    "#####ooo#o#o#o####",
    "####ooooo#o#o#####",
    "#####ooo#ooo#o####",
    "####ooooo#o#o#####",
    "#####ooo#o###o####",
    "####ooooo#o#o#####",
    "#####ooo#oo##o####",
    "####ooooo#o#o#####",
    "#####ooo#o###o####",
    "####ooooo#o#o#####",
    "#####ooo#oo##o####",
    "####ooooo#o#o#####",
    "#####ooo#o###o####",
    "####ooooo#o#o#####",
    "#####ooo#oo##o####",
    "####ooooo#o#o#####",
    "#####ooo#o###o####",
    "####ooooo#o#o#####",
    "#####ooo#oo##o####",
    "####ooooo#o#o#####",
    "#####ooo#o###o####",
    "####ooooo#o#o#####",
    "#####ooo#oo##o####",
    "####ooooo#o#o#####",
    "#####ooo#o###o####",
    "####ooooo#o#o#####",
    "#####ooo#oo##o####",
    "####o#o#o#o#o#####",
    "#####o#o#o###o####",
    "####o#o#o#o#o#####",
    "#####ooo#oo##o####",
    "####o#o#o#o#o#####",
    "#####o#o#o#o#o####",
    ".#####o#o#o#o####.",
    ".################.",
    "..##############..",
    "...############...",
    ".....########....."
  ] };

  const buckle = { x: 16, y: 52, rows: [
    "........##################################........",
    "......######################################......",
    "....##########################################....",
    "...############################################...",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "..#####oooooooooooooooooooooooooooooooooooo#####..",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    ".####oooooooooooooooooooooooooooooooooooooooo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####ooooooooooooooooooooooooooooooooooooooooo#####",
    "####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "####oooooooooooooooooooooooooooooooooooooooooo####",
    "#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooooooooooo####################oooooooooo#####",
    "#####ooooo#oo########################o#ooo#o#o####",
    "####ooooooooo########################oooooo#oo####",
    "#####ooo#o#o###########################o#o#o#o####",
    "####ooooo#oo####..................####ooo#ooo#####",
    "#####ooo#o#o####..................#####o#o#o#o####",
    "####ooooooo###############........####o#ooo#oo####",
    "#####oo######################.....#####o#o#o#o####",
    "##############################....####ooo#ooo#####",
    "#######o#o#o#o#o#o#o#o#o#o#####...#####o#o#o#o####",
    "#####ooooooooooooooooooooooo###...####o#ooo#oo####",
    "#####ooooooooooooooooooooooo###...#####o#o#o#o####",
    "####o#ooooooooooooooooooooooo###..####ooo#ooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###...#####o#o#o#o####",
    "#####ooooooooooooooooooooooo###...####o#ooo#oo####",
    "#######o#o#o#o#o#o#o#o#o#o#####...#####o#o#o#o####",
    "##############################....####ooo#ooo#####",
    "#####oo######################.....#####o#o#o#o####",
    "####ooooooo###############........####o#ooo#oo####",
    "#####ooo#o#o####..................#####o#o#o#o####",
    "####ooooo#oo##########################ooo#ooo#####",
    "#####ooo#o#o#########################o#o#o#o#o####",
    "####ooo#ooo#o########################oo#ooo#oo####",
    "#####o#o#o#o#o#####################o#o#o#o#o#o####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#####",
    ".####o#o#o#o#o#o#o#o#o#o#oooooooooooooooo##o#####.",
    ".#####o#o#################################o######.",
    "..#####o#################################o######..",
    "..######################################o#######..",
    "...############################################...",
    "....##########################################....",
    "......######################################......",
    "........##################################........"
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60, sway=sin(t*PI/30);
    paint(band);
    paint(tail,0,0,(x,y,c)=>dot(x,y+R(max(0,x-74)*.13*sway),c));
    paint(keeper);
    paint(buckle);
    if(t>=12&&t<29)glint(24+2*(t-12),59,3);
    return canvas;
  };
})();
return belt_mono;
},
function(){
const arrow_mono = (() => {
  // 矢　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const arrow = { x: -1, y: 1, rows: [
    "...................................................................................................................##....",
    "................................................................................................................#######..",
    ".............................................................................................................###########.",
    "...........................................................................................................#############.",
    "........................................................................................................#################",
    ".....................................................................................................############oo######",
    "...................................................................................................###########oooo#o####.",
    "................................................................................................############o#ooo#######.",
    ".............................................................................................############ooooooo#o######.",
    "...........................................................................................###########o#ooo#oo##o#o####..",
    "........................................................................................############ooooooooo####o#####..",
    ".....................................................................................#############ooo#oooooo####o######..",
    "..................................................................................############ooooooooooooo####o#o####...",
    "...............................................................................#############ooo#oooooooooo####o#o#####...",
    "............................................................................#############oooooooooooooooo####o#o#####....",
    "..........................................................................#############oo#oooooooooooooo####o########....",
    ".......................................................................#############ooooooooooooooooooo####o#o#o#####....",
    "....................................................................#############oo#oooooooooooooooooo####o#o#o#####.....",
    "..................................................................#############oooooooooooooooooooooo####o#o#oo#####.....",
    "................................................................############o#oooooooooooooooooooooo####o###o#######.....",
    "..............................................................###########oooooooooooooooooooooooooo####o#o#o#o#####......",
    ".............................................................#########o#ooo#oooooooooooooooooooooo######o#o#o######......",
    ".............................................................######oooooooooooooooooooooooooooooo####o#o#o#ooo####.......",
    "............................................................####o#ooo#ooo#ooo#oooooooooooooooooo########o###o#####.......",
    ".............................................................####oooooooooooooooooooooooooooooo####o#o#o#o#oo#####.......",
    ".............................................................#####o#ooo#ooo#ooo#oooooooooooooo######o#o#o#o#o####........",
    "..............................................................#####oooooooooooooooooooooooooo####o#o#o#o#ooo#####........",
    "...............................................................#####o#ooo#ooo#ooo#oooooooooo########o###o#o######........",
    "................................................................#####oooooooooooooooooooooo####o#o#o#o#o#ooo####.........",
    ".................................................................#####o#ooo#ooo#ooo#oooooo######o#o#o#o#o#o#####.........",
    "..................................................................#####oooooooooooooooooo####o#o#o#o#o#ooo######.........",
    "...................................................................#####o#ooo#ooo#oooooo########o###o###o######..........",
    "....................................................................#####oooooooooooooo####o#o#o#o#o#ooooo#####..........",
    ".....................................................................#####o#ooo#oooooo######o#o#o#o#o#o#o#####...........",
    "......................................................................#####oooooooooo####o#o#o#o#o#o#ooooo####...........",
    ".....................................................................#######o#oooooo########o###o###o#o#o#####...........",
    ".....................................................................###o####oooooo####o#o#o#o#o#o#ooooo#####............",
    "....................................................................####o####ooooo######o#o#o#o#o#o#o#o######............",
    "..................................................................######ooo###ooo####o#o#o#o#o#o#o#ooooo#####............",
    ".................................................................#########o#########o###o###o###o###o#o#####.............",
    ".................................................................###o#####ooo######o#o#o#o#o#o#o#oooooo#####.............",
    "................................................................####o#######o#####o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".................................................................###ooo#####ooo####o#o#o#o#o#o#o#ooooo#####..............",
    ".................................................................#####o#######o#####o###o###o###o#o#o######..............",
    "..................................................................####ooo#####ooo####o#o#o#o#o#ooooooo#####..............",
    ".................................................................#######o#######o#####o#o#o#o#o#o#o#o#####...............",
    ".........................................#......................###o####ooo#####ooo####o#o#o#o#oooooo#####...............",
    ".......................................#####...................###o#oo####o#######o#####o###o###o#o#o####................",
    "......................................#######.................###o#ooo####ooo#####ooo####o#o#ooooooo#####................",
    ".....................................########................###o#ooo#o#####o#############o#o#o#o#o######................",
    "....................................##########..............###o#ooo#ooo####ooo############o#ooooooo####.................",
    "...................................######o####.............###o#ooo#o#o#######o#######.#####o###o#o#####.................",
    "..................................######oo####............###o#ooo#o#o########ooo###....#####o#oooo#####.................",
    ".................................######ooo####...........###o#ooo#o#o#####o########......#####o#o#o####..................",
    "................................######oo#o####..........###o#ooo#ooo#####o#########.......#####o#o#####..................",
    "...............................######oo#oo####.........###o#ooo#o#o#####o###.#####.........#####o#####...................",
    "..............................######oo#ooo####........###o#ooo#o#o#####o###....#............##########...................",
    ".............................######oo#o#oo####.......###o#ooo#o#o#####o###...................########....................",
    "............................######oo#o#ooo####......###o#ooooooo#####o###.....................#######....................",
    "............................#####oo#o###oo####.....###o#ooooo#o#####o###.......................#####.....................",
    "...........................#####oo#ooo#ooo####....###o#ooo#o#o#####o###..........................#.......................",
    "..........................#####oo#o#o#oooo####...###o#ooo#o#o#####o###...................................................",
    ".........................#####oo#oo##o#ooo####..###o#ooo#ooo#####o###....................................................",
    "........................#####oo#o#o#ooo#oo########o#ooo#o#o#####o###.....................................................",
    ".......................#####oo#ooo##oooooo#######o#ooo#o#o#####o###......................................................",
    "......................#####oo#o#o#o#ooo#oo######o#ooo#o#o#####o###.......................................................",
    ".....................######o#ooo#oo#oooooo#####o#ooo#ooo#####o###........................................................",
    "....................######o#o#o#ooo#ooo#oo####o#ooo#o#o#####o###.........................................................",
    "...................######o#ooo#oooo#oooooo###o#ooo#o#o#####o###..........................................................",
    "..................######o#o#o#ooooo#oooooo##o#ooo#o#o#####o###...........................................................",
    ".................######o#o#o#ooooooo#oooo##o#ooo#ooo#####o###............................................................",
    "................######o#o###o#oooooo#ooo##o#ooo#o#o#####o###.............................................................",
    "...............######ooooo#ooo#ooooo#oo##o#ooo#o#o#####o##############...................................................",
    "..............######ooo#o###oooooooo#o##o#ooooo#o#####o#################.................................................",
    "..............#####ooooo#o#ooo#ooooo###o#ooooooo#####o###################................................................",
    ".............#####ooo#o#o##ooo#ooooo##o#ooo#o#o#####o####################................................................",
    "............#####ooo#o#ooo#ooo#oooo##o#ooo#o#o#####o##ooooooooooooooo#####...............................................",
    "...........#####ooo#o#o#oo#ooooooo##o#ooo#o#o#####o###ooooooooooooooo####................................................",
    "..........#####ooooo#ooooo#oooooo##o#ooo#ooo#####oo##ooooooooooooooo#####................................................",
    ".........#####ooo#o#o#ooooo#oooo##o#ooo#o#o#####o###o###o#o#o#o#o#o#####.................................................",
    ".........####oooo##o#oooooo#ooo##o#ooo#o#o#####o###ooooooo#o#ooooo#####..................................................",
    "........####ooo#o#o#o#ooooo#oo##o#ooo#o#o#####o##oo#ooo#ooo#ooo#o#####...................................................",
    "........####oooo##oo#oooooo#o##o#ooo#ooo#####o##oooooooooooooooo#####....................................................",
    "........####o#o#o#o#o#ooooo###o#ooo#o#o#####o#######o#o#o#o#o#o#####.....................................................",
    "........####oo#oo##oooooooo##o#ooo#o#o#####o##ooooo########o#o#####......................................................",
    "........####o#o#o#ooo#oooo##o#ooo#o#o#####o##oo#ooo#ooo#ooo#o######......................................................",
    "........####oooo##ooooooo##o#ooo#ooo#####o##oooooooooooooooo######.......................................................",
    "........####o#o#o#oooooo##o#ooo#o#o#####o###o#o#o#o#o#o#o#o######........................................................",
    "........####oo#ooo#oooo##o#ooooo#o#####o##oo#o#ooooooooo#o######.........................................................",
    "........####o#oooo#ooo##o#ooooo#o#####o##oo#ooo#o#o#ooo#o######..........................................................",
    "........####oooooo#oo##o#ooo#ooo#####o##oooooooooooooooo#####............................................................",
    "........####oooooo#o##o#ooo#o#o#####o###o#o#o#o#o#o#o#o######............................................................",
    "........####oooooo###o#ooo#o#o#####o######oooooooo#o#o######.............................................................",
    ".......#####oooooo##o#ooo#o#o#####o##oo#oo########o#o######..............................................................",
    ".......#####ooooo##o#ooo#ooo#####o##oooooooooooo#ooo######...............................................................",
    ".......#####oooo##o#ooo#o#o#####o###o#o#o#o#o#o#o#o######................................................................",
    ".......#####ooo##o#ooo#o#o#####o##oooooooooooo#o#o######.................................................................",
    ".......#####oo##o#ooo#o#o#####o##oo#o#o#ooo#o#o#o######..................................................................",
    ".......#####o##o#ooo#ooo#####o##oooooooo#o#o#ooo######...................................................................",
    ".......#######o#ooo#o#o#####o###o#o#o#o#o#o#o#o######....................................................................",
    ".......######o#ooo#o#o#####o##oooooo#o#o#o#o#o######.....................................................................",
    ".......#####o#ooo#o#o#####o#######o#o#o#o#o#o######......................................................................",
    ".......####o#ooo#ooo#####o###ooo#########ooo######.......................................................................",
    ".......###o#ooooo#o#####o##oo#o#o#o#o#o#o#o######........................................................................",
    "......###o#ooooo#o#####o##oooooo#o#o#o#o#o######.........................................................................",
    ".....###o#ooo#o#o#####o##oooooooooooo#o#o######..........................................................................",
    "....###o#ooo#ooo#####o##oooooooooooooooo######...........................................................................",
    "...###o#ooo#o#o#####o########################............................................................................",
    "..###o#ooo#o#o#####o########################.............................................................................",
    ".###o#ooo#o#o#####o########################..............................................................................",
    ".####ooo#ooo#####o#######################................................................................................",
    ".###o#o#o#o#####o##############..........................................................................................",
    "###o#o#o#o#####o###......................................................................................................",
    ".###o#o#o#####o###.......................................................................................................",
    ".####ooo#####o###........................................................................................................",
    ".###o#o#o###o###.........................................................................................................",
    "..###o#o#o#o###..........................................................................................................",
    "...#####o#####...........................................................................................................",
    "....#########............................................................................................................",
    ".....#######.............................................................................................................",
    "........#................................................................................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 22, 1, 1);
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
    const advance=R(6*pulse(frame%40,4,10,14,27));
    paint(arrow,advance,-advance);
    return canvas;
  };
})();
return arrow_mono;
},
function(){
const ring_mono = (() => {
  // 指輪　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const band = { x: 0, y: 10, rows: [
    ".....................................................###############.....................................................",
    ".............................................###############################.............................................",
    "........................................#########################################........................................",
    "....................................###################ooooooooooo###################....................................",
    ".................................#############oooooooooooooooooooooo#o#o#o##############.................................",
    "..............................###########ooooooooooooooooooooooooooooooooooooooo###########..............................",
    "............................#########o#ooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#########............................",
    "..........................########ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o########..........................",
    "........................#########ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#########........................",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......................",
    "....................#######o#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................",
    "..................#######oooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########..................",
    ".................######ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "...............######ooooooooooooooooooooooooooooooooo#############oooooooooooooooooooooooooo#o#o#o#######...............",
    "..............#######ooooooooooooooooooooooo#oo############################o#o#o#o#o#o#o#o#o###o###o#######..............",
    ".............#####ooooooooooooooooooo#ooooo###################################ooo#ooo#ooo#ooo#o#o#o#o#o#####.............",
    "............#####o#ooooooooooooooo#o#oo############################################o#o#o#o#o#o#o#o#o#o#o#####............",
    "...........#####ooooooooooooooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooooo#o#o#o#o#o#ooo#####...........",
    "..........#####o#ooooo#ooooooo#o#o#####################################################o#o#o###o###o###o#o#####..........",
    ".........#####ooooooooooooooo#oo######o###o###o###o###o###o###o###o###o###o###o###o#######o#o#o#o#o#o#ooooo#####.........",
    "........#####o#ooooooo#ooo#o#o#######################o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#####........",
    ".......#####ooooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#######o#o#o#ooooooooo#####.......",
    "......#####o#ooo#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#o#o#o#o#o#####......",
    "......####oooooooooooooooo####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo###o###o###o#####o#o#ooooooooooo####......",
    ".....####o#ooooooo#ooo#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oo################o#o#o#o#o#o#o#o####.....",
    "....#####oooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#####o#oooooooooooo#####....",
    "....#####ooooo#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#####....",
    "...#####ooooooooooooo#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo###o###o#####ooooooooooooo#####...",
    "...####ooooooo#ooo#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#############o#o#o#o#o#o#o####...",
    "..#####ooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o####ooooooooooooo#####..",
    "..#####o#ooo#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#####..",
    ".#####oooooooooooo####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo###o###o####oooooooooooo#####.",
    ".####o#ooo#ooo#ooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#############o#o#o#o#o#o#o####.",
    ".####ooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o####ooooooooooooo####.",
    ".####o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#ooo#o#o#o#o#o#############o#o#o#o#o#o####.",
    "#####oooooooooooo#####o###o#o#o#o#o#o#o#o#o#o#o###########################ooooooooooooooooo#o#o###o#####oooooooooooo#####",
    "#####o#ooo#ooo#oo############o#o#o#o#o#o#o#####################################ooo#ooooooo#o#############o#o#o#o#o#o#####",
    "####ooooooooooooo###o#o#o#o#o#o#o#o#o#o###########################################ooooooooo#o#o#o#o#o###ooooooooooooo####",
    "#####o#o#o#o#o#o#############o#o#o#o###############...................###############o#o#o#o#############o#o#o#o#o#o#####",
    "####oooooooooooo######o###o#o#o#o############...............................###########oooo#o#o###o######oooooooooooo####",
    "####oo#ooo#ooo#o#############o#o##########.....................................##########o#o#############o#o#o#o#o#o#####",
    "####ooooooooooooo###o#o#o#o#o##########...........................................##########o#o#o#o#o###ooooooooooooo####",
    "#####o#o#o#o#o#o#####################...............................................#####################o#o#o#o#o#o#####",
    "#####oooooooooooo#####o###o#######.....................................................#######o###o#####oooooooooooo#####",
    "#####o#ooo#ooo#oo################.......................................................#################o#o#o#o#ooo#####",
    "#####ooooooooooooo####o########...........................................................########o####ooooooooooooo#####",
    "#####o#o#o#o#o#o#o############.............................................................############o#o#o#o#o#ooo#####",
    "######ooooooooooo###########.................................................................##########oooooooooooo######",
    "#######ooo#ooo#ooo#########...................................................................#########o#o#o#o#o#o#######",
    "#######oooooooooooo#######.....................................................................######ooooooooooooo#######",
    "#######o#o#o#o#o#o#o######.....................................................................######o#o#o#o#o#ooo#######",
    "########ooooooooo#ooo######...................................................................######ooooooooooooo########",
    "########oo#ooo#o#o#o#o######.................................................................######o#o#o#o#o#o#o#########",
    "#########oooooo#ooo#ooo#######.............................................................#######oooooooooooooo#########",
    "#########o#o#o#o#o#o#o#o#######...........................................................#######o#o#o#o#o#o#ooo#########",
    "##########ooooooo#ooo#oooo#######.......................................................#######oooooooooooooooo##########",
    "###########ooo#o#o#o#o#oooo#######.....................................................########o#o#o#o#o#o#ooo###########",
    "######o#####ooo#ooo#ooooooooo########...............................................#########oooooooooooooooo#####o######",
    "#############o#o#o#o#ooo#ooooooo#######...........................................#########o#o#o#o#o#o#o#ooo#############",
    "######o#######ooo#ooo#ooooooooooo#########.....................................##########oooooooooooooooooo#######o######",
    "###############o#o#o#ooooooooooooooo#########...............................###########o#o#o#o#o#o#o#o#ooo###############",
    "######o#o#o#####ooo#ooooooooooooooooooo############...................################ooooooooooooooooooo#####o#o#o######",
    "#################o#o#ooo#ooo#ooooooooooooo#########################################o###o#o#o#o#o#o#ooo#o#################",
    "######o###o#o#####oooooooooooooooooooooooooooo################################o#o#o#ooooooooooooooooooo#####o#o###o######",
    "#############o######oooooooooooooooooooooooooooooooo#######################o#o#o#o#o#o#o#o#o#o#o#ooo#######o#############",
    ".#######o#o#o#o#o####oooooooooooooooooooooooooooooooooooo##########oooooo#o#o#o#o#o#oooooooooooooooo####o#o#o#o#o#######.",
    ".############o#o#o#####o#ooo#ooo#ooo#ooooooooooooooooooooo#o#o#o#o#o#o#o###o###o###o#o#o#o#o#ooo#o#####o#o#o############.",
    ".#########o###o#o#o######oooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#oooooooooooo######o#o#o###o#########.",
    ".############o#o#o#o#o#####ooooooooooooooooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####o#o#o#o#o############.",
    "..######o#o#o#o#o#o#o#oo#####oooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#oooooooooo######o#o#o#o#o#o#o#o######..",
    "..#############o#o#o#ooo#o#######ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooooo#o#######o#o#o#o#o#o#############..",
    "...#######o###o#o#o#o#oooooo######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooooo#######o#o#o#o#o#o#o###o#######...",
    "...############o#o#o#o#ooo#ooo#######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o############...",
    "....######o#o#o#o#o#o#ooooooooooo########oooooooooooooooooooooooooooooo#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o######....",
    "....#############o#o#ooo#ooo#ooo#ooo###########o#o#o#o#o#o#o#o#o#o#o###o#####################o#o#o#o#o#o#############....",
    ".....#########o###o#o#oooooooooooooooooo###############oo#ooo#ooo#################o#o#o#o#o#o#o#o#o#o#o###o#########.....",
    "......#############o#o#ooo#ooo#ooo#o#o#o#o#o#################################o###o###o###o###o#o#o#o#o#############......",
    "......########o#o#o#o#ooooooooooooooooooooooooo#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".......########ooo###ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o##############.......",
    "........#######oooo###ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########........",
    ".........#######ooooo##ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#####o########.........",
    "..........#######oooooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo########..........",
    "...........########ooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o####oo########...........",
    "............########ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#########............",
    ".............#########oooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######oo#########.............",
    "..............#########oooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##########..............",
    "...............##########ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o############################ooo###########...............",
    ".................#########o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#########.................",
    "..................############ooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####oooo############..................",
    "....................##########o#ooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o##########....................",
    "......................#######################o#o#o#o#o#o#o#o#o#o#################oooo##############......................",
    "........................##############o###o###o###o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o##############........................",
    "..........................############################################ooooooo##################..........................",
    "............................################o#o#o#o#o#ooooooooooooooooo#o#o#o################............................",
    "..............................#############################################################..............................",
    ".................................#######################################################.................................",
    "....................................#################################################....................................",
    "........................................#########################################........................................",
    ".............................................###############################.............................................",
    ".....................................................###############....................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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
    const t=frame%64;
    paint(band);
    const theta=t*PI/32-2.4;
    for(let i=7;i>=0;i--){
      const a=theta-.052*i;
      const x=60+R(50*cos(a)), y=49+R(32*sin(a));
      disk(x,y,i<4?3:i<6?2:1,'o');
    }
    const r=R(7*pulse(t,30,36,38,44));
    if(r)glint(60+R(50*cos(theta)),49+R(32*sin(theta)),r);
    return canvas;
  };
})();
return ring_mono;
},
function(){
const necklace_mono = (() => {
  // ネックレス　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chain = { x: 5, y: -4, rows: [
    "......###.............................................................................................###......",
    "....#######.........................................................................................#######....",
    "...#########.......................................................................................#########...",
    "..###ooooo###.....................................................................................###ooooo###..",
    ".###o#o#o#o###...................................................................................###o#o#o#o###.",
    ".##oooooooo###...................................................................................###oooooooo##.",
    "####ooo#o#o###...................................................................................###ooo#o#o####",
    "###ooo###ooo###.................................................................................###ooo###ooo###",
    "##oooo####o####.................................................................................###ooo####o#o##",
    "##oooo###oooo##.................................................................................##oooo###oooo##",
    "###ooo######o##.................................................................................##oo######o####",
    "###ooo##o##o###.................................................................................###o##o##ooo###",
    ".###o##ooo#####.................................................................................#####ooo##o###.",
    ".###o##ooo####...................................................................................####ooo##o###.",
    ".###o##ooo####...................................................................................####ooo##o###.",
    "..#####ooo###.....................................................................................###ooo#####..",
    "...####ooo###.....................................................................................###ooo####...",
    "....###ooo###.....................................................................................###ooo###....",
    "....###oooo###...................................................................................###oooo###....",
    ".....###ooo###...................................................................................###ooo###.....",
    ".....###ooo###...................................................................................###ooo###.....",
    "....####ooo####.................................................................................####ooo####....",
    "....####ooo#####...............................................................................#####ooo####....",
    "...#####ooo##o###.............................................................................###o##ooo#####...",
    "...#####ooo###o##.............................................................................##oo##ooo#####...",
    "...##oo##o##ooo###...........................................................................###ooo##o##oo##...",
    "...###o#####o#o###...........................................................................###ooo#####o###...",
    "...##oooo###oooo##...........................................................................##oooo###oooo##...",
    "...###ooo#####o###...........................................................................###o#####o#o###...",
    "...###ooo##o###o##...........................................................................##o###o##ooo###...",
    "....##o###ooo#####...........................................................................#####ooo###o##....",
    "....###oo##ooo####...........................................................................####ooo##oo###....",
    ".....###o##ooo###.............................................................................###ooo##o###.....",
    "......#####oooo###...........................................................................###oooo#####......",
    ".......#####ooo###...........................................................................###ooo#####.......",
    "........####ooo###...........................................................................###ooo####........",
    "..........###ooo###.........................................................................###ooo###..........",
    "..........###ooo####.......................................................................####ooo###..........",
    "..........###oooo####.....................................................................####oooo###..........",
    "..........####ooo##o##...................................................................##o##ooo####..........",
    "..........####ooo###o##.................................................................##oo##ooo####..........",
    ".........###o##ooo##o###...............................................................###o##ooo##o###.........",
    ".........###o###o###o####.............................................................####oo##o###o###.........",
    ".........###oo######ooo##.............................................................##ooo######oo###.........",
    ".........###ooo#######o###...........................................................###o#######o#o###.........",
    "..........##oooo###o######...........................................................######o###oooo##..........",
    "..........###ooo##ooo#####...........................................................#####ooo###o####..........",
    "...........###ooo##ooo####...........................................................####ooo##ooo###...........",
    "............##ooo###ooo####.........................................................####ooo###o#o##............",
    ".............##ooo###ooo#######.................................................#######ooo###ooo##.............",
    "..............####o###ooo########.............................................########ooo###o####..............",
    "...............########ooo########...........................................########ooo########...............",
    "................########ooo###o####.........................................####o###ooo########................",
    ".....................####ooo###ooo##.......................................##ooo###ooo####.....................",
    "......................####ooo###o#o##.....................................##oooo##ooo####......................",
    "......................#####ooo##ooo###...................................###ooo##ooo#####......................",
    "......................##o###o###o######.................................######o###o###o##......................",
    "......................###o#############.................................#############o###......................",
    "......................####oo#####oo######.............................######oo######o####......................",
    ".......................###oooo##ooooo############.............############ooooo##oooo###.......................",
    "........................##ooooo##oooooo############.........############oooooo##o#o#o##........................",
    ".........................##oooo####ooooo####ooo#####.......#####ooo####ooooo####oooo##.........................",
    "..........................####o#o####ooooo####o#o####.....####ooo####ooooo####o#o####..........................",
    "...........................###########oooooo##ooooo###...###ooooo##oooooo###########...........................",
    "............................############ooooo###o######.######oo##ooooo############............................",
    "..............................#####.######oo#######################oo######.#####..............................",
    "......................................###########oo#########oo###########......................................",
    "......................................###o##o###oooo#####oooooo###o##o###......................................",
    "......................................####ooooo##o####oooooooo##o#o#o####......................................",
    ".......................................###ooooo#####oooooooo####ooooo###.......................................",
    "........................................####ooo#o##ooooooo####o#o#o####........................................",
    ".........................................#####oooo##oo#######oooo#####.........................................",
    "..........................................###########################..........................................",
    "............................................#######################............................................",
    "....................................................##...##...................................................."
  ] };

  const setting = { x: 38, y: 58, rows: [
    "......................#......................",
    "...................#######...................",
    "..................#########..................",
    ".................#####o#####.................",
    "................#####ooo#####................",
    "...............####ooo#ooo####...............",
    "...............###oo#####o####...............",
    "..............###oo######oo####..............",
    "..............###o#########o###..............",
    "..............###oo#######oo###..............",
    "..............###o#########o###..............",
    ".............###oo###oo#####o###.............",
    "..............###o###o#o###o###..............",
    "..............###o##ooooo##o###..............",
    "..............###o###o#o###o###..............",
    "..............###o##oo##o######..............",
    "...............###############...............",
    "...............###############...............",
    "................#############................",
    "................#####ooo#####................",
    "..............#######o#o#######..............",
    ".............######ooooooo######.............",
    "............#######o#o#o#o#######............",
    "............#####oooo###oooo#####............",
    "...........######o#o#####o#o######...........",
    "..........#####oooo###o###oooo#####..........",
    ".........######o#o###o#####o#o######.........",
    "........#####ooooo##o#o#o###oooo#####........",
    ".......######o#o#####o#o#####o#o######.......",
    "......######oooo####ooo#o#o##oooo######......",
    ".....######o#o#######o#o#o#####o#o######.....",
    ".....#####ooooo###ooooooo#o####oooo#####.....",
    "....#####o#o#o#####o#o#o###o###o#o#o#####....",
    "....#####oooo###ooooooooo#o#o###oo#o#####....",
    "...######o#o#####o#o#o#o#o###o###o########...",
    "..#####oooo###o#ooooooooo#o#o#o##oo#oo#####..",
    "..#####o#o#####o#o#o#o#o###o#########o#####..",
    ".#####oooo####ooooooooooooo#o#o###oo#oo#####.",
    ".######o#o###o#o#ooooo#o#o###o#####o#o######.",
    ".####oooo###o#ooooooooooooo#o#o#o##oo#oo####.",
    "#####o#o###o#o#ooooooo#o#o#o###o#######o#####",
    "#####ooo####ooooooooooooooo#o#o#o###o##o#####",
    "#####o#o#####ooooooo#o#o#o###o###o###o#o#####",
    "####oooo##o#ooooooooooooo#o#o###o####oooo####",
    "#####ooo###o#ooooo#o#o#o###o#########o#o#####",
    "####oooo##o#ooooooooooooo#o#####o####oooo####",
    "#####ooo#####o#o#o#o#o###########o###o#o#####",
    "#####ooo##o#ooooooooo#o#######o#o####ooo#####",
    "#####ooo###o#o#o#o#o#########oo######o#o#####",
    "#####ooo####ooo#o#o#########oo##o###oooo#####",
    ".####oooo####o##############o########o#o####.",
    ".#####ooo##################o####o###ooo#####.",
    "..#####ooo################o####o###o#o#####..",
    "..#####oooo###o###############o###oooo#####..",
    "...####o#ooo#####o###########o###o#o#o####...",
    "...#####ooooo###o#o#########o###ooooo#####...",
    "....#####o#o#o#####o###########o#o#o#####....",
    "....######ooooo###############ooooo######....",
    ".....######o#o#o#############o#o#o######.....",
    "......######ooooooo#######ooooooo######......",
    ".......########o#o#o#o#o#o#o#o########.......",
    "........#########ooooooooooo#########........",
    ".........###########################.........",
    "...........#######################...........",
    ".............###################.............",
    "...............###############...............",
    "...................#######..................."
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const swing=sin((frame%64)*PI/32),dx=R(6*swing);
    paint(chain,0,0,(x,y,c)=>dot(x+R(max(0,y-5)/61*dx),y,c));
    paint(setting,dx,-R(1.2*swing*swing));
    return canvas;
  };
})();
return necklace_mono;
},
function(){
const key_plain_mono = (() => {
  // 鍵　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const key = { x: 1, y: -2, rows: [
    "....................................................................................................####..................",
    "..................................................................................................########................",
    ".................................................................................................###########..............",
    "................................................................................................#############.............",
    "...............................................................................................###############............",
    "..............................................................................................#####o#o#o#######...........",
    ".............................................................................................#####o#ooo#o#o#####..........",
    "............................................................................................#####o#ooooo#o#o#####.........",
    "...........................................................................................#####o#ooooooo#o######.........",
    ".........................................................................................######o#ooooooooo#o######........",
    "........................................................................................######o#ooooooo#ooo#o#####........",
    "........................................................................................#####o#ooooooooooooo#o####........",
    ".......................................................................................#####o#ooooooo#ooo#o#o#####........",
    "......................................................................................#####o#ooooooooooooo#o#o#####.......",
    ".....................................................................................#####o#ooooooo#ooo#o#o#o######.......",
    "...................................................................................######o#ooooooooooooo#o#o#o####........",
    "..................................................................................######o#ooooooo#ooo#o#o#o#o#####........",
    ".................................................................................######o#ooooooooooooo#o#o#o######........",
    "................................................................................######o#ooooooo#ooo#o#o#o#o######.........",
    "...............................................................................######o#ooooooooooooo#o#o#o#o#####.........",
    "...............................................................................#####o#ooooooo#ooo#o#o#o#o#o#####..........",
    "..............................................................................#####o#ooooooooooooo#o#o#o#o######..........",
    "............................................................................######o#ooooooo#ooo#o#o#o#o#o########.........",
    "...........................................................................######o#ooooooooooooo#o#o#o#o#####o####........",
    "..........................................................................######o#ooooooo#ooo#o#o#o#o#o#####o#o####.......",
    ".........................................................................######o#ooooooooooooo#o#o#o#o#####ooo#o####......",
    "........................................................................######o#ooooooo#ooo#o#o#o#o#o####oo#o#o#o####.....",
    ".......................................................................######o#ooooooooooooo#o#o#o#o####oooo#o#o#o####....",
    "......................................................................######o#ooooooo#ooo#o#o#o#o#o#####ooooo#o#o#o####...",
    ".....................................................................######o#ooooooooooooo#o#o#o#o#####ooooooo#ooo#o####..",
    "....................................................................######o#ooooooo#ooo#o#o#o#o#o#####o#o#ooooo#o###o####.",
    "...................................................................######o#ooooooooooooo#o#o#o#o####oooooooooooo#####o####",
    "..................................................................######o#ooooooo#ooo#o#o#o#o#o####oo#ooo#ooooo#####o####.",
    ".................................................................######o#ooooooooooooo#o#o#o#o####oooooooooooo#####o####..",
    "................................................................######o#ooooooo#ooo#o#o#o#o#o#####o#o#o#o#o#o#####o####...",
    "...............................................................######o#ooooooooooooo#o#o#o#o#####ooooooooooo#####o####....",
    "..............................................................######o#ooooooo#ooo#o#o#o#o#o#######ooo#ooo#o#####o####.....",
    ".............................................................######o#ooooooooooooo#o#o#o#o#########ooooooo#####o####......",
    "............................................................######o#ooooooo#ooo#o#o#o#o#o######.####o#o#o#####o#####......",
    "...........................................................######o#ooooooooooooo#o#o#o#o######...####ooo###o#o#####.......",
    "..........................................................######o#ooooooo#ooo#o#o#o#o#o######.....####o###o#o#####........",
    ".........................................................######o#ooooooooooooo#o#o#o#o#####........####o#o#o#####.........",
    "........................................................######o#ooooooo#ooo#o#o#o#o#o#####..........####o#o####...........",
    ".......................................................######o#ooooooooooooo#o#o#o#o######...........####o####............",
    "......................................................######o#ooooooo#ooo#o#o#o#o#o########...........#######.............",
    ".....................................................######o#ooooooooooooo###o#o#o#####o####...........#####..............",
    "....................................................######o#ooooooo#ooo#o#o#o#o#o#####o#o####...........###...............",
    "...................................................######o#ooooooooooooo#o#o#o#o#####o#o#o####...........#................",
    "..................................................######o#ooooooo#ooo#o#o#o#o#o#####o#o#o#o####...........................",
    ".................................................######o#ooooooooooooo#o#o#o#o####oooo#ooo#o####..........................",
    "................................................######o#ooooooo#ooo#o#o#o#o#o#####ooooo#o#o#o####.........................",
    ".........................................#.....######o#ooooooooooooo#o#o#o#o#####ooooooo#o#o#o####........................",
    "........................................###...######o#ooooooo#ooo#o#o#o#o#o#####o#ooooooo#o###o####.......................",
    ".......................................#####.######o#ooooooooooooo#o#o#o#o#####ooooooooooo#####o####......................",
    "......................................############o#ooooooo#ooo#o#o#o#o#o#####o#o#o#o#ooo#####o####.......................",
    ".....................................####o#######o#ooooooooooooo#o#o#o#o#####ooooooooooo#####o####........................",
    "....................................####o#o#####o#ooooooo#ooo#o#o#o#o#o#####o#ooo#ooo#o#####o####.........................",
    "...................................####o#o#o###o#ooooooooooooo#o#o#o#o#####ooooooooooo#####o####..........................",
    "..................................####o#ooo#o###ooooooo#ooo#o#o#o#o#o#######o#o#o#o#o#####o####...........................",
    "...........................##########o#ooooo#o###ooooooooooo#o#o#o#o#########ooooooo#####o####............................",
    ".......................#############o#ooooooo#o###ooo#ooo#o#o#o#o#o######.####ooo#o#####o#####............................",
    "....................###############o#ooooooooo#o###ooooooo#o#o#o#o######...####ooo###o#o#####.............................",
    "..................################o#o#o#ooooooo#o###ooo#o#o#o#o#o######.....####o###o#o#####..............................",
    "................#########o#o#ooo###o#ooooooooooo#o###ooo#o#o#o#o######.......####o#o#o#####...............................",
    "..............########ooo#ooooooo###o#ooo#ooooooo#o###o#o#o#o#o######.........####o#o####.................................",
    ".............######ooooooooooooooo###o#ooooooooooo#o###o#o#o#o######...........####o####..................................",
    "............######o#ooooooooooooooo###o#o#o#ooooooo#o###o#o#o######.............#######...................................",
    "...........#####oooooooooooooooooooo###o#ooooooooooo#o###o#o######...............#####....................................",
    "..........#####oooooooooooooooooooooo###o#ooo#ooooooo#o###o######.................###.....................................",
    ".........####ooooooooooooooooooooooooo###o#ooooooooooo#o########...................#......................................",
    "........####o#ooooooooo#o#o#o#o#o#o#o#o###o#o#o#ooooooo#o######...........................................................",
    ".......####ooooooooooooooooooooooooooooo###o#ooooooooooo#o####............................................................",
    "......####ooooooooooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooooooo#o####...........................................................",
    ".....####ooooooooooooooooooo#######ooooooo###o#ooooooooooo#o####..........................................................",
    ".....#####ooooooo#o#o#o#o#############o#o#o###o#o#o#ooo#o#o#o####.........................................................",
    "....####ooooooooooooooo#################oooo###o#ooooooooooo#o####........................................................",
    "....###oooooooooo#ooo#####################ooo###o#ooo#ooo#ooo#o####.......................................................",
    "...####ooooooooooooo#######################ooo###o#ooooooooo#o#o####......................................................",
    "...###o#ooooo#o#o#o###########...###########o#o###o#o#o#o#o#o#o#o####.....................................................",
    "..####oooooooooooo########...........########ooo###o#ooooo#o#o#o#o####....................................................",
    "..####ooooooo#ooo#######...............#######ooo###o#ooo#o#o#o#o#o####...................................................",
    "..###oooooooooooo######.................######oooo###o#o#o#o#o#o#o####....................................................",
    ".#####ooooooo#o#######...................#######o#o###o#o#o#o#o#o####.....................................................",
    ".####ooooooooooo#####.....................#####ooooo###o#o#o#o#o####......................................................",
    ".#####ooooooo#o#####.......................#####o#ooo###o#o#o#o####.......................................................",
    ".####oooooooooo#####.......................#####oooooo###o#o#o####........................................................",
    "######ooooo#o#o####.........................####o#o#o#o###o#o####.........................................................",
    "####oooooooooo#####.........................#####ooooooo###o####..........................................................",
    "######ooo#ooo######.........................######ooo#ooo######...........................................................",
    "####oooooooooo#####.........................#####ooooooooo#####...........................................................",
    "######o#o#o#o#####...........................#####o#o#o#o######...........................................................",
    "#####ooooooooo####...........................####ooooooo#o#####...........................................................",
    "######ooo#ooo#####...........................#####ooo#ooo######...........................................................",
    "#####ooooooooo#####.........................#####ooooooooo#####...........................................................",
    "######o#o#o#o#o####.........................####o#o#o#o#o######...........................................................",
    ".####oooooooooo####.........................####oooooooo#o####............................................................",
    ".#####ooo#ooo#o####.........................####ooooo#o#o#####............................................................",
    ".######ooooooooo####.......................####ooooooo#oo#####............................................................",
    ".#####o#o#o#o#o#####.......................#####ooooo#o#o#####............................................................",
    "..#####oooooooooo####.....................####oooooooo#o#####.............................................................",
    "..######o#ooo#ooo#####...................#####ooooooo#o######.............................................................",
    "..#####ooooooooooo#####.................#####ooooooooo#o#####.............................................................",
    "...#####o#o#o#o#o#o#####...............#####o#ooo#o#o#o#####..............................................................",
    "...######o#ooooooooo######...........######ooooooo#o#o######..............................................................",
    "....######o#o#ooo#ooo#####################ooooooo#o#o######...............................................................",
    "....#######oooooooooooo#################oooooooooo#oo######...............................................................",
    ".....#######o#o#o#o#o#o#o#############o#ooooooo#o#oo######................................................................",
    ".....######o#o#ooooooooooooo#######ooooooooooo#o#ooo######................................................................",
    "......######o#o#o#ooo#ooo#ooo#ooo#ooooooooo#o#o#ooo######.................................................................",
    ".......######o#ooo#ooooooooooooooooooooooo#ooo#ooo######..................................................................",
    "........########o#o#o#o#o#o#o#ooooooooo#o#o#o#ooo######...................................................................",
    ".........########o#o#o#o#o#o#ooooooo#o#o#o#o#ooo######....................................................................",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#oo#######.....................................................................",
    "...........########ooo#ooo#ooo#ooo#ooo#oooooo#######......................................................................",
    "............##########o#o#o#o#o#o#o#o#o#ooo########.......................................................................",
    ".............##########ooooo#o#o#o#ooooo##########........................................................................",
    "..............############ooooooooooo############.........................................................................",
    "................###############################...........................................................................",
    "..................###########################.............................................................................",
    "....................#######################...............................................................................",
    ".......................#################..................................................................................",
    "...........................#########......................................................................................"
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56, sway=sin(t*PI/28);
    const offset=y=>R((60-y)*.077*sway);
    paint(key,0,0,(x,y,c)=>dot(x+offset(y),y,c));
    for(const [x,y,start] of [[108,27,6],[86,49,16]]){
      const r=R(6*pulse(t,start,start+5,start+6,start+12));
      if(r)glint(x+offset(y),y,r);
    }
    return canvas;
  };
})();
return key_plain_mono;
}
]);
