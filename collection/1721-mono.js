window.pixelBatch("1721-mono",[
function(){
const kitchentimer_mono = (() => {
  // キッチンタイマー　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const base = { x: -1, y: 58, rows: [
    "...#####################################################################################################################...",
    "..#######################################################################################################################..",
    ".#########################################################################################################################.",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###########################################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###########################################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###########################################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "########o#########################################################################################################o########",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "#######ooo#######################################################################################################ooo#######",
    "###o###ooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooo#######",
    "#######ooo#######################################################################################################ooo#######",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "#######ooo#########o###################################################################################o#########ooo#######",
    "###o###ooo#o###o##ooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##ooo##o###o#ooo#######",
    "#######ooo#o######ooo#################################################################################ooo######o#ooo#######",
    "#####o#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#ooo#o#####",
    "#######ooo#o###o##ooo#################o#############################################o#################ooo##o###o#ooo#######",
    "#######ooo#o###o##ooo##o###o###o###o#ooo###o###o###o###o###o#o#o###o###o###o###o###ooo#o###o###o###o##ooo##o###o#ooo#######",
    "#######ooo#o###o##ooo################ooo####################ooo####################ooo################ooo##o###o#ooo#######",
    "#####o#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#ooo#o#####",
    "###########o###o##ooo####o###########ooo####################ooo####################ooo###########o####ooo##o###o###########",
    "#######o###o###o##ooo##o#o#o###o###o#ooo###o###o###o###o###ooooo###o###o###o###o###ooo#o###o###o#o#o##ooo##o###o###o#######",
    "###############o##ooo####o#####o#####ooo######o#############ooo#############o######ooo#####o#####o####ooo##o###############",
    "#########o#o#o#o#ooooo#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#ooooo#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#########",
    "##################ooo####o#####o#####ooo######o######o######ooo######o######o######ooo#####o#####o####ooo##################",
    "#######o#######o###o###o#o#o###o###o#ooo###o##oo###o#o#o###ooooo###o#o#o###oo##o###ooo#o###o###o#o#o###o###o#######o#######",
    "###############################o#####ooo######o######o######ooo######o######o######ooo#####o###############################",
    ".####o#o#o#######o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#ooooo#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#######o#o#o####.",
    ".####################################ooo######o######o######ooo######o######o######ooo####################################.",
    ".######o###o#o#############o###o###o##oo###o###o###o#o#o###o##oo###o#o#o###o###o###oo##o###o###o###############o###o######.",
    ".#############ooo#########################################################################################################.",
    "..#####o#o#o#ooooo#o#################o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#####..",
    "..############ooooo#o#o#o###################################ooo###################################o#o####################..",
    "...####o###o#o#ooooooo#o#o#o#o#o###########################oooo############################o#o#o#o#o#o#o###o###o###o####...",
    "...###########o##oooooo#o#o#o#o#o#o#o#o#o#o################ooooo################o#o#o#o#o#o#o#o#o#o#o###################...",
    "....#####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....##########o#o####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################....",
    ".....######o#o#o#o#o###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o###o###o######.....",
    "......########o#o#o#o####oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####################......",
    ".......######o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o######.......",
    ".......#######o#o#o#o#o#o#######ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#####o#o###############.......",
    "........#######o#o#o#o#o#o#o###o###ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo###o#o#o#o#o###o#######........",
    ".........#######o#o#o#o#o#o#o#############ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######oooo###o#o#o#o#o#############.........",
    "..........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#########..........",
    "............#################################################################ooooo#############################............",
    ".............##########o###o###o###o###o###o###o###o###o###o###o###o###ooooooo#o###o###o###o###o###o##########.............",
    "...............################################################oooooooo#####################################...............",
    "................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########................",
    "..................#######################################################################################..................",
    "....................###################o###o###o###o###o###o###o###o###o###o###o###o###################....................",
    ".......................#############################################################################.......................",
    "..........................#######################################################################..........................",
    ".............................#################################################################.............................",
    ".................................#########################################################.................................",
    "......................................###############################################......................................",
    "................................................###########################................................................"
  ] };

  const top = { x: 0, y: 3, rows: [
    "....................................................#################....................................................",
    ".............................................###############################.............................................",
    ".........................................#######################################.........................................",
    "......................................#############################################......................................",
    "...................................#############ooo#ooo#ooo#ooo#ooo#ooo#o#############...................................",
    ".................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.................................",
    "..............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..............................",
    "............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............................",
    "..........................########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########..........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................",
    "........................######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........................",
    "......................#######o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......................",
    ".....................#####o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#o#o#####.....................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#########....................",
    "...................#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####...................",
    ".................######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##########.................",
    "................#####oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o######................",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################...............",
    "..............####o#o#o#ooooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#o#o####..............",
    "..............###o#o#o#ooo#ooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###############..............",
    ".............###ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo##o###o#o#o###.............",
    "............#####o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##############............",
    "...........#####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######o#o#####...........",
    "..........#####o#o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##############..........",
    "..........###oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo##o###o#o####..........",
    ".........####o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#############.........",
    "........####o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######o#o####........",
    "........###o#o#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo############........",
    ".......#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo###o#o#o#####.......",
    "......#####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#############......",
    "......####o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o####......",
    ".....####o#o#o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#############.....",
    ".....####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####.....",
    "....#####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#############....",
    "....####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######o#o####....",
    "....###o#o#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##############....",
    "...#####ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#####...",
    "...####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################...",
    "...###o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###...",
    "..#####o#o#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################..",
    "..####o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#o####..",
    "..###o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################..",
    "..####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o####..",
    ".####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.",
    ".####oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.",
    ".###o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###.",
    ".####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.",
    ".###ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o###o#o#o###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################",
    "####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####",
    "#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################",
    "####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o###o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################",
    ".###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###.",
    ".########o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################.",
    ".#####o#o#o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################..",
    "..####o#o#o#o#o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o####..",
    "...###############ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################################...",
    "...#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....##################ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################....",
    ".....#####o#o#o#o#o###o##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#####.....",
    "......#####################ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################......",
    ".......#####o#o#o#o#o#o#o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "........##########################oooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################################........",
    ".........#####o#o#o#o#o#o#o###o###o##oooooo###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o#o#o#####.........",
    "..........################################oooooooo#############################################################..........",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".............###############################################################################################.............",
    "...............#########o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#########...............",
    ".................#######################################################################################.................",
    "...................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...................",
    "......................#############################################################################......................",
    "..........................#####################################################################..........................",
    "..............................#############################################################..............................",
    "....................................#################################################....................................",
    ".............................................###############################............................................."
  ] };

  const dial = { x: 38, y: 0, rows: [
    ".................#########...................",
    "...............##############................",
    ".............##################..............",
    "............####################.............",
    "...........######o#o#o#o#o#######............",
    "..........####ooooo#o#o#o#o#o#####...........",
    ".........####ooo#ooo#o#o#o#o#######..........",
    ".........###ooooooooooooo#o#o#o#####.........",
    "........#####ooo#ooooooooo###########........",
    ".......####oooooooooooooo#o#o###o####........",
    ".......####o#ooooooo#o#o#o#o##########.......",
    "......####ooooooooooo#ooo#o#o#o#o#o###.......",
    "......#####o#ooooo#o#o#o#o#############......",
    "......####ooooooooo#o#o#o#o#o###o#o####......",
    "......#####o#ooo#ooo#o#o#o#o#######o###......",
    "......####ooooooooooo#ooo#o#o#o#o#oo###......",
    ".....######o#ooo#o#o#o#o#o#########o####.....",
    ".....#####ooooooooo#o#o#o#o#o###o#o#####.....",
    ".....######o#ooo#ooo#o#o#o#o#######o####.....",
    ".....#####ooooooooooo#ooo#o#o#o#o#oo####.....",
    ".....######o#ooo#o#o#o#o#o#########o####.....",
    ".....#####ooooooooo#o#o#o#o#o###o#o#####.....",
    ".....######o#ooo#ooo#o#o#o#o#######o####.....",
    ".....###o#ooooooooooo#ooo#o#o#o#o#oo####.....",
    ".....######o#ooo#o#o#o#o#o#########o####.....",
    ".....###o#ooooooooo#o#o#o#o#o###o#o#####.....",
    ".....######o#ooo#ooo#o#o#o#o#######o####.....",
    ".....###o#ooooooooooo#ooo#o#o#o#o#oo####.....",
    ".....######o#ooo#o#o#o#o#o#########o####.....",
    ".....###o#ooooooooo#o#o#o#o#o###o#o#####.....",
    ".....######o#ooo#ooo#o#o#o#o#######o####.....",
    ".....###o#ooooooooooo#ooo#o#o#o#o#oo####.....",
    ".....######o#ooo#o#o#o#o#o#########o####.....",
    ".....###o#ooooooooo#o#o#o#o#o###o#o#####.....",
    ".....######o#ooo#ooo#o#o#o#o#######o####.....",
    ".....###o#ooooooooooo#ooo#o#o#o#o#oo####.....",
    ".....######o#ooo#o#o#o#o#o#########o####.....",
    ".....###o#ooooooooo#o#o#o#o#o###o#o#####.....",
    ".....######o#ooo#ooo#o#o#o#o#######o####.....",
    ".....###o#ooooooooooo#ooo#o#o#o#o#oo####.....",
    "....#######o#ooo#o#o#o#o#o#########o#####....",
    "...#####o#ooooooooo#o#o#o#o#o###o#o#######...",
    "..#########o#ooo#ooo#o#o#o#o#######o#######..",
    "..######o#ooooooooooo#ooo#o#o#o#o#oo#######..",
    ".##########o#ooo#o#o#o#o#o#########o########.",
    ".###o#####ooooooooo#o#o#o#o#o###o#o#####o###.",
    ".##########o#ooo#ooo#o#o#o#o#######o########.",
    "####o#####oooo################o#o#oo####o####",
    ".##########o#oo##oooooooooo########o########.",
    ".###o#o###oooooo##oooooooo######o#o###o#o###.",
    ".##########o#ooo###oooooo###################.",
    "..####o####ooooooo##oooo####o#o#o#####o####..",
    "..###########ooo#o###oo####################..",
    "...#####o####oooooo#######o#o#######o#####...",
    "....###########o#ooo#####o#o#############....",
    ".....#####o#######################o#####.....",
    "......#################################......",
    ".......#########o###########o#########.......",
    ".........###########################.........",
    "...........#######################...........",
    "..............#################..............",
    "......................#......................"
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
    const t=frame%54, turn=pulse(t,1,15,20,36);
    const bell=t>=36&&t<=45?[0,2,-2,5,-5,2,-2,2,0,0][t-36]:0;
    paint(base);
    paint(top,bell,0);
    rotate(dial,60,24,-.54*turn,R(turn*12)+bell,0);
    const tip=60+R(26*turn)+bell;
    stroke(tip,53,tip,62,4);
    stroke(tip,53,tip,62,2,'o');
    return canvas;
  };
})();
return kitchentimer_mono;
},
function(){
const ricepaddle_mono = (() => {
  // しゃもじ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const paddle = { x: 0, y: 0, rows: [
    ".......................................................................................##############.....................",
    "..................................................................................######################..................",
    "...............................................................................############################...............",
    "............................................................................###############oooooo############.............",
    "..........................................................................###########o#o#o#o#o#o#o#o#o########............",
    "........................................................................#########oooooooooooooooooooooooo######...........",
    "......................................................................#########o#o#o#ooooooooooooooooooo#o#######.........",
    "....................................................................#######ooooooooooooooooooooooooooooooooo######........",
    "..................................................................#######o#o#o#ooooooooooooooooooooooooooooo#o#####.......",
    ".................................................................######oooooooooooooooooooooooooooooooooooooooo#####......",
    "...............................................................######o#o#o#ooooooooooooooooooooooooooooooooooo#o####......",
    "..............................................................######ooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "............................................................#######o#o#ooooooooooooooooooooooooooooooooooooooooo#o####....",
    "...........................................................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo###....",
    "..........................................................#####o#o####ooooo###ooooo###ooooo###ooooo###ooooo###oo#o#####...",
    ".........................................................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "........................................................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o####..",
    "......................................................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".....................................................######o#ooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooooo#o#####.",
    ".....................................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "....................................................#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o####",
    "...................................................####oooooooo###ooooo###ooooo###ooooo###ooooo###ooooo###oooooooooooo####",
    "..................................................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    ".................................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".................................................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "................................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "................................................###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "...............................................####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo###",
    "..............................................#####o#oooooo###ooooo###ooooo###ooooo###ooooo###ooooo###ooooo###oooooo#o####",
    "..............................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".............................................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    ".............................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "............................................#####ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooooo#o#o####",
    "............................................###oooooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooooooooo#oo###",
    "...........................................####o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o####",
    "...........................................###ooooooooo###ooooo###ooooo###ooooo###ooooo###ooooo###ooooo###ooooooooo#oo####",
    "..........................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o####",
    "..........................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###.",
    ".........................................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###.",
    ".........................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.",
    ".........................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".........................................###oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##oo###..",
    "........................................#####oooooo###ooooo###ooooo###ooooo###ooooo###ooooo###ooooo###ooooo###oo###o####..",
    "........................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###...",
    "........................................###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###...",
    ".......................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####...",
    ".......................................####o#ooooo#ooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooo###o####....",
    ".......................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####....",
    ".......................................####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####....",
    "......................................####ooooooooooooo###ooooo###ooooo###ooooo###ooooo###ooooo###ooooo###oooo#oo####.....",
    "......................................#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####.....",
    "......................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####......",
    "......................................###o#ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####......",
    "......................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo####.......",
    ".....................................####o#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#####.......",
    ".....................................####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####........",
    ".....................................####oooooooooo###oo#oo###ooooo###ooooo###ooooo###ooooo###ooooo###oo###o#####.........",
    ".....................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo####.........",
    "....................................#####ooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo###o#o####..........",
    "....................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..........",
    "....................................###o#ooooooooooo#ooo#ooo#ooo#ooooooo#ooooooo#ooooooo#ooooooo#ooo###o#o#####...........",
    "...................................####oooooooooooooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oo##oooo####............",
    "...................................####ooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#####.............",
    "..................................####ooooooooooooooooo###ooooo###ooooo###ooooo###ooooo###ooooo#####oooo#####.............",
    "..................................#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo###o#o######..............",
    ".................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#####...............",
    "................................#####ooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooo#o###o#o######................",
    "................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo#####.................",
    "...............................####o#ooooooooo#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooo###o#o#o######..................",
    "..............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooo#####...................",
    ".............................####o#ooooooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooo#####o#o#o#o######....................",
    "............................####ooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo######.....................",
    "...........................####o#ooooooooooo#o#o#ooo#ooo#ooooooooooooooooooooo#o#####o#o#o#o#######.......................",
    "..........................####ooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooo#######........................",
    ".........................####o#ooooooooooo#o#o#ooo#ooooooooooooooooo#o#######o#o#o#o#o#o########..........................",
    "........................####oooooooooooooooooooooooooooooooooooooo#####oooooooooooooooo########...........................",
    ".......................####o#o#ooooooooo#o#ooooo#ooooooooooo#######o#o#o#o#o#o#o#o###########.............................",
    "......................####ooooooooooooooooooooooooooooooo####ooooooooooooooooo#############...............................",
    ".....................####o#o#ooooooooo#o#ooooo#ooooooo#####o#o#o#o#o#o#o################..................................",
    "....................####oooooooooooooooooooooooooooo###oooooooooooo##################.....................................",
    "...................####o#o#ooooooooo#o#ooooo#ooooo###o#o#o#o#o####################........................................",
    "..................####oooooooooooooooooooooooooo###oooooooooo###############..............................................",
    ".................####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o#o############....................................................",
    "................####oooooooooooooooooooooooooo##ooooooooo########.........................................................",
    "...............####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o########............................................................",
    "..............####oooooooooooooooooooooooooo#ooooooooo######..............................................................",
    ".............####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o######................................................................",
    "............####oooooooooooooooooooooooooo#ooooooooo#####.................................................................",
    "...........####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o#####...................................................................",
    "..........####oooooooooooooooooooooooooo#oooooooo#####....................................................................",
    ".........####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o#####.....................................................................",
    "........####oooooooooooooooooooooooooo##oooooooo####......................................................................",
    ".......####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o#####.......................................................................",
    "......####oooooooooooooooooooooooooo##oooooooo####........................................................................",
    ".....####o#o#ooooooooo#o#ooooo#oooo##o#o#o#o#####.........................................................................",
    "....####oooooooooooooooooooooooooo#ooooooooo####..........................................................................",
    "...####o#o#ooooooooooo#ooooo#oooo##o#o#o#o#####...........................................................................",
    "..####oooooooooooooooooooooooooo##oooooooo#####...........................................................................",
    "..###o#o#ooooooooooo#ooooo#oooo##o#o#o#o######............................................................................",
    ".####oooooooooo#oooooooooooooo##oooooooo#####.............................................................................",
    ".####o#ooooo#######oooooooooo##o#o#o#o######..............................................................................",
    ".###ooooooo#########oooooooo##oooooooo####................................................................................",
    "#####ooooo###o#.#o###ooooooo#o#o#o#o######................................................................................",
    "####ooooo###o.....o###oooo##oooooooo#####.................................................................................",
    "###o#oooo##o.......o##ooo##o#o#o#o######..................................................................................",
    "###oooooo###.......###oo##oooooooo#####...................................................................................",
    "###o#ooo###.........#####o#o#o#o######....................................................................................",
    "###oooooo###.......###o#oooooooo#####.....................................................................................",
    "###o#oooo##o.......o###o#o#o#o######......................................................................................",
    "###oooooo###o.....o###oooooooo#####.......................................................................................",
    "###o#o#ooo###o#.#o###o#o#o#o######........................................................................................",
    "###oooooooo#########oooooooo#####.........................................................................................",
    "#####o#ooooo#######o#o#o#o######..........................................................................................",
    "####ooooooooooo#o#oooooooo#####...........................................................................................",
    ".####o#o#o#o#o#o#o#o#o#o######............................................................................................",
    ".####ooooooooooooooooooo#####.............................................................................................",
    "..###o#o#o#o#o#o#o#o#o######..............................................................................................",
    "..#####ooooooooooooooo#####...............................................................................................",
    "...######o#o#o#o#o#o######................................................................................................",
    "....######ooooooooo######.................................................................................................",
    ".....###################..................................................................................................",
    ".......################...................................................................................................",
    ".........############.....................................................................................................",
    "...........#######........................................................................................................"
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const flip=pulse(frame%48,3,16,20,36);
    for(let y=0;y<124;y++){
      for(let x=-2;x<123;x++){
        const narrow=R((x+y-120)*.23*flip*min(1,max(0,(x-y+17)/34)));
        const c=paddle.rows[y+narrow-paddle.y]?.[x+narrow-paddle.x];
        if(c) dot(x,y,c);
      }
    }
    return canvas;
  };
})();
return ricepaddle_mono;
},
function(){
const steamerbasket_mono = (() => {
  // せいろ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const basket = { x: 0, y: 31, rows: [
    "..................................................#####################..................................................",
    ".........................................#######################################.........................................",
    "...................................###################################################...................................",
    "...............................####################ooo#ooo#ooo#ooo#ooo####################...............................",
    "...........................##############ooooooooooooooooooooooooooooooooooooooo##############...........................",
    "........................###########o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o###########........................",
    ".....................#########ooooooooooo#######################################ooooooooooo#########.....................",
    "...................########ooo#ooo#####################################################ooo#ooo########...................",
    "................########ooooooo#############o###o###o###o###o###o###o###o###o#############ooooooo########................",
    "...............######o#o#o#####################################################################o#o#o######...............",
    ".............######ooooo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######ooooo######.............",
    "...........######o#ooo#############################################################################ooo#o######...........",
    "..........#####oooo#####o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#####oooo#####..........",
    ".........####o#o#########################o#o#o#o#########################o#o#o#o#########################o#o####.........",
    "........####oooo######o###o###o###o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o###o###o###o######oooo####........",
    ".......####ooo#################o#o#o#################################################o#o###################ooo####.......",
    "......###oooo###o###o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o###o###o###oooo###......",
    ".....####o#o###############o#################################################################o###############o#o####.....",
    ".....###ooo###o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o###o###ooo###.....",
    "....###ooo###########o#o#########################################################################o#o###########ooo###....",
    "..#####ooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##ooo#####..",
    ".######o#########################################################################################################o######.",
    ".#####ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#####.",
    "#######oo#######################################################################################################oo#######",
    "######ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo######",
    "#######o#########################################################################################################o#######",
    "####o##ooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####ooo#######",
    "#######ooo#####################################################################################################ooo#######",
    "####o###ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo########",
    "#########o#o#################################################################################################o#o#########",
    "####o#o##oooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####oooo##o######",
    "###########ooo#############################################################################################ooo###o#######",
    "########o###oooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooo###o########",
    "#############o#o#########################################################################################o#o###o#########",
    "####o#####o####oooo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######oooo####oo#########",
    "#####o###o#oo####o#ooo#############################################################################ooo#o#####o#o#########",
    "####o#o###ooooo####ooooo########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########ooooo####o#o#o#ooo######",
    "########o##o#ooo#####o#o#o#####################################################################o#o#o#####o######o########",
    "####o#o##o###oooooo#####ooooooo###########o###o###o###o###o###o###o###o###o###o###########ooooooo#####o#o#o####oo#o######",
    "#####o###oo####ooo#oo######ooo#ooo#####################################################ooo#ooo#######o#o#o####oo#o#######",
    "####o#o#o##o###ooooooooo######ooooooooooo#######################################ooooooooooo######oo#ooo#oo###oooo#o######",
    "###########oo####o#o#ooo#oo########o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#########o#o#o#o#o####o##o#########",
    "####o#o#o#ooooo####oooooooooooo##########ooooooooooooooooooooooooooooooooooooooo##########o#o#o#o#o##o#####oo#ooo#o######",
    "#####o###o#ooooo#######ooo#ooo#o#o#################ooo#ooo#ooo#ooo#ooo#################o#o#o#o#o#o#######oo##o#o#o#######",
    "####o#o#o#oooooooo######ooooooooooooooooo#######################################ooooooooooo#ooo#o######oooo#o#ooo#o######",
    "###########o#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#####o#########",
    "####o#o#o#oooooooooooo#########o#oooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#########ooooo#o#o#o#ooo#o######",
    "#####o###o#ooo#ooo#oooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o##########oooo#o#o#o###o#o#o#######",
    "####o#o#o#oooooooooooooooooo#############oooooooooooooooooooooooooooo#oooooooooo#############oooooo#ooo#ooo#o#ooo#o######",
    "###########o#ooo#o#o#ooo#oooooo##################o#o#o#o#o#o#o#o#o#o##oo##################oooo#o#o#o#o#o#o#####o#########",
    "####o#o#o#oooooooooooooooooooooooooo#################################################oooooo#o#o#o#o##oo#o#o#o#ooo#o######",
    "#####o###o#ooo#ooo#ooo#ooo#ooo#o#o#oooooo#######################################oooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#######",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooo#######################ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooo#o######",
    "###########o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#########",
    "####o#o#o#oooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#o#o#o#o#o##oo#o#o#o#ooo#o######",
    "#########o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######",
    "########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooo########",
    "###########o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#########",
    "####o###o#oooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#o#o#o#o#o##oo#o#o#o#ooo########",
    "#########o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#########",
    "####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#oo#########",
    "###########o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#######",
    "########o##ooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#o#o#o#o#o##oo#o#o#o###o########",
    "#########o###o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo########",
    "########ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#ooo#ooo#ooo#ooo###ooo########",
    "###########o###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#########",
    "##########ooo####ooooooooooooooo#oooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#o#o#o#o#o##oo#####o#oo#########",
    ".####o#####oooo####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o##########.",
    ".#####o#o##ooooo######ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooo#ooo#ooo######oo#o###o#o#####.",
    "..###########ooooo#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#############..",
    "..########o###oooooo#######ooooo#oooooooooooooooooooooooooooooooo#ooo#ooooooooooooooo#ooo#o#o########oooo#o###o########..",
    "...############ooo#ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o########oooo#o#o#######o####...",
    "...#####o#o#o####oooooooo##########oooooooooooooooooooooooooooooo#ooo#oooooooooooooooo##########ooo#ooo#####o#o#o#####...",
    "....######o########o#ooo#ooo#############o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#o#o#############ooo#o#o#o###############....",
    "....######oo##o#######ooooooooo##################oooooooooooooooooooo#oo##################ooo#o#o#o#######o###o######....",
    ".....#######o###########oo#ooo#ooooo#################################################ooooo#o#o#o####################.....",
    "......#######oo#o#o#o######oooooooooooooo#######################################ooooooo#ooo#oo######o#o#o#o########......",
    ".......########o###############o#o#o#o#o#oooooooo#######################oooooooo#o#o#o#o#o###############o########.......",
    "........########ooo###o###o########oooooooooooooooooooooooooooooooooooooooooooooooooo#########o###o###o#o########........",
    "..........#########oo####################o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####################o#########..........",
    "...........##########oooo#o#o#o#o#o##############oooooooooooooooooooo#oo##############o#o#o#o#o#ooo###########...........",
    ".............############oo####################################################################o############.............",
    "...............############oooo###o###o###o###o###########################o###o###o###o###o#o#############...............",
    ".................##############o#o#####################################################o#o##############.................",
    "...................################oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo################...................",
    "......................###################o#o#o#o#########################o#o#o#o###################......................",
    ".........................###########################ooooooooooooooooo###########################.........................",
    "............................#################################################################............................",
    "................................#########################################################................................",
    "......................................#############################################......................................",
    "..............................................#############################.............................................."
  ] };

  const cover = { x: -1, y: 10, rows: [
    "....................................................###################....................................................",
    "...........................................#####################################...........................................",
    ".....................................#################################################.....................................",
    "................................#################oooooooooooooooooooooooo##################................................",
    "............................#############ooooooooooooooooooooooooooooooooooooooooo#############............................",
    ".........................###########ooooooooooooooooooooooooooooooooooooooooooooooooooo###########.........................",
    "......................##########ooooooooooooooooooooo#ooo#ooo#ooo#ooo#oooooooooooooooooooooo#########......................",
    "....................########ooooooooooooooooooooooo#####################ooooooooooooooooooooooo########....................",
    "..................#######oooooooooooooo#oo#######################################oo#oooooooooooooo#######..................",
    "................######ooooooooooooooo##############o#o#o#ooooooooooooooo##############ooooooooooooooo######................",
    "..............######ooooooooo#oo##########ooo#o#o##############################oo##########oo#ooooooooo######..............",
    "............######ooooooooooo#########oo###o###o###o###o###o###o###o###o###o###o##ooooo#######ooooooooooo######............",
    "...........#####ooooooo#oo######o#######################################################o########oo#ooooooo#####...........",
    "..........####ooooooooo######ooo#o#o#o#o#o#o#o#o#o###oooooooooo###ooo###oo#o#o#o#o#o#o#o#o#ooo######ooooooooo####..........",
    "........#####oooooooo#####################ooo######oooooo#ooo#ooo#####ooooooo#ooo##############oo#####ooooooo######........",
    ".......####oooooooo####o###o###o###ooooooooo#o#o#ooooooooooooo#o#o##oooooooooooooo#o#o#o###o###o##oo####oooooooo####.......",
    "......####ooooo#oo###oo#########ooooooooo#o#o#o###oooooooooo##o#o#o##oooooooooo###o#o#o#ooo##############oo#ooo#o####......",
    ".....####ooooooo###o#o#o#o#ooo#o#ooooooo#ooooooooo#ooooooo#o#ooooooo#o#ooooooo#ooooooooo#ooooo#o#o#o#ooo###ooooooo####.....",
    ".....###ooooo#o###########o#o#o#o##oo###ooo#o#o#o#o#o#ooo##oo#o#o#o#o###o#o#o#ooo#o#o#o#o###o###o#####o#o###o#ooo#o###.....",
    "....###ooooooo#####o###ooooooooooo#o#o##oooooooooooooo#o###ooooooooooooo#o#o##oooooooooooooo#o###ooo#ooooo###ooooooo###....",
    "...####oooo#o##########oooo#o#o#o#o#######ooooo#o#o#o#o######oooo#o#o#o#o#######ooooo#o#o#o#o######oooo#o#o###o#ooo#####...",
    "...###oooooo###o#o#ooo###ooooooooo###oooo###ooooooooo###oooo###ooooooooo###oooo###ooooooooo###oooo###ooooooo###oooooo###...",
    "...###oooooo######ooo#oo###oooo####oooooo#o###ooooo###ooooooo####oooo####oooo#ooo###ooooo###ooooo#oo###oooo####oo#ooo###...",
    "..###oooooo####o#ooooooooo###o###oooooooooooo###o###oooooooooooo###o###oooooooooooo###o###oooooooooooo###o######oooooo###..",
    ".####oooooo#####ooooooooo#o####ooooooooooooo##o###ooooooooooooo######oooooooooooooo#####ooooooooooooo#o####ooo##ooo#oo####.",
    "#####oooooo##o#ooooooooo#ooo#ooooooooooooo#o#o#o#ooooooooooooo#ooo#ooooooooooooo#o#o#o#ooooooooooooo#ooo#ooooo##oooooo#####",
    "######ooo#o####oo#ooo###o#o#o###o#ooo#ooo###o#o#o##oo#ooo#o#o#o#o#o#o#ooo#ooo###o#o#o###o#ooo#ooo###o#o#o###o###o#ooo######",
    "#####oooooo####ooooo#ooooooooooo#ooooo#o#ooooooooo#o#ooooo#ooooooooooo#ooooo#o#ooooooooo#o#ooooo#ooooooooooo####oooooo#####",
    "######o#ooo#######o#ooooo#o#o#o#o#o###ooooo#o#o#o#o###o###ooooo#o#o#o#o###o##oooo#o#o#o#o#o###o#ooooo#o#o#o#o###ooo#o######",
    "###o##oooooo##########oooooooooooooo#####ooooooooooooo#o####oooooooooooooo#####ooooooooooooo#o####oooooooooo###oooooo######",
    "#######oo#ooo######oo###ooooo#o#o#o###oo###oooo#o#o#o####oo###ooooo#o#o#o###oo###oooo#o#o#o####oo###ooooo#o###ooo#oo#######",
    "###o###ooooooo###oooooo###ooooooo###oooooo###ooooooo###oooooo###ooooooo###oooooo###ooooooo###oooooo###oooo###ooooooo#######",
    "########ooo#ooo###ooooooo###ooo###oooooooooo###ooo###oooooooooo###ooo###oooooooooo###ooo###oooooooooo###o###ooo#ooo###o####",
    "###o#o###ooooooo###ooooooo######oooooooooooooo#####ooooooooooooo######oooooooooooooo#####ooooooooooooo#####ooooooo###o#####",
    "##########ooo#ooo#####ooo#####ooooooo#ooo#o#o####oooo#ooo#ooo###o###ooooo#ooo#ooo###o##oooooo#ooo#ooo#####ooo#ooo##########",
    "###o#o#o###oooooooo####o#######ooooooooooo#ooooo#ooooooooooo#o#ooo#o#ooooooooooo#ooooo#ooooooooooo#o####oooooooo###ooo#####",
    "######o######oo#ooo#o############oooooo###o#o#o#o#o#ooooooo###o#o#o###ooooooo#o#o#o#o#o###oooooo######o#ooo#oo####o#o#o####",
    "###o#ooo#o####ooooooooo############ooo#ooooooooooooo#ooo#o#ooooooooooo#o#ooo#ooooooooooooo#ooo######ooooooooo####o#ooo#####",
    "#######o###o####o#ooo#ooo###############ooooo#o#o#o#o###o##oooo#o#o#o#o#o#####ooooo#o#o#o#o#######ooo#ooo#o########o#######",
    "###o#o#ooo#ooo####ooooooooooo#############ooooooooooooo######ooooooooooooo######ooooooo#######ooooooooooo####o#o#ooo#o#####",
    "########ooo#ooo#####ooo#ooo#ooo#############ooooo#o#o###oooo###oooo#o#o####oooo#############ooo#ooo#ooo#######o###o###o####",
    "#####o#o#o#ooooooo####ooooooooooooooo#################oooooooo###ooooo################ooooooooooooooo####ooo#o#ooo#o#o#####",
    "##########ooo#ooo#oo######ooo#ooo#ooo#ooo#########################################ooo#ooo#ooo#ooo#######o#o#####o##########",
    ".####o#o###oo#oooooooo######ooooooooooooooooooooooo#####################ooooooooooooooooooooooo######o#o#o#o#ooo###o#o####.",
    ".#####o###o#o#o#oo##ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o#o##oo#######o###.",
    ".####o#o#o#oo#oooo#ooooooooo#########ooooooooooooooooooooooooooooooooooooooooooooooooo#########o#ooo#oo##ooooo#o#o#o#o####.",
    "..############ooo##oo#ooo#ooo#o############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############o#o#o#o#o#o#o#oo#############..",
    "..#####o#o#o##oooo#oooooooooooooooooo###############ooooooooooooooooooo################o#o#o#o#o#o#o#o##oo#o###o#o#o#####..",
    "...#######o#####oo#oooo#ooo#ooo#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o###o#o#o#o#######o#####...",
    "....#####o#o#o#o#o#ooooooooooooooooooooooooooooooooo###################ooooooooooooooooo#ooo#ooo#o#oooo##o#o#o#o#o#####....",
    ".....######oo######oo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o###############.....",
    "......#####ooooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooo#o#o#o###o#o#o#####......",
    ".......#####ooo#o#######ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#########o###o#####.......",
    "........####oooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#o#####........",
    ".........#####ooo#ooo#########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o###########o#o#######.........",
    "..........######oooooooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o###o#o#o#o#######..........",
    "............######o#ooo#o#############o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#############o#o#o#o######............",
    ".............#######oooooooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#ooo#oo#######.............",
    "...............########oo#ooo#o#####################o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#########...............",
    ".................#########ooooooooooo##o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o##########.................",
    "...................##########oo#o#o#o#o#o#########################################o#o#o#o#o#o###########...................",
    ".....................#############oooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo##############.....................",
    "........................################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################........................",
    "...........................####################ooooooooooooooooooooooooooooo####################...........................",
    "...............................#############################################################...............................",
    "....................................###################################################....................................",
    "..........................................#######################################..........................................",
    ".....................................................#################....................................................."
  ] };

  const steam = { x: -7, y: -28, rows: [
    ".......#......",
    "......###.....",
    "......##o#....",
    "......##oo#...",
    "......##oo##..",
    "......##ooo##.",
    "......##ooo##.",
    ".....##oooo##.",
    ".....##oooo##.",
    "....##ooooo##.",
    "....#ooooo##..",
    "...#oooooo#...",
    "..#oooooo##...",
    ".##ooooo##....",
    "##oooooo#.....",
    "##ooooo##.....",
    "#oooooo##.....",
    "#ooooooo##....",
    "##ooooooo##...",
    "##ooooooooo#..",
    ".##oooooooo##.",
    "..###ooooooo##",
    "....##oooooo##",
    ".....##ooooo##",
    "......##oooo##",
    ".......##ooo#.",
    ".......##oo##.",
    ".......##o##..",
    ".......##o##..",
    ".......####...",
    "........##...."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 18, 1, 1);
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
    const t=frame%54;
    const pry=pulse(t,6,17,21,33)+.4*pulse(t,31,34,36,40);
    paint(basket);
    paint(cover,0,0,(x,y,c)=>dot(x,y-R((x-14)*.15*pry),c));
    for(let k=0;k<2;k++){
      const step=t-5*k-12;
      if(step<0||step>22) continue;
      const fade=pulse(step,-1,5,14,23);
      const x=101-k*17+R(5*sin(step/3));
      stretch(steam,0,0,fade,fade,x,58-R(step*2.35));
    }
    return canvas;
  };
})();
return steamerbasket_mono;
},
function(){
const servingtray_mono = (() => {
  // お盆　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const tray = { x: -2, y: 18, rows: [
    ".....................###################################################################################.....................",
    "...................#######################################################################################...................",
    "..................#########################################################################################..................",
    ".................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.................",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "..............#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..............",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    ".............####o#ooooo#############################################################################o#o#o#o####.............",
    ".............####ooooooo#############################################################################ooooooo####.............",
    ".............####ooooo######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######o#o#o####.............",
    ".............###oooooo###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###oooooo###.............",
    ".............####ooooo###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###o#o#o####.............",
    "............####oooooo##+++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###oooooo####............",
    "............#####ooo#o##+++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+++##o#o#o#####............",
    "............###ooooooo##+++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++##ooooooo###............",
    "............###ooooo####+++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+++####o###o###............",
    "...........####oooooo###+++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++###ooo#oo####...........",
    "...........####ooooo###++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++++###o###o####...........",
    "...........###ooooooo##++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++++##ooo#ooo###...........",
    "...........####ooooo###++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++++###o#o#o####...........",
    "..........####oooooo###++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++++###oooooo####..........",
    "..........#####ooo#o##+++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+++++##o#o#o#####..........",
    "..........###ooooooo##+++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++++##oooooo####..........",
    "..........###o#ooo####+++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+++++####o###o###..........",
    ".........####oooooo###+++++o######################################################################+++++###ooo#oo####.........",
    ".........####ooooo####+++++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++++####o###o####.........",
    ".........####oooooo##+++++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++++##ooo#oo####.........",
    ".........####ooooo###+++++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++++###o###o####.........",
    ".........###oooooo###+++++#++++++++++++++++#o#o#o#o#o#o#o#o#o+++++++++++++++++++++++++++++++++++++#+++++###oooooo###.........",
    "........#####ooo#o###++++#+++++++++########++++++++++++++++++######++++++++++++++++++++++++++++++++#++++###o#o#o#####........",
    "........####oooooo##++++o###o###o###+++++++++++++++++++++++++++++++#o###o##++++++++++++++++++++++++#+++++##oooooo####........",
    "........###o#ooo#o##+++++#++++++++++++++++++++++++++++++++++++++++++++++++##########################+++++##o#o#o#o###........",
    "........###oooooo###+++++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++++###ooo#oo###........",
    ".......####ooooo####++++#+++++++++++ooooooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++#++++####o###o####.......",
    ".......####oooooo##+++++#++oooooooooooooooooooooooooooooo+++++++++++++++++++++++++++++++++++++++++++#+++++##ooo#oo####.......",
    ".......####ooooo###+++++oooooooooooooooooo##########ooooooooooooooooo+++++++++++++ooooooo+++++++++++#+++++###o###o####.......",
    ".......###ooooooo##++++ooooooooooooo++o#o#+++++oooooo#o#oooooooooooooooooooooooooooooooooo+++++++++++#++++###oooooo###.......",
    "......#####ooo#o###++++#oooo+++++++###+++++++++++++++++###ooooooooooooooooooooooooooooooo++++++++++++#++++###o#o#o#####......",
    "......####oooooo###++++#++++++++++o#++++o#o#o#o#o#o++++++#o+++++++++oooooooooooooo+++++++++++++++++++#++++###oooooo####......",
    "......#####ooo#o##++++##+++++++++++###+++++++++++++++++###+++++++++++++++++++++++++++++++++++++++++++##++++##o#o#o#####......",
    "......###ooooooo##++++#++++++++++++++#o#o++++++++++#o#o+++++++++++++++++++++++++++++++++++++++++++++++#++++##ooooooo###......",
    "......###ooooo####++++#+++++++++++++++++###########+++++++++++################++++++++++++++++++++++++#++++####o###o###......",
    ".....####oooooo###++++#+++++#####++++++++++++++++++++++++######++++++++++++++#########++++++++++++++++#++++###ooo#oo####.....",
    ".....####ooooo###++++#######++++++++++++++++++++++++++####++++oooooooooooooooo+++++++###################++++###o###o####.....",
    ".....###ooooooo##++++#++++++++++++++++++++++++++++####+++oooooo++++++++++++++ooooooooo+++++++++++++++++#++++##ooo#ooo###.....",
    ".....####ooo#o###++++#+++++++++++++++++++++++++####+++oooo+++++++++++++++++++++++++++ooooooooooooooooooo++++###o#o#o####.....",
    "....####oooooo###+++##++++++++++++++++++++++####++oooo+++++++++++++++++++++++++++++++++++++++++++++++++##+++###oooooo####....",
    "....#####ooo#o##++++#++++++++++++++++++++####++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++#++++##o#o#o#####....",
    "....###ooooooo##++++#+++++++++++++++#####+++oooo++++++++++++++++++++++++++++++++++++++o#o#o#o#++++++++++#++++##oooooo####....",
    "....###ooooo#o##++++################+++++oooo++++++++++++++++++++++++++++++++++########+++++++####++++++#++++##o#o#o#o###....",
    "....###oooooo###+++#++++++++++++++++ooooo+++++++++++++++++++++++++++++o#o#o#o#o#o++++++++++++++++++++++++#+++###ooo#oo###....",
    "...####ooooo####+++#oooooooooooooooo++++++++++++++++++++++++++++###o#######+++++###o###++++++++++++++++++#+++####o###o####...",
    "...####oooooo##++++#++++++++++++++++++++++++++++++++++++++++o#o#++o#o#++++++++++++++++o#o#+++++++++++++++#++++##ooo#oo####...",
    "...####ooooo###+++#++++++++++++++++++++++++++++++++++++++#########+++++++++++++++++++++++###++++++++++++++#+++###o###o####...",
    "...###oooooo###+++#+++++++++++++++++++++++++++++++++++++o#o#o++++#o#o#o#o#o#o#o#o++++++++++#o+++++++++++++#+++###oooooo###...",
    "..#####ooo#o###+++#+++++++++++++++++++++++++++++++######+##o++++++++++++++++++++++++++++###o++++++++++++++#+++###o#o#o#####..",
    "..####oooooo##++++##o#o#o#+++++++++++++#o#o#o#o#o#+++++++++#o#o+++++++++++++++++++++o#o#o+++++++++++++++++#++++##oooooo####..",
    "..###ooooo#o##+++#++++++++#############+++++++++++++++++++++++######++++++++++#######++++++++++++++++++++++#+++##o#o#o#o###..",
    ".####oooooo###+++#++++++++++++++++++++++++++++++++++++++++++++++++++o#o#o#o#o#o++++++++++++++++++++++++++++#+++###ooo#oo####.",
    ".####ooooo####+++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++####o###o####.",
    "#####oooooo##+++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###ooo#oo#####",
    "#####o#o#o####++#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++###o#o#o#####",
    "####ooooooo###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###ooooooo####",
    "#####o#o#o#o#####################################################################################################o#o#o#o#####",
    "####ooooooooo###################################################################################################ooooooooo####",
    "#####o#o#o#o#o#################################################################################################o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".######o#o#o#o#o#################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".###########################################################################################################################.",
    ".###########################################################################################################################.",
    ".#######o###########################################################################################################o#######.",
    ".##############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####################.",
    ".#####o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#####.",
    ".################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##################.",
    ".#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######.",
    ".##############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####################.",
    ".#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####.",
    ".################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##################.",
    "..######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######..",
    "..#############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###################..",
    "...#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######...",
    "....######################################################################################################################...",
    ".....####################################################################################################################....",
    "......##################################################################################################################.....",
    "........##############################################################################################################.......",
    "..........##########################################################################################################........."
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
    const tip=pulse(frame%52,1,17,20,44);
    resize(tray,60,83,1,1+tip*.21,(x,y,c,X,Y)=>{
      const inside=y>=43&&x>=25-(y-43)*.29&&x<=95+(y-43)*.29;
      dot(X,Y,c==='+'?shade(X,Y,inside?4:13):c);
    });
    if(tip>.5) stroke(32,85,60+R(tip*18),85,1,'o');
    return canvas;
  };
})();
return servingtray_mono;
},
function(){
const papertowels_mono = (() => {
  // キッチンペーパー　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const paperRoll = { x: 0, y: 1, rows: [
    ".........................................###############.........................................",
    ".................................###############################.................................",
    "............................#########################################............................",
    "........................#################################################........................",
    ".....................####################ooooooooooooooo####################.....................",
    "..................##############ooooooooooooooooooooooooooooooooo##############..................",
    "................###########ooooooooooooooooooooooooooooooooooooooooooo###########................",
    "..............##########oooooo#oooooooooooooooooooooooooooooooooooooooooo##########..............",
    "............#########oooooo#o#oooooooooooooooooooooooooooooooooooooooooooooo#########............",
    "..........########oooooo#ooooo#o#oooooooooooooooooooooooooooooooooooooooooooooo########..........",
    ".........#######ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........",
    "........######oooo#o#ooo#ooooooooooooo#o#o#o#o#ooooo#o#o#o#oooooooooooooooooooooooo######........",
    ".......#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "......#####ooo#ooooo#ooooooooo#o#ooo#o#ooooo#########ooooooooooo#o#ooooooooooooooooooo#####......",
    ".....#####ooo#ooooooooooooooooooooooooo###################ooooooooooooooooooooooooooooo#####.....",
    "....#####ooo#ooo#ooooooooo#ooo#o#ooo#########################ooooooooo#ooooooooooooooooo#####....",
    "....####ooo#ooooooooooooooooooooooo###########################ooooooooooooooooooooooooooo####....",
    "...####ooo#ooo#ooooooooooooo#oooo####o##########################oooooooooooooooooooooooooo####...",
    "..#####ooooooooooooooooooooooooo####o#######################o####ooooooooooooooooooooooooo#####..",
    ".#####oooooooo#ooooooo#ooo#ooooo#################################oooooooooooooooooooooooooo#####.",
    ".#####ooo#ooooooooooooooooooooo###o#########o#o#o#o#o#########o###ooooooooooooooooooooooooo#####.",
    "######ooooooooooooooooooooooooo##o#######o###o###o###o############ooooooooooooooooooooooooo######",
    "######ooo#ooooooooooooooooooooo###o#o###o#o#o#o#o#o#o#o#o#########ooooooooooooooooooooooooo######",
    "######oooooooo#ooooooo#ooo#ooooo#################################oooooooooooooooooooooooooo######",
    "#######ooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooo#######",
    "#######ooo#ooo#ooooooooo#ooo#oooo####o###o###o###o###o###o######oooo#ooooooooooooooooooooo#######",
    "####o###ooo#ooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooo########",
    "#########ooo#ooo#ooooooooo#ooo#o#ooo#########################ooo#o#ooo#ooooooooooooooooo#########",
    "####o#####ooo#ooooooooooooooooooooooooo###################ooooooooooooooooooooooooo#ooo####o#####",
    "#####o#####ooo#ooooo#ooooooooo#o#ooo#o#o#ooo#########ooo#o#o#ooo#o#ooooooooo#ooooo#ooo#####o#####",
    "####ooo#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo####oo######",
    "#####o#o######oooo#o#ooo#ooooooooooooo#o#o#o#o#ooo#o#o#o#o#ooooooooooooo#ooo#o#oooo######o#o#####",
    "####o#o#o#######ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo######oo#oo#####",
    "#####o#o#o#o######oooooo#o#ooo#o#o#ooooooooooooooooooooooooooo#o#o#ooo#o#oooooo######o#o#o#o#####",
    "####ooo#oooooo#######oooooo#o#ooooooooooooooooooooooooooooooooooooo#o#oooooo########ooo#ooo######",
    "#####o#o#o#o#o#o########oooooo#o#o#o#ooooooo#o#o#o#o#ooooooo#o#o#o#oooooo########o#o#o#o#o#o#####",
    "####o#o#o#oooooooo#########oooooooooo#o#o#o#o#o#o#o#o#o#o#o#oooooooooo#########oo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#oooooo###########ooooooooooooooooooooooooooooooooo############o#o#o#o#o#o#o#o#####",
    "####ooo#oooooooooooooooo#################ooooooooooooooo#################oo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooo#########################################o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooo###############################ooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#o#o#o#ooooo#ooo#ooooo#ooo#o#oo###############oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooo#ooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooo#ooo#ooooooooooooooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooo#o#ooooooo#o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#o#ooooo#ooo#ooooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooo#ooooooooooo#ooooooo#ooooooooooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooo#ooooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooo#o#ooooooo#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#o#o#o#ooooo#ooo#ooooo#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooo#ooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooo#ooo#ooooooooooooooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#ooo#ooo#o#ooooooo#o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    ".####o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".######o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######.",
    "..######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo######..",
    "..#######o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####...",
    "....#####o#o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####....",
    ".....######oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#######.....",
    "......######oo#ooo#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######......",
    ".......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#######.......",
    "........########oooooooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#########........",
    ".........#########ooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#########.........",
    "...........#########oooooooooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o##########...........",
    "............############ooooooooooooooo#ooooooooooooooooooooooooooo#ooo#o############............",
    "..............#############ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############..............",
    "................################ooooooooooooooooooooooooooooooooo################................",
    "...................######################o#ooo#ooo#ooo#o######################...................",
    "......................#####################################################......................",
    ".........................###############################################.........................",
    ".............................#######################################.............................",
    "....................................#########################...................................."
  ] };

  const sheet = { x: 40, y: 21, rows: [
    "...........................................................#################..",
    "......................................................#######################.",
    "...................................................############oooooooooooo###",
    "................................................#########ooo#ooo#ooo#o#o#o####",
    ".............................................########oooooooooooooooooooooo###",
    "...........................................#######oooooooooooooooooooo#ooo####",
    "........................................#######oooooooooooooooooooooooooooo###",
    "......................................#######ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "...................................######oooooooooooooooooooooooooooooooooo###",
    ".................................######ooooooooooooooooooooooooooooooo#ooo####",
    "..............................#######oooooooooooooooooooooooooooooooooooooo###",
    "...........................#######oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    ".........................#######ooooooooooooooooooooooooooooooooooooooooooo###",
    "......................#######ooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "...................#######ooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "..............##########oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "........#############oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "..###############ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    ".###########oooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo###",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#ooo####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooo#ooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooooo#ooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooo#ooo#ooooooooooooooooooooooooo#ooo#ooooo###",
    "###ooo#ooooooooooooooooooooooooooooo#o#ooooooooooooooooooo#ooooooo#o#o#ooo####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooo#ooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##ooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooooo#ooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooo#ooo#ooooooooooooooooooooooooo#ooo#ooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooo#o#ooooooooooooooooooo#ooooooo#o#o#ooo####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooo#ooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##ooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooooo#ooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo###",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooo#o#o####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o####",
    "##oooooooooooooooooo#oooooooooooooo#ooo#ooooooooo#ooooooooooo#################",
    "###ooo#ooooooooooooo#ooooooooooooooo#o#ooooooo#o#ooooooo#####################.",
    "##oooooooooooooooooo#oooooooooooooooooooooooooooooooo#############....######..",
    "###o#o#ooooooooooooooooooooooooooooooooo#o#o#ooo#o#########...................",
    "##ooooooooooooooooooooooooooooooooooooooo#oooooo#######.......................",
    "###ooo#ooooooooooooooooooooooooooooooo#oooooo#######..........................",
    "##ooooooooooooooooooooooooooooooooooooooooo######.............................",
    "###o#o#ooooooooooooooooooooooooo#o#ooooo#######...............................",
    "##ooooooooooooooooooooooooooo#oooooooo######..................................",
    "###ooo#ooooooooooooooooooo#o#oooooo#######....................................",
    "##ooooooooooooooooooooooooooooooo######.......................................",
    "###o#o#ooooooooooo#o#o#ooooooo#######.........................................",
    "##ooooooooooo#ooo#ooooooooo#######............................................",
    "###o#o#o#o#ooooooooooooo########..............................................",
    "##ooooooooooooooooo##########.................................................",
    "###o#o#ooooooo############....................................................",
    "######################........................................................",
    ".################.............................................................",
    "..########...................................................................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52, curl=pulse(t,2,14,17,31)-.18*pulse(t,30,36,39,47);
    paint(paperRoll);
    for(let y=17;y<126;y++){
      const lift=max(0,y-39)/61;
      for(let x=sheet.x;x<=128;x++){
        const edge=max(0,x-60)/60;
        const wave=edge*edge*curl*lift;
        const i=x-sheet.x-R(7*wave),j=y-sheet.y+R(28*wave);
        const c=sheet.rows[j]?.[i];
        if(c) dot(x,y,c);
      }
    }
    return canvas;
  };
})();
return papertowels_mono;
},
function(){
const canopener_mono = (() => {
  // 缶切り　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lever = { x: 6, y: 39, rows: [
    ".................................................................................##.........",
    ".............................................................................##########.....",
    "............................................................................#####oo#####....",
    "...........................................................................####o#o#o#o###...",
    "..........................................................................####ooo#ooo#o###..",
    ".........................................................................####ooo#o#o#o#o###.",
    "........................................................................####ooo#ooo#ooo#o##.",
    "......................................................................#####ooo#o#o#o#o#o###.",
    ".....................................................................#####ooo#ooo#ooo#ooo##.",
    "....................................................................###o#o#o#o#o#o#o#o#o#o##",
    "...................................................................###ooooo#ooo#ooo#ooo#o##.",
    "..................................................................###ooo#o#o#o#o#o#o#o#o###.",
    ".................................................................###ooooo#ooo#ooo#ooo#ooo##.",
    "................................................................###ooo#o#o#o#o#o#o#o#o#o###.",
    "..............................................................####ooooo#ooo#ooo#ooo#o#####..",
    ".............................................................####ooo#o#o#o#o#o#o#o#o#o###...",
    "............................................................###oooooo#ooo#ooo#ooo#o#o###....",
    "...........................................................####ooo#o#o#o#o#o#o#o###o###.....",
    "..........................................................###oo#ooo#ooo#ooo#ooo###o###......",
    ".........................................................####o#o#o#o#o#o#o#o#o#######.......",
    ".......................................................####oo#ooo#ooo#ooo#ooo#######........",
    "......................................................####oo#o#o#o#o#o#o#o#o######..........",
    ".....................................................###ooo#ooo#ooo#ooo#ooo##o###...........",
    "....................................................###ooo#o#o#o#o#o#o#o#o######............",
    "...................................................###ooo#ooo#ooo#ooo#ooo##o###.............",
    "..................................................###ooo#o#o#o#o#o#o#o#o######..............",
    ".................................................###ooo#ooo#ooo#ooo#ooo######...............",
    "............................................#######ooo#o#o#o#o#o#o#o#o######................",
    "..........................................#########oo#ooo#ooo#ooo#ooo#o###..................",
    "........................................#############o#o#o#o#o#o#o#o#o###...................",
    ".......................................#######o#######o#ooo#ooo#oo##o###....................",
    "......................................#####o#o#o#######o#o#o#o#o###o###.....................",
    ".....................................#####o#o#o#o#o####oo#ooo#oo######......................",
    "....................................#####o#o#o#o#o#####o#o#o#o#######.......................",
    "..................................######o#o#o#o#oooo####ooo#oo#####.........................",
    ".................................######o#o#ooo#o#o#o#####o#o######..........................",
    "................................######o#o#ooooooooooo#####o######...........................",
    "...............................######o#o#ooooo#o#o#o#o##########............................",
    ".............................#######o#o#ooooooooooooo#o########.............................",
    "............................#####o#o#o#ooooo#o#o#o#o#o#o######..............................",
    "...........................#####o#o#o#ooooooooooooo#o#o######...............................",
    "..........................#####o#o#o#ooooo#o#o#o#o#o#o#o#####...............................",
    ".........................#####o#o#o#ooooooooooo#o#o#o#o#o#####..............................",
    ".......................######o#o#o#ooooo#o#o#o#o#o#o#o#o#o####..............................",
    "......................######o#o#o#ooooooooooo#o#o#o#o#o#o#o###..............................",
    "....................#######o#o#o#ooooo#o#o#o#o#o#o#o###o#o####..............................",
    "...................#######o#o#ooooooooooooo#o#o#o#o#o###o#####..............................",
    "..................#####o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#o###...............................",
    ".................#####o#o#o#ooooooooooo#o#o#o#o#o#o###o#o####...............................",
    "................#####o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#o####................................",
    "..............######o#o#o#ooooooooooo#o#o#o#o#o#o###o#######................................",
    ".............######o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#######.................................",
    "............######o#o#o#ooooooooooo#o#o#o#o#o#o###o#######..................................",
    "...........######o#o#o#ooooo#o#o#o#o#o#o#o#o#####o######....................................",
    "..........######o#o#o#ooooooooo#o#o#o#o#o###o###o######.....................................",
    "........#####o#o#o#o#ooooo#o#o#o#o#o#o#o#####o#o#####.......................................",
    ".......#####o#o#o#ooooooooooo#o#o#o#o#o###o#o#o#####........................................",
    "......#####o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#o#####.........................................",
    "....######o#o#o#ooooooooooo#o#o#o#o#o###o#o#######..........................................",
    "....#####o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#######...........................................",
    "...#####o#o#o#ooooooooo#o#o#o#o#o#o###o#o######.............................................",
    "..#####o#o#o#ooooo#o#o#o#o#o#o#o#######o######..............................................",
    "..####o#o#o#ooooooooo#o#o#o#o#o#o###o#o######...............................................",
    ".####o#o#o#ooooo#o#o#o#o#o#o#o#####o#o######................................................",
    ".#####o#o#ooooooooo#o#o#o#o#o#o###o#o#####..................................................",
    ".####o#o#ooooo#o#o#o#o#o#o#o#####o#######...................................................",
    ".###o#o#o#ooooo#o#o#o#o#o#o#o###o######.....................................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#####o######......................................................",
    "####o#o#ooooo#o#o#o#o#o###o###o######.......................................................",
    ".####o#o#o#o#o#o#o#o#o#####o#o######........................................................",
    ".###o#ooooo#o#o#o#o#o###o#o#o#####..........................................................",
    ".####o#o#o#o#o#o#o#o#####o#o#####...........................................................",
    "..####o#o#o#o#o#o#o###o#o#o#####............................................................",
    "..#####o#o#o#o#o#o#####o#######.............................................................",
    "...###o#o#o#o#o#o###o#o#######..............................................................",
    "...####o#o#o#o#o#####o######................................................................",
    "....####o#o#o#o###o#o######.................................................................",
    ".....######o#o#o###o######..................................................................",
    ".....#######o#o#o########...................................................................",
    "......#################.....................................................................",
    "........#############.......................................................................",
    "..........#########.........................................................................",
    ".............###............................................................................"
  ] };

  const body = { x: 0, y: 15, rows: [
    "..................................................................................##############.....................",
    "................................................................................##################...................",
    "...............................................................................####################..................",
    "...............................................................................####ooooo#o#o#o#####..................",
    "..............................................................................###oooooo#ooo#o#o#o###.................",
    "..............................................................................###o#ooooo#o#o########.................",
    "..............................................................................###oooooooo#ooo#o#####.................",
    "..............................................................................###o#ooooo#o#o#o######.................",
    "..............................................................................###oooooo#ooo#o#o#o###.................",
    "..............................................................................###o#ooooo#o#o########.................",
    "..............................................................................###oooooooo#ooo#o#####.................",
    "..............................................................................###o#ooooo#o#o#o######.................",
    "..............................................................................###oooooo#ooo#o#o#o###.................",
    "..............................................................................###o#ooooo#o#o########.................",
    "..............................................................................###oooooooo#ooo#o#####.................",
    "..............................................................................###o#ooooo#o#o#o######.................",
    "..............................................................................###oooooo#ooo#o#o#o###.................",
    ".........................................########################################o#ooooo#o#o#################........",
    "..........#####################################################################################################......",
    ".......##########################################################################################################....",
    "......###################################################oooooo#o#################################################...",
    ".....####################################################o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooo#o#o#o##ooooooooooooooooooooooooooooooooooooooooo#####..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooo######.",
    "..######o#o#oooooooooooooooooooooooooooooooooooooooooo###oooooo#o#o##oooooooooooooooooooooooooooooooooooooooooo#####.",
    ".######o#oooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o#o#o##ooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo####o##ooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooo###ooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooo###ooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####o##oo#####ooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo####o##oooooooooooooooooooooooooooooooooooooooooo######",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o##ooooooooooooooooooooooooooooooooooooooo####o####",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#############################################o#o###",
    ".#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#########################################o#o#o####",
    ".##########################################################o#o#o#######o###o###o###o###o###o###o###o###o###o###o#####",
    "..########o###o###o###o###o###o###o###o###o###o###o###o##oooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...########################################################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "....########o###o###o###o###o###o###o###o###o###o###o###ooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".....####################################################o#o#o#o#######o###o###o###o###o###o###o###o###o###o#######..",
    "......################################################o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    ".......##########################################################################################################....",
    "..........#####################################################################################################......",
    ".........................................####################################################################........"
  ] };

  const knob = { x: 58, y: 4, rows: [
    "........###############################################........",
    "......###################################################......",
    "....#######################################################....",
    "...#########################################################...",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#####ooooooooooooooooooooooo#o###o###o###o###o###o###o#######.",
    "#######o#######################################################",
    "####ooo#o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "#####o#o#######################################################",
    "#####ooo######o###########o###########o###########o###o###o####",
    "###############################################################",
    "####o###o###########o###########o###########o#######o###o######",
    "###############################################################",
    "######o#######o###########o###########o###########o###o###o####",
    "###############################################################",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o######",
    ".#############################################################.",
    ".#####o###o###################################################.",
    "..###########################################################..",
    "..###########################################################..",
    "...#########################################################...",
    "....#######################################################....",
    "......###################################################......",
    "........###############################################........"
  ] };

  const teeth = { x: 65, y: 34, rows: [
    "........................##.....##........................",
    "...................########...########...................",
    "..................##########.##########..................",
    ".................#####oooo#####oooo#####.................",
    "..............##.###ooooooo###ooooooo###.##..............",
    ".............#######ooooooo###ooooooo#######.............",
    "...........#########oooooooo#oooooooo#########...........",
    "..........###ooo####ooooooooooooooooo####ooo###..........",
    ".........###oooooo#ooooooooooooooooooo#oooooo###.........",
    "........###ooooooooooooooooooooooooooooooooooo###........",
    "........##ooooooooooooooooooooooooooooooooooooo##........",
    "........###ooooooooooooooooooooooooooooooooooo###........",
    "......#####ooooooooooooooooooooooooooooooooooo#####......",
    ".....######ooooooooooooooooooooooooooooooooooo######.....",
    "....########ooooooooooooooooooooooooooooooooo########....",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...##ooooooooooooooooooooooooooooooooooooooooooooooo##...",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo###...",
    "....###ooooooooooooooooooooooooooooooooooooooooooo###....",
    "..#####ooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..#####ooooooooooooooooooooooooooooooooooooooooooo#####..",
    "....###ooooooooooooooooooooooooooooooooooooooooooo###....",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "...##ooooooooooooooooooooooooooooooooooooooooooooooo##...",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo###...",
    "....########ooooooooooooooooooooooooooooooooo########....",
    ".....######ooooooooooooooooooooooooooooooooooo######.....",
    "......#####ooooooooooooooooooooooooooooooooooo#####......",
    "........###ooooooooooooooooooooooooooooooooooo###........",
    "........##ooooooooooooooooooooooooooooooooooooo##........",
    "........###ooooooooooooooooooooooooooooooooooo###........",
    ".........###oooooo#ooooooooooooooooooo#oooooo###.........",
    "..........###ooo####ooooooooooooooooo####ooo###..........",
    "...........#########oooooooo#oooooooo#########...........",
    ".............#######ooooooo###ooooooo#######.............",
    "..............##.###ooooooo###ooooooo###.##..............",
    ".................#####oooo#####oooo#####.................",
    "..................##########.##########..................",
    "...................########...########...................",
    "........................##.....##........................"
  ] };

  const blade = { x: 72, y: 41, rows: [
    ".....................#.....................",
    "...............#############...............",
    ".............#################.............",
    "...........#####################...........",
    ".........#####o#o#o#o#o#o#o#o#####.........",
    "........###########################........",
    ".......###o#o####oooooooo#####o#o###.......",
    "......#########oooooooooooo##########......",
    ".....###o#o##oooooooooooooooo###o#o###.....",
    "....########oooooo#o#o#o#ooo#o#########....",
    "....##o#o##ooooooooooooooooooooo##o#o##....",
    "...#######oooo#o#o#o#o#o#o#o#o#o########...",
    "...###o##ooooooooooooooooooooooooo##o###...",
    "..######oooo#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..##o###ooooooooooooooooooooooooooo###o##..",
    ".######ooo#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".###o##ooooooooooooooooooooooooooooo##o###.",
    ".######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".###o#oooooooooooooooooooooooooooooo##o###.",
    ".#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".###o#oooooooooooooooooooooooooooooo##o###.",
    "######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".###o##ooooooooooooooooooooooooooooo##o###.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".###o##ooooooooooooooooooooooooooooo##o###.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".###o##ooooooooooooooooooooooooooooo##o###.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..##o###ooooooooooooooooooooooooooo###o##..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...###o##ooooooooooooooooooooooooo##o###...",
    "...########o#o#o#o#o#o#o#o#o#o#o########...",
    "....##o#o##ooooooooooooooooooooo##o#o##....",
    "....#########o#o#o#o#o#o#o#o#o#########....",
    ".....###o#o###ooooooooooooooo###o#o###.....",
    "......###########o#o#o#o#o###########......",
    ".......###o#o########o########o#o###.......",
    "........###########################........",
    ".........#####o#o#o#o#o#o#o#o#####.........",
    "...........#####################...........",
    ".............#################.............",
    "...............#############...............",
    ".....................#....................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 21, 1, 1);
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

  const { sin, cos, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42,close=pulse(t,1,12,21,35),turn=pulse(t,8,23,25,40);
    rotate(lever,84,50,.34*close);
    paint(body);
    stretch(knob,89,17,.44+.56*abs(cos(turn*PI*1.5)),1);
    const spin=turn*2.1;
    rotate(teeth,93,62,spin);
    paint(blade);
    disk(93,62,10);
    disk(93,62,8,'o');
    stroke(93-7*cos(spin),62-7*sin(spin),93+7*cos(spin),62+7*sin(spin),1);
    for(let i=0;i<8;i++){
      const a=spin+i*PI/4;
      disk(93+18*cos(a),62+18*sin(a),1,'o');
    }
    return canvas;
  };
})();
return canopener_mono;
},
function(){
const icecreamscoop_mono = (() => {
  // アイスディッシャー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lever = { x: 18, y: 47, rows: [
    "............................................................#.........",
    ".........................................................#######......",
    ".......................................................###########....",
    "......................................................#############...",
    ".....................................................#######o#######..",
    ".....................................................####o###o######..",
    "....................................................####o#o#o#o#o####.",
    "....................................................#####o#o#o#o#####.",
    "....................................................####o#o#o#o#o####.",
    "...................................................######o###o###o####",
    "...................................................#####o#o#o#o#o#####",
    "...................................................####o#o#o#o#o#o####",
    "..................................................####o#o#o#o#o#o####.",
    "..................................................#######o###o#######.",
    "..................................................####o#o#o#o#o#o####.",
    "..................................................#####o#o#o#o#o#####.",
    "..................................................####o#o#o#o#o#o####.",
    ".................................................####o###o###o######..",
    ".................................................#####o#o#o#o#o#####..",
    ".................................................####o#o#o#o#o#o####..",
    ".................................................#####o#o#o#o#o#####..",
    ".................................................####o###o###o######..",
    "................................................####o#o#o#o#o#o####...",
    "................................................#####o#o#o#o#o#####...",
    "................................................####o#o#o#o#o#o####...",
    "................................................#####o###o###o#####...",
    "................................................####ooo#o#o#o#o####...",
    "...............................................####ooooo#o#o#o####....",
    "...............................................#####ooo#o#o#o#####....",
    "...............................................####oooo##o###o####....",
    "...............................................####oooo#o#o#o#####....",
    "...............................................####ooo#o#o#o#o####....",
    "..............................................####ooooo#o#o#o####.....",
    "..............................................####oooo###o#######.....",
    "..............................................####ooo#o#o#o#o####.....",
    ".............................................####ooooo#o#o#o#####.....",
    ".............................................####oooo#o#o#o#####......",
    ".............................................####ooo#o###o######......",
    "............................................####ooo#o#o#o#o#####......",
    "............................................####oooo#o#o#o#####.......",
    "............................................###oooo#o#o#o#o####.......",
    "...........................................####ooo###o###o#####.......",
    "..........................................#####oooo#o#o#o#####........",
    "........................#.................####oooo#o#o#o#o####........",
    "......................#####..............####oooo#o#o#o#o#####........",
    ".....................#######.............####ooo#o###o#######.........",
    "....................####o####...........####ooooo#o#o#o#o####.........",
    "....................###o#o###...........####oooo#o#o#o#o####..........",
    "...................###ooo#o###.........####oooo#o#o#o#o#####..........",
    "...................####o######........####oooo###o###o#####...........",
    "....................###oo######......####oooo#o#o#o#o#o####...........",
    "....................###ooo#o###.....#####ooo#o#o#o#o#o####............",
    "....................####o######....#####ooo#o#o#o#o#o#####............",
    ".....................####o######..#####ooo###o###o#######.............",
    ".....................###ooo#o###.#####ooo#o#o#o#o#o#o####.............",
    ".....................####o##########oooo#o#o#o#o#o#o####..............",
    "......................####o########oooo#o#o#o#o###o#####..............",
    "......................###ooo#o####oooo###o###o###o#####...............",
    "......................####o#####ooooo#o#o#o#o###o#####................",
    "..................#########o#####ooo#o#o#o#o###o#####.................",
    "..............############ooo#o##oo#o#o#o#o###o######.................",
    "..........#############o###o#####o###o###o###o######..................",
    ".......###########o#o#o#o###o#####o#o#o#o###o######...................",
    ".....##########o#o#o#oooo##ooo#o###o#o#o###o######....................",
    "....#######oo#ooooooo#ooo###o#o###o#o#o###o######.....................",
    "...######o#o#ooooo#o#o#o#o###o###########o######......................",
    "..####o#o#ooooo#o#o#o#o#o#o#######o###o#o######.......................",
    ".####o#ooo#o#o#o#o#o#o#o#o#o###o#####o########........................",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#######..........................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o###o#########...........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o###o########.............................",
    ".####o#o#o#o#o#o#o#o#o#o#o#####o########..............................",
    ".###o#ooo#ooo#ooo#ooo#################................................",
    ".####o#o#o#o#o#o#o##################..................................",
    "..####o#o#o#o#o###################....................................",
    "...######o######################......................................",
    "....#########################.........................................",
    ".....#####################............................................",
    ".......###############................................................",
    "..........######......................................................"
  ] };

  const grip = { x: -1, y: 42, rows: [
    "...........................................................................##..........",
    ".......................................................................##########......",
    "......................................................................############.....",
    ".....................................................................######oo######....",
    "....................................................................####o#o#o#o#####...",
    "...................................................................####oooooooooo####..",
    ".................................................................#####ooo#o#o#o#o#####.",
    "................................................................#####ooooo#ooo#ooo####.",
    "...............................................................#####ooo#o#o#o#o#o#o###.",
    "..............................................................####ooooooooooooooooo###.",
    ".............................................................#####ooo#o#o#o#o#o#o#o####",
    "............................................................####oo#ooo#ooo#ooo#ooo####.",
    "..........................................................######o#o#o#o#o#o#o#o#o#o###.",
    ".........................................................#####ooooooooooooooooooooo###.",
    "........................................................#####oo#o#o#o#o#o#o#o#o#o#####.",
    "......................................................#####ooo#ooo#ooo#ooo#ooo#######..",
    "............................................#######..#####ooo#o#o#o#o#o#o#o#o#######...",
    "..........................................###############oooooooooooooooooooo#o####....",
    ".........................................###############ooo#o#o#o#o#o#o#o#o#######.....",
    ".......................................################ooo#ooo#ooo#ooo#ooo##o####......",
    "......................................########o#o######oo#o#o#o#o#o#o#o#o#######.......",
    ".....................................########o###o######oooooooooooooooo#######........",
    "....................................########o#############o#o#o#o#o#o#o#o#####.........",
    "...................................######o#o#######o#######ooo#ooo#oo##o####...........",
    ".................................#######o#o#o#######o#####o#o#o#o#o###o####............",
    "................................#######o#oooooo######o#####oooooooo#o#####.............",
    "...............................#########o#o#ooo#############o#o#o########..............",
    "..............................#######o#ooooooooo#######o#####o#o########...............",
    ".............................#######o#o#ooooo#ooo#######o#####o#######.................",
    "............................#######o#ooooooooo#ooo#######o######o####..................",
    "..........................##########o#ooooo#o###oo##################...................",
    ".........................########o#ooooooo#o#o#o#ooo#######o#######....................",
    "........................######o#o#o#ooooo#o#o#o#o#ooo#######o#####.....................",
    ".......................######o#o#ooooooooo#o#o#o#o#ooo#######o####.....................",
    "......................######o###o#ooooo#o###o###o###o##############....................",
    "....................#######o#o#ooooooo#o#o#o#o#o#o#o#o#o#####o#####....................",
    "...................#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#####o####....................",
    "..................#######o#o#ooooooooo#o#o#o#o#o#o#o#ooo#o#########....................",
    ".................#######o###o#ooooo#o###o###o###o###o##oo##########....................",
    "................#######o#o#ooooooo#o#o#o#o#o#o#o#o#o###ooo#o#######....................",
    "...............#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o######oo#o######....................",
    ".............########o#ooooooooooo#o#o#o#o#o#o#o#o###o###o#o######.....................",
    "............########o###ooooo#o#o###o###o###o###o#######o#########.....................",
    "...........######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###o###o#########......................",
    "..........######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#######o#########.......................",
    ".........######o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o###o#########........................",
    ".......#########o###ooooo#o#o###o###o###o###########o########..........................",
    "......#######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###o###o#######............................",
    ".....#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#######o#o#######.............................",
    "....#######o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#o######...............................",
    "...#########o#ooooo#o#o#o###o###o###o##################................................",
    "..#######o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o###o#o########.................................",
    "..####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#########o########..................................",
    ".######o#o#ooooooooo#o#o#o#o#o#o#o###o###o#o#######....................................",
    ".#######o#ooooo#o###o###o###o###o#################.....................................",
    "#####o#o#o#ooo#ooo#o#o#o#o#o#o#o###o###o#o#######......................................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o######........................................",
    "#####o#ooooooooo#o#o#o#o#o#o#o###o###o########.........................................",
    "####o###o#o#o###o###o###o###########o########..........................................",
    "#####o#ooo#ooo#o#o#o#o#o#o#o###o###o########...........................................",
    "####o#o#o#o#o#o#o#o#o#o#o#########o#######.............................................",
    "#####o#ooooo#o#o#o#o#o#o#o###o#o#o#######..............................................",
    "####o###o###o###o###o###########o#######...............................................",
    "#####o#o#o#o#o#o#o#o#o#o###o#o#o#######................................................",
    "######o#o#o#o#o#o#o#o#######o########..................................................",
    ".####o#o#o#o#o#o#o###o###o#o########...................................................",
    ".#######o###o###o#################.....................................................",
    "..#####o#o#o#o#o###o###o#o#######......................................................",
    "..######o#o#o#o#######o#o#######.......................................................",
    "...######o#o#o###o###o#o#######........................................................",
    "....########o#######o#########.........................................................",
    "....#######o#o#o###o########...........................................................",
    ".....#######o#o#o#o########............................................................",
    "......####################.............................................................",
    "........#################..............................................................",
    ".........##############................................................................",
    "...........##########..................................................................",
    ".............#####....................................................................."
  ] };

  const cup = { x: 41, y: 1, rows: [
    "....................................#########....................................",
    "...............................###################...............................",
    "............................#########################............................",
    ".........................###############################.........................",
    ".......................#############ooooooooooo###########.......................",
    ".....................##########oooooooooooooooooooo#########.....................",
    "....................#########ooooooooooooooooooooooooo#######....................",
    "..................########oooooooooo###########ooooooooo#######..................",
    ".................#######oooooooo###################ooooooo######.................",
    "................#######oooooo#########################oooooo#####................",
    "...............######oooooo########o###o###o###o########oooooo####...............",
    "..............######ooooo#################################o#ooo####..............",
    ".............######oooo######o###o###o###o#o#o#o#o#o#o#o####oooo####.............",
    "............######oooo##################o###o###o###o###o####oooo####............",
    "...........#####ooooo######o###o###o#o#o#o#o#o#o#o#o#o#o#o#####oooo###...........",
    "..........######oooo############################################ooo####..........",
    ".........######oooo##o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo####.........",
    ".........#####oooo##############o###o###o###o#o#o#o#o#o#o###o#####ooo####........",
    "........#####oooo##o###o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo####.......",
    ".......#####oooo######################o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###.......",
    ".......####oooo##o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo###......",
    "......#####ooo##############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo###......",
    ".....#####oooo#####o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###oooo###.....",
    ".....#####o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###.....",
    "....#####ooo#####o###o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o###ooo###....",
    "....#####ooo############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo###....",
    "....####ooo####o###o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#oo###ooo###...",
    "...#####ooo#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###...",
    "...#####ooo##o###o###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o##ooo###...",
    "..#####ooo##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo###..",
    "..#####ooo#####o###o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo###ooo###..",
    "..######oo##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo####..",
    "..#####ooo###o###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo###ooo###..",
    ".#####ooo###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###.",
    ".#####ooo##o###o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooo##ooo###.",
    ".#####o#o#############o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o###.",
    ".#####ooo####o###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo##ooo###.",
    ".#####ooo#######o###o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o###ooo###.",
    "######ooo##o###o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooo##ooo####",
    "######o#o#############o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o####",
    "######ooo####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo##ooo####",
    "######ooo#######o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o###ooo####",
    "######ooo##o###o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo##ooo####",
    "######o#o###########o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#o####",
    "#######ooo###o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooo##ooo#####",
    "####o##ooo######o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o##ooo#####",
    "#######ooo#####o#o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooo##ooo#####",
    "########oo##########o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o##oo######",
    "#####o##ooo##o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo##ooo######",
    ".#######ooo#####o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o###ooo#####.",
    ".####o##ooo####o#o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooo###ooo#####.",
    ".########oo#########o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###oo######.",
    ".####o###ooo###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo###ooo######.",
    ".#########ooo###o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#ooo###ooo#######.",
    "..#####o##oooo###o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooo##oooo######..",
    "..##########oo########o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#ooooo##oo########..",
    "..#####o###oooo##o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo##oooo#######..",
    "..######o###oooo####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#ooooo##oooo########..",
    "...####o#o###ooo###o#o#ooo#ooooooooooooooooooooooooooooooooooooo###ooo###o####...",
    "...###########o#o#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#ooooo###o#o#########...",
    "....#####o#o###ooo###o#o#ooo#ooooooooooooooooooooooooooooooooo###ooo###o#####....",
    "....####o###o##oooo#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###oooo####o####....",
    "....#####o#o#o##oooo####oooooooooooooooooooooooooooooooooooo###oooo##o#o#####....",
    ".....#############o#oo####ooooooo#o#o#o#o#o#o#o#o#oooooooo###oo#o####o######.....",
    ".....######o#o#o###oooo####ooooooooooooooooooooooooooooo####oooo###oooo#####.....",
    "......######o###o###ooooo#####ooooooooooooooooooooooooo###ooooo####oooo####......",
    ".......####o#o#o#o###oooooo#####oooooooooooooooooooo####oooooo###o#ooo####.......",
    ".......#################ooo#o#######oooooooooooo######o#ooo#######ooo#####.......",
    "........#####o#o#o#o#####ooooooo###################ooooooo#####o#oooo####........",
    ".........#######o###o######ooooooooo###########ooooooooo########oooo####.........",
    ".........######ooo#o#o#o######ooooooooooooooooooooooo######o#o#oooo#####.........",
    "..........#####oooo##############oo#ooo#ooo#ooo#oo############oooo#####..........",
    "...........#####oooo#o#o#o#o#############o#############o#o#o#oooo#####...........",
    "............#####oooo###o###o###o###################o###o###oooo#####............",
    ".............#####oooooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oooooo#####.............",
    "..............#####ooooo#################################ooooo#####..............",
    "...............#####oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######...............",
    "................######ooooooo###o###o###o###o###o###ooooooo######................",
    ".................#######oooooooo#o#o#o#o#o#o#o#o#ooooooooo######.................",
    "..................#######oooooooooo###########oooooooooo#######..................",
    "....................########ooooooooooooooooooooooooo########....................",
    ".....................##########oooooooooooooooooooo#########.....................",
    ".......................############ooooooooooo############.......................",
    ".........................###############################.........................",
    "............................#########################............................",
    "...............................###################...............................",
    "....................................#########...................................."
  ] };

  const pins = { x: 59, y: 11, rows: [
    "........................................#......",
    ".....................................#######...",
    "....................................###ooo###..",
    "...................................###ooooo###.",
    "...................................##ooooooo##.",
    "...................................#ooooo#o#o#.",
    "..................................##oooooo#o###",
    "...................................#ooooo#o###.",
    "...................................##ooooo#o##.",
    "...................................###o#o#####.",
    "....................................###o#o###..",
    ".....................................#######...",
    "........................................#......",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "...............................................",
    "......#........................................",
    "...#######.....................................",
    "..###ooo###....................................",
    ".###ooooo###...................................",
    ".##ooooooo##...................................",
    ".#ooooooo###...................................",
    "##oooooooo###..................................",
    ".#ooooo#o#o#...................................",
    ".##ooooo#o##...................................",
    ".###o###o###...................................",
    "..###o#o###....................................",
    "...#######.....................................",
    "......#........................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 16, 1, 1);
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
    const squeeze=pulse(frame%48,3,16,20,35);
    rotate(lever,60,69,.26*squeeze);
    paint(grip);
    paint(cup);
    const sweep=cos(squeeze*PI);
    for(const [r,c] of [[5,'#'],[3,'o'],[1,'#']]){
      let ax=65,ay=61;
      for(let i=1;i<=28;i++){
        const a=PI*i/28;
        const bx=82-R(17*cos(a)+22*sin(a)*sweep);
        const by=39+R(22*cos(a)-17*sin(a)*sweep);
        stroke(ax,ay,bx,by,r,c);
        ax=bx;
        ay=by;
      }
    }
    paint(pins);
    return canvas;
  };
})();
return icecreamscoop_mono;
},
function(){
const citruspress_mono = (() => {
  // レモン絞り器　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const saucer = { x: -1, y: 27, rows: [
    "..............................................####################..........................................................",
    "......................................#####################################.................................................",
    ".................................###############################################............................................",
    ".............................#######################################################........................................",
    "..........................###############oooooooooooooooooooooooooooooo#################....................................",
    ".......................############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############.................................",
    "....................###########ooooooooooooooooooooooooooooooooooooooooooooooooooo###########...............................",
    "...................#########ooo#ooo#ooo#ooo#ooo#ooo#oo###########oo#ooo#ooo#ooo#ooo#oo##########............................",
    ".................#######oooooooooooooooooooo###############################oooooooooooooo########...........................",
    "...............#######ooo#ooo#ooo#ooo###########o###o###o###o###o###o###########o#ooo#ooo#oo########........................",
    "..............######oooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooo#######.......................",
    "............######o#ooo#ooo#oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#######......................",
    "...........#####oooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#####.....................",
    "..........#####oo#ooo#ooo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####oooooo########................",
    ".........####oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo###############........",
    "........####ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo###################...",
    ".......####oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo###################..",
    "......####ooo#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oooooo#ooo#oo###########.",
    ".....####ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooooooo####",
    ".....###ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#ooo#o###",
    "....###ooooooo###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooo###",
    "...####oo#ooo###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########ooooo##o#ooo###",
    "...###oooooo###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo###",
    "..####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###",
    "..###oooooo##o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo####",
    ".#####ooo###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#ooo#oo####",
    ".###oooooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o##oooooo####",
    ".###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#####",
    "####ooooo##o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o##oooooooo####",
    "####o#ooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo#ooo#oo###.",
    "####oooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###ooooooooooo#o#o#o##ooooooooo####.",
    "####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o##oo#ooo#ooo####.",
    "###ooooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o##ooooooooooo####.",
    "####o#oo####o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o###o#ooo#ooo#####..",
    "####oooo###ooooo###o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###o###ooooo#o##oooooooooo####..",
    "####ooo###o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o###ooo#ooo#o####...",
    "####oooo###ooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooo#o#oooooooooo###....",
    "####o#ooo###o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o##oo#ooo#oo####....",
    ".###ooooo##ooooooo#o###o###o###o###o#ooooooooooooooooooooooooooooooooooooooooo#o###o###o###o###o#ooooooo##ooooooooo####.....",
    ".####oo#o###o#o#o###################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################o#o#o###o#ooo#oo####......",
    ".####ooooo###ooooo#ooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooooo#ooooo###ooooooo#####.......",
    ".#####ooo#o#o#o#o#o#o#########o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#########o#o#o#o#ooo#ooo#oo####........",
    ".#####ooooo##ooooooo###o###ooo#o###o#o#o###o##ooooooooooooooooooooooo##o###o#o#o###o#ooo###o###ooooooooooooooooo####........",
    ".#######ooo###o#o#o#o###o#o###############o#####o###o#o#o#o#o#o###o#####o###############o#o###o#o#o#ooooooo#ooo#####........",
    ".######oooooo##ooooooooooo#o#o#ooooo#o#ooooo#ooooo#ooo#o#o#o#ooo#ooooo#ooooo#o#ooooo#o#o#ooooooooooooooooooooo######........",
    ".#######o#ooo###o#o#o#o#o#####o#o#####o#o#####o#####o###o#o###o#####o#####o#o#####o#o#####o#o#o#o#ooooooo#ooo#######........",
    "..#######ooooooo###ooooooo#ooooo###o#ooo###ooooo###oo##ooooo##oo###ooooo###ooo#o###ooooo#ooooooo#oooooooooooo#######........",
    "..####o###o#ooo#o###o#o#o#o#o#o#####o#o#####o#o###o#o###o#o###o#o###o#o#####o#o#####o#o#o#o#o#ooooooooo#ooo########.........",
    "..#####o###ooooooo##oo#ooooooooo#ooooo#o#ooooo#o#ooooo#ooooo#ooooo#o#ooooo#o#ooooo#ooooooooo#oooooooooooooo###o####.........",
    "..##########o#ooo#ooooooo#o#o#o#o#o#o#####o#o#####o#o###o#o###o#o#####o#o#####o#o#o#o#o#o##oooooo#ooo#ooo#####o####.........",
    "..#####o#o####oooooooooooooo#ooooooooo#oooooo##ooooo###ooooo###ooooo##oooooo#ooooooooo#o#oooooooooooooooo###oo#####.........",
    "..########o#####ooo#ooooooooo#o#o#o#o#o#o#o#o###o#o#####o#o#####o#o###o#o#o#o#o#o#o###ooooooooo#ooo#ooo#####o######.........",
    "..#####o#o#o#####ooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooo####oooo#####.........",
    "..#################oo#ooo#oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooo#ooo#ooo#oo######o#o######.........",
    "...####o#o#o#ooo#####oooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o######oooooooooooooooooooooooo#####ooo#ooo####..........",
    "...#######o###o#o#######ooo#ooo#oooooooooooooooo###################oooooooooooooooo#ooo#ooo#ooo#########o#ooo#####..........",
    "...####o#o#o#oooooo######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#ooooooo####..........",
    "...###########o#o#o#o#######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#############o#o#o#####..........",
    "...####o#o#o#ooooooooooo#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o###o###oooooo#####..........",
    "...###########o#o#o#o#oooo##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###################oo##o#####..........",
    "...####o#o#o#ooooooooooooooooo##########oooooooooooooooooooooooooooooooooooooooo###########o#o#o#o#o#o#o#o#o######..........",
    "....##########o#o#o#o#ooooooooooo##############oo#ooo#ooo#ooo#ooo#ooo#ooo###############################o########...........",
    "....#####o#o#ooooooooooooooooooooo#oo##############################################o#o#o###o###o###o###o#o#oo####...........",
    "....##########o#o#o#o#ooooooooooo#o#ooooooo###################################o#o#o#o#o###############oo#########...........",
    ".....####o#o#o#ooooooooooooooooooooo#ooooooooooooooo################oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    ".....###########o#o#o#ooooooooooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############oo#####o#####............",
    "......#####o#o#o#ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o###o##oo#o#o#o#####.............",
    "......############ooo#ooooooooooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########oo######o######.............",
    ".......####o#o#o#o#ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#ooo####..............",
    ".......#######o#######ooooooooooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#########o#####..............",
    "........#####ooo#o#o#o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o##oooo#o#o#o###o#####...............",
    "........######o#o#########ooooooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo###################...............",
    ".........######ooooo#o#o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooo#o#o#o#o#o#o#o######................",
    "..........######o#o#o###########ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######################.................",
    "...........######ooooooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#o#o#o#o#o###o######..................",
    "............########o#ooo################oooooooo#o#o#o#o#o#o#o#o#o#oooooooo#############################...................",
    ".............#######oooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########....................",
    "...............#######oooooooo########################################################################......................",
    "................########oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.......................",
    "..................########ooooooo#o#############################################o#o#o#o############.........................",
    "...................##########ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..........................",
    ".....................###########o#o#o#ooo#ooo#o#####################o#o#o#o#o#o#o#o#o###########............................",
    ".......................############ooooooooooooooooooooooooooooooooooooooo#o#o#o#o############..............................",
    ".........................##############oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############................................",
    "...........................##################ooooooooooooooooooooooooooo##################..................................",
    "..............................#########################################################.....................................",
    ".................................###################################################........................................",
    ".....................................###########################################............................................",
    ".........................................###################################................................................",
    "................................................#####################......................................................."
  ] };

  const cone = { x: 20, y: 3, rows: [
    "..............................#########..................................",
    "...........................##############................................",
    ".........................##################..............................",
    "........................#####################............................",
    "......................###########oo###########...........................",
    ".....................########o#o#o#o#o#o#######..........................",
    "....................#######oo#ooooooo#ooo#######.........................",
    "...................######o#ooooooooooo#o#o#######........................",
    "..................######ooooooooooooooooooooo######......................",
    "..................#####o#ooooooooooooooo#o#o#o######.....................",
    ".................#####ooo#oooooooooooo##o#ooo#o#####.....................",
    "................#####o#o#o#ooooooooooo#o#o#o#o#o#####....................",
    "...............#####oooooooooooooooooooo##oooooo######...................",
    "...............######o#o#ooooooooo#o#o#o#o#o#o#o######...................",
    "..............#####oo#ooooooooooooooooooooo#o#ooo######..................",
    ".............######o#o#ooooooooooooooo#ooo#o###o#o######.................",
    ".............#####oooooooooooo#oooooooooooooo#ooooo#####.................",
    "............#####o#o#ooooooooo#oooo##o#o#o#o###o#o#o#####................",
    "............####o#ooo#ooo#ooo#ooooo#ooooooooooo#o#ooo####................",
    "...........######o#o#ooo#oooo##oooo#oo#ooo#ooo#o#o#o######...............",
    "...........####oooooooo#oooo##ooooo#ooooooooooo#o#oooo####...............",
    "..........#####o#o#ooo##oooo#o#oooo##o#o#o#o#o#o###o#o#####..............",
    "..........####ooo#oooo#oooo###ooooo#ooooooooooooo###o#o####..............",
    ".........######o#o#oo#ooooo#ooooooo##o#ooo#ooo#oo####o######.............",
    ".........#####oooooo##ooooo#ooooooo#ooooooo#ooooo#oo#ooo####.............",
    "........#####o#o#ooo#o#ooo#o#oooooo##o#o#o###o#o#o#####o#####............",
    "........######ooooo#oooooo#oo#ooooo#o#ooooo#ooooooo#o#ooo####............",
    "........#####o#oooo#oooooo#o#oooooo##o#ooo#####ooo#####o######...........",
    ".......#####oooooo#oooooo#ooooooooo#ooooooooooooooo#o###oo####...........",
    ".......######o#oo##o#oooo#oo#oooooo##o#o#o#o###o#o#o#####o#####..........",
    ".......####oo#ooo#ooooooo#ooo#ooooo#o#ooooooo##oooooo#oo#######..........",
    "......#####o#oooo#oo#oooo##o#oooooo##o#ooo#o###ooo#oo####o#####..........",
    "......#####ooooo#ooooooo#oooooooooo#ooooooooo#o#ooooo#o#o#o#####.........",
    "......#####o#ooo#o#o#ooo#o#o#oooooo##o#o#o#o#####o#o#######o####.........",
    ".....#####ooooo##ooooooo##ooo#ooooo#o#ooooooo#o#ooooooo#o##o#####........",
    ".....######oooo#oo#ooooo#o#o#oooooo##o#ooo#oo####o#ooo#####o#####........",
    ".....####oooooo#oooooooo#oooooooooo#ooooooooo#o##oooooo#o#o#o#####.......",
    "....#####o#ooo##oo#ooooo#o#o#oooooo##o#o#o#o#####o#o#o############.......",
    "....######oooo#oo#ooooo#o#ooo#ooooo#o#ooooooooo###ooooo#o#o#######.......",
    "....#####ooooo#o#o#oooo##o#o#oooooo##o#o#o#ooo#####ooo#o#####o#####......",
    "....####oooooo#oooooooo#ooooooooooo##oooooooooo#o#ooooooo#o########......",
    "...######ooooo#o#o#oooo##o#o#ooooooo#o#o#o#o#o#####o#o#o###########......",
    "...#####ooooo#ooo#ooooo#o#ooo#ooooo###ooooooooo#o#ooooooo#o#o#o#####.....",
    "...####o#oooo##o#oooooo##o#o#ooooooo#o#o#o#ooo#####ooo#oo######o####.....",
    "..#####oooooo#ooooooooo#ooooooooooo##oooooooooo#o##oooooooo#o##o#####....",
    "..#####oooooo##o#oooooo##o#o#ooooo#o#o#o#o#o#o#####o#o#o#o#####o#####....",
    "..#####oooooo#ooooooooo#o#ooooooooo###ooo#ooooo#o##oooooooo#o##oo####....",
    "..#####ooooo###o#ooooo###o#o#ooooo#o#o#o#o#ooo#####o#o#ooo############...",
    "..####ooooooo#ooooooooo#ooooooooooo##oooooooooo#o##oooooooo#o#o#oo####...",
    ".#####oooooo###o#ooooo###o#o#ooooo#o#o#o#o#o#o#o#####o#o#o#o#####o####...",
    ".#####ooooo#o#ooooooooo#o#ooooooooo###ooo#ooooooo#o#o#ooooooo#o#o######..",
    ".####ooooooo###ooooooo###o#o#ooooo#o#o#o#o#ooo#o#####o#ooo#o#####o#####..",
    ".####oooooo#o#ooooooooo#ooooooooooo##oooooooooooo#o#ooooooooo#o##oo#####.",
    ".####ooooo#o###ooooooo###o#o#ooooo#o#o#o#o#o#o#o#####o#o#o#o#####o#o####.",
    "######ooo#o#o#ooooooo#o#o#ooooooooo###ooo#ooooooo#o#o#ooooooo#o###oo#####",
    "#####o#o#o#o###ooooooo###o#o#ooooo#o#o#o#o#ooo#oo####o#o#o#o#####o#######",
    "####ooooooooo#ooooooooo#ooooooooooo##oooooooooooo#o##oooooooooo##oo#o####",
    "#####o#o#o#o#o#ooooo#o###o#o#ooooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######",
    "######ooo#ooo#ooooooo#o#o#ooooooooo#o#ooo#ooooooo#o###ooo#ooo#ooo#o#####.",
    ".####o#o#o#o#o#ooooo#o###o#o#ooooo#o###o#o#o#o#o#####o#o#o#o#o#o#o######.",
    ".#####o#o#ooooooooooooo#ooooooooooo#o#ooooooooooo#o##oooooooooo#o#o####..",
    "..#####o#####o#o#o#o#o###o#o#ooooo#o###o#o#o#o#o#o###o#o#o#o###########..",
    "..######o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####...",
    "...######o###o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#######....",
    "....########o#o#o#ooooooooooooooooooo#ooooooooooooooooo#o#o#o#######.....",
    ".....##################o#o#o#o#o#o#o#o#o#o#o#o#o#o################.......",
    "......##########o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o########........",
    "........#############o###o###o###o###o###o###o###o###o#########..........",
    "..........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "............##############################################...............",
    "...............########################################..................",
    "...................################################......................",
    "..........................#################.............................."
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

  const { round:R, sin, cos, PI, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48, p=pulse(t,0,14,16,27);
    paint(saucer);
    paint(cone);
    if(p) stroke(52,20,52,20+R(p*39),3,'o');
    if(t>13&&t<37){
      const a=PI*(t-13)/24;
      glint(56+R(48*cos(a)),57+R(23*sin(a)),min(7,2*(t-13),2*(37-t)));
    }
    return canvas;
  };
})();
return citruspress_mono;
},
function(){
const handmixer_mono = (() => {
  // ハンドミキサー　12fps・32コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const motor = { x: -1, y: -6, rows: [
    "...........................................##################################################..............................",
    ".......................................##########################################################..........................",
    ".....................................##############################################################........................",
    "...................................##################################################################......................",
    "..................................##############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#################....................",
    "................................#########oooooooooooooooooooooooooooooooooooooooooooooooooooooo##########..................",
    "...............................#########o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########.................",
    "..............................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######................",
    ".............................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo######...............",
    "............................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    "............................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#######.............",
    "...........................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "..........................######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####............",
    "..........................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    ".........................#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".........................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "........................#####oooooooooo#ooo#o#o###o###o###o###o###o###o###o###o###o###o#ooo#ooo##########oo######..........",
    "........................#####ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#############oo####..........",
    "........................####o#ooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o###o###o###o#####.........",
    ".......................#####oooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o###o####.........",
    ".......................#####ooooooo#ooo###o#ooo#ooo#################################ooo#ooo###o###o###o###o##o####.........",
    ".......................####ooooooooooooo#o#oooo#########################################ooo##o#ooooooooooo#o#######........",
    ".......................#####ooooooo#o#o#o#o#o#############################################o#####o###o###o##########........",
    "......................#####ooooooooooo#o#oooo#############################################o##o#o#o#o#o#o#o#o##o####........",
    "......................######ooooooo#ooo##oo###################################################o###o###o###o###o####........",
    "......................####oooooooooooo#o#oo######......................................######o#o#########o#o##o####........",
    "......................####o#ooooo#o#o###o#o#####.......................................#######################o#####.......",
    "......................####oooooooooooo#o#oo####.........................................#####o#o#########o#o##o#####.......",
    ".....................#####ooooooooo#o#o#oo#####.........................................######o###o###o###o##oo#####.......",
    ".....................#####oooooooooooo#ooo#####.........................................#######o#o#o#o#o#o###oo#####.......",
    ".....................#####ooooooo#o#o###o######.........................................####o###o###o###o###o#o#####.......",
    ".....................#####oooooooooooo#ooo####..........................................####oo#############oooo#####.......",
    ".....................#####ooooooooo#o#o#oo####..........................................####ooo##########oo#ooo#####.......",
    ".....................#####oooooooooooo#ooo##################################################ooooooooooooooooooo#####.......",
    "...................#####################################################################################o#o#o#o#####.......",
    ".................###########################################################################################ooo#####.......",
    "...............###############################################################################################o#####.......",
    ".............#################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###################.......",
    "............##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########.......",
    "..........########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#######.......",
    ".........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######......",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.....",
    ".......#######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o######....",
    ".......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####....",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#####...",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo####...",
    ".....#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o######..",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#oo####..",
    "....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#o#####.",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######.",
    "...#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####.",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo####.",
    "..######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o######",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####",
    ".#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o######",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####",
    ".#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o######",
    "#####ooo#oooooooooo#oooooo#oooooo#oooooo#oooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####",
    "######o#o#ooo#ooo####oooo###o#oo###oo#o###ooo####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o######",
    "#####o#ooo#ooooooo###oooo###oooo###oooo###oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "####o#o#o#o#ooooooo###oooo###oooo###oooo###oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o######",
    "#####ooo#oooooooooo###oooo###oooo###oooo###oooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    "######o#o#o#o#ooo#oo###oo#o###ooo####oooo###o#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o######",
    "#####o#ooo#ooooooooo###oooo###oooo###oooo###oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#####",
    "######o#o#o#ooooooooo###oooo###oooo###oooo###oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o######",
    "#####ooo#oooooooooooo###oooo###oooo###oooo###oooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    ".#####o#o#o#o###o#ooo###oooo###oo#o###ooo####oooo###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o######",
    ".######ooo#o#o#o#ooooo###oooo###oooo###oooo###oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#####",
    ".#####o#o#o#o#o#o#ooooo#oooooo#oooooo#oooooo#oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######",
    "..####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#####",
    "..######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o######",
    "...#####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo####.",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....######oo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo######.",
    ".....#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o####..",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#####..",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#######....",
    ".........##############################################################################################################....",
    "...........###########################################################################################################.....",
    ".............#######################################################################################################.......",
    "................##################################################################################################.........",
    "....................######################################ooo#o#o#o#o##################oo#o#o#o#o###############...........",
    ".......................................................###################..........###################....................",
    "........................................................#################............#################.....................",
    "..........................................................###ooooooo###................###oooooo####.......................",
    "..........................................................###oo#o#o####................###o#o#o#o###.......................",
    "..........................................................###o#ooooo###................###oooooo####.......................",
    "..........................................................###oo#o#o####................###o#o#o#o###.......................",
    "..........................................................###ooooooo###................###oooooo####.......................",
    "..........................................................###oo#o#o####................###o#o#o#o###.......................",
    "..........................................................###o#ooooo###................###oooooo####.......................",
    "..........................................................###oo#o#o####................###o#o#o#o###.......................",
    "..........................................................####ooooo####................####ooooo####.......................",
    "...........................................................###########..................###########........................",
    "............................................................#########....................#########.........................",
    ".............................................................#######......................#######.........................."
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
    const t=frame%32;
    for(const pin of [1,13]){
      const x=pin===1?63:92;
      const spin=sin(t*PI/8+pin*.14);
      for(const w of [10,R(spin*7)]){
        for(const [r,c] of [[3,'#'],[1,'o']]){
          for(const side of [-1,1]){
            const u=x+side*w;
            stroke(x,86,u,95,r,c);
            stroke(u,95,u,110,r,c);
            stroke(u,110,x+side*3,118,r,c);
            stroke(x+side*3,118,x,118,r,c);
          }
        }
      }
      stroke(x+R(spin*8),98,x+R(spin*8),106,1,'o');
    }
    paint(motor);
    return canvas;
  };
})();
return handmixer_mono;
},
function(){
const foodcontainer_mono = (() => {
  // 保存容器　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const tub = { x: 1, y: 37, rows: [
    ".........#####################################################################################################.........",
    ".......#########################################################################################################.......",
    "......###########################################################################################################......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "....####ooooo#############################################################################################ooooo####....",
    "..#####oo#o#################################################################################################o#oo#####..",
    ".#####oooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###oooo#####.",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "#####oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#####",
    "######oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo######",
    "#####ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#####",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####",
    "######oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo######",
    ".####ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo####.",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".####oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo####.",
    ".#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####.",
    ".####ooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooo####.",
    ".#####o#o#o#################################################################################################o#o#o#####.",
    ".#####ooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooooo#####.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.",
    "..####o#########################################################################################################o####..",
    "..#####oo######################################################################################################oo####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####..",
    "..#####o#ooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####..",
    "..####o#o#ooo#o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####..",
    "..#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o#####..",
    "..######o#o#ooo#o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#ooooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..",
    "..#####o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####..",
    "..######o#ooo#o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######..",
    "..#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o#####..",
    "...#####o#o#ooo#o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#ooooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..",
    "...####o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####...",
    "...#####o#ooo#o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####...",
    "...####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o####...",
    "...#####o#o#ooo#o#o####ooooo#ooo#################ooooooooooo###ooo##################################o#o###o#o#o#####...",
    "...######o#ooo#o#o#####ooooo##ooo###############oooooooooooo##ooo####################################o#o#o#o#o######...",
    "...#####o#ooo#o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#####...",
    "...#####oo#ooo#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#ooo######...",
    "...#####o#o#ooo###o#ooooooooooooooo#ooo#ooo#ooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#####...",
    "...######o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######...",
    "....####o#o#o#o###ooo#ooooooo#ooo#ooo#ooo#ooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#####...",
    "....####oo#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#####....",
    "....####o#o#ooo##oo#ooooooooooooooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o####....",
    "....#####o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####....",
    "....####o#o#o#o###ooo#ooooooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o####....",
    "....####oo#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#####....",
    "....######o#ooo##oo#ooooooooooooooo#ooo#ooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o######....",
    "....#####o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####....",
    "....######o#o#o###ooo#ooooooo#ooo#ooo#ooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o######....",
    "....#####o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####....",
    "....######o#ooo##oo#ooo#ooooooo#ooo#ooo#ooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######....",
    ".....####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####....",
    ".....#####o#o#oo##ooo#ooooooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#####.....",
    ".....####o#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.....",
    ".....#####o#ooo##oo#ooo#ooooooo#ooo#ooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.....",
    ".....####o#o#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o####.....",
    ".....#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#####.....",
    ".....######ooo#oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#oo#####.....",
    ".....#####o#o#o#o#####################################################################################o#o#o#o#####.....",
    ".....######o#o#o#ooo###############################################################################o#o#o#o#o######.....",
    "......####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####......",
    "......#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####......",
    "......######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".......####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o####.......",
    ".......#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "........#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".........######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.........",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........",
    "...........#################################################################################################...........",
    "............###############################################################################################............",
    "..............###########################################################################################..............",
    "................#######################################################################################................",
    "...................#################################################################################..................."
  ] };

  const lid = { x: -2, y: 19, rows: [
    ".....................####################################################################################....................",
    "..................##########################################################################################.................",
    "................##############################################################################################...............",
    "...............################################################################################################..............",
    ".............#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.............",
    "............#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "...........######o#o#o#o#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#o#o#o#o#o#####..........",
    "..........######o#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#o#o#####.........",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++##o######.........",
    ".........#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++o#o######........",
    ".........####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++o#o#####........",
    "........######o+ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#o#####.......",
    "........#####o#ooo+++++++############################################################################+++++++++########.......",
    ".......#####o#+ooo++++++#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+++++++++#o######......",
    ".......####o#oooo++++++##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###++++++++o#o#####......",
    "......######ooooo++++++#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#+++++++++o#o#####.....",
    "......######+ooo++++++###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o##++++++++#o######.....",
    ".....#####o#+ooo++++++#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#+++++++++#o######....",
    ".....####o#+ooo++++++##o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###+++++++++#o#####....",
    "....######+oooo++++++#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#+++++++++o#o#####...",
    "...######o+ooo++++++###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##+++++++++#######...",
    "...#####o+ooo++++++##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##++++++++#o######..",
    "..#####o++ooo++++++##o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###+++++++++#o#####..",
    "..######+ooo+++++++#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#++++++++++#o#####.",
    ".######+oooo++++++###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##+++++++++o######.",
    ".#####++ooo++++++##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+++++++++o######",
    "#####o#++o+++++++############################################################################################+++++++++#o#####",
    "####o#o+++++++++++##########################################################################################++++++++++o######",
    "#####o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o######",
    "#####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#o#####",
    "####o#o#o#++######################################################################################################+#o#o######",
    "#####o###o###########################################################################################################o#######",
    "####o#o#o#o#######################################################################################################o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#ooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooo##ooooooooooooooooooooooooooooo#o#o#o#o#o#o######",
    "#####o###o###o###o###o###o###o###o###o###o###o###o#ooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o###o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".########o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...##############################################o#o#####################o#o##############################################...",
    "....##############################################ooo#ooo#ooo#ooo#ooo#ooo#oo#############################################....",
    ".....##############################################o#o#o#o#o#o#o#o#o#o#o#o##############################################.....",
    ".......###############################################################################################################.......",
    ".........###########################################################################################################.........",
    "..................................................#########################.................................................."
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

  function roll(part, cx, cy, angle, dx, dy, effect) {
    const h = Math.tan(angle/2), s = Math.sin(angle);
    paint(part, 0, 0, (x, y, c) => {
      const u = x-cx-Math.round((y-cy)*h);
      const v = y-cy+Math.round(u*s);
      effect(x, y, c, cx+dx+u-Math.round(v*h), cy+dy+v);
    });
  }

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42;
    const lift=pulse(t,2,12,17,25)+.14*pulse(t,25,27,28,32);
    paint(tub);
    roll(lid,12,53,-.19*lift,0,0,(x,y,c,X,Y)=>{
      dot(X,Y,c==='+'?shade(X,Y,5):c);
    });
    return canvas;
  };
})();
return foodcontainer_mono;
}
]);
