window.pixelBatch("1291-mono",[
function(){
const checkbox_mono = (() => {
  // チェックボックス　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const box = { x: -2, y: -2, rows: [
    "...................#######################################################################################...................",
    "...............###############################################################################################...............",
    ".............###################################################################################################.............",
    "...........#######################################################################################################...........",
    "..........#########################################################################################################..........",
    "........#############################################################################################################........",
    ".......#############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo################.......",
    "......###########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o############......",
    ".....##########o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o##########.....",
    ".....########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########.....",
    "....########oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########....",
    "...########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########...",
    "...#######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o########...",
    "..#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o########..",
    "..#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######.",
    ".########ooooooooooooooo#############################################################################ooooooooooooo#o########.",
    ".######ooooooooooooooo#################################################################################oooooooooooo#o#######.",
    ".######ooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo###o######.",
    "#######oooooooooooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###ooooooooo#o########",
    "######oo#ooooooooo###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###ooooooooo#o#######",
    "######oooooooooooo##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo##oooooooooo#o######",
    "#######oooooooooo##o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##oooooooo#o#######",
    "######ooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooo#o######",
    "######oo#ooooooo###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "######oo#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######ooooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#o#o#######",
    "######oooooooooo##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o######",
    "#######o#ooooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#######",
    "######ooooooooooo##oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#o######",
    "#######ooo#oooooo##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###o#######",
    "######o#oooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooo#o#o######",
    "#######o#ooo#ooooo###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#o#o#o#######",
    "########ooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#o#o########",
    ".########o#ooooooooo#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooo#ooo###o######.",
    ".#######o#oooooooooooo#################################################################################oooooooooooo#o#######.",
    ".########o#o#ooo#ooooooo#############################################################################ooooooo#ooo#o#o########.",
    ".#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.",
    "..#######o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#########..",
    "..########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o########..",
    "...########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o########...",
    "...#########o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#o#########...",
    "....#########o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###########....",
    ".....#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#########.....",
    ".....##########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o##########.....",
    "......############o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o############......",
    ".......##############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################.......",
    "........#############################################################################################################........",
    "..........#########################################################################################################..........",
    "...........#######################################################################################################...........",
    ".............###################################################################################################.............",
    "...............###############################################################################################...............",
    "...................#######################################################################################..................."
  ] };

  const field = { x: 6, y: 6, rows: [
    ".............###################################################################################.............",
    ".........###########################################################################################.........",
    ".......##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############.......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####....",
    "...######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..######o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#ooo#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".#####ooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    ".####o#ooo#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".###o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "####o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########",
    "####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####",
    ".##############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".################################################################################################o##########.",
    ".#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#######.",
    "..#########################################################################################o#o#############..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######..",
    "...#######################################################################################################...",
    "....########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########....",
    ".....###################################################################################################.....",
    "......#################################################################################################......",
    ".......###############################################################################################.......",
    ".........###########################################################################################.........",
    ".............###################################################################################............."
  ] };

  const tick = { x: 15, y: 19, rows: [
    "..............................................................................#.............",
    "..........................................................................#########.........",
    "........................................................................#############.......",
    ".......................................................................###############......",
    "......................................................................########o########.....",
    ".....................................................................#####ooooooooo#####....",
    "....................................................................#####ooooooooooo#####...",
    "...................................................................#####ooooooooooooo#####..",
    "..................................................................#####ooooooooooooooo####..",
    ".................................................................#####ooooooooooooooo#o####.",
    "................................................................#####oooooooooooooooooo####.",
    "...............................................................#####ooooooooooooooooooo####.",
    "..............................................................#####oooooooooooooooooooo####.",
    ".............................................................#####ooooooooooooooooooo#o#####",
    "............................................................#####oooooooooooooooooooooo####.",
    "...........................................................#####ooooooooooooooooooooooo####.",
    "..........................................................#####oooooooooooooooooooooooo####.",
    ".........................................................#####ooooooooooooooooooooo#o#o####.",
    ".........................................................####ooooooooooooooooooooooooo######",
    "........................................................####ooooooooooooooooooooooo#o######.",
    ".......................................................#####oooooooooooooooooooooooo#######.",
    "......................................................######ooooooooooooooooooo#o#o########.",
    ".....................................................#####oooooooooooooooooooooooo#########.",
    "....................................................#####oooooooooooooooooooooo#oo########..",
    "...................................................#####ooooooooooooooooooooooooo#########..",
    "..................................................######ooooooooooooooooooo#o#o##########...",
    ".............#...................................#####ooooooooooooooooooooooooo#########....",
    ".........#########..............................#####oooooooooooooooooooooo#oo#########.....",
    ".......#############...........................#####ooooooooooooooooooooooooo#########......",
    "......###############.........................######ooooooooooooooooooo#o#o##########.......",
    ".....########o########.......................#####ooooooooooooooooooooooooo##########.......",
    "....#####ooooooooo#####.....................#####oooooooooooooooooooooo#oo##########........",
    "...#####ooooooooooo#####...................#####ooooooooooooooooooooooooo##########.........",
    "..######ooooooooooo######.................######ooooooooooooooooooo#o#o###########..........",
    "..####ooooooooooooooo#####................####ooooooooooooooooooooooooo##########...........",
    ".####ooooooooooooooooo#####..............####oooooooooooooooooooooo#oo##########............",
    ".####oooooooooooooooooo#####............#####oooooooooooooooooooooooo##########.............",
    ".#####ooooooooooooooooo######..........#####ooooooooooooooooooooo#o###########..............",
    ".####oooooooooooooooooooo#####........#####oooooooooooooooooooooooo##########...............",
    "####oooooooooooooooooooooo#####......#####ooooooooooooooooooooo#ooo#########................",
    ".####oooooooooooooooooooooo#####....#####ooooooooooooooooooooooooo#########.................",
    ".#####o#ooooooooooooooooooo######..#####ooooooooooooooooooooo#o#o#########..................",
    ".####oooooooooooooooooooooooo####.#####ooooooooooooooooooooooooo#########...................",
    ".####oo#oooooooooooooooooooooo########ooooooooooooooooooooo#ooo#########....................",
    "######oooooooooooooooooooooooo#######ooooooooooooooooooooooooo#########.....................",
    ".#######o#ooooooooooooooooooooo#####ooooooooooooooooooooo#o#o#########......................",
    ".#######oooooooooooooooooooooooo###ooooooooooooooooooooooooo##########......................",
    ".########oo#ooooooooooooooooooooo#ooooooooooooooooooooo#ooo##########.......................",
    ".########ooooooooooooooooooooooooooooooooooooooooooooooooo##########........................",
    "..########o#o#ooooooooooooooooooooooooooooooooooooooo#o#o##########.........................",
    "..#########ooooooooooooooooooooooooooooooooooooooooooooo##########..........................",
    "...#########ooo#ooooooooooooooooooooooooooooooooooo#ooo##########...........................",
    "....#########ooooooooooooooooooooooooooooooooooooooooo##########............................",
    ".....#########o#o#ooooooooooooooooooooooooooooooo#o#o##########.............................",
    "......#########ooooooooooooooooooooooooooooooooooooo##########..............................",
    "......##########ooo#ooooooooooooooooooooooooooo#ooo##########...............................",
    ".......##########oooooooooooooooooooooooooooooooooo#########................................",
    "........##########o#ooooooooooooooooooooooooo#o#o##########.................................",
    ".........#########ooooooooooooooooooooooooooooooo#########..................................",
    "..........##########ooooooooooooooooooooooo#ooo##########...................................",
    "...........#########ooooooooooooooooooooooooooo#########....................................",
    "............##########o#ooooooooooooooooo#o#o##########.....................................",
    ".............#########ooooooooooooooooooooooo##########.....................................",
    "..............##########ooooooooooooooo#ooo###########......................................",
    "..............##########ooooooooooooooooooo##########.......................................",
    "...............###########o#ooooooooo#o#o###########........................................",
    "................##########ooooooooooooooo##########.........................................",
    ".................###########ooooooo#ooo###########..........................................",
    "..................##########ooooooooooo##########...........................................",
    "...................###########o#o#o#o###########............................................",
    "....................#############o#############.............................................",
    ".....................#########################..............................................",
    "......................#######################...............................................",
    ".......................#####################................................................",
    "........................###################.................................................",
    ".........................#################..................................................",
    "..........................###############...................................................",
    "...........................#############....................................................",
    ".............................#########......................................................",
    ".................................#.........................................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,time=(t+37)%60;
    const fill=pulse(time,5,14,43,55),write=pulse(time,12,23,41,48);
    paint(box);
    if(fill>0){
      const radius=Math.ceil(79*fill);
      paint(field,0,0,(x,y,c)=>{
        if((x-59)**2+(y-59)**2<=radius**2)dot(x,y,c);
      });
    }
    if(write>0){
      const limit=tick.x+R(tick.rows[0].length*write);
      paint(tick,0,0,(x,y,c)=>{if(x<limit)dot(x,y,c);});
    }
    return canvas;
  };
})();
return checkbox_mono;
},
function(){
const radiobutton_mono = (() => {
  // ラジオボタン　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const ring = { x: -2, y: -2, rows: [
    "..............................................................#..............................................................",
    "...................................................#######################...................................................",
    "...............................................###############################...............................................",
    "...........................................#######################################...........................................",
    ".........................................#####################+#####################.........................................",
    "......................................##############o+ooooooooooooooooo+o##############......................................",
    "....................................###########++++o+o+ooooooooooooooo+o+o++++###########....................................",
    "..................................##########o+o+ooooooo+ooo+ooo+ooo+ooooooooooo+o##########..................................",
    "................................#########++o+ooooooo+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o++#########................................",
    "..............................#########+ooooooooooooooooooooooooooooooooooooooooooooo+#########..............................",
    ".............................########++ooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++########.............................",
    "...........................########+ooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+########...........................",
    "..........................#######++ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++#######..........................",
    ".........................######+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+######.........................",
    ".......................#######+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######.......................",
    "......................#######oooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+#######......................",
    ".....................######++ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++######.....................",
    "....................######ooooooooooooooooooooooooo+o+o+o+o+o+#+o+o+o+o+o+ooooooooooooooooooooooo+o######....................",
    "...................######o+ooooooooo+o+o+o+o+o+++o+++###################+o+++o+o+o+o+o+o+o+o+o+o+o++######...................",
    "..................######ooooooooooo+ooo+ooo+o+o+o#############o#############o+o+ooo+ooo+ooo+ooo+ooo+o######..................",
    ".................#####+o+ooooooo+o+o+o+o+o+o+o#######o#o#o#o#o#o#o#o#o#o#######o+o+o+o+o+o+o+o+o+o+o+++#####.................",
    "................#####+ooooooooooooooooooo+o+######ooo#ooo#ooo#ooo#ooo#ooo#o######+o+ooooooooooooo+o+o+o+#####................",
    "...............#####+ooooooooo+o+o+o+o+++o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####++o+o+o+o+o+o+o+++o+++#####...............",
    "..............######ooooooooooo+ooo+o+o+####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####+o+ooo+ooo+o+o+o+o+o######..............",
    "..............#####ooooooooo+o+o+o+o+o#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####o+o+o+o+o+o+o+o+o++#####..............",
    ".............#####ooooooooooooooooo+o#####ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#oo####o+o+o+o+o+o+o+o+o+o#####.............",
    "............#####o+ooooooo+o+o+o+o+####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####+++o+++o+++o+++o++#####............",
    "...........#####ooooooooooo+ooo+o+####o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o####+o+o+o+o+o+o+o+o+o#####...........",
    "...........#####+ooooooo+o+o+o+o+####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####+o+o+o+o+o+o+o+++#####...........",
    "..........#####oooooooooooooooo+###oo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo####+o+o+o+o+o+o+o+o+#####..........",
    ".........#####+ooooooo+o+o+o+o+####o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o####+++o+++o+++o+++++#####.........",
    ".........####+ooooooooo+ooo+o+####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####+o+o+o+o+o+o+o+++####.........",
    "........#####ooooooo+o+o+o+o+####o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o####+o+o+o+o+o+o+o++#####........",
    "........####ooooooooooooooo+###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####+o+o+o+o+o+o+o+o####........",
    ".......#####+ooooooo+o+o+o+####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####+++o+++o+++o+++#####.......",
    ".......####+ooooooo+ooo+o+####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####+o+o+o+o+o+o+o+####.......",
    "......#####ooooooo+o+o+o+o###o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o###o+o+o+o+o+o+o++#####......",
    "......####ooooooooooooo+o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###o+o+o+o+o+o+o+o####......",
    ".....#####+ooooooo+o+o++###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o+++o+++o+++++#####.....",
    ".....####+ooooooooo+ooo+##o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##+o+o+o+o+o+o+++####.....",
    ".....####ooooooo+o+o+o+####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####+o+o+o+o+o+o++####.....",
    "....####ooooooooooooo+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o+o+o+o+o+o+o+o####....",
    "....####+ooooooo+o+o+o###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###++o+++o+++o+++####....",
    "...#####ooooooo+ooo+o+##o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##+o+o+o+o+o+o+o#####...",
    "...####++o+ooo+o+o+o+##o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o##+o+o+o+o+o++++####...",
    "...####+ooooooooooo+o##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+o+o+####...",
    "...####ooo+o+o+o+o++###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o+++o+++o++++####...",
    "..####++ooo+ooo+ooo+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+o++####..",
    "..####+ooo+o+o+o+o+o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o+o+o+o+o+o+++####..",
    "..####ooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o+o+o+o+o+o+o####..",
    "..####+o+o+o+o+o+o+##o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o##+++o+++o+++++####..",
    ".#####ooooo+ooo+o+o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o+o+o+o+o+o++#####.",
    ".####++o+o+o+o+o+o+##o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##+o+o+o+o+o++++####.",
    ".####+ooooooooooo+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o+o+####.",
    ".####++o+o+o+o+o+o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###++o+++o++++++####.",
    ".####oo+ooo+ooo+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+++####.",
    ".####o+o+o+o+o+o+o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###o+o+o+o+o++++####.",
    ".####oooooooooooo+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o+o+####.",
    ".####o+o+o+o+o+o+o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###++o+++o++++++####.",
    ".####oo+ooo+ooo+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+++####.",
    ".####o+o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o++++####.",
    ".####oooooooooooo+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o+o+####.",
    "####+o+o+o+o+o+o+##o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##+o+++o+++++++####",
    ".####oo+ooo+ooo+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+++####.",
    ".####o+o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o++++####.",
    ".####oooooooooooo+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o+o+####.",
    ".####o+o+o+o+o+o+o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###++o+++o++++++####.",
    ".####+o+ooo+ooo+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+++####.",
    ".####++o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o++++####.",
    ".####+ooooooooo+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o+o+####.",
    ".####++o+o+o+o+++o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###++o+++o++++++####.",
    ".####+++o+o+o+o+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+++####.",
    ".####++o+o+o+o+o+o+##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o++++####.",
    ".#####o+o+o+o+o+o+o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o+o+o+o+o+o+o#####.",
    "..####+++o+++o+++o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+++o+++o+++++####..",
    "..####++o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+o++####..",
    "..####+++o+o+o+o+o+o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o+o+o+o+o+++++####..",
    "..####o+o+o+o+o+o+o+##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+o+o####..",
    "...####++o+++o+++o++###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o+++o+++o++++####...",
    "...####+o+o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+++o+####...",
    "...####++++o+o+o+o+o+##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o++++++####...",
    "...#####o+o+o+o+o+o+o+##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##+o+o+o+o+o+o+o#####...",
    "....####+++++o+++o+++o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###++o+++o+++++++####....",
    "....####o+++o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+o+++o####....",
    ".....####++++o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####+o+o+o+o++++++####.....",
    ".....####+o+o+o+o+o+o+o+##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+o+o+####.....",
    ".....#####+++o+++o+++o++###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o+++o+++o+++++#####.....",
    "......####++o+o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+++o++####......",
    "......#####++++o+o+o+o+o+o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o+o+o+o+o+++o++#####......",
    ".......####+o+o+o+o+o+o+o+####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###+o+o+o+o+o+ooo+####.......",
    ".......#####+++++o+++o+++o+####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####+++o+++o+++++o+#####.......",
    "........####o+++o+o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####+o+o+o+o+o+o+o+o####........",
    "........#####++++o+o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####+o+o+o+o+o+++o++#####........",
    ".........####+o+o+o+o+o+o+o+o+####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###+o+o+o+o+o+o+ooo+####.........",
    ".........#####+++++++o+++o+++o+####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####+++o+++o+++++++++#####.........",
    "..........#####+o+++o+o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####+o+o+o+o+o+o++oo+#####..........",
    "...........#####+++++o+o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooooooooooooo####+o+o+o+o+o+++++o+#####...........",
    "...........#####o+o+o+o+o+o+o+o+o+####ooooooooooooooooooooooooooooooooooooooooooooooooo####+o+o+o+o+o+o+ooo+o#####...........",
    "............#####++++++++o+++o+++o+####o#ooooooooooooooooooooooooooooooooooooooooooo#o####+++o+++o+++++++o++#####............",
    ".............#####++o+++o+o+o+o+o+o+o#####ooooooooooooooooooooooooooooooooooooooooo#####o+o+o+o+o+o+o+++o++#####.............",
    "..............#####++++++o+o+o+o+o+o+o#####o#ooooooooooooooooooooooooooooooooooo#o#####o+o+o+o+o+o+++++o++#####..............",
    "..............######o+o+o+o+o+o+o+o+o+o+####o#ooooooooooooooooooooooooooooooooooo####+o+o+o+o+o+o+o+o+ooo######..............",
    "...............#####+++++++++o+++o+++o+++o#####o#ooooooooooooooooooooooooooo#o#####++o+++o+++o+++++++o+++#####...............",
    "................#####+++o+++o+o+o+o+o+o+o+o+######o#ooooooooooooooooooooo#o######+o+o+o+o+o+o+++o+++oo++#####................",
    ".................#####+++++++++o+o+o+o+o+o+o+o#######o#o#o#o#ooo#o#o#o#o#######o+o+o+o+o+o+o+++++++o+++#####.................",
    "..................######o+o+o+o+o+o+o+o+o+o+o+o+o#############o#############o+o+o+o+o+o+o+o+o+o+ooo+o######..................",
    "...................######++++++++++++o+++o+++o+++o+++###################+o+++o+++o+++o+++++++++++o++######...................",
    "....................######++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++oo++######....................",
    ".....................######++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++o++++######.....................",
    "......................#######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+#######......................",
    ".......................#######+++++++++++++++o+++o+++o+++o+++o+++o+++o+++o+++o+++++++++++++o+++#######.......................",
    ".........................######+o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++ooo+o+######.........................",
    "..........................#######++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++++++++++++++o++++#######..........................",
    "...........................########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+########...........................",
    ".............................########++++++++++++++++++++++++++++++++++++++++++++++o++++########.............................",
    "..............................#########+o+++o+++o+++o+++o+++o+++o+++o+++o+++o++ooo++o+#########..............................",
    "................................#########++++++++++++++++++++++++++++++++++o+o++++++#########................................",
    "..................................##########o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooo+o+o##########..................................",
    "....................................###########++++++++++++o+o+o+o+o+o++++++++###########....................................",
    "......................................##############o+++o+++o+++o+++o+++o##############......................................",
    ".........................................#####################+#####################.........................................",
    "...........................................#######################################...........................................",
    "...............................................###############################...............................................",
    "...................................................#######################...................................................",
    "..............................................................#.............................................................."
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
    const t=frame%56,time=(t+29)%56;
    const on=pulse(time,7,13,36,43);
    const pop=pulse(time,10,16,16,21)-.43*pulse(time,20,22,23,27);
    const size=.82*on+.1*pop;
    paint(ring,0,0,(x,y,c)=>{
      if(c==='+'&&on<.42)c=shade(x,y,4);
      dot(x,y,c);
    });
    if(size>0){
      const r=R(31*size);
      disk(60,60,r);
      for(let j=-r+2;j<=r-2;j++){
        for(let i=-r+2;i<=r-2;i++){
          if(i*i+j*j>(r-2)**2)continue;
          const u=(i+4*size)/size,v=(j+8*size)/size;
          const n=u*u+v*v<17*17?6:u*u+v*v<25*25?9:12;
          dot(60+i,60+j,shade(i,j,n));
        }
      }
      if(r>8){
        const x=60-R(.52*r),y=60-R(.56*r);
        stroke(x-2,y+2,x+1,y-1,1,'o');
        stroke(x+2,y-2,x+5,y-3,1,'o');
      }
    }
    return canvas;
  };
})();
return radiobutton_mono;
},
function(){
const listview_mono = (() => {
  // リスト表示　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bullet = { x: -3, y: 1, rows: [
    "..................###..................",
    ".............#############.............",
    "..........###################..........",
    ".........#####################.........",
    "........###########o###########........",
    "......########o#o#o#o#o##########......",
    ".....######o#o#o#o#o#o#o#o########.....",
    ".....#####o#o#o#o#o#o#o#o#o#######.....",
    "....#####o#o#ooo#ooooooo#o#o#o#####....",
    "...#####o#o#o#ooooooooo#o#o#o#######...",
    "..#####ooooooooooooooooooooo#o#o#####..",
    "..######o#o#ooooooo#o#o#o#o#o########..",
    "..#####o#ooooooo#ooo#ooo#ooo#o#o#####..",
    ".#####o#o#ooooo#o#o#o#o#o#o#o#o#######.",
    ".####o#ooooooooooooooooooooo#o#o#o####.",
    ".#####o#ooooo#o#o#o#o#o#o#o#o#o#######.",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "#####o#o#o#ooooooooooooo#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#######o#o#o#o#o#o#o#o#o#o#o#########.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#########.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#########o#o#o#o#o#o#o#o#o###########.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..############o#o#o#o#o#####o########..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#######################o#########...",
    "....#####o#o#o#o#o#o#o#ooo#o#o#####....",
    ".....#################o###########.....",
    ".....########o#o#o#ooo#o#o########.....",
    "......###########################......",
    "........###########o###########........",
    ".........#####################.........",
    "..........###################..........",
    ".............#############.............",
    "..................###.................."
  ] };

  const line = { x: 41, y: 4, rows: [
    ".............#####################################################.............",
    "..........###########################################################..........",
    "........###############################################################........",
    "......###################################################################......",
    ".....#####################################################################.....",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    "..######o#ooooooooooooooooooooooooooooo#ooooooooooooooooooo#o#o#o#o#o#o######..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    ".#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..",
    "..##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######...",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....",
    ".....#####################################################################.....",
    "......###################################################################......",
    "........###############################################################........",
    "..........###########################################################..........",
    ".............#####################################################............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 21, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    for(let i=0;i<3;i++){
      const k=t-12*i,y=40*i;
      const press=pulse(k,1,4,6,10);
      const wave=pulse(k,4,10,12,19),retreat=pulse(k,0,3,4,9);
      stretch(bullet,16,24,1-.1*press,1-.2*press,0,y+R(press)*2);
      stretch(line,46,20,1+.1*(wave-retreat),1,0,y);
      if(press>.4)glint(13,18+y,R(7*press));
      if(k>=6&&k<18)stroke(51+(k-6)*4,y+16,59+(k-6)*4,y+16,1,'o');
    }
    return canvas;
  };
})();
return listview_mono;
},
function(){
const rightarrow_mono = (() => {
  // 右矢印　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shaft = { x: 0, y: 31, rows: [
    "..........############################################################..........",
    ".......##################################################################.......",
    "......####################################################################......",
    ".....######################################################################.....",
    "....########################################################################....",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    ".########o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.",
    ".######o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "#####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "#####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##",
    "#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".##############################################################################.",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.",
    ".##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...##########################################################################...",
    "....########################################################################....",
    ".....######################################################################.....",
    "......####################################################################......",
    ".......##################################################################.......",
    "..........############################################################.........."
  ] };

  const tip = { x: 47, y: -1, rows: [
    ".......#####...............................................................",
    ".....#########.............................................................",
    "....############...........................................................",
    "...##############..........................................................",
    "..################.........................................................",
    "..#################........................................................",
    ".######o#o#o########.......................................................",
    ".####################......................................................",
    "#######o#o#o#o########.....................................................",
    "##########o#o###########...................................................",
    "#######o#o#ooo#o#o#######..................................................",
    "########o#o#o#o###########.................................................",
    "#######o#ooo#ooo#o#o#######................................................",
    "########o#o#o#o#o###########...............................................",
    "#####o#ooooooo#ooo#o#o#######..............................................",
    "########o#ooooo#o#o###########.............................................",
    "#####o#o#ooooooo#ooo#o#o#######............................................",
    "########o#o#ooooo#o#o###########...........................................",
    "#####o#ooooooooooo#ooo#o#o########.........................................",
    "########o#o#o#ooooo#o#o############........................................",
    "#####o#o#ooooooooooooooo#o#o########.......................................",
    "########ooo#o#o#o#ooooo#o############......................................",
    "#####o#ooooooo#ooo#ooooooo#o#o########.....................................",
    "########ooo#o#o#o#o#ooooo#o############....................................",
    "#####o#o#ooooooo#ooo#ooooooo#o#o########...................................",
    "########ooo#o#o#o#o#o#ooooo#o############..................................",
    "#####o#ooooooo#ooo#ooo#ooooooo#o#o########.................................",
    "########ooo#o#o#o#o#o#o#ooooo#o#o##########................................",
    "#####o#o#ooooooo#ooo#ooo#ooooooo#o#o########...............................",
    "########o#o#o#o#o#o#o#o#o#ooooo#o#o##########..............................",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o########.............................",
    "########o#o#o#o#o#o#o#o#o#o#ooo#o#o#o##########............................",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#######..........................",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.........................",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#######........................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###########.......................",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#######......................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....................",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#######....................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###########...................",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#######..................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########................",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o########...............",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o##########..............",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########.............",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########...........",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..........",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########.........",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########........",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########.......",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########.....",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o########...",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o#############.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######..",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o########...",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o##############....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########.......",
    "########o###o###o###o###o###o###o###o###o###o#######o##############........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o########.........",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##############..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o########...........",
    "########o###o###o###o###o###o###o###o###o######################............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o########.............",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####o###############..............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o########...............",
    "########o###o###o###o###o###o###o###o######################................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o#######..................",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###############...................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#######....................",
    "########o###o###o###o###o###o###o#####o###############.....................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#######......................",
    "########o#o#o#o#o#o#o#o#o#o#o#o#####o###############.......................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o#o#######........................",
    "########o###o###o###o###o###o#####o###############.........................",
    "#####o#o#o#o#o#o#o#o#o#o#o######oo#o#o#o#o#######..........................",
    "########o#o#o#o#o#o#o#o#o#####o################............................",
    "#####o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o########.............................",
    "########o###o###o###o#######o################..............................",
    "#####o#o#o#o#o#o#o#o#o#####ooo#o#o#o########...............................",
    "########o#o#o#o#o#o#o#####o################................................",
    "#####o#o#o#o#o#o#o#o#####o#o#o#o#o########.................................",
    "########o###o###o#######o################..................................",
    "#####o#o#o#o#o#o#o####oo#o#o#o#o########...................................",
    "########o#o#o#o#o####oo################....................................",
    "#####o#o#o#o#o#####ooo#o#o#o#o########.....................................",
    "########o###o#######o################......................................",
    "#####o#o#o#o#####ooo#o#o#o#o########.......................................",
    "########o#o#####oo#################........................................",
    "#####o#o#o#o###ooo#o#o#o#o########.........................................",
    "########o#####o#################...........................................",
    "#####o#o#o#o#ooo#o#o#o#o#######............................................",
    "############oo################.............................................",
    "#####o#o#o#ooo#o#o#o#o#######..............................................",
    "############################...............................................",
    "#####o#o#o#o#o#o#o#o#######................................................",
    "##########################.................................................",
    "#######o#o#o#o#o#o#######..................................................",
    "########################...................................................",
    "#######o#o#o#o########.....................................................",
    ".####################......................................................",
    ".######o#o#o########.......................................................",
    "..#################........................................................",
    "..################.........................................................",
    "...##############..........................................................",
    "....############...........................................................",
    ".....#########.............................................................",
    ".......#####..............................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 21, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40;
    const front=2*R(4*pulse(t,4,11,13,25)),rear=2*R(2*pulse(t,8,15,19,30));
    paint(shaft,rear);
    paint(tip,front);
    for(let x=44+rear;x<61+front;x++){
      for(let y=36;y<=84;y++){
        const n=y<38?5:y<=41?3:y<=53?6:y<79?9:y===82?6:13;
        dot(x,y,shade(x,y,n));
      }
    }
    return canvas;
  };
})();
return rightarrow_mono;
},
function(){
const backtotop_mono = (() => {
  // ページの先頭へ　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stopLine = { x: 15, y: -1, rows: [
    "........###########################################################################........",
    "......###############################################################################......",
    "....###################################################################################....",
    "...#####################################################################################...",
    "..#######################################################################################..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    ".#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######.",
    ".#########################################################################################.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..#######################################################################################..",
    "...#####################################################################################...",
    "....###################################################################################....",
    "......###############################################################################......",
    "........###########################################################################........"
  ] };

  const arrow = { x: 4, y: 28, rows: [
    "....................................................#########....................................................",
    "..................................................#############..................................................",
    ".................................................###############.................................................",
    "................................................#################................................................",
    "...............................................###################...............................................",
    "..............................................########o#o#o########..............................................",
    ".............................................########o#o#o##########.............................................",
    "...........................................#######o#ooooooo#o#########...........................................",
    "..........................................#########o#o#o#o#o#o#########..........................................",
    ".........................................#######o#ooooooooooo#o#o#######.........................................",
    "........................................#########o#ooo#o#o#o#o#o#o#######........................................",
    ".......................................#######o#ooooooooooooooo#ooo#######.......................................",
    "......................................#########o#ooo#o#o#o#o#o#o#o#########......................................",
    ".....................................#######o#ooooooooooooooooooo#o#o#######.....................................",
    "....................................#########o#ooo#o#o#o#o#o#o#o#o#o#o#######....................................",
    "...................................#######o#ooooooooooooooooooooooo#ooo#######...................................",
    "..................................#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#########..................................",
    ".................................#######o#ooooooooooooooooooooooooooo#o#o#######.................................",
    "................................#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................................",
    "...............................#######o#ooooooooooooooooooooooooooooooo#ooo#######...............................",
    "..............................#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "............................########o#ooooooooooooooooooooooooooooooooooo#o#o########............................",
    "...........................##########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........................",
    "..........................########ooooooooooooooooooooooooooooooooooooooooo#ooo########..........................",
    ".........................##########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "........................########ooooooooooooooooooooooooooooooooooooooooooooo#o#o########........................",
    ".......................##########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......................",
    "......................########ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo########......................",
    ".....................########o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    "....................########ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o########....................",
    "...................########o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "..................########ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo########..................",
    ".................########o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    "................########ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########................",
    "..............#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............",
    ".............#######o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.............",
    "............#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............",
    "...........#######o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "..........#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    ".........#######ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.........",
    "........#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........",
    ".......#######ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "......#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".....#######ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.....",
    "....#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....",
    "...#######ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "..#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..",
    "..######ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######..",
    ".################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#########o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########################o#o#o######",
    "#######################################ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".########o###o###o###o###o###o###o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o######.",
    ".###################################o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###################################.",
    "..#####################################ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######################################..",
    "...#################################o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################...",
    "....#################################o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################....",
    ".....###############################o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###############################.....",
    ".......################################ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o##################################.......",
    "..............................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    "..............................#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "..............................######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######..............................",
    "..............................#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................",
    "..............................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    "..............................#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "..............................######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######..............................",
    "..............................#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................",
    "..............................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..............................",
    "..............................#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "..............................######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o######..............................",
    "..............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................",
    "..............................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..............................",
    "..............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "..............................######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o######..............................",
    "..............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................",
    "..............................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..............................",
    "..............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    "..............................######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o######..............................",
    "..............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................",
    "..............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..............................",
    "..............................#######o###o###o###o###o###o###o###o###o#o#o#########..............................",
    "..............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######..............................",
    "..............................#####################################o###############..............................",
    "..............................######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######..............................",
    "..............................#######o###o###o###o###o###o###o###o###o###o#########..............................",
    "...............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............................",
    "...............................###################################################...............................",
    "................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................................",
    "................................#################################################................................",
    ".................................###############################################.................................",
    "..................................#############################################..................................",
    "...................................###########################################...................................",
    ".....................................#######################################.....................................",
    ".......................................###################################......................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 17, 1, 1);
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
    const t=frame%44;
    const rise=3*pulse(t,3,12,13,20)+2*pulse(t,20,25,26,35);
    paint(stopLine);
    paint(arrow,0,4-2*R(rise));
    if(t>=11&&t<19){
      const x=26+8*(t-11);
      stroke(x,7,x+12,7,1,'o');
    }
    return canvas;
  };
})();
return backtotop_mono;
},
function(){
const prohibition_mono = (() => {
  // 禁止　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };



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

  const { round:R, abs, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    const press=pulse(t,4,10,11,17)-.24*pulse(t,17,20,20,25);
    const scale=1-.09*press,limit=R(62*scale);
    for(let y=-limit;y<=limit;y++){
      for(let x=-limit;x<=limit;x++){
        const u=x/scale,v=y/scale,r=sqrt(u*u+v*v);
        const stripe=abs(u-v)/Math.SQRT2;
        if(r>62||r<35&&stripe>12.5)continue;
        let color='#';
        if(r<58&&(r>39||stripe<9)){
          const light=u+v;
          let n=light<-34?5:light>38?10:8;
          if(r>55&&light>0||r<43&&light<0&&stripe>11)n=13;
          if(r>51&&r<55&&light<-44)n=1;
          if(r<53&&u-v<-4&&stripe<9)n=12;
          if(r<51&&u-v>5&&stripe<8)n=4;
          if(r>51&&r<54&&u<-14&&v<-22)n=0;
          if(t>=22&&t<45&&stripe<9){
            const glow=abs(light+110-6.8*(t-22));
            if(glow<11)n=glow<5?0:2;
          }
          color=shade(x,y,n);
        }
        dot(x+60,y+60,color);
      }
    }
    return canvas;
  };
})();
return prohibition_mono;
},
function(){
const stopwatch_mono = (() => {
  // ストップウォッチ　12fps・96コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const button = { x: 36, y: -1, rows: [
    ".....#######################################.....",
    "...###########################################...",
    "..#############################################..",
    ".###############################################.",
    ".####ooooooooooooooooooooooooooooooooooooooo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "#####o###o###o###o###o###o###o###o###o###o#######",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "#####o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".######o###o###o###o###o###o###o###o###o###o####.",
    ".###############################################.",
    "..#############################################..",
    "...###########################################...",
    ".....##########o#ooooo#o#o#o#o#o#o##########.....",
    "............####ooooooo#o#o#o#o#o####............",
    "............###o#ooooo#o#o#o#o#o#o###............",
    "............####ooooooo#o#o#o#o#o####............",
    "............###o#ooooo#o#o#o#o#o#o###............",
    "............####ooooooo#o#o#o#o#o####............",
    "............###o#ooooo#o#o#o#o#o#o###............",
    "............####ooooooo#o#o#o#o#o####............",
    "............###o#o#o#o#o#o#o#o#o#o###............",
    "............####o#o#o#o#o#o#o#o#o####............",
    "............###o#o#o#o#o#o#o#o#o#o###............",
    "............####o#o#o#o#o#o#o#o#o####............",
    "............###o#o#o#o#o#o#o#o#o#o###............",
    "............#########################............",
    ".............#######################.............",
    "..............#####################.............."
  ] };

  const watch = { x: 7, y: 6, rows: [
    ".........................................................................................##.....................",
    "......................................................................................########..................",
    ".....................................................................................##########.................",
    "....................................................................................#####o######................",
    "...................................................................................###o#o#ooo####...............",
    "..................................................................................###o#o#ooooo#####.............",
    "..................................................................................####o#o#ooooo#####............",
    "..................................................................................###o#o#o#ooooo#####...........",
    ".................................................................................###o#o#o#o#ooooo#####..........",
    "..................................................................................###o#o#o#o#ooooo#####.........",
    ".....................................................#............................####o#o#o#o#ooooo#o###........",
    "...........................................#####################..................###o#o#o#o#o#ooooo#o###.......",
    ".......................................#############################...............###o#o#o#o#o#ooooo#o###......",
    "....................................###################################............####o#o#o#o#o#ooooo#o###.....",
    "..................................#######################################.........######o#o#o#o#o#ooooo#o###....",
    "...............................################ooo#ooo#ooo#o################.....####o###o#o#o#o#o#ooooo#o###...",
    ".............................#############o#o#ooooooooooooooo#o#o#############..####o#oo####o#o#o#o#ooooo#o###..",
    "...........................############ooooooooooooooooooooooooooooo###############o#oooo####o#o#o#o#o#ooo#o###.",
    "..........................##########o#ooooooooooooooooooooooooooooo#o#o###########o#ooooo#o###o#o#o#o#o#ooo####.",
    "........................###########ooooooooooooooooooooooooooooooooooo#oo##########ooooooo#o###o#o#o#o#o#o#o###.",
    ".......................#########o#ooooooooooooooooooooooooooooooooooo#o#o#o########oooo#o#o#o###o#o#o#o#o#o#o###",
    "......................########ooooooooooooooooooooooooooooooooooooooooooooooo#######oooo#ooo#o###o#o#o#o#o#o###.",
    "....................########o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#######o#o#o#o#o###o#o#o#o#o####.",
    "...................########ooooooooooooooo#o###################ooo#ooo#ooo#ooo#o#######ooo#ooo#o###o#o#o#o#o###.",
    "..................########ooooooooooo#o#o#########################o#o#o#o#o#o#o#o#######o#o#o#o#####o#o#o#o###..",
    ".................#######oooooooooooooo#######ooooooooooooooooo#######oooooooooooooo######ooo#oo########o#####...",
    "................########ooooooooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#######o#o#####.#########....",
    "...............########ooooooo#ooo#####ooo#ooo#o###########ooo#ooo#o#####o#ooo#ooo#ooo#####ooo###...#######.....",
    "..............########ooooooo#o#####o#o#o#o#o#o#o###########o#o#o#o#o#o#####o#o#o#o#o#o#####o####......#........",
    ".............######oooooooooooo###ooooooooooooo#oo########o#ooooooooooooo###ooooooooooo#########................",
    "............######o#ooooooo#o#####o#o#o#o#ooooo#oo#######oo#ooooo#o#o#o#o#####o#o#o#o#o#o######.................",
    "............#######ooooooo#o###ooo#ooo#oo#ooooo#ooo######oo#ooooo#oooo#ooo#o###ooo#ooo#ooo#####.................",
    "...........#######ooooooo#o###o#o#o#oooooo#oooooooo#####oooooooo#oooooo#o#o#o###o#o#o#o#o#######................",
    "..........######oooooooooo###ooooooo#ooooo#ooooooooo###ooooooooo#ooooo##oooooo###oooooooooo######...............",
    ".........#######ooooooo#o###o#o#oooo#ooooooooooooooo###ooooooooooooooo#oooo#o#o###o#o#o#o#o#######..............",
    ".........######ooooooo#o###ooo#oooooo#oooooooooooooo###oooooooooooooo#oooooooo#oo##ooo#ooo#o######..............",
    "........######ooooooo#o###o#o#o#oooooooooooooooooooo###oooooooooooooooooooo#o#o#o###o#o#o#o########.............",
    ".......######ooooooooo##ooooooo#ooooooooooooooooooooo#ooooooooooooooooooooo#ooooooo##ooooooo#o######............",
    ".......#####ooooooo#o###o#o#oooo#ooooooooooooooooooooooooooooooooooooooooo#oooo#o#o###o#o###o#######............",
    "......######ooooo##o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#######...........",
    "......######oooo##o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####o###o######...........",
    ".....######ooooo#oo##ooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo###o#o#o#o######..........",
    ".....#####ooooo#######o#oooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#oooo#o#######o###o#####..........",
    ".....######oooo#oo##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o######..........",
    "....######oooo##o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o########.........",
    "....#####ooooo#oo##oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo###o#o#o#o#####.........",
    "...#####ooooo#####o#o######ooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o###o###o#######........",
    "...#####ooooo##o###oooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####oo#oo##o#o#o#o######........",
    "...#####ooooo#o###o#oooo######ooooooooooooooooooooooooooooooooooooooooooooooo######oooo#o#####o###o#####........",
    "..#####ooooo#oo##ooooooooo#####ooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooo###o#o#o#######.......",
    "..######oooo##o###o#oooooooo####ooooooooooooooooooooooooooooooooooooooooooo####oooooooo#o###o###o########.......",
    "..#####ooooo#o##oo#o##oooooooo#ooooooooooooooooooooooooooooooooooooooooooooo#oooooooo##ooo###o#o#o#o#####.......",
    "..####ooooo#####o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo#o###o###o######.......",
    ".#####ooooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o######......",
    ".#####ooooooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o###o#####......",
    ".######oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o######......",
    ".#####ooooooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o#######......",
    ".####oooooooo##oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooo###o#o#o######......",
    ".#####ooooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#####......",
    ".####o#ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o######......",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#######......",
    ".####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o######......",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#####......",
    "#####o#ooo#o###ooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#oo##o#o#o#o#####.....",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#######......",
    ".####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o######......",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#####......",
    ".####o#ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#ooo####......",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#o#####......",
    ".####oooooooo##oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooo###o#o#ooo####......",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#####......",
    ".######ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#oo#####......",
    ".#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#o#####......",
    ".#####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#oooo#####......",
    "..####o#o#o#o###o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo#o#####o#o#o####.......",
    "..#####ooo#ooo##oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###o#o#o#oo####.......",
    "..######o#o#o#o###oooooooooo###ooooooooooooooooooooooooooooooooooooooooooooo###oooooooooo#####o###o######.......",
    "..#####oooooooo##oooooooooo#####ooooooooooooooooooooooooooooooooooooooooooo######ooooooooo###o#o#ooo#####.......",
    "...#####o#o#o#o###ooooooo######ooooooooooooooooooooooooooooooooooooooooooooo######ooooooo###o###o#o#####........",
    "...#####oo#ooo#o###oooo######oooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooo##o#o#ooo######........",
    "...#####o#o#o#o###o#oo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oo#o#####o#o#o#####........",
    "....#####oooooooo##ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo###o#o#oooo####.........",
    "....######o#o#o#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####o###o######.........",
    ".....######ooo#ooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#ooo####..........",
    ".....#####o#o#o#o#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#####o###o#o#####..........",
    ".....######ooooo#o###ooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo###o#o#oooo#####..........",
    "......######o###o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#o######...........",
    "......#######o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooo#######...........",
    ".......#######o###o#####oooooooo#ooooooooooooooooooooooooooooooooooooooooo#oooooooo###o###o#o#o#####............",
    ".......######o#o#o#o#o##ooooooo#ooooooooooooooooooooo#ooooooooooooooooooooo#ooooooo##o#o#o#ooo######............",
    "........########o###o#####ooooo#oooooooooooooooooooo###oooooooooooooooooooo#ooooo###o###o#o#o######.............",
    ".........######o#o#o#o#o###oooooooooo#oooooooooooooo###oooooooooooooo#ooooooooooo##o#o#o#o#oo#####..............",
    ".........#########o###o#####oooooooo#ooooooooooooooo###ooooooooooooooo#oooooooo###o###o###o#######..............",
    "..........#######o#o#o#o#o###ooooooo#ooooo#ooooooooo###ooooooooo#ooooo##oooooo###o#o#o#oooo######...............",
    "...........#########o###o#####oooooooooooo#ooooooooo###ooooooooo#oooooooooooo###o###o###o#o#####................",
    "............#######o#o#o#o#o###oooooooooo#ooooo#oooo###oooo#ooooo#oooooooooo###o#o#o#o#ooo#####.................",
    "............##########o###o######oooooooo#ooooo#oooo###oooo#ooooo#oooooooo####o###o###o#o######.................",
    ".............########o#o#o#o#o####ooooooooooooo#oooo###oooo#ooooooooooooo####o#o#o#ooooo######..................",
    "..............##########o###o#######oooooooooooooooo###oooooooooooooooo#####o###o###o#o######...................",
    "...............########o#o#o#o#o#o#####oooooooooooooo#oooooooooooooo#####o#o#o#o#o#ooo######....................",
    "................##########o###o###o######ooooooooooooooooooooooooo########o###o#o#o#o######.....................",
    ".................########o#o#o#o#o#o#o#######ooooooooooooooooo#######o#o#o#o#oooooo#######......................",
    "..................##########o###o###o###o############o##############o###o###o#o#o########.......................",
    "...................########o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#ooo#oo#######........................",
    "....................##########o###o###o###o###o###o###o###o###o###o###o###o#o#o########.........................",
    "......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo########...........................",
    ".......................#########o###o###o###o###o###o###o###o###o###o#o#o#o#########............................",
    "........................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#########.............................",
    "..........................############o#o#o#o#o###o###o###o#o#o#o#o#o#o##########...............................",
    "...........................#############ooooooooooooooooooooooooooooo###########................................",
    ".............................#############o#o#o#o#o#o#o#o#o#o#o#o#############..................................",
    "...............................################ooo#ooo#ooo#o################....................................",
    "..................................#######################################.......................................",
    "....................................###################################.........................................",
    ".......................................#############################............................................",
    "...........................................#####################................................................",
    ".....................................................#.........................................................."
  ] };

  const pin = { x: 52, y: 61, rows: [
    "........#........",
    ".....#######.....",
    "....#########....",
    "...###########...",
    "..####o#o#o####..",
    ".####ooo#o#o####.",
    ".###ooooo#o#o###.",
    ".####ooo###o####.",
    "####o#o#o#o#o####",
    ".####o#o#o#o####.",
    ".###o#o#o#o#o###.",
    ".######o###o####.",
    "..####o#o#o####..",
    "...###########...",
    "....#########....",
    ".....#######.....",
    "........#........"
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

  const { round:R, sin, cos, PI, floor, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%96;
    const down=pulse(t,3,6,8,11)+pulse(t,77,80,82,85);
    paint(button,0,2*R(3*down));
    paint(watch);
    const steps=max(0,min(36,floor((t-7)/2)));
    const a=steps*PI/18,x=sin(a),y=-cos(a);
    stroke(60-9*x,69-9*y,60+28*x,69+28*y,2);
    paint(pin);
    return canvas;
  };
})();
return stopwatch_mono;
},
function(){
const pricetag_mono = (() => {
  // 値札　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tag0 = { x: 5, y: -2, rows: [
    ".......................................................................................................##.............",
    "...............................................................................................############...........",
    ".......................................................................................#####################..........",
    "...............................................................................##############################.........",
    ".......................................................................#######################################........",
    "...............................................................################################################.......",
    "............................................................########################################o#o#o######.......",
    "..........................................................#################################o#o#o#o#ooooo#o######......",
    ".........................................................###########################o#o#o#ooooooooooo#o#o#o#####......",
    "........................................................###################ooo#ooo#ooooooooooooooooooooooo######......",
    ".......................................................#############o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.....",
    "......................................................#######o#o#o#ooooooooooooooooooooooooooooooooooooo#o#######.....",
    ".....................................................#######o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o######.....",
    ".....................................................######ooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    "....................................................######o#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o######.....",
    "...................................................########oooooooooooooooooooo##ooooooo##oooooooooooooo#o#o#####.....",
    "...................................................#######ooooooooo#o#o#o#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o######.....",
    "..................................................######ooooooooooooooooooo#ooooooooooooooooo#oooooooooooo#o#####.....",
    ".................................................#######ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#######....",
    "................................................#######ooooooooooooooooo##ooooooooooooooooooooo##ooooooo#o#o######....",
    "...............................................#######ooooooooooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#######....",
    "...............................................######o#oooooooooooooooo#oooooooo#########o#oooooo#oooooooo#o######....",
    "..............................................######o#ooooooooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o#####....",
    ".............................................######o#oooooooooooooooo#oooooo#################ooooo##oooooo#o######....",
    "............................................########ooooooooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o#####....",
    "............................................#######ooooooooooooooooooooooo#######.......#######o#o##oooooo#oo#####....",
    "...........................................#######o#ooooooo#ooo#ooo###ooo#o####...........####o###o###o#o#o#o######...",
    "..........................................#######ooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#######...",
    ".........................................#######ooooooooo#ooo#ooo#o#ooooo#####.............#####o#o###o#o#o#o######...",
    "........................................#######ooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######...",
    "........................................######o#ooooooo#ooo#ooo#o#o#o#o#o#####.............#######o###o###o#o######...",
    ".......................................######o#oooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#o#####...",
    "......................................######o#ooooooo#ooo#ooo#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######...",
    ".....................................#######oooooooooooooooooooooooooooooo####.............####o#o###ooo#o#ooo#####...",
    ".....................................#######ooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o#o#o#o#######..",
    "....................................#######ooooooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#o######..",
    "...................................#######ooooooo#ooo#ooo#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o#######..",
    "..................................######ooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooooo#ooo######..",
    ".................................#######ooooooooooo#ooo#o#o#o#o#o#o#o#####o#########.#########o#####o#o#o#o#o#o#####..",
    ".................................######oooooooooooooooooooooooooooooo####o#o#################o#o####oooooo#o#o######..",
    "................................######ooooooooooo#ooo#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o#o#####..",
    "...............................######o#oooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooooo#ooo######..",
    "..............................########ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o###o######.",
    ".............................########ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooooo#o#o#######.",
    ".............................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o######.",
    "............................#######oooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooooo#o#o#######.",
    "...........................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o###o######.",
    "..........................#######oooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooooo#o#o#o#####.",
    "..........................######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "........................######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    ".......................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######",
    "......................########ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "......................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######.",
    ".....................#######ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######..",
    "....................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...",
    "....................######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######....",
    "...................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######.....",
    "..................######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########.....",
    ".................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######......",
    "................########ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.......",
    "...............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.......",
    "...............#######ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######........",
    "..............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.........",
    ".............#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######..........",
    "............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo######...........",
    "............######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######............",
    "...........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########............",
    "..........######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######.............",
    ".........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######..............",
    "........########ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######..............",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...............",
    ".......#######ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######................",
    "......######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######.................",
    ".....#######ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#######..................",
    "....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...................",
    "....######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########...................",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######....................",
    "..######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.....................",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######......................",
    ".#######ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######......................",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo######.......................",
    "######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######........................",
    "#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.........................",
    ".#######ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########.........................",
    ".########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo#######..........................",
    "..########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######...........................",
    "...########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######............................",
    ".....#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............................",
    "......#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######..............................",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######..............................",
    "........#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...............................",
    "..........########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######................................",
    "...........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########................................",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########.................................",
    "..............#########ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..................................",
    "...............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######...................................",
    "................########oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######....................................",
    ".................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o######.....................................",
    "...................########ooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.....................................",
    "....................########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######......................................",
    "......................#######o#ooooooooooooooooooooooooooooooooooooo#o#oo######.......................................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.......................................",
    "........................#########ooooooooooooooooooooooooooooooooo#o#o########........................................",
    ".........................#########ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######.........................................",
    "..........................#########ooooooooooooooooooooooooooooo#o#ooo######..........................................",
    "............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######...........................................",
    ".............................########ooooooooooooooooooooooooo#o#o#o#######...........................................",
    "..............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................................",
    "................................########oooooooooooooooooooooo#ooo#######.............................................",
    ".................................#########o#o#o#o#o#o#o#ooo###o#o#######..............................................",
    "..................................#########ooooooooooooooooo#o#o########..............................................",
    "....................................########o#o#o#o#o#ooo#o#o#o########...............................................",
    ".....................................########ooooooooooooo#o#o#o######................................................",
    "......................................########o#o#o#ooo#o#o#o#o######.................................................",
    ".......................................########o#o#ooooo#o#o#o######..................................................",
    "........................................##########ooo#o#o#o#o#######..................................................",
    "..........................................#########ooo#o#o#oo######...................................................",
    "...........................................#########o#o###o#######....................................................",
    ".............................................########ooo#o#######.....................................................",
    "..............................................########o#o#######......................................................",
    "...............................................########oo#######......................................................",
    "................................................########o######.......................................................",
    "..................................................############........................................................",
    "...................................................##########.........................................................",
    "....................................................########..........................................................",
    "......................................................#####...........................................................",
    "........................................................#............................................................."
  ] };

  const tag1 = { x: 3, y: -1, rows: [
    "......................................................................................................######...........",
    "..........................................................................................####################.........",
    "................................................................................################################.......",
    ".....................................................................############################################......",
    "...............................................................###################################################.....",
    ".............................................................#####################################################.....",
    "............................................................#####################################o#o#o#o#o#o#######....",
    "...........................................................###########################o#o#o#o#o#ooooooooo#o#o######....",
    "..........................................................#################o#ooo#ooo#ooooooooooooooooooooooo#o#####....",
    ".........................................................#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######....",
    "........................................................#######o#ooooooooooooooooooooooooooooooooooooooooo#o#o#####....",
    "........................................................######o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o######....",
    ".......................................................######ooooooooooooooooooooooooooooooooooooooooooooooo#o#####....",
    "......................................................######o#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#######...",
    ".....................................................######o#oooooooooooooooooooo##ooooooo##oooooooooooooo#o#o######...",
    "....................................................########ooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#######...",
    "...................................................#######ooooooooooooooooooo#ooooooooooooooooo#oooooooooooo#o######...",
    "..................................................########ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#######...",
    "..................................................#######ooooooooooooooooo##ooooooooooooooooooooo##ooooooooo#o######...",
    ".................................................#######ooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o#####...",
    "................................................######ooooooooooooooooooo#oooooooo#########o#oooooo#oooooooo#oo#####...",
    "...............................................#######ooooooooooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o#####...",
    "..............................................#######oooooooooooooooooo#oooooo#################ooooo##oooooo#o######...",
    ".............................................#######o#ooooooooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o#####...",
    ".............................................######o#ooooooooooooooooooooooo#######.......#######o#o##oooooo#oo######..",
    "............................................######o#ooooooooo#ooo#ooo###ooo#o####...........####o###o###o#o#o#o######..",
    "...........................................######o#ooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#######..",
    "..........................................########ooooooooo#ooo#ooo#o#ooooo#####.............#####o#o###o#o#o#o######..",
    "..........................................#######ooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######..",
    ".........................................#######o#ooooooo#ooo#ooo#o#o#o#o#o#####.............#######o###o###o#o######..",
    "........................................#######oooooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#o#####..",
    ".......................................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######..",
    "......................................#######ooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#ooo#####..",
    ".....................................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o###o#o######..",
    "....................................#######ooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#o######.",
    "....................................######ooooooooo#ooo#ooo#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o#######.",
    "...................................######oooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooooo#ooo######.",
    "..................................######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#####o#########.#########o#####o#o#o#o#o#######.",
    ".................................######o#oooooooooooooooooooooooooooooo####o#o#################o#o####oooooo#o#o######.",
    "................................########ooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o#######.",
    "...............................#######ooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooooo#ooo######.",
    "..............................########ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#####.",
    "..............................#######ooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooooo#o#o######.",
    ".............................#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####.",
    "............................######ooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooooo#ooo######.",
    "...........................#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o###o######",
    "..........................#######oooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooooo#o#o#######",
    "..........................######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######",
    "........................######o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    ".......................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######",
    "......................########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######.",
    ".....................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######.",
    "....................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######..",
    "...................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######....",
    ".................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########....",
    "................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########.....",
    "................######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######......",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.......",
    "..............######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######........",
    ".............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.........",
    "............########ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######.........",
    "...........#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######..........",
    "...........#######ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######...........",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######............",
    ".........#######ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######.............",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo######..............",
    "........######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######...............",
    ".......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########...............",
    "......######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######................",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######.................",
    "....######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######..................",
    "...########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######..................",
    "..########ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######...................",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######....................",
    ".#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######.....................",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######......................",
    "######ooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######.......................",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo########.......................",
    ".#######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########........................",
    "..#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########.........................",
    "...#########ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######..........................",
    "....#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######...........................",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######............................",
    ".......########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.............................",
    "........########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######.............................",
    ".........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######..............................",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######...............................",
    "............#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######................................",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######.................................",
    "..............########oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######.................................",
    "...............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########..................................",
    "................#########ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######...................................",
    ".................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######....................................",
    "...................########ooooooooooooooooooooooooooooooooooooooooooo#o#ooo######.....................................",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######......................................",
    ".....................########ooooooooooooooooooooooooooooooooooooooo#o#o#o#######......................................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................",
    "........................#######ooooooooooooooooooooooooooooooooooo#o#ooo#######........................................",
    ".........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######.........................................",
    "..........................#########ooooooooooooooooooooooooooooo#o#o#o#######..........................................",
    "...........................#########ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######...........................................",
    ".............................########ooooooooooooooooooooooooooo#o#o########...........................................",
    "..............................########o#o#o#o#o#o#o#o#o#o#ooo###o#o########............................................",
    "...............................########ooooooooooooooooooooooo#o#o#o######.............................................",
    "................................########ooo#o#o#o#o#o#o#ooo#o#o#o#o######..............................................",
    ".................................########ooooooooooooooooooo#o#o#o######...............................................",
    "..................................########o#o#o#o#o#o#ooo#o#o#o#o######................................................",
    "....................................#######o#ooooooooooooo#o#o#o######.................................................",
    ".....................................#########o#o#o#ooo#o#o#o#o#######.................................................",
    "......................................########oooooooooo#o#o#oo######..................................................",
    ".......................................#########o#ooo#o#o###o#######...................................................",
    "........................................#########ooooo#o#o#o#######....................................................",
    "..........................................########o#o#o#o#o########....................................................",
    "...........................................########ooooo#oo#######.....................................................",
    "............................................########o#o#o########......................................................",
    "..............................................#######o#o#o######.......................................................",
    "...............................................#######o#o######........................................................",
    "................................................#######o######.........................................................",
    ".................................................#############.........................................................",
    "..................................................###########..........................................................",
    "...................................................#########...........................................................",
    ".....................................................######............................................................",
    ".......................................................##.............................................................."
  ] };

  const tag2 = { x: 2, y: 0, rows: [
    "...............................................................................................###############.........",
    "..............................................................................##################################.......",
    ".................................................................#################################################.....",
    "...............................................................####################################################....",
    "..............................................................######################################################...",
    ".............................................................###########################################o#o#o#######...",
    "............................................................###########################o#o#o#o#o#o#o#o#ooo#o#o#######..",
    "...........................................................############oo#ooo#ooo#ooo#ooooooooooooooooooooooo#o######..",
    "..........................................................#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######..",
    ".........................................................#######o#ooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "........................................................#######o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#######..",
    ".......................................................#######ooooooooooooooooooooooooooooooooooooooooooooooo#o######..",
    "......................................................#######o#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#######..",
    "......................................................######o#oooooooooooooooooooo##ooooooo##oooooooooooooooo#o######..",
    ".....................................................######o#ooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o#####..",
    "....................................................######oooooooooooooooooooo#ooooooooooooooooo#oooooooooooo#oo#####..",
    "...................................................######o#ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o#####..",
    "..................................................########ooooooooooooooooo##ooooooooooooooooooooo##ooooooooo#o######..",
    ".................................................########ooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o#####..",
    "................................................#######ooooooooooooooooooo#oooooooo#########o#oooooo#oooooooo#oo#####..",
    "...............................................########ooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o######.",
    "...............................................#######oooooooooooooooooo#oooooo#################ooooo##oooooo#o#######.",
    "..............................................#######ooooooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o######.",
    ".............................................######oooooooooooooooooooooooooo#######.......#######o#o##oooooo#oo######.",
    "............................................#######ooooooooooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o######.",
    "...........................................#######ooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#######.",
    "..........................................#######ooooooooooo#ooo#o#o#o#ooooo#####.............#####o#o###o#o#o#o######.",
    ".........................................#######ooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######.",
    "........................................#######ooooooooooo#ooo#ooo#o#o#o#o#o#####.............#######o###o###o#o######.",
    ".......................................#######o#oooooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#o#####.",
    ".......................................######o#ooooooooo#ooo#ooo#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######.",
    "......................................######o#ooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#ooo#####.",
    ".....................................######o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o###o#o######.",
    "....................................######o#ooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#o#####.",
    "...................................########ooooooooo#ooo#ooo#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######.",
    "..................................########oooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#ooo#####.",
    ".................................########o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o######.",
    "................................########oooooooooooooooooooooooooooooooo####o#o#################o#o####oooooo#o#o######",
    "................................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o#######",
    "...............................#######oooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooooo#ooo######",
    "..............................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#######",
    ".............................#######ooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooooo#o#o######",
    "............................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######",
    "...........................#######oooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooooo#ooo######",
    "..........................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#######",
    ".........................#######oooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooooo#o#o######",
    "........................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    ".......................######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "......................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    ".....................######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "....................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######",
    "...................########ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######.",
    "..................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.",
    ".................########ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######...",
    "................#######ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######....",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.....",
    "..............#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########.....",
    ".............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo########......",
    "............#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########.......",
    "...........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######........",
    "..........#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.........",
    "..........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..........",
    ".........######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######...........",
    "........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######............",
    ".......######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.............",
    "......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.............",
    ".....########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######..............",
    "....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...............",
    "...########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######................",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo######.................",
    "..#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######..................",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...................",
    ".######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######....................",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######....................",
    "#######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.....................",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########......................",
    ".########ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######.......................",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######........................",
    "...########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######.........................",
    "....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..........................",
    "......#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######...........................",
    ".......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######...........................",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######............................",
    ".........#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.............................",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............................",
    "...........########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######...............................",
    "............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######................................",
    "..............########ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.................................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................................",
    "................#######oooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######...................................",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########...................................",
    "..................########ooooooooooooooooooooooooooooooooooooooooooo#o#o#o########....................................",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########.....................................",
    "....................########ooooooooooooooooooooooooooooooooooooooooo#ooo########......................................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o######.......................................",
    ".......................#######ooooooooooooooooooooooooooooooooooooo#o#o#o######........................................",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.........................................",
    ".........................#######ooooooooooooooooooooooooooooooooo#o#o#o######..........................................",
    "..........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######..........................................",
    "...........................#######o#ooooooooooooooooooooooooooo#o#o#o#######...........................................",
    "............................#########o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######............................................",
    "..............................########ooooooooooooooooooooooo#o#o#o#######.............................................",
    "...............................########o#o#o#o#o#o#o#o#ooo#o#o#o#o#######..............................................",
    "................................########ooooooooooooooooooo#o#o#o#######...............................................",
    ".................................########ooo#o#o#o#o#ooo#o#o#o#o#######................................................",
    "..................................########ooooooooooooooo#o#o#oo######.................................................",
    "...................................########o#o#o#o#ooo#o#o###o#######..................................................",
    "....................................########ooooooooooo#o#o#o########..................................................",
    ".....................................########ooo#ooo#o#o#o#o########...................................................",
    ".......................................#######ooooooooo#o#oo#######....................................................",
    "........................................#######o#o#o#o###o########.....................................................",
    ".........................................#######ooooo#o#o#o######......................................................",
    "..........................................#######ooo#o#o#o######.......................................................",
    "...........................................#######ooo#ooo######........................................................",
    "............................................#######o#o#o######.........................................................",
    ".............................................#########o#######.........................................................",
    "..............................................###############..........................................................",
    "...............................................#############...........................................................",
    "................................................###########............................................................",
    "..................................................########.............................................................",
    "...................................................######..............................................................",
    ".....................................................##................................................................"
  ] };

  const tag3 = { x: 0, y: 0, rows: [
    ".........................................................................................................#######.........",
    ".........................................................................#########################################.......",
    "...................................................................#################################################.....",
    ".................................................................####################################################....",
    "................................................................######################################################...",
    "...............................................................#######################################################...",
    "..............................................................###########################o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".............................................................#######ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#oo#####..",
    "............................................................#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####..",
    "...........................................................#######o#ooooooooooooooooooooooooooooooooooooooooooo#o######..",
    "..........................................................#######o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####..",
    ".........................................................#######ooooooooooooooooooooooooooooooooooooooooooooooo#oo#####..",
    "........................................................#######o#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".......................................................#######o#oooooooooooooooooooo##ooooooo##oooooooooooooooo#o#######.",
    "......................................................#######o#ooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o######.",
    ".....................................................#######oooooooooooooooooooo#ooooooooooooooooo#oooooooooooo#oo######.",
    "....................................................#######o#ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o######.",
    "...................................................#######o#ooooooooooooooooo##ooooooooooooooooooooo##ooooooooo#o#######.",
    "...................................................######o#ooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o######.",
    "..................................................######oooooooooooooooooooo#oooooooo#########o#oooooo#oooooooo#oo######.",
    ".................................................######o#ooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o######.",
    "................................................######o#oooooooooooooooooo#oooooo#################ooooo##oooooo#o#######.",
    "...............................................######o#ooooooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o######.",
    "..............................................######ooooooooooooooooooooooooooo#######.......#######o#o##oooooo#oo######.",
    ".............................................########ooooooo#ooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o######.",
    "............................................########ooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#######.",
    "...........................................########ooooooo#ooo#ooo#o#o#o#ooooo#####.............#####o#o###o#o#o#o######.",
    "..........................................#######oooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######.",
    ".........................................########ooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o###o#o######.",
    "........................................########oooooooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#o#####.",
    ".......................................########ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######.",
    "......................................#######oooooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#ooo#####.",
    ".....................................########ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#####.............#######o###o###o#o######.",
    "....................................########ooooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#o#####.",
    "...................................########ooooooooooo#ooo#o#o#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######.",
    "...................................######ooooooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#ooo#####.",
    "..................................#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o######.",
    ".................................#######oooooooooooooooooooooooooooooooooo####o#o#################o#o####oooo#o#o#o#####.",
    "................................#######ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o######.",
    "...............................######ooooooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooo#o#ooo#####.",
    "..............................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#o######.",
    ".............................#######ooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#o#####.",
    "............................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o######.",
    "...........................#######oooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooo#o#ooo#####.",
    "..........................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o###o#o######.",
    ".........................#######oooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooooo#o#o######",
    "........................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "......................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".....................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "....................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo######",
    "...................######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######.",
    "..................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.",
    ".................######o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######..",
    "................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######...",
    "...............######o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######....",
    "..............######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########....",
    ".............########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########.....",
    "............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo########......",
    "...........########o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########.......",
    "..........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########........",
    ".........########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo########..........",
    ".......########o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o########...........",
    "......########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########............",
    ".....########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    ".....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo########..............",
    "....#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o########...............",
    "...#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########................",
    "..#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.................",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..................",
    ".######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o######...................",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######....................",
    ".######o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######....................",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.....................",
    "..#######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#######......................",
    "...#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.......................",
    "....#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######........................",
    "......#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.........................",
    ".......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######..........................",
    "........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...........................",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######............................",
    "..........#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.............................",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######..............................",
    "............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...............................",
    ".............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######................................",
    "..............#######oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo######.................................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######..................................",
    "................########ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######...................................",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...................................",
    "..................#######oooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######....................................",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.....................................",
    "....................########ooooooooooooooooooooooooooooooooooooooooo#o#o#o########......................................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########.......................................",
    ".......................#######ooooooooooooooooooooooooooooooooooooo#o#o#oo#######........................................",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.........................................",
    ".........................#######ooooooooooooooooooooooooooooooooo#o#o#o########..........................................",
    "..........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...........................................",
    "...........................#######ooooooooooooooooooooooooooooo#o#o#oo#######............................................",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.............................................",
    ".............................#######ooooooooooooooooooooooooo#o#o#o########..............................................",
    "..............................#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...............................................",
    "...............................#######ooooooooooooooooooooooo#o#ooo######................................................",
    "................................#######o#o#o#o#o#o#o#ooo#o#o###o#o######.................................................",
    ".................................#######ooooooooooooooooooo#o#o#o######..................................................",
    "..................................#######o#o#o#o#o#ooo#o#o#o#o#o######...................................................",
    "...................................#######o#ooooooooooooo#o#ooo#######...................................................",
    "....................................#######o#o#o#ooo#o#o###o#o#######....................................................",
    "......................................########ooooooooo#o#o#o#######.....................................................",
    ".......................................########o#o#o#o#o#o#o#######......................................................",
    "........................................########ooooo#o#ooo######........................................................",
    ".........................................########o#o###o#o#######........................................................",
    "..........................................########ooo#o#o#######.........................................................",
    "...........................................########ooo#o#######..........................................................",
    "............................................########ooo#######...........................................................",
    ".............................................########o#######............................................................",
    "..............................................##############.............................................................",
    "...............................................############..............................................................",
    "................................................##########...............................................................",
    ".................................................########................................................................",
    "..................................................######.................................................................",
    "....................................................##..................................................................."
  ] };

  const tag4 = { x: -1, y: 1, rows: [
    ".....................................................................#############################################.......",
    "...................................................................#################################################.....",
    "..................................................................###################################################....",
    ".................................................................#####################################################...",
    "................................................................#######################################################..",
    "...............................................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..............................................................#######ooooooooooooooooooooooooooooooooooooooooooo#o######.",
    ".............................................................#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######",
    "............................................................#######ooooooooooooooooooooooooooooooooooooooooooooo#o#######",
    "...........................................................#######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######",
    "..........................................................#######ooooooooooooooooooooooooooooooooooooooooooooooo#oo######",
    ".........................................................#######o#ooooooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o######",
    "........................................................#######oooooooooooooooooooooo##ooooooo##oooooooooooooooo#o#######",
    ".......................................................#######ooooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o######",
    "......................................................#######oooooooooooooooooooo#ooooooooooooooooo#oooooooooooo#oo######",
    ".....................................................#######o#ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o######",
    "....................................................#######ooooooooooooooooooo##ooooooooooooooooooooo##ooooooooo#o#######",
    "...................................................#######ooooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o######",
    "..................................................#######oooooooooooooooooooo#oooooooo#########o#oooooo#oooooooo#oo######",
    ".................................................#######o#ooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o######",
    "................................................#######oooooooooooooooooooo#oooooo#################ooooo##oooooo#o#######",
    "...............................................#######ooooooooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o######",
    "..............................................#######ooooooooooooooooooooooooooo#######.......#######o#o##oooooo#oo######",
    ".............................................#######o#ooooooo#ooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o######",
    "............................................#######ooooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#######",
    "...........................................#######ooooooooo#ooo#ooo#o#o#o#ooooo#####.............#####o#o###o#o#o#o######",
    "..........................................#######ooooooooooooooooooooooooooooooo####.............####o#o###ooooo#oo######",
    ".........................................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o###o#o######",
    "........................................#######oooooooooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#######",
    ".......................................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######",
    "......................................#######ooooooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######",
    ".....................................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.............#######o###o###o#o######",
    "....................................#######ooooooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#######",
    "...................................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######",
    "..................................#######oooooooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#oo######",
    ".................................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o######",
    "................................#######oooooooooooooooooooooooooooooooooooo####o#o#################o#o####oooo#o#o#######",
    "...............................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o######",
    "..............................#######oooooooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooo#o#oo######",
    ".............................#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#o######",
    "............................#######ooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#######",
    "...........................#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o######",
    "..........................#######oooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooo#o#oo######",
    ".........................#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o###o#o######",
    "........................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooo#o#o#######",
    ".......................#######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o######",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo######",
    ".....................#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "....................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######",
    "...................#######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo######",
    ".................#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######",
    "................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.",
    "...............#######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.",
    "..............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..",
    ".............#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...",
    "............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######....",
    "...........#######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.....",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######......",
    ".........#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######.......",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######........",
    ".......#######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.........",
    "......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..........",
    ".....#######o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...........",
    "....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######............",
    "...#######ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.............",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..............",
    ".#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...............",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######................",
    "######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.................",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..................",
    ".#######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...................",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######....................",
    "...#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.....................",
    "....######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######......................",
    ".....#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######.......................",
    "......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######........................",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.........................",
    "........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..........................",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...........................",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######............................",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.............................",
    "............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..............................",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...............................",
    "..............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######................................",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.................................",
    "................######oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######..................................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...................................",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######....................................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.....................................",
    "....................######oooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######......................................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######.......................................",
    "......................#######ooooooooooooooooooooooooooooooooooooooo#o#o#o#######........................................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.........................................",
    "........................######oooooooooooooooooooooooooooooooooooo#o#ooo#######..........................................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...........................................",
    "..........................#######ooooooooooooooooooooooooooooooo#o#o#o#######............................................",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.............................................",
    "............................######oooooooooooooooooooooooooooo#o#ooo#######..............................................",
    ".............................#######o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######...............................................",
    "..............................#######ooooooooooooooooooooooo#o#o#o#######................................................",
    "...............................#######o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.................................................",
    "................................######oooooooooooooooooooo#o#ooo#######..................................................",
    ".................................#######o#o#o#o#o#ooo#o#o###o#o#######...................................................",
    "..................................#######ooooooooooooooo#o#o#o#######....................................................",
    "...................................#######o#o#o#ooo#o#o#o#o#o#######.....................................................",
    "....................................######oooooooooooo#o#ooo#######......................................................",
    ".....................................#######o#ooo#o#o###o#o#######.......................................................",
    "......................................#######ooooooo#o#o#o#######........................................................",
    ".......................................#######o#o#o#o#o#o#######.........................................................",
    "........................................######oooo#o#ooo#######..........................................................",
    ".........................................#######o#o#o#o#######...........................................................",
    "..........................................#######ooo#o#######............................................................",
    "...........................................#######o#o#######.............................................................",
    "............................................######oo#######..............................................................",
    ".............................................#############...............................................................",
    "..............................................###########................................................................",
    "...............................................#########.................................................................",
    "................................................#######..................................................................",
    ".................................................#####...................................................................",
    "...................................................#....................................................................."
  ] };

  const tag5 = { x: -2, y: 0, rows: [
    ".......................................................................#####...............................................",
    ".....................................................................#######################################...............",
    "....................................................................################################################.......",
    "...................................................................###################################################.....",
    "..................................................................#####################################################....",
    "................................................................########################################################...",
    "...............................................................########o#o#o#o#o#o#o#o#o#o#o#############################..",
    "..............................................................########ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#######.",
    ".............................................................########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.",
    "............................................................########ooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "...........................................................########ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######",
    "..........................................................########ooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    ".........................................................########o#ooooooo#ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#######",
    "........................................................########oooooooooooooooooooooo##ooooooo##oooooooooooooooo#o#o######",
    ".......................................................########ooooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o######.",
    "......................................................########oooooooooooooooooooo#ooooooooooooooooo#oooooooooooo#ooo#####.",
    ".....................................................########o#ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o######.",
    "....................................................########ooooooooooooooooooo##ooooooooooooooooooooo##ooooooooo#o#o#####.",
    "...................................................########ooooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o######.",
    "..................................................########oooooooooooooooooooo#oooooooo#########o#oooooo#oooooooo#ooo#####.",
    ".................................................########o#ooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o######.",
    "...............................................#########oooooooooooooooooooo#oooooo#################ooooo##oooooo#o#o#####.",
    "..............................................#########ooooooooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o######.",
    ".............................................#######o#ooooooooooooooooooooooooooo#######.......#######o#o##oooooo#ooo#####.",
    "............................................#######o#ooooooooo#ooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o######.",
    "...........................................#######o#ooooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#o#####.",
    "..........................................#######o#ooooooooo#ooo#ooo#o#o#o#ooooo#####.............#####o#o###o#o#o#o######.",
    ".........................................#######o#ooooooooooooooooooooooooooooooo####.............####o#o###ooooo#ooo#####.",
    "........................................#######o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o#o#o#o######.",
    ".......................................#######o#oooooooooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#o#####.",
    "......................................#######o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######.",
    ".....................................#######o#ooooooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######.",
    "....................................#######o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.............#######o###o###o#o######.",
    "...................................#######ooooooooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#######.",
    "..................................#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######.",
    ".................................#######oooooooooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#oo######.",
    "...............................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o######.",
    "..............................########oooooooooooooooooooooooooooooooooooooo####o#o#################o#o####oooo#o#o#######.",
    ".............................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o######.",
    "............................#######ooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooo#o#oo######.",
    "...........................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#o######.",
    "..........................########ooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#######.",
    ".........................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o######.",
    "........................#######ooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooo#o#oo######.",
    ".......................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o###o#o######.",
    "......................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooo#o#o#######.",
    ".....................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "....................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo#####..",
    "...................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "..................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    ".................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...............########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#####..",
    "..............#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    ".............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..",
    "............#######o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######...",
    "...........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#######...",
    "..........#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######....",
    ".........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.....",
    "........#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######......",
    ".......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#######.......",
    "......#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######........",
    ".....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.........",
    "....#######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######..........",
    "...#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#######...........",
    "..#######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######............",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.............",
    ".######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######..............",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#######...............",
    "#######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######................",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########.................",
    ".########ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#########..................",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######....................",
    "...########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.....................",
    "....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########......................",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########.......................",
    "......######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######........................",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o########.........................",
    "........######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########..........................",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...........................",
    ".........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######............................",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########.............................",
    "...........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########..............................",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...............................",
    ".............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######................................",
    "..............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########.................................",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########..................................",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######....................................",
    ".................#######ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.....................................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#######......................................",
    "...................#######ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.......................................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........................................",
    ".....................#######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.........................................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#######..........................................",
    ".......................#######ooooooooooooooooooooooooooooooooooo#o#o#o#o#######...........................................",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######............................................",
    ".........................######oooooooooooooooooooooooooooooooooo#ooo#o#######.............................................",
    "..........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######..............................................",
    "...........................#######ooooooooooooooooooooooooooo#o#o#o#o#######...............................................",
    "............................#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#######................................................",
    ".............................######oooooooooooooooooooooooooo#ooo#o#######.................................................",
    ".............................########o#o#o#o#o#o#o#ooo#o#o###o#o#o#######..................................................",
    "..............................########ooooooooooooooooooo#o#o#o#########...................................................",
    "...............................########o#o#o#o#o#ooo#o#o#o#o#o########.....................................................",
    "................................#######oooooooooooooooo#o#ooo########......................................................",
    ".................................########o#o#o#ooo#o#o###o#o########.......................................................",
    "..................................########ooooooooooo#o#o#o########........................................................",
    "...................................########o#ooo#o#o#o#o#o########.........................................................",
    "....................................#######oooooooo#o#ooo########..........................................................",
    ".....................................######o#o#o#o###o#o########...........................................................",
    "......................................######o#ooo#o#o#o########............................................................",
    ".......................................######o#o#o#o#o########.............................................................",
    "........................................######ooo#ooo########..............................................................",
    ".........................................######o#o#o########...............................................................",
    "..........................................######o#o########................................................................",
    "...........................................######o########.................................................................",
    "............................................#############..................................................................",
    "............................................############...................................................................",
    ".............................................#########.....................................................................",
    "..............................................#######......................................................................",
    "...............................................#####.......................................................................",
    ".................................................#........................................................................."
  ] };

  const tag6 = { x: -3, y: 0, rows: [
    "........................................................................#############.......................................",
    "......................................................................################################......................",
    ".....................................................................################################################.......",
    "...................................................................####################################################.....",
    "..................................................................######################################################....",
    ".................................................................########o#o#############################################...",
    "................................................................########o#ooo#o#o#o#o#o#o#o#o#############################..",
    "...............................................................########ooooooooooooooooooooooo#ooo#ooo#ooo#oo##############.",
    "..............................................................########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######.",
    ".............................................................########ooooooooooooooooooooooooooooooooooooooooooooooo#o######",
    "...........................................................#########ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "..........................................................#########ooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    ".........................................................#########o#ooooooo#ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........................................................#########oooooooooooooooooooooo##ooooooo##oooooooooooooooooo#o######",
    ".......................................................#######o#ooooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o#######",
    "......................................................#######o#oooooooooooooooooooo#ooooooooooooooooo#oooooooooooooooo######",
    ".....................................................#######o#o#ooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o#######",
    "....................................................#######o#ooooooooooooooooooo##ooooooooooooooooooooo##ooooooooooo#o######",
    "...................................................#######o#ooooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o#######",
    "..................................................#######o#oooooooooooooooooooo#oooooooo#########o#oooooo#oooooooo#ooo######",
    ".................................................#######o#ooooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o#######",
    "...............................................########oooooooooooooooooooooo#oooooo#################ooooo##oooooo#o#o######",
    "..............................................########ooooooooooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o######.",
    ".............................................#######oooooooooooooooooooooooooooooo#######.......#######o#o##oooooo#ooo#####.",
    "............................................########ooooooooooo#ooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o######.",
    "...........................................########ooooooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#o#####.",
    "..........................................########ooooooooooo#ooo#ooo#o#o#o#ooooo#####.............#####o#o###o#o#o#o######.",
    ".........................................#######oooooooooooooooooooooooooooooooooo####.............####o#o###ooooo#ooo#####.",
    ".......................................#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o#o#o#o######.",
    "......................................#######o#oooooooooooooooooooooooooooo#ooooo####...............#####o#o##oo#o#o#o#####.",
    ".....................................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######.",
    "....................................#######ooooooooooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######.",
    "...................................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.............#######o###o###o#o######.",
    "..................................#######o#ooooooooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#######.",
    ".................................#######ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######.",
    "................................#######oooooooooooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#oo######.",
    "..............................########o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o######.",
    ".............................########oooooooooooooooooooooooooooooooooooooooo####o#o#################o#o####oooo#o#o#######.",
    "............................########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o######.",
    "...........................########oooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooo#o#oo#####..",
    "..........................########o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#o#####..",
    ".........................########ooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooo#o#o######..",
    "........................########ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####..",
    "......................#########oooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooo#o#oo#####..",
    ".....................#########o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o###o#o#####..",
    "....................#######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooo#o#o######..",
    "...................#######o#ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#######..",
    "..................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    ".................#######ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    "................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "...............#######ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..",
    "............########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    "...........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..",
    "..........########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######..",
    ".........#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#######...",
    "........########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########...",
    ".......########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########....",
    ".....#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########.....",
    "....########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#######.......",
    "...#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######........",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.........",
    ".#######ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#########..........",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo########...........",
    "######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#########............",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########.............",
    ".#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...............",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######................",
    "..######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o########.................",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########..................",
    "...#######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...................",
    "....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########....................",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o########.....................",
    "......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.......................",
    ".......#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#######........................",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#######.........................",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#######..........................",
    ".........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########...........................",
    "..........########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########............................",
    "...........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#########.............................",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#########..............................",
    ".............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########................................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########.................................",
    "...............######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo########..................................",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########...................................",
    "................#######ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########....................................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########.....................................",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo########......................................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######........................................",
    "....................#######ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.........................................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######..........................................",
    "......................######oooooooooooooooooooooooooooooooooooooo#o#o#ooo#######...........................................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#########............................................",
    ".......................########ooooooooooooooooooooooooooooooooo#o#o#o#########.............................................",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#########..............................................",
    ".........................#######oooooooooooooooooooooooooooooo#o#o#oo########...............................................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o########.................................................",
    "...........................########ooooooooooooooooooooooooo#o#o#o########..................................................",
    "............................########o#o#o#o#o#o#o#o#o#ooo#o#o#o#o########...................................................",
    ".............................######ooooooooooooooooooooooo#o#o#oo#######....................................................",
    "..............................######o#o#o#o#o#o#o#o#ooo###o#o#o########.....................................................",
    "...............................######o#ooooooooooooooooo#o#o#o########......................................................",
    "................................######ooo#o#o#ooo#o#o#o#o#o#o########.......................................................",
    ".................................######ooooooooooooo#o#ooo#o#######.........................................................",
    "..................................######o#o#ooo#o#o###o#o#o#######..........................................................",
    "..................................#######ooooooooo#o#o#o#o#######...........................................................",
    "...................................#######ooo#o#o#o#o#o#o#######............................................................",
    "....................................#######ooooo#o#ooo#########.............................................................",
    ".....................................#######o#o###o#o#########..............................................................",
    "......................................#######ooo#o#o#########...............................................................",
    ".......................................#######ooo#o########.................................................................",
    "........................................#######ooo########..................................................................",
    ".........................................#######o########...................................................................",
    ".........................................###############....................................................................",
    "..........................................#############.....................................................................",
    "...........................................###########......................................................................",
    "............................................#########.......................................................................",
    ".............................................#######........................................................................",
    "...............................................###.........................................................................."
  ] };

  const tag7 = { x: -4, y: -1, rows: [
    "..........................................................................####................................................",
    "........................................................................##################....................................",
    ".......................................................................#############################..........................",
    "......................................................................#########################################...............",
    ".....................................................................##################################################.......",
    "...................................................................######################################################.....",
    "..................................................................########o#o#o#o#o#######################################....",
    ".................................................................########o#ooooooooo#o#o#o#o#o#############################...",
    "................................................................########ooooooooooooooooooooooo#ooo#ooo#o###################..",
    "..............................................................#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#########.",
    ".............................................................#########ooooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    "............................................................#########ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######",
    "...........................................................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    ".........................................................########o#ooooooooo#ooo#ooo#o#o#o#o###o#o#o#ooo#ooo#ooo#o#o#o#o######",
    "........................................................########o#oooooooooooooooooooooo##ooooooo##oooooooooooooooooo#o#######",
    ".......................................................########o#ooooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o######",
    "......................................................########o#oooooooooooooooooooo#ooooooooooooooooo#oooooooooooooooo######.",
    ".....................................................########ooooooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#####.",
    "....................................................########ooooooooooooooooooooo##ooooooooooooooooooooo##ooooooooooo#o######.",
    "..................................................#########ooooooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o#o#####.",
    ".................................................########ooooooooooooooooooooooo#oooooooo#########o#oooooo#oooooooooooo######.",
    "................................................#########ooooooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o#######.",
    "...............................................#######o#oooooooooooooooooooooo#oooooo#################ooooo##oooooooo#o######.",
    "..............................................#######o#ooooooooooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o#######.",
    ".............................................#######ooooooooooooooooooooooooooooooo#######.......#######o#o##oooooooooo######.",
    "...........................................########o#ooooooooooo#ooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o#######.",
    "..........................................########ooooooooooooooooooooooooooooooooo#####...........#####o#o###ooooo#o#o#####..",
    "........................................#########ooooooooo#ooo#ooo#ooo#o#o#o#ooooo#####.............#####o#o###o#o#o#o######..",
    ".......................................#########ooooooooooooooooooooooooooooooooooo####.............####o#o###ooooo#ooo#####..",
    "......................................#########o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####.............#######o###o#o#o#o######..",
    ".....................................#########oooooooooooooooooooooooooooooo#ooooo####...............#####o#o##oooo#o#o#####..",
    "....................................#########ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######..",
    "...................................#######o#ooooooooooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######..",
    ".................................########o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.............#######o###o###o#o######..",
    "................................########o#ooooooooooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#######..",
    "...............................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######..",
    "..............................########oooooooooooooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#oo######..",
    ".............................########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o#####...",
    "............................########oooooooooooooooooooooooooooooooooooooooooo####o#o#################o#o####oooo#o#o######...",
    "..........................#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o#####...",
    ".........................########ooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooo#o#oo#####...",
    "........................#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#o#####...",
    ".......................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooo#o#o######...",
    "......................#######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#######...",
    "....................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooooo#o#o######...",
    "...................########o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o###o#######...",
    "..................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooo#o#o######...",
    "................#########ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#######...",
    "...............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "..............#########o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....",
    ".............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "............#######o#ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...........#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    ".........########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....",
    "........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######....",
    ".......########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######....",
    "......#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo######.....",
    ".....########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#######.....",
    "....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######......",
    "...########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.......",
    "..#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo########........",
    ".######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#########.........",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########..........",
    "#####ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#########...........",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######.............",
    ".######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o########..............",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########...............",
    "..#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o########................",
    "...######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.................",
    "....#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#######...................",
    "....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########....................",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########.....................",
    "......#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#########......................",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########........................",
    "........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.........................",
    ".........######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########..........................",
    ".........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo########...........................",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########............................",
    "...........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######..............................",
    "............#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######...............................",
    ".............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo########................................",
    "..............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#########.................................",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########..................................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#########...................................",
    "................########ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######.....................................",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o########......................................",
    "..................######ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.......................................",
    "...................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#######.........................................",
    "....................######ooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#######..........................................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#######...........................................",
    ".....................#######ooooooooooooooooooooooooooooooooooooooo#o#o#o#########............................................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########.............................................",
    ".......................######oooooooooooooooooooooooooooooooooooo#o#ooo#########..............................................",
    ".......................########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########................................................",
    "........................########ooooooooooooooooooooooooooooo#o#o#o#o########.................................................",
    ".........................########o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########..................................................",
    "..........................######ooooooooooooooooooooooooooo#o#o#ooo########...................................................",
    "...........................######o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########....................................................",
    "............................######ooooooooooooooooooooooo#o#o#o#o#######......................................................",
    ".............................######ooo#o#o#o#o#o#o#ooo#o#o#o#o#########.......................................................",
    ".............................#######ooooooooooooooooooo#o#o#oo########........................................................",
    "..............................#######o#o#o#o#o#o#ooo#o#o###o#########.........................................................",
    "...............................#######ooooooooooooooo#o#o#o#########..........................................................",
    "................................#######ooo#ooo#o#o#o#o#o#o#########...........................................................",
    ".................................#######ooooooooooo#o#o#o########.............................................................",
    "..................................#######o#o#o#o###o#o#o########..............................................................",
    "..................................########ooooo#o#o#o#o########...............................................................",
    "...................................########o#o#o#o#o#o#######.................................................................",
    "....................................######o#ooo#ooo#o#######..................................................................",
    ".....................................######o#o#o#o#########...................................................................",
    "......................................######ooo#o#########....................................................................",
    ".......................................######o#o#########.....................................................................",
    "........................................######o########.......................................................................",
    "........................................##############........................................................................",
    ".........................................############.........................................................................",
    "..........................................##########..........................................................................",
    "...........................................########...........................................................................",
    "............................................######............................................................................",
    "..............................................##.............................................................................."
  ] };

  const tag8 = { x: -5, y: -1, rows: [
    "...........................................................................#########...........................................",
    ".........................................................................###################...................................",
    "........................................................................############################...........................",
    "......................................................................######################################...................",
    ".....................................................................###############################################...........",
    "....................................................................########o#o##########################################......",
    "...................................................................########o#ooo#o#o#o#o###################################....",
    "..................................................................########o#ooooooooooooo#o#o#o#############################...",
    "................................................................#########ooooooooooooooooooooooo#ooo#ooo#####################..",
    "...............................................................#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###############.",
    ".............................................................##########ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######.",
    "............................................................########o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "...........................................................########o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "..........................................................########o#ooooooooo#ooo#ooo#ooo#o#o###o#o#o#ooo#ooo#ooo#o#o#o#o######",
    "........................................................#########o#oooooooooooooooooooooo##ooooooo##oooooooooooooooooo#o#o#####",
    ".......................................................#########ooooooooooo#ooo#ooo#o###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o######",
    "......................................................########ooooooooooooooooooooooo#ooooooooooooooooo#oooooooooooooooo#######",
    "....................................................##########ooooooooooo#ooo#ooo#o###ooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o######",
    "...................................................########o#ooooooooooooooooooooo##ooooooooooooooooooooo##ooooooooooo#o#######",
    "..................................................########o#ooooooooooo#ooo#ooo#o###ooooo#o#o###o#o#o#o#o###o#o#o#o#o#o#o######",
    ".................................................########oooooooooooooooooooooooo#oooooooo#########o#oooooo#oooooooooooo######.",
    "...............................................#########o#ooooooooooo#ooo#ooo#o###ooooo###############o#o#o###o#o#o#o#o#o#####.",
    "..............................................#########oooooooooooooooooooooooo#oooooo#################ooooo##oooooooo#o######.",
    ".............................................#########ooooooooo#ooo#ooo#ooo#o#o#ooooo#########.#########o#o###o#o#o#o#o#o#####.",
    "............................................#########ooooooooooooooooooooooooooooooo#######.......#######o#o##oooooooooo######.",
    "..........................................########o#o#ooooooo#ooo#ooo#ooo#o#o###ooo#o####...........####o###o###o#o#o#o#######.",
    ".........................................########o#ooooooooooooooooooooooooooooooooo#####...........#####o#o###ooooooo#o######.",
    "........................................########o#ooooooooo#ooo#ooo#o#o#o#o#o#ooooo#####.............#####o#o###o#o#o#o#######.",
    "......................................########oooooooooooooooooooooooooooooooooooooo####.............####o#o###ooooo#ooo#####..",
    ".....................................#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.............#######o###o#o#o#o######..",
    "....................................#########oooooooooooooooooooooooooooooooo#ooooo####...............#####o#o##oooo#o#o#####..",
    "...................................#########ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.............#####o#o###o#o#o#o######..",
    ".................................########ooooooooooooooooooooooooooooooooooooooooooo####.............####o#o###ooo#o#oo######..",
    "................................########o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.............#######o###o###o#o######..",
    "...............................########ooooooooooooooooooooooooooooooooooooooooooooo#####...........#####o#o###ooo#o#o#######..",
    ".............................#########ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o####...........####o#o#o###o#o#o#o######..",
    "............................#########oooooooooooooooooooooooooooooooooooooooooo#oo#o#######.......#######o#o##oooo#o#oo#####...",
    "...........................#########o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#########.#########o#####o#o###o#o#####...",
    "..........................#########oooooooooooooooooooooooooooooooooooooooooooo####o#o#################o#o####oooo#o#o######...",
    "........................########o#ooooooooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###############o#o#o###o#o#o#o#o#####...",
    ".......................########o#oooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#########o#o#o#o##oooooo#o#o######...",
    ".....................#########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#######...",
    "....................#########ooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o###ooooooo#o#o######...",
    "...................#########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#######...",
    "..................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o####oooooooo#o#o#o#####....",
    ".................#########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o###o######....",
    "...............########o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooo#o#o#o#####....",
    "..............########ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o######....",
    ".............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######....",
    "............########o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....",
    "..........#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######....",
    ".........#########ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".......##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.....",
    "......########o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.....",
    "....########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####.....",
    "...#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo######.....",
    "..########ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o######......",
    ".########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######......",
    ".#######ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######.......",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo########........",
    "######ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o#o#o#########.........",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########..........",
    ".#######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o########............",
    "..#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.............",
    "...#######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o########..............",
    "...########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########...............",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########.................",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#########..................",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########....................",
    "......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.....................",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o########......................",
    "........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo########.......................",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o###o#o########........................",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########..........................",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#########...........................",
    "...........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo#######.............................",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o########..............................",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########...............................",
    "..............######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o########................................",
    "..............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o########.................................",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#########...................................",
    "................#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########....................................",
    "................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########.....................................",
    ".................########ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#########......................................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o########........................................",
    "...................######ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.........................................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#######...........................................",
    ".....................######ooooooooooooooooooooooooooooooooooooooooo#o#o#oo########............................................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#########.............................................",
    "......................#######ooooooooooooooooooooooooooooooooooo#o#o#o#o#########..............................................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#########...............................................",
    ".......................#######oooooooooooooooooooooooooooooooo#o#o#o#o########.................................................",
    "........................########o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o########..................................................",
    ".........................######ooooooooooooooooooooooooooooo#o#o#o#o#######....................................................",
    "..........................######ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#########.....................................................",
    "...........................######ooooooooooooooooooooooooo#o#ooo#########......................................................",
    "...........................#######o#o#o#o#o#o#o#o#ooo#o#o###o#o#########.......................................................",
    "............................#######ooooooooooooooooooo#o#o#o#o#########........................................................",
    ".............................#######ooo#o#o#o#o#ooo#o#o#o#o#o########..........................................................",
    "..............................#######ooooooooooooooo#o#o#ooo########...........................................................",
    "...............................#######o#o#o#o#ooo###o###o#o#######.............................................................",
    "................................#######ooooooooooo#o#o#o#########..............................................................",
    "................................######o#o#o#ooo#o#o#o#o#########...............................................................",
    ".................................######ooooooooo#o#o#oo########................................................................",
    "..................................######o#o#o###o#o#o########..................................................................",
    "..................................#######ooo#o#o#o#o########...................................................................",
    "...................................#######o#o#o#o#o########....................................................................",
    "....................................######oooooo#o########.....................................................................",
    ".....................................#######o#o#########.......................................................................",
    "......................................#######o#########........................................................................",
    ".......................................###############.........................................................................",
    ".......................................#############...........................................................................",
    "........................................###########............................................................................",
    ".........................................#########.............................................................................",
    "..........................................#######..............................................................................",
    "...........................................#####...............................................................................",
    ".............................................#................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 18, 1, 1);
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
    const t=frame%64,sway=R(4*sin(t*PI/32));
    paint([tag0,tag1,tag2,tag3,tag4,tag5,tag6,tag7,tag8][4+sway]);
    return canvas;
  };
})();
return pricetag_mono;
},
function(){
const imageicon_mono = (() => {
  // 画像　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const frameArt = { x: -1, y: 8, rows: [
    "............###################################################################################################............",
    ".........#########################################################################################################.........",
    ".......#############################################################################################################.......",
    "......###############################################################################################################......",
    ".....#################################################################################################################.....",
    "....########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########....",
    "...#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########...",
    "..######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######..",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####oooooooooooo#########################################################################################ooooooooo#o######",
    "#####oooooooooo#############################################################################################oooooooooo#####",
    "######ooooooooo#############################################################################################ooooooooo######",
    "#####ooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####ooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooooo#o######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "######oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo######",
    "#####ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#####",
    "#####oooooooooo#############################################################################################ooooooo#o######",
    "#####oooooooooo#############################################################################################oooooooooo#####",
    "######ooooooooooo#########################################################################################ooooooooooo######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######.",
    ".######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######.",
    "..######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o########..",
    "..#######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...#######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########...",
    "....#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#########....",
    ".....#################################################################################################################.....",
    "......###############################################################################################################......",
    ".......#############################################################################################################.......",
    ".........#########################################################################################################.........",
    "............###################################################################################################............"
  ] };

  const sun = { x: 69, y: 27, rows: [
    "...............#...............",
    "..........###########..........",
    "........###############........",
    ".......########o########.......",
    "......#####ooooooooo#####......",
    ".....####ooooooooooooo####.....",
    "....####ooooooooooooooo####....",
    "...####ooooooooooooooooo####...",
    "..####ooooooooooooooooooo####..",
    "..###ooooooooooooooooooooo###..",
    ".####ooooooooooooooooooooo####.",
    ".###ooooooooooooooooooooooo###.",
    ".###ooooooooooooooooooooooo###.",
    ".###ooooooooooooooooooooooo###.",
    ".###ooooooooooooooooooooooo###.",
    "###ooooooooooooooooooooooooo###",
    ".###oooooooooooooooooooooo#o##.",
    ".###ooooooooooooooooooooo#o###.",
    ".###oooooooooooooooooooo#ooo##.",
    ".###ooooooooooooooooooooo#o###.",
    ".####ooooooooooooooooooooo####.",
    "..###oo#ooooooooooooooo#o####..",
    "..###ooo#ooooooooooooooo#o###..",
    "...###o#o#ooooooooooo#o#o###...",
    "....###ooo#ooooooo#ooo#o###....",
    ".....###o#o#o#o#o#o#o#o###.....",
    "......####oo#ooo#ooo#o###......",
    ".......#####o#o#o#o#####.......",
    "........###############........",
    "..........###########..........",
    "...............#..............."
  ] };

  const ridge = { x: 36, y: 58, rows: [
    ".............................................####........................",
    "...........................................#######.......................",
    "..........................................##########.....................",
    "........................................#############....................",
    ".......................................###############...................",
    "......................................######oooooo######.................",
    ".....................................######ooooo#o#o######...............",
    "....................................####o#ooooooo#ooo######..............",
    "..................................######oooooo#####o#o#o####.............",
    ".................................#####ooooooooo#o#o#o#oooo####...........",
    "................................#####ooooo#o###################..........",
    "...............................####oooooo#ooo#o#o#o#o#o#o#o######........",
    ".............................#####oooooo#o#o######################.......",
    "............................####ooooooooooo#o#o#o#o#o#o#o#o#o######......",
    "...........................####ooooo#o#o#o###########################....",
    ".........................#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "........................#######ooo#o#o#o###############################..",
    ".......................#####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......................#######o#o#o#o#o###################################",
    "....................######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...................########o#o#o#o#o#####################################",
    "..................####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".................########o#o#o#o#o#######################################",
    "...............#####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..............#########o#o#o#o###########################################",
    ".............#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...........########o#o#o#o###############################################",
    "..........######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".........########o#o#o###################################################",
    "........####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".......########o#o#######################################################",
    ".....#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....#########o###########################################################",
    "...#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..#######################################################################",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#########################################################################",
    "#########################################################################",
    ".#######################################################################.",
    "..#####################################################################..",
    "...###################################################################..."
  ] };

  const hill = { x: 11, y: 43, rows: [
    "...............................######..................................................",
    "..............................########.................................................",
    ".............................##########................................................",
    "............................####o#o#####...............................................",
    "...........................####o#o#o#####..............................................",
    "..........................######o#o#o#####.............................................",
    ".........................####o#ooo#ooo#####............................................",
    "........................####o#o#ooo#o#o#####...........................................",
    ".......................####o#ooooooooooo#####..........................................",
    "......................######o#ooo#o#o#o#o#####.........................................",
    ".....................####o#ooooooooooo#ooo#####........................................",
    "....................####o#o#ooo#ooo#o#o#o#o#####.......................................",
    "...................####o#ooooooooooooooooooo#####......................................",
    "..................######o#ooooo#o#o#o#o#o#o#o#####.....................................",
    ".................####o#ooooooooooo#o#o#ooo#ooo#####....................................",
    "................####o#o#ooooo#o#o#o#o#o#o#o#o#o#####...................................",
    "...............####o#ooooooooooooo#o#o#o#o#ooooo#####..................................",
    "..............######o#ooooo#o#o#o###o###o###o#o#o#####.................................",
    ".............####o#ooooooo#ooo#o#o#o#o#o#o#o#o#ooo#####................................",
    "............####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............................",
    "...........####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#####..............................",
    "..........######o#ooooo#o#o#o###o###o###o###o###o###o#####.............................",
    ".........####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    "........####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    ".......####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................",
    "......######o#o#ooo#o#o#o###o###o###o###o###o###o###o###o#####.........................",
    ".....####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    ".....###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    "....###o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "...#####o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####.....................",
    "..###o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    "###o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####..................",
    "####o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####.................",
    "###o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "###o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####..............",
    "####o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.............",
    "###o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "###o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####..........",
    "####o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#####.........",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####......",
    "####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o####......",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######################################################################################.",
    ".####################################################################################..",
    "..##################################################################################...",
    "...#########################################..........................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,phase=(t+28)%64;
    const back=pulse(phase,2,13,40,55);
    const front=pulse(phase,8,19,45,59);
    const light=pulse(phase,13,25,39,49);
    paint(frameArt);
    function crop(part,dy){
      paint(part,0,0,(x,y,c)=>{
        const Y=y+R(dy);
        if(Y<94&&x>=16&&x<=104)dot(x,Y,c);
      });
    }
    crop(sun,24*(1-light));
    crop(ridge,24*(1-back));
    crop(hill,31*(1-front));
    return canvas;
  };
})();
return imageicon_mono;
},
function(){
const smiley_mono = (() => {
  // 笑顔　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const face = { x: -2, y: -2, rows: [
    "..............................................................#..............................................................",
    "...................................................#######################...................................................",
    "...............................................###############################...............................................",
    "...........................................#######################################...........................................",
    ".........................................###########################################.........................................",
    "......................................##################o#o#o#o#o#o#o##################......................................",
    "....................................############oo#ooo#ooo#ooo#ooo#ooo###o###############....................................",
    "..................................##########ooooooooooooooooooooooooooooooo#o#o############..................................",
    "................................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#############................................",
    "..............................########ooooooooooooooooooooooooooooooooooooooooooo#o#o##########..............................",
    ".............................#######oo#ooo#ooo#ooo#o#ooooo#ooo#ooo#ooooooooooo#ooo#o#o##########.............................",
    "...........................#######ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#########...........................",
    "..........................#######ooo#ooo#ooo#o#o#o#o#o#ooooooooooooooooooooo#ooooooo#o#o###########..........................",
    ".........................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######.........................",
    ".......................#####oo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#ooo#ooo###o########.......................",
    "......................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########......................",
    ".....................#####oo#ooo#ooo#o#ooooooooooo#o#ooooooooooooooooooooooooooooooooooooooo#o#o########.....................",
    "....................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o########....................",
    "...................####ooo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o########...................",
    "..................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######..................",
    ".................####ooo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########.................",
    "................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######................",
    "...............####ooo#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########...............",
    "..............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######..............",
    "..............####oo#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######..............",
    ".............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.............",
    "............####oo#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######............",
    "...........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######...........",
    "...........####o#ooo#o#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######...........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######..........",
    ".........####o#ooo#o#o#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o######.........",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.........",
    "........#####ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#####........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######........",
    ".......####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########.......",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.......",
    "......#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######......",
    ".....######ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o######.....",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.....",
    ".....####ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o####.....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######....",
    "....#####o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####...",
    "...####o#ooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    "...####ooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o####...",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######..",
    "..#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####..",
    "..#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#####..",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####.",
    ".######o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".######ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####.",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####.",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o###o#######",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####.",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####.",
    ".######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o######.",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####.",
    ".######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o########.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "..#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#####..",
    "..####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o####..",
    "..#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#######..",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "...######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o###o####...",
    "...#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#####...",
    "...########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o######...",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####...",
    "....#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#######....",
    "....######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o######....",
    ".....######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o###o####.....",
    ".....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.....",
    ".....########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o###o######.....",
    "......######o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o######......",
    "......#####o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#######......",
    ".......#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.......",
    ".......######o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o########.......",
    "........######o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooooo######........",
    "........#######o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##oo###o#####........",
    ".........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#o#####.........",
    ".........########o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o######.........",
    "..........######o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o######..........",
    "...........########o###o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######...........",
    "...........#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#######...........",
    "............#########o###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######............",
    ".............#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#####.............",
    "..............#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#######..............",
    "..............######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooo#o######..............",
    "...............######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o########...............",
    "................######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooo#o######................",
    ".................######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#ooo########.................",
    "..................######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooo#o#o######..................",
    "...................######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o########...................",
    "....................########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo#o########....................",
    ".....................##########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo###o########.....................",
    "......................########o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooo#o########......................",
    ".......................##########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o###o########.......................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#######.........................",
    "..........................#########o###o###o###o###o###o###o###o###o###o###o###o#ooo#ooo###########..........................",
    "...........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#########...........................",
    ".............................############o###o###o###o###o###o###o###o#o#o#o#o#o#o###o##########.............................",
    "..............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o##########..............................",
    "................................###########o###o###o###o###o###o##oo#ooo#ooo###o#############................................",
    "..................................############o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o############..................................",
    "....................................#############o###o###o###o###o###o###o###############....................................",
    "......................................##################o#o#o#o#o#o#o##################......................................",
    ".........................................###########################################.........................................",
    "...........................................#######################################...........................................",
    "...............................................###############################...............................................",
    "...................................................#######################...................................................",
    "..............................................................#.............................................................."
  ] };

  const eyes = { x: 30, y: 35, rows: [
    ".......#.............................................#.......",
    ".....#####.........................................#####.....",
    "...#########.....................................#########...",
    "...#########.....................................#########...",
    "..###########...................................###########..",
    ".#######ooo###.................................#######ooo###.",
    ".######ooooo##.................................######ooooo##.",
    ".######ooooo##.................................######ooooo##.",
    "#######ooooo###...............................#######ooooo###",
    "########ooo####...............................########ooo####",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    "###############...............................###############",
    ".#############.................................#############.",
    ".###o#########.................................###o#########.",
    ".####o########.................................####o########.",
    "..####o#oo###...................................####ooo####..",
    "...#########.....................................#########...",
    "...#########.....................................#########...",
    ".....#####.........................................#####.....",
    ".......#.............................................#......."
  ] };

  const lids = { x: 23, y: 41, rows: [
    "...........#######.......................................#######...........",
    ".........###########...................................###########.........",
    ".......###############...............................###############.......",
    "......#################.............................#################......",
    ".....###################...........................###################.....",
    "....#####################.........................#####################....",
    "....######################........................######################...",
    "...#######################.......................#######################...",
    "..#########################.....................#########################..",
    ".###########.....###########...................###########.....###########.",
    ".##########.......##########...................##########.......##########.",
    "##########.........##########.................##########.........##########",
    "#########...........#########.................#########...........#########",
    ".########...........########...................########...........########.",
    ".#######.............#######...................#######.............#######.",
    "..#####...............#####.....................#####...............#####..",
    "....#...................#.........................#...................#...."
  ] };

  const smile = { x: 25, y: 68, rows: [
    "....#.............................................................#....",
    "..#####.........................................................#####..",
    ".#######.......................................................#######.",
    ".########.....................................................########.",
    "##########...................................................##########",
    "###########.................................................###########",
    ".###########...............................................############",
    ".############.............................................############.",
    ".#############...........................................#############.",
    "..#############.........................................##############.",
    "..###############.....................................###############..",
    "...##o#############.................................#############o###..",
    "...##################.............................##################...",
    "....#####################.....................######################...",
    "....#########################.............#########################....",
    ".....####o###################################################o#####....",
    ".....#############################################################.....",
    "......###################################################o#######......",
    ".......##########################################################......",
    "........#######o#######################################o########.......",
    ".........#####################################################.........",
    "..........#######o###########################################..........",
    "...........#################################################...........",
    ".............########o#o#######################o###########............",
    "..............###########################################..............",
    "................#############o###o###o###o#############................",
    "..................###################################..................",
    "....................###############################....................",
    "......................###########################......................",
    "..........................####################.........................",
    "...............................#########..............................."
  ] };

  const laugh = { x: 25, y: 67, rows: [
    "....#.............................................................#....",
    "..#####.........................................................#####..",
    ".########.....................................................########.",
    ".##########..................................................#########.",
    "#############..............................................############",
    "###############..........................................##############",
    "##################.....................................################",
    ".####################...............................###################",
    ".########################........................#####################.",
    ".############################................#########################.",
    ".#####################################################################.",
    "..####################################################################.",
    "..###################################################################..",
    "..###################################################################..",
    "...##################################################################..",
    "...#################################################################...",
    "....################################################################...",
    "....########################o#o#o#o#o#o#o##########################....",
    ".....##################o#ooooooooooooooooooooo#####################....",
    ".....###############o#ooo#ooo#ooo#ooo#ooo#ooo#o#o##################....",
    "......#############ooooooooooooooo#ooooooooooooooo#o##############.....",
    ".......#########o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#############.....",
    ".......#######oo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#########......",
    "........########o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".........#######oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####........",
    ".........#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "..........########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.........",
    "...........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "............#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...........",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "...............##########ooo#ooo#ooo#ooo#ooo#ooo#ooo######.............",
    "................##########o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    ".................###########oo#ooo#ooo#ooo#ooo#oo######................",
    "...................#############o#o#o#o#o#o#o#########.................",
    ".....................###############################...................",
    ".......................###########################.....................",
    ".........................######################........................",
    "............................#################..........................",
    "..................................#####................................"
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

  const { max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64;
    const happy=pulse(t,7,17,25,35),blink=pulse(t,47,49,50,52);
    paint(face);
    if(happy>.6||blink>.68)paint(lids);
    else stretch(eyes,60,48,1,1-max(happy,.85*blink));
    if(happy>.35)stretch(laugh,60,71,1,.73+.27*happy);
    else paint(smile);
    return canvas;
  };
})();
return smiley_mono;
}
]);
