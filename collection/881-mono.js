window.pixelBatch("881-mono",[
function(){
const car_mono = (() => {
  // 乗用車　12fps・24コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const carBody = { x: -1, y: 16, rows: [
    ".............................................#############################....................................................",
    "........................................#####################################.................................................",
    "....................................###########################################...............................................",
    "..................................#################o#o#o#o#o#o#o#o#o############..............................................",
    "................................############o###o###o###o###o###o###o###o#########............................................",
    "..............................#########o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#######...........................................",
    ".............................#######o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####..........................................",
    "............................#####o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####.........................................",
    "..........................######o#oooooooo##################################o###o#####........................................",
    ".........................######oooooo########################################o#o#o#####.......................................",
    "........................####o#ooooo###################o#o#o#o#o#o#o#o#########o#o#o#####......................................",
    ".......................####o#oooo#######ooooooo######ooooooooooooooooooooo#####o#o#o#####.....................................",
    "......................######oooo####o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#####o###o#####....................................",
    "......................###o#oooo###ooooooooooooo######ooooooooooooooooooooooooo#####o#o#####...................................",
    ".....................#####oooo####o#o#ooooooo#o#######o#o#o#o#o#o#o#o#ooooooooo#####o#o#####..................................",
    "....................#####oooo###ooooooooooooooo######oooooooooooooooooooooooooooo####o#o#####.................................",
    "...................#####oooo####o#o#ooooooo#o#o#######o#o#o#o#o#o#o#ooooooooooo#o#######o####.................................",
    "..................#####o#oo###ooooooooooooooooo######oooooooooooooooooooooooooooooo####o#o####................................",
    "..................####o#oo####o#o#ooooooo#o#o#o#######o#o#o#o#o#o#ooooooooooo#o#o#o#####o#o####...............................",
    ".................####o#oo###ooooooooooooooooooo######oooooooooooooooooooooooooooooooo####o#o####..............................",
    ".................###o##o####o#o#ooooooo#o#o#o#o#######o#o#o#o#o#ooooooooooo#o#o#o#ooo###o###o###..............................",
    "................#####ooo##ooooooooooooooooooooo######ooooooooooooooooooooooooooooooooo###o#o#####.............................",
    "................####o#o###o#o#ooooooooo#o#o#o#o#######o#o#o#o#ooooooooooo#o#o#o#ooo#o#o###o#o#####............................",
    "...............####o#o###oooooooooooooooooooooo######ooooooooooooooooooooooooooooooooooo###o#o####............................",
    "...............#####o###o#o#ooooooooo#o#o#o#o#o#######o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o###o######...........................",
    "..............#####oo###ooooooooooooooooooooooo######oooooooooooooooooooooooooooooooooooo####o#o####..........................",
    ".............#####o#####o#ooooooooo#o#o#o#o#o#o#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o###..........................",
    ".............####o#o##ooooooooooooooooooooooooo######ooooooooooooooooooooooooooooooooo#########o#####.........................",
    ".............###o#####o#ooooooooo#o#o#o#o#o#o#o#######o#ooooooooooo#o#o#o#o#o#o#o#o#o###########o#######......................",
    "............#####o###oooooooooooooooooooooooooo######ooooooooooooooooooooooooooooooo###oooooo####o##########..................",
    "...........#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o############...............",
    ".........######o####ooooooooooooooooooooooooooo######ooooooooooooooooooooooooooooooo##oo#ooo#o###o#o#o############............",
    "........########o#####################################################################o#o#o#o###o###o###o###########..........",
    ".......######o#o#o#####################################################################ooo#oo####o#o#o#o#o#o#########.........",
    "......####o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#######........",
    ".....####o#o#o#o#ooooooooooooooooooooooooo#o#o#o###ooooooooooooooooooooooooooooooooooo#########o#o#o#o#o#o#o#o#o#o#####.......",
    "....####o###o#ooo###o###o###o###o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o###o###o###o#######......",
    "...####o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo#o#o#o#o#####.....",
    "..####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####....",
    ".####o#o#o#o#ooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    ".###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######...",
    "###############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############..",
    "#####ooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo#####..",
    "####ooooooooo##ooooooooooooooooooo#o#o#o#o#o#o#o###o#o#o#oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#####.",
    "#####ooooooo####o#o#o#o#o#o#o###o###o###o###o#######o####oooooooooo#o###o###o###o###o###o###o###o###o###o###o#oooooooooo#####.",
    "#####o#o#o#o###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooo#####.",
    "######o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo####.",
    "#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo####.",
    "################o###o###o###o###o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooooooo#####",
    "#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###ooooooooooooo####",
    "######o###o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o#o#oooooooooooooo####",
    "#####o#o#o#o###o#o#o#o#o#############o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o##oooooooooooooo####",
    "################o###o###################o###o#######o###o###o###o###o###o###o###o#######################o##oo#o#o#o#o#oooo####",
    "###o###o#o#o###o#o#o#####################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o##oo#ooo#ooo#oo#####",
    "##############o#o#o#######################o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#oooooooooooo######",
    "###o#o#######o#o#o#########################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o###############o####",
    "####o###o###o###o###########################o#######o###o###o###o###o###o###o###########################################o#####",
    "###o#o#o#o#o#o#o#############################o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o###############################o#####o#o#o#o#o###########################################################o#####",
    "###o#o#o#o#o#o#################################o###o#o#o#o#o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o####",
    "####o#########################################################################################################################",
    "###############################################o###o###o###o###o###o###o###o##################################################",
    "##################################################################################################################o#o#o#o#####",
    "###oooooooo########################################oooooooooooooooooooooooo#####################################oooooooooo####",
    "####o#o#o#o#####################################################################################################o#o#o#o#o#####",
    "###ooo#ooo######################################################################################################oooooooooo####",
    "####o#o#o#o#####################################################################################################o#o#o#o#o#####",
    "###oooooooo######################################o#o#o#o#o#o#o#o#o#o#o#o#o#######################################oooooooo#####",
    "#############################################################################################################################.",
    "###################################################o###o###o###o###o###o#######################################o############..",
    "####o#o#######################################################################################################o#o#o#o#o####...",
    "###o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o####....",
    ".#######o###o###################################o###o###o###o###o###o###o#######################################o########.....",
    "..######################################################################################################################......"
  ] };

  const wheel = { x: -16, y: -16, rows: [
    "................#................",
    "...........###########...........",
    ".........###############.........",
    ".......###################.......",
    "......#########o#o#########......",
    ".....#######o#o####oo#######.....",
    "....#####o#o#################....",
    "...#####o#####################...",
    "...###########################...",
    "..############ooo#oo###########..",
    "..#########o#o#o#o#o#o#########..",
    ".#########ooooooooooooo#########.",
    ".##########o#o#o#o#o#o##########.",
    ".#########ooo######oo#oo########.",
    ".########o#o#########o#o########.",
    ".########oooo#######oooo########.",
    "#########o#o#########o#o#########",
    ".#########ooo#######o#oo########.",
    ".########o#o#########o#o########.",
    ".########ooooo#####ooooo########.",
    ".##########o#o#o#o#o#o##########.",
    ".#########ooo#ooo#ooo#o#########.",
    "..#########o#o#o#o#o#o#########..",
    "..###########ooooooo###########..",
    "...###########################...",
    "...###########################...",
    "....#########################....",
    ".....#######################.....",
    "......#####################......",
    ".......###################.......",
    ".........###############.........",
    "...........###########...........",
    "................#................"
  ] };

  const spokes = { x: -8, y: -8, rows: [
    "......o..........",
    ".....ooo.........",
    ".....oooo........",
    "......ooo........",
    ".......ooo.......",
    "........o......#.",
    "........o....####",
    "....#..ooo..####.",
    "..####ooooo####..",
    ".####..ooo..##...",
    "####....o........",
    ".##.....#........",
    ".......###.......",
    ".......####......",
    "........###......",
    ".........###.....",
    "..........#......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 23, 1, 1);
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
    const t=frame%24,y=R(1.65*sin(t*PI/3));
    paint(carBody,0,y);
    for(const x of [29,91]){
      paint(wheel,x,84);
      rotate(spokes,0,0,t*PI/6,x,84);
    }
    return canvas;
  };
})();
return car_mono;
},
function(){
const truck_mono = (() => {
  // トラック　12fps・30コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chassis = { x: 1, y: 73, rows: [
    "..###################################################################################################################..",
    ".#####################################################################################################################.",
    "#######################################################################################################################",
    "#######################################################################################################################",
    "#######################################################################################################################",
    "#######################################################################################################################",
    "#######################################################################################################################",
    "#######################################################################################################################",
    "#oooooo################################################################################################################",
    "#oooooo################################################################################################################",
    "#oooooo################################################################################################################",
    "#oooooo################################################################################################################",
    "####oooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#####################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooo#o#o####################################################",
    "####oooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#####################################################",
    "##############################################o###o###o###o###o###o####################################################",
    "###############################################o#o#o#o#o#o#o#o#o#o#####################################################",
    ".#############################################o#o#o#o#o#o#o#o#o#o#o###################################################.",
    "..#############################################o#o#o#o#o#o#o#o#o#o###################################################..",
    "...........................................###o###o###o###o###o###o###.................................................",
    "...........................................###########################.................................................",
    "............................................#########################..................................................",
    ".............................................#######################..................................................."
  ] };

  const box = { x: -1, y: 11, rows: [
    "...#####################################################################...",
    "..#######################################################################..",
    ".#########################################################################.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "##o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###oooo#############################################################oooo###",
    "####o#################################################################o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##oooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#ooooooo#oooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###ooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooooo###o####",
    "###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo###",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "###o#oo#############################################################oo#o###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#########################################################################.",
    "..#######################################################################..",
    "...#####################################################################..."
  ] };

  const cab = { x: 70, y: 21, rows: [
    ".........##########################......................",
    ".......###############################...................",
    ".....##################################..................",
    "....#############o###o###o###o##########.................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "..#####o###o###o###o###o###o###o###o######...............",
    ".#####o#o#ooooooooooooooooooooooooo#o#o####..............",
    ".####o###oooooooooooooooooooooooooo##o#####..............",
    ".###o#o#ooooooooooooooooooooooooooooo#o#o###.............",
    "#######ooooo###o###o###o###o###o#ooooo#o#####............",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####...........",
    "#####o#ooo###o###o###o###o###o###o##oo###o####...........",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "###o###oo##o###o###o###o###o###o###o###o#######..........",
    "####o#o#o###########################o#o#o#o####..........",
    "#####o###############################o###o######.........",
    "####o#o###o#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o###.........",
    "###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.........",
    "####o#o###oooooooooooooooooooooooooo####o#o#o####........",
    "#####o#####o#o#o#o#o#o#o#ooooooooo#o#####o###o###........",
    "####o#o###o#ooooooooooooooooooooooo#o###o#o#o####........",
    "###o###o###o#o#o#o#o#o#ooooooooo#o#o#######o######.......",
    "####o#o###oooooooooooooooooooooooooooo##o#o#o#####.......",
    "#####o#####o#o#o#o#o#ooooooooo#o#o#o#o###o###o####.......",
    "####o#o###o#ooo#ooo#ooooooooooo#ooo#oo####o#o#o###.......",
    "###o###o###o#o#o#o#ooooooooo#o#o#o#o#o#####o#######......",
    "####o#o###ooooooooooooooooooooooooooooo###o#o#o####......",
    "#####o#####o#o#o#ooooooooo#o#o#ooo#o#o#######o#####......",
    "####o#o###o#ooo#ooooooooooo#ooooooo#ooo############......",
    "###o###o###o#o#ooooooooo#o#o#ooo#o#o#o#o###########......",
    "####o#o###oooooooooooooooooooooooooooooo##ooo#oo###......",
    "#####o#####o#ooooooooo#o#o#ooo#o#o#o#o#o###o#o#o####.....",
    "####o#o###o#ooooooooooo#ooooooo#ooo#ooo###ooooo#####.....",
    "###o###o###ooooooooo#o#o#ooo#o#o#o#o#o#o###o#o#o####.....",
    "####o#o###oooooooooooooooooooooooooooooo##ooo#oo####.....",
    "#####o#####ooooooo#o#o#ooo#o#o#o#o#o#o#o###o#o#o####.....",
    "####o#o###o#ooo#ooo#ooooooo#ooo#ooo#ooo###ooooo#####.....",
    "###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####....",
    "####o#o###################################ooo#oo#####....",
    "#####o#####################################o#o#o######...",
    "####o#o#o#########################################o####..",
    "###o###oooooooooooooooooooooooooooooooooo##########o###..",
    "####o#ooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    "#####o##oooooooooooooooooooooooooooooooooooooooo#o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o###o###############o###o###o###o###o###o#############",
    "####o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o##############",
    "#####o###o###########o###o###o###o###o###o###oooooo######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo#####",
    "###o###o###o###o###o###########o###o###o####oooooooo#####",
    "####o#o#o#o#o#o#o###############o#o#o#o#o###oooooooo#####",
    "#####o###o###o###################o###o###o##oooooooo#####",
    "####o#o#o#o#o#####################o#o#o#o###oooooooo#####",
    "###o###o###o#######################o###o####oooooooo#####",
    "####o#o#o#o#o#o######.....##########o#o#o###o#ooo#oo#####",
    "#####o###o###o####...........########o###o###o#o#o#######",
    "####o#o#o#o#o####..............#######o#o#o##############",
    "###o###o###o####................#######o###o#############",
    "####o#o#o#o#####................########o#o#o#o#o#o#o####",
    "#####o###o#####..................########################",
    "####o#o#o#o####...................####o##################",
    "###o###o######....................#######o#o#o#o#o#o#####",
    "####o#o#o#o###....................####o###ooooooooooo####",
    "#####o###o####.....................######o#o#o#o#o#o#####",
    "##############.....................###o###o#o#o#o#o#o####",
    ".############......................######o#o#o#o#o#o#####",
    "..##########........................######ooo#ooo#ooo###.",
    "...########..........................###################.",
    "......................................#################..",
    "........................................##############..."
  ] };

  const tire = { x: -16, y: -16, rows: [
    "................#................",
    "...........###########...........",
    ".........###############.........",
    ".......#########o#########.......",
    "......#########o###########......",
    ".....###########o###########.....",
    "....#########################....",
    "...#####o###############o#####...",
    "...####o###############o######...",
    "..######o#####o#o#o#####o######..",
    "..#########o#o#o#o#o#o#########..",
    ".#########o#o#######o#o#########.",
    ".##########o####o####o##########.",
    ".#########o###oo#oo###o#########.",
    ".########o###o#####o###o########.",
    ".###o#####o##o#####o##o#####o###.",
    "###o#####o##o#######o##o###o#####",
    ".###o#####o##o#####o##o#####o###.",
    ".########o###o#####o###o########.",
    ".#########o###oo#oo###o#########.",
    ".##########o####o####o##########.",
    ".#########o#o#######o#o#########.",
    "..#########o#o#o#o#o#o#########..",
    "..######o#####o#o#o#####o######..",
    "...####o###############o######...",
    "...#####o###############o#####...",
    "....#########################....",
    ".....###########o###########.....",
    "......#########o###########......",
    ".......#########o#########.......",
    ".........###############.........",
    "...........###########...........",
    "................#................"
  ] };

  const lug = { x: -7, y: -9, rows: [
    ".....ooooo.....",
    "....ooooooo....",
    ".....ooooo.....",
    "......ooo......",
    "......ooo......",
    "...............",
    "###.........###",
    "###.........###",
    "###.........###",
    "...............",
    "...............",
    "...............",
    "...............",
    "..###.....###..",
    "..###.....###..",
    "..###.....###.."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 24, 1, 1);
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
    const t=frame%30;
    paint(chassis);
    paint(box,0,R(2*sin((t-1)*PI/5)));
    paint(cab,0,R(2*sin((t+1)*PI/5)));
    for(const x of [24,94]){
      paint(tire,x,88);
      rotate(lug,0,0,t*PI/5,x,88);
    }
    return canvas;
  };
})();
return truck_mono;
},
function(){
const train_mono = (() => {
  // 電車　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wheel = { x: -11, y: -11, rows: [
    "...........#...........",
    ".......#########.......",
    ".....#############.....",
    "....###############....",
    "...#################...",
    "..###################..",
    "..#########o#########..",
    ".#######o#o#o#o#######.",
    ".######oooo#oooo######.",
    ".#######o#####o#######.",
    ".######oo#####oo######.",
    "######o#########o######",
    ".######oo#####oo######.",
    ".#######o#####o#######.",
    ".######oooo#oooo######.",
    ".#######o#o#o#o#######.",
    "..#########o#########..",
    "..###################..",
    "...#################...",
    "....###############....",
    ".....#############.....",
    ".......#########.......",
    "...........#..........."
  ] };

  const rim = { x: -5, y: -6, rows: [
    ".....oo....",
    "...ooooo...",
    ".oooooo....",
    "ooooo......",
    ".oo........",
    ".....o.....",
    "....ooo....",
    ".....o##...",
    ".....####..",
    "......####.",
    ".......####",
    ".........#."
  ] };

  const coach = { x: -3, y: 23, rows: [
    "..............########################......................................########################................................",
    ".............##########################....................................##########################...............................",
    "............############################..................................############################..............................",
    "............####o#o#o#o#o#o#o#o#o#o#o###..................................####o#o#o#o#o#o#o#o#o#o#o###..............................",
    "............###o###o###o###o###o###oo###..................................###o##oo##oo##oo##oo##oo####..............................",
    "............######o###o###o###o###o#o###..................................######o###o###o###o###o#o###..............................",
    "..........#####o##oo##oo##oo##oo##oo#########################################o###o###o###o###o###oo########.........................",
    ".......########################################################################################################.....................",
    "......############################################################################################################..................",
    ".....#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.................",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...............",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..........",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############o#o#o#####........",
    "###o###############################################################################################################oooooo####.......",
    "####################################################################################################o###o###o#######o#o#o#####......",
    "###o#################################################################################################o#o#o#o#o#o#####oooooo###......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#o#o####.....",
    "###oooooooooooooooooooooooooo##############ooooooooooooooooooooo##############oooooooooooooooooooo###o#o#o#o#o#o#o#o###ooooo###.....",
    "####o#o#o#################o#o#o#o#o###o#o###o#################o###o#o###o#o#o#o#################o###o###o###o###o###o###o#o#####....",
    "###oooooo##################oo#o###o##o###o#o##################oo#o###o##o###o#o##################o###o#o#o#o#o#o#o#o#o###oooo###....",
    "####o#o#o###o#o#o#o#ooo#o###o#########o#######o#o#o#o#o#o#o###o###o#######o###o###o#o#o#o#ooo#o#######o###o###o##ooo##o###o#o####...",
    "###oooooo##o#ooo#ooooooo###oo##o#o####oo###o##oo#ooo#ooooooo##oo##oo#####o#o##o##ooo#ooo#oooooo##o###o#o#o#o#o#ooooooo####ooo####...",
    "####o#o#o###o#o#o#ooooo#o###o##oo#####o#o#####o#o#o#o#ooo#o###o###o#o####oo###o###o#o#o#ooooo#o#####o###o###o##ooooooo####o#o####...",
    "###oooooo##ooo#ooooooo#oo##oo##o#o####oo###o###ooo#ooooooo#o##oo##oo#####o#o##o##o#ooo#ooooooo###o###o#o#o#o#ooooooooo#o###ooo####..",
    "####o#o#o###o#o#ooooo#o#o###o##o######o#######o#o#o#ooo#o#o###o###o######oo###o###o#o#ooooo#o#o#######o###o##ooooooo##o#####o#####..",
    "###oooooo##o#ooooooo#ooo###oo##o#o####oo###o##oo#ooooooo#ooo##oo##oo#####o#o##o##ooo#ooooooo#oo##o###o#o#o#ooooooooo#o#o####ooo###..",
    "####o#o#o###o#ooooo#o#ooo###o##oo#####o#o#####o#o#ooooo#o#o###o###o#o####oo###o###o#ooooo#o#ooo#####o###o##ooooooo##o###o###o#o###..",
    "###oooooo##o#ooooo#o#ooo###oo##o#o#####o###o###o#ooooo#o#o#o##oo###o#####o#o##o##o#ooooo#o#ooo###o###o#o#ooooooooo#o#o#ooo##ooo####.",
    "####o#o#o####ooo##o##oo#####o#########o#######o#ooo###o#o#o###o###o#######o###o###ooooo###oo##o#######o##ooooooo##o###oo######o####.",
    "###oooooo##ooooo#o#ooo#o###oo##o#o#####o###o###ooo#o#o#o#o#o##oo###o#####o#o##o##ooooo#o#ooo#o###o###o#ooooooooo#o#o#ooo#o###ooo###.",
    "####o#o#o##oooo#o#ooo#o#o###o###o#####o#o#####ooo#o#o#o#o#o###o###o#o#####o###o##oooo#o#ooo#o#o#####o#oooooooo##o###oo##o#####o####.",
    "###oooooo##ooo#o#ooo#o#o###oo##o#o#####o###o###o#o#o#o#o#o#o##oo###o#####o#o##o##ooo#o#ooo#o#o###o###o#ooooooo#o#o#ooo#o#o###ooo###.",
    "####o#o#o#####o##oo###o#####o#########o#######o###o#o#o###o###o###o#######o###o###o###oo##o###o#######oooooo##o###oo##o###o###o####.",
    "###oooooo##o#o#o#o#o#o#o###oo##o#o#####o###o###o#o#o#o#o#o#o##oo###o#####o#o##o##o#o#o#o#o#o#o###o###o#ooooo#o#o#o#o#o#o#o####oo####",
    "####o#o#o###o#o#o#o#o#o#o###o###o#####o#o#####o#o#o#o#o#o#o###o###o#o#####o###o###o#o#o#o#o#o#o#####o##ooo##o###o###o###o#####o#####",
    "###oooooo##################oo#o###o##o###o#o##################oo#o###o##o###o#o##################o###o#ooo#o#o#o#o#o#o#o#o#o##oo####",
    "####o#o#o#################o#o#o#o#o###o#o###o#################o###o#o###o#o#o#o#################o#####oo##o###o###o###o###o###o#####",
    "###oooooooooooooooooooooooooo#ooooo##ooooo#ooooooooooooooooooooo#ooooo##ooooo#oooooooooooooooooooo#############################o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###############################",
    "###ooo#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#############################o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###################################",
    "###oooooooooooooooooooooooooo#ooooo##ooooo#ooooooooooooooooooooo#ooooo##ooooo#ooooooooooooooooooooo###########################oo####",
    "####o#######o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o###o###o#############################o#####",
    "###oo##o#o###o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####o####o#o#o#ooo####",
    "####o#ooo#o#####################################################################################################ooooo#########o#####",
    "###oo##ooo###o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o#o#ooo####",
    "####o###o###o###o###o###o###o###o#######o###o###o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o##ooooooo##o###o#o#####",
    "###oo##o#o###o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o#o#ooo####",
    "####o#o###o#####################################################################################################ooooo#########o#####",
    "###oo##o#o########################################################################################################o##########ooo####",
    "####o###o###################################################################################################################o#o#####",
    "###ooo#####oooooooooooooooooo#ooooo##ooooo#ooooooooooooooooooooo#ooooo##ooooo#oooooooooooooooooooooooooooooooooooo#ooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oooooooooooooooooooooooooo#ooooo##ooooo#ooooooooooooooooooooo#ooooo##ooooo#oooooooooooooooooooooo#ooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oooooooooooooooooooooooooo#oooooooooooo#ooooooooooooooooooooo#oooooooooooo#ooooooooooooooooooooooo#########################oo####",
    "####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o####.",
    "####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####.",
    ".#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oooooooooooooo##o#####..",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "...##############################################################################################################################...",
    "....############################################################################################################################....",
    ".....##########################################################################################################################.....",
    "......###########################################o#o#o#o###o#o#o#o#o###o#o#o#o################################################......",
    ".............................................####################################...................................................",
    ".............................................####o#o#o#o###o#o#o#o#o###o#o#o#o###...................................................",
    ".............................................###o###o#######o###o#######o###o####...................................................",
    ".............................................####o#o#o#o###o#o#o#o#o#o#o#o#o#o###...................................................",
    ".............................................####################################...................................................",
    "..............................................##################################....................................................",
    "...............................................################################....................................................."
  ] };

  const wire = { x: 31, y: 2, rows: [
    "........###############################........",
    "......###################################......",
    ".....#####################################.....",
    ".....###ooooooooooooooooooooooooooooooo###.....",
    "....###ooooooooooooooooooooooooooooooooo###....",
    ".....###ooooooooooooooooooooooooooooooo###.....",
    ".....#####################################.....",
    "......###################################......",
    "........########o#o#########o#o########........",
    ".........#####ooooo####.####ooooo#####.........",
    ".......#####o#o#o#####...#####o#o#o#####.......",
    "......#####ooooo#####.....#####ooooo#####......",
    ".....#####o#o######.........######o#o#####.....",
    "...#####ooooo#####...........#####ooooo#####...",
    "..######o#o#####...............#####o#o######..",
    ".####ooooo#####.................#####ooooo####.",
    ".###o#o#######...................#######o#o###.",
    "###oooo#####.......................#####oooo###",
    ".###o#o#######...................#######o#o###.",
    ".####ooooo#####.................#####ooooo####.",
    "..######o#o#####...............#####o#o######..",
    "...#####ooooo#####...........#####ooooo#####...",
    ".....#####o#o######.........######o#o#####.....",
    "......#####ooooo#####.....#####ooooo#####......",
    ".......#####o#o#o#####...#####o#o#o#####.......",
    ".........#####ooooo####.####ooooo#####.........",
    "..........######o#o#########o#o######..........",
    "...........#########################...........",
    "..........###########################..........",
    "..........###########################..........",
    "..........###########################..........",
    "...........#########################...........",
    "............#######################............",
    "....................#######....................",
    "......................###......................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 29, 1, 1);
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
    const t=frame%36,dy=R(1.75*sin(t*PI/6));
    for(const x of [19,38,84,103]){
      paint(wheel,x,96);
      rotate(rim,0,0,t*PI/6,x,96);
    }
    paint(coach,0,dy);
    paint(wire,0,dy);
    return canvas;
  };
})();
return train_mono;
},
function(){
const smartphone_mono = (() => {
  // スマートフォン　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const phone = { x: 19, y: 0, rows: [
    "..............######################################################..............",
    "...........############################################################...........",
    ".........####ooooooooooooooooooooooooooooooooo###########################.........",
    "........##ooooooooooooooooooooooooooooooooooooo###########################........",
    ".......##ooooooooooooooooooooooooooooooooooooo#############################.......",
    "......##oooooo##############################################################......",
    ".....##oooo##################################################################.....",
    ".....#oooo###################################################################.....",
    "....##ooo#####################################################################....",
    "....#oooo#####################################################################....",
    "....#ooo######################################################################....",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#o#####################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#o#####################################################################...",
    "...##ooo#######################################################################...",
    "...##ooo#o#####################################################################...",
    "..###ooo#######################################################################...",
    ".####ooo#o#####################################################################...",
    "#####ooo#######################################################################...",
    "###o#ooo#o#####################################################################...",
    "#####ooo#######################################################################...",
    "###o#ooo#o#####################################################################...",
    "#####ooo#######################################################################...",
    "###o#ooo#o#####################################################################...",
    "#####ooo#######################################################################...",
    "###o#ooo#o######################################################################..",
    "#####ooo#########################################################################.",
    "###o#ooo#o########################################################################",
    "#####ooo##########################################################################",
    "###o#ooo#o########################################################################",
    "#####ooo######################################################################o###",
    ".####ooo#o########################################################################",
    "..###ooo##########################################################################",
    "...##ooo##########################################################################",
    "...##ooo######################################################################o###",
    "..###ooo##########################################################################",
    ".####ooo###################################################################o######",
    "#####ooo###################################################################o######",
    "#####ooo###################################################################o##o###",
    "###o#ooo###################################################################o######",
    "#####ooo###################################################################o######",
    "###o#ooo###################################################################o######",
    "#####ooo###################################################################o##o###",
    "###o#ooo###################################################################o######",
    "#####ooo###################################################################o######",
    "###o#ooo###################################################################o######",
    "#####ooo###################################################################o######",
    "###o#ooo###################################################################o#####.",
    "#####ooo###################################################################o####..",
    "###o#ooo###################################################################o###...",
    "#####ooo###################################################################o###...",
    "###o#ooo###################################################################o###...",
    "#####ooo###################################################################o###...",
    "###o#ooo###################################################################o###...",
    "#####ooo###################################################################o###...",
    "#####ooo###################################################################o###...",
    ".####ooo###################################################################o###...",
    "..###ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...##ooo###################################################################o###...",
    "...###o####################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...###o####################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...###o####################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...###o####################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...###o####################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "...###o####################################################################o###...",
    "...########################################################################o###...",
    "...########################################################################o###...",
    "....######################################################################oo##....",
    "....######################################################################o###....",
    "....#####################################################################o####....",
    ".....###o###############################################################o####.....",
    ".....#############################ooooooooooooooo######################oo####.....",
    "......###########################ooooooooooooooooo#####################o####......",
    ".......###########################ooooooooooooooo##########################.......",
    "........########o#o#o#o#o#o#o#o#o#########################################........",
    ".........################################################################.........",
    "...........#############################################################..........",
    ".............#########################################################............",
    "................###################################################..............."
  ] };

  const screen = { x: 30, y: 10, rows: [
    ".....ooooooooooooooooooooooooooooooooooooooooooooooooooo.....",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    ".....ooooooooooooooooooooooooooooooooooooooooooooooooooo....."
  ] };

  const camera = { x: 47, y: 7, rows: [
    "....####################....",
    "..########################..",
    ".##########################.",
    ".#####################o####.",
    "#####################ooo####",
    "####o#o#o#o#o#o#####o#o#####",
    "#####################o######",
    ".##########################.",
    ".##########################.",
    "..########################..",
    "....####################...."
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
    const t=frame%60,glow=pulse(t,4,12,38,49);
    paint(phone);
    const threshold=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    paint(screen,0,0,(x,y)=>{
      const s=x+y;
      const tone=s<86?4:s<103?7:s<121?10:s<128?7:s<149?11:s<176?13:9;
      const level=tone+(glow>.72?-4:glow<.3?3:0);
      const d=x+R(y/2)-24-(t-12)*5;
      const gleam=t>=12&&t<39&&d>=0&&d<6;
      const reflected=(s>64&&s<73&&x<57&&x>32)||(s===77&&x<56);
      dot(x,y,gleam||reflected||threshold[y%4][x%4]>=level?'o':'#');
    });
    paint(camera);
    return canvas;
  };
})();
return smartphone_mono;
},
function(){
const laptop_mono = (() => {
  // ノートパソコン　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lid = { x: 5, y: 5, rows: [
    ".....#####################################################################################################.....",
    "...#########################################################################################################...",
    "..###########################################################################################################..",
    ".#####o#############ooooooooooooooooo###################################################################o#####.",
    ".###ooooooooooooooooo##################################o######################################################.",
    "####o#################################################ooo#################################################o####",
    "###o###################################################o###################################################o###",
    "###o###########################################################################################################",
    "###o#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###",
    "########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#####o###",
    "########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#oo####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#####o###",
    "########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#####o###",
    "########o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o########",
    "###o####oooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#####o###",
    "########o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#####o###",
    "########o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o########",
    "###o####oooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####o###",
    "########o#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o########",
    "###o####oooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#####o###",
    "########o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o############",
    "###o####oooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####o###",
    "########o#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o############",
    "###o####oooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####o###",
    "########o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o################",
    "###o####oooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o###",
    "########o#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o################",
    "###o####oooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o###",
    "########o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o####################",
    "###o####oooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o###",
    "########o#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o########",
    "###o####oooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo###o###",
    "########o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o########",
    "###o####oooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o###",
    "########o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o#o##########",
    "###o####oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####o###",
    "########ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o############",
    "###o####oooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####o###",
    "########ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o#o##########o###",
    "###o####oooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####o###",
    "########ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o############o###",
    "###o####oooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####o###",
    "########ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o#o##############o###",
    "###o####oooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#####o###",
    "########ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o################o###",
    "###o####oooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#####o###",
    "########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o#o##################o###",
    "###o####oooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#####o###",
    "########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o####################o###",
    "###o####oooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####o###",
    "########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o#o######################o###",
    "###o####oooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o########################o###",
    "###o#####ooo#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#########o#o#o##########################o###",
    "###o####oooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####o###",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo###o###o###o###########o#o#o############################o###",
    "###o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###",
    "############################################################################o##################################",
    "###o#######################################################################################################o###",
    "####o#####################################################################################################o####",
    ".####o###################################################################################################o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..###########################################################################################################..",
    "...#########################################################################################################...",
    ".....#####################################################################################################....."
  ] };

  const keyboard = { x: -5, y: 74, rows: [
    "............###########################################################################################################............",
    "...........#############################################################################################################...........",
    "..........###############################################################################################################..........",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".........####oo#o##############################oooooooooooooooooooooooooooooooooooooo############################oo#oo####.........",
    "........#####oooo################################################################################################ooooo#####........",
    "........######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######........",
    "........####oooooo#######o#######o#######o######o#######o#######o#######o#######o#######o######o#######o#######oooooooo####........",
    ".......#####ooo#oo#######o#######o#######o######o#######o#######o#######o#######o#######o#######################ooo#ooo#####.......",
    ".......#####oooooo#o#ooo#o#o#ooo#o#o#ooo#o#o#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#o#o#ooo#o#o#ooo#o#oooooooo#####.......",
    ".......####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####oooooo#######o#######o#######o#######o#######o#######o#######o#######o#######o#######o#######o#######oooooooo####.......",
    "......######ooo#o#######o#######o#######o#######o#######o#######o#######o#######o#######o#######o#######o#######ooo#ooo######......",
    "......#####oooooo#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#oooooooo#####......",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####......",
    ".....#####oooooo#######o#######o########o#######o#######o#######o#######o#######o########o#######o#######o#######oooooooo#####.....",
    ".....#####o#ooo#########################o#######o#######o#######o#######o#######o########o#######o#######o#######oo#ooo#o#####.....",
    ".....####ooooooo#ooo#o#o#ooo#o#o#ooo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#oo#o#oo#ooo#o#o#ooo#o#o#ooo#o#o#ooo#ooooooooo####.....",
    "....######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######....",
    "....#####oooooo#######o########o#######o#########################################o#######o#######o########o#######oooooooo#####....",
    "....#####oo#ooo#######o##########################################################o#######o#######o########o#######o#ooo#oo#####....",
    "....####ooooooo##ooo##o##ooo#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#ooo#o#o#ooo##o##ooo##ooooooooo####....",
    "...#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####...",
    "...#####oooooooooooooooooooooooooooooooooooooooo####################################ooooooooooooooooooooooooooooooooooooooo#####...",
    "...#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    "..#####oooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#####..",
    "..#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####..",
    "..#####ooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooo#####..",
    "..####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    ".#####oooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooooooooooooooooooooo#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".####oooooooooooooooooooooooooooooooooooooooo##########################################ooooooooooooooooooooooooooooooooooooooo####.",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########",
    "###################################################################################################################################",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o###o###o###o###o###o###o###o###o###o###o###o###############################o###o###o###o###o###o###o###o###o###o###o###o#####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...#####o#o###############################################################################################################o######..",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    ".....##########################################################################################################################....",
    ".......#######################################################################################################################.....",
    ".........###################################################################################################################.......",
    "..........################################################################################################################........."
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

  const { sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,angle=pulse(t,3,17,42,58);
    stretch(lid,60,76,1,.72+.28*sin(angle*PI/2));
    paint(keyboard);
    return canvas;
  };
})();
return laptop_mono;
},
function(){
const pencil_mono = (() => {
  // 鉛筆　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 173;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pencil = { x: -2, y: -2, rows: [
    ".....................#####...................................................................................................",
    "...................##########................................................................................................",
    "..................############...............................................................................................",
    ".................###############.............................................................................................",
    "................#####o#o#o#######............................................................................................",
    "...............###ooo#ooo#ooo#####...........................................................................................",
    "..............###o#o#o#o#o#o#o#####..........................................................................................",
    ".............###o#o#ooooooo#o#o#####.........................................................................................",
    "............###o#o#o#ooo#o#o#o#o#####........................................................................................",
    "...........###ooo#ooooooo#ooo#ooo#####.......................................................................................",
    "..........###o#o#ooo#o#o#o#o#o#o#o#####......................................................................................",
    ".........###o#o#ooooooo#o#o#o#o#o#######.....................................................................................",
    "........###o#o#ooooo#o#o#o#o#o#o#########....................................................................................",
    ".......###ooo#ooooooo#ooo#ooo#oo##o#######...................................................................................",
    "......###o#o#ooo#o#o#o#o#o#o#o###o#########..................................................................................",
    ".....###o#o#ooooooooo#o#o#o#o###o###o#######.................................................................................",
    "....###o#o#ooooo#ooo#o#o#o#o###o###o#o#######................................................................................",
    "...####oo#ooooooooooo#ooo#o###o###ooo#o######................................................................................",
    "..#####o#ooo#o#o#o#o#o#o#o###o###o#o#o########...............................................................................",
    ".#####o#ooooooooo#o#o#o#o###o###o#o#o###o######..............................................................................",
    ".####o#ooooo#ooo#o#o#o#o###o##oo#o#o###o#o######.............................................................................",
    "####o#ooooooooooo#ooo#o###o##oooo#o###ooo#oo#####............................................................................",
    "#####o#o#o#o#o#o#o#o#o###o##oo#o#o###o#o#o#o######...........................................................................",
    "####o#ooooooo#o#o#o#o###o##oooo#o###o#o#o#o#o######..........................................................................",
    "#####o#o#ooo#o#o#o#o###o##oooooo##oo#o#o#o#o#o######.........................................................................",
    "####o#ooooooo#ooo#o###o##oooooo##oooo#ooo#ooo########........................................................................",
    ".####o#o#o#o#o#o#o###o##oooooo##oo#o#o#o#o#o##########.......................................................................",
    ".#####o#o#o#o#o#o###o##oooooo##oooo#o#o#o#o######oo####......................................................................",
    "..#####o#o#o#o#o###o##oooooo##oooooo#o#o#o#######o#o####.....................................................................",
    "...####oo#ooo#o###o##oooooo##oooooooo#ooo######oooooo####....................................................................",
    "....###o#o#o#o###o##oooooo##oooooooooo#o#######o#o#o#o####...................................................................",
    ".....###o#o#o###o###ooooo##oooooooooooo##o###oooooooooo####..................................................................",
    "......###o#o###o###ooooo##oooooooooooo##o###oooo#o#o#o#o####.................................................................",
    ".......###oo##o###ooooo##oooooooooooo##oo##oooooooooooooo####................................................................",
    "........#####o###o#o#o##oooooooooooo##oooooooooooo#o#o#o#o####...............................................................",
    ".........###o###o#o#o###ooooooooooo##oooo#ooooooooooooooooo####..............................................................",
    "..........###o#o#o#o###ooooooooooo##oooooo#ooooooooo#o#o#o#o####.............................................................",
    "...........###ooo#o###ooooooooooo##oooooooo#ooooooooooooooooo####............................................................",
    "............###o#o###o#o#ooooooo##oooo#ooooo#ooooooooo#o#o#o#o####...........................................................",
    ".............###o###o#o#o#ooooo##oooooooooooo#ooooooooooooooooo####..........................................................",
    "..............###o#o#o#o#o#ooo##oooo#o#o#ooooo#ooooooooooo#o#o#o####.........................................................",
    "...............###ooo#ooo#ooo##oooo#o#ooooooooo#ooooooooooooooooo####........................................................",
    "................###o#o#o#o#o###ooo###o###o#ooooo#ooooooooooo#o#o#o####.......................................................",
    ".................###o#o#o#o###ooo#o#ooo#ooooooooo#ooooooooooooooooo####......................................................",
    "..................###o#o#o#######o#ooooo#o#o#ooooo#ooooooooooo#o#o#o####.....................................................",
    "...................###ooo#######o#o#ooooo#ooooooooo#ooooooooooooooooo####....................................................",
    "....................###o#########o###ooooo###o#ooooo#ooooooooooo#o#o#o####...................................................",
    ".....................###o#####o###o#o#ooooo#ooooooooo#ooooooooooooooooo####..................................................",
    "......................#######o#o###o#o#ooooo#o#o#ooooo#ooooooooooo#o#o#o####.................................................",
    ".......................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####................................................",
    "........................#####o#o#o###o###ooooo###o#ooooo#ooooooooooo#o#o#o####...............................................",
    ".........................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####..............................................",
    "..........................#####o#o#o###o#o#ooooo#o#o#ooooo#ooooooooooo#o#o#o####.............................................",
    "...........................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####............................................",
    "............................#####o#o#o###o###ooooo###o#ooooo#ooooooooooo#o#o#o####...........................................",
    ".............................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####..........................................",
    "..............................#####o#o#o###o#o#ooooo#o#o#ooooo#ooooooooo#o#o#o#o####.........................................",
    "................................###oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####........................................",
    ".................................####o#o#o###o###ooooo###o#ooooo#ooooooooo#o#o#o#o####.......................................",
    ".................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####......................................",
    "..................................#####o#o#o###o#o#ooooo#o#o#ooooo#ooooooooo#o#o#o#o####.....................................",
    "...................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####....................................",
    "....................................#####o#o#o###o###ooooo###o#ooooo#ooooooooo#o#o#o#o####...................................",
    ".....................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####..................................",
    "......................................#####o#o#o###o#o#ooooo#o#o#ooooo#ooooooooo#o#o#o#o####.................................",
    ".......................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####................................",
    "........................................#####o###o###o###ooooo###o#ooooo#ooooooooo#o#o#o#o####...............................",
    ".........................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####..............................",
    "..........................................#####o#o#o###o#o#ooooo#o#o#ooooo#ooooooooo#o#o#o#o####.............................",
    "...........................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####............................",
    "............................................#####o###o###o###ooooo###o#ooooo#ooooooooo#o#o#o#o####...........................",
    ".............................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####..........................",
    "..............................................#####o#o#o###o#o#ooooo#o#o#ooooo#ooooooooo#o#o#o#o####.........................",
    "...............................................####oooo#o###o#o#ooooo#ooooooooo#ooooooooooooooooo####........................",
    "................................................#####o###o###o###ooooo###o#ooooo#ooooooooo#o#o#o#o####.......................",
    ".................................................####oooo#o###o#o#ooo#o#ooooooooo#ooooooooooooooooo####......................",
    "..................................................#####o#o#o###o#o#o#o#o#o#o#ooooo#ooooooooo#o#o#o#o####.....................",
    "...................................................####oooo#o###o#o#o#o#o#ooooooooo#ooooooooooooooooo####....................",
    "....................................................#####o###o###o###o###o###o#ooooo#ooooooooo#o#o#o#o####...................",
    ".....................................................####oooo#o###o#o#o#o#o#ooooooooo#ooooooooooooooooo####..................",
    "......................................................#####o#o#o###o#o#o#o#o#o#o#ooooo#ooooooooo#o#o#o#o####.................",
    ".......................................................####oooo#o###o#o#o#o#o#ooooooooo#oooooooooooooooo#####................",
    "........................................................#####o###o###o###o###o###o#ooooo#ooooooooo#o##########...............",
    ".........................................................####oooo#o###o#o#o#o#o#ooooooooo#oooooooooo##ooooo###...............",
    "..........................................................#####o#o#o###o#o#o#o#o#o#o#ooooo#oooooooo##ooo#oo####..............",
    "...........................................................####oooo#o###o#o#o#o#o#ooooooooo#oooooo##oooooooo###..............",
    "............................................................#####o###o###o###o###o###o#ooooo#oooo##ooo#ooo#o####.............",
    ".............................................................####oo#o#o###o#o#o#o#o#ooooooooo#ooo##ooooooooo####.............",
    "..............................................................#####o#o#o###o#o#o#o#o#o#o#ooooo#oo#oo#ooo#ooo####.............",
    "...............................................................####oo#o#o###o#o#o#o#o#ooooooo#####ooooooooooo####............",
    "................................................................#####o###o###o###o###o###o#####ooo#ooo#ooo#ooo###............",
    ".................................................................####oo#o#o###o#o#o#o#o#oo##oooooooooooooooooo####...........",
    "..................................................................#####o#o#o###o#o#o#o#o###o#ooo#ooo#ooo#ooo#o####...........",
    "...................................................................####oo#o#o###o#o#o#o#o##oooooooooooooooooooo###...........",
    "....................................................................#####o###o###o###o#####ooo#ooo#ooo#o#o#ooo#####..........",
    ".....................................................................####oo#o#o###o#o#o#o#oooooooooooooooooooooo###..........",
    "......................................................................#####o#o#o###o#o#o##oo#ooo#ooo#ooo#ooo#ooo####.........",
    ".......................................................................####oo#o#o###o#####oooooooooooooooooooooo####.........",
    "........................................................................#####o###o######oo#ooo#ooo#ooo#ooo#ooo#oo###.........",
    ".........................................................................####oo#o#o##oooooo#ooooooooooooooo#ooooo####........",
    "..........................................................................#####o#o###ooo#o#o#ooo#ooo#ooo#ooo#ooo#o###........",
    "...........................................................................####oo###ooooo#ooo#oooooooooooooooooooo####.......",
    "............................................................................#####o##oo#o#o#o#o#ooo#ooo#ooo#o#o#ooo####.......",
    ".............................................................................####o#oooo#o#o#o#o#ooooooooooooooooooo###.......",
    "..............................................................................#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oo####......",
    "...............................................................................####oooooo#ooo#ooo#ooooooooooooooo##o###......",
    "................................................................................###ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#######......",
    ".................................................................................#####ooooooo#o#o#o#o#oooooooo##########.....",
    "..................................................................................#######ooo#ooo#o#o#o#o#ooo############.....",
    "...................................................................................#########ooooo#ooo#ooo#o##############....",
    "....................................................................................###########ooo#o#o#o#o#####oo########....",
    "......................................................................................###########oooooo#o#######oo########...",
    "........................................................................................#############ooo#o#######oo#######...",
    "............................................................................................##########oooo#########o######...",
    "..............................................................................................###########o##########o######..",
    ".................................................................................................##########################..",
    "....................................................................................................########################.",
    ".......................................................................................................#####################.",
    "..........................................................................................................##################.",
    "............................................................................................................#################",
    "................................................................................................................#############",
    "..................................................................................................................##########.",
    ".....................................................................................................................######..",
    "........................................................................................................................##..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 27, 1, 1);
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
    const t=frame%48,pen=t*PI/24,mark=pulse(t,3,22,24,39);
    const x=R(9*mark-4.5);
    const y=t<27?R(2.6*sin(pen*6)):-R(4*pulse(t,27,33,38,47));
    rotate(pencil,114,114,.03*sin(2*pen),x,y);
    return canvas;
  };
})();
return pencil_mono;
},
function(){
const notebook_mono = (() => {
  // ノート　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pages = { x: 19, y: 4, rows: [
    ".....##################################################################################.......",
    "...#######################################################################################....",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o##oo###",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo##o####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#oo##o####",
    "#####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooooo##oo###",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o####",
    "####o########################################################################o#o#o#o###o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "##############################################################################################",
    "############################################################################ooooooooo####o####",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o###o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############################################################################################.",
    ".############################################################################################.",
    "..##########################################################################################..",
    "....######################################################################################...."
  ] };

  const cover = { x: 19, y: 1, rows: [
    "....###################################################################################....",
    "..#######################################################################################..",
    ".#########################################################################################.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o###",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#ooo#o#ooooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#o#o#ooo#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#ooo#o#ooooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#o#o#ooo#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#ooooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#ooo#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "###o#o#o#o#o#o#o#o###ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o#o###################################o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o#o#######################################o######",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "#####################oooo#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o########",
    "###o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################oooo#o#o#o#o#o#o#o#o##################################################",
    "###o#o#o#o#o#o#o#o###ooo###################################################################",
    "######################o####################################################################",
    ".####o#o#o#o#o#o#o###o#o#################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#########################################################################################.",
    "..#######################################################################################..",
    "....###################################################################################...."
  ] };

  const binding = { x: 7, y: 8, rows: [
    ".....#################.#.......",
    "...########################....",
    "..##########################...",
    ".####ooooooooooooooooo#######..",
    ".###ooooooooooooooooooo#######.",
    "###o#ooooooooooooooooo#o######.",
    "####o#ooooo#o#o#o#o#o#o#######.",
    "###o#ooooooo#ooo#ooo#ooo#######",
    ".###o#ooooo#o#o#######o#######.",
    ".####o#o#o#o#o#o#o#o#o########.",
    "..############################.",
    "...##########################..",
    ".....#######################...",
    "....................#######....",
    ".......................#.......",
    ".....#################.#.......",
    "...########################....",
    "..##########################...",
    ".####ooooooooooooooooo#######..",
    ".###ooooooooooooooooooo#######.",
    "####ooooooooooooooooooo#######.",
    "###o#ooooo#o#o#o#o#o#o#o######.",
    "####o#ooooo#o#o#o#o#o#o########",
    ".####ooooooo#oo#######o#######.",
    ".#####o#o#o#o#o#o#o#o#########.",
    "..############################.",
    "...##########################..",
    ".....#######################...",
    "....................#######....",
    ".......................#.......",
    ".....#################.#.......",
    "...########################....",
    "..##########################...",
    ".####ooooooooooooooooo#######..",
    ".###ooooooooooooooooooo#######.",
    "###o#ooooooooooooooooooo######.",
    "####o#ooooo#o#o#o#o#o#o#######.",
    "###o#ooooo#o#o#o#o#o#o#o#######",
    ".###o#ooooo#o#o#######o#######.",
    ".####ooo#ooo#ooo#ooo#o########.",
    "..############################.",
    "...##########################..",
    ".....#######################...",
    "....................#######....",
    ".......................#.......",
    ".....#################.#.......",
    "...########################....",
    "..##########################...",
    ".####ooooooooooooooooo#######..",
    ".###ooooooooooooooooooo#######.",
    "####ooooooooooooooooooo#######.",
    "###o#ooooooo#ooo#ooo#ooo######.",
    "####o#ooooo#o#o#o#o#o#o########",
    ".####ooooo#o#o################.",
    ".#####o#o#o#o#o#o#o#o#########.",
    "..############################.",
    "...##########################..",
    ".....#######################...",
    "....................#######....",
    ".......................#.......",
    ".....#################.#.......",
    "...########################....",
    "..##########################...",
    ".####ooooooooooooooooo#######..",
    ".###ooooooooooooooooooo#######.",
    "###o#ooooooooooooooooo#o######.",
    "####o#ooooo#o#o#o#o#o#o#######.",
    "###o#ooooooo#ooo#ooo#ooo#######",
    ".###o#ooooo#o#o#######o#######.",
    ".####o#o#o#o#o#o#o#o#o########.",
    "..############################.",
    "...##########################..",
    ".....#######################...",
    "....................#######....",
    ".......................#.......",
    ".....#################.#.......",
    "...########################....",
    "..##########################...",
    ".####ooooooooooooooooo#######..",
    ".###ooooooooooooooooooo#######.",
    "####ooooooooooooooooooo#######.",
    "###o#ooooo#o#o#o#o#o#o#o######.",
    "####o#ooooo#o#o#o#o#o#o########",
    ".####ooooooo#oo#######o#######.",
    ".#####o#o#o#o#o#o#o#o#########.",
    "..############################.",
    "...##########################..",
    ".....#######################...",
    "....................#######....",
    ".......................#......."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%62,turn=pulse(t,6,22,25,44),scale=1-.19*turn;
    paint(pages);
    stretch(cover,24,53,scale,1);
    if(turn>.25){
      const x=24+R(79*scale);
      for(let j=7;j<=96;j++){
        dot(x,j,'o');
        if(j<31)dot(x-1,j,'o');
      }
    }
    paint(binding);
    return canvas;
  };
})();
return notebook_mono;
},
function(){
const book_mono = (() => {
  // 本　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 167;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const block = { x: 0, y: 5, rows: [
    ".............................................................................##..........................................",
    "...........................................................................#####.........................................",
    "........................................................................#########........................................",
    "......................................................................############.......................................",
    "....................................................................###############......................................",
    ".................................................................##################......................................",
    "...............................................................##############ooo####.....................................",
    "............................................................##############oo#ooo####.....................................",
    "..........................................................#############oooooooooo####....................................",
    ".......................................................#############oo#ooo#ooo#ooo####...................................",
    ".....................................................#############oooooooooooooooo####...................................",
    "..................................................#############o#ooo#ooo#ooo#ooo#oo####..................................",
    "................................................############ooooooooooooooooooooooo####..................................",
    ".............................................############o#ooo#ooo#ooo#ooo#ooo#ooo#o####.................................",
    "...........................................############ooooooooooooooooooooooooooooo####.................................",
    "........................................#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####................................",
    "......................................###########oooooooooooooooooooooooooooooooooooo#####...............................",
    "...................................############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...............................",
    ".................................###########ooooooooooooooooooooooooooooooooooooooooooo####..............................",
    "...............................##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..............................",
    "............................##########oooooooooooooooooooooooooooooooooooooooooooooooooo####.............................",
    "..........................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####............................",
    "......................###########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............................",
    "....................##########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...........................",
    ".............##############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........................",
    ".....###################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..........................",
    "....##################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........................",
    "...####################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.........................",
    "..#####################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........................",
    "..######################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####........................",
    "..######################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......................",
    "..#######################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.......................",
    "..#######################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......................",
    ".########################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####......................",
    ".#########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....................",
    ".#########################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....................",
    ".##########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....................",
    ".##########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####...................",
    ".##########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...................",
    ".############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..................",
    ".###########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..................",
    ".############################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.................",
    ".############################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.................",
    "#############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####................",
    "##############################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...............",
    "###############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####...............",
    "###############################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    "###############################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..............",
    "################################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "################################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.............",
    "################################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "#################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...........",
    "######o##########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    ".######o###########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..........",
    ".######o##########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    ".######o##########################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.........",
    "..######o##########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "..#################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####........",
    "...######o##########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.......",
    "...######o###########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.......",
    "...######oo#########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    "....#################################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "....######oo#########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    "....#######o#########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.....",
    ".....######o##########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    ".....##################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...",
    ".....#######o##########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    "......#######o#########################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######..",
    "......#######o#########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########..",
    ".......######o##########################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o########.",
    ".......#######o#########################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####o####",
    ".......########o#########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#########",
    "........#######o#########################oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#oo####o####",
    "........#######o#########################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#########",
    "........########o#########################ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#oo####o####",
    ".........#################################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o###o###o#o#ooooo#########",
    ".........#######oo#########################oooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#oooooooo####o####",
    "..........#######o#########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooooo#o#########",
    "..........########o########################oooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#oooooooooooooo####o####",
    "..........###################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#o#ooooooooooooo#ooo#########",
    "...........#######oo########################ooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#oooooooooooooooooooo####o####",
    "...........########o#########################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooooooooo#ooo#o#o#o#########",
    "...........########o#########################oooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooo#oooooo####o####",
    "............##################################oo#ooo#ooo#ooo#ooo#ooo###o###o###o#o#ooooooooooooo#ooo#o#o#ooo#ooo#########",
    "............########o#########################ooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooo#o#oooooooo######o####",
    ".............########o#########################ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooooooooooo#ooo#o#o#ooo#ooo#####o#########",
    ".............########o#########################oooooooooooooooo#o#o#o#o#o#ooooooooooooooooooo#o#ooooooo####ooooo####o####",
    ".............##################################o#ooo#ooo#ooo###o###o###o#oooooooooo##ooo#o#o#ooo#ooo#####ooo#############",
    ".............#########o#########################ooooooooo#o#o#o#o#o#o#oooooooooo######o#o#ooooooo####ooooo########o#o####",
    "..............#########o########################oo#ooo#o#o#o#o#ooo#oooooooooo##########ooo#ooo###o#ooo###########o######.",
    "..............#########o########################ooo#o#o#o#o#ooo#oooooooooo########o####oooo###oooooo########o#o########..",
    "...............########o#########################ooo###o###o#ooooooooooo#######o###o###o###o#ooo######################...",
    "...............#########o########################oo#o#o#o#ooooooooooo#######o#o#o#o#####oooooo########o#o###########.....",
    "...............##################################o#o#o#ooooooooooo#######o###o###o#####ooo###########o###########........",
    "................########oo########################o#oooooooooooooo####o#o#o#o#o#o#o####o########o#o###########...........",
    "................#########o#######################ooooooooooo#ooo###o###o###o###o#o#o#######################..............",
    "................#########oo###o#################ooooooooooooo#o#o###o#o#o#o#ooooo#o#######o#o##########..................",
    ".................#############oo################oo#ooo#ooo#ooo#oo####oo##o#o#o###o##################.....................",
    ".................#########o####oo###############ooooo#o#ooooooooo###o#o#ooooo#o#o#o###############.......................",
    "..................#########o####oo#############o#o#o#ooo#ooo#oo####o##oo###o###o###o###########..........................",
    "..................#########o#####oo############oo#oooooooooo###oo###o#o#o#o#o#o#o#o########..............................",
    "..................################o############ooo#ooo#o####oo#oo####oo##o###o###o######.................................",
    "...................#########o######o###########oooooo####ooooooo####o#o#o#o#o#o#o#o#####.................................",
    "...................##########o######o##########o#o####oo#ooo#######o##oo###o###o###o####.................................",
    "...................##########oo######o########o###oooooooo##########o#o#o#o#o#o#o#o#####.................................",
    "....................###########o###############ooo#ooo###############oo##o###o###o######.................................",
    "....................############oo############oooooo########o#######o#o#o#o#o#o#o#o#####.................................",
    ".....................############o############oo###################o##oo###o###o###o####.................................",
    ".....................###o####################o########o#############o#o#o#o#####o#o#####.................................",
    "......................#########################################.#####o###o#######o######.................................",
    ".......................#########################o###########....####o#o#o###############.................................",
    "........................#################################.......###o###o####...#########.................................",
    ".........................#############################..........####o#o####.....#######..................................",
    "...........................########################.............#####o####........####...................................",
    ".............................###################................####o####..........##....................................",
    "...............................##############...................###o####.................................................",
    ".................................########.......................#######..................................................",
    "...................................###...........................#####...................................................",
    "..................................................................###....................................................",
    "...................................................................#....................................................."
  ] };

  const cover = { x: 0, y: -1, rows: [
    "............................................................................##.......................................",
    ".........................................................................######......................................",
    ".......................................................................#########.....................................",
    "....................................................................#############....................................",
    "..................................................................##########o#####...................................",
    "...............................................................###################...................................",
    "............................................................##########o#######o####..................................",
    "..........................................................###########o#####o#######..................................",
    ".......................................................#########o#o####oo#o#o#######.................................",
    "....................................................#################o#o#o#o#o######.................................",
    "..................................................##########o#####ooooooo#o#o#o#o####................................",
    "...............................................##########o#####o#o#o#o#o#o#o#o###o###................................",
    ".............................................#########o#####ooooooooo#o#o#o#o#o#######...............................",
    "..........................................#################o#o#o#o#o#######o#o#o######...............................",
    ".......................................###########o####oooooooooo#o#######o#o#o#o#o####..............................",
    ".....................................################o#o#o#o#o#o#o#########o#o#o########.............................",
    "..................................##########o#####ooooooooo#o#o########oo###o#o#o#######.............................",
    "................................###############o#o#o#o#o###o########oooo#######o#o######.............................",
    ".............................#########o#####ooooooooo#o#o#########ooo#o#o###o#o#o#o######............................",
    "..........................###########o#####o#o#o#o#o#o#########ooo#o#o#o#o###o#o#o###o####...........................",
    "........................##########o####oooooooooo#o#o#######ooo#o#o#o#o#o#####o#o#o#######...........................",
    ".....................################o#o#o#o#o#o##########ooo##o###o###o#######o#o#o#######..........................",
    "...................#########o#####ooooooooo#o#o########oooo#o#o#o#o#o#o#o#o###o#o#o#o######..........................",
    "................#########o#####o#o#o#o#o#o#o########oooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o######.........................",
    ".............###############o#ooooooo#o#o#########ooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o###.........................",
    "...........################o#o#o#o#o###########ooo#o###o###o###o###o###o###o#######o#o#######........................",
    "........########o#o#o#o###o#o#ooo#o#o#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######........................",
    "......###################o#o#o#o#o########oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####.......................",
    "....########o#o#o#o#o#o###o#o#o########oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###.......................",
    "...################o#######o########oooo###o###o###o###o###o###o###o###o###o#######o#o#o#######......................",
    "..######o#o#o#o#o#ooo#o#o###o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######......................",
    ".##################o#######o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######.....................",
    ".#####o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o####....................",
    ".##################################o###o###o###o###o###o###o###o###o###o###o###o#######o#o#######....................",
    ".#####o#o#o#o#o#o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######....................",
    "#######o#o###########o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######...................",
    "####o#o#ooo#o#o#o#o####ooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####..................",
    "#########o###########o#ooooo###o###o###o###o###o###o###o###o###o###o###o###o###o#######o#o#o#######..................",
    "######o#o#o#o#o####oooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.................",
    "#########o#o#######ooooooo#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######.................",
    ".###o#o#ooo#o###oooooooooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####................",
    ".##############ooooooooo#o#o#o#########o###o###o###o###o###o###o###o###o###o###o###o#######o#o#######................",
    "..######o###ooooooooooooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######...............",
    "..#########o#ooooooo#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######...............",
    "...#####o##oooooooooooooooo###oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####..............",
    "...########ooooo#o#o#o#o###o#o#o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..............",
    "....########ooooooooooo###ooooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.............",
    "....#########o#o#o#o#####o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######.............",
    "....######o##oooooo###ooooo###o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######............",
    ".....########o#o#o###o#o#o#########o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o#o#o######...........",
    ".....#####o##oo###oooooo####o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######...........",
    "......###########o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######...........",
    "......######o#ooooooo###o#o#ooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######..........",
    ".......########o#o###########o#############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o######.........",
    ".......#####o##oo###o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.........",
    "........###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######........",
    "........######o##oo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######........",
    "........#########o#o###########o###########o###o###o###o###o###o###o###o###o###o###o###o###o#######o#o#o######.......",
    ".........#####o#o#ooo#o#o#o#o#ooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###.......",
    "..........#######o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######......",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######......",
    "..........#########o###########################o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o######.....",
    "...........#####o#ooo#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###.....",
    "...........########o#o###########o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######....",
    "............####o#o#ooo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######....",
    "............#########o#########################o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#####o#o#o######...",
    ".............#####o#o#ooo#o#o#o#o#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o####..",
    ".............########o#o###########o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o#######..",
    "..............####o#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooo#o#o#o######..",
    "..............#########o#######################o###o###o###o###o###o###o###o###o#o#o#o#o########oooo#o#o#o#o#o######.",
    "..............######o#ooo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooo#o#o#o#o#o#o#o######",
    "...............########o#o###########o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooo#o#o#o#o#o#o#o#o#######",
    "...............#####o#o#ooo#o#o#o#o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooo#o#o#o#o#o#o#o#o###o####",
    "................#######o#o#################o#######o###o###o###o###o###o#o#o#########ooo#o#o#o#o#o#o#o#o#o###########",
    "................######o#o#o#o#o#o#o#o###ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooo#o#o#o#o#o#o#o#o#####o#o#o####",
    ".................########o#############o#oooo######o#o#o#o#o#o#o#o#o#o##########oooo#o#o#o#o#o#o#o#o#####o###o######.",
    ".................#####o#ooo#o#o#o###oooooooooo####o#o#o#o#o#o#o#o#o#o########oooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###.",
    ".................########o#o#######o#ooooooo#o#####o###o###o###o#o########oooo#o#o#o#o#o#o#o#o######################.",
    "..................####o#o#ooo####oooooooooooooo#####o#o#o#o#o#o########oooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o######..",
    "..................#########o###o#ooooooo#o#o#o#####o#o#o#o#o#########ooo#o#o#o#o#o#o#o#o#o#######o###o###o########...",
    "...................#####o#o##ooooooooooooooooooo####o#o#o#########ooo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o##########....",
    "...................########o#ooooooo#o#o#o#o#o#################ooooo#o#o#o#o#o#o#o#o###########################......",
    "....................####o###oooooooooooooooo###oo###o########oo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o##########........",
    "....................########oooo#o#o#o#o#o###o#o#########ooooo#o#o#o#o#o#o#o#o#######o###o###o###########............",
    ".....................#####o##ooooooooooo###ooooo##o####oooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o##########..............",
    ".....................########o#o#o#o#o###o#o#o#######ooo#o#o#o#o#o#o#o#o############################.................",
    ".....................#####o###oooooo###ooooo####o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o##########....................",
    "......................#########o#o###o#o#o#############o#o#o#o#o#o#o#####o###o###o#############......................",
    ".......................###o#o#oo###oooooo###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###########.........................",
    ".......................##########o#o#o#######o#########o#o#o#o###########################............................",
    ".......................#####o##ooooooo##o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o###########...............................",
    "........................#########o#o#########o###############o###o###o###o##########.................................",
    "........................####o#o#oo####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o##########....................................",
    ".........................#####################################################.......................................",
    ".........................#####o###ooo#o#o#o#o#o#o#o#o###o#o#o#o#o##########..........................................",
    "..........................#######o#o#####################o###o##########.............................................",
    "..........................####o#ooo#o#o#o#o#o#o#o#o###o#o#o###########...............................................",
    "...........................########o###############################..................................................",
    "...........................#####o#ooo#o#o#o#o#o#o###o###########.....................................................",
    "...........................###################################.......................................................",
    "............................####o#o#o#o#o#o#o###o##########..........................................................",
    ".............................###########################.............................................................",
    "..............................#######################................................................................",
    "...............................###################...................................................................",
    ".................................###############.....................................................................",
    "....................................#########........................................................................",
    ".......................................###..........................................................................."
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
    const t=frame%64,lift=pulse(t,9,23,28,47);
    paint(block);
    rotate(cover,24,53,-.079*lift,-R(2*lift),-R(2*lift));
    return canvas;
  };
})();
return book_mono;
},
function(){
const mug_mono = (() => {
  // マグカップ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cup = { x: -1, y: 5, rows: [
    ".................................................#..............................................................................",
    "..................................###############################...............................................................",
    "............................###########################################.........................................................",
    ".......................##########################o##########################....................................................",
    "....................##############ooooooooooooooooooooooooooooooo##############.................................................",
    ".................###########ooooooo#ooo#ooooooooooooooooooo#ooo#ooooooo###########..............................................",
    "..............#########oooooooooooooooooooooooooo#oooooooooooooooooooooooooo#########...........................................",
    "............########ooooo#o#oooooo###############################oooo#o#ooooooo########.........................................",
    "..........#######oooooooooo######o#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo######oooooooooo#######.......................................",
    ".........#####ooooooooo#####o#o#o#o#o#o###############################o#####ooooooooo#####......................................",
    "........####oooooooo###o#ooo#ooo#o########################################oo###oooooooo####.....................................",
    "......#####oooooo###o#o#o#o#o#################################################o###oooooo#####...................................",
    ".....####oooooo##o#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############o##oooooo####..................................",
    ".....###ooooo###o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooooo###..................................",
    "...####ooooo#ooo#ooo#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#ooooo####................................",
    "..####ooooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo####...............................",
    ".#####oooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooo#####..............................",
    "######oooo##o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo######.............................",
    "#####oooo#oo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooo#####.............................",
    "######oooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo######.............................",
    "######oooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooo######.............................",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######.............................",
    "#######ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo##o####.............................",
    "####o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo###o###############..................",
    "####oo###oooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo#oooooo###o###################...............",
    ".###o#o####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o####################.............",
    ".####ooo####oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooo###oo#oo###oooooooooooo######............",
    ".###o#o#o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#o###o#o#o#o#o#o#o#o#####..........",
    ".###oo#ooo#o#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#####o#o#o#o###oooooooooooooooooo####.........",
    ".###o#o#o#o#oo######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#######o#o#o#o#o##oooooooooooooo#o#o#####........",
    ".####ooooooo#oooo######ooooooooooooooooooooooooooooooooooooooooooooooooooooo######oooooo#ooo#oo##ooooooooooooooooooooo###.......",
    ".#####ooooo#o#o#o#o#########ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#########o#o#o#o#o#o#o#o##oooooooooooooooo#o#o#o###......",
    ".####o#ooo#oooooooooooo###########ooooooooooooooooooooooooooooooo###########oooooooooo#o#o#o#o###ooooooooooooooooooooooo###.....",
    ".#####ooooo#ooo#ooo#ooo#oooo#####################o######################ooo#ooo#o#o#o#o#o#o#o#o##oooo#o#o#ooooooooo#o#o####.....",
    ".####ooooooo#ooooooooooooooooooooo###############################ooooooooooooooooooooooo#ooo#o###oooooooooooooooooooooooo###....",
    ".#####ooooo#o#o#o#o#o#o#o#ooo#ooooooooooooooooooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooo#o#o####...",
    ".####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###ooooooooooooooooooooooooo###...",
    ".#####ooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####o#########o#o#ooooooo#o#o###..",
    ".####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o################ooooooooooooo###..",
    "..####o#ooo#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o###################o#ooooooo#o###..",
    "..###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.........####oooooooooooo###.",
    "..####o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####...........###o#ooooooo#o####.",
    "..###ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####............###ooooooooooo###.",
    "..####o#ooo#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o####.............####o#ooooo#o#o###",
    "..###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###..............###ooooooooooo###",
    "..####o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o####..............###o#ooooooo#o###",
    "..####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###..............###ooooooooooo###",
    "..####o#ooo#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#ooo#o#o#o####..............###o#o#ooo#o#o###",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###..............###ooooooooooo###",
    "..####o#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o####..............###o#o#o#o#o#o###",
    "..####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###..............###ooooooooooo###",
    "..####o#ooooo#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#ooo#o#o#o####..............###o#o#o#o#o#o###",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#o#o#####..............###ooooooooooo###",
    "...###o#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#o####..............###o#o#o#o#o#o###",
    "...###oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..............###ooooooooooo###",
    "...###o#ooooo#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooooo#o#o#o####..............###o#o#o#o#o#o###",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#####.............###oooooo#oooo###.",
    "...###o#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#o####.............####o#o#o#o#o####.",
    "...###oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.............###ooooo#ooooo###.",
    "...#####ooooo#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooooo#o#o#o####.............####o#o###o#o####.",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o####.............###ooooo##oooo###..",
    "...#####ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#o###.............###o#o#o#o#o#o###..",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####............###ooooo#oooooo###..",
    "...#####o#ooo#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooooo#o#o#o###...........###o#o#o###o#o####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####...........###oooo##oooooo###...",
    "...#####o#ooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#o###..........####o#o###o#o#o####...",
    "....###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####........####ooooo#ooooooo###....",
    "....####o#ooo#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooooo#o#o#o###.......#####o#o##oo#o#o#o###....",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####....######ooooo#oooooooo###.....",
    "....####o#ooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#####..######o#o#o##oooo#o#o####.....",
    "....###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###########oooo###ooooooooo###......",
    "....####o#ooo#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o#########o#o#o###o#ooooo#o####.......",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######oooooo###oooooooooo###........",
    "....####o#ooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooo#o#o#o#####o#o#o#####o#ooooo#o#o###........",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###oooo###oooooooooooooo###.........",
    "....####o#ooooo#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o#########o#o#ooooooo#o#o###..........",
    "....####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####oooooooooooooooo####...........",
    "....####o#ooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooo#o#o#o###o#o#o#ooooooo#o#o#####............",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo##oooooooooooooooo#####.............",
    "....####o#ooooo#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#o###ooooooooooo#o#o####...............",
    ".....###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o##ooooooooooooo#####................",
    ".....###o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o###ooooo#o#o#o#####..................",
    ".....####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#######...................",
    ".....###o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#o###o#o#o########.....................",
    ".....###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o##oo#########.......................",
    ".....###o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o###########..........................",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.............................",
    ".....#####o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####................................",
    ".....####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####.................................",
    "......####o#o#ooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o###..................................",
    "......####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..................................",
    "......####o#o#ooooooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o####...................................",
    ".......####ooooooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#####...................................",
    "........####ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................................",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....................................",
    "..........####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................................",
    "...........####ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......................................",
    "............#####oo#ooo#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................................",
    ".............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.........................................",
    "..............########o#o#ooo#o#o#ooooooooooooooooooooooooooooooooooo#o#o#ooo#o######...........................................",
    "................#######ooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooo########............................................",
    ".................##########oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#########..............................................",
    "..................#############oooooooooooooooooooooooooooooooooooooo############...............................................",
    "...................##################oooooooooooooooooooooooooo#################................................................",
    ".....................#########################################################..................................................",
    ".......................#####################################################....................................................",
    "..........................###############################################.......................................................",
    "..............................#######################################...........................................................",
    "...................................#############################................................................................",
    ".................................................#.............................................................................."
  ] };

  const gloss = { x: 15, y: 45, rows: [
    "oooo......................................",
    "oooooooo..................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "ooooooooo.................................",
    "oooooooooooo..............................",
    "oooooooooooo..............................",
    "oooooooooooo..............................",
    "oooooooooooo..............................",
    ".ooooooooooo..............................",
    ".ooooooooooo..............................",
    ".oooooooooo...............................",
    ".oooooooooo...............................",
    ".oooooooooo...............................",
    ".oooooooooo...............................",
    ".oooooooooo...............................",
    ".oooooooooo...............................",
    ".ooooooooo................................",
    ".oooooooo.................................",
    ".ooooooo..................................",
    ".oooooo...................................",
    ".oooooo...................................",
    ".oooooo...................................",
    ".oooooo...................................",
    ".ooooo....................................",
    ".ooooo....................................",
    ".ooooo....................................",
    "..oooo....................................",
    "..ooo.....................................",
    "...oo.....................................",
    "...oo.....................................",
    "....o.....................................",
    "..........................................",
    "..........................................",
    "....o.....................................",
    "...ooo....................................",
    "..ooooo...................................",
    "...ooo....................................",
    "....o.....................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "..........................................",
    "....................oooooooo...........ooo",
    "............................ooooooooooo..."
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
    const t=frame%60,a=t*PI/30;
    paint(cup);
    paint(gloss,R(4*cos(a)+2));
    const reflection=R(6*sin(a));
    stroke(33+reflection,29,56+reflection,29,1,'o');
    stroke(40+reflection,31,53+reflection,31,1,'o');
    return canvas;
  };
})();
return mug_mono;
},
function(){
const glass_mono = (() => {
  // コップ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wall = { x: 5, y: -2, rows: [
    "........................................###############################........................................",
    "................................###############################################................................",
    "...........................#########################################################...........................",
    ".......................#################ooooooooooooooooooooooooooooooo#################.......................",
    "...................#############ooooooooooooooooooooooooooooooooooooooooooooooo#############...................",
    ".................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.................",
    "..............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..............",
    "............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######............",
    "..........#######ooooooooooooooooooooooo######o#o#o#o#o#o##############ooooooooooooooooooooooo#######..........",
    ".........#####oooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######oooooooooooooooooo#####.........",
    ".......#####ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooo#####.......",
    "......#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo##############oo#ooo#ooo#ooo#ooo#ooo#ooo####oooooooooooo#####......",
    ".....####oooooooooo#o#o#o#o#o#o#o#oooooooooooooooooooooooooooo##########o#o#o#o#o#o#o#o#o##ooooooooooo####.....",
    "....####oooooooooo#ooo#oooooooooooo###########################..........#######ooo#ooo#ooo#oo#ooooooooo####....",
    "...####oooooooo#o#o#o#ooooo########............................................#######o#o#o#o#o#oooooooo####...",
    "...###oooooooooo#ooooo#####..........................................................####ooo#ooo#oooooooo###...",
    "..###oooooo#o#o#ooo###...................................................................#####o#o#o#oooooo###..",
    "..###ooooo#ooo#####..........................................................................##ooo#ooooooo###..",
    ".###ooooo#o#o##................................................................................###o#o#ooooo###.",
    ".###oooo#ooo#.....................................................................................#o#oooooo###.",
    "###oooooo#o#.......................................................................................#o#oooooo###",
    "###ooooo#o#.........................................................................................#o#ooooo###",
    "###ooooo###.........................................................................................###ooooo###",
    "###ooooo###.........................................................................................###ooooo###",
    "###ooooo###.........................................................................................###ooooo###",
    ".###ooooo###.......................................................................................###ooooo###.",
    ".###ooooo####...................................................................................######ooooo###.",
    "..###ooooo#####...............................................................................###o###ooooo###..",
    "..###oooooo######...........................................................................##o#####oooooo###..",
    "..####ooooooo#######.....................................................................###oo###oooooooo####..",
    "..#####oooooooo########.................................................................##o#####o#o#oooo#####..",
    "..######ooooooooo###########.......................................................##########ooo#oooooo######..",
    "..#######oooo#o#o#oo############...............................................###########o#o#o#oooooo#######..",
    "..#########oooooooooooo#################...............................###############oooooooooooooo#########..",
    "..######o###ooo#o#o#o#o#o#o#######################################################o#o#o#o#o#ooooooo##########..",
    "..############oooooo#ooo#ooo#ooo#o#########################################o#ooo#ooo#ooo#oooooooo####o#######..",
    "..######o#o######oooooo#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#oooooooo#####oo########..",
    "...#####oo#ooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooo######...",
    "...#####o###o#o#o######oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooo######o#ooooo#######...",
    "...######o#o#ooo#oo########ooooooooooooooooooooo#ooo#ooo#ooo#ooooooooooooooooooooooo#########o#ooooo#o######...",
    "...#####o###o#o#o#o#o#o#########ooooooooooooooooooooooooooooooooooooooooooooooo###########o#o#o#ooo#o#######...",
    "...#####oo#oooooooooooo#################ooooooooooooooooooooooooooooooo##################o#ooo#ooooooo######...",
    "...#########ooo#o#o#o#o#...#########################################################....##o#o#o#ooo#o#######...",
    "...######o#o#ooo#ooo#oo#........###############################################.........#o#o#o#ooooo#o######...",
    "...#########ooo#o#o#o#o##...............###############################.................##o#o#o#ooo#o#######...",
    "...######o#ooooooooooooo#...............................................................#o#ooo#oooooo#######...",
    "...#######o#ooo#o#o#o#o##...............................................................##o#o#o#ooo#o#######...",
    "....#####oo##ooo#ooo#ooo#...............................................................#o#o#o#ooooo#######....",
    "....######o#o#o#o#o#o#o##...............................................................##o#o#o#ooo#o######....",
    "....#####oo#oooooooooooo#...............................................................#o#ooo#oooooo######....",
    "....######o#o#o#o#o#o#o##...............................................................##o#o#ooooo#o######....",
    "....######o##ooo#ooo#ooo#...............................................................#o#o#o#ooo#o#######....",
    "....######o#o#o#o#o#o#o##..............................................................#o#o#o#ooooo#o######....",
    "....######o#oooooooooooo#..............................................................#oo#ooo#ooo#oo######....",
    "....######o#o#o#o#o#o#o#o#.............................................................#o#o#o#ooooo########....",
    "....######oo#ooo#ooo#ooo##.............................................................##o#o#o#ooo#o#######....",
    "....######o###o#o#o#o#o#o#.............................................................#o#o#o#ooooo########....",
    "....######oo#oooooooooooo#.............................................................#oo#ooo#ooo#o#######....",
    ".....#########ooo#o#o#o#o#.............................................................#o#o#o#ooooo#######.....",
    ".....######o#ooo#ooo#ooo##.............................................................##o#o#ooooo#o######.....",
    ".....#########ooo#o#o#o#o#.............................................................#o#o#o#ooo#o#######.....",
    ".....######o#oooooooooooo#.............................................................#oo#ooooooo#o######.....",
    ".....#########ooo#o#o#o#o#.............................................................#o#o#o#ooo#o#######.....",
    ".....######o#ooo#ooo#ooo##.............................................................##o#o#ooooo########.....",
    ".....#######o#ooo#o#o#o#o##............................................................#o#o#o#ooo#o#######.....",
    ".....######oo#oooooooooooo#............................................................#oo#ooooooo########.....",
    ".....#######o#ooo#o#o#o#o##............................................................#o#o#o#ooo#o#######.....",
    ".....#########oo#ooo#ooo#o#............................................................##o#o#ooooo########.....",
    "......######o#o#o#o#o#o#o##............................................................#o#o#ooooo#o######......",
    "......######o#oooooooooooo#............................................................#oo#ooooooo#######......",
    "......######o#o#o#o#o#o#o##............................................................#o#o#ooooo#o######......",
    "......########oooooo#ooo#o#............................................................##o#o#ooo#o#######......",
    "......######o#o#o#o#o#o#o##............................................................#o#o#ooooo#o######......",
    "......######oo#ooooooooooo#............................................................#oo#ooooooo#######......",
    "......##########o#o#o#o#o#o#..........................................................##o#o#ooooo########......",
    "......#######o#ooooo#ooo#oo#..........................................................#o#o#o#ooo#o#######......",
    "......##########o#o#o#o#o#o#..........................................................##o#o#ooooo########......",
    "......#######o#oooooooooooo#..........................................................#ooo#ooooooo#######......",
    ".......#########ooo#o#o#o#o#..........................................................##o#o#ooooo#######.......",
    ".......######o#o#ooo#ooo#oo#..........................................................#o#o#ooooo#o######.......",
    ".......#########ooo#o#o#o#o#..........................................................##o#o#ooo#o#######.......",
    ".......######o#oooooooooooo#..........................................................#ooo#ooooooo######.......",
    ".......#######o#ooo#o#o#o#o#..........................................................##o#o#ooo#o#######.......",
    ".......#######o##ooo#ooo#oo#..........................................................#o#o#ooooo########.......",
    ".......#######o#ooo#o#o#o#o##.........................................................##o#o#ooo#o#######.......",
    ".......#######o#oooooooooooo#.........................................................#ooo#oooooo#######.......",
    ".......#######o#ooo#o#o#o#o##.........................................................##o#o#ooo#o#######.......",
    ".......#######o##ooo#ooo#ooo#..............##########################.................#o#o#ooooo########.......",
    "........######o#ooo#o#o#o#o##........#######o#o#o#o#o#o#o#o#o#o#o#o#o#####............##o#ooooo#o######........",
    "........######o#oooooooooooo#....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####........#ooo#ooo#oo######........",
    "........########o#o#o#o#o#o##.####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....##o#ooooo#o######........",
    "........#######o#ooo#ooo#ooo##oo#ooo#ooo#oo##########################ooo#ooo#ooo#o##..#o#o#ooo#o#######........",
    "........##########o#o#o#o#o#o#o#o#o#o########ooooooooooooooooooo##########o#o#o#o#o#####o#ooooo#o######........",
    "........#######o#ooooooooo#ooo#ooo###ooooooooooooooooooooooooooooooooooo#######ooo#ooo#ooo#ooo#o#######........",
    "........##########o#o#o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o########........",
    "........#######o#ooo#ooo#ooo#oooooooooooooooo###################ooooooooooooooooo####ooo#o#o#o#o#######........",
    "........########o#o#o#o#o#ooooooooooo########...................########ooooooooooo###o#o#o#o#o########........",
    "........#######ooooooo#oooooooooo####...................................####oooooooooo#ooo#ooo#o#######........",
    "........########o#o#o#oooooooo###...........................................####ooooooo###o#o#o########........",
    ".........########ooo#oooooo###..................................................###oooooo#oo#o########.........",
    ".........#########o#oooo###........................................................##ooooo##o#########.........",
    ".........######ooo#o#oo#.............................................................#ooooo#o#########.........",
    ".........#####ooooo####...............................................................##ooo###########.........",
    ".........######oooo####................................................................########o######.........",
    ".........#######oooo######..........................................................##########o#######.........",
    ".........########oooo#########.................................................#############ooo#######.........",
    "..........########oooo##############......................................################o#o########..........",
    "..........#########oooo#######################.................########################oooooo########..........",
    "..........##########ooooo###########################################################o#o#o#o##########..........",
    "...........##########ooooooooo##################################################ooooooooooo#########...........",
    "...........###########ooooooooooo#o#######################################o#o#o#o#o#o#o#o###########...........",
    "............###########o#ooooooooooooooooooooo##################oooooooooooooooooo#o#o#o###########............",
    ".............###########o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.............",
    "..............###########o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###########..............",
    "...............#############o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...............",
    "................#################o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo################................",
    ".................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.................",
    "...................########################ooo#ooo#ooo#ooo#ooo#ooooooo######################...................",
    "....................#######################################################################....................",
    "......................###################################################################......................",
    "........................###############################################################........................",
    "..........................###########################################################..........................",
    ".............................#####################################################.............................",
    ".................................#############################################.................................",
    "......................................###################################......................................",
    ".............................................#####################............................................."
  ] };

  const shineGlass = { x: 23, y: 39, rows: [
    "ooo.........................................................................",
    "oooooo...............oooooo.................................................",
    "ooooooo.............oooooo..................................................",
    "ooooooo............oooooo...................................................",
    "ooooooo...........oooooo....................................................",
    "ooooooo..........oooooo.....................................................",
    "ooooooo........ooooooo......................................................",
    ".oooooo.......ooooooo......................................................o",
    ".ooooooo.....ooooooo.o....................................................oo",
    ".ooooooo....oooooo..ooo..................................................ooo",
    ".ooooooo...oooooo..ooo..................................................oooo",
    ".ooooooo..oooooo..ooo...................................................oooo",
    ".oooooooooooooo..ooo....................................................oooo",
    ".ooooooo.ooooo..ooo.....................................................oooo",
    ".oooooooooooo..ooo......................................................oooo",
    "..oooooooooo..ooo.......................................................ooo.",
    "..ooooooooo..ooo........................................................ooo.",
    "..ooooooo...ooo.........................................................ooo.",
    "..ooooooo....o..........................................................ooo.",
    "..ooooooo..............................................................oooo.",
    "..ooooooo..............................................................oooo.",
    "..ooooooo..............................................................oooo.",
    "..ooooooo..............................................................oooo.",
    "...oooooo............................................................o.oooo.",
    "...oooooo............................................................o.ooo..",
    "...oooooo............................................................o.ooo..",
    "...oooooo............................................................o.ooo..",
    "...oooooo...........................................................o.oooo..",
    "...oooooo...........................................................o.oooo..",
    "....ooooo...........................................................o.oooo..",
    "....ooooo...........................................................o.oooo..",
    "....ooooo...........................................................o.oooo..",
    "....ooooo...........................................................o.oooo..",
    "....ooooo...........................................................o.oooo..",
    "....ooooo..........................................................o..ooo...",
    "....ooooo..........................................................o..ooo...",
    ".....oooo..........................................................o.oooo...",
    ".....oooo..........................................................o.oooo...",
    ".....oooo..........................................................o.oooo...",
    ".....oooo..........................................................o.oooo...",
    ".....ooo..........................................................o..oooo...",
    ".....ooo..........................................................o..oooo...",
    "......oo..........................................................o..oooo...",
    "......oo..........................................................o..ooo....",
    ".....oo...........................................................o.oooo....",
    "....ooo...........................................................o.ooo.....",
    "....ooo...........................................................o.ooo.....",
    "....ooo..........................................................o..oo......",
    "....ooo..........................................................o..oo......",
    ".....ooo.........................................................o..o.......",
    ".....ooo.........................................................o..o.......",
    ".....ooo....................................................................",
    ".....ooo....................................................................",
    "......o....................................................................."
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
    const t=frame%60,x=R(4*sin(t*PI/30));
    paint(wall);
    paint(shineGlass,x);
    stroke(45+2*x,35,64+2*x,35,1,'o');
    stroke(48+2*x,108,61+2*x,108,1,'o');
    return canvas;
  };
})();
return glass_mono;
}
]);
