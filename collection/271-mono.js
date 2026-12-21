window.pixelBatch("271-mono",[
function(){
const ringleader_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 176;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const uniform = { x: 0, y: 60, rows: [
    "...............#.......................................................#...............",
    "........###############.........................................###############........",
    "......###################.....................................###################......",
    "....###########o###########.###########################################o###########....",
    "...######o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o######...",
    "..####ooo#ooo#ooo#ooo#ooo#######ooooooooooooooooooooooooooo###ooo#ooo#ooo#ooo#ooo####..",
    ".####ooooooooooooooooooooo###o###ooooooooooooooooooooooooo###ooooooooooooooooooooo####.",
    ".###ooooooooooooooooooooooo###o#o#oooooooooooooooooooooooo##ooooooooooooooooooooooo###.",
    "###o#ooooooooooooooooooooo#o#######oooooooooooooooooooooo##o#ooooooooooooooooooooo#o###",
    ".#####o####o####o####o##o#o###o#o###oooooooooooooooooooooo####o####o####o####o##o#o###.",
    ".####o#o###o###o#o###o###o###o#######ooooooooooooooooooooo###o#o###o###o#o###o###o####.",
    "..###ooo##ooo##ooo##ooo#####o#o#o####oooooooooooooooooooooo##ooo##ooo##ooo##ooo######..",
    "..###o#o###o###o#o###o################ooooooooooooooooooooo##o#o###o###o#o###o######...",
    "..###ooo##ooo##ooo##ooo#####o#o#o#o####o###ooooooooooooooo###ooo##ooo##ooo##ooo####....",
    "..###o#o###o###o#o###o#######o###o#####o#####oooooooooo######o#o###o###o#o###o####.....",
    "..###ooo##ooo##ooo##ooo#####o#o#o#o#o###########ooooo########ooo##ooo##ooo##ooo###.....",
    "..###o#o###o###o#o###o#######################################o#o###o###o#o###o####.....",
    "..###ooo##ooo##ooo##ooo#####o#o#o#o#o########################ooo##ooo##ooo##ooo###.....",
    "...########o#########o#######o###o###o#############################o#########o###......",
    "...#####################o###o#######o#o##########################################......",
    "...####o#o###o#o#o#o###o########################oooo############################.......",
    "...####oo#ooo#ooo#ooo#ooo###o##ooo##o#o#######oooooooo#########ooo##o####....#.........",
    "...####o#o#o#o#o#o#o#o#o#######ooo###o#######ooooooooooo#######ooo###o###..............",
    "...#####ooo#ooo#ooo#ooo#####o##ooo##o#o######ooooooooooo####o##ooo##o####..............",
    "...###########################################ooooooooo##################..............",
    "...###o#####################o#######o#o#o#o###ooooooooo###o#o#######o####..............",
    "...########ooo#ooo#ooo#######o###o###o###o#####ooooooo###o###o###o###o###..............",
    "...###o###ooooooooooooo#####o#o###o#o#o#o#o#####ooooo#####o#o#o###o#o####..............",
    "....#####o#o#o#o#o#o#o#o########################ooooo####################..............",
    "....#####ooooooooooooooo##o#o###o###o#o#o#o#o####ooo####o#o#o###o###o####..............",
    "....#####o#ooo#ooo#ooo#o#######ooo###o###o###o####o######o#####ooo###o###..............",
    "....####oooooooo#oooooooo#####ooooo###o#o#o#o#o###o###o#o#o###ooooo######..............",
    ".....####o###o#o#o#o#o#o#######o#o#############################o#o#######..............",
    ".....####oo#oooo#ooooooo##o#o###o###o#o#o#o#o#o#######o#o#o#o###o###o####..............",
    "......###o##oo#o#o#ooo#o#####o#######o###o###o#######o###o###o#######o###..............",
    ".......###o#oooo#oooooo###o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o####..............",
    ".......####o#o#o#o#o#o####################################################.............",
    "........####ooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".........#######o############o###o###o###o###o###o###o###o###o###o########.............",
    "..........###########oo#o#################################################.............",
    ".........########o#o######################################################.............",
    ".........#o###ooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###.............",
    "........#######o#o########################################################.............",
    "........##o#ooooo#o#o#o#o#o#####o###o###o#####o#o#o#o#o#####o###o###o#####.............",
    ".......######o#o##########################################################.............",
    ".......###o##oo#######o###o###o###o###o###o###o###o#######o###o###o###o###.............",
    "......####################################################################.............",
    ".....###o#o#########o#o#o#o#####o###o###o#####o#o#o#o#######o###o###o#####.............",
    "....########################################################################...........",
    "...###o###############o###o###################################################.........",
    "..###########..################################################################........",
    "...########....###o#o#o#o###########################.###########################.......",
    "....#####.....################oooooooooooo##########.#####oooooooooooo##########.......",
    ".....##.......####o###o##########################################################......",
    "..............###################################################################......",
    "..............####o#o#o##########################################################......",
    ".............#######################################.###########################.......",
    ".............###############oooooooooooooooooooo####.###oooooooooooooooooooo####.......",
    "..............#####################################...#########################........",
    "...............#######.....#######################.....#######################.........",
    "................##...........###################.........###################..........."
  ] };

  const head = { x: 5, y: 22, rows: [
    "......................................#......................................",
    ".............................###################.............................",
    ".........................###########################.........................",
    "......................#################################......................",
    "....................#####################################....................",
    "..................#########o###o###o###o###o###o###o#######..................",
    "................#############################################................",
    "...............######o###o###o###o###o###o###o###o###o########...............",
    "..............#################################################..............",
    "............#######o###o###o###o###o##########o############o#####............",
    ".........#.#############################ooo#ooo#ooo#oo############...........",
    "......###########o###o###o###o######ooooooooooooooooooooo####o#####..........",
    "....##############################ooooooooooooooooooooooooo#########.........",
    "...######o#####o#######o###o####ooooooooooooooooooooooooooooo########........",
    "..##############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######........",
    "..###o#######o###o#######o###ooooooooooooooooooooooooooooooooooo######.......",
    ".###########################ooooooooooooooooooooooooooooooooooooo######......",
    ".####o#o###o#o#o#o#o###o###oooooooooo#######oooooooooooooooo###########......",
    ".#########################o#ooo#ooo##########oo#ooo#ooo#oo##############.....",
    "#####o###o###o###o###o####oooooooo############ooooooooooo###############.....",
    ".########################oooooooo#####ooooo##ooooooooooo#####ooooo#######....",
    ".####o#o###o#o#o#o#o#####ooooooooo##ooooooooooooooooooooo##ooooooooo#####....",
    ".#######################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####....",
    "..###o#######o###o######oooooooooooooooo#oooooooooooooooooooooo#ooooo####....",
    "..#####################ooooooooooooooo#####oooooooooooooooooo#####oooo###....",
    "...######o#####o#######oooooooooooooo###ooo#oooooooooooooooo###ooo#ooo###....",
    "...#####################ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo####ooo##oo####...",
    "....#########o#####o####ooooooooooooo###ooo#oooooooooooooooo###ooo#ooo###....",
    "....############o#ooo#o##ooooooooooo#########oooooooooooooo#########oo###....",
    "....###o###o###oooo#oooo##ooooooooooo#######oooooooooooooooo#######oooo###...",
    "....############o#o###o###o#ooo#ooo#o#######ooo#ooo#ooo#ooo#########oo###....",
    "....#####o#####ooooo#ooo##ooooooooooo#######oooooooo#ooooooo#######ooo###....",
    "....##########ooo#ooo#ooo##ooooooooooo#####oooooo#######ooooo#####oooo###..#.",
    ".....######o###ooooooooo##ooo#oooooooooo#ooooooo####o####oooooo#oooooo###.###",
    ".....###########o#o#o#o###o#o###ooo#ooo#ooo#ooo###o#o#o##oo#ooo#ooo#oo#######",
    "......###o#####ooooooooo##oooo##ooooooooooooooo##ooooooo##ooooooooooo#######.",
    "......##########o#ooo#o##ooooo###ooooooooooo######ooo#o######oooooooo#######.",
    ".......####o#######o#####ooooo######ooooo###########o###########oooo########.",
    "........#################oo#oo##############################################.",
    "........#####o###o###o####ooooo############################################..",
    ".........#################oooooo###oo###############################o#####...",
    "..........#####o###o###o###ooooo#####ooo############o############ooo######...",
    "...........#################ooo#o#######o#########o#ooo#########o########....",
    "............#####o###o###o###oooooo##############ooooooo################.....",
    "..............#################oooooo#########ooooooooooooo###########.......",
    "...............########o###o####ooooooooooooooooooooooooooooo#######.........",
    "................##################o#ooo#ooo#ooo#ooo#ooo#ooo#####.............",
    "..................#######o###o######ooooooooooooooooooooo######..............",
    "....................###################ooooooooooooooo#######................",
    "......................########################o#############.................",
    ".........................################################....................",
    ".............................#########################.......................",
    "......................................#.......#.............................."
  ] };

  const hat = { x: -2, y: -1, rows: [
    "...............#########################################.........................................",
    "...........##########################################################............................",
    "........###################################################################......................",
    ".......#####################################################################.....................",
    "......########o###o###o###o###o###o###o###o###o###o###o###o###o##############....................",
    ".....######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################...................",
    "....##########o#ooo#ooo#oo##############################ooo#ooo#ooo###########...................",
    "...######o#o#o#o#o#################################################o#o########...................",
    "...#######o###ooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o#######...................",
    "...##########o#o#o###########################################################....................",
    "...#########ooo#ooo#####o####################################################....................",
    "....#########o#o#o###########################################################....................",
    "....######o###ooo#oo##o#o#o###o###o###o###o###o###o###o###o###o###o###o######....................",
    "....#########o#o#o#o#####o###################################################....................",
    "....#########oo#ooo######o###################################################....................",
    "....#########o#o#o#o#####o###################################################....................",
    ".....#####o###ooo#oo##o##oo###o###o###o###o###o###o###o###o###o###o###o######....................",
    ".....##########o#o#o#####o##################################################.....................",
    ".....#########o#ooo#o####o##################################################.....................",
    ".....##########o#o#o#####o##################################################.....................",
    ".....#####o###ooo#ooo#o###o###o###o###o###o###o###o###o###o###o###o###o#####.....................",
    ".....##########o#o#o########################################################.....................",
    "......##########ooo#oo####o#################################################.....................",
    "......#########o#o#o#o######################################################.....................",
    "......####o##################################################ooooooo########.....................",
    "......#######################################################o#ooo#o#######......................",
    "......######o#ooooooooooooooooooooooooooooooooooooooooooo###ooooooo#oo#####..........#...........",
    "......#########o###o###o###o###o###o###o###o###o###o###o###ooooooooooo#####.......#######........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooo#####...#.###########......",
    ".......######o###o###o###o###o###o###o###o###o###o###o#####o#ooooooo#o###############o######.....",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#oo############ooooooo####....",
    ".......########o###o#######################################o#ooooooo#o########o####o#ooo#o####...",
    ".......####################################################ooooooooooo######ooooo###ooooooo####..",
    "....#########################################################ooo#ooo#######ooooooo###o#o#o#o###..",
    "..###########################################################oo#ooo########ooooooo##oooooooo####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################ooooooooo########o####.",
    "###########################################################################ooooooo##ooooooooo###.",
    ".##########################################################################ooooooo###o#o#o#o####.",
    "..##########################################################################ooooo###ooooooooo###.",
    "....##########################################################################o####o#ooo#ooo#o###",
    ".......###########################################################################oo############.",
    "............###################################################################o#o#o#o#o#o#o####.",
    "....................###############################################........###ooooooooooooooo###.",
    "...........................................#...............................###oo#ooo#ooo#ooo####.",
    "...........................................................................####ooooooooooooo####.",
    "............................................................................###o#o#o#o#o#o#o###..",
    "............................................................................####ooooooooooo####..",
    ".............................................................................####ooo#ooo#o####...",
    "..............................................................................####ooooooo####....",
    "...............................................................................######o######.....",
    "................................................................................###########......",
    "..................................................................................#######........",
    ".....................................................................................#..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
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
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const lift=Math.min(1,Math.max(0,Math.min(t-5,50-t)/10));
    const bow=Math.min(1,Math.max(0,Math.min(t-15,41-t)/9));
    const x=Math.round(9*lift), y=-Math.round(22*lift);
    for(let j=0;j<=32-y;j++){
      const u=69+Math.round((14+x)*j/(32-y));
      for(let i=-9;i<=9;i++)dot(u+i,69-j,Math.abs(i)>6||i!==4&&(i+j)%4!==0?'#':'o');
    }
    paint(uniform);
    rotate(head,41,59,.16*bow,Math.round(6*bow),Math.round(4*bow));
    rotate(hat,83,36,-.075*lift,x,y);
    return canvas;
  };
})();
return ringleader_mono;
},
function(){
const snowyeti_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const yeti = { x: -1, y: 4, rows: [
    "...............................................................#....................................................",
    "..............................................................###...................................................",
    ".............................................................#####..................................................",
    ".......................................###..................########................................................",
    "......................................#########............####oo####...............................................",
    "............#########................##############.......####oooo####..................#########...................",
    "..........#############.............####################..###oooooo####...............#############.................",
    "........#################...........####oooo#################ooooooo####............#################...............",
    ".......#######o#o#o#######...........#####ooo#ooo###########o#ooo#ooo####..........#######o#o#o#######..............",
    "......#####o#o#o#o#o#o#####..........####ooooooooooooo#####ooooooooooo#######.....#####o#o#o#o#o#o#####.............",
    ".....#####o#o#ooooo#o#o#####......########ooooooooooooooooooooooooooooo#########.#####o#o#ooooo#o#o#####............",
    "....#####o#ooooooooooo#o#####...##########oooooooooooooooooooooooooooooo#############o#ooooooooooo#o#####...........",
    "...#####o#ooooooooooooooo####.#########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########ooooooooooooooo#o#####..........",
    "...####o#ooooooo#ooooooooo##########oooooooooooooooooooooooooooooooooooooooooo#####ooooooooo#ooooooo#o####..........",
    "..####o#ooooo#o#o#o#ooooooo######oooooooooooooooooooooooooooooooooooooooooooooo###ooooooo#o#o#o#ooooo#o####.........",
    "..###o#o#ooo#o#o#o#o#o#ooo#o###oooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#o#o#o#o#o#ooo#o#o###.........",
    ".#####o#ooo#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#ooo#o#####........",
    ".####o#ooooo#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#ooooo#o####........",
    ".#####ooooo#o#o#o###o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o###o#o#o#ooooo#####........",
    ".####o#ooo#o#o#o#####o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#####o#o#o#ooo#o####........",
    ".###o#ooooo#o#o###########o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oo##########o#o#ooooo#o###........",
    ".####o#ooo#o#o###########ooo###o#oooooooooooooooooo#####################oooo#o###ooo####oo#####o#o#ooo#o####........",
    ".###o#ooooo#o##########oo#ooo#ooo#ooooooooooooo#############################ooo#ooo#oo#oooo#####o#ooooo#o###........",
    ".####o#ooo#o#o#######ooooooooo#ooo#ooooooooo########ooooooooooooooooooo########oooooooooooo####o#o#ooo#o####........",
    ".#####o#o#o#o#######o#ooo#ooo##oo#o#o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#oo####o#o#o#o#####........",
    ".####o#o#o#o#o#####ooooooooooo#ooooo#ooo#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooooo###o#o#o#o#o####........",
    "..####o#o#o#o#o###o#oooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo###o#o#o#o#o####.........",
    "..###o#o#o#o#o#o####ooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo###ooo####o#o#o#o#o#####.........",
    "..####o#o#o#o#o#o##########oo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o####.........",
    "...####o#o#o#o#o#o##########oooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o####..........",
    "...#####o#o#o#o#o#o#o########oooo###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#####..........",
    "...####o#o#o#o#o#o#o#o#o#o###ooo###ooooooo############oooooooooooooooooo############oooo###o#o#o#o#o#o####..........",
    "....####o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#############o#o#o#o#o#o#o#o#o#############o#o###o#o#o#o#o####...........",
    ".....####o#o#o#o#o#o#o#o####oo###o#ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo###o#o#o#o####............",
    ".....#####o#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o###o#o#o#####............",
    "......#####o#o#o#o#o#o#o###oo###oooooooooooooo#########ooooooooooooooooooooo#########oooooo####o#o#####.............",
    ".......#####o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o#o#o#o#o#####ooo###o#o#o###o#o#####..............",
    "........#####o#o#o#o#o###ooo###ooo#ooo#ooo#ooo####ooo##ooo#ooo#ooo#ooo#ooo#o####ooo##o#ooo#o###o#####...............",
    ".........#######o#o#####oooo##o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o########...............",
    ".........##############ooooo##ooooooooooooooo###########ooooooooooooooooooo###########ooooooo####o###...............",
    "........####o#########ooo#oo##o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########o#o#o#o###o#####..............",
    "........####oooo#ooooooooooo###ooo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#o#########o#ooo#oo##ooo####..............",
    "........####o#o#o#o#ooooooo###o#o#o#o#o#o#o#o###########o#o#o#o#####o#o#o#o###########o#o#o#o###o#o###..............",
    "........###ooooooooooooooooo##oooooooooooooooo#########ooooooo#######ooooooo#########oooooooo##oooo###..............",
    ".......#####o#o#o#o#o#ooo#oo##o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#########o#o#o#o#ooo###o#o#o#o#o###o#o###..............",
    ".......####ooo#ooooooooooooo###ooo#ooo#ooo#ooo#o#####o#oo##################ooo#####ooo#ooo#oo##oooo####.............",
    ".......###o#o#o#o#o#oooooooo##o#o#o#o#o#o#o#o#o#o###o#########################o###o#o#o#o#o#o###o#o####.............",
    ".......###oo#ooo#ooooooooooo###o#o#o#o#o#o#o#o#o#o#o##oooooo############oooooo#o#o#o#o#o#o#o###o#oo####.............",
    ".......###o#o#o#o#o#o#ooo#ooo###o###o###o###o###o######ooooo#############ooooo######o###o#####o#o#o####.............",
    "......####oooooo#oooooooooooo####o#o#o#o#o#o#o#o#######ooooo#############ooooo#####o#o#o#o####ooooo####.............",
    "......####o#o#o#o#o#oooooooooo##o#o#o#o#o#o#o#o#o######oooo##############oooo#####o#o#o#o#o###o#o#####..............",
    "......####oooo#ooooooooooooooo###o#o#o#o#o#o#o#o########ooo###############ooo######o#o#o#o###o#ooo###...............",
    "......########o#o#o#o#ooo#ooo#o#####o###o###o###o#######ooo###############ooo#######o###o###o#o#o####...............",
    ".......######o#ooooooooooooooooo###o#o#o#o#o#o#o########oo################oo#######o#o#o###ooooo####................",
    "........####o#o#o#o#ooooooooooooo###o#o#o#o#o#o#o########o#################o######o#o#o###ooo#o#o####...............",
    ".........#####oooooooooooooooooooo###o#o#o#o#o#o#o#o#####o#################o###o#o#o#o###ooooooooo####..............",
    ".........#####o#o#o#o#ooo#ooo#ooo#o#####o###o###o###o###########################o#######o#ooo#o#o#o####.............",
    "........####ooooooooooooooooooooooooo####o#o#o#o#o#o#o#o###################o#o#o#o####oooooooooooooo###.............",
    "........####o#o#o#o#oooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o#o#o#o###............",
    ".......####ooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooooooooooooo####...........",
    "......####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#######o###o###o###o###o###o###o#########ooo#ooo#ooo#o#o#o#o#####..........",
    "......###ooooooooooooooooooooooooooooooooooo#########o#o#o#o#o#o#o#o#o#########oooooooooooooooooooooooo####.........",
    ".....###o#o#o#o#o#o#ooooooooooooooooooooooooooo#############################ooooooooooooooooo#o#o#o#o#o#####........",
    "....####ooooooooooooooooooooooooooooooooooooooooooo#####################ooooooooooooooooooooooooooooooooo###........",
    "...#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.......",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "..####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.......",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######........",
    "....########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####.........",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "......####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###........",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".....###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####......",
    "....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "...#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####....",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "..####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####...",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####.",
    ".############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooo####",
    "..############o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###############",
    "...##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############.",
    "........####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#############..",
    "...........#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...####...",
    "..........##o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###..........",
    "..........#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    ".........#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o#o####.........",
    ".........#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.........",
    "........##o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#########..........",
    ".......##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...........",
    "......##o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######............",
    ".....###ooo####ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooo###...............",
    "....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".....########o#ooo#ooo#ooo#o#o#ooo#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#ooo#o#o#ooo#ooo#ooo#ooo####..............",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".......####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.............",
    ".........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####.............",
    "..........###############o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#########o#o####............",
    "..........####o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############............",
    ".........####ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#oo########.............",
    "........####o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####..............",
    "........###o#o#o#o###o###o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#oo####o###o#o#o###...............",
    "........####o#o#o###ooo#####ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###ooo###o#o####...............",
    ".......###oo#ooo##ooooooo#ooooooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#####o#ooo##ooooooo#oo#oo###..............",
    "........####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#######o###o#o#o#o#o#o####...............",
    "........###o#o#o#ooooooo#ooooooo#ooo###ooo#oo##########ooo#ooo#ooo####oooooo#o#######ooooooooo#o#o###...............",
    "........####o#o#o#o#ooo#o#o#ooo#o#o#o###o#o###############o#o#o#######o#ooo#o#o#####o#o#ooo#o#o#o####...............",
    ".........####ooo##ooooooo#ooooooo#ooooo##########.#########o#oo####o##ooooooo#ooo##oo#ooooooo#oo####................",
    "..........####o#o###o#o#####o#o#####o#o########......#############o#o###o#o#####o#o#####o#o###o####.................",
    "...........######o###o###o###o###o###o########.........##############o###o###o###o###o###o########..................",
    "............########o#o#o#o#o#o#o#o#o########............###############o#o#o#o#o#o#o#o#o########...................",
    "..............#############################.................###...#############################.....................",
    "................#########################...........................#########################.......................",
    "....................#################...................................#################...........................",
    "............................#...................................................#..................................."
  ] };

  const hands = { x: -3, y: 55, rows: [
    "................#####.........................................................................#####................",
    ".............############.................................................................############.............",
    "...........################.............................................................################...........",
    ".........###################...........................................................###################.........",
    "........######ooooooooo######.........................................................######ooooooooo######........",
    ".......#####ooo#ooo#ooo#o#####.......................................................#####o#ooo#ooo#ooo#####.......",
    "......####ooooooooooooooooo####.....................................................####ooooooooooooooooo####......",
    ".....#####ooo#ooo#ooo#ooo#oo####...................................................####oo#ooo#ooo#ooo#ooo#####.....",
    "....####ooooooooooooooooooooo####.................................................####ooooooooooooooooooooo####....",
    "...#####ooo#ooo#ooo#ooo#ooo#oo####...............................................####oo#ooo#ooo#ooo#ooo#ooo#####...",
    "..####ooooooooooooooooooooooooo####.............................................####ooooooooooooooooooooooooo####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#oo###.............................................###oo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    ".####ooooooooooooooooooooooooooo####...........................................####ooooooooooooooooooooooooooo####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#o###...#...................................#...###o#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    ".###ooooooooooooooooooooooooooooo###########...........................###########ooooooooooooooooooooooooooooo###.",
    "####o#ooo#ooo#ooo#ooo#ooo#oo##################.......................##################oo#ooo#ooo#ooo#ooo#ooo#o####",
    "####ooooooooooooooooooooo##########ooo#ooo#o###.....................###ooo#ooo#o##########ooooooooooooooooooooo####",
    "####ooo#ooo#ooo#ooo#ooo#####o#o###o#o#o#o#o#o###...................###o#o#o#o#o#o###o#o#####ooo#ooo#ooo#ooo#ooo####",
    "####oooo#ooooooooooooo#####o#o#o#ooo#ooo#ooo#o##...................##ooo#ooo#ooo#o#o#o#o#####ooooooooooooo#oooo####",
    "###oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o##.................##o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#oo###",
    "###ooooooooooo#oooooo##o#o#o#o#o#o#ooo#ooo#ooo##...................##o#ooo#ooo#ooo#o#o#o#o#o##oooooo#oooooooooo####",
    "####ooo#ooo#ooo#ooo###o#o#o#o#o###o#o#o#o#o#o###...................###o#o#o#o#o#o###o#o#o#o#o###ooo#ooo#o#o#ooo####",
    "####oooooo#o#o#oooo####o#o#o#o#o#######o#########.................#########o#######o#o#o#o#o####oooo#o#o#oooooo####",
    "####o#ooo#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o######.................######o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#ooo#o####",
    ".###ooooooooooooooo##o#o#o#o#o#o#o#ooo#ooo#ooo###.................###o#ooo#ooo#ooo#o#o#o#o#o#o##ooooooooooooooo###.",
    ".####oo#ooo#ooo#ooo###o#o#o#o#o###o#o#o#o#o#o####.................####o#o#o#o#o#o###o#o#o#o#o###ooo#ooo#ooo#oo####.",
    ".####ooooooooooo#o###o#o#o#o#o###ooo#ooo#ooo#oo###...............####ooo#ooo#ooo#oo##o#o#o#o#o###o#ooooooooooo####.",
    "..####ooo#ooo#ooo#o###o#o#o#o#o###o#o#o#o#o#o####.................####o#o#o#o#o#o###o#o#o#o#o###o#ooo#ooo#ooo####..",
    "..####ooooooooooooo##o#o#o#o#o#o#o#ooo##oo#ooo###.................###o#ooo##oo#ooo#o#o#o#o#o#o##ooooooooooooo####..",
    "...#####ooo#ooo#ooo###o#o#o#o#o#o################.................################o#o#o#o#o#o###ooo#ooo#ooo#####...",
    "....####ooooooooooo####o#o#o#o#o###o#ooo#ooo#####.................#####o#ooo#ooo###o#o#o#o#o####ooooooooooo####....",
    ".....###o#ooo#ooo#oo##o#o#o#o#o###o#o#o#o#o#o###...................###o#o#o#o#o#o###o#o#o#o#o##oo#ooo#ooo#o###.....",
    "......####ooooooooooo##o#o#o#o#o#o#ooo#ooo#ooo##...................##o#ooo#ooo#ooo#o#o#o#o#o##ooooooooooo####......",
    ".......#####ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o##.................##o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#####.......",
    "........#####ooooooooo#####o#o#o#ooo#ooo#ooo#o##...................##ooo#ooo#ooo#o#o#o#o#####ooooooooo#####........",
    ".........#######o#ooo#oo####o#o###o#o#o#o#o#o###...................###o#o#o#o#o#o###o#o####oo#ooo#o#######.........",
    "..........#########################ooo#ooo#o###.....................###ooo#ooo#o#########################..........",
    "............##################################.......................##################################............",
    "..............##############################...........................##############################..............",
    "..................######.........#.....#...................................#.....#.........######.................."
  ] };

  const ball = { x: 36, y: 53, rows: [
    "......................#......................",
    "................#############................",
    "..............#################..............",
    "............##########o##########............",
    "..........######ooooooooooooo######..........",
    ".........#####oooooooooooo#ooo######.........",
    "........####ooooooooooooooooooooo####........",
    ".......####ooooooooooooooooo#o#o#o####.......",
    "......####ooooooooooooooooooooooooo####......",
    ".....####ooooooooooooooooooooo#ooo#o####.....",
    "....####ooooooooooooooooooooooooooooo####....",
    "....###ooooooooooooooooooooooo#o#o#o#o###....",
    "...###ooooooooooooooooooooooooooooooooo###...",
    "...###oooooooooooooooooooooooo#ooo#ooo####...",
    "..###ooooooooooooooooooooooooooooooooooo###..",
    "..###ooooooooooooooooooooooooo#o#o#o#o#o###..",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    ".###oooooooooooooooooooooooooo#ooo#ooo#oo###.",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    ".####ooooooooooooooooooooooo#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    ".###oooooooooooooooooooooooooo#ooo#ooo#oo###.",
    "###ooooooooooooooooooooooooooooooooooooooo###",
    ".####o#ooooooooooooooooooo#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    ".###oo#ooooooooooooooooooo#ooo#ooo#ooo#oo###.",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooooooooooooo###.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...####o###o###o###o###o###o###o###o######...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....######o###o###o###o###o###o###o####.....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........####o#o#o#o#o#o#o#o#o#o#o####........",
    ".........######o###o###o###o########.........",
    "..........######o#o#o#o#o#o#o######..........",
    "............#####################............",
    "..............#################..............",
    "................#############................",
    "......................#......................"
  ] };

  const flake = { x: -4, y: -4, rows: [
    "....#...",
    "...#o#..",
    "..#ooo#.",
    ".#ooooo#",
    "#oooooo#",
    ".#ooooo#",
    "..#ooo#.",
    "..#ooo#.",
    "...#o#..",
    "....#..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 28, 1, 1);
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
    const age=(frame+9)%44;
    const lift=Math.round(Math.max(0,(age-4)*(24-age)/1.58));
    const up=Math.round(13*Math.min(1,Math.max(0,Math.min(8-age,age-1)/3,Math.min(age-20,27-age)/4)));
    paint(yeti);
    paint(hands,0,-up);
    paint(ball,0,-lift);
    if(age>=24&&age<32){
      const k=age-24;
      for(let j=-2;j<=2;j++)paint(flake,58+j*(9+2*k),75-Math.round(k*(7-k)*(j%2?1.8:.96)));
    }
    return canvas;
  };
})();
return snowyeti_mono;
},
function(){
const whaleshark_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -3, y: 9, rows: [
    "...#.............................................",
    "..###............................................",
    ".#####...........................................",
    "########.........................................",
    "#########........................................",
    "##########.......................................",
    "#####o#####......................................",
    "###########......................................",
    ".####o######.....................................",
    ".############....................................",
    ".####o#o#o####...................................",
    ".##############..................................",
    ".####o###o#####..................................",
    ".###############.................................",
    ".####o#o#o#o#####................................",
    "..######o########................................",
    "..###o#o#o###o####...............................",
    "..######o##########..............................",
    "..#####ooo#o#o#o###..............................",
    "..######o#o#########.............................",
    "...######ooo#o#######............................",
    "...#######o##########............................",
    "...####o#o#o#o#o#o####...........................",
    "...#######o#o##########..........................",
    "...######ooo#o###o#####..........................",
    "...#######o#o###########.........................",
    "....###o#o#ooo#o#o#o#####........................",
    "....########o############........................",
    "....#####o###oo##o###o####.......................",
    "....########o#o############......................",
    ".....####o#o#o#o#o#o#o#o###......................",
    ".....#########o#o###########.....................",
    ".....####o###ooo#o###o#######....................",
    ".....########oooo#############...................",
    "......###o#o#ooooo#o#o#o#o#####..................",
    "......##########o#o#############.................",
    "......#######o###ooo#o###o#######................",
    ".......###########o################..............",
    ".......####o#o#o#o#ooo#o#o#o#o######.............",
    ".......############oo#################...........",
    "........#####o###oooooo##o###o###########........",
    "........###########oo#o####################......",
    ".........####o#o#o#o#o#ooo#o#o#o#o#o########.....",
    ".........#############o#o####################....",
    "..........###o###o###o#oooo##o###o###o###o####...",
    "..........#############oooo#o################....",
    "...........####o#o#o#o#ooo#ooo#o#o#o#o#o#o##.....",
    "...........#################o#o#o###########.....",
    "............#####o###o###o###ooo#o###o###o##.....",
    ".............#################o#o#o##########....",
    "..............#####o#o#o#o#o#o#ooo#o#o#o#o#o#....",
    "...............##############################....",
    "................#####o###o###o###o###o###o###....",
    "...............###############################...",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..............############o#####################.",
    ".............####o###o###ooo#o###o###o###o#######",
    ".............#########o##ooo####################.",
    "............#####o#o#ooooooo#o#o#o#o#o#o#o#####..",
    "............##########o#ooo###################...",
    "............#####o###o##ooo##o###o###o#######....",
    "...........############oooo################......",
    "...........####o#o#o#o#ooo#o#o#o#o#o######.......",
    "..........#############ooo##############.........",
    "..........###o###o#o#ooooo###o###o#####..........",
    ".........#########ooo#ooo#############...........",
    ".........####o#o#o#o#ooo#o#o#o#o#####............",
    ".........############ooo############.............",
    "........#####o###o##oooo#o###o#####..............",
    "........############ooo###########...............",
    "........###o#o#o#o#ooooo#o#o#o###................",
    "........########oooooo##########.................",
    ".......######o###ooooo###o######.................",
    ".......###########ooo##########..................",
    ".......####o#o#o#ooooo#o#o####...................",
    "......###########ooo#########....................",
    "......#######o##ooo##o######.....................",
    "......#########oooo#########.....................",
    "......###o#o#o#ooo#o#o#####......................",
    ".....#########oooo########.......................",
    ".....####o###ooooo###o###........................",
    ".....########oooo#######.........................",
    ".....####o#ooooo#o#o####.........................",
    ".....#######ooo########..........................",
    "....#####o#ooo###o####...........................",
    "....######oooo#######............................",
    "....#####ooooo#o####.............................",
    "....#######o#######..............................",
    "....#####o###o#####..............................",
    "....##############...............................",
    "...####o#o#o#####................................",
    "...#############.................................",
    "...######o#####..................................",
    "...##########....................................",
    "...####o####.....................................",
    "...########......................................",
    "....######.......................................",
    ".....####........................................",
    "......##........................................."
  ] };

  const jaw = { x: 51, y: 58, rows: [
    ".....................................................##################...",
    "....................####################################################..",
    "...######################################################################.",
    "..########################################################################",
    ".####################################oo#ooo#ooo#ooo#ooo#ooo#o########o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooo################oo###.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######################oo####.",
    "..###oooooooooooooooooooooooooooooo##############################oooo###..",
    "...###o#ooo#ooo#ooo#ooo#oo####################################o#ooo#####..",
    "....####ooooooooooooooooooooooo############################oooooooo####...",
    ".....#####ooo#ooo#ooo#ooo#ooo#ooo#ooo###############o#ooo#ooo#ooo#####....",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".......######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "..........########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####........",
    "...........#########oooooooooooooooooooooooooooooooooooooo#######.........",
    ".............###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########...........",
    "...............############ooooooooooooooooooooooooo##########............",
    "..................################ooo#ooo#ooo###############..............",
    ".....................#####################################................",
    ".........................#############################....................",
    "..............................####################........................"
  ] };

  const upper = { x: 22, y: 14, rows: [
    ".....................................##....................................................................",
    "....................................####...................................................................",
    "...................................######..................................................................",
    "..................................########.................................................................",
    ".................................##########................................................................",
    "................................######o#####...............................................................",
    "...............................##############..............................................................",
    "...............................#####o###o#####.............................................................",
    "...............................################............................................................",
    "..............................####o###o###o#####...........................................................",
    "..............................###################..........................................................",
    ".............................#######o###o###o#####.........................................................",
    "............................#######################........................................................",
    "............................######o###o###o###o#####.......................................................",
    "...........................##########################......................................................",
    "...........................#####o###o###o###o###o#####.....................................................",
    "..........................############################.....................................................",
    "..........................####o###o###o###o###o###o###############.........................................",
    ".........................#################################################.................................",
    ".........................#######o###o###o###o###o###o##########################............................",
    "........................##########################################################.........................",
    "........................######o###o###o###o###o###o###o###o###o###o##################......................",
    ".......................#################################################################...................",
    ".......................#####o###o##ooo##o##ooo##o##ooo##o##ooo##o###o###o###o##############................",
    "......................#############ooo#####ooo#####ooo#####ooo##############################...............",
    ".....................#####o###o###ooooo###ooooo###ooooo###ooooo###o###o###o###o###o###o#######.............",
    ".....................###########################################################################...........",
    "....................#############################################################################..........",
    "....................##############################################################################.........",
    "..................######ooo#####ooo#####ooo#####ooo#####ooo#####ooo################################........",
    "................########ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo#################.......",
    "..............##########ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo##################......",
    "............############################################################ooo#####ooo###################.....",
    "...........############################################################################################....",
    "........###############################################################################################....",
    "......############ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo###################################...",
    "....##############ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo#####ooo####################..",
    "...###############ooo#####ooo#####ooo#####ooo#####ooo#####ooo#############ooo#####ooo#####ooo############..",
    "..###################################################################o####ooo#####ooo#####ooo#############.",
    ".##################################################################ooo#o##################ooo#############.",
    "##################################################################ooo###o#################################.",
    ".#################ooo#####ooo#####ooo#############################ooo##oo##################################",
    "..########ooo#####ooo#####ooo#####ooo############################ooo#####o###############o#o#o#o#o#########",
    "..########ooo#####ooo#####ooo#####ooo#############################ooo###o###########oooooooooooooooooo#####",
    "..########ooo#####################################################ooo###o#########oo#ooo#ooo#ooo#ooo#oo####",
    "..#################################################################ooo#o#########ooooooooo########oooo#####",
    "..###################################################################o#############o######################.",
    "..#######################################################################################################..",
    "..#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################################..",
    "..##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################################...",
    "..#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################################....",
    ".###o#oooooooooooooooooooooooooooooooooooooooooooooooooooo############################################.....",
    "###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########################################......",
    ".#########o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o###############################...............",
    "..#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..................................",
    "...#############o#o#ooooooooooooooooooooooooooooooooooooo#o#####...........................................",
    "........###########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####............................................",
    "............##########o#ooooooooooooooooooooooooooooooo#o#####.............................................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............................................",
    ".................#########o#o#ooooooooooooooooooooooo#o#####...............................................",
    "....................#########o#o#ooo#ooo#ooo#ooo#ooo#o#####................................................",
    "......................##########o#o#o#ooooooooo#o#o#o#####.................................................",
    "........................#############o#o#o#o#o#o#o#o#####..................................................",
    "...........................#############################...................................................",
    "..............................#########################....................................................",
    ".................................#####################.....................................................",
    ".......................................###########........................................................."
  ] };

  const fin = { x: 44, y: 59, rows: [
    ".................................#...",
    "................................###..",
    "...............................#####.",
    ".............................########",
    ".............##.........######o#o####",
    "...........#####...##################",
    "..........############o###o###o######",
    ".........###########################.",
    "........####o#o#o#o#o#o#o#ooo#o#o###.",
    ".......####################o########.",
    "......####o###o#o#o###o###ooo#o####..",
    "......#########ooo#######ooo#######..",
    ".....#####o#o#o#o#o#ooo#ooooo#o####..",
    ".....###############ooo##o########...",
    ".....#####o###o###o##oooo#o######....",
    ".....##################o#o#######....",
    ".....#####o#o#o#o#o#o#ooo#o#o###.....",
    ".....################o#o########.....",
    ".....#####o###o###o#o#oo##o####......",
    ".....################o########.......",
    ".....###o#o#o#o#o#ooooo#o####........",
    ".....##############o#o######.........",
    ".....#####o###o###ooo#o####..........",
    ".....############o#o######...........",
    "....####o#o#o#ooooo#o####............",
    "....###########o#o######.............",
    "....######o###ooo#o####..............",
    "....#########o#o######...............",
    "...#####o#ooooo#o####................",
    "...######o#o#o######.................",
    "...###o#o#oo#######..................",
    "..#####o#o########...................",
    "..####ooooo#####.....................",
    ".######o#######......................",
    ".#####o#######.......................",
    "############.........................",
    "##########...........................",
    ".########............................",
    "..#####..............................",
    "...##................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 29, 1, 1);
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
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase=frame%40*Math.PI/20, wave=Math.sin(phase);
    const y=Math.round(4*wave);
    rotate(tail,33,61,.23*Math.sin(phase*2),0,y);
    rotate(jaw,74,65,.2*Math.max(0,wave),0,y);
    paint(upper,0,y);
    rotate(fin,74,65,.19*Math.sin(phase*2-1),0,y);
    return canvas;
  };
})();
return whaleshark_mono;
},
function(){
const boomstick_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 172;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const carriage = { x: -3, y: 62, rows: [
    "...............................................................#######...................................",
    ".............................................................####################........................",
    "...........................................................################################..............",
    "........................................................#########################################........",
    "......................................................##########o###o###o#########################.......",
    "....................................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#############......",
    "..................................................########o###o###o###o###o###o###o###o###o###o#####.....",
    "...............................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".............................................###########o###o###o###o###o###o###o###o###o###o###o####....",
    "...........................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "........................................##########o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o######....",
    "......................................#########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o###....",
    "....................................########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####...",
    "..................................#########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#ooooooooooooooooo#o#o####...",
    "...............................###########o###o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###...",
    "..............................#######o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...........................#########o###o###o#o#o#o#o#o#o###o###o###o###o#######################o######..",
    ".........................########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#######################o#o#o###..",
    "......................############o###o###o#o#o#o#o###o###o###o###o###o#####o#o#o#o#o#o#o#o#######o####..",
    ".....................########o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo###o#o#o####.",
    "..................##########o###o###o#o#o#o#o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o###o#######.",
    "................#########o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooo##o#o#o####.",
    ".............#########o###o###o#o#o#o#o###o###o###o###o#####################o#o#o#o#o#o#o#o#######o#####.",
    "...........########o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o###########################################o#o#o#####",
    ".........###########o###o#o#o#o#o###o###o###o###o########################################################",
    ".......########o#o#o#ooooooooo#o#o#o#o#o#o#o#o##########....###o#o#o###ooo##ooo#########################.",
    "....##########o###o#o#o#o#o###o###o###o###o###########.....###########o#o##ooooooooo##o#o##############..",
    "...########o#o#o#ooooooooo#o#o#o#o#o#o#o##########..........###o#o#o##oo#o##ooooooo##ooo###o#o#o######...",
    "..######o###o#o#o#o#o#o#o###o###o###o###########............##########o#o###ooooooo###o#o##########......",
    ".######o#o#ooooooooo#o#o#o#o#o#o#o###########...............###o#o#o###ooo###ooooo###o#oo##o#o#o###......",
    "######o###o#o#o#o#o###o###o###o###########..................##########o#o#o####o####o#o#o##########......",
    ".##o#o#o#ooooooo#o#o#o#o#o#o#o##########....................###o#o#o###o#ooo#######o#ooo###o#o#o###......",
    "..##o###o#o#o###o###o###o############.......................############o#o#o#o#o#o#o#o############......",
    "..#o#o#o#o#o#o#o#o#o#o#o##########...........................####o#o#o##oo#ooo#ooo#ooo###o#o#o####.......",
    "..####o###o###o###o#############.............................#############o#o#o#o#o#o#############.......",
    "..#o#o#o#o#o#o#o#o###########.................................###o#o#o#o###o#ooo#ooo###o#o#o#o###........",
    ".###o###o###o#############....................................###################################........",
    "###o#o#o#o#o###########........................................####o#o#o#o###########o#o#o#o####.........",
    ".###################............................................###############################..........",
    "..################...............................................####o#o#o#o#o#o#o#o#o#o#o####...........",
    "...############...................................................###########################............",
    ".......#####.......................................................####o#o#o#o#o#o#o#o#o####.............",
    "....................................................................#######################..............",
    ".....................................................................##########o##########...............",
    ".......................................................................#################.................",
    ".........................................................................#############...................",
    "...............................................................................#........................."
  ] };

  const cannon = { x: -4, y: 4, rows: [
    "...............................................................................................#.................",
    "...........................................................................................#########.............",
    ".........................................................................................#############...........",
    ".......................................................................................#################.........",
    "......................................................................................#####o#o#o#o#o#####........",
    "..........................................................................###........#####ooo#ooo##oo#####.......",
    ".........................................................................#####....#######o#o#o#############......",
    "......................................................................#########.########ooo#o##############......",
    "....................................................................###################o#o#o################.....",
    "..................................................................########oo##########ooo#o##################....",
    ".................................................................########o#o#########o#o#o###################....",
    "................................................................######ooooooo###o###ooo#o#####################...",
    "...............................................................######o#o#o#o#o#######o#o######################...",
    "...............................................................####oo#ooo#ooo######oo#oo#######################..",
    "................................................................###o#o#ooo#o#o#####o#o#o#######################..",
    "................................................................####ooooooooooo#####ooo########################..",
    "...............................................................######o#ooo#o#o#o###o#o#################o########.",
    ".............................................................#######o#ooooooo#oo##ooo#o#########################.",
    "...........................................................##########o#ooooo#o#o###o#o#################o########.",
    ".........................................................#######o####ooooooooooo##o#ooo#########################.",
    ".......................................................################o#ooooo#o###o#o#################o########.",
    ".....................................................#########o###o###ooo#ooo#oo##ooo#o#########################.",
    "...................................................##############o#o###o#ooooo#o###o#o#################o########.",
    ".................................................#######o###o##ooooo###oooooooo##oo#ooo##########################",
    "................................................###############o#o#o###o#o#ooooo###o#o#################o########.",
    ".............................................#########o###o#o#ooo#ooo###o#oooooo##ooo#o###############o#########.",
    "............................................#############o#o#o#o#o#o#####o#o#ooo###o#o##########################.",
    "..........................................##########o###oooooooooo##o####ooooooo##o#ooo###############o#########.",
    "........................................###############o#o#o#o#o###########o#ooo###o#o###############o##########.",
    ".....................................#########o###ooo#ooo#ooo#o###o###o###ooo#oo##ooo#oo############o###########.",
    "...................................################o#o#o#o#o###########o###o#o#o###o#o#o###########o############.",
    ".................................###########o###oooooooooo##o###o###ooo#o##oooooo###ooo###########o############..",
    "...............................################o#o#o#o#o###########o#o#o#####o#oo##o#o#o#########o#############..",
    ".............................#########o###o#o#ooo#ooo#o###o###o###ooo#o#####o#ooo##oo#ooo#####o################..",
    "...........................################o#o#o#o#o###########o#o#o#########o#o#o###o#o#o####################...",
    "..........................######oooo####oooooooooo##o###o###o#o#ooo#o###o#####oooo##ooo#ooo###############o###...",
    "........................#######o#o#o###o#o#o#o#o#############o#o###############o#o###o#o#o#o#############o###....",
    "......................######o#ooo#ooo##oo#ooo#o###o###o###ooo#o###o###o###o####oo#o###ooo#ooo###########o####....",
    ".....................######o#o#o#o#o#####o#o#############o#o#o###################o#o###o#o#o#o#########o####.....",
    "...................########ooooooooooo##ooo#o###o###o###ooo#o###o###o###o###o###ooooo###ooo#ooo#oo##ooo####......",
    "..................#########o#o#o#o#o#o###############o#o#o#######################o#o#####o#o#o#o#o#o#o#####......",
    ".................#####o####oo#ooo#ooo#o###o###o###ooo#ooo#o###o###o###o###o###o###ooo#####ooo#ooo#ooo######......",
    "................#############o#ooo#o#o#############o#o#############################o#o#####o#o#o#o#o######.......",
    "...............#####o###o###oooooooooooo####o###ooo#oo##o###o###o###o###o###o###o##oooooo################........",
    "..............###############o#ooooo#o#o#######o#o#o#################################o#o#o##############.........",
    ".............#####o###o#######ooooooo#ooo#####ooo#o###o###o###o###o###o###o###o#######ooo#ooo#o#o#oo####.........",
    "............#############o###o#o#ooo#o#o#####o#o#######################################o#o#o#o#o#o#o####.........",
    "...........#####o###o###ooo###oooooooooooo##ooo#o###o###o###o###o###o###o###o###o######oooooooooooo####..........",
    "..........#############o#o#o###o#ooooo#o#o###o###########################################o#o#o#o#o####...........",
    "..........####o###o###ooo#oo###oo#ooooooo#o###o###o###o###o###o###o###o###o###o###o#######ooo#ooo####............",
    ".........############o#o#o#####o#o#ooooo#o#o###############################################o#o#o####.............",
    ".........###o###o###ooooo###o###oooooooooooo####o###o###o###o###o###o###o###o###o###o######oooo####..............",
    ".........##########o#o#o#########o#o#ooo#o#o#####################################################................",
    "........######o###ooo#oo##o#######ooooooo#ooo#####o###o###o###o###o###o###o###o###o###o#########.................",
    "........###########o#o###########o#o#ooooo#o#o#################################################..................",
    "........####o###oooooo##o###ooo###ooooooooooooo#####o###o###o###o###o###o###o###o###o#####.###...................",
    "........###########o#######o#o#####o#o#ooo#o#o#o#########################################...#....................",
    "........######o###oo##o###ooo#o####oo#ooooooo#oo######o###o###o###o###o###o###o###o#####.........................",
    "........#################o#o#######o#o#ooooo#o#o######################################...........................",
    "........####o###o###o###o#o#o###o###oooooooooooooo##o###o###o###o###o###o###o########............................",
    "........#############################o#o#ooooo#o#o##################################.............................",
    "........######o###o###o###o###o###o###ooo#ooo#ooo#o###o###o###o###o###o###o#######...............................",
    "........###############################o#o#ooo#o#o#o#############################................................",
    ".........###o###o###o###o###o###o######oooooooooooooo###o###o###o###o###o#######.................................",
    ".........##############################o#o#ooooo#o#o#o#########################..................................",
    ".........#####o###o###o###o###o###o#####o#ooooooo#ooo#o###o###o###o###o######....................................",
    "..........###############################o#o#ooo#o#o#o######################.....................................",
    "..........##o###o###o###o###o###o###o#####oooooooooooooo####o###o###o#####.......................................",
    ".........##################################o#o#o#o#o#o#o#################........................................",
    "......#.##o###o###o###o###o###o###o###o####oo#ooo#ooo#ooo#####o###o#####.........................................",
    ".....########################################o#o#o#o#o#o#o#############..........................................",
    "....############o###o###o###o###o###o###o####ooooooooooooooo####o####............................................",
    "...############################################o#o#o#o#o#o##########.............................................",
    "..####o#o#o#o#####o###o###o###o###o###o###o####oo#ooo#ooo##########..............................................",
    "..###ooo#o###o#################################o#o#o#o#o#########................................................",
    ".###ooooo#o#o#o#####o###o###o###o###o###o###o###oooooooo########.................................................",
    ".####ooo#########################################o#o#o#########..................................................",
    ".###o#o#o#o#o#o###o###o###o###o###o###o###o###o###ooo########....................................................",
    "#####o###o###o#####################################o########.....................................................",
    ".###o#o#o#o#o#o#####o###o###o###o###o###o###o###o##########......................................................",
    ".#########################################################.......................................................",
    ".###o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#####.........................................................",
    "..###o###o###o#########################################..........................................................",
    "..####o#o#o#o###o###o#######o###o###o###o###o########............................................................",
    "...#################################################.............................................................",
    "....##############o###########o###o###o###########...............................................................",
    "......##########################################.................................................................",
    ".........#...#########....####################...................................................................",
    "..............######.........##############......................................................................",
    "...............###..............#######.........................................................................."
  ] };

  const wheel = { x: 11, y: 58, rows: [
    "............................#............................",
    ".....................###############.....................",
    "..................#####################..................",
    "................#########################................",
    "..............#############################..............",
    ".............######o#o#o#o#o#o#o#o#o#o######.............",
    "............################o################............",
    "..........#####o#o#########ooo#########o#o#####..........",
    ".........#############o#o#o#o#o#o#o#############.........",
    "........#####o#o####ooooooooooooooooo####o#o#####........",
    ".......###########o#o#####o#o#o#####o#o###########.......",
    ".......####o####oo#o#######ooo#######o#oo####o####.......",
    "......########o#o#########o#o#o#########o#o########......",
    ".....####o###oooo####o###oooooo##o######oooo###o####.....",
    "....########o#o#o#########o#o#o#########o#o#o########....",
    "....###o#o##oo#ooo#o###o###ooo#o###o###ooo#oo##o#o###....",
    "...#########o#o#o#o#######o#o#o#######o#o#o#o#########...",
    "...####o###oo##ooooo#o###oooooo##o###ooooo##oo###o####...",
    "..########o#####o#o#o#####o###o#####o#o#o#####o########..",
    "..###o#####o###o#o#ooo#o###########ooo#o#####o#####o###..",
    "..########o#######o#o#######o#######o#o#######o########..",
    ".####o###oo##o###o#oo####ooooooo####oo###o####oo###o####.",
    ".#######o###############o#o###o#o###############o#######.",
    ".####o##oo#####o###o##ooo#######ooo####o###o###oo##o####.",
    ".#######o#############o##########oo#############o#######.",
    ".####o##oo###o###o###oo####o#o####oo#####o#####oo##o####.",
    ".#######o#o#o#o#o#o###o###ooo#####o###o#o#o#o#o#o#######.",
    ".####o#ooo#ooo#ooo###oo##ooooo#o##oo###ooo#ooo#ooo#o####.",
    "######o#o#o#o#o#o###oo####ooo#o#####o###o#o#o#o#o#o######",
    ".####o#oooooooooooo##oo##o#o#o#o##oo##oooooooooooo#o####.",
    ".#######o#o#o#o#o#o###o###########o###o#o#o#o#o#o#######.",
    ".####o##oo#####o#####oo####o#o####oo###o###o###oo##o####.",
    ".#######o#############o##########oo#############o#######.",
    ".####o##oo###o###o####ooo#######ooo##o###o#####oo##o####.",
    ".#######o###############o#o###o#o###############o#######.",
    ".####o###o#####o###oo####ooooooo####oo#o###o###o###o####.",
    "..########o#######o#o#######o#######o#o#######o########..",
    "..###o####oo#####ooooo###########o#ooooo#o###oo####o###..",
    "..########o#####o#o#o#####o###o#####o#o#o#####o########..",
    "...####o###oo##ooo#o###o###ooo#o###o#o#ooo##oo###o####...",
    "...#########o#o#o#o#######o#o#o#######o#o#o#o#########...",
    "....###o#o##oooooo###o###oooooo##o###o#oooooo##o#o###....",
    "....########o#o#o#########o#o#o#########o#o#o########....",
    ".....####o###o#oo######o###ooo#o###o####oo#o###o####.....",
    "......########o#o#########o#o#o#########o#o########......",
    ".......####o####oooo######ooooo######oooo####o####.......",
    ".......###########o#o#####o#o#o#####o#o###########.......",
    "........#####o#o####oo#ooo#ooo#ooo#oo####o#o#####........",
    ".........#############o#o#o#o#o#o#o#############.........",
    "..........#####o#o#########ooo#########o#o#####..........",
    "............################o################............",
    ".............######o#o#o#o#o#o#o#o#o#o######.............",
    "..............#############################..............",
    "................#########################................",
    "..................#####################..................",
    ".....................###############.....................",
    "............................#............................"
  ] };

  const orb = { x: 76, y: 9, rows: [
    "................#................",
    "...........###########...........",
    ".........###############.........",
    ".......###################.......",
    "......######ooooo#ooo######......",
    ".....######o#o#o#o#o#o######.....",
    "....####ooo#ooo#ooo#ooo#o####....",
    "...####o#ooooooooo#o#o#o#o####...",
    "...###ooooooooooooooo#ooo#o###...",
    "..#####ooooooooooooo#o#o#o#####..",
    "..###oooooooooooooooooo#ooo####..",
    ".####o#ooooooooooooo#o#o#o#o####.",
    ".###o#ooooooooooooooo#ooo#ooo###.",
    ".###oooooooooooooooooooo#o#o####.",
    ".###ooooooooooooooooooo#ooo#o###.",
    ".####o#ooooooooooooo#o#o#o#o####.",
    "###oo#ooooooooooooooo#ooo#ooo####",
    ".####o##ooooooooooo##o###o######.",
    ".###o#o#ooooooooooo#o#o#o#o#o###.",
    ".#########ooooooo###############.",
    ".###o#o#o#o#ooo#o#o#o#o#o#o#o###.",
    ".####o###o###o###o###o###o######.",
    "..####o#o#o#ooo#o#o#o#o#o#o####..",
    "..#############################..",
    "...###o#o#o#o#o#o#o#o#o#o#o###...",
    "...######o###o###o###o###o####...",
    "....####o#o#o#o#o#o#o#o#o####....",
    ".....#######################.....",
    "......######o#o#o#o#o######......",
    ".......###################.......",
    ".........###############.........",
    "...........###########...........",
    "................#................"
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const age=(frame+16)%36;
    const recoil=[0,4,8,8,6,4,2,2][age-12]||0;
    paint(carriage);
    paint(cannon,-recoil,Math.round(recoil/2));
    paint(wheel);
    if(age>4&&age<=12){
      const r=age-4;
      for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r)dot(94+x,25+y,'o');
    }
    if(age>=12&&age<18){
      const k=age-12;
      paint(orb,4*k,-Math.round(k*2.8));
      glint(94-recoil,21+Math.round(recoil/2),13-2*k);
    }
    return canvas;
  };
})();
return boomstick_mono;
},
function(){
const avocado_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 7, y: -4, rows: [
    "...............................................############..................................................",
    "...........................................####################..............................................",
    ".........................................########################............................................",
    ".......................................############################..........................................",
    ".....................................################################........................................",
    "....................................###########o###o###o###o###########......................................",
    "..................................######################################.....................................",
    ".................................########o###o###o#o#o#o#o###o###o#######....................................",
    "................................############o###o###o###o###o#############...................................",
    "...............................########o###o#o#o#o#o#o#o#o#o#o#o###o#######..................................",
    "..............................##########o#o#o#o#o#o#o#o#o#o#o#o#o###########.................................",
    "..............................#######o#o#o#o#o#ooooooooooooo#o#o#o###o#######................................",
    ".............................###########o###o#o#o#o#o#o#o#o#o###o###o#########...............................",
    "............................#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######...............................",
    "...........................#########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o########..............................",
    "...........................######o#o#o#ooooooooooooooooooooooooooooo#o###o######.............................",
    "..........................##########o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###########.............................",
    "..........................#####o#o#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o###o#####............................",
    ".........................#########o#o#o#o#ooooo#o#o#ooo#o#o#o#o#o#o#o#o#o########............................",
    ".........................####o###o#ooooooooooooooooooooooooooooooooooooo#o########...........................",
    "........................########o###o#o#ooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#########...........................",
    "........................#######o#o#ooo#ooooooooooooooooooooooooooo#ooo#o#o#o#######..........................",
    ".......................#########o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o########..........................",
    ".......................######o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o######.........................",
    "......................##########o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#######.........................",
    "......................#####o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#o###o#####........................",
    "......................########o#o#o#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o########........................",
    ".....................########o#ooooooooooooooooooooooooooooooooooooooooooooo#o########.......................",
    ".....................#######o###o#ooooooo#ooooooooooooooooooooooo#ooo#o#o#o#o#########.......................",
    "....................#######o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o######.......................",
    "....................########o#o#ooooooo#ooooooooooooooooooooooooooo#ooo#o#o#o#o########......................",
    "....................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####......................",
    "...................#########o#o#ooooo#ooooooooooooooooooooooooooooooo#ooo#o#o###########.....................",
    "...................####o###o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o########.....................",
    "...................#######o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#######.....................",
    "..................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######....................",
    "..................##########o#ooooooo#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o########....................",
    "..................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######...................",
    ".................#######o#o#o#ooooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#######...................",
    ".................####o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o####...................",
    ".................#######o#o#ooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o##########..................",
    "................#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#######..................",
    "................########o#o#ooooooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o########..................",
    "................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######.................",
    "...............#########o#o#ooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o###o#######.................",
    "...............####o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o####.................",
    "...............#######o#o#ooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o########................",
    "..............#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######................",
    "..............##########o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########................",
    ".............######o#o#oooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooo#o#o#o######...............",
    ".............#######o#o#o#ooooo#oooooooooooooo###############oooooooooooooo#ooo#o#o#o#o#######...............",
    ".............####o###oooooooooooooooooooooo##########o##########oooooooooooooooooooooo###o####...............",
    "............########o#o#ooooo#ooooooooooo#########################ooooooooooo#ooo#o#o##########..............",
    "............#######o#o#oooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o####oooooooooooooo#ooo#o#######..............",
    "............########o#o#ooooooooooooo#################################ooooooooo#o#o#o#o#########.............",
    "...........######o#o#ooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo#o#o######.............",
    "...........#########o#o#ooooo#ooooo#####################################ooooo#ooo#o#o#o#o#######.............",
    "..........#####o###ooo#oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#ooo#o#o#o#####............",
    "..........########o#o#o#ooo#oooo###########################################oooo#ooo#o#o#o########............",
    "..........#######o#oooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooo#o########...........",
    ".........#######o###o#o#o#ooooo#############################################ooooo#o#o#o#o#########...........",
    ".........######o#o#ooo#ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#ooo#o#######..........",
    "........########o#o#o#o#ooo#o#################################################o#ooo#o#o#o#o########..........",
    "........#####o#o#ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#####..........",
    ".......#########o#o#o#ooo#oo###################################################oo#ooo#o#o#o#o#######.........",
    ".......####o###ooo#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#ooo#o#o#o#####........",
    "......########o#o#o#ooo#ooo#####################################################ooo#ooo#o#o#o########........",
    "......#######o#ooooooooooo###o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o###ooooooooooo#o########.......",
    ".....###########o#o#o#oooo######################o#o#o#o#o#o#o#o#o################oooo#o#o#o#o#########.......",
    ".....######o#o#ooo#oooooo####o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o####oooooooo#ooo#o#######......",
    ".....#######o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o########......",
    "....#####o#o#oooooooooooo##o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o##oooooooooooo#o#o######.....",
    "....########o#o#o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o#o###o#######.....",
    "...########o#o#ooo#ooooo###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o###ooooooo#ooo#o###o#####....",
    "...#######o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#ooo#o#o#o########....",
    "...######o#o#ooooooooooo###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o###ooooooooooooo#o#######....",
    "..##########o#o#o#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o#o#o#########...",
    "..#####o###ooo#ooooooooo###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o###ooooooo#ooo#o#o#o######...",
    "..########o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#ooo#o#o#o#o########..",
    ".########o#ooooooooooooo###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o###ooooooooooooo#o###o#####..",
    ".###########o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o##########..",
    ".######o#o#ooo#ooooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o###ooooooooooo#ooo#o########.",
    ".#########o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#ooo#o#o#o#o#########.",
    ".####o###o#ooooooooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o###ooooooooooooooo#o#o######.",
    "############o#o#o#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o#o#o###########.",
    "#######o#o#ooo#ooooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o###ooooooo#ooo#ooo#o###o####.",
    "##########o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o#o#o#o##########",
    "#####o###o#ooooooooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o###ooooooooooooooo#o#o#######",
    "############o#o#o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o#o#o#o############",
    "#######o#o#ooo#ooo#oooooo##o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o##oooooooo#ooo#o#o#o###o#####",
    "##########o#ooo#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o##########",
    "#####o###o#oooooooooooooo####o#o#o#ooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooo#o###o#######",
    "############o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o#o#o#o############",
    "#######o###ooooooo#ooooooo###o#o#o#ooooooooooooooooooooooooooooooooooooooooooo###ooooooooo#ooo#o#o#o###o#####",
    "##########o#ooo#o#o#ooo#ooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###ooo#ooo#o#o#o#o#o#o##########",
    "#####o###o#oooooooooooooooo####ooooo#ooooooooooooooooooooooooooooooooooooooo####oooooooooooooooo#o###o#######",
    "############o#o#o#o#o#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#o#o#o#o###o############",
    ".######o###o#ooooo#ooo#ooooo###o#ooooooooooooooooooooooooooooooooooooooooooo###ooooooo#ooo#ooo#o#o#o###o####.",
    ".###########ooo#o#o#o#o#ooo#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#ooo#o#o#o#o#o#o#o###########.",
    ".####o###o###ooooooooooooooooo###o#ooooooooooooooooooooooooooooooooooooooo###ooooooooooooooo#o#o#o###o######.",
    ".###########o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###############.",
    "..#####o###o#o#ooo#ooo#ooo#oooo####o#ooooooooooooooooooooooooooooooooooo####oooooo#ooo#ooo#o#o#o###o#######..",
    "..############o#ooo#o#o#o#o#ooo#####o#o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#####ooo#o#o#o#o#o#o#o#o############..",
    "..#######o###o#oooooooooooooooooo####o#o#ooooooooooooooooooooooooooooo####oooooooooooooooo#o#o###o###o#####..",
    "...#############o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#############...",
    "...########o###o#ooooo#ooo#ooo#ooooo###o#o#o#ooooooooooooooooooooooo###ooo#ooo#ooo#ooo#o#o#o###o###o######...",
    "....##############o#ooo#o#o#o#o#o#o#o#####o#o#o#ooo#ooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o##############....",
    "....#####o###o###o#ooo#oooooooooooooooo####o#o#o#ooooooooooooooo####oooooooooooooooooo#o#o###o###o#######....",
    ".....###############o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o###############.....",
    ".....######o###o###o#ooooo#ooo#ooo#ooo#ooo###########o##########oo#ooo#ooo#ooo#ooo#o#o#o###o###o########.....",
    "......################o#ooo#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o################......",
    "......#######o###o###o#ooooo#oooooooooooooooooooooooo#oooooooooooooooooooooooo#o#o#o#o###o###o#########......",
    ".......#################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####################.......",
    "........#######o###o###o#ooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o###o#########........",
    "........####################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.........",
    ".........########o###o###o##oooooo#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o###o###o###o#########..........",
    "..........####################o#o#o#o###o###o#o#o#o#o#o#o#o#o###o###o###o#########################...........",
    "...........########o###o###o###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########............",
    "............######################o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########################.............",
    ".............########o###o###o###o##oooooooooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#########..............",
    "..............##########################o#o#o#o#o###o###o#####################################...............",
    "...............########o###o###o###o###o###ooo#o###o###o###o###o###o###o###o###o###o#########................",
    "................###########################################################################..................",
    "..................###########o###o###o###o###o###o###o###o###o###o###o###o###o############...................",
    "...................#####################################################################.....................",
    ".....................##########o###o###o###o###o###o###o###o###o###o###o###o###########......................",
    ".......................##############################################################........................",
    ".........................############o###o###o###o###o###o###o###o###o#############..........................",
    "...........................######################################################............................",
    ".............................#################################################...............................",
    "................................###########################################..................................",
    "...................................#####################################.....................................",
    ".......................................#############################.........................................",
    ".............................................#################..............................................."
  ] };

  const pit = { x: 33, y: 45, rows: [
    "..........................###..........................",
    "....................###############....................",
    ".................##########o##########.................",
    "...............#######o###o#############...............",
    ".............######o#o#o#o#o#o#o#o#o######.............",
    "............####o#o#o#o#o#o#o#o############............",
    "...........####o#o#o#ooo#o#o#o#o#o#o#o#o####...........",
    "..........####o###ooooooo#o###o##############..........",
    ".........####o#ooooooooo#o#o#o#o#o#o#o#o#o####.........",
    "........####o#ooooooo#o#o#o#o#o#o#o############........",
    ".......####ooooooooooooooooo#o#o#o#o###o#o#o####.......",
    "......####o#ooooo#o#o#o#o#oo##o###o##############......",
    ".....####ooooooooooooooooooooo#o#o#o#o###o#o######.....",
    ".....###o#ooooo#o#o#o#o#ooooooo#o#o#o#############.....",
    "....###o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###....",
    "....##o##oooooooooooooooo#ooo#o###o###o############....",
    "...####o#ooooooooooooooooooooo#o#o#o#o#o###o#o######...",
    "...###o#ooooooooooooooooo#o#o#o#o#o#o#o#############...",
    "..###o#ooooooooooooooooooooooo#o#o#o#o#o#o###o#o#####..",
    "..####ooooo#ooooooooooooo#o#o#o###o###o##############..",
    "..###o#ooooooooooooooooooooooo#o#o#o#o#o#o###o#######..",
    ".###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.",
    ".##o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###o##.",
    ".#####ooo#o#o#o#o#o#o#o#o#o#o#o###o###o###############.",
    ".##o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o########.",
    ".###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.",
    ".##o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o##.",
    ".#####o###o###o#o#o#o#o#o#o###o###o###################.",
    "###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o###########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###",
    ".#####o###o###o###o###o###o###o###o#############o#####.",
    ".##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#####.",
    ".##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo##o##.",
    ".#########o###o###o###o###o###o###############o#o#####.",
    ".##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo######.",
    ".###########o#o#o#o#o#o#o#o#o#################o#######.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#####..",
    "..##########################################o#o######..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#######..",
    "...#########################################o#######...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo##o####...",
    "....######################################o#o######....",
    "....#######o#o#o#o#o#o#o#o#o#o###########ooo#######....",
    ".....###################################o#o#######.....",
    ".....######o###o###o###o###o###o###o###ooo#o######.....",
    "......##############################o#o#o########......",
    ".......###########################oo#ooo########.......",
    "........######################o#o#o#o##########........",
    ".........######o###o###ooo#ooo#ooo#oo##o######.........",
    "..........##############o#o#o#o#o############..........",
    "...........##############ooo#o##############...........",
    "............###############################............",
    ".............######o###o###o###o###o######.............",
    "...............#########################...............",
    ".................#####################.................",
    "....................###############....................",
    "..........................###.........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 21, 1, 1);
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

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40, k=t-6;
    const height=Math.max(0,Math.round(k*(20-k)/3));
    const angle=Math.min(1,Math.max(0,k/20))*Math.PI*2;
    paint(fruit);
    spin(pit,60,74,angle,Math.round(11*Math.sin(angle/2)),-height);
    return canvas;
  };
})();
return avocado_mono;
},
function(){
const treehouse_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const oak = { x: -7, y: -7, rows: [
    "..................................................#.........................................................................................",
    "..............................................#########.....................................................................................",
    "............................................#############...................................................................................",
    "...........................................#######o#######..................................#...............................................",
    "..........................................####oo#ooo#oo####......#......................#########...........................................",
    ".........................................###o#o#o#o#o#o#o###.#########................#############.........................................",
    "........................................###ooooooooooooooo##############.............#######o#######........................................",
    ".......................................###o#o#o#o#o#o#o#o#o##############...........####o#o#o#o#o####......#................................",
    ".......................................###oo#ooo#ooo#ooo#o###ooo#ooo#o####.........###oo#ooo#ooo#oo###.#########............................",
    "......................................####o#o#o#o#o#o#o#o###o#o#o#o#o#o####.......####o#o#o#o#o#o#o###############..........................",
    "......................................###ooooooooooooooo##ooooooooooooooo###.....###ooooooooooooooooo######o#######.........................",
    "...........................#......########o###o#o#o#o#o###o#o#o#o#o#o#o#o####....###o#o#o#o#o#o#o#o#####o#o#o#o#####........................",
    ".......................##################o#o#o#ooo#o#o###ooo#ooo#ooo#ooo#o###...###o#ooo#ooo#ooo#oo##ooo#ooo#ooo#o###.......................",
    ".....................###################o###o###o#o#o###o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###......................",
    "....................#######o######ooooo##o#o#o#o#o#o#o##ooooooooooooooooooo########o#o#o#ooo#ooo###ooooooooooooooooo###.....................",
    "...................#####o#o#o#o#####o#o###o###o###o#######o###o###o###o###o###########o###o###o#####o#o#o#o#o#o#o#o####.....................",
    "..................###ooo#ooo#ooo#o###oo##o###o###o#o#o#o#o#o#o#ooooo#o#o#o###ooo###o#o#o#o#ooo#o##oo#ooo#ooo#ooo#ooo####....................",
    ".................###o#o#o#o#o#o#o#o#############################o###o###o###o#o#o###o###o###o#####o#o#o#o#o#o#o#o#o#o###....................",
    "................###ooooooooooooooooo######o######o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o####....................",
    "................####o#o#o#o#o#o#o#o###o#o#o#o#o###################o###o###o#o#o#o#########################o#o#o###o#####....................",
    "...............###oo#ooo#ooo#ooo#o###ooo#ooo#ooo###o#o#o#o#o#o#o#o###o###ooo#ooo#####o###o#o#o#o#o#o#o#o#o###########o###...................",
    "...............###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#######################o#o#o#o#o#######################################..#.................",
    "...........########o#o#ooo#ooo#o##ooooooooooooooooo##o#o#o#o#o#o#o#o####oooooooooo###o#o#o#o#o#o#o#o#o#o####ooooooo############.............",
    ".........#########o###o###o#o#o###o#o#o#o#o#o#o#o#o#######################o###o###o#########################o#o#o#o#############............",
    "........#########o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o####oo#ooo#ooo######o######...........",
    ".......#####o#o#####o###o###o#####o#o#o#o#o#o#o#o#o#####################o###o###o#########################o#o#o#o#o#####o#o#o#####..........",
    "......###ooooooo###o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo####ooooooooo####.........",
    ".....###o#o#o#o#######################o#o#o###o###o#######################o###o###########################o###o#o#####o#o#o#o#o#####........",
    "....###o#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#########o#o#o#o#o###ooo#ooooooo####........",
    "....####o#o#o#o#o###########################o###o###################################################o#o#####o###o###o###o###o###o###........",
    "...###ooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o####ooooo##o#o#o#o#o#o#o#ooo#o#o#o####........",
    "...###o#o#o#o#o#o#################################################################################o#o#o###################o###o######.......",
    "...####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o###ooo#oo####o#o#o#o#o#o#o#o#o#o#o####........",
    "...#####o###o#o#o###############################################################################o###o#######################o###o####.......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o##oo#####o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o###o######......",
    "...###o###o###o#####################################o#o#o###############o#o#######################o###o################################.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o###o#o#o#o###o#ooo#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo####....",
    "...###############################################o#o#o#o###############o#o#o#o#o###############o###o#############################o#o####...",
    "...####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooo##o#o#o#o###o#o#o#ooo#o#o#o#o#o#o#o#####o###o#o#########o#o#o#o#o#o##oooooo###...",
    "....############################################o#o#o#o#o#o###############o###o###############################o#################o#o######...",
    "....#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o###o#o#o#o#ooo#o#o#o#o#o#o#######o#####o#ooo#o#####o#o###ooooo#o#o###...",
    ".....###########################################o#o#o###o###########o###o###o###o#########################o#o#o#o#o#############o###o#####..",
    ".....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o##########ooooooooooooo######o#######o#o###...",
    ".....#############################################o###o###o#######o#####################################o#o#o#o#o#o#####o#o#o#o##########...",
    "....###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#####o###o###o###o#o#o#o#o###ooo###o#ooo#oooooo###oo#ooo#ooo#####o###...",
    "....####o#o#####################################################o###o###########################o###o###o###o###o#####o#o#o#o#o#o########...",
    "...###ooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#######o#o#o#o#####o###o###o###o#o#o#o#########o#o#ooo#o#o###ooooooooooooo######....",
    "...###o#o#o#o#o###############################################o###o###o###############################o###o###o#####o#o#o#o#o#o#o#o####.....",
    "...####o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#######o###o#######o###o###o###ooo#####ooo###o#o#o#o#o#o###o#ooo#ooo#o#o####......",
    "...#####o###o#################################o#o###########o###########################o#o###o#o#o#o###o###o###########o#o#o###o#####......",
    "..###o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#oooooo####o###o###o###o###o###############o#o###oooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "...###o###o###o#o#o#o#########################o#o#o#######o###########################o#######o#o#o#o#####################o###o###o###......",
    "...####o#o###ooo#ooo######o######o#o#o#o#o#o#ooo#ooo#####o#######o###o#############o#o#o#o###ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "...#########o#o#o#o#####o#o#o###############o#o#o#o########################.....############o###o###o##################################.....",
    "...####o#####ooo#ooo##ooooooooo##o#o#o#o#o#ooo#o#o#o###o#######o###o######....#####o###o#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o########....",
    "....##########o#o#o###o#o#o#o#o###########o###o###o######################....#################o###o######################################...",
    "...########o#o#o#o###o#ooo#ooo#o###o#o#o#ooo#o#o#o#o#####o##############....#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####..",
    "..####o#o###o###########o###o###########o###o###o###########o#########.....#################o###o###o###############################o#o###..",
    "..###ooooo###o#o#o#o#o#o#ooo#o#o###o###o#o#o#o#o#o#o#######o###..#........#######o#o###o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooo####.",
    ".###o#o#o#################o###o###o#######################o####..........#######################################################o#o#o#o####.",
    ".####ooo#oo##o#o#o#o#o#o#o#o#o#o###o#o###o###o###o#######o######........#######o#o#o#o#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###.",
    ".###o###o#o######################################################.....######o###o###o###########################################o###o######.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#####oo####o###o###o#######o#####o####...######o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####",
    ".#####o###########################o###########################o####.##############################################################o###o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####o###o#####o#o#######ooo#########o#o#o#o#o#o#o#o#o###oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###############################o###o#######################o#o#o#######o###o###o###o###o###o#o#o#o########################################.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#ooooo#o#############o#o#o####oooooooo#####o#o#o#o#o#o#o#o#o#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######.",
    "..############################o###o#####################o#o#o#o#o#############################o###o#o#####################################..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o####..",
    ".###o###########################o###o###################o#o#o###o###o###o###o###o###o#######o###o###o#########################o#o########...",
    ".####ooo###o#o#o#o#o#o#o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#######....",
    ".#####o#o#################################################o###o#############################################################o#o#o######.....",
    "###o#o#o#o#o#o#o#########o###oo######o#####o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o######.####o###o###o###o#o#o#o#o#o#o#o#o#ooo#o#o###.......",
    ".###o###o###########o###############o#o#############################o###o###o###o#######..##################################o###o####.......",
    ".####o#o#o#o#o####ooooo####o######oo#ooo#####o#####o#o#####o###o#####o#o#o#o#o#o#######...#####o###o###o###o#o#o#o#o#o#o#ooo#o#o#o####......",
    ".#################o#######o#o#####o#o#o#####o#o#######################################.....#################o#############o###o######.......",
    "..###o###o#######ooo#o##oo#o#####o#o#o#o##oo#ooo###o#ooo#####o#####o#o#o#o#o#o#######.......###############ooo#o#o#o#o###o#o#o#o#o###.......",
    "..##############o###o###o#o#################o#o#o#####o#o###########o###o###o#######.........###########o###o#o#o###o################.......",
    "...#########ooo##o#o#o#o#o###ooo###o#o#o#o#o#o#o#o###ooooo#######o#o#o#o#o#o#######............########o#o#o#o#o#o#o#o#####o###o#####.......",
    "....########o#o#############o#o###############o#######o#o#o#######################.................#######o###o###o#################........",
    "......#####ooo###o#o#o#o#o###ooooo#o#o#o#o#o#o#o####oooo#oo####o#o#o#o#o#o#o#####...................#####o###o###o###o###o###o######........",
    ".......#####o#o#############o###########################o#######o###o###o#######....................###############################.........",
    "........###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####o####o#o###o#o#o#o#o#o#o#####......................######o###o###o##############..........",
    "........######o###############o###################o###o###o####################......................############################...........",
    "........#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o######........................#######o###o#############.............",
    ".........#######################################o###o###o#######o###o########..........................###############....#.................",
    "........#######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o####............................#############.......................",
    "........####o###############o#o###################o#########################..............................#########.........................",
    "........###ooo#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o###########o###o#o#o#o#o#####...................................#.............................",
    ".......#####o#o#############o###############################o###o###o######.................................................................",
    "........###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#######o###o#o#o#o#o######..................................................................",
    "........######o###############o###############o##########################...................................................................",
    "........#####o#####o#o#o#o###o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#####...................................................................",
    ".........###########o###o###################o###o#######o###o###o########...................................................................",
    "..........#########o#o#o###o#######o#o#o#o###o#o###ooo#o#o#o#o#o#o#o####....................................................................",
    "...........#######o###o###########o###o#############o###################....................................................................",
    "..............#######o#############o#o#o#####o####oooo#o#o#o#o#o#o######....................................................................",
    "...............###################################o#o###o###o###o######.....................................................................",
    "................###############.###########o###ooooooo#o#o#o#o#o#o#####.....................................................................",
    ".................#######...#.....###############o#o#o##################.....................................................................",
    "....................#.............#########o#o#ooooooo#o#o###o#o#o#####.....................................................................",
    ".....................................#######o###o#o#o###o#######o######.....................................................................",
    ".....................................######o#o#ooooo#o#o#######o#o#####.....................................................................",
    ".....................................###########o#o####################.....................................................................",
    ".....................................####o#o#ooooooo#o#o#####o#o#o#####.....................................................................",
    "....................................########o#o#o#o#o###########o######.....................................................................",
    "....................................#####o#o#ooooooo#o#######o#o#o#####.....................................................................",
    "...................................###########o#o######################.....................................................................",
    "...................................####o#o#o#ooooo#o###########o#o#####.....................................................................",
    "..................................######o###o#o#o###o###o#######o#######....................................................................",
    ".................................######o#o#ooooooo#o###########o#o######....................................................................",
    ".................................###########o#o#########################....................................................................",
    "................................#####o#o#ooooooo#o#o###o#o#####o#o#o#####...................................................................",
    "...............................#########o#o#o#o#o#######o#######o###o####...................................................................",
    "..............................#######o#ooooooo#o#o#####o#o#######o#o######..................................................................",
    "..............................##########o#o#o#############################..................................................................",
    "............................#######o#ooooooo#o#o#o###o#o#o#o#######o#o#####.................................................................",
    "...........................#########o#o#o#o#o###o#######o###o#######o#######................................................................",
    "..........................#######ooooooooo#o#o#o#o#####o#o#o#o#####o#o######................................................................",
    ".........................#########o#o#o######################################...............................................................",
    "........................#######ooooooooo#o#o#o#o#o#####o#o#o#o#o###o#o#o######..............................................................",
    ".......................#########o#o#o###o###o###o#######o#######o###o###o#####..............................................................",
    ".......................######o#o#ooo###########o#o#o#####o#########o#o#o#o#####.............................................................",
    "......................##############....########################################............................................................",
    ".......................#########.........############o#o#################o#o####............................................................",
    ".......................########............##################.###################...........................................................",
    "........................#####................###############.....###############............................................................",
    "..........................#....................############.........############............................................................",
    "..................................................########..............#######.............................................................",
    ".....................................................###...................##..............................................................."
  ] };

  const ladder = { x: 65, y: 70, rows: [
    "......#........................#......",
    "....#####....................#####....",
    "...#######..................#######...",
    "..#########................####o####..",
    "..####o####................###o#o###..",
    ".####o#o####..............###o#o#o###.",
    ".###o#o#o###..............####o#o####.",
    ".####o#o####..............###o#o#o###.",
    ".###o#o#o###..............####o#o####.",
    ".####o#o####..............###o#o#o###.",
    ".###ooo#o###..............####o#o####.",
    ".####o#o####..............###ooo#o###.",
    ".###ooo#o###..............####o#o####.",
    ".####o#o#####################ooo#o###.",
    ".####################################.",
    "######################################",
    "####ooooooooooooooooooooooooooooo#o###",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################",
    ".####################################.",
    ".####o#o#####################ooo#o###.",
    ".###ooo#o###..............####o#o####.",
    ".####o#o####..............###ooo#o###.",
    ".###ooo#o#####################o#o####.",
    ".####################################.",
    "######################################",
    "###o#ooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "######################################",
    ".####################################.",
    ".###ooo#o#####################o#o####.",
    ".####o#o####..............###ooo#o###.",
    ".###ooo#o###..............####o#o####.",
    ".####o#o#####################ooo#o###.",
    ".####################################.",
    "######################################",
    "####ooooooooooooooooooooooooooooo#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "######################################",
    ".####################################.",
    ".####o#o#####################ooo#o###.",
    ".###ooo#o###..............####o#o####.",
    ".####o#o####..............###ooo#o###.",
    ".###ooo#o#####################o#o####.",
    ".####################################.",
    "######################################",
    "###ooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######################################",
    ".####################################.",
    "..##################################..",
    "....#####....................#####....",
    "......#........................#......"
  ] };

  const house = { x: 7, y: 5, rows: [
    "................................########################################.....................................",
    "...............................##########################################....................................",
    "..............................############################################...................................",
    ".............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................................",
    "............................###ooooooooooooooooooooooooooooooooooooooooo#####................................",
    "...........................###o#o#######################################o#####...............................",
    ".........................####oooo##ooooooooooo##ooooooooooo##ooooooooooo##########...........................",
    "........................####o#o###o#ooooooo#o###ooooooooo###o#ooooooo#o###oooooooo#..........................",
    ".......................####ooooo#oooooooooooo#oooooooooooo#oooooooooooo#ooooo#####...........................",
    "......................####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..........................",
    ".....................####ooooo#oooooooooooo#oooooooooooo#oooooooooooo#oooooooooo#####........................",
    "....................####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####.......................",
    "...................####ooo######################################################oo#####......................",
    "..................####o#o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#####.....................",
    ".................####ooooo##ooooooooooo##ooooooooooo##ooooooooooo##oooooooooooooooooo####....................",
    "................####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "...............####oooooo#oooooooooooo#oooooooooooo#oooooooooooo#oooooooooooooooooooooo#####.................",
    "..............####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    ".............####oooooo#oooooooooooo#oooooooooooo#oooooooooooo#ooooooooooooooooooooooooooo#####..............",
    "............####o#o#####################################################################o#o#####.............",
    "...........####oooooo##ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo##oooooooooooooooooo####............",
    "..........####o#o#o###o#ooooooo#o###ooooooooo###o#ooooooo#o###ooooooooo###o#ooooooo#o#o#o#o#o######..........",
    ".........####ooooooo#oooooooooooo#oooooooooooo#oooooooooooo#oooooooooooo#oooooooooooooooooooooo#####.........",
    "........####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".......####ooooooo#oooooooooooo#oooooooooooo#oooooooooooo#oooooooooooo#ooooooooooooooooooooooooooo####.......",
    "......####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....####ooo####################################################################################oooo#####....",
    "....####o#o#o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooooooo##ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo##ooooooooooo##oooooooooooooooooooooo####..",
    "..##########################################################################################################.",
    ".#######################################################################################################o####",
    "#############################################################################################################",
    "########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###.",
    "############################################################################################################.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".##########################################################################################################..",
    "..########################################################################################################...",
    "...######################################################################################################....",
    "....#############o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#################################o#o##############.....",
    "..............####o#o#o#o#######################o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###...............",
    "..............###o#o#o#o###o##oo###o###o###o#####o#o#o#####ooo#ooo#oo###oo#ooo#ooo#####o#o####...............",
    "..............####o#o#o#o#####o#################o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###...............",
    "..............###o#o#o#o###o#ooo#o#o#o#o#o#o#o###o#o#o####ooooooooooo###ooooooooooo####o#o####...............",
    "..............################o###########################o#o#o#o#o#o###o#o#o#o#o#o###########...............",
    "..............#############o##oo###o###o###o###############ooo#ooo#oo###oo#ooo#ooo############...............",
    "..............################o###########################o#o#o#o#o#o###o#o#o#o#o#o###########...............",
    "..............###oooooooo##o#ooo#o#o#o#o#o#o#o##ooooooo###ooooooooooo###ooooooooooo###ooooo###...............",
    "..............####o#o#o#o#####o#################o#o#o#o###############################o#o#o###...............",
    "..............###o#o#o#o###o##oo###o###o###o#####o#o#o#################################o#o####...............",
    "..............####o#o#o#o#####o#################o#o#o#o###############################o#o#o###...............",
    "..............###o#o#o#o###o#ooo#o#o#o#o#o#o#o###o#o#o####ooooooooooo###ooooooooooo####o#o####...............",
    "..............####o#o#o#o#####o#################o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###...............",
    "..............###o#########o##oo###o######o################ooo#ooo#oo###oo#ooo#ooo############...............",
    "..............################o##########ooo##############o#o#o#o#o#o###o#o#o#o#o#o###########...............",
    "..............###o#########o#ooo#o#o#o##ooooo#############ooooooooooo###ooooooooooo###########...............",
    "..............####o#o#o#o#####o##########ooo####o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###...............",
    "..............###o#o#o#o###o##oo###o######o######o#o#o#####ooo#ooo#oo###oo#ooo#ooo#####o#o####...............",
    "..............####o#o#o#o#####o#################o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###...............",
    "..............###o#o#o#o###o#ooo#o#o#o#o#o#o#o###o#o#o#################################o#o####...............",
    "..............####o#o#o#o#####o#################o#o#o###################################o#o###...............",
    "..............###o#o#o#o###o##oo###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..............################o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "..............#############o#ooo#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "..............################o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "..............###oooooooo##o##oo###o###o###o####ooooo###################################ooo###...............",
    "..............####o#o#o#o#####o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    ".....############o#o#o#o###o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........",
    "....##################################################################################################.......",
    "...####################################################################################################......",
    "...###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####......",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###......",
    "...####################################################################################################......",
    "...####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###......",
    "...###o#ooo###o###o###ooooo###o###o###ooo#o###o###o##ooo##o###o###o#ooo###o###o###ooooo###o###o###ooo##......",
    "...####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###......",
    "...####################################################################################################......",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "...####################################################################################################......",
    "....##################################################################################################.......",
    ".....################################################################################################........"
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60, k=(t+29)%60;
    const n=Math.max(0,Math.min(k-3,55-k)*4);
    paint(oak);
    paint(ladder,0,0,(x,y,col)=>{
      const j=y-ladder.y;
      if(j<n)dot(x+Math.round(j*Math.sin(t*Math.PI/10-j/18)/15),y,col);
    });
    paint(house);
    if(k>9&&k<43){
      for(const [u,v] of [[65,44],[79,55]]){
        for(let i=0;i<11;i++)for(let j=0;j<8;j++)dot(u+i,v+j,'o');
      }
      glint(71,46,6);
    }
    return canvas;
  };
})();
return treehouse_mono;
},
function(){
const eclipse_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sun = { x: -7, y: -7, rows: [
    "...................................................................#...................................................................",
    "..................................................................###..................................................................",
    ".................................................................#####.................................................................",
    ".................................................................#####.................................................................",
    "................................................................###o###................................................................",
    "................................................................###oo##................................................................",
    "................................................................##ooo##................................................................",
    "...............................................................###ooo###...............................................................",
    "...............................................................###oo#o##...............................................................",
    "............................................#..................###ooo###..................#............................................",
    "...........................................####...............###ooooo###...............####...........................................",
    "..........................................##o###..............####ooo####..............###o##..........................................",
    "..........................................###o###.............###oo##oo##.............###oo##..........................................",
    "..........................................##ooo###.......#####################.......###ooo##..........................................",
    "..........................................##oooo###..##############o##############..###oooo##..........................................",
    "..........................................##ooo#o#########o###o###o###o###o###########o#ooo##..........................................",
    ".........................................####oo######o#o#o#o#o#o#o###o#o#o#o#o#o#o######ooo###.........................................",
    ".........................................###o#####o#o#o#o#####################o#o#o#o#####o###.........................................",
    ".........................................######o#o#o#####o#########o#########o#####o#o#o######.........................................",
    ".....................##..................#####o###########o#o#o#o#o#o#o#o#o#o#########o#######..................##.....................",
    "....................####...............####o#o#o######oooo#ooooooooooooooooo#oooo######o#o#o####...............####....................",
    "...................########..........#####o#o###o##oo#ooo#o#################o#ooo#oo##o###o#o#####..........########...................",
    "...................###o######.......###o#o######oooooo#############o########o####ooooo#######o#o###.......######o###...................",
    "....................###oo######...####o#######o#o#o#######o#ooo#ooo#ooo#ooo#o#######o#o#o#####o######...######oo###....................",
    ".....................##oooo##########o#o####oooooo####oooo#ooooooooooooooooo#oooo####oooooo####o#o###########ooo##.....................",
    ".....................###ooo#o#######o#o###ooo#####ooooooooooooooooooooooooooooooooooo#####ooo###o#o#######o#ooo###.....................",
    ".....................###ooooooo####o####ooooo####o#ooooooooooooooooooooooooooooooooooo####oooo#####o####ooooooo###.....................",
    "......................####ooo#####o#####o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o###########ooo####......................",
    "......................###oooo####o####oooo###ooooooooooooooooooooooooooooooooooooooooooooo###oooo####o####oo#o###......................",
    ".......................###o#####o#####oo##ooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#####o#####o###.......................",
    ".......................###o####o###oooo####oooooooooooooooooooooooooooooooooooooooooooooooooo###oooo###o####o###.......................",
    "........................######o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o##########........................",
    "........................#####o###ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo###o#####........................",
    "........................####o###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###o####........................",
    ".......................####o###ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo###o####.......................",
    ".......................###o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#######.......................",
    "......................###o####oo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###oo####o###......................",
    ".....................###o#####o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####o###.....................",
    ".....................##o#o##ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo##o#o##.....................",
    "....................##o#####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o####....................",
    "....................###o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o###....................",
    "................######o###o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o###o######................",
    "...........##########o###ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###o##########...........",
    "..........################o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#####o##########..........",
    ".........##o#ooo#o###o##ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo##o###ooo#ooo##.........",
    "..........##ooooo###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###ooooo##..........",
    "..........###oooo##o###oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo###o##oooo###..........",
    "...........###o###o#####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#####o###...........",
    "............###o###o#o#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#o#o###o###............",
    ".............#####o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#####.............",
    "..............###o####oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####o###..............",
    "...............###o###o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#######...............",
    "...............##o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##...............",
    "..............##o#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####o##..............",
    "..............###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###..............",
    "..............######o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o##..............",
    "..............###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###..............",
    ".............###o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o###.............",
    ".............##o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o##.............",
    ".............#######o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###.............",
    ".............##o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##.............",
    ".............###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###.............",
    "..........#####o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o#####..........",
    ".......#############o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#########.......",
    "....#######o###o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##o########....",
    "..######o#o#o###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###o#o########..",
    ".####oooooooo##o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##ooooooo#####.",
    "####oooooooo##o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######oooooooo####",
    ".#####oo#ooo###o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##oo#ooo#o####.",
    "..########o#o###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###o#o#o######..",
    "....########o##o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##oo#######....",
    ".......#############o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#########.......",
    "..........#####o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o######.........",
    ".............###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###.............",
    ".............##o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##.............",
    ".............#######o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###.............",
    ".............##o###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o##.............",
    ".............###o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o###.............",
    "..............###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###..............",
    "..............######o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o##..............",
    "..............###o##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o###..............",
    "..............##o#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####o##..............",
    "...............##o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo###o##...............",
    "...............###o###o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#######...............",
    "..............###o####oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo####o###..............",
    ".............#####o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#####.............",
    "............###o###o#o#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo#o###o###............",
    "...........###o###o#####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#####o###...........",
    "..........###oooo##o###oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo###o##oo#o###..........",
    "..........##ooooo###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###ooooo##..........",
    ".........##ooooooo###o##ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo##o###ooooooo##.........",
    "..........################o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#####o##########..........",
    "...........##########o###ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo###o##########...........",
    "................######o###ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o###o######................",
    "....................###o###oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo##o###....................",
    "....................##o#####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o####....................",
    ".....................##o#o##ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo##o#o##.....................",
    ".....................###o#####o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####o###.....................",
    "......................###o####oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###oo####o###......................",
    ".......................###o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#######.......................",
    ".......................####o###ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo###o####.......................",
    "........................####o###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###o####........................",
    "........................#####o##oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo###o#####........................",
    "........................######o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o##########........................",
    ".......................###o####o###oooo####ooooooooooooooooooooooooooooooooooooooooooooooooo####oooo###o########.......................",
    ".......................###o#####o#####oo##ooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#####o#####o###.......................",
    "......................###oooo####o####oooo###ooooooooooooooooooooooooooooooooooooooooooooo###oooo####o####oooo###......................",
    "......................####ooo#####o#####o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o###########ooo####......................",
    ".....................####ooo#oo####o#####oooo####o#ooooooooooooooooooooooooooooooooo#o####oooo#####o#####oooooo###.....................",
    ".....................###ooo#o#######o#o###ooo#####ooooooooooooooooooooooooooooooooooo#####ooo###o#o#######o#ooo###.....................",
    ".....................##oooo##########o#o####oooooo####oooo#oooooooooooooooooooooo####oooooo####o#o##########oooo##.....................",
    "....................###oo######...####o#######o#o#o#######o#ooo#ooo#ooo#ooo#o#######o#o#o#####o######...######oo###....................",
    "...................###o######.......###o#o#######ooooo#############o#############ooooo#######o#o###.......##########...................",
    "...................########..........#####o#o###o##oo#ooo#o#################o#ooo#oo##o###o#o#####..........########...................",
    "....................####...............####o#o#o######oooo#oooooooooooooooooooooo######o#o#o####...............####....................",
    ".....................##..................#####o###########o#o#o#o#o#o#o#o#o#o#########o#######..................##.....................",
    ".........................................######o#o#o#####o#########o#########o#####o#o#o######.........................................",
    ".........................................###o#####o#o#o#o#####################o#o#o#o#####o###.........................................",
    ".........................................###ooo######o#o#o#o#o#o#o###o#o#o#o#o#o#o######ooo###.........................................",
    "..........................................##ooo#o#########o###o###o###o###o###########o#ooo##..........................................",
    "..........................................###ooo###..##############o##############..###o#oo##..........................................",
    "..........................................##ooo###.......#####################.......###ooo##..........................................",
    "..........................................##oo###.............##ooo#ooo##.............###oo##..........................................",
    "..........................................##o###..............##o#ooo####..............###o##..........................................",
    "...........................................####...............###ooo#o###...............####...........................................",
    "............................................#..................###ooo####.................#............................................",
    "...............................................................##oooo###...............................................................",
    "...............................................................###ooo###...............................................................",
    "................................................................##oo###................................................................",
    "................................................................##oo###................................................................",
    "................................................................###o###................................................................",
    ".................................................................#####.................................................................",
    ".................................................................#####.................................................................",
    "..................................................................###..................................................................",
    "...................................................................#..................................................................."
  ] };

  const moon = { x: 21, y: 21, rows: [
    ".......................................#.......................................",
    "...............................#################...............................",
    "...........................########o###o############...........................",
    ".........................#############################.........................",
    "......................###o###o###o###o###o###o###o#######......................",
    "....................#######################################....................",
    "...................####o###o#################o#o#o#o#o#o####...................",
    ".................#############################################.................",
    "................#####o###############################o###o#####................",
    "...............#################################################...............",
    ".............######o###################################o#o#o#o####.............",
    "............#######################################################............",
    "...........##o###########################################o###o######...........",
    "..........###########################################################..........",
    "..........#o#################################################o#o#o###..........",
    ".........#############################################################.........",
    "........#########################################################o#####........",
    ".......#################################################################.......",
    ".......####o#####################################################o#o#o##.......",
    "......###################################################################......",
    ".....####o###########################################################o####.....",
    ".....#####################################################################.....",
    "....###o###########################################################o#o#o###....",
    "....#######################################################################....",
    "....#################################################################o#####....",
    "...#########################################################################...",
    "...####o#############################################################o#o#o##...",
    "..###########################################################################..",
    "..###o###################################################################o###..",
    "..###########################################################################..",
    "..#o###################################################################o#o###..",
    ".#############################################################################.",
    ".####o###################################################################o####.",
    ".#############################################################################.",
    ".########################################################################o#o##.",
    ".#############################################################################.",
    ".########################################################################o####.",
    ".#############################################################################.",
    ".########################################################################o#o##.",
    "###############################################################################",
    ".########################################################################o####.",
    ".#############################################################################.",
    ".########################################################################o#o##.",
    ".#############################################################################.",
    ".########################################################################o####.",
    ".#############################################################################.",
    ".########################################################################o#o##.",
    ".#############################################################################.",
    "..#######################################################################o###..",
    "..###########################################################################..",
    "..#######################################################################o###..",
    "..###########################################################################..",
    "...######################################################################o##...",
    "...#########################################################################...",
    "....#######################################################################....",
    "....#######################################################################....",
    "....#######################################################################....",
    ".....#####################################################################.....",
    ".....#####################################################################.....",
    "......###################################################################......",
    ".......##############################################################o##.......",
    ".......#################################################################.......",
    "........###############################################################........",
    ".........#############################################################.........",
    "..........###########################################################..........",
    "..........###########################################################..........",
    "...........#########################################################...........",
    "............#######################################################............",
    ".............#####################################################.............",
    "...............#################################################...............",
    "................###############################################................",
    ".................#############################################.................",
    "...................#########################################...................",
    "....................#######################################....................",
    "......................###################################......................",
    ".........................#############################.........................",
    "...........................#########################...........................",
    "...............................#################...............................",
    ".......................................#......................................."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame+32)%64, dx=Math.round((k-32)*3.32);
    paint(sun);
    paint(moon,0,0,(x,y,c)=>{
      const u=x+dx-60;
      if(u*u+(y-60)**2<=51**2)dot(x+dx,y,c);
    });
    if(Math.abs(dx)<18){
      const r=18-Math.abs(dx);
      glint(93,29,r);
      if(r>9){
        for(let j=-Math.floor(r*.63);j<=r*.63;j++){
          dot(93+j,29+j,'o');
          dot(93-j,29+j,'o');
        }
      }
    }
    return canvas;
  };
})();
return eclipse_mono;
},
function(){
const hourcandle_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stand = { x: -1, y: 27, rows: [
    "................................................###.....................................................................",
    "....................................###########################.........................................................",
    "...............................####################################.....................................................",
    "............................##########################################..................................................",
    ".........................###############oooo#####oooooooooo#############................................................",
    "........................##########ooo#ooo#oo######ooo#ooo#ooo#ooo#########..............................................",
    "......................########oooooooooooooo#####ooooooooooooooooooo#######.............................................",
    ".....................######ooooooooooooooooo#####oooooooooooooooooooooo#####............................................",
    "....................#####ooooooooooooooooooo######ooooooooooooooooooooooo####...........................................",
    "...................####oo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#####..........................................",
    "..................####oooooo#oooooooooooooooo#####oooooooooooooooo#o#o#ooo####..........................................",
    ".................####oooooo#o#o#ooooooooooooo#####ooooooooooo#o#o#o#o#oooo####..........................................",
    ".................###oooooooo#ooo#ooo#oooooooo#####oooooo#ooo#ooo#ooo#ooooo####..........................................",
    "................####o#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#ooo#####..........................................",
    "................####oooooooooooo#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooooooooooo####..........................................",
    "................####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooooooooooooo####..........................................",
    "................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........................................",
    "................###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...........................................",
    "...............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........................................",
    "...............####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........................................",
    "...............####oooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........................................",
    "...............####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######ooo#ooo#ooo###............................................",
    "................####ooooooooooooooooooo####ooooooooooo##########oooooooo####............................................",
    ".................####ooooooooooooooooo######oooooooooo####o########ooo######............................................",
    "..................######oooooooooooooo#######ooooooo###ooooooo##############............................................",
    "...................#######ooo#ooo#ooo###ooo#####o#####ooooooooooo#######o###............................................",
    "...................#######ooooooooooo###oooo#########ooooooooooooo#ooo#oo###............................................",
    "...................###o###ooooooooooo###oooooo######ooooooooooooo#o#o#o#o###............................................",
    "...................###oo##ooooooooooo###ooooooooooooooooooooooooooooooooo###............................................",
    "...................###o####oo#ooo#ooo###ooooooooooooooooooooooooo#o#o#o#o###............................................",
    "...................###oo###oooooooooo##ooooooooooooooooooooooooooo#ooo#oo###.................#..........................",
    "...................###o####oooooooooo##oooooooooooooooooooooooooo#o#o#o#o###..........###############...................",
    "...................###oo###oooooooooo##oooooooooooooooooooooooooooooooooo###........###################.................",
    "...................###o#o##oo#ooo#oo###oooooooooooooooooooooooooo#o#o#o#o###......#######################...............",
    "...................###ooo###oooooooo###ooooooooooooooooooooooooooo#ooo#oo###....#######ooooooooooooo#######.............",
    "...................###o#o###oooooooo##ooooooooooooooooooooooooooo#o#o#o#o###..######ooooooooooooooooooo######...........",
    "...................###oooo###oooooo###ooooooooooooooooooooooooooooooooooo###.#####ooooooooooooooooooooooo#####..........",
    "...................###o#o#o###ooo####oooooooooooooooooooooooooooo#o#o#o#o#########ooooooo#ooo#ooooooooooo######.........",
    "...................###oooooo########oooooooooooooooooooooooooooooo#ooo#oo######ooooooooooooooooooooooooooooo####........",
    "...................###o#ooooo######oooooooooooooooooooooooooooooo#o#o#o#o#####o#ooooooo#ooo#ooo#ooo#oooooooo#####.......",
    "...................###ooooooooo##oooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooo####......",
    "...................###o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#oooo#####.....",
    "...................###oooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##ooooooooooooo###########ooooooo#ooo#o###.....",
    "...................###o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###ooooooo#oo###############oo###o###o#####....",
    "...................###ooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo#################oo#o#o#o#o####....",
    "...................###o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o##oooooo#o######.........######o###o###o####...",
    "...................###oooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##ooooooo#####.............#####o#o#o#o#o###...",
    "...................###o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o##oooo#oo###.................####o###o###o###..",
    "...................###ooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###...................####o#o#o#o####..",
    "...................###o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o##oo#oo####...................#####o###o######.",
    "...................###oooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##ooooo###.....................###o#o#o#o#o###.",
    "...................###o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###ooo####.....................######o###o####.",
    "...................###ooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo###.......................####o#o#o#o###.",
    "...................###o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o##oo#o###.......................###o###o######.",
    "...................###oooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##oooo###.......................####o#o#o#o###.",
    "...................###o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###ooo###.......................#####o###o####.",
    "...................###ooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo###.......................####o#o#o#o####",
    "...................###o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o##oo#o###.......................###o###o######.",
    "...................###oooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##oooo###.......................####o#o#o#o###.",
    "..................####o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o##########......................#####o###o####.",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#############...................####o#o#o#o###.",
    "............################################################################o#o##########...............####o###o######.",
    "..........#######oo########################################################ooooooooo#######.............###o#o#o#o#o###.",
    "........######o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#o#o######..........#######o###o####.",
    ".......#####oooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####oooooooooo#####.........####o#o#o#o####..",
    ".....#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o#o#o#o#####......######o###o#####..",
    "....####oooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####oooooooo####...#####o#o#o#o#o###...",
    "...#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####o#o#o#############o###o######...",
    "..####oooooo###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o###oooooo########o#o#o#o#o####....",
    "..####o#o#o#######o###o#o#####################################o#o#o#o#o#o###o###o###o#####o#o#o#########o###o#######....",
    "..###oooooo##o#o###########################################################o###o#o#o#o#o##oooooo###o#o#o#o#o#o#o###.....",
    ".###o#o#o#####o#####o#####################################################o###o###o###o#####o#o#o#####o###o###o####.....",
    "..###oooooo##o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o##oooooo###o#o#o#o#o#o####......",
    ".#####o#o#o#####o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o#####o#o#o#####o###o###o####.......",
    ".#####oooooo###o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o###oooooo####o#o#o#o#o####........",
    ".#######o#o#o#####o###o###o###########################################o###o###o###o#####o#o#o#########o########.........",
    "###o####oooooooo#####o#o#o#o#o#o###############################o#o#o#o#o#o#o#o#o#####oooooooo####o###o#o######..........",
    ".###o#####o#o#o#o###########o###o###o###o###o###o###o###o###o###o###o###o###########o#o#o#o#####o###o########...........",
    ".####o#o####oooooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########oooooooooo####o#o###o#######.............",
    ".#####o#######o#o#o#o#o#o#########################o#########################o#o#o#o#o#o#######o##########...............",
    "..###o#o#o#o#####oooooooooooooooo###################################oooooooooooooooo#####o#o#o#o#######.................",
    "...#####o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o########...................",
    "....###o#o#o#o#o#o########ooooooooooooooooooooooooooooooooooooooooooooooooo########o#o#o#o#o#o###.......................",
    ".....#####o###o###o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############oo###o###o#####........................",
    "......#####o#o#o#o#ooo#o#o########################o########################o#ooooooo#o#o#o#####.........................",
    ".......#########o#ooooooo###o###o###################################o###o##oooooooo#o#########..........................",
    ".........######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o######............................",
    "...........##########ooooooooooo##o###o###o###o###o###o###o###o###ooooooooooooo###########..............................",
    ".............##########ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o##########................................",
    "................###########oooooooooooooooooooooooooooooooooooooooooooo#o############...................................",
    "...................#############ooooooooooooooooooooooooooooooooooo###############......................................",
    ".......................###############ooooooooooooooooooooooo#################..........................................",
    "...........................###############################################..............................................",
    "..................................#################################.....................................................",
    "..................................................#....................................................................."
  ] };

  const fire = { x: 24, y: -6, rows: [
    "...................#.........................",
    "..................###........................",
    ".................#####.......................",
    "................#######......................",
    "................#######......................",
    "...............#########.....................",
    "...............####o####.....................",
    "...............###o#o####....................",
    "..............#######o####...................",
    "..............####o#o#o#####.................",
    "..............#####o###o#####................",
    ".............#####o#o#o#o######..............",
    ".............####o###o###o#######............",
    "............####o#o#o#o#o#o#######...........",
    "............###o###o###o###o#######..........",
    "...........#####o#o#o#o#o#o#o#o######........",
    "..........#######o###o###o###o########.......",
    "..........####o#o#o#o#o#o#o#o#o#o######......",
    ".........######o###o###o###o###o###o####.....",
    "........####o#o#o#o#ooooo#o#o#o#o#o#o####....",
    ".......######o###o###o#ooo###o###o###o####...",
    ".......###o#o#o#o#o#ooooooo#o#o#o#o#o#o###...",
    "......#####o###o###o#o#o#o#o###o###o#######..",
    ".....###o#o#o#o#o#ooooooooooo#o#o#o#o#o#####.",
    "....#####o###o###o#ooo#ooo#ooo###o###o######.",
    "...#####o#o#o#o#ooooooooooooooo#o#o#o#o#o###.",
    "..#####o###o###o#o#o#o#o#o#o#o#o###o###o#####",
    "..####o#o#o#o#o#ooooooooooooooo#o#o#o#o#o####",
    ".####o###o###o#ooo#ooo#ooo#ooo#o#o###o#######",
    ".###o#o#o#o#o#ooooooooooooooooooo#o#o#o#o####",
    ".######o###o###o#o#o#ooo#o#o#o#o###o###o#####",
    ".###o#o#o#o#o#ooooooooooooooooooo#o#o#o#o####",
    "#####o###o###o#ooo#ooooooo#ooo#ooo###o###o###",
    "####o#o#o#o#ooooooooooooooooooooo#o#o#o#o####",
    ".######o###o#o#o#o#ooooooo#o#o#o###o###o#####",
    ".###o#o#o#o#oooooooo#oooooooooooo#o#o#o#o###.",
    ".####o###o###o#oooo###oooooooo#ooo###o######.",
    ".#####o#o#o#o#oooo#####oooooooooo#o#o#o####..",
    "..#####o###o###o#o#####ooooooo#o###o#######..",
    "..####o#o#o#o#ooooo#####ooooooo#o#o#o#####...",
    "...######o###o#oooo#####oooooo###o#######....",
    "....####o#o#o#o#ooo#####ooooo#o#o#o#####.....",
    ".....######o###o#o#######o#o###o#######......",
    "......######o#o#o#o#######o#o#o#######.......",
    "........#########o#######o###########........",
    ".........##########################..........",
    "...........#######################...........",
    ".............##################..............",
    "..................########..................."
  ] };

  const wax = { x: 54, y: 40, rows: [
    ".......#.......",
    "....#######....",
    "...####o####...",
    "...##ooooo##...",
    "..##oo#ooo###..",
    ".###ooooooo###.",
    ".##ooooo#ooo##.",
    ".##ooooooooo##.",
    ".##ooo#ooo#o##.",
    ".##ooooooooo##.",
    "##oooooo#ooo###",
    ".##ooooooooo##.",
    ".##ooo#ooo#o##.",
    ".##ooooooooo##.",
    ".##ooooo#ooo##.",
    ".###ooooooo###.",
    "..##oo#ooo###..",
    "...##ooooo##...",
    "...####o####...",
    "....#######....",
    ".......#......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 23, 1, 1);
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
    const t=frame%48;
    paint(stand);
    const flow=Math.sin(t*Math.PI/6)+Math.sin(t*Math.PI/12);
    paint(fire,0,0,(x,y,col)=>dot(x+Math.round(flow*(35-y)/11),y,col));
    const drop=Math.round(29*(t/48)**2);
    paint(wax,0,drop);
    for(let y=40;y<49+drop;y++){
      for(let i=-5;i<=5;i++)dot(61+i,y,Math.abs(i)===5||i===3&&y%2?'#':'o');
    }
    return canvas;
  };
})();
return hourcandle_mono;
},
function(){
const resetwheel_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bezel = { x: -1, y: 0, rows: [
    ".............................................................#.............................................................",
    "...................................................#####################...................................................",
    "..............................................###############################..............................................",
    "...........................................##################o##################...........................................",
    "........................................############o###o###o###o###o##############........................................",
    "......................................#########o#o#o#o#o#o#######o#o#o#o#o#o#########......................................",
    "...................................#########o#o#o#o##########o##########o#o#o#o#########...................................",
    ".................................########o#o#o##############ooo##############o#o#o########.................................",
    "................................########o###########o#o#o##ooo#o##o#o#o#########o###o######................................",
    "..............................#######o#########ooo#ooo#ooo##o####o#ooo#ooo#o#########o#######..............................",
    "............................######o#o####o####o#o#o#o#o#o####o####o#o#o#o#o#o####o####o#o######............................",
    "...........................######o#o####ooo##oooooooooooooo#####oooooooooooooo##ooo####o#o######...........................",
    ".........................#######o######ooo#o##o#o#o#####################o#o#o##ooo#o########o#####.........................",
    "........................#####o#o#####o##o####o##############################oo##o####o#####o#o#####........................",
    ".......................#####o#o#####o####o#######################################o####o#####o#o#####.......................",
    "......................#####o#o###oooooo#############################################oooooo###o#o#####......................",
    ".....................###########o#o#o#o#############################################o#o#o#o#####o#####.....................",
    "....................#####o#####ooo#ooo###############################################o#ooo#oo####o#####....................",
    "...................#####o#####o#o#o#####################################################o#o#o#####o#####...................",
    "..................###o#o####oooooo#######################################################oooooo####o#o###..................",
    ".................###o#####o#o#o#o#########################################################o#o#o#o###o#####.................",
    "................###o#o#####ooo##############################################################oo#o#####o#o###................",
    "...............#####o###o###o#################################################################o###o###o#####...............",
    "..............#####o###ooo##o#################################################################o##ooo###o#####..............",
    ".............#########ooo#o#####################################################################ooo#o###o#####.............",
    "............#####o#####o#########################################################################o#######o#####............",
    "............####o###o###o#########################################################################o###o###o####............",
    "...........####o####oo###############################################################################oo####o####...........",
    "..........##########o#o#############################################################################o#o#####o####..........",
    "..........###o#o###ooo##############################################################################oo#oo##o#o###..........",
    ".........###o#o###o#o#################################################################################o#o###o#o###.........",
    ".........####o###oooo#################################################################################oooo###o####.........",
    "........####o###o#o#o#################################################################################o#o#o########........",
    ".......####o###ooo#o###################################################################################ooo#o###o####.......",
    ".......###o#####o#o#####################################################################################o#o#####o###.......",
    "......#####o##ooooo#####################################################################################ooooo##o#####......",
    "......########o#o#########################################################################################o#o###o####......",
    "......###o###o#ooo#######################################################################################o#ooo###o###......",
    ".....###o#######o#########################################################################################o#######o###.....",
    ".....#######o###o#########################################################################################o###o#######.....",
    "....####o##ooo###############################################################################################ooo#######....",
    "....###o##ooo#o#############################################################################################ooo#o##o###....",
    "....####o##o#################################################################################################o####o####....",
    "...####o####o#################################################################################################o####o####...",
    "...#################################################################################################################o###...",
    "...####o###o#o###############################################################################################o#oo##o####...",
    "..####o###o#o#################################################################################################o#o###o####..",
    "..###o###oooo#################################################################################################oooo###o###..",
    "..########o#o#################################################################################################o#o###o####..",
    "..###o###o#oo##################################################################################################ooo###o###..",
    "..####o###o#o#################################################################################################o#o###o####..",
    ".####o##ooooo#################################################################################################ooooo##o####.",
    ".###o###o#o#####################################################################################################o#o#######.",
    ".####o##oo#o###################################################################################################ooo###o####.",
    ".###o###o#o#####################################################################################################o#o###o###.",
    ".####o##oooo###################################################################################################oooo##o####.",
    ".###o###o#o#####################################################################################################o#o#######.",
    ".####o###o#o###################################################################################################ooo###o####.",
    ".###o#################################################################################################################o###.",
    ".#######o#########################################################################################################o#######.",
    ".###o##ooo#######################################################################################################ooo######.",
    "###o##ooo#o#####################################################################################################ooo#o##o###",
    ".###o##o#########################################################################################################o####o###.",
    ".#######o#########################################################################################################o#######.",
    ".###o#####################################################################################################################.",
    ".####o###o#o###################################################################################################ooo###o####.",
    ".###o###o#o#####################################################################################################o#o###o###.",
    ".####o##oooo###################################################################################################oooo##o####.",
    ".###o###o#o#####################################################################################################o#o#######.",
    ".####o##oo#o###################################################################################################ooo###o####.",
    ".###o###o#o#####################################################################################################o#o###o###.",
    ".####o##ooooo#################################################################################################ooooo##o####.",
    "..########o#o#################################################################################################o#o###o####..",
    "..###o###o#oo##################################################################################################ooo###o###..",
    "..####o###o#o#################################################################################################o#o###o####..",
    "..###o###oooo#################################################################################################oooo###o###..",
    "..########o#o#################################################################################################o#o###o####..",
    "...####o###o#o###############################################################################################o#oo##o####...",
    "...###o#############################################################################################################o###...",
    "...####o####o#################################################################################################o####o####...",
    "....####o##ooo###############################################################################################ooo#######....",
    "....###o##ooo#o#############################################################################################ooo#o##o###....",
    "....####o##o#################################################################################################o####o####....",
    ".....#######o###o#########################################################################################o###o#######.....",
    ".....###o#######o#########################################################################################o###########.....",
    "......###o###o#ooo#######################################################################################o#ooo###o###......",
    "......####o###o#o#########################################################################################o#o###o####......",
    "......#####o##ooooo#####################################################################################ooooo##o#####......",
    ".......#########o#o#####################################################################################o#o#####o###.......",
    ".......####o###ooo#o###################################################################################ooo#o###o####.......",
    "........####o###o#o#o#################################################################################o#o#o###o####........",
    ".........####o###oooo#################################################################################oooo###o####.........",
    ".........###o#####o#o#################################################################################o#o###o#####.........",
    "..........###o#o###ooo##############################################################################oo#oo##o#o###..........",
    "..........####o#####o#o#############################################################################o#o#####o####..........",
    "...........####o####oo###############################################################################oo####o####...........",
    "............####o###o###o#########################################################################o###o########............",
    "............#####o#####ooo#######################################################################ooo#####o#####............",
    ".............#####o###ooo#o#####################################################################ooo#o###o#####.............",
    "..............#####o###o####o#################################################################o##o#####o#####..............",
    "...............#####o###o###o#################################################################o###o#########...............",
    "................###o#o#####ooo##############################################################oo#o#####o#o###................",
    ".................###o#o###o#o#o#o#########################################################o#o#o#o###o#o###.................",
    "..................###o#o####oooooo#######################################################oooooo####o#o###..................",
    "...................#####o#####o#o#o#####################################################o#o#o###########...................",
    "....................#####o#####ooo#ooo###############################################o#ooo#oo####o#####....................",
    ".....................#####o#####o#o#o#o#############################################o#o#o#o#####o#####.....................",
    "......................#####o#o###oooooo#############################################oooooo###o#o#####......................",
    ".......................#####o#######o####o#######################################o####o#####o#######.......................",
    "........................#####o#o#####o##ooo##o##############################oo##ooo##o#####o#o#####........................",
    ".........................#####o#o######ooo#o##o#o#o#####################o#o#o##ooo#o######o#o#####.........................",
    "...........................######o#o####o####oooooooooooooo#####oooooooooooooo##o######o#o######...........................",
    "............................########o####o####o#o#o#o#o#o####o####o#o#o#o#o#o####o######o######............................",
    "..............................#######o#########ooo#ooo#ooo##ooo##o#ooo#ooo#o#########o#######..............................",
    "................................######o#o#o#########o#o#o##ooo#o##o#o#o#########o#o#o######................................",
    ".................................########o#o#o##############o################o#o#o########.................................",
    "...................................#########o###o############o##########o###o###########...................................",
    "......................................#########o#o#o#o#o#o#######o#o#o#o#o#o#########......................................",
    "........................................############o#o#o#o#o#o#o#o#o#o############........................................",
    "...........................................##################o##################...........................................",
    "..............................................###############################..............................................",
    "...................................................#####################...................................................",
    ".............................................................#............................................................."
  ] };

  const hub = { x: 42, y: 43, rows: [
    "..................#..................",
    ".............###########.............",
    "..........#################..........",
    ".........###################.........",
    "........#####ooooooooooo#####........",
    "......#####o#o#o#o#o#o#o#o#####......",
    ".....####ooooo#########ooooo####.....",
    ".....####o#o#############o#o####.....",
    "....###ooo####o#o#o#o#o####ooo###....",
    "...####o#####################o####...",
    "..####oo####o###o###o###o####oo####..",
    "..###o#o######o##############o#o###..",
    "..###oo###o#ooooo#o#o#o#o#o###oo###..",
    ".####o#####ooooooo#############o####.",
    ".###oo##o#ooooooooo#o###o###o##oo###.",
    ".####o#####ooooooo#############o####.",
    ".###oo##o#o#ooooo#o#o#o#o#o#o##oo###.",
    ".####o########o################o####.",
    "###oo###o###o###o###o###o###o###oo###",
    ".####o#########################o####.",
    ".###oo##o#o#o#o#o#o#o#o#ooo#o##oo###.",
    ".####o#################o#o#####o####.",
    ".###oo##o###o###o###o#oooo##o##oo###.",
    ".####o###############o#o#######o####.",
    "..###oo###o#o#o#o#ooooo#o#o###oo###..",
    "..###o#o###########o#o#######o#o###..",
    "..####oo####o###o##oo###o####oo####..",
    "...####o#####################o####...",
    "....###ooo####o#o#o#o#o####ooo###....",
    ".....####o#o#############o#o####.....",
    ".....####ooooo#########ooooo####.....",
    "......#####o#o#o#o#o#o#o#o#####......",
    "........#####ooooooooooo#####........",
    ".........###################.........",
    "..........#################..........",
    ".............###########.............",
    "..................#.................."
  ] };

  const pointer = { x: 39, y: -5, rows: [
    "...#####################################...",
    "..#######################################..",
    ".#########################################.",
    "###########################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####ooo#########################ooo#####.",
    "..####oooo#o###o###########o###o#oooo####..",
    "..#####ooo###########o###########ooo#####..",
    "..#####ooo#o#o#o##ooooooo##o#o#o#ooo#####..",
    "...#####ooo#######o#o#o#o#######ooo#####...",
    "....###ooooo#####oooo#oooo#####ooooo###....",
    "....#####ooo#####oo#####oo#####ooo#####....",
    ".....####ooooo##ooo#####ooo##ooooo####.....",
    ".....#####ooo#####o#####o#####ooo#####.....",
    "......####ooo####oooo#oooo####ooo####......",
    "......#####ooo###oo#ooo#oo###ooo#####......",
    ".......####ooooo##ooooooo##ooooo####.......",
    ".......#####ooo#############ooo#####.......",
    "........###ooooo###########ooooo###........",
    "........#####ooo###########ooo#####........",
    ".........####ooooo#o#o#o#ooooo####.........",
    ".........#####ooo#########ooo#####.........",
    "..........####oooo#o###o#oooo####..........",
    "...........####ooo#######ooo####...........",
    "...........####ooooo#o#ooooo####...........",
    "...........#####ooo#####ooo#####...........",
    "............####oooo###oooo####............",
    ".............####ooo###ooo####.............",
    ".............####ooooooooo####.............",
    "..............####ooo#ooo####..............",
    "..............#####ooooo#####..............",
    "...............####ooooo####...............",
    "...............####ooooo####...............",
    "................####ooo####................",
    "................#####o#####................",
    ".................#########.................",
    ".................####o####.................",
    "..................#######..................",
    "...................#####...................",
    "....................###....................",
    ".....................#....................."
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

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72, k=Math.min(1,Math.max(0,(t-4)/46));
    const turn=Math.PI*6*(1-(1-k)**2);
    const tone=[12,7,2,10,5,14,8,11];
    const grid=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    paint(bezel);
    for(let y=-46;y<=46;y++)for(let x=-46;x<=46;x++){
      const r=Math.hypot(x,y);
      if(r>46)continue;
      const sector=(Math.atan2(x,-y)-turn)*4/Math.PI+32.5;
      const index=Math.floor(sector)%8;
      const edge=Math.abs(sector-Math.round(sector))*r;
      const lit=index===0&&t>50&&t<68&&t%8<4;
      const light=lit||r<21||r>42&&r<44||grid[y&3][x&3]>=tone[index];
      dot(60+x,61+y,edge<1.4||!light?'#':'o');
    }
    paint(hub);
    rotate(pointer,60,7,t>4&&t<48 ? .12*Math.sin(turn*4):0);
    return canvas;
  };
})();
return resetwheel_mono;
},
function(){
const volume_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const speaker = { x: 0, y: -1, rows: [
    ".......................................................######...........................................................",
    "......................................................########..........................................................",
    ".....................................................##########.........................................................",
    "....................................................############........................................................",
    "...................................................#####o###o####.......................................................",
    ".................................................####o###########.......................................................",
    "................................................####o#o###o#######......................................................",
    "...............................................####o#o############......................................................",
    "..............................................####o#o###o###o#####......................................................",
    ".............................................####o#o#o###o########......................................................",
    "............................................####o#o#o#o#o#o#######......................................................",
    "...........................................####o#o#o#####o########......................................................",
    ".........................................#####o#o#o#####ooo#o#####......................................................",
    "........................................#####o#o#########o########......................................................",
    ".......................................#####o#o#########o#o#######......................................................",
    "......................................#####o#o#####o#####o########......................................................",
    ".....................................#####o#o#####o#####ooo#o#####......................................................",
    "....................................#####o#o#####o#o#####o########......................................................",
    "...................................#####o#o#####ooo#####o#o#######......................................................",
    "..................................#####o#o#####ooooo#####o########......................................................",
    "................................######o#o#####oooooo####ooo#o#####......................................................",
    "...............................######o#o#####ooooooo#####o########......................................................",
    "..............................####o#o#o#####ooooooo#####o#o#######......................................................",
    ".............................####o#o#o#####ooooooo#o#####o########......................................................",
    "............................####o#o#o#####ooooooo#o#####ooo#o#####......................................................",
    "...........................####o#o#####o#ooooooo#o#o#####o########......................................................",
    "..........................####o#o#####ooooooooo#o#o#####o#o#######......................................................",
    ".......................######o#o#####ooooooooo#o#o#o#####o########......................................................",
    "..................##########o#o#####ooooooo#o#o#o#o#####ooo#o#####......................................................",
    ".....######################o#o#####ooooooo#o#o#o#o#o#####o########......................................................",
    "...#######################o#o#####ooooooo#o#ooo#o#o#####o#o#######......................................................",
    "..#######################o#o#####ooooooo#o#o#o#o#o#o#####o########......................................................",
    ".#####o#o#o#o#o#o#o#o#o###o#####ooooooo#o#ooo#o#o#o#####ooo#o#####......................................................",
    ".##############################ooooooo#o#o#o#o#o#o#o#####o########......................................................",
    "######ooo#ooo#ooo#ooo#o#######ooooooo#o#ooo#o#o#o#o#####o#o#######......................................................",
    "#####ooooooooooooooooo#######ooooooo#o#o#o#o#o#o#o#o#####o########......................................................",
    "####ooo#ooo#ooo#ooo#ooo#o###o#ooooo#o#ooo#o#o#o#o#o#####ooo#o#####......................................................",
    "#####o#o#o#o#o#o#o#o#o#####o#o#ooo#o#o#o#o#o#o#o#o#o#####o########......................................................",
    "######ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o########......................................................",
    "####o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    "#####################o###################################o########......................................................",
    "######o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####################o###################################o########......................................................",
    "####o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    "#####################o###################################o########......................................................",
    "######o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####################o###################################o########......................................................",
    "####o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    "#####################o###################################o########......................................................",
    "######o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####################o###################################o########......................................................",
    "####o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    "#####################o###################################o########......................................................",
    "######o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####################o###################################o########......................................................",
    "####o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    "#####################o###################################o########......................................................",
    "######o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####################o###################################o########......................................................",
    "####o#o#o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    "#####################o###################################o########......................................................",
    "######o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "#####################o###################################o########......................................................",
    ".###o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    ".########################################################o########......................................................",
    "..########################o#o#####o#o#o#o#o#o#o#o#o#####o#o#######......................................................",
    "...######################################################o########......................................................",
    ".....#####################o#o#o#####o#o#o#o#o#o#o#o#####ooo#o#####......................................................",
    ".....................####################################o########......................................................",
    "........................######o#o#####o#o#o#o#o#o#o#####o#o#######......................................................",
    ".........................################################o########......................................................",
    "...........................#####o#o#o#####o#o#o#o#o#####ooo#o#####......................................................",
    "............................#############################o########......................................................",
    ".............................#####o#o#o#####o#o#o#o#####o#o#######......................................................",
    "..............................###########################o########......................................................",
    "................................####o#o#o#######o#o#####ooo#o#####......................................................",
    ".................................########################o########......................................................",
    "..................................######o#o#o#####o#####o#o#######......................................................",
    "...................................######################o########......................................................",
    ".....................................#####o#o#o#########ooo#o#####......................................................",
    "......................................###################o########......................................................",
    ".......................................#####o#o#o#######o#o#######......................................................",
    ".........................................################o########......................................................",
    "..........................................######o#o#####ooo#o#####......................................................",
    "...........................................##############o########......................................................",
    "............................................######o#o#o###o#######......................................................",
    "..............................................####################......................................................",
    "...............................................#####o###o###o#####......................................................",
    "................................................##################......................................................",
    ".................................................#########o######.......................................................",
    "...................................................#############........................................................",
    "....................................................###########.........................................................",
    "......................................................########..........................................................",
    "........................................................#####...........................................................",
    "........................................................................................................................",
    "........................................................................................................................",
    "........................................................................................................................",
    "........................................................................................................................",
    "........................................................................................................................",
    "........................................................................................................................",
    "........................................................................................................................",
    ".......###########################################################################################################......",
    ".....###############################################################################################################....",
    "....#################################################################################################################...",
    "...###################################################################################################################..",
    "..####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.",
    "..#####################################################################################################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".#######################################################################################################################",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..#####################################################################################################################.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...###################################################################################################################..",
    "....#################################################################################################################...",
    ".....###############################################################################################################....",
    ".......###########################################################################################################......"
  ] };

  const thumb = { x: 1, y: 93, rows: [
    "...............#...............",
    "..........###########..........",
    "........###############........",
    ".......#################.......",
    "......#####o#o#o#o#o#####......",
    ".....#####o#o#o#o#o#o#####.....",
    "....####oo##########oo#####....",
    "...#####o#####o#######o#####...",
    "..#####o####ooooooo####o#####..",
    "..####o###ooooooo#ooo###o####..",
    ".####o###ooooooooooooo##oo####.",
    ".###o####oooooo#ooo#oo####o###.",
    ".####o##ooooooooooooooo##o####.",
    ".###o###ooooo#ooo#ooo#o###o###.",
    ".###oo##ooooooooooooooo##o####.",
    "####o###ooo#ooo#ooo#ooo###o####",
    ".####o##ooooooooooooooo##o####.",
    ".###o###o#ooo#ooo#ooo#o###o###.",
    ".###oo##ooooooooooooooo##o####.",
    ".###o####oo#ooo#ooo#oo####o###.",
    ".####o###ooooooooooooo###o####.",
    "..####o###ooo#ooo#ooo###o####..",
    "..#####o####ooooooo####oo####..",
    "...#####o#############o#####...",
    "....#####o###########o#####....",
    ".....#####o#o#o#o#o#o#####.....",
    "......#####ooo#ooo#o#####......",
    ".......#################.......",
    "........###############........",
    "..........###########..........",
    "...............#..............."
  ] };

  const wave0 = { x: 69, y: 26, rows: [
    "......#...........",
    "...#######........",
    "..#########.......",
    ".#####+#####......",
    ".###+++++###......",
    ".###+++++####.....",
    "###+o+++++####....",
    "###+o++++++####...",
    ".###+o++++++###...",
    ".###+oo+++++###...",
    ".####+oo+++++###..",
    "..###++o+++++###..",
    "..####+o+++++###..",
    "...####+o+++++###.",
    "....###+o+++++###.",
    "....###+o+++++###.",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    ".....###+o+++++###",
    "....###+o+++++###.",
    "....###+o+++++###.",
    "...####+o+++++###.",
    "..####+o+++++###..",
    "..###++o+++++###..",
    ".####+oo+++++###..",
    ".###+oo+++++###...",
    ".###+o++++++###...",
    "###+o++++++####...",
    "###+o+++++####....",
    ".###+++++####.....",
    ".###+++++###......",
    ".#####+#####......",
    "..#########.......",
    "...#######........",
    "......#..........."
  ] };

  const wave1 = { x: 82, y: 14, rows: [
    "......#................",
    "...#######.............",
    "..#########............",
    ".#####+#####...........",
    ".###+++++####..........",
    ".###++++++####.........",
    "###+o++++++###.........",
    "###+oo+++++####........",
    ".###+oo+++++####.......",
    ".###++o++++++###.......",
    ".####++o+++++####......",
    "..####++o+++++####.....",
    "...####+o++++++###.....",
    "....####+o+++++###.....",
    ".....###+oo+++++###....",
    ".....####+o+++++####...",
    "......###+o++++++###...",
    "......####+o+++++###...",
    ".......###+oo+++++###..",
    ".......####+o+++++###..",
    "........###+o+++++###..",
    "........###+o+++++###..",
    ".........###+o+++++###.",
    ".........###+o+++++###.",
    ".........###+o+++++###.",
    ".........###+o+++++###.",
    ".........###+oo+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    "..........###+o+++++###",
    ".........###+oo+++++###",
    ".........###+o+++++###.",
    ".........###+o+++++###.",
    ".........###+o+++++###.",
    ".........###+o+++++###.",
    "........###+o+++++###..",
    "........###+o+++++###..",
    ".......####+o+++++###..",
    ".......###+oo+++++###..",
    "......####+o+++++###...",
    "......###+o++++++###...",
    ".....####+o+++++####...",
    ".....###+oo+++++###....",
    "....####+o+++++###.....",
    "...####+o++++++###.....",
    "..####++o+++++####.....",
    ".####++o+++++####......",
    ".###++o++++++###.......",
    ".###+oo+++++####.......",
    "###+oo+++++####........",
    "###+o++++++###.........",
    ".###++++++####.........",
    ".###+++++####..........",
    ".#####+#####...........",
    "..#########............",
    "...#######.............",
    "......#................"
  ] };

  const wave2 = { x: 95, y: 2, rows: [
    "......##....................",
    "...########.................",
    "..##########................",
    ".#####++#####...............",
    ".###++++++###...............",
    ".###++++++####..............",
    "###+oo+++++####.............",
    ".###+o++++++####............",
    ".###++o++++++####...........",
    ".####+oo++++++###...........",
    "..####+oo+++++####..........",
    "...###++oo+++++####.........",
    "...####++o++++++###.........",
    "....####++o+++++####........",
    ".....####+oo+++++###........",
    "......####+o+++++####.......",
    ".......###+oo+++++###.......",
    ".......####+o+++++####......",
    "........###++o+++++###......",
    "........####+o+++++####.....",
    ".........###+oo+++++###.....",
    "..........###+o+++++###.....",
    "..........###+oo+++++###....",
    "..........####+o+++++###....",
    "...........###+o+++++###....",
    "...........####+o+++++###...",
    "............###+o+++++###...",
    "............###+o+++++###...",
    ".............###+o+++++###..",
    ".............###+o+++++###..",
    ".............###+o+++++###..",
    ".............###+oo+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "...............###+o+++++###",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    "..............###+o+++++###.",
    ".............###+oo+++++###.",
    ".............###+o+++++###..",
    ".............###+o+++++###..",
    ".............###+o+++++###..",
    "............###+o+++++###...",
    "............###+o+++++###...",
    "...........####+o+++++###...",
    "...........###+o+++++###....",
    "..........####+o+++++###....",
    "..........###+oo+++++###....",
    "..........###+o+++++###.....",
    ".........###+oo+++++###.....",
    "........####+o+++++####.....",
    "........###++o+++++###......",
    ".......####+o+++++####......",
    ".......###+oo+++++###.......",
    "......####+o+++++####.......",
    ".....####+oo+++++###........",
    "....####++o+++++####........",
    "...####++o++++++###.........",
    "...###++oo+++++####.........",
    "..####+oo+++++####..........",
    ".####+oo++++++###...........",
    ".###++o++++++####...........",
    ".###+o++++++####............",
    "###+oo+++++####.............",
    ".###++++++####..............",
    ".###++++++###...............",
    ".#####++#####...............",
    "..##########................",
    "...########.................",
    "......##...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 17, 1, 1);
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
    const level=Math.round(45+45*Math.cos(frame%48*Math.PI/24));
    paint(speaker);
    for(let i=0;i<level;i++)for(let y=106;y<=110;y++)dot(16+i,y,'o');
    paint(thumb,level);
    [wave0,wave1,wave2].forEach((part,i)=>{
      const on=level>7+29*i;
      paint(part,0,0,(x,y,c)=>{
        if(c==='+')c=on?'o':'#';
        dot(x,y,c);
      });
    });
    return canvas;
  };
})();
return volume_mono;
}
]);
