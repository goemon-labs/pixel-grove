window.pixelBatch("861-mono",[
function(){
const house_mono = (() => {
  // 家　12fps・84コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cottage = { x: -2, y: 0, rows: [
    ".........................................................................#########################............................",
    "........................................................................###########################...........................",
    ".......................................................................#############################..........................",
    ".......................................................................###ooooooooooooooooooooooo###..........................",
    ".......................................................................####oooooooooooooooooooooo###..........................",
    ".......................................................................###o#ooo#ooo#ooo#ooo#ooo#o###..........................",
    ".......................................................................####o#o#o#o#o#o#o#o#o#o#o####..........................",
    ".......................................................................###ooooooooooooooooooooooo###..........................",
    ".......................................................................####o#o#o#o#o#o#o#o#o#o#o####..........................",
    ".......................................................................###o#ooo#ooo#ooo#ooo#ooo#o###..........................",
    ".....................................###############################################################..........................",
    "....................................###############################################################...........................",
    "...................................####################################################o#o#o#o####............................",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####............................",
    ".................................######o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o####............................",
    "................................####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####............................",
    "................................####ooo##o###################################################o####............................",
    "...............................####ooooo##o#############################################o#########............................",
    "..............................###oooooooo##o###########################################o#####o####............................",
    ".............................###ooooo#oooo##o#o###ooo#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o#######............................",
    "............................###ooooo###ooo###o######oo###o###oo##o######oo###o###oo##o###o########............................",
    "...........................###ooooo#####ooo#o#o#o###ooo#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o#####............................",
    "...........................###oooo#######ooo###o######oo###o###oo##o######oo###o###oo##o###o######............................",
    "..........................###ooooo########ooo#o#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o#o###............................",
    ".........................###ooooo####o#####ooo###o#################################################...........................",
    "........................###ooooo####o#o####oooo#o###################################################..........................",
    ".......................###ooooo########o####oooo###############################################o#####.........................",
    "......................###ooooo######o#o#o####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "......................###oooo########o########ooo####o#o#o#######o###o###o#o#o#######o###o###o###o#####.......................",
    ".....................###ooooo#####o#o#o#o######ooo####o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#####......................",
    "....................###ooooo#######o############ooo####o#o#o#######o###o###o#o#o#######o###o###o###o#####.....................",
    "...................####oooo#####o#o#o#####o######ooo####o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o####.....................",
    "..................####ooooo######o###############oooo####o###########################################o####....................",
    ".................####ooooo####o#o#o#o#######o#####ooooo###############################################o####...................",
    ".................###ooooo######o###o###o###o#######ooooo###############################################o####..................",
    "................###ooooo######o#o#o###o#o###o#o#####ooo#o#o#o###ooo#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o####.................",
    "...............###ooooo######o###o###o#o#o###o#######ooo#o###o###oo##o######oo###o###oo##o######oo###o###o####................",
    "...............###oooo######o#o#o#####o#o#####o#o#####ooo#o#o#o###ooo#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o####...............",
    "..............###ooooo#####o###o#####o#o#o#####o#######ooo#o###o###oo##o######oo###o###oo##o######oo###o###o####..............",
    ".............###ooooo#####o#o#o#######o#o###o###o#o#####ooo#o#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o#o####.............",
    "............###ooooo#####o###o####o##o#o#o##o####o######oooo#o###############################################o####............",
    "...........###ooooo#####o#o#o#o##oo###o#o###oo####o######oooo#o###############################################o###............",
    "..........###ooooo#####o###o#####oo##o#o#o##ooo####o######oooo#o###############################################o###...........",
    "..........###oooo#####o#o#o#o###ooo###o#o###ooo###o#o######ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    ".........#####ooo########o#####oooo##o#o#o##oooo#####o######ooo######o###o###o#o#o#######o###o###o#o#o###o###o#######.........",
    "........#####ooo######o#o#o#########################o#o######ooo####o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#####........",
    ".......####oooo########o###############################o######ooo######o###o###o#o#o#######o###o###o#o#o###o###o#######.......",
    "......####oooo######o#o#o#####ooo#ooo#ooo#ooo#ooo#o###o#o#####ooooo###o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#####......",
    ".....####ooooo#######o#######o#o#o#o#o#o#o#o#o#o#o#o#####o#####oooo######################################################.....",
    ".....###ooooo#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####ooooo###############################################o#####....",
    "....#####ooo#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####ooo###o###########################################o######....",
    "...#####ooo#####o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#####ooo#o#o#o###ooo#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o####...",
    "..#####ooo#######o###o###################################o###o#####ooo###o######oo###o###oo##o######oo###o###oo##o###o######..",
    ".#####ooo#######o#o#o#####################################o#o#o#####ooo#o#o#o###ooo#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o####.",
    "#####oooo######o###o###oooooooooooo##o#o#o##oooooooooooo###o#########ooo###o######oo###o###oo##o######oo###o###oo##o###o######",
    "####oooo######o#o#o####oooooooooooo###o#o###ooooooooooooo###o#o######oooo#o#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o#####",
    "####ooo######o###o####ooooooooooooo##o#o#o##oooooooooooooo###o########oooo###o###o###o###o###o###o###o###o###o###o###o###o####",
    "#####o######o#o#o#o###ooooooooooooo###o#o###oooooooooooooo####o#o######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "########################################################################ooo####o###o###o###o###o###o###o###o###o###o###o######",
    "##########o#############################################################################################################o#####",
    "#########o###o#oooooooooooooooooooooooooooooooooooooooooooooooooooo######################################################o###.",
    "####o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################################o####.",
    "###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###########o###o###o###o###o###o###o###o###o###o###o#####.",
    "####o#o#o#o#################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#############################################################################################################################.",
    ".#################ooooooooooooooooooooooooooooooooooooooooooooooo###########################################################..",
    "..#############o##oooooooooooooooooooooooooooooooooooooooooooooooo#########################################################...",
    "...###########oo##ooooooooooooooooooooooooooooooooooooooooo#######ooooooooooooooooooooooooooooooooooooooooo###oo##########....",
    ".........####o#o##ooo#######################oooooooooooo#############oooooooooooo#######################ooo##o#o####..........",
    ".........#####o###oo#########################ooooooooo#################ooooooooo#########################oo###o#####..........",
    ".........####o#o##oo#########################ooooooo#######o#o#o#o#######ooooooo#########################oo##o#o####..........",
    ".........#####oo##oo#########################oooooo#####o#o#o#o#o#o#o#####oooooo#########################oo###oo####..........",
    ".........####o#o##oo#########################ooooo###o###o###o###o###o#####ooooo#########################oo##o#o####..........",
    ".........#####o###oo#########################oooo###o###o#o#o#o#o#o###o#o###oooo#########################oo###o#####..........",
    ".........####o#o##oo#########################oooo##o#####o#o###o#o#####o#o##oooo#########################oo##o#o####..........",
    ".........#####oo##oo#########################ooo####o###o#o#####o#o###o#o####ooo#########################oo###oo####..........",
    ".........####o#o##oo#########################oo##########o#######o#######o####oo#########################oo##o#o####..........",
    ".........#####o###oo#########################oo###o#o###o#o####oo#o###o#o#o###oo#########################oo###o#####..........",
    ".........####o#o##oo#########################oo##o#o####oo#o###o#o####oo#o#o##oo#########################oo##o#o####..........",
    ".........#####oo##oo#########################o####o#o###o#o####oo#o###o#o#o####o#########################oo###oo####..........",
    ".........####o#o##oo#########################o###o######oo#####o#o####o##o#####o#########################oo##o#o####..........",
    ".........#####o###oo#########################o####o#o###o#o####oo#o###o#o#o####o#########################oo###o#####..........",
    ".........####o#o##oo#########################o###o#o####oo#o###o#o####oo#o#o###o#########################oo##o#o####..........",
    ".........#####oo##oo#########################o##o#o#o###o#o####oo#o###o#o#o####o#########################oo###oo####..........",
    ".........####o#o##oo#########################o###o######oo#####o#o####o##o#####o#########################oo##o#o####..........",
    ".........#####o###oo#########################o##o#o#o###o#o####oo#o###o#o#o####o#########################oo###o#####..........",
    ".........####o#o##oo#########################o###o#o####oo#o###o#o####oo#o#o###o#########################oo##o#o####..........",
    ".........#####oo##oo#########################o##o#o#o###o#o####oo#o###o#o#o####o#########################oo###oo####..........",
    ".........####o#o##oo#########################o###o######oo#####o#o####o##o#####o#########################oo##o#o####..........",
    ".........#####o###oo#########################o##o#o#o###o#o####oo#o###o#o#o####o#########################oo###o#####..........",
    ".........####o#o##oo#########################o###o#o####oo#o###o#o#####o#o#o###o#########################oo##o#o####..........",
    ".........#####oo################################o#o#o###o#o####oo#o#######o###################################oo####..........",
    ".........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#####o#o####o########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####..........",
    ".........#####o#####ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o###o#o####oo#o##ooo##o#####ooo#ooo#ooo#ooo#ooo#ooo#oo####o#####..........",
    ".........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####oo#o###o#o##ooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####..........",
    ".........#####oo################################o#o#o###o#o####oo#o##ooo##o###################################oo####..........",
    ".........####o#o##oooooooooooooooooooooooooooo###o######oo#####o#o####o########oooooooooooooooooooooooooooo##o#o####..........",
    ".........#####o###oooooooooooooooooooooooooooo##o#o#o###o#o####oo#o#######o####oooooooooooooooooooooooooooo###o#####..........",
    ".........####o#o##oooooooooooooooooooooooooooo###o#o####oo#o###o#o#####o#o#o###oooooooooooooooooooooooooooo##o#o####..........",
    ".........#######################################o#o#o###o#o####oo#o###o#o#o#########################################..........",
    ".........########################################o######oo#####o#o####o##o##########################################..........",
    ".........###ooo#ooo#ooo##oo#ooo#ooo#ooo#o#o#oo##o#o#o###o#o####oo#o###o#o#o#####ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#####..........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o####oo#o###o#o####oo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".........###oooooooooooo#oooooooooooooooo#oooo##o#o#o###o#o####oo#o###o#o#o####ooooooooooooooo#ooooooooooooooooo####..........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#######o#######o#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".........###ooo#ooo#ooo##oo#ooo#ooo#ooo#o#o#oo##o#o#o###o#o#####o#o###o#o#o#####ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#####..........",
    ".........########################################o#o#####o#o###o#o#####o#o#o########################################..........",
    ".........#######################################o#o#o###o#o#####o#o###o#o#o#########################################..........",
    ".........########################################o#######o#######o#######o##########################################..........",
    ".........###ooo#o#o#ooo#ooo#ooo#oo##ooo#ooo#oo##o#o#o###o#o#####o#o###o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o###..........",
    ".........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o###o#o#####o#o#o###o#o#o#o###o#o#o#o#o#o#o#o###o#o#o####..........",
    ".........###ooooo#oooooooooooooooo#ooooooooooo##o#o#o###o#o#####o#o###o#o#o####oooooooo#ooooooooooooooooo#ooooooo###..........",
    ".........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#######o#######o#####o#o#o#o###o#o#o#o#o#o#o#o###o#o#o####..........",
    ".........###ooo#o#o#ooo#ooo#ooo#oo##ooo#ooo#oo##o#o#o###o#o#o#o#o#o###o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o###..........",
    ".........###########################################################################################################..........",
    "..........#########################################################################################################...........",
    "...........#######################################################################################################............",
    "................................................#############################................................................."
  ] };

  const glass = { x: 20, y: 71, rows: [
    ".#o#o#o#o###o#o#o#o#",
    ".o#o#o#oo####o#o#o#o",
    ".#o#o#ooo###ooooooo#",
    ".o#o#oooo####o#o#o#o",
    ".#o#ooooo###o#o#o#o#",
    ".o#ooooo#####o#o#o#o",
    ".#ooooo#o###o#o#o#o#",
    ".###################",
    ".###################",
    "o###################",
    ".oo#o#o#o###o#o#o#o#",
    ".o#o#o#o#####o#o#o#o",
    ".#o#o#o#o###o#o#o#o#",
    ".o#o#o#o#####o#o#o#o",
    ".#o#o#o#o###o#o#o#o#",
    ".o#o#o#o#####o#o#o#o",
    ".#o#o#o#o###o#o#o#o#",
    ".o#o#o#o#####o#o#o#o"
  ] };

  const light = { x: 21, y: 71, rows: [
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "###################",
    "###################",
    "###################",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "oooooooo###oooooooo",
    "o#ooo#oo###oo#ooo#o",
    "oooooooo###oooooooo",
    "ooo#ooo#####ooo#ooo"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%84;
    paint(cottage);
    paint(t>=14&&t<54?light:glass);
    paint(t>=25&&t<68?light:glass,60);
    return canvas;
  };
})();
return house_mono;
},
function(){
const shop_mono = (() => {
  // 店　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shop = { x: -3, y: 6, rows: [
    "............#######################################################################################################............",
    "...........#########################################################################################################...........",
    "..........###########################################################################################################..........",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "........###############################################################################################################........",
    "........###############################################################################################################........",
    "........###############################################################################################################........",
    "........###############################################################################################################........",
    "........###################oooooooooooooo###############oooooooooooooo###############oooooooooooooo####################........",
    "........#####o#o#o#o#o#o#o#oooooooooooooo##o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o##oooooooooooooo#o#o#o#o#o#o#o#####........",
    ".......#####o###o###o###o##oooooooooooooo###o###o###o###oooooooooooooo##o###o###o###o#oooooooooooooo####o###o###o#######.......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo######.......",
    ".......###################oooooooooooooo################ooooooooooooooo###############ooooooooooooooo####################......",
    "......#####o#o#o#o#o#o#o##oooooooooooooo#o#ooo#o#o#o#o##oooooooooooooooo#o#o#o#o#o#o#o#oooooooooooooo##o#o#o#o#o#o#o#####......",
    "......######o#ooo###o###oooooooooooooooo####o###o###o###ooooooooooooooo#ooo#o###o###o##oooooooooooooo##oo###o###o###o####......",
    ".....######o#ooo#o#o#o#o#ooooooooooooooo#o#ooo#o#o#o#o##oooooooooooooooo#ooo#o#o#o#o#o#ooooooooooooooo#ooo#o#o#o#o#o######.....",
    ".....########o###########ooooooooooooooo###o############ooooooooooooooo###o############ooooooooooooooo##oo################.....",
    ".....####o#ooo#o#o#o#o#oooooooooooooooo##o#o#o#o#o#o#o##ooooooooooooooo##ooo#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#####....",
    "....####o##oo###o###o###ooooooooooooooo#o##oo###o###o###ooooooooooooooo#o#o#o###o###o###ooooooooooooooo#oo##o###o###o######....",
    "....#####ooo#o#o#o#o#o##ooooooooooooooo##ooo#o#o#o#o#o##ooooooooooooooo##ooo#o#o#o#o#o##ooooooooooooooo##ooo#o#o#o#o#o######...",
    "...#######o#############ooooooooooooooo###o#############ooooooooooooooo###o#############ooooooooooooooo###oo################...",
    "...####o#o#o#o#o#o#o#o#oooooooooooooooo##ooo#o#o#o#o#o##ooooooooooooooo##o#o#o#o#o#o#o##oooooooooooooooo#o#o#o#o#o#o#o#o####...",
    "...#####oo##o###o###o##ooooooooooooooo##o#o#o###o###o###ooooooooooooooo#o##oo###o###o###oooooooooooooooo####o###o###o########..",
    "..#####ooo#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o##ooooooooooooooo##o#o#o#o#o#o#o#o#ooooooooooooooo#o#ooo#o#o#o#o#o#####..",
    "..#####o##############oooooooooooooooo###o##############ooooooooooooooo####o#############oooooooooooooooo####o################.",
    ".####o#o#o#o#o#o#o#o##oooooooooooooooo#o#o#o#o#o#o#o#o##ooooooooooooooo##o#o#o#o#o#o#o#o#oooooooooooooooo##o#o#o#o#o#o#o#o####.",
    ".#######o###o###o###o#oooooooooooooooo##o###o###o###o###ooooooooooooooo#o###o###o###o####oooooooooooooooo###o###o###o###o#####.",
    "###############################################################################################################################",
    "###############################################################################################################################",
    ".#############################################################################################################################.",
    "..###########################################################################################################################..",
    "...########ooo###ooooooooooooooooooooooooo#######oooooooooooooooooooooooo##ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o########...",
    "........####o#o###o#####################################################o###o#o###o###o###o###o###o###o###o###o###o####........",
    "........###o#o###oo##########################oo#########################o##o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###........",
    "........####o#o###o###ooo#ooo#ooo#ooo#ooo###o#o###ooo#ooo#ooo#ooo#ooo###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####........",
    "........###ooo###oo##ooooooooooooooooooooo##oo###ooooooooooooooooooooo##o##ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###........",
    "........###oo#o###o###o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o###o###o#o###o###########################o###o####........",
    "........###o#o###oo##ooooooooooooooooooooo###oo##ooooooooooooooooooooo##o##o#o###o#o#########################o###o#o###........",
    "........###oo#o###o###ooo#ooo#ooo#ooo#ooo###ooo###ooo#ooo#ooo#ooooooo###o###o#o###o###o#o#o#o#o#o#o#o#o#o###o#o###o####........",
    "........###ooo###oo##ooooooooooooooooooooo##oo###ooooooooooooooooooooo##o##ooo###o#o###ooo#ooo#ooo#ooo#ooo###o###o#####........",
    "........###oo#o###o###o#o#o#o#o#o#o#ooooo###ooo###o#o#o#o#o#o#ooooo#o###o###o#o###o###o#o#o#o#o#o#o#o#ooo#####o###o####........",
    "........###o#o###oo##o#o#o#o#o#o#o#ooooo#o###oo##o#o#o#o#o#o#ooooo#o#o##o##o#o###o#o###o#o#o#o#o#o#o#ooo#o###o###o#####........",
    "........###oo#o###o###o#o#o#o#o#o#ooooooo###ooo###o#o#o#o#o#ooooooo#o###o###o#o###o###o#o#o#o#o#o#o#ooooo###o#o###o####........",
    "........###ooo###oo##o#o#o#o#o#o#ooooooo#o##oo###o#o#o#o#o#ooooooo#o#o##o##ooo###o#o###ooo#ooo#ooo#ooooooo###o###o#####........",
    "........###oo#o###o###o#o#o#o#o#ooooooooo###ooo###o#o#o#o#ooooooooo#o###o###o#o###o###o#o#o#o#o#o#ooooooo#####o###o####........",
    "........###o#o###oo##o#o#o#o#o#ooooooooo#o###oo##o#o#o#o#ooooooooo#o#o##o##o#o###o#o###o#o#o#o#o#ooooooo#o###o###o#####........",
    "........###oo#o###o###o#o#o#o#ooooooooooo###ooo###o#o#o#ooooooooooo#o###o###o#o###o###o#o#o#o#ooooooooooo###o#o###o####........",
    "........###ooo###oo##o#o#o#o#ooooooooooo#o##oo###o#o#o#ooooooooooo#o#o##o##ooo###o#o###ooo#ooooooooooooooo###o###o#####........",
    "........###oo#o###o###o#o#o#ooooooooooo#o###ooo###o#o#ooooooooooo#o#o###o###o#o###o###o#o#o#ooooooooooo#o#####o###o####........",
    "........###o#o###oo##o#o#o#ooooooooooo#o#o###oo##o#o#ooooooooooo#o#o#o##o##o#o###o#o###o#o#ooooooooooo#o#o###o###o#####........",
    "........###oo#o###o###o#o#ooooooooooo#o#o###ooo###o#ooooooooooo#o#o#o###o###o#o###o###o#o#ooooooooo#o#o#o###o#o###o####........",
    "........###ooo###oo##o#o#ooooooooooo#o#o#o##oo###o#ooooooooooo#o#o#ooo##o##ooo###o#o###ooooooooooo#ooo#ooo###o###o#####........",
    "........###oo#o###o###o#ooooooooooo#o#o#oo##ooo###ooooooooooo#o#o#oooo##o###o#o###o###o#ooooooooo#o#o#o#o#####o###o####........",
    "........###o#o###oo##o#ooooooooooo#o#o#ooo###oo##ooooooooooo#o#o#ooooo##o##o#o###o#o##oooooooooo#o#o#ooo#o###o###o#####........",
    "........###oo#o###o###ooooooooooo#o#o#oooo##ooo##oooooooooo#o#o#ooooo###o###o#o###o###ooooooooo#o#o#ooo#o###o#o###o####........",
    "........###ooo###oo##ooooooooooo#o#o#ooooo##oo###ooooooooo#o#o#ooooo#o##o##ooo###o#o##oooooooo#ooo#ooo#ooo###o###o#####........",
    "........###oo#o###o###ooooooooo#o#o#ooooo###ooo##oooooooo#o#o#ooooo#o###o###o#o###o###ooooooo#o#o#ooo#o#o#####o###o####........",
    "........###o#o###oo##ooooooooo#o#o#ooooo#o###oo##ooooooo#o#o#ooooo#o#o##o##o#o###o#o##oooo#o#o#o#ooo#o#o#o###o###o#####........",
    "........###oo#o###o###ooooooo#o#o#ooooo#o###ooo##oooooo#o#o#ooooo#o#o###o###o#o###o###ooo#o#o#o#ooo#o#o#o###o#o###o####........",
    "........###ooo###oo##ooooooo#o#o#ooooo#o#o##oo###ooooo#o#o#ooooo#o#o#o##o##ooo###o#o##oooo#ooo#ooo#ooo#ooo###o###o#####........",
    "........###oo#o###o###ooooo#o#o#ooooo#o#o###ooo##oooo#o#o#ooooo#o#o#o###o###o#o###o###o#o#o#o#ooo#o#o#o#o#####o###o####........",
    "........###o#o###oo##ooooo#o#o#ooooo#o#o#o###oo##ooo#o#o#ooooo#o#o#o#o##o##o#o###o#o###o#o#o#o#o#o#o#o#o#o###o###o#####........",
    "........###oo#o###o###ooo#o#o#ooooo#o#o#o###ooo##oo#o#o#ooooo#o#o#o#o###o###o#o###o###o#o#o#o#o#o#o#o#o#o###o#o###o####........",
    "........###ooo###oo##ooo#o#o#ooooo#o#o#o#o##oo###o#o#o#ooooo#o#o#o#o#o##o##ooo###o#o#########################o###o#####........",
    "........###oo#o###o###o######ooo############ooo########ooo##############o###o#o###o###########################o###o####........",
    "........###o#o###oo##o#o#o#ooooo#o#o#o#o#o###oo##o#o#ooooo#o#o#o#o#o#o##o##o#o###o#o#o#o#o#o#o#o#o#o#####o#######o#####........",
    "........###oo#o###o#####o##ooo##o###o###o###ooo#####ooooo###o###o###o###o###o#o###o#o#o#o#o#o#o#o#o#o##ooooo##o###o####........",
    "........###ooo###oo##o#o#ooooo#o#o#o#o#o#o##oo###o#ooooo#o#o#o#o#o#o#o##o##ooo###o#o#o#o#o#o#o#o#o#o###ooooo#####o#####........",
    "........###oo#o###o######ooo################ooo####ooo##################o###o#o###o###o###o###o###o###ooooooo#####o####........",
    "........###o#o###oo##o#o#ooo#o#o#o#o#o#o#o###oo##o#ooo#o#o#o#o#o#o#o#o##o##o#o###o#o#o#o#o#o#o#o#o#o###ooooo#####o#####........",
    "........###oo#o###o#########################ooo#########################o###o#o###o#o#o#o#o#o#o#o#o#o##ooooo##o###o####........",
    "........###ooo###oo#########################oo##########################o##ooo###o#o#o#o#o#o#o#o#o#o#####o#######o#####........",
    "........###oo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o###o###o###o###########o###o####........",
    "........###o#o###############################################################o###o#o#########################o###o#####........",
    "........###oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#########################o#o###o####........",
    "........###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o###ooo#ooo#ooo#ooo#ooo###o###o#####........",
    "........###oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###ooooooooooooooooooo#####o###o####........",
    "........###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o#o##oo#ooo#ooo#ooo#ooo#o###o###o#####........",
    "........###oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###ooo#o#o#o#o#o#o#o#o###o#o###o####........",
    "........###oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o###ooo#ooo#ooo#ooo#ooo###o###o#####........",
    "........###oo#################################################################o###o###ooo#o#o#o#o#o#o#o#o#####o###o####........",
    "........###o#o###############################################################o###o#o##oo#ooo#ooo#ooo#ooo#o###o###o#####........",
    "........###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#o#o#o#o#o#o###o#o###o####........",
    "........###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o###ooo#ooo#ooo#ooo#ooo###o###o#####........",
    "........###oo#o#o#################o#o#################o#o#################o#o#o###o###ooo#o#o#o#o#o#o#o#o#####o###o####........",
    "........###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###o#o##oo#ooo#ooo#ooo#ooo#o###o###o#####........",
    "........###oo#o##oooooooooooooo#o#o##oooooooooooooo#o#o##oooooooooooooo#o#o#o#o###o###ooo#o#o#o#o#o#o#o#o###o#o###o####........",
    "........###ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###ooo###o#o###ooo#ooo#ooo#ooo#ooo###o###o#####........",
    "........###oo#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#o#o#o#o#o#o#####o###o####........",
    "........###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###o#o##oo#ooo#ooo#ooo#ooo#o###o###o#o###........",
    "........###oo#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#o#o#o#o#o#o###o#o###o####........",
    "........###ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###ooo###o#o###ooo#ooo#ooo#ooo#ooo###o###o#o###........",
    "........###oo#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#####o###o####........",
    "........###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###o#o#########################o###o#o###........",
    "........###oo#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o###o#########################o#o###o####........",
    "........###ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###........",
    "........####o#o#o#################o#o#################o#o#################o#o#o###o###o###o###o###o###o###o###o###o####........",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####........",
    "........###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###################################o#o###........",
    "........###############################################################################################################........",
    ".........#############################################################################################################.........",
    "..........###########################################################################################################.........."
  ] };

  const hem0 = { x: -1, y: 36, rows: [
    "..#################..",
    ".###################.",
    "#####################",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "####o###########o####",
    "###o#o#o#o#o#o#o#o###",
    "####o#o#######o#o####",
    ".##o#o#ooo#o#o#ooo##.",
    ".#####o#o#o#o#o#####.",
    "..###o#o#ooo#ooo###..",
    "..######o#o#o#####...",
    "...####o#o#o#o###....",
    "....############.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
  ] };

  const hem1 = { x: 16, y: 36, rows: [
    "..#################..",
    ".###################.",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oo#ooooooooooo#o###",
    "##oooooooooooooooo###",
    "###o#o#ooooooo#o#o###",
    ".##oo#ooooooo#oooo##.",
    ".###oo#o#o#o#o#oo###.",
    "..##oooooooooooo###..",
    "..###ooo#o#o#oo###...",
    "...###oooooooo###....",
    "....####ooooo###.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
  ] };

  const hem2 = { x: 33, y: 36, rows: [
    "..#################..",
    ".###################.",
    "#####################",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "####o###########o####",
    "###ooo#o#o#o#o#ooo###",
    "####o#o#######o#o####",
    ".##o#ooo#o#o#ooo#o##.",
    ".#####o#o#o#o#o#####.",
    "..###o#ooo#ooo#o###..",
    "..######o#o#o#####...",
    "...####o#o#o#o###....",
    "....############.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
  ] };

  const hem3 = { x: 50, y: 36, rows: [
    "..#################..",
    ".###################.",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oo#ooooooooooo#o###",
    "##oooooooooooooooo###",
    "###o#o#ooooooo#o#o###",
    ".##oooo#ooooooo#oo##.",
    ".###oo#o#o#o#o#oo###.",
    "..##oooooooooooo###..",
    "..###ooo#o#o#oo###...",
    "...###oooooooo###....",
    "....####ooooo###.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
  ] };

  const hem4 = { x: 67, y: 36, rows: [
    "..#################..",
    ".###################.",
    "#####################",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "####o###########o####",
    "###o#o#o#o#o#o#o#o###",
    "####o#o#######o#o####",
    ".##o#o#ooo#o#o#ooo##.",
    ".#####o#o#o#o#o#####.",
    "..###o#o#ooo#ooo###..",
    "..######o#o#o#####...",
    "...####o#o#o#o###....",
    "....############.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
  ] };

  const hem5 = { x: 84, y: 36, rows: [
    "..#################..",
    ".###################.",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oooooooooooooooo###",
    "##oo#ooooooooooo#o###",
    "##oooooooooooooooo###",
    "###o#o#ooooooo#o#o###",
    ".##oo#ooooooo#oooo##.",
    ".###oo#o#o#o#o#oo###.",
    "..##oooooooooooo###..",
    "..###ooo#o#o#oo###...",
    "...###oooooooo###....",
    "....####ooooo###.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
  ] };

  const hem6 = { x: 101, y: 36, rows: [
    "..#################..",
    ".###################.",
    "#####################",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "#####o###############",
    "###o#o#o#o#o#o#o#o###",
    "####o###########o####",
    "###ooo#o#o#o#o#ooo###",
    "####o#o#######o#o####",
    ".##o#ooo#o#o#ooo#o##.",
    ".#####o#o#o#o#o#####.",
    "..###o#ooo#ooo#o###..",
    "..######o#o#o#####...",
    "...####o#o#o#o###....",
    "....############.....",
    ".....##########......",
    ".......#######.......",
    "..........#.........."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,wave=t*PI/24;
    paint(shop);
    [hem0,hem1,hem2,hem3,hem4,hem5,hem6].forEach((hem,i)=>{
      paint(hem,0,R(2*sin(wave-i*.82))-2);
    });
    return canvas;
  };
})();
return shop_mono;
},
function(){
const door_mono = (() => {
  // 扉　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const frameWood = { x: 6, y: 0, rows: [
    "............................................#####################............................................",
    "........................................#############################........................................",
    "....................................#####################################....................................",
    "..................................##############o#o#o#o#o#o#o##############..................................",
    "................................###########o#o#o#o#o#o#o#o#o#o#o#o###########................................",
    ".............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.............................",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "..........................########o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o########..........................",
    ".........................######o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o######.........................",
    ".......................#######o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#######.......................",
    "......................#######o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#####......................",
    "....................##########o#ooooooooo#o#o#################o#o#ooooooooooo#o#o#o######....................",
    "...................######o#####ooooooo#o#o#####o#o#o#o#o#o#o#o#####o#o#ooooooo#o#o#o######...................",
    "..................######o#o####oooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooooo#o#o########..................",
    ".................####o#o#o#o###ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooooo###o#o####.................",
    "................####o#o#o#ooo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooo###o#o#o####................",
    "...............####o#o#o#ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o####...............",
    "..............####o#o#o#ooooo#o###o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#####o####oo#o#o#o####..............",
    ".............####o#o#o#ooooo#o#####o#o#o#o#o#####################o#o#o#o#o#o######oooo#o#o#o####.............",
    "............####o#o#o#ooooo#o#######o#o#o###########################o#o#o#o#o#####ooooo#o#o#o####............",
    "...........####o#o#o#ooooo#o###o#####o#################################o#o#o#####o#ooooo#o#o#o####...........",
    "...........###o#o#o#ooooo#o#o#o#o#######################################o#o#######o#ooooo#o#o#o###...........",
    "..........#####o#o#ooooo#o#o#o#o#o#############################################o###o#ooooo#o#o#####..........",
    ".........#####o#o#ooooo#o#o#o#o#o#############################################o#o#o#o#ooooo#o#o#####.........",
    "........#####o#o#ooooo#o###o#o#o#############################################o#o#o###o#ooooo#o#o#####........",
    "........####o#o#ooooo#o#o#o#o#o###############################################o#o#o###o#ooooo#o#o####........",
    ".......####o#o#ooooo#o###o#o#####################################################o#o#o#o#ooooo#o#o####.......",
    ".......###o#o#ooooo#o###o#o#######################################################o#o###o#ooo#o#o#o###.......",
    "......#####o#o#ooo#o###o#o#########################################################o#o###o#ooo#o#o#####......",
    "......####o#o#ooo#o###o#o###########################################################o#o###ooooo#o#o####......",
    ".....####o#o#ooooo#o#o#o#o#########################################################o#o#o###ooooo#o#o####.....",
    ".....###o#o#ooooo#o#o#o#o###########################################################o#o#o###ooooo#o#o###.....",
    "....#####o#o#ooo#o###o#o#############################################################o#o#o#o#ooo#o#o#####....",
    "....####o#o#ooo#o###o#o###############################################################o#o#o#ooooo#o#o####....",
    "....###o#o#ooooo#o#o#o#################################################################o#o#o#ooooo#o#o###....",
    "...#####o#ooooo#o###o###################################################################o#o#o#ooo#o#o#####...",
    "...####o#o#ooo#o###o#o#################################################################o#o#o#o#ooo#o#o####...",
    "...###o#o#ooooo#o#o#o###################################################################o#o#o#ooooo#o#o###...",
    "..#####o#ooooo#o#o#o#####################################################################o#o#o#ooooo#o#####..",
    "..####o#o#ooo#o###o#######################################################################o#o#o#ooo#o#o####..",
    "..###o#o#ooooo#o#o#o#####################################################################o#o#o#ooooo#o#o###..",
    ".#####o#ooooo#o#o#o#######################################################################o#o#o#ooo#o#o#####.",
    ".####o#o#ooo#o###o#########################################################################o#o#ooooo#o#o####.",
    ".#####o#ooooo#o#o#o#######################################################################o#o#o#ooooo#o#####.",
    ".####o#o#ooo#o###o#########################################################################o#o#o#ooo#o#o####.",
    ".###o#o#ooooo###o#o#######################################################################o#o#o#ooooo#o#o###.",
    ".####o#o#ooo#o#o#o#########################################################################o#o#o#ooo#o#o####.",
    "####o#o#ooo#o###o###########################################################################o#o#ooooo#o#o####",
    "#####o#ooooo#o#o#o#########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o###o###########################################################################o#o#o#ooo#o#o####",
    "#####o#ooooo###o#o#########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "#####o#ooooo###o#o#########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "#####o#ooooo###o#o#########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo###o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o##oo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#o##oo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#o#o#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#oo#oo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#oo##o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooo#o#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#oooo##o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo###o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo###o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo###o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo###o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo###o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o###ooo#o#####",
    "####o#o#ooo###o#o###########################################################################o#o#o##oo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#o#ooo#o#####",
    "####o#o#ooo###o#o###########################################################################o#o#o#o#o#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#oo#oo#o#####",
    "####o#o#ooo###o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo###o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#oooo##o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#oooo##o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#oooo##o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#oo##o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooo#o#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#ooooo#o#o###########################################################################o#o#o#ooooo#o#####",
    "####o#o#ooo#o#o#o###########################################################################o#o#o#ooo#o#o####",
    "###o#o#o#o#o#o#o###########################################################################o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o###########################################################################o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o###########################################################################o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#############################################################################################################",
    ".###########################################################################################################.",
    "..#########################################################################################################..",
    "...#######################################################################################################..."
  ] };

  const panel = { x: 18, y: 14, rows: [
    "..................................################................................",
    "..............................########################............................",
    "............................############################..........................",
    ".........................############ooooooooooo###########.......................",
    ".......................##########ooo#ooo#ooo#ooo#ooo#########.....................",
    ".....................#########ooooooooooooooooooooooooo########...................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "...................#####ooooooooooooooooooooooooooooooooooo######.................",
    "..................#####o#ooo#ooo#ooo#o#o####oo#o#ooo#ooo#ooo######................",
    "................#####oooooooooooo#o#o#o#o###o#ooo#o#ooooooooooo#####..............",
    "...............######o#o#o#o#o#o#o#o#o#o####oo#o#o###o#o#o#o#o#######.............",
    "..............####o#ooooooooo#o#o#o#o#o#o###ooo#ooo#ooo#ooooooooo#####............",
    ".............####o#o#ooo#ooo#o#o#o#o#o#o####oo#o#o###o#o#o#o#ooo#o#####...........",
    "............####oooooooo##o#o#o#o#o#o#o#o###o#ooo#o#o#ooo#o#ooooooo#####..........",
    "...........####o#o#o#o####oo#o#o###o#o#o####oo#o#o#o#o#o#o###o#o#o#o#####.........",
    "...........###o#ooooooo###o#o#o#o#o#o#o#o###ooo#ooo##oo#ooo###ooooooo####.........",
    "..........#####o#ooo#o####oo#o#o###o#o#o####oo#o#o#o#o#o#o####oo#ooo#o####........",
    ".........####oooooooooo###o#o#o#o#o#o#o#o###o#ooo#oo##ooo#o###o#ooooooo####.......",
    "........#####o#o#o#o#o####oo#o#o###o#o#o####oo#o#o#o#o#o#o####o##o#o#o######......",
    "........####ooooooo#ooo###o#o#o#o#o#o#o#o###ooo#ooo##oo#ooo###o#o#ooooo#o###......",
    ".......####o#ooo#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#####.....",
    ".......###ooooooooooooo###o#o#o#####o#o#o###o#ooo#oo##ooo#o###o#o#o#o###o####.....",
    "......#####o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o####o##o###o###o####....",
    "......###oooooo#ooo#ooo###o#o#o#####o#o#o###ooo#ooo##oo#ooo###o#o#o#o###o#o###....",
    ".....####ooo#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#####...",
    ".....###ooooooooooooooo###o#o#o#####o#o#o###o#ooo#oo##ooo#o###o#o#o#o###o#o####...",
    "....#####o#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o###o#o####o##o###o###o######..",
    "..######ooooooo#ooo#ooo###o#o#o#####o#o#o###ooo#ooo#o#o#ooo###o#o#o#o###o#o#####..",
    ".########ooo#o#o#o#o#o####oo#o###o#o#o#o####oo#o#o#o###o#o####oo#o#o#o#o#o#o####..",
    "####o#o###################o#o#o#o###o#o#o###o#ooo#ooo#ooo#o###o#o#o#o###o#o#o####.",
    "#####o#######################o###o#o#o#o####oo#o#o#o###o#o####o##o###o###o#######.",
    "##o#o#o#o#####################o#o###o#o#o###ooo#ooo#o#o#ooo###o#o#o#o###o#o#o####.",
    "###o###o#########################o###o#o####oo#o#o#o###o#o####oo#o#o#o###o#o#o###.",
    "##ooo#o#o##ooooooo#oooooo#########o#o#o#o###o#ooo#oo##ooo#o###o#o#o#o#o#o#o#o####.",
    "###o#o###################o###########o#o####oo#o#o#o#o#o#o####o##o###o###o###o####",
    "##ooo#o#o#########o#######o#o#########o#o###ooo#ooo##oo#ooo###o#o#o#o#o#o#o#o#####",
    "###o###o#########ooo########oo#########o####oo#o#o#o#o#o#o####oo#o#o#o###o#o#o####",
    "##ooo#o#o#######ooooo######ooooo########o###o#ooo#o###ooo#o###o#o#o#o#o#o#o#o#####",
    "###o#o###########ooo########o##########o####oo#o#o###o#o#o####o##o###o###o###o####",
    "##ooo#o#o#########o###################o#o###ooo#ooo#ooo#ooo###o#o#o#o###o#o#o#####",
    "###o###o#############################o#o####oo#o#o###o#o#o####oo#o#o#o#o#o#o#o####",
    "##ooo#o#o###########################o#o#o###o#ooo##oo#ooo#o###o#o#o#o###o#o#o#####",
    "###o#o#############################o#o#o####oo#o#o#o#o#o#o####o##o###o###o###o####",
    "##o#o#o#o#######################o###o#o#o###ooo#ooo#ooo#ooo###o#o#o#o###o#o#o#####",
    "###o###o#####################o#o###o#o#o####oo#o#o#o#o#o#o####oo#o#o###o#o#o#o####",
    ".###########################o#o#o###o#o#o###o#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o###o#o#o####oo#o#o#o#o#o#o####o##o#######o###o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#o###ooo#ooo#ooo#ooo###o#o#o###o#o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o###o#o####oo#o#o#o#o#o#o####oo###o#o#o#o#o#o####",
    "..###oooooooooooooooooo###o#o#o#o#o###o#o###o#ooo#ooo#ooo#o###########o#o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o#####ooo#######o###o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o###o#o###ooo#ooo#ooo#ooo##oooooooo###o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o###o####oo#o#o#o#o#o#o#ooooooooooo###o#o#o####",
    "..###oooooooooooooooooo###o#o#o#o#o#o#o#o###o#ooo#ooo#ooo##oooooooooooo###o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o###o####oo#o#o#o#o#o##oooooooooooo#o#####o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o###o###ooo#ooo#ooo#o#oooooooooooooo##o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o###o#o###ooooooooooo#o###o#o####",
    "..###ooooooo#oooooooooo###o#o#o#o#o#o###o###o#ooo##o##oo##ooooooooooooooo###o#####",
    "..###o#o#o#o###o#o#o#o####oo#o#o#o#o#o######oo#o###o###o###ooooooooooo#o#####o####",
    "..###oo#ooo#o#o#ooo#ooo###o#o#o#o#o#o#o#o###ooo##oo#oo##o##ooooooooooooo##o#o#####",
    "..###o#o#o#o###o#o#o#o####oo#o#o#o#o#o######oo###o###o#####o#o#o#o#o#ooo###o#o####",
    "..###ooooooooo#oooooooo###o#o#o#o#o#o#o#o###o#o#oo###oo#o###ooooooooooo###o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o######oo###o###o###o###o#o#o#ooo#######o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o###o###ooo#oo###oo#ooo###ooooooo#####o#o#####",
    "..###o#o#o#o#o###o#o#o####oo#o#o#o#o#o#o####oo###o###o###o#######o#########o#o####",
    "..###oooooooooo##oooooo###o#o#o#o#o#o###o###o#o#oo###oo#o#o###############o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o###o#o#o###################o####",
    "..###oo#ooo#ooo##oo#ooo###o#o#o#o#o#o###o###ooo#oo###oo#ooo######o########o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o###o####oo###o###o###o######ooo########o#o####",
    "..###ooooooooooo#oooooo###o#o#o#o#o#o#o#o###o#o#oo###oo#o#o####oooo#######o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o###o####oo###o###o###o######ooo######o###o####",
    "..###oo#ooo#ooo##oo#ooo###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#####oo######o#o#o#####",
    ".########o#o#o#o#o#o#o####oo#o#o#o#o###o####oo###o#o#o###o#######o#####o#o#o#o####",
    "####o#o###################o#o#o#o#o###o#o###o#oo#ooooo#oo#o###o#######o#o#o#o#####",
    "#####o#######################o#o#o#o#o#o####oo#o###o###o#o####o##o###o###o###o####",
    "##o#o#o#o#####################o#o#o###o#o###ooo#o##o##o#ooo###o#o#o#o#o#o#o#o#####",
    "###o###o#########################o#o#o#o####oo#o#o###o#o#o####oo#o#o#o#o#o#o#o####",
    "##ooo#o#o##ooooooo#oooooo#########o###o#o###o#ooo#ooo#ooo#o###o#ooo#o#o#o#o#o#####",
    "###o#o###################o###########o#o####oo#o#o#o#o#o#o####o##o###o###o###o####",
    "##ooo#o#o#########o#######o#o#########o#o###ooo#ooo#ooo#ooo###o#ooo#o#o#o#o#o#####",
    "###o###o#########ooo########oo#########o####oo#o#o#o#o#o#o####oo#ooo#o#o#o#o#o####",
    "##ooo#o#o#######ooooo######ooooo########o###o#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#####",
    "###o#o###########ooo########o##########o####oo#o#o#o#o#o#o####o##oo##o###o###o####",
    "##ooo#o#o#########o###################o#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#####",
    "###o###o#############################o#o####oo#o#o#o#o#o#o####oo#ooo#o#o#o#o#o####",
    "##ooo#o#o###########################o#o#o###o#ooo#ooo#ooo#o###o#o#ooo#o#o#o#o#####",
    "###o#o###########################o#o#o#o####oo#o#o#o#o#o#o####o##o#o#o###o###o####",
    "##o#o#o#o#######################o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#ooo#o#o#o#o#####",
    "###o###o#####################o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o#o####",
    ".###########################o#o#o#o#o#o#o###o#ooo#ooo#ooo#o###o#o#ooo#o#o#o#o#####",
    "..###o#o#o#o#o###o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o####o##o#o#o###o###o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#ooo#o#o#o#o#####",
    "..###o#o#o#o#o###o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o#o####",
    "..###oooooooooooooooooo###o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o###o#o#ooo#o#o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o#o####oo#o#o#o#o#o#o####o##oo##o###o###o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#####",
    "..###o#o#####################################################################o####",
    "..###oooooooooooooooooo###o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######o###o###o###o####",
    "..###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#####",
    "..###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o####",
    "..################################################################################",
    "...##############################################################################.",
    "....############################################################################..",
    ".....##########################################################################..."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%68,open=pulse(t,10,26,34,55);
    paint(frameWood);
    stretch(panel,23,57,1-open*.34,1);
    return canvas;
  };
})();
return door_mono;
},
function(){
const window_mono = (() => {
  // 窓　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const outer = { x: -1, y: 0, rows: [
    "...#####################################################################################################################...",
    "..#######################################################################################################################..",
    ".#########################################################################################################################.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oooooooooooooooooooooooooooooooooooooooo##oo######ooo##ooooooooooooooooooooooooooo##########ooooooooooooooooooooooo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#############o#o#o#o#o#o###.",
    ".###oo#ooo#############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".#########################################################################################################################.",
    "..#######################################################################################################################..",
    "...###o#o#o#o#################################################################################################ooo#o#o###...",
    "...###oo#ooo##################################################################################################oo#ooo####...",
    "...###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################################ooo#o#o###...",
    "...###oo#o#o####oooooooooooooooooooooooooooooooooooooooooooo###################################################o#o######...",
    "...###o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo######################################ooo##################################################oo#oo#####...",
    "...###o#o###o###ooo#######################################o###################################################ooo#o#o###...",
    "...###oo###o####ooo##oooooooooooooooooooooooooooooooooo##ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo##oooooooooooooooooooooooooooooo#ooo###o###################################################ooo###o###...",
    "...###oo##oo####ooo##oooooooooooooooooooooooooooooooooo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#ooooooooooo#o#o###o###################################################ooo###o###...",
    "...###oo###o####ooo##oooooooooooooooooooooooooooooooooo##ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo##oo#ooo#ooo#ooo#ooooooooooooooo#ooo###o###################################################ooo###o###...",
    "...###oo##oo####ooo##oooooooooooooooooooooooooooooooooo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#o#ooooooooooo#o#o#ooo###o###################################################ooo###o###...",
    "...###oo#o#o####ooo##o#ooo#ooo#ooo#ooooooooooo#ooo#oooo##ooo###################################################o###o####...",
    "...###o###o#o###ooo###o#o#o#o#o#o#ooooooooooo#o#o#ooooo###o###################################################ooo#o#o###...",
    "...###oo#ooo####ooo##ooo#ooo#ooo#ooooooooooo#ooo#oooooo##ooo##################################################oo##oo####...",
    "...###o###o#o###ooo###o#o#o#o#o#o#ooooooooo#o#o#ooooo#o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##o#ooo#ooo#ooooooooooo#ooo#ooooooo###ooo###################################################o###o####...",
    "...###o###o#o###ooo###o#o#o#o#o#ooooooooo#o#o#ooooo#o#o###o###################################################ooo#o#o###...",
    "...###oo#ooo####ooo##ooo#ooo#ooooooooooo#ooo#ooooooo#oo##ooo##################################################oo##oo####...",
    "...###o###o#o###ooo###o#o#o#o#ooooooooo#o#o#ooooo#o#o#o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##o#ooo#ooooooooooo#ooo#ooooooo#ooo###ooo###################################################o###o####...",
    "...###o#o#o#o###ooo###o#o#o#ooooooooo#o#o#ooooo#o#o#o#o###o###################################################ooo###o###...",
    "...###oo##oo####ooo##ooo#ooooooooooo#ooo#ooooooo#ooo#oo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###o#o#ooooooooo#o#o#o#ooo#o#o#o#o#o###o###################################################ooo###o###...",
    "...###oo###o####ooo##o#ooooooooooo#ooo#ooooooo#ooo#ooo###ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo###o#ooooooooo#o#o#o#ooo#o#o#o#o#o#o###o###################################################ooo###o###...",
    "...###oo##oo####ooo##ooooooooooo#ooo#ooooooo#ooo#ooo#oo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###ooooooooooo#o#o#ooooo#o#o#o#o#o#o###o###################################################ooo###o###...",
    "...###oo###o####ooo##ooooooooooooo#ooooooo#ooo#ooo#o#o###ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo##oooooooooo#o#o#ooooo#o#o#o#o#o###o###o###################################################ooo###o###...",
    "...###oo##oo####ooo##ooooooooooo#ooooooo#ooo#ooo#ooo#oo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###ooooooo###o#oooo##o###o###o#########o###################################################ooo###o###...",
    "...###oo#o#o####ooo##ooooooo#o#o#ooooo#o#o#o#o#o#o#o#o###ooo###################################################o#o######...",
    "...###o#o###o###ooo###ooooo#o#o#ooooo#o#o#o#o#o#o#o###o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##ooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o###ooo##################################################oo#oo#####...",
    "...###o#o###o###ooo###ooo###o##ooo##o###o###o###o#########o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###ooo###################################################o#o######...",
    "...###o#o###o###ooo###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o###################################################ooo#o#o###...",
    "...###oo#ooo##################################################################################################oo#ooo####...",
    "...###o#o#o#o#################################################################################################ooo#o#o###...",
    "...###oo#o#o####oooooooooooooooooooooooooooooooooooooooooooo###################################################o#o#o####...",
    "...###o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooo###################################################ooo#o#o###...",
    "...###oo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##################################################oo#ooo####...",
    "...###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################################ooo#o#o###...",
    "...###oo#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###################################################o#o#o####...",
    "...###o#o#o#o#################################################################################################ooo#o#o###...",
    "...###oo#ooo##################################################################################################oo#ooo####...",
    "...###o#o#o#o###ooo#######################################o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##oooooooooooooooooooooooooooooooooo##ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo##oooooooooooooooooooooooooooooo#ooo###o###################################################ooo#o#o###...",
    "...###oo#ooo####ooo##oooooooooooooooooooooooooooooooooo##ooo##################################################oo#ooo####...",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#ooooooooooo#o#o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##oooooooooooooooooooooooooooooooooo##ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo##oo#ooo#ooo#ooo#ooooooooooooooo#ooo###o###################################################ooo#o#o###...",
    "...###oo#ooo####ooo##oooooooooooooooooooooooooooooooooo##ooo##################################################oo#ooo####...",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#o#ooooooooooo#o#o#ooo###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##o#ooo#ooo#ooo#ooooooooooo#ooo#oooo##ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#ooooooooooo#o#o#ooooo###o###################################################ooo#o#o###...",
    "...###oo#ooo####ooo##ooo#ooo#ooo#ooooooooooo#ooo#oooooo##ooo##################################################oo#ooo####...",
    "...###o#o#o#o###ooo###o#o#o#o#o#o#ooooooooo#o#o#ooooo#o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##o#ooo#ooo#ooooooooooo#ooo#ooooooo###ooo###################################################o#o#o####...",
    "...###o#o###o###ooo###o#o#o#o#o#ooooooooo#o#o#ooooo#o#o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##ooo#ooo#ooooooooooo#ooo#ooooooo#oo##ooo##################################################oo#oo#####...",
    "...###o#o###o###ooo###o#o#o#o#ooooooooo#o#o#ooooo#o#o#o###o###################################################ooo#o#o###...",
    "...###oo###o####ooo##o#ooo#ooooooooooo#ooo#ooooooo#ooo###ooo###################################################o#o######...",
    "...###o#o#o#o###ooo###o#o#o#ooooooooo#o#o#ooooo#o#o#o#o###o###################################################ooo###o###...",
    "...###oo##oo####ooo##ooo#ooooooooooo#ooo#ooooooo#ooo#oo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###o#o#ooooooooo#o#o#o#ooo#o#o#o#o#o###o###################################################ooo###o###...",
    "...###oo###o####ooo##o#ooooooooooo#ooo#ooooooo#ooo#ooo###ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo###o#ooooooooo#o#o#o#ooo#o#o#o#o#o#o###o###################################################ooo###o###...",
    "...###oo##oo####ooo##ooooooooooo#ooo#ooooooo#ooo#ooo#oo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###ooooooooooo#o#o#ooooo#o#o#o#o#o#o###o###################################################ooo###o###...",
    "...###oo###o####ooo##ooooooooooooo#ooooooo#ooo#ooo#o#o###ooo###################################################o#o#o####...",
    "...###o#o#o#o###ooo##oooooooooo#o#o#ooooo#o#o#o#o#o###o###o###################################################ooo###o###...",
    "...###oo##oo####ooo##ooooooooooo#ooooooo#ooo#ooo#ooo#oo##ooo##################################################oo#o#o####...",
    "...###o#o#o#o###ooo###ooooooo###o#oooo##o###o###o#########o###################################################ooo###o###...",
    "...###oo#o#o####ooo##ooooooo#o#o#ooooo#o#o#o#o#o#o#o#o###ooo###################################################o#o######...",
    "...###o#o###o###ooo###ooooo#o#o#ooooo#o#o#o#o#o#o#o###o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##ooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o###ooo##################################################oo#oo#####...",
    "...###o#o###o###ooo###ooo###o##ooo##o###o###o###o#########o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo##ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###ooo###################################################o#o######...",
    "...###o#o###o###ooo###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o###################################################ooo#o#o###...",
    "...###oo#o#o####ooo######################################ooo##################################################oo#oo#####...",
    "...###o#o###o###o#o#######################################o###################################################ooo#o#o###...",
    "...###oo#o#o####oooooooooooooooooooooooooooooooooooooooooooo###################################################o#o######...",
    "...###o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################################ooo#o#o###...",
    "...###oo#ooo####oooooooooooooooooooooooooooooooooooooooooooo##################################################oo#ooo####...",
    "...###o#o#o#o#################################################################################################ooo#o#o###...",
    "..####oo#o#o###################################################################################################o#o#o#####..",
    ".#########################################################################################################################.",
    "###########################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###o#oooooooooooooooooooooooooo############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooo#ooo#ooo#ooo#ooo#ooo###o#o########oo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#o###############################################################ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###########################################################################################################################",
    ".#########################################################################################################################.",
    "..#######################################################################################################################.."
  ] };

  const right = { x: 59, y: 13, rows: [
    "..##############################################..",
    ".################################################.",
    "##################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooo######################################ooo###",
    "####o#######################################o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooooooooooooooooooooooooooooooo#oo##o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o###o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#ooo#ooo#ooo#ooooooooooo#ooo#oo##o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o###o#o###",
    "###ooo##oo#ooo#ooo#ooo#ooooooooooo#ooo#ooo##ooo###",
    "####o###o#o#o#o#o#o#o#ooooooooo#o#o#o#ooo###o#o###",
    "###ooo###ooo#ooo#ooo#ooooooooooo#ooo#ooo#o##ooo###",
    "####o###o#o#o#o#o#o#ooooooooo#o#o#o#ooo#o###o#o###",
    "###ooo##oo#ooo#ooo#ooooooooooo#ooo#ooo#ooo##ooo###",
    "####o###o#o#o#o#o#ooooooooooo#o#o#ooooo#o###o#o###",
    "###ooo###ooo#ooo#ooooooooooo#ooo#ooooooo#o##ooo###",
    "####o###o#o#o#o#ooooooooooo#o#o#ooooo#o#o###o#o###",
    "###ooo##oo#ooo#ooooooooooo#ooo#ooooooo#ooo##ooo###",
    "####o###o#o#o#ooooooooooo#o#o#ooooo#o#o#o###o#o###",
    "###ooo###ooo#ooooooooooo#ooo#ooooooo#ooo#o##ooo###",
    "####o###o#o#o#ooooooooo#o#o#ooooo#o#o#o#o###o#o###",
    "###ooo##oo#ooooooooooo#ooo#ooooooo#ooo#ooo##ooo###",
    "####o###o#o#ooooooooo#o#o#ooooo#o#o#o#o#o###o#o###",
    "###ooo###ooooooooooo#ooo#ooooooo#ooo#ooo#o##ooo###",
    "####o###o#ooooooooo#o#o#ooooo#o#o#o#o#o#o###o#o###",
    "###ooo##oooooooooo#ooo#ooooooo#ooo#ooo##oo##ooo###",
    "####o###ooooooooo#o#o#ooooo#o#o#o#o#o#o#o###o#o###",
    "###ooo###ooooooo#ooo#ooooooo#ooo#ooo#oo##o##ooo###",
    "####o###ooooooo#o###ooooo###o###o###o###o###o#o###",
    "###ooo###ooooo#o#o#o#ooo#o#o#o#o#o#o#o###o##ooo###",
    "####o###ooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o###",
    "###ooo###ooo#o#o#o#ooo#o#o#o#o#o#o#o#o###o##ooo###",
    "####o###ooo#o###o#ooo###o###o###o###o###o###o#o###",
    "###ooo###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o##ooo###",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###",
    "##################################################",
    "##################################################",
    "###ooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "##################################################",
    "##################################################",
    "####o#######################################o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooooooooooooooooooooooooooooooo#oo##o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o###o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#ooo#ooo#ooo#ooooooooooo#ooo#oo##o#o###",
    "###ooo##oooooooooooooooooooooooooooooooooo##ooo###",
    "####o###o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o###o#o###",
    "###ooo##oo#ooo#ooo#ooo#ooooooooooo#ooo#ooo##ooo###",
    "####o###o#o#o#o#o#o#o#ooooooooo#o#o#o#ooo###o#o###",
    "###ooo###ooo#ooo#ooo#ooooooooooo#ooo#ooo#o##ooo###",
    "####o###o#o#o#o#o#o#ooooooooo#o#o#o#ooo#o###o#o###",
    "###ooo##oo#ooo#ooo#ooooooooooo#ooo#ooo#ooo##ooo###",
    "####o###o#o#o#o#o#ooooooooooo#o#o#ooooo#o###o#o###",
    "###ooo###ooo#ooo#ooooooooooo#ooo#ooooooo#o##ooo###",
    "####o###o#o#o#o#ooooooooooo#o#o#ooooo#o#o###o#o###",
    "###ooo##oo#ooo#ooooooooooo#ooo#ooooooo#ooo##ooo###",
    "####o###o#o#o#ooooooooooo#o#o#ooooo#o#o#o###o#o###",
    "###ooo###ooo#ooooooooooo#ooo#ooooooo#ooo#o##ooo###",
    "####o###o#o#o#ooooooooo#o#o#ooooo#o#o#o#o###o#o###",
    "###ooo##oo#ooooooooooo#ooo#ooooooo#ooo#ooo##ooo###",
    "####o###o#o#ooooooooo#o#o#ooooo#o#o#o#o#o###o#o###",
    "###ooo###ooooooooooo#ooo#ooooooo#ooo#ooo#o##ooo###",
    "####o###o#ooooooooo#o#o#ooooo#o#o#o#o#o#o###o#o###",
    "###ooo##oooooooooo#ooo#ooooooo#ooo#ooo##oo##ooo###",
    "####o###ooooooooo#o#o#ooooo#o#o#o#o#o#o#o###o#o###",
    "###ooo###ooooooo#ooo#ooooooo#ooo#ooo#oo##o##ooo###",
    "####o###ooooooo#o###ooooo###o###o###o###o###o#o###",
    "###ooo###ooooo#o#o#o#ooo#o#o#o#o#o#o#o###o##ooo###",
    "####o###ooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o###",
    "###ooo###ooo#o#o#o#ooo#o#o#o#o#o#o#o#o###o##ooo###",
    "####o###ooo#o###o#ooo###o###o###o###o###o###o#o###",
    "###ooo###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o##ooo###",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###",
    "###ooo######################################ooo###",
    "####o#######################################o#o###",
    "###oooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooooooooooooooooooo###",
    "##################################################",
    ".################################################.",
    "..##############################################.."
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
    const t=frame%72,open=pulse(t,12,25,36,56);
    paint(outer);
    stretch(right,106,60,1-open*.39,1);
    if(t>=10&&t<=48){
      for(let y=22;y<=98;y++){
        if(y>53&&y<66)continue;
        const x=R(t*2.32+2-y/2);
        const edge=106-R(38*(1-open));
        for(let i=0;i<5;i++){
          const u=x+i;
          if((u>=20&&u<=53)||(u>=edge&&u<=99))dot(u,y,'o');
        }
      }
    }
    return canvas;
  };
})();
return window_mono;
},
function(){
const table_mono = (() => {
  // テーブル　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const table = { x: -3, y: 11, rows: [
    "...........................##################################################################################################.....",
    "..........................####################################################################################################....",
    ".........................######################################################################################################...",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".......................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "......................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..",
    ".....................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "....................####o#o#o#o#o#o#o#o#o#o###o#o###############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...................####ooooooooooooooooooooo####ooooooooooooooooo#####ooooooooooooo##########################oooooooooooo##o####..",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..",
    ".................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o####..",
    "................####o###############################################################################################o#o#o#######..",
    "................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo####..",
    "...............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#####..",
    "..............###ooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o####..",
    ".............###o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######..",
    "............###ooooooooooooooooooo#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooo##o#o#o#o####..",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo########..",
    "..........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#o####..",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#######..",
    "........####oo###############################################################################################ooo###ooo#o#o#####...",
    ".......#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooooo#o####o##########....",
    "......####ooooooooooooooooooooooooooooooo######ooooooooooooooooooooooo#####oooooooooooooo####oooooooooooooooooo##o#o#o#o#o###.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#####o#o#o#o#o#o#o#o#o###o#o###########o#o#o###o#o#o#o#o#o#o#o###o#o#o###o####.....",
    "....####ooooo####################ooooooooooooooooooo###ooooooooooooooo####oooooooooooooo#####oooooooooooooooo##o#o#o#o#o####......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#####oo#########.......",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#o#########...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo###o###########..",
    ".############################################################################################################ooo#o#o#############.",
    "#############################################################################################################oo###################",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o#o#o###o#o#o#o####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#######o###o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o###o#o#o#o#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o###o#####",
    "#####o#ooo#ooo#ooo#ooo#ooo#o###oo########o#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#####o#o#o#o#o#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################",
    "#####o#o###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o###o#o#o#o#o###o####",
    "######o#####################################################################################################o###o###o###o#########",
    "#####o#o###################################################################################################o###o#o#o#o#o#o#o#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################################o#o#o#o#o#o#o#o#o#o#########################",
    "###############################################################################################################o#o#o#o#o#o###o###.",
    "################################################################################################################o###o###o########.",
    "###############################################################################################################o#o#o#o#o#o#o#o###.",
    ".################################################################################################################################.",
    "..###############################################################################################################o#o#o#o#o###o###.",
    "...#############o###########################o###o###o###o###o###o###########o###o###############o###o###########o###o###o########.",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o###.",
    "..........####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########o###############.",
    "..........###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#########o#o#o#o#o###o###.",
    "..........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########oo##o###o########.",
    "..........#######################################################################################################o#o#o#o#o#o#o###.",
    "..........#######################################################################################################o###############.",
    "..........#####o#o#o#o#o#o###o#######ooo#o#o#o###o#######################################ooo#o#o#o#o#o######.####o#o#o#o#o#######.",
    "..........####ooo#o#o#o#o########.#####oo###o##########..............................#####o#o#o#o#o#####o###.###o#o#o###o########.",
    "..........#####ooo#ooo#ooo#o#o###.###o#o#o#o#o#o#o#####..............................####ooooo#ooo#o#o#oo###.####ooo#o#o#o#o#####.",
    "..........####ooo#o#o#o#o########.#####o###############..............................#####o#o#o#o#o#####o###.#####o##############.",
    "..........#####o#o#o#o#o#o###o###.###o#o#o#o#o###o#####..............................####ooo#o#o#o#o#o######.####ooo#o#o#o#######.",
    "..........####ooo#o#o#o#o########.#####oo##############..............................#####o#o#o###o#####o###.###o#o#o###o########.",
    "..........#####ooo#oo##ooo#o#o###.###o#o#o#o#o#o#o#####..............................####o#ooo#o#o#o#o#oo###.####ooo#o###o#o#####.",
    "..........####o#o#o#o#o#o########.#####o###############..............................#####ooo#o###o#####o###.#####o##############.",
    "..........#####ooo#o###o#o###o###.#####o#o#o#o###o#####..............................####o#o#o#o#o#o#o######.####ooo#o###o#######.",
    "..........####o#o#o#o#o#o########.#####oo##############..............................#####ooo#o###o#########.#####o#o###o########.",
    "...........####ooo#oo##ooo#o#####.#####o#o#o#o#o#o#####...............................###o#ooo#o#o#o#o#o####.####ooo#o###o#o#####.",
    "...........###o#o#o#o#o#o########.#####o###############...............................####ooo#o###o#########.#####o##############.",
    "...........####ooo#o###o#o#######.#####o#o###o###o####................................###o#o#o#o#o#o#o######.####ooo#o#o#o######..",
    "...........###o#o#o#o#o#o########.######o###o#########................................####ooo#o###o#########.######oo###o#######..",
    "...........####ooo#oo##ooo#o#####.#####ooo###o#o#o####................................###o#ooo#o#o#o#o#o####.####o#o#o#o#o#o####..",
    "...........###o#o#o#o#o#o########.######o#############................................####ooo#o###o#########.######o############..",
    "...........####ooo#o###o#o#######..####ooo#o#o###o####................................###o#o#o#o#o#o#o######..###o#o#o#o#o######..",
    "...........###o#o#o#o#o#o########..###################................................####ooo#o###o#########..##################..",
    "...........####ooo#oo##ooo#o#####..####ooo#o#o#o#o####................................###o#ooo#o#o#o#o#o####..###o#o#o#o#o#o####..",
    "...........###o#o#o#o#o#o########..###oooooooooo######................................####ooo#o###o#########..###ooooooooo######..",
    "...........####ooo#o###o#o#######..####o#o#o#o###o####................................###o#o#o###o#o#o######..###o#o#o#o#o######..",
    "...........#####o#o###o#o########..#####o###o#########................................####ooo#o#o#o#########..######o###o#######..",
    "...........####ooo#o#o#ooo#o#####..####o#o#o#o#o#o####................................#####ooo##oo#o#o#o####..###o#o#o#o#o#o####..",
    "...........#####o#o###o#o########..###################................................####ooo#o#o#o#########..##################..",
    "...........####ooo#o#o#o#o#######..##################.................................#####o#o###o#o#o######..#################...",
    "...........#####o#o###o#o########...################..................................####ooo#o#o#o#########...###############....",
    "...........####ooo#o#o#ooo#o####.....##############...................................#####ooo##oo#o#o#o###.....#############.....",
    "...........#####ooo###o#o#######......#######.........................................####o#o#o#o#o########......######...........",
    "...........####o#o#o#o#o#o######......................................................#####ooo###o#o#o#####.......................",
    "...........#####ooo###o#o#######......................................................####o#o#o#o#o########.......................",
    "...........####ooo#o#o#ooo#o####......................................................#####ooo##oo#o#o#o###.......................",
    "...........#####ooo###o#o#######......................................................####o#o#o#o#o########.......................",
    "............###o#o#o#o#o#o######.......................................................####ooo###o#o#o#####.......................",
    "............####ooo###o#o#######.......................................................###o#o#o#o#o########.......................",
    "............###ooo#o#o#ooo#o####.......................................................####ooo##oo#o#o#o###.......................",
    "............####ooo#o#o#o#######.......................................................###o#o#o#o#o########.......................",
    "............####################.......................................................####################.......................",
    "............####ooo#o#o#o#######.......................................................###o#o#o#o#o########.......................",
    "............###ooooooooooo#o####.......................................................###oooooooooooo#o###.......................",
    "............####o#o#o#o#o#######.......................................................###o#o#o#o#o########.......................",
    "............###o#o#o#o#o#o######.......................................................####o#o#o#o#o#o#####.......................",
    "............####o#o#o#o#o###o###.......................................................###o#o#o#o#o########.......................",
    "............###ooo#ooo#ooo#o####.......................................................####ooo#ooo#ooo#####.......................",
    "............###################........................................................###################........................",
    ".............#################..........................................................#################.........................",
    "..............###############............................................................###############..........................",
    "...............########...................................................................########................................"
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,pass=pulse(t,7,50,51,62);
    paint(table);
    if(t>=7&&t<51){
      for(let row=0;row<3;row++){
        const x=R(92*pass)+10-row*8,y=18+row*9;
        for(let j=0;j<22;j++){
          if(x+j>24-row*8&&x+j<111-row*8){
            dot(x+j,y,'o');
            if(j>6&&j<16)dot(x+j,y+1,'o');
          }
        }
      }
    }
    return canvas;
  };
})();
return table_mono;
},
function(){
const chair_mono = (() => {
  // 椅子　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chair = { x: -2, y: -1, rows: [
    "..........................................###.........................................................................",
    ".........................................#####........................................................................",
    "........................................#######.......................................................................",
    "......................................###########.....................................................................",
    "....................................######ooo#####....................................................................",
    "...................................######ooo#o#####...................................................................",
    ".................................#######ooooooo#####..................................................................",
    "................................#####o#ooooo#o#o#####.................................................................",
    "..............................######o#ooooooo#ooo#####................................................................",
    ".............................######ooooooo#o#o#o#o####................................................................",
    "...........................######oooooooooo#oo##oo####................................................................",
    ".........................######o#ooooo#o#o#o#####o####................................................................",
    "........................######ooooooo#ooo#ooo###o#####................................................................",
    "......................#######ooooooo#o#o#o#o#####o####................................................................",
    ".....................#####o#ooooooo#ooo#ooo#o###oo####................................................................",
    "...................######o#ooooo#o#o#o#o#########o####................................................................",
    ".................######oooooooooo#ooo#ooo##o####o#####................................................................",
    "................#######ooooooo#o#o#o#o#o##ooo##o#o####................................................................",
    "...............#####ooooooo#ooo#ooo#ooo#o##o####oo####................................................................",
    ".............######o#ooooo#o#o#o#o#o#o#o#######o#o####................................................................",
    "...........#######ooooooo#ooo#ooo#ooooooo#o####oo#####................................................................",
    "..........#####o#ooooo#o#o#o#o#o#ooooo#o#o#####o#o####................................................................",
    "........######o#ooooooo#ooo#ooo#ooo#ooo#o#####o#o####.................................................................",
    ".......######ooooooo#o#o#o#o#ooooo#o#o#######o#o####..................................................................",
    ".....######oooooooooo#ooo#ooooooo#ooo######oo#o####...................................................................",
    "....#####o#ooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o####....................................................................",
    "...#####ooooooo#ooo#ooo#ooo#ooo#oo######ooo#o#####....................................................................",
    "..#####ooooooo#o#o#o#o#ooo#o#o#o#######o#o########....................................................................",
    ".###o#ooooooo#ooo#ooo#ooo#ooo#o#####o#ooo#####o####...................................................................",
    ".####ooooo#o#o#o#o#o#ooo#o#o#######o#o#o#####o#####...................................................................",
    ".###ooooooo#ooo#ooo#ooo#ooo######oo#oo######o#o####...................................................................",
    ".####o#o#o#o#o#o#o#ooo#o#o#####o#o#o#####o#o#o#####...................................................................",
    ".###o#ooo#ooo#ooo#ooo#oo######ooo#######ooo#o#o####...................................................................",
    ".####o#o#o#o#o#o#o#o#o#######o#o#####o#o#o#o#o#####...................................................................",
    "####ooo#oo######ooo#o#####o#oo########o#ooo#o#o####...................................................................",
    "#####o#o#o##o##o#o#######o#o#########o#o#o#o#o#o###...................................................................",
    "####o#ooo##ooo##o######oo#o###########o#ooo#o#o####...................................................................",
    "#####o#o#o##o##o#####o#o#####o#########o#o#o#o#####...................................................................",
    "####ooo#oo##########ooo#####ooo#######o#ooo#o######...................................................................",
    "#####o#o#o#o#######o######oo#o#########o#o#o########..................................................................",
    ".###o#ooo#o#####o#o#####o#ooo#o#######o#oo#####oo###..................................................................",
    ".####o#o#o#####o#######o#ooo#o#########o#####o#o####..................................................................",
    ".#######ooo##oo#########ooo#ooo#######o#####o#o#o###..................................................................",
    ".########o#o###########o#ooo#o#o###########o#o#o####..................................................................",
    ".###o##################oo#ooo#oo########o#ooo#ooo###..................................................................",
    ".####o#o#######o#########ooo#o#o#######o#o#ooo#o###################################################################...",
    ".#####o#oo####o#o#######ooo#ooo#######o#o#ooo#o#o###################################################################..",
    ".####o#o#o#o#o#o#########ooo#o#####o#o#ooo#o#o#o#####################################################################.",
    ".#####o#ooo#o#o#o#######o#ooo#####ooo#ooo#ooo#ooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#ooo#o#o#########ooo#####o#o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".#####o#o#o#o#o#o#######oo####o#o#ooo#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "..###o#o#ooo#o#o#############o#o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "..####o#o#o#o#o#o##########oo#ooooooo#ooo#ooo#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########",
    "..###o#o#ooo#o#o###########o#ooo#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "..####o#o#o#o#o#o#######o#o#ooo#o#o#o#o#o#o#####o###oooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#####",
    "..###o#o#ooo#o#o#o#####o#o#ooo#o#o#o#o#o#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo######",
    "..####o#o#o#o#o#o#####ooooooo#ooo#ooo#o#####o########################################################oo#####ooo#o#####",
    "..#####o#ooo#o#####o#o#ooo#o#o#o#o#o#o#############o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o######o#########",
    "..####o#o#o#o#####o#o#ooo#o#o#o#o#o#############oooooooooooooo####oooooooooo###oooooooooooooooooooooo###o#ooo#o#o#####",
    "..#####o#ooo#####o#ooo#o#o#o#o#o#o###########o#o#o#o#o#o#o#o###o#o#########o#o###o#o#o#o#o#o#o#o#o#####o#ooo###o######",
    "..####o#o#o###ooo#ooo#ooo#ooo#ooo####oo##ooooooooooooooooooooo###oooooooooo####ooooooooooooooooooo####ooooo#o#o#o#####",
    "..#####o#o###o#o#ooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o######oo##############",
    "...###o#o###o#o#o#o#o#o#o#o#o#############################################################ooooo#####ooo#o#o#o#o#o#####",
    "...####o#o###o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo##o###o###o######",
    "...###o#o###o#ooo#ooo#ooo##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#ooo#o###o#o#o#o#####",
    "...####o#o###o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooo###################",
    "...###o#o###o#o#o#o#o#o#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#o#o###o#o#o#o#o#####",
    "...####o#o###o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo###o###o###o###o######",
    "...#####o###o#ooo#o#####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo#o#o###o#o#o#o#########",
    "...####o#o###o#o#o#########################################################################oo####################o####",
    "...#####o###o#o########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o###o#o#o#o#####o####.",
    "...####o#o###o########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo###o###o###o#######o#####.",
    "...#####o#########o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o###o#o#o#o#####o#o#o####.",
    "....###o#o#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o###o###.",
    "....####o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#####o#o#o#o####.",
    "....###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o####o##o###o#####.",
    "....####o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o###o#o#o#o#o#o####.",
    "....###o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################oo###o###o###.",
    "....##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#######o#o#o#o#o#o####.",
    ".....############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########oo##o###o#####.",
    "......############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#####.###o#o#o#o#o#o####.",
    ".......###..#####o#o#o#o###########################################################o############...#####oo###o#######.",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....###o#o#o#o#o#o####.",
    "............###########################################################################o######.....####oo##o#########.",
    "............##########################################################################o#####.......###o#ooo#o#o#o####.",
    "............################################################################################.......######o###o#######.",
    "............############################################################################o###.......###o#ooo#o###o####.",
    "............###o#######################################################################o####.......####o#o#o###o#####.",
    "............###oo#ooo#ooo#ooo###############ooo#o#o#######################ooooooo#oo##ooo###.......###o#ooo#o###o####.",
    "............###o#ooo#o#o###o####........################..............###o#o#o#o#o###o#o####.......######o###########.",
    "............####o#o#o#o###o#o###........################..............####o#ooo#o#o#o#o#####.......###o#ooo#o#o#o####.",
    "............###o#ooo#o#o#o#o####........###o############..............###o#o#o#o#o###o#o####.......####o#o#o###o####..",
    "............###oo#ooo#oo##ooo###........####o#o#o#o#####..............####ooooooo#o#o#oo####.......###o#ooo#o#o#o###..",
    "............###o#o#o#o#o#o#o####........#####o###o######..............###o#o#o#o#o###o#o####.......#################..",
    "............####o#ooo#o###o#o###........####o#o#o#o#####..............####o#o#o#o#o#o#o#####.......#################..",
    "............###o#o#o#o#o#o#o####........###o###o###o####..............###o#o#ooo#o###o#o####.......#################..",
    "............###oo#ooo#oo##ooo###........################..............####ooo#ooo#o#o#oo####.......###o#o#o#o#o#o###..",
    "............###o#o#o#o#o#o#o####.........##############...............###o#o#ooo#o###o#o####.......######o###o######..",
    "............####o#ooo#o###o#o###..........############................####o#o#o#o#o#o#o#####.......###o#o#o#o#o#o###..",
    "............###o#o#o#o#o#o#o####...........##########.................###o#o#ooo#o###o#o####.......####o###o###o####..",
    "............###oo#ooo#oo##ooo###......................................####ooo#ooo#o#o#oo####.......#################..",
    "............###o#o#o#o#o#o#o####......................................###o#o#ooo#o###o#o####........###############...",
    "............####o#ooo#o###o#o###......................................####o#o#o#o#o#o#o#####.........#############....",
    "............###o#o#o#o###o#o####......................................###o#o#ooo#o###o#o####..........###########.....",
    "............###oo#ooo#o#o#oo####......................................####ooo#ooo##oo#oo####..........................",
    "............###o#o#o#o###o#o####......................................###o#o#ooo#o#o#o#o###...........................",
    "............####o#ooo#o#o#o#####......................................####o#o#o#o###o#o####...........................",
    "............###o#o#o#o###o#o####......................................###o#o#ooo#o#o#o#o###...........................",
    "............###oo#ooo#o#o#oo####......................................####ooo#ooo##oo#oo###...........................",
    "............###o#o#o#o###o#o####......................................###o#o#ooo#o#o#o#o###...........................",
    "............####o#ooo#o#o#o#####......................................####o#o#o#o###o#o####...........................",
    "............###o################......................................###o#o#ooo#o#o#o#o###...........................",
    "............####################......................................#####################...........................",
    "............###o################......................................#####################...........................",
    "............####o#o#o#o#o#o#####......................................#####################...........................",
    "............###o#o#o#o#o#o#o####......................................###o#o#o#o#o#o#o#o###...........................",
    "............###oo#ooo#ooo#oo####......................................####ooo#ooo#ooo#oo###...........................",
    "............###o#o#o#o#o#o#o####......................................###o#o#o#o#o#o#o#o###...........................",
    "............####################......................................####o#o#o#o#o#o#o####...........................",
    ".............##################.......................................#####################...........................",
    "..............################.........................................###################............................",
    "...............##############...........................................#################.............................",
    ".........................................................................###############.............................."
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
    const t=frame%60,lift=pulse(t,8,23,28,43);
    rotate(chair,78,115,lift*.105);
    return canvas;
  };
})();
return chair_mono;
},
function(){
const bed_mono = (() => {
  // ベッド　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bed = { x: -1, y: 11, rows: [
    "..............................##############..................................................................................",
    ".............................################.................................................................................",
    "............................##################................................................................................",
    "............................####o#o#o#o#o#o###................................................................................",
    "............................###oooooooooooo###................................................................................",
    "............................####o#o#o#o#o#o###................................................................................",
    "............................###oooooooooooo###................................................................................",
    "............................##################................................................................................",
    ".............................################.................................................................................",
    "............................####ooo#o#o#o####.................................................................................",
    "..........................#######o#o#o#o#o###.................................................................................",
    ".........................#######ooo#o#o#o####.................................................................................",
    ".......................######o###o#o#o#o#o###.................................................................................",
    "......................######o###ooo#o#o#o####.................................................................................",
    ".....................######o#o###o#o#o#o#o###.................................................................................",
    "....................####o#o#o###ooo#o#o#o####.................................................................................",
    "..................#####o#ooo#o###o#o#o#o#o###.................................................................................",
    "...###################o#o#o#oo##ooo#o#o#o####.................................................................................",
    "..###################o#o#o#ooo###o#o#o#o#o###.................................................................................",
    ".###################o#o#o#oooo##ooo#o#o#o####.................................................................................",
    "####oooooooooooo###o#ooo#ooooo###o#o#o#o#o###.................................................................................",
    "####ooooooooooo#o###o#o#ooooo###ooo#o#o#o####.................................................................................",
    "###ooo#ooo#ooo#oo##o#o#ooooo#o###o#o#o#o#o#####...............................................................................",
    "####o#o#o#o#o#o#o###oooo##o#o###ooo#o#o#o########.............................................................................",
    "###oooooooooooooo##ooooo#ooo#o###o#o#o#############...........................................................................",
    "####o#o#o#o#o#o#o##oooo###o#o###oo##################..........................................................................",
    "###ooo#ooo#ooo#oo##ooo#o#o###o###########ooooooo#####.........................................................................",
    "####o#o#o#o#o#o####oo#o#####o######oooooooooooooo#####........................................................................",
    ".#################oo#ooo###o######ooooooooooooooooo###############################################################............",
    ".#################o#o#o###o#####ooooooooooooooooooo################################################################...........",
    ".####o#o#o#o#o#o###o#o###o####oooooooooooooooooooooo################################################################..........",
    ".###o#o#o#o#o#o###o###o######oooooooooooooooooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.........",
    ".####ooo#ooo#ooo##o##oo####oooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".###o#o#o#o#o#o#####o#####ooooooooooooooooooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".####ooo#o#o#o#o###o####ooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".###o#o#o#o#o#o###o####oooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.....",
    ".####ooo#ooo#ooo######ooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".###o#o#o#o#o#o#####ooooooooooooooooooooooooooo#ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####...",
    ".####ooo#o#o#o#o###oooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".###o#o#o#o#o#o###ooooooooooooo#o#ooooooooooo#o#ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o####.",
    ".####ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###ooooooooooo#o#ooooooooooo#o#o#oooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####",
    ".####ooo#o#o#o#o##oooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###ooooo#o#o#o#ooooooooooo#o#o#oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo####",
    ".####ooo#ooo#ooo##ooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###ooooo#ooooooooooooooo#o#o#o#oooo###oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    ".####ooo#o#o###o##oooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###ooooooooooooooooooo#o#o#o#o#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo####",
    ".####ooo#ooo##oo##oooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o###o###ooooooooooooooooo#o#o#o#o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooo#o#o#o#o##ooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o###o###ooooooooooooo#o#o#o#o#o#oooo###oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".####ooo#ooo#ooo##ooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#oooo###oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooo#o###o#o##ooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#oooo###oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".####ooo#oo##ooo##ooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###ooo#o#o#o#o#o#o#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooo#o###o#o##ooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o###ooooooooooooooooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".####ooo#oo##ooo##ooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o###o######oooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooo#o#o#o#o####################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o###o###o##############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".####ooo#ooo#ooo##oooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".###o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".####ooo#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.",
    ".###o#o#o#o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########.",
    ".####ooo#ooo##oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#####.",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.",
    ".####ooo#o#o###o#############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#####.",
    ".###o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o######.",
    ".####ooo#ooo##oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#####.",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################..",
    ".####ooo#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#####...",
    ".###o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o###o#######....",
    ".####ooo#ooo#o#o###########################################################################################o#o#o#o#o#####.....",
    ".###o#o#o#o#o###########################################################################################################......",
    ".####ooo#o#o#o#o#########################################################################################o#o#o#o#o#####.......",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o########.......",
    ".####ooo#ooo#ooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#o#o#o###o###.......",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.......",
    ".####ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o###.......",
    ".###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######o####.......",
    ".####ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#####o#o#o###.......",
    ".###o#o#o#o#o#o###############################################################################o#o#o#o##################.......",
    ".####ooo#o#o#o#o######################################################################################################........",
    ".###o#o#o#o#o#o######################################################################################################.........",
    ".####ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    ".###o#o#o#o#o#o##########################################################################################.....................",
    ".####o#o#o#o#o#o########################################################################################......................",
    ".###o#o#o#o#o#o########################################################################################.......................",
    ".####ooo#ooo#ooo######################################################################################........................",
    ".###o#o#o#o#o#o####...........................................................................................................",
    ".####o#o#o#o#o#o###...........................................................................................................",
    "..####o#o#o#o#o###............................................................................................................",
    "..################............................................................................................................",
    "...##############.............................................................................................................",
    ".....##########..............................................................................................................."
  ] };

  const quilt = { x: 26, y: 35, rows: [
    "...........................#############################################################..........",
    "..........................###############################################################.........",
    ".........................##################################################################.......",
    "........................###oooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".......................###ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "......................###ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####....",
    ".....................###ooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooo#o#o###....",
    "....................###ooooooooooooooooo###o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###...",
    "...................###ooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..",
    "..................###ooooo#oooooooooooo##o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o###o######..",
    "..................##oooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    ".................##ooooo#oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "................###ooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "...............###oooo#oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###.",
    "..............###ooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    ".............###oooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............###oooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####",
    "...........###oooo#o#ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o####",
    "...........##oooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###",
    "..........##oooo#o#ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    ".........##oooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###",
    "........###ooo#o#oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o####",
    ".......###oooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###",
    "......###ooo#o#oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o####",
    ".....###oooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###",
    "....###ooo#o#oooooooooooo##o#o#o#o#o#o#ooooooooo#o#o#o#o#ooooooooo#o#o#o#o#o#o###############o####",
    "....##oooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###",
    "...##ooo#o#ooooooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o####",
    "..##ooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###",
    ".##ooooo#ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o###################o####",
    "##ooooooooooooooooooo#####################################################o#o#o#o#o#o#o#o#o#o#o###",
    "###ooooooooooooooooo#######################################################o###o###o###o###o#o####",
    "###oooooooooooooooo#################################o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#ooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###################o####",
    "###ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#ooo#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o###o###o###o#o###.",
    "###ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###o#o#o#o#o#o#o#ooo#o#######o#ooo###o###o###o###o###o###o###oo##o###o###o#######################.",
    "###ooooooooooooooooo##o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o####..",
    "###ooooooooooooooooo##o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "###o#o#o#o#o#o#o#ooo#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###############o####....",
    "###ooooooooooooooooo##o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "###o#o#o#o#o#o#o#ooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o###o#o#o####......",
    "###ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "###o#o#o#o#o#o#o#ooo#####o###oo##o###o###o###o###o###o###o##oo###o###o###o#######o########........",
    "###ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "###o#o#o#o#o#o#o#ooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o######..........",
    "###ooooooooooooooooo##o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####............",
    "###o#o#o#o#o#o#o#ooo#####o###o#o#o###o###o###o###o###o###o###o###o###o###o###o#######.............",
    "###ooooooooooooooooo##o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####..............",
    "###ooooooooo#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "###ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "################################################################################..................",
    ".##############################################################################...................",
    "..############################################################################....................",
    "...##########################################################################....................."
  ] };

  const foot = { x: 86, y: 58, rows: [
    "...###############...",
    "..#################..",
    ".###################.",
    "####ooooooooooooo####",
    "###ooooooooooooooo###",
    "###ooooooooooooooo###",
    "###o#o#o#o#o#o#o#o###",
    "####ooo#ooo#ooo#oo###",
    "###o#o#o#o#o#o#o#o###",
    "###ooooooooooooooo###",
    "#####o#o#o#o#o#o#####",
    ".###################.",
    ".###################.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o###o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o###o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o###o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o###o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o###o#o###.",
    ".####ooo#o#o###o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o###o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o###o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o###o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o###o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    ".####ooo#o#o#o#o####.",
    ".###o#o#o#o#o#o#o###.",
    "..###o#o#o#o#o#o###..",
    "..#################..",
    "...###############...",
    ".....###########....."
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

  const { round:R, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,puff=pulse(t,9,21,23,38);
    paint(bed);
    paint(quilt,0,0,(x,y,c)=>dot(x+R(min(0,64-y)*.21*puff),y-R(4*puff),c));
    paint(foot);
    return canvas;
  };
})();
return bed_mono;
},
function(){
const bookshelf_mono = (() => {
  // 本棚　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const caseWood = { x: 5, y: 0, rows: [
    "..###########################################################################################################..",
    ".#############################################################################################################.",
    "###############################################################################################################",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooo############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooo#ooo#ooo#ooo#o###oo########o#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "####o#o#o#o#o#o#o#o#o###o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo###############################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###################################ooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###############################################################################################################",
    ".#############################################################################################################.",
    "..#####o#o#o#######################################################################################o#o#o#####..",
    "....###oo#o#o#####################################################################################ooo#o####....",
    "....###o#o#o#########################o#ooo#o#########################################o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o#####o###o###############o#o#############################################o###########ooo#o####....",
    "....###o#o#o#####o#o#o#o#############ooo#o#o#########################################ooo#o#o#o#####o#o#o###....",
    "....###oo#o#o###ooo#o################ooooo####o#o#o##################################oooooooo#####ooo#o####....",
    "....###o#o#o####oooooo#o#############ooooo#o##oooo###################################ooooooooo#####o#o#o###....",
    "....###oo###o###oooooo################o#o#####ooo#####################################o###########ooo######....",
    "....###o#o#o#####o#o#o#o###o#o#o#o###ooo#o#o##oooo###################################ooo#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o######oo###o#####o#o#####ooo#####################################o#o###o#####ooo######....",
    "....###o#o#o#####o#o#o#o###o#o#o#o###ooooo#o##oooo###################################ooo#o#o#o#####o#o#o###....",
    "....###oo###o####oo#######ooooooo#####o#o#####ooo#####################################o###########ooo######....",
    "....###o#o#o#####o#o#o#o##oooooooo###ooo#o#o##oooo###################################ooo#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o######oo###o#####o#o#####ooo#####################################o#o###o#####ooo######....",
    "....###o#o#o#####o#o#o#o###o#o#o#o###ooooo#o##oooo###################################ooo#o#o#o#####o#o#o###....",
    "....###oo###o####oo########o##########o#o#####ooo#####################################o###########ooo######....",
    "....###o#o#o#####o#o#o#o###o#o#o#o###ooo#o#o##oooo###################################ooo#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o######oo###o#####o#o#####ooo#####################################o#o###o#####ooo######....",
    "....###o#o#o#####o#o#o#o###o#o#o#o###ooooo#o##oooo###################################ooo#o#o#o#####o#o#o###....",
    "....###oo###o####oo########o##########o#o#####ooo#####################################o###########ooo######....",
    "....###o#o######oooooo#o##oooooooo###ooooo#o##oooo###################################ooooooooo#####o#o#####....",
    "....###oo#o#o###oooooo####ooooooo####ooooo####ooo####################################oooooooo#####ooo#o####....",
    "....###o#o#######o#o#o#o###o#o#o#o###o#ooo#o##oooo###################################o#o#o#o#o#####o#o#####....",
    "....###oo#o#o#####o###################o#o#####o#o#################################################ooo#o####....",
    "....###o#o#######o#o#o#o###o#o#o#o###o#o#o#o##ooooo##################################o#o#o#o#o#####o#o#####....",
    "....###oo#o#o#####################################################################################ooo#o####....",
    "....###o#o#########################################################################################o#o#####....",
    "....###oo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#o####....",
    "....###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####....",
    "....###oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o####....",
    "....###o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####....",
    "....###oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o####....",
    "....###o#o#########################################################################################o#o#####....",
    "....###oo#o#o#####################################################################################ooo#o####....",
    "....###o#o#########################################################################################o#o#####....",
    "....###oo#o#o#####################################################################################ooo#o####....",
    "....###o#o###############################o#o#o#o#o#o#####################o#o#o#o#o#################o#o#####....",
    "....###oo###o#############################o#o###o#########################o#o#o#o#################ooo######....",
    "....###o#o#o####oo#ooo#ooo###############ooo#o#o#o#o##ooooo##############ooo#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o#o##################ooooooooo####ooo################oooooooo#####o###########ooo######....",
    "....###o#o#o#####o#o#o#o#o###o#o#o#o#####ooooooooo#o##oooo###############ooooooooo###ooo#o#o#o#####o#o#o###....",
    "....###oo###o###oooooooo####ooo#o#########o#o###o#####ooo#######o#o#o#o###o#o#o#o####oooooooo#####ooo######....",
    "....###o#o#o####oooooooo#o##oo#ooo#o#####ooo#o#o#o#o##oooo#####ooo#o#o###ooo#o#o#o###ooooooooo#####o#o#o###....",
    "....###oo###o###ooo#o#o#####oooooo########o###########ooo#######o#o#######o###o#######o###########ooo######....",
    "....###o#o#o#####o#o#o#o#o##oooooo#o#####ooo#o#o#o#o##oooo#####ooooooo###ooo#o#o#o###ooo#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o#o#####ooo#o#########o#o###o#####ooo######oooooo#####o#o#o#o#####o###########ooo######....",
    "....###o#o#o####oo#ooo#o#o##oo#ooo#o#####ooo#o#o#o#o##oooo#####ooo#o#o###ooo#o#o#o###ooo#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o#o#####ooo#o#########o###########ooo#######o#o#######o###o#######o###########ooo######....",
    "....###o#o#o#####o#o#o#o#o###o#o#o#o#####ooo#o#o#o#o##oooo#####ooo#o#o###ooo#o#o#o###ooo#o#o#o#####o#o#o###....",
    "....###oo###o###ooo#o#o#####ooo#o#########o#o###o#####ooo#######o#o#o#####o#o#o#o#####o###########ooo######....",
    "....###o###o####oo#ooo#o#o##oo#ooo#o#####ooo#o#o#o#o##oooo#####ooo#o#o###ooo#o#o#o###ooo#o#o#o#####o###o###....",
    "....###oo#o#o###ooo#o#o#####ooo#o#########o###########ooo#######o#o#######o###o#######o###########ooo#o####....",
    "....###o###o#####o#o#o#o#o###o#o#o#o#####ooo#o#o#o#o##oooo#####ooo#o#o###ooo#o#o#o###ooo#o#o#o#####o###o###....",
    "....###oo#o#o###ooo#o#o#####ooo#o#########o#o###o#####ooo#######o#o#o#####o#o#o#o#####o###########ooo#o####....",
    "....###o###o####oooooooo#o##oooooo#o#####ooooooooo#o##oooo#####ooooooo###ooooooooo###ooooooooo#####o###o###....",
    "....###oo#o#o###oooooooo####oooooo#######ooooooooo####ooo######oooooo####oooooooo####oooooooo#####ooo#o####....",
    "....###o###o#####o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o##oooo#####o#o#o#o###o#o#o#o#o###o#o#o#o#o#####o###o###....",
    "....###oo#o#o###o#o#o#o#####o#o#o###########o###o#####o#o#######o#o#o#####o#o#o#o#################ooo#o####....",
    "....###o###o####oo#ooo#ooo##oo#ooo#o#####o#o#o#o#o#o##ooooo####o#o#o#o###o#o#o#o#o###o#o#o#o#o#####o###o###....",
    "....###oo#o#o#####################################################################################ooo#o####....",
    "....###o#o#o#######################################################################################o#o#o###....",
    "....###oo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo######....",
    "....###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###....",
    "....###oo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo######....",
    "....###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###....",
    "....###oo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo######....",
    "....###o#o#o#######################################################################################o#o#o###....",
    "....###oo###o#####################################################################################ooo######....",
    "....###o#o#o#######################################################################################o#o#o###....",
    "....###oo#o#o#######################################o#o#o#o#######################################ooo#o####....",
    "....###o#o##########################################oo#ooo#o#######################################o#o#####....",
    "....###oo#o#o#########################o###o###o#####ooo#o#########################################ooo#o####....",
    "....###o#o#######o#o#o#o###########ooo#o#o#o#o######oooooo#o###########ooo#o#o#o#o#################o#o#####....",
    "....###oo#o#o###oo##o#######o###o###o#o#o#o#o#######oooooo##############o###########o#o#o#o#o#o###ooo#o####....",
    "....###o#o#o####oooooo#o###o#o#o###ooooooooooo######oo#ooo#o##ooooo####ooooooooo#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o###oooooo#####o#######oooooooooo#######ooo#o#####ooo######ooooooooo#####oo###o#######ooo#o####....",
    "....###o#o#o#####o#o#o#o##oooooo###ooo#o#o#o#o#######o#o#o#o##oooo#####ooo#o#o#o#o##oooooooooo#####o#o#o###....",
    "....###oo#o#o###oo##o#####ooooo#####o#o#o#o#o#######ooo#o#####ooo#######o###########ooooooooo#####ooo#o####....",
    "....###o#o#o#####o#o#o#o###o#o#o###ooo#o#o#o#o######oo#ooo#o##oooo#####ooo#o#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o####o#########o########o#o###o#########ooo#o#####ooo#######o############oo###o#######ooo#o####....",
    "....###o#o#o#####o#o#o#o###o#o#o###ooo#o#o#o#o#######o#o#o#o##oooo#####ooo#o#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o###oo##o######oo#######o#o#o#o#o#######ooo#o#####ooo#######o###########ooo#o#o#o#####ooo#o####....",
    "....###o#o#o#####o#o#o#o###o#o#o###ooo#o#o#o#o######oo#ooo#o##oooo#####ooo#o#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o####o#########o########o#o###o#########ooo#o#####ooo#######o############oo###o#######ooo#o####....",
    "....###o#o#o#####o#o#o#o###o#o#o###ooo#o#o#o#o#######o#o#o#o##oooo#####ooo#o#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o###oo##o######oo#######o#o#o#o#o#######ooo#o#####ooo#######o###########ooo#o#o#o#####ooo#o####....",
    "....###o#o#o#####o#o#o#o###o#o#o###ooo#o#o#o#o######oo#ooo#o##oooo#####ooo#o#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o###oooooo####ooooo####oooooooooo#######oooooo####ooo######ooooooooo####ooooooooo#####ooo#o####....",
    "....###o#o#o####oooooo#o##oooooo###ooooooooooo######oooooo#o##oooo#####ooooooooo#o##oooooooooo#####o#o#o###....",
    "....###oo#o#o###o###o#######o#######o#o#o#o#o#######o#o#o#####o#o###################o#o#o#o#o#####ooo#o####....",
    "....###o#o#o#####o#o#o#o###o#o#o###o#o#o#o#o#o######oo#ooo#o##oooo#####o#o#o#o#o#o###o#o#o#o#o#####o#o#o###....",
    "....###oo#o#o#########################o###o###o#####o#o#o#o###o#o#o###################o###o###o###ooo#o####....",
    "....###o#o#o#######################################################################################o#o#o###....",
    "....###oo#o########################################################################################oo#o####....",
    "....###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###....",
    "....###oo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o####....",
    "....###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###....",
    "...#########################################################################################################...",
    "..###########################################################################################################..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#o#o#o#######################################################################################o#o#o#o###..",
    "..###########################################################################################################..",
    "...#########################################################################################################...",
    "....#######################################################################################################...."
  ] };

  const volume = { x: 58, y: 12, rows: [
    "..#############..",
    ".###############.",
    "###o#o#o#o#o#o###",
    "##ooo#o#o#o#o#o##",
    "###ooooooooo#####",
    "##ooooooooooo#o##",
    "##ooooooooooo####",
    "##ooo#o#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##ooooooooooo#o##",
    "###o#o#o#o#o#####",
    "##ooo#o#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##ooooo#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##ooooo#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##ooooo#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##ooo#o#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##ooooooooooo#o##",
    "##ooooooooooo####",
    "##o#o#o#o#o#o#o##",
    "###o#o#o#o#o#####",
    "##o#o#o#o#o#o#o##",
    ".###############.",
    "..#############.."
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
    const t=frame%64,read=pulse(t,9,23,29,46);
    paint(caseWood);
    rotate(volume,66,36,.33*read,0,R(3*read));
    return canvas;
  };
})();
return bookshelf_mono;
},
function(){
const sofa_mono = (() => {
  // ソファ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sofa = { x: 5, y: 13, rows: [
    "..............##################################################################################..............",
    "..........##########################################################################################..........",
    "........##############################################################################################........",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    "......#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o########......",
    ".....#########o#o#ooooooooooooooooooooooooooooo#o#o#####o###o#o#ooooooooooooooooooooooooooooooo#o########.....",
    "....#####o###o#ooooooooooooooooooooooooooooooooooo#o###o###o#o#ooooooooooooooooooooooooooooooooooo###o####....",
    "...#########o#o#ooooooooooooooooooooooooooooooo#o#o#o#####o#o#ooooooooooooooooooooooooooooooooo#o#o########...",
    "..#####o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####..",
    "..########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###..",
    ".####o#o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#o###o#####.",
    ".#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o########.",
    ".####o#o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo###o#o###.",
    ".###o#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o####.",
    "###o#o#o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o####",
    "##########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "###o#o#o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o####",
    "####o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####",
    "##########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "###o#o#o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o####",
    "####o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####",
    "##########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "###o#o#o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o####",
    "####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o#o####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo###o#o####",
    "####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o#o####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o####",
    "####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#o####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "##########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#########",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "####o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "##########o###########o#o#o#o#######################################o#o#o#o#########################o#########",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "####o#####o#o###o###o###o###o###o###o###o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o#####",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "##############################################################################################################",
    "###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    "###o#o#o###############################################################################################o#o####",
    "####o#########################################################################################################",
    "###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "..#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    "..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "....########################################################################################################..",
    ".....#######################################################################################################..",
    "......######o###o###########################################################################o###o##########...",
    "......#########o#o#o#######################################################################o#o#o###########...",
    "......#####################################################################################################...",
    "......#####################################################################################################...",
    ".......####################################################################################################...",
    ".......#####o#############..............................................................#####o#############...",
    ".......#####o#############..............................................................#####o#############...",
    ".......#####oo############..............................................................#####oo############...",
    ".......######o###########...............................................................######o###########....",
    ".......######oooooo######...............................................................######oooooo######....",
    "........#################................................................................#################....",
    "........#################................................................................#################....",
    "........#################................................................................#################....",
    ".........###############..................................................................###############.....",
    "..........#############....................................................................#############......",
    "...........###########......................................................................###########......."
  ] };

  const right = { x: 58, y: 58, rows: [
    "......#####################################......",
    "....#########################################....",
    "...###########################################...",
    "..####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    ".####o#ooooooooooooooooooooooooooooooooooo#o####.",
    ".###ooooooooooooooooooooooooooooooooooooooooo###.",
    "###o#ooooooooooooooooooooooooooooooooooooo#o#o###",
    "####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###",
    "###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####oooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o####",
    "###o#######################################o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..#######o###o###o###o###o###o###o###o###o#####..",
    "...###########################################...",
    "....#########################################....",
    "......#####################################......"
  ] };

  const left = { x: 13, y: 58, rows: [
    "......#####################################......",
    "....#########################################....",
    "...###########################################...",
    "..####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    ".###o#ooooooooooooooooooooooooooooooooooo#o#o###.",
    ".###ooooooooooooooooooooooooooooooooooooooooo###.",
    "####ooooooooooooooooooooooooooooooooooooo#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooo#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "####o#####################################o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###o###o###o######",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####o###o###o###o###o###o###o###o###o###o####..",
    "...###########################################...",
    "....#########################################....",
    "......#####################################......"
  ] };

  const arms = { x: -2, y: 43, rows: [
    "..............#...............................................................................................#..............",
    "..........#########.......................................................................................#########..........",
    "........#############...................................................................................#############........",
    ".......######o########.................................................................................######o########.......",
    "......###oooooooooo####...............................................................................###oooooooooo####......",
    ".....####o#ooooooo#o####.............................................................................####o#ooooooo#o####.....",
    "....####ooooooooooooo####...........................................................................####ooooooooooooo####....",
    "...####o#ooooooooooooo####.........................................................................####o#ooooooooooooo####...",
    "...##oooooooooooooooooo###.........................................................................##oooooooooooooooooo###...",
    "..###o#ooooo#o#o#o#o#o#o###.......................................................................###o#ooooo#o#o#o#o#o#o###..",
    "..###oooooo#ooo#ooo#ooo####.......................................................................###oooooo#ooo#ooo#ooo####..",
    ".####ooooo#o#o#o#o#o#o#o####.....................................................................####ooooo#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooo###.....................................................................###ooooooooooooooooooooo###.",
    ".####ooooo#o#o#o#o#o#o#o####.....................................................................####ooooo#o#o#o#o#o#o#o####.",
    ".###ooooooo#ooo#ooo#ooo#o###.....................................................................###ooooooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o####.....................................................................####o#o#o#o#o#o#o#o#o#o####.",
    "###oooooooooooooooooooooo####...................................................................###oooooooooooooooooooooo####",
    ".####o#o#o#o#o#o#o#o#o#o####.....................................................................####o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#ooo#ooo#ooo#o#o#o###.....................................................................###o#o#ooo#ooo#ooo#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o####.....................................................................####o#o#o#o#o#o#o#o#o#o####.",
    ".###o#ooooooooooooooo#ooo###.....................................................................###o#ooooooooooooooo#ooo###.",
    ".####o#o#o#o#o#o#o#o###o####.....................................................................####o#o#o#o#o#o#o#o###o####.",
    "..####o#o#o#o#o#o#o###o####.......................................................................####o#o#o#o#o#o#o###o####..",
    "..###o#o#o#o#o#o#o#o#o#o###.......................................................................###o#o#o#o#o#o#o#o#o#o###..",
    "...###oo##ooo#ooo###o#o###.........................................................................###oo##ooo#ooo###o#o###...",
    "...####o#####o#o###o#o####.........................................................................####o#####o#o###o#o####...",
    "...#####o#o#######o#o#####.........................................................................#####o#o#######o#o#####...",
    "...######o#o#o#o#o#o######.........................................................................######o#o#o#o#o#o######...",
    "...###o###ooo#ooo#o###o###.........................................................................###o###ooo#ooo#o###o###...",
    "...##################o####.........................................................................##################o####...",
    "...###o#oo##########o#o###.........................................................................###o#oo##########o#o###...",
    "...####o#o#o#o#o#o###o####.........................................................................####o#o#o#o#o#o###o####...",
    "...###o#ooo#o#o#o#o#o#o###.........................................................................###o#ooo#o#o#o#o#o#o###...",
    "...######o###o###o###o####.........................................................................######o###o###o###o####...",
    "...###o#ooo#o#o#o#o#o#o###.........................................................................###o#ooo#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#o###o####.........................................................................####o#o#o#o#o#o###o####...",
    "...###o#ooo#o#o#o#o#o#o###.........................................................................###o#ooo#o#o#o#o#o#o###...",
    "...######o###o###o###o####.........................................................................######o###o###o###o####...",
    "...###o#ooo#o#o#o###o#o###.........................................................................###o#ooo#o#o#o###o#o###...",
    "...####o#o#o#o#o#o#o#o####.........................................................................####o#o#o#o#o#o#o#o####...",
    "...###o#ooo#o#o#o###o#o###.........................................................................###o#ooo#o#o#o###o#o###...",
    "...######o###o###o###o####.........................................................................######o###o###o###o####...",
    "...###o#ooo#o#o#o###o#o###.........................................................................###o#ooo#o#o#o###o#o###...",
    "...####o#o#o#o#o#o#o#o####.........................................................................####o#o#o#o#o#o#o#o####...",
    "...###o#o#o#o#o#o###o#o###.........................................................................###o#o#o#o#o#o###o#o###...",
    "...######o#o#o###o###o####.........................................................................######o#o#o###o###o####...",
    "....####o#o#o#o#o###o####...........................................................................####o#o#o#o#o###o####....",
    "....#####o#o#o#o#o#o#####...........................................................................#####o#o#o#o#o#o#####....",
    ".....#####o#o#o#o#######.............................................................................#####o#o#o#o#######.....",
    "......#######o###o#####...............................................................................#######o###o#####......",
    ".......###############.................................................................................###############.......",
    "........#############...................................................................................#############........",
    "..........#########.......................................................................................#########.........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,sink=pulse(t,7,14,20,29)-.35*pulse(t,24,29,30,36);
    paint(sofa);
    paint(right);
    stretch(left,38,82,1,1-.27*sink);
    paint(arms);
    return canvas;
  };
})();
return sofa_mono;
},
function(){
const desk_mono = (() => {
  // 机　12fps・66コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const desk = { x: -3, y: 7, rows: [
    ".................############################################################################################################...",
    "................##############################################################################################################..",
    "...............################################################################################################################.",
    "..............####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "...........###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    "..........####ooooooooooooooooooooooooooooooooooo######################oooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "........####oooooooooooooooooooooooooooooooooooo##########o###########oooooooooooooooooooooooooooooooooooooooooooooooooo###o####",
    "........###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#####",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############################oo###ooo####",
    "......####o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########",
    ".....####oooooooooooooooooooooooooooooooo#######ooooooooooooooooooooooooooooo#####ooooooooooooooooooooooooooooooooooo##o#o#o####",
    "....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#######",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o####",
    "...#####o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#o####..",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#####..",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####...",
    "####################################################################################################################o########...",
    "###################################################################################################################ooo#o#####...",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o########...",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#######...",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######...",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o####...",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#####...",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...",
    "#####o#o#o#o#################################################################################################o#o#######o#####...",
    "######o#o#o###################################################################################################o#########o####...",
    "#####o#ooo#o#################################################################################################o#o#####o#o#####...",
    "#############################################################################################################################...",
    "###################################################################################################################o#o#o#####...",
    ".###################################################################################################################o###o####...",
    "..###############################################################################################################o#o#o#o#####...",
    "...#########ooo#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####ooo#####################################o################...",
    ".........###oooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######################################o#o#o#o#o#####...",
    ".........###ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####################################o###o###o###o####...",
    ".........###oooooo#ooo###o#o#o#o#o#o###############o#o#o#o#o#o#o#####o#o#######################################o#o#o#o#o#####...",
    ".........###ooo#o#o#o#o###o###o#######o###o###o###o#######o###o#####ooo#####################################o#####o##########...",
    ".........###oooo#o#o#o###o#o#o###o#o#############o#o#o###o#o#o#o#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#######o#o#o#o#o###ooo#####################################o###o#o#o###o####...",
    ".........###oooooo#ooo###o#o#o#o#o#################o#o#o#o#o#o#o#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####ooo#####################################o#####o##########...",
    ".........###oooo#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####################################o###o#o#o###o####...",
    ".........###oooooo##oo#########################################o#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####ooo#####################################o#####o##########...",
    ".........###oooo#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####################################o###o#o#o###o####...",
    ".........###oooooo##oo###oooooooooooooooooooooooooooooooooooooooo####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o###o#o###o###o###o###o###o###o###o###o###o###o#####ooo#####################################o#####o##########...",
    ".........###oooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####################################o###o#o#o###o####...",
    ".........###oooooo#ooo###############################################o#o##oooooooooooooooooooooooooooooooo#####o#ooo#o#o#####...",
    ".........###ooo#o###o#o#############################################ooo##oooooooooooooooooooooooooooooooooo#o#####o##########...",
    ".........###oooo#o#o#o#####ooo#o#o#o#################################o#o#ooooooooooooooooooooooooooooooooo#####o#ooo#o#o#####...",
    ".........###ooo#o###o#o#####o###o######.........................####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o####...",
    ".........###oooooo#ooo#####ooo#o#o#o###.........................#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#ooo#o#o#####...",
    ".........###ooo#o###o#o#####o##########.........................####ooo###o#o#o#ooooo#o#######o#o#o#o#o#o#o#o#####o##########...",
    ".........###oooo#o#o#o#####ooo#o#o#o###.........................#####o#o#o#o#ooooo#o#o####o####o#o#o#ooooo#####o#ooo#o#o#####...",
    ".........###ooo#o###o#o#####o###o######.........................####ooo###o#o#o#o#o#o###o#ooo###o#ooooo#o#o#o###o#o#o###o####...",
    ".........###oooooo##oo#####ooo#o#o#o###.........................#####o#o#o#ooo#ooo#oo##ooooooo##oo#ooo#ooo#####o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o#####o##########.........................####ooo###o#o#o#o#o###ooooo#o#o###o#o#o#o#o#o#####o##########...",
    ".........###oooo#o###o#####ooo#o#o#o###.........................#####o#o#o#o#o#o#o#o###ooooooo###o#o#o#o#o#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o#####o###o######.........................####ooo###o#o#o#o#o#o###o#ooo###o#o#o#o#o#o#o###o#o#o###o####...",
    ".........###oooooo#o#o#####ooo#o#o#o###.........................#####o#o#o#ooo#ooo#ooo####o####ooo#ooo#ooo#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o#####o##########.........................####ooo###o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####o##########...",
    ".........###oooo#o#o#o#####ooo#o#o#o###.........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o#####o###o######.........................####ooo###################################o#o###o#o#o###o####...",
    ".........###oooooo#oo######ooo#o#o#o###.........................#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o#####o##########.........................####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o##########...",
    ".........###oooo#o#o#######ooo#o#o#o###.........................#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o#####o###o######.........................####ooo#####################################o###o#o#o###o####...",
    ".........###oooooo#oo######ooo#o#o#o###.........................#####o#o#######################################o#ooo#o#o#####...",
    ".........###ooo#o#o#o#o#####o##########.........................####ooo#####################################o#####o##########...",
    ".........###oooo#o#o#######ooo#o#o#o###.........................#####o#o##oooooooooooooooooooooooooooooooo#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o#####o###o######.........................####ooo##oooooooooooooooooooooooooooooooooo#o###o#o#o###o####...",
    ".........###oooooo#o#o#####o#o#o#o#o###.........................#####o#o#ooooooooooooooooooooooooooooooooo#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o################.........................####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##########...",
    ".........###oooo#o#o#o#####o#o#o#o#o###.........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o################.........................####ooo###o#o#o#ooooo#o#######o#o#o#o#o#o#o#o###o#o#o###o####...",
    ".........###oooooo#o#o################..........................#####o#o#o#ooooooo#ooo####o####ooo#ooooooo#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o##############...........................####ooo###o#o#o#o#o#o###o#o#o###o#ooooo#o#o#o#####o##########...",
    ".........###oooo#o#o#o####......................................#####o#o#o#o#o#o#o#o###ooooooo###o#o#o#o#o#####o#ooo#o#o#####...",
    ".........###ooo#o#o###o###......................................####ooo###o#o#o#o#o###ooooooo#o###o#o#o#o#o#o###o#o#o#######....",
    ".........###oooooo##oo####......................................#####o#o#o#ooo#ooo#oo##ooooooo##oo#ooo#ooo#####o#ooo#o#####.....",
    ".........###ooo#o#o#o#o###......................................####ooo###o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#####o#######......",
    ".........###oooo#o###o####......................................#####o#o#o#o#o#o#o#o#o####o####o#o#o#o#o#o#####o#ooo#o####......",
    ".........###ooo#o#o#o#o###......................................####ooo###o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###o###o####.......",
    ".........###oo#ooo##oo####......................................#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#####.......",
    ".........#################......................................####ooo###################################o#o###########........",
    ".........#################......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####.........",
    ".........#################......................................####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####..........",
    ".........###oo#ooo#ooo####......................................#####o#o#######################################o#o####..........",
    ".........###o#o#o#o#o#o###......................................####ooo#####################################o########...........",
    ".........####o#o#o#o#o####......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####...........",
    ".........###o#ooooooooo###......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............",
    ".........###oo#ooo#ooo####......................................#####o#o###########################################.............",
    ".........###o#o#o#o#o#o###......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".........#################......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..........###############.......................................#################################################...............",
    "...........#############.........................................###############################################................",
    "..................................................................#############################################.................",
    "...................................................................###########################################.................."
  ] };

  const drawer = { x: 68, y: 39, rows: [
    "..##################################..",
    ".####################################.",
    "###oooooooooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#ooooo#o#######o#o#o#o#o#o#o##",
    "##o#ooooooo#ooo####o####ooo#ooooooo###",
    "###o#o#o#o#o#o###o#o#o###o#ooooo#o#o##",
    "##o#o#o#o#o#o###ooooooo###o#o#o#o#o###",
    "###o#o#o#o#o###ooooooo#o###o#o#o#o#o##",
    "##o#ooo#ooo#oo##ooooooo##oo#ooo#ooo###",
    "###o#o#o#o#o#o###o#o#o###o#o#o#o#o#o##",
    "##o#o#o#o#o#o#o####o####o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#######o#o#o#o#o#o#o##",
    "##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "###################################o##",
    "##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####################################.",
    "..##################################.."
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
    const t=frame%66,slide=pulse(t,9,24,34,53);
    const dx=-R(7*slide),dy=R(11*slide);
    paint(desk);
    for(let j=0;j<dy;j++){
      const d=R(j*dx/dy);
      for(let i=0;i<36;i++){
        const c=(i===1||i===34||i===2||i===33)?'o':'#';
        dot(69+i+d,41+j,c);
      }
      stroke(103+d,42+j,103+d,58+j,1);
      stroke(104+d,44+j,104+d,57+j,0,j%2?'#':'o');
    }
    paint(drawer,dx,dy);
    return canvas;
  };
})();
return desk_mono;
}
]);
