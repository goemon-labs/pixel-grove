window.pixelBatch("1631-mono",[
function(){
const policebox_mono = (() => {
  // 交番　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const station = { x: -1, y: 11, rows: [
    "..................######################################################################################...................",
    "................##########################################################################################.................",
    "...............############################################################################################................",
    "..............##############################################################################################...............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".............################################################################################################..............",
    "............#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.............",
    "...........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "..........#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######...........",
    "..........##########o#################################################################################o##########..........",
    ".........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##o###o###o###o#####..........",
    ".........#########o###########o#############################################################o#####################.........",
    "........#####o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######........",
    ".......#########o#############o#########################################################################o##########........",
    "......#####o###oo##o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o###o#o#o########.......",
    "......##########o#############################################################################o###########o##########......",
    ".....######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o######.....",
    "....##########o#############o#################################################################o#############o#########.....",
    "....#######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#######....",
    "...#########o#################################################################################################o#########...",
    "..#####o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######..",
    ".#########################o#####################################################################o#########################.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "###########################################################################################################################",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "###########################################################################################################################",
    ".#########################################################################################################################.",
    ".#########################################################################################################################.",
    "..#######################################################################################################################..",
    "....########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########....",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####........",
    "........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####################################oooo#o#o#o####........",
    "........####oooooo######################################oooooooo######################################oo#ooo#oo####........",
    "........####o#ooo#########################################ooo#oo######################################ooo#o#o#o####........",
    "........####ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####oo#o#o#o#####........",
    "........####ooooo###################o#################o##ooooooo####o#ooooooooooooooooooooooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o#################################o###ooooooo####ooooooooooooooooooooooooooooo#####oooooo#oo####........",
    "........####o#ooo#####ooo#ooo#ooo###o##oo#ooo#ooo#o#######ooo#oo####o#ooooooooooooooooooooooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####oooooooooooo##o###ooooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooooo#####oooooooooooo##o##oooooooooooo###o##ooooooo####o#ooooooooooooooooooooo#o#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####oooooooooooo##o###ooooooo####ooooooooooooooooooooooooooooo#####oo#ooo#oo####........",
    "........####o#ooo#####ooo#ooooooo###o##oo#ooo#ooo#o#######ooo#oo####o#ooooooooooooooooooo#ooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####ooooooooooo###o###ooooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooooo#####ooooooooooo###o##oooooooooo#o###o##ooooooo####o#ooooooooooooooooo#ooo#o#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####oooooooooooo##o###ooooooo####ooooooooooooooooooooooooooooo#####oo#ooo#oo####........",
    "........####o#ooo#####ooooooo#ooo###o##oo#ooo#o#o#o#######ooo#oo####o#ooooooooooooooo#ooo#ooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####ooooooooooo###o###ooooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooooo#####ooooooooo#o###o##oooooooo#o#o###o##ooooooo####o#ooooooooooooooooo#ooo#o#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####oooooooooooo##o###ooooooo####ooooooooooooooooooooooooooooo#####oooooo#oo####........",
    "........####o#ooo#####ooo#ooo#o#o###o##oo#ooo#o#o#o#######ooo#oo####o#ooooooooooooooo#ooo#ooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooo#ooo#####ooooooo#ooo###o###ooooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooooo#####ooooo#o#o#o###o##oooooo#o#o#o###o##ooooooo####o#ooooooooooooo#ooo#ooo#o#o#o#####ooo#o#o#o####........",
    "........####ooooo##o#################################o###ooooooo####ooooooooooooooooooooooooooooo#####oo#ooo#oo####........",
    "........####o#ooo###################o#####################ooo#oo####o#ooooooooooo#ooo#ooo#ooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o#################################o###ooooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooooo#####ooo#o#o#o#o###o##oooo#o#o#o#o###o##ooooooo####o#ooooooooo#ooo#ooo#ooo#o#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooooooooooo#####oooooooooooo##o###ooooooo####ooooooooooooooooooooooooooooo#####oo#ooo#oo####........",
    "........####o#ooo#####ooo#o#o#o#o###o##oo#o#o#o#o#o#######ooo#oo####o#ooooooo#ooo#ooo#ooo#ooo#o#o#####ooo#o#o#o####........",
    "........####ooooo##o##oooo#ooo#ooo#####ooo#ooo#ooo###o###ooooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooooo###################o#################o##ooooooo####o#ooooo#ooo#ooo#ooo#ooo#o#o#o#####ooo#o#o#o####........",
    "........####ooooo##o#################################o###ooooooo####ooooooooooooooooooooooooooooo#####oooooo#oo####........",
    "........####o#ooo###################o#####################ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####ooo#o#o#o####........",
    "........####oooo##########################################oooooo####oooooooooooooooooooooooooo#oo#####oo#o#o#o#####........",
    "........####ooo############################################ooooo################################o#####ooo#o#o#o####........",
    "........####ooo##oooooooooooooooooooooooooooooooooooooooo##ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####oo#ooo#oo####........",
    "........####o#o############################################oo#oo################################o#####ooo#o#o#o####........",
    "........####ooo############################################ooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####oo#o#o#o#####........",
    "........####oooo##########################################oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooo#####oo#ooo#oo####........",
    "........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####oo#o#o#o#####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooo#####oooooo#oo####........",
    "........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo######################################oo#o#o#o#####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo######################################ooo#o#o#o####........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooo######################################oo#ooo#oo####........",
    "........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######################################ooo#o#o#o####........",
    "........###########################################################################################################........",
    "........###########################################################################################################........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooo##########################################ooooooo####........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################o#o#o####........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooo##o#o#o#####........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####........",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###oooooooooooooooooooooooooooooooooooooooo##ooo#oo####........",
    "........###########################################################################################################........",
    ".........#########################################################################################################.........",
    ".........#########################################################################################################.........",
    "..........#######################################################################################################..........",
    "............###################################################################################################............"
  ] };

  const slide = { x: 65, y: 51, rows: [
    ".###############.",
    "#################",
    "#################",
    "###oo#ooo#ooo####",
    "###ooooooooooo###",
    "####ooo#ooo#oo###",
    "###ooooooooooo###",
    "###oo#ooo#oooo###",
    "###oooooooooooo##",
    "####ooo#oooooo###",
    "###ooooooooooo###",
    "###oo#ooooooo####",
    "###ooooooooooo###",
    "####ooooooo#o####",
    "###ooooooooo#o###",
    "###oooooo#o#o####",
    "###ooooooo#ooo###",
    "###oooo#o#o#o####",
    "##oooooooooo#o###",
    "###oo#ooooo#o####",
    "###ooooooo#ooo###",
    "####ooo#o#o#o####",
    "###ooooo#ooo#o###",
    "##ooo#o#o#o#o####",
    "##oooo#ooo#ooo###",
    "##o#ooo#o#o#o####",
    "##oooooo#ooo#o###",
    "##ooo#o#o#o#o####",
    "##oooo#ooo#ooo###",
    "####o#o#o#o#o####",
    "###o#ooo#ooo#o###",
    "#################",
    "#################",
    "#################",
    "###o#o#o#o#o#o###",
    "#################",
    "###o#o#o#o#o#o###",
    "######o###o######",
    "#####o#o#o#o#o###",
    "######o#o#o######",
    "###o#o#o#o#o#o###",
    "######o###o######",
    "#####o###o###o###",
    "#################",
    "###o#o#o#o#o#o###",
    "##o###o###o###o##",
    "#################",
    ".###############."
  ] };

  const badge = { x: 39, y: 0, rows: [
    ".....................#.....................",
    "....................###....................",
    "...................#####...................",
    "..................#######..................",
    ".................#########.................",
    "................####oo#####................",
    "............########o#o########............",
    "...........#######oooo#o########...........",
    "..........########o#o###o########..........",
    ".........####o#o#ooooo#o#ooooo####.........",
    "........####o#o#o#o#o#o##oo#ooo####........",
    "........###ooooo#ooooo#o#ooooooo###........",
    ".....#######o#o#o#o#o###o#o#o#o#######.....",
    "...#######oooooo##########oo#o#o########...",
    "..########o#ooo######o######o#o#o########..",
    ".######o#o#ooo####ooooooo####ooooooo######.",
    "####o###o###o###o#ooo#ooo#o###o#o#o#o#o####",
    "####oo#o#o#o###ooo#######ooo##oooooooo#####",
    ".####oo#o#o#####o#########o#####ooo#######.",
    "..###ooooooo##oo#####oo####oo##o#o#o#o###..",
    "...###o#o#o###oo###oo#oo###oo###o###o###...",
    "...####ooooo##oo##oo####o##oo##o#o#o####...",
    "....####o#o##oo#####ooo#####oo##ooo####....",
    "....###o#ooo##oo###ooooo###oo##ooooo###....",
    "...#####o#o###oo####o#o####oo###o#o#####...",
    "...####o#o#o##oo###########oo##ooooo####...",
    "...#####ooo#####o#########o#####o#o#####...",
    "...###ooooooo##ooo#######ooo##oo#ooo####...",
    "....####o#o#o###o#ooo#ooo#o###o#o#o####....",
    ".....####ooo#o####ooooooo####ooo#o####.....",
    "......####o###o######o######ooo#o####......",
    ".......####o#o#oo##########oooooo###.......",
    ".......#####o#o#o#o#o#o#o###o#o#o###.......",
    ".......####o#ooooo#o#ooooo#o#oooo###.......",
    ".......###o##oo#ooo#ooo#o#o###o#o###.......",
    ".......####ooooooooo#ooooo#o#o#oo###.......",
    ".......#####o#o###o#o#o#o###o###o###.......",
    ".......####o#########oo########oo###.......",
    "........###########################........",
    ".........#########################.........",
    "..........###......#####......###..........",
    "....................###...................."
  ] };

  const lamp = { x: 12, y: 20, rows: [
    "...........#...........",
    ".......#########.......",
    ".....#############.....",
    "....######o#o######....",
    "...####o#o#o########...",
    "..####o#o#o#o#o######..",
    "..###ooooooo#o#######..",
    ".###o#ooooo#o#o#o#####.",
    ".####ooooooo#o########.",
    ".###o#ooooo#o#o#o#####.",
    ".##o#ooooooo#o########.",
    "####o#o#o#o#o#o########",
    ".####o#o#o#o##########.",
    ".###o#o#o#o#o#o#######.",
    ".#####################.",
    ".###o#o#o#o#o#####o###.",
    "..###################..",
    "..##############o####..",
    "...#################...",
    "....########o######....",
    ".....#############.....",
    ".......#########.......",
    "...........#..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 22, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,opening=R(15*pulse(t,10,20,33,45));
    paint(station);
    paint(slide,opening);
    paint(slide,16);
    paint(badge);
    paint(lamp);
    if(t%30>=14&&t%30<25){
      disk(23,31,7,'o');
      glint(21,29,9);
    }
    return canvas;
  };
})();
return policebox_mono;
},
function(){
const firestation_mono = (() => {
  // 消防署　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const station = { x: -1, y: 1, rows: [
    "........##############################...................................................................................",
    ".......################################..................................................................................",
    "......##################################.................................................................................",
    ".....###o###o###o###o###o###o###o###o####................................................................................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............................................................................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............................................................................",
    "...####o#ooooooooooooooooooooooooooo#o#####..............................................................................",
    "...#####o#o#o###o###o###o###o###o###o######..............................................................................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................................................................",
    "..####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............................................................................",
    "..###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................................................................",
    ".######oo###o###o###o###o###o###o###o###o####............................................................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........................................................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................................................................",
    "###o#o###o###o###o###o###o###o###o###o###o#####..........................................................................",
    "####o##########################################..........................................................................",
    "###o#o#o###o###o###o###o###o###o###o###o#o#####..........................................................................",
    "###############################################..........................................................................",
    ".#############################################...........................................................................",
    "..###########################################............................................................................",
    "...######ooooo##oooooo##ooooooo##o#o#o######.............................................................................",
    ".....####oo#oo##oooooo##ooooooo##oo#o#o####..............................................................................",
    ".....####ooooo##oooooo##ooooooo##ooo#oo####..............................................................................",
    ".....#####ooo###o#ooo###o#ooo#o###o#o#o####..............................................................................",
    ".....####ooooo##oooooo##oo#ooo###o#o#o#####..............................................................................",
    ".....####oo#oo##oooooo##o#o#o#o##oo#o#o####..............................................................................",
    ".....####ooooo##oooooo##ooooooo##ooo#oo####..............................................................................",
    ".....#####ooo###o#ooo###o#o#o#o###o#o#o####..............................................................................",
    ".....####ooooo##oooooo##oo#ooo###o#o#o#####..............................................................................",
    ".....####oo#oo##ooo#o###o#o#o#o##oo#o#o####..............................................................................",
    ".....####ooo######################oo#oo####..............................................................................",
    ".....#####o#########################o#o####..............................................................................",
    ".....####oo##o#o#o#o#o#o#o#o#o#o###o#o#################################################################################..",
    ".....####oo#########################o###################################################################################.",
    ".....####ooo######################oo#####################################################################################",
    ".....#####ooo#####################o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".....####ooooo###################o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".....####oo#oo##oooooo##ooooooo##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####ooooo##oooooo##ooooooo##ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".....#####ooo###o#ooo###o#ooooo###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    ".....####ooooo##oooooo##oooooo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".....####oo#oo##oooooo##ooooo#o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####ooooo##oooooo##ooooooo##ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".....#####ooo###o#ooo###ooo#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####ooooo##oooooo##oo#ooo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".....####oo#oo##ooooo###o#o#o#o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####ooooo##oooooo##ooooooo##ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".....#####oo######################o###o##################################################################################",
    ".....####oo########################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o###",
    ".....####oo##############################################################################################################",
    ".....####oo########################o#####################################################################################",
    ".....#####oo######################o#o###################################################################################.",
    ".....####ooooo###################o#o####ooooooooo##o#ooooooooo#o#####ooooooooooooooooo####oooooooooo###o##ooooooooo####..",
    ".....####oo#oo###################oo#o###ooo#ooo#o####################oo#ooo#ooo#ooo#oo####################o#ooo#ooo####..",
    ".....####ooooo##oooooo##ooooooo##ooo####ooooooooo##o#o#o#o#o#o#o#o###ooooooooooooooooo###o#o#o#o#o#o#o#o##ooooooooo####..",
    ".....#####ooo###oooooo##ooooooo###o#o###o#ooo#ooo#####################ooo#ooo#ooo#ooo#####################ooo#ooo#o####..",
    ".....####ooooo##oooooo##oooooo###o#o####ooooooooo##o###o###o###o#####ooooooooooooooooo#####o###o###o###o##ooooooooo####..",
    ".....####oo#oo##oooooo##ooooo#o##oo#o###ooo#ooo#oo##################ooo#ooo#ooo#ooo#ooo##################oo#ooo#ooo####..",
    ".....####ooooo##oooooo##ooooooo##ooo####oooooooooo##################ooooooooooooooooooo##################oooooooooo####..",
    ".....#####ooo###o#ooo###o#o#o#o###o#o###o###################################o#o###################################o####..",
    ".....####ooooo##oooooo##oo#ooo###o#o####o####################################o####################################o####..",
    ".....####oo#oo##ooooo###o#o#o#o##oo#o###o##oooooooooooooooooooooooooooooooo##o##oooooooooooooooooooooooooooooooo##o####..",
    ".....####ooooo##oooooo##ooooooo##ooo####o##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##o####..",
    ".....#####ooo###o#o#o###o#o#o#o###o#o###o#########################################################################o####..",
    ".....####ooo#######################o####o####################################o####################################o####..",
    ".....####oo#########################o###oo##################################ooo##################################oo####..",
    ".....####oo##o#o#o#o#o#o#o#o#o#o###o####oo##################################ooo##################################oo####..",
    ".....#####o#########################o###o###################################o#o###################################o####..",
    ".....####ooo#######################o####oo##################################ooo##################################oo####..",
    ".....####oo#ooo#ooo#ooo#ooo#ooo#ooo#o###oo##################################ooo##################################oo####..",
    ".....####ooooooooooooooooooooooooooo####oo##################################ooo##################################oo####..",
    ".....#####ooo#ooo#ooo#ooo#ooo#ooo#o#o###o###################################o#o###################################o####..",
    ".....####ooooooooooooooooooooooooo#o####oo##################################ooo##################################oo####..",
    ".....####oo#ooo#ooo#ooo#ooo#ooo#ooo#o###oo##################################ooo##################################oo####..",
    ".....####ooooo###################ooo####oo##################################ooo##################################oo####..",
    ".....#####ooo#####################o#o###o###################################o#o###################################o####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo##################################ooo##################################oo####..",
    ".....####oo###o###o###o###o###o#####o###o###################################o#o##################################oo####..",
    ".....####ooo#######################o###o#o###################################oo##################################oo####..",
    ".....#####oo########################o###o###################################o#o###################################o####..",
    ".....####ooo#####ooooooooooooo#####o####oo##################################ooo##################################oo####..",
    ".....####oo###o##ooooooooooooo######o###oo##################################ooo##################################oo####..",
    ".....####ooo#####ooooooooooooo#####o####oo##################################ooo##################################oo####..",
    ".....#####oo######ooo#ooo#o#o#######o###o###################################o#o###################################o####..",
    ".....####ooo#####ooooooooooooo#####o####oo##################################ooo##################################oo####..",
    ".....####oo###o##oooooooo#o#o#######o###oo##################################ooo##################################oo####..",
    ".....####ooo#####ooooooooooooo#####o####oo##################################ooo##################################oo####..",
    ".....#####oo######ooo#o#o#o#o#######o###o###################################o#o###################################o####..",
    ".....####ooo#####ooooooooooooo#####o###o#o###################################o###################################oo####..",
    ".....####oo###o#####################o###o###################################o#o##################################oo####..",
    ".....####ooo#######################o####oo##################################ooo##################################oo####..",
    ".....#####oo########################o###o###################################o#o###################################o####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo##################################ooo##################################oo####..",
    ".....####oo###o###o###o###o###o#####o###oo##################################ooo##################################oo####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo##################################ooo##################################oo####..",
    ".....#####oo########################o###o###################################o#o###################################o####..",
    ".....####ooo###ooooooo#o#o#o#o#o###o####oo##################################ooo##################################oo####..",
    ".....####oo###o#ooooo#o###o###o#####o###o###################################o#o##################################oo####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o###o#o###################################oo##################################oo####..",
    ".....#####oo########################o###o###################################o#o###################################o####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo##################################ooo##################################oo####..",
    ".....####oo###o###o###o###o###o#####o###oo##################################ooo##################################oo####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo####..",
    ".....#####oo########################o###o###################################o#o###################################o####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo####..",
    ".....####oo###o###o###o###o###o#####o###oo##################################ooo##################################oo####..",
    ".....####ooo###o#o#o#o#o#o#o#o#o###o####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo####..",
    ".....#####oo########################o###o###################################o#o###################################o####..",
    ".....##################################################################################################################..",
    ".....##################################################################################################################..",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".....##################################################################################################################..",
    ".....##################################################################################################################..",
    "......################################################################################################################...",
    ".......##############################################################################################################...."
  ] };

  const door = { x: 43, y: 68, rows: [
    "#############################",
    "ooooooooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "o#o#o###o###o###o###o###o###o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "##o##########################",
    "ooooooooooooooooooooooooooooo",
    "o#o#o###o###o###o###o###o###o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "##o##########################",
    "ooooooooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "o#o#o###o###o###o###o###o###o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "##o##########################",
    "ooooooooooooooooooooooooooooo",
    "o#o#o###o###o###o###o###o###o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "##o##########################",
    "ooooooooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "o#o#o###o###o###o###o###o###o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "##o##########################",
    "ooooooooooooooooooooooooooooo",
    "o#o#o###o###o###o###o###o###o",
    "#ooo#o#o#o#o#o#o#o#o#o#o#o#o#",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#############################",
    "#############################",
    "#############################",
    "#############################"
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
    const t=frame%62, rise=R(33*pulse(t,9,24,34,51));
    paint(station);
    paint(door);
    paint(door,0,0,(x,y,c)=>{if(y>=68+rise)dot(x+37,y-rise,c);});
    if(t>2&&t<51){
      const x=t%12<6?58:95;
      stroke(x-5,55,x+5,55,2,'o');
      glint(x,54,5);
    }
    return canvas;
  };
})();
return firestation_mono;
},
function(){
const dam_mono = (() => {
  // ダム　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wall = { x: 0, y: 6, rows: [
    "...###################################################################################################################...",
    "..#####################################################################################################################..",
    ".#######################################################################################################################.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#oo###",
    "###o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o#o###",
    "###oo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo####",
    "###o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###",
    "####o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#oo###",
    "###o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o###o###o###o#o#o###o###o#o#o#o###",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".#######################################################################################################################.",
    ".#######################################################################################################################.",
    ".#######################################################################################################################.",
    ".#######################################################################################################################.",
    ".#######################################################################################################################.",
    ".#######################################################################################################################.",
    "..#######o###o###o###o#######################o###o#######################o###o#######################o###o###o###o#####..",
    "..####o#o#o#o#o#o#o#o#######################o#o#o#######################o#o#o#######################o#o#o#o#o#o#o#o####..",
    "..#####o#######################################################################################################o#######..",
    "..######o#o#o#o#o#o###########################o###########################o###########################o#o#o#o#o#o######..",
    "..#######o###o###o###########################o###########################o###########################o###o###o###o#####..",
    "..######o#o#o#o#o#o###########################o###########################o###########################o#o#o#o#o#o######..",
    "..#####o###o###o###o###########################o###########################o###########################o###o###o#######..",
    "...#####o#o#o#o#o#o###########################o###########################o###########################o#o#o#o#o#o#####...",
    "...######o###o###o###########################o###########################o###########################o###o###o###o####...",
    "...#####o#o#o#o#o#o###########################o###########################o###########################o#o#o#o#o#o#####...",
    "...########o###o###o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o######...",
    "...#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####...",
    "...######o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o###o###o########...",
    "...#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####...",
    "....#######o###o###o###o#o#o###o###o###o#######o###o#o#o###o###o###o#######o###o#o#o###o###o###o#######o###o###o#####....",
    "....####o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o###o###o#ooo#o#o#o#o#o#o#o#o###o###o#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o####....",
    "....#####o###o###o#####ooo#o#o#o#o#o#o#o#o###o#####ooo#o#o#o#o#o#o#o#o###o#####ooo#o#o#o#o#o#o#o#o###o###o###o#######....",
    "....######o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o######....",
    "....#######o###########o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#############o#####....",
    "....######o#o#o#o#o###ooooooo#ooo#ooo#ooo#o###o###ooooooo#ooo#ooo#ooo#o###o###ooooooo#ooo#ooo#ooo#o###o#o#o#o#o######....",
    "....#####o###o###o#####ooo#o#o#o#o#o#o#o#o###o#####ooo#o#o#o#o#o#o#o#o###o#####ooo#o#o#o#o#o#o#o#o###o###o###o#######....",
    ".....#####o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#####.....",
    ".....######o###o###o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o###o####.....",
    ".....#####o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#####.....",
    ".....########o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o######.....",
    ".....#####o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#####.....",
    ".....######o###o###o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o########.....",
    ".....#####o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#####.....",
    "......#######o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o#####......",
    "......####o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o####......",
    "......#####o###o###o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o#######......",
    "......####o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o#o#o#o######......",
    "......#######o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o#####......",
    "......######o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o#o#o#o######......",
    "......#####o###o#######o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#########o#######......",
    ".......#####o#o#o#o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#####.......",
    ".......######o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o####.......",
    ".......#####o#o#o#o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#####.......",
    ".......####o###o###o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#####o###o######.......",
    ".......#####o#o#o#o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#####.......",
    ".......######o###o#######o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o###o########.......",
    ".......#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####.......",
    "........#######o###o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o#######o###o#####........",
    "........####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####........",
    "........#####o###o#######o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o###o#######........",
    "........####o#o#o#o###########################o###########################o###########################o#o#o#o####........",
    "........#######o###o###########################o###########################o###########################o###o#####........",
    "........######o#o#o###########################o###########################o###########################o#o#o######........",
    "........#####o###o###########################o###########################o###########################o###o#######........",
    ".........#####o#o#o###########################o###########################o###########################o#o#o#####.........",
    ".........######o#######################################################################################o###o####.........",
    ".........#####o#o#o#o#######################o#o#o#######################o#o#o#######################o#o#o#o#####.........",
    ".........####o###o###########################o###########################o###########################o###o######.........",
    ".........#####o#o#o#o#o###################o#o#o#o#o###################o#o#o#o#o###################o#o#o#o#o#####.........",
    ".........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".........########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..........#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..........#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####...........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########...........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...........",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "............#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######............",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "............#################################################################################################............",
    ".............###############################################################################################.............",
    ".............###############################################################################################.............",
    "..............#############################################################################################..............",
    "................#########################################################################################................"
  ] };

  const piers = { x: 1, y: 25, rows: [
    "............###########.................###########.................###########.................###########............",
    "...........#############...............#############...............#############...............#############...........",
    "...........##ooooooooo###..............##ooooooooo###..............##ooooooooo###..............##ooooooooo###..........",
    "...........###o#o#o#o####..............###o#o#o#o####..............###o#o#o#o####..............###o#o#o#o####..........",
    "...........##o#o#o#o#o###..............##o#o#o#o#o###..............##o#o#o#o#o###..............##o#o#o#o#o###..........",
    "..........####o#o#o#o####.............####o#o#o#o####..............###o#o#o#o####..............###o#o#o#o####..........",
    "..........###o#ooo#ooo###.............###o#ooo#ooo###..............##o#ooo#ooo####.............##o#ooo#ooo####.........",
    "..........###############.............###############..............###############.............###############.........",
    "..........###############.............###############..............###############.............###############.........",
    "..........###############.............###############..............###############.............###############.........",
    "..........##oooooo#o#o###.............##oooooo#o#o###..............###oooooo#o#o##.............###oooooo#o#o##.........",
    "..........##o#o#o#o######.............##o#o#o#o######..............###o#o#o###o###.............###o#o#o###o###.........",
    ".........###oooooo#o#o##.............###oooooo#o#o##...............###oooooo#o#o##.............###oooooo#o#o##.........",
    ".........###o#ooo#o#o###.............###o#ooo#o#o###...............###ooo#o#o#o####............###ooo#o#o#o####........",
    ".........###oooooo#o#o##.............###oooooo#o#o##................##oooooo#o#o###.............##oooooo#o#o###........",
    ".........###o#ooo#o#####.............###o#ooo#o#####................##ooo#o###o####.............##ooo#o###o####........",
    ".........##ooooooo#o#o##.............##ooooooo#o#o##................##oooooo#o#o###.............##oooooo#o#o###........",
    ".........##oo#ooo#o#o###.............##oo#ooo#o#o###................##ooo#ooo#o#o##.............##ooo#ooo#o#o##........",
    "........###ooooooo#o#o##............###ooooooo#o#o##................##oooooo#o#oo##.............##oooooo#o#oo##........",
    "........####o#ooo#o#####............####o#ooo#o#####................##ooo#o###o####.............##ooo#o###o####........",
    "........###ooooooo#o#o##............###ooooooo#o#o##................##oooooo#o#o####............##oooooo#o#o####.......",
    "........###oooooo#o#o###............###oooooo#o#o###................##ooooooo#o#o###............##ooooooo#o#o###.......",
    "........##oooooo#o#o####............##oooooo#o#o####................##oooooo#o#o####............##oooooo#o#o####.......",
    "........##o#oooo##o#####............##o#oooo##o#####................##ooooo###o#####............##ooooo###o#####.......",
    "........##oooooo#o#o####............##oooooo#o#o####................##oooooo#o#o#o##............##oooooo#o#o#o##.......",
    ".......###ooooooo#o#o###...........###ooooooo#o#o###................##ooooooo#o#o###............##ooooooo#o#o###.......",
    ".......###oooooo#o#o####...........###oooooo#o#o####................###ooooo#o#o#o##............###ooooo#o#o#o##.......",
    ".......###o#oooo##o#####...........###o#oooo##o#####................###oooo###o######...........###oooo###o######......",
    ".......##ooooooo#o#o####...........##ooooooo#o#o####................###ooooooo#o#o###...........###ooooooo#o#o###......",
    ".......###ooooooo#o#o###...........###ooooooo#o#o###................###oooooo#o#o####...........###oooooo#o#o####......",
    ".......##ooooooo#o#o###............##ooooooo#o#o###.................###ooooooo#o#o###...........###ooooooo#o#o###......",
    ".......###o#ooo###o####............###o#ooo###o####.................####ooo#o#o###o##...........####ooo#o#o###o##......",
    "......###ooooooo#o#o###...........###ooooooo#o#o###.................###ooooooo#o#oo##...........###ooooooo#o#oo##......",
    "......####ooooo#o#o#o##...........####ooooo#o#o#o##.................###oooooo#o#o#o##...........###oooooo#o#o#o##......",
    "......###ooooooo#o#o###...........###ooooooo#o#o###.................###ooooooo#o#o####..........###ooooooo#o#o####.....",
    "......##o#o#ooo###o####...........##o#o#ooo###o####.................####ooo#o#o###o###..........####ooo#o#o###o###.....",
    "......##oooooooo#o#o###...........##oooooooo#o#o###.................###ooooooo#o#o####..........###ooooooo#o#o####.....",
    "......##o#ooooo#o#o#o##...........##o#ooooo#o#o#o##.................###oooooo#o#o#o###..........###oooooo#o#o#o###.....",
    ".....###oooooooo#o#o###..........###oooooooo#o#o###..................##ooooooo#o#o#o##...........##ooooooo#o#o#o##.....",
    ".....###o#o#ooo###o####..........###o#o#ooo###o####..................###ooo#o#o###o###...........###ooo#o#o###o###.....",
    ".....###oooooooo#o#o###..........###oooooooo#o#o###..................##ooooooo#o#o#o##...........##ooooooo#o#o#o##.....",
    ".....##oo#ooooo#o#o####..........##oo#ooooo#o#o####..................##oooooo#o#o#o####..........##oooooo#o#o#o####....",
    ".....##ooooooo#o#o#o###..........##ooooooo#o#o#o###..................##ooooooo#o#o#o###..........##ooooooo#o#o#o###....",
    ".....###o#ooooo###o####..........###o#ooooo###o####..................###ooooo#o###o####..........###ooooo#o###o####....",
    "....###ooooooo#o#o#o###.........###ooooooo#o#o#o###..................##ooooooo#o#o#o###..........##ooooooo#o#o#o###....",
    "....###oo#ooooo#o#o####.........###oo#ooooo#o#o####..................##oooooo#o#o#o#o##..........##oooooo#o#o#o#o##....",
    "....###ooooooo#o#o#o###.........###ooooooo#o#o#o###..................##ooooooo#o#o#o###..........##ooooooo#o#o#o###....",
    "....####o#ooooo###o###..........####o#ooooo###o###...................###ooooo#o###o####..........###ooooo#o###o####....",
    "....##oooooooo#o#o#o##..........##oooooooo#o#o#o##...................##ooooooo#o#o#o###..........##ooooooo#o#o#o###....",
    "....##ooo#ooooo#o#o###..........##ooo#ooooo#o#o###...................##oooooo#o#o#o#o###.........##oooooo#o#o#o#o###...",
    "....##oooooooo#o#o#o##..........##oooooooo#o#o#o##...................###oooooo#o#o#o####.........###oooooo#o#o#o####...",
    "...###o#o#ooo#####o###.........###o#o#ooo#####o###...................###o#ooo#o###o#####.........###o#ooo#o###o#####...",
    "...###oooooooo#o#o#o##.........###oooooooo#o#o#o##...................###oooooooo#o#o#o##.........###oooooooo#o#o#o##...",
    "...###ooo#ooo#o#o#o###.........###ooo#ooo#o#o#o###...................###o#ooo#o#o#o#o###.........###o#ooo#o#o#o#o###...",
    "...##ooooooooo#o#o#o##.........##ooooooooo#o#o#o##...................##ooooooooo#o#o#o##.........##ooooooooo#o#o#o##...",
    "...###o#o#ooo#o###o###.........###o#o#ooo#o###o###...................###o#ooo#o###o######........###o#ooo#o###o######..",
    "...##ooooooo#o#o#o####.........##ooooooo#o#o#o####...................####ooooooo#o#o#o###........####ooooooo#o#o#o###..",
    "..####ooo##oo#o#o#o###........####ooo##oo#o#o#o###...................#####ooo#o#o#o#o####........#####ooo#o#o#o#o####..",
    "..###ooooo#o#o#o#o####........###ooooo#o#o#o#o####...................####ooooooo#o#o#o###........####ooooooo#o#o#o###..",
    "..####o#o#o###o###o###........####o#o#o###o###o###...................###o#o#o#o###o###o##........###o#o#o#o###o###o##..",
    "..###ooooooo#o#o#o####........###ooooooo#o#o#o####...................###oooooooo#o#o#o###........###oooooooo#o#o#o###..",
    "..##o#oo##ooo#o#o#o###........##o#oo##ooo#o#o#o###...................###o#ooo#o#o#o#o#o##........###o#ooo#o#o#o#o#o##..",
    "..##oooo#ooo#o#o#o####........##oooo#ooo#o#o#o####....................##oo#ooooo#o#o#o####........##oo#ooooo#o#o#o####.",
    "..##o#o#o#o###o###o###........##o#o#o#o###o###o###....................##o###o#o###o###o###........##o###o#o###o###o###.",
    ".###ooo#oooo#o#o#o####.......###ooo#oooo#o#o#o####....................##oo#ooooo#o#o#o####........##oo#ooooo#o#o#o####.",
    ".###o##oo#o#o#o#o#o##........###o##oo#o#o#o#o#o##.....................##o##oo#ooo#o#o#o###........##o##oo#ooo#o#o#o###.",
    ".####################........####################.....................####################........####################.",
    ".####################........####################.....................####################........####################.",
    ".##ooooooooooooooo###........##ooooooooooooooo###.....................###ooooooooooooooo##........###ooooooooooooooo##.",
    ".###o#o#o#o#o#o#o####........###o#o#o#o#o#o#o####.....................####o#o#o#o#o#o#o###........####o#o#o#o#o#o#o###.",
    "###ooo#ooo#ooo#ooo###.......###ooo#ooo#ooo#ooo###.....................###o#ooo#ooo#ooo#o###.......###o#ooo#ooo#ooo#o###",
    "####o#o#o#o#o#o#o####.......####o#o#o#o#o#o#o####.....................####o#o#o#o#o#o#o####.......####o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o###.......###o#o#o#o#o#o#o#o###.....................###o#o#o#o#o#o#o#o###.......###o#o#o#o#o#o#o#o###",
    "#####################.......#####################.....................#####################.......#####################",
    ".###################.........###################.......................###################.........###################.",
    "..#################...........#################.........................#################...........#################.."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R, sin, PI, abs, floor, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(wall);
    for(const dir of [-1,0,1]){
      const phase=t*PI/30-abs(dir)*2.64;
      const length=51+R(3.5*sin(phase));
      for(let j=0;j<length;j++){
        const y=48+j, w=7+floor(j*.19),x=60+dir*(28+R(j*j/300));
        for(let i=-w;i<=w;i++){
          let n=i<3?4:9;
          if(abs(i)>=w-1)n=15;
          else if(i<=4-w&&(j+280-floor(14*t/3))%28<16)n=0;
          else if(i>1&&i<5&&(j+432-7*t)%35<9)n=0;
          else if(i>=w-5)n=12;
          dot(x+i,y,shade(x+i,y,n));
        }
      }
    }
    paint(piers);
    for(let pass=0;pass<2;pass++)for(let d of [-1,0,1]){
      const x=60+35*d,y=96+R(3.5*sin(t*PI/30-abs(d)*2.7));
      for(let i=-1;i<=1;i++){
        const u=x+11*i,v=y+(i===0?-5:R(2.5*sin(t*PI/6+i)));
        if(!pass){disk(u,v,12);continue;}
        disk(u,v,10,'o');
        for(let k=-9;k<=9;k++){
          const l=floor(sqrt(100-k*k));
          for(let j=1;j<=l;j++)dot(u+k,v+j,shade(u+k,v+j,2+floor(j*.84)));
        }
        stroke(u-6,v-4,u-3,v-6,0,'#');
        stroke(u-3,v-6,u+1,v-6,0,'#');
        stroke(u-2,v+5,u+2,v+5,0,'o');
      }
    }
    return canvas;
  };
})();
return dam_mono;
},
function(){
const museum_mono = (() => {
  // 博物館　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hall = { x: 7, y: 38, rows: [
    "..#######################################################################################################..",
    ".#########################################################################################################.",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###########################################o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###########################################o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################################",
    "###o##################################ooooooooooooooooooooooooooooooo##################################o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#o#ooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#o#ooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#o#ooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#o#ooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#o#ooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o##################################ooooooooooooooooooooooooooooooo##################################o###",
    "######################################o#ooooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#ooooooooooooooooooooooooo#o#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#ooooooooooooooooooooooooooo#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#ooooooooooooooooooooooooooo#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#ooooooooooooooooooooooooooo#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################o#ooooooooooooooooooooooooooo#o######################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###o#######################################o###o###o###o###o###o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###########################################################################################################",
    ".#########################################################################################################.",
    "..#######################################################################################################.."
  ] };

  const left = { x: 45, y: 59, rows: [
    ".##############.",
    "################",
    "################",
    "################",
    "###oooooooooo###",
    "####ooooooooo###",
    "###oooooooooo###",
    "####o#o#o#ooo###",
    "###ooooooooo####",
    "####o#o#ooo#o###",
    "###ooooooooo####",
    "####o#ooo#o#o###",
    "###ooooooo#o####",
    "####ooo#o#o#o###",
    "###ooooooo#o####",
    "##ooo#o#o#o#o###",
    "###ooooo#o#o####",
    "####o#o#o#o#o###",
    "###ooooo#o#o####",
    "####o#o#o#ooo###",
    "###ooooo#oooo###",
    "####o#o#o#ooo###",
    "###ooo#o#oooo###",
    "####o#o#o#ooo###",
    "###ooo#o#oooo###",
    "####o#o#o#o#o###",
    "###o#o#o#o#o####",
    "################",
    "################",
    "################",
    "###o#o#o#o#o#o##",
    "####o###o###o###",
    "###o#o#o#o#o#o##",
    "####o#o#o#o#o###",
    "###o#o#o#o#o#o##",
    "####o#o#o#o#o###",
    "###o#o#o#o#o#o##",
    "################",
    "################",
    ".##############."
  ] };

  const right = { x: 60, y: 59, rows: [
    ".##############.",
    "################",
    "################",
    "################",
    "###oooooooooo###",
    "###ooooooooo####",
    "###oooooooooo###",
    "###o#o#o#oooo###",
    "###oooooooooo###",
    "###o#o#ooooo####",
    "###oooooooo#o###",
    "###o#ooooo#o####",
    "###oooooooo#o###",
    "###ooooo#o#o####",
    "###oooooo#o#o###",
    "##oooo#o#o#o####",
    "###oooooo#o#o###",
    "###o#o#o#o#o####",
    "###oooooo#o#o###",
    "###ooo#o#o#o####",
    "###oooo#o#o#o###",
    "###ooo#o#o#o####",
    "###oooo#o#o#o###",
    "###ooo#o#o#o####",
    "###oooo#o#o#o###",
    "###o#o#o#o#o####",
    "###oo#o#o#o#o###",
    "################",
    "################",
    "################",
    "##o#o#o#o#o#o###",
    "#####o###o###o##",
    "##o#o#o#o#o#o###",
    "###o#o#o#o#o####",
    "##o#o#o#o#o#o###",
    "###o#o#o#o#o#o##",
    "##o#o#o#o#o#o###",
    "################",
    "################",
    ".##############."
  ] };

  const front = { x: -1, y: 0, rows: [
    "............................................................###............................................................",
    "..........................................................#######..........................................................",
    ".........................................................#########.........................................................",
    ".......................................................#############.......................................................",
    ".....................................................#################.....................................................",
    "...................................................#########ooo#########...................................................",
    ".................................................#########ooooooo#########.................................................",
    "...............................................#########ooooooooooo#########...............................................",
    "..............................................########ooooooo#ooooooo########..............................................",
    "............................................#########ooooooo###ooooooo#########............................................",
    "..........................................#########oooooooo#####oooooooo#########..........................................",
    ".........................................########oooooooo####o####oooooooo########.........................................",
    ".......................................#########ooooooo#####o###o###o#ooooo#########.......................................",
    ".....................................########oooooooo#################oooooooo########.....................................",
    "...................................#########ooooooo##########o##########ooooooo#########...................................",
    "..................................########ooooooo########ooooooooo########ooooooo########..................................",
    "................................########ooooooo#########o#o#o#o#o#o#####o###ooooooo########................................",
    "..............................########oooooooo###o####ooooooooooooooo####o###oooooooo########..............................",
    "............................#########oooooo#####o####oo#ooo#ooo#ooo#oo####o#####oooooo#########............................",
    "..........................#########ooooooo###o#o#o##ooooo######oooooooo##o#o#o###ooooooo#########..........................",
    "........................#########oooooo#####o###o###o#o#########o#o#o#o#####o#######oooooo#########........................",
    ".......................########ooooooo###o#o#o#o###oooo##########ooooo#####o#o#o#o###ooooooo########.......................",
    ".....................########oooooooo###o#o#o#o#o###ooo###o#oo####o#oo####o#o#o#o#o###o#oooooo########.....................",
    "...................#########ooooooo####o#o#o#o#o###ooo###oooo#o###oooo#####o#o#o#o#o####oooooooo########...................",
    "..................########ooooooo###o###o###o#####o#o#####o#######o#o#######o###o###o#####ooooooo########..................",
    "................########ooooooo####o#o#o#o#o#o#o###ooo###ooo#####oooo######o#o#o#o#o#o#o####ooooooo########................",
    "..............########ooooooo###o#o#o#o#o#o#o#o#o###oo###oo#o###ooo#o#####o#o#o#o#o#o#o#o#o###ooooooo########..............",
    "............#########oooooo####o#o#o#o#o#o#o#o#o###ooo###oooooooooooo######o#o#o#o#o#o#o#o#o####ooooooo########............",
    "..........#########oooooo###o###o###o###o###o###o###o#####o#o#o#o#o#########o###o###o###o###o#####oooooo#########..........",
    "........#########ooooooo###o#o#o#o#o#o#o#o#o#o#o#o##ooo###ooooooooo######o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#########........",
    ".......########ooooooo####o#o#o#o#o#o#o#o#o#o#o#o####oo#####ooo#o#########o#o#o#o#o#o#o#o#o#o#o#o####ooooooo########.......",
    ".....########ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo################o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo########.....",
    "...#########oooooo######o###o###o###o###o###o###o#######################o###o###o###o###o###o###o###o#####oooooo########...",
    "..########oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######o############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo########..",
    ".#######ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########o########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#######.",
    ".#####oooooooo###############################################################################################oooooooo#####.",
    "####o#o#ooo#o#o#############################################################################################o#o#o#o#o######",
    "###########################################################################################################################",
    "###########################################################################################################################",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    "..####o#o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o####..",
    "..####oooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###oo####..",
    "...###o#o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o#####o###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    ".....#####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#######o#o#o#o#o#o#o#####.....",
    "......###ooooooooooooooo#####ooooooooooooooo###.............................###ooooooooooooooo#####ooooooooooooooo###......",
    "......####o#o#o#o#o#o#o#######o#o#o#o#o#o#o####.............................####o#o#o#o#o#o#o#######o#o#o#o#o#o#o####......",
    "......###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###.............................###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###......",
    "......#########################################.............................#########################################......",
    ".......###################.###################...............................###################.###################.......",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........###o#ooo#ooo#o###...###o#ooo#ooo#o###.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........######o###o#o####...######o###o#o####.................................######o###o#o####...######o###o#o####........",
    "........###o#ooo#ooo#####...###o#ooo#ooo#####.................................###o#ooo#ooo#o###...###o#ooo#ooo#o###........",
    "........####o#o#o#o#o####...####o#o#o#o#o####.................................####o#o#o#o#o####...####o#o#o#o#o####........",
    "........#################...#################.................................#################...#################........",
    ".......###################.###################...............................###################.###################.......",
    ".......###ooooooooooooo###.###ooooooooooooo###...............................###ooooooooooooo###.###ooooooooooooo###.......",
    ".......###o#o#o#o#o#o#o###.###o#o#o#o#o#o#o###...............................###o#o#o#o#o#o#o###.###o#o#o#o#o#o#o###.......",
    ".......###ooooooooooooo###.###ooooooooooooo###...............................###ooooooooooooo###.###ooooooooooooo###.......",
    ".......###o#o#o#o#o#o#o###.###o#o#o#o#o#o#o###...............................###o#o#o#o#o#o#o###.###o#o#o#o#o#o#o###.......",
    ".......####o#o#o#o#o#o#########o#o#o#o#o#o#######################################o#o#o#o#o#o#########o#o#o#o#o#o####.......",
    ".......#############################################################################################################.......",
    "........###########################################################################################################........",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    "........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####........",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "......###############################################################################################################......",
    ".....#################################################################################################################.....",
    ".....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    ".....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...#####################################################################################################################...",
    "..#######################################################################################################################..",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "..###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..",
    "..#######################################################################################################################..",
    "..#######################################################################################################################..",
    "...#####################################################################################################################...",
    "....###################################################################################################################...."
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
    const t=frame%60,open=pulse(t,5,20,30,46);
    paint(hall);
    stretch(left,45,60,1-.83*open,1);
    stretch(right,76,60,1-.83*open,1);
    paint(front);
    if(t>12&&t<25)glint(50,21,R(6*pulse(t,12,17,19,25)));
    return canvas;
  };
})();
return museum_mono;
},
function(){
const radiotower_mono = (() => {
  // 電波塔　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tower = { x: 12, y: -2, rows: [
    "................................................#................................................",
    "..............................................#####..............................................",
    ".............................................#######.............................................",
    "............................................####o####............................................",
    "............................................###o#o###............................................",
    "...........................................###ooo#o###...........................................",
    "...........................................####o######...........................................",
    "...........................................###oo##o###...........................................",
    "...........................................###########...........................................",
    "...........................................#####o#####...........................................",
    "...........................................###########...........................................",
    "...........................................###o#o#o###...........................................",
    "...........................................###########...........................................",
    "..........................................######o######..........................................",
    "..........................................###o#####o###..........................................",
    "..........................................####o###o####..........................................",
    "..........................................#############..........................................",
    "...........................................###########...........................................",
    "...........................................####o######...........................................",
    "...........................................###ooo#o###...........................................",
    "...........................................####o######...........................................",
    "...........................................###########...........................................",
    ".....................................#....#############....#.....................................",
    "...................................#####..###ooooooo###..#####...................................",
    "..................................#############################..................................",
    ".................................###############################.................................",
    ".................................###############################.................................",
    "................................####o#o###ooooooooooooo###o#o####................................",
    "................................#########ooooooooooooooo#########................................",
    "................................##########o#o#o#o#o#o#o##########................................",
    "................................###########o#o#o#o#o#o#o#########................................",
    "................................####o#ooo#ooooooooo#ooooooo#o####................................",
    "................................#####o#ooo#ooo#ooo##oo#o#o#ooo###................................",
    "................................####ooooo#ooooooooo#ooooooooo####................................",
    "................................###o#o#o###o#o#o#o#o#o#o#o#o#####................................",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o####................................",
    "................................#####o###o###o###o###o###o###o###................................",
    "................................####ooooooooooooooooooooooooo####................................",
    "................................#################################................................",
    ".................................###############################.................................",
    "..................................#############################..................................",
    "..................................###o#o#####o###o#o#####o#o###..................................",
    "..................................###o#o#####o###o#o#####o#o###..................................",
    "............................#....###o#o######o###o#o######o#o###....#............................",
    "..........................#####..###o#o######o###o#o######o#o###..#####..........................",
    ".........................###################o####o##o###################.........................",
    "........................#################################################........................",
    "........................####o#######################################o####........................",
    ".......................##########ooooooooooooooooooooooooooooooo##########.......................",
    ".......................#####o###ooooooooooooooooooooooooooooooooo###o#####.......................",
    ".......................############o###o###o###o###o###o###o###o##########.......................",
    ".......................########oooooo#ooooooooo#ooooooooo#oooooooo#####o##.......................",
    ".......................######o#o#o#ooo#ooo#ooo##oo#o#o#ooo#ooo#ooo###o#o##.......................",
    ".......................###o#ooooooooo#ooooooooo#ooooooooo#ooooooooo#oooo##.......................",
    ".......................####o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o##.......................",
    ".......................###o#ooooooooo#ooooooooo#ooooooooo#ooooooooo#oooo##.......................",
    ".......................######o###o###o###o###o###o###o###o###o###o###o####.......................",
    ".......................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    ".......................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................",
    "........................#################################################........................",
    ".........................###############################################.........................",
    "..........................######o#o######o###########o#o######oo#o#####..........................",
    "............................###o#oo#######o##o#####o##o#######oo#o###............................",
    "............................###o#o#o#######oo#oo#####o#######o#o#o###............................",
    "............................###o#o#o####o####o##o###o###o####o#o#o###............................",
    "...........................###o#oo#o##########o##o#######o###o##o#o###...........................",
    "...........................###o#o##o#o#o#######o##o######o#o#o##o#o###...........................",
    "...........................#####o##o#o#o########o##o#####o#o#o##o#####...........................",
    "...........................###o#o##o#o#o####o####oo#oo###o###o##oo#o###..........................",
    "..........................###o#o###o##o####o##o####o##o###o##o###o#o###..........................",
    "..........................#########o######o#oo######o##o#####o#########..........................",
    ".........................###############oo#o#########o##o###############.........................",
    ".........................#####o#o#########o###########o#########o#o#####.........................",
    "........................#################################################........................",
    "........................####o#######################################o####........................",
    "........................########ooooooooooooooooooooooooooooooooo########........................",
    ".......................###o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###.......................",
    ".......................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......................",
    ".......................#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.......................",
    "......................#####################################################......................",
    "......................#####################################################......................",
    "......................####o################################o###o##o####o###......................",
    "......................###o##o#####o#######o#ooooooooo#o#######o#####o######......................",
    ".....................##################ooooo#o#o#o#o#ooooo##################.....................",
    ".....................#####o###########ooo#o#o#o#o#o#o#o#ooo###########o#####.....................",
    "....................#####ooo#######o#ooo#o#o#o#o#o#o#o#o#ooo#o#######ooo#####....................",
    "....................###ooo#oo#####ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#####oo#o#o###....................",
    "...................####oo#o#o####ooo#o#o#o#############o#o#o#ooo####o#o##o####...................",
    "...................###oo#oo#####ooo#o#o###################o#o#ooo#####oo##o###...................",
    "..................####oo#o###o#ooo#o#########################o#ooo#o###o#######..................",
    ".................####oo#o###o#ooo#o#######.............#######o#ooo#o###o##o####.................",
    "................####oo#####o#ooo#o#####...................#####o#ooo#o######o####................",
    "................###ooo####o#ooo#o#####.....................#######o#o#o######o###................",
    "...............####oo####o#o#o########.....................###o####o#o#o#####o####...............",
    "...............###oo####o#o#o####o###.......................###o####o#o#o#####o###...............",
    "..............#####o###o#ooo####o####.......................####o####ooo#o#########..............",
    ".............#########o#ooo####o####.........................####o####ooo#o#########.............",
    ".............########o#ooo#####o###...........................###o#####ooo#o########.............",
    "............####o###o#ooo#########.............................#########ooo#o###o####............",
    "...........####ooo###ooo##########.............................##########ooo###o#o####...........",
    "...........###ooo###o#o##########...............................##########o#o#####o###...........",
    "..........####oo#o###o###########...............................###o#######o###o#######..........",
    ".........#####o#o###########o###.................................###o##########oo#######.........",
    "........#####oo############o####.................................####o###################........",
    ".......#####oo####o#######o####...................................####o#######o##o########.......",
    ".......####oo#################.....................................####o#######o##########.......",
    "......####oo##o##############.......................................##############oo##o####......",
    ".....####oo##o###o###o######.........................................######o###o#o#o###o####.....",
    ".....###ooo#o###############.........................................#############o#o###o###.....",
    "....####oo#o###########o###...........................................#########o#####o#######....",
    "...#####o#oo##########o###.............................................###o###########o#######...",
    "..#####oo########o#o#o####.............................................####o#o#o###############..",
    ".#####oo#o######o###o####...............................................####o###o###############.",
    ".##################o####.................................................##################o####.",
    ".######################...................................................######################.",
    "########################.................................................########################",
    "#########################...............................................#########################",
    "###ooooooooooooooooooo###...............................................###ooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o####...............................................####o#o#o#o#o#o#o#o#o####",
    "#########################...............................................#########################",
    "#########################...............................................#########################",
    ".#######################.................................................#######################.",
    "..#####################...................................................#####################.."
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
    const t=frame%56;
    paint(tower);
    for(const [y,w,start] of [[75,20,1],[46,20,8],[25,11,15],[9,0,21]]){
      const intensity=pulse(t,start,start+4,start+7,start+14);
      for(const d of w?[-1,1]:[1]){
        const x=60+d*w;
        if(intensity>.4)disk(x,y,w?2:3,'o');
        if(intensity>.1)glint(x,y,R((w?4:8)*intensity));
      }
    }
    return canvas;
  };
})();
return radiotower_mono;
},
function(){
const towtruck_mono = (() => {
  // レッカー車　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hook = { x: -3, y: 31, rows: [
    "..................#....",
    "................#####..",
    "...............#######.",
    "...............###o###.",
    "..............##oo#oo##",
    "..............##o#o#o##",
    "..............##oo#o###",
    "..............##o#o#o##",
    "..............##oo#oo##",
    "..............##o###o##",
    "..............##o######",
    "..............#########",
    "....#.........#########",
    "..#####.......#########",
    ".#######......#########",
    ".###o###......#########",
    "###ooo###.....##o###o##",
    "##o#o#o##.....##o###o##",
    "###o#o###.....##oo#o###",
    "##o#o#o##.....##o#o#o##",
    "###ooo#o##....##oo#oo##",
    ".###o#o###....#oo#o#o##",
    ".##o#ooo#######o#o#o###",
    "..##o#ooo#####ooo#o###.",
    "..##oo#ooooooooooo####.",
    "...###o#o#o#o#o#o####..",
    "...####o#o#o#o#o####...",
    "....####o#o#o#o####....",
    ".....####o#ooo####.....",
    ".......##########......",
    ".........######........"
  ] };

  const arm = { x: 5, y: 25, rows: [
    "..........#...........................................",
    "......#########.......................................",
    ".....###########......................................",
    "....#####oo######.....................................",
    "...####ooooo#o####....................................",
    "..###oooooooo#o######.................................",
    ".####ooooo#ooooo#######...............................",
    ".###oooo######o###########............................",
    ".###ooo#######oo############..........................",
    ".##oooo#######o#o##oo##########.......................",
    "###ooo#########o#o##oooo##########....................",
    ".###ooo#######o####oooooo#o#########..................",
    ".####oo########o###ooooooooo###########...............",
    ".###o#o#########o###o###ooooooo##########.............",
    ".####ooooo#o#o#o###o######oooooo#o##########..........",
    "..####o###o###o###o#o#######ooooooo#o#########........",
    "...####o#o#o#o#####o#o########oooooooo#o########......",
    "....################o#o#o#######ooooooooo########.....",
    ".....##################o#o########oooooooo#o######....",
    "......############o#####o#o#o########oooooooo#o####...",
    "..........#...###ooo#######o#o#o#######ooooooo#o###...",
    "...............###o#o#o#####o#o#o#########o########...",
    "...............###o###ooo####o#o#o#o#########ooo####..",
    "...............#####o#####o###o#o#o#o#######ooo#o####.",
    "................######oo###o#####o#o#o#o###ooooo#o###.",
    ".................#######o#o#######o#o#o#o#ooooooo####.",
    "...................#########oo#####o#o#o##oooooooo####",
    ".....................#########o#####o#o#o#o#ooo#o####.",
    "........................#########o#####o###o#ooo#o###.",
    "...........................#############o###o###o####.",
    "..............................###########o###o#o#####.",
    ".................................####################.",
    "...................................#################..",
    "......................................#############...",
    ".........................................#########....",
    "............................................##........"
  ] };

  const truck = { x: 4, y: 13, rows: [
    "......................................................................##############...................................",
    "....................................................................##################.................................",
    "...................................................................####################................................",
    "...................................................................####o###o###o###o###................................",
    "..................................................................####ooooooo#o#o#o#o###...............................",
    "..................................................................###ooooooooo###o######...............................",
    "................................................................######o#o#o#o#o#o#o#o#####.............................",
    "..............................................................#########o###o###o###o########...........................",
    "............................................................##########o#o#o#o#o#o#o#o#########.........................",
    "...........................................................####################################........................",
    "..........................................................######################################.......................",
    ".........................................................######o#o#o#o###############o#o#o#######......................",
    ".........................................................#####oooooooooooooooooooooooooooooo######.....................",
    "........................................................#####o#ooooooooooooooooooooooooooo#oo#####.....................",
    "........................................................#####ooooooooooooooooooooooooooooooooo#####....................",
    "........................................................#####o#ooooooooooooooooooooooooooo#o#o#####....................",
    "........................................................####ooooooooooooooooooooooooooooooooooo#####...................",
    "........................................................####oo#ooo###################o#ooo#ooo######...................",
    "........................................................####ooooo#####################ooo###oooo#####..................",
    "........................................................#####o#o###o#o#o#o#o#o#o#o#o###o#####o#o#####..................",
    "........................................................####oooo##ooooooooooooooooooo##o##o###ooo####..................",
    "......................................................######oo#o###ooo#ooo#ooooooo#oo##o#######oo#####.................",
    "....................................................########oooo##ooooooooooooooooooo##o##o###oooo####.................",
    "...................................................##########o#o###o#o#o#o#ooo#o#ooo###o###o###o#o#####................",
    "..................................................##########oooo##ooooooooooooooooo#o##o##o#o###oo#####................",
    ".................................................####o#o####oo#o###ooo#ooooooo#ooo#o###o###o####oo#####................",
    ".................................................###ooo#o###oooo##ooooooooooooooooo#o##o##o#o####oo#####...............",
    ".................................................###oo#o#####o#o###o#o#ooo#o#ooo#o#o###o###o#o###o#o####...............",
    ".................................................###ooooo###oooo##ooooooooooooo#o#o#o##o##o#o#o###oo#####..............",
    ".................................................###oo#o####oo#o###ooooooo#ooo#o#o#o###o###ooo#####o#####..............",
    ".................................................###ooo#o###oooo##ooooooooooooo#ooo#o##o##o#o#o####oo#####.............",
    ".................................................###oo#o#####o#o###ooo#o#ooo#o#o#o#o###o###o#o#o###o######.............",
    ".................................................###ooooo###oooo##ooooooooo#o#o#o#o#o##o##o#o#o#o##ooo####.............",
    ".................................................###oo#o####oo#o###ooo#ooo#o#o#o#o#o###o###o#o#o####oo#####............",
    ".................................................###ooo#o###oooo##ooooooooo#ooo#ooo#o##o##o#o#o#o####o#####............",
    ".................................................###oo#o#####o#o###o#o#o#o#o#o#o#o#o###o###o#o#o#o###o######...........",
    ".................................................###ooooo###oooo##ooo#o#o#o#o#o#o#o#o##o##o#o#o#o#o###o#####...........",
    ".................................................###oo#o####oo#o###o#o#o#o#o#o#o#o#o###o###o#o#o#o#####o######.........",
    ".................................................###ooo#o###oooo#######################o##o#o#o#o#o####o########.......",
    "........############################.............###oo#o#####o#o#######################o###############o##########.....",
    ".......##############################...........####oooo####oooooo###################oooo#############oooo#########....",
    "......################################..........####oo#o####oo##oo#ooo#ooo#ooo#ooo#ooo#ooo###########o#ooo#o########...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o######.........####ooo#####ooo#ooooooooooooooooooooooooo#oooooooooooooooooooo######...",
    "...########o###o###o###o###o###o###o####........####oo#o#####o###o#########o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......####oooo####ooo#ooo#######ooooooooooooooo#ooooooooooooooooooooooo####..",
    ".####o#ooooooooooooooooooooooo#o#o#o#o##############oo#o####oo##oo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#oo####..",
    "####o#ooooooooooooooooooooooooo#o#o#o#o#############ooo#####ooo#ooooooooooooooooooooooooo#ooooooooooooooooooooooo####..",
    "#######oooooooooooooooooooooo##o###o###o############oo#o####ooo#ooooooooooooooooooooooooo#oooooooooooooooooooooo#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo####ooo#ooooooooooooooooooooooooo#ooooooooooooooooooooooo#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o####oo###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#oo#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo###############.",
    "#######o###o###o###o###o###o###o###o###o###o###o####oo#o#####o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o################.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo######.",
    "#####o#o#o#ooooo#o#o#ooooo#o#o#ooooo#o#o#ooooo#o#o##oo#o####oo###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###ooooooo######.",
    ".###o#o#o#ooooo#o#o#ooooo#o#o#ooooo#o#o#ooooo#o#o####oo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo##ooooooo######.",
    ".#########oooo######oo########oooo######oooo#################o###o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###ooooooo######.",
    ".#####o##oooo#o###o#############o#o###ooooo###o###o#########o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o##ooooooo######.",
    ".#######oooo##########################oooo###########o#o####oo###o#o#o#o#o#o#o#o#o#################o#o################.",
    ".###o#o#o#o#o#o#####o#ooooooooo#####o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#####o#ooooooooo#o####oo##########o####.",
    ".######o###o#######o#o#######o#o#######o###o###o###o###o#####o#######################o#########o#######o#o#o#o#o#o#####",
    ".#################oo##o###o###ooo#o###############################################ooo#o###o###o#o#o####################",
    ".################o###############o###############################################o#####################################",
    "####ooooooo###ooo#o#o#########o#o#o#o###oooooooooooooooooooooooooooooooooooo####ooo#o#o#######o#o#o#o####oooooo#o######",
    "###o#ooo#oo##############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#########################ooo#ooo#######",
    "####o#o#o#####o###o####ooooo######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#####ooooo#####o###o###o#o#o#o######",
    "#####o###o###o#######o#ooo#ooo###########o###o###o###o###o###o###o###o###o#############ooo#ooo###############o###o####.",
    "####o#o#o###o#o#o##ooooo###ooooo##o#o#o###o###o###o###o###o###o#o#o#o#o#o###ooo#o###ooooo###ooooo###o#o#o###o#o#o#####.",
    "###o###o###########o#o####o##o#o###########o###o###o###o###o###o###o###o#####o#######o#####o###o###########o###o#####..",
    "####o#o#o##oo#o###ooo###oooo##ooo#####o###o###o###o###o###o###o#o#o#o#o#o###o#o####ooo####ooo##ooo####o#####o#o#o####..",
    "#####o#####o#######o#oo##ooo###oo################################o###o#############oo#oo#o#ooo##oo###########o###o###..",
    "####o#o###ooo#o##ooo#oooo#o#o##ooo##o#o#o#####o###o###o###o###o#o#o#o#o#o###o#o###ooo#ooo#o#o###ooo###o#o###o#o#o####..",
    ".################o#####o###o#o###o#################################################o###o###o##o##o##################...",
    "..########o###o##oo###o#o#o#ooo#oo####o#######################################o###oo##o#o#o#oooo#oo###o############....",
    "...##############o###o###o###o##oo#################################################o#####o###oo##o################.....",
    "....######o#o#o##ooo#oooo#o#o##ooo##o#o#o###################################o#o###ooo#ooo#o#o###ooo###o#o######........",
    "......#############o#ooo##oo###o###################################################o##oo###oo####o###########..........",
    "........######o###ooo###oooo##ooo#####o####..............................#####o####ooo####ooo##ooo####o#####...........",
    "........###########ooo####o##o#o###########..............................###########oo#####o###oo###########...........",
    "........####o#o#o##ooooo###ooooo##o#o#o####..............................###o#o#o###ooooo###ooooo###o#o#o###...........",
    ".........############o#o#o#o#o############................................#############o#o#o#o#############............",
    ".........#####o###o####ooooo######o###o###................................####o###o#####ooooo#####o###o####............",
    "..........###############################..................................###############################.............",
    "..........####o#o#o#o#########o#o#o#o####..................................#####o#o#o#o#######o#o#o#o#####.............",
    "...........#############################....................................#############################..............",
    "............######o###o###o###o###o####......................................#####o###o###o###o###o#####...............",
    ".............#########################........................................#########################................",
    "..............######o#o#o#o#o#o######..........................................#####o#o#o#o#o#o#o#####.................",
    "...............#####################............................................#####################..................",
    ".................#################................................................#################....................",
    "...................#############....................................................#############......................",
    "......................#######..........................................................#######........................."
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56, lift=pulse(t,6,21,26,44),a=.14+.36*lift;
    const X=R(53-38*cos(a)+18*sin(a)),Y=R(53-38*sin(a)-18*cos(a));
    paint(hook,0,0,(x,y,c)=>dot(X+x-15-R(.23*(y-35)*sin(t*PI/14+1)),Y+y-35,c));
    rotate(arm,53,53,a);
    paint(truck);
    if(t%14<7)glint(76+3*(t%14%4),18,5);
    return canvas;
  };
})();
return towtruck_mono;
},
function(){
const tugboat_mono = (() => {
  // タグボート　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const boat = { x: -1, y: 7, rows: [
    "..............................................................#################............................................",
    "............................................................#####################..........................................",
    "...........................................................#######################.........................................",
    "...........................................................###o#ooooooo#o#o#o#o###.........................................",
    "..........................................................###ooooooooooooooooooo###........................................",
    "..........................................................####o#ooooooo#o#o#o#o####........................................",
    "..........................................................###ooooooooooooooooooo###........................................",
    "..........................................................####o#o#o#o#o#o#o#o#o####........................................",
    ".....................#########################.............###ooooooooooooooooo###.........................................",
    "....................###########################............#######################.........................................",
    "...................#############################............#####################..........................................",
    "..................###ooooooooooooooooooooooooo###.............########o###o####............................................",
    "..................###o#o#o#o#o#o#o#o#o#o#o#o#o###...............###o#o#o#o####.............................................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o####...............####o###o#####.............................................",
    "..................###ooooooooooooooooooooooooo#####################o#o#o#o#######################..........................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#####################################################.........................",
    "..................###o#o#o#o#o#o#o#o#o#o#o#o#o#####################################################........................",
    "..................######o###o###o###o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooo###.......................",
    "..................###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    "..................##############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................",
    "...................############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    "....................################################################################################.......................",
    ".....................####ooooooo#o#o###o###########################################################........................",
    "......................####ooo#o###o################################################################........................",
    "......................###ooooooo#o#o#o###o##ooooo############ooo############ooo############oooo###.........................",
    "......................####ooo#ooo#ooo#ooo###o#oo##############o#############################o#o###.........................",
    "......................###ooooooooooooooooo##oooo##oooooooooo##o##oooooooooo##o##oooooooooo##ooo###.........................",
    "......................###oo#ooo#ooo#ooo#oo##ooo###ooooooooo###o##oooooooooo##o##oooooooooo##ooo###.........................",
    "......................###ooooooooooooooooo##oooo##oooooooooo##o##oooooooooo##o##oooooooooo##oo####.........................",
    "......................####ooo#ooo#ooo#ooo###o#oo##ooo#ooo#o###o###ooo#ooo#o#####o#ooooooo###o#####.........................",
    "......................###ooooooooooooooooo##oooo##oooooooo#o##o##ooooooooo###o##oooooooooo##oo####.........................",
    "......................###oo#ooo#ooo#ooo#oo##ooo###o#ooo#o#o###o##oo#ooo#o#o##o##ooooooo#o###oo####.........................",
    "......................###ooooooooooooooooo##oooo##oooooo#ooo##o##ooooooo#oo##o##oooooooo#o##oo####.........................",
    "......................####ooo#ooo#ooo#ooo###o#oo##ooo#o#o#o###o###ooo#o#o#o#####ooooo#o#o###o####..........................",
    "......................###ooooooooooooooooo##oooo##oooooooo#o##o##ooooo#ooo###o##oooooo#ooo##oo###..........................",
    "......................######################ooo###o#ooo#o#o###o##oo#o#o#o#o##o##ooo#o#o#o###oo###..........................",
    "......................#######################ooo##oooooo#ooo##o##ooo#ooo#oo##o##oooo#ooo#o##oo###..........................",
    "......................######################o#oo##ooo#o#o#o###o###o#o#o#o#o#####o#o#o#o#o###o####..........................",
    "......................###ooooooo#o#o###o####oooo##oooo#ooo#o##o##o#ooo#ooo###o##oo#ooo#ooo##o####..........................",
    "......................####ooo#o###o#########ooo###############o##############o##############o####..........................",
    "......................###ooooooo#o#o#o###o##oooo##############o##############o##############o####..........................",
    "......................####ooo#o#o###o#######o#ooo#############oo############o#o############oo###...........................",
    "........#############.###ooooooo#o#o###o####ooooooooooooooooooooooooooooooooooooooooooooooooo###....###############..##....",
    "......####################ooo#o###o#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..#######################..",
    ".....####################ooooooo#o#o#o###o##ooooooooooooooooooooooooooooooooooooooooooooooooo###.#########################.",
    "....####o#o#o#o#o#o#o#####ooo#o#o###o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########o#o#o#o#o#o###########.",
    "....###ooooooooooooooo###ooooooo#o#o###o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######ooooooooo###############",
    "...###o#o#o#o#o#o#o#o#o###ooo#o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####################",
    "....###o#############o###ooooooo#o#o#o###o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo####################o#o#o#####",
    "....####o#o#o#o#o#o#o#####ooo#o#o###o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############################",
    "....#####################ooooooo#o#o###o####ooooooooooooooooooooooooooooooooooooooo########################o#o#o#ooo#o#####",
    "..##############################################################################################################ooooo######",
    ".################################################################################################o#o#o#o#o#ooooooooo#o#####",
    ".########################################################################################################oooooooooo########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#####",
    "##############################################################################################ooooooooooooooo#############.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o####.",
    "#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####################.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o######.",
    "#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########################o#########.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.",
    ".###############################################################################################################o########..",
    ".####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#####..",
    ".#############################################################################################################o##########..",
    ".####o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#######o#o#o#o#ooo#o#o#####..",
    ".#############################################################################################################o#########...",
    ".######o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#######o#o#o#o#o#o#o######...",
    ".###########################################################################################################o###########...",
    "..#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#######o#o#o#ooo#o#o#####....",
    "..##########################################################################################################o##########....",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "..####################################################################################################################.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...##################################################################################################################......",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####......",
    "...#################################################################################################################.......",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.......",
    "....###############################################################################################################........",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o######.........",
    ".....###########################################################################o#o###################o#o#########.........",
    ".....######o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#####..........",
    "......####################################################################################o#o#o#o#o#o#o#########...........",
    "......#####o#######################################################################o#o#o#o#o#o#o#o#o#o#o#o######...........",
    ".......#########o#o#o#o#################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...............",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "..........############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#########.................",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    "............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...................",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................",
    "..............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################.....................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################......................",
    "................###################################################################################........................",
    "..................################################################################################.........................",
    "....................############################################################################...........................",
    "......................###############################################################......................................",
    "........................#######################################............................................................",
    "...........................##############.................................................................................."
  ] };

  const tire = { x: -13, y: -5, rows: [
    ".............#.............",
    "...........#####...........",
    "..........#######..........",
    ".........#########.........",
    ".........####oo###.........",
    "........####o######........",
    "........###ooo#o###........",
    "........####o######........",
    "........###ooo#o###........",
    "........####o######........",
    "........###ooo#o###........",
    "........###########........",
    "........###########........",
    ".......#############.......",
    "......#######o#######......",
    ".....####oo#o#o#oo####.....",
    "....###ooooooooooooo###....",
    "...###o#o#ooo#ooo###o###...",
    "..###ooooo#######o#o#o###..",
    "..####o#o#########o######..",
    ".###oooo#####o#####o#o####.",
    ".###o#o#############o#####.",
    ".###ooo###.#####.####o####.",
    ".###ooo###...#...#####o###.",
    "###oooo###.......####o#o###",
    ".###o#o###.......###o#####.",
    ".#########.......####o####.",
    ".##########.....######o###.",
    ".##o#o#o###########o#o####.",
    "..#######################..",
    "..#####o###########o#####..",
    "...#####################...",
    "....###o#o#o#o#o#o#o###....",
    ".....#################.....",
    "......#####o###o#####......",
    ".......#############.......",
    ".........#########.........",
    ".............#............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 22, 1, 1);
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
    const wave=(frame%56)*PI/28,rock=-.078*sin(wave),bob=R(3*sin(wave-.7));
    rotate(boat,60,60,rock,0,bob);
    for(const x of [-14,-2,9]){
      const swing=R(2.3*sin(wave-x*.024-.7));
      paint(tire,60+R(2.33*x)+swing,64+R(2.33*x*rock)+bob);
    }
    return canvas;
  };
})();
return tugboat_mono;
},
function(){
const racecar_mono = (() => {
  // レーシングカー　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const car = { x: 0, y: 27, rows: [
    ".........................#####................................................................................................",
    ".................##############...............................................................................................",
    "........########################..............................................................................................",
    "...##############################..............#########......................................................................",
    "..###################oo#ooo#oo###.......##################....................................................................",
    ".############o#o#o#o#ooooooo#o###.....#####################...................................................................",
    "####o#o#o#o#ooooooooooooooooo#####...########################.................................................................",
    "#####ooooooooooooooooooooooo#o####..##########################................................................................",
    "####ooooooooooooooooooo#ooo#oo####..####o#o#o#o#o#o#o#o########...............................................................",
    ".####ooooooo#o#o#o#o#o#o#o#o#o####.########o###o###o###o#######...............................................................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#ooooooooooooo#o#o###########........................................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#ooo#ooo#ooo#o#o##############......................................................",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#######o#ooooooooooooooooo#################....................................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#ooo###o###o#ooo###o#o#o#o##########..................................................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooo#o#o#o#o#o#oo###oo#ooo#ooo#o######.................................................",
    "..###o#o#o#o#o#o#o###################o#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o######................................................",
    "..##################################o#ooo#o#o#o#o#o#o####oo##########oo#ooo####...............................................",
    "...################################o#ooo###o###o###o#####o###############o#o####..............................................",
    "....##########o#o#o#o#####..######o#ooooo#o#o#o#o#o#o##oo###############o#ooo####.............................................",
    ".....########o###o#######...#####o#ooo#o#o#o#o#o#o#o###o#o#############o#ooooo####............................................",
    ".......#####o#o#o#o#o####..#####o#ooooo#o#o#o#o#o#o##oo#o#############o#ooooooo####...........................................",
    ".......##################..#######oo###o###o###o#######o#############o#ooooo#o#o####..........................................",
    ".......#####o#o#o#o#o###########ooooo#o#o#o#o#o#o#o####oo#o#########o#ooooooo#ooo####.........................................",
    ".......######o###o###o#########ooo#o#o#o#o#o#o#o#o#o###o#o#o#######o#ooooo#o#o#o########......................................",
    ".......#####o#o#o#o#o#########ooooo#o#o#o#o#o#o#o#o#o###ooooooo###o#ooooooo#ooo#oo########....................................",
    "........#######################o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o###########.................................",
    "........####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooooooooooo#ooo##############...............................",
    "........#####o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#ooo###o###########.............................",
    "........####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################ooo#o#o###########..........................",
    "........###################o###o###o###o##ooooooooooooooooooooooooo################o#o#o##############........................",
    "........####o#o#o#######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#############o#o#ooooo#o############.....................",
    "........#####o#########o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###########...................",
    "........####o#o#######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#o############.................",
    "........###############o###o##########oooooooooooooooooooooooooooooooooooooo###o###o###o###o###o###o############..............",
    "........####o#####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#o#o###########............",
    "........#########o#o#o#o#o#########ooooooooooo#####################################o#o#o#o#o#o#o#o#ooo#o#o##########...####...",
    "........########o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#################..",
    "........#######o###o#############ooooooooooo###############################################o###o###o###o#o#o#################.",
    ".......#######o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################",
    ".......######o#o#o#o###########ooooooooooo#####################################################o#o#o###############o#o#o#o####",
    "......####o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo#ooo#oo####",
    "......#####o###o#####################################################################################o#o#o#o#o#o#o#o#ooooo####",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooo#o#####",
    ".......####o###########################################################################################o#o#o#ooooo#o#o#o#o####",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooo#ooo#ooo#oo####",
    ".......################################################################################################o#o#o#o#o#o#o#o#o#o####",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####",
    "........###############################################################################################o#o#o#o#o#o#o#o#o#o####",
    "........##############################################################################################o#ooo#ooo#ooo#ooo#oo####",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########################",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################.",
    "........####################################################################################################################..",
    ".........##################################################################################################################...",
    "..........##############################################################################################################......"
  ] };

  const wheels = { x: 6, y: 46, rows: [
    "...................#######.............................................................................",
    "...............###############.........................................................................",
    ".............###################.......................................................................",
    "...........#######o#o#o#o#o#######.....................................................................",
    "..........#####o###o###o###o#######............................................#######.................",
    "........######o#o#o#o#o#o#o#o#o######......................................###############.............",
    ".......######o###o###########o########...................................###################...........",
    "......####o#o#o###############o#o######.................................######o#o#o#o#o######..........",
    ".....######o###################o###o####..............................#####o###o###o###o#######........",
    ".....###o#o#######################o#o###.............................#####o#o#o#o#o#o#o#o#o#####.......",
    "....#####o#########o#o#o#o###########o###...........................#####o###o###########o#######......",
    "...#####o########oo#oo##ooo#########o#####.........................#####o#o###############o#o#####.....",
    "...####o#######o#o#########o#o############........................#####o###################o#######....",
    "..####o#######oo#############oo############.......................####o#o###################o#o####....",
    "..###o#######o#################o###########......................####o###########o#o#########o######...",
    ".###o#o#####oo##################o###########....................####o#o######oo#oo##ooo#######o######..",
    ".###########################################....................###o#########o#########o#############..",
    ".###o#o####oo###################oo##########...................###o#o######oo###########oo############.",
    ".####o#####o#########o###########o##########...................############o#############o############.",
    "####o#####o#########o#o#o########oo##########..................###o#o####oo###############o###########.",
    "###o#######o#######ooooo#o#######o###########..................####o#####o#######o#o#######o##########.",
    "####o#####oo######o#o#o#o#o######oo##########.................####o######o######o#o#o######o###########",
    "#####o#############o#o###o###################.................###o#######o######oooo#o#####o###########",
    "####o#####o#######o#o#o#o#o######oo##########.................####o#####oo####o#o#o#o#o#####o##########",
    "###o#######o#######o#o#o#o#######o###########.................#####o###########o#o#o#o#################",
    "####o#####oo########o#o#o########oo##########.................####o#####oo####o#o#o#o#o####oo##########",
    ".##########o#########o###########o##########..................###########o#######o###o#####o###########",
    ".###########o###################oo##########..................###########o######o#o#o##################",
    ".###########################################...................##########o#######o#o#######o##########.",
    ".###########oo#################oo###########...................##########oo###############oo##########.",
    "..###########o#################o###########....................############o#############o############.",
    "..############o##############oo############....................#############o###########oo############.",
    "...############o#o#########o#o############......................#######o#####o#########o#############..",
    "...#######o######ooooo#ooooo##############......................########o####ooooo#ooooo#############..",
    "....###############o#o#o#o###############........................################o#o################...",
    ".....#######o###########################..........................########o###############o########....",
    ".....##########o###############o########..........................#########o#######################....",
    "......##########o#o#######o#o##########............................#########o#o#######o#o#########.....",
    ".......###############################..............................#############################......",
    "........#############################................................###########################.......",
    "..........#########################...................................#########################........",
    "...........#######################......................................#####################..........",
    ".............###################.........................................###################...........",
    "...............###############.............................................###############.............",
    "...................#######.....................................................#######................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 20, 1, 1);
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
    const t=frame%36,dive=pulse(t,4,11,13,21);
    rotate(car,28,68,.052*dive);
    paint(wheels);
    for(let i=0;i<4;i++){
      const a=t*PI/6+i*PI/2;
      disk(28+R(8*cos(a)),68+R(8*sin(a)),1,'o');
      disk(88+R(7*cos(a)),70+R(7*sin(a)),1,'o');
    }
    return canvas;
  };
})();
return racecar_mono;
},
function(){
const motorhome_mono = (() => {
  // キャンピングカー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const camper = { x: 0, y: 10, rows: [
    "..........................########################........................................................................",
    ".........................##########################.......................................................................",
    "..........####################################################################################............................",
    "........##################oooooooooooooooooooooooo################################################........................",
    "......#####################o#o#o#o#o#o#o#o#o#o#o#o##################################################......................",
    "....######################oooooooooooooooooooooooo####################################################....................",
    "...###########oo#ooo#ooo#############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#################..................",
    "...######oooooooooooooooo##########################ooooooooooooooooooooooooooooooooooooooooooooo#########.................",
    "..#####ooooooooooooooooooo########################ooooooooooooooooooooooooooooooooooooooooooooooooo#######................",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##################oooooooo#######...............",
    ".#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####################ooo#ooo#o######..............",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooo##ooooooooo#####..............",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooo##oooooooooo#####.............",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooo##ooooooooooo####.............",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#o#o#o#o##oo#ooo#ooo######............",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooo#ooo#oo##oooooooooooo####............",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo#o#o#o#o#o#o##oooooooooooo#####...........",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooo##ooooooooooooo####...........",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######################oo#ooo#ooo#oo####...........",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####################oooooooooooooo#####..........",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##################ooooooooooooooo#####..........",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####..........",
    "####oooooooooooooooooooooooooooooooooooooooooooooooo#####################oooooooooooooooooooooooooooooooooo#####..........",
    "####ooooooooo###############################ooooooo####ooo#ooo#ooo#ooo####ooooooooooooooooooooooooooooooooo#####..........",
    "####oooooooo#################################oooooo##ooooooooooooooooooo##ooooooooooooooooooooooooooooooooo#####..........",
    "#####ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#oo##o#o#############o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####..........",
    "####ooooooo##ooooooooooooooooooooooooooooooo##ooooo##oo###############oo##ooooooooooooooooooooooooooooooooo#####..........",
    "####ooooooo##ooooooooooooooooooooooooooooooo##ooooo##o###o#o#o#o#o#o###o##oooo###################oooooooooo#####..........",
    "####ooooooo##ooooooooooooooooooooooooooooooo##o###o##o##ooooooooooooo##o##ooo#####################o############...........",
    "#####ooo#oo##ooo#ooo#ooo#ooooooo#ooo#ooo#o#o##oo#oo##o###o#o#o#o#o#o###o##oo###o#o#o#o#o#o###o#o###o###########...........",
    "####ooooooo##oooooooooooooooooooooooooooo#oo##ooooo##o##ooooooooooooo##o##oo##oooooooooooo###oo#o###o#########............",
    "####ooooooo##ooooooooooooooooooooooooo#o#o#o##o###o##o###o#o#o#o#o#o###o##oo###ooo#ooo#ooo###o#o####o#######..............",
    "####ooooooo##ooooooooooooooooooooooooooooooo##ooooo##o##ooooooooooo#o##o##oo##o#oooooooooo####o#o###oo#####...............",
    "#####ooo#oo##ooo#ooo#ooooooo#ooo#ooo#o#o#o#o##oo#oo##o###o#o#o#o#o#o###o##oo###o#o#o#o#o#o###ooo#o###oo#####..............",
    "####ooooooo##oooooooooooooooooooo#ooo#ooo#oo##o###o##o##ooooooooo#o#o##o##oo##o#oooooooooo####o#o#o###o#####..............",
    "####ooooooo##ooooooooooooooooooo#o#o#o#o#o#o##ooooo##o###o#o#o#o#o#o###o##oo###ooo#ooo#ooo###ooo#o####oo#####.............",
    "####ooooooo##ooooooooooooooooooooooooooooooo##ooooo##o##ooooooo#o#o#o##o##oo##o#ooooooooo#####o#o#o####oo####.............",
    "#####ooo#oo##ooo#ooooooo#ooo#o#o#o#o#o#o#o#o##o###o##o###o#o#o#o#o#o###o##oo###o#o#o#o#o#o###ooo#o#o###o######............",
    "####ooooooo##oooooooooooooooo#ooo#ooo#ooo#oo##ooooo##o##ooooooo#o#o#o##o##oo##o#ooooooo#o#####o#o#o#o###oo#####...........",
    "####ooooooo##ooooooooooooo#o#o#o#o#o#o#o#o#o##ooooo##o###o#o#o#o#o#o###o##oo###ooo#ooo#o#o###ooo#o#o####oo#####...........",
    "####ooooooo##ooooooooooooooooooooooooooooooo##ooooo##o##ooooo#o#o#o#o##o##oo##o#ooooooo#o#####o#o#o#o####oo#####..........",
    "#####ooo#oo##ooooooo#ooo#o#o#o#o#o#o#o#o#o#o##oo#oo##o###o#o#o#o#o#o###o##oo###o#o#o#o#o#o###ooo#o#o#o###ooo#####.........",
    "####ooooooo##oooooooooooo#ooo#ooo#ooo#ooo#oo##ooooo##o##ooo#o#o#o#o#o##o##oo##o#ooooo#o#o#####o#o#o#o#o##ooo#####.........",
    "####ooooooo##ooooooooo#o#o#o#o#o#o#o#o#o#o#o##ooooo##o###o#o#o#o#o#o###o##oo###ooo#o#o#o#o###ooo#o#o#o####ooo#####........",
    "####ooooooo##ooooooooooooooooooooooooooooooo##ooooo##o##o#o#o#o#o#o#o##o##oo##o#ooo#o#o#o#####o#o#o#o#o####ooo#####.......",
    "#####ooo#oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#oo##o#################o##oo###o#o#o#o#o#o###o#o#o#o#o#o###o#o######......",
    "####ooooooo##oooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooooo##oo###############oo##oo##o#o#o#o#o#o#####o#o#o#o#o#o###ooo######.....",
    "####ooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o#############o#o##oo###o#o#o#o#o#o###o#o#o#o#o#o####ooo#######....",
    "####ooooooo###################################ooooo##ooooooooooooooooooo##oo##o#o#o#o#o#o#####o#o#o#o#o#o####oooo######...",
    "#####ooo#ooo#################################ooo#oo##o#o#o#o#o#o#o#o#o#o##oo#################################ooo#o######..",
    "####ooooooooo###############################ooooooo##ooooooooooooooooooo##ooo###############################ooooooo######.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo##o######oo#ooo#ooo#o##oooo#############################ooooooooo#####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo##oo#####oooooooooooo##ooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#######o#o#o#o#o#o##oo#o#o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooo##ooooooo######oooooooooooooooooooooooooooooo#####",
    "####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####",
    "#####o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o###o#o#############o#o###o#o#o#o#o#o#o#o#########o#o#o#o#o##############",
    "####o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o##oo##############ooo##o#o#o#o#o#o#o###############o#o#o###ooooo#######",
    "####oo#o#o#o#o#o#####################o#o#o#o#o#o#o###o###oooooooooo##o#o###o#o#o#o#o#####################o###ooooooo######",
    "####o#####o#o#o#######################o#o#o#o#o#o#o##oo##oooooooooo##ooo##o#o#o#o#o#######################o##ooooooo######",
    "#####################################################o###o#o#o#o#o###o#o#####################################ooooooo######",
    "####o#####o###############################o#o#o#o#o##oo##oooooooooo##ooo##o#o#o##############################ooooooo######",
    "####o################################################o###o#ooo#ooo###o#o######################################ooooo#######",
    "####o#################o#o#o#o#o#############o#o#o#o##oo###o#o#o#o#o##ooo##o#o#############o#o#o#o#o#######################",
    "#####################o#o#o#o#o#o###########o#o#o#o###o###############o#o###o#o###########o#o#o#o#o#o######################",
    "####o#o#o#########o#o#o#o#o#o#o#o#o#########o#o#o#o##ooo############oooo##o#o#########o#o#o#o#o#o#o#o#o#########o#ooo#####",
    "####ooooo########ooooooooooooooooooo########ooooooo##o#ooo#ooo#ooo#ooo#o##ooo########ooooooooooooooooooo########ooooo#####",
    "####oo###############################################ooooooooooooooooooo############################################o#####",
    "#####################################################o#o#o#o#o#o#o#o#o#o##################################################",
    "######################################################ooooooooooooooooo###################################################",
    "######o#######ooooooooooooooooooooooooo#######oooooo#####################oo#######ooooooooooooooooooooooooo#######oo######",
    "##############o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###################o#########o#o#o#o#o#o#o#o#o#o#o#o#o###############",
    ".############o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####.",
    ".#############o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o##############.",
    "..######################################################################################################################..",
    "...###################################################################################################################....",
    "....#################################################################################################################.....",
    ".....##############################################################################################################.......",
    ".......####################################################################################################..#####........",
    ".........#...................#########################################################################.........#..........",
    ".........................................................................#########################........................"
  ] };

  const wheels = { x: 9, y: 70, rows: [
    "..............#######.............................................................#######..............",
    "...........#############.......................................................#############...........",
    ".........#################...................................................#################.........",
    "........#########o#########.................................................#########o#########........",
    "......########o#o############.............................................########o#o############......",
    ".....######ooo#o###o###o######...........................................######ooo#o###o###o######.....",
    "....######o####################.........................................######o####################....",
    "....####oo###o#######o###o#####.........................................####oo###o#######o###o#####....",
    "...#####o#######################.......................................#####o#######################...",
    "..#####o#######ooooo#######o#####.....................................#####o#######ooooo#######o#####..",
    "..####o#######o#####o############.....................................####o#######o#####o############..",
    ".####oo#####o#########o######o####...................................####oo#####o#########o######o####.",
    ".#################################...................................#################################.",
    ".####o#o##o#############o##o######...................................####o#o##o#############o##o######.",
    "####o#####o#############o##########.................................####o#####o#############o##########",
    "####oo###o######oo#######o###o#####.................................####oo###o######oo#######o###o#####",
    "####o###########o#o################.................................####o###########o#o################",
    "###oo####o#####ooo#o#####o#####o###.................................###oo####o#####ooo#o#####o#####o###",
    "####o###########o#o################.................................####o###########o#o################",
    "####oo###o#######o#######o###o#####.................................####oo###o#######o#######o###o#####",
    "####o#####o#############o##########.................................####o#####o#############o##########",
    ".####o#o##o#############o##o######...................................####o#o##o#############o##o######.",
    ".#################################...................................#################################.",
    ".####o######o#########o######o####...................................####o######o#########o######o####.",
    "..############o#####o############.....................................############o#####o############..",
    "..#####o#######ooooo#######o#####.....................................#####o#######ooooo#######o#####..",
    "...#############################.......................................#############################...",
    "....#####o###o#######o###o#####.........................................#####o###o#######o###o#####....",
    "....###########################.........................................###########################....",
    ".....######o###o###o###o######...........................................######o###o###o###o######.....",
    "......#######################.............................................#######################......",
    "........#########o#########.................................................#########o#########........",
    ".........#################...................................................#################.........",
    "...........#############.......................................................#############...........",
    "..............#######.............................................................#######.............."
  ] };

  const curtains = { x: 13, y: 36, rows: [
    ".##############.##############.",
    "#o#o#o#o#o#o#o###o#o#o#o#o#o###",
    "##o#o#o#ooo#o###o#o#ooo#o#o#o##",
    "#o#o#o#ooo#o#####o#o#o#o#o#o###",
    "##o###ooo#o###..##o##oo###o####",
    "#o#o#o#o#o#o##..###o#ooo#o#o###",
    "##o#o#o#o#o##....###o#ooo#o#o##",
    "#o#o#ooo#o###....##o#o#o#o#o###",
    "##o##oo#####......####o#o#o####",
    "#o#ooo#o###........##o#ooo#o###",
    "##o#o#o#o#..........##o#ooo#o##",
    "#o#ooo#o##..........###o#ooo###",
    "#########............##########",
    "#######................########",
    "#######................########",
    "#o#o#o#................##o#o###",
    "##oo####..............####o####",
    "#o#o#o##..............#o#ooo###",
    "##o#o#o##............###ooo#o##",
    "#o#ooo###............##o#o#o###",
    "##o##oo##............#o##oo####",
    "#o#o#o#o##..........###o#o#o###",
    "##o#o#o#o#..........##o#o#o#o##",
    "###########.........###########",
    ".#########...........#########."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 21, 1, 1);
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

  const { round:R, sin, cos, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,bob=R(2*sin(t*PI/12));
    paint(camper,0,bob);
    paint(wheels);
    const sway=sin(t*PI/24);
    paint(curtains,0,0,(x,y,c)=>dot(x+R(abs(y-37)*sway*.12),y+bob,c));
    for(let i=0;i<3;i++){
      const a=PI*(t/6+i*2/3);
      for(const x of [26,94])disk(x+R(5*cos(a)),87+R(5*sin(a)),1,'o');
    }
    return canvas;
  };
})();
return motorhome_mono;
},
function(){
const handtruck_mono = (() => {
  // 二輪運搬車　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rear = { x: 49, y: 81, rows: [
    "..............#########..............",
    "...........###############...........",
    ".........###################.........",
    "........#####################........",
    ".......######o###o###o########.......",
    "......#########################......",
    ".....####o#o#o#o#o#o#o#o#o#o####.....",
    "....#############################....",
    "...######o###o###########o###o####...",
    "..################o################..",
    "..###o#o#o#####o#o#o#o#####o#o#o###..",
    ".#############o#o#o#o#o#############.",
    ".####o#######o#o#o#o#o#o#####o######.",
    ".###########o#o#######o#o###########.",
    "#####o#o###o#o#########o#o###o#o#####",
    "##########o#o###########o#o##########",
    "#####o#####o#############o###o###o###",
    "##########o#o###########o#o##########",
    "###o#o###o#o#############o#o###o#o###",
    "##########o#o###########o#o##########",
    "#####o#####o#############o###o###o###",
    "##########o#o###########o#o##########",
    "#####o#o###o#o#########o#o###o#o#####",
    ".###########o#o#######o#o###########.",
    ".####o#######o#o#o#o#o#o#####o######.",
    ".#############o#o#o#o#o#############.",
    "..###o#o#o#####o#o#o#o#####o#o#o###..",
    "..################o################..",
    "...######o###o###########o###o####...",
    "....#############################....",
    ".....####o#o#o#o#o#o#o#o#o#o####.....",
    "......#########################......",
    ".......######o###o###o########.......",
    "........#####################........",
    ".........###################.........",
    "...........###############...........",
    "..............#########.............."
  ] };

  const rail = { x: 16, y: 2, rows: [
    "........###############..............###############..................................................",
    ".....#####################........#####################...............................................",
    "....########################.....########################.............................................",
    "...##########################...##########################............................................",
    "..#######################o####.############################...........................................",
    ".#####ooooooooooooooooo###o#######ooooooooooooooooo###o#o###..........................................",
    ".##########################o###########################o#####.........................................",
    ".###o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o###o#o###........................................",
    "###########################o#o###########################o#o###.......................................",
    ".###o###o###o###o###o#o###o#o#o###o###o###o###o###o#o###o#o####.......................................",
    ".##########################o###########################o###o####......................................",
    ".#######o###o###o###o#o###o#o#o###o###o###o###o###o###o#o#o#o###......................................",
    "..#######################o#o#o#o#######################o#o######......................................",
    "...#####################o#o#o#o#o#####################o#o#o#o####.....................................",
    "....###################o###o#######################oo##o###o#####.....................................",
    ".....#################ooo#o#o#o#o###################o#o#o#o######.....................................",
    "........###############o#o#o#o######.##############ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o######.....................................",
    "...................####o#o#o#o#####################ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o#o####.....................................",
    "...................####o###o#######o#ooo#ooo#ooo###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o##oooooooooooooo###o#o#o#o######.....................................",
    "...................####o#o#o#o#####o#o#o#o#o#o#o###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o####.....................................",
    "...................####o###o#######o###o###o###o###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o######.....................................",
    "...................####o#o#o#o#####################ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o####.....................................",
    "...................####o###o#######################oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o#####################ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o#o####.....................................",
    "...................####o###o#######################oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o##oooooooooooooo###o#o#o#o######.....................................",
    "...................####o#o#o#o#####ooo#ooo#ooo#oo##ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o####.....................................",
    "...................####o###o#######o###o###o###o###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o######.....................................",
    "...................####o#o#o#o#####o#o#o#o#o#o#o###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o####.....................................",
    "...................####o###o#######################oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o######.....................................",
    "...................####o#o#o#o#####################ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o#o####.....................................",
    "...................####o###o#######################oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o######.....................................",
    "...................####o#o#o#o#####ooo#ooo#ooo#oo##ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o##oooooooooooooo###o#o#o#o#o####.....................................",
    "...................####o###o#######o###o###o###o###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o######.....................................",
    "...................####o#o#o#o#####o#o#o#o#o#o#o###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o####.....................................",
    "...................####o###o#######################oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o#####o###o###o#####o#o#o#o######.....................................",
    "...................####o#o#o#o#####################ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###################o#o#o#o#o####.....................................",
    "...................####o###o########............###oo##o###o#####.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o######.....................................",
    "...................####o#o#o#o######............###ooo#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###............####o#o#o#o#o####.....................................",
    "...................####o###o#######################oo##o###o#####.....................................",
    "...................###ooo#o######################################.....................................",
    "...................####o#o###########################################.................................",
    "...................###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..............................",
    "...................####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..........................",
    "...................###oo####o#ooooooooooooooooooooooooooooo#o#o#o#o############.......................",
    "...................####o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o############....................",
    "...................###oo##o#o#o#o#ooooooo#ooooo#ooooo#ooooo#ooooooo#o#o#o############.................",
    "...................####o###o#o#o#o#o#o#o#o#o###o###o#o#o###o###o#o#o#o#o#o#o#############.............",
    "...................###o###o#o#o#o#o#o#ooooooo#o#ooo#o#ooo#o#ooo#o#ooooooooo#o#o#############..........",
    "....................#####o#o#o#o#o#o#o#o#o#ooo#o#o#ooo###o#o#o#ooo###o#ooo#ooo#o#o#o##########........",
    "....................######o#o#o#o#o#o#o#o#ooooooooo#ooooo#ooooo#ooooo#ooooooooooo#o#o#o########.......",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".....................###o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o####.....",
    "......................#####o#o#o#o#o#o#o#o#o#o#o##################################################....",
    ".......................#####o#o#o#o#o#o#o#o#o#o####################################################...",
    "........................#####o#o#o#o#o#o#o#o#o#o####################################################..",
    ".........................#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...............................######################################################################.",
    "................................####################################################################..",
    "..................................#################################################################...",
    "...................................###############################################################...."
  ] };

  const wheel = { x: 21, y: 77, rows: [
    "..................#########..................",
    "...............###############...............",
    "............#####################............",
    "...........#######################...........",
    ".........########o###o###o###o######.........",
    "........##########o#o#o#o#o##########........",
    ".......####o#o#ooooo#o#o#ooooo#o#o####.......",
    "......########o###############o########......",
    ".....####o###o###############o#o#o######.....",
    "....########o#########o##################....",
    "....###o#ooo######ooooooooo######o#o#o###....",
    "...#############o#o#o###o#o#o#############...",
    "..#######o####oooo#########oooo######o#####..",
    "..######o#####oo##############oo###########..",
    "..###o#o#o##ooo###############ooo##o#o#o###..",
    ".#####o#####o###################o###########.",
    ".####oo####oo###################oo###o######.",
    ".#####o####oo#######o#o#o#######o###########.",
    "###o#ooo##oo#######ooooo#o#######oo##o#o#o###",
    "##########o#######ooooo#o#########o##########",
    "#####o####oo#####ooooooo#o#######oo##o###o###",
    "##########oo######ooooo#o#########o##########",
    "###o#o###oo######ooooooo#o#o######oo###o#o###",
    "##########o#######o#o#o###########o##########",
    "#####o####oo#####o#o#o#o#o#o#####oo##o###o###",
    "##########oo######o#o#o###########o##########",
    "###o#o#o##oo#######o###o#########oo##o#o#o###",
    ".###########o###########o#######o###########.",
    ".####o#####oo###################oo###o######.",
    ".###########o##################oo###########.",
    "..###o#o#o##ooo###############ooo##o#o#o###..",
    "..############o###############o############..",
    "..#######o####oooo#########oooo######o#####..",
    "...#############o#ooo##oo#ooo#############...",
    "....###o#o#o######ooooooooo######o#o#o###....",
    "....##################o##################....",
    ".....####o###o###############o###o######.....",
    "......#################################......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........#############################........",
    ".........########o###o###o###o######.........",
    "...........#######################...........",
    "............#####################............",
    "...............###############...............",
    "..................#########.................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 19, 1, 1);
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
    const t=frame%60,a=-.268*pulse(t,5,21,27,46);
    paint(rear);
    rotate(rail,43,99,a);
    paint(wheel);
    for(let i=0;i<4;i++){
      const phase=i*PI/2+a;
      disk(43+R(9*cos(phase)),99+R(9*sin(phase)),1,'o');
    }
    return canvas;
  };
})();
return handtruck_mono;
}
]);
