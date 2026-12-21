window.pixelBatch("1541-mono",[
function(){
const projector_mono = (() => {
  // プロジェクター　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const housing = { x: -2, y: 17, rows: [
    "......................##################################################################################.....................",
    "....................######################################################################################...................",
    "..................##########################################################################################.................",
    "................#############################################################################################................",
    "...............###########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########...............",
    "..............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "............#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#########################oooooo#o#o######...........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############################oooooooooo####...........",
    "...........####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooo#oo#ooo#o#o#####..........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooo#####.........",
    "..........#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.........",
    ".........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooo#####........",
    ".........####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#####........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo#####.......",
    "........#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############################oooooooooo#o#o####.......",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############################oooooooooooooo#####......",
    ".......####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########################ooo#ooo#ooo#o#o#####......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########ooooooooooooooooooo#o#o#####....",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################ooooooooooooooooooo#####....",
    ".....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooooooo#####ooo#ooo#ooo#ooo#o######...",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooooooo#####oooooooooooooooo####...",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooo#####ooooooooooooo#o#####..",
    "...#####oo##################################################################ooooooooo#o#o#o#ooooo#o#o##############oooo#####.",
    "..#####o##################################################################oooooo#####################################o######.",
    "..#######################################################################oooooo#o###############o#o#o#o################o#####",
    ".##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooo#######################o###o#####ooo#o###########",
    ".########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooo#o#######################o#o#o####ooooooo#########",
    "#########o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooo####################################oooo#o#########",
    "########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooo###############################o#o####oooo#oo#######",
    "#######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##oooo###################################o###o#o#o#o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo###################################o#o###ooooooo######",
    "#######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo###########################################o#o#o#######",
    "######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#o###################################o#o#o##oo#ooo######",
    "#######ooooo#ooo#######################################o#ooo#ooo##ooo######################################o#####o#o#o#######",
    "######oooooooooo########################################ooooooo##oooo#######################################o#o###ooooo######",
    "#######ooooooo#oo######################################ooo#ooo###ooo###############################################o#o#######",
    "######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#o#######################################o#o#o###ooo######",
    "#######ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##oooo###########################################o###o#o#######",
    "######ooooooooooo######################################ooooooo##ooo###########################################o#o##oooo######",
    "#######ooooooo#o########################################oo#ooo#oooo################################################o#o#######",
    "######o#ooooooooo######################################oooooo##oooo###########################################o#o###ooo######",
    "#######ooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo###oo##############################################o#####o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########################################o#o###ooo######",
    "#######ooooooo#oo######################################ooo#oo########################################################o#######",
    "######o#oooooooo########################################ooooo###o#o###########################################o#o###ooo######",
    "#######ooooo#ooo#######################################o#ooo###o###############################################o#####o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########################################o#o###ooo######",
    "#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########################################################o#######",
    "######o#ooooooooo######################################oooooo###o#o###########################################o#o###ooo######",
    "#######ooooo#ooo#########################################ooo#o#####o###########################################o###o#o#######",
    "######ooooooooooo######################################ooooooo##o#o###########################################ooo##oooo######",
    "#######ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#################################################o###o#o#######",
    "######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#######################################o#o#o###ooo######",
    "#######ooooo#ooo#######################################o#ooo#oo####o###########################################o###o#o#######",
    "######oooooooooo########################################ooooooo###o#o#######################################o#o###ooooo######",
    "#######ooooooo#oo######################################ooo#ooo#o#############################################o###o#o#o#######",
    "######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o###################################o#ooo##oo#ooo######",
    "#######ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###################################o#####o#o#o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###################################ooo###ooooooo######",
    "#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########################################o###ooo#o#o#######",
    "######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o###############################o#o####oooo#ooo######",
    "#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o###########################o#o####oo#o#o#o#######",
    "######ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#######################o#ooo####oooooooooo######",
    "#######o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##################################o####oo#ooo#o#o#######",
    "########ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o###############o#o#ooo#####ooo#ooo#oo#######",
    "#######o#o#o###############################################################o#o#o###o###########o###o#############o#o#o#######",
    ".#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo#o#o#o#o#o#o#o#ooo#o#####ooo#ooo#ooo#######.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#########o#o#######o#o#o#o#o#o#o########.",
    "..##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooo#ooo#ooo#o#####o#ooo#ooo#oo#########..",
    "..#####################################################################################o###o###############################..",
    "...#######################################################################################################################...",
    "....#####################################################################################################################....",
    ".....###################################################################################################################.....",
    ".......###############################################################################################################.......",
    ".........#########o#o#o#o#o#o#o#################################################################o#o#o#o#o#o#########.........",
    "...............###################..........................................................###################..............",
    "................#################............................................................#################...............",
    ".................###############..............................................................###############................",
    "..................#############................................................................#############................."
  ] };

  const glass = { x: 68, y: 47, rows: [
    "...............#o#o#o#...............",
    "...........o###o###o###o##...........",
    ".........#o#o#ooo#ooo#o#o#o#.........",
    "........#o#o#o##oo###o###o###........",
    ".......#o#ooo#ooooo#o#o#o#o#o#.......",
    ".....##o#ooo##ooooo####o###o###o.....",
    ".....#oooooooo#ooo######o#o#o#o#.....",
    "....#oooooooooo#o############o###....",
    "...#ooooooooooo#############o#o#o#...",
    "..#o#ooooooooooo###############o###..",
    "..o#o#ooooooooo###############o#o#o..",
    ".o#o#oooooooooo##################o##.",
    ".#ooo#oooooooo################o#o#o#.",
    ".##o######o####################o###o.",
    ".#ooo###########################o#o#.",
    "#o###o###########################o###",
    "o#o#o###########################o#o#o",
    "###o###############################o#",
    "o#o#o###########################o#o#o",
    "#o###############################o###",
    "o#o#o###########################o#o#o",
    "###o###########################o###o#",
    ".#ooo#########################o#o#o#.",
    ".o#o#o#######################ooo#o##.",
    ".#ooo#o#####################ooooo#o#.",
    ".##o#######################ooooo###o.",
    "..o#o#o####################oooo#o#o..",
    "..###o####################oooo###o#..",
    "...#o#o#o################oooo#o#o#...",
    "....###o################oooo###o#....",
    ".....#o#o#o#o###########ooo#o#o#.....",
    ".....o###o###o#######o#o#o###o##.....",
    ".......#o#o#o#o#ooo#ooo#o#o#o#.......",
    "........###o###o###o###o###o#........",
    ".........#o#o#o#o#o#o#o#o#o#.........",
    "...........##o###o###o###o...........",
    "...............#o#o#o#..............."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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
    const t=frame%52,focus=pulse(t,4,20,27,42);
    paint(housing);
    for(let i=0;i<23;i++){
      const x=72+i,step=(i+R(12*focus))%6;
      stroke(x,29,x,33,0,step<2?'o':step===2?'#':shade(x,30,8));
    }
    paint(glass);
    if(focus>0){
      const r=R(12*focus);
      for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++){
        const d=x*x+y*y;
        if(d<=r*r) dot(x+86,y+65,shade(x,y,(d>.65*r*r?5:3)+(focus>.75?-2:focus>.45?1:5)));
      }
      if(focus>.75) glint(86,65,9);
      dot(94,74,'o');
    }
    return canvas;
  };
})();
return projector_mono;
},
function(){
const intercom_mono = (() => {
  // インターホン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const unit = { x: 20, y: -1, rows: [
    "........#################################################################........",
    "......#####################################################################......",
    "....#########################################################################....",
    "...###########################################################################...",
    "..########o###########################################################o########..",
    "..#############################################################################..",
    ".#####o####oooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#####.",
    ".########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o########.",
    "########ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o########",
    "#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########",
    "####o##oo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#############################################o#o#o#o#o#o#######",
    "####o##oooooooooo###############################################o#o#o#o#o###o####",
    "#######o#o#o#ooo###################################################o###o#########",
    "####o##oooooooo###o###o#o#o#o#o#######o#o#o#######o###o###o#######o#o#o#o###o####",
    "#######o#o#oooo######o###o###o#####ooooo#o#o#o###############o#####o#o#o#o#######",
    "####o##ooooooo##o#o#o#o#o#o#####ooooooo#ooo#ooo#o#######o###o#o#####o#o#o###o####",
    "#######o#o#o#o#################ooo#o#o#####o#o#o#o#########o###o###o###o#########",
    "####o##ooooooo####o#o#o#o#####ooo#o###########o#o#o#########o#o#####o#o#o###o####",
    "#######o#o#ooo###o###o######oo#o#################o#o#########o#####o#o#o#o#######",
    "####o##ooooooo##o#o#o#o#####ooo#####o#o#o#o#o#####o#oo##########o###o#o#o###o####",
    "#######o#o#o#o#############o#o#########o###########o#o#############o###o#########",
    "####o##ooooooo####o#o#o###o#o####oo###ooo#o###o#####o#o###o###o#####o#o#o###o####",
    "#######o#o#ooo###o###o###ooo###ooooo#ooooo###########o#o###########o#o#o#o#######",
    "####o##ooooooo##o#o#o###ooo###ooooooo#ooo#####o#o#o##oo#o###o###o###o#o#o###o####",
    "#######o#o#o#o##########oo####ooooooo##o###############o###########o###o#########",
    "####o##ooooooo####o#o###o#o##ooooooooo############o###o#o#####o#####o#o#o###o####",
    "#######o#o#ooo###o#####ooo####ooooooo##################o#o#########o#o#o#o#######",
    "####o##ooooooo##o#o#o##ooo##o#ooooooo#############o#o###oo##o###o###o#o#o###o####",
    "#######o#o#o#o#########o#o#####ooooo###################o#o#########o###o#########",
    "####o##ooooooo####o###ooo#####o##o################o#####o#o###o#####o#o#o###o####",
    "#######o#o#ooo#########o#################################o#########o#o#o#o#######",
    "####o##ooooooo##o#####ooo###o#o###################o#o###ooo#####o###o#o#o###o####",
    "#######o#o#o#o#########o#################################o#########o###o#########",
    "####o##ooooooo####o###ooo#####o###################o#####o#o###o#####o#o#o###o####",
    "#######o#o#ooo#########o#o#############################o#o#########o#o#o#o#######",
    "####o##ooooooo##o###o##ooo##o#o###################o#o###oo##o###o###o#o#o###o####",
    "#######o#o#o#o#########ooo#######################o#####o#o#########o###o#########",
    "####o##ooooooo####o#####o#o###o#################ooo###o#o#####o#####o#o#o###o####",
    "#######o#o#ooo###########o####################oooo#####o###########o#o#o#o#######",
    "####o##ooooooo##o###o###ooo###o#o#o##########oooo#o##oo#o###o###o###o#o#o###o####",
    "#######o#o#o#o###########o#o################oooo#####o#o###########o###o#########",
    "####o##ooooooo####o###o###o#o#####o###o###o##oo#####o#o###o###o#####o#o#o###o####",
    "#######o#o#ooo#############o#o#####################o#o#############o#o#o#o#######",
    "####o##ooooooo##o###o#######ooo#####o#o#o#o#o#####o#oo######o###o###o#o#o###o####",
    "#######o#o#o#o###############o#o#################o#o###############o###o#########",
    "####o##ooooooo####o###o#######o#o#o###########o#o#o#######o###o#####o#o#o###o####",
    "#######o#o#ooo#################o#o#o#o#####o#o#o#o#################o#o#o#o#######",
    "####o##ooooooo##o###o###o#######ooo#ooo#ooo#ooo#o#######o###o###o###o#o#o###o####",
    "#######o#o#o#oo####################o#o#o#o#o#o#####################o###o#########",
    "####o##oooooooo###o###o###o###o#######o#o#o#######o###o###o###o###o#o#o#o###o####",
    "#######o#o#ooooo#################################################o#o#o#o#o#######",
    "####o##oooooooooo###############################################o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#############################################o###o###o#########",
    "####o##oooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########",
    "####o##oooooooooooooooo###################################ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#####################################o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooo#######################################ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#o#o#####################################o#o#o###o###o#########",
    "####o##oooooooooooooooo###################################ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########",
    "####o##oooooooooooooooo###################################ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#####################################o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooo#######################################ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#o#o#####################################o#o#o###o###o#########",
    "####o##oooooooooooooooo###################################ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########",
    "####o##oooooooooooooooo###################################ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#####################################o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooo#######################################ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#o#o#####################################o#o#o###o###o#########",
    "####o##oooooooooooooooo###################################ooo#ooo#o#o#o#o###o####",
    "#######o#o#ooooo#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#######",
    "####o##oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o####",
    "#######o#o#o#ooo#o#############################################o###o###o#########",
    "####o##ooooooooo##################################################o#o#o#o###o####",
    "#######o#o#ooooo#################################################o#o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#oo####################################################o###o#########",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#oooo####################################################o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#oo####################################################o###o#########",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#oooo####################################################o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#oo####################################################o###o#########",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#oooo####################################################o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#oo####################################################o###o#########",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#oooo####################################################o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#oo####################################################o###o#########",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#oooo####################################################o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#oo####################################################o###o#########",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#oooo####################################################o#o#o#o#######",
    "####o##oooooooo###################################################o#o#o#o###o####",
    "#######o#o#o#ooo###################################################o###o#########",
    "####o##oo#oooooo##################################################o#o#o#o###o####",
    "#######o#o#ooooo#o#############################################o#o#o#o#o#o#######",
    "####o##oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o####",
    "#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########",
    "####o###o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o####",
    "#########o#o###########################################################o#########",
    ".#####o####oooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#####.",
    ".###############################################################################.",
    "..######o#o###########################################################o#o######..",
    "..#############################################################################..",
    "...###########################################################################...",
    "....#########################################################################....",
    "......#####################################################################......",
    "........#################################################################........"
  ] };

  const switchCap = { x: 39, y: 83, rows: [
    "....###################################....",
    "..#######################################..",
    ".#########################################.",
    ".##ooooooooooooooooooooooooooooooooooooo##.",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###ooooooooooooooooooooooooooooooooooooo###",
    "####o###o###o###o###o###o###o###o###o######",
    ".###ooooooooooooooooooooooooooooooooooo###.",
    ".#########################################.",
    "..#######################################..",
    "....###################################...."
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
    const t=frame%48,light=pulse(t,8,13,24,37);
    paint(unit);
    const n=light>.7?1:light>.3?6:12;
    for(let y=83;y<=107;y++) for(let x=38;x<=82;x++){
      dot(x,y,shade(x,y,n));
    }
    const down=R(4*pulse(t,4,11,14,19));
    paint(switchCap,0,down);
    if(light>.65){
      stroke(45,83,75,83,0,'o');
      disk(81,16,2,'o');
    }
    return canvas;
  };
})();
return intercom_mono;
},
function(){
const smokealarm_mono = (() => {
  // 火災報知器　12fps・46コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const alarm = { x: -4, y: 8, rows: [
    "....................................................########################.....................................................",
    "............................................#########################################............................................",
    ".......................................###################################################.......................................",
    "..................................############################################################...................................",
    "...............................###################################################################...............................",
    "............................####################ooooooooooooooooooooooooooooooooo####################............................",
    ".........................################ooooooooooooooooooooooooooooooooooooooooooooooo###############..........................",
    ".......................#############oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.......................",
    "....................#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo############.....................",
    "..................###########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########...................",
    ".................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.................",
    "...............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########...............",
    "..............########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########..............",
    "............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.............",
    "...........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...........",
    "..........#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########..........",
    "........#######o#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o######.........",
    ".......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######........",
    ".......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######.......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######......",
    ".....#####oo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o######.....",
    "....######oooooooooooooooooooooooooooooooooooooooooooo###oooooo###oooooo###oooooooooooooooooooooooooooooooooooooo#ooo#o#####.....",
    "....#####oooooooooooooooooooooooooooooooooooooo#ooooo#####oooo#####oooo#####ooooo#oooooooooooooooooooooooooooooo#o#o#o#o#####....",
    "...#####ooooooooooooooooooooooooooooooo#oooooo###oooo#####oooo####ooooo#####oooo###oooooo#ooooooooooooooooooooo#ooo#ooo#o#####...",
    "...####o#ooo#ooooooooooo#ooo#ooo#ooo#o###ooo######oo######oo#o#####o#oo######oo######ooo###o#ooo#ooo#ooo#ooooooo#o#o#o#o######...",
    "..#####oooooooooooooooooooooooooooooo#####ooo#####ooo#####oooo####ooooo#####ooo#####ooo#####ooooooooooooooooooooo#ooo#ooo######..",
    "..#####ooo#ooooooo#ooo#ooo#ooo#o#o#oo####o#oo####o#ooo#####ooo#####ooo#####ooo######oo######oo#o#o#ooo#ooo#ooo#o#o#o#o#o#o#####..",
    ".#####ooooooooooooooooooooooooo###ooo#####ooo#####oooo####oooo####oooo####ooooo#####ooo#####ooo###ooooooooooooo#ooo#ooo#ooo#####.",
    ".####o#o#o#ooooo#o#o#o#o#o#o#o#####o#######o#######o#o#####o#o#####o#o#####o#o#######o#######o#####o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".####oooooooooooooooooooo#oooo####ooo#####ooo#####oooo####oooo####oooo####ooooo#####ooo#####oo####ooooo#ooooooooo#o#o#ooo#oo####.",
    "#####o#ooo#ooo#ooo#ooo#o###ooo#####ooo#####oo######ooo#####ooo#####ooo#####ooo######oo#####ooo#####ooo###o#ooo#o#o#o#o#o#o#o#####",
    "#####oooooooooooooooooo#####oo####oooo####oooo####oooo####oooo####oooo####oooo####oooo####oooo####ooo#####ooooo#ooo#ooo#ooo######",
    "#####o#o#ooooo#o#o#o#o#######o#####o#o#####o#o#####o#o#####################o#o#####o#o#####o#o#####o#######o#o#o#o#o#o#o#o#o#####",
    "#####ooooooooooooooo#oo#####oo####oooo####oooo####################################oooo####oooo####ooo#####oo#oooo#ooo#ooo#oo#####",
    "####oo#ooooooo#ooo#####o#####o######oo#####o##############oooooooooooo###############o#####ooo###o#o#####o#####o#o#o#o#o#o#o#####",
    "####oooooooooooooo#####o####ooo#####oo###########ooooooooooooooooooooooooooooooo##########ooo#####oo####oo######ooo#ooo#ooo######",
    "#####o#o#o#o#o#o#o#####o#####o###############ooooooooooooooooooooooooooooooooooo#o#o###############o#####o#####o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#o#o#####oo####o#o#########ooooooooooooooooooooooooooooooooooooooooooooooooo#########oo####o#####ooo#ooo#o#o#oo#####",
    "#####o#o#o#o#o###o#####o#####o#######ooooooooooooooooooooooooooooooooo#ooooooooooo#ooo#ooo#o#######o#####o#####o###o#o#o#o#o#####",
    "####ooooooooo#########oo##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########o####o#####ooo#ooo######",
    "#####o#o#o#o#####################ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###########o#o#o#o#####",
    "####o#ooo#ooo#####o#####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#####o#####o#ooo#oo#####",
    "#####o#o#o#o#o###o##########oooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########o#######o#o#o#o#####",
    "####ooooooo#######o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########o###o#ooo######",
    "#####o#o#o###############ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#####",
    "####o#ooo#########o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############ooo#oo#####",
    "#####o#o#o###########ooooooooooooooooooooooooooooooooooooooo#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#####o#o#o#####",
    "####oooooo##########ooooooooooooooooooooooooooooooooooo###################ooooooooooooooooooooooooooooooooooo#########o#ooo######",
    "#####o#o#o#########o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#####",
    "####o#ooo#o#######ooooooooooooooooooooooooooooooo#######o#o#o#o#o#o#o#o#o#######ooooooooooooooooooooooooo#ooo#o#######ooo#oo#####",
    "#####o#o#o#######oooooooooooooooooooooooooooooo######o###o###o###o###o###o#########ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####o#o#o#o#####",
    "#####oooooo#####oooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooo###o#o#ooo######",
    ".####o#o#o#######ooooooo#ooo#ooo#ooo#ooo#ooo#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####",
    ".#####ooo#oo###oooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#ooo#ooo###o#ooo#oo####.",
    ".######o#o#o##oooooooooooooooooooooooooooo###o###o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#o####.",
    "..####oooooo##ooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooo##oo#ooo#####.",
    "..#####o#o###ooooooo#ooo#ooo#ooo#ooo#ooo#################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    "..#####oo#o##ooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooo#ooo#ooo#oo##ooo#o#####.",
    "...####o#o###oooooooooooooooooooooooooo##o###o###o###o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo#o#o#o#o#o#o#o###o#o#####..",
    "...#####oo##ooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooo###oo#####..",
    "....#####o###ooooooo#ooo#ooo#ooo#ooo#oo####################################################o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####...",
    "....########oooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooo#ooo#ooo#ooo##oo#####...",
    ".....#######oooooooooooooooooooooooooo###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo#o#o#o#o#o#o#o#########....",
    ".....#######oooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooooooooooooo########....",
    "......#######ooo#ooo#ooo#ooo#ooo#ooo#o#####################################################o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    ".......#####oooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooo#ooo#ooo#ooo#######.....",
    ".......######oooooooooooooooooooooooooo##o###o###o###o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo#o#o#o#o#o#o#o#######......",
    "........#####oooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooo#oooo#######......",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#oo##############################################################o#o#o#o#o#o#o#o######.......",
    ".........#####oooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################oo#ooo#ooo#o######........",
    ".........#####oooooooooooooooooooooooooo#####o###o###o###o###o###o###o###o###o###o###o#################o#o#o#o#o#o#######........",
    ".........###o##oooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###oooooooooo##o###.........",
    ".........########ooo#ooo#ooo#ooo#ooo#ooo#o#############################################o###o#o#o#o#######o#o#o#o########.........",
    "..........######ooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#o#o#o###o#o#o#ooo######..........",
    "..........#######ooooooooooooooooooooooooooo#####o###o###o###o###o###o###o###o#######o#o#################o#o#o#o#######..........",
    "...........###o###oooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooo##o#o#o#o#o#o###ooooooo###o###...........",
    "...........####o###o#ooo#ooo#ooo#ooo#ooo#ooo#oo####################################o#o#o#################o#o#o###o####...........",
    "............####o###ooooooooooooooooooooooooooooo#######o#o#o#o#o#o#o#o#o#######ooooooooo###o#o#o#o#o###o#ooo###o####............",
    ".............####o###ooooooooooooooooooooooooooooooo#########o###o###########o#ooo#ooo#oo##############o#o#o###o####.............",
    "..............###oo####oooooooooooooooooooooooooooooooo###################ooooooooooooooooo##########ooooo###oo####..............",
    "..............#####o#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####..............",
    "...............#####o#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#####o#####...............",
    "................#####o#o####oooooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####o#o#####................",
    ".................#####o#o#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#####ooo#####.................",
    "..................#####o#o#######ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####..................",
    "....................####o#o#o#####ooooooo#o#ooooooooooooooooooooooooooooooooooooooooo#o#ooooooo#####o#o#o####....................",
    ".....................######o#o#######ooooooo#o#o#ooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#o#######o#o######.....................",
    "......................######ooo#oo######ooooooooooo#ooooooooooooooooooooooo#ooo#ooooooooo#######ooo#o######......................",
    "........................#######o#o#o#########ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#######........................",
    "..........................######o#o#o#o##########ooooooooooooooooooooooooooooooo##########o#o#o#o######..........................",
    "...........................########o#o#o#o#o##############oooooooooooo###############o#o#o#o#o########...........................",
    ".............................########oo#ooo#ooo#o###############################ooo#ooo#ooo#########.............................",
    "................................#########o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#########................................",
    "..................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..................................",
    ".....................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....................................",
    "........................................#################oo#ooo#ooo#ooo##################........................................",
    "............................................#########################################............................................",
    ".................................................###############################.................................................",
    ".........................................................###############........................................................."
  ] };

  const button = { x: 38, y: 61, rows: [
    "..................#########..................",
    ".............###################.............",
    "..........########ooooooooo########..........",
    "........#####o#ooooooooooooooo#o#####........",
    "......####ooooooooooooooooooooooooo####......",
    ".....###ooooooooooooooooooooooooooooo###.....",
    "...###ooooooooooooooooooooooooooooooooo###...",
    "...##ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o##...",
    "..##ooooooooooooooooooooooooooooooooooooo##..",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    ".##ooooooooooooooooooooooooooooooooooooooo##.",
    "###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "###ooooooooooooooooooooooooooooooooooooooo###",
    "####ooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooo####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    ".#####ooooooooooooooooooooooooooooooooo#####.",
    ".##o####ooooooooooooooooooooooooooooo####o##.",
    "..##oo####ooooooooooooooooooooooooo####oo##..",
    "...##o#o#####o#ooo#ooo#ooo#ooo#o#####o#o##...",
    "....###ooo########ooooooooo########ooo###....",
    ".....####o#o#####################o#o####.....",
    "......####oooooooo#########oooooooo####......",
    "........#####o#o#o#o#o#o#o#o#o#o#####........",
    "..........#########ooooooo#########..........",
    ".............###################.............",
    "...................#######..................."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%46;
    paint(alarm);
    paint(button,0,-R(5*pulse(t,2,9,16,23)));
    const flash=pulse(t,7,10,13,16)+pulse(t,19,22,25,28);
    if(flash>0){
      for(let y=79;y<85;y++) for(let x=87;x<97;x++){
        dot(x,y,shade(x,y,flash>.5?3:7));
      }
      if(flash>.5) glint(92,82,4);
    }
    return canvas;
  };
})();
return smokealarm_mono;
},
function(){
const securitycamera_mono = (() => {
  // 防犯カメラ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bracket = { x: 1, y: 57, rows: [
    ".......##########.........................................................",
    "....################......................................................",
    "...##################.................................#####...............",
    "..####################............................#############...........",
    ".######ooooo#ooo#######.........................#################.........",
    ".####oo#o#o#o#o#o#o####........................#######o#o#o#######........",
    ".####oooooo#oooo#o#####.......................#####o#o#o#o#o#o#####.......",
    "####ooo#o#####o###o#####.....................#####o#o#o#o#o#o#o#####......",
    "####oooo###o###o#o######....................#####o#o#o#o#o#o#o#o#####.....",
    "####ooo###oo####o#o#####...................###o#o#o#o#o###o#o#o#o#o###....",
    "####ooo##oo#oo###o#o####..................#####o#o#o#########o#o#o#####...",
    "####ooo#####o#####o#####.................#####o#o#######o#######o#o#####..",
    "####oooo###o###o#o######.................####o#o####oooooooo#####o#o####..",
    "####ooo#o#####o#o#o#####................####o#o####oo#ooo#o#o#####o#o####.",
    "####ooooooo#oooo#o#o####................###o#o#o##oooooooooooo###o#o#o###.",
    "####ooo#o#o#o#o###o#####................####o#o##oooooooooo#o#####o#o####.",
    "####oooooooo#ooo#o######................###o#o###ooooooooo###o#o###o#o###.",
    "####ooo#o#o#o#o#o#o#####...............###o#o#o###ooooooo###o#####o#o#o###",
    "####oooooooooooo#o#o####...............####o#o##oooooooo###ooo#o###o#o####",
    "####ooo#o#o#o#o###o#####...............###o#o###ooo#ooo###o#o###o###o#o###",
    "####oooooooo#ooo#o######...............####o#o###ooooo###ooo#o#o###o#o####",
    "####ooo#o#o#o#o#o#o#####...............###o#o#o###ooo###o#o#o#####o#o#o###",
    "####oooooooooooo#o#o####...............####o#o###o#o###ooo#o#o#o###o#o###.",
    "####ooo#o#o#o#o###o#########################o#o###o###o#o#####o###o#o####.",
    "####oooooooo#ooo###########################o#o#o###o#ooo#o#o#oo##o#o#o###.",
    "####ooo#o#o#o#o#############################o#o#####o###o###o#####o#o####.",
    "####ooooooooooo##########################o###o#o#####o#o#o#oo####o#o####..",
    "####ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######o#######o#o#####..",
    "####oooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#########o#o#o#####...",
    "####ooo#o#o#o#####o#o#oooooooooooooooooooooo##o#o#o#o#o###o#o#o#o#o###....",
    "####oooooooooo###o#oooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#####.....",
    "####ooo#o#o#o#####o#o#ooooooooooooooooooooo#o#####o#o#o#o#o#o#o#####......",
    "####oooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####.......",
    "####ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######........",
    "####oooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############.........",
    "####ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "####oooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "####ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "####oooooooooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####...............",
    "####ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "####oooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "####ooo#o#o#o############################################.................",
    "####ooooooooooo##########################################.................",
    "####ooo#o#o#o#o#########################################..................",
    "####oooooooo#ooo#######################################...................",
    "####ooo#o#o#o#o#o#o##################################.....................",
    "####oooooooooooo#o#o####..................................................",
    "####ooo#o#o#o#o###o#####..................................................",
    "####ooooooo##ooo#o######..................................................",
    "####ooo#o#####o#o#o#####..................................................",
    "####oooo###o###o#o#o####..................................................",
    "####ooo###o#######o#####..................................................",
    "####ooo##oo#oo###o######..................................................",
    "####ooo####oo###o#o#####..................................................",
    "####oooo###o###o#o#o####..................................................",
    ".####oo#o#####o###o####...................................................",
    ".####oooooo##ooo#o#####...................................................",
    ".#######o#o#o#o#o######...................................................",
    "..####################....................................................",
    "...##################.....................................................",
    "....################......................................................",
    ".......##########........................................................."
  ] };

  const camera = { x: 4, y: 5, rows: [
    ".....................###############################################################################...............",
    "..................#####################################################################################............",
    "................#########################################################################################..........",
    "..............#############################################################################################........",
    "............###############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo############.......",
    "...........#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########.....",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....",
    ".........######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#####....",
    "........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####..",
    "......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oooooooooooooooooooo#####..",
    "......#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#ooo#o#o#o#o#o#o######.",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########oooooooooooooooo####.",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###############oo#o#o#o#o#o#o####.",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##################ooooooooooooo#####",
    "....#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####################o#o#o#o#o#o#####",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o###o########oooooooooooo####",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########################o#o#o#o#o#####",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o###o###o###o###o####oooooooooo####",
    "..#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############################o#o#o#o#####",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o###o###o#######o#######ooooooooo####",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##############o#o#o###########o#o#o#o#####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####o###o####oooooooo###########oooooo#####",
    ".#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############o#o#o#o#o###o#########o#o#o#####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o###ooooooo#o#o#o#o########ooooo#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o#o#o#o#o#o#o#o#o#######o#o#o####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo######o###oooooooo######o#o#o###############.",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########o#oooooooo######o###o#############..",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o####oooooooooo#######o#o#o############..",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########o#oooooooo########o#o############...",
    "#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o###o#oooooooooooo########o#o###o######....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o##ooooooo##########o###########....",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######o##oooo#ooooooo###########o#o########....",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########o#o##ooooooo############o#########....",
    "########################################################################o###ooooo##ooooo############o#o########....",
    ".############################################################################o#o#####o##########################...",
    ".##################################################################o##o###o#ooo#######################o###o#####...",
    "..##################################oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#########o#o#####################o#o########...",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#####o###ooo#######################o#########...",
    ".....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#########o#o#######################o########...",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#oo##o###o#ooo#######################o###o#####...",
    ".....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#########o#o#####################o#o########...",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#####o####oo#######################o########....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###########o###################o###########....",
    ".....#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###ooo#####o###o#o#################ooo#o########....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###########o#################o#o#o#########....",
    ".....####oooooo#oooooooooooooooooooooooooooooooooooooooo####o####oo#o###o#####o#o###############ooooo#o########....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###########o#################o#o###########....",
    ".....#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o###ooo#####o#####o#o############oooo#o#########.....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o###########o#o###########o#o#o##########.....",
    ".....####oooooo#ooooooooooooooooooooooooooooooooooooooo###o#o#o###o#oo##o###o###o#o#o########oooo#o#o###o#####.....",
    ".....####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#############o###########o###o#########......",
    ".....#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###########oo#o###o###o###o#o#o#######o#o#o###o######......",
    ".....######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#############o#o#o#o#o#o#o#o###########......",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooo###oooo##ooo#####o###o###o#o#o#o#o#o#o###o#######.......",
    ".....######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###############o###o###o############.......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####o###o#####o#o#o#####o########........",
    "......#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o################################.........",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####o###o###########o#########.........",
    ".......######o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###############################..........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo######o###o###o###o#########...........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#########################............",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####o###o###o#########.............",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####################..............",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###################...............",
    "............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#######................",
    ".............#######################################################################ooo#o########..................",
    "...............#################################################################################...................",
    ".................############################################################################......................",
    "...................########################################################################........................",
    "........................#################################################################.........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 25, 1, 1);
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
    const t=frame%64,a=.23+.15*sin(t*PI/32);
    paint(bracket);
    rotate(camera,57,73,a);
    const x=57+R(7*cos(a)+19*sin(a)),y=73+R(7*sin(a)-19*cos(a));
    disk(x,y,3);
    if(t>=13&&t<=39) disk(x,y,2,'o');
    return canvas;
  };
})();
return securitycamera_mono;
},
function(){
const earbud_mono = (() => {
  // ワイヤレスイヤホン　12fps・50コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const earpiece = { x: -3, y: -3, rows: [
    "......................................##############.......................................................................",
    ".................................########################..................................................................",
    "..............................##############################...............................................................",
    "...........................####################################............................................................",
    ".........................##################ooo###################..........................................................",
    ".......................############oooooooooooooooooooo###########.........................................................",
    ".....................##########ooooooooooooooooooooooooooo#########........................................................",
    "....................#########oooooooooooooooooooooooooooooo#o########......................................................",
    "..................########ooooooooooooooooooooooooooooooooooooo#######.....................................................",
    ".................#######ooooooooooooooooooooooooooooooooooooo#ooo######..................##########........................",
    "................#######ooooooooooooooooooooooooooooooooooooooooooo######..............################.....................",
    "...............######oooooooooooooooooooooooooooooooooooooo#ooo#ooo######...........#####################..................",
    ".............#######oooooooooooooooooooooooooooooooooooooooo#ooooooo#####.........#########################................",
    "............######ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####......###########ooooo#############..............",
    "...........######ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...#########ooooooooooooo###########............",
    "..........######ooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#ooo####..########oo#ooo#ooo#ooo#ooo#########...........",
    ".........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo############ooooooooooooooooooooooo#######..........",
    ".........#####ooooooooooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#oo##########oooooooooooooooooooooooooo######.........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########ooooooooooooooooooooooooooooo######........",
    ".......#####ooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#ooo#ooo#o#####o#ooo#ooo#ooo#ooooooo#ooo#o###########.......",
    "......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooo##############......",
    "......#####oooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo####ooooooooooooooooooooooooo####o#o#########.....",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooo###ooooooo#######.....",
    ".....#####ooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo####o#ooo#ooooooo#ooo#ooo#o###ooooo#o########....",
    "....#####oooooooooooooooooooooooooo######ooooooooooooooooooo#ooooooooooooo####oooooooooooooooooooooo##oooooo#ooo#######....",
    "....####ooooooooooooooooooooooo##############oooooooooooooooo#ooo#ooo#ooo#o###ooooooooooooooooooooo###ooo#o#o#o#o#######...",
    "...#####oooooooooooooooooooo####################ooooooooooooooooooooooooooo###ooooooooooooooooooooo##oooooo###oooo######...",
    "...#####ooooooo#oooooooooo########################ooooooooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo##oo#o#######o########..",
    "..#####oooooooooooooooooo######o#o#o#o#o#o#o#######ooooooooo#oooooooooooooo####ooooooooooooooooooo##oooo#########oo######..",
    "..#####oooooo#oooooooooo############################ooooooooo#ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo###o#o#####o#####o######..",
    "..####ooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo###ooooooooooooooooooo#oooo##o#o###o##o#######.",
    ".#####ooooooo#oooooooo##############################ooooooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o##oo#o###########o#######.",
    ".#####ooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooooooooooooooo###oooooooooooooooooo##o#o###o#o###o###o######.",
    ".#####oooooooooooooo################################ooooooooo#ooo#ooo#ooo#oo###oo#ooo#ooo#ooo#ooo##oo###o#######o##########",
    ".####oooooooooooooo####o#o#o#o#o#o#######o#o#o#o####oooooooooooooooooooooooo####ooooooooooooooooo#oooo###o#########o#######",
    ".####oooooo#oooooo##################################ooooooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o######################",
    "#####ooooooooooooo###o#o#o#o#o#####################ooooooooo#ooooooooooooooo####ooooooooooooooooo#oo###o#o#######o####o####",
    "#####ooooooooooooo#################oooooo#########ooooooooooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo#o#o###o#######o#####o####",
    "#####oooooooooooo####o#o#o#o#####oooooooooooo##ooooooooooooooooooooooooooooo####ooooooooooooooooo#ooo##o#o#######o####o####",
    "#####oo#o#o#ooo#o###############ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o###o#o###############o######",
    "#####ooooooooooooo###o#o#o#####ooooooooooooooooooooooooooooo#ooooooooooooooo####ooooooooooooooooo#oo###o#o#######o####o####",
    "######ooo#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo#o#o###o#######o#####o####",
    "####oooooooooooooo#####o#####ooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo#ooo##o#o#######o####o####",
    "#####oo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#################o####",
    "#####ooooooooooooooo#######ooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo#oo#o###o#########o##o####",
    "######ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooooooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo##oo###o#######o#####o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo##ooo###o#o###o###o#######",
    "#####oo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooooo#o#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o##oo#o###########o########",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#####ooo#ooo#ooo#ooo#o#oooo##o#o###o##o##o#####",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o###o#o#####o#####o#######.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo####oo#ooo#ooo#ooo#ooo##ooooo#######ooo#######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o##oo#o#######o###o#####.",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#ooo#ooo#ooo#oo##ooo#oo###oo#o#######..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o########..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#ooo#ooo#ooo#ooo#o##ooooooooooo##o####...",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#####...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo#ooo#ooo#ooo#ooo#ooo#####ooo#oo###o#####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o##########....",
    "...#####oooooooooooooooooooooooooo#######ooooooooooooooooooooooooo#ooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo##########o######....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####.....",
    "....#####ooo#ooo#ooo#ooo#ooo#ooo#####o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "......#####ooooooooooooooooooooo###o#o#o###oooooooooooooooooooooooooooo#########oo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######.......",
    "......######o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    ".......######ooo#ooo#ooo#ooo#ooo#####o####oo#ooo#ooo#ooo#ooo#ooo#ooo#o###############ooo#ooo#ooo#ooo#ooo#########..........",
    "........######o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.###############o#o#o#o#o#o###########...........",
    ".........######ooooooooooooooooooo#######ooooooooooooooooooooooooooo#####.....#################################............",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........############################..............",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............#######################................",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............##################...................",
    ".............########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.....................#########.......................",
    "..............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................................................",
    "...............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................................................",
    "...............###############o#o#o#o#o#o#o#o#o#o#o#o##############........................................................",
    "...............####ooo#################ooo#ooo#o#############o#####........................................................",
    "...............#####o#o#o###################################o######........................................................",
    "...............####o#ooo#ooo#############################o#o#o#####........................................................",
    "...............#####o#o#ooooooooo###################o#o#o#o#o######........................................................",
    "...............#####oooooooooooooooooooooooooooooo#ooo#ooo#ooo#####........................................................",
    "...............#####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######........................................................",
    "...............######ooo#ooooooooooooooooooooooooo#o#o#o#o#o#o#####........................................................",
    "...............#####o#o#ooooooooooooooooooooo#ooo#o#o#o#o#o#o#####.........................................................",
    "...............#####oooooooooooooooooooooooooooooo#ooo#ooo#ooo####.........................................................",
    "...............#####o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.........................................................",
    "...............######ooo#ooooooooooooooooooooooooo#o#o#o#o#o#o####.........................................................",
    "................####o#o#ooooooooooooooooooooo#ooo#o#o#o#o#o#o#####.........................................................",
    "................####oooooooooooooooooooooooooooooo#ooo#ooo#oo#####.........................................................",
    "................####o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.........................................................",
    "................#####ooo#ooooooooooooooooooooooooo#o#o#o#o#o######.........................................................",
    "................####o#o#ooooooooooooooooooooo#ooo#o#o#o#o#o#o#####.........................................................",
    "................####oooooooooooooooooooooooooooooo#ooo#ooo#oo####..........................................................",
    "................######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####..........................................................",
    "................#####ooo#ooooooooooooooooooooooooo#o#o#o#o#o#####..........................................................",
    "................######o#ooooooooooooooooooooo#ooo#o#o#o#o#o#o####..........................................................",
    "................#####ooooooooooooooooooooooooooooo#ooo#ooo#oo####..........................................................",
    "................######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######..........................................................",
    "................#####ooo#ooooooooooooooooooooooooo#o#o#o#o#o#####..........................................................",
    ".................#####o#ooooooooooooooooooooo#ooo#o#o#o#o#o######..........................................................",
    ".................####ooooooooooooooooooooooooooooo#ooo#ooo#o#####..........................................................",
    ".................#####o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######..........................................................",
    ".................####ooo#ooooooooooooooooooooooooo#o#o#o#o#o####...........................................................",
    ".................#####o#ooooooooooooooooooooo#ooo#o#o#o#o#o#####...........................................................",
    ".................####ooooooooooooooooooooooooooooo#ooo#ooo#o####...........................................................",
    ".................#####o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####...........................................................",
    ".................#####oo#ooooooooooooooooooooooooo#o#o#o#o#o####...........................................................",
    ".................#####o#ooooooooooooooooooooo#ooo#o#o#o#o#o#####...........................................................",
    ".................#####oooooooooooooooooooooooooooo#ooo#ooo######...........................................................",
    ".................#####o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####...........................................................",
    ".................#####oo#ooooooooooooooooooooooooo#o#o#o#o######...........................................................",
    ".................#####o###ooooooooooooooooooo#ooo#o#o#o#########...........................................................",
    "..................############oooooooooooooooooooo#o###########............................................................",
    "..................####o########################################............................................................",
    "..................####oo#################################o#####............................................................",
    "..................####o#oooooo########################o#o#o####............................................................",
    "..................####ooooooooooooooooooo#oooooo#o#o#o#ooo#####............................................................",
    "..................####o#ooo#ooo#ooo#ooo#ooo#o#########o#o######............................................................",
    "..................####oo#ooooooo#o#ooooooooooo#o#o#o#o#o#o#####............................................................",
    "..................######oooooo###########oooo###o#o#o#o#o#####.............................................................",
    "...................####ooooooo#o#o#o#o#o#ooooooooo#ooo#oo#####.............................................................",
    "...................#####ooo#oo##############o#o#o#o#o#o######..............................................................",
    "....................#####ooooooo#o#o#o#o#ooooooooo#o#o#o#####..............................................................",
    "....................######oooooooooo#####oooo#ooo#o#o#######...............................................................",
    ".....................#######oooooooooooooooooooooo#oo######................................................................",
    "......................########o#ooo#ooo#ooo#o#o#o#o#######.................................................................",
    ".......................##########oooooooooooooo##########..................................................................",
    ".........................###############################...................................................................",
    "..........................############################.....................................................................",
    "............................########################.......................................................................",
    "...............................##################..........................................................................",
    "....................................#########.............................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 23, 1, 1);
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
    const t=frame%50,a=.105*sin(t*PI/25);
    rotate(earpiece,57,59,a);
    const level=pulse(t,5,13,16,25)+pulse(t,25,29,32,37);
    const y=59-R(23*sin(a));
    disk(34,y,3);
    if(level>=.3) disk(34,y,1,'o');
    if(level>.5) glint(34,y,3);
    return canvas;
  };
})();
return earbud_mono;
},
function(){
const quadcopter_mono = (() => {
  // ドローン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rear = { x: 15, y: 19, rows: [
    ".....###########...........................................................###########.....",
    "...###############.......................................................###############...",
    "..#################.....................................................#################..",
    ".####oooo#o#o#o#####...................................................####oooo#o#o#o#####.",
    ".###oooooooooo#o####...................................................###oo#ooooooo#o####.",
    "####ooooo#o#o########.................................................####ooo#o#o#o#o######",
    "###ooo#ooo#ooo#o#####.................................................###ooooo#ooo#o#o#o###",
    "####ooooo#o#o#o######.................................................####ooooo#o#o#o######",
    "###ooooooooooo#o#o###.................................................###ooo#ooooooo#o#o###",
    "####ooooo#o#o########.................................................####ooo#o#o#o#o######",
    "###ooo#ooo#ooo#o#####.................................................###ooooo#ooo#o#o#o###",
    "####ooooo#o#o#o######.................................................####ooooo#o#o#o######",
    "###ooooooooooo#o#o###.................................................###ooo#ooooooo#o#o###",
    "####ooooo#o#o########.................................................####ooo#o#o#o#o######",
    "###ooo#ooo#ooo#o#####.................................................###ooooo#ooo#o#o#o###",
    "#####################.................................................#####################",
    "######################...............................................######################",
    "###ooooooooooooooo#####.............................................#####ooooooooooooooo###",
    "###o#o#o#o#o#o#o#o######...........................................######o#o#o#o#o#o#o#o###",
    "####################o#####.......................................#####o####################",
    ".##################oooo#####...................................######ooo##################.",
    "..################o#ooo######.................................######ooo#o################..",
    "...####o###o#o#o#o#o#o#o#o####...............................####o#o#o#o#o#o#o#o###o####...",
    ".....###o###o#o#o#o#o#o#ooo#####...........................#####ooo#o#o#o#o#o#o###o###.....",
    "......###oo##ooo#ooo#ooo#ooo#####.........................####oooooo#ooo#ooo#o###o###......",
    ".......#####o###o#o#o#o#o#ooo######.....................######ooo#o#o#o#o#o###o#####.......",
    "........#####o###o#o#o#o#o#ooo#o####...................####o#ooo#o#o#o#o#o###o#####........",
    ".........#####o###o#o#o#o#o#o#ooo#####...............#####ooo#o#o#o#o#o#o###o#####.........",
    "...........####o###o#ooo#ooo#oooooo####.............#####ooo#ooo#ooo#ooo##oo####...........",
    "............######o#o#o#o#o#o#o#ooo######.........######ooo#o#o#o#o#o#o#o######............",
    "..............#####o###o#o#o#o#o#ooo#o####.......####o#ooo#o#o#o#o#o###o#####..............",
    "...............#####o###o#o#o#o#o#o#o#o#####...#####o#o#o#o#o#o#o#o###o#####...............",
    ".................####oo##ooo#ooo#ooo#ooo#####.####oooooo#ooo#ooo#o###o####.................",
    "..................####o###o#o#o#o#o#o#ooo#########ooo#o#o#o#o#o#o###o####..................",
    "....................#####o###o#o#o#o#o#ooo#o###o#ooo#o#o#o#o#o###o#####....................",
    ".....................#####o###o#o#o#o#o#ooo###o#ooo#o#o#o#o#o###o#####.....................",
    "......................#####o###o#ooo#ooo#o###ooo#ooo#ooo#ooo##oo#####......................",
    "........................####o###o#o#o#o#o###ooo#o#o#o#o#o#o###o####........................",
    "..........................#####o#o#o#o#o###ooo#o#o#o#o#o#o#o#####..........................",
    "...........................#####o###o#o###ooo#o#o#o#o#o###o#####...........................",
    "............................#####oo##oo##ooo#ooo#ooo#o###o#####............................",
    "..............................####o###o###o#o#o#o#o#o###o####..............................",
    "...............................####o#####o#o#o#o#o#o###o####...............................",
    ".................................#####o###o#o#o#o###o#####.................................",
    "..................................#######ooo#ooo##oo#####..................................",
    "...................................#######o#o#o###o#####...................................",
    ".....................................######o#o#o#o####.....................................",
    ".......................................#######o#####.......................................",
    "........................................###########........................................",
    ".........................................#########.........................................",
    "............................................###............................................"
  ] };

  const airframe = { x: 6, y: 39, rows: [
    "......................................####################...................................................",
    ".................................######################################......................................",
    "...............................############################################..................................",
    "..............................###############################################................................",
    ".............................#######oooooooooooooooooooooooooooooooo##########...............................",
    "............................#####o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo######..............................",
    "...........................####oooooooooooooooooooooooooooooooooooooooooooo######............................",
    "..........................####ooooooooooooooooooooooooooooooooooooooooooooooo#####...........................",
    ".........................####ooooooooooooooooooooooooooooooo#######ooooooooooo#####..........................",
    "........................####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#################ooo#o####.........................",
    "........................###ooooooooooooooooooooooooooooooo##################oooo####.........................",
    ".......................###oooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##################ooo#####........................",
    ".......................###oooooooooooooooooooooooooooooooooo################oooooo####.......................",
    "......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o####.......................",
    "......................####ooooooooooooooooooooooooooooooooooooooo#######ooooooooooo####......................",
    "......................###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#ooo###......................",
    ".....................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....................",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    ".....................###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o###.....................",
    "....#############....############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################...#############....",
    "..#################..#############################ooo#ooo#oo########################o####.#################..",
    ".###################.########################################################o#o#o#o########################.",
    ".###ooooooo#ooo#o###.###ooo#ooo#o###################################ooo#ooo#ooo#ooo#o#######ooooooo#ooo#o###.",
    "###o#ooooo#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#######o#ooooo#o#o#o#####",
    "###oooooooooooo#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o########oooooooooooo#o####",
    "###o#ooooo#o#o#######o#######o###o###o###o###o###o###o###o###o###o###o###o#ooooooo#####o###o#ooooo#o#o#######",
    "###oooooooo#ooo#o###oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo####oooo##oooooooo#ooo#o####",
    "###o#ooooo#o#o#o####oo#o###o###o###o###o###o###o###o###o###o###o###o###ooooooooo#####o#oo##o#ooooo#o#o#o#####",
    "###oooooooooooo#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#ooo##oooooooooooo#o####",
    "###o#ooooo#o#o#######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o###o#ooooo#o#o#######",
    "###oooooooo#ooo#o###ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o##oooooooo#ooo#o####",
    "###o#ooooo#o#o#o#####o#o#o#o###########o###o###o###o###o###o###o###o###o###o#####o#o#o#o###o#ooooo#o#o#o#####",
    "###oooooooooooo#o###o#ooo#oo######################o#o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo##oooooooooooo#o####",
    "###o#ooooo#o#o#######o#o#####o###############################o###o###o#########o#####o#o###o#ooooo#o#o#######",
    "####################oo###oo#########o#o#o########################################oo#####o####################",
    "#######################o###########o#o#o#############################################o#######################",
    "###ooooooooooooooo##o#############ooo#o#o#o###......###################################oo##ooooooooooooooo###",
    "#####o###o###o###o##########...####o#o#o######......#######################################o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o########.....####ooo#o#o#o###......##################o#o#o#######..#######ooooooooooooooo###",
    "######################........###ooo#o#o#o###......####o#o#o#o#o###o###o###o#######....######################",
    ".###################..........####o#o#o######.....####o#o#o#o#o###o###########o#####.....###################.",
    "..#################...........###ooo#o#o#o###.....###o#o#o#o#o######################......#################..",
    "...###############...........###ooo#o#o#o####....###o#o#o#o#o###o####ooo#ooo####o####......###############...",
    ".............................####o#o#o######.....####o#o#o#o###o#####################........................",
    ".............................###ooo#o#o#o###.....###o#o#o#o#o######o##o######o#######........................",
    ".............................####o#o#o######.....####o#o#o#o#########ooo#############........................",
    "............................####o#o#o######......###o#o#o#o###o###o#ooooo#####o###o###.......................",
    "............................###ooo#o#o#o###......####o#o#o#o###o#####ooo##############.......................",
    "............................####o#o#o#o####......###o#o#o#o###o##o####o########o##o###.......................",
    "............................###ooo#o#o#o###......####o#o#o#o##########################.......................",
    "...........................###ooo#o#o#o###.......###o#o#o#o###o###o###########o###o###.......................",
    "...........................####o#o#o######.......####o#o#o#o###o#####################........................",
    "...........................###ooo#o#o#o###.......###o#o#o#o#o######o#########o#######........................",
    "...........................####o#o#o##########...####o#o#o#o#########################........................",
    "..........................#####################..###o#o#o#o#o###o####ooo#ooo####o####........................",
    ".........................#######################..###o#o#o#o#o#################o####.........................",
    "........................###ooooooooooooooooooo###.####o#o#o#o#o###o###########o#####.........................",
    "........................###o#o#o#o#o#o#o#o#o#o###..####o#o#o#o#o###################..........................",
    "........................####o#o#o#o#o#o#o#o#o####...##################o#o#o#######...........................",
    ".........................#######################.....############################............................",
    "..........................#####################........########################..............................",
    "...........................###################........................#####..................................",
    ".................................#..........................................................................."
  ] };

  const motor = { x: -7, y: -7, rows: [
    ".....#####.....",
    "....#######....",
    "...#########...",
    "..###oo#o####..",
    ".###ooooooo###.",
    "###oooooo#o####",
    "###ooooooooo###",
    "####ooo#o#o####",
    "###ooooo#o#o###",
    "####o#o#o######",
    ".###oooo#o####.",
    "..####o######..",
    "...#########...",
    "....#######....",
    ".....#####....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 25, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,a=sin(t*PI/24),lift=-R(5*a);
    function propeller(x,y,phase){
      const angle=(t+phase)*PI/4,u=R(18*cos(angle)),v=R(6*sin(angle));
      for(const side of [-1,1]){
        const X=x+u*side,Y=y+v*side;
        stroke(x,y,X,Y,3);
        stroke(x,y-1,X,Y-1,0,'o');
      }
      paint(motor,x,y);
    }
    paint(rear,0,lift);
    for(const side of [-1,1]) propeller(60+35*side,20+lift,side);
    rotate(airframe,60,60,.066*a,0,lift);
    for(const side of [-1,1]) propeller(60+44*side,58+lift+R(2.7*a)*side,side<0?0:1);
    return canvas;
  };
})();
return quadcopter_mono;
},
function(){
const satellite_mono = (() => {
  // 人工衛星　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const panels = { x: -2, y: 36, rows: [
    "...##################################...................................................##################################...",
    "..####################################.................................................####################################..",
    ".######################################...............................................######################################.",
    "########################################.............................................########################################",
    "####oooooooooooooooooooooooooooooooo####.............................................####oooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###################################o####.............................................####o###################################",
    "####o#oooooooo##oooooooo##oooooooo######.............................................######oooooooo##oooooooo##oooooooo#o####",
    "#########o###o###o###o#######o###o######.............................................####o###o###o###o###o#######o###o#######",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o###o#####o#o###o###o###o###o####.............................................####o#o###o#######o###o###o###o#########",
    "####o#ooo#o#o###o#o#o#o###ooo#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#o###o###o###o#####o#o###o######.............................................####o###o###o###o###o#######o###o#######",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o###o#####o#o###o###o###o###o####.............................................####o#o###o#######o###o###o###o#########",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "########################################.............................................####o###################################",
    "####o###################################.............................................###################################o####",
    "#######o#o#o#o###o#o#o#o###o#o#o#o#o####.............................................####o#o#o#o#o###o#o#o#o###o#o#o#o#######",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o###########################################################o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#o###o###o###o#####o#o###o#######################################################o###o###o###o###o#######o###o#######",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o###########################################################o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o###o#####o#o###o###o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooo###o#o###o#######o###o###o###o#########",
    "####o#ooo#o#o###o#o#o#o###ooo#o#o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#o###o###o###o#####o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#######o###o#######",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o###o#######o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#######o###o###o###o#########",
    "####o##################################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###################################o####",
    "#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################################",
    "####o#oooooooo##oooooooo##oooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooo##oooooooo##oooooooo#o####",
    "###################################o#####################################################o###################################",
    "####o#ooo#o#o###o#o#o#o###ooo#o#o###########################################################o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#########o#########o#############################################################o###################################",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#########o#########o#######o####.............................................####o###################################",
    "####o#ooo#o#o###o#o#o#o###ooo#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#########o#########o############.............................................####o###################################",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "###################################o####.............................................####o###################################",
    "####o###################################.............................................###################################o####",
    "#######o#o#o#o###o#o#o#o###o#o#o#o######.............................................####o#o#o#o#o###o#o#o#o###o#o#o#o#######",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#########o#########o#######o####.............................................####o###################################",
    "####o#ooo#o#o###o#o#o#o###ooo#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#########o#########o############.............................................####o###################################",
    "####o#o#o#o#o###o#o#o#o###o#o#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "#######o#########o#########o#######o####.............................................####o###################################",
    "####o#ooo#o#o###o#o#o#o###ooo#o#o#######.............................................#######o#o#o#o###o#o#o#o###o#o#o#o#o####",
    "########################################.............................................####o###################################",
    "########################################.............................................########################################",
    ".######################################...............................................######################################.",
    "..####################################.................................................####################################..",
    "...##################################...................................................##################################..."
  ] };

  const craft = { x: 39, y: -4, rows: [
    "........................................................###.........",
    ".....................................................#########......",
    "....................................................###########.....",
    "...................................................####ooooo####....",
    "..................................................####o#o#o#o####...",
    ".................................................###oooooooo#o####..",
    "................................................####ooooooo#o######.",
    "................................................###ooooooooo#o#o###.",
    "................................................##o#ooooo#o#o######.",
    "...............................................###oooooooooo#o#o####",
    "...............######..........................###o#ooo#ooo#o#######",
    "..........#################....................###oooooooooo#o#o####",
    ".......#######################.................###o#o#o#o#o#o###o##.",
    ".....############################.............#####o#o#o#o#o#o#o###.",
    "....########oooooooooooo############.........#######o#o#o#o########.",
    "....######oooooooooooooooooo##########......####oo###ooo#o#o#oo###..",
    "...#######ooo#ooooooooooooooo#o#########...#####ooo#########o####...",
    "...####ooooooooooooooooooooooooooo############oooooo###o#o#o####....",
    "..######ooooooooooooooooooooooooooooo#########ooo#o############.....",
    "..######ooooooooooooooooooooooooooooooo#####ooooooo#oo########......",
    "..######o#ooo#ooo#ooo#ooo#ooo#ooooooooo#####ooo#o###o######.........",
    "..#######oooooooooooooooooooooooooooooo###ooooooo##o####............",
    "..####o##ooooooooooooooooooooooooooooo####ooo#o###o####.............",
    "..####o###ooooooooooooooooooooooooooo###ooooooo#oo####..............",
    "..####o###ooo#ooo#ooo#ooo#ooo#ooo#o#####ooo#o###o####...............",
    "..#####o###ooooooooooooooooooooooooo##ooooooo##o######..............",
    "..####o#o##oooooooooooooooooooooo#o###ooo#o###o########.............",
    "..####ooo###oooooooooooooooooooooo###oooooo##o###oo#####............",
    "..######oo####ooo#ooo#ooo#ooo#o#o###ooo#o###o###ooo#o####...........",
    "..#####oooo###oooooooooooooooooo###oooooo##o###ooooooo####..........",
    "..######oooo###oooooooooooooo#o###ooo#o###o###o#ooooo#o####.........",
    "...####oooooo##ooooooooooooooo###ooooooo#o###ooooooooooo####........",
    "...#####o#oooo##o#ooo#ooo#o#o###ooo#o#o#o###o#o#o#ooooo#o####.......",
    "...#####ooooooo##ooooooooooooo##ooooo##o###ooooooooooooooo###.......",
    "....####o#oooooo##ooooooo#o#o###o#o###o###o#o#o#o#o#ooooo#o###......",
    "....#####oooooooo###oooooooooo##ooo##o###oooooooooooooooooo####.....",
    "....######o#ooooo#####o#o#o#o###o#o#o###o#o#o#o#o#o#o#ooo#o#####....",
    "....#######oooooooo###oooooooo####o####oooooooooooooooooooooo###....",
    "...#######o#o#ooooo#####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..#########oooooooooo####ooooooooo#ooooooooooooooooooooooooooo###...",
    ".#####o#####o#ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".####ooo####oo#oooooooo####oooooooooooooooooooooooooooooooooooo###..",
    "######o#####o#o#ooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####oooo####ooooooooooooo#####ooo#o#oooooooooooooooooooooooooo####.",
    "######o#oo####ooo#ooooooo#oo####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####ooooo#####oooooooooooooo#####oooooooo#o#ooooooooooooooooooo###.",
    "######o#ooo#####ooo#ooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####ooooooo####ooooooooooooooooo#####oooooooooo#o#ooooooooooooo###.",
    "######o#ooooo#####ooo#ooooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####ooooooooo####ooooooooooooooooooo######oooooooooooooooooooo####.",
    "######o#ooooo#o#####ooo#ooooooooooooooo#######o#o#o#o#o#o#o#o#o####.",
    "#####ooooooo#ooo####ooooooooooooooooooooo########oooooooooooo######.",
    "######o#ooooo#oo########o###oooooooooooooooo######################..",
    "#####oooooooooooo######o#o#o#o#oooooooooooooooo###################..",
    "######o#ooooo#ooo#########o###o###ooooooooooooooooo###############..",
    "#####ooooooo#ooo#ooo#######o#o#o#o#o#ooooooooooooooo#o#o#o#o#####...",
    "######o#ooooo#ooo#o#o#######o###o###o###ooooooooooo#o###o########...",
    "#####ooooooooooooo#ooo#######o#o#o#o#o#o#o#o#ooooo#o#o#o#o######....",
    "######o#ooooo#ooo#o#o#o###########o###o###o###o###o###o########.....",
    "###################################o#o#o#o#o#o#o#o#o#o########......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#############o###o###o############.......",
    "############################################################........",
    "##########################################################..........",
    "########################################################............",
    "######o#ooooo#ooo#o#o#o#o#o#o###o#####################..............",
    "#####ooooooooooooo#ooo#ooo#o#o#o###o##############..................",
    "######o#ooooo#ooo#o#o#o#o#o###o############.........................",
    "#####ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    "######o#ooooo#ooo#o#o#o#o#o#o###o##########.........................",
    "#####ooooooooooooo#ooo#ooo#o#o#o###o#######.........................",
    "######o#ooooo#ooo#o#o#o#o#o###o############.........................",
    "#####ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    "######o#ooooo#ooo#o#o#o#o#o#o###o##########.........................",
    "#####ooooooooooooo#ooo#ooo#o#o#o###o#######.........................",
    "######o#ooooo#ooo#o#o#o#o#o###o############.........................",
    "#####ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    "######o#ooooo#ooo#o#o#o#o#o#o###o##########.........................",
    "#####ooooooooooooo#ooo#ooo#o#o#o###o#######.........................",
    "######o#ooooo#ooo#o#o#o#o#o###o############.........................",
    "#####ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    "######o#ooooo#ooo#o#o#o#o#o#o###o##########.........................",
    "###########################################.........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................",
    "###########################################.........................",
    "###########################################.........................",
    "###########################################.........................",
    "######o#ooooo#ooo#o#o#o#o#o###o############.........................",
    "#####ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    "######o#ooooo#ooo#o#o#o#o#o#o###o##########.........................",
    "#####ooooooooooooo#ooo#ooo#o#o#o###o#######.........................",
    "######o#ooooo#ooo#o#o#o#o#o###o############.........................",
    "#####ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.........................",
    "######o####################################.........................",
    "#####oo####################################.........................",
    "########ooooooooooooooooooooooooooo########.........................",
    "#####o###ooo#ooo#ooo#ooo#ooo#ooo#oo##o#####.........................",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    ".####o###o#o#o#o#o#o#o#o#o#o#o#o#o########..........................",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........................",
    "..#######ooo#o#o#o#o#o#o#o#o#ooo#oo######...........................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#####.............................",
    ".....#################################..............................",
    "......###############################...............................",
    ".......#############################................................",
    "........#######ooo#o#o#############.................................",
    "..........####ooo#o######...........................................",
    ".........####ooo#oo######...........................................",
    ".........###ooo#o###o###............................................",
    "........#####o#o###o####............................................",
    "........####o#o#o#o####.............................................",
    ".......####ooooo#o####..............................................",
    "......########o######...............................................",
    ".....################...............................................",
    ".....###ooo#o###o###................................................",
    "....###ooooo#o######................................................",
    "...###ooooooo######.................................................",
    "...###oooooooo####..................................................",
    "...###o#ooo#o#o###..................................................",
    "...###oooooo#o####..................................................",
    "...###o#o#o#######..................................................",
    "....###ooo#o#o###...................................................",
    ".....#####o#####....................................................",
    "......#########.....................................................",
    ".......#######......................................................",
    "........#####......................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 27, 1, 1);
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

  const { round:R, sin, cos, PI, abs, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,a=.126*sin(t*PI/28);
    rotate(panels,60,61,a);
    const pos=floor((t%28)*.84);
    for(const side of [-1,1]) for(let i=0;i<4;i++){
      const dx=side*(11+pos-i);
      if(abs(dx)<11||abs(dx)>23) continue;
      const x=R(2.35*dx),y=-16+10*i;
      const X=60+R(x*cos(a)-y*sin(a)),Y=61+R(y*cos(a)+x*sin(a));
      stroke(X-2,Y,X+2,Y,1,'o');
    }
    rotate(craft,60,61,a);
    return canvas;
  };
})();
return satellite_mono;
},
function(){
const audiocassette_mono = (() => {
  // カセットテープ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const caseAndLabel = { x: -2, y: 16, rows: [
    ".......###############################################################################################################.......",
    ".....###################################################################################################################.....",
    "....#####################################################################################################################....",
    "...#######################################################################################################################...",
    "..#########################################################################################################################..",
    ".#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.",
    ".##################################################################################################################o########.",
    "######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    "###########o#####################################################################################################o###o#######",
    "####o#o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo####o#o####",
    "#########oo##o#################################################################################################o##oo###o#####",
    "####o#o####oo####################################################################################################oo###o#o####",
    "###########o#####################################################################################################o###########",
    "####o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#o#o####",
    "##############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##############",
    "####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o####",
    "#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############",
    "####o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o####",
    "#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############",
    "####o#o#o#o##oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo##o#o#o#o####",
    "#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############",
    "####o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o####",
    "#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############",
    "####o#o#o#o##oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo##o#o#o#o####",
    "#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############",
    "####o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o####",
    "#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############",
    "####o#o#o#o##oooooooooooooooooooo###########################################################oooooooooooooooooooo##o#o#o#o####",
    "#############o#ooo#ooo#ooo#ooo#################################################################ooo#ooo#ooo#ooo#o#############",
    "####o#o#o#o##ooooooooooooooo#####################################################################ooooooooooooooo##o#o#o#o####",
    "#############o#o#o#o#o#o#o#########################################################################o#o#o#o#o#o#o#############",
    "####o#o#o#o##oooooooooooo###########################################################################oooooooooooo##o#o#o#o####",
    "#############o#o#o#o#o#o#############################################################################o#o#o#o#o#o#############",
    "####o#o#o#o##ooooooooooo#############################################################################ooooooooooo##o#o#o#o####",
    "#############o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#############",
    "####o#o#o#o##oooooooooo########################ooooooooooooooooooooooooooooooo########################oooooooooo##o#o#o#o####",
    "#############o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#############",
    "####o#o#o#o###o#o#o#o###########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#############",
    "####o#o#o#o###o#o#o#o##########################ooooooooooooooooooooooooooooooo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#############",
    "####o#o#o#o###o#o#o#o###########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#############",
    "####o#o#o#o###o#o#o#o##########################ooooooooooooooooooooooooooooooo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#############",
    "####o#o#o#o###o#o#o#o###########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#############",
    "####o#o#o#o###o#o#o#o##########################ooooooooooooooooooooooooooooooo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#############",
    "####o#o#o#o###o#o#o#o###########################ooo#o#o#o#o#o#o#o#o#o#o#ooo#oo##########################o#o#o#o###o#o#o#o####",
    "#############o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#############",
    "####o#o#o#o###o#o#o#o#o#########################ooooooooooooooooooooooooooooo#########################o#o#o#o#o###o#o#o#o####",
    "#############o#o#o#o#o#o#############################################################################o#o#o#o#o#o#############",
    "####o#o#o#o###o#o#o#o#o###############################################################################o#o#o#o#o###o#o#o#o####",
    "#############o#o#o#o#o#o#############################################################################o#o#o#o#o#o#############",
    "####o#o#o#o###oooooooooooo#########################################################################oooooooooooo###o#o#o#o####",
    "###############ooo#ooo#ooo#o#####################################################################o#ooo#ooo#ooo###############",
    "####o#o#o#o#o###oooooooooooooo#################################################################oooooooooooooo###o#o#o#o#o####",
    "#############################################################################################################################",
    "####o#o#o#o#o#o###############################################################################################o#o#o#o#o#o####",
    "#############################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############################################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o###############################################################################o#o#o#o#o#o#o#o#o#o####",
    "###########################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#############################",
    "####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o####",
    "#########################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########################",
    "####o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o####",
    "###########################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#########################",
    "####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o####",
    "#########################o###o#######o###########o###o###o###o###o###o###o###########o###########o###########################",
    "####o#o#o#o#o#o#o#o#o###ooo#o#########o#o###o###o#o#o#o#o#o#######o#o#o#o#o#o###o###o#o#########o#o#o###o#o#o#o#o#o#o#o#o####",
    "#######################o#o#o###########o###########o###o######o####o###o###o#######################o#########################",
    "####o#o#o#o#o#o#o#o#####ooo#o#####o###o#o#######o#o#o#o#o#o##oo###o#o#o#o#o#o#######o#o###o#####o#ooo#####o#o#o#o#o#o#o#o####",
    "#########################o#######################o###o###o###o#o#####o###o###########o###########o#o#o#######################",
    "####o#o####o####o#o###o#o#o#o###o#####o#o#######o#o#o#o#o#o###oo##o#o#o#o#o#o#######o#o#####o###o#o#o#o###o#o####o####o#o####",
    "##########oo###########o###o###########o###o###o###o###o######o####o###o###o###o###o###############o#############o###########",
    "####o#o##oo#oo##o#o###ooo#o#o##oo#oo##o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#ooo###o#o##oo#oo##o#o####",
    "###########o#########o#o#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###########o###o###########o###########",
    "######o####o####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####o####o######",
    ".######################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####################.",
    ".#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####.",
    "..###################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####################..",
    "...#######################################################################################################################...",
    "....#####################################################################################################################....",
    ".....###################################################################################################################.....",
    ".......###############################################################################################################......."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R, sin, cos, PI, abs, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,wind=pulse(t,2,34,40,62);
    paint(caseAndLabel);
    for(const side of [-1,1]){
      const a=PI*(1.5*wind+.035*side);
      const width=7+R((wind-.5)*14*side);
      for(let j=-9;j<=9;j++){
        const length=width-floor(abs(j)/4);
        for(let k=0;k<length;k++){
          const x=60+side*(15-k);
          dot(x,59+j,shade(x,j,k===length-2?8:14));
        }
      }
      const x=60+25*side;
      disk(x,59,15);
      disk(x,59,12,'o');
      disk(x,59,9);
      for(let i=0;i<6;i++){
        const angle=a+PI*i/3;
        disk(x+8*cos(angle),59+8*sin(angle),2,'o');
      }
    }
    return canvas;
  };
})();
return audiocassette_mono;
},
function(){
const microchip_mono = (() => {
  // 集積回路　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const packageBody = { x: -1, y: -1, rows: [
    ".....................#########...#########...#########...#########...#########...#########...#########.....................",
    "....................###########.###########.###########.###########.###########.###########.###########....................",
    "...................#####################################################################################...................",
    "...................###o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................####o#o#o#######o#o#o#######o#o#o#######o#o#o#######o#o#o#######o#o#o#######o#o#o####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................#####################################################################################...................",
    "...................#####################################################################################...................",
    "..................#######################################################################################..................",
    "..########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..",
    ".####################o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####################.",
    "########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################",
    "###ooooooo#ooooo#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooo###",
    "####oooooooooooo######o####################################################################################oooo#ooooooo####",
    "###ooooooo#ooooo###ooooo#o#######################################################################o#o#######ooooooooooooo###",
    "####o###o###o#######o#######################################################################################o###o###o######",
    "###o#o#o#o#o#o#o###ooo#o#####o#o###################################################################o#######o#o#o#o#o#o#o###",
    "######o###o###o#####o#######o###o#######o#########o###########o#########o###########o#########################o###o###o####",
    "###o#o#o#o#o#o#o###ooo#o###o#####o###o#o#o###o###o#o#o###o###oo##o###o###o###o###o#o#o###o###o#####o#######o#o#o#o#o#o#o###",
    "####################o#####o#######o#####o#####################o#########o###########o######################################",
    ".##################ooo#o###############oo##########o#########o###########o#########oo##############o######################.",
    "..##################o#####o#######o###############o#####################o################################################..",
    ".##################ooo#o###o#####o###o#o#o###o###o###o###o###o###o###o###o###o###o#o#o###o###o#####o######################.",
    "####################o#######o###o#######o###############################o##################################################",
    "###ooooooo#ooooo###ooo#o#####o#o#########o#########o#########o#########o#########o#################o#######ooooooooooooo###",
    "####oooooooooooo####o#####################o#####################################o##########################oooo#ooooooo####",
    "###ooooooo#ooooo###ooo#o#########o###o###o#o#o###o###o###o###o###o###o###o###o#o#o###o###o###o#####o#######ooooooooooooo###",
    "####o###o###o#######o#######################o###############################################################o###o###o######",
    "###o#o#o#o#o#o#o###ooo#o###ooo###############o#######o#######o#######o#######o#####################o#######o#o#o#o#o#o#o###",
    "######o###o###o#####o#######o#o#o#############o#######o#############o#######o#############o#o#o###############o###o###o####",
    "###o#o#o#o#o#o#o###ooo#o#####o###o###o###o###o#o#o###o###o###o###o###o###o#o#o###o###o###o###ooo###o#######o#o#o#o#o#o#o###",
    "####################o###############################################o###################o##################################",
    ".##################ooo#o###########o###################################################o###########o######################.",
    "..##################o###############o#################################################o##################################..",
    ".##################ooo#o#####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####o######################.",
    "####################o#######################o###o###o###o###o###o###o###o###o#######o######################################",
    "###ooooooo#ooooo###ooo#o#####################o###############################o#####o###############o#######ooooooooooooo###",
    "####oooooooooooo####o###################o###o#################################o###o########################oooo#ooooooo####",
    "###ooooooo#ooooo###ooo#o#####o###o###o###o###o##ooooooooooooooooooooooooooo##o###o###o###o###o#####o#######ooooooooooooo###",
    "####o###o###o#######o#######o#o#############o###ooooooooooooooooooooooo#o#o#################################o###o###o######",
    "###o#o#o#o#o#o#o###ooo#o###o#o#o#o###########o##oooooooooooooooooooooo#ooo###o###########o#o#o#o###o#######o#o#o#o#o#o#o###",
    "######o###o###o#####o#############o#########o###ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#########o###o#o###############o###o###o####",
    "###o#o#o#o#o#o#o###ooo#o#####o###o###o###o###o##oooooooooooooooooooooooo#o###o###o###o###o###o#####o#######o#o#o#o#o#o#o###",
    "####################o#######################o###ooo#o#o#o#o#o#o#o#o#o#o#############o######################################",
    ".##################ooo#o###############o#o###o##oooooo#ooo#ooo#ooo#ooo#o#o###o###o#o###############o######################.",
    "..##################o#######################o###ooo#o#o#o#o#o#o#o#o#o#o#######o##########################################..",
    ".##################ooo#o#####o###o###o###o###o##oooooooooooooooooooooooo#o###o###o###o###o###o#####o######################.",
    "####################o#######################o###ooo#o#o#o#o#o#o#o#o#o#o####################################################",
    "###ooooooo#ooooo###ooo#o#####################o##oooooo#ooo#ooo#ooo#ooo#o#o###o#####################o#######ooooooooooooo###",
    "####oooooooooooo####o#######################o###ooo#o#o#o#o#o#o#o#o#o#o#######o############################oooo#ooooooo####",
    "###ooooooo#ooooo###ooo#o###o#oo##o###o###o###o##oooooooooooooooooooooooo#o###o###o###o###o###o#####o#######ooooooooooooo###",
    "####o###o###o#######o#######o###o###o###o###o###ooo#o#o#o#o#o#o#o#o#o#o#############o###o###o###############o###o###o######",
    "###o#o#o#o#o#o#o###ooo#o#####################o##oooooo#ooo#ooo#ooo#ooo#o#o###o##############oo#o###o#######o#o#o#o#o#o#o###",
    "######o###o###o#####o#######################o###ooo#o#o#o#o#o#o#o#o#o#o#######o###############################o###o###o####",
    "###o#o#o#o#o#o#o###ooo#o#####o###o###o###o###o##oooooooooooooooooooooooo#o###o###o###o###o###o#####o###o###o#o#o#o#o#o#o###",
    "####################o#######################o###ooo#o#o#o#o#o#o#o#o#o#o####################################################",
    ".##################ooo#o#####################o##oooooo#ooo#ooo#ooo#ooo#o#o###o#####################o###o##################.",
    "..##################o#######################o###ooo#o#o#o#o#o#o#o#o#o#o#######o##########################################..",
    ".##################ooo#o#####o###o###o#o#o###o##oooooooooooooooooooooooo#o###o###o#o#o###o###o#####o###o##################.",
    "####################o#######################o###ooo#o#o#o#o#o#o#o#o#o#o#############o######################################",
    "###ooooooo#ooooo###ooo#o#####################o##oooooo#ooo#ooo#ooo#ooo#o#o###o#####################o###o###ooooooooooooo###",
    "####oooooooooooo####o#######o#o###o#########o###ooo#o#o#o#o#o#o#o#o#o#o#######o#########o##################oooo#ooooooo####",
    "###ooooooo#ooooo###ooo#o###o#o#o#o###o###o###o##oo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o###o###o###ooooooooooooo###",
    "####o###o###o#######o#######################o###o###########################################o#o#############o###o###o######",
    "###o#o#o#o#o#o#o###ooo#o#####################o##oo#o#o#o#o#o#o#o#o#o#o#o#o###o#####################o###o###o#o#o#o#o#o#o###",
    "######o###o###o#####o###################o###o#################################o###o###########################o###o###o####",
    "###o#o#o#o#o#o#o###ooo#o#####o###o###o#o#o###o###############################o###o#o#o###o###o#####o###o###o#o#o#o#o#o#o###",
    "####################o#######################o###o###o###o###o###o###o###o###o#######o######################################",
    ".##################ooo#o#############o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#############o###o##################.",
    "..##################o###############o#################################################o##################################..",
    ".##################ooo#o#####o###o#o#o###o#######################################o###o#o#o###o#####o###o##################.",
    "####################o###############################################o###################o##################################",
    "###ooooooo#ooooo###ooo#o###ooo###o#############o#############o#############o#############o#########o###o###ooooooooooooo###",
    "####oooooooooooo####o#######o#o#o#############o#######o#############o#######o#############o#o#o############oooo#ooooooo####",
    "###ooooooo#ooooo###ooo#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo###o###o###ooooooooooooo###",
    "####o###o###o#######o#######################o###############################################################o###o###o######",
    "###o#o#o#o#o#o#o###ooo#o###################o#################o#################o###################o###o###o#o#o#o#o#o#o###",
    "######o###o###o#####o#####################o#####################################o#############################o###o###o####",
    "###o#o#o#o#o#o#o###ooo#o#####o###o###o###o###o###o#o#o###o###o###o###o#o#o###o###o###o###o###o#####o###o###o#o#o#o#o#o#o###",
    "####################o###################o###############################o##################################################",
    ".##################ooo#o###############o#####################o#####################o###############o###o##################.",
    "..##################o#############################o#####################o################################################..",
    ".##################ooo#o#####o###o###ooo#o###o###o###o###o###o###o###o#o#o###o###ooo#o###o###o#####o###o##################.",
    "####################o#################o#####################o###########o#########o########################################",
    "###ooooooo#ooooo###ooo#o###############o#########o##########oo#########o###########o###############o###o###ooooooooooooo###",
    "####oooooooooooo####o#################o###########o#########o###########o#########o########################oooo#ooooooo####",
    "###ooooooo#ooooo###ooo#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o###o###ooooooooooooo###",
    "####o###o###o###############################################################################################o###o###o######",
    "###o#o#o#o#o#o#o###o#o#o#o#######################################################################o#o###o###o#o#o#o#o#o#o###",
    "######o###o###o###############################################################################################o###o###o####",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###",
    "###########################################################################################################################",
    ".####################o####################################################################################################.",
    "..#######################################################################################################################..",
    "..................#######################################################################################..................",
    "...................#####################################################################################...................",
    "...................#####################################################################################...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###o###o#######o###o#######o###o#######o###o#######o###o#######o###o#######o###o#####...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o#####ooo#o#o###...................",
    "...................###oooooo######oooooo######oooooo######oooooo######oooooo######oooooo######oooooo####...................",
    "...................###o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o###...................",
    "...................#####################################################################################...................",
    "....................###########.###########.###########.###########.###########.###########.###########....................",
    ".....................#########...#########...#########...#########...#########...#########...#########....................."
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

  const { round:R, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(packageBody);
    for(let i=0;i<7;i++){
      const k=24+i*12,d=t-i*2;
      if(d<0||d>11) continue;
      const p=55-R(2.35*min(9,d));
      for(const side of [-1,1]){
        const v=60+side*p;
        disk(k,v,3,d<6?'#':'o');disk(v,k,3,d<6?'#':'o');
        disk(k,v,2,'o');disk(v,k,2,'o');
      }
    }
    const level=pulse(t,12,22,25,33);
    if(level){
      const r=R(12*level);
      for(let y=60-r;y<=60+r;y++) for(let x=60-r;x<=60+r;x++){
        dot(x,y,shade(x,y,1));
      }
      glint(55,55,R(7*level));
    }
    return canvas;
  };
})();
return microchip_mono;
},
function(){
const harddisk_mono = (() => {
  // ハードディスク　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chassis = { x: 9, y: -1, rows: [
    "...........#################################################################################...........",
    "........#######################################################################################........",
    "......###########################################################################################......",
    ".....#############################################################################################.....",
    "....#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######....",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "..#####o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#####..",
    "..####o#########################################################################################o####..",
    ".##########o#####o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#####o####o#####.",
    ".#####o###o#o#################################o#o#o#o#####################################o#o###o#####.",
    ".####o###ooo#o###o###o###o###o#########o#o#ooooooooooooo#o#o#########o###o###o###o###o###ooo#o###o####.",
    "####o###o#o#o#o#####################o#ooooooooooooooooooooooo#o#########################o#o#o#o###o####",
    "####oo###o#ooo###o#o#o#o#o#o#######oooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o###o#ooo###o#####",
    "####o#o###o#o###################ooooooooooooo#########ooooooooooooo#######################o#o#####o####",
    "#####oo####o#####o###o###o#####ooooooooo###################ooooooooo#####o###o###o###o#####o#####o#####",
    "####o#o#####################o#ooooooo#########o#o#o#o#########ooooooo#o###########################o####",
    "####ooo##o###o#o#o#o#o#####ooooooo######ooooooooooooooooooo#####oooooooo#####o#o#o#o#o#o#o###o###o#####",
    "####o#o###################ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo#########################o####",
    "#####oo##o###o###o#######ooooo#####ooooooooooooooooooooooooooooo#####ooooo#######o###o###o###o###o#####",
    "####o#o#################ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#######################o####",
    "####ooo##o#o#o#o#o#####ooooo###ooooooooooooooooooooooooooooooooooooo###oooooo####o#o#o#o#o#o#o###o#####",
    "####o#o###############ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#####################o####",
    "#####oo##o###o#######ooooo###ooooooooooooo#o#ooooooooo#o#ooooooooooooo###ooooo#######o###o###o###o#####",
    "####o#o#############ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###################o####",
    "####ooo##o#o#o#o###ooooo##oooooooooooooooooooooooooooooooooooo#oooooooooo##ooo#oo##o#o#o#o#o#o###o#####",
    "####o#o###########ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#################o####",
    "#####oo##o###o###ooooo###ooooooooo#ooooooooooooooooooooooooooooo#ooooooooo###o#o#o###o###o###o###o#####",
    "####o#o#########ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###############o####",
    "####ooo##o#o####oooo###ooooooo#ooooooooooooooooooooooooooooooooooooooooooooo###ooo#####o#o#o#o###o#####",
    "####o#o#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###############o####",
    "#####oo##o#####oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#####o###o###o#####",
    "####o#o#######ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#############o####",
    "####ooo##o####oooo##oooooooooooooooooooooooooo#######ooooooooooooooooo#oooooooo##o#oo####o#o#o###o#####",
    "####o#o#######ooo###o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o###o#o#############o####",
    "#####oo##o###oooo##ooooooo#oooooooooooooo#####ooooooo#####oooooooooooooo#ooooooo###o#o###o###o###o#####",
    "####o#o#####ooooo###o#o#o#o#o#o#o#o#o#o####oooooooooooo#####o#o#o#o#o#o#o#o#o#o###o#o#o###########o####",
    "####ooo##o##oooo##oooooooooooooooooooo####ooooooooooooooo####oooooooooooooooooooo##ooo###o#o#o###o#####",
    "####o#######oooo##o#o#o#o#o#o#o#o#o#o###ooo##oo#o#o#oo##o#o###o#o#o#o#o#o#o#o#o#o###o#o###########o####",
    "#####o#####ooooo##oooooo#oooooooooooo##ooo####oo#ooo#####ooo##oooooooooooo#oooooo##o#o#o#####o###o#####",
    "####o#######ooo###o#o#o#o#o#o#o#o#o###oooo####o#o#o#o#####o#o###o#o#o#o#o#o#o#o#o###o#o###########o####",
    "####oo#####oooo##oooooooooooooooooo###oooo###o#ooo#ooo##oo#oo###oooooooooooooooooo##oo#o###o#o###o#####",
    "####o#######ooo###o#o#o#o#o#o#o#o#o##oooo#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###########o####",
    "#####o#####oooo##ooooooooooooooooo##oooo#ooo##########oo#ooo#oo##ooooooooooooooooo###o#o#####o###o#####",
    "####o######oooo###o#o#o#o#o#o#o#o###ooo#o#o#####o#o#####o#o#o#o###o#o#o#o#o#o#o#o###o#o###########o####",
    "####oo#####ooo##oooooo#ooooooooooo##oooooo####ooooooo###oo#ooo###oooooooooooooooooo##o#oo##o#o###o#####",
    "####o#####oooo##o#o#o#o#o#o#o#o#o##oooo#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#########o####",
    "#####o#####ooo##oooooo#oooooooooo##ooo#o#o##ooo#####ooo##ooo#ooo##oooooooooo#oooooo##o#o#####o###o#####",
    "####o#####oooo##o#o#o#o#o#o#o#o#o##oo###o###o#o#####o#o###o###o###o#o#o#o#o#o#o#o#o###o#o#########o####",
    "####oo#####ooo##oooooo#oooooooooo##o#####o##oo#######oo##o#####o##ooooooooooooooooo##o#oo##o#o###o#####",
    "####o#####oooo##o#o#o#o#o#o#o#o#o##oo###o###o#o#####o#o###o###o###o#o#o#o#o#o#o#o#o###o#o#########o####",
    "#####o#####ooo##oooooo#oooooooooo##ooo#o#o##ooo#####ooo##ooo#ooo##oooooooooo#oooooo##o#o#####o###o#####",
    "####o#####oooo##o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#########o####",
    "####oo#####ooo##oooooo#ooooooooooo##oo#ooo####ooooooo###oo#ooo###oooooooooooooooooo##o#oo##o#o###o#####",
    "####o#######o#o###o#o#o#o#o#o#o#o###o#o#o#o#####o#o#####o#o#o#o###o#o#o#o#o#o#o#o###o#o###########o####",
    "#####o#####o#o###ooooooooooooooooo###ooo#ooo##########oo#ooo#oo##ooooooooooooooooo###o#o#####o###o#####",
    "####o#######o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###########o####",
    "####oo#####ooo###oooooooooooooooooo####ooo###o#ooo#ooo##oo#oo###oooooooooooooooooo##oo#o###o#o###o#####",
    "####o#######o#o###o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#####o#o###o#o#o#o#o#o#o#o#o###o#o###########o####",
    "#####o#####o#o#o##oooooo#oooooooooooo##o#o####oo#ooo#####ooo##oooooooooooo#oooooo##o#o#o#####o###o#####",
    "####o#######o#o###o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o###o#o###########o####",
    "####oo###o##oo#o##oooooooooooooooooooo#####ooo#ooo#ooo#oo####oooooooooooooooooooo##ooo###o#o#o###o#####",
    "####o#######o#o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o###########o####",
    "#####o###o###o#o###ooooooo#oooooooooooooo#####oo#ooo######oooooooooooooo#ooooooo###o#o###o###o###o#####",
    "####o#########o#o###o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o###o#o#############o####",
    "####oo###o#####ooo##oooooooooooooooooooooooooo#######ooooooooooooooooo#oooooooo##o#oo####o#o#o###o#####",
    "####o#########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#############o####",
    "#####o###o#####o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#####o###o###o#####",
    "####o###########o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###############o####",
    "####oo###o#o####oo#o###ooooooo#ooooooooooooooooooooooooooooooooooooooooooooo###ooo#####o#o#o#o###o#####",
    "####o###########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###############o####",
    "#####o###o###o###o#o#o###ooooooooo#ooooooooooooooooooooooooooooo#ooooooooo###o#o#o###o###o###o###o#####",
    "####o#############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#################o####",
    "####oo###o#o#o#o###ooo#o##oooooooooooooooooooooooooooooooooooo#oooooooooo##ooo#oo##o#o#o#o#o#o###o#####",
    "####o###############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###################o####",
    "#####o###o###o#######o#o#o###ooooooooooooo#o#ooooooooo#o#ooooooooooooo###o#o#o#######o###o###o###o#####",
    "####o#################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####################o####",
    "####oo###o#o#o#o#o#####ooo#o###ooooooooooooooooooooooooooooooooooooo###ooo#oo######o#o#o#o#o#o###o#####",
    "####o###################o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######################o####",
    "#####o###o###o###o#######o#o#o#####ooooooooooooooooooooooooooooo#####o#o#o#####o#o#######o###o###o#####",
    "####o#####################o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#######o#################o####",
    "####oo###o#o#o#o#o#o#o#####ooo#ooo######ooooooooooooooooooo#####oo#ooo#o#####o#o#o#o#o###o#o#o###o#####",
    "####o#######################o#o#o#o#o#########o#o#o#o#########o#o#o#o#o###########################o####",
    "#####o###o###o###o###o###o#####o#o#o#o#o###################o#o#o#o#o#####o#o#o#o#o#o#o#o#####o###o#####",
    "####o###########################o#o#o#o#o#o#o#########o#o#o#o#o#o#o#####o###o###o###o###o#########o####",
    "####oo###o#o#o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######o#o#o#o#o#o#o#o#o#o###o###o#####",
    "####o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################o####",
    "#####o###o###o###o###o###o###o#########o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "####o#########################################o#o#o#o###########o###o###o###o###o###o###o#########o####",
    "####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o#############################################################################################o####",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o#######################################################o###o###o###o###o###o###o###o###o#####o####",
    "####oo###o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o#############################################################################################o####",
    "#####o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o###############o###o###o###o###o###o###o###o###o#######o###o###o###o###o###o###o###o###o#####o####",
    "####oo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o#############o###o###o###o###o###o###o###o###o###o###########################################o####",
    "#####o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o###############o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#########o####",
    "####oo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####o#############o###o###o###o###o###o###o###o###o###o###########################################o####",
    "#####o###o###o#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "####o###############o###o###o###o###o###o###o###o###o###o#######o###o###o###o###o###o###o#########o####",
    "####oo###o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "####o#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#######################################o####",
    "#####o###o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####",
    "####o###############oo##oo##oo##oo##oo##oo##oo##o###o###o###o###o###o###o###o###o###o#############o####",
    "####oo#########o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###########o#####",
    "####o#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###################################o####",
    "#####o###ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######ooooo###o#####",
    "####o#o###oo############################################################o###o#############oo####o#o####",
    "####oo##ooo#ooo##o#################################################o###############o#o##ooo#ooo########",
    ".#####o#####o###############################################################################o#########.",
    ".####o###ooooo###########################################################################ooooo###o####.",
    ".#####o####o###############################################################################o####o#####.",
    "..#####o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######oo####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######..",
    "...######o###################################################################################o######...",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    ".....#############################################################################################.....",
    "......###########################################################################################......",
    "........#######################################################################################........",
    "...........#################################################################################..........."
  ] };

  const arm = { x: -15, y: -48, rows: [
    ".............#####.............",
    "............#######............",
    "...........#########...........",
    "..........###ooooo###..........",
    "..........####o#o####..........",
    ".........####ooo#o####.........",
    "........######o#o######........",
    "........#####o#o#o#####........",
    "........###############........",
    ".......####oo######o####.......",
    ".......####oo#o#o#o#####.......",
    ".......####ooooooo#o####.......",
    ".......###o#ooo#o#o#####.......",
    ".......###oooooo#o#o####.......",
    ".......###ooooo#o#o#o###.......",
    "......####oooooooo#o#####......",
    "......####o#o#o#o#o######......",
    "......####oooooo#o#o#####......",
    "......###oooo#o#o#o#o####......",
    "......###ooooo###o#o#o###......",
    "......###oo#o#####o######......",
    ".....####ooooo#o#o#o#o####.....",
    ".....####oooo#####o#o#####.....",
    ".....####oooo##o###o#o####.....",
    ".....###ooooo#####o#######.....",
    ".....###ooooo##o###o#o####.....",
    ".....###ooooo#####o#o#####.....",
    ".....###oooo###o###o#o#####....",
    "....####ooo################....",
    "....####oooo###o###o#o#####....",
    "....####oooo########o######....",
    "....###ooooo#o#o#o#o#o#o###....",
    "....####ooo################....",
    "....###oooo##o#o#o###o#####....",
    "...#####ooo#########o#######...",
    "...####oo##############o####...",
    "...#########o#o#o#o#########...",
    "...#######ooooooooooo#######...",
    "...#####o#o#o#o#o#o#o#o#####...",
    "..#####ooooooooooooooooo#####..",
    "..####o#o#o#o#####o#o#o#o####..",
    "..###oooooo#########oooooo###..",
    ".#####o#o#######o#####o#o#####.",
    ".###ooooo####o###o####ooooo###.",
    ".###o#o#################o#o###.",
    "###ooooo#######o#######ooooo###",
    "####o#o#######ooo###o###o#o####",
    "###oooo##o###ooo#o###o##oooo###",
    "####o#o#####o#o#o#o#####o#o####",
    "###oooo##o###o#ooo###o##oooo###",
    "####o#o#######ooo###o###o#o####",
    "###ooooo#######o#######ooooo###",
    ".###o#o#################o#o###.",
    ".###oo#o#####o###o####ooooo###.",
    ".#######o#######o#######o#####.",
    "..###ooo#o###########o#ooo###..",
    "...###o###o#######o###o#o###...",
    "...####ooo#o#o#o#o#o#ooo####...",
    "....####o###o###o###o#o####....",
    ".....#####oo#o#o#o#oo#####.....",
    "......######o#o#o#o######......",
    "........###############........",
    ".........#############.........",
    "............#######............"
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,a=t*PI/15;
    paint(chassis);
    for(let y=-32;y<=32;y++) for(let x=-32;x<=32;x++){
      const d=x*x+y*y;
      if(d<285||d>1024) continue;
      const ray=cos(2*(Math.atan2(y,x)-a-.9));
      if(ray>.68||ray<-.76) dot(x+58,y+47,shade(x,y,ray<0?8:ray>.95?0:2));
    }
    const seek=pulse(t,6,17,22,31)+.57*pulse(t,29,36,40,54);
    rotate(arm,0,0,-1.08+.92*seek,84,93);
    return canvas;
  };
})();
return harddisk_mono;
}
]);
