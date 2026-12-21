window.pixelBatch("1031-mono",[
function(){
const ambulance_mono = (() => {
  // 救急車　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cab = { x: 0, y: 24, rows: [
    "...................................................................###################...................................",
    ".................................................................#######################.................................",
    "................................................................#########################................................",
    ".............###############...................................#####o#o#o#o#o#o#o#o#o#####...............................",
    "...........###################.................................####o###o###o###o###o######...............................",
    "..........#####################...............................####o#ooooooooooooo#o#o#o####..............................",
    "..........###o###o###o###o#####...............................###o###o###o###o###o###o#####..............................",
    ".........###o#ooooooooo#o#o#o###..............................####o#o#o#o#o#o#o#o#o#o#o####..............................",
    ".........##########################################################o###o###o###o###o###o###..............................",
    "........##############################################################################o####..............................",
    "......#####################################################################################..............................",
    ".....######################################################################################..............................",
    "....########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########............................",
    "...######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...........................",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........................",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooo######.........................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo######........................",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooo#####........................",
    ".#####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo#####.......................",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#####......................",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo##################ooooo#####......................",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####################oooo######.....................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#o#o#o#o#o#o#o#o###oo########....................",
    ".####ooooooo####################ooooooo####################ooooooo#oo###ooo#ooo#ooo#ooo#o###o########....................",
    ".####oooooo######################ooooo######################oooooo#oo##o#o#o#o#o#o#o#o#o####oo########...................",
    ".####ooooo##oooooooooooooooooooo##ooo##oooooooooooooooooooo##ooooo#oo###ooooooooooooooo#o####o########...................",
    ".####ooooo##oooooooooooooooooooo##ooo##ooooooooooooooooooo###ooooo#oo##o#o#ooo#ooooooo#o#o###oo########..................",
    ".####ooooo##ooooooooooooooooooo###ooo##oooooooooooooooooooo##ooooo#oo###ooooooooooooooo#ooo###o########..................",
    ".####ooooo###o#o#ooooo#o#o#o#o#o##ooo##o#o#ooooo#o#o#o#o#o###ooooo#oo##o#o#o#o#ooooo#o#o#o####oo########.................",
    ".####ooooo##ooooooooooooooo#o#o###ooo##oooooooooooooooo#o#o##ooooo#oo###ooooooooooooo#o#o#o###oo###o####.................",
    ".####ooooo##oo#ooooooo#ooo#o#o#o##ooo##ooo#ooo#ooo#o#o#o#o###ooooo#oo##o#o#ooooooo#o#o#o#o#o###oo########................",
    ".####ooooo##ooooooooooo#ooo#ooo###ooo##oooooooooooo#ooo#ooo##ooooo#oo###ooooooooooo#ooo#ooo#o###o#########...............",
    ".####ooooo###o#ooo#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o#o#o#o#o###ooooo#oo##o#o#ooooo#o#o#o#o#o#o####oo########...............",
    ".####ooooo##ooooooooo#o#o#o#o#o###ooo##oooooooo#o#o#o#o#o#o##ooooo#oo###ooooooooo#o#o#o#o#o#o####oo########..............",
    ".####ooooo##oo#ooo#o#o#o#o#o#o#o##ooo##ooo#ooo#o#o#o#o#o#o###ooooo#oo##o#o#ooo#o#o#o#o#o#o#o#o###oo########..............",
    ".####ooooo########################ooo########################ooooo#oo###ooooooo#ooo#ooo#ooo#ooo###o#########.............",
    ".####ooooo########################ooo########################ooooo#oo##o#o#o#o#o#o#o#o#o#o#o#o####oo########.............",
    ".####ooooo########################ooo########################ooooo#oo###o#o#o#o#o#o#o#o#o#o#o#o####o#########............",
    ".####oooooo######################ooooo######################oooooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###oo#########...........",
    "#####ooooooo####################ooooooo####################ooooooo#oo###ooo#ooo#ooo#ooo#ooo#ooo#o###o###########.........",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###############################oo############.......",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#############################oooo#ooo#########.....",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo###########################ooooooooooo########....",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooo#######...",
    "#############################################################################################################oooo#####...",
    "#############################################################################################################ooooo#####..",
    "###########o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###########o#o#o#o#o#o###oooooo####..",
    "##########o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o################..",
    "#####o#o###o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#################..",
    "######oo##o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o##ooooooooo######.",
    "#####o#o#################ooooooo######################################################ooooooo############ooooooooo######.",
    "#####ooo##############ooo#######ooo################################################ooo#######ooo#########ooooooooo######.",
    "#####o#o##ooooo#####ooooooooooooooooo#####oooooooooooooooooooooooo#ooooooooo#####ooooooooooooooooo#######ooooooooo######.",
    "######oo##oooo#####ooooooooooooooooooo#####ooooooooooooooooooooooo#oooooooo#####ooooooooooooooooooo######ooooooooo######.",
    "#####o#o###ooo####oooo#ooo#ooo#ooo#oooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooooo#####ooooooooo######.",
    "##########ooo####ooooooooooooooooooooooo####oooooooooooooooooooooo#ooooooo####ooooooooooooooooooooooo###################.",
    "###########o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#o#o#o#o#o#o#o#o#o#oo##############o####.",
    "##########oo####ooooooooooooooooooooooooo####ooooooooooooooooooooo#oooooo####ooooooooooooooooooooooooo####oooooooooo#####",
    "###########o####oo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooooo#####",
    "##########o#####ooooooooooooooooooooooooo#####oooooooooooooooooooo#ooooo#####ooooooooooooooooooooooooo#####ooooooooo#####",
    "####oo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#ooo#####",
    "###############o#########################o##################################o#########################o#################.",
    "###############o#########################o##################################o#########################o#################.",
    "######ooooo####ooooooooooooooooooooooooooo####oooooooooooooooooooooooooo####ooooooooooooooooooooooooooo####oooooooo####..",
    "#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o####...",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###...",
    "######################################################################################################################...",
    ".####################################################################################################################....",
    ".###################################################################################################################.....",
    "..###############################################################################################################........",
    "....###########################################################################################################.........."
  ] };

  const wheel = { x: -15, y: -15, rows: [
    "...............#...............",
    "..........###########..........",
    "........###############........",
    ".......#####o#o#o#o#####.......",
    "......###ooo#######o#####......",
    ".....###o#################.....",
    "....###oo##################....",
    "...###o#####################...",
    "..###oo######ooo#oo##########..",
    "..##o#####o#ooooooo#o########..",
    ".###o####ooooooooooooo########.",
    ".#########ooooooooooo#########.",
    ".########oooooooooooooo#######.",
    ".#######o#ooooooooooo#o#######.",
    ".#######ooooooooooooooo#######.",
    "########o#ooooooooooo#o########",
    ".########oooooooooooooo#######.",
    ".#######o#ooooooooooo#o#######.",
    ".#######ooooooooooooooo#######.",
    ".#########o#ooooooo#o#########.",
    ".########ooo#ooo#ooo#o########.",
    "..########o#o#o#o#o#o########..",
    "..##########ooooooo##########..",
    "...#########################...",
    "....#######################....",
    ".....#####################.....",
    "......###################......",
    ".......#################.......",
    "........###############........",
    "..........###########..........",
    "...............#..............."
  ] };

  const front = { x: 66, y: 28, rows: [
    ".o#o#o#o#o#o#o#o#o#o#.",
    "oooooooooooooooooooooo",
    "#ooooooooooooooooooo#o",
    "oooooooooooooooooooooo",
    "#ooooooooooooooooooo#o",
    "oooooooooooooooooooooo",
    "#ooo#ooo#ooo#ooo#ooo#o",
    ".oooooooooooooooooooo."
  ] };

  const back = { x: 13, y: 30, rows: [
    ".#ooo#ooo#ooo#o.",
    "oooooooooooooooo",
    "o#ooooooooooo#o#",
    "oooooooooooooooo",
    "o#ooooooooooo#oo",
    "oooooooooooooooo",
    "o#o#o#o#o#o#o#o#",
    ".oooooooooooooo."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 14, 1, 1);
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
    const t=frame%36;
    paint(cab);
    for(const x of [28,89]){
      paint(wheel,x,87);
      for(let i=0;i<3;i++){
        const a=t*PI/9+i*PI*2/3;
        disk(x+R(4*cos(a)),87+R(4*sin(a)),1);
      }
    }
    if(t%12<4)paint(front);
    else if(t%12>=6&&t%12<10)paint(back);
    return canvas;
  };
})();
return ambulance_mono;
},
function(){
const fireengine_mono = (() => {
  // 消防車　12fps・32コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const truck = { x: 1, y: 18, rows: [
    "..##############################################################################.........................................",
    ".################################################################################........................................",
    "##################################################################################.......................................",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................................",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......................................",
    "##################################################################################......#################................",
    ".################################################################################.....#####################..............",
    "..#####ooo########ooo########ooo########ooo########ooo########ooo########ooo####.....#######################.............",
    "....###ooo###..###ooo###..###ooo###..###ooo###..###ooo###..###ooo###..###ooo###......####o#o#o#o#o#o#o#o####.............",
    "....###ooo###..###ooo###..###ooo###..###ooo###..###ooo###..###ooo###..###ooo###.....#########################............",
    "....###ooo###.####ooo###..###ooo###..###ooo###..###ooo###..###ooo###..###ooo###.....###ooooooooooooo#o#o#o###............",
    "....###ooo########ooo###..###ooo###..###ooo###..###ooo###..###ooo####.###ooo###.....####o###o###o###o###o####............",
    "..#####ooo########ooo########ooo########ooo########ooo########ooo########ooo####....###o#o#o#o#o#o#o#o#o#o###............",
    ".################################################################################...#########################............",
    "##################################################################################..###o#o#o#o#o#o#o#o#o#o###............",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o###o###o###o###o####............",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####################################............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################...........",
    "###############################################################################################################..........",
    ".#########################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "..#############o#o#o###########################################o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "...#############o#o###########################################o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "..#############o#o#o###########################################o#o#######o#o#ooooooooooooooooooooooooooooo#o#o#####......",
    ".#########################################################################o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....",
    ".########################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#o#######################o#o#######o#o#####...",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o##o#o#o#######################o#########o#o####...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###ooo#ooo#ooo#ooo#oo##o###o#o#o###o######..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o#o#o##oooooooooooooooooo#####o#o#o#o###o#####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###o#ooo#ooooooo#ooo###o###o#o#o###o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o##o##o#o#o##oooooooooooooooooo#####ooo#ooo###o######.",
    ".#####o#o###############################o#o###########################o###o#o###ooo#ooooooo#ooo#o###o###o#o#o#####o#####.",
    ".####o#o###############################o#o############################o##o#o#o##oooooooooooooooo#o#####o#o#o#o###o#o####.",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###########################o###o#o###o#ooooooo#ooo#o#o###o###o#o#o#o###o#####.",
    ".####o#o###o########################o##o#o##########ooooooo###########o##o#o#o##oooooooooooooo#ooo#####ooo#ooo#####o#####",
    ".#####o#o###ooooooooooooooooooooooooo###o#o#######o#o#o#o#o#o#########o###o#o###ooooooo#o#o#o#o#o###o###o#o#o#o###o######",
    ".####o#o###oooooooooooooooooooooooooo##o#o#######ooo#######o#o########o##o#o#o##oooooooo#ooo#ooo#o#####o#o#o#o#o###o#####",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######o#########o#########o###o#o###o#ooo#o#o#o#o#o#o###o###o#o#o#o##########",
    ".####o#o###oooooooooooooooooooooooooo##o#o######oo#oo########oo#######o##o#o#o##oooooo#ooo#ooo#ooo#####ooo#ooo#o###o#####",
    ".#####o#o###########################o###o#o#####o#oooo########o#######o###o#o###ooo#o#o#o#o#o#o#o###o###o#o#o#o##########",
    ".####o#o###oooooooooooooooooooooooooo##o#o#######o#ooooo#####oo#######o##o#o#o##oooo#ooo#ooo#ooo#o#####o#o#o#o#o###o#####",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o###oooooo####o#######o###o#o###o#o#o#o#o#o#o#o#o###o###o#o#o#o#o########",
    ".####o#o###oooooooooooooooooooooooooo##o#o######oo####ooooo##oo#######o##o#o#o#########################ooo#ooo#oo########",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#######oooo##o#######o###o#o#######################o####################",
    ".####o#o###o########################o##o#o#######o#######oo##oo#######o##o#o#o#######################o#############o#####",
    ".#####o#o###ooooooooooooooooooooooooo###o#o#######o#########o#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    ".####o#o###oooooooooooooooooooooooooo##o#o#######ooo#######ooo########o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".##oooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######o#o#o#o#o#o#########o###ooooooooooooooooooooooooooooooooooooooooo######",
    ".##ooooo###oooooooooooooooooooooooooo##o#o###########ooo#oo###########o##o#ooooooooooooooooooooooooooooooooooooooo#o#####",
    ".##oooo#o###########################o###o#o###########################o###ooooooooooooooooooooooooooooooooooooooooo######",
    ".##ooooo###oooooooooooooooooooooooooo##o#o############################o##o#ooooooooooooooooooooooooooooooooooooooo#o#####",
    ".##oooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###########################o###ooooooooooooooooooooooooooooooooooooooooo######",
    ".##ooooo###oooooooooooooooooooooooooo##o#o############################o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".##oooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#############o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".##ooooo###o########################o##o#o#####ooo####ooo####ooo######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####",
    ".##oooo#o###ooooooooooooooooooooooooo###o#o###ooooo###o#o###ooooo#####o###o#o#o#########o#o#o#o#o#o#o#o##################",
    ".####o#o###oooooooooooooooooooooooooo##o#o#####ooo####oo#####ooo######o##o#o#o###########o#o#o#o#o#o#o###ooooooooo#######",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#############o###########o#o#o#########o#o#o#o#o#o#o#o##ooooooooo#######",
    ".####o#o###oooooooooooooooooooooooooo##o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#######",
    ".#####o#o###############################o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooo#######",
    ".####o#o###############################o#o#o#######################o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#######",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#########################################################################################################################",
    "#########################################################################################################################",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    "#######################################################################################################################..",
    "#######################################################################################################################..",
    ".#####################################################################################################################..."
  ] };

  const tyre = { x: -15, y: -15, rows: [
    "...............#...............",
    "..........###########..........",
    "........####oo#########........",
    ".......###o#############.......",
    "......#o#o###############......",
    ".....#o###################.....",
    "....#oo####################....",
    "...#########################...",
    "..#############o#############..",
    "..##o#######o###o############..",
    ".##o#######o#o#o#o#o##########.",
    ".#########o###o###o###########.",
    ".#o######o#o#o###o#o#o########.",
    ".#o#########o#######o#########.",
    ".#o######o#o#######o#o########.",
    "##o#######o###########o########",
    ".#o######o#o#######o#o########.",
    ".#o#########o#######o#########.",
    ".#o######o#o#o###o#o#o########.",
    ".#########o###o###o###########.",
    ".##########o#o#o#o#o##########.",
    "..##########o###o############..",
    "..#############o#############..",
    "...#########################...",
    "....#######################....",
    ".....#####################.....",
    "......###################......",
    ".......#################.......",
    "........###############........",
    "..........###########..........",
    "...............#..............."
  ] };

  const beacon = { x: 89, y: 27, rows: [
    "..ooooooooooooo..",
    ".#o#o#o#o#o#o#o#.",
    "ooooooooooooooooo",
    "o#ooooooooooooooo",
    "ooooooooooooooooo",
    "o#ooooooooooooo#o",
    "ooooooooooooooooo",
    ".#ooo#ooo#ooo#oo.",
    "..ooooooooooooo.."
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%32, angle=t*PI/8, f=t%16;
    paint(truck);
    for(const x of [27,89]){
      paint(tyre,x,88);
      const u=R(5*cos(angle)), v=R(5*sin(angle));
      disk(x+u,88+v,2,'o');
      disk(x-u,88-v,1,'o');
    }
    if(f<4||(f>=6&&f<=8)){
      paint(beacon);
      glint(96,30,f<4?6:3);
    }
    return canvas;
  };
})();
return fireengine_mono;
},
function(){
const patrolcar_mono = (() => {
  // パトカー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sedan = { x: 1, y: 25, rows: [
    ".............................................#########################...................................................",
    "...........................................#############################.................................................",
    "..........................................###############################................................................",
    ".........................................#################################...............................................",
    ".........................................#################################...............................................",
    "........................................###################################..............................................",
    "........................................###################################..............................................",
    "........................................###################################..............................................",
    ".....................................######################################..............................................",
    "...................................########################################..............................................",
    ".................................###########################################.............................................",
    "................................#############oooooooooooooooooooo#############...........................................",
    "...............................########ooooooooooooooooooooooooooooooo##########.........................................",
    "..............................#####oooooooooooooooooooooooooooooooooooooo########........................................",
    ".............................#####oooo#################oooo##############oo#######.......................................",
    "............................#####oooo###################oo################oo########.....................................",
    "...........................#####oooo###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####ooo#######....................................",
    "..........................#####oooo###o#o#o#o#o#o#o#o#######o#o#o#o#o#ooo###ooo#######...................................",
    ".........................#####oooo###o#ooooooooo#o#o#o#####ooo#ooo#ooooooo###oooo#######.................................",
    "........................#####oooo###o#o#o#ooo#o#o#o#o#######o#o#o#o#ooooo#o####ooo#######................................",
    ".......................#####ooooo##o#ooooooooo#o#o#o#o#####o#o#o#o#ooooo#o#o####oooo#######..............................",
    "......................#####ooooo##o#o#o#ooo#o#o#o#o#o#######o#o#o#ooooo#o#o#o####oooo#######.............................",
    ".....................#####ooooo##o#ooooooooo#o#o#o#o#o#####ooo#ooooooo#ooo#ooo####oooo#######............................",
    "..................#######ooooo####o#o#ooo#o#o#o#o#o#o#######o#o#ooooo#o#o#o#o#o####ooooo#########........................",
    "...........#############ooooo####ooooooooo#o#o#o#o#o#o##o##o#o#ooooo#o#o#o#o#o#o#####oooo#############...................",
    ".......################ooooo####o#o#ooo#o#o#o#o#o#o#o###o###o#o#ooo#o#o#o#o#o#o#o#o###ooooo#################.............",
    ".....#################oooooo###ooooooooo#o#o#o#o#o#o#o##o##ooo#ooo#ooo#ooo#ooo#ooo#o###ooooo####################.........",
    "....#################oooooo###o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#####################.......",
    "...###########oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooo################......",
    "...####oooooooooooooooooo###############################o#################################ooooooooooooooo###########.....",
    "..#####ooooooooooooooooooo#############################ooo###############################ooooooooooooooooooooo#######....",
    ".###############ooooooooooo###########################o#ooo#############################oooooooooooooooooooooooo######...",
    ".################oooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "######o#o#o#o#o##ooooooooooooooooooooooo#######oooooooo#oooooo########ooooooooooooooooooooooooooooo####################..",
    "#####ooooooooo###oooooooooooooooooooooo#########ooooooo#ooooo##########ooooooooooooooooooooooooooo#####################..",
    "######o#o#o#o#o##ooooooooooooooooooooooo#######oooooooo#oooooo########ooooooooooooooooooooooooooo##oooooooooooooo#######.",
    "#####o#o#o#o#o###oooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooo###oooooooooooooo######.",
    "######o#o#o#o#o##oooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooo####ooooooooooooo######.",
    "#####o#o#o#o#o###oooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo######.",
    "######o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooo#######",
    "#################oooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo#######",
    "################o#ooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooooo##ooooooooooo#######",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooo###oooooooooo#######",
    "####ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o############oo#############o####",
    "################oo###################oo##########################################oo###################oo###########oo####",
    "###############oo#####################oo########################################oo#####################oo##########oo####",
    "##############oo#######################oo######################################oo#######################oo#########oo####",
    "##############o#########################oo#####################################o#########################oo########oo####",
    "#############o###########################o####################################o###########################o########oo####",
    "#####oooooooooooo########################oo##################################oo###########################oo#######oo####",
    "####oooooooooooooo########################o##################################o###########################oooooooooooo####",
    "#####oooooooooooo#########################o##################################o##########################o#ooo#o#o#o#o####",
    ".##########oo#############################oo################################oo###########################ooooooo#ooo####.",
    ".##########o###############################o################################o###############################o###########.",
    ".##########o###############################o################################o###############################o##########..",
    "..#########o###############################o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o#########...",
    "..#########o################################################################o#######################################.....",
    "...################################################################################################################......",
    "...###############################################################################################################.......",
    "....############################################################################################################.........",
    "....###########################################################################################################..........",
    ".....#########################################################################################################...........",
    ".......#####################################################################################################............."
  ] };

  const light = { x: 45, y: 29, rows: [
    ".o#ooooooooooooooooooooo#o#.",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "##o###o###o###o###o###o###o#",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    ".#o#o#o#o#o#o#o#o#o#o#o#o#o."
  ] };

  const wheels = { x: 13, y: 66, rows: [
    "...............#................................................................#...............",
    "..........###########......................................................###########..........",
    "........###############..................................................###############........",
    ".......######ooo#oo#####................................................#####ooo#ooo#####.......",
    "......####o#########o####..............................................###o#o#######o#####......",
    ".....###oo################............................................###oo################.....",
    "....####o##################..........................................###o###################....",
    "...###o########o############........................................###o#####################...",
    "..##########o#o#o#o##########......................................###########o#o#o###########..",
    "..########o#ooooooo#o########......................................########o#ooooooo#o########..",
    ".#############o#o#############....................................########o###o###o###o########.",
    ".########oo##########o########....................................########oo#########oo########.",
    ".#######o#o####o####o#o#######....................................########o#####o#####o########.",
    ".#######ooo##ooooo##ooo#######....................................#######ooo##ooooo##ooo#######.",
    ".#######o#o##ooooo##o#o#######....................................########o###ooooo###o########.",
    "#######o#o##ooooooo##ooo#######..................................########oo##ooooooo##oo########",
    ".#######o#o##ooooo##o#o#######....................................############ooooo############.",
    ".############ooooo############....................................############ooooo############.",
    ".#######o#o####o####o#o#######....................................##############o##############.",
    ".########ooo#######o#o########....................................########oo#########oo########.",
    ".#########o#o#o#o#o#o#########....................................########o#o#o###o#o#o########.",
    "..########oooo###oooo########......................................########oooo###oooo########..",
    "..##########o#o#o#o##########......................................###########o###o###########..",
    "...############o############........................................#########################...",
    "....#######################..........................................#######################....",
    ".....#####################............................................#####################.....",
    "......###################..............................................###################......",
    ".......#################................................................#################.......",
    "........###############..................................................###############........",
    "..........###########......................................................###########..........",
    "...............#................................................................#..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 18, 1, 1);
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48, bounce=R(1.5*sin(t*PI/12));
    paint(sedan,0,bounce);
    paint(light,0,bounce);
    const x=47+R(22*(1-abs(t%16-8)/8));
    disk(x,32+bounce,4,'o');
    glint(x,32+bounce,5);
    paint(wheels);
    return canvas;
  };
})();
return patrolcar_mono;
},
function(){
const motorcycle_mono = (() => {
  // オートバイ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wheel = { x: -21, y: -21, rows: [
    ".....................#.....................",
    "...............#############...............",
    ".............#################.............",
    "...........#######o#o#o#o#######...........",
    ".........#####oo#o#######ooo######.........",
    "........####o###############o#o####........",
    ".......####oo########o##############.......",
    "......####o#####ooooooooooo##########......",
    ".....####o####ooooooo#ooooooo#########.....",
    "....####o###ooooo#########ooooo########....",
    "....###o###oooo#############oooo#######....",
    "...###o###ooo#################ooo#######...",
    "...##oo##ooo###################ooo######...",
    "..#######oo#####################oo#######..",
    "..###o##ooo#####################ooo######..",
    ".#######oo#######################oo#######.",
    ".######ooo#######################ooo######.",
    ".######oo#########################oo######.",
    ".######oo#########################oo######.",
    ".######oo#########################oo######.",
    ".######oo#########################oo######.",
    "######oo###########################oo######",
    ".######oo#########################oo######.",
    ".######oo#########################oo######.",
    ".######oo#########################oo######.",
    ".######oo#########################oo######.",
    ".######ooo#######################ooo######.",
    ".#######oo#######################oo#######.",
    "..######ooo#####################ooo######..",
    "..#######oo#####################oo#######..",
    "...######ooo###################ooo######...",
    "...#######ooo#################ooo#######...",
    "....#######oooo#############oooo#######....",
    "....########ooooo#########ooooo########....",
    ".....#########ooooooo#ooooooo#########.....",
    "......##########ooooooooooo##########......",
    ".......##############o##############.......",
    "........###########################........",
    ".........#########################.........",
    "...........#####################...........",
    ".............#################.............",
    "...............#############...............",
    ".....................#....................."
  ] };

  const fork = { x: 70, y: 31, rows: [
    "......#....................................",
    "...#######.................................",
    "..#########................................",
    ".###########...............................",
    ".###o#ooo####..............................",
    ".####o#o#o###..............................",
    "####ooo#oo####.............................",
    "###o#o#o#o####.............................",
    ".###o#ooo#o####............................",
    ".####ooo#o#o###............................",
    ".####oooooo#####...........................",
    "..###o#o#o#o####...........................",
    "...###ooo#ooo####..........................",
    "...####ooo#o#o###..........................",
    "...#####ooo#oo####.........................",
    "....#####o#o#o####.........................",
    ".....###o#ooo#o####........................",
    ".....####ooo#o#o###........................",
    "......###oooooo#####.......................",
    "......###o#o#o#o####.......................",
    "......####ooo#ooo####......................",
    ".......####ooo#o#o###......................",
    "........####ooo#oo####.....................",
    "........#####o#o#o####..##########.........",
    ".........###ooooo#o##################......",
    ".........####ooo#o#o###################....",
    "..........###ooooo######ooo#ooo#o########..",
    "..........#####o#####o#o#o#o#o#o#o#o######.",
    "...........#######ooooooooooooooooooooo###.",
    "...........######o#o#o#o#########o#o#o#o###",
    "..........######ooo#o###############ooo###.",
    ".........######o#o########################.",
    ".........###ooooo#####o####......########..",
    "........###o#o#####o#o#o###.........###....",
    ".......#####oo###oooooo#####...............",
    ".......####o#######o#o#o#####..............",
    "......###ooo######ooo#ooo####..............",
    ".....####o#o#######ooo#o#o###..............",
    ".....###ooo###..####ooo#ooo###.............",
    "....###o#o####..#####o#o#o####.............",
    "....###ooo###....###ooooo#o####............",
    "....#########....####ooo#o#o####...........",
    ".....#######......###oo#ooo#o###...........",
    ".....#######......#####o#o#o####...........",
    "......#####........###ooo#oo#####..........",
    "........#..........####oo#########.........",
    "....................########o#####.........",
    "....................#######o#o####.........",
    ".....................#####ooooo####........",
    ".....................####o#o#o#o###........",
    "......................####ooooo###.........",
    "......................#####o#o####.........",
    ".......................#####o#####.........",
    "........................#########..........",
    ".........................#######...........",
    "............................#.............."
  ] };

  const bike = { x: 3, y: 16, rows: [
    ".......................................................##########..............................",
    ".....................................................##############............................",
    "....................................................################...........................",
    "...................................................####o#ooo#ooo#####..........................",
    "...................................................###o#o#o#o#o#o#####.........................",
    "..................................................###o#ooo#ooooooo######.......................",
    "...................................................###o#o#o#o#o#o#o######......................",
    "...................................................####o#ooo#ooo#ooo#o####.....................",
    "....................................................############o#o#o#o####....................",
    ".....................................................############o#ooo#o####...................",
    ".......................................................#############o#o#o####..................",
    "...............................................................######ooo#o###..................",
    ".................................................................#####o#o#o###.................",
    "..................................................................#####ooo####......#..........",
    "...................................................................###o#o#o###...#######.......",
    "..........................................................#######..###oo#ooo##############.....",
    ".......................................................#################o#o#########o######....",
    ".....................................................##################ooo#o######oooooo####...",
    "....................................................####################o#o#########oooooo###..",
    "...................................................######o#o#o#o#o#####o#ooo###o###ooooooo###..",
    "...########################.......................####o#o#o#o#o#o#o#o###o#o###o#####ooooooo###.",
    "..##########################.....................####o#o#o#ooooooooo#o#####o##o####oooooooo###.",
    ".############################...................####o#o#o#ooooooooo#o#o#######o###o#ooooooo###.",
    "##############################.................####o#o#ooooooooooooooooo######o###oooooooooo##.",
    "###############################...............####o#o#ooooooo#o#o#o#o#o#o#####o###o#ooooooo####",
    ".#######oo#ooo#ooo#ooo#o#########################o#o#ooooooooooooooooooooo####o###ooooooooo###.",
    ".#######o#o#o#o#o#o#o#o#o#######################o#o#ooooo#o#o#o#o#o#o#o#o#o#######o#ooooooo###.",
    ".########ooo#ooo#ooo#ooo#o#######################o#ooooooooooooooooo#o#o#o#######oooooooooo###.",
    "..######################o#o#####################o#o#ooo#o#o#o#o#o#o#o#o#o#o#######o#ooooooo###.",
    "..######################oo#oo##################o#ooooooo#o#o#o#o#o#o#o#o#o#o####oooooooooo###..",
    "..########################o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####..",
    "..#########################o#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo####...",
    "...#########################o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######....",
    "...############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....",
    "...#############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.......",
    "....###o#o#o#o###################################o#o#o#######o#o#o#o#o#o#o#o#o####..#..........",
    "....####o###o###o##o##############################o#o#o#o#o###############o######..............",
    "....#####o#o#o#o#o#o#o#oo##########################o#o#o#o#o####################...............",
    ".....#####o###o###o###o###o#oooo##o###o###o###o#################################...............",
    ".....####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o##################oooooooo#######................",
    "......##########o###o###o###o###ooo#o###o###o###########o#o#o#o#o#o#o#o#######.................",
    ".......##########o#o#o#o#o#o#o#o#o#ooo#o#o#o###ooo#ooo#oo##########ooo#o######.................",
    "........##############o###o###o###o##oo###o###o#####################o#o######..................",
    "...........################o#o#o#o#o#o#ooo#########################oooo######..................",
    "...............#################o###o###oo####o###########o#o#o#o#o#o#o#####...................",
    "...................################o#o#o#o###o#ooo#ooo#oo##########ooo#####....................",
    ".......................###############o#######o#####################o######....................",
    "............................#########o#o#o###o#####################ooo####.....................",
    ".............................####o##o###o###o#o###########o#o#o#o#o#o#####.....................",
    "..............................#######o#o#o##oo#ooo#oo##############ooo###......................",
    "...............................#######o#####o#o#####################o####......................",
    "................................###o###o###ooo########oo#ooo#######oo####......................",
    ".................................#######o###o#o#######o#o#o#o#####o#o####......................",
    ".................................##########ooo#oo###oo#######o#####oo###.......................",
    "..................................########o#o#o#o###o####o####o###o#####.......................",
    "...................................#########ooooo##o###ooooo##oo##oo####.......................",
    "....................................##########o#o###o##ooooo##o###o####........................",
    ".............................##################o###o##ooooooo##oo##o###........................",
    "...................#############################o###o##ooooo##o###o####........................",
    "................##########################ooo###o##o###ooooo##oo######.........................",
    "...............#################o###o###oooooo######o####o####o######..........................",
    "..............#####o#o#o#o#o#o#ooooooooo####o#######oo#######o########.........................",
    "..............####o#o#o#ooooooooo#o#o#o#o#############o#o#o#o##########........................",
    "..............###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o######oo#ooo############.......................",
    ".............###o###o###o###o###o###o###o###o###o######################........................",
    "..............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.........................",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.................................",
    "..............#####o#o#o#o#o#################################..................................",
    "...............###########################################.....................................",
    "................################################...............................................",
    "...................##########.................................................................."
  ] };

  const pipe = { x: 5, y: 62, rows: [
    ".....##..............................................................",
    "....######...........................................................",
    "...##########........................................................",
    "..##############.....................................................",
    "..####o############..................................................",
    "..###o#ooo############.........................................#.....",
    ".#####o#o#ooo############....................................#####...",
    ".####o#o#ooooooo############................................#######..",
    ".#####o#o#ooooooooo############............................#########.",
    ".###oo#ooo#ooooooooooo############........................####ooo###.",
    ".###o###o#o#o#ooooooooooo############.....................####o#o####",
    "#####o#o###o#o#o#ooooooooooo############.................####ooo#o###",
    "####o#o#o#####o#o#o#ooooooooooo###########...............###o#o#o###.",
    "####oo#ooo#oo###oo#ooo#ooooooooooo#########.............###oooooo###.",
    "####o#o#o#o#o#o#####o#o#o#ooooooooooo#######............####o#o####..",
    ".######o#o#o#o#o#o###o#o#o#o#ooooooooo#o#####..........###oo#ooo###..",
    "..########o#o#o#o#o#o###o#o#o#o#ooooooo#o####..........###o#o#o###...",
    "...############ooo#ooo#o###ooo#ooo#ooo#oo################oooooo###...",
    ".....#############o#o#o#o#####o#o#o#o#o###################o#o####....",
    ".........############o#o#o#o###o#o#o#o#o#################ooo#o###....",
    "............############o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###.....",
    "...............############ooo#ooo#ooo###oooooooooooooooooooo###.....",
    "...................#############o#o#o#####o#o#o#o#o#o#o#o#o####......",
    "......................#############o#o###ooo#ooo#ooo#ooo#oo####......",
    "..........................##############o#o#o#o#o#o#o#o#o#####.......",
    ".............................################################........",
    "................................############################.........",
    "....................................##.###################..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const dip=pulse(t,4,10,12,19)+.6*pulse(t,25,31,32,38);
    for(const x of [22,98]){
      paint(wheel,x,80);
      for(let i=0;i<5;i++){
        const a=t*PI/12+i*PI*.4;
        stroke(x,80,x+R(11*cos(a)),80+R(11*sin(a)),1,'o');
      }
      disk(x,80,4);
    }
    paint(fork);
    paint(bike,0,R(4*dip));
    paint(pipe,0,R(2*dip));
    return canvas;
  };
})();
return motorcycle_mono;
},
function(){
const bullettrain_mono = (() => {
  // 新幹線　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const wheel = { x: -10, y: -10, rows: [
    "..........#..........",
    "......#########......",
    ".....###########.....",
    "....#############....",
    "...######o#o######...",
    "..######o#o#o######..",
    ".######o#o#o#o######.",
    ".#####o#o#o#o#o#####.",
    ".####o#o#ooo#o#o####.",
    ".###o#o#ooooo#o#o###.",
    "#####o#ooooooo#o#####",
    ".###o#o#ooooo#o#o###.",
    ".####o#o#ooo#o#o####.",
    ".#####o#o#o#o#o#####.",
    ".######o#o#o#o######.",
    "..######o#o#o######..",
    "...######o#o######...",
    "....#############....",
    ".....###########.....",
    "......#########......",
    "..........#.........."
  ] };

  const train = { x: -1, y: 27, rows: [
    "..........########################################################..........................................................",
    "........#############################################################.......................................................",
    "......#################################################################.....................................................",
    "....#####################################################################...................................................",
    "...###########oooooooooooooooooooooooooooooooooooooooooooooooo#############.................................................",
    "...######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########................................................",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...............................................",
    "..####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo######..............................................",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####ooo#######............................................",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################...........................................",
    "#####ooooooooooooooooooooooooooooooooooooooo###############oooo###################..........................................",
    "#####oooooooooooooooooooooooooooooooooooooo##ooooooooooooo##ooo####################.........................................",
    "#####oooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#####################........................................",
    "####oooooooo###########oooooo###########ooo#ooo#########ooo#ooo######################.......................................",
    "####ooooooo#############oooo#############oo#oo###########oo#ooo#######################......................................",
    "####ooooooo#############oooo#############oo#oo###########oo#oooo#######################.....................................",
    "####ooooooo#############oooo#############oo#oo###########oo#oooo########################....................................",
    "####ooooooo#############oooo#############oo#oo###########oo#oooo#########################...................................",
    "####ooooooo#############oooo#############oo#oo###########oo#oooo###########################.................................",
    "####ooooooo#############oooo#############oo#oo###########oo#ooooo###########################................................",
    "####ooooooo#############oooo#############oo#oo###########oo#oooooo############################..............................",
    "####ooooooo#############oooo#############oo#oo###########oo#ooooooo###o##########################...........................",
    "####ooooooo#############oooo#############oo#oo###########oo#ooooooooo##o############################........................",
    "####ooooooo#############oooo#############oo#oo###########oo#ooooooooooo#o##############################.....................",
    "####ooooooo#############oooo#############oo#oo###########oo#ooooooooooooooo###############################..................",
    "####ooooooo#############oooo#############oo#oo###########oo#oooooooooooooo###################oo##############...............",
    "####oooooooo###########oooooo###########ooo#ooo#########ooo#oooooooooooooooo#o#o############oooooo##############............",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#oooooooooooooooooo##o#o#o######oooooooooo#############..........",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#oooooooooooooooooooooooo#ooooooooooooooooooo############........",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo###########......",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#########.....",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....",
    "####o####################################################################ooooooooooooooooooooooooooooo####ooooooooo######...",
    "####o#############################################################################ooooooooooooooooooo##########ooooo######..",
    "####o################################################################################oooooooooooooooo##ooooo######ooo#####..",
    "####o###################################################################################oooooooooooooo##ooooooooo##ooo#####.",
    "####o##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#ooooooooooooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooo##ooooooooo##ooo####.",
    "####o#######################################ooooooooooooooo################################ooooooooooooo#oooooooooo#ooo#####",
    "####o#######################################ooooooooooooooo#################################oooooooooooo##ooooooooo##oo#####",
    "####o#######################################oo############o###################################ooooooooooo##ooooooooo##o#####",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooo############o#####",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo##########ooo####",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooooo#####",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####.",
    "####oooooooooooooooooooooooooooooooooooooooo###############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####..",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "#####oo###################################################################################################o#ooooooo######...",
    ".####o####################################################################################################ooooooo#######....",
    ".#####o##################################################################################################oooooo########.....",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########......",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.......",
    "...################################################################################################################.........",
    "....#############################################################################################################...........",
    ".....#########################################################################################################..............",
    "......#####################################################################################################.................",
    "........############################################################################################........................"
  ] };

  const glass = { x: 12, y: 39, rows: [
    "........................................................o+o+.............",
    "........................................................+++o++...........",
    "........................................................o+o+o+o..........",
    "+o+o+o+o+........o+o+o+o+o.........o+o+o+o..............+o+o+o+o.........",
    "ooooooooo........oooooooo+.........oooooo+..............o+o+o+o+o........",
    "+o+o+o+o+........o+o+o+o++.........o+o+o++................+o+++o++.......",
    "o+ooo+o+o........+ooo+o+o+.........oo+o+o+.................+o+o+o+o......",
    "+o+o+o+o+........o+o+o+o+o.........o+o+o+o...................o+o+o+o+....",
    "ooo+o+o+o........oooo+o+o+.........oo+o+o+....................o+o+o+o+...",
    "+o+o+++o+........o+o+++o++.........o+++o++......................+++o+++..",
    "o+o+o+o+o........+o+o+o+o+.........+o+o+o+.......................+o+o+o+.",
    "+o+o+o+o+........o+o+o+o+o.........o+o+o+o........................+o+o+o+",
    "o+o+o+o+o........+o+o+o+o+.........+o+o+o+..............................."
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
    const t=frame%48;
    for(const x of [18,37,73,91]){
      paint(wheel,x,83);
      const a=t*PI/6;
      disk(x+R(5*cos(a)),83+R(5*sin(a)),1.0,'o');
    }
    paint(train);
    paint(glass,0,0,(x,y,c)=>{
      const d=x+R(y/2)-R(109-4.3*(t%24));
      dot(x,y,c==='+'&&d>=0&&d<6?'o':c);
    });
    return canvas;
  };
})();
return bullettrain_mono;
},
function(){
const jetliner_mono = (() => {
  // 旅客機　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const far = { x: 19, y: 17, rows: [
    "...##############...................................................",
    "..################..................................................",
    ".###################................................................",
    "####o###o###o#########..............................................",
    ".####o#ooo#ooo#o#######.............................................",
    "..####o#o#o#o#o#o#o######...........................................",
    "...####o#ooooooooooo#######.........................................",
    "....####o###ooo#o#o#o########.......................................",
    ".....####o#o#ooooo#ooo#o######......................................",
    "......####o#o#ooo#o#o#o#o#######....................................",
    ".......####o#o#ooooooooooo########..................................",
    "........####o###ooooo#o#o###o######.................................",
    ".........####o#o#o#ooo#ooo#o#o#######.........#.....................",
    "..........####o#o#o#ooo#o#o#o#o#######################..............",
    "...........####o#o#o#ooooooooooo#o#######################...........",
    "............####o###o##oo#o#o#o#o#############o############.........",
    ".............####o#o#o#ooooooo#ooo#####ooo#ooo#ooo#ooo######........",
    "..............####o#o#o#o#ooo#o#o#####o#o#o#o#o#o#o#o########.......",
    "...............####o#o#o#o#oooooo####ooo#ooo#ooo#ooo#########.......",
    "................####o###o###ooo#o###o#o#o#o#o#o#o#o#o########.......",
    ".................####o#o#o#o#ooo###ooo#ooo#ooo#ooo#o##########......",
    "..................####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o########.......",
    "...................####o#o#o#o#o#####ooo#ooo#ooo#ooo#########.......",
    "....................####o###o###o#####o#o#o#o#o#o#o#o########.......",
    ".....................####o#o#o#o#o#####ooo#ooo#ooo#ooo######........",
    "......................####o#o#o#o#o#o#########o############.........",
    ".......................####o#o#o#o#o#o######################........",
    "........................####o###o###o###o###o###o###o#########......",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "..........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "............................####o###o###o###o###o###o###o###o######.",
    ".............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..............................####o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "...............................####o#o#o#o#o#o#o#o#o#o#o##########..",
    "................................####o###o###o###o################...",
    ".................................####o#o#o#o#o################......",
    "..................................####o#o#o###############..........",
    "...................................###################..............",
    "....................................##############..................",
    ".....................................########.......................",
    "......................................###..........................."
  ] };

  const plane = { x: 0, y: 16, rows: [
    "....#######................................................................................................................",
    "..###############..........................................................................................................",
    ".##################........................................................................................................",
    ".###################.......................................................................................................",
    "#####################......................................................................................................",
    "#####ooooooooooo######.....................................................................................................",
    ".####o#o#o#o#o#oo######....................................................................................................",
    ".####oo#o#o#o#o#oo######...................................................................................................",
    ".######o#o#o#o#o#oo#####...................................................................................................",
    ".#####o#ooo#o#o#o#oo#####..................................................................................................",
    "..####oooooo#o#o#o#oo#####.................................................................................................",
    "..####o#ooo#o#o#o#o#oo#####................................................................................................",
    "..#####o#ooo#o#o#o#o#oo#####...............................................................................................",
    "...####oooooo#o#o#o#o#oo#####..............................................................................................",
    "...####o#ooo#o#o#o#o#ooo######.............................................................................................",
    "...#####o#ooo#o#o#o#o#ooo######............................................................................................",
    "...#####oooooo#o#o#o#o#ooo#####............................................................................................",
    "....####o#ooo#o#o#o#o#o#ooo#####...........................................................................................",
    "....####oo#ooo#o#o#o#o#o#ooo#####..........................................................................................",
    "....#####oooooo#o#o#o#o#o#ooo#####.........................................................................................",
    ".....####o#ooo#o#o#o#o#o#o#ooo#####........................................................................................",
    ".....####oo#ooo#o#o#o#o#o#o#ooo#####.......................................................................................",
    ".....#####oooooo#o#o#o#o#o#o#oo######......................................................................................",
    ".....#####o#ooo#o#o#o#o#o#o#o#oo######.....................................................................................",
    "......####oo#ooo#o#o#o#o#o#o#o#oo#####.....................................................................................",
    "......####ooooooo#o#o#o#o#o#o#o#oo#####....................................................................................",
    "......#####o#ooo#o#o#o#o#o#o#o#o#oo#################################################################.......................",
    ".......####oo#ooo#o#o#o#o#o#o#o#o#oo###################################################################....................",
    ".......####ooooooo#o#o#o#o#o#o#o#o#oo####################################################################..................",
    ".......#####o#ooo#o#ooooooo#o#o#o#o#oo#####################################################################................",
    ".......#####oo#ooooooooooooo#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo################..............",
    "........####ooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########............",
    "........####oo#ooooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...........",
    "........#####oo#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..........",
    ".........####ooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........",
    "....#########oo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########o######........",
    "..############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooo############o#####........",
    ".#############ooooooooooooooooo###oooooo###oooooo###oooooo###oooooo###oooooo###oooooo##########oo######ooooo##o######......",
    ".#############oooooooooooooooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo#oo##o#o###ooo##########o##o######.....",
    "####oooooooooooooooooooooooooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo#oo##oooo##ooo###########o#########....",
    "#####ooooooooooooooooooooooooo#####oooo#####oooo#####oooo#####oooo#####oooo#####oooo#####o#o###oooo##############o######...",
    ".####ooooooooooooooooooooooooo#####oooo#####oooo#####oooo#####oooo#####oooo#####oooo######ooo##oooo###############o######..",
    ".#####oooooooooooooooooooooooo#####oooo#####oooo#####oooo#####oooo#####oooo#####oooo#####o#o###ooooo##############oo#####..",
    "..#####oo#################oooo#####oooo#####oooo#####oooo#####oooo#####oooo#####oooo#####oooo##oooooo############oooo#####.",
    "..#########################oooo###oooooo###oooooo###oooooo###oooooo###oooooo###oooooo####o#o###ooooooooooo######oooooo####.",
    "...#######o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo##ooooooooooooooooooooooo#####",
    "....#####o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o###oooooooooooooooooooooooo####",
    ".....###o#o#o#ooo#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########oooooooooooooooooooooooo####",
    "....#####o#ooo#o#o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooooooooooooooooooooooo####",
    "...#####ooo#o#o#o#o#o###o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...####o#o#o#o#o#o#####o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "..####o#o#o#o#o#o#####ooooooooooo###############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..###o#o#o#o#o#o#####ooooo#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#oo#####.",
    ".#####o#o#o#o#o########oooooo#ooo#ooo#########################################################################ooooo######..",
    "#####o#o#o#o#o#############ooooooooo#o#o#o#o#o###############################################################o#ooo######...",
    "##############################oooooooooooooooooooooooooooooo##########################################oooooooooo#######....",
    ".################..################ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo########.....",
    "..##############......###################oooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooo###########......",
    "...############..........###########################################################################################.......",
    "............................######################################################################################.........",
    "................................###############################################################################............",
    "......................................######################################################################...............",
    ".............................................##########################################################...................."
  ] };

  const wing = { x: 6, y: 60, rows: [
    "..................................................######################...",
    ".................................................########################..",
    "................................................##########################.",
    "...............................................####oo#ooo#ooo#ooo#ooo#o####",
    ".............................................######ooooooooooooooo#o#o####.",
    "............................................#####oooooooooooooooooo#o####..",
    "..........................................#####o#ooooooooooooo#o#o######...",
    ".........................................#####ooooooooooooooo#ooo######....",
    "........................................#####ooooooooooooooo#o#o#####......",
    ".......................................#####ooooooooooooooo#ooo#####.......",
    ".....................................######ooooooooooooo#o#o#######........",
    "....................................######ooooooooooooooo#oo#####..........",
    "..................................#####o#ooooooooooo#o#o#o######...........",
    ".................................#####ooooooooooooo#ooo#o#####.............",
    "................................#####ooooooooooooo#o#o#######..............",
    "...............................####oooooooooooooo#ooo######................",
    ".............................######ooooooooooo#o#o#o######.................",
    "............................#####oooooooooo##oo#ooo#####...................",
    "..........................#####o#ooooooooo###o#o#######....................",
    ".........................#####oooooooooo##ooo#oo#####......................",
    "........................#####ooooooooo###o#o#o######.......................",
    ".......................#####ooooooooo###ooo#o#####.........................",
    ".....................######oooooooo##o#o#o#o#####..........................",
    "....................######ooooooo##oo#ooo######............................",
    "..................#####o#ooooooo###o#o#o######.............................",
    ".................#####oooooooo###oo#ooo######..............................",
    "................#####oooooooo##o#o#o#o#####................................",
    "...............#o##oooooooo###ooo#oo#####..................................",
    ".............##o#o#oooooo##o#o#o#o######...................................",
    "............##o#o#oooooo##o#ooo#o######....................................",
    "..........###o#o#ooooo###o#o#o#o#####......................................",
    ".........##oo#oooooo##ooo#ooo######........................................",
    "........###o#ooooo###o#o#o#o######.........................................",
    ".......#######ooooo#ooo#ooo######..........................................",
    ".....############o#o#o#o#o#####............................................",
    "....################o#oo######.............................................",
    "...##################o######...............................................",
    "..##################o######................................................",
    ".##################o######.................................................",
    "########################...................................................",
    ".#####################.....................................................",
    "..###################......................................................",
    "...#################......................................................."
  ] };

  const engine = { x: 42, y: 69, rows: [
    ".................############...............",
    "...........########################.........",
    "........##############################......",
    "......#################################.....",
    ".....#########o#ooo#ooo#ooo#oo####o#####....",
    "....#######o#o#o#o#o#o#o#o#o####ooo#o####...",
    "...####oo#oooooooooooooooooo###oo#########..",
    "..#####o#ooooooooooooooooooo##oo##########..",
    ".###ooo#ooooooooooooooooooo###oo##o########.",
    "###o#o#o#oooooooooooooooooo##oo############.",
    "###oo#ooo#ooooooooooooooooo##oo############.",
    "###o#o#o#o#o#o#o#o#o#o#o#o###oo##o#########.",
    "####ooo#ooo#ooo#ooo#ooo#ooo##oo############.",
    "###o#o#o#o#o#o#o#o#o#o#o#o##oo##############",
    "###oo#ooo#ooo#ooo#ooo#ooo#o##oo############.",
    "###o#o#o#o#o#o#o#o#o#o#o#o###oo############.",
    "####ooo#######o#ooo#ooo#ooo##oo############.",
    ".####o###################o###oo############.",
    "..####oo######################oo###########.",
    "...######o#o#o################oo##########..",
    "....#####oo#ooo#ooo#ooo#o######oo#########..",
    ".....######o#o#o#o#o#o#o#o#o####ooo#o####...",
    ".......################oo#ooo#####o#####....",
    "........################################....",
    ".........##############################.....",
    ".................#####################......",
    "..............................#######......."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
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
    const t=frame%48, flex=R(3.2*sin(t*PI/24));
    paint(far,9,-flex);
    paint(plane);
    stretch(wing,57,64,1,1+flex/34);
    paint(engine);
    if(t%24<5)glint(16,97+flex,4);
    return canvas;
  };
})();
return jetliner_mono;
},
function(){
const containership_mono = (() => {
  // コンテナ船　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const ship = { x: -1, y: 13, rows: [
    "........................#...................................................................................................",
    "......................#####.................................................................................................",
    ".....................#######................................................................................................",
    ".....................###o###................................................................................................",
    "....................###ooo###...............................................................................................",
    "....................###ooo###...............................................................................................",
    "....................###ooo###...............................................................................................",
    ".................######ooo######............................................................................................",
    "................#################...........................................................................................",
    "...............###################..........................................................................................",
    "................#################...........................................................................................",
    ".................######ooo######............................................................................................",
    ".........##############ooo###############...................................................................................",
    "........##################################..................................................................................",
    "........##################################..................................................................................",
    "........####ooooooooooooooooooooooooooo###..................................................................................",
    "........###ooo#ooo#ooo#ooo#ooo#ooo#ooo####..................................................................................",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o###..................................................................................",
    "........##################################..................................................................................",
    "........####################################................................................................................",
    "........#####################################...............................................................................",
    ".......#######################################..............................................................................",
    ".......###ooooooooooooooooooooooooooooooooo#########################################........................................",
    ".......###ooo++++++#++++++#++++++#++++++#############################################.......................................",
    ".......###oooo+o+o+#+o+o+o#o+o+o+#+o+o+o#############################################.......................................",
    ".......###o#o+o+o+o#++o+++#+++o++#o+++o+###oooooooooooooooooo###ooooooooooooooooo####.......................................",
    ".......###oooo+o+o+#+ooo+o#o+o+o+#+ooo+o###o#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o###.......................................",
    ".......###ooo+o++++#++++++#+o++++#++++++####o#o#o#o#o#o#o#o#o###o##oo##oo##oo##oo####.......................................",
    ".......###oooo+o+o+#+o+o+o#o+o+o+#+o+o+o###oo#ooo#ooo#ooo#ooo####o#o#o#o#o#o#o#o#o###.......................................",
    ".......###o#o+o+++o#++o+++#+++o++#o+++o+####o#o#o#o#o#o#o#o#o######o###o###o###o#####.......................................",
    ".......###oooo+o+o+#+o+o+o#o+o+o+#+o+o+o###o##oo##oo##oo##oo#####o#o#o#o#o#o#o#o#o###.......................................",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o###o##oo##oo##oo##oo####.......................................",
    ".....######################################oo#ooo#ooo#ooo#ooo####o#o#o#o#o#o#o#o#o###.......................................",
    ".....#######################################o#o#o#o#o#o#o#o#o######o###o###o###o#####...................#........#..........",
    ".....###ooooooooooooooooooooooooooooooooo##o##oo##oo##oo##oo#####o#o#o#o#o#o#o#o#o###.................#####....#####........",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o###o###o###o###o####................#######..#######.......",
    ".....######################################ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o###................#######..###o###.......",
    ".....###################################################################################################o#######o#o###......",
    "......#########oooooooooooooooooooooooo##########################################################################o####......",
    "............###oooooooooooooooooooooooo#########################################################################o#o###......",
    "............###oooooooooooooooooooooooo####ooooooooooooooooo####oooooooooooooooooo###oooooooooooooooo#################......",
    "............###oo####ooo####ooo####oooo#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#############......",
    "............###oo####ooo####ooo####oooo####o##oo##oo##oo##oo####oo#ooo#ooo#ooo#ooo###o##oo##oo##oo##o##o#o#############.....",
    "............###oo####ooo####ooo####oooo#####o#o#o#o#o#o#o#o#o###o##oo##oo##oo##oo#####o#o#o#o#o#o#o#o###o#######o#######....",
    "............###oo####ooo####ooo####oooo####o##oo##oo##oo##oo####oo#ooo#ooo#ooo#ooo###o####################################..",
    "............###oooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o###o##oo##oo##oo##oo##########################################.",
    "............###oooooooooooooooooooooooo####o##oo##oo##oo##oo####oo#ooo#ooo#ooo#ooo#########################################.",
    "............###oooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o###o##oo##oo##oo##oo###########################################",
    "....###########oooooooooooooooooooooooo####o##oo##oo##oo##oo####oo#ooo#ooo#ooo#ooo##########################################",
    "..##########################################################################################################################",
    ".##########################################################################################ooooooooooooooooooooooooo#######.",
    ".#########################################################################################o################################.",
    "#########################################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "#######################################################################################oo##################################.",
    "######################################################################################oo#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###################################..",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o##########..",
    ".########################################################################################################################...",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo###o#o#o#########...",
    ".#######################################################################################################################....",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o##########....",
    ".######################################################################################################################.....",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    ".######################ooooo#########ooooo#########ooooo#########ooooo################################################......",
    "..#########o#o#o#o#o#ooooooooo#o#o#ooooooooo#o#o#ooooooooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    "..#####################ooooo#########ooooo#########ooooo#########ooooo###############################################.......",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.......",
    "..##################################################################################################################........",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################################################.........",
    "...################################################################################################################.........",
    "...###############################################################################################################..........",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#########...........",
    "....########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######............",
    "....#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######.............",
    "....##########ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............",
    ".....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "......###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######...............",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    ".......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    ".......###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "........###########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..................",
    "........############o###########################################################################o#o#######..................",
    ".........########################################################################################o#######...................",
    ".........#######################################################################################o#o######...................",
    "..........############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######....................",
    "...........#############################################################################################....................",
    "............###########################################################################################.....................",
    ".............##########################################################################################.....................",
    "..............########################################################################################......................",
    "...............#######################################################################################......................",
    ".................####################################################################################.......................",
    "...................################################################################################........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 20, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60, a=t*PI/30;
    const heave=R(1.6*sin(a)), pitch=R(1-cos(a));
    paint(ship,0,0,(x,y,c)=>{
      const dy=heave-(x>=86&&pitch>=1?2:0)-(x>=101&&pitch===2?2:0);
      dot(x,y+dy,t>=12&&t<43&&c==='+'?'o':c);
    });
    return canvas;
  };
})();
return containership_mono;
},
function(){
const rowboat_mono = (() => {
  // 手こぎボート　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const boat = { x: -1, y: 22, rows: [
    "....................................................................................................................###....",
    "..............................................................................................................###########..",
    ".......................................................................................................###################.",
    "...........................................................................................###############################.",
    "...............................................................############################################################",
    ".........................................#######################################################################oo###o#####",
    ".................................###########################################################################o#o#o#####o####",
    "...........................##########################################################################ooooooooooo######oo###",
    "......................########################################################################o#o#o#o#o#o#o#o#o#######o####",
    "...................##############################o###################################oooooooooooooooooooooo##########oo###.",
    "................########################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#####.",
    ".............#####################################ooooooooooooooooooooooooooooooooooooooooooooo####################oo#####.",
    "...........#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o######..",
    ".........################oooooooooooooooooooooooooooooooooooooooooooooo############################o#o###########ooo#####..",
    ".......#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################################o###o#o######..",
    "......#########ooooooooooooooooooo#####################################oooooooooo##o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#######..",
    "....##########o#o#o#o#o#o#########################o###o###o###o######oooooo#ooo#o#####o###o###o###########ooooo#########...",
    "...########ooooooooo##############oooo###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooooo###o###########o#o####ooooooo###oo####...",
    "..########o#o#o###########ooooo#o#o#o#################################ooooo#o#o#o#o#####################o#o#o#####o#####...",
    ".######oooooo########o####oooooooo#oooo##o############################ooooooooooooo####o#o#o#o#o#o###oooooooo###oo######...",
    ".#####o#o#o#######o###o###o#ooo#ooo#ooo#######o###o###o###o###o###o#####ooo#o#o#ooo#######o###o#####ooo#ooo#####o#o####....",
    "#######ooo#####o#o#o#o#o###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooo##o#o#ooo####oooooooo###ooo#o#####....",
    "############################ooooo#o#o#o#################################ooooo#o#o#o#o###oooo####ooo#o#o#o###o#o#o######....",
    "######o####o#o#o#####o#o###ooooooooo#oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooo########ooooooooo####ooooo#o####.....",
    "#####oo###########o###o#####ooooooo#ooo#o#####o###o###o###o###o###o#oo###oooooo#ooo#ooo#####ooo#ooo#oo####o#o#o#o#####.....",
    "####oooooo#####o#o#o#o#o#o##oooooooooooooo###o#o#o#o#o#o#ooooooooooooo###ooooooo#oooo####ooooooooooo####oooooooo#####......",
    "######o#o#o###################ooo#o#o#o#o######ooooooooooo################o#ooo#o#######ooo#o#o#o#####o#o#o#o#o#o####......",
    "#####ooooooo###o#o#o#o#o#o###ooooooooo#ooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o##ooooo######ooooooooooo####oooooooo#o#o#####......",
    "######o#ooooo#####o###o#ooo##oooooo#ooo#ooo###o###o###o###o###o###o###o###########ooooo#ooo#oo####o#o#o#o#o#o#o#####.......",
    "#######oooooooo##ooooooo#o####ooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooooooooo####oooooooooooo#oo#####.......",
    "########o#o#o#oo##############o#ooo#o#o#o#o#################################ooooo#o#o#o#o#####o#o#o#o#o#o#o#o#######.......",
    "#####o###ooooooooo#####o#o#o##oooooooooooooo###o#o#o#o#o#o#o#o#o########oooooooooooooooo####oooooooooooooo#o#######........",
    "######o###o#ooo#ooooo#####o#####ooooooo#ooo#o#####o###o###o#########ooooooo#ooo#ooo#o#######o#o#o#o#o#o#ooo########........",
    "#####ooo####oooooooooooo#######oooooooooooooo####o#o###########ooooooooooooooooooo######oooooooooooooooooooo######.........",
    "######o#o#####o#o#o#o#oooooo#############################oooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#ooooooo#######.........",
    "#####o#o#o####ooooooooooooooooooooooo#########ooooooooooooooooooooooooooooooo#####ooooooooooooooooooooooo########..........",
    "######o#o#o#####ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#o#o#ooooooooo##########..........",
    ".####ooo#ooo#o#####oooooooooooooooooooooooooooooooooooooooooooooooooo########ooooooooooooooooooooooo######oo####...........",
    ".#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#ooooooooooo#o#######o#####...........",
    ".####o#o#ooooo#o#o#######ooooooooooooooooooooooooooooooooooo#########ooooooooooooooooooooooooooooo#####o#o#####............",
    ".#####o#ooooooo#o#o#o###########ooo#ooo#ooo#ooo#ooo###############o#o#o#o#o#o#ooooooooooooo#o#o#######o#o######............",
    ".#####oo#ooooooooooo#ooo#####################################oooooooooooooooooooooooooooooooo########ooo######.............",
    ".#####o#o#ooooooooooo#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#######o#o#o#o#####.............",
    "..#####o####oooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooo########o#o#o#o#####..............",
    "..####o#o#####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#########o#o#o#o#o#####...............",
    "..#####o#o#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########ooo#ooo#oo#####...............",
    "..######o#o#######o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###########o#o#o#o#o########................",
    "..#####o#o#o#######ooooooooooooooooooooooooooooo#############ooooooooooooooo###########ooo#o#o#o#o########.................",
    "...#####o#o#o#o#######o#o#o#o#o#o#o#o#o#ooooooo###o#######o###o#o#o#o#o#o###########o#o#o#o#o#o#o#########.................",
    "...######ooo#oooo#########oooooooooooooooooooooo#############oooooo##############ooooooo#ooo#ooo#########..................",
    "...#####o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#########...................",
    "....#####o#o#ooooooooo#####################oooooo########################ooooooooooo#o#o#o#o###########....................",
    "....######o#o#o#o#o#o#o#o###########################################ooooo#o#o#o#o#o#o#o#o#o#####o######....................",
    ".....####ooo##ooooooooooooooooo##############################ooooooooooooooooooo#ooo#ooo#######o######.....................",
    ".....#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#######o######......................",
    "......#####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########o######.......................",
    "......######o#######o#o#o#o#o#o#ooooooooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o######........................",
    ".......####o#oo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#########oo#######.........................",
    ".......#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o########..........................",
    "........#####o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooo#o#o#########o#o#o########...........................",
    "........######o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#######.............................",
    ".........######o#ooooo#########ooooooooooooooooooooooooooooooooo#oo###########oo#ooo#o#######..............................",
    "..........######o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#########...............................",
    "...........######o#o#oooooo###############ooooooooooo##################o#o#o#o#o#o########.................................",
    "............######o#o#o#o#o#o#######################################o#o#o#o#o#o##########..................................",
    ".............######o#ooo#ooo#ooooo############################oo#ooo#ooo#ooo#o#########....................................",
    "..............########o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o##########......................................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........................................",
    "................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..........................................",
    "..................###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############............................................",
    "....................############o#o#o#o#o#o#o#o#o#o#o#o#o#o##################..............................................",
    "......................###################o#o#o############################.................................................",
    "........................###############################################....................................................",
    "..........................#########################################........................................................",
    ".............................#################################.............................................................",
    "..................................#####################...................................................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const roll=sin((frame%54)*PI/27);
    paint(boat,0,0,(x,y,c)=>dot(x,y+R(5*roll*(x-60)/57),c));
    return canvas;
  };
})();
return rowboat_mono;
},
function(){
const mobilecrane_mono = (() => {
  // クレーン車　12fps・66コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const crane = { x: 3, y: 6, rows: [
    "..................................................................................................###...............",
    ".................................................................................................#########..........",
    "................................................................................................#############.......",
    "............................................................................................##################......",
    "...........................................................................................#######o#o#o########.....",
    "..........................................................................................######ooooooo#oooo####....",
    ".........................................................................................#######o#o#########o###....",
    ".......................................................................................########ooo#####o####o####...",
    "......................................................................................########o#o###o#o#o#o######...",
    ".....................................................................................#######ooooo##o#######o#####...",
    "...................................................................................#########o#o#o######o##########..",
    "..................................................................................#########ooo#oo##o##ooo##o######..",
    ".................................................................................#######o#o#o#o###o##ooooo##o#####..",
    "...............................................................................######oo###ooooooo##o##ooo##o##o####.",
    "..............................................................................######o#oo####o#o#o######o######o####.",
    ".............................................................................######oooooo###oo#oo##o#######o###o###.",
    "...........................................................................#####o#ooooo#oo####o#o###o#o#o#o###o#####",
    ".........................................................................######o#oooooooooo###ooooo####o####oooo####",
    "........................................................................######o#ooooo#o#o#o#o###o#o#########o######.",
    "........................................................................###o###ooooooooooo#ooo###o#ooo##oo#o######..",
    "......................................................................####o#o###ooo#ooo#o#o#o#o###o#o#o#o########...",
    ".....................................................................######o#o##oooooooo#ooo#ooo###oooo#########....",
    "....................................................................####o###o#o###o#o#o#o#o###o#o############.......",
    "...................................................................####oo####o####oooo#ooo#####oo##########.........",
    ".................................................................#####o#oo####o#####o#o#o#####o##########...........",
    "................................................................#####oooooo####o###o#ooo#####oo####.##..............",
    "..............................................................######o#ooooo###o#o###o#o#####o#####..................",
    ".............................................................######oooooooooo##o#o###o#####o#####...................",
    "............................................................######ooooooooo#o###o#o#######o#####....................",
    "...........................................................####o#ooooooooooo#o###o#o##########......................",
    ".........................................................#####o#ooooo#o#o#o#o#o###o#o########.......................",
    "........................................................#####o#ooooooooooo#ooo#o###o#o#####.........................",
    "......................................................######ooooooo#ooo#o#o#o#o#####o#####..........................",
    ".....................................................#####oooooooooooooo#ooo#o###########...........................",
    "...................................................#######ooooooo#o#o#o#o#o#o###########............................",
    "..................................................######oooooooooooooo#ooo#o####oo#####.............................",
    ".................................................########oooooo#ooo#o#o#o#o#####o####...............................",
    "................................................#####o####oooooooooo#ooo######o#####................................",
    "..............................................######o#o###o#o#o#o#o#o#o#####o######.................................",
    ".............................................########o#o###ooooooo#ooo#####oo#####..................................",
    "............................................######o###o#o###ooo#o#o#o#####o#####....................................",
    "...........................................####o#ooo###o#o###ooo#ooo#####o#####.....................................",
    ".........................................#####o#ooooo###o#o###o#o#o#####o#####......................................",
    "........................................#####o#ooooooo###o#o###oo######o####........................................",
    ".......................................#####o#ooooo#ooo###o#########o######.........................................",
    ".....................................#####ooooooooooooo####o#######o######..........................................",
    "....................................######ooooooo#o#o#o#####o#####o######...........................................",
    "...................................#####oooooooooooooo#oo##o#o###o#####.............................................",
    "..................................####o#ooooooo#ooo#o#o#o###o#o#######..............................................",
    "................................#####ooooooooooooooo#ooo#o###o#o#####...............................................",
    "...............................#####o#ooooo#o#o#o#o#o#o#######o####.................................................",
    ".............................######ooooooooooooooo#ooo############..................................................",
    "............................######o#ooooooo#ooo#o#o#o#####o######...................................................",
    ".........................########ooooooooooooooo#ooo#####oo#####....................................................",
    ".......................###########ooooo#o#o#o#o#o#o#####o#####......................................................",
    "......................#######o######oooooooooo#ooo#####o#############################...............................",
    ".....................#####o#o#o#o####oo#o#o#o#o#o#####o################################.............................",
    "...######################ooo#ooo#oo###oo#ooo#ooo#####o##################################............................",
    "..######################o#o#o#o#o#o###o#o#o#o#######o#######o#o#o#o#o#o#o#o#o#o#o########...........................",
    ".######################ooo#######o#o###ooo#oo####o#########ooo#ooo#ooo#ooo#ooo#ooo#oo#####..........................",
    ".###o#o#o#o#o#o#o#o###o#o####o####o#o###o#o#####o######.####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........................",
    ".###oooooooooooooooo##oo###ooooo##oo###o#o####oo#####...###ooooooooooooooooooooooooooooo####........................",
    ".###o#o#o#o#o#o#o#o###o#o##ooooo##o#o###o#####o#####....####o#o###############o#########o###........................",
    ".###o################o#o##ooooooo##ooo######oo#####.....###ooo###############o#o#o#o#o##o####.......................",
    ".###o##ooooooooooo####o#o##ooooo##o#o#######o#####......####o#o##oo#ooo#ooo#####o#o#o#o#o####.......................",
    ".###o#################oo###ooooo##oo######oo#####.......###oooo##oooooooooo##o#o#ooo#oo##o####......................",
    ".###o##ooooooooooo####o#o####o####o#o###o######.........####o#o###o#o#o#o#o#####o#o#o#o#######......................",
    ".###o##################ooo#######o#o###oo##################ooo###ooooooooo###o#o#o#o#o#o#o####......................",
    ".###o##ooooooooooo######o#o#o#o#o#o###o#####################o#o##oo#ooo#o#o#####o#o#o#o###o####.....................",
    ".###o####################ooo#ooo#oo###o####################oooo##ooooooo#oo##o#o#ooo#ooo##o####.....................",
    ".###o##ooooooooooo########o#o#o#o#########o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#####o#o#o#o#o#o####.....................",
    ".###oo#ooo#ooo#ooo#o#########o#########oooooooooooooooooo##ooo###ooo#o#o#o###o#o#o#o#o#o#######.....................",
    ".###o#o#o#o#o#o#o#o#o###o#########o###o#o#o#o#o#o#o#o#o#o###o#o##oo#o#o#o#o#####o#o#o#o#o######.....................",
    ".###ooooooooooooooooo##o#o#o#########ooo#ooo#ooo#ooo#ooo###oooo##############o#o#ooo#ooo#o#o####....................",
    ".###o#o#o#o#o#o#o#o#o#####o#########o#o#o#o#o#o#o#o#o#o#o###o#o#################o#o#o#o#o#######....................",
    ".###oo#ooo#ooo#ooo#ooo#########o####oo#ooo#ooo#ooo#ooo#oo##ooo###############o##################....................",
    ".###o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#############o###....................",
    ".###oooooooooooooooooooooooooooo#####ooo#ooo#ooo#ooo#ooo###ooooooooooo######ooooooooooooooooo###....................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#########o#o#o#o#o##########...................",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo######oo#ooo#ooo##oooooo###...................",
    ".###################################o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo###...................",
    "..###############################o#########################oooooooooooooooooooooooooooo#oooooo###...................",
    "...#####o###o###o###o###o###o###o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####..................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooo####..................",
    "##################################################################################################..................",
    "##################################################################################################..................",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    "##################################################################################################..................",
    "##################################################################################################..................",
    ".################################################################################################..................."
  ] };

  const tires = { x: 6, y: 84, rows: [
    "...............#.............................#................................#...............",
    "..........###########...................###########......................###########..........",
    "........###############...............###############..................###############........",
    ".......#################.............#################................#################.......",
    "......###################...........###################..............###################......",
    ".....#####################.........#####################............#####################.....",
    "....#######################.......#######################..........#######################....",
    "...############o############.....############o############........############o############...",
    "..###########o#o#o###########...###########o#o#o###########......##########o#o#o#o##########..",
    "..########ooooo#ooooo########...########ooooo#ooooo########......########ooooo#ooooo########..",
    ".########o#o#######o#o########.########o#o#######o#o########....#########o#########o#########.",
    ".########oo###ooo###oo########.########oo###ooo###oo########....########oo###ooo###oo########.",
    ".########o##oo###oo##o########.########o##oo#o#oo##o########....#######o###ooo##oo###o#######.",
    ".#######oo##o#o#o#o##oo#######.#######oo##o#o#o#o##oo#######....#######oo###o#o#o###oo#######.",
    ".########o#####o#####o########.########o###o###o###o########....#######o###o###o#####o#######.",
    "#######oo###o#o#o#o###oo#############oo###o#o#o#o###oo#######..#######oo##o#o#o#o#o##oo#######",
    ".########o###o###o###o########.########o#####o#####o########....#######o#####o###o###o#######.",
    ".#######oo##o#o#o#o##oo#######.#######oo##o#o#o#o##oo#######....#######oo###o#o#o###oo#######.",
    ".########o#####o#####o########.########o###o###o###o########....#######o#######o#####o#######.",
    ".########oo#########oo########.########oo#########oo########....########oo####o####oo########.",
    ".########o#o#######o#o########.########o#o#######o#o########....#########o#########o#########.",
    "..########ooooo#ooooo########...########ooooo#ooooo########......########ooooo#ooooo########..",
    "..###########o#o#o###########...###########o#o#o###########......##########o#o#o#o##########..",
    "...############o############.....############o############........############o############...",
    "....#######################.......#######################..........#######################....",
    ".....#####################.........#####################............#####################.....",
    "......###################...........###################..............###################......",
    ".......#################.............#################................#################.......",
    "........###############...............###############..................###############........",
    "..........###########...................###########......................###########..........",
    "...............#.............................#................................#..............."
  ] };

  const hook = { x: -11, y: -3, rows: [
    "......###########...........",
    ".....#############..........",
    "....###############.........",
    "...###o#o#o#o#o#####........",
    "..#######oooooooo####.......",
    "..########o#o#o#o####.......",
    ".##########ooooooo####......",
    "####o#######o#o#o#####......",
    "###oooo#####ooooooo####.....",
    "####o#o#######o#o#o####.....",
    ".###ooooo#####ooooo####.....",
    ".#####o#o#######o#####......",
    "..###ooooo#####ooo###.......",
    "..####o#o#o#####o####.......",
    "...###oooooo########..#.....",
    "...#####o#o#o############...",
    "....######################..",
    ".....#################o####.",
    "......###########.###ooo###.",
    "......####o#o#######o#o#o###",
    "......###ooo#o#######ooo####",
    "......####o#o#######o#o#o###",
    "......###ooooo######ooooo###",
    ".......###o#o#o#####o#o#o###",
    ".......###oo#oo######ooo####",
    "........####o#o#o#o#o#o#o###",
    "........####oooooooooooo###.",
    ".........#####o#o#o#o#o####.",
    "..........####oo#ooo#o####..",
    "...........#####o#o#o####...",
    "............############....",
    ".............##########.....",
    "...............######......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 20, 1, 1);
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
    const drop=R(26*pulse(frame%66,5,25,32,54));
    stroke(112,18,112,35+drop,2);
    stroke(112,18,112,35+drop,0,'o');
    paint(crane);
    paint(tires);
    paint(hook,112,35+drop);
    return canvas;
  };
})();
return mobilecrane_mono;
},
function(){
const van_mono = (() => {
  // ワゴン車　12fps・66コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const van = { x: 0, y: 28, rows: [
    "...........#########################################################################.......................................",
    ".........#############################################################################.....................................",
    ".......#################################################################################...................................",
    "......###################################################################################..................................",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############................................",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...............................",
    "....#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######..............................",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.............................",
    "...######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.............................",
    "..#####ooooooooooooooooooooooooo######################################oooooooooooooooooooo#####............................",
    "..#####o#oooooooooooooooooooooo########################################ooooooooooooooooo#o######...........................",
    "..#####oooooooooooooooooooooooo########################################oooooooooooooooooooo######..........................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#########################################o################oo#o#####..........................",
    "..####ooooooooooooooooooooooooo########################################o#################oooo#####.........................",
    "..#####o#o###############################################################o#o#o#o#o#o#o#####o#o#####........................",
    "..####oooo###############################################################oooooooooooooo####ooo#####........................",
    "..#####o###o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o###o#o######.......................",
    "..####ooo##oooooooooooooooooooo###########################################ooooooooo#o#o#o###oooo#####......................",
    "..#####o###o#o#o#o#o#o#o#o#o#o###########################################o#ooo#ooo#o#o#o#o###o#o#####......................",
    "..####ooo##oooooooooooooooooooo##########################################oooooooooo#ooo#oo###oooo#####.....................",
    "..#####o###o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#ooo#o#o#####o#o####.....................",
    "..####ooo##oooooooooooooooooo#o###########################################ooooooo#ooo#o#o#o###oooo#####....................",
    ".######o###o#o#o#o#o#o#o#o#o#o###########################################o#ooo#o#ooo#o#o#o#o###o#o######...................",
    ".#####ooo##oooooooooooooo#o#o#o##########################################oooooo#ooo#ooo#ooo#o##oooo#####...................",
    ".######o###o#o#o#o#o#o#o#o#o#o###########################################o#o#o#ooo#o#o#o#o#o#####o#o#####..................",
    ".#####ooo##oooooooooooo#o#o#o#o###########################################ooooo#o#o#o#o#o#o#o###ooooo####..................",
    ".######o###o#o#o#o#o#o#o#o#o#o###########################################o#ooo#o#o#o#o#o#o#o#o###o#o######.................",
    ".#####ooo##oooooooo#o#o#o#o#o#o##########################################oooooo#ooo#ooo#ooo#ooo####ooo#####................",
    ".######o###o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o#o#o#########o#####................",
    ".#####ooo##oooo#o#o#o#o#o#o#o#o#######o#o#o#o#o###########################o#o#o#o#o#o#o#o#o##########oo#####...............",
    ".####o#o###o#o#o#o#o#o#o#o#o#o###########o###o###########################o#o#o#o#o#o#o#o#o###########o#o######.............",
    ".####oooo#############################o#o#ooo#o#o########################oo#ooo#ooo#ooo#ooo#########oooo########...........",
    ".####o#o#o###############################o#o#o###########################o#o#o#o#o#o#o#o#o#o#####o###o#o##########.........",
    ".#####################################o#o#ooo#ooo####################################################oooo###########.......",
    ".############o#o#o#o#o#o#o#o#o###########o###o#o#o#####################o#############################o#o#o#o##########.....",
    ".#####o#o#o##oooooooooooooooooo#######o#o#o#ooooo######################oo##########################ooooooooooo#########....",
    ".######o#####oooooooooooooooooo##############o#o#######################ooooooooooooooooooooooooooooooooooooo#o#o#######....",
    ".#####ooo#o##oooooooooooooooooo#######o#o#o#o#ooo#o####################oooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".######o#o###o#o#o#o#o#o#o#o#o###########o###o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o####...",
    "######ooo#o##oooooooooooooooooo#######o#o#o#o#ooo#o####################o########oooooooooooooooooooooooo################...",
    "#######o#####o#o#o#o#o#o#o#o#o#################o#################################o#o#o#o#o#o#o#o#o#o#o#o##oooooooo#######..",
    "######ooo#o##oooooooooooooooooo#######o#o#o#o#ooo#o####################o########oooooooooooooooooooooooo##oooooooo#######..",
    "#######o#o###o#o#o#o#o#o#o#o#o###########o###o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo#######..",
    "######ooo#o##oooooooooooooooooo#######o#o#o#o#ooooo####################ooooooooooooooooooooooooooooooooo##oooooooo##o####..",
    "#######o#####o#o#o#o#o#o#o#o#o#################o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.",
    "######o#o#o##oooooooooooooooooo#######o#o#o#o#ooo#ooo#ooo#o#o##########oooooooooooooooooooooooooooooooooo##########oo#####.",
    "#########o###o#o#o#o#o#o#o#o#o###########o###o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "#############oooooooooooooooooo#######o#o#o#o#o#ooooooooooo#o##########ooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "#############################################################################################################o#o#o#o#o####.",
    ".####oooooooooooooooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o##########ooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####o###o###o###o###o###o###o###########o###o###o###o###o###o###########o###o###o###o###o###o###o###o###o###o###o#o#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#####",
    "..#####o###o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o######.",
    "..####ooo#o#o#o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######.",
    "..#####o#o###o###o###o###o###o###########################################o###o###o###o###o###o###o###o###o###o#o#o#######..",
    "..#####oooo#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######...",
    "...####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#######....",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......",
    "....###############################################################################################################........",
    ".....#############################################################################################################.........",
    ".....############################################################################################################..........",
    "......##########################################################################################################...........",
    "........######################################################################################################............."
  ] };

  const sliding = { x: 31, y: 36, rows: [
    "...##################################...",
    "..####################################..",
    ".######################################.",
    "####oooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooo###########################oooo###",
    "####o#############################o#o###",
    "###o##ooooooooooooooooooooooooooo##oo###",
    "######ooooooooooooooooooooooooooo###o###",
    "###o##oooooooooooooooooooooooooo###oo###",
    "######o#ooo#ooo#ooooooo#ooo#ooo#o###o###",
    "###o##oooooooooooooooooooooo#ooo###oo###",
    "######o#o#o#o#o#ooo#o#o#ooo#o#o#o###o###",
    "###o##oooooooooooooooooooo#o#o#o###oo###",
    "######o#ooo#ooooooo#ooooo#o#o#o#o###o###",
    "###o##oooooooooooooooooo#ooo#ooo###oo###",
    "######o#o#o#ooo#o#o#ooo#o#o#o#o#o###o###",
    "###o##oooooooooooo#ooo#o#o#o#o#o###oo###",
    "######o#ooooooo#o#ooo#o#o#o#o#o#o###o###",
    "###o##oooooooooo#ooo#ooo#ooo#ooo###oo###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###",
    "###o##oooo#o#o#o#o#o#o#o#o#o#o#o###oo###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###",
    "###o###############################oo###",
    "####o#############################o#o###",
    "###ooo###########################oooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooooooooo###",
    "####ooooooooooooooooooooooooooooooooo###",
    "###oooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooooooooooooooooooooo#########oooo###",
    "####o#o#o#o#o#o#o#o#o#o###########o#o###",
    "###ooooooooooooooooooooo#########oooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oooooooooooooooooooooooooooooooooo###",
    "####o###############################o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".######################################.",
    "..####################################..",
    "...##################################..."
  ] };

  const tyre = { x: -15, y: -15, rows: [
    "...............#...............",
    "..........###########..........",
    "........###############........",
    ".......#####ooooooo#####.......",
    "......###ooo#######oo####......",
    ".....###oo###########oo###.....",
    "....###oo##############o###....",
    "...###o#################o###...",
    "..###o######ooooooo#####oo###..",
    "..##oo####ooo#ooo#ooo####oo##..",
    ".###o####ooooooooooooo####o###.",
    ".###o####oo###o###o#oo####o###.",
    ".##o####oooo#o#o#o#oooo#######.",
    ".#######o#o#o#o#o#o#o#o#######.",
    ".#######oooo#o###o#oooo#######.",
    "########ooo#######o##oo########",
    ".#######oooo#o###o#oooo#######.",
    ".#######o#o#o#o#o#o#o#o#######.",
    ".#######oooo#o#o#o#oooo#######.",
    ".########oo###o###o#oo########.",
    ".########ooooooooooooo########.",
    "..########ooo#ooo#ooo########..",
    "..##########ooooooo##########..",
    "...#########################...",
    "....#######################....",
    ".....#####################.....",
    "......###################......",
    ".......#################.......",
    "........###############........",
    "..........###########..........",
    "...............#..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 14, 1, 1);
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
    const t=frame%66, open=pulse(t,4,19,35,53);
    paint(van);
    paint(sliding,-R(24*open),R(2*pulse(t,3,6,51,55)));
    paint(tyre,26,85);
    paint(tyre,91,85);
    return canvas;
  };
})();
return van_mono;
}
]);
