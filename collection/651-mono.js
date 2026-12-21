window.pixelBatch("651-mono",[
function(){
const deejay_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const artist = { x: -5, y: -5, rows: [
    "...........................................................##....................................................",
    "........................................................########.................................................",
    "......................................................###########................................................",
    "....................................................#######oo#####...............................................",
    "..................................................#######oooooo####..............................................",
    "................................................#######ooooooooo############.....................................",
    ".............................................########ooooooooooo##################...............................",
    "..........................................#########oooooooooooooo#####################...........................",
    ".......................................##########ooooooooooooooo###o#####################........................",
    ".....................................###########oooooooooooooooo####o###o###o##############......................",
    "...................................###########ooooooooooooooooo####o#o#o#o#o#o#o#o#o#########....................",
    "..................................###########ooooooooooooooooo####o###o###o###o###o###o########..................",
    "................................#######o####oooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "...............................#####o######oooooooooooooo#######o###o###o###o###o###o###o########................",
    "..............................#####o#o####ooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".............................#####o######ooooooooooooo####o###o###o###o###o###o###o###o###o###o#####.............",
    "............................#####o#o####oooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "...........................#####o###o##oooooooooooo#####o###o###o###o###o###o###o###o###o###o###o#####...........",
    "...........................####o#o#o###ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "..........................####o###o###ooooooooooo#####o###o###o###o###o###o###o###o###o###o###o###o####..........",
    ".........................####o#o#o###ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".........................###o###o####oooooooooo#####o###o###o###o###o###o###o###########o###o###o###o####........",
    "........................#####o#o#o##oooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o###........",
    "........................######o#####ooooooooo#####o###o###o###o###o###o###o###############o###o###o#######.......",
    ".......................####o#o#o###oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o####.......",
    ".......................#####o######ooooooooo####o###o###o###o###o###o###o###################o###o###o######......",
    "......................#####o#o#o##ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#######o#o#o#o#o#o#o###......",
    "......................####o###o###ooooooooo###o###o###o###o###o###o###o#######o###o###########o###o###o#####.....",
    "......................###o#o#o###oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#o#o#o####.....",
    "......................######o####ooooooooo##o###o###o###o###o###o###o#######o###o###o###########o###o###o###.....",
    ".....................####o#o#o####oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o####.....",
    ".....................#####o###########oooo####o###o###o###o###o###o###o###o###o###o###o#######o###o###o#####.....",
    ".....................####o#######o######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...............##############ooooooooo######o###o###o###o###o###o###############################o###o###o####....",
    ".............##o#o#o#o#o###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#####....",
    "...........###o#o#o#o#o###ooooooooooooooo#####o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#######o###o######....",
    "........###o#ooo#ooo#o###ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooo##########o#o###....",
    ".......###o#o#o#o#o#o###oooooo#oooooooooooo#####o###o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o###########o####....",
    "......###o#o#o#o#o#o###oooo#######oooooooooo########################ooooooooooooooooooooooooo############o###....",
    ".....###o#o#o#o#o#o####ooo####o####ooooooooo##########################o#o#o#o#o#o#o#o#o#o#o##################....",
    "....###o#ooo#ooo#ooo##oo###o#o#o#o###oooooooo##########################################################o#o###....",
    "...#####o#o#o#o#o#o###oo####o###o####oooooooo###################################################o###o###o####....",
    "..#####o#o#o#o#o#o###oo##o#o#o#o#o#o##oooooooo###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".#####o#o#o#o#o#o#o##o####o#o#o#o#o####ooooooo####o###o###o###o###o###o###o###o#############################.....",
    ".####o#o#o#o#o#o#o##oo###o#o#o#o#o#o###oooooooo##o#o#o#####################################################......",
    ".###o###o###o###o###oo##o#o#o###o###o##oooooooo##############################################oooooooooo###.......",
    "#####o#o#o#o#o#o####o##o#o#o#o#o#o#o#o##ooooooo#####################ooooooooooooooooooooooooo#ooooooooo####......",
    "####################o###o#o#o#o#o#o#o###ooooooo#########ooooooooooo#ooooooooooooooooooooooo#####ooooooo####......",
    ".###################o##o#o#o#o#o#o#o#o##ooooooo#######ooooooooooo#####oooooooooooooooooooo#######ooooooo###......",
    "..##########################o###o###o###ooooooo#######oooooooooo#######oooooooooooooooooo#########oooooo###......",
    "...########....#######o######o#o#o#o#o##ooooooo######oooooooooo#########ooooooooooooooooo####ooo##oooooo###......",
    "..............######ooo#oo####o#o#o#o###oooooooo######oooooooo###########oooooooooooooooo####ooo##oooooo####.....",
    "..............###ooooooooooo###o#o#o#o###oooooo#####oooooooooo#####ooo###oooooooooooooooo####ooo##oooooo####.....",
    ".............###o#o#o#o#o#o#o###o###o###ooooooo#####o#oooooooo#####ooo###ooooooooooooooo###########ooooo####.....",
    "............####ooooooooooooo####o#o#o##ooooooo####ooooooooooo#####ooo###oooooooooooooooo#########oooooo####.....",
    "............####ooo#o#####o#oo##o#o#o###ooooooo#####o#ooooooo#############ooooooooooooooo#########oooooo####.....",
    "...........###oooooooooooo#######o#o#o##ooooooo###oooooooooooo###########oooooooooooooooo#########oooooo####.....",
    "...........###o#o#o#o#o#o#o#o#o#####o###ooooooo###o#o#oooooooo###########oooooooooooooooo#########oooooo####.....",
    "...........###ooooooooooooooooo##o#o#o##ooooooo##ooooooooooooo###########ooooooooooooooooo#ooo###ooooooo###......",
    "...........###o#ooo#ooo#ooo#ooo###o#o##oooo#oo##o#o#o#oooooooo###########oooooooooooooooooo#####oooooooo###......",
    "...........###ooooooo#####ooooo##o#o###ooo###o##ooooooooooooooo#########ooooooooooooooooooooo#ooooooooo####......",
    "..........####o#o#o#o#o#o##############oooo#####o#o#o#o#o#oooooo#ooo###oooooooo#ooooooooooooooooooooooo####......",
    "...........###ooooooooooooooooo####o##ooooo####ooo#ooo#ooo#oooooo#####ooooooo#####ooooooooooooooooooooo###.......",
    "...........###o#ooo#ooo#ooo#ooo###o##ooooooo####o#o#o#o#o#o#ooooooo#oooooooo#######ooooooooooooooooooo####.......",
    "...........###ooooooooooooooooo######ooooooo###ooooo#ooo#ooooooooooooooooooo#######oooooooooooooooooo####........",
    "...........###o#o#o#o#####o#o#o####oooooooo#####o#o#o#o#o#oooooooooooooooooo#######oooooooooooooooooo####........",
    "...........###oooooooooooo########oooooooo######oooooo#oooooooooooooooooooo#########oooooooooooooooo######.......",
    "............####ooo#ooo#ooo#oo####ooooooo#######o#o#o#oooooooooooooooooooooo#######oooooooooooooooo########......",
    "............####ooooooooooooo#####oooooo#########ooooooooooooooooooooooooooo#######ooooooooooooooo###o#o####.....",
    "............####o#o#o#o#o#o#o#####oooo############o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o############....",
    "............#####ooooooooooo###o####################ooooooooooooooooooooooooo#####ooooooooooooo####o#o#o#o###....",
    "............########ooo#oo####o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################...",
    "............###o######o######o#o###o#o#o#o#############oooooooooooooooooooooooooooooooooooo######o#o#o#o#o####...",
    ".............##############################o##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..",
    ".............####o#o#o#o#o#o#o#o###o#o#o#o#o###o###########oooooooooooooooooooooooooo########o#o#o#o#o#o#o#o###..",
    ".............#####o###o###o###o################o################o#o#o#o#o#o#o#o#o###############################.",
    ".............####o#o#o#o#o#o#o#o###o#o#o#o####oooo#o#o#o##############ooo##############o#o#o#o#o#o#o#o#o#o#o####.",
    "............###################################oooo#######o#####################################################.",
    "............#####o#o#o#o#o#o#o#o###o#o#o#####o#ooooooo###oooooooo##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "............######o###o###o###o##################oooooo##oo#ooo#oo#####oooooo####################################",
    "............#####o#o#o#o#o#o#o#o###o#o#####o#o#o#o#oooo##ooooooooo##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "............#########################################o##o#o#o#o#o#o##ooooo#######################################",
    "............#####o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o###ooooooooo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............######o###o###o###o##########################oo#ooo#oo###############################################",
    "............#####o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............##############################################o#o#o#o################################################",
    "............#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............######o###o###o###o##################################################################################",
    "............#######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "............#####################################################################################################",
    ".............######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".............#########o###o######################################################################################",
    ".............####o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".............####################################################################################################",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".............####################################################################################################",
    "..............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..............###################################################################################################",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..............###################################################################################################",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...............#################################################################################################.",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...............#################################################################################################.",
    "................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################################..",
    "................##############################################################################################...",
    ".................############################################################################################....",
    "..................####################################################################...........................",
    "...................#######################......................................................................."
  ] };

  const mixer = { x: -6, y: 78, rows: [
    "..........############################################################################################################...............",
    ".........##############################################################################################################..............",
    "........################################################################################################################.............",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    ".......####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####...........",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "......####oooooooooooooo#####################ooooooooooooooooooooooooooooooooooooooooo#####################oooooooooooo####..........",
    "......####oo#ooo#ooo#############################ooo#ooo#ooo##oo#o###ooo##oo#ooo#oo###########################oo#ooo#ooo####.........",
    ".....####ooooooooo#################################ooooooooo##oooo##oooo##oooooo#################################ooooooo####.........",
    ".....####o#o#o#o#####################################o#o#o#o###o#o###o#o###o#o#####################################o#o#o#####........",
    ".....####oooooo#######################################oooooo##ooo#####oo##ooo#######################################ooooo####........",
    "....#####ooo#############################################ooo##oo######oo##o###########################################oo#o####.......",
    "....####ooooo#####################o#####################oooo##ooo#####oo##o#####################o#####################oooo#####......",
    "....#####o#o##################ooooooooo##################o#o###o#o###o#o####################ooooooooo##################o#o#####......",
    "....###ooooo#################ooo####oooo#################ooo##oooo##oooo###################ooo####oooo#################oooo#####.....",
    "...####o#oo#################oooo####ooooo#################oo##oo#o###ooo##################oooo####ooooo##################ooo####.....",
    "...####ooooo#################ooo####oooo#################ooo##oooo##oooo###################ooo####oooo#################ooooo#####....",
    "...####o#o#o##################ooooooooo##################o#######o###o######################ooooooooo##################o#o#o#####....",
    "..####ooooooo#####################o#####################ooo#####oo##ooo#########################o#####################ooooooo#####...",
    "..####oo#ooo#############################################oo######o###oo###############################################oo#ooo#o####...",
    "..###oooooooooo#######################################oooooo##oooo##oooo##ooo#######################################oooooooooo#####..",
    ".####o#o#o#o#o#o#####################################o#o#o#o###o#o###o#o###o#o#####################################o#o#o#o#o#o#####..",
    ".####ooooooooooooo#################################ooooooooooooooooooooooooooooo#################################oooooooooooooo#####.",
    ".####ooo#ooo#ooo#ooo#############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###########################oo#ooo#ooo#ooo#ooo#####",
    ".###oooooooooooooooooooo#####################ooooooooooooooooooooooooooooooooooooooooo#####################ooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################################################################################################################################",
    "#####################################################################################################################################",
    "#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o####ooooooooooooooooooo################o###o###o###o###o###o###o##ooooooooooooooooooo##############o###o###o###o#######",
    "####o#o#o#o#o#o#o###################################o#o#o#o#o###ooo###o#o#o#o#o###################################o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o###################################o#o#o#o#o###ooooo###o#o#o#o###################################o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "#####################################################################################################################################",
    ".###################################################################################################################################.",
    "..#################################################################################################################################..",
    "...###############################################################################################################################..."
  ] };

  const hand = { x: 76, y: 72, rows: [
    "..............#..............",
    ".........###########.........",
    ".......###############.......",
    ".....#########o#########.....",
    "....#####o#o#o#o#o#o#####....",
    "...####ooooooooooooooo####...",
    "..#####ooo#ooo#ooo#ooo#####..",
    "..###ooooooooooooooooooo###..",
    ".####o#o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooo###.",
    ".###oo#ooo#ooo#ooo#ooo#oo###.",
    "###oooooo#ooooo#oooooooooo###",
    ".####o#o###o#o###o#o#o#o####.",
    ".###ooooo#ooooo#ooooooooo###.",
    ".###oo#oo##ooo##oo#ooo#oo###.",
    "..###ooo#ooooo#ooooooooo###..",
    "..#####o#o#o#o#o#o#o#o#####..",
    "...####o#ooooo#ooooooo####...",
    "....#####o#ooo#ooo#o#####....",
    ".....#########o#########.....",
    ".......###############.......",
    ".........###########.........",
    "..............#.............."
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
    const a=(frame%48)*PI/24,scratch=sin(4*a);
    const x=90+R(11*scratch),y=R(3*sin(2*a));
    paint(artist,0,y);
    paint(mixer);
    for(const [cx,b]of [[28,a*3],[90,scratch*1.45+1]]){
      const u=R(16*cos(b)),v=R(6*sin(b));
      stroke(cx+u-3,94+v,cx+u+2,94+v,1,'o');
      stroke(cx-u-1,94-v,cx-u+2,94-v,0,'o');
    }
    stroke(89,73+y,x,83,9);
    stroke(89,70+y,x,80,1,'o');
    paint(hand,x-90,y);
    return canvas;
  };
})();
return deejay_mono;
},
function(){
const stitchbear_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ear = { x: 11, y: -3, rows: [
    "......................#......................",
    "................#############................",
    "..............#################..............",
    "............##########o##########............",
    "..........######oo#ooo#ooo#oo######..........",
    ".........#####o#o#o#o#o#o#o#o#o#####.........",
    "........#####ooo#ooo#ooo#ooo#ooo#####........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#####.......",
    "......#####ooo#ooo#ooo#ooo#ooo#ooo#####......",
    ".....#####o#o#o#o###########o#o#o#o#####.....",
    "....#####ooo#oo#######o#######oo#ooo#####....",
    "....####o#o#o####oooooo#o#o#####o#o#o####....",
    "...####ooo#oo##oooooooooooooo###oo#ooo####...",
    "...###o#o#o###ooooooooo#ooo#oo####o#o#o###...",
    "..###ooo#oo##oooooooooooooooooo###oo#ooo###..",
    "..####o#o###ooooo#o#o#o#o#o#o#o#####o#o####..",
    ".###oo#ooo##ooooooooooooooooooooo##ooo#oo###.",
    ".###o#o#o##oooo#ooo#ooo#ooo#ooo#o###o#o#o###.",
    ".####ooo###ooooooooooooooooooooooo###ooo####.",
    ".###o#o#o##oooo#o#o#o#o#o#o#o#o#o###o#o#o###.",
    ".###oo#oo#oooooooooooooooooooooooo##oo#oo###.",
    ".###o#o#o#ooooo#ooo#ooo#ooo#ooo#oo##o#o#o###.",
    "###o#ooo##ooooooooooooooooooooooooo##ooo#o###",
    ".###o#o#o##oo#o#o#o#o#o#o#o#o#o#o###o#o#o###.",
    ".###oo#oo##ooooooooooooooooooooooo##oo#oo###.",
    ".###o#o#o###ooo#ooo#ooo#ooo#ooo##o##o#o#o###.",
    ".####ooo###oooooooooooooooooooo##o###ooo####.",
    ".###o#o#o###o#o#o#o#o#o#o#o#o###o###o#o#o###.",
    ".###oo#ooo##ooooooooooooooooo##oo##ooo#oo###.",
    "..####o#o####oo#ooo#ooo#ooo#o#o#####o#o####..",
    "..###ooo#oo###oooooooooooooo#oo###oo#ooo###..",
    "...###o#o#o#####o#o#o#o#o#o#o#####o#o#o###...",
    "...####ooo#oo###oooooooooo#oo###oo#ooo####...",
    "....####o#o#o#####o#ooo#ooo#####o#o#o####....",
    "....#####ooo#oo#######o#######oo#ooo#####....",
    ".....#####o#o#o#o###########o#o#o#o#####.....",
    "......#####ooo#ooo#ooo#ooo#ooo#ooo#####......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#####.......",
    "........#####ooo#ooo#ooo#ooo#ooo#####........",
    ".........#####o#o#o#o#o#o#o#o#o#####.........",
    "..........######oo#ooo#ooo#oo######..........",
    "............##########o##########............",
    "..............#################..............",
    "................#############................",
    "......................#......................"
  ] };

  const toy = { x: 9, y: -3, rows: [
    ".....................................................................................#......................",
    "...............................................................................#############................",
    ".............................................................................#################..............",
    "...........................................................................#####################............",
    ".........................................................................######o#ooo#ooo#ooo######..........",
    "........................................................................######o#o#o#o#o#o#o#o######.........",
    ".......................................................................####ooo#ooo#ooo#ooo#ooo#o####........",
    "......................................................................####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......................................................#..............####ooo#ooo#ooo##oo#ooo#ooo#o####......",
    "...........................................#######################..####o#o#o#o#############o#o#o#o####.....",
    ".......................................################################ooo#ooo#######o#######o#ooo#o####....",
    "...................................###################################o#o#o#o###ooooooo#o#####o#o#o#o###....",
    ".................................#####################o###################oo##oooooooooooooo###o#ooo#o###...",
    "..............................##############o#o#o#o#o#o#o#o#o#o#o############oooooooooooo#ooo###o#o#o####...",
    "............................###########ooooooooooooooooooooooooo#ooooo#########ooooooooooooooo###o#ooo####..",
    "..........................##########o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#########o#o#o#o#o#o#o###o#o#o###..",
    "........................#########ooooooooooooooooooooooooooooo###ooooooooooo#######ooooooooooooo##oo#ooo###.",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#########ooo#ooo#oo####o#o####.",
    ".....................########oooooooooooooooooooooooooooooooooo#oooooooooooooooo######ooooooooooo##ooo#o###.",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o###o#o####.",
    "...................######o#oooooooooooooooooooooooooooooooo##oo#oooooooooooooooooooo#####oooooooo##o#ooo###.",
    "..................######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo###o#o####.",
    ".................######o#o#ooooooo##oooooooooooooooooooooooooo#o##ooooooooooooooooooooo####ooooooo##oo#oo###",
    "................######o#o#o#o#o##oo###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o####.",
    "...............######o#o#o#ooo###ooo##oooooooooooooooooooooooo#oooooooooooooooooooooooooo####oooo##o#ooo###.",
    "..............######o#o#o#ooo###o##oo#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o####.",
    ".............######o#o#o#o#oo##o#o#oo##ooooooooooooooooooooo###oooooooooooooooooooooooooooo#####o##ooo#o###.",
    "............######o#o#o#o#o#ooo###o##o##o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o####.",
    "...........######o#o#o#o#o#o#ooo#o#o#o##ooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#####oo#ooo###.",
    "...........#####o#o#o#o#o###o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..",
    "..........#####o#o#o#ooo#o#o#o#o#o#o#o#o##ooooooooooooooo##o#oooooooooooooooooooooo#ooooooooooo####ooo####..",
    ".........#####o#o#o#o##oo#o###o#o#o###o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####...",
    ".........####o#o#o#o###ooo#o#o#o#o#o#o#o###oo#oooooooooooooo#o##oooooooooooooooooo###ooooooooooo###o#o###...",
    "........######o#ooo#####oo##o###o###o###o#########o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o###....",
    "........#####o#o#oo##o#o#ooo#o#o#o#o#o#######o######ooooooo#ooooooooooooooooooooo#####ooooooooooo#######....",
    ".......#####o#o#o#oo##o###oo##o###o######oooo#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o#o#o#o#o#o######.....",
    ".......####o#o#o###ooo#o#o#o#o#o#o#o###oo#########oo###oooo#oooooooooooooooooooo###o###ooooooooooo####......",
    ".......#####o#o#####o###o###o###o#####o#############o###o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#####......",
    "......#####o#o###o#o#o#o#o#o#o#o#o###o###############o##ooooooooooooooooooo#######ooo#######oooooo#####.....",
    "......####o#o#o###o###o###o###o#####o#################o###o#o#o#o#o#o#o##########ooooo##########o#o####.....",
    "......#####o###o#o#o#o#o#o#o#o#o#o##o####o#######o####o##ooooooooooooooo######ooooooooooo######oooo####.....",
    "......####o#o###o###o###o###o###o##o####ooo#####ooo####o##o#o#o#o#o#o#o#o###ooooooooooooooo###o#o#o####.....",
    "......#####o#o###o#o#o#o#o#o#o#o###o#####ooo###ooo#####o##oooooooooooooooo###ooooooooooooo###oooooo####.....",
    "......####o#o#o###o#o#o###o###o####o######ooo#ooo######o##o#o#o#o#o#o#o#o#o###ooooooooooo###o#o#o#o####.....",
    "......#####o#o#o###o#o#o#o#o#o#o###o#######ooooo#######o##oooooooooooooooooo###ooooooooo###oooooooo####.....",
    ".....#####o#o#o#o#o#o###o###o#####o#########ooo#########o###o#o#o#o#o#o#o#o#o###ooooooo###o#o#o#o#o#####....",
    "......#####o#o#o#o#o#o#ooo#o#o#o###o#######ooooo#######o##ooooooooooooooooooo##ooooooooo##ooooooooo####.....",
    "......####o#o#o#o#####oo##o###o####o######ooo#ooo######o##o#o#o#o#o#o#o#o#o#o##ooooooooo##o#o#o#o#o####.....",
    "......#####o#o#o#o###ooo#o#o#o#o###o#####ooo###ooo#####o##oooooooooooooooooo###ooo###ooo###oooooooo####.....",
    "......####o#o#o#o#o##o##o###o###o##o####ooo#####ooo####o##o#o#o#o###o#o#o#o####o#######o####o#o#o#o####.....",
    "......#####o#o#o#o#oo##o#o#o#o#o#o##o####o#######o####o##oo#######o#######oo##o#########o##oooooooo####.....",
    "......####o#o#o#o#o#o#####o###o#####o#################o#####ooooooooooooo#########o#o#######o#o#o#o####.....",
    "......#####o#o#o#o#o#o###o#o#o#o#o###o###############o###ooooooooooooooooooo####ooooooo####ooooooo#####.....",
    ".......#####o#o#o#o#o###o###o###o#####o#############o##ooooooooooooooooooooooo##o#o#o#o#o###o#o#o#####......",
    ".......####o#o#o#o#o#o#o#o#o#ooo#o#####oo#########oo##oooooooooooo#oooooooooooo##oooooooooo#oooooo####......",
    ".......#####o#o#o#o#o#o###o##oo##########oooo#oooo##oooooooooo#########oooooooooo#o#o#o#o#o#o#o#o#####......",
    "........#####o#o#o#o#o#o###ooo#o###oooo######o#####ooooooooo#############ooooooooo#oooooooooooooo####.......",
    "........######o#o#o#o#o#o##oo#####o#o#o#o##########ooooooooo#############ooooooooo##o#o#o#o#o#o######.......",
    ".........####o#o#o#o#o#o#oo##o##ooooooooooooo#ooo#ooooooooo###############ooooooooo#oooooooooooo####........",
    ".........#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o##ooooooooooo#############ooooooooooo##o#o#o#o#o#####........",
    "..........#####o#o#o#o#o#o#o##oooooooooooooooooo#ooooooooooo#############ooooooooooo#oooooooooo####.........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooo#########ooooooooooooo##o#o#o#o#####..........",
    "...........######o#o#o#o#o#ooooooooooooooooooooo#oooooooooooooooo###oooooooooooooooo#oooooooo#####..........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo###ooooooooooooooooo#o#o#o######...........",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo###oooooooooooooooo#o#o#o######............",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooo###oooooooooooooooo##o#o######.............",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#####ooo##oooooooooo#o#o######..............",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooo##ooo############ooooooooo##o#########............",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo#########o#######ooooooooo##o#####o#####...........",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo#######ooo#####ooooooooo##o#####o#o#####..........",
    "...................######o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo#####oooooooooooooooooo#o#####o#o#o#####.........",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#######o#o#o#o####.........",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooo########o#o#o#o#o####........",
    "......................##########o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooo########o#o#o#o#o#o####.......",
    ".....................####o#######o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#######o#o#o#o#o#o#o#o###.......",
    ".....................#####o#########o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#########o#o#o#o#o#o#o#o#o###......",
    "....................###o#o#o#o#########o#o#o#o#o#o#o#o#o#o########o############o#o#o#o#o#o#o#o#o#o####......",
    "...................#####o###o###o###########o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###......",
    "...................####o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "..................####o###o###o#####o#o###############################o#####o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "..................###o#o#o#o#o#o###oooooooo#######################oo###o###o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".................#######o###o######oo#ooo#ooo#oo########o#ooo#ooo#oo####o###o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".................####o#o#o#o#o#o##oooooooooooooooo#######oooooooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".................#####o###o###o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "................#####o#o#o#o#o###oooooooooooooooooo#oooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "................####o###o###o###o#ooo#ooo#ooo#oo##o#o#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "................###o#o#o#o#o#o##ooooooooooooooo#######ooooooooooooooooo####o#o#o#o#o###o#o#o#o#o#o#o###.....",
    "................######o###o#####o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o####.....",
    "................###o#o#o#o#o###ooooooooooooooooooo#######ooooooooooooooo###o#o#o#o#########o#o#o#o#o###.....",
    "................####o###o###o##oo#ooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#oo####o#o#o###o#o#o#o#o#o#o#o####.....",
    "...............####o###o#o#o###ooooooooooooooooooooo#ooooooooooooooooooo###o#o#o#o#o#o###o#o#o#o#o#o###.....",
    "............####################o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#####o###o#o#o#o###o#o#o#o#o###......",
    "..........###########o#########oooooooooooooooo#######oooooooooooooooooo#######o#o#o#o#o#o#o#o#o#o####......",
    ".........#######o#o#o#o#o#o#######ooo#ooo#ooo#oo########o#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o###......",
    "........#####o#ooo#ooo#ooo#ooo####oooooooooooooooo#######ooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o###.......",
    ".......#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o####.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooo#oooooooooooooo###o#o#o###o#o#o#o#o#o#o#o#o####........",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#oo##ooo#ooo#ooo#ooo#o###o#o#o#o###o#o#o#o#o#o#o#o####.........",
    "....###ooo#ooo#ooo#oo##ooo#ooo#ooo#o##ooooooooo#######oooooooooooo##oo#ooo#oo####o#o#o#o#o#o#o######........",
    "...#####o#o#o#o#############o#o#o#o#####o#o#o#o#########o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o########.......",
    "...####o#o#o#o#######o#######o#o#o#o###ooooooooooo#######oooooooo##o#o#o#o#########o#o#o#o#o#####o###.......",
    "..####o#o#o#####o#ooo#ooo#o#####o#o#o###o#ooo#ooo#ooo###o#ooo#oo##o#o#o#o#####ooo#############o#o#o###......",
    "..###o#ooo####ooooooooooooooo###oo#ooo##ooooooooooooo#oooooooooo###ooo#o###oooooooo##########o#ooo####......",
    ".###o#o#o#######ooo#ooo#ooo#oo####o#o#o###o#o#o###o###o#o#o#o#o###o#o#o#####ooo#ooo#ooo#ooo###o#o#o####.....",
    ".####o#o####oo#oooooooooooooooo####o#o###oooooo#######ooooooooo##o#o#o###oo#oooooooooooooooo###o#o#o###.....",
    ".###o#o#o###o#o#o#ooo#ooo#ooo#oo##o#o#o###ooo#oo########o#ooo#o###o#o#####oo##ooo#ooo#ooo#ooo###o#o####.....",
    ".###oo#o#####ooooooooooooooooooo###ooo###ooooooooo#######oooooo##o#oo#####ooooooooooooooooooo###oo#o###.....",
    ".###o#o###o#o#o#ooo#ooo#ooo#ooo#o###o#o###o#o#o#o#o#####o#o#o#o###o#o###oo##ooo#ooo#ooo#ooo#oo##o#o####.....",
    "###o#o#o##ooooooooooooooooooooooo##o#o#o##oooooooooo#ooooooooo###o#o###ooooooooooooooooooooooo###o#o####....",
    ".###o#o###ooo#ooo#ooo#ooo#ooo#ooo###o#o###ooo#oo##oo##ooo#ooo#o###o#o##oo#ooo#ooo#ooo#ooo#ooo###o#o####.....",
    ".###oo###ooooooooooooooooooooooooo##oo###oooooo#######ooooooooo##o#o##ooooooooooooooooooooooooo##o#o###.....",
    ".###o#o###o#ooo#ooo#ooo#ooo#ooo#o###o#o###o#o#o#########o#o#o#o###o#o###ooo#ooo#ooo#ooo#ooo#oo##o#o####.....",
    ".####o#o##ooooooooooooooooooooooo##o#o###ooooooooo#######oooooo##o#o###ooooooooooooooooooooooo###o#o###.....",
    ".###o#o###ooo#ooo#ooo#ooo#ooo#ooo###o#o###ooo#ooo#o#o###o#ooo#####o#o##oo#ooo#ooo#ooo#ooo#ooo###o#o####.....",
    "..###o#o###ooooooooooooooooooooo###ooo#####oooooooo#oooooooo#######oo###ooooooooooooooooooooo###oo####......",
    "..####o#o###ooo#ooo#ooo#ooo#ooo###o#o#########o#o#o#o#o#o#########o#o###ooo#ooo#ooo#ooo#ooo#o###o#o###......",
    "...####o####ooooooooooooooooooo####o###o#o#########o#########o#o###o#o###ooooooooooooooooooo###o#o###.......",
    "...#####o#####ooo#ooo#ooo#ooo#####o#####o###o###############o###o###o#o###ooo#ooo#ooo#ooo#o###o#o####.......",
    "....###ooo####ooooooooooooooo###oo#o#####o#o#o#o#o###o#o#o#o#o#o####oo#o###ooooooooooooooo###o#oo###........",
    ".....###o#o#####ooo#ooo#ooo#####o#o###########o###o###o###o###########o#o####oo#ooo#ooo#####o#o####.........",
    "......#####o#o#######o#######o#o#######################################o#o########o########o#o####..........",
    ".......#####o#o#############o#o#####....#########################...####o#o#o###########o#o#o####...........",
    "........#####o#ooo#oo##ooo#ooo#####........###################.......######ooo#ooo#ooo#ooo######............",
    ".........#######o#o#o#o#o#o#######..................#.................######o#o#o#o#o#o#o######.............",
    "..........###########o###########......................................#######################..............",
    "............###################..........................................###################................",
    "...............#############................................................#############...................",
    ".....................#............................................................#........................."
  ] };

  const paw = { x: 15, y: 64, rows: [
    ".................#.................",
    "............###########............",
    "..........###############..........",
    "........#########o#########........",
    ".......#####o#o#o#o#o#o#####.......",
    "......#####ooo#ooo#ooo#oo####......",
    ".....#####o#o#o#o#o#o#o#o#####.....",
    "....###o#ooo#ooo#ooo#ooo#ooo###....",
    "...###o#o#ooo#ooo#o#o#o#o#o#o###...",
    "..#####ooooooooooooooo#ooo#oo####..",
    "..####o#ooo#ooo#ooo#o#o#o#o#o####..",
    ".####ooooooooooooooooooo#ooo#o####.",
    ".###o#ooo#ooo#ooo#ooo#o#o#o#o#o###.",
    ".###oooooooooooooooooo#ooo#ooo####.",
    ".###o#o#ooo#ooo#ooo#o#o#o#o#o#o###.",
    ".####ooooooooooooooo#ooo#ooo#oo###.",
    "####o#o#o#ooo#ooo#o#o#o#o#o#o#o####",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o##oo##oo#ooo#ooo#ooo#ooo####.",
    "..####o#####o#o#o#o#o#o#o#o#o####..",
    "..####oo###o#ooo#ooo#ooo#ooo#####..",
    "...###o#o#####o#o#o#o#o#o#o#o###...",
    "....###oo##oo##ooo#ooo#ooo#o###....",
    ".....#####o#o###o#o#o#o#o#####.....",
    "......####oo#ooo#ooo#ooo#####......",
    ".......#####o#o#o#o#o#o#####.......",
    "........#########o#########........",
    "..........###############..........",
    "............###########............",
    ".................#................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%68,tug=pulse(t,9,27,47,63);
    const dx=-R(14*(1-tug)),dy=R(16*(1-tug)),hand=R(15*tug);
    rotate(ear,32,28,-.37*(1-tug),dx,dy);
    paint(toy);
    const path=[[27+dx,26+dy],[29,44],[14+dx,55+hand],[28,76+hand],[10,87+hand]];
    for(const [r,c]of [[3,'#'],[1,'o']])
      for(let j=1;j<path.length;j++)stroke(...path[j-1],...path[j],r,c);
    paint(paw,0,hand);
    if(t>=27&&t<37)glint(35,24,6);
    return canvas;
  };
})();
return stitchbear_mono;
},
function(){
const hippo_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 169;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const water = { x: -5, y: 74, rows: [
    ".................................................................#.................................................................",
    "..............................................#######################################..............................................",
    "......................................#######################################################......................................",
    ".................................################################o################################.................................",
    "............................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################............................",
    "........................##############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############........................",
    ".....................###########o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....................",
    "..................#########ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#########..................",
    "...............#########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#########...............",
    ".............########ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#oo#######.............",
    "...........#######o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#######...........",
    ".........######ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#o######.........",
    "........######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o######........",
    "......#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#####......",
    ".....#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "....####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    "...#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".###oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "......#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####......",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".........######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.........",
    "...........#######o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".............#######oo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.............",
    "...............#########o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...............",
    "..................#########o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########..................",
    ".....................###########o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###########.....................",
    "........................###############ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#oo##############........................",
    "............................##################o#oooooooooooooooooooooooooooooooooooooooo###############............................",
    ".................................################################o################################.................................",
    "......................................#######################################################......................................",
    "..............................................#######################################..............................................",
    ".................................................................#................................................................."
  ] };

  const ears = { x: 11, y: 7, rows: [
    "...............#...................................................................#...............",
    "...........#########...........................................................#########...........",
    ".........#############.......................................................#############.........",
    "........###############.....................................................###############........",
    "......#####o#o#o#o#o#####.................................................#####o#o#o#o#o#####......",
    ".....#####o#o#o#o#o#o#####...............................................#####o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o#o#o####...............................................####o#o#o#o#o#o#o####.....",
    "....####o#o#o#o#o#o#o#o####.............................................####o#o#o#o#o#o#o#o####....",
    "...####o#o#o#######o#o#o####...........................................####o#o#o#######o#o#o####...",
    "...###o#o#o#########o#o#o###...........................................###o#o#o#########o#o#o###...",
    "..###o#o#o###ooooo###o#o#o###.........................................###o#o#o###ooooo###o#o#o###..",
    "..####o#o###o#o#ooo###o#o####.........................................####o#o###o#o#ooo###o#o####..",
    ".####o#o###o##oooooo###o#o####.......................................####o#o###o##oooooo###o#o####.",
    ".###o#o###o###o#o#o#o###o#o###.......................................###o#o###o###o#o#o#o###o#o###.",
    ".####o#o##o#ooooooooo##o#o####.......................................####o#o##o#ooooooooo##o#o####.",
    ".###o#o#####ooo#ooo#o###o#o###.......................................###o#o#####ooo#ooo#o###o#o###.",
    ".####o#o##ooooooooooo##o#o####.......................................####o#o##ooooooooooo##o#o####.",
    ".###o#o###o#o#o#o#o#o###o#o###.......................................###o#o###o#o#o#o#o#o###o#o###.",
    "###o#o#o##ooooooooooo##o#o#o###.....................................###o#o#o##ooooooooooo##o#o#o###",
    ".###o#o###o#ooo#ooo#o###o#o###.......................................###o#o###o#ooo#ooo#o###o#o###.",
    ".####o#o##ooooooooooo##o#o####.......................................####o#o##ooooooooooo##o#o####.",
    ".###o#o###o#o#o#o#o#o###o#o###.......................................###o#o###o#o#o#o#o#o###o#o###.",
    ".####o#o###ooooooooo###o#o####.......................................####o#o###ooooooooo###o#o####.",
    ".###o#o#o###ooo#ooo###o#o#o###.......................................###o#o#o###ooo#ooo###o#o#o###.",
    ".####o#o#o###ooooo###o#o#o####.......................................####o#o#o###ooooo###o#o#o####.",
    "..####o#o#o#########o#o#o####.........................................####o#o#o#########o#o#o####..",
    "..###o#o#o#o#######o#o#o#o###.........................................###o#o#o#o#######o#o#o#o###..",
    "...###o#o#o#o#o#o#o#o#o#o###...........................................###o#o#o#o#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#o#o#o#o####...........................................####o#o#o#o#o#o#o#o#o####...",
    "....####o#o#o#o#o#o#o#o####.............................................####o#o#o#o#o#o#o#o####....",
    ".....####o#o#o#o#o#o#o####...............................................####o#o#o#o#o#o#o####.....",
    ".....#####o#o#o#o#o#o#####...............................................#####o#o#o#o#o#o#####.....",
    "......#####o#o#o#o#o#####.................................................#####o#o#o#o#o#####......",
    "........###############.....................................................###############........",
    ".........#############.......................................................#############.........",
    "...........#########...........................................................#########...........",
    "...............#...................................................................#..............."
  ] };

  const hippo = { x: -4, y: 17, rows: [
    "..........................................#########...............................................................................",
    "........................................##############............................................................................",
    "......................................##################..........................................................................",
    ".....................................#####################........................................................................",
    "....................................######ooo#ooo#oo#######.....................###########.......................................",
    "...................................####o#o#o#o#o#o#o#o######.................################.....................................",
    "..................................####oooooooooooooooooo#####............#####################....................................",
    ".................................####o#o#o#o#ooooooo#o#o#o####........#############oooooo#######..................................",
    "................................####o#ooo#ooooooooooo#ooo#o####....###########ooo#oooooooooo#####.................................",
    "...............................####o#o#o#o#ooooooooo#o#o#o#o###############o#o#o#ooooooooo#o#o####................................",
    "..............................####oooooooooooooooooooooooooooo##########ooooooooooooooooooooooo####...............................",
    "..............................###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#ooooo#o#o#o#o#o#o###...............................",
    ".............................#####ooo#ooooooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#oo##ooo#oo####..............................",
    ".............................####o#o#o#ooooo#o#########o#o#o#o#o#o#o#o#o#o#o#ooooo#o#########o#o#####.............................",
    "............................####ooooooooooooo#####o#####ooooooooooooooooooooooooooo#####o#####oooo###.............................",
    "............................###o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o####............................",
    "...........................####oo#ooo#ooo#o###oooooo#oo###ooo#ooo#ooo#ooo#ooo#ooo###oooooo#oo###o#o###............................",
    "...........................####o#o#o#o#o#o###o#ooo#####o###o#o#o#o#o#o#o#o#o#o#o###ooo#o#####o###o#####...........................",
    "...........................###oooooooooooo##ooooo#######o##ooooooooooooooooooooo##ooooo#######o##oo####...........................",
    "..........................#####o#o#o#o#o#####o#o#############o#o#o#o#o#o#o#o#o#####o#o#############o###...........................",
    "..........................####ooo#ooo#ooo##oooo#############o#ooo#ooo#ooo#ooo#o##oooo#############oo###...........................",
    "..........................###o#o#o#o#o#o###ooo######ooo######o#o#o#o#o#o#o#o#o###o#oo#####ooo######o####..........................",
    "..........................###oooooooooooo##oooo#####ooo#####ooooooooooooooooooo##oooo#####ooo#####oo####..........................",
    ".........................####o#o#o#o#o#o###o#o######ooo######o#o#o#o#o#o#o#o#o###o#o######ooo######o####..........................",
    ".........................#####ooo#ooo#oo##oooo################ooo#ooo#ooo#ooo###oooo###############oo###..........................",
    ".........................####o#o#o#o#o#o###ooo###############o#o#o#o#o#o#o#o#o###o#oo##############o####..........................",
    ".........................###ooooooooooooo##oooo#############ooooooooooooooooooo##oooo#############ooo####.........................",
    ".........................####o#o#o#o#o#o###o#o###############o#o#o#o#o#o#o#o#o###o#o###############o#####.........................",
    "........................####o#ooo#ooo#ooo##oooo#############o#ooo#ooo#ooo#ooo#o##oooo#############ooo####.........................",
    "........................#####o#o#o#o#o#o####oo#o#############o#o#o#o#o#o#o#o#o#####ooo#############o#######.......................",
    "........................####oooooooooooooo##ooooo#ooo###o##ooooooooooooooooooooo##ooooo#ooo###o##oooo########.....................",
    "......................#######o#o#o#o#o#o#o###o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o###o#o#o#o######....................",
    "...................#########o#ooo#ooo#ooo#o###oooooo#oo###ooo#ooo#ooo#ooo#ooo#ooo###oooooo#oo###o#ooo#ooo######...................",
    "..................#######o#o#o#o#o#o#o#o#o#o###ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o###o#o#o#o#o#o#o#####.................",
    "................########o#o#ooooooooooooooooo#####o#####ooooooooooooo#########################ooooooooooooooo#####................",
    "...............########o###o#o#o#o#o#o#o#o#o#o#########o#o#o#o#############o#o#o#o#o#o#o#############o#o#o#o#o#####...............",
    "..............######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo##oo#ooo#oo########oooooooooooooooooooooooooooo#######oo#ooo#oo####..............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######o#o#o#####.............",
    "............####o#o#o#o#o#o#oooooooooooooooooooooooooo######ooooooooooooooooooooooooooooooooooooooooooo######ooooo####............",
    "...........####o###o###ooooo#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####...........",
    "..........####o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###...........",
    ".........####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#####o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o####..........",
    "........####o#o#o#oooooooooooooooooooooooooooo####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".......####o###o#ooooooooooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#ooooo#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#####ooooo####.........",
    "......####o#o#o#ooooooooo#o#o#ooo#ooo#ooo#o###oooooooooooooooo#########oooooooooooooooooooooooooooooooooo#########oooo####........",
    "......###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooooo############oooooo#ooo#ooo#ooo#ooo#ooo#oooo############oooo####.......",
    ".....#####o#o#ooooooo#o#o#o#ooooooooooooo###oooooooooooooooo#############oooooooooooooooooooooooooooooo#############ooo####.......",
    "....#######o#ooooooo###o###o###o###o###o###o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o####......",
    "....####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo###############oooooooooooooooooooooooooooo###############oooo####.....",
    "...####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#o#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############oo#o#o####....",
    "...#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o###ooo#oooooooooooooooo#############oooooooooooooooooooooooooooooo#############ooooooo####...",
    "..#####o###ooooo###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o###...",
    "..####o#o#ooooooo#o#o#o#o#o#o#o#o#o###ooo#ooooooooooooooooooo###########oooooooooooooooooooooooooooooooo###########oooooooooo###..",
    "..###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#ooo#ooo#o####..",
    "..####o#o#ooooo#o#o#o#o#o#o#o#o#o#o##oo#oooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#oo###.",
    ".######o#ooooo#o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#####o#ooooooo#o#o#o#o#o#o#o#o#o#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.",
    ".####o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###.",
    ".###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo###.",
    "#######o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####oo###.",
    "###o###o###o###o###o###o###o###o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####ooo####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#oo#######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooo#o###..",
    "###o###o###o###o###o###o###o###o###o###o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#o########oo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########o#ooo#o#####..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o######..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo###############o#ooo#ooo#ooo#ooo#ooo#ooo#oo###############oo#ooo#o###o###..",
    "###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o##################################################oooo###o#o#o###o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo###########################################o##ooooo##ooo#o###o#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###oooooo##############################o#o#o##ooooooo##o#o###o#o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o##ooooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooo###o###o#o#o####.",
    "###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o###ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo######o###o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo##ooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooooooo#####o#o#o#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o##ooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo###o#o#o#o#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o##ooooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooo###o#o#o#o#o####.",
    "###o###o###o###o###o###o###o###o###o###o###o###o#########o#o###ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##o###o###o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o##ooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooo###o#o#o#o#o####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o########ooooooo##o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo###ooo#ooo#ooo#ooo#ooo#oo##########o##ooooo##o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####ooooo############o#####################o###ooooo###o###o###o######",
    "##################################################################o##########################################o####################",
    ".################################################################################################################################.",
    "..##############################################################################################################################..",
    "...############################################################################################################################..."
  ] };

  const foam = { x: -1, y: 88, rows: [
    "........................................................................................................................##.....",
    "..........#############..............................................................................................########..",
    ".......###################.........................................................................................#####o#####.",
    "....######ooooooooooooo#####.....................................................................................#####oooooo##.",
    "..######o#o#o#o#o#o#o#o#o#####................................................................................######o#o#o#o###.",
    ".####oooooooooooooooooooooo######........................................########.........................########ooooooooooo##",
    ".###o#o#o#o#o#o#o#ooooooo#o#o#####.................................##########################......###########o#o#o#o#o#o#o###.",
    ".##ooooooooooooooooooooooooooooo####............................#########oooooooo#########################oooooooooooooooooo##.",
    "##o#o#o#o#o#o#o#o#o#o#ooooooooooo#####.......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".##oooooooooooooooooooooooooooooooo#####.................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".###o#o#o#############o#o#o#ooooooo#o########.......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".####oo##################ooooooooooooooo#################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "..########............######o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".....##.................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "..........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    "............................####ooooooooooooooooooooooooooooooooooo##########################oooooo############................",
    "..............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########........##########################....................",
    "...............................######oooooooooooooooooooooooo######..........................######............................",
    "..................................######o#o#o#o#o#o#o#o#o#######...............................................................",
    ".....................................#######ooooooooo########..................................................................",
    "........................................##################.....................................................................",
    "............................................#########.........................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 24, 1, 1);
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
    const t=frame%72,k=(t+35)%72,surface=pulse(k,12,28,47,65);
    const y=R(72-19*pulse(k,2,9,62,71)-53*surface);
    const twitch=R(5*sin(t*PI/3)*pulse(k,17,26,40,50));
    paint(water);
    for(const part of [ears,hippo])paint(part,0,0,(x,v,c)=>{
      const top=v+y+(part===ears?twitch:0);
      if(top<=97)dot(x,top,c);
    });
    paint(foam,0,0,(x,v,c)=>dot(x+R(2*sin(t*PI/12+(v-foam.y)*.09)),v,c));
    return canvas;
  };
})();
return hippo_mono;
},
function(){
const moonboots_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 177;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const boot = { x: -1, y: 8, rows: [
    "..................################################################...............................................................",
    "................####################################################.............................................................",
    "...............######################################################............................................................",
    "...............###oo#o######o######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###............................................................",
    "..............####o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........................................................",
    "..............###o#####ooo#o#o#ooo####oooooooooooooooooooooooooooo####...........................................................",
    "..............########o###########o####oooooooooooooooooooooooooo#o###...........................................................",
    "..............###o##ooo###########ooo##oooooooooooooooooooooooooooo###...........................................................",
    "..............######o###############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........................................................",
    "..............#####oo####ooo########oo##oo#ooo#ooo#ooo#ooo#ooo#ooo####...........................................................",
    "..............####o#####ooooo#########o###o#o#o#o#o#o#o#o#o#o#o#o#o###...........................................................",
    "..............####oo###ooooooo#######oo##ooo#ooo#ooo#ooo#ooo#ooo#oo###...........................................................",
    "..............####o####ooooooo########o###o#o#o#o#o#o#o#o#o#o#o#o#o###...........................................................",
    "..............#####o###ooooooo#######o###o#ooo#ooo#ooo#ooo#ooo#ooo#####..........................................................",
    "..............####o#####ooooo######o##o###o#o#o#o#o#o#o#o#o#o#o#o#o####..........................................................",
    "..............####oo#####ooo######o##oo##o#o#o#o#o#o#o#o#o#o#o#o#oo####..........................................................",
    "..............####o##############o####o#########################o#o####..........................................................",
    "..............#####o############o####o###o#o#o#o#o#o#o#o#o#o#o#ooo#####..........................................................",
    "..............####o############o######o###o###o###o###o###o###o#o#o####..........................................................",
    "..............#####oo#########o#####oo###o#o#o#o#o#o#o#o#o#o#o#o#oo####..........................................................",
    "..............######o########o######o###########################o#o####..........................................................",
    "...............#####oo######o######oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..........................................................",
    "...............#######o###########o####################################..........................................................",
    "................######oooooo#oooooo###############################oo###..........................................................",
    ".................#######o#o#o#o#o############oooooooooo#o#o#####o#o####..........................................................",
    ".................####o######o################ooooooooooooo#####o#o#o###..........................................................",
    ".................###o#o######################oooooooooo#o#o#####o#o####..........................................................",
    ".................####ooo#ooo#oo##############oooooooooooooo####o#ooo###..........................................................",
    ".................###o#o#o###o###o############oooooooooo#o#o#####o#o####..........................................................",
    ".................####o#o#o#o#o#o#o#o#########ooooooooooooo#####o#o#o###..........................................................",
    ".................###o#o#o#o###o###o##########oooooooooo#o#o#####o#o####..........................................................",
    ".................####ooo#o#o#o#o#o#o#########oooooooooooooo####o#ooo###..........................................................",
    ".................###o#o#o#o#o#o##############oooooooooo#o#o#####o#o####..........................................................",
    ".................####o#o#o#o#o###############ooooooooooooo#####o#o#o###..........................................................",
    ".................###o#o#o#o#o#o##############oooooooooo#o#o#####o#o####..........................................................",
    ".................####ooo#ooo#oo##############oooooooooooooo####o#ooo###..........................................................",
    ".................###o#o#o###o###o############oooooooooo#o#o#####o#o####..........................................................",
    ".................####o#o#o#o#o#o#o#o#########ooooooooooooo#####o#o#o###..........................................................",
    ".................###o#o#o#o###o###o##########oooooooooo#o#o#####o#o####..........................................................",
    ".................####ooo#o#o#o#o#o#o#########oooooooooooooo####o#ooo###..........................................................",
    ".................###o#o#o#o#o#o##############oooooooooo#o#o#####o#o####..........................................................",
    ".................####o#o#o#o#o###############ooooooooooooo#####o#o#o###..........................................................",
    ".................###o#o#o#o#o#o##############oooooooooo#o#o#####o#o####..........................................................",
    "....#################ooo#ooo#oo##############oooooooooooooo####o#ooo###..........................................................",
    "..###########################################oooooooooo#o#o#####o#o####..........................................................",
    ".############################################ooooooooooooo#####o#o#o###..........................................................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooo#o#o#####o#o####..........................................................",
    "###o#ooooooooooooooooooooooooooooo#o#o#o#####oooooooooooooo####o#ooo###..........................................................",
    "####ooooooooooooooooooooooooooooo#o#o#o######oooooooooo#o#o#####o#o####..........................................................",
    "###o#ooooooooooooooooooooooooooooo#o#o#o#####ooooooooooooo#####o#o#o###..........................................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oooooooooo#o#o#####o#o####..........................................................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###############oooooooooooooo####o#ooo###..........................................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#########o########oooooooooo#o#o#####o#o####..........................................................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####ooooooooooo#####o#o#o###..........................................................",
    "####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o######################..........................................................",
    "###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#########################..........................................................",
    ".###o#o#o#o#o#o#o#o#o#o#####o###############o##########################..........................................................",
    ".########################o#o########o########o#o###ooooooooo############.........................................................",
    "..######################o#o#####o#o#o#o#o#####o#o##########################......................................................",
    "....###################o#o####ooooooooooooo####o#o##########################.....................................................",
    "..................######o#####o#o#o###o#o#o#####o#####o#o#o#o#o#ooo#o#o#######...................................................",
    "..................###o#o####oo#o#########o#oo####o#o###o#o#o#o#ooooo#o#o#########................................................",
    "..................####o#####o#o###########o#o#####o###o#o#o#o#ooooo#o#o#o#o#######...............................................",
    ".................####o#o##oooo#############oooo##o#o###o#o#o#ooooo#o#o#o#o#o########.............................................",
    ".................###o#####o#o#######ooo#####o#o#####o###o#o#o#ooo#o#o#o#o#o#o#o#######...........................................",
    ".................####o###o#o####oooo#########o#o###o###o#o#o#ooo#o#o#o#ooo#o#o#o########.........................................",
    ".................###o#o###o#######o#o#o#######o###o#o###o#o#ooo#o#o#o#ooooo#o#o#o#o#######.......................................",
    ".................####o###ooo#####ooo#ooo#####ooo###o#####o#ooooo#o#o#ooooo#o#o#o#o#o########.....................................",
    ".................###o#####o#######o#o#o#######o#####o#####ooooo#o#o#ooooo#o#o#ooo#o#o#o#########.................................",
    "................###o#o##oo#######o#o#o#o#######oo##o#o####oooo#o#o#ooooo#o#o#ooooo#o#o#o############.............................",
    ".................###o#o###o#######o#o#o#######o###o#o##o###oo#o#o#ooooo#o#o#ooooo#o#o#o#o#o############..........................",
    ".................####o###ooo#####ooo#ooo#####ooo###o###oo##o#o#o#ooooo#o#o#ooooo#o#o#o#o#o#o##############.......................",
    ".................###o#####o#######o#o#o#######o#####o##ooo##o#o#ooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#############.....................",
    ".................####o###o#o#################o#o###o###ooo###o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o##############...................",
    ".................###o#o###o#o###############o#o###o#o##oooo###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#############.................",
    ".................####o#o##oooo#############oooo##o#o###ooooo###o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####o#######................",
    "..................##########o#o###########o#o#########ooooooo###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o##############..............",
    "..................###o#o####oo#o#########o#oo####o#o##oooooooo##########ooo###################################o#####.............",
    "...................###o#o#####o#o#o###o#o#o#####o#o##oooooooooo##########o#################################ooooo#####............",
    "...................####o#o####ooooooooooooo####o#o###ooooooooooooooooooooooooooo#ooo#####################ooooooooo####...........",
    "....................####o#######o#o#o#o#o#######o###oooooooooooooooooooooooooo##o##oooooooo########oooooooooooooooo####..........",
    ".....................####o#o########o########o#o###o#ooooooooooooooooooooooo#o#o#o#ooooooo######oooooooooooooooooooo####.........",
    "......................####o#o#o###########o#o#o###o###o##oooooooooooooooo#o###o###oooooo######ooooooooooooooooooooooo####........",
    "......................#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooooooooo#o#o#o#o#oooooo#####oooooooooooooooooooooooooo###........",
    "......................######o###o###o###o###o###o###o###o###o###ooooo###o###o###oooooo####oooooooooooooooooooooooooooo####.......",
    "......................###o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo####oooooooooooooooooooooooooooooo####......",
    "......................####o#########o########oooooooo#o###o###o###o###o###o#ooooooooo###oooooooooooooooooooooooooooooooo###......",
    "......................###ooooo#############ooooooooooooooo#o#o#o#o#o#o#o#ooooooooooo###ooooooooooooooooooooooooooooooooo####.....",
    "......................####o#o#o#o#o###o#o#o#ooooooooooooooooo###o###o##oooooooooooo####oooooooooooooooooooooooooooooooooo###.....",
    "......................###o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#oooooooooooooo###ooooooooooooooooooooooooooooooooooo####....",
    "......................####o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooo###....",
    "......................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooo####...",
    "......................####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo##############################ooooooooooooooo####...",
    "......................###o#ooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooo##################################oooooooooooooo###...",
    "......................####o###################################################o###o###o###o###o###o###o###o#############ooo####..",
    "......................###o###################################################o#ooooooooooooooooooooooooo#o#o##############o####..",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####o#o#o#o#o########..",
    "......................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#####..",
    "......................####o#oooooooooooooooooooooooooooooooooooooooooooooo####o###o###o###o###o###o###o###o###ooooooooo#o######..",
    "......................###ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooo#oo#####.",
    "......................####o#oooooooooooooooooooooooooooooooooooooooooooooo##o###o###o###o###o###o###o###o#####ooooooooo#o#o#####.",
    "......................###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo######.",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#####.",
    "......................###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##################################ooo#ooo#ooo#oo######",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o#o#o#o#o#o#o#o######",
    "......................###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......................###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "......................####o#o#########o#o#o#o#o#########o#o#o#o#########o#o#o#o#o#########o#o#o#o#########o#o#o#o#o###########...",
    "......................###o#oo##########ooo#ooo##########oo#ooo###########o#ooo#o###########ooo#oo##########ooo#ooo############...",
    ".......................###o#o###########o#o#o###########o#o#o#o###########o#o#o###########o#o#o#o###########o#o#o############....",
    ".......................###oo###o#o#o###o#ooo#o###o#o#o###ooo#oo##o#o#o###ooo#ooo###o#o#o##oo#ooo###o#o#o###o#ooo#o###o#o#o###....",
    "........................####o###########o#o#o###########o#o#o#o###########o#o#o###########o#o#o#o###########o#o#o############....",
    ".........................######o#o#o#############o#o#o###########o#o#o#############o#o#o###########o#o#o#############o#o#o###....",
    "..........................###################################################################################################....",
    "............................#################################################################################################....",
    ".............................##########.......##########.......##########.......##########.......##########.......##########.....",
    "..............................########.........########.........########.........########.........########.........########......"
  ] };

  const coil = { x: 1, y: 56, rows: [
    "......##............................",
    "...########.........................",
    "..############......................",
    ".######o########....................",
    ".#####o###o#######..................",
    ".####o#o#o#o#########...............",
    "####o###o###o###########............",
    ".####o#o#o#o#o#o#o########..........",
    ".#####o###o###o###o##########.......",
    ".######o#o#o#o#o#o#o#o#########.....",
    "..######o###o###o###o###o########...",
    "...########o#o#o#o#o#o############..",
    ".....#########o#############o######.",
    "...####################o#ooo#ooo###.",
    "..################o#o#o#o#o#o#o####.",
    ".######o#######ooo#ooo#ooo#ooo#oo###",
    ".#####o###o#####o#ooooo#o#o#o#o####.",
    ".####o#o#o#o######oo#ooo#ooo#ooo###.",
    "####o###o###o#########o#o#o#o######.",
    ".####o#o#o#o#o#o#o######oo########..",
    "######o###o###o###o##############...",
    ".######o#o#o#o#o#o#o#o#########.....",
    ".#######o###o###o###o###o########...",
    ".##########o#o#o#o#o#o############..",
    "..############o#############o######.",
    "...####################o#ooo#ooo###.",
    "..################o#o#o#o#o#o#o####.",
    ".######o#######ooo#ooo#ooo#ooo#oo###",
    ".#####o###o#####o#ooooo#o#o#o#o####.",
    ".####o#o#o#o######oo#ooo#ooo#ooo###.",
    "####o###o###o#########o#o#o#o######.",
    ".####o#o#o#o#o#o#o######oo########..",
    "######o###o###o###o##############...",
    ".######o#o#o#o#o#o#o#o#########.....",
    ".#######o###o###o###o###o########...",
    ".##########o#o#o#o#o#o############..",
    "..############o#############o######.",
    "...####################o#ooo#ooo###.",
    "..################o#o#o#o#o#o#o####.",
    ".######o#######ooo#ooo#ooo#ooo#oo###",
    ".#####o###o#####o#ooooo#o#o#o#o####.",
    ".####o#o#o#o######oo#ooo#ooo#ooo###.",
    "####o###o###o#########o#o#o#o######.",
    ".####o#o#o#o#o#o#o######oo########..",
    "######o###o###o###o##############...",
    ".######o#o#o#o#o#o#o#o#########.....",
    ".#######o###o###o###o###o########...",
    ".##########o#o#o#o#o#o############..",
    "..############o#############o######.",
    "...####################o#ooo#ooo###.",
    "......############o#o#o#o#o#o#o####.",
    "...##########o#ooo#ooo#ooo#ooo#oo###",
    "..########o#o#o#o#ooooo#o#o#o#o####.",
    ".#####oo#ooo#ooooooo#ooo#ooo#ooo###.",
    ".###o#o#o#ooooo#o#o#o#o#o#o#o######.",
    ".###oo#ooo#ooo#ooo#ooo#ooo########..",
    "####o#o#o#o#o#o#o#o#o#o##########...",
    ".####ooo#ooo#ooo#oo###########......",
    ".###o#o#o#o#o##############.........",
    ".######oo##############.............",
    "..#################.................",
    "...##########.......................",
    "......###..........................."
  ] };

  const heel = { x: -2, y: 107, rows: [
    "....#####################################....",
    "..#########################################..",
    ".###########################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###oo#ooooooooooooooooooooooooooooooo#ooo####",
    "###o#ooooooooooooooooooooooooooooooo#o#o#o###",
    "####o#ooooooooooooooooooooooooooooooo#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    ".############o#o#o#########o#o#o############.",
    ".###########################################.",
    "..#########################################..",
    "...######################################....",
    "...##########.....##########...##########....",
    "....########.......########.....########....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 32, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,squash=pulse(t,4,10,11,17),jump=pulse(t,12,23,26,42);
    const release=pulse(t,12,17,23,34),y=-R(22*sin(jump*PI/2));
    const scale=1-.42*squash+.32*release;
    paint(boot,0,y);
    stretch(coil,16,62,1,scale,0,y);
    paint(heel,0,y+R(46*(scale-1)));
    return canvas;
  };
})();
return moonboots_mono;
},
function(){
const baklava_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 173;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const base = { x: -6, y: 32, rows: [
    "............................................................###............................................................",
    "...........................................................#####...........................................................",
    ".........................................................#########.........................................................",
    ".......................................................#############.......................................................",
    ".....................................................########o########.....................................................",
    "...................................................#######o#ooo#o#######...................................................",
    ".................................................########o#ooooo#o########.................................................",
    "................................................######ooooooooooooooo######................................................",
    ".............................................########o#o#ooooooooo#o#o########.............................................",
    "...........................................#######o#ooooooooooooooooooo#o#######...........................................",
    "..........................................#######o#o#ooooooo#o#ooooooo#o#o#######..........................................",
    "........................................#######ooooooooooooooooooooooooooooo#######........................................",
    "......................................#######o#o#ooooooo#o#o#o#o#o#ooooooo#o#o#######......................................",
    "....................................########ooo#ooooooo#ooo#ooo#ooo#ooooooo#ooo########....................................",
    "..................................#######o#o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooo#o#o#######..................................",
    "................................#######ooooooooooooooooooooooooooooooooooooooooooooo#######................................",
    "...............................######o#o#ooooooo#o#o#o#o#ooo#o#o#o#o#o#o#o#ooooooo#o#o######...............................",
    ".............................#######ooo#ooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooooooo#ooo#######.............................",
    "..........................#######o#o#ooooooo#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#######..........................",
    ".........................#######oooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooo#######.........................",
    ".......................########o#ooooooo#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o########.......................",
    ".....................#######ooo#ooooooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#######.....................",
    "...................########o#o#ooooooo#o#o#oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o########...................",
    ".................#######ooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.................",
    "...............########o#o#ooooooo#o###oo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o########...............",
    "..............######ooo#ooooooo#ooo###oo####o#o#ooo#ooo#ooo#ooo#o###ooo#ooo###o#ooo#ooo#ooooooooooo#ooo######..............",
    "............#######o#o#ooooooo#o#o##oo###o#o#o#o###o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooo#o#o#######............",
    "..........#######ooooooooooooooo##oo##o####oo#oo###oooo###ooooooo#ooo##oo#ooo#oo#ooooooooooooooooooooooooo#######..........",
    "........#######o#o#ooooooo#o#oo##oo##o#o#####o#####o###o#o#o#####o#o#######o#o#####o#o#o#o#o#o#o#ooooo#o#o#o#######........",
    "......#######oo#ooooooooooooo##oooo#ooo#oo#######oo#o#o######o####o#########o####oo#ooo#ooo#ooo#ooooooooooo#oo#######......",
    "....#######o#o#ooooooo#o#oo##ooo#o#o#o#o#o#######o#####o#o#############o#########o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#######....",
    "...######ooooooooooooooooo##oooooooooooooooo###ooooo##ooo#ooo#oo######ooo######ooooooooooooooooooooooooooooooooooo######...",
    "..#####o#o#ooooooo#o#ooo###o#o#o#o#o#o#o#o#####o#o#####o#o#o###o#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#####..",
    ".####oo#ooooooooooo#oo##ooo#ooo#ooo#ooo#o#o#o#####o#o###o#o###o#oo####o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#oo####.",
    "###o#o#o#ooooo#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####",
    "#####ooooooooooooooooooooooooooooooooo####ooo#o###ooo#######oooooooo#####oo#o#oo#ooooooooooooooooooooooooooooooooooooo#####",
    "#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#######o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#########oo#ooooooo#ooo#ooo#ooo#ooo#ooo#o###############ooo#ooo#ooo#ooo#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#########",
    "#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o#oo#####oooooooooooooooooooooooooooooo###ooo####oooo#ooo###oooo########o#ooo###oooooooooooooooooooooooooo#####oo#o####",
    "#####o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####",
    "####ooo#o#oo#####oo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#######o#o#o#####ooo###########o#ooo#ooo#ooo#ooo#ooo#oo#####oo#o#ooo####",
    "#####ooo#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o###o#o#####o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#####o###o#ooo#####",
    "####o##oooooo#o#####ooooooooooooooooooooooooo#######ooooo########oooooooo###o###ooooooooooooooooooooooo#####o#oooooo##o####",
    "#########ooo####o######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######o####ooo#########",
    "####o#o#o#ooo#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#ooo#o#o#o####",
    "#############ooo####o######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######o####ooo#############",
    ".###o#o#o#o#o#ooo#o#ooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo#o#ooo#o#o#o#o#o####",
    ".###############oo#o###oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo###o#oo###############.",
    ".###o#o#o#o#o#o#o#ooo#o#oo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#o#ooo#o#o#o#o#o#o#o###.",
    ".############o######oo#o##ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo##o#oo######o############.",
    ".###o#o#o#o#o#ooo#o##oooo#o#ooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#o#oooo##o#ooo#o#o#o#o#o###.",
    ".############o#o#######ooo#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####ooo#######o#o############.",
    ".#######o#o#o#o#o#o#o#o##oo#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#oo##o#o#o#o#o#o#o#o#######.",
    ".####o#########o#o########oooo###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###oooo########o#o#########o####.",
    ".###oooo##o#o#ooo#o#ooo#o#o#ooooo#ooo######ooooooooooooooooooooooooooooooooooooo######ooo#ooooo#o#o#ooo#o#ooo#o#o##oooo###.",
    ".####ooo#o###########o#o#######ooo#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####ooo#######o#o###########o#ooo####.",
    ".###o#o#ooo###o#o#o#ooooo#o#o#o#o#ooo#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#ooo#o#o#o#o#ooooo#o#o#o###ooo#o#o###.",
    ".####o###ooo#########o#o###o#o###o#ooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooo#o###o#o###o#o#########ooo###o####.",
    ".###ooooo#ooo#oo##o#o#ooo#ooo#o#o#ooo#ooo#o#o#####ooooooooooooooooooooooo#####o#o#ooo#ooo#o#o#ooo#ooo#o#o##oo#ooo#oooo####.",
    "..####oo#o###ooo#######o###o#o#o#######o#ooo###o#####o#o#o#o#o#o#o#o#o#####o###ooo#o#######o#o#o###o#######ooo###o#oo####..",
    "...#o#o#ooo#o#ooo#o##oo#o#o#o#o#o#o#o#o#o#ooooo#o#####o#ooo#ooo#ooo#o#####o#ooooo#o#o#o#o#o#o#o#o#o#oo##o#ooo#o#ooo#o#o#...",
    "....######oo####oo#o#########o#o###########o#ooo#########o#o#o#o#o#########ooo#o###########o#o#########o#oo####oo######....",
    ".....###o##oo#ooo#ooo#o###o#o#o#o#ooo#o#o#o###ooo#o#o#####ooooooo#####ooo#ooo###o#o#o#ooo#o#o#o#o###o#ooo#ooo#oo##o###.....",
    ".......######ooo####oo#o##o########o#o#########ooo###o#######o#######o###ooo#########o#o########o##o#oo####ooo######.......",
    ".........###o##oo#o#ooo#o###o#o#o#ooooo#o#o#o#o###ooo#o#o#########o#o#oooo##o#o#o#o#ooooo#o#o#o###o#ooo#o#oo##o###.........",
    "..........######oo#o###ooo#o#######o#o###o#o#######ooo###oo#####oo###ooo#######o#o###o#o#########ooo###o#oo######..........",
    "............####o#ooo#o#ooooo##oo#o#ooo#o#ooo#o#o###ooooo#oo###oo#oooooo##o#o#ooo#o#ooo#o#oo##ooooo#o#ooo#o####............",
    "..............######oo#o##oooo###o###o###o#o#o#######o#ooo#######ooo#o#######o#o#o###o###o###oooo##o#oo######..............",
    "...............#####ooo#o#o#oooo####o#o#o#o#o#o#o#o#o###ooo#o#o#ooo###o#o#o#o#o#o#o#o#o####oooo#o#o#ooo#####...............",
    ".................######ooo#o###ooo#########o#####o#######oooo#oooo#######o#####o#########ooo#####ooo######.................",
    "..................######ooooo#ooo#ooo###o#o#o#o#ooooo#o#o##oo#oo##o#o#ooooo#o#o#o#o###ooo#ooo#ooooo######..................",
    "....................######oooo###o#ooooo#########o#o###o###########o###o#o#########ooooo#o###oooo######....................",
    "......................####o#ooooo#o#o#ooo###o#o#ooooo#o#o#o#o#o#o#o#o#ooooo#o#o###ooo#o#o#ooooo#o####......................",
    ".......................########ooo#####o#ooo#######o###o#o#######o#o###o#######ooo#o#####ooo########.......................",
    ".........................#####ooo#ooo#o#o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o#o#ooo#ooo#####.........................",
    "...........................######o#ooooo###o#ooo#########o#o###o#o#########ooo#o###ooooo#o######...........................",
    ".............................###o#o#o#ooo#o#o#ooo###o#o#o#o#o#o#o#o#o#o###ooo#o#o#ooo#o#o#o###.............................",
    "..............................#########o#ooo###ooo#######################ooo###ooo#o#########..............................",
    "................................######o#o#ooooo#o#ooo#o#o#o#o#o#o#o#o#ooooo#ooooo#o#o######................................",
    "..................................#########o#ooo###ooo###############ooo###ooo#o#########..................................",
    "...................................#######o#o#ooo#o#ooo#o#o#o#o#o#o#ooo#o#ooo#o#o#######...................................",
    ".....................................######o###ooo###o#ooo#######ooo#o###ooo###o######.....................................",
    ".......................................#######o#o#ooo#oooooo###oooooo#ooooo#o#######.......................................",
    "........................................#######o###ooo###oooo#oooo###ooo###o#######........................................",
    "..........................................######o#o#ooo#o#o#o#o#o#o#ooo#o#o######..........................................",
    "............................................#########o#ooo#######ooo#o#########............................................",
    "..............................................#####oo#ooooooo#ooooooo#oo#####..............................................",
    "...............................................######o###oooo#oooo###o######...............................................",
    "................................................########o#o#o#o#o#o########................................................",
    "..................................................#######o#######o#######..................................................",
    "....................................................######ooo#ooo######....................................................",
    "......................................................#######o#######......................................................",
    ".......................................................#############.......................................................",
    ".........................................................#########.........................................................",
    "...........................................................#####...........................................................",
    "............................................................###............................................................"
  ] };

  const pastry = { x: 1, y: 0, rows: [
    ".......................................................###.......................................................",
    "......................................................#####......................................................",
    "....................................................#########....................................................",
    "..................................................#############..................................................",
    ".................................................#######o#######.................................................",
    "...............................................######ooo#ooo######...............................................",
    ".............................................#######o#ooooo#o#######.............................................",
    "...........................................######ooooooooooooooo######...........................................",
    ".........................................#######o#o#ooooooooo#o#o#######.........................................",
    ".......................................#######oo#ooooooo#ooooooo#oo#######.......................................",
    "......................................######o#o#ooooooo#o#ooooooo#o#o######......................................",
    "....................................######ooooooooooooooooooooooooooooo######....................................",
    "..................................########o#ooooooo#o#o#o#o#o#ooooooo#o########..................................",
    "................................#######o#ooooooooooo#ooo#ooo#ooooooooooo#o#######................................",
    "...............................#######o#o#ooooo#o#o#o#o#o#ooo#o#o#ooooo#o#o#######...............................",
    ".............................######ooooooooooooooooooooooooooooooooooooooooooo######.............................",
    "...........................#######o#o#ooooooo#o#o#o#o#ooo#o#o#o#o#o#ooooooo#o#o#######...........................",
    ".........................########ooooooooooo#ooo#oo##ooo#ooo#ooo#ooo#ooooooo#ooo########.........................",
    "........................######o#o#ooooooo#o#o#o#o###ooo#o#o#o#o#o#o#o#o#ooooooo#o#o######........................",
    "......................######oooooooooooooooooooo##ooooooooooooooooooooooooooooooooooo######......................",
    "....................######o#o#ooooooo#o#o#o#oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######....................",
    "...................######ooo#ooooooo#ooo#oooo##ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo######...................",
    ".................#######o#o#ooooo#o#o#o#ooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#######.................",
    "...............######oooooooooooooooo######ooooooooooooooooooooooooooooooooooooooooooooooooo######...............",
    ".............#######o#o#ooooooo#o#o###o#o##oo#o#o#o#o#o#o#o#####o#o#o#####o#o#o#o#ooooooo#o#o#######.............",
    "...........#######oo#ooooooo#ooo#o###o#o#o#o#ooo#ooo#ooo#o#o#o###ooo#o#o##oo#ooo#ooooooooooo#oo#######...........",
    ".........#######o#o#ooooooo#o#oo######o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#######.........",
    "........######ooooooooooooooooo##oo####ooo###ooo#o#oo#o####ooo#o#####o#ooo###oooooooooooooooooooooo######........",
    "......######o#o#ooooooo#o#ooo##oo#o#o#######o#o#o#o###o#o###o#o#######o#o###o#o#o#o#o#o#ooooooo#o#o#o######......",
    "....#######o#ooooooooooo#oo##ooo#ooo#o#####o#######o#o###o#######o#########o#ooo#ooo#ooo#ooooooo#ooo#o#######....",
    "...#######o#o#ooooooo#o#oo##ooo#o#o#o#o###o#o#o#o#o#o#o###o#####o#o#o#####o#o#o#o#o#o#o#o#o#ooooooo#o#o#######...",
    "..#####ooooooooooooooooo##oooooooooooo###oooo######ooo####o####ooo#o#####ooooooooooooooooooooooooooooooooo#####..",
    ".#####o#o#ooooooo#o#oo##o#o#o#o#o#o###o#o#o#o#o#####o#####o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####.",
    "###o#ooo#ooooooo#oooo##o#ooo#ooo#ooo#o#o#o###o#o#########ooo#o#######ooo###o#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#####",
    "######o#o#ooo#o#ooo#o#o#o#o#o#o#o#####o#o#####o#o#######o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######",
    "#######oooooooooooooooooooooooooooo####oo####o#o######oooooooooo###o###o###oo#oooooooooooooooooooooooooooo#######",
    "##########o#o#ooo#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o###o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o##########",
    "#####o#####o#ooo#ooo#ooo#ooo#ooo#ooo#############ooo#o####oo#ooo#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#o#####o#####",
    "######oo####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o###o#o###o#o#########o#o#####o#o#o#o#o#o#o#o#o#o#o####oo######",
    "####oo#oo#####oooooooooooooooooooooooooooo#ooo##oooooo#ooo###oooo###o###oo####ooooooooooooooooooooo#####oo#oo####",
    "####ooo###o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#########o#o#####o#o#############o#o#o#o#o#o#o#o#o#o#####o###ooo####",
    "#####ooo#o#oo#####oo#ooo#ooo#ooo#ooo#oo####o#####oo####o#####ooo#oo##########ooo#ooo#ooo#ooo#oo#####oo#o#ooo#####",
    "######ooo#o###o#####o#o#o#o#o#o#o#o#o#o#########o#o#########o#o#o#o#########o#o#o#o#o#o#o#o#o#####o###o#ooo######",
    "###o#o##oooooo#o#####oooooooooooooooooooo#####ooooooo######ooooooooooooooooooooooooooooooooo#####o#oooooo##o#####",
    "##########ooo#o##oo#####o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo##o#ooo##########",
    "###o#o#o#o##oo#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#oo##o#o#o#####",
    ".#######o#####ooo###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo###ooo#####o########",
    ".##o#o#ooo#o#o#ooo#o#ooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#o#ooo#o#o#ooo#o####.",
    ".#######o#o######oo#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#oo######o#o#######.",
    ".##o#o#o#o#o#o#o#o#ooo#o#oo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#o#ooo#o#o#o#o#o#o#o####.",
    ".#########o#o#######ooo###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###ooo#######o#o#########.",
    ".###oo#o#o#ooo#o#o#o##oooo#oooo####ooooooooooooooooooooooooooooooooooooooooooo####oooo#oooo##o#o#o#ooo#o#o#oo###.",
    ".#####o#########o#######ooo###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###ooo#######o#########o#####.",
    ".####o###o#o#o#ooooo#o#o#ooooo#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#ooooo#o#o#ooooo#o#o#o###o####.",
    ".###ooo#########o#o###o###o#ooo###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###ooo#o###o###o#o#########ooo###.",
    ".###oooooo###o#ooooo#o#ooo#ooooooo#o#o####ooooooooooooooooooooooooooooo####o#o#ooooooo#ooo#o#ooooo#o###oooooo###.",
    ".#####ooo#o#######o###o#o#####o#ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooo#o#####o#o###o#######o#ooo#####.",
    ".####o#o#ooo###o#ooo#o#o#o#o#o#o#o#ooo#o######oo#ooo#ooo#ooo#ooo#oo######o#ooo#o#o#o#o#o#o#o#ooo#o###ooo#o#o####.",
    ".###ooo###ooo#o#########o#o#######o#ooooo#######o#o#o#o#o#o#o#o#o#######ooooo#o#######o#o#########o#ooo###oo####.",
    "..####oooo#ooo#o###o#o#ooo#o#o#o#o###o#ooo#o#####ooooooooooooooo####oo#ooo#o###o#o#o#o#ooo#o#o###o#ooo#oooo####..",
    "...####oo#o###ooo###o#########o#########ooo###o#####o#o#o#o#o#####o###ooo#########o#########o###ooo###o#oo####...",
    "....###o#ooo#o#ooo#o###o#o#o#ooooo#o#o###o#o#o#oo####ooo#ooo####oo#o#ooo###o#o#ooooo#o#o#o###o#ooo#o#ooo#o###....",
    ".....#####ooo#o##oo#o#########o#o###o#######ooo#########o#########o#oo######o###o#o#########o#oo##o#ooo#####.....",
    ".......####ooo#o#o#ooo###o#o#ooooo#ooo#o#o###ooo#o#o#########o#o#oooo##o#o#ooo#ooooo#o#o###ooo#o#o#ooo####.......",
    "........######ooo###ooo###o#####o###o#o#######ooo###############ooo#######o#o###o#####o###ooo###ooo######........",
    "..........###o#ooo#o#ooo#o###o#ooo#o#o#o#o#o#o#ooo#o#o#####o#o#ooo#o#o#o#o#o#o#ooo#o###o#ooo#o#ooo#o###..........",
    "...........######oo#o###ooo###o#######o#o#########ooo#######ooo#########o#o#######o###ooo###o#oo######...........",
    ".............####o#ooo#o#oooo###oo#o#o#ooo#o#o#o###ooo#o#o#ooo###o#o#o#ooo#o#o#oo###oooo#o#ooo#o####.............",
    "...............#####ooo###o#ooo#############o#########oo#oo#########o#############ooo#o###ooo#####...............",
    "................#####ooo#o#o#ooooo###o#o#o#ooooo#o#o###o#o###o#o#ooooo#o#o#o###ooooo#o#o#ooo#####................",
    ".................#######ooo###o#ooooo#######o#o###o###########o###o#o#######ooooo#o###ooo#######.................",
    "...................####o#ooooo#ooo#ooo#o#o#ooooo#o#ooo#o#o#ooo#o#ooooo#o#o#ooo#ooo#ooooo#o####...................",
    ".....................#######ooo###o#ooooo#####o###o#o#######o#o###o#####ooooo#o###ooo#######.....................",
    "......................#####o#ooooo#o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#ooo#o#ooo#o#o#ooooo#o#####......................",
    "........................######o#ooooo###ooo#########o#o###o#o#########ooo###ooooo#o######........................",
    "..........................###o#ooo#ooo#o#o#oo##o#o#ooo#o#o#ooo#o#o##oooo#o#ooo#ooo#o###..........................",
    "...........................#######o#ooooo###ooo###################o#oo##ooooo#o#######...........................",
    ".............................######o#o#ooo#o#ooo###o#o#o#o#o#o###ooo#o#ooo#o#o######.............................",
    "..............................######o###ooo###ooo###############ooo###ooo###o######..............................",
    "................................#######o#o#ooo#ooo#o#o#o#o#o#o#ooo#ooooo#o#######................................",
    "..................................######o###ooo###ooo#######ooo###o#oo##o######..................................",
    "...................................######o#o#ooo#o#ooo#####ooo#o#ooo#o#o######...................................",
    "....................................######o###ooo#####oo#oo#####ooo###o######....................................",
    "......................................######oo#ooo#o#o#o#o#o#o#ooo#oo######......................................",
    "........................................######o###ooo#######ooo###o######........................................",
    ".........................................######o#o#ooo#o#o#ooo#o#o######.........................................",
    "...........................................###########oo#oo###########...........................................",
    "............................................#######o#o#o#o#o#o#######............................................",
    "..............................................######o#######o######..............................................",
    "................................................#####o#o#o#o#####................................................",
    ".................................................#######o#######.................................................",
    "...................................................###########...................................................",
    "....................................................#########....................................................",
    "......................................................#####......................................................",
    ".......................................................###......................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 26, 1, 1);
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

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,shift=pulse(t,7,23,34,48);
    paint(base);
    paint(pastry,R(18*shift)-4,-R(7*shift));
    for(const [start,u,v]of [[18,100,36],[22,91,45],[28,111,33]]){
      const age=t-start;
      if(age<0||age>13)continue;
      const x=u+R(14*sin(age*.2)),y=v+R(.37*age*age);
      disk(x,y,5);
      disk(x-1,y-1,2,'o');
    }
    return canvas;
  };
})();
return baklava_mono;
},
function(){
const barn_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const barn = { x: -7, y: -8, rows: [
    "..................................................................###..................................................................",
    "................................................................#######................................................................",
    "..............................................................###########..............................................................",
    "............................................................###############............................................................",
    "..........................................................###################..........................................................",
    "........................................................#######o#o#o#o#o#######........................................................",
    "......................................................###########################......................................................",
    "....................................................#######o#o#o#ooooo#o#o#o#######....................................................",
    "..................................................##############ooo#ooo##############..................................................",
    "................................................#######o#o#o#ooo#o#o#o#ooo#o#o#o#######................................................",
    "..............................................##############ooo#########ooo##############..............................................",
    "............................................#######o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#######............................................",
    ".........................................###############ooo#################ooo###############.........................................",
    "........................................#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######........................................",
    ".....................................###############ooo##########################oo###############.....................................",
    "....................................#######o#o#o#ooooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#######....................................",
    "..................................###############oo##############ooooo###############oo##############..................................",
    "...............................########o#o#o#ooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#ooo#o#o#o########...............................",
    "..............................##############ooo##############oooooo#oooooo###############oo##############..............................",
    "...........................########o#o#o#ooooo#o#o#o#o#o#o#ooooooo#o#ooooooo#o#o#o#o#o#o#o#ooo#o#o#o########...........................",
    "..........................##############oo###############oooooo###o###o#ooooooo##############oo##############..........................",
    ".........................######o#o#o#o#ooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooo#o#o#o######.........................",
    "........................############ooo##############oooooo#o#o###o#o#o#o#o#oooooo###############oo############........................",
    ".......................####o#o#o#ooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooo#o#o#o####.......................",
    "......................###########oo##############oooooo###o###o###o###o###o###o#oooooo###############oo##########......................",
    "......................###o#o#ooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooo#o#o###......................",
    ".....................########oo##############oooooo#o#o#o#o#o#o###o#o#o###o#o#o#o#o#oooooo###############oo#######.....................",
    "....................#####o#ooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#ooo#o#####....................",
    "....................########o############ooooooo##o###o###o###o###o###o###o###o###o###oooooooo#############o#######....................",
    "...................####o#o#o#o#o#o#o#o#ooooooo#o#o#o###############################o#o#o#ooooooo#o#o#o#o#o#ooo#o####...................",
    "..................########oo#########oooooooo#o#o#o#################################o#o#o#o#oooooo###########o#######..................",
    "..................#####o#ooo#o#o#o#ooooooo#o#o#o#o###ooooooooooooooooooooooooooooo###o#o#o#o#ooooooo#o#o#o#o#ooo#####..................",
    ".................########o#######oooooo###o###o###o##ooooooooooooooooooooooooooooo####o###o###o#oooooo########o#######.................",
    ".................####o#ooo#o#o#ooooooo#o#o#o#o#o#o###oo###########ooo###########oo###o#o#o#o#o#o#ooooooo#o#o#ooo#o####.................",
    "................########o######oooooo#o#o#o#o#o###o##oo###########ooo###########oo##o#o#o#o#o#o#o#oooooo#######oo######................",
    "...............####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o###oo########o##ooo########o##oo###o#o#o#o#o#o#o#o#ooooo#o#o#ooo#o####...............",
    "...............########o######ooo#o###o###o###o###o##oo#######o###ooo#######o###oo####o###o###o###o###ooo########o######...............",
    "..............#####o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o###oo###########ooo###########oo###o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#####..............",
    "..............#######oo#####ooo#o#o#o#o#o#o#o#o###o##oo###########ooo###########oo##o#o###o#o#o#o#o#o#o#ooo#######o######..............",
    ".............####o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o###oo######o####ooo######o####oo###o#o#o#o#o#o#o#o#o#ooooo#o#o#ooo#o####.............",
    "............########o######ooo####o###o###o###o###o##oo#####o#####ooo#####o#####oo####o###o###o###o###o##ooo#######oo######............",
    "............###o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###oo####o######ooo####o######oo###o#o#o#o#o#o#o#o#o#o#ooooo#o#o#ooo#o###............",
    "...........########o######ooo#o#o#o#o#o###o#o#o###o##oo###########ooo###########oo##o#o###o#o#o###o#o#o#o#ooo########o######...........",
    "..........#####o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###oo####o######ooo####o######oo###o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#####..........",
    "..........#######oo######ooo##o###o###o###o###o###o##oo###o#######ooo###o#######oo####o###o###o###o###o###oooo########oo#####..........",
    ".........####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###oo###########ooo###########oo###o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o####.........",
    ".........#######o######ooo##o#o###o#o#o###o#o#o###o##oo###########ooo###########oo##o#o###o#o#o###o#o#o#o#o##ooo#######oo#####.........",
    "........#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###oo###########ooo###########oo###o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#ooo#####........",
    ".......########o######ooo#o###o###o###o###o###o###o##oo###########ooo###########oo####o###o###o###o###o###o###ooo########o######.......",
    ".......####o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###oo###########ooo###########oo###o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#ooo####.......",
    "......#######oo######oooo#o#o#o###o#o#o###o#o#o###o##ooooooooooooooooooooooooooooo##o#o###o#o#o###o#o#o###o#o#oooo########oo#####......",
    "......###o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o###......",
    ".....#######o######ooo####o###o###o###o###o###o###o###################################o###o###o###o###o###o###o##ooo#######oo#####.....",
    "....#####o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#####....",
    "...########o######ooo#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###o#o#o###ooo########o######...",
    "...####o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#ooo####...",
    "..#######oo######ooo##o###o###o###########################################################################o###o###oooo########oo#####..",
    "..###o#o#o#o#o#oooo##o#o#o#o#o###########################################################################o#o#o#o#o##oooo#o#o#o#o#o###..",
    ".###############ooooo#o###o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o###ooooo###############.",
    "#####o#o#o#o#o#ooooo#o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#ooooooo#o#o#o#o#o#####",
    "##############ooo#oo##o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###ooo#ooo##############",
    ".############ooooooo#o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#ooooooooo############.",
    "..###########oooooooo#o###o#o#############################################################################o#o#o###oooooooo###########..",
    "...###########oooooo#o#o#o#o#o#########################################################################o#o#o#o#o#ooooo#oo###########...",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###########################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###########################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###########################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........###o#o#ooooo#o###o#o#o###o#o#############################################################o#o#o###o#o#o###ooooo#o#o####........",
    ".........####o#ooooo#o#o#o#o#o#o#o#o#o###o#o#####################################################o#o#o#o#o#o#o#o#ooooo#o#o#####........",
    ".........#####o#oooo##o###o###o###o###############################################################o###o###o###o###ooooo###o####........",
    ".........####o#ooooooooooooooooooooooo###o#o####################################################oooooooooooooooooooooooooo#####........",
    ".........###o#oooooooooooooooooooooooo##########################################################ooooooooooooooooooooooooo#o####........",
    ".........####o#ooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooo#####........",
    ".........#####oooooooooooooooooooooooo##########################################################ooooooooooooooooooooooooo#o####........",
    ".........####o#ooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooo#####........",
    ".........###o#o###o#o#o###o#o#o###o#o#############################################################o#o#o###o#o#o###o#o#o#o#o####........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o###########################################################o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".........######################################################################################################################........",
    "..........####################################################################################################################.........",
    "...........##################################################################################################################..........",
    "............################################################################################################################..........."
  ] };

  const left = { x: 32, y: 54, rows: [
    "..##########################..",
    ".############################.",
    "##############################",
    "###oooooooooooooooooooooooo###",
    "###oooooooooooooooooooooooo###",
    "##ooooo#o#o#o#o#o#o#o#oooooo##",
    "##o########o###o###o##oooooo##",
    "##########o#o#o#o#o#o#ooooo###",
    "#############o###o###oooooo###",
    "###oooooo#o#o#o#o#o#ooooooo###",
    "###ooooooo#o###o###oooooooo###",
    "###oooooooo#o#o#o#o#ooooooo###",
    "###ooooooo###o###o##ooooooo###",
    "###oo#ooooo#o#o#o#ooooooooo###",
    "###oo#oooooo###o###ooooo#oo###",
    "###oo#ooooooo#o#o#ooooooooo###",
    "###ooo#ooooo#o###oooooo##oo###",
    "###oo#o#ooooo#o#ooooooo#ooo###",
    "###oo##oooooo##o#ooooo#o#oo###",
    "###oo#o#ooooooo#ooooooo#ooo###",
    "###ooo###ooooo##oooooo###oo###",
    "###oo#o#ooooooooooooo#o#ooo###",
    "###oo##o##oooooooooo###o#oo###",
    "###oo#o#o#ooooooooooo#o#ooo###",
    "###ooo###o#oooooooo##o###oo###",
    "###oo#o#o#ooooooooo#o#o#ooo###",
    "###oo##o###ooooooo#o###o#oo###",
    "###oo#o#o#o#ooooooo#o#o#ooo###",
    "###ooo###o##oooooo###o###oo###",
    "###oo#o#o#o#ooooooo#o#o#ooo###",
    "###oo##o###ooooooooo###o#oo###",
    "###oo#o#o#ooooooooo#o#o#ooo###",
    "###ooo###ooooooooooo#o###oo###",
    "###oo#o#o#ooooooooooo#o#ooo###",
    "###oo##o#oooooooooooo##o#oo###",
    "###oo#o#ooooooo#ooooo#o#ooo###",
    "###ooo##oooooo##oooooo###oo###",
    "###oo#o#ooooo#o#ooooooo#ooo###",
    "###oo##oooooo##o#ooooo#o#oo###",
    "###oo#ooooooo#o#o#ooooo#ooo###",
    "###ooooooooo#o###ooooooo#oo###",
    "###oo#ooooo#o#o#o#ooooooooo###",
    "###oo#oooooo###o###ooooo#oo###",
    "###oooooooo#o#o#o#o#ooooooo###",
    "###ooooooo###o###o##ooooooo###",
    "###oooooooo#o#o#o#o#ooooooo###",
    "###oooooo##o###o###o#oooooo###",
    "##########o#o#o#o#o#o#ooooo###",
    "#############o###o###oooooo###",
    "##o#######o#o#o#o#o#o#oooooo##",
    "##oooooooooooooooooooooooooo##",
    "###oooooooooooooooooooooooo###",
    "####o####################o####",
    ".############################.",
    "..##########################.."
  ] };

  const right = { x: 59, y: 54, rows: [
    "..##########################..",
    ".############################.",
    "##############################",
    "###oooooooooooooooooooooooo###",
    "###oooooooooooooooooooooooo###",
    "##oooooo#o#o#o#o#o#o#o#ooooo##",
    "##ooooooo###o###o###o#########",
    "###ooooo#o#o#o#o#o#o##########",
    "###ooooo##o###o###o###########",
    "###ooooooo#o#o#o#o#o#oooooo###",
    "###ooooooo##o###o###ooooooo###",
    "###ooooooo#o#o#o#o#oooooooo###",
    "###oooooooo###o###o#ooooooo###",
    "###ooooooooo#o#o#o#ooooo#oo###",
    "###oo#ooooo#o###o##oooooooo###",
    "###ooooooooo#o#o#ooooooo#oo###",
    "###oo#oooooo##o###ooooo##oo###",
    "###ooo#ooooooo#o#ooooo#o#oo###",
    "###oo###ooooo###oooooo##ooo###",
    "###ooo#ooooooo#ooooooo#o#oo###",
    "###oo#o##oooooo#ooooo#o##oo###",
    "###ooo#o#ooooooooooooo#o#oo###",
    "###oo###o#ooooooooooo###ooo###",
    "###ooo#o#ooooooooooo#o#o#oo###",
    "###oo#o###ooooooooo###o##oo###",
    "###ooo#o#o#ooooooooo#o#o#oo###",
    "###oo###o###oooooo##o###ooo###",
    "###ooo#o#o#ooooooo#o#o#o#oo###",
    "###oo#o###o#ooooooo###o##oo###",
    "###ooo#o#o#ooooooo#o#o#o#oo###",
    "###oo###o##oooooooo#o###ooo###",
    "###ooo#o#o#ooooooooo#o#o#oo###",
    "###oo#o###oooooooooo##o##oo###",
    "###ooo#o#ooooooooooo#o#o#oo###",
    "###oo###ooooooooooooo###ooo###",
    "###ooo#o#ooooo#ooooooo#o#oo###",
    "###oo#o#ooooooo#ooooooo##oo###",
    "###ooo#ooooooo#o#ooooo#o#oo###",
    "###oo###ooooo###oooooo##ooo###",
    "###ooo#ooooo#o#o#ooooooo#oo###",
    "###oo#oooooo##o###oooooo#oo###",
    "###ooooooooo#o#o#o#ooooo#oo###",
    "###oo#ooooo#o###o##oooooooo###",
    "###ooooooo#o#o#o#o#oooooooo###",
    "###oooooooo###o###o#ooooooo###",
    "###ooooooo#o#o#o#o#oooooooo###",
    "###oooooo###o###o###ooooooo###",
    "###ooooo#o#o#o#o#o#o##########",
    "###ooooo##o###o###o###########",
    "##oooooo#o#o#o#o#o#o##########",
    "##oooooooooooooooooooooooooo##",
    "###oooooooooooooooooooooooo###",
    "####o####################o####",
    ".############################.",
    "..##########################.."
  ] };

  const bale = { x: 36, y: 68, rows: [
    "......................#.#........................",
    "..................####o########..................",
    "...............#######o###########...............",
    ".............#########o#o###########.............",
    "............#######o#ooo#o#o##########...........",
    "..........########ooo#ooo#ooo#ooo###oo#..........",
    "........#######o#o#o#o#o#o#o###o#o##o###.........",
    ".......#o###ooo#o#o#o########oo#ooooo####........",
    ".......##ooo#o#o###############o#ooo#o####.......",
    "......####ooo#o#################o#ooo#o####......",
    ".....####o#o#o#########o#o#######o#o#o#o####.....",
    ".....###ooooo#####o#ooo#ooo#o#####o#ooo#####.....",
    "....###o#o#o#####o#o#o#o#o#o#o#####o#o###o###....",
    "...####oo##o##ooo#ooo#ooo#ooo#ooo###o###o#####...",
    "...####o###o#o#o#o###########o#o#o###o#o#o####...",
    "..####o####oooo#o############oo#ooo###o#ooo####..",
    "..###o#o###o#o#o###############o#o#####o#o#o###..",
    "..####oo###oo#o#####o#ooo#o#####o#oo###oo#ooooo#.",
    ".####o#####o#o#####o#o#o#o#o#####o#o###o#ooo####.",
    ".###ooo###oooo###oo#ooo#ooo#oo###oo#####ooo#o###.",
    "#ooo#o#o#o#o#####o#o#######o#o###o#o#####o#o####.",
    ".##oooooo#ooo###o#oo#######oo#o###ooo###o#ooo###.",
    ".####o#o#o#o###o#o###########o#####o#####o#o####.",
    ".###ooo#oooo####oo####o#####ooo###o#o###ooo#o###.",
    "###o#o#o#ooo###o#o###o#######o#####o#####ooooooo#",
    ".###o#ooo#oo###oo#####oo###oo#o###ooo###o#ooo###.",
    ".####o#o#ooo###o#o###o#o###o#o###o#o#####o#o####.",
    ".#######ooo#####ooo###o#ooo#oo###oo#o###ooo#o###.",
    "#####o#o#ooo#####o#####o#o#o#####o#o###o#o#o####.",
    ".###o#ooo#ooo###o#oo###########oo#oo###oo#ooo###.",
    ".####o#o#ooo#####o#o###########o#o#####o########.",
    "..###oo#ooo#o####oo#oo#######oo#oo####o#ooo#####.",
    "..###o#o#ooo#o#####o#o#o#o#o#o#o#####o#o#o#o###..",
    "..####ooo#ooo#o####oo#ooo#ooo#oo####o#ooo#o####..",
    "...##ooo#ooo#o#o#####o#o#o#o#o#####o#o#o#o####...",
    "...#o###ooo#ooo#o#######oo########o#oooooo####...",
    "....###o#o#o#o#o#o###############o#o#o#ooo###....",
    ".....###o#oo##ooo#oo###########oo#ooo#oooo##.....",
    ".....####o###o#o#o#o#o#o###o#o#o#o#o#o#o##o#.....",
    "......######ooo#ooo#ooo#ooo#ooo#oo##ooo####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o###o####.......",
    ".......#####o#ooooooo#ooo#ooo#ooo#o#o####........",
    "........#######ooo#o#o###o#o#o#o#o######.........",
    "..........######ooo#oo##ooo#ooo#o######..........",
    "............###o###o#o#o#o#o#o########...........",
    ".............##o########o####o######.............",
    "...............##############oo###...............",
    "..................#############..................",
    "......................#.#........................"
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
    const t=frame%64,open=pulse(t,5,17,46,59),roll=pulse(t,16,34,40,51);
    const dx=R(27*open);
    paint(barn);
    paint(left,-dx);
    paint(right,dx);
    if(roll>0)rotate(bale,60,92,4.5*roll,R(11*roll),R(11*roll-7*sin(PI*roll)));
    return canvas;
  };
})();
return barn_mono;
},
function(){
const geyser_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const crust = { x: -3, y: 65, rows: [
    "...............................................................#.................................................................",
    "..............................................###################################................................................",
    ".......................................#################################################.........................................",
    "..................................###########################################################....................................",
    "..............................#################o#o#o#o#o#o#o#o###########o#o#o#o#################................................",
    "...........................#############o#o#o#ooo#ooo#ooo#o#######ooo#####ooo#ooo#o#o#o#############.............................",
    "........................###########oooo#########ooooooooo######oooooooo####oooooooooo##################..........................",
    "......................######################################ooo#ooo#ooo#########################o########........................",
    "...................#######################################oooooooooooooooo#######################ooo########.....................",
    "..................############o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#oo#####....................",
    "................#########o#ooooooo####ooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo####oooooo#####..................",
    "...............#######o#o#o#o#o#o###ooo#ooo#oo###################################oo#ooo#ooo#ooo#o#####o#o#o#o###.................",
    ".............###o###ooooooooooo####oooo########################o########################ooooooooooo###ooooooooo###...............",
    "............###o##ooo#ooo#ooo#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############ooo#oo####o#ooo#oo###..............",
    "...........###o########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########oooo####ooooo######.............",
    "..........########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo##############............",
    "..........######ooooooooo#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo##############...........",
    ".........######oo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#o####..........",
    ".........#####ooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooooooooo###..........",
    ".........####oo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#####.........",
    "........####ooooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##ooooooooo#####.......",
    ".......####oo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo######......",
    "......####oooooooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo######.....",
    ".....####oo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o###o#ooo#ooo######....",
    "....####oooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#oo##oooooooooo#######...",
    "...####oo#ooo#ooo###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o###ooo#ooo#oo######...",
    "..###oooooooooooooo##o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo##oooooooooooo###o###..",
    "..####o#ooo#ooo#ooo#####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#####ooo#ooo#ooo###o####..",
    "...###ooooooooooooooo####ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#oo###ooooooooooooo##ooo####.",
    "..#####oo#ooo#ooo#ooo#o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo###o#ooo###.",
    ".######oooooooooooooooooo######ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo#####oooooooooooooo###ooooo####.",
    ".###o###ooo#ooo#ooo#ooo#ooo#######o#o#####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo###o#ooo#o###.",
    ".#######oooooooooooooooooooooo########oo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########ooooooooooooooooo###ooooooo#o###",
    ".###o###o#ooo#ooo#ooo#ooo#ooo#ooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############ooo#ooo#ooo#ooo#oo####o#ooooo#o###.",
    "###o#o##ooooooooooooooooooooooooooooooo########################o########################oooooooooooooooooooooo#####ooooooo#o####.",
    ".###o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##o###################################oo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#ooooo#o###.",
    ".####o#o#######oooooooooooooooooooooooooooooo####oooooooooooooo#oo#####oooooooooooooooooooooooooooooooooo######ooooooooooo#o####.",
    ".###o#o#oo########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#########ooo#ooooooo#o####..",
    ".####o#o#oooo#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########oooooooooooooo#o#o###..",
    "..####o#o#ooooooo########oo#ooo#ooo#o#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###############o#o#o#o#ooooooo#o#o###...",
    "...####o#o#o#ooooooo########oooooo##################ooooooooooooooooooooooooooo######################ooo#o#o#ooooooooo#o#o####...",
    "...#####o#o#o#ooooooooo#################ooo###############ooo#ooo#ooo#ooo#####################ooooooooooooooooooooo#o#o#o####....",
    "....#####o#o#o#o#oooooooooo#########oooooooooooo################ooooooo##############o#o#o#o#o#ooooooooooooooooooo#o#o#o####.....",
    ".....#####o#o#o#o#o#oooooooooo###oooooooooooo#o#o#o###o#####################o#o#o#o#####o#o#o#o#o#ooooooooooooo#o#o#o######......",
    ".......######o#o#o#o#o#ooooooooooooooooooo#o#o#o#####oooooooo############oooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "........######o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#####o#ooo#ooo#ooo######oo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#######.........",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooooooooooooooooooooooooooooooo#######o#o#o#o#o#o#o#o#########..........",
    "...........#########o#o#o#o#o#o#o#o#o#o#o######oooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo###########o##############............",
    "..............###############################ooooooooooooooooooooooooooooooooooooooooooooooo#o####################...............",
    "................##########################o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o##########..................",
    "....................###########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######........................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........................",
    "............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............................",
    "..............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..............................",
    ".................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.................................",
    "....................................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############....................................",
    ".......................................###################################################.......................................",
    "............................................#########################################............................................",
    "..................................................#############################..................................................",
    "................................................................#................................................................"
  ] };

  const jet = { x: 18, y: -6, rows: [
    ".......................................####...........................................",
    "...................................###########........................................",
    ".................................###############......................................",
    "................................##################....................................",
    "...............................######oooooooo######...................................",
    "..............................####ooooooooooooo#####..................................",
    ".............................####oooooooooooooooo####.................................",
    "............................####oooooooooooooooooo####................................",
    "...........................####o#ooooooooooooooooo#####...............................",
    ".....................#.....###oooooooooooooooooooooo####..............................",
    "....................###########o#ooooooooooooooooo#o####..............................",
    "...................##########oooooooooooooooooooooooo####.............................",
    "..................###########o#o#ooooooooooooooooo#o#o###.............................",
    "..................######o####ooooooooooooooooooooooooo####.....######.................",
    ".................########o#o#o#o#ooooooooooooooooo#o#o#################...............",
    "................########oooooooooooooooooooooooooooooo###################.............",
    "...............##########o#o#o#o#ooooooooooooooooo#o#o##########ooo#######............",
    "..............####oo###oooooooooooooooooooooooooooooooo#####oooooooooo#####...........",
    "..............#####o###o#o#o#o#o#ooooooooooooooooo#o#o###o#ooooooooooo#o####..........",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "..............###o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#ooooooooooooooo#o####........",
    "..............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "..............###o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#ooo#o#o#ooooo#o#####.......",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "..............#####o#o#o#o#o#o#o#oooooooooo#oooooo#o#o#o#o#o#o#o#o#ooooo#o#o###.......",
    "...........#######ooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo###.......",
    ".........##########o#o#o#o#o#o#o#oooooooooo#oooooo#o#o#o#o#o#o#o#o#ooooo#o#o###.......",
    "........###########oooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo####.......",
    ".......########o#o#o#o#o#o#o#o#o#oooooooooo#oooooo#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "......#####oooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooo####........",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo#oooooo#o#o#o#o#o#o#o#o#o#o#o########......",
    "....####ooooooo#o#o#o#o#o#o#o#oooooooooooo##ooooooooooooooooooooooooooo##########.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "..####ooooooo#ooo#ooo#ooo#ooo#oooooooooooo#oooooooooooooooooooooooooooooooooooo####...",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".####oooooo#o#o#o#ooooooooooo#o#o#oooooooo#oooooooooooooo#o#o#o#ooooooooooooooooo###..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###ooooooooooooooooooooooooooooo#oooooooo#oooooooooooo#o#o#o#o#o#oooooooooooooooo###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooooooooooooooooooooooooooo#o#o#ooooooooooooooooo#o#ooooooooo#o#oooooooooooooo####",
    "#####o#o#o#o#o#o#######o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####oooooooooo##########ooooooooo#ooooooooooooooooo#oooooooooooooooooooooooooooooo####",
    "#####o#o#o#o#############o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooooooooo####....#####ooooooo#o#ooooooooooooo#o#ooooooooooo#######oooooooooooo####",
    ".####o#o#o#o####.......####o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#########o#o#o#o#o#o####",
    ".###ooooooo####........####oooooo#ooooooooooooooo#ooooooooooo###########oooooooooo###.",
    ".####o#o#o#####.........###o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#####....####o#o#o#o#####.",
    "..###oooooo###..........####ooooo#o#ooooooooooo#o#ooooooooo####.......####ooooooo####.",
    "..#####o#o####..........#####o#o#o#o#ooooooooooo#o#o#o#o#o####.........####o#o#o####..",
    "...####ooo####..........####ooooo#ooooooooooooo#o#oooooooo####.........####ooooo###...",
    "....#####o####...........####o#o#o#o#ooooooooooo#o#o#o#o#####..........####o#o#####...",
    ".....#########...........###ooooo#o#ooooooooooo#ooooooooo###............##########....",
    "......#######............####o#o#o#o#ooooooooo#o#o#o#o#o####.............########.....",
    "........####.............###ooooo#ooooooooooooo#oooooooo####..............######......",
    ".........##..............####o#o#o#o#ooooooooo#o#o#o#o#o###................###........",
    ".........................###ooooo#o#ooooooooooo#ooooooo####...........................",
    ".........................####o#o#o#o#ooooooooo#o#o#o#o#####...........................",
    ".........................####oooo#ooooooooooooo#ooooooo###............................",
    ".........................####o#o#o#o#ooooooooo#o#o#o#o####............................",
    "..........................###oooo#o#ooooooooooo#ooooooo###............................",
    "..........................###o#o#o#o#ooooooooo#o#o#o#o####............................",
    "..........................###oooo#ooooooooooooo#oooooo####............................",
    "..........................###o#o#o#o#ooooooooo#o#o#o#o####............................",
    "..........................###oooo#o#ooooooooooo#oooooo####............................",
    "..........................#####o#o#o#ooooooooo#o#o#o#o####............................",
    "..........................####ooo#ooooooooooooo#oooooo####............................",
    "..........................#####o#o#o#ooooooooo#o#o#o#o####............................",
    "..........................####ooo#o#ooooooooooo#ooooooo###............................",
    "..........................#####o#o#o#ooooooooo#o#o#o#o#####...........................",
    "..........................####ooo#ooooooooooooo#ooooooo####...........................",
    "..........................###o#o#o#o#ooooooooo#o#o#o#o#####...........................",
    "..........................###oooo#o#ooooooooooo#ooooooo####...........................",
    "..........................###o#o#o#o#ooooooooo#o#o#o#o#o###...........................",
    "..........................###oooo#ooooooooooooo#o#oooooo###...........................",
    ".........................####o#o#o#o#ooooooooooo#o#o#o#o###...........................",
    ".........................####oooo#o#ooooooooooo#o#oooooo####..........................",
    ".........................####o#o#o#o#ooooooooooo#o#o#o#o####..........................",
    ".........................###ooooo#ooo#ooooooooooooooooooo###..........................",
    "........................#####o#o#o#o#ooooooooooooo#o#o#o#####.........................",
    "........................####ooooo#o#o#oooooooooooooooooooo###.........................",
    ".......................####o#o#o#o#o#o#ooooooooooo#o#o#o#o####........................",
    ".......................####oooooooooo#ooooooooooooooooooooo####.......................",
    "......................#####o#o#o#ooo#o#ooooooooooo#o#o#o#o#o#####.....................",
    "......................###oooooooooooo#ooooooooooooooooooooooo#####....................",
    ".....................####o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o######..................",
    "....................####oooooooooooooooooooooooooooooooooooooooo#####.................",
    "...................####o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o######................",
    "..................####oooooooooooooooooooooooooooooooooooooooooooo######..............",
    ".................####o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####.............",
    "...............#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "..............#####o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####...........",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "............#####o#ooooooooooooooooooooooooooooooo#o#ooooooooooo#o#o#o#o#####.........",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "..........####oooooooooooooooo#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#####.......",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".........###oooooooooooo#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###.......",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "........###o#ooo#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "........#######ooooooooooooooooooooooooooooooooooooo###########################.......",
    ".........############o#o#o#o#o#o#ooooooooo####################################........",
    "..........###################################################################.........",
    "............###############################################..........#######..........",
    ".................##############################.......................................",
    "........................#############................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 20, 1, 1);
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
    const k=(frame+28)%72,up=pulse(k,10,24,33,51);
    paint(crust);
    if(up>0)stretch(jet,60,88,.75+.25*up,up,R(2*sin(k*1.3)));
    for(const [start,d]of [[19,-1],[22,1],[26,-1],[29,1]]){
      const age=k-start;
      if(age>=0&&age<22){
        const x=60+d*R(23+age*1.19),y=37-R(.41*age*(15-age));
        disk(x,y,7);
        disk(x,y,4,'o');
        disk(x+1,y+2,2);
      }
    }
    return canvas;
  };
})();
return geyser_mono;
},
function(){
const photolab_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tray = { x: -3, y: 68, rows: [
    "..............######################################################################################################..............",
    ".............########################################################################################################.............",
    "............##########################################################################################################............",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####...........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###..........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".........#####o###o###############################################################################################o######.........",
    ".........####o#o#o###############################################################################################o#o#o###.........",
    "........####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####........",
    "........###o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o####........",
    ".......#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.......",
    ".......####o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#####.......",
    ".......#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.......",
    "......#####o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o####......",
    "......####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####......",
    "......###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####.....",
    ".....#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.....",
    ".....####o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o###.....",
    "....######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######....",
    "....###o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o####....",
    "...#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...",
    "...####o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#####...",
    "...###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####...",
    "..#####o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####..",
    "..######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###..",
    ".####o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#####.",
    ".#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.",
    ".####o#o###################################################################################################################o#o###.",
    "####o###o###################################################################################################################o#####",
    "###o#o#o#o###############################################################################################################o#o#o####",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "....####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####...",
    ".....##########################################################################################################################...",
    "......########################################################################################################################....",
    ".......######################################################################################################################.....",
    "........####################################################################################################################......"
  ] };

  const paper = { x: 14, y: -1, rows: [
    "...########################################################################################...",
    "..##########################################################################################..",
    ".############################################################################################.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".############################################################################################.",
    "..##########################################################################################..",
    "...########################################################################################..."
  ] };

  const yacht = { x: 26, y: 11, rows: [
    "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o",
    "oooooooooooooooooooooooooooooooooooooooooo######oooooooooooooooooooooo",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o",
    "ooo#ooo#oo##########ooo#ooo#ooo#ooo#ooo#o###############ooo#ooo#ooo#oo",
    "#o#o#o#o######o######o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o",
    "oooooooo###ooooooo###oooooooooooooooooo###########oooooooooooooooooooo",
    "#o#o#o####ooooooooo####o#o#o#o#o#o#o#o##o######o#o#o#o#o#o#o#o#o#o#o#o",
    "ooo#oo###ooooooooooo####ooo#ooo#ooo#oo#oo###ooo#ooo#ooo#ooo#ooo#ooo#oo",
    "#o#o#o##ooooooooooooo##o#o#o#o#o#o#o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o",
    "oooooo##ooooooooooooo##ooooooooooooo##ooo####ooooooooooooooooooooooooo",
    "#o#o#o##ooooooooooooo##o#o#o#o#o#o###oooo######o#o#o#o#o#o#o#o#o#o#o#o",
    "ooo#o##ooooooooooooooo##ooo#ooo#ooo#ooooo###o###ooo#ooo#ooo#ooo#ooo#oo",
    "#o#o#o##ooooooooooooo##o#o#o#o#o#o##ooooo####o###o#o#o#o#o#o#o#o#o#o#o",
    "oooooo##ooooooooooooo##oooooooooo##oooooo###ooo#oooooooooooooooooooooo",
    "#o#o#o##ooooooooooooo##o#o#o#o#o##ooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o",
    "ooo#oo###ooooooooooo####ooo#ooo##oooooooo###oooo##o#ooo#ooo#ooo#ooo#oo",
    "#o#o#o####ooooooooo####o#o#o#o###oooooooo####o#o###o#o#o#o#o#o#o#o#o#o",
    "oooooooo###ooooooo###ooooooooo##ooooooooo###oooooo##oooooooooooooooooo",
    "#o#o#o#o######o######o#o#o#o###oooooooooo####o#o#o###o#o#o#o#o#o#o#o#o",
    "oooooooooo#########oooooooooo#ooooooooooo###ooooooo##ooooooooooooooooo",
    "#ooo#ooo#ooo#o#o#ooo#ooo#ooo##ooooooooooo####o#o#o#o##oo#ooo#ooo#ooo#o",
    "ooooooooooooooooooooooooooo##oooooooooooo###ooooooooo#oooooooooooooooo",
    "oo#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooo####o#o#o#o#o#ooo#ooo#ooo#ooo",
    "oooooooooooooooooooooooooo##ooooooooooooo###oooooooooo##oooooooooooooo",
    "#ooo#ooo#ooo#ooo#ooo#ooo###oooooooooooooo####o#o#o#o#o###ooo#ooo#ooo#o",
    "oooooooooooooooooooooooo##ooooooooooooooo###oooooooooooo##oooooooooooo",
    "oo#ooo#ooo#ooo#ooo#ooo#o#oooooooooooooooo####o#o#o#o#o#o###ooo#ooo#ooo",
    "ooooooooooooooooooooooo##oooooooooooooooo###ooooooooooooo##ooooooooooo",
    "#ooo#ooo#ooo#ooo#ooo#o##ooooooooooooooooo####o#o#o#o#o#o#o###ooo#ooo#o",
    "oooooooooooooooooooooo#oooooooooooooooooo###ooooooooooooooo##ooooooooo",
    "oo#ooo#ooo#ooo#ooo#oo#ooooooooooooooooooo####o#o#o#o#o#o#o#o###ooo#ooo",
    "oooooooooooooooooooo##ooooooooooooooooooo#####################oooooooo",
    "#ooo#ooo#ooo#ooo#oo##oooooooooooooooooooo####################ooo#ooo#o",
    "o###################ooooooooooooooooooooo#############################",
    "oo#ooo#ooo#ooo#ooo##########################oo#ooo#ooo#ooo#ooo#ooo#ooo",
    "o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#ooooooooooooooooo#o###o###o###o###o###o#######o###o###o###o###o###o##",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#o###o###o###o###################################################o###o",
    "o#o#o#o#o#o#o#o#o###############################################o#o#o#",
    "###o###o###o###o###############################################o###o##",
    "o##########################ooooooooooooooooooooooooooooo#####ooooooooo",
    "#o###o###o###o###o###########################################o###o###o",
    "o#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#",
    "###o###o###o###o###o#######################################o###o###o##",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#################################o#oooooooooo",
    "#ooooooooooooooooo###ooooo###############################o###o###o###o",
    "o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#",
    "###o###o###o###o###o#ooooooooooooooooooooooooooooooooooooooooo#o###o##",
    "o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooo",
    "#o###o###o###o###o###o###o###o##oooooooooooooooooo###o###o###o###o###o",
    "o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo",
    "#o###o###o###o###o###o###o###o##oooooooooooooooo#o###o###o###o###o###o",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#ooooooooooooooooo#o###o###o###o###o###o###o###o###o###o###o###o###o##",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#"
  ] };

  const edge = { x: -2, y: 95, rows: [
    ".....######################################################################################################################.....",
    "...##########################################################################################################################...",
    "..############################################################################################################################..",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.",
    ".##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#########ooooooooooooo###ooooo##################################################################################################",
    "####o#o#ooooooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "################################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "################################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#################################################################################################################o#o#o###",
    "################################################################################################################################",
    "####o#o#################################################################################################################o#o#o###",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..############################################################################################################################..",
    "...##########################################################################################################################...",
    ".....######################################################################################################################....."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+44)%72,rise=pulse(k,6,25,56,68),dy=R(64*(1-rise));
    paint(tray);
    for(const part of [paper,yacht])paint(part,0,0,(x,y,c)=>{
      if(y+dy>97)return;
      if(part===yacht&&(y-yacht.y>(k-20)*3.25||k>59))return;
      dot(x,y+dy,c);
    });
    paint(edge);
    if(k>25&&k<46){
      const y=90+R((k-25)*.77);
      disk(42,y,5);
      disk(41,y-1,2,'o');
    }
    return canvas;
  };
})();
return photolab_mono;
},
function(){
const wavecount_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ledge = { x: -3, y: 60, rows: [
    "................................................#####.............................................................................",
    "............................................##############........................................................................",
    ".........................................#######################..................................................................",
    ".....................................#################################............................................................",
    "..................................############o###o###o#####################......................................................",
    "..............................#############o#o#o#o#o#o#o#o#o#####################.................................................",
    "..........................##############o###o###o###o###o###o###o######################...........................................",
    ".......................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.....................................",
    "...................###############o###o###o###o###o###o###o###o###o###o###o########################...............................",
    ".................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.........................",
    "................############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####################.....................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############....................",
    "..............####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o############...................",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "............####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...............",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "...........###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.............",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".........###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..........",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".......###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".....#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    "..######o###o###o###o###o###o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####ooo######",
    ".########o#o#o#o#o#o#o#o#o#o#o#oooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo#o####",
    "#####oooo#####o###o###o###o###o#o#o#ooooooooooo###########o###o###o###o###o###o###o###o###o###o###o###o###o######oooooo#ooo######.",
    "######oooooooo#######o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooo#ooo#o#o#o###.",
    "####o#o#o#o#o#oooooo########o###o#o#o#o#o#o#o#o#o#o#o#oooooooooooo######o###o###o###o###o###o###o###o####oooooo#o#o#o#o#o###o####.",
    "#####o#ooooooooooooooooooo###o#o#oooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooo##o#####.",
    "######o#o#o#o#o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o###o###o###o###o###o###ooooo#o#o#o#o#o#o#o#oo##o#####..",
    "#####o#o#ooo#ooo#ooo#ooo#ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#####ooooo#ooo#ooo#ooo#ooo#oo##o#o####..",
    "####o###o#o#o#o#o#o#o#o#o#o#oo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o###o###o###o######oooo#o#o#o#o#o#o#o#o#o#o#ooo#o#######..",
    "#####o#ooooooooooooooooooooooo#o#o#o#oooooooooooooooooooooooooooo##o#o#o#o#o#o########ooooooooo#oooooooooooooooooooooo#o#o#o####..",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#oo####o###o########oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####...",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#oooo##o#o#o#o###ooooooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#o#o#o#####...",
    ".###o###o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#ooo#####o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o######...",
    ".####o#o#oooooooooooooooooooooooo##o#o#oooooooooooooooooo##o#o#o#o###o###oooooooooooooooooooooo#ooooooooooooooooooo##o#o#o#####...",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooo###o###o###oo##o###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#oo####o###o###....",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#ooo#ooo#ooooo#o#o#o#o#o#oooo##o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo###o#o#o#o####....",
    ".###o###o###o#o#o#o#o#o#o#o#o#o#oo##o###o#o#o#o#oooo####o###o###ooo#o###o###o###o#o#o#o#o#o#oo##o#o#o#o#o#oooo##o###o###o#####....",
    ".####o#o#o#oooooooooooooooooooooooo##o#o#ooooooooo###o#o#o#o##oooooooo#o#o#o#o#o#o#o#ooooooooo#oooooooooooo####o#o#o#o#o#o###.....",
    ".#####o###o#o#o#o#ooooo#o#o#o#o#o#o###o###o#o#oo##o###o###o##oo#o#o#ooo###o###o###o###o#o#o#oo##o#o#oooo######o###o###o######.....",
    ".####o#o#o#o#oooooo##ooo#ooo#ooo#oo##o#o#o#ooo###o#o#o#o#o##oooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o#####o#o#o#o#####.....",
    "..######o###o#ooo###o###ooo#o#o#o#oo####o##oo###o###o###o##oo#o#o#o#o#oo####o###o###o###o####o##oo######o###########o###o####.....",
    "...####o#o##oo###o#o#o#o##ooooooooooo##o#o###o#o#o#o#o###oooooooooooooooo##o#o#o#o#o#o#o#o#o###o###o#o#o#o#############o####......",
    "....######o###o###o###o#####ooo#o#o#o#o###o###o###o####oo#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#######..############......",
    ".....####o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....#########.......",
    "......######o###o###o###o###o####oo#oo##o###o###o####oo#o#o#o#o#o#o#o#o#ooo#o###o###o###o###o###o###o#######........######........",
    ".......####o#o#o#o#o#o#o#o#o#o#o###oooo##o#o#o#o#o#oooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#####............##.........",
    ".......#######o###o###o###o###o###o##oo###o###o###ooo#o#o#o#o#o###o###o#######o###o###o###o###o###o#######........................",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".........#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..........................",
    "..........#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "...........#######o###############o###o###o###o###o###o###o###o######################################.............................",
    "............#####o#################o#o#o#o#o#o#o#o#o#o#o#o#o########################################..............................",
    ".............##############..#######o###o###o###o###o##############################################...............................",
    "..............##########........#######o#o#o#o#o#o################.................###############................................",
    "...............######............#########o###o###############....................................................................",
    "................##.................#######################........................................................................",
    ".....................................#################............................................................................",
    ".......................................##########.................................................................................",
    ".........................................####....................................................................................."
  ] };

  const far = { x: -4, y: 27, rows: [
    "....#..................................................#.....",
    "...###................................................###....",
    "..#####..............................................#####...",
    "..######.............................................#####...",
    "..######............................................#######..",
    ".########...........................................#######..",
    ".########...........................................########.",
    ".#########.........................................#########.",
    ".#########.........................................#########.",
    "###########.......................................###########",
    "####o#######......................................###########",
    "#####o#######...........##########...............############",
    "##o#o#o########......################............#####o#o####",
    "###o###o###################o###o########.......########o#####",
    "####o#o###############o#o#o#o#o#o#o#o#o####..#######o#o#o####",
    "#####o###############o###o###o###o###o###o###########o#######",
    "####o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o###########o###o###o###o###o###o###o###o###o#########",
    "######o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o########",
    ".########o###o###o###o###################o###o###o##########.",
    ".#######o#o#o#o#o#o###o###################o#o#o#o#o#########.",
    ".##########o###o#o#o#o######################################.",
    "..########o#o#ooo##########################################..",
    "..###########o#############################################..",
    "..##########o#############################################...",
    "...########o##############################################...",
    "...#######o##############################################....",
    "....#####o###############################################....",
    ".....####o###############################################....",
    "....#####o###############################################....",
    "....#####################################################....",
    "....######################################################...",
    "....######################################################...",
    "...#######################################################...",
    "...########################################################..",
    "...########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..########o################################################..",
    "..#######o################################################...",
    "..########o#o#############################################...",
    "...########o#############################################....",
    "...#########o#o##########################################....",
    "....#########o###o######################################.....",
    "....##########o#o#o####################################......",
    ".....##########o######################################.......",
    "......###############################################........",
    ".......#############################################.........",
    "........###########################################..........",
    ".........########################################............",
    "...........####################################..............",
    "..............###############################................",
    ".................########################...................."
  ] };

  const rear = { x: 65, y: 25, rows: [
    "....#..................................................#.....",
    "...###................................................###....",
    "..#####..............................................#####...",
    ".######..............................................######..",
    ".#######.............................................######..",
    ".########...........................................########.",
    ".########...........................................########.",
    "##########..........................................########.",
    "##########.........................................##########",
    "####o######........................................##########",
    "###o#o######......................................#####o#####",
    "##o###o######..........############..............#####o######",
    "###o#o##########.....#################...........####o#o#o###",
    "####o#######################o###o########......#########o####",
    "###o#o#o#############o#o#o#o#o#o#o#o#o#o#############o#o#####",
    "######o###########o###o###o###o###o###o###o###########o######",
    "#####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "########o#######o###o###o###o###o###o###o###o###o###o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#######",
    "######o###o###o###o#######################o###o###o##########",
    ".######o#o#o#o#o#o###oo######################o#o#o##########.",
    ".#######o###o###o#o#o#######################################.",
    ".##########o#o#oo##########################################..",
    "..##########o##############################################..",
    "..#########o##############################################...",
    "...#######o###############################################...",
    "...######o###############################################....",
    "....#####################################################....",
    "....#####o###############################################....",
    "....####o################################################....",
    "....####o#################################################...",
    "...#######################################################...",
    "...#######################################################...",
    "...########################################################..",
    "...########################################################..",
    "..#########################################################..",
    "..#########################################################..",
    "..##########################################################.",
    "..##########################################################.",
    "..##########################################################.",
    "..##########################################################.",
    "..##########################################################.",
    ".###########################################################.",
    ".###########################################################.",
    ".##########################################################..",
    "..#########################################################..",
    "..#######o#o###############################################..",
    "..########o################################################..",
    "..#########o##############################################...",
    "..##########o#############################################...",
    "...########o#o###########################################....",
    "...###########o###o#####################################.....",
    "....#########o#o#o#o###################################......",
    ".....###########o######################################......",
    "......################################################.......",
    ".......##############################################........",
    "........###########################################..........",
    ".........#########################################...........",
    "...........#####################################.............",
    ".............#################################...............",
    "................###########################..................",
    ".......................#######.####.........................."
  ] };

  const leader = { x: 22, y: 33, rows: [
    ".....##..............................................................##......",
    "....####............................................................####.....",
    "...######..........................................................######....",
    "...######..........................................................######....",
    "...#######.........................................................#######...",
    "..########.........................................................#######...",
    "..#########.......................................................#########..",
    "..#########.......................................................#########..",
    ".###########......................................................#########..",
    ".############....................................................###########.",
    ".############....................................................###########.",
    ".####o########..................................................############.",
    ".###o#o########................................................#######o#####.",
    ".##o###o########................##########.....................########o####.",
    "####o#o#o#########..........#################.................######o#o#o####",
    "#####o##############......######################.............########o#######",
    "####o#o#o#######################o#o#o#o#o#o########.........######o#o#o######",
    "#######o###################o###o###o###o###o###o#####....##########o#########",
    ".#####o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o######",
    ".########o###############o###o###o###o###o###o###o###o###o#######o###o######.",
    ".#####o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".######o###o#######o###o###o###o###########o###o###o###o###o###o###o########.",
    ".#######o#o#o#o###o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#########.",
    ".########o###o###o###o###############################o###o###o###o#########..",
    "..########o#o#o#o#o#o#o#####o#############################o#o#o############..",
    "..#########o###o###o###o#o#o###############################################..",
    "..##########o#o#o#o#o#o###################################################...",
    "...##############o#o######################################################...",
    "...#############oo#######################################################....",
    "....###########o#########################################################....",
    "....##########o#########################################################.....",
    ".....########o##########################################################.....",
    ".....#######o##########################################################......",
    "......#####o###########################################################......",
    "......#####o###########################################################......",
    "......#####o###########################################################......",
    "......##################################################################.....",
    "......##################################################################.....",
    ".....###################################################################.....",
    ".....####################################################################....",
    ".....####################################################################....",
    ".....####################################################################....",
    "....######################################################################...",
    "....######################################################################...",
    "....######################################################################...",
    "....######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...########################################################################..",
    "...#######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...#######################################################################...",
    "...######################################################################....",
    "...#########o#o##########################################################....",
    "....#########o###########################################################....",
    "....##########o#o#######################################################.....",
    "....###########o########################################################.....",
    ".....###########o#o####################################################......",
    ".....############o####################################################.......",
    "......############o#o#o##############################################........",
    ".......############o###o############################################.........",
    "........############o#o############################################..........",
    ".........#########################################################...........",
    "..........#######################################################............",
    "...........#####################################################.............",
    "............##################################################...............",
    "..............###############################################................",
    "...............############################################..................",
    "..................######################################.....................",
    "......................##############################.........................",
    "...............................######....#..................................."
  ] };

  const eyes = { x: -19, y: -7, rows: [
    "oo...................................oo",
    "oooo...............................oooo",
    "oooooo..........................ooooooo",
    "ooooooooo.....................ooooooooo",
    ".ooooo#oooo.................oooo#ooooo.",
    ".oooo###ooooo............oooooo###oooo.",
    ".oooo###oooooo...........oooooo###oooo.",
    "..ooo###oooooo...........oooooo###ooo..",
    "...ooo###oooooo.........ooooooo###oo...",
    "....oo###oooooo.........oooooo###oo....",
    ".....o###ooooooo.......ooooooo###o.....",
    "......###ooooooo.......ooooooo###......",
    ".......#.....ooo......oooo.....#......."
  ] };

  const alarm = { x: 52, y: -6, rows: [
    ".........#.........",
    "........###........",
    ".......#####.......",
    ".....########......",
    "....#####o####.....",
    "...####oooo####....",
    "..#####o#o#o####...",
    ".####oooooooo####..",
    "###o#o#o#o#o#o####.",
    "####ooooooooooo####",
    "#####o#ooo#o#o#####",
    "####ooooooooooo####",
    "#####o#ooo#o#o#####",
    "####ooooooooooo###.",
    "#####o#ooo#o#o####.",
    ".###ooooooooooo###.",
    ".####o#ooo#o#o####.",
    ".###oooooooooo####.",
    ".####o#ooo#o#o####.",
    ".###oooooooooo###..",
    ".####o#ooo#o#o###..",
    ".###oooooooooo###..",
    ".####o#ooo#o#####..",
    ".####oooooooo####..",
    ".####o#ooo#o#####..",
    ".####oooooooo###...",
    ".####o#ooo#o####...",
    ".####oooooooo###...",
    "..###o#ooo#o####...",
    "..###ooooooo####...",
    "..###o#o#o#o####...",
    "..###ooooooo####...",
    "..###o#o#o#o###....",
    "..###ooooooo###....",
    "..###o#o#o#####....",
    "..####ooooo####....",
    "...####o#o####.....",
    "....###ooo###......",
    "....#########......",
    ".....#######.......",
    "......#####........",
    ".......###.........",
    "........#.........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 28, 1, 1);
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
    const t=frame%54;
    paint(ledge);
    paint(far);
    paint(rear);
    if(t>12&&t<47)paint(eyes,26,62);
    if(t>20&&t<49)paint(eyes,95,60);
    paint(leader);
    if(t>4&&t<45)paint(eyes,60,76);
    const alert=pulse(t,22,28,41,49);
    if(alert>0)for(const d of [-1,0,1])rotate(alarm,60,37,d*.91*alert,0,4-R(7*alert));
    return canvas;
  };
})();
return wavecount_mono;
},
function(){
const quickreply_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const envelope = { x: 0, y: 11, rows: [
    "......................................................#######.......................................................",
    "....................................................###########.....................................................",
    "..................................................##############....................................................",
    "................................................##################..................................................",
    "...............................................#######o#o#o#o######.................................................",
    "..............................................#####o###o###o########................................................",
    "............................................######o#o#o#o#o#o#o#######..............................................",
    "...........................................######o#o#o#o#o#o#o#o#o######............................................",
    ".........................................#######o#o#o#o#o#o#o#o#o#o######...........................................",
    "........................................#######o###o###o###o###o###o######..........................................",
    ".......................................#####o#ooo#o#o#o#o#o#o#o#o#o#o#######........................................",
    ".....................................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o######......................................",
    "...................................#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    "..................................#####o###ooooo###o###o###o###o###o###o########....................................",
    ".................................#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................................",
    "...............................######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................",
    "..............................######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............................",
    "............................#######o##oooooo###o###o###o###o###o###o###o###o###o#######.............................",
    "...........................#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "..........................#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................",
    "........................######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................",
    "......................#########oooooo##o###o###o###o###o###o###o###o###o###o###o###o#########.......................",
    ".....................#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "....................#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................",
    "..................######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    ".................######o##oooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.................",
    "...............#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "..............#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    ".............#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "...........########oooooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########...........",
    ".........#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "........#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".......#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".....######o###ooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######......",
    "....######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "...######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".######o#ooooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####################################################################################################################",
    ".##################################################################################################################.",
    "..################################################################################################################..",
    "...##############################################################################################################..."
  ] };

  const letter = { x: 14, y: 11, rows: [
    "...##############################################################.....................",
    "..################################################################....................",
    ".##################################################################...................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o####.................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo####................",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo####...............",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo####..............",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooo####.............",
    "###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo#ooo####............",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooooooo####...........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo####..........",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooo####.........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo####........",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooooooooooo####.......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo####......",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooo####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo####....",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooooooooooooooo####...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo####..",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooo####.",
    "###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o########################",
    "####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#######################",
    "###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######################",
    "###oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "######################################################################################",
    ".####################################################################################.",
    "..##################################################################################..",
    "...################################################################################..."
  ] };

  const pocket = { x: -1, y: 47, rows: [
    "...##............................................................................................................##...",
    "..####..........................................................................................................####..",
    ".######........................................................................................................######.",
    "#########....................................................................................................#########",
    "###oo######................................................................................................######o####",
    "####o#o#####..............................................................................................#####ooo####",
    "###ooooo#####............................................................................................#####oooo####",
    "####o#o#o######........................................................................................#####oooooo####",
    "###oooooooo######....................................................................................######ooooooo####",
    "####o#o#o#ooo#####..................................................................................#####ooooooooo####",
    "###ooooooooooo######..............................................................................######oooooooooo####",
    "####o#o#o#oooooo#####............................................................................#####oooooooooooo####",
    "###oooooooooooooo######........................................................................######ooooooooooooo####",
    "####o#o#o#ooooooooo#####......................................................................#####ooooooooooooooo####",
    "###ooooooooooooooooo######..................................................................######oooooooooooooooo####",
    "####o#o#o#oooooooooooo#####................................................................#####oooooooooooooooooo####",
    "###oooooooooooooooooooo######............................................................######ooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooo######........................................................######ooooooooooooooooooooo####",
    "###ooooooooooooooooooooooo######......................................................######oooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooo#####....................................................#####oooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooo######................................................#####oooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooooooo######............................................######ooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooo#####..........................................#####ooooooooooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooooooooo#####........................................#####oooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooooo#####....................................#####oooooooooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooooooooooooo######................................######ooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooo#####...........########...........#####ooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooooooooooooooo######......##############......######oooooooooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooooooooooo#####...##################...#####oooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooooooooooooooooooo################################ooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooooo#########ooooooooooo########ooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooooooooooooooooooooo######ooo#ooo#ooo#ooo#####oooooooooooooooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooooooooooooooooooo####o#ooo#ooo#ooo#ooo#ooo####ooooooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooooooooooooooooo####oooooo#ooo#ooo#ooo#ooo#ooo#####oooooooooooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooooooooooooooo###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o####ooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooooooooooo####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooooooooo####oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####oooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooo####",
    "####o#o#o#oooooooooooooooooooo####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###oooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooooo####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####ooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooo####",
    "####o#o#o#ooooooooooooooo##oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooooooooooooooooo####",
    "###ooooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooo####",
    "####o#o#o#oooooooooooo##ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####ooooooooooooooooooo####",
    "###ooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooo####",
    "####o#o#o#ooooooooo##oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####oooooooooooooooo####",
    "###ooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooo####",
    "####o#o#o#oooooo##ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####oooooooooooooo####",
    "###oooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo####",
    "####o#o#o#ooo##oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####ooooooooooo####",
    "###ooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooo####",
    "####o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooo####",
    "###oooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooo####",
    "####o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooo####",
    "###ooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo####",
    "####o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####ooo####",
    "###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oo####",
    "######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########",
    "####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo#######",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    "..####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..",
    "...################################################################################################################...",
    "...################################################################################################################...",
    "....##############################################################################################################....",
    ".....############################################################################################################.....",
    "......##########################################################################################################......",
    ".......########################################################################################################......."
  ] };

  const arrow = { x: 28, y: 8, rows: [
    "..........................................................#...........................................",
    "........................................................#####.........................................",
    ".......................................................#######........................................",
    ".......................................................########.......................................",
    "......................................................##########......................................",
    "......................................................####o#######....................................",
    "......................................................#####o#######...................................",
    "......................................................####o#oo######..................................",
    "......................................................#####o#o#######.................................",
    "......................................................####o#o#o#######................................",
    "......................................................#####o#o#o#######...............................",
    "......................................................####o#ooo#oo######..............................",
    "......................................................#####o#o#o#o#######.............................",
    "......................................................####o#o#o#o#o#o######...........................",
    "......................................................#####o#o#o#o#o#o######..........................",
    "......................................................####o#ooooooo#ooo######.........................",
    "......................................................#####o#ooooo#o#o#o######........................",
    "......................................................####o#ooooooo#o#o#o######.......................",
    "......................................................#####o#ooooooo#o#o#o######......................",
    "......................................................####o#ooooooooooo#ooo######.....................",
    "...................................................########o#ooo#ooooo#o#o#o#######...................",
    ".............................................#############o#ooooo#ooooo#o#o#o#######..................",
    "..........................................#################o#ooo#o#ooooo#o#o#o#######.................",
    ".......................................###################o#ooooooo#ooooooo#ooo#######................",
    ".....................................######################ooooo#o#o#ooooo#o#o#o#######...............",
    "...................................#############o#o#o#o#o#o#ooo#o#o#o#ooooo#o#o#o#######..............",
    ".................................##########o#o#o#o#o#o#o#o#ooooo#o#o#o#ooooo#o#o#o#######.............",
    "...............................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#######............",
    ".............................##########o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#ooooo#o#o#o########..........",
    "............................########o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#ooo#o#o#o########.........",
    "..........................#########o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#ooo#o#o#o########........",
    ".........................#######ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.......",
    "........................#######o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".......................#######o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "......................#######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....................#######ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...",
    "....................#######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...................#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..................#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".................#######ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "................#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "................######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "...............######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...",
    "..............#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".............#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "............#####o#o#ooooo#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "............#####oo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######.......",
    "...........######o#ooooo#o#o#o#################################o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "...........#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..........#####o#ooooo#o#o#####################################o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o########...........",
    ".........######o#ooo#o#o#######################################o#o#o#o#o#o#o#o###o#######.............",
    ".........#####o#ooooo#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    "........#####o#ooooo#o#########################################o#o#o#o#o#o#o###o#######...............",
    "........#####oo#ooo#o#o#o#o#o#o#o#########################o#o#o#ooo#ooo#ooo#o#o#######................",
    ".......######o#ooooo########################..........#########o#o#o#o#o#o###o#######.................",
    ".......#####o#ooooo#o#o#o#o#o##########...............####o#o#o#o#o#o#o#o#o#o#######..................",
    ".......####o#o#ooo##################..................#########o#o#o#o#o###o#######...................",
    "......######ooo#ooo#o#o#o#########....................####o#o#o#ooo#ooo#o#o#######....................",
    "......#####o#o#o################......................#########o#o#o#o###o#######.....................",
    "......####o#o#o#o#o#o#o########.......................####o#o#o#o#o#o#o#o#######......................",
    ".....######o#o#o#############.........................#########o#o#####o#######.......................",
    ".....#####o#ooo#o#o#oo######..........................####o#o#o#ooo#o#o#######........................",
    ".....####o#o#o#############...........................#########o#####o#######.........................",
    "....######o#o#o#o#o#######............................####o#o#o#o#o#o#######..........................",
    "....#####o#o#############.............................#############o######............................",
    "....####ooo#o#o#ooo#####..............................####o#o#o#o#o######.............................",
    "....#####o#o#####o#####...............................###########o######..............................",
    "...#####o#o#o#o#o#####................................####o#o#o#o######...............................",
    "...######o#####o#####.................................#########o######................................",
    "...#####ooo#ooo######.................................####o#o#o######.................................",
    "..#####o#o###o######..................................#######o######..................................",
    "..######o#o#o######...................................####o#o######...................................",
    "..#####o###o#######...................................#####o######....................................",
    "..####o#o#o#o#####....................................##########......................................",
    "..#####o#o#o#####......................................########.......................................",
    ".#####o#o#o#####.......................................#######........................................",
    ".######o#o######........................................#####.........................................",
    ".#####o#oo#####...........................................#...........................................",
    ".######o######........................................................................................",
    ".#####o#o#####........................................................................................",
    ".####o#o#####.........................................................................................",
    ".####oo######.........................................................................................",
    "#####o######..........................................................................................",
    "###########...........................................................................................",
    "#####o#####...........................................................................................",
    "##########............................................................................................",
    "#########.............................................................................................",
    ".########.............................................................................................",
    ".#######..............................................................................................",
    "..#####...............................................................................................",
    "....#................................................................................................."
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
    const k=(frame+27)%58,move=pulse(k,4,18,30,45),reply=pulse(k,15,28,39,53);
    paint(envelope);
    paint(letter,-R(14*move),20-R(31*move));
    paint(pocket);
    if(reply>0)stretch(arrow,34,94,reply,reply);
    return canvas;
  };
})();
return quickreply_mono;
}
]);
