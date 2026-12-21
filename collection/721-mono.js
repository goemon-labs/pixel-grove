window.pixelBatch("721-mono",[
function(){
const shogiplayer_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sage = { x: -2, y: -4, rows: [
    ".....................#...........................................................",
    "...............#############.....................................................",
    "............###################..................................................",
    "..........######oooooooo#########................................................",
    ".........####ooooooooooooooo######...............................................",
    "........###ooooooooooooooooooo#####..............................................",
    ".......###oooooooooooooooooooooo####.............................................",
    "......###ooooooooo##ooooooooooooo####............................................",
    ".....###oooooooo###o#o#ooooooooooo####...........................................",
    "....###oooooooo##oooooooooooooooooo####..........................................",
    "....##oooooo###o#ooo#ooo#ooo#ooooooo###..........................................",
    "...##ooooooo##ooooooooooooooooooooooo###.........................................",
    "...#oooooo###o#o#o#o#o#o#o#o#o#o#o#o####.........................................",
    "..#ooooooo##ooooooooooooooooooooooooo#########...................................",
    "..#ooooo###o#ooo#ooo#ooo#ooo#oo###################...............................",
    "..##ooooo#ooooooooooooooooo##############################........................",
    "...##o#o###o#o#o#o#o#o#o#############o#o#o####################...................",
    "...###oo#oooooooooooo########ooooooooooooooooooo#################................",
    "...###o##ooo#ooo#oo#######oo#ooo#ooo#ooo#ooo#ooo#o#################..............",
    "...###o#oooooooooo#####oooooooooooooooooooooooooooooooooooo##########............",
    "....###o#o#o#o#o#####o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#########..........",
    "....####oooooo#####ooooooooooooooooooooooooooooooooooooooooooooooo######.........",
    ".....####ooo#####ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####........",
    "......####oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".......########o#ooooooooooooooooo#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#####......",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "........#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o###....",
    ".......####ooooooooooooooooooooooooooooooo#####oooooooooooooooooo#oooooooo####...",
    "......#####o#ooooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".....####oooooooooooooooooooooooo#####ooooooooooooooooooooooooooo#o#oooooooo###..",
    "....#####ooooooooooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo####.",
    "....####oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooo#ooooooo###.",
    "...####o#ooooooo#o#o#o#o#o###o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...###oooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooo#ooooo####",
    "..####oo#ooooooo#ooo#o###ooo#ooo#ooo#ooooooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#####",
    "..####ooooooooooooooo##oooooooooooooooooooooooooooooooo###ooooooooooooooooooo####",
    "..###o#ooooooo#o#o###o#o#o#o#o#o#o#ooooooo#####o#o#o#o#######o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooo##oooooooooooooooooooo#########oooooo######oooooooooooooooo###.",
    ".####ooooooo#ooo###o#ooo#ooo#oooooooooo####oo########oo###o#######oo#o####oo####.",
    ".###oooooooooooo##ooooooooooooo##########ooooooo##########oo#############ooo####.",
    "#####o#o#o#o#o###o#o#o#o#o#o#ooo############ooooooo######ooooo#################..",
    "####ooooooooooo#ooooooooooooooooo##################ooo##o######################..",
    "#####ooo#ooo#ooo#ooo###o#ooo#ooo###################oooooo##############oo######..",
    "####oooooooooooooooo####oooooo#####################oooooo############ooooooo###..",
    "#####o#o#o#o#o#o#o#######o#o#####oooooooo#####ooooooooooo#####o#######oooooo###..",
    "####oooooooooooooo###o###oo#####oooooooo#######ooooooooooooooo#########ooooo####.",
    "###o#ooo#ooo#ooo####ooo#######ooooooooo#########oooooooooooooo####ooo##ooooo####.",
    ".########ooooooo#######o####ooooooooooo####ooo##oooooooooooooo####ooo##ooooo####.",
    ".##################o#######oooooooooooo####ooo##oooooooooooooo####ooo##ooooo####.",
    ".###oo###########oooooo##oooooooooooooo####ooo##ooooooooooooo###########ooooo###.",
    ".####o#o#o#######ooo#ooo##oooooooooooo###########ooooooooooooo#########oooooo###.",
    ".###oooooooo###ooo#ooooo###oooooooooooo#########oooooooooooooo#########oooooo###.",
    ".####o#o#o#o###o#####o#o###oooooooooooo#########oooooooooooooo#########oooooo###.",
    "..###oo#ooo###o##ooo#oooo##oooooooooooo#########oooooooooooooo#########oooooo###.",
    "..###o#o#o#o#####ooo##oo###oooooooooooo#########ooooooooooooooo#ooo###ooooooo###.",
    "..####ooooo##ooooooooo#ooo##oooooooooooo#ooo###ooooooo##oooooooo#####oooooooo###.",
    "...####o#o#o###o#o#o###o###oooooooooooooo#####ooooooooo###oooooooo#ooooooooo####.",
    "...#####ooo###oooooo#oooo##ooo#oo#oo#oooooo#ooooooooooooo##ooooooooooo#oo#oo####.",
    "....###o#o#o##oo#oo##ooo###oo##o##o##oooooooooooooooooo##oooooooooooo##o##oo####.",
    "....####oooo###ooooooooo###oo#oo#oo#ooooooooooooooooooooooooooooooooo#oo#ooo####.",
    ".....####o#o###o#o#o#o#o##oo#oo#oo#ooooooooooooooooooooooooooooooooo#oo#oooo###..",
    "......###oo#oo##ooooooo##ooooooooooooooooooooooooooooo#####oooooooooooooooo####..",
    "......#####o#o#####o#####ooooooooooooooooooooooooo##########ooooooooooooooo###...",
    ".......####ooooo#########oooooooooooooooooooooooo##########ooooooooooooooo####...",
    "........#####o#o#o###o####oooooooooooooooooooooooo#####oooooooooooooooooo####....",
    ".........####oo#ooo#ooo####oooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "........#######o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooo###......",
    ".......########ooooooooooo####oooooooooooooooooooooooooooooooooooooooo####.......",
    "......#####o#####o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooo####........",
    ".....####oooooo###o#ooo#ooo#o####ooooooooooooooooooooooooooooooooo######.........",
    "....#####o#o#o#o#####o#o#o#o#o#####ooooooooooooooooooooooooooo#########..........",
    "...####ooooooooooo####oooooooooo#####ooooooooooooooooooooooo##########...........",
    "...####o#o#o#o#o#o#o#####o#o#o#o#o######oooooooooooooooooo##########.............",
    "..####oooooooooooooooo#######oo#ooo########ooooooooooo#############..............",
    ".####o#o#o#o#o#o#o#o#o#o#############o#####################o#######..............",
    ".####ooooooooooooooooooooo###############################ooo##oo###..............",
    ".####o#o#o#o#o#o#o#o#o#o#o###oooo######o#o#o#o#######oooooo##o#o###..............",
    "####oooooooooooooooooooooooo##ooooo###o#ooo#ooo#ooo##ooooo###oo#####.............",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo###o#o#o#o#o#o##ooooo####o#o####.............",
    "####ooooooooooooooooooooooooo###ooooo###o#ooo#ooo###ooooo##oo#ooo###.............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#####o#o#o###ooooo###o#o#o#####............",
    "####ooooooooooooooooooooooooooo###oooooo####ooo###ooooo###o#ooo#oo###............",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo####o###oooooo##o#o#o#o#o###............",
    ".###oooooooooooooooooooooooooooo###ooooooo######oooooo##o#ooo#ooo#####...........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#########oooooo#####ooooo####o#o#o#o#o####...........",
    ".###ooooooooooooooo#oooooo######o#####################################...........",
    ".####o#o#o#o#o#o#o###o#o####oooooooo###################################..........",
    ".####oo#ooooooooo##ooooo###oooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".####o###o#o#o#o###o#o###ooooooooooo#o#o###############################..........",
    ".####oo#oooooooo#ooooo###oooooooooooooo####oooooooooooooooooooooo#######.........",
    "..###o#o#o#o#o###o#o#o##oooooooooooooo#o###ooooooooooooooooooooo########.........",
    "..###oo#o#oooo##oooooo##ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###o###.........",
    "..###o###o#o#o#o#o#o#o##oooooooooooooooo#o###############################........",
    "..###oo#o#ooooooooooo##oooooooooooooooooooo#######o#o#o#o#o#o#o#o###o####........",
    "..#####o#o#o#o#o#o#o#o##oooooooooooooooo#o###########################o###........",
    "..####o#o#o#oooooooooo##ooooooooooooooooo##oooo####################oo#####.......",
    "..#######o###o#o#o#o#o##oooooooooooooooo#o#o#o#o#o#o#######o#o#o#o#o#o####.......",
    "..####o#o#o#oooooooooo###oo##oooooooooo#o##oooooooooooooo###ooo#ooo#ooo###.......",
    "...####o#o#o#o#o#o#o#o###oooo###oooooo#o###o#o#o#o#o#o#o#o###o#o#o#o#o####.......",
    "...###o#o#o#o#oooooooooo###ooooo##oooo#o#ooooooooooooooooo####ooo#ooo#o####......",
    "...####o#o###o#o#o#o#o#o####ooooooooo####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###......",
    "...###ooo#o#o#oooooooooooo######o######oooooooooooooooooooo###o#ooo#ooo####......",
    "...####o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####.....",
    "...####oo#o#o#o#o#o#o#o#oooooooo#ooooooooooooooooooooooooooo##ooo#ooo#oo####.....",
    "...####o#o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####.....",
    "...####oo###################o#o#ooooooooooooooooooooooooooooo###ooo#ooo####......",
    "....###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####......",
    "....######ooooooooooooooooo#####o#o#o#o#o#ooooooooooooooooooo###o#ooo#o###.......",
    "...####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o###o#o#o###o#o#o###........",
    "..####ooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#oooooo###oo#o####........",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.........",
    ".###ooooooooooooooooooooooooooooo##oooooo#o#o#o#o#o#o#o#ooooooo###o####..........",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "..####ooooooooooooooooooooooooo###ooooooooooooooooooooo##############............",
    "...####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o######################.............",
    "....######ooooooooooooooooo################################o#######..............",
    ".....################################################o#o#########................",
    ".......#####################ooo#ooo#########ooo#ooo#o###########.................",
    "........#####################################################....................",
    ".........##################################################......................",
    "..........##############################################.........................",
    "...........#######################################..............................."
  ] };

  const board = { x: 51, y: 64, rows: [
    "............####################################################...........",
    "...........######################################################..........",
    "..........########################################################.........",
    ".........###ooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "........####o#ooo#ooo##oo#ooo#oo##ooo#ooo##oo#ooo#oo##ooo#ooo#oo###........",
    "........####oooooooooo#ooooooooo#ooooooooo#ooooooooo#ooooooooooo####.......",
    "........####ooo#ooo#o#o#ooo#ooo##oo#ooo#oo##ooo#ooo##oo#ooo#ooo#o###.......",
    ".......####oooooooooo#oooooooooo#ooooooooo#ooooooooo#oooooooooooo####......",
    ".......###ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo####......",
    "......###############################################################......",
    "......###oo#ooo#ooo##oo#ooo#ooo#ooo#ooo#oo##ooo#ooo#o#o#ooo#ooo#oo####.....",
    ".....####ooooooooooo#oooooooooo#oooooooooo#oooooooooo#ooooooooooooo###.....",
    ".....#####ooo#ooo#oo##ooo#ooo#o#o#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#o####....",
    ".....###ooooooooooo#ooooooooooo#oooooooooo#oooooooooo#ooooooooooooo####....",
    "....####ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#oo##ooo#ooo#o###ooo#ooo#ooo####....",
    "....###oooooooooooo#oooooooooo#ooooooooooo#ooooooooooo#ooooooooooooo####...",
    "...#####################################################################...",
    "...###oooooooooooo#ooooooooooo#ooooooooooo#ooooooooooo#oooooooooooooo###...",
    "...###o#ooo#ooo#oo##ooo#ooo#oo##ooo#ooo#oo##ooo#ooo#oo##ooo#ooo#ooo#o####..",
    "..####oooooooooooo#ooooooooooo#ooooooooooo#ooooooooooo#ooooooooooooooo###..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo##oo#ooo#ooo##oo#ooo#ooo#ooo#####.",
    ".####oooooooooooo#ooooooooooo#oooooooooooo#oooooooooooo#oooooooooooooo####.",
    ".###ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "####oooooooooooo#oooooooooooo#oooooooooooo#oooooooooooo#ooooooooooooooo####",
    "###########################################################################",
    ".#########################################################################.",
    "..#######################################################################..",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##...",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###...",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###...",
    "..###o#o#o#o#o###################################o#o#o#o#o#o#o#o#o#o####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..######################################################################...",
    "...####################################################################....",
    "....########o#o#o###o###############################o#o#o###o#########.....",
    ".........####ooo#o#o#o####.......................####ooo#o#o#o####.........",
    ".........###o#o#o#o#o#o###.......................###o#o#o#o#o#o###.........",
    ".........####ooo#o#o#o####.......................####ooo#o#o#o####.........",
    ".........###o#o#o###o#####.......................###o#o#o###o#####.........",
    ".........####ooo#o#o#o####.......................####ooo#o#o#o####.........",
    ".........###o#o#o#o#o#o###.......................###o#o#o#o#o#o###.........",
    ".........####o#o#o#o#o####.......................####o#o#o#o#o####.........",
    "..........###############.........................###############..........",
    "...........#############...........................#############...........",
    "............###########.............................###########............"
  ] };

  const sleeve = { x: 39, y: 58, rows: [
    ".........................#############..............",
    "...................#######################..........",
    "................############################........",
    "..............######################o########.......",
    "............##########o#o#o#o#o###ooooo#######......",
    "..........########oooooooooooooo##ooooo########.....",
    "........########o#o#o#o#ooooooo##ooooooo##o####.....",
    ".......######o#ooo#oooooooooooo##ooooooo###o####....",
    "......######o#o#ooooooooooooooo###ooooooo###o###....",
    ".....####ooooooooooooooooooooooo##ooooooo##oo###....",
    "....####o#o#ooooooooooooooo#o#o###ooooooo###o####...",
    "...####ooo#ooooooooooooooo#ooo#oo##ooooooo##o####...",
    "..####o#o#ooooooooooo#o#o#o#o#o#o##ooooooo##o####...",
    ".####oooooooooooooooooooooooooooo##ooooooo##oo###...",
    "####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o##ooooooo##o####...",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooooo##o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#######..",
    "####oooooooooooooooooooooooooooooo##ooooooo##o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##o###..",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooo######..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##ooooooo##o####.",
    "####oooooooooooooo#o#o#o#o#o#o#o#o#o##ooooooo######.",
    "####o###o###o###o###o###o###o###o#####ooooooo######.",
    "####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##o###.",
    ".###o#o###o###o###o###o###o###o###o###ooooooo######.",
    ".###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo######",
    ".###o###o###o###o###o###o###o###o###o##ooooooo######",
    ".###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo######",
    ".###o#o###o###o###o###o###o###o###o#####ooooooo#####",
    ".###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo####.",
    ".###o#o#o###o###o###o###o###o###o###o####ooooo####..",
    ".###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo###...",
    ".###o#o#o#o###o###o###o###o###o###o#o#o####o#####...",
    "..####oooooo#o#o#o#o#o#o#o#o#ooooooooo##########....",
    "...#####o#o#o###o###o###o#o#o#o#o#o############.....",
    "....#######ooo#ooo#ooo#ooo#ooo#o##########.#........",
    ".....###########o#o#o#o#o#o#############............",
    ".......###############################..............",
    ".........##########################.................",
    "............###################.....................",
    "..................#######..........................."
  ] };

  const piece = { x: 73, y: 59, rows: [
    "................###................",
    "...............#####...............",
    ".............#########.............",
    "...........#####o#o#####...........",
    "..........####ooooooo#####.........",
    "........####o#ooo#o#o#######.......",
    ".......####ooooooooooooo#####......",
    "......####ooooooo#ooo#ooo#####.....",
    ".....##oooooooooooooooooooo####....",
    "....####ooo#o#o#o#o#o#o#o#o#####...",
    "....###ooooooooooooooooooooo####...",
    "....##ooo#ooo#ooo#ooo#ooo#oo####...",
    "...###oooooooooooooooooooooo#####..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...##oooooooooooooooooooooooo####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo####..",
    "..###oooooooooooooooooooooooo####..",
    "..##o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..##oooooooooooooooooooooooooo####.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".#################################.",
    ".#################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###################################",
    ".#################################.",
    "..###############################..",
    "...#############################..."
  ] };

  const hand = { x: 64, y: 48, rows: [
    "......................######...........",
    ".................###############.......",
    "................#################......",
    ".............#####################.....",
    "............######oooooooooooo#####....",
    "..........#######ooooooooooooooo####...",
    "........#######oooooooooooooooooo####..",
    "......#######oooo#oooooooooooooooo####.",
    "....#######ooooo###oooooooooooooooo###.",
    "...######ooooooo###oooooooooooooooo####",
    "..#####oooooooooo###ooooooooooooooo####",
    ".####oooooooooooo###ooooooo#######o####",
    "###ooooooooooooooo####################.",
    "####oooooooooooooo################o###.",
    "####ooooooooooooooo########ooooooo####.",
    "####oooooooooooooooooooooooo#####o####.",
    "####oooooooooooooooooo######oooooo###..",
    ".###ooooooooooooooooooooo#ooooooo####..",
    ".###oo#o#o#ooooooooooo#o#o#ooooo####...",
    ".###oooooooooooooooooooooooooo#####....",
    ".###oooo#o#o#o#ooo#o#o#o#ooo######.....",
    "..####ooooooo#ooo#ooo#oooo#######......",
    "...####ooooo#o#o#o#ooo#########........",
    "....####oooooooooo###########..........",
    ".....####ooooo##############...........",
    "......##################...............",
    ".......##############..................",
    ".........########......................",
    "..........###.........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 23, 1, 1);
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
    const t=frame%60,lift=pulse(t,2,14,20,24),reach=pulse(t,27,36,44,59);
    const h=R(17*lift),u=R(6*lift-19*reach),y=-h-R(8*reach);
    paint(sage);
    paint(board);
    rotate(sleeve,49,74,-.36*lift-.21*reach,R(u/2),R(y*.48));
    paint(piece,R(6*lift),-h);
    paint(hand,u,y+4);
    if(t>=24&&t<=27){
      const i=2*(t-24);
      stroke(103+i,73-i,109+i,66-i,2);
      stroke(105+i,81,112+i,81,2);
      stroke(103+i,73-i,109+i,66-i,0,'o');
      stroke(105+i,81,112+i,81,0,'o');
    }
    return canvas;
  };
})();
return shogiplayer_mono;
},
function(){
const chimneyimp_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const boots = { x: 2, y: 78, rows: [
    "......####..................................####................................",
    ".....############..........................############.........................",
    "....####################..................####################..................",
    "...#########################.............#########################..............",
    "...##########################............##########################.............",
    "...###########################...........###########################............",
    "...############################..........############################...........",
    "...############################..........############################...........",
    "..#############################.........#############################...........",
    "..#############################.........#############################...........",
    "..#############################.........#############################...........",
    "..##############################........##############################..........",
    "..##############################........##############################..........",
    "..##############################........##############################..........",
    "..#################o#o############......#################o#o############........",
    "..###############oo#ooo#ooo#o######.....################ooo#ooo#ooo######.......",
    "..###############o#o#o#o#o#o#o######....###############o#o#o#o#o#o#o######......",
    ".#################ooo#ooo#ooo#o######..################oo#ooo#ooo#ooo######.....",
    ".##################o#o#o#o#o#o#o######.##################o#o#o#o#o#o#o######....",
    ".#######################ooo#ooo#o############################oo#ooo#ooo######...",
    ".############################o#o#o#################################o#o#o######..",
    ".#############################ooo#o################################oo#ooo######.",
    ".##############################o#o###################################o#o#######.",
    ".###############################o#####################################o########.",
    ".###############################################################################",
    ".###############################################################################",
    "######oooooooooooooooooooooooooooo##########oooooooooooooooooooooooooooo########",
    "################################################################################",
    "###############################################################################.",
    "###############################################################################.",
    "###############################################################################.",
    ".#############################################################################..",
    "..#####################################.#####################################...",
    "...###################################...###################################...."
  ] };

  const body = { x: -5, y: -5, rows: [
    "...........................................#...............................................",
    "............................###############################................................",
    "......................###########################################..........................",
    "..................################oooo###############################......................",
    "..............##############ooooooooooooooooooooooooooooooo##############..................",
    "...........###########o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    ".........########ooooooooooooooooooooooooooooooooooooooooooooooooooooo########.............",
    ".......#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "......#####oooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo#####..........",
    "....######o#o#ooooooooo#o#o#################################o#o#o#o#o#o#o#o#o######........",
    "...####oooooooooooooooo#########################################oooooooooooooooo####.......",
    "..####o#o#ooooooo#o#################################################o#o#o#o#o#o#o####......",
    ".####oooooooooooo######################o#ooo#ooo#ooo##################oooooooooooo####.....",
    ".###o#o#ooooo#o###################o#o#o###############o#o#o#############o#o#o#o#o#o###.....",
    ".###ooooooooo##################o#o#########################o#o############ooooooooo###.....",
    "####o#o#ooo#o#################o#################################o#o#######o#o#o#o#o####....",
    ".###oooooooo##############oo######################################oo#######oooooooo###.....",
    ".###o#o#o#o#o#############o###########################################o###o#o#o#o#o###.....",
    ".####oooooooo##########o##################################################oooooooo####.....",
    "######o#o#o#o#o#######o#################################################o#o#o#o#o#####.....",
    "###o###oooooooooo####o################################################oooooooooo######.....",
    "####o#####o#o#o#o#o#o###############################################o#o#o#o#o#####o###.....",
    "###o#o#####ooooooo#oooo#########################################oooooooooooo#####o####.....",
    "####o#o#o#####o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#####o#o#o###.....",
    "###o#o#o#o#######oooooooooooooooooooooooooo#oooooooooooooooooooooooooo#######o#o#o####.....",
    "####o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o###.....",
    "###o#o#o#o#o#o#o#o##########ooooooooooooooooooooooooooooooo##########o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#############################################o#o#o#o#o#o#o#o#o###.....",
    "###o#o#o#o#o#o#o#o#o#o###o#o#################################o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#################################################################################.....",
    ".####################################################################################......",
    ".####################################################################################......",
    "..##################################################################################.......",
    "...################################################################################........",
    ".....####ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o####.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "......###o#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#######o#o#o#o#ooo#o#o#o#o#######o#o#o####.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o######o######o#o#o#o#o#o#o#o####o####o#o#o###.........",
    "......###ooo#ooo#ooo#o#o#o#o#o#ooo#o####ooooooo####o#o#ooo#o#o#o###ooooo###o#o####.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooo####o#o#o#o#o#o###ooooooo###o#o###.........",
    "......###o#ooo#ooo#ooo#o#o#o#o#ooo#o##ooooooooooo##o#o#ooo#o#o###ooooooooo###o####.........",
    "......####o#o#o#o#o#o#o###o###o#o#o##ooooooooooooo####o#o#o######ooooooooo####o###.........",
    "......###o######################oo###ooooooooooooo######ooo#####ooooooooooo#######.........",
    "......######o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo###o#o#o#o###ooooooooooo#######.........",
    "......###o#ooooooooooooooooooooooo##oooooooooo#oooo##oooooooo##ooooooooo#ooo######.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o##ooooooooo#####ooo##o#o#o#o##ooooooo#####o##o###.........",
    "......###ooooooo#ooooo#oooooooooo##oooooooo#######oo##ooooooo##oooooo#############.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o##ooooooo#########o##o#o#o#o##ooooo##########o###.........",
    "......###o#ooo#ooo#ooo#o#o#o#o#o###ooooooo#########o###o#o#o###ooooo##############.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o##oooooo#############o#o#o#o##oooo###########o###.........",
    "......###ooo#ooo#ooooo#o#o#o#o#o###oooooo##############o#o#o###oooo###############.........",
    "......####o#o#o#o#o#o#o#o#o#o#o###ooooooo#####ooo###o###o#o###ooooo#####ooo#######.........",
    "......###o#ooo#ooo#ooo#o#o#o#o#o###oooooo#####ooo######o#o#o###oooo#####ooo#######.........",
    "......####o#o#o#o#o#o#o###o###o####oooooo#####ooo#####o###o####oooo#####ooo###o###.........",
    "......###ooo#ooo#ooooo#o#o#o#o#o###ooooo###############o#o#o###ooo################.........",
    "......##############o##############oooooo######################oooo###############.........",
    "......###o#oooooooooooooooooooooo##oooooo#############ooooooo##oooo###############.........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o##oooooo#############o#o#o#o##oooo###########o###.........",
    "......###o#o#ooo#ooo#o#o#o#o#o#ooo##ooooo############o#ooooo###oooo###############.........",
    "......####o#ooooooooooooooooo#o#o###ooooo#############o#o#o#oo##ooo################........",
    "......###o#ooo#ooo#ooo#o#o#o#o#ooo###ooooo###########o#ooo#o#o##oooo#######o#########......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##########o#o#o#o#o####o####o#o#o###########.....",
    "......###ooo#ooo#ooo#o#o#o#o#o#ooo#o##ooooo#ooo####o#o#ooo#o#o#######ooo###############....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o####ooooo########o#o#o#o#o#o#####o#o#################...",
    "......###o#ooo#ooo#ooo#o#o###o#oo##o####oooooo#####o#o#ooo#o#o#####o#o#o#################..",
    "......####o#o#o#o#o#o#o#####o#####o#o######o######o#o#o#o#o#o#o###o#o#o##################..",
    "......###ooo#ooo#ooo#o###o#o###o#o#o#o#o#######o#o#o#o#ooo#o#o###ooooo####################.",
    "......####o#o#o#o#o#o###########o#######################o#######o#ooo#####################.",
    "......###o######################ooo#####################ooo######o#o#o####################.",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#####################.",
    "......###o#oooooooooooooooooooooooooooooooooooooooooooooooooo##o#oooo######################",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####################.",
    "......###o#ooooooo#ooo#ooooooooooooooooo#o#ooo#ooooooooooooooo###o#ooo####################.",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#oo####################.",
    "......###ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###ooo#o####################.",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo##################..",
    "......###o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####o#o###################..",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#################...",
    "......###ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####ooo###############....",
    "......####o#o#o#o#o#o#######################o#########################o#o#o###########.....",
    "......###o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#######o#########......",
    "......####o#########o#######################o#######################o##############........",
    "......###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.........",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".......###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######..........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "........####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######...........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..........####################################################################.............",
    "...........##################################################################..............",
    ".............##############################################################................"
  ] };

  const smoke = { x: -23, y: -23, rows: [
    ".....................#.........................",
    "..................#######...#..................",
    "...............#.####o##########...............",
    "............######ooooooo###o####..............",
    "...........####o#ooooooooooooooo###............",
    "..........##ooooooooooooooooooooo#####.........",
    ".........##oooooooooooooooooooooo#o####........",
    ".........##ooooooooooooooooooooooooooo##.......",
    ".......####oooooooooooooooooooooooooooo##......",
    "......####ooooooooooooooooooooooooooooo##......",
    ".....##oooooooooooooooooooooooooooooooo###.....",
    "....##oooooooooooooooooooooooooooooooooo###....",
    "....##oooooooooooooo#o###ooooooooooooooooo##...",
    "....##ooooooooooooo#########o#ooooooooooooo##..",
    "...##ooooooooooo####.#...#####ooooooooooooo##..",
    "...###ooooooooo####.........###oooooooooooo##..",
    "..##ooooooooooo##.............###ooooooooooo##.",
    ".##oooooooooooo##..............###ooooooooo##..",
    ".##ooooooooooo##................##ooooooooo##..",
    ".##ooooooooo###.................##ooooooooo##..",
    "##ooooooooooo##..................##ooooooooo##.",
    ".##ooooooooo##...................##oo#ooo#oo##.",
    ".##ooooooooo##...................##ooooooooo##.",
    ".##ooooooooo##..................##o#o#o#o#o#o##",
    ".##ooooooooo##...................##ooooooooo##.",
    ".##ooooooooo##...................##oo#ooo#oo##.",
    "##ooooooooooo##..................##ooooooooo##.",
    ".##ooooooooo###.................##o#o#o#o#o##..",
    ".##ooooooooooo##................##ooooooooo##..",
    ".##oooooooooo#o##..............###ooo#ooo#o##..",
    "..##ooooooooooo##.............###ooooooooooo##.",
    "...###ooo#o#o#o####.........####o#o#o#o#o#o##..",
    "...##ooooooooooo####.#...#####ooooooooooooo##..",
    "....##ooo#ooo#ooo#o#########o#ooo#ooo#ooo#o##..",
    "....##oooooooooooooo#o###ooooooooooooooooo##...",
    "....##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....##oooooooooooooooooooooooooooooooo###.....",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##......",
    ".......####oooooooooooooooooooooooooooo##......",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    ".........##oooooooooooooooooooooo#o####........",
    "..........##o#ooo#ooo#ooo#ooo#ooo#####.........",
    "...........####o#ooooooooooooooo###............",
    "............######o#o#o#o###o####..............",
    "...............#.####o##########...............",
    "..................#######...#..................",
    ".....................#........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 31, 1, 1);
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

  const { round:R, sin, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const brace=pulse(t,2,10,11,15)+pulse(t,20,26,27,31);
    const pop=pulse(t,11,14,15,20)+pulse(t,27,30,31,36);
    paint(boots);
    stretch(body,36,86,1+.07*brace,1-.12*brace+.055*pop,-R(2*pop),0);
    for(const start of [12,28]){
      const f=(t-start+60)%60/29;
      if(f>=1)continue;
      const s=(.18+min(.82,2.3*f))*(start===12?1:.68)*min(1,5*(1-f));
      stretch(smoke,0,0,s*.8,s,R(74+32*sin(f*1.86)),R(70-66*f**1.6));
    }
    return canvas;
  };
})();
return chimneyimp_mono;
},
function(){
const wildebeest_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const beast = { x: -8, y: 0, rows: [
    "....................................................................................##..........",
    ".....................................................................#.............####.........",
    "....................................................................###..........#######........",
    "...................................................................#####.......##########.......",
    "..................................................................#######.....###########.......",
    ".................................................................#########..##############......",
    ".................................................................#########################......",
    "................................................................###########################.....",
    "...............................................................############################.....",
    ".........................................................##....############################.....",
    "........................................................####..##############################....",
    ".......................................................#####################################....",
    "......................................................#######################################...",
    "............................................##.......########################################...",
    "...........................................#####.....########################################...",
    "..........................................########..##################oooooooooooooo##########..",
    ".........................................##########################o#o#o#o#o#o#o#o#o##########..",
    ".........................................####################o####ooo#ooo#ooo#ooo#ooo##########.",
    ".........................................###################o##o#o#o#o#o#o#o#o#o#o#o###########.",
    ".........................................##################o##ooooooooooooooooooooooo##########.",
    ".........................................#################o##o#o#o#o#o#o#o#o#o#o#o#o############",
    ".........................................################o#oo#ooo#ooo#ooo#ooo#ooo#ooo###########",
    "........................................################oo#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "........................................##############ooooooooooooooooooooooooooooooo###########",
    "........................................###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "........................................########ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########.",
    "....................................#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    ".................................##########oo####ooooooooooooooooooooooooooooooooooooo#########.",
    "................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    "..............................#############oo#ooo##oo#oo##ooo#oo##ooo#oo##ooo#ooo#ooo##########.",
    "............................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    "...........................#########oooooooooooooo##oooo##oooooo##oooooo##oooooooooooo#########.",
    "..........................#######o#o#o#ooo#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o#o#o#########.",
    ".........................######oo#ooooooooooo#ooo#####oo###oo#oo###oo#oo###oo#ooo#ooo#########..",
    "........................#######o#ooooooooooooo#o#o###o#o###o#o#o###o#o#o###o#o#o#o#o#o########..",
    ".......................#####oooooooooooooooooooooo####oo####oooo####oooo####ooooooooooo#######..",
    ".......................####o#ooooooo#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o########..",
    ".....................#####ooooooo#ooo#ooo#ooo#ooo######o######oo######oo######ooo#ooo#o#######..",
    "....................#######ooooo#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o########..",
    "...................######oooooo#ooo#ooo#ooo#ooo#oo###########oo######oo######oo#ooo#ooo#######..",
    "..................#######o#ooo#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o#######...",
    ".................#######o#ooo#o#o#o#o#o#o#o#o#o#o#############o#######o#######o#o#o#o#o######...",
    "................#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o#######...",
    "...............#########ooooooo#ooo#ooo#ooo#ooo#oo###########oo######oo######oo#ooo#ooo######...",
    "..............#########ooooo#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o#######...",
    "..............########o#ooo#o#o#o#o#o#o#o#o#o#o#o#############o#######o#######o#o#o#o#o######...",
    ".............##########o#o#o#o#o#o#o#o#o#o#o#o#o#############o#######o#######o#o#o#o#o#######...",
    ".............#########o#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#####ooo#####ooo#####ooo#ooo#ooo######...",
    "............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o######....",
    "............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o#o#####....",
    "............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o#o#####o#o#o#o#o######....",
    "...........###########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o###ooo#o###ooo#o###ooo#ooo#oo######....",
    "...........############o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o#o#o######....",
    "...........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o#o#######....",
    "..........#############o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o#o########....",
    "..........########o#####o#o#o#o#o#o#o###o#o#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o########.....",
    "..........#############o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o#######.....",
    ".........#########o#####o#o#o#o#o#o#####o#o#o#o#o#o###o#o###o#o#o###o#o#o###o#o#o#o########.....",
    ".........########o#######o###o###o#######o###o###o###o###o###o###o###o###o###o###o#########.....",
    ".........########o######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".........########o#####.###o###o#######o###o###o###o###o###o###o###o###o###o###o##########......",
    "........###############.##o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......",
    "........#########o####..#o###o#######o###o###o###o###o###o###o###o###o###o###o##########........",
    "........#########o###....#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.........",
    ".......##########o###....##o###o#######o###o###o###o###o###o###o###o###o###############.........",
    ".......#########o###.....#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.........",
    "......##############.....####o###############o###o###o###o###o###o###o#################.........",
    "......##########o##......#o#o#o###############o#o#o#o#o#o#o#o#o#o#o###################..........",
    "......#############......##o###o#######################o###o##########################..........",
    ".....#############.......#o#o#o#######################################################..........",
    ".....#############......#o###o########################################################..........",
    "....#############.......##o#o#o#######################################################..........",
    "....############........###o##########################################################..........",
    "...############........#o#o#o###########o###############################o#o##########...........",
    "..############.........##o###o#########o#o#############################o#o###########...........",
    "..###########..........#o#o#o######.####oo##############################oo###########...........",
    ".##########...........#o###o######..###o#o###################.......###o#o###########...........",
    "##########............##o#o#o#####..####o############...............####o############...........",
    ".#######..............###o###o####..###o#o###########...............###o#o###########...........",
    "..####...............#o#o#o#o#####..####oo###########...............####oo###########...........",
    "...##................##o###o######..###o#o##########................###o#o##########............",
    ".....................#o#o#o#o####...##o#o###########................##o#o###########............",
    "....................#o###o#######...###o############................###o############............",
    ".....................#o#o#o#o###o#.###o#o###########...............###o#o###########............",
    ".....................##o###o######.####o############...............####o############............",
    ".....................#o#o#o#o#####.###o#o###########...............###o#o###########............",
    ".....................####o###o#########o###########...............#####o###########.............",
    ".....................#o#o#o#o#o#######o#o##########...............####o#o##########.............",
    ".....................##o###o###########o###########...............#####o###########.............",
    ".....................#o###############o#############..............####o#############............",
    ".....................################o#o#############............####o#o#############...........",
    "....................##################o###############...........####oo###############..........",
    "....................###################o###############..........####o#o###############.........",
    "....................####################################.........#####o#################........",
    "....................#######ooooooo#######################........########################.......",
    "....................#############oo######################........########################.......",
    "....................##############oo######oo############.........#######oooo############........",
    "...................#################o#######oooo#######..........###########oooo#######.........",
    "...................##################o################...........#####################..........",
    "...................####################o#############.............###################...........",
    "...................####################o############...............#################............",
    "...................####################o###########.................###############.............",
    "....................#########################...................................................",
    ".....................#######################....................................................",
    "......................#####################....................................................."
  ] };

  const hoof = { x: 45, y: 49, rows: [
    ".........########...........",
    "........###########.........",
    ".......#############........",
    "......########o######.......",
    ".....####o#o#o#o#o####......",
    ".....#######o###o######.....",
    ".....####o#o#o#o#o#o####....",
    ".....#####o###o###o######...",
    ".....####o#o#o#o#o#o#o###...",
    ".....#####ooo###o###o#####..",
    ".....####ooooo#o#o#o#o####..",
    ".....#####o#o#o###o###o####.",
    ".....####ooooo#o#o#o#o#####.",
    ".....######oo###o###o######.",
    ".....####o#ooo#o#o#o#o#o###.",
    ".....#####o#o#o###o###o####.",
    ".....####o#ooo#o#o#o#o#o###.",
    ".....######oo###o###o######.",
    "......###o#ooo#o#o#o#o#o###.",
    "......####o#o#o###o###o####.",
    "......###o#ooo#o#o#o#o#####.",
    "......######o#o#o###o######.",
    "......###o#ooooo#o#o#o#####.",
    "......####o#o#o###o###o###..",
    "......###o#ooooo#o#o#o####..",
    "......######o#o#o###o#####..",
    "......###o#ooo#o#o#o#o###...",
    "......####o#o#o###o######...",
    "......###o#ooo#o#o#o#####...",
    "......####ooo###o###o###....",
    "......###ooooo#o#o#o####....",
    "......####o#o#o###o####.....",
    ".....####ooooo#o#o#####.....",
    ".....#####ooo###o######.....",
    ".....####ooo#o#o#o####......",
    "....####o#o###o#######......",
    "....###ooooo#o#o#o####......",
    "...#####o#o#o###o####.......",
    "...####ooo#o#o#o#####.......",
    "...###o#o#o###o#####........",
    "..#####ooo#o#o#o####........",
    "..######o###o###o####.......",
    ".####o#o#o#o#o#o#o####......",
    ".#####o###o###o###o####.....",
    "########################....",
    "####################o####...",
    "############ooooo###oo####..",
    "########ooooo####o###oo####.",
    "##################o##ooo####",
    "###################o##o#####",
    "######################oo####",
    "#######################o####",
    "############################",
    "############################",
    "############################",
    ".##########################.",
    "..########################..",
    "...######################..."
  ] };

  const horns = { x: 46, y: -4, rows: [
    ".....#........................................................................",
    "....###.......................................................................",
    "...#####......................................................................",
    "..#######........................................................#............",
    ".####o###.......................................................###...........",
    ".####o####.....................................................#####..........",
    ".####o####....................................................#######.........",
    ".###o#o###....................................................########........",
    "#####o#####...................................................#########.......",
    "####ooo####...................................................####o####.......",
    "#####o#o###...................................................#####o####......",
    "####o#oo####..................................................###oooo####.....",
    "#####o#o#####.................................................###o#o#####.....",
    "####ooo#o####.................................................###oo#oo###.....",
    "#####o#o#o#####..............................................####o#o#o####....",
    "####o#ooo#o########.....############.........................###oooooo####....",
    ".####o#ooo#o#########################.......................#####ooooo####....",
    ".###ooooooo#oo########################.....................#####oooooo####....",
    ".####o#ooooooo#o#############o#o#o#####..................######ooooo#o####....",
    ".#####ooooooooooo#ooo#ooo#ooo#ooo#ooo##########........######ooooooooo####....",
    "..###o#o#ooooooooo#o#o#o#o#o#o#o#o#o##############...########o#ooooo#o###.....",
    "..####o#ooo#ooooooooooooooooooooooo#oo####################o#ooooooo#oo###.....",
    "...####o#o#o#ooooooooooooooooooooooo#o###################o#ooooooo#o#####.....",
    "...####oo#ooo#ooooooooooooooooooooooo#o###############ooooooooooooooo###......",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#ooooo#o#o#o####......",
    ".....###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########o#ooo#ooooooo#ooo####.......",
    ".....####o#o#o#o###o#o#o#o#o#o#o#o#o#o#########o#o#o#o#ooooo#o#o#o####........",
    "......####ooo#ooo#o####oo#ooo#ooo#ooo#o#########ooooooooooooooooo####.........",
    ".......####o#o#o#o#o#o#####o#o#o#o#o#o#######o###o#o#o#o#o#o#o#o####..........",
    "........####ooo#ooo#ooo#oo###oo#ooo#oo######o####oo#ooo#ooo#ooo####...........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o######............",
    "......###.######o#ooo#ooo#ooo#ooo#ooo###o#o#o#o##ooooooooooo#####.............",
    ".....##############o#o#o#o#o#o#o#o#######o###o#####o#o#o########..............",
    "....######################################o#o#o###o#ooo#######................",
    "...##########################################o#o##############................",
    "...####oooo#############################o###o#o#o##############...............",
    "....###o#o#o#o#o######################ooooo##o###o###o#########...............",
    "....####ooo#ooo#ooo#o#################ooooo###o#o#o#o#o#o#######..............",
    ".....####o#o###o#o#o#o#o#o###########ooooooo###o#o#o#o#o########..............",
    ".....####ooo#####oooooooooo###o#######ooooo###o#o#o#o#o#o#######..............",
    "......###o#o#######o#o#o#o############ooooo######o###o###o#######.............",
    "......####o#oo######ooo#ooo#############o#######o#o#o#o#o########.............",
    ".......####o#o#o#######o#o#o###################o#o#o#o#o#o########............",
    ".......####ooooooo######oooo##o###############o#o#o#o#o#o#o#######............",
    "........#####o#o#o#o#####o#o#######oo############o###o###o#########...........",
    ".........####oo#ooo#oo##ooo#########ooo#######o#o#o#o#o#o#o#o#######..........",
    "..........#####o#o#o#o#o#o#o###o######oo#####o#o#o#o#o#o###o#o#######.........",
    "...........#####oooooooooo####o#o###########o#o#o#####################........",
    "............#######o#o#######o###############o###########o#############.......",
    ".............###############o#o#o#o#######o#o#######ooo#ooo#ooo#########......",
    "...............##############o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######.....",
    "...............###############o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#oo######....",
    "................#################o###o###o###o#o#o#o#o#o#o#o#o#o#o#########...",
    ".................###############o#o#o#o#o###ooo#ooo#o#o#ooo#ooo#oo##########..",
    "..................###############o#o#o#o###o#o#o#o#######o#o#o#o#############.",
    "...................###############o#o#o#o##oo#ooo#########ooo#ooo######o#####.",
    "...................##################o#####o#o#o###########o#o#o#o#####o#####.",
    "....................################o#o###o#ooo#oo#######oo#ooo#ooo##oo#o#####",
    ".....................################o#o###o#o#o#o#######o#o#o#o#o#o#o#o######",
    "......................################o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#oo######",
    ".......................####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "........................####################ooo#ooo#ooo#ooo#ooo#o####oo#######",
    ".........................####################o#o#o#o#o#o#####################.",
    "..........................####################ooo#ooo########################.",
    "...........................######################o#o#############o###########.",
    "...........................#########o###############o####oo#ooo#############..",
    "...........................##############################o#################...",
    "...........................##########o####################################....",
    "...........................##########o#########o#########################.....",
    "...........................##########o##################################......",
    "...........................############################################.......",
    "...........................###########o#o#####o#####################..........",
    "...........................##################o###########.....................",
    "...........................###########o#o####o########........................",
    "...........................############o#####o######..........................",
    "...........................############o####o#######..........................",
    "...........................########################...........................",
    "...........................########################...........................",
    "...........................################o######............................",
    "...........................#######################............................",
    "...........................######################.............................",
    "...........................##########.###########.............................",
    "...........................#########..###########.............................",
    "............................#######....#########..............................",
    ".............................####......#########..............................",
    "..............................##........#######...............................",
    "........................................#######...............................",
    ".........................................#####................................",
    "..........................................###.................................",
    "...........................................#.................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 43, 1, 1);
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
    const t=frame%56,kick=sin(PI*2*(t%12)/12)*pulse(t,0,4,20,24);
    const low=pulse(t,13,26,31,36),lift=pulse(t,31,36,39,53);
    paint(beast);
    rotate(hoof,61,60,.37*kick,0,-R(6*abs(kick)));
    rotate(horns,71,37,.41*low-.36*lift,R(4*low),R(8*low-8*lift));
    return canvas;
  };
})();
return wildebeest_mono;
},
function(){
const coralwand_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const coral = { x: -5, y: -2, rows: [
    "...................................................#........................................................................",
    "................................................#######.....................................................................",
    "...............................................#########....................................................................",
    "..............................................#####o#####...................................................................",
    ".............................................###o#o#o#o###..................................................................",
    "............................................###o#o#o#o#o###.................................................................",
    "............................................####o#o#o######.................................................................",
    "............................................###o#ooo#o#o###.................................................................",
    "..................................#........###o#ooooo#o#o###................................................................",
    "...............................#######.....####o#ooo#o#o####................................................................",
    "..............................#########....#####ooooo###o###................................................................",
    ".............................###########...####o#ooo#o#o####................................................................",
    ".............................###o#o#o###...###o#ooooo#o#o###................................................................",
    ".............................####o#o#####..####o#ooo#o#o####................................................................",
    "............................####oo##o####..#####ooooo###o###................................................................",
    "............................###o#ooo#o#######o#ooooo#o#o####................................................................",
    ".............................###o#o#o#o#######o#ooo#o#o####.................................................................",
    ".............................####ooo#o#######o#ooooo#o#o###.................................................................",
    ".............................###o##oo###########ooo#o######.................................................................",
    "..............................###o#o#o#o#####o#ooo#o#o#o###.................................................................",
    "..............................####o#o#o#o###o#ooooo#o#o###..................................................................",
    "..............................#####ooo#o#o###o#ooo#o#o####..................................................................",
    "...............................#####ooo#o###o#ooo###o#####..................................................................",
    "...............................####o#o#ooo#o#ooooo#o#o###...................................................................",
    "................................####o#o#ooo#o#ooo#o#o####...................................................................",
    "................................#####o#o#ooo#ooo#o#o#o###...................................................................",
    ".................................#######o##oooooo###o###....................................................................",
    "..................................#####o#o#o#ooo#o#o####....................................................................",
    "...................................#######o#ooooo#o#o###....................................................................",
    ".....................................######ooooo#o#o####....................................................................",
    "......................................######ooo#o######.....................................................................",
    "......................................###o#ooooo#o#o###.....................................................................",
    "......................................####o#ooo#o#o####.....................................................................",
    "......................................###o#ooooo#o#o###.....................................................................",
    "......................................######ooo#o######.....................................................................",
    "......................................###o#ooo#o#o#o###.....................................................................",
    ".....................................###o#ooooo#o#o###......................................................................",
    ".....................................####o#ooo#o#o####..................................................#...................",
    ".....................................###o###ooo#o#####...............................................#######................",
    ".....................................####o#ooooo#o#o###.............................................#########...............",
    "..................................########o#ooo#o#o####............................................#####o#####..............",
    ".................................########o#ooooo#o#o###...........................................###o#o#o#o###.............",
    "................................############ooo#o######..........................................###o###o###o###............",
    "............................#...###o#o#o#o#ooooo#o#o###..........................................####o#o#o#o####............",
    ".........................###########o#o###o#ooooo#o#o###........................................####o#ooo#o#o###............",
    "........................###########ooo#o###o#ooo#o#o#####.......................................###o#ooooo#o#o###...........",
    ".......................#####o#######o###o###ooooo###o#########..................................####ooooo###o####...........",
    ".......................####o#o#####ooo#o###o#ooooo##############...............................####o#ooo#o#o####............",
    ".......................###ooo#o###o#o#o#o###o#ooo#######o########..............................###o#ooooo#o#o###............",
    "......................###o#ooo#o###ooo#o###o#o#o####ooooooooo#####............................###o#ooooo#o#o####............",
    "......................######o###o###oo##o###o#####o#ooo###o#o#o####...........................######ooo#o######......#......",
    ".......................####ooo#o#o#o#o#o#o###o###o#o#o#######o#o####..........................###o#ooooo#o#o###...#######...",
    ".......................###o#ooo#o#o#ooo#o###o###o####o##########o####........................###o#ooooo#o#o####..#########..",
    ".......................####o#o#ooo#o#o#o#o#####oo####o##########oo####.......................####o#ooo#o#o####..#####o#####.",
    "........................####o###oooooo##o#####o######o############o###......................####o#ooo###o#####.#####o######.",
    "........................#####o#o#o#ooo#o#o#####o####oooo#########o#####.....................###o#ooooo#o#o#########ooo#o###.",
    ".........................#####o#o#o#ooooo#o###oooooooooooooo######o####....................###o#ooooo#o#o#########ooo#o#o###",
    "..........................#######o#o#o#oooo##oo####ooooooo########oo###...................###o#o#ooo#o#o#o#######ooo#o#o###.",
    "...........................#########o###o#####o####ooooooo########o####...................######ooo#o###o#######oo##o######.",
    ".............................########o#o#o###o#####ooooooo#########o#####...............#####o#ooooo#o#o#######ooo#o#o#####.",
    "...............................#######o#o###o#######ooooo#######o###o#######################o#ooooo#o#o#o#o#o#ooo#o#o#####..",
    ".................................########o###oo######ooo#######o##oo#######################o#ooooo#o#o#o#o#o#ooo#o#o#####...",
    "...................................###########o######o########o###o#####o###############o###oooooooooooooooooo##o#######....",
    "..................................###########o###############o#####o###o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#####.....",
    ".................................#####o#o#####o#############o#####o###o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#####......",
    "................................#####oooooo###oo###########o#####oo###oo#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#####.......",
    "................................####o#o#oooo##o###########o#######o##oooooooooooooooooooooooo###o###o###o###o#######........",
    "...............................####ooooooooo###oo########o######oo###ooooooooooooooooooooooo#o#o#o#o###############.........",
    "..............................####o#o#o#o#o#o###o#######o#######o###o#ooooooooooooooooooo#o#o#o#o#o###############..........",
    ".............................####o##oooooooooo###ooo#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.............",
    ".............................###ooo###o#o#o#o#o###o#o#o###o#o#o#####o##oo###o###o###o###o###o#######........................",
    "............................###oooooo####ooooooo####oo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "...........................####ooooooooo################o###########o#ooo#o#o#o#o#o#o#o#o#o#######..........................",
    "..........................####ooooooooooooo##########################o#o#o#o#o#o#o#o#o#o########............................",
    ".........................#####oooooooooooo##o###ooooo#########...#######o######################.............................",
    "........................#########oooooo####ooo##oooo###.#..........####ooo#o################................................",
    "........................####o#o###########o#o###ooo####............###o#o#o#o############...................................",
    ".......................####ooooooooooooooooooo##oo####.............####ooo#o####............................................",
    "......................####o#o#ooooo#o#o#o#o#o###o####..............#####o###o###............................................",
    ".....................####ooooooooooooooooooooo##o###................###o#o#o###.............................................",
    "....................####o#o#o#o#o#o#o#o#o#o#o######.................####o#o####.............................................",
    "...................####o##ooooooooooooooooooo######.................#####o#####.............................................",
    "...................###ooo###o#o#o#o#o#o#o#o#######...................#########..............................................",
    "..................###oooooo####ooooooooooo###o###.....................#######...............................................",
    ".................####ooooooooo#############oo###.........................#..................................................",
    "................####ooooooooooooo########ooo####............................................................................",
    "................####oooooooooooo##o###ooooo####.............................................................................",
    "...............########oooooo####ooo##oooo####..............................................................................",
    "..............####o#o###########o#o###ooo####...............................................................................",
    ".............####ooooooooooooooooooo##ooo###................................................................................",
    "............####o#o#ooooo#o#o#o#o#o###oo###.................................................................................",
    "............###ooooooooooooooooooooo##o####.................................................................................",
    "...........###o#o#o#o#o#o#o#o#o#o#o#######..................................................................................",
    "..........######ooooooooooooooooooo######...................................................................................",
    ".........####oo###o#o#o#o#o#o#o#o#######....................................................................................",
    "........####ooooo####ooooooooooo###o###.....................................................................................",
    ".......####ooooooooo#############oo###......................................................................................",
    ".......###ooooooooooooo########ooo####......................................................................................",
    "......####oooooooooooo##o###ooooo####.......................................................................................",
    ".....########oooooo####ooo##ooooo###........................................................................................",
    "....####o#o###########o#o###oooo###.........................................................................................",
    "...####o#########ooooooooo##ooo####.........................................................................................",
    "..##########o#######o#o#o###oo####..........................................................................................",
    "..######oooooo#o####oooooo##o####...........................................................................................",
    ".#####o#ooo#ooo#o#####o#o#######............................................................................................",
    ".####ooooooooooo#oo###ooo##o###.............................................................................................",
    ".###o#ooooooo#ooo#o###o###o###..............................................................................................",
    ".###oooooooooooooo#o#####o####..............................................................................................",
    "####ooooooo#ooo#ooo#o##oo####...............................................................................................",
    "####oooooooooooooooo###o####................................................................................................",
    ".###o#ooo#ooo#ooo#o#o######.................................................................................................",
    "###ooooooooooooooo#o#o####..................................................................................................",
    ".###ooo#ooo#ooo#o#o#o####...................................................................................................",
    ".####ooooooooooo#ooo#####...................................................................................................",
    ".###o#o#o#ooo#o#o#ooo###....................................................................................................",
    ".####o#o#o#o#o#o#ooo####....................................................................................................",
    "..####o#o#o#o#o#ooo####.....................................................................................................",
    "..####oo#ooo#oooooo####.....................................................................................................",
    "...#####o#o#o#ooo#####......................................................................................................",
    "....#####o#o#o#o#####.......................................................................................................",
    ".....#######o#######........................................................................................................",
    "......#############.........................................................................................................",
    "........#########...........................................................................................................",
    "............#..............................................................................................................."
  ] };

  const sphere = { x: -30, y: -30, rows: [
    "..............................#..............................",
    ".......................###############.......................",
    "....................#####################....................",
    "..................############o############..................",
    "................#######ooooo#ooo#ooo#o#######................",
    "..............######ooooooooooooooooooooo######..............",
    ".............#####oooooooooooo#ooo#ooo#o#o######.............",
    "............####ooooooooooooooooooooooooooo#o####............",
    "..........#####ooooooooooooo#ooo#ooo#ooo#ooo#o#####..........",
    ".........#####ooooooooooooooooooooooooooooooo#o#####.........",
    "........####oooooooooo##oo#ooo#ooo#ooo#ooo#ooo#o#####........",
    "........###ooooooooooo##ooooooooooooooooooooooo#o####........",
    ".......###oooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.......",
    "......####ooooooooooooooooooooooooooooooooooooooo#o####......",
    ".....####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    ".....###ooooooooooooooooooooooooooooooooooooooooo#o#o###.....",
    "....###ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###....",
    "....###oooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...####ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####...",
    "...###ooooooooooooooooooooooooooooooooooooooooooooo#o#o###...",
    "..###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###..",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooo#oo###..",
    "..###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###.",
    ".####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###.",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###.",
    "###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o###",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###.",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###.",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "..###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..",
    "..####o#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####..",
    "..###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###..",
    "...###ooooooooooooooooooooooooooooooooooooooooooo#ooo#o###...",
    "...####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o####...",
    "....####o#ooooooooooooooooooooooooooooooooooooo#ooo#o####....",
    "....###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#o###....",
    ".....###o#ooooooooooooooooooooooooooooooooooo#ooo#ooo###.....",
    ".....####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#o####.....",
    "......####o#o#ooooooooooooooooooooooooooooo#ooo#o#o####......",
    ".......####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#o####.......",
    "........###oo#ooo#ooooooooooooooooooooooo#ooo#ooo####........",
    "........#####o#o#o#o#o#ooo#ooo#ooo#o#o#o#ooo#o#o#####........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "............####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo####............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..............######o#o#o#o#o#o#o#o#o#o#o######..............",
    "................#######o#o#o#o#o#o#o#o#######................",
    "..................############o############..................",
    "....................#####################....................",
    ".......................###############.......................",
    "..............................#.............................."
  ] };

  const bubble = { x: -14, y: -14, rows: [
    "...........##.#..............",
    "........###oo######..........",
    ".......#oooooo#######........",
    "......#oooooooo########......",
    ".....#oooooooooo#o######.....",
    "....#ooooo##ooooooooo####....",
    "...#oooooo##oo#ooo#o#o####...",
    "...#ooooooooooooooo#o#o###...",
    "..#ooooooooo#ooo#ooo#o#o###..",
    "..#oooooooooooooooooo#oo###..",
    ".#oooooooo#ooo#ooo#o#o#oo###.",
    ".#ooooooooooooooooooo#o#oo##.",
    ".#oooooo#ooo#ooo#ooo#o#o#o##.",
    ".#ooooooooooooooooooo#oooo##.",
    "##oooooooo#ooo#ooo#o#o#o#o###",
    ".##oooooooooooooooo#o#o#oo##.",
    ".###oooo#ooo#ooo#ooo#o#oo###.",
    ".###o#ooooooooooooooo#ooo###.",
    ".####o#o#o#ooo#o#o#o#o#oo###.",
    "..####o#o#o#o#o#o#o#o#oo###..",
    "..###o#o#o#o#o#o#o#o#ooo###..",
    "...###ooo#ooo#ooo#ooooo###...",
    "...####o#o#o#o#o#o#ooo####...",
    "....####o#o#o#o#o#ooo####....",
    ".....######o#o#o#oo#####.....",
    "......########o########......",
    "........#############........",
    "..........#########..........",
    "..............#.............."
  ] };

  const minnow = { x: -23, y: -13, rows: [
    "...##.......................................",
    "..####......................................",
    ".#######..............###########...........",
    "##########..........###############.........",
    "####o######.......###################.......",
    ".###o#o######....#######o#o#o#o#######......",
    ".####o#o#######.#######ooooo#o#o#o#####.....",
    ".#####o#o###########ooooooooo#o#o#o#####....",
    "..###o#o#o#o#######ooooooooooo#oo##oo####...",
    "..####o###o#o#####o#ooooo#o#o#o##oooo#####..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#####.",
    "..####o#o###o#o#o#o#o#o#o#o#o#o##oooo#o####.",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#######o#o####",
    "...###o#o#o###o#o#o#o#o#o#o#o#o#####o#o#####",
    "...####o#o#o#o#o#o###o#o#o#o#o#######o#o####",
    "...###o#o#o#o#o#o#o###o#o#o#o#o#####o#o####.",
    "..#####ooo#ooo#ooo#o###ooo##oo#oo##ooo#####.",
    "..####o#o#o#o###o#o#o#######o#o#o#o#o#o###..",
    "..###o#o#o#o#####o#o#o###o#o#o#o#o#o#o###...",
    "..####o#o#o#######o#o#o#o#o#o#o#o#o#o####...",
    "..###o#oo##########ooo#ooo#ooo#ooo######....",
    ".#####o######...######o#o#o#o#o#o######.....",
    ".####o######.....########o#o##########......",
    ".##########.......##################........",
    "..#######...........##############..........",
    "...####...............##########............",
    "....##......................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 30, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,a=t*PI/32,split=pulse(t,17,31,43,57);
    const y=R(27-8*split+3*sin(a)),s=1-.28*split;
    paint(coral);
    stretch(sphere,0,0,s,s,77,y);
    if(split>0)for(const d of [-1,1]){
      const x=77+d*R(19+12*split);
      const dy=d<0?R(16-31*split):R(14+6*sin(a*3));
      stretch(bubble,0,0,split,split,x,y+dy);
    }
    rotate(minnow,0,0,.13*sin(a*4),79-R(6*cos(a)),y+R(3*sin(2*a)));
    return canvas;
  };
})();
return coralwand_mono;
},
function(){
const galette_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const folds = { x: -6, y: -3, rows: [
    "........................................................................................#########............................",
    "...........................................................................#######################...........................",
    "..............................................................#####################################..........................",
    "................................................####################################################.........................",
    "...................................###############################################o#ooo#ooo#ooo######........................",
    ".....................################################################o#o#o#o#o#o#o#o#o#o#o#o#o########.......................",
    "..............#########################################oooooooooooooooooooooooooooooooooooooo###oo#####......................",
    ".............############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o###o#o#####......................",
    "............################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo###oooo######.....................",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o###o#o#o#######....................",
    ".........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooo#######...................",
    "........#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#####..................",
    ".......#####ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooooooo###o#####.................",
    "......#####o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####o####.................",
    ".....######oooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo###o#o####................",
    "....#########o#o#ooooooo#o#o#######o#o#o#ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####o####...............",
    "....####oo####o#ooo#ooo#ooo#oo##ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###oooooooooooo##o#o#o####..............",
    "...######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o###o####.............",
    "..######ooooo####oooooooooooooooooooooooooo#o#o#o#o#ooooooooooooooooooooooooooooooo###oooooooooooooo####o#o#o####............",
    ".####o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o###o###............",
    "####o###ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#oo###oooooooooooooooo###o#o#o#o###...........",
    "###o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o###o#######..........",
    "####o###oooooooooo####ooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo###oooooooooooooooooo###o#o#o#o####..........",
    "#####o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o###o#####..........",
    "####o###ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooo##o#o#o#o####..........",
    "#########o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####o###o####.........",
    "####o###oooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooo####o#o#o#####.........",
    "#####o###o#o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o###o###o######.........",
    "####o###ooo#ooooooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###oooooooooooooooooooooooo####o#o#o#o###.........",
    "#########o#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o####.........",
    "####o###ooooooooooooooooooooo####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooooooooooooooooooooooo###o#o#o#o###.........",
    "#####o###o#o#ooo#o#o#o#o#o#o#o#######o###o###o###o###o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######........",
    "####o###ooo#ooooooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooo###o#o#o#o####........",
    "#########o#o#ooo#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####........",
    "####o###ooooooooooooooooooooooooooo###o#o#o#o#ooooooooooooo##############ooooooooooooooooooooooooooooooo##o#o#o#o####........",
    "#########o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###........",
    "####o###ooo#ooooooo#ooo#ooo#ooo#ooo#o############################ooooooooooooooooooooooooooooooooooooooo####o#o#o####........",
    "#########o#o#ooooo#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####........",
    "####o###oooooooooooooooooooooooo#oooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#####.......",
    "#########o#o#ooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o####.......",
    "####o###ooo#ooooooo#ooo#ooo#ooo##oo#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#####.......",
    ".########o#o#ooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######.......",
    ".###o###oooooooooooooooooooooooo#oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o###.......",
    ".########o#o#ooooo#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.......",
    ".###o###ooo#ooooooo#ooo#o#o#ooo#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o###.......",
    ".########o#o#ooooo#o#o#####o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######......",
    ".###o###ooooooooooooooo#o#ooooooo#ooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o####......",
    ".########o#o#oooo####o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####......",
    ".###o###ooo#ooo#o###o#o#ooo#ooo#o#o#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o####......",
    ".########o#o#o#########o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###......",
    ".###o##oooooooo#o#o#o#ooooooooooo#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o####......",
    ".######o#o#o#ooo#####o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######.....",
    ".###o###ooo#ooooooo#ooo#ooo#ooo#o#o#oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.....",
    ".######o#o#o#ooooo#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.....",
    ".###o##oooooooooooooooooooooooooo#oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.....",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######.....",
    ".###o###ooo#ooooooo#ooo#ooo#ooo#oo##oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o###.....",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.....",
    ".###o##ooooooooooooooooooooooooooo#ooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o####....",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#####o#######....",
    ".#######ooo#ooooooo#ooo#ooo#ooo#oo##oo###oooooooooooooooooooooooooooooooo##############oooooooooooooooooooooo###o#o#o####....",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#######o#####....",
    ".######ooooooooooooooooooooooooooo#oooo##ooooooooooooooooo####################ooo#ooo####ooooooooooooooooooooo##o#o#o####....",
    ".######o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o###o#o#o#o#o###################o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o###o###....",
    ".#######ooo#ooooooo#ooooooo#ooo#oo##ooo##oo###################o#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooooooooooooo####o#o#####...",
    ".######o#o#o#o#ooo#o#o#######o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o######...",
    ".######oooooooooooooooo#o#o#oooooo#ooo#########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooooooooooo###o#o#####...",
    ".######o#o#o#o#ooo#o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o###o####...",
    ".#######ooo#ooooooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#oo###oooooooooooooo###o#o#o###...",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#####o######...",
    ".######oooooooooooooooooooooooooooo###ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#oo####ooooooooooo###o#o#o###...",
    ".######o#o#o#o#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####o#####..",
    ".#######ooo#ooooooo#ooo#ooo#ooo#o###ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####ooooooooo##o#o#o####..",
    ".######o#o#o#o#ooooo#o#o#o#o#o#o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#o#o#o###o#######..",
    ".######oooooooooooooooooooooooo###ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo####ooooooo####o#o####..",
    ".######o#o#o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#####..",
    ".#######ooo#ooo#ooo#ooo#ooo#oo##ooo#ooooooooooooooooooooooooooooo###o###ooo#ooo#ooo#ooo#ooooooooooooooo#####ooooo###o#o####..",
    ".######o#o#o#o#ooooo#o#o#o#o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o###########o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o###o###o####.",
    ".######ooooooooooooooooooooo###oo#ooooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o####oo###o#o#####.",
    "..#####o#o#o#o#ooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########o######.",
    "..######ooo#ooo#ooo#ooo#oo###oo#oooooooooooooooooooooooooooooo##o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######o#o#####.",
    "..#####o#o#o#o#ooooo#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####o###o####.",
    "..#####oooooooooooooooooo###o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#oo####o#o#o###.",
    "..#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o######.",
    "..######ooo#ooo#ooo#ooo###o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o####",
    "..#####o#o#o#o#o#o#o#o###o#o#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#####",
    "..#####ooooooooooooooo####ooooooooooo#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o####",
    "..#####o#o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################o#o#o#########",
    "..######ooo#ooo#ooo#####ooooooooo###o###o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oo####o#####.",
    "..#######o#o#o#o#o#o###o#ooo#ooo#o#######o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###########..",
    "..#######oooooooooo###ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#####...",
    "..###o###o#o#o#o#o###o#o#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############....",
    "..####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o######......",
    "..#####o###o#o#o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######.......",
    "..####o####oooo###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########################o#####.........",
    "..###o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################o#########..........",
    "..####o#o###oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############################o#o#o#o#o#o#o#o#o######............",
    "..#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o###o###o###o###o###############..............",
    "...#####o#o####oo#ooo#ooo#ooo#ooo#ooo#############################o#o#o#o#o#o#o#o#o#o#########################...............",
    "....#####o#####o#o#o#o#o#################################o###o###o###o#######################################................",
    ".....#####o#################################o#o#o#o#o#o#o#o#o#########################################.......................",
    "......#########################o###o###o###o###o###########################################..................................",
    "........############o#o#o#o#o#o#o#o#o#o########################################..............................................",
    ".........########o###o###o##########################################.........................................................",
    "...........##############################################....................................................................",
    "............#################################................................................................................",
    "..............###################............................................................................................",
    "...............#######......................................................................................................."
  ] };

  const ham = { x: 54, y: 11, rows: [
    ".................................##.................",
    "................................####................",
    "..............................#######...............",
    "............................##########..............",
    "..........................########o####.............",
    "........................#######o#o#####.............",
    "......................########o#o#o####.............",
    ".....................######o#o#o#o#o####............",
    "...................#######o#o#ooo#o#o####...........",
    ".................########o#o#ooooo#o#####...........",
    "...............#######o#o#ooooooooo#o####...........",
    "..............#######o#o#ooooooooooo#o####..........",
    "...........#######o#o#o#ooooooo#ooo#o#o###..........",
    "..........#######o#o#o#o#ooo#o#ooooo#o#####.........",
    "........########o#o#o#o#o#o#o#o#ooooo#o####.........",
    "......#######o#o#o#o#o#o#o#o#o#o#ooo#o#o####........",
    ".....#######o#o#o#o#o#o#o#o#o#o#ooooo#o#o###........",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####.......",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####......",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.....",
    "..###o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooooo#o#o####....",
    "..####o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#o#o###....",
    ".####o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooo#o#o#####...",
    ".#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooo#o#o####...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooo#o#o#o###..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooo#o#o#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#####",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####",
    ".......####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o####",
    ".......#####o#o#o#o#o#o#o#o#ooooooooooooooooo#o#####",
    "........#####o#o#o#o#o#o#o#ooooooooooooooo#o#o#o####",
    ".........#####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#####",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...........#####o#o#o#o#o#o#o#o#o#o#o##############.",
    "............#####o#o#o#o#o########################..",
    ".............####################################...",
    "..............#############################.........",
    "...............##################...................",
    "................######.............................."
  ] };

  const fried = { x: 21, y: 17, rows: [
    ".............................#########.......................",
    "........................###################..................",
    ".....................##########################..............",
    "..................########ooooooooooooooo########............",
    ".................#####oooooooooooooooooooooo#######..........",
    "...............#####oooooooooooooooooooooooooooo####.........",
    "..............####oooooooooooooooooooooooooooooooo###........",
    ".............###oooooooooooooo#oooooooooooooooooooo###.......",
    "...........####ooooooooo#############ooooooooooooooo###......",
    "..........###oooooooo#######o#o#########ooooooooooooo###.....",
    ".........###ooooooo####ooooooooooo#oo#####oooooooooooo###....",
    "........###ooooooo##o#o#o#o#o#o#o#o#o#o####oooooooooooo###...",
    "........##ooooooo##ooooooooooooooooooo#o####ooooooooooo###...",
    ".......##ooooooo##o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooo###..",
    "......###oooooo##ooooooooooooooooooooooooo#o##ooooooooooo##..",
    ".....###oooooo##o#ooooooooo#o#o#o#o#o#o#o#o####oooooooooo##..",
    ".....##oooooo##ooooooooooooooooooooooooooo#o####ooooooooo###.",
    "....###oooooo###o#ooooooooo#o#o#o#o#o#o#o#o#o###oooooooooo##.",
    "....##oooooo###ooooooooooooooooooooooooooo#ooo###ooooooooo##.",
    "...###oooooo##o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o##ooooooooo###",
    "...###oooooo##oooooooooooooooooooooooooooooo#o###ooooooooo###",
    "...##ooooooo##o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o##ooooooooo###",
    "..###ooooooo###ooooooooooooooooooooooooooo#ooo###oooooooooo##",
    "..###oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo##",
    "..##oooooooo###ooooooooooooooooooooooooooo#o#o###oooooooooo##",
    "..##oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooo##",
    ".###oooooooo###ooooooooooooooooooooooooooo#ooo###oooooooooo##",
    ".###oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooo##",
    ".##ooooooooo###o#o#ooooooooooooooooooo#o#o#o#o###oooooooooo##",
    ".##oooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo##",
    "###oooooooooo###oo#ooo#ooooooooooo#ooo#ooo#oo###oooooooooo###",
    "###ooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooo###",
    "###oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#ooo#o##oooooooooooo##.",
    "###ooooooooooooo####o#o#o#o#o#o#o#o#ooooo####ooooooooooooo##.",
    "###oooooooooooooo###oo#ooo#ooo#ooooooo#oo###ooooooooooooo###.",
    "###oo#o#oooooooooo####o#o#o#o#ooo#o#o#o####oooooooooooooo###.",
    ".##ooooo#oooooooooo######o#o#o#o#o#o######ooooooooooooooo##..",
    ".###o#o#o#ooooooooooo#########o#########oooooooooooooooo###..",
    ".###oooooooooooooooooooo#############ooooooooooooooooooo###..",
    "..##ooo#o#o#o#oooooooooooooooo#oooooooooooooooooooooooo###...",
    "..###ooo#ooo#ooooooooooooooooooooooooooooooo#oooooooooo##....",
    "...###ooo#o#o#o#ooooooooooooooooooooooooooo#o#oooooooo###....",
    "....##ooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    ".....##oooooo#o#o#o#o#ooooooooooooooo#o#o#o#o#oooooo###......",
    ".....###oooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#oooooo###.......",
    "......####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo###........",
    ".......####ooooooooooooooooooooooooooooooooooooo####.........",
    ".........###ooooooo#o#o#o#o#o#o#o#o#o#o#oooo#######..........",
    "..........####oooooooooo#ooo#ooo#ooo#oooooo######............",
    "............####ooooooooooo#o#o#ooooooooo######..............",
    ".............######oooooooooooooooooooo#####.................",
    "...............########ooooooooooooo######...................",
    "..................######################.....................",
    ".....................#################.......................",
    "..........................######............................."
  ] };

  const edge = { x: 58, y: 3, rows: [
    "...............................##.....................",
    "..............................####....................",
    ".............................######...................",
    "............................########..................",
    "..........................######o###..................",
    ".........................###########..................",
    "........................######o#o####.................",
    ".......................####o#o#o#####.................",
    ".....................#####o#o#ooo####.................",
    "....................#####o###o#o#o####................",
    "..................######o#o#ooo#o#####................",
    ".................######o#o#ooo#o#o####................",
    "................######o#ooooooooo#o###................",
    "...............######o###ooooo#o#o#####...............",
    ".............#####o#o#o#ooooooo#o#o####...............",
    "............#####o#o#o#ooooo#o#o#o#####...............",
    "..........######o#o#ooooooooooooooo####...............",
    ".........########o#o#ooooo#o#o#o#o######..............",
    "........######o#o#o#ooooooo#ooo#ooo#####..............",
    ".......####o#o#o#o#ooooo#o#o#o#o#o#o####..............",
    ".....#####o#o#ooooooooooooooooo#ooo#o###..............",
    "....#####o###o#ooooo#o#o#o#o#o###o#######.............",
    "...#####o#o#ooooooo#oo##ooo#ooo#ooo#o####.............",
    "..#####o#o#o#ooooo#o#####o#o#o#o#o#o#####.............",
    ".#####o#o#oooooooooo#####oooooooooooo####.............",
    "#####o###o#ooooo#o#########o#o#o#o#o#o###.............",
    "####o#o#ooooooo#ooo######oo#ooo#o#o#o#####............",
    ".####o#o#ooooo#o#o#o#####o#o#o#o###o#o####............",
    ".#####o#oooooooooooooo#oooooooooo#ooo#o###............",
    ".####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "..####o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####...........",
    "..#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####...........",
    "...###o#o#ooooooooooooooooo#o#o#o#ooooo####...........",
    "...######o#o#o#o#o#o#o#o#o###o###o#o#o######..........",
    "...#####o#o#ooo#ooo#ooo#ooo#o#o#o#o#ooo#####..........",
    "....###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o####..........",
    "....####o#o#ooooooooooooooo#o#o#o#o#ooo#o###..........",
    "....#####o###o#o#o#o#o#o#o###o###o###o#######.........",
    ".....###o#o#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o####.........",
    ".....####o#o#o#o#o#o#o#o#o#o###o###o#o#o#####.........",
    "......####o#oo##ooooooooooo#o#o#o#ooooooo####.........",
    "......###o###o###o#o#o#o#o#o#o###o#o#o#o#o###.........",
    "......####o#o#o##oo#ooo#ooo#o#o#ooo#o#o#o#####........",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####........",
    ".......#####o#oo##ooooooooooooooooooo#ooo#o###........",
    ".......######o#####o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "........####o#o#o###ooo#ooo#ooo#ooo#ooo#o#o####.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".........###o#o#oo##ooooooooooooooooooooooo####.......",
    ".........####o###o###o#o#o#o#o#o#o#o#o###o######......",
    ".........#####o#o#o##oo#ooo#ooo#ooo#ooo#ooo#####......",
    "..........###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####......",
    "..........####o#o#ooo##oooooooooooooooo#ooo#o###......",
    "..........#######o###o###o#o#o#o#o#o#o###o#######.....",
    "...........###o#o#o#o#o###o#ooo#ooo#ooo#ooo#o####.....",
    "...........####o#o#o#o#o#o###o#o#o#o#o#o#o#o#####.....",
    "............####o#o#o#o#ooo##oooooooooooooooo####.....",
    "............#####o###o###o#o###o#o#o#o#o#o#o#o####....",
    ".............#####o#o#o#o#o#oo##ooo#ooo#o#o#o#####....",
    "..............#####o#o#o#o#o#o#o###o#o#o###o#o####....",
    "...............#######o#o#o#o#o#o##oooooooooo#o###....",
    "................#########o###o###o###o#o#o#o#o####....",
    "..................########o#o#o#o#o###o#ooo#o#o####...",
    "....................#######o#o#o#o#o#o#o#o#o#o#####...",
    "......................########o#o#o#o#o##oooooo####...",
    "........................#########o###o#####o#o######..",
    "..........................########o#o#o#o#o#ooo#####..",
    "............................#######o#o#o#o#o#o#o####..",
    "..............................########o#o#o#o#o#o###..",
    "................................#########o###o#######.",
    "..................................########o#o#o#o####.",
    "...................................########o#o#o#####.",
    "......................................########o#o####.",
    "........................................#########o####",
    ".........................................#############",
    "............................................##########",
    ".............................................########.",
    "...............................................#####..",
    ".................................................##..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 39, 1, 1);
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,lift=pulse(t,8,23,37,52);
    paint(folds);
    paint(ham);
    paint(fried);
    const x=R(10*lift),y=-R(19*lift);
    if(lift)for(const [u,v]of [[72,39],[80,47],[86,58]]){
      stroke(u,v+4,u+x+4,v+y-2,4);
      stroke(u,v+4,u+x+4,v+y-2,2,'o');
    }
    rotate(edge,92,41,.35*lift,x,y);
    if(t>19&&t<33){
      const s=t-26;
      glint(49+2*s,33+R(2*s/3),8-abs(s));
    }
    return canvas;
  };
})();
return galette_mono;
},
function(){
const speedskiff_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hull = { x: -3, y: 13, rows: [
    ".............................................................###........................................................",
    ".........................................................########.......................................................",
    "....................................................##############......................................................",
    "................................................###################.....................................................",
    ".............................................################o#o####....................................................",
    "............................................##########o###o###o#o####...................................................",
    "...........................................########ooo###ooo###ooo###...................................................",
    "..........................................####o#o#o#o#o##oooo###o#o###..................................................",
    ".........................................####o#o#o#ooooo##ooo##o#o#####.................................................",
    ".........................................#####ooooooo#oo##ooo###ooo#####...........................................##...",
    ".........................................###oo#oooooooooo##ooo##ooooo####........................................#####..",
    "........................................####o#ooooooo#o#o##ooo##o#ooo#####.....................................########.",
    ".......................................####o#ooooooooooooo##ooo##o#o#o####...................................###########",
    ".......................................#####o#ooooooo#ooo###ooo###o#o#o####...............................########o#####",
    ".....##################................####ooooooooooooooo##oooo###ooo#o####...........................##########o#o###.",
    "...######################.............####o#ooooooo#o#o#o#o##ooo##o#ooo#o####........................#########o###o####.",
    "..########################...........####o#oooooooooooooooo##ooo###o#ooo#o###.....................#########o#o#o#o#####.",
    ".##########################..........#####ooooooo#ooo#ooo#oo##ooo###o#ooo#o###.................###########o#o#o#o#o###..",
    ".####o#ooooooooooooooooo###..........###oo#ooooooooooooooooo##ooo##ooo#ooo#####.............###########o#o#o#o#o#o####..",
    "######oooooooooooooooooo####........####o#ooooo#o#o#o#o#o#o###oooo##o#o#ooo#####........##############o#ooo###o#######..",
    "###o#ooooooooooooooooooo####........###o#oooooooooooooooooooo##ooo###o#o#ooo#####...#############o#ooooo#o#o#ooo#o###...",
    "####ooo#####################.......#####ooooooooo#ooo#ooo#ooo##ooo##o#o#o#ooo#################o#ooooo#o#o#o#ooo#o####...",
    "###ooo#o#o#o#o#o#o#o#o#o####.......####ooooooooooooooooooooooo##ooo##o#ooo#ooo#############ooooo#o#o#o#o#ooooo#o#####...",
    "####o#################################o#o#ooo#o#o#o#o#o#o#o#o###ooo###o#o#############o##oooo#o###o###o#ooooooo#####....",
    "###o#o#o###########o###############################################################o#ooooo#o#o#o#o#o#ooooooooo#o####....",
    "############################################################################o#o#o#ooooo#o#o#o#o#o#ooooooooooo#o####.....",
    "###o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooooooooooooo#o#####.....",
    "######################o###o###o###o###o###o###o###o###o###o###o###o###o###ooooo###o###o###o###ooooooooooooo###o###......",
    "###o#o#o###########o###ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o####......",
    "########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#####......",
    "###o#o#o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#####.......",
    "##########################o###o###o###o###o###o###o###o###o###o###o###o###o###o##ooooooooooooooooooooooo##o######.......",
    "###o#o#o###########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o####........",
    "########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o####.........",
    "###o#o#o###########o#o###oooooooooooo#oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.........",
    "##########################ooooooooo#####oooooo#####oooooooooooooooooooooooooooooooooooooooooooooooo###o###o###..........",
    "###o#o#o#o#o#o#o#o#o#o###o#ooooooo###o###oooo#######oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###...........",
    ".#########################oooooooo##o#o##oooo###o###ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####...........",
    ".####o#o#o#o#o#o#o#o#o#####oooooo##o#o#o##oo###o#o###ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####............",
    "..########################oooooooo####o##oooo#######ooooooooooooooooooooooooooooooooooooooo###o###o###o#####............",
    "...########################ooooooo###o###oooo#######oooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####.............",
    ".....#######o#o#o###########ooooooo#####oooooo#####oooooooooooooooooooooooooooooooooo#o#o#o#o#o###o#o#####..............",
    ".........###ooooo##########oooooooooo#oooooooooo#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#####o#o#o###...............",
    ".........###o#o#o###########oooooooooooooooooooooooooooooooooooooooooooooooo##o###o###o###########o#####................",
    ".........###oooooo##########oooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o####................",
    ".........#####o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o####.................",
    ".........####ooooo###########ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo#######o#o#o####..................",
    ".........#####o#o#############o###o###o###o###o###o###o###o###o###o###o###o###ooooo###########o######...................",
    ".........####ooooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#############o#o#o####....................",
    ".........#####o#o#############o#o#o#o#o#o#o#o#o#o#o#o##############oooooo#################o#o#o####.....................",
    ".........####ooooo############################################oooooo#####################o#o#o####......................",
    ".........#####o#o##############################oooooooooooooooo###########################o######.......................",
    ".........####ooooo#############o##oooooooooooooo#######################################o#o#o####........................",
    ".........#####o#o##########.####o#####################################################o#o######.........................",
    ".........####ooooo#########.#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........................",
    ".........#####o#o##########..#####o###o###o###o###o###o###o###o###o###o###o###o###o###o#####............................",
    ".........####oooooo########..##############################################################.............................",
    ".........#####o#o#o########...############################################################..............................",
    ".........#####ooooo########....#########################################################................................",
    ".........#####o#o#o########.....############################............................................................",
    ".........#####ooooo########.............................................................................................",
    ".........#####o#o#o########.............................................................................................",
    ".........#####ooooo########.............................................................................................",
    ".........#######o##########.............................................................................................",
    "..........######o#########..............................................................................................",
    "..........################..............................................................................................",
    "...........##############...............................................................................................",
    ".............##########................................................................................................."
  ] };

  const rotor = { x: -5, y: 56, rows: [
    ".............######.................",
    "............########................",
    "...........##########...............",
    "..........####oo#o####..............",
    "..........####o#o#o####.............",
    ".........####o#o#o#o####............",
    ".........#####o#o#o#o####...........",
    ".........####ooo#ooo#o####..........",
    ".........#####o#ooo#o#o###..........",
    ".........####o#ooooo#o####..........",
    ".........#####o#ooooo#o###..........",
    "..........###ooo#ooooo####..........",
    "..........####o#o#ooo#####..........",
    "..........#####o#o#o#####...........",
    "...........###o#o#o#o###............",
    "...........#############............",
    "......###########o##########........",
    ".....##########ooooo###########.....",
    "....###########ooooo############....",
    "...######ooo##ooooooo##o#########...",
    "..####o#ooo#o##ooooo##o#o#o#o#####..",
    ".####o#ooooo###ooooo###o#o#o#o#####.",
    ".###o#o#ooo#o####o####o#o#o#o#o#####",
    "#####ooooooo#o#######ooo#ooo#ooo####",
    "####o#ooooo#o#o#####o#ooooooo#o#o###",
    "#####ooooo#o#o#######ooooooooo#o####",
    "####o#ooo#o#o####.####ooooooo#o#####",
    "#####ooo#ooo####..####oo#ooo#oo####.",
    "####o#o#o#o####....#####o#o#o#####..",
    ".####o#o#o####......#####o#######...",
    "..####o######........###########....",
    "...#########..........#########.....",
    "....#######............######.......",
    ".....#####.........................."
  ] };

  const foam = { x: -16, y: 63, rows: [
    ".......#######........................................................................",
    "....##############....................................................................",
    "...##################.................................................................",
    "..######################..............................................................",
    ".#####oooooooooo###########...........................................................",
    "###o#o#ooooooooo#o############..................###############.......................",
    ".#####ooooooooooooooo#############..........######################....................",
    "..#####ooooooooooooooo#o#############################################.................",
    "...####ooooooooooooooooooooo######################oooooooooo###########...............",
    "....#####ooooooooooooooooo#o#o#o###############o#o#o#o#o#o#o#o#o#########.............",
    ".....#####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########...........",
    "......#####o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.......",
    "....#########o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooo########....",
    "...###########ooo#ooo#ooooooooooooooooooo#ooo#oooooooooooooooooooooooooooooo#######...",
    "..###o#o#o#o###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o######..",
    "...####oooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "....#####o#o#o#o#o#####o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o####oooooo#o#o#o#o####",
    ".....######oo#ooo#ooo#####ooo#ooo#ooooooooooooooooooo#ooo#ooo#####ooo#ooo#ooo########.",
    "......#######o#o#o#o#o#o#########o#o#o#o#ooooooo#o#o#o#o#######o#o#o#o#o############..",
    "........#########oooooooooooooo##########oooooo##########oooooooooo################...",
    ".........############o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#####################.....",
    "............##################ooo#ooo#ooo#ooo#ooo###########################..........",
    "..............#########################################################...............",
    "..................##############################################......................",
    "........................################################.............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 35, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,a=t*PI/24,run=pulse(t,4,14,32,45);
    const slope=-.14*run+.024*sin(4*a),y=R(2*sin(3*a));
    paint(foam,R(4*cos(3*a)));
    rotate(hull,16,60,slope,0,y);
    rotate(rotor,12,75,7*a,0,y);
    if(run>0)for(let i=0;i<6;i++){
      const f=(t+i*2)%12/12,x=12-R(26*f),v=75-R((12+i%3*6)*sin(f*PI)*run);
      disk(x,v,2+i%2);
      disk(x,v-1,1,'o');
    }
    return canvas;
  };
})();
return speedskiff_mono;
},
function(){
const oystercap_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bark = { x: -3, y: -2, rows: [
    "...............###......................##...............",
    "..............######.................######..............",
    ".............#########............##########.............",
    "...........############........##############............",
    ".........#######o#########..############o####............",
    "........#####o#o#o#o###############o#o#o#o###............",
    ".......#######################################...........",
    ".....######o#o#o#o#o#o#o#####o#o#o#o#o#o#o####...........",
    "....########o###o###o#######o###o###o###o#####...........",
    "...####o#o#o#o#o#o#o#########o#o#o#o#o#o#o####...........",
    "..######################o#####################...........",
    ".####o#o###o#o#o#o#####o#o#####o#o#o###o#o#####..........",
    ".###o#######o#########o#o#o#####o#######o######..........",
    ".####o#o###o#########o#o#o#o#####o#o###o#o#####..........",
    ".###############o###o#o#o#o#o##################..........",
    ".####o#o#######o#o###o#o#o#o#####o#o#####o#o###..........",
    ".###o#########o#o#o###o#o#o#########o###o######..........",
    ".####o#########o#o#####o#o#######o#o#####o#o####.........",
    ".#######o#o#o###o#o#####o#######################.........",
    ".######o#o#o#o###o#o#########o##o##o#o#o#o#o####.........",
    ".###o###o###o###o#o#########o###o###o#######o###.........",
    ".################o#####o#o#o#o##o##o#o#o#o#o####.........",
    ".#########o#####o###############o################........",
    ".########o#o#########o#o#o###o#oo##o#o#o###o#####........",
    ".###o###o#o#o#####o#####o###o###o###o#######o####........",
    ".######o#o#o#o###oo##o#o#o###o#oo##o#o#o###o#####........",
    ".#####o#o#o#o#o###o#############o################........",
    ".######o#o#o#o###oo####o#o###o#oo####o#o###o#####........",
    ".###o###o#o#o###o#o#####o#######o###o#######o####........",
    ".########o#o#####oo####o#o###o#oo####o#o###o####.........",
    ".#########o#######o#############o###############.........",
    ".####o###########ooo###o#o#####ooo###o#o########.........",
    ".###o###o###o###o#o#####o#######o#######o#######.........",
    ".####o#o#ooo#####ooo###ooo#####ooo###ooo########.........",
    ".#########o#############o#############o########..........",
    ".####o#o#ooo###o#o#####ooo###o#o#####ooo###o###..........",
    ".###o###o#o#####o#######o#######o###o#o########..........",
    ".####o#o#ooo###o#o#####ooo###o#o#####ooo#######..........",
    ".#########o#############o#############o########..........",
    ".####o#o#oo####o#o###o#oo####o#o###o#oo#######...........",
    "####o###o#o#####o#######o###o#######o#o#######...........",
    "#####o#o#oo####o#o###o#oo####o#o###o#oo#######...........",
    "##########o#############o#############o#######...........",
    "#####o#o#oo##o#o#o###o#oo##o#o#o###o#oo##o####...........",
    "####o###o#o#####o###o###o###o#######o#o######............",
    "#####o#o#oo##o#o#o###o#oo##o#o#o###o#oo##o###............",
    "##########o#############o#############o######............",
    "#####o#o##o##o#o#o###o##o##o#o#o###o##o######............",
    "####o###o#o#o#######o###o###o#######o#o#o####............",
    "#####o#o#o###o#oo##o#o#o###o#oo##o#o#o#######............",
    "################o#############o#############.............",
    "#####o#oo##o#o#o###o#oo##o#o#o###o#oo##o####.............",
    "####o###o###o#######o#o#####o###o###o#######.............",
    "#####o#o###o#o#####o#o###o#o#####o#o###o####.............",
    "############################################.............",
    "#####o#o###o#o#####o#o###o#o#####o#o###o###..............",
    "####o#######o#######o#######o###o##########..............",
    "#####o#o###o#o#####o#o###o#o#####o#o#######..............",
    "############################################.............",
    "#####o#o###o#o#####o#o###o#o#####o#o###o####.............",
    "####o#######o#######o#######o###########o###.............",
    "#####o#o#####o#o###o#o#####o#o###o#o#########............",
    "#############################################............",
    "#####o#o#####o#o###ooo#####o#o###ooo#####o####...........",
    "####o###o###o#######o#######o#####o#o###o#####...........",
    "#####o#o#####o#o###ooo#####o#o###ooo#####o####...........",
    "####################o#############o############..........",
    "#####o#o#####ooo###o#o#####ooo###o#o#####ooo###..........",
    "####o###o###o#o#####o#######o#######o###o#o#####.........",
    "#####o#o#####ooo###o#o#####ooo###o#o#####ooo####.........",
    ".#############o#############o#############o######........",
    ".####o#o#####ooo###o#o#####ooo###o#o#####ooo#####........",
    "..######o###o#o#####o#######o#######o###o#o#o####........",
    "..#####o#####ooo###o#o#####ooo###o#o#####ooo#o####.......",
    "...###########o#############o#############o#######.......",
    "...####o#o###o#o#####ooo###o#o#####ooo###o#o#o#####......",
    "....####o#######o###o#o#####o#######o#######o######......",
    "....#####o###o#o#####ooo###o#o#####ooo###o#o#o#####......",
    ".....#################o#############o##############......",
    ".....####o###o#o#####ooo###o#o#####ooo###o#o#o####.......",
    "......##########o###o#o#####o#######o#######o#####.......",
    "......###o###o#o#####ooo###o#o#####ooo###o#o#o####.......",
    "......########o#############o#############o#######.......",
    "......###o###ooo#####o#o###ooo#####o#o###ooo#o####.......",
    "......########o#o###o#######o#######o#####o#o####........",
    "......###o###ooo#####o#o###ooo#####o#o###ooo#o###........",
    ".....#########o#############o#############o######........",
    ".....####o###ooo#####o#o###ooo#####o#o###ooo#####........",
    ".....#########o#o###o#######o#######o#####o#o###.........",
    ".....####o###ooo####oo#o###ooo####oo#o###ooo####.........",
    ".....###############o#############o#############.........",
    ".....####o###o#o####oo#o###o#o####oo#o###o#o####.........",
    ".....###o#######o###o#######o#####o#o###########.........",
    ".....####o###o######oo#o###o#o####oo#o###o#o###..........",
    ".....###############o#############o############..........",
    ".....##########o####oo#####o#o###ooo#####o#####..........",
    ".....###o#####o#o#########o#o#######o###o#######.........",
    ".....########o#o#o###o####oo#o###o#o####oo#o####.........",
    "....########o#o#o#o#######o#############o########........",
    "....#######o#o#o#o#o######oo#o###o#o####oo#o#o###........",
    "....####o###o#o#o#o#########o#######o###o###o#####.......",
    "....#########o#o#o###o#####o#o###o#o#####o#o#o####.......",
    "....##########o#o##################################......",
    "....#####o#####o#####o#####o#o###o#o#####o#o#o#o###......",
    "...#####o#o#################o#######o###o###o#######.....",
    "...####o#o#o###############o#o###o#o#####o#o#o#o####.....",
    "...###o#o#o#o###o#o#o################################....",
    "..###o#o#o#o###o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o###....",
    "...###o#o#o#o###o#o#o###o###o###o###o###o###o###o#####...",
    "...####o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####o#o#####o#o#o##################################..",
    "...######o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "...#############o#o#o###o###o###o###o###o###o###o#######.",
    "...####o###o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...######################################################",
    "....####################################################.",
    ".....##################################################..",
    "......################################################..."
  ] };

  const upper = { x: 13, y: -1, rows: [
    "................................................................##########.........................",
    "........................................................#######################....................",
    "....................................................##############################.................",
    "................................................####################################...............",
    ".............................................###############ooooooooooooooooo#########.............",
    "..........................................############o#o#ooooooooooooo#o#o#o#o#########...........",
    "........................................##########oo#ooooooooooooooooooo#ooo#ooo#oo######..........",
    "......................................##########o#ooooooooooooooooooooo#o#o#o#o#o#o#o#####.........",
    "....................................########ooooooooooooooooooooooooooooooooooooooooooo####........",
    "..................................########o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "................................#######o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "...............................#######o#ooooooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".............................######ooooooooooooooooo####oooooooooooooooooooooooooooooooooooo###....",
    "............................######o#o#ooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..........................#######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    ".........................#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "........................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".......................#####o#ooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o###.",
    "......................####oo#ooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#oo####",
    "....................######o#ooooo#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o####",
    "...................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "..................####o#o#ooooo#o#o#o#ooooooooooo#o#o#o#o###########################o#o#o#o#o#o####",
    ".................####ooo#ooooooo#ooooooooooooooo#ooo######################################oo#ooo###",
    "................####o#o#o#ooo#o#ooooooooooo#o#o###############################################o####",
    "...............####oooooooooooooooooooooooo#################oooo##ooooo##ooooo#ooooo###########o###",
    "..............####o#o#o#o#o#ooooooo###o###############ooo##oooo##oooo###oooo###ooooo##oooo#########",
    "..............###ooo#ooo#ooooooo#o#o###########ooo##oooo##ooo##ooo###oooo###ooooo###oooooo##oo#####",
    ".............###o#o#o#o#ooooo###o##########o##ooo##ooo##ooo###ooo##ooo####ooo####ooooo#####oo#o####",
    "............####oooooooooo#oooo#########ooo##ooo##oo###oo##ooo###ooo###ooo####oooo#####ooooooo####.",
    "...........#####o#o#o#ooo#oo###########ooo##oo##ooo##oo###oo###oo###ooo####ooo#####oooooooo#o####..",
    "...........###oo#ooo#ooo#o########oo##ooo#ooo##oo##oo###oo###o####oo###ooo#####ooooooooooooo####...",
    "..........####o#o#ooooo#o########oo##ooo#ooo#oo###oo##oo##oo###oo###oo#####oooooooooooooo#o####....",
    ".........####ooooooooo#######o##oo##oo##oo##oo##oo##o###o###oo###o####ooooooooooooooooooo#####.....",
    "........####o#o#oooo#######oo##oo##oo##oo#oo##oo##o###o############oooooooooooooooo#o#o######......",
    "........###o#ooooooo######oo##oo##oo##o##oo##o##o######o#######ooooooooooooooooo#ooo########.......",
    ".......#####o#oooo#######oo##oo##o##oo##o##o##o############oooooooooooooo#o#o#o###########.........",
    ".......###oooooooo####o#oo##oo##o##o##o##o##############ooooooooooooooooooo#############...........",
    "......####o#oooo####oo##o##oo##o##o#################ooooooo#o#o#o#o#o#################.............",
    "......###ooooo#o###oo##oo#oo####o###############oooooooo#ooo#o#####################................",
    ".....#####ooo#####ooo#oo#o##o################oooo#o#o#o#######################.....................",
    "....####oooo#o####oo#oo#o##o##############ooooooooo######################..........................",
    "....####o#o####o#oo##o####o###########ooooo#o#o##################..................................",
    "....###o#o####o#oo#oo##############ooooooooo#o#############........................................",
    "...#####o####oo#o##o#o##########ooooooo#o#o###########.............................................",
    "...####oo###oo#oo#o##########oooooooooooo#########.................................................",
    "...###o#####o##o#o########ooooooooo#o#o########....................................................",
    "..####oo###oo#o#########oooooooooooo#o#######......................................................",
    "..####o####o##########ooooooooo#o#o########........................................................",
    "..###oo####o#o#####ooooooooooooooo#######..........................................................",
    ".################oooooooooo#o#o#o######............................................................",
    ".####o####o####ooooooooooooo#oo######..............................................................",
    ".#############ooooooooo#o#o#o######................................................................",
    ".###o###o####ooooooooooooooo######.................................................................",
    ".###o##oo##oooooooo#o#o#o#######...................................................................",
    "#####ooo##oooooo#ooo#ooo#######....................................................................",
    "####o#o#o#o#o#o#o#o#o#o######......................................................................",
    "####ooooooooooooooooo######........................................................................",
    "####o#o#o#o#o#o#o#o#######.........................................................................",
    "#####ooo#ooo#ooo########...........................................................................",
    "####o#o#o#o#o#########.............................................................................",
    ".###################...............................................................................",
    "..#################................................................................................",
    "...#############...................................................................................",
    "......######......................................................................................."
  ] };

  const center = { x: 19, y: 34, rows: [
    "................................................................###########..........................",
    ".........................................................########################....................",
    ".....................................................###############################.................",
    ".................................................#####################################...............",
    "..............................................################o#o#o#o#o#o#o#o###########.............",
    "...........................................############ooooooooooooooooooooooooooo########...........",
    ".........................................###########o#ooooooooooooooooooo#o#o#o#o#o#o######..........",
    "......................................#########ooo#ooooooooooooooooooooooo#ooo#ooo#ooo######.........",
    "....................................##########o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "..................................########oooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".................................#######o#o#ooooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "...............................########ooooooooooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####....",
    ".............................#######o#o#ooooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "............................######ooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooo####...",
    "...........................#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".........................######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o###..",
    "........................######o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#####.",
    "......................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".....................#####o#o#ooooo#o#o#o#o#o#o#ooooooooooooooooooooooooo#ooooooooooooooooo#o#o#o####",
    "....................#####o#ooooooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#oo####",
    "...................#####o#ooooooo#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o####",
    "..................####ooooooooooooooooooooooooooooooooooo###############################oooooooooo###",
    ".................#####o#o#ooo#o#o#o#ooooooooo#o#o#############################################o#o####",
    "................####oo#ooo#ooo#ooooooooooo#ooo#######################ooooooooo###################o###",
    "...............#####o#o#o#o#o#ooooooooo#o################oo##oooo##oooo###ooooo##ooooooo#############",
    "..............####oooooooooooooooo#o#o#############o##oooo##ooo###ooo###oooo###ooooo###oooooo####o###",
    ".............#####o#o#o#o#ooooo#o#o#############ooo##ooo##ooo###ooo###oooo###oooo####ooooo####ooo####",
    ".............###oo#ooo#ooooo#o#o##########oo###oo###oo###ooo##ooo###ooo###oooo###ooooo#####ooooo####.",
    "............####o#o#o#ooooo#o###########ooo##ooo##ooo##oo###ooo##ooo###ooo####oooo#####oooooooo####..",
    "...........####ooooooooooo#o########oo#ooo##ooo##oo##ooo##oo###oo###ooo####ooo####oooooooooooo####...",
    "..........####o#o#o#ooooo#########oo##ooo##oo##oo##oo###oo###o####o####oo#####ooooooooooooo#o####....",
    ".........####o#ooo#ooooo######o##oo##ooo#ooo#ooo##oo##oo##oo###o####o#####oooooooooooooooo#o####.....",
    ".........###o#o#ooooo#o#####oo##oo##oo##oo##oo##oo##o###o###o####o####ooooooooooooooooo#o######......",
    "........####oooooooo#o#####oo##oo##oo##oo##o##o###o##o############ooooooooooooooooooooo#######.......",
    ".......#####o#ooooo#o#####oo##oo##oo##o##o##oo##o#############ooooooooooooooo#o#o#o##########........",
    ".......####ooooooo#######oo##oo##o##oo#####o##############oooooooooooo#ooo#ooo#############..........",
    "......####o#oooo#####oo#oo##oo##o##o##o################oooooooo#o#o#o#o#o################............",
    "......###ooooooo####oo#oo##oo#oo#oo#o##############ooooooooooooooo###################................",
    ".....#####oooo#####oo#oo##oo#o##o##############oooo#o#o#o#o#######################...................",
    ".....###oooo#o####oo##o##o##o###############oooooo#ooo#######################........................",
    "....####o#o######ooo#oo#o####o##########ooooo#o#o#####################...............................",
    "....####oo#o###o#oo#oo#o#############oooooooooo###############.......................................",
    "....####o#####o#oo#oo#o##########oooooooo#o#o###########.............................................",
    "...####ooo###o##o#############oooooooo#ooo##########.................................................",
    "...###o#o###oo#o############ooooooooo#o#o########....................................................",
    "..####oo####o##o#o#######oooooooooooooo#######.......................................................",
    "..####o####oo#o#o#####ooooooooooo#o#o#######.........................................................",
    "..###o#####o########oooooooooo#ooo########...........................................................",
    ".########o#o######ooooooooooo#o#o#######.............................................................",
    ".####o##########oooooooooooooooo######...............................................................",
    ".#########o###ooooooooo#o#o#o########................................................................",
    ".###o###o####ooooooooo#ooo#oo######..................................................................",
    ".###o##oo###ooooooo#o#o#o#o######....................................................................",
    "####ooooo#ooooooooooooooo######......................................................................",
    "####o#o#o#o#o#o#o#o#o#o#######.......................................................................",
    "####oo#ooo#ooo#ooo#ooo######.........................................................................",
    "####o#o#o#o#o#o#o#o#######...........................................................................",
    "####ooooooooooooo########............................................................................",
    "####o#o#o#o#o##########..............................................................................",
    ".####################................................................................................",
    "..#################..................................................................................",
    "...##############....................................................................................",
    "......######........................................................................................."
  ] };

  const lower = { x: 15, y: 69, rows: [
    "...................................................###############....................",
    ".............................................#########################................",
    ".........................................################################.............",
    ".....................................###################o#o#o##############...........",
    "..................................#############ooooooooooooooo#ooo#o#########.........",
    "................................############ooooooooooooooooooo#o#o#o#o#######........",
    "..............................#########ooooooooooooooooooooooooooooooooooo#####.......",
    "...........................#########o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "..........................#######o#ooooooooooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#oo####.....",
    "........................########ooooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "......................#######oooooooooooo####oooooooooooooooooooooooooooooooooo####...",
    ".....................#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "....................#####o#ooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#oo###..",
    "..................######o#ooooooo#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o####.",
    ".................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "................####o#ooooooo#o#o#ooooooooooooooo#o#o#################ooooo#o#o#o####.",
    "...............####ooooooooooo#ooooooooooooo###################################ooo####",
    "..............####o#o#ooo#o#oooooooooo################################################",
    ".............####ooooooooooooooo#oo###################o##ooo###ooo##oo################",
    "............####o#o#o#ooooooo#################oo##oo###oo####oo###ooo####oooo########.",
    "...........####ooo#ooooo#o#o############oo##oo##ooo##oo###oo####oo####ooo######oo####.",
    "..........####o#o#ooooo#oo#########oo##o###o###o###o###oo###oo####oo######ooooo#####..",
    ".........####ooooooooo#o#########oo##oo##o###o###o###o###o###########oooooooooo####...",
    "........####o#o#ooooo#######oo##oo##o##o###o##o###o###o#########ooooooooooo#o#####....",
    ".......####ooo#ooo#o#####o#oo##o##o##o######o##############ooooooooooooooo#######.....",
    "......####o#ooooo######o##oo##o##o#####################oooooooooooo#o#o#########......",
    "......###ooooooo######oo#o##o##o##################ooooooooooooooooo############.......",
    ".....#####oooo#######o##o##o##################ooooooo#o#o#o#o###############..........",
    "....####oooo#o###o##o##o##################oooo#ooo#o######################............",
    "....####ooo#####o##o####o#############ooo#o#o#########################................",
    "...####ooo#####o##o###############oooooooo#######################.....................",
    "...#####o######o#o############ooooo#o#o##################.............................",
    "...####o######o#o#########oooooooo#o#############.....................................",
    "..####o####o#o#########oooooooo#o###########..........................................",
    "..###o####o#o#######oooooooooooo########..............................................",
    "..########o#######ooooooo#o#o#########................................................",
    ".##############ooooooooooo#o#######...................................................",
    ".###o########oooooooo#o#o########.....................................................",
    ".###########oooooooooooo#######.......................................................",
    "####o##o##ooooo#o#o#o########.........................................................",
    "####oo#o#o#ooo#ooo#o#######...........................................................",
    "####o#o#o#o#o#o#o#########............................................................",
    "####oooooooooooo########..............................................................",
    "####o#o#o#o#o#########................................................................",
    ".###################..................................................................",
    "..###############.....................................................................",
    "...############.......................................................................",
    ".......###............................................................................"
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72;
    paint(bark);
    paint(upper);
    paint(center);
    paint(lower);
    for(let i=0;i<8;i++){
      const j=t-i*4;
      if(j<0||j>=40)continue;
      const k=j%20;
      const x=46+2*((i*7)%22)+R(4*sin(j/3))-(j<20?0:8);
      const y=(j<20?32:64)+R(27*((k+1)/20)**1.4);
      disk(x,y,2);
      if(k<16)disk(x,y-1,1,'o');
      else glint(x,y,5);
    }
    return canvas;
  };
})();
return oystercap_mono;
},
function(){
const threadneedle_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const silver = { x: 0, y: -4, rows: [
    "..........................................................................................#########............",
    ".......................................................................................##############..........",
    "......................................................................................#################........",
    ".....................................................................................#######ooo#oo######.......",
    "....................................................................................#####o#o#o#o#o#o#####......",
    "...................................................................................####oo#ooo#ooo#ooo#####.....",
    "..................................................................................#####o#o#o#o#o#o#o#o#####....",
    "................................................................................####ooo#ooo#ooo#ooo#ooo#####...",
    "...............................................................................####o#o#o#o###o#o#o#o#o#o####...",
    "..............................................................................####ooo#o#########o#ooo#ooo####..",
    ".............................................................................####o#o#o###########o#o#o#o#o####.",
    ".............................................................................###ooo#o######o######o#ooo#oo####.",
    "............................................................................###o#o#o####ooooooo####ooo#o#o####.",
    "...........................................................................###ooo#o#o##oo#####oo####o#ooo#o####",
    "..........................................................................#####o#o#o##o##.....#oo####o#o#o#####",
    ".........................................................................####oo#ooo##oo#.......#o###ooo#ooo####",
    "........................................................................#####o#o#o##oo#........#o####o#o#o#####",
    ".......................................................................####oo#ooo##oo#.........#oo####ooo#o####",
    "......................................................................#####o#o#o###o#..........#oo###o#o#o#####",
    ".....................................................................####oo#ooo###o#...........#o###o#o#ooo####",
    "....................................................................#####o#o#o###o#...........#oo######o#o####.",
    "....................................................................###oo#ooo###oo#...........#oo######oo#o###.",
    "...................................................................####o#o#####oo#...........#oo#######o#o####.",
    "..................................................................####o#ooo###oo#...........#oo######oo#oo####.",
    ".................................................................####o#o#o####o#...........#oo#######o#o#o###..",
    "................................................................####o#ooo####o#...........#oo#######o#ooo####..",
    "...............................................................####o#o#o#o##o#...........#oo#########o#o####...",
    "...............................................................###o#ooo#o##oo#...........#oo########ooo#####...",
    "..............................................................#####o#o#o##oo#...........#oo########o#o#o###....",
    ".............................................................#####ooo#o##oo#...........#oo########ooo#o####....",
    "............................................................#####o#o#o###o#...........#oo####o###o#o#o####.....",
    "...........................................................#####ooo#o###o#...........#oo####o####oo#o####......",
    "...........................................................####o#o#####o#...........#oo####o#####o#o####.......",
    "..........................................................####ooo#o###oo#...........#o####oo###oo#oo####.......",
    ".........................................................####o#o#oo###o#...........#oo###o#####o#o#####........",
    "........................................................####ooo#ooo###o#..........#oo####oo###o#oo####.........",
    "........................................................###o#o#o#o###oo#.........#oo#####o###o#o#####..........",
    ".......................................................####oo#ooooo###o#........#oo####oo###o#oo####...........",
    "......................................................#####o#o#oooo###o#.......#oo####oo###o#o#o###............",
    ".....................................................####oo#ooooooo###oo#.....##o####oo###o#ooo###.............",
    ".....................................................####o#o#oooooo####oo#####oo####oo###o#o#o###..............",
    "....................................................####o#oooooooooo####ooooooo####o####o#ooo####..............",
    "...................................................####o#o#ooooooooo#######o######o####o#o#o####...............",
    "..................................................####o#oooooooooooooo###########o####o#ooo####................",
    "..................................................###o#o#ooooooooo#oooo#########o####o#o#o####.................",
    ".................................................#####ooo#ooooooo#ooooooooo#ooooo###o#ooo####..................",
    "................................................#####o#o#ooooooo#ooooooooooooooo###o#o#o####...................",
    "................................................####ooo#oooooooooooooooooooooo####o#ooo####....................",
    "...............................................####o#o#oooooooooooooooooooooo####o#o#o####.....................",
    "..............................................####ooo#oooooooooooooooooooooo####o#ooo####......................",
    "..............................................###o#o#ooooooooo#oooooooooooo####o#o#o####.......................",
    ".............................................###ooo#oooooooooooooooooooooo####o#ooo####........................",
    "............................................#####o#ooooooooo#oooooooooooo####o#o#o####.........................",
    "...........................................####oo#oooooooooooooooooooooo####o#ooo####..........................",
    "...........................................####o#o#ooooooo#oooooooooooo####o#o#o####...........................",
    "..........................................####o#oooooooooooooooooooooo####o#ooo####............................",
    ".........................................####o#o#ooooooo#oooooooooooo####o#o#o####.............................",
    ".........................................###o#oooooooooooooooooooooo####o#ooo####..............................",
    "........................................###o#o#ooooooo#oooooooooooo####o#o#o####...............................",
    ".......................................#####oooooooooooooooooooooo####o#ooo####................................",
    "......................................#####o#oooooooooooooooooooo####o#o#o####.................................",
    "......................................####ooo#oooooooooooooooooo####o#ooo####..................................",
    ".....................................####o#o#oooooooooooooooooo####o#o#o####...................................",
    "....................................####ooo#oooooooooooooooooo####o#ooo####....................................",
    "....................................###o#o#ooooooo#oooooooooo####o#o#o####.....................................",
    "...................................####oo#ooooooo#oooooooooo####o#ooo####......................................",
    "..................................#####o#ooooooo#oooooooooo####o#o#o####.......................................",
    ".................................####oo#oooooooooooooooooo####o#ooo####........................................",
    ".................................####o#o#ooooo#oooooooooo####o#o#o####.........................................",
    "................................####o#ooooooo#oooooooooo####o#ooo####..........................................",
    "................................###o#o#ooooo#oooooooooo####o#o#o####...........................................",
    "...............................#####oooooooooooooooooo###oo#ooo####............................................",
    "..............................#####o#oooooooooooooooo####o#o#o####.............................................",
    ".............................#####oooooooooooooooooo####o#ooo####..............................................",
    ".............................####o#oooooooooooooooo####o#o#o####...............................................",
    "............................####ooo#oooooooooooooo####o#oo#####................................................",
    "...........................####o#o#ooooo#oooooooo####o#o######.................................................",
    "...........................###ooo#oooooooooooooo###oo#oo####...................................................",
    "..........................#####o#ooooo#oooooooo####o#o#####....................................................",
    "..........................###oo#oooooooooooooo###oo#oo####.....................................................",
    ".........................####o#ooooo#oooooooo####o#o#####......................................................",
    "........................####o#oooooooooooooo###oo#oo####.......................................................",
    ".......................####o#o#ooo#ooooooo#####o#o#####........................................................",
    ".......................###o#ooooooooooooooo##oo#oo####.........................................................",
    "......................#####o#ooooooooooo#o#o#o#o#####..........................................................",
    ".....................#####ooooooooooooooo#ooo#o####............................................................",
    ".....................####o#ooooooooooo#o#o#o#o####.............................................................",
    "....................####ooooooooooooooo#ooo#o####..............................................................",
    "...................####o#ooooo#ooooo#o#o#o#o####...............................................................",
    "...................###ooo#ooo#ooooooo#ooo#o####................................................................",
    "..................#####o#ooo#ooooo#o#o#o######.................................................................",
    ".................####oo#ooooooooooo#ooo######..................................................................",
    ".................####o#ooo#ooooo#o#o#o#####....................................................................",
    "................####o#ooo#ooooooo#ooo#####.....................................................................",
    "...............####o#ooo#ooooo#o#o#o#####......................................................................",
    "...............#####ooooooooooo#ooo#####.......................................................................",
    "..............#####o#ooooooo#o#o#o#####........................................................................",
    ".............#####ooooooooooo#ooo#####.........................................................................",
    ".............####o#ooooo#o#o#o#o####...........................................................................",
    "............####ooooooo#ooo#ooo####............................................................................",
    "............###o#ooo#o#o#o#o######.............................................................................",
    "...........####oooooo#ooo#oo#####..............................................................................",
    "..........#####ooo#o#o#o#o#####................................................................................",
    "..........###oo#ooo#ooo#o#####.................................................................................",
    ".........####o#o#o#o#o#o#####..................................................................................",
    "........####o#ooo#ooo#o#####...................................................................................",
    "........###o#o#o#o#o#o####.....................................................................................",
    ".......#####ooo#ooo######......................................................................................",
    "......#####o#o#o#o######.......................................................................................",
    "......####ooo#ooo#####.........................................................................................",
    ".....####o#o#o#o#####..........................................................................................",
    "....####ooo#ooo#####...........................................................................................",
    "....###o#o#o######.............................................................................................",
    "...####oo#oo#####..............................................................................................",
    "...####o#o######...............................................................................................",
    "..###oo#o#####.................................................................................................",
    ".####o#######..................................................................................................",
    "####o######....................................................................................................",
    "##########.....................................................................................................",
    ".#######.......................................................................................................",
    "..#####........................................................................................................",
    "...##.........................................................................................................."
  ] };

  const coil = { x: -1, y: 6, rows: [
    ".........................############....................................................",
    "......................##################.................................................",
    "....................######################...............................................",
    "..................#######o#o#o#o#o#o########.............................................",
    ".................########oooooooooooo#o######............................................",
    "...............######o#ooooooooooooooooo######...........................................",
    "..............######ooooooooooooooooooooo#######.........................................",
    ".............######ooooooo#o#o#o#o#ooooooo#o#####........................................",
    "............######ooooo###o###o###o###ooooo#######.......................................",
    "...........####o#ooooo#o#o#o#o#o#o#o#o#ooooooo#####......................................",
    "..........######ooooo###o###o###o###o###o#oooo#####......................................",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o####.....................................",
    "........######ooooo###o###############o###o#ooo######....................................",
    ".......####o#ooo#o#o#o#o###############o#o#o#ooo#o####...................................",
    ".......#####ooooo###o###################o###ooooo#####...................................",
    "......#####ooooo#o#o######..........#####o#o#ooooo####...................................",
    ".....#####ooooo###o######............#####o###ooo#o####..................................",
    ".....####ooooo#o#o#####................####o#o#ooo#o###..................................",
    ".....###o#ooo###o#####..................####o##ooo######.................................",
    "....###o#ooooo#o#####...................#####o#ooooo####.................................",
    "....#####ooo##o#####.....................#####o#ooo#####.................................",
    "...####o#ooo#o#o###......................####o#ooooo#o###................................",
    "...#####ooooo######.......................######ooo#o####................................",
    "...####ooooo#o####........................###o#ooooo#o###................................",
    "..####o#ooo###o###........................####o##ooo#####................................",
    "..###o#ooooo#o###.........................###o#o#ooo#o####...............................",
    "..#####ooo##o####..........................#####ooooo#####...............................",
    "..###o#ooo#o#o###..........................####o#ooo#o####...............................",
    ".#####ooooo#####...........................###o###o###o###...............................",
    ".####o#ooo#o####............................###o#o#o#o###................................",
    ".###o#oooo##o###............................####o###o####................................",
    ".####ooooo#o####............................#####o#o#####................................",
    "######ooo#o#####.............................#####o#####.................................",
    "###o#ooooo#o###...............................#########..................................",
    "####o#ooo######................................#######...................................",
    "###o#ooooo#o###...................................#......................................",
    "######ooo#o####..........................................................................",
    "###o#ooooo#o###..........................................................................",
    "####o#ooo######..........................................................................",
    "###o#ooooo#o###..........................................................................",
    "######ooo#o####..........................................................................",
    "###o#ooooo#o###..........................................................................",
    "####o#ooo######..........................................................................",
    "###o#ooooo#o###..........................................................................",
    "######ooo#o####.................................#########................................",
    "###o#o#ooo#o###..............................###############.............................",
    "####o##ooo#####...........................#####################..........................",
    ".####o#ooo#o####........................#########o#o#o#o########.........................",
    ".#####o#ooo#####......................########o#ooooooooo#o#######.......................",
    ".####o#ooooo#####....................######o#ooooooooooooooo#o######.....................",
    "..######ooooo#####.................########oooooooooooooooooo########....................",
    "..###o#o#ooooo####...............######o#ooooooo#o#o#o#ooooooooo######...................",
    "..####o###ooo#o#####............######o#ooooooo###o###o###ooooooo#o####..................",
    "...####o#ooooo#o######......#########ooooooo#o#o#o#o#o#o#o#o#ooooo#o####.................",
    "...#####o##oooo#o###################oooooo##o###o###o###o###o##oooo#o####................",
    "...####o#o#o#ooooo###############o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####...............",
    "....######o###ooooo###########o#ooooooo###o###o###########o###o##oooo#o#####.............",
    ".....####o#o#o#ooooooo#o#o#ooooooooooo#o#o#o#o#############o#o#o#ooooo#o#####............",
    ".....#######o###ooooooooooooooooooo#o###o#######################o###ooo#o#####...........",
    "......#####o#o#o#ooooooooooooooo#o#o#o#o#o#######.......#######o#o#o#ooooo#####..........",
    ".......#######o###o###ooooooo#o###o###o########...........########o###ooooo####..........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#######...............#####o#o#o#ooo#o####.........",
    "..........######o###o###o###o###o###o######..................#######o###ooo#o####........",
    "...........######o#o#o#o#o#o#o#o#o#######.....................#####o#o#o#ooo#o####.......",
    "............######o###o###o###o#########.......................#######o###ooo#o####......",
    ".............##########o#o#o##########...........................####o#o#ooooo#o####.....",
    "...............####################...............................######o##oooo#o####....",
    "..................##############...................................####o#o#ooooo#o####...",
    "......................#######.......................................######o##oooo#o####..",
    ".....................................................................####o#o#ooooo#o###..",
    ".....................................................................#######o##ooo######.",
    "......................................................................#####o#o#ooooo####.",
    ".......................................................................#######o##oo#####.",
    "........................................................................#####o#o#o#o#o###",
    ".........................................................................#######o###o###.",
    "..........................................................................#####o#o#o####.",
    "...........................................................................#######o#####.",
    "............................................................................#####o#####..",
    ".............................................................................#########...",
    "..............................................................................#######....",
    ".................................................................................#......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 23, 1, 1);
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

  const { round:R, sin, PI, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,pull=pulse(t,5,36,48,68);
    const front=max(0,(pull-.45)/.55),reach=min(1,pull/.45);
    function thread(points){
      for(const [width,dy,c]of [[6,0,'#'],[1,-2,'o'],[0,2,'o']]){
        for(let j=1;j<points.length;j++){
          const [x,y]=points[j-1],[X,Y]=points[j];
          stroke(x,y+dy,X,Y+dy,width,c);
        }
      }
    }
    const path=[];
    for(let i=0;i<=22;i++){
      const f=i/22;
      path.push([R(49+f*(15+24*reach)),R(33-(6+5*reach)*f-9*sin(PI*f))]);
    }
    thread(path);
    paint(coil);
    paint(silver);
    if(front){
      const pass=[];
      for(let i=0;i<=R(14*front);i++){
        const a=i/14;
        pass.push([86+R(i*2.15),22+R(32*a+6*sin(4*a))]);
      }
      thread(pass);
      if(front<.36)glint(86,22,7);
    }
    return canvas;
  };
})();
return threadneedle_mono;
},
function(){
const guardstack_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 182;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ward = { x: 15, y: 20, rows: [
    "........................................###........................................",
    ".......................................#####.......................................",
    ".....................................#########.....................................",
    "...................................#############...................................",
    "..................................######o########..................................",
    "................................#######o###o#######................................",
    "..............................######o#o#o#o#o#o######..............................",
    "............................#######o#oooo#oooo#o#######............................",
    "...........................#########o#o#o#o#o#o#o#######...........................",
    ".........................######o#oooooooo#oooooooo#o######.........................",
    ".......................#######o#ooooooo#o#o#ooo#ooo#o#######.......................",
    ".....................########o#oooooooooo#oooooooooo#o########.....................",
    "....................########o#o#ooooooo#o#o#o#o#o#o#o###o######....................",
    "..................#######o#oooooooooooooo#oooooooooooooo#o#######..................",
    "................######o#o#o#ooooooooooo#o#o#ooo#ooo#ooo#o#o########................",
    "...............######o#oooooooooooooooooo#oooooooooooooooooo#o######...............",
    ".............#######o#o#ooooooooooo#o#o#####o#o#o#o#o#o#o#o#o#########.............",
    "...........######o#oooooooooooooooooooo#####oooooooooooooooooooo#o######...........",
    ".........#######o#o#ooooooooooo#ooo#o#########o#ooo#ooo#ooo#ooo#o#o#######.........",
    "........#######o#oooooooooooooooooo#####ooo#####oooooooooooooooooo#o#######........",
    "......######o###o#ooooooooo#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o########......",
    "....#######o#ooooooooooooooooooo####oo#ooo#ooo#####ooooooooooooooooooo#o#######....",
    "...#######o#ooooooooooooooo#oo######o#o#o#o#o#o######oo#ooo#ooo#ooo#ooo#o#######...",
    "..#####o#ooooooooooooooooooo#####ooooooooooooooooo#####ooooooooooooooooooo#o#####..",
    ".#######o#o#ooooooooo#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####oooooooooooooooooooo####o#ooo#ooo###o###o#ooo#ooo####oooooooooooooooooooo#####",
    "######o#ooooooooooo#ooo#####o#o#o#o####ooooo####o#o#o#o#####ooo#ooo#ooo#ooo#o######",
    "###o#o##oooooooooooooo####ooooooooo##ooooooooo##ooooooooo####oooooooooooooo##o#####",
    "####o#ooooooooo#o#o#####o#o#o#o#o###ooooo#o#ooo###o#o#o#o#o#####o#o#o#o#o###o######",
    "###ooo#ooooooooooo#####ooo#ooo####ooooooooooooooo###oo#ooo#oo####oooooo####o#o#####",
    "####o#o#ooo###o#######o#o#o#o###ooooooooo#o#o#o#ooo###o#o#o#o#######o###o#o#o#o####",
    "###o#ooo#ooo#######oooooooo###ooooooooooooooooooooooo###oooooooo#######o#o#o#o#####",
    "####o#o#o#o#o#####o#o#o#o####oooooooooooo#o#o#o#o#o#oo####o#o#o#o#######o###o######",
    "###ooo#ooo#ooo##oo#ooo#o###ooooooooooooooooooooooooooooo###ooo#ooo###o#o#o#o#o#####",
    "####o#o#o#o#o###o#o#o####oooooooooooooooo#o#o#o#o#o#o#o#oo####o#o#o###o#o#o#o#o####",
    "###o#ooooooo#o##ooooo##ooooooooooooooooooooooooooooooooooooo##ooooo##o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#####o###o######",
    "###ooo#ooo#ooo##oo#oo#ooooooooooooooooooooooooooooooooooooooo##ooo###o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o####",
    "###o#ooooooo#o##ooooo#ooooooooooooooooooooooooooooooooooooooo#ooooo##o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#####o###o######",
    "###ooo#ooo#ooo##oo#oo#ooooooooooooooooooooooooooooooooooooooo##ooo###o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o####",
    "###o#ooooooo#o##ooooo#ooooooooooooooooooooooooooooooooooooooo#ooooo##o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#####o###o######",
    "###ooo#ooo#ooo##oo#oo#ooooooooooooooooooooooooooooooooooooooo##ooo###o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o####",
    "###o#ooooooo#o##ooooo#ooooooooooooooooooooooooooooooooooooooo#ooooo##o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#####o###o######",
    "###ooo#ooo#ooo##oo#oo#ooooooooooooooooooooooooooooooooooooooo##ooo###o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#####o####",
    "###o#ooooooo#o##ooooo#ooooooooooooooooooooooooooooooooooooooo#ooooo##o#o#o#o#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#######o########",
    "###ooo#ooo#ooo##oo#oo#ooooooooooooooooooooooooooooooooooooooo##ooo#####o##oo#o#####",
    "####o#ooooo#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#######o###o####",
    "###o#ooooooo#o##ooooo#ooooooooooooooooooooooooooooooooooooooo#ooooo##o#o#ooo#o#####",
    "####o#o#o#o#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#######o########",
    "###ooo#ooo#ooo##oo#oo#ooooooooooooooooooooooooooooooooooooooo##ooo#####o##oo#o#####",
    "####o#o#o#o#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#######o###o####",
    "###o#ooo#ooo#o##ooooo##ooooooooooooooooooooooooooooooooooooo##ooooo##o#o#ooo#o#####",
    "####o#o#o#o#o###o#o#o###ooooooooooooooooo#o#o#o#o#o#o#o#ooo###o#o#o#######o########",
    "###ooo#ooo#ooo##oo#ooo####ooooooooooooooooooooooooooooooo###oo#ooo#####o##oo#o#####",
    "####o#o#o#o#o###o#o#o#o#o###ooooooooooooo#o#o#o#o#o#ooo###o#o#o#o#o#######o###o####",
    "###o#ooo#ooo#o####ooooooooo##ooooooooooooooooooooooooo##ooooooooo####o#o#ooo#o#####",
    "####o#o#o#o###o#####o#o#o#o####oooooooooo#o#o#o#oooo####o#o#o#o###########o########",
    "###ooo#ooo##oo#o#####o#ooo#ooo###ooooooooooooooooo###o#ooo#ooo#####o######oo#o#####",
    "####o#o#o###o#o#o#######o#o#o#o####oooooo#o#oooo####o#o#o#o###############o###o####",
    "###o#oo##ooo#ooo#ooo#####ooooooooo##ooooooooooo##ooooooooo#####o#o#o#o#o#oo##o#####",
    "####o###o#o#o#o#o#o#o#####o#o#o#o#o###ooooooo###o#o#o#o#o################oo########",
    "###o###ooo#ooo#ooo#ooo#o####oo#ooo#oo###ooo####ooo#ooo#####o###o###o###ooo#o#######",
    "######o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#################oo####o######",
    ".####o#o#ooo#ooo#ooo#ooo#oo#####oooooooo###oooooooo######o#o#o#o#o#ooo#o#o#o#o####.",
    "..######o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o##################oo###o########..",
    "...######o#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#o#######o###o###o###o###o#o######...",
    "....######o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#########################o#o######....",
    "......#######o#o#ooo#ooo#ooo#ooo#o#####ooooo#####o#o#o#o#o#o#o#o#o#o#o#######......",
    "........########o#o#o#o#o#o#o#o#o#o#####o#o#########################o######........",
    ".........########o#ooo#ooo#ooo#ooo#ooo#########o###o###o###o###o#o########.........",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#######################o#o#######...........",
    ".............######o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o######.............",
    "...............#########o#o#o#o#o#o#o#o#o###################o#######...............",
    "................#######o#o#ooo#ooo#ooo#oo##o###o###o###o#o#o#######................",
    "..................######o#o#o#o#o#o#o#o#o###############o#o######..................",
    "....................#######o#ooo#ooo#ooo###o#o#o#o#o#o#o#######....................",
    ".....................#######o###o#o#o#o#o###########o#########.....................",
    ".......................######o#o#o#ooo#oo##o###o###o#o######.......................",
    ".........................#######o#o#o#o#o#######o#o#######.........................",
    "...........................######o#o#ooo###o#o#o#o######...........................",
    "............................########o#o#o##############............................",
    "..............................#######o#oo##o#o#######..............................",
    "................................######o#o#o#o######................................",
    "..................................###############..................................",
    "...................................#############...................................",
    ".....................................#########.....................................",
    ".......................................#####.......................................",
    "........................................###........................................"
  ] };

  const pebble = { x: -15, y: -15, rows: [
    "...............######..........",
    ".........#############.........",
    "........###############........",
    ".......#################.......",
    "......###o#o#o#o#o#o#####......",
    ".....#######o###o###o#####.....",
    "....#####o#o#o#ooooo#o#####....",
    "....######ooooooooo###o####....",
    "...####ooooooooooooooo#o####...",
    "..######ooooooooooo#o###o####..",
    ".####o#ooooooooooooooooo#o####.",
    "######ooooo#o#o#o#o#o#o###o###.",
    "###o#o#ooooooooooooooooo#o####.",
    "####o###o#o#o#o#o#o#o###o#####.",
    "###o#o#ooooooooooooo#o#o#o####.",
    "######o#o#o#o#o#o#o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o###o###o###o#o#o######",
    "###o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o#o#o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o###o###o#o#o###o####..",
    "..#####o#o#o#o#o#o#o#o#o####...",
    "...#######o###o###o###o####....",
    "....#####o#o#o#o#o#o#o####.....",
    ".....#######o###o###o####......",
    "......##################.......",
    "........###############........",
    ".........#############.........",
    "..............#######.........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 34, 1, 1);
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

  const { round:R, sin, abs, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame%64+25)%64;
    paint(ward);
    for(let j=0;j<2;j++){
      const length=6*pulse(k,3+j*9,10+j*9,54-j*6,61-j*6);
      const points=[[56,19],[99,43],[99,92],[56,116],[13,92],[13,43],[56,19]]
        .map(([x,y])=>[x+9*j*Math.sign(x-56),y+9*j*Math.sign(y-67)]);
      for(const [width,dy,c]of [[5,0,'#'],[2,-1,'o'],[0,0,'#']]){
        for(let i=0;i<length;i++){
          const [x,y]=points[i],[X,Y]=points[i+1],f=min(1,length-i);
          stroke(x,y+dy,x+R((X-x)*f),y+dy+R((Y-y)*f),width,c);
        }
      }
    }
    if(k>=18&&k<48){
      const f=(k-18)/30,s=pulse(k,17,21,43,48);
      const x=4+R(82*f),y=R(f<.5?2+4*(f*2)**2:6-10*sin((f-.5)*5));
      stretch(pebble,0,0,s,s,x,y);
      if(k>30&&k<38)glint(47,15,2*(6-abs(34-k)));
    }
    return canvas;
  };
})();
return guardstack_mono;
},
function(){
const lineheight_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sheet = { x: 18, y: -5, rows: [
    "......###########################################################..................................",
    ".....#############################################################.................................",
    "....###############################################################................................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............................",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########..............................",
    ".####o#o#o###################################################o#o######.............................",
    ".###o#o#o##oooooooooooooooooooooooooooooooooooooooooooo#oo##oooooo######...........................",
    "#####o#o###ooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oo######..........................",
    "####o#oo##ooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo######.........................",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#######........................",
    "####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#oo##oooooooooo######.......................",
    "###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooooooo#oo######......................",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooo######.....................",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#ooo#o#o#o#######....................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#oo##oooooooooooooo######...................",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooooooo#ooo#oo######..................",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooo######.................",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#ooo#o#o#o#o#o#######................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#oo##oooooooooooooooooo######...............",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooooooo#ooo#ooo#oo######..............",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooo######.............",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#ooo#o#o#o#o#o#o#o#######............",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#oo##oooooooooooooooooooooo######...........",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooooooo#ooo#ooo#ooo#oo######..........",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooo######.........",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#ooo#o#o#o#o#o#o#o#o#o#######........",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#oo##oooooooooooooooooooooooooo######.......",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooooooooooooooo#ooo#ooo#oo######......",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooo######.....",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#ooooooooooooooooooo#o#######....",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo##ooooooooooooooooooooooooooooo######...",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##oo#ooo#ooo#ooo#ooo#ooooooo#oo######..",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo##ooooooooooooooooooooooooooooo######.",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####################################",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###################################",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#############################o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####",
    "#######ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo##o#o#####",
    "####o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o####",
    "#####o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.",
    "####o#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o###.",
    ".####o#o#################################################################################o#o#o####.",
    ".#####o#o###############################################################################o#o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....########################################################################################......",
    "......######################################################################################.......",
    ".......###################################################################################.........",
    ".........##############################################################################............"
  ] };

  const bar = { x: 47, y: 50, rows: [
    "....###########################################....",
    "..###############################################..",
    ".#################################################.",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########.",
    "######o###o###o###o###o###o###o###o###o###o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o###o###o###o###o###o########",
    ".#################################################.",
    ".#################################################.",
    "..###############################################..",
    "....###########################################...."
  ] };

  const tip = { x: -4, y: -25, rows: [
    ".......................#........................",
    "......................###.......................",
    ".....................#####......................",
    "....................#######.....................",
    "...................#########....................",
    "..................#####o#####...................",
    "..................####o#o####...................",
    ".................####o#o#o####..................",
    "................####o#o#o#o####.................",
    "................###o#o#o#o#o####................",
    "...............#####ooooo#o#o###................",
    "..............#####o#ooooo#o#####...............",
    "..............####ooooooooo#o#####..............",
    ".............####o#ooooooooo#o####..............",
    "............####o#ooooo#ooooo#o####.............",
    "............###o#ooooo#o#ooooo#o####............",
    "...........#####ooooooo#o#ooooo#o####...........",
    "..........#####o#ooooo#o#o#ooo#o#o###...........",
    ".........#####ooooooooo#o#o#ooo#o#####..........",
    ".........####o#ooooo#o#o#o#ooooo#o#####.........",
    "........####o#ooooooooo#o#o#ooooo#o####.........",
    "........###o#ooooo#o#o#o#o#o#ooooo#o####........",
    ".......###o#ooooooooooo#o#o#o#ooooo#o####.......",
    "......#####o#ooooo#o#o#o#o#o#o#ooo#o#o####......",
    ".....#####ooooooooooooo#o#o#o#o#ooo#o#o####.....",
    ".....####o#ooooo#o#o#o#o#o#o#o#o#ooo#o#####.....",
    "....####o#ooooooooooooo#o#o#o#o#ooooo#o#####....",
    "...####o#ooooo#o#o#o#o#o#o#o#o#o#ooooo#o#####...",
    "...###o#ooooooooooooooo#o#o#o#o#o#ooo#o#o####...",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o###########################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..#############################################.",
    "...###########################################..",
    "....#########################################...",
    ".....#######################################...."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 20, 1, 1);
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

  const { round:R, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,gap=R(26-9*cos(t*PI/28));
    paint(sheet);
    for(const y of [-gap,0,gap])paint(bar,0,y);
    stroke(19,60-gap,19,52+gap,9);
    stroke(18,60-gap,18,52+gap,5,'o');
    stroke(20,60-gap,20,52+gap,2);
    paint(tip,0,59-gap);
    rotate(tip,19,0,PI,0,53+gap);
    return canvas;
  };
})();
return lineheight_mono;
}
]);
