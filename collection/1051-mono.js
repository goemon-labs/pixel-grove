window.pixelBatch("1051-mono",[
function(){
const towel_mono = (() => {
  // タオル　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const back = { x: 18, y: 1, rows: [
    "..............................................................################.............",
    ".......................................#########################################...........",
    "................##################################################################.........",
    "....###############################################################################........",
    "..########################################################################o#########.......",
    ".##################################################o###o###o###o###o###o###o#########......",
    ".###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.....",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######....",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####...",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####..",
    ".########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####.",
    "..#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o########.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####.",
    "..#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o######.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####.",
    "..#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o########.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####.",
    "..#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####..",
    "..#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    "...####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####..",
    "...######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o####..",
    "...####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "...######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    "...########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    "....#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    "....#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o######...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####...",
    ".....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o####...",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#####...",
    ".....####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o######...",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####...",
    ".....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o####...",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#####...",
    ".....########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o######...",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    ".....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "......#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    "......#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "......#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    "......#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######..",
    "......#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o######..",
    ".......####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####..",
    ".......######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o####..",
    ".......####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####..",
    ".......######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#######..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o####..",
    ".......########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####.",
    "........#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o########.",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####.",
    "........#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o######.",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####.",
    "........#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o########.",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####.",
    "........#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o######.",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####.",
    "........#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o###o####.",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####.",
    ".........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o######.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####.",
    ".........####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o###o#####",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o######",
    ".........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#########o#######",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o######",
    ".........########o###o###o###o###o###o###############################################o#####",
    ".........#####o#o#o#o#o#o###########################################################o######",
    ".........######o##########################################################oooooooooo#######",
    ".........#####o###########################################ooooooooooooooooooo#ooo#o#o######",
    ".........#################################oooooooooooooooo###o###o###o#o#o#o#o#o#o###o#####",
    "..........####o###########ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o######",
    "..........#####o#ooooooooo#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#######",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o######",
    "..........#######o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#########o###o####.",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################oo#ooo#o#o#o#####.",
    "..........#####o###o###o###o###o###o###o###o###############o###o###o###o###o#o#o###o######.",
    "..........######o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#####.",
    "..........#######o###o###########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..........######o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..",
    "..........#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########...",
    "...........#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####################....",
    "...........######o###o###o###o#o#o#o#o###o###o###o###o################################.....",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o###########################################.......",
    "...........####o###o###o###o######################################################.........",
    "...........###############################################################.................",
    "............#################################################..............................",
    "............#####################################..........................................",
    ".............######################........................................................",
    "...............#######....................................................................."
  ] };

  const front = { x: 8, y: -2, rows: [
    "....................########################################................................",
    "................########################################################################....",
    "..............############################################################################..",
    "............###############################################################################.",
    "..........#################################################################################.",
    ".........#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".......#######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooo#ooo######.",
    ".......######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######..",
    "......######ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#ooo######...",
    ".....######o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....#####ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o####.....",
    "....#####o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####.....",
    "....#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo####......",
    "....#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "....####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "...######o#ooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "...#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o####.......",
    "...######o#ooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####.......",
    "...#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo####.......",
    "...####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo######.......",
    "...######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####.......",
    "...#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#oo#####.......",
    "...######o#ooo#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...#####ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#####........",
    "...######o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####........",
    "...#####o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#oo####........",
    "...######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...#####ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#####........",
    "...######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o####........",
    "...#####o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#oo####........",
    "...######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...#####ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#####........",
    "...######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o####........",
    "...#####o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#oo####........",
    "...######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...#####ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#####........",
    "...######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o####........",
    "...#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#oo####........",
    "...######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...#####ooooooooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo######.......",
    "...######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#####.......",
    "...#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#oo#####.......",
    "...######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo######.......",
    "...######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#####.......",
    "...####oo#ooooooooooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#oo#####.......",
    "...####o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o####.......",
    "...####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#####.......",
    "...####oo#ooooooooooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo####.......",
    "...####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#o####.......",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o######......",
    "..#####oo#ooooooooooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#####......",
    "..#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..######ooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#o#####......",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o######......",
    "..#####oo#ooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo#####......",
    "..#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "..######ooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#oo####......",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o####......",
    "..####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo#####......",
    "..#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "..####o#ooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#oo#####.....",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#####.....",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo######.....",
    ".######o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".#####o#ooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo####.....",
    ".######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#####.....",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo#o####.....",
    ".####o#o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".####oo#ooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#####....",
    ".####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o######....",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#oo############....",
    ".####o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o####....",
    "#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############o#ooo#o#o#o#o#ooo#ooo#####....",
    "#####o##########################################oooooooooooooooooooooooooooo############....",
    "######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############ooooooo#####...",
    "#####oooooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooooooo#####...",
    "#####oo#########################################ooooooooooooooooooooooooooooooooooo######...",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "######ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo####...",
    "#####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##oo##oo##oo##oo#ooo#ooo#ooooooooo#####...",
    "####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#ooo#ooo#ooooooooooo####...",
    "#####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##oo##oo##oo##oo#ooo#ooo#oooooooooo######..",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#####..",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############..",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############oooooooo#####..",
    "#####oooooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooooooo#o####..",
    "######o#########################################oooooooooooooooooooooooooooo########o#####..",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###############o#o#o#o#o####..",
    "#####oooooooooooooooooooooooooooooo#ooo#ooo#ooo###############o#ooo#ooo#ooo#ooo#ooo#oo####..",
    "#####o###########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########o######.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############o#ooo#ooo#ooo#ooo#ooo#oo#####.",
    ".################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################...",
    "..####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo################################.....",
    "...##################o#o#o#o#o#o#o#o#o#o###########################################.........",
    "...##########################################################################...............",
    "....##################################################################......................",
    "......#######################################################...............................",
    "............#######################################........................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 18, 1, 1);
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
    const a=(frame%64)*PI/32;
    paint(back,0,0,(x,y,c)=>dot(x+R(5.3*sin(a-.7)*max(0,y-49)/66),y,c));
    paint(front,0,0,(x,y,c)=>dot(x+R(max(0,y-38)*(.105*sin(a)+.025*sin(2*a))),y,c));
    return canvas;
  };
})();
return towel_mono;
},
function(){
const hairdryer_mono = (() => {
  // ドライヤー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const dryer = { x: -2, y: -1, rows: [
    "...........................#################...............................................................................",
    ".......................###########################.........................................................................",
    ".....................##################################....................................................................",
    "...................########################################................................................................",
    ".................###############oooooo##########################...........................................................",
    "...............##########o#o#o#o#o###o#o#o#o#o######################.......................................................",
    "..............########oooooo###############oooooooooo##################....................................................",
    ".............########o#o######################oo#o#o#o#o###################................................................",
    "............######ooooo############o############oooooooooooooo################.............................................",
    "...........######o#o#########ooooooooooo#o########oooooo#o#o#o#o#o################.........................................",
    "..........######ooo#######ooooooooooooooooooo#######ooooooooooooooooo###############.......................................",
    ".........######o#o#######ooooooooooooooooooooo#######ooooooooo#o#o#o#o#o##############.....................................",
    "........#####oooo#####ooooooooooooooooooooooooooo#####ooooooooooooooooo################....................................",
    ".......######o#o#####ooooooo#o#o#o#o#o#o#o#ooo#o#o#####ooooooooooooooo#################....................................",
    "......######ooo#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooooooooo##o#o#######o#####...................................",
    "......#####o#o#####ooooo#o#o###############o#o#o#o#o#####ooooooooooooo###o#o#o#o########...................................",
    ".....#####ooo####oooooooooo#################oooooooooo####oooooooooooo##o#o#o#o################............................",
    ".....####o#o#####ooooo#o#######################o#o#o#o#####ooooooooooo###o#ooo#o########################...................",
    "....#####oo#####ooooooo#########################ooo#ooo#####oooooooooo##o#o#o#o##################################..........",
    "....#####o#####ooooo#o###########################o#o#o#o####oooooooooo###o#ooo#o#########################################..",
    "...#####oo####ooooooo#############################ooooooo####ooooooooo##o#o#o#o########oo#################################.",
    "...####o#o###ooooo#o###############################o#o#o#o###ooooooooo###o#ooo#o#######o#o#o#o#o#o#########################",
    "..#####oo###ooooooo#################################ooo#ooo###oooooooo##o#o#o#o#########ooo#ooo#ooo#ooo#ooo#########o#o####",
    "..#####o####oooo#o###################################o#o#o####oooooooo###o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###",
    "..####oo###oooooo#####################################oooooo###ooooooo##o#o#o#o########oooooooooo#ooo#ooo#ooo#ooo###o#o####",
    ".######o###ooooo#######################################o#o#o###ooooooo###o#ooo#o#######ooo#ooo#ooo#ooo#ooo#o#o#o#####o#####",
    ".#####o####oooo#########################################ooo#####oooooo##o#o#o#o########oooooooooooooooooooooooooo###o#o####",
    ".####o#####ooo#o#######################################o#o#o####oooooo###o#ooo#o#######o#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###",
    ".####oo###ooooo#########################################ooooo###oooooo##o#o#o#o########oooooooooooooooooooooooooo###o#o####",
    "#####o####oooo###########################################o#o#####ooooo###o#ooo#o#######oooooooooooooooooooooooooo####o#####",
    "#####o###oooooo#########################################ooo#oo###ooooo##o#o#o#o########oooooooooooooooooooooooooo###o#o####",
    "#####o###ooooo###########################################o#o#o###ooooo###o#ooo#o#######o#ooo#ooo#ooooooooooooooo###o#o#o###",
    "#####o###ooooo###########################################ooooo###ooooo##o#o#o#o########oooooooooooooooooooooooooo###o#o####",
    "#####o###ooo#o###########################################o#o#o###ooooo###o#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#oo####o#####",
    "####oo###ooooo###########################################oo#oo###ooooo##o#o#o#o########oooooooooooooooooooooooooo###o#o####",
    "#####o###ooo#o###########################################o#o#o###ooooo###o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###",
    "####oo###ooooo###########################################ooooo###ooooo##o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o####",
    "#########ooo###############################################o#o####oooo###o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####oo###ooooo###########################################oo#oo###ooooo##o#o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####",
    "#####o###ooo#o###########################################o#o#o###ooooo###o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###",
    "####oo###ooooo###########################################ooooo###ooooo##o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o####",
    "#####o###ooo#o###########################################o#o#o###ooooo###o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####oo###ooooo###########################################oo#oo###ooooo##o#o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####",
    "#####o###ooooo###########################################o#o#o###ooooo###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###",
    "#####o###oooooo#########################################oooooo###ooooo##o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o####",
    "#####o####oooo###########################################o#o#####ooooo###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "#####oo###ooooo#########################################ooo#o###oooooo##o#o#o#o#########ooo#ooo#ooo#ooo#ooo#o#######o#o####",
    "#####o#####ooo#o#######################################o#o#o####oooooo###o#o#o#o#######o#o#o#o#o#o#o###########o###o#o#o###",
    ".####oo####ooooo#######################################ooooo####oooooo##o#o#o#o########oo#o###########ooo#ooo#ooo###o#o####",
    ".####o#o###ooooo#######################################o#o#o###ooooooo###o#o#o#o#############o#o#o#o#o#o#o#o#o#o#####o#####",
    ".#####oo####ooo#o#####################################o#ooo####ooooooo##o#o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####",
    ".######o####oooo#o###################################o#o#o####oooooooo###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###",
    "..####ooo###ooooooo#################################ooooooo###ooooooo###o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o####",
    "..#####o#o###ooooo#o###############################o#o#o#o###ooo#o#o#o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o###############",
    "...####ooo####ooooo#o#############################o#ooo#o####oooo#o#o###o#o#o#o#########ooo#ooo#ooo#######################.",
    "...######o#####ooo#o#o###########################o#o#o#o#####o#o#o#o#o###o#o#o#o#######o#o###############################..",
    "....####ooo####oooooooo#########################oooooooo####o#ooo#ooo###o#o#o#o#######################################.....",
    "....#####o#o#####o#o#o#o#######################o#o#o#o#####o#o#o#o#o#o###o#o#o#o#################################..........",
    ".....####oooo####oo#ooo#ooo#################ooo#ooo#oo####o#o#o#o#o#o###o#o#o#o#########################...................",
    ".....######o#o#####o#o#o#o#o###############o#o#o#o#o#####o#o#o#o#o#o#o###o#o####################...........................",
    "......#####oooo####oooooooooooooooo#oooooooooooooooo####o#ooo#ooo#ooo##################....................................",
    "......#######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#################....................................",
    ".......######oooo#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#oooooooooo##############.....................................",
    "........#######o#o#######o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o##############.......................................",
    ".........#######ooo#######ooooooooooooooooooo#######o#oooooooooooo################.........................................",
    "..........#######o#o#########o#o#o#o#o#o#o#########o#o#o#o#o#o################.............................................",
    "...........########oooo#########################ooooooooooo################................................................",
    "............#########o#o#######################o#o#o#o##################...................................................",
    "..............#########ooooo###############oooooooo##############o#####....................................................",
    "................###########o#o#o#o###o#o#o#o#o###############o#o#o####.....................................................",
    ".................#############ooooooo####################oo#ooo#o#####.....................................................",
    "...................###################################oooo#o#o#o######.....................................................",
    "......................###########################oo#####ooooooooo####......................................................",
    "........................###################ooooooo#######o#o#o#o#####......................................................",
    "............................#########oo#oooooooooo########o#ooo######......................................................",
    "................................#####o#o#ooooooooo###o#####o#o#o####.......................................................",
    "................................####ooooooooooooo###oo###oooooo#####.......................................................",
    "...............................######o#o#oooooooo###oo###o##########.......................................................",
    "...............................#####ooo#oooooooo###oo###o##########........................................................",
    "...............................####o#o#o#ooooooo###oo######o#o#o####.......................................................",
    "...............................####ooooooooooooo###o###o##ooooo#o###.......................................................",
    "..............................#####o#o#o#oooooo###oo###o#####o######.......................................................",
    "..............................######ooo#ooooooo###oo######o#o#o#o###.......................................................",
    "..............................#####o#o#ooooooo###oo####o###o#o#o####.......................................................",
    ".............................#####oooooooooooo###oo###oo##o#o#o#o###.......................................................",
    ".............................######o#o#oooooo####o###o#o#####o######.......................................................",
    ".............................####oo#ooooooooo########oo###o#o#o#o###.......................................................",
    ".............................####o#o#o#ooooooo#######o#o###o#o#o####.......................................................",
    "............................#####oooooooooooooo#####ooooo##########........................................................",
    "............................#####o#o#oooooooooooo##o#o#o#o########.........................................................",
    "............................####ooo#ooooooooooooooo#ooo#ooo######..........................................................",
    "...........................######o#o#ooooooooooooooo#o#o#o#o#####..........................................................",
    "...........................#####oooooooooooooooooooooooooooo####...........................................................",
    "...........................####o#o#o#ooooooooooooooo#o#o#o#o####...........................................................",
    "...........................#####ooo#ooooooooooooooo#ooo#ooo#####...........................................................",
    "..........................#####o#o#ooooooooooooooo#o#o#o#o######...........................................................",
    "..........................#####oooooooooooooooooooooooooooo#####...........................................................",
    "..........................#####o#o#ooooooooooooooo#o#o#o#o#####............................................................",
    "..........................####o#ooo#ooooooooooooooo#ooo#ooo####............................................................",
    ".........................######o#o#ooooooooooooooo#o#o#o#o#####............................................................",
    ".........................#####oooooooooooooooooooooooooooo#####............................................................",
    ".........................####o#o#o#ooooooooooooo#o#o#o#o#o#####............................................................",
    "........................#####oo#ooooooooooooooooooo#ooo#oo####.............................................................",
    "........................#####o#o#ooooooooooooooo#o#o#o#o#o####.............................................................",
    "........................####ooooooooooooooooooooooooooooo#####.............................................................",
    "........................#####o#o#ooooooooooooooo#o#o#o#o######.............................................................",
    ".......................#####ooo#ooooooooooooooo#ooo#ooo#o####..............................................................",
    ".......................######o#o#ooooooooooooooo#o#o#o#o#####..............................................................",
    ".......................####oooooooooooooooooooooooooooooo####..............................................................",
    ".......................####o#o#ooooooooooooooo#o#o#o#o#o#####..............................................................",
    "......................######ooo#ooooooooooooooo#ooo#ooo######..............................................................",
    "......................#####o#o#oo#####oooooooo#o#o#o#o#o####...............................................................",
    "......................#####ooooooooooo#########ooooooooo####...............................................................",
    "......................#####o#o#o#o#o#ooooooooo#######o######...............................................................",
    ".......................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...............................................................",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#####................................................................",
    "........................#######oooooooooooooooooooooo######................................................................",
    ".........................##########o#o#o#o#o#o#o#o########.................................................................",
    "..........................##############ooo#ooo##########..................................................................",
    "............................############################...................................................................",
    "..............................########################.....................................................................",
    "................................####################.......................................................................",
    "....................................##############........................................................................."
  ] };

  const blades = { x: 14, y: 17, rows: [
    ".....................oooooo............",
    "....................#ooo#ooo#o.........",
    "...................oooooooooooo........",
    "...................o#o#o#ooooo#o.......",
    "..................oooooooooooooo.......",
    "..................oo#ooo#ooo#oo........",
    "..................ooooooooooooo........",
    "..#o#.............#o#o#ooo#o#o.........",
    "..ooooo...........ooooooooooo..........",
    ".ooo#ooo..........oo#ooooooo...........",
    ".oooooooo.........ooooooooo............",
    ".ooooo#o#o........#ooooo#o.............",
    "ooooooooooo.......oooooooo.............",
    "#ooooooooooo#.....oooooo#..............",
    "oooooooooooooo.....ooooo...............",
    "#o#o#o#ooooo#o#o...o#o#o...............",
    "ooooooooooooooooooooooo................",
    "#ooo#ooo#ooooooo#ooo#oo................",
    ".oooooooooooooooooooooo..oooooooooo....",
    "..#o#o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#..",
    "....oooooooooo..oooooooooooooooooooooo.",
    "................#ooo#ooo#ooooooo#ooo#oo",
    "................ooooooooooooooooooooooo",
    "...............o#o#o...o#o#ooooo#o#o#o#",
    "...............ooooo.....oooooooooooooo",
    "..............oo#ooo#.....oo#ooooooo#oo",
    ".............oooooooo.......ooooooooooo",
    ".............o#ooooo#........o#o#ooooo.",
    "............ooooooooo.........oooooooo.",
    "...........o#ooooooo#..........o#ooo#o.",
    "..........ooooooooooo...........ooooo..",
    ".........o#o#ooo#o#o#.............#o...",
    "........ooooooooooooo..................",
    "........#ooooooo#ooo#..................",
    ".......oooooooooooooo..................",
    ".......o#ooooo#o#o#o...................",
    "........oooooooooooo...................",
    ".........ooo#ooo#oo....................",
    "............oooooo....................."
  ] };

  const grille = { x: 16, y: 13, rows: [
    ".................#.................",
    "................###................",
    ".........#......o##......#.........",
    "........###.....###.....###........",
    "........o##.....o##.....o##........",
    "........###.....###.....###........",
    "........o##.....o##.....o##........",
    ".#......###.....###.....###......#.",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###...#######...###.....###",
    "o##.....o##..####o####..o##.....o##",
    "###.....###.###o#o#o###.###.....###",
    "o##.....o####ooooooooo##o##.....o##",
    "###.....#####o#oo##ooo#####.....###",
    "o##.....o####ooo###ooo##o##.....o##",
    "###.....#####o#######o#####.....###",
    "o##.....o####ooo###ooo##o##.....o##",
    "###.....#####o#oo##ooo#####.....###",
    "o##.....o####ooooooooo##o##.....o##",
    "###.....###.###o#o#o###.###.....###",
    "o##.....o##..####o####..o##.....o##",
    "###.....###...#######...###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    "###.....###.....###.....###.....###",
    "o##.....o##.....o##.....o##.....o##",
    ".#......###.....###.....###......#.",
    "........o##.....o##.....o##........",
    "........###.....###.....###........",
    "........o##.....o##.....o##........",
    "........###.....###.....###........",
    ".........#......o##......#.........",
    "................###................",
    ".................#................."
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

  const { PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(dryer);
    rotate(blades,33,36,t<30?4*PI*t/30:0);
    paint(grille);
    return canvas;
  };
})();
return hairdryer_mono;
},
function(){
const comb_mono = (() => {
  // くし　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const comb = { x: -2, y: 26, rows: [
    "...............######################################################........................................................",
    "............################################################################..............................#####..............",
    "..........#######################################################################.....................###########............",
    "........##############################################################################............#################..........",
    ".......##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################################........",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################.......",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#######......",
    "....######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#######.....",
    "....#####o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#######....",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o######....",
    "...####o#o#o#ooooooooooooooooooooooooooo#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######...",
    "..######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    "..#####o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#####..",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####..",
    ".######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#######################################################################o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#############################################################################o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#################################################################################o#ooooooo#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#ooooooo#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#ooooooo#o#o#o#o#o####.",
    "##################################################################################o#o#o#o###############o#o#ooooo#o#o#o#####.",
    ".######################################################################################o#o#o#o###############o#o#o#o#o######.",
    ".###########################################################################################o#o#o#o#############o#o#o#o#####.",
    "..#############################################################################################o#o#o#o#o#########o#o#o#####..",
    "...###o+o+o#######o+o########+o+########o+o########+o+########o+o#######o+o+o#####################o#o#o#o#o#o###o#o#o######..",
    "...####++o####.###+++###..###o++###..###+o+###..###++o###..###+++###.####o++####.....################o#o#o#o#o#o#o#o######...",
    "...###o+o+o###.###o+o###..###+o+###..###o+o###..###+o+###..###o+o###.###o+o+o###.........#################o#o#o#o#o#######...",
    "...####o+o####.###+o+###..###o+o###..###+o+###..###o+o###..###+o+###.####o+o####.............##################o#o#######....",
    "...###o+o+o###.###o+o###..###+o+###..###o+o###..###+o+###..###o+o###.###o+o+o###................########################.....",
    "...####++o####..##+++###...##o++###...##+o+###...##++o###...##+++###.####o++####...................####################......",
    "...###o+o+o###..##o+o##....##+o+##....##o+o##....##+o+##....##o+o##..###o+o+o###.......................###############.......",
    "....###o+o####..##+o+##....##o+o##....##+o+##....##o+o##....##+o+##...###o+o####...........................#########.........",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###++o###...##+++##....##o++##....##+o+##....##++o##....##+++##...###o++###..............................................",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###o+o###...##+o+##....##o+o##....##+o+##....##o+o##....##+o+##...###o+o###..............................................",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###++o###...##+++##....##o++##....##+o+##....##++o##....##+++##...###o++###..............................................",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###o+o###...##+o+##....##o+o##....##+o+##....##o+o##....##+o+##...###o+o###..............................................",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###++o###...##+++##....##o++##....##+o+##....##++o##....##+++##...###o++###..............................................",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###o+o###...##+o+##....##o+o##....##+o+##....##o+o##....##+o+##...###o+o###..............................................",
    "....##o+o+o##...##o+o##....##+o+##....##o+o##....##+o+##....##o+o##...##o+o+o##..............................................",
    "....###++o###...##+++##....##o++##....##+o+##....##++o##....##+++##...###o++###..............................................",
    "....##o+o+o##...##o+###....###o###....##o+###....###o###....##o+###...##o+o+o##..............................................",
    "....###o+o###...###o###....#######....#######....#######....###o###...###o+o###..............................................",
    "....##o+o+o##...#######....###o###....#######....###o###....#######...##o+o+o##..............................................",
    "....###++o###...#######....#######....#######....#######....#######...###o++###..............................................",
    "....##o#o####....#####......#####......#####......#####......#####....##o#o####..............................................",
    "....###o#####.....###........###........###........###........###.....#####o###..............................................",
    "....####o####.........................................................####o####..............................................",
    ".....#######...........................................................#######...............................................",
    "......#####.............................................................#####................................................",
    ".......###...............................................................###................................................."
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const slope=Math.tan(.105*sin(t*PI/24));
    paint(comb,0,0,(x,y,c)=>{
      const dy=R((x-77)*slope);
      const shine=t>=4&&t<28&&abs(x+y/2-19-4.2*(t-3))<5.5;
      dot(x,y+dy,c==='+'&&shine?'o':c);
    });
    return canvas;
  };
})();
return comb_mono;
},
function(){
const toilet_mono = (() => {
  // トイレ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bowl = { x: 5, y: 5, rows: [
    "....###########################################..................................................................",
    "..###############################################................................................................",
    ".#################################################...............................................................",
    ".#################################################...............................................................",
    "#####ooooooooooooooooooooooooooooooooooooooooo#####..............................................................",
    "####ooooooooooooooooooooooooooooooooooooooooooo####..............................................................",
    "####ooooooooooooooooooooooooooooooooooooooooooo####..............................................................",
    "####ooooooooooooooooooooooooooooooooooooooooooo####..............................................................",
    "####ooooooooooooooooooooooooooooooooooooooooooo####..............................................................",
    "####ooooooooooooooooooooooooooooooooooooooooooo####..............................................................",
    "#####oooooooooooooooooooooooooooooooooooooooooo####..............................................................",
    ".#################################################...............................................................",
    ".#################################################...............................................................",
    "..###############################################................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#o#o#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#o#o#####.................................................................",
    "..####ooooooo##############ooooooooooooooooo####.................................................................",
    "..####o#oooo################ooooooooo#o#ooo#####.................................................................",
    "..####oooooo##oooooooooooo##oooooooooooooooo####.................................................................",
    "..####o#oooo##o#o#o#o#o#o###ooooooooo#o#ooo#####.................................................................",
    "..####oooooo##oooooooooooo##oooooooooooooooo####.................................................................",
    "..####o#oooo################ooooooooo#o#ooo#####.................................................................",
    "..####ooooooo##############ooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####.................................................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####.................................................................",
    "..####oooooooooooooooooooooooooooooooooooooo####................###############..................................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#####........###############################..........................",
    "..####oooooooooooooooooooooooooooooooooooooo####...#########################################.....................",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo####################################################..................",
    "..####oooooooooooooooooooooooooooooooooooooo####################ooooooooooooooo###################...............",
    "..####o#ooooooooooooooooooooooooooooo#o#ooo#############ooooooooooooooooooooooooooooooo##############............",
    "..####oooooooooooooooooooooooooooooooooooo#########ooooooooooooooooooooooooooooooooooooooooo###########..........",
    "..####o#ooooooooooooooooooooooooooooo#o#########ooooooooooooooooooooooooooooooooooooooooooooooo#########.........",
    "..####ooooooooooooooooooooooooooooooooo######ooooooooooooooooooo###############ooooooooooooooooooo########.......",
    "..####o#ooooooooooooooooooooooooooooo######oooooooooooooo#############################oooooooooooooo#######......",
    "..####oooooooooooooooooooooooooooooo#####ooooooooooo#############o#o#o#o#o#o#o#############ooooooooooo######.....",
    "..####o#ooooooooooooooooooooooooooo####oooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooooooooo#####....",
    "..####oooooooooooooooooooooooooooo####ooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooo#####...",
    "..####o#ooooooooooooooooooooooooo####oooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooo#####..",
    "..####oooooooooooooooooooooooooo####oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo#####.",
    "..####o#o#ooooooooooooooooooooo####oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo####.",
    "..####ooooooooooooooooooooooooo####ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo####",
    "..####oooooooooooooooooooooooo####ooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo####",
    "...#####o#o#o#o#o#o#o#o#o#o#o#####ooooooo###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###ooooooo####",
    "...#####oooooooooooooooooooooo#####ooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o###ooooooo#####",
    "....###############################oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo#####",
    ".....###############################oooooooo###o#ooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo######",
    "......###############################oooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooo#######",
    "........#######ooo#ooo#ooo#ooo###o####ooooooooo######ooooooooooooooooooooooooooooooooooooooo####ooooooooo########",
    "..........####o#o#o#o#o#o#o#o#####o####oo#ooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo#oo####o####",
    "...........###oo#ooo#ooo#ooo#o###ooo#####ooooooooooo#############o#o#o#ooo#o#o#############ooooooooooo#####oo####",
    "...........#####o#o#o#o#oooooo####o#o######oo#ooooooooooo#############################ooooooooooo#oo######o######",
    "...........####ooo#ooo#ooooooo####ooooo######ooooooooooooooooooo###############ooooooooooooooooooo######oooo#####",
    "............####o#o#o#o#o#oooo####o#o#o#########ooo#o#ooooooooooooooooooooooooooooooooooo#o#ooo########oo#o######",
    "............#####ooo#ooo#oooooo###oooooooo#########ooooooooooooooooooooooooooooooooooooooooo#########ooooooo#####",
    ".............###o#o#o#o#o#ooooo###o#o#o#ooooo###########ooooo#o#o#o#o#o#o#o#o#o#o#ooooo###########ooooo#o#o#####.",
    ".............####o#ooo#ooo#oooo####ooooooooooooo################ooooooooooooooo################oooooooooooo#####.",
    ".............#####o#o#o#o#o#ooo#####o#o#o#ooooooooo#########################################ooooooooooo#o#o#####.",
    "..............###ooo#ooo#ooooooo###ooooooooooooooooooooo###############################oooooooooooooooooooo####..",
    "..............####o#o#o#o#o#oooo####o#o#o#o#oooooooooooooooooooo###############oooooooooooooooooooooo#o#o######..",
    "...............####ooo#ooo#ooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "...............#####o#o#o#o#ooooo#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####...",
    "...............####o#ooo#oooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "................####o#o#o#o#oooooo####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######....",
    "................####oo#ooo#ooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "................####o#o#o#o#ooooooo#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####.....",
    ".................####ooo#ooo#ooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".................###o#o#o#o#oooooooo######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o######......",
    ".................####o#ooo#oooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.......",
    ".................#####o#o#o#oooooooooo######o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o######........",
    ".................####ooo#ooo#oooooooooo#####oooooooo#o#ooooooooooooooooooooooooooooooooooo#o#ooooo######.........",
    "..................####o#o#o#oooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..................###o#ooo#ooooooooooooooo######oooooooo#o#ooooooooooooooooooooooooo#o#oooooooo#######...........",
    "..................####o#o#o#ooooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............",
    "..................###ooo#ooooooooooooooooooo########oooooooooooo#o#o#o#o#o#o#o#oooooooooooo#########.............",
    "..................####o#o#o#oooooooooooooooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    ".................####o#ooo#ooooooooooooooooooooo###########ooooooooooooooooooooooooo############.................",
    ".................#####o#o#o#oooooooooooooooooooooo################o#o#o#o#o#o#################...................",
    ".................####ooo#oooooooooooooooooooooooooooo#######################################.....................",
    ".................###o#o#o#oooooooooooooooooooooooooooooo##################################.......................",
    ".................###oo#ooo#ooooooooooooooooooooooooooooooooooo#########################..........................",
    "................####o#o#o#ooooooooooooooooooooooooooooooooooooo#o#################...............................",
    "................###o#ooo#ooooooooooooooooooooooooooooooooooooooo#o###............................................",
    "...............#####o#o#o#ooooooooooooooooooooooooooooooooooooo#o#####...........................................",
    "...............####ooo#ooooooooooooooooooooooooooooooooooooooooooo####...........................................",
    "..............####o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o####..........................................",
    "..............####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..........................................",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................................",
    ".............###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.........................................",
    ".............#####o#o#o#########################################o#o#####.........................................",
    "..............###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.........................................",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................................",
    "...............####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...........................................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............................................",
    "................####################################################.............................................",
    ".................##################################################..............................................",
    "..................################################################...............................................",
    "...................##############################################................................................"
  ] };

  const lid = { x: 35, y: 42, rows: [
    "..................................###############..................................",
    "..........................###############################..........................",
    ".....................#########################################.....................",
    "..................######################o########################..................",
    "...............###########ooooooooooooooooooooooooooooo#############...............",
    "............#########ooooooooooooooooooooooooooooooooooooooo###########............",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooo#########..........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........",
    ".......####oooooooooooooooo#ooooooooooooooooooooooooooo#oooooooooooooo######.......",
    "......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".....###ooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooo#o#ooooooo#####.....",
    "....##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####...",
    "....#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".....#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.....",
    "......#######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######......",
    ".......#########o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#########.......",
    ".........#########oooooo#ooooooooooooooooooooooooooooooooooo#oooo#########.........",
    "..........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..........",
    "............##############oooooo#o#o#o#o#o#o#o#o#o#oooooo##############............",
    "...............###################o#o#o#o#o#o#o#o###################...............",
    "..................###############################################..................",
    ".....................#########################################.....................",
    "..........................###############################..........................",
    "..................................###############.................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 21, 1, 1);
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
    const open=pulse(frame%72,7,25,37,59);
    paint(bowl);
    rotate(lid,47,63,-1.35*open);
    return canvas;
  };
})();
return toilet_mono;
},
function(){
const tissuebox_mono = (() => {
  // ティッシュ箱　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const carton = { x: -1, y: 36, rows: [
    "..........................############################################################################################....",
    "........................################################################################################################..",
    ".......................##################################################################################################.",
    "......................###################################################################################################.",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "..................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    ".................######oooooooooooooooooooooooooooooo#################oooooooooooooooooooooooooooooooooooooooooooo########",
    "................######o#o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "...............######ooooooooooooooo###################################################ooooooooooooooooooooooooo###o######",
    "..............######ooo#ooo#ooo#############################################################ooo#ooo#ooo#ooo#ooo###o#o#####",
    "............######ooooooooooo#################################################################ooooooooooooooo###oooo######",
    "...........#######o#o#o#o#o#####################################################################o#o#o#o#o#o#####o#o#o#####",
    "..........######oooooooooo#######################################################################oooooooooo##o#o#o#o######",
    ".........#######ooo#ooo#oo#######################################################################oo#ooo#oo##o#o#o#o#o#####",
    "........######ooooooooooooo#####################################################################ooooooooo##ooo#o#ooo######",
    ".......#######o#o#o#o#o#o#oo###################################################################oo#o#o#o###o#o###o#o#o#####",
    ".....######oooooooooooooooooo#################################################################oooooooo###o#o#o#o#o#o######",
    "....######o#ooo#ooo#ooo#ooo#oooo############################################################ooo#ooo#o###o#o#o#o#o#o#o#####",
    "...######ooooooooooooooooooooooooooo###################################################ooooooooooooo###o#o#o#o#o#ooo######",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#########################################ooooooo#o#o#o#o#o###o#o###o###o#o#o#####",
    ".######oooooooooooooooooooooooooooooooooooooooooooooo#################oooooooooooooooooooooooooooo##oo#o#o#o#o#o#o#o######",
    ".#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#####",
    "##################################################################################################oo#o#o#o#o#o#o#ooo######",
    "####################################################################################################o###o###o###o#o#o#####",
    "#################################################################################################o#o#o#o#o#o#o#o#o#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#ooo######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#####",
    "#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#ooo######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#####",
    "#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#ooo######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#####",
    "#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#ooo######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#####",
    "#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#ooo######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#####",
    "#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#ooo######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#####",
    "#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "######oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o###o#o#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o########.",
    "#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o###o#o#o#######.",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#######..",
    "######oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o###o#o#o#######...",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#########....",
    "#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#######.....",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#######......",
    "######oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#######.......",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########........",
    "#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o######..........",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o######...........",
    "######o######################################################################################o###o#o#o########............",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########.............",
    "#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o########..............",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o########...............",
    "######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#######.................",
    "################################################################################################o#######..................",
    "#######################################################################################################...................",
    ".#####################################################################################################....................",
    ".####################################################################################################.....................",
    "..##################################################################################################......................",
    "....##############################################################################################........................"
  ] };

  const paper = { x: 18, y: 6, rows: [
    "..........................................................#####.................",
    "........................................................#########...............",
    "...........................#########.................##############.............",
    "........................##############.............##################...........",
    "......................##################........#########oooooo########.........",
    "....................#########ooooo#####################ooooooooooo#######.......",
    "...................#######oooooooooo################oooooooooooooooo########....",
    ".................#######oooooooooooooo############oooooooooooooooooooo#######...",
    "...............#######oooooooooooooooooooo###ooooooooooooooooooooooooooo######..",
    "............########oooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".........#########oooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo####",
    "...#############ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooo####",
    "..############oooooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###.",
    ".##########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "######oooooooooooooooooooooooo#ooooooooooooooooooooooooo#ooooooooo#o#o#o#oo###..",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#ooo#oo####..",
    ".####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####..",
    "..####ooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...####o#o#o#o#o#o###ooooooooo#o#ooooooooooooooooooooo#ooooooooo#o#o#o#oo####...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo###....",
    "....###o#o#o#o#o#o#ooooooooooooo#ooooooooooooooooooooo#ooooooooo#o#o#o#o####....",
    ".....###ooooooooooooo#ooooooooooooooooooooooooooooooo#oooooooooooooooooo###.....",
    "......###o#o#o#o#o#o#o#ooooooooo#o#o#ooooooooooooooooooooooooo#o#o#o#oo####.....",
    "......###oooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo###......",
    ".......##o#o#o#o#o#o#ooooooooooo#ooo#ooooooooooooooo#ooooooooo#o#o#o#o####......",
    ".......###ooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo###.......",
    "........###o#o#o#o#o#o#o#ooooooooo#o#o#ooooooooooooooooooooooo#o#o#oo####.......",
    ".........##oooooooooooooo#ooooooooooooooooooooooooo#ooooooooooo#ooo#o###........",
    "..........#o#o#o#o#o#o#ooo#ooooooooo#o#ooooooooooo#ooooooooo#o#o#o#o####........",
    "..........##ooooooooooooooooooooooooooo#oooooooooooooooooooooooooooo###.........",
    "...........##o#o#o#o#o#o#ooooooooooo#o#ooooooooooo#ooooooooo#o#o#oo####.........",
    "...........##oooooooooooooooooooooooooo#ooooooooooooooooooo#ooo#ooo###..........",
    "............#o#o#o#o#o#o#ooooooooooo#ooo#ooooooooooooooooo#o#o#o#o####..........",
    "............##oooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "............###o#o#o#o#o#o#ooooooooo#o#o#ooooooooooooooooo#o#o#o#o###...........",
    "............###oooooooooooooooooooooooooo#ooooooooooooooooo#ooo#o####...........",
    ".............##o#o#o#o#o#o#ooooooooooooo#ooooooooooooooooo#o#o#o#####...........",
    ".............###ooooooooooooooooooooooooooooooooooooooooooooooooo###............",
    ".............####o#o#o#o#o#o#ooooooooo#o#o#ooooooooooooo#o#o#o#o####............",
    "..............###oooooooooooooooooooooooooo#ooooooooooooooo#ooo#####............",
    "..............###o#o#o#o#o#o#ooooooooooo#ooooooooooooooo#o#o#o#o####............",
    "..............####ooooooooooooooooooooooooo#oooooooooooooooooooo####............",
    "...............####o#o#o#o#o#o#ooooooooo#o#o#ooooooooo#o#o#o#o#o###.............",
    "...............###ooooooooooooooooooooooooooooooooooooo#ooo#ooo####.............",
    "...............####o#o#o#o#o#o#ooooooooo#ooooooooooooo#o#o#o#o#o###.............",
    "...............####oooooo#ooo#ooooooooooooooooooooooo#ooo#oooooo####............",
    "................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "................###ooooooooooooooooooooooooooooooooooooooooooooo####............",
    ".................############oooooooooooooooooooooooooo############.............",
    "..................################################################..............",
    "...................##############################################...............",
    ".......................######################################...................",
    "..........................................#....................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 21, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56, a=t*PI/28, sink=R(6.5*pulse(t,12,21,24,42));
    paint(carton);
    paint(paper,0,0,(x,y,c)=>{
      const amount=max(0,51-y)/43;
      dot(x+R(6*amount*sin(a*2-.046*(y-9))),y+R(sink*amount),c);
    });
    return canvas;
  };
})();
return tissuebox_mono;
},
function(){
const pillow_mono = (() => {
  // 枕　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cushion = { x: -1, y: 9, rows: [
    "....................................................................................................................##.....",
    "..................................................................................................................######...",
    "................................................................................................................#########..",
    ".............................................................................................................############..",
    "...........................................................................................................###############.",
    ".........................................................................................................###########o#####.",
    "......................................................................................................###########oooo#####.",
    "....########........................................................................................############o#o#o#####.",
    "..#############........................................##############.........................##############oo#ooo#oo####..",
    ".#################.......................#################################################################o#o#o#o#o#o####..",
    ".####################.............######################################################################oooooooooooo#####..",
    "####o#o##################....#########################################################################o#o#o#o#o#o#o######..",
    "#####o#ooo#oo######################################################################################ooo#ooooooooooo#o#####..",
    ".#####o#o#o#o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####...",
    ".#####ooooooooooooo###################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo####...",
    "..####o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#####...",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo######...",
    "...#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#ooo#o#o#####...",
    "...####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o####....",
    "....####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#ooo#####....",
    "....######o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o######....",
    ".....####oooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#####....",
    ".....#####o#o#oo######ooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#ooo#o#o#####.....",
    ".....######o#oooooooo###oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo####.....",
    "......####o#o#o#ooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo#o#o#o#####.....",
    "......#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#####....",
    ".......#####o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#o#o######....",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#ooo#####....",
    ".......#####o#o##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooo##o#o#o####....",
    ".......####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo##oooooo#####...",
    "......######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooo#o#o#o#o#####...",
    "......#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#ooo#o####...",
    "......####o#o#o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo#o#o#####...",
    "......####oooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooo#####..",
    ".....#####o#o#oooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#o#o#o######..",
    ".....######ooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#ooo#o#####..",
    ".....#####o#ooo#ooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "....######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####..",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    "....######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "....####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.",
    "...#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    "...#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "...#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.",
    "...####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    "...#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.",
    "..#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    "..######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####..",
    "..#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####..",
    "..######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o######..",
    "..#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####..",
    "..######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####...",
    "..#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######...",
    "..######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#####...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o####....",
    "...#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####....",
    "...#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o######....",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "....######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o######....",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooo#ooo#ooo#ooo####.....",
    ".....#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#ooo#o#o#o#o#o#o#o#####.....",
    ".....#####oooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo####.....",
    "......####o#o#o#o#ooo#ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooo#o#o#o#####.....",
    "......#####ooo#oooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#oo#####.....",
    "......####o#o#o#o#o#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.....",
    ".....#####oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######oooooooooooooo#####....",
    ".....#####o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#####ooo##############oo#o#o######....",
    ".....####o#ooo#ooo#ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooo########oo##################oo#ooo######...",
    ".....#####o#o#o#o#o#o#o#######o#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo##########ooo######o#o#o##########o##o#o#####...",
    "....#####ooooooo#oooooooo##########oooooooooooooooooooooooooooooooooooo############ooooooooooooooooooooooo####o##ooo####...",
    "....######o#o#o###o#ooo#o#o############oo#ooo#ooo#ooo#ooo#ooo#ooo###############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######..",
    "....####oo#ooo#ooo#ooo#ooo#ooo##################ooooooooo###################oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "....####o#o#o#o#o#ooo#o#o#o#ooooo#######################################ooooo#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#####.",
    "....####oooo#oooooooooooooooooooooooooo##########################ooooooooooooooooooooooooooo###############ooooooooooo####.",
    "...#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#########################o#o#o######",
    "...#####oo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######################################",
    "...#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.#######################.",
    "...####oooooooo############ooooooooooooooooooooooooooooooooooooooooooooooo####################...........#################.",
    "..######o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################..................############..",
    "..#####ooo#o###########################ooo#ooo#ooo#ooo#ooo############################............................#####....",
    "..####o#o#o#######.....###########################################################.........................................",
    "..####oooo#######........####################################################..............................................",
    ".#####o#########.............##########################################....................................................",
    ".#############....................##############################...........................................................",
    ".############..................................#...........................................................................",
    "..#########................................................................................................................",
    "..########.................................................................................................................",
    "...######..................................................................................................................",
    ".....##...................................................................................................................."
  ] };

  const fold = { x: 30, y: 46, rows: [
    "..............................................................o",
    ".............................................................o.",
    "............................................................#..",
    "...........................................................oo..",
    ".........................................................ooo...",
    "o.......................................................ooo....",
    ".o#...................................................#o#o.....",
    "..ooo...............................................ooo#o......",
    "....#o............................................oo#o#o.......",
    ".....oooo.......................................ooooooo........",
    "......#o#o#...................................#o#o#o#..........",
    ".......oooo#oo.............................oooo#oooo...........",
    ".........ooo#o#o#.......................#o#o#ooo#oo............",
    "...........oooooo#oooo.............oooooo#ooooooo..............",
    ".............o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#................",
    "...............oooooooooooooooooooooooooooooo..................",
    ".................ooo#ooo#ooo#ooo#ooo#ooo#o.....................",
    ".....................ooooooooooooooooo........................."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const press=pulse(frame%54,5,15,20,36), step=R(3*press);
    paint(cushion,0,0,(x,y,c)=>{
      const center=max(0,1-((x-59)/52)**2);
      const down=R(step*3*center*max(0,1-(y-24)/76));
      dot(x,y+down,c);
    });
    if(press>.26)stretch(fold,60,58,press,.65+.35*press,0,R(4*press));
    return canvas;
  };
})();
return pillow_mono;
},
function(){
const hanger_mono = (() => {
  // ハンガー　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hook = { x: 35, y: 1, rows: [
    "...................#############....................",
    "................###################.................",
    "..............########################..............",
    "............########o#o#o#o#o#o#########............",
    "..........#######o#ooo#ooo#ooo#ooo#######...........",
    ".........#######o#o#o#o#o#o#o#o#o#o#o######.........",
    "........#####oooooooooooooooooooooooooo#####........",
    ".......#####o#o#o#ooooooooooo#o#o#o#o#o######.......",
    "......#####ooo#ooooooooooooooooooo#ooo#ooo####......",
    ".....#####o#ooooooooooooooooooooo#o#o#o#o#o####.....",
    "....####oooooooooooooooooooooooooooooooooooo####....",
    "...#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...####ooooooo#ooo#o############oo#ooo#ooo#oo####...",
    "..####ooooo#o#o#o#################o#o#o#o#o#o####...",
    "..###ooooooooooo####################oooooooooo####..",
    "..####ooo#o#o#o#####...........#######o#o#o#o#o###..",
    ".###oooooo#ooo####...............######ooo#ooo####..",
    ".###ooooo#o#o####..................#####o###o#o####.",
    ".###ooooooooo###....................###oooo#oooo###.",
    "####ooo#o#o#o###....................####o#o#o#o####.",
    "###ooooooo#o###......................###oo##oo#oo###",
    "####ooo#o#o####......................###o#o#o#o#o###",
    "###ooooooooo###......................###ooooooooo###",
    "####ooo#o#o####......................###o#ooooo#o###",
    "###ooooooo#o###......................###ooooooooo###",
    "####ooo#o#o####.......................####ooooo####.",
    "###ooooooooo####......................###ooooooo###.",
    ".###ooooo#o#o####.....................####o#o#o####.",
    ".###oooooo#oo#####.....................#####o#####..",
    ".###o#ooo#o#o######.....................#########...",
    "..###ooooooooooo#####....................#######....",
    "..####ooooo#o#o#o######.....................#.......",
    "..#####ooooooo#ooo#######...........................",
    "...#####ooooo#o#o#o########.........................",
    "....####oooooooooooooo######........................",
    ".....#####ooooo#o#o#o#o######.......................",
    "......#####ooooooo#ooo#ooo####......................",
    ".......#####ooooooo#o#o#o#o####.....................",
    "........####oooooooooooooooo###.....................",
    ".........#####o#ooooo#o#o#o#####....................",
    "..........######oooooooooo#oo###....................",
    "...........#######ooooooo#o#o###....................",
    ".............######ooooooooooo###...................",
    "...............######oooo#o#o####...................",
    ".................####ooooo#ooo###...................",
    "..................###oooo#o#o####...................",
    "..................###ooooooooo###...................",
    "..................###oooo#o#o####...................",
    "..................###ooooo#ooo###...................",
    "..................####o#o#o#o####...................",
    "..................###ooooooooo###...................",
    "..................####o#o#o#o####...................",
    "..................###o#ooo#ooo###...................",
    "..................####o#o#o#o####...................",
    "...................###ooooooo###....................",
    "...................###o#o#o#o###....................",
    "...................####ooo#o####....................",
    "....................###########.....................",
    ".....................#########......................",
    "......................#######.......................",
    ".........................#.........................."
  ] };

  const wood = { x: -1, y: 44, rows: [
    "........................................................##########.........................................................",
    ".....................................................#################.....................................................",
    "..................................................######################...................................................",
    "................................................##########################.................................................",
    "...............................................###########o#o#o############................................................",
    "..............................................#########o#o#o#o#o#o#o#########..............................................",
    "............................................########o#o#o#o#o#o#o#o#o#########.............................................",
    "...........................................#######oo#ooo#ooooooooooo#ooo########...........................................",
    "..........................................########o#o#o#ooooooo#o#o#o#o#o########..........................................",
    ".........................................######o#o#ooooooooooooooooooooo#o########.........................................",
    ".......................................#######o#o#o#ooooooooooo#ooo#ooo#o#o########........................................",
    "......................................#######ooo#ooooooooooooooooooooooooooo#o######.......................................",
    ".....................................#######o#o#ooooooo#o#o#o#o#o#o#o#ooo#o#o#o#######.....................................",
    "....................................#######o#o#ooooooooooooooooooooooooooooooo#o#######....................................",
    "..................................########o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######...................................",
    ".................................########ooo#ooooooo#############ooooooooooooooo#oo######..................................",
    "...............................#######o#o#ooooo#o#o###o#######o###o#o#o#o#ooo#o#o#o########................................",
    "..............................#######o#o#ooooooooooo#############ooooooooooooooooo#o########...............................",
    ".............................#######o#o#ooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooooooo#o#o#######.............................",
    "............................######oo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######............................",
    "..........................########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######...........................",
    ".........................########o#o#ooooooooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#######..........................",
    "........................######o#o#o#ooooooo#ooo#ooo#o#o#o#########o#o#o#ooo#ooo#ooooooo#o#o#######.........................",
    ".......................######ooo#ooooooooooooooo#ooo#o####oo#ooo#####ooo#ooooooooooooooooooo########.......................",
    ".....................#######o#o#ooooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#o#o########......................",
    "....................#######o#o#ooooooooooooooo#o#o###o#o#o#o#o#o#o#o#o#####o#o#ooooooooooooo#o#o#######....................",
    "..................########o#o#ooooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#o#o#o#######...................",
    ".................########ooo#ooooooooooooooo#o###ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooooooooooooooo#o#######..................",
    "................########o#o#ooooo#o#o#o#o#o#####o#o#o#o###############o#o#o#o###o#o#o#o#o#ooo#o#o#o#######.................",
    "...............######o#o#o#ooooooooooooo#o###o#o#o#o#####################o#o#o###o#o#o#ooooooooo#o#o#######................",
    ".............#######o#o#ooooooo#ooo#ooo#o###o#o#o#########################o#o#o#o###o#o#ooo#ooooo#o#o########..............",
    "............#######o#ooooooooooooooooooo##oo#oo##############################ooo#o###ooo#ooooooooooo#oo#######.............",
    "...........#######o#o#ooooo#o#o#o#o#o###o#o#o############..........###########o#o#o###o#o#o#o#o#ooo#o#o#o#######...........",
    ".........########o#o#ooooooooooooooo###o#o#o#########.................###########o#o###o#o#o#ooooooooo#o#o#######..........",
    "........########o#o#ooooooo#ooo#o#o###o#o##########......................#########o#o#o###o#o#o#ooooooo#o#o#######.........",
    ".......######ooo#ooooooooooooooo#o###ooo#########..........................########o#ooo##oo#ooooooooooo#ooo#######........",
    "......######o#o#o#ooooo#o#o#o#o#o###o#o########..............................#########o#o###o#o#o#o#ooo#o#o#o#######.......",
    "......#####o#o#ooooooooooooo#o###o#o#########..................................########o#o###o#o#ooooooooo#o#o#######......",
    ".....#####o#o#o#ooooooo#ooo#o###o#o########.....................................########o#o#o###o#o#ooo#ooo#o#o#######.....",
    "....#####ooo#ooooooooooooooo##oo#o########........................................#######ooo#o###ooo#ooooooo#ooo######.....",
    "....####o#o#ooooo#o#o#o#o#o###o#o#######...........................................#######o#o#o###o#o#o#o#o#o#o#o######....",
    "...######o#ooooooooooo#o#o###o#o#######.............................................#########o#o###o#o#ooooo#o#o#o######...",
    "...#####o#ooooo#ooo#o#o#o###o########.................................................########o#o###o#o#ooo#o#o#o#o#####...",
    "..#####o#ooooooooooo#ooo##oo########...................................................#######oo#oo##ooo#ooooooo#ooo#####..",
    "..####o#o#o#o#o#o#o#o###o#o########.....................................................########o#o###o#o#o#o#o#o#o######..",
    "..#####o#ooooooo#o#o###o#o#######.........................................................#######o#o###o#o#ooo#o#o#o#####..",
    ".#####o#ooo#ooo#o#o###o#o#######...........................................................#######o#o#o#o#o#ooo#o#o#o#####.",
    ".####ooooooo#ooo#oo##ooo######...............................................................######o#ooo#ooo#ooo#ooo#o####.",
    ".#####o#o#o#o#o#o###o########.................................................................######o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#o#o#o###o#o######...................................................................######o#o#o#o#o#o#ooo#o#####",
    "######o#o#o#o#o#o#o#o#################################################################################o#o#o#o#o#ooooo######",
    "#####ooo#ooo#ooo#ooo##################################################################################oo#ooo#ooooooo#o#####",
    "######o#o#o#o#o#o#o###################################################################################o#o#o#o#o#ooo#o######",
    "#####o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#ooo#o#o#####",
    "######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo#o#o######",
    ".####ooo#ooo#ooo#oo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo#ooo#ooo#o####.",
    ".#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####.",
    ".######o#o#o#o#o#o#######################################################################################o#o#o#o#o#o######.",
    "..######o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o######..",
    "..#####o#ooo#ooo##########################################################################################oo#ooo#ooo#####..",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    ".....###############...................................................................................###############.....",
    ".......############.....................................................................................#############......",
    "............#####.........................................................................................#########........"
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
    const step=R(3*sin((frame%60)*PI/30));
    paint(hook);
    rotate(wood,60,51,step*.035);
    return canvas;
  };
})();
return hanger_mono;
},
function(){
const tshirt_mono = (() => {
  // Tシャツ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tee = { x: -2, y: 0, rows: [
    "..............................................................#..............................................................",
    "...........................................####........###############........####...........................................",
    ".........................................##########.#####################.##########.........................................",
    ".......................................#######################o#######################.......................................",
    ".....................................####################o###o###o###o##################.....................................",
    "..................................##################o#o#o#o#o###o#o#o#o#o##################..................................",
    "................................###########o#o#####o###################o#######o#o###########................................",
    "..............................##########o#ooo#####o#o###################o#o####oo#ooo##########..............................",
    "............................###########o#o#o#####o###########################o###o#o#o###########............................",
    "..........................##########o#o#o#oo##o#o###########################o#o###o#o#o#o##########..........................",
    "........................###########o#o#o#o#####o###################################o#o#o#o###########........................",
    ".....................##########oo#ooo#ooooo###o###############################o###ooo#ooo#ooo###########.....................",
    "...................##########o#o#o#o#o#ooo###o###############################o#####ooo#o#o#o#o#o##########...................",
    "..................##########o#o#o#ooooooooo###o###############################oo##ooooooo#o#o#o#o##########..................",
    ".................########o#o#o#o#ooo#ooo#o####oo##############################oo###o#ooo#ooo#o#o#o#o########.................",
    "................#######oo#ooo#ooooooooooooo###oo##############################o###ooooooooooooooo#ooo########................",
    "................#####o#o#o#o#o#ooo#ooo#o#o###o#o#############################o#####o#o#ooo#ooo#o#o#o#o#o#####................",
    "...............#####o#o#o#ooooooooooooooooo###o#o###########################o#o###ooooooooooooooooooo#o#o#####...............",
    "...............####o#o#o#ooo#ooo#o#o#o#o#o#####ooo#########################oo######o#o#o#o#o#ooo#ooo#o#o#o####...............",
    "..............#####oo#oooooooooooooooooooooo##o#ooo#o###################o#o#o#o##oooooooooooooooooooooooo######..............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo##################ooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".............#####o#o#o#oooooooooooooooooooooo####o#ooo#o#o#o###o#o#o#ooo#o####oooooooooooooooooooooooo#o#o#####.............",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##oooo#o###o###ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "............####o#ooo#ooooooo###oooooooooooooooo####o#o#o#ooooooooo#o#o#o####oooooooooooooooo###ooooooooo#ooo####............",
    "...........######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######o###o###o###o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######...........",
    "..........######o#o#o#oooooo####oooooooooooooooooooo##########o##########ooooooooooooooooooooo###oooooooo#o#o######..........",
    "..........#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####..........",
    ".........#####ooo#ooo#ooooo###oooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo###ooooooooooo#o#####.........",
    ".........####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####.........",
    "........######o#o#o#ooooooo###o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###ooooooooo#o#o######........",
    ".......######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o######.......",
    ".......#####o#ooo#ooooooo#oo###oo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####ooooooooooo#ooo#####.......",
    "......#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#ooo#o#o#####o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooooo#o#o#o####......",
    ".....######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o######.....",
    "....######ooo#ooo#ooo#ooo#oo###oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#o#ooo#ooo#ooo#oo#####....",
    "....#####o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o#o#o#o#o#o#o#o#####....",
    "...#####ooo#o#o#o#o#o#o#o#o#o###o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#####...",
    "...####o##oo#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#oo##o####...",
    "..#########oo#ooo#ooo#ooo#o#o###o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#ooo#ooo#oooo#########..",
    ".############ooo#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#ooo############.",
    ".#####o#######ooo#o#o#o#o#o#o###o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#######o#####.",
    "#####o#o#######ooo#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#ooo#######o#o#####",
    "####o#ooo########oooo#ooo#o#o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#oo########o#oo#####",
    ".######o#o#########o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#########o#o######.",
    ".#######o#o#########ooo#o#o#o#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo########oo#o#######.",
    "..#########o#o#######ooo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo#######o#o#########..",
    "...########oo#o########oo#ooo#####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####oo#o#oo########ooo#########...",
    ".....########o#o########oo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#oo########o#o########.....",
    ".......#########oo#######oo#o###o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo########o#########.......",
    "........#########o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#######o#o#########........",
    "..........########ooo#######o##oo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#######o#o########..........",
    "............#########o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###########o#########............",
    ".............#########o#########o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#########.............",
    "...............########o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#o########...............",
    ".................#########o####oo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#####oo########.................",
    "..................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###############..................",
    "....................############o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############....................",
    "......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########......................",
    ".......................########oo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#########.......................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o########.........................",
    "..........................######o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o####...........................",
    "..........................#####oo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#####...........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####...........................",
    "..........................######o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o####...........................",
    "..........................####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#####...........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####...........................",
    "..........................####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#####..........................",
    "..........................####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######..........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#####..........................",
    "..........................####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#####..........................",
    "..........................####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######..........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#####..........................",
    "..........................####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#####..........................",
    ".........................#####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####..........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####..........................",
    ".........................#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#####..........................",
    ".........................#####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####..........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####..........................",
    ".........................#####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#####..........................",
    ".........................#####ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####.........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######.........................",
    ".........................#####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o######.........................",
    ".........................#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o######.........................",
    ".........................#####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########.........................",
    ".........................#####ooooooooooooooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo####.........................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o###########o####.........................",
    ".........................#####o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####.........................",
    ".........................#####ooooooooooooooooooooooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo####.........................",
    "........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#########o####.........................",
    "........................######o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.........................",
    "........................######ooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#oo#####........................",
    "........................#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#####o#####........................",
    "........................##############ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######........................",
    "........................#####o###############ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#####........................",
    "........................######ooo#####################ooooooooooooooo#oo######################oo#####........................",
    "........................#####o#o#o#o#o#####################################################o#o#o#####........................",
    "........................######o#o#o#o#o#o#o#########################################o#o#o#o#o#o######........................",
    "........................#####o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "........................####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####........................",
    ".........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    ".........................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.........................",
    "..........................#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################..........................",
    "............................#####################################################################............................",
    "...............................###############################################################...............................",
    "....................................######################################################...................................",
    "..........................................###########################################........................................",
    "....................................................#########################................................................"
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

  const { round:R, sin, PI, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%54)*PI/27;
    paint(tee,0,0,(x,y,c)=>{
      const hem=max(0,(y-55)/56);
      const cuff=max(0,(abs(x-60)-29)/27);
      const dx=R(5.2*hem*sin(a-.9));
      const dy=R(3.6*cuff*sin(a)*Math.sign(x-60));
      dot(x+dx,y+dy,c);
    });
    return canvas;
  };
})();
return tshirt_mono;
},
function(){
const jeans_mono = (() => {
  // ジーンズ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pants = { x: 11, y: 1, rows: [
    "..............#######################################################################..............",
    ".............#########################################################################.............",
    "............###########################################################################............",
    "............################o#o#####################################o#o################............",
    "............#####o#o#o#o#o##oo###o#o#o#o#o#o#o#######o#o#o#o#o#o#o##oo###o#o#o#o#o#####............",
    "............####o#o#o#o#o###o#o###o#o#o#o#o#o####o####o#o#o#o#o#o###o#o###o#o#o#o#o####............",
    "............#####o#o#o#o#o##ooo##o#o#o#o#o#o###ooooo###o#o#o#o#o#o##ooo##o#o#o#o#o#####............",
    "............####o#o#o#o#o###o#o###o#o#o#o#o###ooo#ooo###o#o#o#o#o###o#o###o#o#o#o#o####............",
    "...........######o#o#o#o#o##oo###o#o#o#o#o#o##oo###oo##o#o#o#o#o#o##oo###o#o#o#o#o######...........",
    "...........#####o#o#o#o#o###o#o###o#o#o#o#o##oo#####oo##o#o#o#o#o###o#o###o#o#o#o#o#####...........",
    "..........#######o#o#o#o#o##ooo##o#o#o#o#o#o##oo###oo##o#o#o#o#o#o##ooo##o#o#o#o#o######...........",
    "..........######o#o#o#o#o###o#o###o#o#o#o#o###ooo#ooo###o#o#o#o#o###o#o###o#o#o#o#o######..........",
    "..........#######o#o#o#o#o##oo###o#o#o#o#o#o###ooooo###o#o#o#o#o#o##oo###o#o#o#o#o#######..........",
    "..........######o#o#o#o#o###o#o###o#o#o#o#o#o####o####o#o#o#o#o#o###o#o###o#o#o#o#o######..........",
    "..........#######o#o#o#o#o##ooo##o#o#o#o#o#o#o#######o#o#o#o#o#o#o##ooo##o#o#o#o#o#######..........",
    ".........###################o#o#####################################o#o##################..........",
    ".........###################oo######################################oo####################.........",
    ".........###################o#o#####################################o#o###################.........",
    ".........####o#o#ooo#ooo#o##ooo##o#####o#o#o#o#####o#o###o#o#####o##ooo##ooo#ooo#ooo######.........",
    ".........#######o#o#o#o#o###o#o####o####o###o#######o#######o##o####o#o###o#o#o#o#o#o#####.........",
    "........#####o#o#o#o#o#o#o########oo###o#o#o#o#####o#o###o#o###oo########o#o#o#o#o#o#o####.........",
    "........######o#o#o#o#o#o#o#####o#o###o#o#o#o#o###o#oo####o#o###o#o#####o#o#o#o#o#o#o######........",
    "........#####o#o#ooo#ooo#ooo#ooo#oo####o#o#o#o#####o#o###o#o####oo#o#ooo#ooo#ooo#ooo#o#####........",
    "........####o###o#o#o#o#o#o#o#o##o######o###o#######o#######o####o##o#o#o#o#o#o#o#o#o######........",
    "........#####o#o#o#o#o#o#o#o#o##o####o#o#o#o#o#####o#o###o#o#o####o##o#o#o#o#o#o#o#o#o#####........",
    ".......#####o#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o###o#oo####o#o#o####oo#o#o#o#o#o#o#o#o#o####........",
    ".......######o#o#ooo#ooo#ooo#oo######o#o#o#o#o#####o#o###o#o#o######oooo#ooo#ooo#ooo#o#####........",
    ".......#####o###o#o#o#o#o#o#ooo#####o###o###o#######o#######o#######ooo#o#o#o#o#o#o#o######........",
    ".......####o#o#o#o#o#o#o#o#oo######o#o#o#o#o#o#####o#o###o#o#o#o######oo#o#o#o#o#o#o#o######.......",
    ".......#####o#o#o#o#o#o#o#oo######o#o#o#o#o#o#o###o#oo####o#o#o#o######oo#o#o#o#o#o#o#o#####.......",
    ".......####o#o#o#ooo#ooooo#######ooo#o#o#o#o#o#####o#o###o#o#ooo#o#######ooo#ooo#ooo#o######.......",
    "......######o###o#o#oooo########o#o#o#o#o###o#######o#######o#o#o#o########oooo#o#o#o#######.......",
    "......#####o#o#oooooo##########o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o##########oooooo#o#o####.......",
    "......######o#################o#o#o#o#o#o#o#o#o###o#oo####o#o#o#o#o#o#################o#####.......",
    "......#####o################oooooooo#ooo#o#o#o#####o#o###ooo#ooo#oooooo################o####.......",
    "......####################o#o#o#o#o#o#o#o###o#######o#####o#o#o#o#o#o#o#o####################......",
    "......#####o###########ooo#ooo#ooo#o#o#o#o#o#o#####o#o###o#o#o#ooo#ooo#ooo#o###########o#####......",
    "......####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo####o#o#o#o#o#o#o#o#o#o#o#######o######......",
    ".....######o#o#oo##ooooooooooooooooo#ooo#o#o#o#####o#o###ooo#ooooooooooooooooooo##oo#o#o#####......",
    ".....#######o###o###o#o#o#o#o#o#o#o#o#o#o###o#######o#####o#o#o#o#o#o#o#o#o#o#o###o#o###o####......",
    ".....######o#o#oo##ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#####o#o#o#ooo#ooo#ooo#ooo#o##oo#o#o#####......",
    ".....#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##o##o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####......",
    ".....####o#o#o#oo##ooooooooooooooooo#ooo#o#o#o#####o#o#o#ooo#ooo#ooooooooooooooo##oo#o#o#####......",
    ".....#######o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###########o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#####.....",
    ".....####o#o#o#o###ooo#ooooooo#ooo#o#o#o#o#o#o#########o#o#o#o#o#o#ooooooo#ooo#o###o#o#o######.....",
    "....######o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####.....",
    "....#####o#o#ooo##oooooooooooooooooo#ooo#o#o#o#######o#o#ooo#ooooooooooooooooooo###o#o#o######.....",
    "....########o#oo##o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o#####.....",
    "....#####o#o#o#o###ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#o###o#o#o#o####.....",
    "....####o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####.....",
    "....#####o#o#ooo##oooooooooooooooooo#o#o#o#o#o#####o#o#o#o#o#ooo#ooooooooooooooo###o#o#o#o####.....",
    "....####o###o#oo##o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o##oo###o#####.....",
    "....#####o#o#o#o###ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#o###o#o#o#o#####....",
    "....####o#o#o#oo##o#o#o#o#o#o#o###################o#################o#o#o#o#o#o#o##oo#o#o######....",
    "...######o#o#ooo##oooooooooooooo#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#ooooooooooooo###o#o#o#o#####....",
    "...#####o###o#oo##o#o#o#o#o#o###################o#####################o#o#o#o#o#o##oo###o######....",
    "...######o#o#oo##o#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#ooo#ooo#o#o##oo#o#o#####....",
    "...#####o#o#o#o###o#o#o#o#######################o#o#######################o#o#o#o###o#o#o#o####....",
    "...######o#o#oo##ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o##oo#o#o#####....",
    "...#####o###o#o###o#o###########################o###########################o#o#o###o###o######....",
    "...####o#o#o#oo##o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o##oo#o#o#####....",
    "...#####o#o#o#o###o#o#o#o#o#o#o#o#o###########o#####o###########o#o#o#o#o#o#o#o#o###o#o#o#o####....",
    "...####o#o#o#oo##ooo#ooooooooooo#ooo#o#o#o###o#o###o#o###o#o#o#o#ooooooooooooooo#o##oo#o#o#####....",
    "...#####o###o#o###o#o#o#o#o#o#o#o#o#################o###########o#o#o#o#o#o#o#o#o###o###o#######...",
    "..#####o#o#o#oo##o#o#o#ooo#ooo#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#ooo#ooo#o#o#o#o##oo#o#o######...",
    "..######o#o#o#o###o#o#o#o#o#o#o#o#o###########o#####o#########o#o#o#o#o#o#o#o#o#o###o#o#o#o#####...",
    "..#####o#o#o##o##ooo#ooo#ooooooo#ooo###o#o###o#o###o#o###o#o###o#ooooooooooo#ooo#oo#o##o#o######...",
    "..######o###oo##o#o#o#o#o#o#o#o#o###o#######o#######o#############o#o#o#o#o#o#o#o#o##o##o#######...",
    "..#####o#o#o#o###o#o#o#o#o#o#####o#o#o#o#o###o#######o###o#o#o#o#o#####o#o#o#o#o#o###o#o#o######...",
    "..######o#o#oo##o#o#o#o#o#####o#o#o#o#######o#o#####o#o#######o#o#o#o#####o#o#o#o#o##oo#o#o#####...",
    "..#####o#o#o#o###oooooo####o#ooo#o#o#o#o#o#o#o#######o#o#o#o#o#o#ooo#ooo####oooo#oo##o#o#o#o####...",
    "..######o###oo##o#o#####o#o#o#o#o###o#######o#######o###########o#o#o#o#o#o#####o#o##oo#o#######...",
    "..#####o#o#o#o###o##oo#ooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#ooo#ooo###o###o#o#o#o####...",
    "..####o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#######o#########o#####o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####...",
    "..#####o#o#o#o###ooooooooooooooo#o#o#o#o###o#o#######o#o###o#o#o#ooo#ooooooooooo#oo##ooo#o#o####...",
    "..######o###oo##o#o#o#o#o#o#o#o#o###o#######o###########o###o###o#o#o#o#o#o#o#o#o#o##oo#o#######...",
    "..#####o#o#o#o###o#o#o#ooo#ooo#ooo#o#o#o###o#o#######o#o###o#o#o#o#ooo#ooo#o#o#o#o###o#o#o#o#####..",
    ".#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#########o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..",
    ".######o#o#oo##o#ooo#ooo#ooooooooooo#o#o###o#o#######o#o###o#o#ooooooooooooo#ooo#ooo##oo#o#o#####..",
    ".#######o###o###o#o#o#o#o#o#o#o#o#o#o#######o###########o###o###o#o#o#o#o#o#o#o#o#o###o#o########..",
    ".######o#o#oo##o#o#o#o#o#ooooo#ooo#o#o#o###o###########o###o#o#ooo#ooooooo#o#o#o#o#o##oo#o#o#####..",
    ".#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#########o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..",
    ".######o#o#oo##o#ooo#ooo#ooo#ooooo#o#o#o#o#o#####.#####o#o#o#o#o#ooooooo#ooo#ooooooo##oo#o#o#####..",
    ".#######o###o###o#o#o#o#o#o#o#o#o###o#######o####.######o###o###o#o#o#o#o#o#o#o#o#o###o#o########..",
    ".######o#o#oo##o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####.#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####..",
    ".#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o######.####o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####..",
    ".####o#o#o#oo##o#ooo#ooo#ooo#ooo#o#o#o###o#o#####.#####o#o###o#o#ooo#ooo#ooo#ooo#ooo##oo#o#o#####..",
    ".#######o###o###o#o#o#o#o#o#o#o#o###o###o########.######o###o###o#o#o#o#o#o#o#o#o#o###o#o###o####..",
    ".####o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.#####o#o###o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####..",
    ".#####o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o####..",
    ".####o#o#o#o##oo#ooo#ooo#ooo#ooo#o#o#o###o#o####...####o#o###o#o#ooo#ooo#ooo#ooo#ooo###o#o#o#####..",
    ".#######o##o##o#o#o#o#o#o#o#o#o#o###o###o#######...#####o###o###o#o#o#o#o#o#o#o#o#o#o##oo###o####..",
    ".####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o######...######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####..",
    ".#####o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o###o#o#####...#####o#o###o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####.",
    ".####o#o#o#o##oo#ooo#ooo#ooo#ooo#o#o#o#o#o######...######o#o#o#o#ooo#ooo#ooo#ooo#ooo###o#o#o######.",
    ".#######o##o##o#o#o#o#o#o#o#o#o#o###o###o######.....####o#######o#o#o#o#o#o#o#o#o#o#o##oo###o#####.",
    ".####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.",
    "######o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o###o#o####.....####o#o###o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####.",
    "#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.",
    "########o##o####o###o###o###o###o###o###o######.....########o###o###o###o###o###o###o##o####o#####.",
    "#####o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.....#####o#o###o#o#o#o#o#o#o#o#o#o#o#o##oo#o######.",
    "######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####.",
    "#####o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o###o#o####.......####o#o###o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o####.",
    "########o#o#####o###o###o###o###o###o###o#####.......#######o###o###o###o###o###o###o###o###o#####.",
    "#####o#o#################o#o#o#o#o#o###o######.......######o###o#o#o#o#o#o#################o#o####.",
    "######o#################################o#####.......#####o#################################o#####.",
    "#####o#o######################################.......######################################o#o####.",
    "########o###o###o###o###################o####.........######################o###o###o###o###o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####ooooooooooooooooooooooooooooooooo#o#####.........#####o#ooooooooooooooooooooooooooooooooo#####",
    "########o###o###o###o###o###o###o###o########.........######o###o###o###o###o###o###o###o###o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o###o###o###o###o###o###o###o#######...........#####o###o###o###o###o###o###o###o###o######",
    ".###########################################...........###########################################.",
    ".##########################################.............##########################################.",
    "..#########################################.............#########################################..",
    "....######################################...............######################################....",
    "......................##################...................##################......................"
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase=(frame%60)*PI/30;
    paint(pants,0,0,(x,y,c)=>{
      const amount=max(0,y-54)/64;
      const drift=R(3.6*amount*sin(phase-(x<60?0:2.4)));
      dot(x+drift,y,c);
    });
    return canvas;
  };
})();
return jeans_mono;
},
function(){
const sneaker_mono = (() => {
  // スニーカー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shoe = { x: 0, y: 23, rows: [
    "....................................................##....................................................................",
    "..................................................######..................................................................",
    "................................................#########.................................................................",
    "...............................................###########................................................................",
    "..............................................#############...............................................................",
    ".............................................######o#o#######.............................................................",
    ".............................................#####o###o#######............................................................",
    "............................................#####o#####o#######...........................................................",
    "..............#####........................#############o#######..........................................................",
    "............##########....................#############o#o#######.........................................................",
    "..........##############..................############o#o#o#######........................................................",
    ".........#################...............############o#o#o#o#######.......................................................",
    "........####################............#############oo#o#o#o#######......................................................",
    ".......######o#o#o#o##########.........##############o#o#o#o#o########....................................................",
    "......######o#o#o#o#o#o########.......##############ooooo#o#o#o#o######...................................................",
    "......#####o#o#o#o#o#o#o#############################o#o#o#o#o#o#o######..................................................",
    ".....#####o#o#########o#o##################o#######oooooooo#o#o#o#o######.................................................",
    ".....####o#o#############o#o##############ooo######o#o#o#o#o#o#o#o#o######................................................",
    "....######o#o############################ooo######ooooooooooo#o#o#o#o######...............................................",
    "....#####o#o#o#########oooo############oooo########o#o#o#o#o#o#o#o#o#o######..............................................",
    "....####o#oooooo######oooooooooooo####oooo#######oooooooooooooooo#o#o#o######.............................................",
    "...######o#o#o#o#o#####oooooooooooooooooo########o#o#o#o#o#o#o#o#o#o#o#o#######...........................................",
    "...#####o#ooooooooo########ooooooooooooo#########oooooooooooooooooo#o#o#o#######..........................................",
    "...######o#o#o#o#o#o##############ooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#######.........................................",
    "...#####o#ooooooooooooo########################oooooooooooooooooooooo#o#o#o#######........................................",
    "...####o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................",
    "...#####o#ooooooooooooooooo##################oooooooooooooooooooooooooo#o#o#o#######......................................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....................................",
    "...#####o#ooooooooooooooooooooooo########oooooooooooooooooooooooooooooooo#o#o#o#######....................................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########................................",
    "...#####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#############............................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.........................",
    "..######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o##################.....................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################..................",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o###############................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..............",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o###########............",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###########o########.........",
    "..#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###o#o########################........",
    "..####o#ooooo#o#o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######oooo##############........",
    "..#####o#o#o#o#o#o#o#o#ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o####oooooooooooo###########.......",
    "..####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo#########......",
    ".######o#o###o###o###o#o#ooooo#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooo########.....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooooooooooo######.....",
    ".######o###################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#ooooooooooooooo######....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooo#####....",
    ".######o#o###o###o###o###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#oooooooooooooooo######...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooo#####...",
    ".####o#o#########################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#ooooooooooooooooooo######..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooo######..",
    ".####o#o#o###o###o###o###o###o###o#o#o#o#o#o#######o#o#####o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#oooooooooooooooooooooo#####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o##o##o#o###o###o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooooooooooooooooooo#####..",
    ".####o#o###########################ooo#o#o#o##ooo##o###ooo###o#o#o#o#o#o#o#o#o#o###ooo#o#o#ooooooooooooooooooooo#########.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o##o##o#o###o###o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooo#############.",
    "#####o#o#o###o###o###o###o###o###o###ooo#o#o#######o#o#####o#o#o#o#o#o#o#o#o#o#o##oooo#o#o#ooooooooooo###################.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####ooooooooo######################ooo####.",
    "#####o#o##############################oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################################ooooooo####.",
    "#########################################################################################################oooooooooooo####.",
    "##################################################################################################ooooooooooooooooooo####.",
    "#####################################################################################oooooooooooooooooooooooooooooooo####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo################oo#####",
    "####oo#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########################ooooo#####",
    "####o###############################ooooooooooooooooooooooooooo############################################oooooooo######.",
    "####oo#############################################################################################ooooooo#o#o#ooo#######.",
    "####oooooooo############################################################################ooooooooooo#ooo#ooooooo#########..",
    "####ooooooooooooooooooooooooooooooo############################ooooooooooooooooooooooooooo#o#o#o#o#ooooooooo##########....",
    "####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo##############.....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##################.......",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########################.........",
    ".#################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###################################............",
    ".#########################################################################################################................",
    "..##################################################################################################......................",
    "....#########################################################################################.............................",
    "..........#########################################################################.......................................",
    "...............................###############################............................................................"
  ] };

  const laces = { x: 28, y: 32, rows: [
    "...............................###...................",
    ".....#...................#..########.................",
    "...#######.............##############................",
    "..##########..........#########ooo###................",
    ".####o########.......#######ooooooo###...............",
    ".###oooooo#####.....#######oooooooo###...............",
    "###ooooooooo#####..######oooooo#ooo###...............",
    "###oooooooooo###########ooooo##ooo###................",
    "###oooo##oooooo########ooooo#ooooo###................",
    ".###ooooo##ooooo######oooo##ooooo###.................",
    ".####oooooo#ooooo####oooo#oooooo#####................",
    "..#####ooooooooooo##oooooooooo#########..............",
    "...#####oooooooooo#oooooooooo###########.............",
    ".....######oooooooooooooooo#########o####............",
    "......########oooooooooo###########ooo###............",
    "........########ooooo########.####ooooo###...........",
    "..........#####ooo#########..####ooooo###............",
    ".........####oooo#######....####ooooo####............",
    "........####oooo######.....####ooooo####.............",
    ".......####oooo#######....####oooooo###........#.....",
    "......####oooo#######...#####oooooo###.......#####...",
    ".....####oooo#######...#####oooooo####......#######..",
    "....####oooo#####.....######ooooo####......####o####.",
    "...####oooo####.......#####ooooo####......####ooo###.",
    "..####oooo####........####ooooo####......####ooooo###",
    ".####ooo#####........####ooooo####......####ooooo###.",
    ".###ooo#####..........####ooo####......####ooooo####.",
    "###ooo####............#####o#####.....####ooooo####..",
    ".###o####.............###########....####oooooo###...",
    ".#######...............#########...#####oooooo###....",
    "..#####.................#######...#####oooooo####....",
    "....#......................#.....######ooooo####.....",
    ".................................#####ooooo####......",
    ".................................####ooooo####.......",
    "................................####ooooo####........",
    ".................................####ooo####.........",
    ".................................#####o#####.........",
    ".................................###########.........",
    "..................................#########..........",
    "...................................#######...........",
    "......................................#.............."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const lift=pulse(t,3,11,13,22), jump=R(4*pulse(t,16,21,22,27));
    for(const part of [shoe,laces]){
      paint(part,0,0,(x,y,c)=>{
        const dy=R(.14*lift*max(0,x-17));
        dot(x,y-dy-(part===laces?jump:0),c);
      });
    }
    return canvas;
  };
})();
return sneaker_mono;
}
]);
