window.pixelBatch("151-mono",[
function(){
const beekeeper_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const keeper = { x: -2, y: -1, rows: [
    ".............................................###................................................",
    "...................................#######################......................................",
    "..............................#################################.................................",
    "...........................#######################################..............................",
    ".........................#####################o#####################............................",
    ".......................##############o#o#o#o#o#o#o#o#o#o##############..........................",
    ".....................###########ooo#oooooooooooooooooooooooooo##########........................",
    "...................##########o#o#ooooooooooooooooooo#ooo#ooo#ooo##########......................",
    "..................########ooooooooooooooooooooooooooooooooooooooooo########.....................",
    ".................########o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....................",
    "................######o#ooooooooooo#ooooooooooooooooooooooooooooooooooo######...................",
    "...............######o#o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######..................",
    "..............#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.................",
    ".............######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "............#####oo##oooo###ooo##oo#o##oooo##oooo##oooo##oooo##oooo##oo#o########...............",
    "............#####o###ooo###o#o###o#o##oo#oo##ooo##oo#oo##ooo##oo#oo##o#o###o#####...............",
    "...........#####oo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#oooo###o#o#####..............",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".........#######ooo#ooo##############################################oo#o#o#o#######............",
    "......#########o######oooooooooooooooooooooooooooooooooooooooooooooo#########o#########.........",
    "...#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo############......",
    "..######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.....",
    ".######oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o#######....",
    "#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####...",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######....",
    "..###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    "...###################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##################......",
    "......######oo#########################################################################.........",
    ".......#####oo######ooo##############################################oo#o###o#########..........",
    ".......####o#o#######o#o#o#o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o###o#o########..........",
    "......####oooo########ooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo########.........",
    "......#####o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#oooo########.........",
    ".....#####o#oo############o#ooo#ooo#ooooooooooooooooooooooooooooooo####oo#o#ooo#########........",
    ".....######o#o#########o#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooo#ooo########........",
    ".....####ooooo##########o######ooooooooooooooooooooooooooooooo#####oooo#ooooo#o####o####........",
    ".....####o#o#o#######################o#o#o#o#o#o#o#o#o#o#########oooo#####oooo#o###o####........",
    ".....####oo#oo##########o#o#o#o###############o###############oooooo###ooo#oo#o####o####........",
    ".....####o#o#o#########o###o###o###o#####################ooooooooooo###ooo#o#ooo###o####........",
    ".....####ooooo##########o#o#o#o#o#o#ooooooooo####ooo##oooooooooooooo###ooo#ooooo###o####........",
    "....#####o#o#o######################ooooooooo####ooo##ooooooooooooo#########oooo###o#####.......",
    "....####ooo#oo##########o#o#o#o#o#o#oooooooo###########ooooooooooooo#######ooooo###oo####.......",
    "....#####o#o#o#########o###o###o###o#oooooooo#########oooooooooooooo#######o#ooo###o#####.......",
    ".....####ooooo##########o#o#o#o#o#o#o#ooooooo#########oooooooooooooo#######oo#o####o####........",
    ".....####o#o#o######################oo#oooooo#########ooooooooooooooo#####oooo#o###o####........",
    ".....####oo#oo##########o#o#o#o#o#o#o#oooooooo#ooo###oooooooooooooooooo#ooooo#o####o####........",
    ".....####o#o#o#############o###o###o#oooooooooo#####oooooooooooooooooooooooo#oo####o####........",
    ".....####ooooo##########o#o#o#o#o#o#ooooooooooooo#oooooooooooooo#oooooooooooooo###oo####........",
    ".....######o#o######################oooooo#ooooooo#ooooo###oooo####ooooooo#oooo#########........",
    ".....#####ooooo###########o#o#o#o#o#ooooo#o#ooooo#o#ooo#####o#####o#ooooo#o#oo####o#####........",
    "......####oo#o#o###########o###o###o#ooo#ooo#ooo#ooo#ooo#########ooo#ooo#ooo#o###oo####.........",
    "......#####ooooooo########o#o#o#o#o#o#o#ooooo#o#ooooo#o#o#######ooooo#o#ooooo####o#####.........",
    ".......####ooo#o#o##################oo#ooooooo#ooooooo#oooo####ooooooo#ooooo####oo####..........",
    ".......#####ooooooo#########o#o#o#o#o#o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#ooo#####o#####..........",
    ".......######ooo#o#o###########o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o######..........",
    "........#####oooooooo#############o#ooooo#o#ooooo#o#ooooo#o#ooooo#o#oo########oo#####...........",
    ".........######ooo#o#o######################################################oo######............",
    ".........#####ooooooooo###################################################ooooo#####............",
    "..........#####o#ooo#oo####################################################o#o#####.............",
    "...........#####oooooooo####################################################o#####..............",
    "...........######o#ooo#oo##################################################o######..............",
    "............######oooooooo################################################o############.........",
    "...........########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###############.......",
    ".........#####ooo####ooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooo#####.....",
    "........#####o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o####....",
    ".......###oooooooooo####ooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo###...",
    "......###ooo#ooo#ooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#oo###..",
    "......##ooooooooooooooo#####ooooooooooooooooooooooooooooooooooooo#####oooooooooooooooooooooo##..",
    ".....####o#o#ooooooooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".....##oooooooooooooooooooo######ooooooooooooooooooooooooooo######ooooooooooooooooooooooooooo##.",
    "....###o#ooo#ooo#ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "....##ooooooooooooooooooooooooooo#############o#############oooooooooooooooooooooooooooooooooo##",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "....##oooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo##",
    "....##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##",
    "....##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "....##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "....##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##",
    "....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".....##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "......###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##..",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".........#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.....",
    "...........#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.......",
    ".............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.........",
    "..............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "..............####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####............",
    "..............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "..............#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####............",
    "..............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "..............####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####............",
    "..............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "...............####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.............",
    "...............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..............",
    "................######oooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    ".................#######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...............",
    "..................##########################################################o####...............",
    "...................####o###################################################o#####...............",
    "...................####ooooooooooooooooooooo############ooooooooooooooooooooo####...............",
    "...................####o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#####...............",
    "...................####ooooooooooooooooooooo######..####ooooooooooooooooooooo######.............",
    "..................##################################################################............",
    "..................##################################################################............",
    ".................########o###o###o###o###o###o###########o###o###o###o###o###o#######...........",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".................####o###o###o###o###o###o###o###########o###o###o###o###o###o#######...........",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".................####oooooooooooooooooooooooooo#######ooooooooooooooooooooooooooo####...........",
    ".................########o###o###o###o###o###o###########o###o###o###o###o###o#######...........",
    "..................##################################################################............",
    "..................##################################################################............",
    "...................###############################..###############################.............",
    ".....................###########################......###########################..............."
  ] };

  const comb = { x: 14, y: 65, rows: [
    "...........###########################################################################################........",
    "..........#############################################################################################.......",
    ".........###############################################################################################......",
    ".........###############################################################################################......",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".........###############################################################################################......",
    ".......#################################################################################################......",
    ".....####################o#o#o###################ooo#o###################ooo#o###########################.....",
    "....##############o#####ooooooo#################ooooooo#################ooooooo###########################....",
    "...####################o#o#o#o#################o#o#o#o#################o#o#o#o###################o#########...",
    "..######ooo#ooo#o#######o#o#o#o#####oooooo#####ooooooooo####o#o#o######ooooooooo####oooooo###oo#ooo#oo######..",
    "..#####o#####o#o#o#####o#o#o#o#o#####oooooo###oo#ooo#ooo#####ooooo####oo#ooo#ooo#####oooo########o#o#o######..",
    ".#####oooooo####ooo#####o#o#o#o####oooooooo####ooooooooo####ooo#o#o####ooooooooo###oooooo##oooooo####ooo#####.",
    ".####o#o#o#o#o#o#o#o#####o#o#o#####ooo#o#o#o#####o#o#o#####ooo#o#o#o#####o#o#o#####ooo#o###o#o#o#o#o#o#o#####.",
    ".####oo#ooo#ooo#ooo###############oooooooooo##############o#o#o#o#o###############oooooo##o#ooo#ooo#ooo#o####.",
    "#####o#o#o#o#o#o#o#o###############o#ooo#ooo###############o#o#o#o#o###############o#ooo###o#o#o#o#o#o#o######",
    "####ooo#####ooooooooo###oooooo######ooooooo#####oooooo######o#o#o#o#####o#o#o#######ooo##ooo#####ooooooooo####",
    "#####o#o#o#######o#o#####ooooo###################ooooo###################ooooo#############o#o#o#####o#o######",
    ".####oo#ooo#ooo#ooo####oooooooo################oooooooo#################ooo#o#o###########o#ooo#ooo#ooo#o####.",
    ".####o#o#o#o#o#o#o#o###ooooo#ooo#####o#o#o#####ooooo#ooo#####ooo#o#####ooo#o#o#o#####ooo###o#o#o#o#o#o#o#####.",
    ".#####ooooooooooooo###oooooooooo####ooooooo###oooooooooo####ooooooo###o#o#o#o#o#####ooooo##ooooooooooooo#####.",
    "..#####o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#####o#o#o#o#o###o#o#o#o#####o#o#o#o#o###o#o#o#####o#o#o#o#o######..",
    "..######ooo#ooo#o#######ooooooo#####o#o#o#o#####ooooooo####ooooooooo####o#o#o#o####ooooooo###oo#ooo#oo######..",
    "...################################o#o#o#o#o##############oo#ooo#ooo##############oo#ooo#oo######o#########...",
    "....##############o#################o#o#o#o################ooooooooo###############ooooooooo##############....",
    ".....####################o#o#o#######o#o#o#######o#o#o#######o#o#o#######o#o#o#######o#o#o###############.....",
    ".......###########o#####ooooooo#################ooooooo#################ooooooo###############o########.......",
    "...........############o#ooo#oo################o#o#o#o#################o#ooo#oo#####################..........",
    ".............#####o####ooooooooo####oooooo######o#o#o#o#####oooooo#####ooooooooo####o#o#o#####o#####..........",
    ".............##########o#o#o#o#o#####ooooo#####o#o#o#o#o#####ooooo#####o#o#o#o#o#####ooooo##########..........",
    ".............#####o####ooooooooo###oooooooo#####o#o#o#o####oooooooo####ooooooooo####ooo#o#o###o#####..........",
    ".............############ooo#oo####ooooo#ooo#####o#o#o#####ooooo#ooo#####ooo#oo####ooo#o#o#o########..........",
    ".............#####o###############oooooooooo##############oooooooooo##############o#o#o#o#o###o#####..........",
    ".............######################o#o#o#o#o###############o#o#o#o#o###############o#o#o#o#o########..........",
    ".............#####o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".............#######################################################################################..........",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".............#######################################################################################..........",
    ".............#######################################################################################..........",
    "..............#####################################################################################...........",
    "...............###################################################################################............"
  ] };

  const bee = { x: 92, y: 13, rows: [
    ".......#.......#...........",
    ".....#####...#####.........",
    "....#######.#######........",
    "...####o#######o####.......",
    "..####ooo#####ooo####......",
    "..###ooooo###ooooo###......",
    "..###ooooo###ooooo###......",
    ".###oooooo###oooooo###.....",
    "..###oo#################...",
    "..#######################..",
    "..#####ooo###ooo##########.",
    "..#####ooo###ooo#####o####.",
    ".######ooo###ooo####ooo###.",
    ".######ooo###oo######o#####",
    "###o###ooo###ooo##########.",
    ".######ooo###ooo##########.",
    ".######ooo###ooo##########.",
    "..#####ooo###ooo#########..",
    "..#####ooo###ooo########...",
    "...###################.....",
    ".....###############.......",
    ".......###########.........",
    "............#.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 20, 1, 1);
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
    const t=frame%56, phase=t*Math.PI/28;
    paint(keeper);
    paint(comb,0,-Math.round(13*Math.max(0,Math.sin(phase))));
    paint(bee,Math.round(8*Math.cos(phase)),Math.round(15*Math.sin(phase*2)));
    return canvas;
  };
})();
return beekeeper_mono;
},
function(){
const kraken_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const coils = { x: -3, y: 39, rows: [
    "............######...........................................................................................######............",
    "........##############...................................................................................##############........",
    ".......################.................................................................................################.......",
    "......##################...............................................................................##################......",
    ".....########o#o#o#######.............................................................................#######o#o#o########.....",
    "....######################...........................................................................######################....",
    "...######o#o#o#o#o#o#o#####.........................................................................#####o#o#o#o#o#o#o######...",
    "..######o###o###o###o#######.......................................................................#####o###o###o###o########..",
    ".######o#o#o#o#o#o#o#o#o#####.....................................................................#####o#o#o#o#o#o#o#o#o######.",
    ".###########oooooo###########.....................................................................###########oooooo###########.",
    ".####o#o#o#ooooooooo#o#o######...................................................................######o#o#ooooooooo#o#o#o####.",
    ".#######o#ooooooooooo###o#####...................................................................#######o##oooooooooo###o#####.",
    "#####o#o#ooooo#o#ooooo#o#o####...................................................................####o#o#ooooo#o#ooooo#o#o#####",
    "#########ooo######ooo#########...................................................................#########ooo######ooo#########",
    "#####o#o#ooo#o#o#o#ooo#o#o#####.................................................................#####o#o#ooo#o#o#o#ooo#o#o#####",
    "####o###ooooo###o##ooo##o######........#...............................................#........####o###ooooo###o##ooo##o######",
    "#####o#o#ooo#o#o#ooooo#o#o#####....#########.......................................#########....#####o#o#ooooo#o#o#ooo#o#o#####",
    "#########ooo######ooo#########..#############.....................................#############..#########oooo#####ooo#########",
    "#####o#o#ooooo#o#ooo#o#o#o####################...................................####################o#o#o#ooooo#ooooo#o#o#####",
    ".#######o#ooo###o#o#o###o######################.................................########################o###oo##o#ooo###o#####.",
    ".####o#o#ooooo#o#o#o#o#o#############o#o#o##########.......................##########o#o#o#############o#o#o#o#o#ooooo#o#o####.",
    ".##########oooo#########################################...#.......#...#########################################oooo##########.",
    ".######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######.",
    "..######o###ooooo#######o###o###o###o###################################################o###o###o###o###o###o##ooo##o###o####..",
    "..#####o#o#o#ooooo##o##o#o###o###o#o#############o#o#######################o#o#############o#o###o###o#o##o##ooooo#o#o#o#####..",
    "...############oo#o#ooo#####ooo#################################################################ooo#####ooo#o#oo############...",
    "....#####o#o#o#o#ooooooo##ooooooo########o#o#o#o#o#o#####o#o#####o#o#o#####o#o#o#o#o#o########ooooooo##ooooooo#o#o#o#o#####....",
    ".....#######o###o#ooo#o#oo#oo#oo########o###o###o#######o#######o###o#######o###o###o###o######oo#oo#oo#o#ooo###o###o#####.....",
    "......#####o#o#o#o##o##oooo##o#####o#o#o#o#o#o#o#o#####o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#####o##oooo##o##o#o#o#o#####......",
    ".......###############oooo######################ooo#########################ooo######################oooo###############.......",
    "........#####o#o#o#o#o#o#######o#o#o#o#o#o#oooooooo####o#o#####o#o#o#o#o####oooooooo#o#o#o#o#o#o#######o#o#o#o#o#o#####........",
    ".........#######o###o#######o###o###o###oooooooooo######o#######o#ooo###o####oooooooooo#o###o###o#######o###o###o#####.........",
    "..........#######o#o#o#####o#o#o#o#o#ooooooooooo#o###o#o#o###o#o#ooooo#o#o###o#ooooooooooo#o#o#o#o#o#####o#o#o#######..........",
    "...........########################ooooooooo######################ooo##############ooooooooo########################...........",
    "............#############o#o#o#o#ooooooo#o#o#o#o#o###o#o#o###o#o#ooooo#o#o###o#o#o#o#o#ooooooo#o#o#o#o#############............",
    ".............###########o###o##ooooooo##o###o###o#######o#######o#ooo###o#######o###o###ooooooooo###o#############.............",
    "...............########o#o###ooooooo#o#o#o#o#o#o#o###o#o#o###o#o#ooooo#o#o###o#o#o#o#o#o#o#ooooooo###o#o########...............",
    ".................#############ooo#################################ooo#########################ooo#############.................",
    "................#####o#o#ooooo#o#o#o#o#o#o#o#########o#o#o###o#o#ooooo#o#o#########o#o#o#o#o#o#o#ooooo#o#o#####................",
    "...............#####o###o#ooo#o#o###o###o###########o###oo######o#oooo##o###############o###o###o#ooo#o#o#######...............",
    "...............####o#o#o#ooooo#o#o#o#o###############o#o#oo####o#o#ooo#o#o###############o#o#o#o#ooooo#o#o#o####...............",
    "..............###########################################oo########ooo###########################################..............",
    "..............#####o#o#oooo##o#o#o#o#o#o#o###########o#o#oo####o#o#ooo#o#o###########o#o#o#o#o#o#o##oooo#o#o#####..............",
    "..............######o##oooo#o###o###o###o###########o###ooo#####o###ooo#o###########o###o###o###o###ooooo###o####..............",
    "..............#####o#o#ooo#o#o#o#o#o#o#o#o#o#######o#o#ooooo###o#o#ooooo#o#o#######o#o#o#o#o#o#o#o#o#ooo#o#o#####..............",
    ".............#########oooo############o#################ooo#########ooo#################o############oooo#########.............",
    ".............####o#o#ooooo#o#o###o#o#ooo#o#o#######o#o#ooo#o#####o#o#ooo#o#o#######o#o#ooo#o#o###o#o#ooooo#o#o####.............",
    ".............#######o#ooo###o###o###ooooo###o#######o##ooo##o###o###ooooo###o#######o##ooo##o###o###o#ooo###o#####.............",
    ".............####o#o#ooooo#o#o#o#o#o#ooo#o#o#####o#o#ooooo#o#####o#o#ooooo#o#o#####o#o#ooo#o#o#o#o#o#ooooo#o#o####.............",
    ".............#########ooo############ooo##############ooo#############ooo##############ooo############ooo#########.............",
    ".............####o#o#ooooo#o#o#o#o#ooooo#o#o#######o##oooo#o#o###o#o#oooo##o#######o#o#ooooo#o#o#o#o#ooooo#o#o####.............",
    "..............######o##oooooo###o#ooooo#o#########ooo##oo###o#######o##o##ooo#######o###ooooo###o##oooooo###o####..............",
    "..............#####o#o#ooooooooooooooo#o#o######ooooooo##o#o#######o#o##ooooooo######o#o#ooooooooooooooo#o#o#####..............",
    "..............###########oooooooooooo############oo#oo###################oo#oo############oooooooooooo###########..............",
    "..............#####o#o#o#o#ooooooooo#o#o#####o#o###o###o#o#o#######o#o#o###o###o#o#####o#o#ooooooooo#o#o#o#o#####..............",
    "...............#####o###o###o###o###########o###o#o#oo##o###########o###ooo#o###o###############o###o###o#######...............",
    "................#####o#o#o#o#o#o###########o#o#o#ooooo#o#o#####.#####o#o#ooooo#o#o#o###########o#o#o#o#o#o#####................",
    ".................################################ooo###########.###########ooo################################.................",
    "..................#######o#o#o#####o#o#o#o##o##ooooo#o#o#o####...####o#o#o#ooooo##o##o#o#o#o#####o#o#o#######..................",
    "...................#########o#######o###o#ooo#o#ooo#o###o#####...#######o###ooo#o#ooo###o###o###############...................",
    "....................#############o#o#o#o#ooooooo#o#o#o#o#####.....#####o#o#o#o#ooooooo#o#o#o#o#############....................",
    ".....................#####################o#ooo#o###########.......###########o#ooo#o#####################.....................",
    ".......................##########o#o#ooo#o##o##o#o#o#o#####.........#####o#o#o#o##o##o#ooo#o#o##########.......................",
    "...........................#####o###ooooo#oo#oo#o###o######.........########o###oo#oo##ooo##o#######...........................",
    "............................#####o#o#ooooooooo#o#o#o######...........######o#o#o#ooooooooo#o#o#####............................",
    ".............................#########ooooooo############.............############ooooooo#########.............................",
    ".............................####o#o#o#ooooo#o#o#o######...............######o#o#o#ooooo#o#o#o####.............................",
    ".............................#######o###o###o###o######.................########o###o###o###o#####.............................",
    ".............................######o#o#o#o#o#o#o######...................######o#o#o#o#o#o#o######.............................",
    "..............................#######################.....................#######################..............................",
    "...............................######o#o#o#o#o######.......................######o#o#o#o#o######...............................",
    "................................########o##########.........................########o##########................................",
    ".................................#################...........................#################.................................",
    "..................................###############.............................###############..................................",
    "...................................############.................................############...................................",
    ".......................................####.........................................####......................................."
  ] };

  const mantle = { x: 16, y: 6, rows: [
    ".................................#######################...................................",
    ".............................###############################...............................",
    "..........................#####################################............................",
    ".......................###########ooooooooooo#ooo#ooo#o###########.........................",
    ".....................##########ooo#ooo#ooo#ooo#o#o#o#o#o#o##########.......................",
    "...................########ooooooooooooooooooooooooooooooooooo########.....................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "................######ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o######..................",
    "...............#####oo#ooo#ooo#ooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o######.................",
    "..............#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#####...............",
    ".............####o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####..............",
    "............####ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#####.............",
    "...........####ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...........",
    ".........####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "........####ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#####.........",
    ".......####ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####........",
    "......#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o###.......",
    ".....####o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o####......",
    "....###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "....###oo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o###.....",
    "...####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o####.....",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o####....",
    "...####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######....",
    "..####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o####....",
    "..###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..###oooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####...",
    "..###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "..####ooo#ooooo#o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###...",
    "..###o#o#o#o#o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...",
    "..###oooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o###...",
    "..###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    "..####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###...",
    "..###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...",
    "..###oooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo##oo#ooo#o#o#o###...",
    "..###o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o##########...",
    "..####ooo#o#o#ooo#ooooooooooooooooooo#######ooooo#ooo#ooo#ooo#ooo#o###########o#o#o#####...",
    "..###o###o###o###o#ooo#ooo#ooo#ooo#o#########o#o#o#o#o#o#o#o#o#o#o#o#########o###o#######..",
    "..###oooo#o#o#ooooooooooooooooooooo###########ooooooooooooooooooooo#####ooo###o#o#o#o####..",
    "..###o#o###o###o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o######ooo##############..",
    ".#####ooo#o#o#ooo#o#o#ooo#oooooooo######ooo####oo#ooo#ooo#ooo#ooo#o#####ooo###o#o#o#o#####.",
    ".####o#o#o###o#o#o###o#o#o#o#o#o#o######ooo####o#o#o#o#o#o#o#o#o#o###############o###o####.",
    ".###ooooooooooooo#o#o#oooooooooooo######ooo####oooooooooooooooo#ooo###########o#o#o#o#o###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#########################",
    "####o#ooo#ooo#ooo#o#o#ooo#ooo#ooo##############oo#ooo#ooo#ooo#o#o#o###########o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o###########o#o#o#########o###o###o#####",
    "####oooooooooooooooooooooooooooooo#############oooo######o######ooo###ooo#####o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o###o#ooooo#o###o#o#######################",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o###########ooo###ooooo####oo###o#o#o###o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo####o#o###o###########o###o#o###o###o###o###o#####",
    "####ooo#ooooooooooooooooooooooooooooo#######oooo##oo###########oo###o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o#######################",
    "####o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#oo##oo###########oo###o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o###o###############o###o###o###o###o###o#####",
    "####ooo#ooo#ooo#oooooooooo#ooo#ooo#oooooooooooo###oo###########oo###o#o#o###o###o###o#o####",
    ".####o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o###o###########o###########################",
    ".###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o###oo###########oo###o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#####o###o###o###o###o####.",
    "..###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###oo#######oo###o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o###########################..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######o######o#o#o#o#o#o#o#o#o#o#o####..",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o###o###o###o######...",
    "....####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################################....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".......######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#######......",
    "........######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".........##########################################################################........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "............#########o###o###o###o###o###o###o###o###o###o###o###o###o###o######...........",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............",
    "...............##############################################################..............",
    ".................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########................",
    "...................##############o###o###o###o###o###o###o###o###########..................",
    "......................####################o#o#o#o#o####################....................",
    ".........................##########################################........................",
    "..............................#################################............................",
    "........................................############......................................."
  ] };

  const left = { x: 0, y: 67, rows: [
    "...........................................######..........",
    ".........................................##########........",
    ".......................................##############......",
    "......................................################.....",
    ".....................................########oo########....",
    "....................................#######o#o#o#o######...",
    "...................................#######o#o#o#o#o######..",
    "..................................#######o#ooo#o#o#o######.",
    ".................................#######ooooooooooo#o#####.",
    "..........#####..................######o#o#o#o#o#o#o#o#####",
    "........#########...............######o#ooooo#o#o#o#o######",
    ".......############............######o#ooo#o#o#o#o#o#o#####",
    "......##############...........#####ooooooo#ooo#ooo#ooo####",
    ".....################.........#####o#o#o#o#o#o#o#o#o#o#####",
    "....######o#o#o######.........####o#ooooo#o#o#o#o#o#o#o####",
    "...######o#o#o#o######.......######ooo#o#o###o###o#o#o#####",
    "...#####ooo#ooo#oo####.......####oo#ooo#o##ooooo##o#ooo####",
    "..#####o#o###o#o#o####......#####o#o#o#o##oo#ooo###o#o#####",
    "..####o#o#####o#o######....#####o#ooooo#o#ooooooo#o#o#####.",
    ".######o#####o#o#o#####....######o#ooo#o#ooooooooo#o######.",
    ".####oo#####ooo#oo####....######ooooooo#o#ooooooo#o#o####..",
    "#####o#o###o#o#o#o####...######o#o#o#o#o##oo#ooo###o#####..",
    "######o#####o#o#o#####...#####o#ooo#o#o#o##ooooo##o######..",
    "#####o#####o#o#o######..#####o#ooo#o#o#o#o###o###o######...",
    "####ooo###o#ooo######..######oooooo#ooo#ooo#o#o#ooo#####...",
    "#####o#####o#o#o#####..######o#o#o#o###o###o#o#o#o#####....",
    "####o#####o#o#o#####.#######ooooo#o##ooooo##o#o#o#####.....",
    "#####o###o#o#o#o###########o#o#o#o##ooooooo##o#o######.....",
    "####oo###oo#ooo###########o#ooooooo#ooooooo#ooo######......",
    "#####o###o#o#o#o#########o#o#o#o#o#o#ooo#ooo#o#o####.......",
    "####o#####o#o#o#o#######o#ooooo#o#o#ooooooo#o#o#####.......",
    "#####o#####o#o#o#o#o#o#o#o#ooo#o#o##ooooooo##o#####........",
    "#####oo###o#ooo#ooo#ooo#ooooooo#ooo##ooooo##o######........",
    "#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.........",
    ".#####o#####o#o#o#o#o#ooooo###o###o#o#o#o#o######..........",
    ".######o#####o#o#o#o#o#ooo##ooooo##o#o#o#o######...........",
    ".#####o#o####oo#ooo#ooo#ooo#ooooo#o#ooo#o######............",
    "..#####o#o#####o#o#o#o#o#o#o#ooo#o#o#o#o######.............",
    "..######o#o#####o#o#o#o#o#o#ooooo#o#o#o######..............",
    "...######o#o#####o###o###o##ooooo##o#o######...............",
    "....#####oo#oo##ooo#ooo#ooo###o##oo########................",
    "....#######o#o#o#o#o#ooo#o#o#o#o#o########.................",
    ".....#####o#o#o#o#o#ooo#o#o#o#o#o########..................",
    "......#######o#o#o###o###o#o#o#########....................",
    ".......######oo#ooo#o#o#ooo#o#########.....................",
    "........#######o#o#o#o#o#o##########.......................",
    ".........#########################.........................",
    "..........######################...........................",
    "............##################.............................",
    "..............##############...............................",
    "................########..................................."
  ] };

  const right = { x: 62, y: 65, rows: [
    "..........######...........................................",
    "........##########.........................................",
    "......##############.......................................",
    ".....################......................................",
    "....########o#########.....................................",
    "...######o#o#o#o#######....................................",
    "..######o#ooo#ooo#######...................................",
    ".######o#o#o#o#o#o#######..................................",
    ".#####o#o#ooooooo#o#######.................................",
    "#####o#o#o#o#ooo#o#o######..................#####..........",
    "######ooo#ooo#ooooooo######...............#########........",
    "#####o#o#o#o#o#o#o#o#o######............############.......",
    "####o#o#o#o#o#o#ooooo#o#####...........##############......",
    "#####o#o#o#o#o#o#ooo#o#o#####.........################.....",
    "####o#ooo#ooo#ooo#ooooooo####.........#####oo#ooo######....",
    "#####o#o#o#o#o#o#o#o#o#o######.......######o#o#o#o######...",
    "####o#o#o#o#o#o#o#o#ooo#o#####.......#####o#o#o#o#o#####...",
    "#####o#o#o###o###o#o#ooo#o#####......####o#o#o###o#o#####..",
    ".#####ooo##ooooo##ooooooo#o#####....######ooo#####ooo####..",
    ".######o###ooo#oo##o#o#o#o######....#####o#o#o#####o######.",
    "..####o#o#ooooooo#o#o#ooooo######....#####o#o#o#####o#####.",
    "..#####o#ooooooooo#o#o#o#ooo######...####o#o#o#o###o#o#####",
    "..#####oo#ooooooo#ooo#ooooooo#####...#####ooo#oo####o######",
    "...########ooo#oo##o#o#o#o#o#o#####..######o#o#o#####o#####",
    "...#####o##ooooo##o#o#o#ooooo#######..######o#o#o###o#o####",
    "....#####o###o###o#o#o#o#ooo#o######..#####o#o#o#####o#####",
    ".....#####ooo#ooo#o#o#ooo#oooooo######.####oo#ooo#####o####",
    ".....######o#o#o###o###o#o#o#o#o###########o#o#o#o###o#####",
    "......######o#o##ooooo##o#ooooo#o###########o#o#o#####o####",
    ".......####o#o##ooooooo##o#o#ooo#o#########o#o#o#o###o#####",
    ".......#####o#o#ooooooo#o#ooooooo#oo######ooo#ooo#####o####",
    "........#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "........######o#ooooooo#o#o#o#ooooo#o#o#o#o#o#o#o###o######",
    ".........#######ooooooo##o#o#o#o#ooo#o#o#o#o#o#o#####o#####",
    "..........#######ooooo##o#ooo#ooooooo#ooo#ooo#oo###oo#####.",
    "...........########o###o#o#o#o#o#o#o#o#o#o#o#o#####o######.",
    "............######o#o#o#o###o###o#o#o#o#o#o#o#####o#o#####.",
    ".............######o#o#o##ooooo##o#o#o#o#o#o#####o#o#####..",
    "..............######o#ooo#ooooo#o#ooo#ooo#oo####o#oo#####..",
    "...............######o#o#o#ooo#o#o#o#o#o#o#####o#o######...",
    "................########o#ooooo#o#o#o#o#o#o###o#o######....",
    ".................#########ooooo##o###o###o#o#o#o#######....",
    "..................##########o##oo#o#ooo#o#ooo#ooo#####.....",
    "....................#########o#o#o#ooo#o#o#o#o#######......",
    ".....................#########o#o#o#ooo#o#o#o#######.......",
    ".......................##########o###o###o#o#######........",
    ".........................#########################.........",
    "...........................######################..........",
    ".............................##################............",
    "...............................##############..............",
    "...................................########................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 23, 1, 1);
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
    const t=frame%40, phase=t*Math.PI/20;
    paint(coils);
    paint(mantle,0,Math.round(2*Math.sin(phase*2)));
    rotate(left,45,72,.63*Math.max(0,Math.sin(phase)));
    rotate(right,75,72,.63*Math.min(0,Math.sin(phase)));
    return canvas;
  };
})();
return kraken_mono;
},
function(){
const seal_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const seal = { x: -1, y: 38, rows: [
    ".....................................................................................................###............",
    "...................................................................#############................#############.......",
    "...............................................................######################.........#################.....",
    "............................................................########ooooooooooo#########.....###################....",
    ".........................................................#######oooooooooooooooooooo#######.#####################...",
    ".......................................................######oooooooooooooooooooooooooo#############o#############..",
    ".....................................................#####ooo#ooo#ooooooooooooooooooo#ooo#######ooooooooo#########..",
    "....................................................####oooooooooooooooooooooooooooooooooooo########o##############.",
    "...................................................###oooooooooooooooooooooooooooooooooooooo#######################.",
    ".................................................####oooooooooooooooooooooooooooooooooooooooo######################.",
    "................................................####o#ooo#ooooooooooooooooooooooooooooooooooo#####################..",
    "...............................................###oooooooooooooooooooooooooooooooooooooooooooo####################..",
    "...............................................###o#o#oooooooooooooooooooooooooooooooooooooo#####################...",
    "..............................................###ooooooooooooooooooooooooo#ooooooooooooooo##ooooo###############....",
    ".............................................###o#o#ooooooooooooooooooo#######oooooooooo##oooooooooo###oooo#####....",
    ".............................................##ooooooooooooooooooooooo#########oooooooo##ooooooooooo###ooooo#####...",
    "............................................####o#o#oooooooooooooooooo#########o#######ooooooooooooo###ooooooo####..",
    "............................................##ooooooooooooooooooooooo#####ooo###ooooo#######ooooooo####oooooooo###..",
    "...........................................###o#o#ooooooooooooooooooo#####ooo###ooooo#ooooooooooooo###ooooooooo####.",
    "...........................................##oooooooooooooooooooooooo#####ooo###oooo#oooooooooooooo###oooooooooo###.",
    "..........................................####o#o#oooooooooooooooooo#############ooo#ooo####ooooooo####oooo##ooo###.",
    "..........................................##ooooooooooooooooooooooooo###########ooo######ooooooooo###o##oo##oooo####",
    "..........................................##o#o#ooooooooooooooooooooo###############oooooooooooooo###oo####oooooo###",
    "..........................................##ooooooooooooooooooooooooo###########oooo#ooooo##ooooo####ooooooooooo####",
    ".........................................###o#o#oooooooooooooooooooooo#########ooooo#ooo######oo####oooooooooooo###.",
    ".........................................##ooooooooooooooooooooooooooo##ooo####ooooo#o###oo########ooooooooooooo###.",
    ".........................................###o#o#ooooooooooooooooo##oooo#######ooooo###oooooo######ooooooooooooo####.",
    ".........................................##ooooooooooooooooooooo#o#ooooooo#oooooo###o#oooooooo###oooooooooooooo###..",
    ".........................................###o#o#ooooooooooooooo###oooooooooooooo##oooo#ooooooooooooooooooooooo####..",
    "........................................###ooo#ooooooooooooooo#o#oooooooooooooooooooooo##ooooooooooooooooooo#####...",
    "........................................##o#o###oooooooooooooo##oooooooooooooooooooooooo##ooooooooooooooooo#####....",
    "........................................##oooo#ooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo######.....",
    "........................................##o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooo######o###########......",
    "........................................##oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooo#ooooo####........",
    "........................................##o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####..........",
    "........................................##oooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooo####...........",
    ".......................................###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#ooooooo####.............",
    ".......................................##ooooooo#o#o#ooooooooooooooooooooooooooooooooooooo#o#ooo######..............",
    ".......................................###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######................",
    ".......................................##o#o#ooooo#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#oo####...................",
    ".......................................###o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#ooooo###....................",
    ".......................................##o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo##....................",
    "......................................####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo###....................",
    "......................................##ooooooooo##ooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooo##....................",
    "......................................##o#o#o#######o#oooooooooooooooooooooooooooooooooooooooo##....................",
    "......................................##ooooo########ooooooooooooooooooooooooooooooooooooooooo###...................",
    ".....................................###o#o#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##...................",
    ".....................................##ooo####ooooooooooooooooooooooooooooooooooooooooooooooooo##...................",
    ".....................................###o#####o#o#o#o#oooo#oooooooooooooooooooooooooooooooooooo##...................",
    "....................................###o###oooooooooooooo###ooooooooooooooooooooooooooooooooooo###..................",
    "..................................####o###o#o#o#o#o#o#o#o#####ooo#ooooooooooooooooooooooo#ooo#oo##..................",
    "...##############................########oooooooooooooooooo##ooooooooooooooooooooooooooooooooooo##..................",
    "..##################............########ooo#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooo###.................",
    "..###o#o#o#o#o#o######.........####o####ooooooooooooooooooo##oooooooooooooooooooooooooooooooooooo##.................",
    "..######o###o###o########......#####o###ooo#o#o#o#o#o#o#o#####ooo#ooooooooooooooooooooooooooo#ooo##.................",
    "...##o#o#o#o#o#o#o#o#######....####o##oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooo##.................",
    "...###o#o#o#o#o#o#o#o#o#######..######ooooo#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###................",
    "...##o#o###o#o#o#o#o#o#o#o########o##oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooo##................",
    "...#####o###o###o###o###o###o#########ooooo#o#o#o#o#o#o#o##oo#ooooooooooooooooooooooooooooooo#ooo###................",
    "....###o#o#####o#o#o#o#o#o#o#ooooo##oooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooo##................",
    "....##o#o#o#o###o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooo##................",
    "....###o#o#o#o###o#o#o#o#o#o#oooo##oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooo##................",
    ".....###o###o###o###o###o###o#o#o###o#ooo#o#o#o#o#o#o#o###ooo#ooooooooooooooooooooooooooooooo#ooo###................",
    "......###o#o#o#o#o###o#o#o#o#ooo###ooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooo##................",
    ".......###o#o#o#o#o#o###o#o#o#o#####ooooo#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooo##................",
    "........###o#o#o#o#o#o###o#o#ooo##ooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooo##................",
    ".........#######o###o#######o#o###o#o#o#o#o#o#o#o#o####oo#ooo#ooooooooooooooooooooooooooooooo#ooo###................",
    "..........#######o#o#o#o###o#oo###oooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooo###................",
    "..........##########o#o#o###o#o###o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooo##.................",
    "........#####o#o#o#o#o#o#o#o#oo###oooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooo##.................",
    "......######o###o###o###o###o#o###o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooooooooooooooooooooooooooo#oo###.................",
    ".....####o#o#o#o#o#o#o#o#o#o#oo###oooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooo###..................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o##...................",
    "...####o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooo###...................",
    "..######o###o###o###o###o###o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o###....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#oooo##ooooooo#####oooooooooooooooooooooooooooooooooooooooooooo####.....................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "###o#o#o#o#o#o#o#o#o#o#o#####oooooo#########ooooooooooooooooooooooooooooooooooooooooooooo###........................",
    "########o###o###o###o###########o###########o###o###o###o###o###o###o###o###o###o###o######.........................",
    ".#########################..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    ".....#################........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................",
    "................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............................",
    "...................................#########o###o###o###o###o###o###o###o###o########...............................",
    "......................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#########.................................",
    "..........................................################o#o#o#o#o#############....................................",
    "...............................................#############################........................................",
    "........................................................############................................................"
  ] };

  const ball = { x: 80, y: -1, rows: [
    "....................###....................",
    "..............###############..............",
    "............#########o#########............",
    "..........#######o###ooooooo#####..........",
    ".........#####o#o#o#o#oooooooo####.........",
    "........###o###o###o###ooooooooo###........",
    ".......###o#o#o#o#o#o#ooooooooooo###.......",
    "......###o###o###o###o#ooooooooooo###......",
    ".....###o#o#ooo#o#o#o#ooooooooooooo###.....",
    "....###o###ooooo###o###ooooooooooooo###....",
    "...###o#o#ooooooo#o#o#o#ooooooooooooo###...",
    "...##o###ooooooooo###o##oooooooooooooo##...",
    "..###oooo#ooooooo#o#o#o#oooooooooooooo###..",
    "..##oooooooooooo###o###oooooooooooooo####..",
    ".###ooooooooooo#o#o#o#o#ooooooooooooo#o###.",
    ".##ooooooooooooo#o###o##ooooooooooo##o####.",
    ".##oooooooooooooo#o#o#ooooooooooooo#o#o###.",
    ".##ooooooooooooooo#######oooooooo##o###o##.",
    ".##oooooooooooooo####o####ooooooo#o#o#o###.",
    ".##oooooooooooooo##ooo#o##oooo###o###o####.",
    "###oooooooooooooo##ooooo##ooo#o#o#o#o#o####",
    "##oooooooooooooo###o#o#o###o###o###o###o###",
    "###oooooooooooooo##ooooo##o#o#o#o#o#o#o####",
    ".##ooooooooooo#####ooo#o#####o###o###o####.",
    ".##oooooooooo#o#o####o####o#o#o#o#o#o#o###.",
    ".##ooooooo#o###o###########o###o###o###o##.",
    ".##oooooo#o#o#o#o#ooo#ooooo#o#o#o#o#o#o###.",
    ".##ooooo#o###o###o#oooooooo##o###o###o####.",
    ".###ooo#o#o#o#o#o#ooooooooooo#o#o#o#o#o###.",
    "..##oo#o###o###o###ooooooooooooo###o#####..",
    "..###oo#o#o#o#o#o#ooooooooooooooooo#o####..",
    "...################o#o#o#o#o#o#o#o#o#o##...",
    "...#####o###o###o##oooooooooooooooooo###...",
    "....###############o#o#o#o#o#o#o#o#o###....",
    ".....#####o###o###ooooooooooooooooo###.....",
    "......###############o#o#o#o#o#o#o###......",
    ".......#####o###o###ooooooooooooo###.......",
    "........#############o#o#o#o#o#o###........",
    ".........#####o###o##ooooooooo####.........",
    "..........###########o#o#o#o#####..........",
    "............#########o#########............",
    "..............###############..............",
    "....................###...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 34, 1, 1);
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
    const t=frame%40, age=t%20;
    const bounce=Math.round(16*age*(20-age)/100);
    paint(seal);
    spin(ball,101,20,t*Math.PI/20,0,-bounce);
    return canvas;
  };
})();
return seal_mono;
},
function(){
const leatherarmor_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const vest = { x: 15, y: -1, rows: [
    "..............................................................###............................",
    "...........................###.............................#########.........................",
    "........................#########.........................###########........................",
    ".......................###########.......................#############.......................",
    "......................#############.....................###############......................",
    ".....................###############...................#################.....................",
    "....................#################..................#################.....................",
    "....................#################.................##################.....................",
    "....................########o########.................########ooo########....................",
    "..................##########o#########................########o#o########....................",
    "................##########ooooo#######...............########ooooo#########..................",
    "...............###########o#ooo#######...............#######ooo#oo###########................",
    ".............######o#o####ooooo#######...............#######ooooo####ooo######...............",
    "...........#######o#o#####o#o#o########.............########o#o#o#####o#o#######.............",
    ".........########o#o#o#####ooooo#######.............########ooooo####o#o#o#o######...........",
    ".......#######o#o#o#o#o#####ooo########............#########ooo#####o#o#o#o#o#######.........",
    ".....########ooo#ooo#oo####ooooo########...........########ooooo#####ooo#ooo#o########.......",
    "...###########o#o#o#o#o#####o#o#o#######..........########o#o#o#####o#o#o#o#o###########.....",
    "..#######o#o#o#o#o#o#o#o####ooooo########........#########ooooo####o#o#o#o#o#o#o#o########...",
    ".#############o#o#o#o#o#####ooo#o#########......#########oo#ooo#####o#o#o#o################..",
    ".####o#o#o#o#ooo#ooo#ooo#####ooooo#######################ooooo#####o#ooo#########o#o#o######.",
    ".#############o#o#o#o#o#o#####o#o#######################o#o#o#####o#o#o######################",
    "..###o#o#o#o#o#o#o#o#o#o######ooooo####################oooooo######o#o#####o###o#####o#o#o###",
    "..############o#o#o#o#o#o#####o#ooo#####################ooo#######o#o########################",
    "..###o#o#o#o#ooo#ooo#ooo#o#####oooooo#################ooooo######ooo###ooo#o#o#o#o###o#o#o###",
    "..############o#o#o#o#o#o#o#####o#o#o###############o#o#o#######o#o####oo####################",
    "..###o#o#o#o#o#o#o#o#o#o#o#######oooooooo#########ooooooo######o#o####oo###o###o#####o#o#o###",
    "..############o#o#o#o#o#o#o#######o#ooo#ooo#ooo#ooo#ooo#######o######oo######################",
    "..###o#o#o#o#ooo#ooo#ooo#ooo#######oooooooooooooooooooo######oo####ooo#o#o#o#o#o#o###o#o#o###",
    "..############o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#######o######o#########################",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o########oooooooooooooo#######o#####ooo###o###o###o#####o#o####.",
    "..############o#o#o#o#o#o#o#o#o#########ooo#ooo#oo########o#####oo##############oo##########.",
    "..#####o#o#o#ooo#ooo#ooo#ooo#ooo#########################o#####ooo#o#o#o#o#o#o#oo####o#o####.",
    "...###########o#o#o#o#ooo#ooo#o#o#o#####################o#####oo##############o#############.",
    "...####o#o#o#o#o#o#ooooooooooooooooo################oo#####o#o#o###o###o###o#oo####o#o#o####.",
    "...###########o#o#o#ooo#ooo#ooo#ooo#ooo############oooo#####o###############o###############.",
    "...####o#o#o#ooo#ooooooooooooooooooooooooooo#o###ooooooo##oo#o#o#o#o#o#o#o#o#####o#o#o#o###..",
    "...###########o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###ooooooooo#################o################..",
    "...####o#o#o#o#ooooooooo#o#o#o#ooooooooooooo###oooooooooo######o###o###ooo###o#o#o#o#o#o###..",
    "...###########o#ooo#o#o#o#o#o#o#o#o#ooo#ooo###oooooo#ooooo##############o###o##############..",
    "...####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooooo###oooooo###ooooo####o#o#o#ooo###ooo#o#o#o#o#o###..",
    "...###########ooo#o#o#o#o#o#o#o#o#o#o#o#o###oooooo#####ooooo##############ooo##############..",
    "...####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#####oooooo###o##oooooo##o###oo####ooooo#o#o#o#o#####..",
    "...###########o#o#o#o#o#o#o#o#o#o#o#o####ooooooo###o####oooooo####o#####o#o#o#############...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooo###oo#o###ooooo###oo####o#o#o#o#o#o#o#o####...",
    "....############o###o###o###o###o###o##ooooooo############ooooo#########o###o#############...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#######o###o###ooooo#####o#o#o#o#o#o#o#o#o####...",
    "....##########o#o#o#o#o#o#o#o#o#o#o###oooooo###############oooooo###o#o#o#o#o#############...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo##o#o#o#o#o#o##oooooo###o#o#o#o#o#o#o#o#o####...",
    "....############o###o###o###o###o###o###oooooo###############oooooo#####o###o############....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#####o###o#####oooooo##o#o#o#o#o#o#o#o#o###....",
    "....##########o#o#o#o#o#o#o#o#o#o#o#######ooooo############ooooooo##o#o#o#o#o############....",
    "....###o#####o#o#o#o#o#o#o#o#o#o#o#####o###ooooo###o#o####ooooooo####o#o#o#o#o#####o#o###....",
    "....############o###o###o###o###o#####oo###oooooo########ooooooo####o###o################....",
    "....#############o#o#o#o#o#o#o#o###o#o#o####oooooo######oooooo#####o#o#o#o###############....",
    "....##############o#o#o#o#o#o#o#####o########ooooo#####oooooo###o#o#o#o#o###############.....",
    ".....################o#o#o#o#o###ooo#o#o#o####ooooo###oooooo###o#o#o#o#############o####.....",
    ".....###################o########oo############ooooo#oooooo#####o#######################.....",
    ".....####o###oo################ooo#o###o###o####oooooooooo###o##############oo###o#o####.....",
    ".....#######o#o################oo###############ooooooooo###################o#o#########.....",
    ".....####o#o#oooo############ooo#o#o#o#o#o#o#oo##ooooooo##################oooo#o#o#o####.....",
    ".....#########o#o#o##########o####ooo#############oooo##################o#o#o###########.....",
    ".....####o#o#o#o#oooo######oo##o#ooooo#o###oo######oo#################oooo#o#o#o#o#o###......",
    ".....###############o#####oo######ooo#####o#####o###################o#o################......",
    ".....####o#o#o##o##o###o#ooo#o#o#o#o#o#o#oo####oooo##ooooooooooooooooooo##o##o#o#o#o###......",
    ".....##########ooo######o###############o#######o#o#o#o#o#o#o#o#o#o#o#o##ooo###########......",
    "......###o#o#o##o######o###o###o###o###o#####o#o#o#o#ooooooooooooooo#o#o##o##o#o#o#o###......",
    "......###############oo##############oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################......",
    "......###o#o#o#####ooo#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......#############oo###o###############o###o###o###o###o###o###o###o###o###o#########.......",
    "......###o#o######oo###ooo#o###o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......###########o####ooooo#####oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.......",
    "......###o###o#ooo#o#o#ooo#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####.......",
    ".....#########oo########o#####o#####o###o###o###o###o###o###o###o###o#####o###########.......",
    "....#######o#ooo###o###o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o####.......",
    "....########oo##############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########........",
    "...######o#ooo#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###........",
    "...#######################o#####o###o###o###o###o###o###o###o###o###o###o###o#########.......",
    "...########o###o###o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "..#######################################################################################....",
    "..#####o#o#o#o#o#o#o#oo###################################################################...",
    "..##################o#############o#o#o#o#o#o#o#o#o#o#o#o##################################..",
    "...########o###o###oo####o#o#o###ooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#########..",
    "..################o###############o#o#o#o#o#o#o#o#o#o#o#o###################################.",
    "..#######o#o#o#o#oo####o#o#o#o###oooo##################ooo###o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..################################o#####################o###################################.",
    ".######o#############o#o#o#o#o###ooo####################oo###o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".#################################o#########ooooooooooooo####################################",
    ".########o#o###o#o#o#o#o#o#o#o###ooo####################oo###o#o#o#o#o#o#o#o#o#o#o#o#########",
    "..################################o#####################o###################################.",
    "..#########o#o#o#o#o#o#o#o#o#o###ooo####################oo###o#o#o#o#o#o#o#o#o#o#o##########.",
    "..################################o#o###################o###################################.",
    "...##############################ooooooooooooooooooooooooo#################################..",
    "...###############################o#o#o#o#o#o#o#o#o#o#o#o##################################..",
    "....######################################################################################...",
    "....#####################################################################################....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....####################################################################################.....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...######################################################################################....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "..#######################################################################################....",
    "..###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o####...",
    "..########################################################################################...",
    ".####o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o####...",
    ".##########################################################################################..",
    ".####o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o###..",
    "#########ooo###################################################################ooo#########..",
    "###o#o#o#o#ooooo#o#######################o#o#o#o#o#######################o#ooooo#o#o#o#o###..",
    "###############ooooo###################################################ooooo###############..",
    ".########o#o#o#o#o#ooooo#o#######################################o#ooooo#o#o#o#o#o########...",
    "..#####################oooo#####################################oooo#####################....",
    ".....##########o#o#o#o#o#o#ooooo#o#######################o#ooooo#o#o#o#o#o#o##########.......",
    "........########################oooo###################ooooo#######################..........",
    "...........##########o#o#o#o#o#o#o#ooooo#o#######o#ooooo#o#o#o#o#o#o#o##########.............",
    "..............#########################oooo#####oooo#########################................",
    ".................##########o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o##########...................",
    "....................###################################################......................",
    ".......................##########o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................",
    "..........................#######################################............................",
    ".............................##########o#o#o#o#o#o#o##########...............................",
    "................................###########################..................................",
    "...................................#####################.....................................",
    "......................................###############........................................",
    ".........................................#########..........................................."
  ] };

  const guard = { x: -2, y: 1, rows: [
    "...............................##########...............",
    ".........................##################.............",
    ".....................#######################............",
    "...................##########################...........",
    ".................############################...........",
    "...............##############o#o#o#o#o#o######..........",
    ".............###########o#ooo#ooo#ooo#o#o#####..........",
    "............#########o#o#o#ooooooooo#o#o#o####..........",
    "...........#######o#ooo#ooooooooooooo#o#o######.........",
    ".........########o#o#ooooooooooooooooo#o#o#####.........",
    "........#######oo#ooooooooooooooooooo#o#o#o#####........",
    "........#######o#ooooooooooooooooooo#o#o#o######........",
    ".......#####ooo#ooooooooooooooo#o#o#o#o#o#o######.......",
    "......#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#####.......",
    ".....######oo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o####.......",
    ".....######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "....#####oo#ooooooo#ooo#ooo#o#o#o#o#o#######o#####......",
    "....#####o#ooooooo#o#o#o#o#o#o#o#o#o####o####o#####.....",
    "...#####o#ooooooo#ooo#ooo#o#o#o#o#o###ooooo########.....",
    "...####o#o#ooooo#o#o#o#o#o#o#o#o#o#o##ooooo##o#####.....",
    "...#####ooooooooooo#ooo#o#o#o#o#o#o##ooooooo##o#####....",
    "..#####o#ooooooo#o#o#o#o#o#o#o#o#o#o##ooooo####o####....",
    "..####ooo#ooooooo#ooo#o#o#######o#o###ooooo##########...",
    ".######o#o#ooo#o#o#o#o#o####o####o#o####o######o#####...",
    ".#####o#ooo#oo##ooo#o#o###ooooo###o#o#########o#o####...",
    ".####o#o#o#########o#o#o##ooooo##o#o#o#######o#o######..",
    ".#####ooo#####o#####o#o##ooooooo##o#o#######o#o#o#####..",
    "#####o#o#o##ooooo##o#o#o##ooooo##o#o#######o#o#o#o#####.",
    "#####oo#oo##ooooo###o#o###ooooo#########o#o#o#o#o#o####.",
    "#####o#o###ooooooo##########o##################o########",
    "######ooo###ooooo###o#o#o#############o#o#o#o#ooooo#####",
    "#####o#o#o##ooooo############################o#o#######.",
    "####ooo#oo####o#####o#o#o#########o#o#o#o#ooooooo######.",
    "#####o#o#o###############################o#o#o########..",
    "####o#ooo#o#o###o###########o#o#o#o#o#ooooooo#o#######..",
    "#####o#o#############################o#o#o###########...",
    "####oo################o#o#o#o#o#o#ooooooo#o#o#######....",
    "###############################o#o#o#o#############.....",
    "####o#######o#o#o#o#o#o#o#o#ooooooooo#o#o#o#######......",
    "#########################o#o#o#o#o##############........",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o########.........",
    "#################o#o#o#o#o#o##################..........",
    "####o#o#o#o#ooooooooooooo#o#o#o#o###########............",
    "#########o#o#o#o#o#o#o####################..............",
    "####o#ooooooooooo#o#o#o#o#o#############................",
    "#########o#o##########################..................",
    "####o#o#o#o#o#o#o###################....................",
    "#################################.......................",
    ".#############################..........................",
    ".#########################..............................",
    "..###################...................................",
    "....#########..........................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40;
    const rise=Math.round(6*Math.max(0,Math.sin(t*Math.PI/20)));
    paint(vest);
    paint(guard,0,-rise);
    paint(guard,0,0,(x,y,col)=>dot(120-x,y-rise,col));
    if(t>=12&&t<24)glint(48+2*(t-12),86,6-2*Math.abs(3-(t-12)%6));
    return canvas;
  };
})();
return leatherarmor_mono;
},
function(){
const tempura_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const batter = { x: 0, y: 3, rows: [
    ".....................................................................................................######................",
    ".................................................................................................###########...............",
    "..............................................................................................########o#o###...............",
    "...........................................................................................##########o###o##...............",
    "........................................................................................########o#o#o#o#o###...............",
    "......................................................................................##########oo##########...............",
    "...................................................................................#######o#o#ooooo#o#o#o###...............",
    "..................................................................................#######o###ooooooo#o#####................",
    "................................................................................####o#o#o#o#ooooooo#o#o#o##................",
    "..............................................................................#############ooooooo#########................",
    ".............................................................................#####o#o#o#ooooooooo#o#o#o####................",
    "............................................................................#####o###o#oooooooo##o###o####.................",
    "...........................................................................###o#o#o#o#ooooooooo#o#o#o#o###.................",
    "..........................................................................###########oooooooo############..................",
    ".........................................................................###o#o#o#ooooooooo#o#o#o#o#o####..................",
    "........................................................................#####o###ooooooooo###o###o###o##...................",
    ".......................................................................###o#o#o#ooooooooo#o#o#o#o#o#o###............######.",
    "......................................................................##########ooooooo################.......#############",
    ".....................................................................###o#o#o#ooooooo#o#o#o#o#o#o#o####....###########o#o##",
    "....................................................................#####o###ooooooo#o###o###o###o####..#########o###o#####",
    "....................................................................##o#o#o#ooooooo#o#o#o#o#o#o#o####.######o#o#o#o#o#o#o##",
    ".........................................................###.......##########ooooo#########################################",
    "......................................................#########....###o#o#o#ooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o##",
    ".....................................................###########..###o###o#ooooo#o###o###o###o#######o###o###o###o#o#o#####",
    "....................................................####ooo#oo######o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#o###.",
    "...................................................####o#o#o#o#####ooo###oooooo##################################ooo######.",
    "...................................................###ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#ooo#o#o##..",
    "...................................................##o#o#o#o#o#ooooooooo#o#ooo###o###o###o#######o###ooo#o###ooooo###o###..",
    "..................................................###oo#ooo#ooo#ooooooooooooo#o#o#o#o#o#o#o###o###ooo#o#o#o#ooooo#o#o####..",
    ".........................................###......###o#o#o#o#o#o#ooooo#o#o#o###ooo###############oo#########oooo########...",
    "......................................#########..#####ooo#ooo#ooooooooooooooooooooooo#o#######ooo###o#o#o#ooooo#o#o#o##....",
    ".....................................################o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o######ooo######o###ooooo###o#####....",
    "....................................####ooo#oo####ooooo#ooo#ooo#oooooooooooooooooooooooo##oo######o#o#o#ooooo#o#o#o###.....",
    "...................................####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o##############oooo##########.....",
    "...................................###ooo#ooo#ooooooooooo#ooo#oooooooooooooooooooooooooooo##o#o#o#o#o#ooooo#o#o#o####......",
    "...................................##o#o#o#o#o#ooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###ooooo###o######.......",
    "..................................###oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooooo#o#o#o####........",
    "................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooo###########.........",
    ".............................#########ooo#ooo#ooooooooooooooooooooooooooooooo###ooooooooooo#ooooooooo#o#o#o#o####..........",
    "............................#####ooooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#oooooooo##o###o######...........",
    "...........................###ooooooooo#ooo#ooo#oooooooooooooooooooooooooooo###oooooooooooooooooo#o#o#o#o#o####............",
    "..........................###ooooooooo#o#o#o#o#ooooooooooo#o#o#o#ooooooo#o#o###o#o###o#o#o#o##################.............",
    "..........................##ooooooooooooo#ooo#ooooooooooooooooooooooooooooo###o#ooo##oooo###o#o#o#o#o#o#o####..............",
    ".........................###oooooooooo#o#o#o#ooooooooooo#o#o#o#ooooooooo#o###########o#o#####o###o###o#####................",
    ".........................##ooooooooooooooooooooooooooooooooooooooooooooooooo#oo#o#oooooo####o#o#o#o#o#####.................",
    ".......................####ooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###o#o#o################...................",
    "....................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#####.....................",
    "...................#######oooooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#######......................",
    "..................###oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########oo#o######........................",
    ".................####o#o#o#o#ooo#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o######...........................",
    ".................##oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#oooo##o#o###o#o#o#o###.............................",
    "................###o#o#o#o#o#ooo#o#o#ooooooooooo#o#o#o#o###o#o#o#o###o###o#####o#o#o#o#o#o###..............................",
    "................##o#ooo#ooo#ooooooooooooooooooooooooooooo#ooooo###o#o#o#oo####o#ooo#ooo#ooo##..............................",
    "...............####o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#####o#o#########o#####o#o#o#o#o#o#o####.............................",
    "...............##oooo#ooo#ooo#ooooooooooooooooooooooooo##ooooo###ooo##o#####o#o#o#o#o#o#o#o###.............................",
    "...............##ooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o###o#o#o###o#o#o#####o#o#o#o#o#o#o#o####.............................",
    "..............###oo#ooo#ooo#ooooooooooooooooooooooooooooooooo###o#o#o#####o#ooo#ooo#ooo#o#####.............................",
    "..............##oooo#o#o#o#o#ooooo#o#o#o#ooooooooo#o#o#o#o###############o#o#o#o#o#o#o#o######.............................",
    "..........######ooooo#ooo#oooooooooooooooooooooooooooo#########oooooooo#o#o#o#o#o#ooo#ooo#####.............................",
    ".......########ooooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###..............................",
    "......#####ooooooooooooooooooooooooooooooooooooooooo######ooooooooooo#o#ooo#ooo#ooo#ooo#oo###..............................",
    ".....###oooooooooooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o###o#o#o#o#o#o#o#o#o#o###..............................",
    "....###oooooooooooooooooooooooooooooooooooooooooooo####o##o###oooooo####o#o#o#ooo#ooo#ooo#o##..............................",
    "....##oooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#######o#######o#o#######o###o#o#o#o#o#o#o###..............................",
    "...###ooooooooooooooooooooooooooooooooo#o#o#o#o######oooooo#ooooooo###o#o#o#o#o#ooo#ooo#oo##...............................",
    "...##ooooooo#o#o#o#ooooo#o#o#o#o#o#o#o###############o#o#o#o#o#o#o###ooo#######o#o#o#o#o#o##...............................",
    "...##oooooooooooooooooooooooooooooooooooo#o#o#o###ooooooooooooo######oooooo#o#o#o#ooo#ooo###...............................",
    "..###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############o#####o#o#o#o#o#o###................................",
    "..##ooooooooooooooooooooooooooooo#oooooo#oooooooooooo#o#o#o#######o#o#o#o#o#ooo#####o#####.................................",
    "..##oooooo#o#o#o#o#o#o#o#o#o###o###o#o#####o#o#o#o#o#o###########o#o#######o#o###########..................................",
    "..###oooo#ooooooooooooooooo###o###ooooo###ooooooooooooooooo#o#o#o#o#o#o###o#o#o#######.....................................",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......................................",
    "..###oo#ooo#ooooooo#ooooooooooo#oooooo###oooooooooooooooooo#ooo#ooo#ooo#ooo########........................................",
    "..###o#o#o#o#o###o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........................................",
    "..##o#ooo#ooo#o###o#oooooooooooooo######ooooooooooooooo###o#o#o#o#ooo#ooo#oo######.........................................",
    ".####o#o#o#o#o#o###o#o###o###o#########o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####..........................................",
    ".###ooo#ooo#ooo#ooooooooo#o#o#o######ooooooooooooooooo###oo#ooo#ooo#ooo#ooo#o##............................................",
    ".####o#o#o#o#o#ooooooo#o#o#########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###............................................",
    ".###o#ooo#ooo#oooooooooooooooooooooooooooooooooooooooo####o#o#o#o#ooo#ooo#oo##.............................................",
    ".##o#o#o#o#o#o#ooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o##.............................................",
    "###oooo#ooo#oooooooooooooooooooooooooooooooooooooooo####ooo#ooo#ooo#ooo#ooo###.............................................",
    "##oooo#o#o#o#ooooooo#o#ooooooooo#o#o#####################o#o#o#o#o#o#o#o#o###..............................................",
    "##ooooooo#ooooooooooooooooooooooooooo#o#o#o#o###########o#o#o#o#o#o#o#o#####...............................................",
    "###ooo#o#ooooooo#o#o#ooooooooo#o#o#o#o###o###########o#o#o#o#o#o#o#o#o#####................................................",
    "##oooooooooooooooooooooooooooooooooooo#oo#o#o####oo#ooo#ooo#ooo#ooo#oo#####................................................",
    "###o#o#o#ooooo#o#ooooooooo#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................................................",
    ".##oooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########................................................",
    ".##o#o#ooo#o#o#o#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#o###o###o###o############.................................................",
    ".##oooooooooooooo#ooooooooooooooooooo#o#ooo#ooo#ooo#o#o#o#o#o#############.................................................",
    ".####ooooo#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###################..................................................",
    "..##ooooooooooooo#o##oooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o###########...................................................",
    ".###oooooo#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o##############.....................................................",
    ".##ooooooooooooooooooooooooooooo#####oo#ooo#ooo#ooo#ooo###########.........................................................",
    ".###oooo#o#o###########o#o#o#o######oo#o#o#o#o#o#o#o#o########.............................................................",
    ".##oooooooooo#o#o#o#####o#o#o######oooo#o#o#o#o#o#o#########...............................................................",
    ".####o#o#o#o#o###o#######o###o###ooooo#o#o###o###o##########...............................................................",
    "..##ooooooo#ooo#ooo###o#ooo#o#o#o#ooo#o#ooo#o#o#o##########................................................................",
    "..###o#o#########o#####o#o#o#o#o#######o#o#o##############.................................................................",
    "..##ooooooo###ooo#####o#o#o#o#o#o#o###o#o#o#o###o#######...................................................................",
    "..###o#o#o#o#########o#o#o#o#o#o#o###o#o#o#o##########.....................................................................",
    "...###oooooooo######ooo#ooo#ooo#ooo#ooo#ooo#o#####.........................................................................",
    "....###############o#o###o#o#o#o#o#o#o#o#o#o######.........................................................................",
    ".....###o#o#o###o#o#o#o###ooo#ooo#ooo#o#o#o#######.........................................................................",
    ".....##o#o#o#o#o#########o#o#o#o#o#o#o###########..........................................................................",
    ".....###ooo#ooo#ooo#o#o#ooo#ooo#ooo#o############..........................................................................",
    ".....##o#o#o#o#o#o#o###o#o#o#o#o#o#o############...........................................................................",
    ".....###o#o#o#o#o#o#o#o#o#ooo#ooo#ooo##########............................................................................",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................................................................",
    "......###oo#ooo#ooo#ooo#ooo#ooo#ooo#o####..................................................................................",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o###....................................................................................",
    "........####o#o#o#o#o#o#o##oo#ooo#oo###....................................................................................",
    ".........####o###o###o#######o#o#o####.....................................................................................",
    "..........####o#o#o#o################......................................................................................",
    "...........#########################.......................................................................................",
    "............########o############..........................................................................................",
    "..............#############................................................................................................",
    "...................###....................................................................................................."
  ] };

  const flake = { x: -5, y: -5, rows: [
    ".....#.....",
    "..#######..",
    ".####o####.",
    ".###ooo###.",
    ".##ooooo##.",
    "##o#o#o#o##",
    ".##ooooo##.",
    ".###o#o###.",
    ".####o####.",
    "..#######..",
    ".....#....."
  ] };

  const steam = { x: 19, y: 6, rows: [
    ".......#....",
    "......#o#...",
    ".....#ooo#..",
    "....#ooooo#.",
    "...#ooooo#..",
    "..#ooooo#...",
    ".#ooooo#....",
    ".#ooooo#....",
    "#ooooo#.....",
    "#ooooo#.....",
    "#ooooo#.....",
    "#ooooo#.....",
    "#ooooo#.....",
    ".#ooooo#....",
    ".#ooooo#....",
    ".#oooooo#...",
    "..#ooooo#...",
    "...#ooooo#..",
    "...#ooooo#..",
    "....#ooooo#.",
    "....#ooooo#.",
    "....#oooooo#",
    ".....#ooooo#",
    ".....#ooooo#",
    ".....#ooooo#",
    ".....#ooooo#",
    ".....#ooooo#",
    ".....#ooooo#",
    "....#oooooo#",
    "....#ooooo#.",
    "....#ooooo#.",
    "...#oooooo#.",
    "...#ooooo#..",
    "....#ooo#...",
    ".....#o#....",
    "......#....."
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
    const t=frame%36;
    paint(batter);
    for(const [x,y,start] of [[11,65,3],[45,39,11],[73,67,21]]){
      const a=t-start;
      if(a>=0&&a<=10)paint(flake,x,y+Math.round(.7*a*(a-10)));
    }
    const age=t%18;
    paint(steam,0,0,(x,y,col)=>{
      const j=y-steam.y;
      if(j>=17-age*2&&j<=50-age*2)
        dot(x+Math.round(2*Math.sin((age+j/2)/3)),y-Math.floor(2*age/3),col);
    });
    return canvas;
  };
})();
return tempura_mono;
},
function(){
const bicycle_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tyre = { x: -3, y: 53, rows: [
    "...........................#...........................",
    "....................###############....................",
    ".................#####################.................",
    "...............#########ooo#ooo#########...............",
    "..............#####ooooooooooooooo#######..............",
    "............######ooo#ooo#ooo#ooo#ooo######............",
    "...........####oooooooooooooooooooooooo#####...........",
    "..........####o#ooo#o#############o#ooo#o####..........",
    ".........####oooooo#################oooooo####.........",
    "........####o#ooo#####################ooo#o####........",
    ".......####oooo######.............######oo#o####.......",
    "......####o#oo#####.................######o######......",
    ".....####oooo####.....................#####o#o####.....",
    ".....###o#oo####.......................#####o#####.....",
    "....###oooo####.........................#####o#o###....",
    "...#####ooo###...........................#####o#####...",
    "...###oooo###.............................###o#o####...",
    "..####ooo###...............................#####o####..",
    "..###oooo###...............................####o#o###..",
    "..###oo####.................................#########..",
    ".####ooo###.................................###o#o####.",
    ".###o#o###.................#.................###o#####.",
    ".###ooo###..............#######..............####o####.",
    ".###ooo###.............#########.............#####o###.",
    ".###ooo###............#####o#####............####o####.",
    ".###o#o###............####o#o####............###o#####.",
    ".###ooo###............###ooooo###............####o####.",
    "####ooo###...........###o#o#o#o###...........#####o####",
    ".###ooo###............###ooooo###............####o####.",
    ".###o#o###............####o#o####............###o#####.",
    ".###ooo###............#####o#####............####o####.",
    ".###ooo###.............#########.............#####o###.",
    ".###ooo###..............#######..............####o####.",
    ".###o#o###.................#.................###o#####.",
    ".####ooo###.................................###o#o####.",
    "..###oo####.................................#########..",
    "..###oooo###...............................####o#o###..",
    "..####ooo###...............................#####o####..",
    "...###oooo###.............................###o#o####...",
    "...#####oo####...........................#####o#####...",
    "....###oooo####.........................#####o#o###....",
    ".....###o#o#####.......................#####o#####.....",
    ".....####o#o#####.....................#####o#o####.....",
    "......####o########.................######o######......",
    ".......####o#o#######.............#######o#o####.......",
    "........####o###o#######################o######........",
    ".........####o#o#o###################o#o#o####.........",
    "..........####o###o###############o###o######..........",
    "...........######o#o#o#o#o#o#o#o#o#o#o######...........",
    "............########o###o###o###o###o######............",
    "..............#######o#o#o#o#o#o#o#######..............",
    "...............#########################...............",
    ".................#####################.................",
    "....................###############....................",
    "...........................#..........................."
  ] };

  const cycle = { x: 18, y: 15, rows: [
    "...................................................################..........................................",
    "..................................................###################........................................",
    ".................................................##ooooooooo###############################################..",
    "................................................#################o##########################################.",
    "................................................################oooo#########################################",
    "...............................................##################o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "................................................################ooo#o##ooooooooooooooooooooooooooooooooooo###",
    "................................................###############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".................................................###############ooooo########################################",
    "...##############.................................###############o#o########################################.",
    "..##############################....................############ooo#o#####o#oo##ooo##oo#oo##ooo##oo#oo#####..",
    ".#################################..........................###o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "###################################.........................###ooooo######ooo##oo#oo##ooo##oo#oo##ooo#####...",
    ".###################################........................###o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..##o#ooooooooooo#o#o#o#o#o#o#o#o####.......................####ooo#########oo##ooo##oo#oo##ooo##oo#oo###....",
    "..#o###o###o###ooooooooooo#o###o######......................###o#o#o#####################################....",
    "..##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................###ooooo######oo##oo#oo##ooo##oo#oo##ooo####....",
    "..####################################.......................####ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o######........................###ooo#o#######oo##ooo##oo#oo##ooo##oo#o###.....",
    "###o###o###o###o###o###o###o########..........................###ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".#######o#o#o#o#o#o#o#o#o##########...........................###ooooo######o##oo#oo##ooo##oo#oo##oo####.....",
    "..###############################.............................###o#o#o##################################.....",
    "...#############################..............................###ooooo######oo##ooo##oo#oo##ooo##oo####......",
    "......#################o####...................................####o#o######oooooooooooooooooooooooo###......",
    ".........##########ooooo###....................................###ooooo####oooooooooooooooooooooooooo##......",
    ".............########ooo####...................................####ooo######oooooooooooooooooooooooo###......",
    ".................###ooooo###########################################ooo######o##ooo##oo#oo##ooo##oo###.......",
    ".................####o#o###########################################ooo#o##############################.......",
    "..................###ooooo#########################################ooooo##############################.......",
    "..................###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#############################........",
    "..................###oooooo##ooooooooooooooooooooooooooooooooooooo##ooo#o###.................................",
    "...................####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo####.................................",
    "...................###ooooo##ooooooooooooooooooooooooooooooooooooo##ooooo###.................................",
    "....................###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###................................",
    "...................####ooooo####################################ooo##ooooo###................................",
    "..................#####o#ooo#####################################o###o#o#o###................................",
    "..................###o##ooooo##################################oooo##oooooo###...............................",
    ".................####o###o#o####..........................#####o#o#####ooo####...............................",
    ".................###oo##ooooo###.........................####oooooo###o#ooo###...............................",
    "................###o#o###o#ooo###........................####o#o#o#####ooo####...............................",
    "...............####oooo##ooooo###.......................###oooooo######ooooo###..............................",
    "...............####o#o#####ooo####.....................####o#o#o#######ooo#o###..............................",
    "..............###oooooo###ooooo###....................####ooooo####.####ooo####..............................",
    "..............###o#o#o#####o#o####...................####o#o#o####..###o#o#o####.............................",
    ".............###ooooo######ooooo###.................####oooooo###....###ooooo###.............................",
    "............#####o#o#######o#ooo###.................###o#o#o####.....####ooo####.............................",
    "............###ooooo###.###ooooo###................###oooooo####.....###ooo#o###.............................",
    "...........####o#o#o###..####o#o####..............#####o#o#####.......###ooo#o###............................",
    "...........###ooooo###...###ooooo###..............###ooooo####........###ooooo###............................",
    "..........###o#o#o####....###o#ooo###............####o#o#####.........###o#o#o###............................",
    "..........###ooooo###.....###ooooo###...........####ooooo###...........###ooooo###...........................",
    ".........####o#o#####.....###o#ooo###..........####o#o#o###............####ooo####...........................",
    "........####ooooo###.......###ooooo###........####ooooo####............###ooooo###...........................",
    "........###o#o#o###........####o#o####.......####o#o#o####.............####ooo####...........................",
    ".......###oooooo###........###ooooo###......####oooooo###...............####ooo####..........................",
    ".......####o#o####..........###o#ooo###.....###o#o#o####................###o#o#o###..........................",
    "......###ooooo####..........###ooooo###....###oooooo####................###ooooo###..........................",
    ".....####o#o#o###...........###o#o#o####..#####o#o#####..................####o#o####.........................",
    ".....###ooooo###.............###ooooo########ooooo####...................###ooo#o###.........................",
    "....###o#o#o####.............####o###########o#o#####....................####ooo####.........................",
    "...####ooooo###...............########o######oooo###......................###ooo#o###........................",
    "..#################...........#####o#o#o#o#####o###.......................###########........................",
    ".#####o####################..####ooooooooooo#######.......................######o#####.......................",
    ".###ooooo########################o#o#o#o#o#o######........................####ooooo###.......................",
    ".###ooooo##oooooooo############oooo#######oooo###..........................###ooooo###.......................",
    "###ooooooo###o#o#o#o#o#o#o#####o#o#########o#o####........................###ooooooo###......................",
    ".###ooooo##ooooooooooooooooo##ooo###########ooo###.........................###ooooo###.......................",
    ".###ooooo##o#o#o#o#o#o#o#o#o###o#############o####.........................###ooooo###.......................",
    ".#####o####ooooooooooooooooo##ooo###########ooo###.........................#####o#####.......................",
    "..#################o#o#o#o###o#o#############o#o###.........................#########........................",
    "...#######################oo##ooo###########ooo###...........................#######.........................",
    "......#....####################o#############o####..............................#............................",
    "..................############ooo###########ooo###...........................................................",
    "..........................#####o#o#########o#o####...........................................................",
    "............................###oooo#######oooo###............................................................",
    "............................#####o#o#o#o#o#o#####............................................................",
    ".............................####ooooooooooo####.............................................................",
    "..............................#####o#o#o#o#####..............................................................",
    "...............................#######o#######...............................................................",
    "................................#############................................................................",
    "..................................#########..................................................................",
    "......................................#......................................................................"
  ] };

  const pedal = { x: -8, y: -3, rows: [
    "..#############..",
    ".###############.",
    "#################",
    "###o#o#o#o#o#o###",
    "###oo#ooo#ooo####",
    "#################",
    ".###############.",
    "..#############.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%24, a=t*Math.PI/12;
    for(const dx of [0,74]){
      for(let j=0;j<5;j++){
        const phi=a+j*2*Math.PI/5;
        for(let r=2;r<=21;r++){
          const u=24+dx+Math.round(r*Math.cos(phi)), v=80+Math.round(r*Math.sin(phi));
          dot(u,v,'#');dot(u+1,v,'#');dot(u,v+1,'o');
        }
      }
      paint(tyre,dx);
    }
    paint(cycle);
    for(let i=0;i<=15;i++){
      const u=56+Math.round(i*Math.cos(a)), v=84+Math.round(i*Math.sin(a));
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)dot(u+j,v+k,'#');
      if(i===15)paint(pedal,u,v);
    }
    dot(56,84,'o');
    return canvas;
  };
})();
return bicycle_mono;
},
function(){
const bambooshoot_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shoot = { x: 6, y: 7, rows: [
    "...................................................#####......................................................",
    "..................................................#######.....................................................",
    ".................................................###ooo####...................................................",
    "...............................................####o#o#o####..................................................",
    "..............................................####ooo#ooo####.................................................",
    ".............................................####o#o#o#o#o####................................................",
    "............................................####ooo#ooo#ooo####...............................................",
    "...........................................####o#o#o#o#o#o#o####..............................................",
    "..........................................####ooo#ooooooo#ooo####.............................................",
    "........................................#####o#o#o#o#o#o#o#o#o####............................................",
    ".......................................#####ooo#ooooooooooo#ooo####...........................................",
    "......................................###o#o#o#o#o#o#o#o#o#o#o#o####..........................................",
    ".....................................###o#ooo#ooooooooooo#ooo#ooo####.........................................",
    "....................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o####........................................",
    "...................................###o#ooo#ooo#ooooooooooo#ooo#ooo#####......................................",
    "..................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".................................#######o#ooo#ooooooooooooooo#ooo#o#######....................................",
    "................................#############o#o#o#o#o#o#o#o#o#############...................................",
    "................................################ooooooooooo################...................................",
    "..............................#######o#o#o#########o#o#o###################...................................",
    ".............................#########o#ooo#o#################o#ooo#o######...................................",
    "............................#########o#ooooooo#o#o############oooooo########..................................",
    "...........................###########o#ooooooo#o#o#o#######ooooooo#o###oo###.................................",
    "...........................##############ooooooooo#o#o#######oooo########o###.................................",
    "..........................#####oo#o#######o#ooooooo#o#o#o#######o#o#o###o#o###................................",
    ".........................######o#o#o#o#######ooooooooo#o#o#o###########o#o#o###...............................",
    ".........................#####o#o#ooo#o#o#######ooooooooo#o#o###########ooo#o##...............................",
    "........................#####o#o#ooo#ooo#o#######o#ooooooo#o#o#o#######o#o#o####..............................",
    "........................######ooo#ooooooooooo#######ooooooo#o#o#o#####o#o#o#o####.............................",
    ".......................######o#o#o#o#o#o#o#o#o#o#####o#ooooooo#o#o###############.............................",
    "......................######o#o#o#o#o#ooooooooo#o#######ooooooo#o#o#o#####o#o#o###............................",
    "......................#####o#o#o#o#o#o#o#ooo#ooo#o#o#######ooooo#o#o#o#####o###o###...........................",
    ".....................######oo#ooo#ooo#ooo#ooooooo#ooo#######ooooo#o#o#o#####o#o#o#####........................",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo#o#o###############.......................",
    "....................######o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#####ooooooo#o#o#####o#o#######......................",
    "...................########o#o#o#o#o#o###o#o#o#o#ooo#o#o#o#o#####ooooo#o#o###############.....................",
    "...................#######ooo#ooo#ooo#o#o#ooo#ooo#ooooooo#ooo#####ooooo#o################.....................",
    "..................#########o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####ooo####################....................",
    "..................##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#############o#o#o#o#o#####....................",
    ".................##########o#o#o#o#o###o#o#o#####o#o#o#o#ooo#o###########o#o#ooo###########...................",
    ".................###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo##########o#o#ooooooooo#o#######..................",
    "................###########o#o#o#o#####o#o#o###o#o#o###o#o#######o#o#o#o#o#o#o#o############..................",
    "................##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#ooooooooooo#o#o#o#o#####..................",
    "...............############o#o#o#o#####o#o#####o#o#########o#o#o#ooo#ooo#ooo#o###############.................",
    "...............###o###o#o#ooo#ooo#o#o#ooo#o#o#ooo#######o#o#o#ooooooooooo#o#o#o#o#o#o#o######.................",
    ".............##############o#o#o#o###o#o#o###o#o#######o#o#o#o#o#o#o#o#o#o#o#o################................",
    "............####o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...........################o#o#o#o#o#o#o#########o#o#o#o#ooo#ooo#o#o#o#o#o#o#o################................",
    "..........##############o#ooo#ooo#ooo#ooo#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    ".........####################o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...............",
    "........######o#o#o#############o#o#o#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    ".......##################################o#o#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o####################..............",
    ".......#####o#o#ooooo#o#o#ooo#############o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".......##########o#o#o#o###o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#####o#o####################..............",
    "......######o#o#ooooooooooooooo#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "......###############ooo#ooo#ooo#o#o#o#o#o###########o#o#o#o#####o#o#o###o#o#o###################.............",
    ".....#####o#o#o#o#o#o#o#ooooooooooooo#ooo#ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".....######################o#o#o#o#o#o#o#o#o#o#o#o#########o#o###o#o#o#####o#o###################.............",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.######......",
    ".....######################o#o#o#o#o#ooo#ooo#ooo#o#o#o#o###########o#o#####o#o###########################.....",
    "....######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooo#ooo#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#############....",
    "....#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o#o#############################...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#######o#o#o#o#o#o#o#o####################...",
    "....#######################o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#######o#o##############################..",
    "....####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######o#############o#o#o#o#o#o#o######.",
    "...############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o###########.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo############o#o#o#o#ooooooooooooo#o######.",
    "...##########################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#######ooo#ooo#ooo#oo##########.",
    "...#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o###########o#o#o#o#ooooooooooooooooooo#o#o#o#o####.",
    "...##########################o#o#####o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o####################",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####",
    "...########################o#o#o###o#o#o#####o#o#########o#o#o#o#ooo#ooo#ooo#oo###############################",
    "..######o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#oo##########o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..#########################o#o#####o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..#########################o#o#############o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o################################",
    "..######o#o#o#o#o#o#o#o#o#ooo#o#########o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..#########################o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################.",
    "..####o#o#o#o#o#o#o#o#o#o#o#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#############################o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################.",
    "..####o#o#o#o#o#o#o#o#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################.",
    "..####o#o#o#o#o#o#o#####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".########################ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###############################.",
    ".#####o#o#o#o#o#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##############################..",
    ".#####o#o#o#o#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".################ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o##############################..",
    ".#####o#o#o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".##############o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#################################...",
    ".#####o#o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    ".##########o#ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####o#o#################################...",
    ".#####o###ooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o######...",
    ".##########o#################o###o###o###o###o###o#######o#######o#######o#################################...",
    ".#############o#o#######o#o#o###o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#######o#o#o#######....",
    ".##########################o#####o#o#o#####o###o#######o#o#####o#o#o#####o#o#o#############################...",
    ".###########################o###o#o#o#######o#o#######o#o#######o#o#######o#o#o############################...",
    "#########################################################o#################################################...",
    "######o####################################################################################################...",
    "###########################################################################################################...",
    "############o#o#o#o########################################################################################...",
    ".#########################################################################################################....",
    "..####################################o#o################################################################.....",
    "...####################################################################################o#ooo############......",
    "......############o#o#ooooo#############o#######o#o####################oooooooooooo#o#o#ooo########...........",
    ".............########o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............",
    "..............#########oooo#o#o#ooooooooo#ooooooo#ooooooooooooooooooooo#o#o#o#oooooooo#########...............",
    "...............###########oo#ooo#o#o#o#o#####ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#oo###########................",
    ".................##############oooooooooo#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo##############..................",
    "....................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.....................",
    "......................################################o################################.......................",
    "..........................#########################################################...........................",
    "...............................###############################################................................",
    ".....................................###################################......................................",
    ".....................................................###......................................................"
  ] };

  const blade = { x: 30, y: -4, rows: [
    ".#####........................",
    "#########.....................",
    "###o########..................",
    "##o#o#o#######................",
    "#####o###o######..............",
    "##o#ooo#o#o#o####.............",
    "###ooooo#o#o#o####............",
    "##o#ooooo#o#o#o#####..........",
    "#####ooooo###o#######.........",
    "##o#o#ooooo#o#o#o#o###........",
    "###o#o#ooooo#o#o#o#o###.......",
    "####o#o#ooooo#o#o#o#o###......",
    ".####o###ooooo###o###o##......",
    ".###o#o#o#ooooo#o#o#o####.....",
    ".####o#o#o#ooooo#o#o#o####....",
    "..##o#o#o#o#ooooo#o#o#o###....",
    "..###o###o###ooooo###o#####...",
    "..####o#o#o#o#ooooo#o#o#o##...",
    "...##o#o#o#o#o#ooooo#o#o####..",
    "...###o#o#o#o#o#ooooo#o#o###..",
    "....#####o###o###ooooo###o##..",
    ".....###o#o#o#o#o#ooooo#o####.",
    "......###o#o#o#o#o#ooooo#o###.",
    ".......###o#o#o#o#o#ooooo#o##.",
    "........#####o###o###ooooo####",
    ".........###o#o#o#o#o#ooooo###",
    "..........#####o#o#o#o#ooooo##",
    "...........#####o#o#o#o#oooo##",
    ".............########o###oo###",
    "...............#######o#o#o###",
    ".................#############",
    ".....................########."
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
    const spread=(1-Math.cos((t+30)*Math.PI/30))/2;
    const h=Math.round(shoot.rows.length*(39+16*spread)/55);
    const dy=shoot.rows.length-h;
    for(let j=0;j<h;j++){
      const row=shoot.rows[Math.floor(j*shoot.rows.length/h)];
      for(let i=0;i<row.length;i++)dot(shoot.x+i,shoot.y+dy+j,row[i]);
    }
    rotate(blade,58,26,.52-spread,0,dy);
    rotate(blade,58,26,.86+.88*spread,0,dy);
    return canvas;
  };
})();
return bambooshoot_mono;
},
function(){
const anvilstone_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const trestle = { x: -3, y: 45, rows: [
    "...........................................................................................................###.........",
    "........................................................................................................#########......",
    ".......................................................................................................###########.....",
    "......................................................................................................#############....",
    ".........................###################...............................###################.......###############...",
    "........................#####################.............................#####################.....######o#o#o#####...",
    ".......................#######################...........................#######################...######o#ooo#o####...",
    "......................#########################.........................#########################.######o#o#o#o######..",
    "......................#####o#o#o#o#o#o###o#####.........................#####o#o#o#o#o#o#o#o###########o#o#o#o#o#####..",
    ".....................#######o###o###o###o######.........................########o#######o###o#########o#o#o#o#o######..",
    ".....................######o#o#o#o#o#o#o#o####...........................####o#o#o#o#o#o#o#o#########o#ooo#ooo#o####...",
    ".....................#####o#######o###o######.............................####o#####################o#o#o#o#o#o#####...",
    "....................#####o#o#o#o#o#o#o###o##...............................##o#######################o#o#o#o#o######...",
    "....................########o###o###o###o###..............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "....................#####o#o#o#o#o#o#o#o###...............................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.....",
    "...................#######o####o##o###o####...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "...................######o#o#ooooo#o#o#####..............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "...................#####o###o#ooo###o###o##..............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "..................#####o#o#o#ooo#o#o#o#o###..............................######ooo#ooo#ooo#ooo#ooo#ooo#oo######........",
    "..................########o##ooo##o###o###................................####o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "..................#####o#o#ooooo#o#o#o####................................#####o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    ".................#######o###ooo#o###o#####................................########o#o#o#o#o#o#o#o#o#o#######...........",
    ".................######o#o#ooooo#o#o#o####.................................################################............",
    "................######o###oooo####o###o##...................................##############################.............",
    "................#####o#o#o#ooo#o#o#o#o###....................................####o#o#o#o#ooo#o#o#o#######..............",
    "................########o#oooo##o###o####.....................................##o#######ooooo###o######................",
    "................#####o#o#ooooo#o#o#o#o###.....................................###o#o#o#o#ooooo#o#o#####................",
    "...............#######o###ooo#####o######.....................................####o###o###ooo#o###o#####...............",
    "...............######o#o#ooo#o#o#o#o#o##.......................................##o#o#o#o#o#ooo#o#o######...............",
    "...............#####o###ooooo###o###o###.......................................#########o##ooo##o#######...............",
    "..............#####o#o#ooooo#o#o#o#o#o##.......................................##o#o#o#o#o#ooooo#o#o#####..............",
    "..............########o#ooo######oo#####.......................................###o##oo###o#ooo###o######..............",
    ".............######o#o#ooooo#o#o#o#o####.......................................####o#o#o#o#ooooo#o#o######.............",
    ".............#######o##ooo##o###o###o##.........................................######o#o###ooooo###o#####.............",
    ".............######o#o#ooo#o#o#ooo#o###.........................................###o#ooo#o#o#ooo#o#o######.............",
    "............######o###ooo#o#####o#o####.........................................##o###o###o###ooo#o########............",
    "............#####o#o#ooooo#o#o#o#o#o###.........................................###o#o#o#o#o#ooooo#o#o#####............",
    "............########o#ooo###o##oo#####...........................................######oo###o#ooo###o######............",
    "............#####o#o#ooo#o#o#o#o#o#o##...........................................##o#o#o#o#o#o#ooo#o#o#####............",
    "...........#######o##ooo##o###oo##o###...........................................#####ooo#o###ooooo#########...........",
    "...........######o#ooooo#o#o#ooo#o#o###############################################o#o#ooo#o#o#ooooo#o######...........",
    "..........######o###ooo#o###o#o#o#######################################################o###o###ooo#o########..........",
    "..........#####o#o#ooooo#o#o#ooo#o###################################################o#ooo#o#o#ooooo#o#o#####..........",
    "..........########ooooo###o##o####o###################################################o##oo###o##ooo#########..........",
    ".........######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######.........",
    ".........#######o##ooo##o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o#######ooo#o###ooooo###o#####.........",
    ".........######o#ooo#######ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#######ooo#o######.........",
    "........######o###o#########o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o##########........",
    "........#####o#o#oo##ooo#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooo#o##oo#o#o#####........",
    "........########ooo###o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o###o#o###oo##o######........",
    ".......######o#o#o##ooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##o#o#o######.......",
    ".......#######o#ooo###o#o#########o###o###o##ooooooo##o###o###o###o###o###o###o###o###o###o###o#o###ooo###o#####.......",
    ".......######o#oooo##ooo#o###o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o##oooo#o######.......",
    "......#########ooo##########o###o###o###o###o###o###o###o###o##ooooooo##o###o###o###o###o###########ooooo########......",
    "......#####o#o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#ooo#o#o#####......",
    "......########ooooo###o##oo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooo###o##oooo#o######......",
    ".....######o#ooooo#o#o#o#o#o#o#o#######################################################o#o#o#o#o#o#o#ooooo#o######.....",
    ".....#########ooo###o###oo##o###########################################################o###oo##o###o#ooo###o#####.....",
    ".....######o#ooo#o#o#o#o#o#o#o#o#######################################################o#o#o#o#o#o#o#o#ooo#o######.....",
    "....######o##ooo##o###o#o#o###############################################################o###o###o####oooo########....",
    "....#####o#ooooo#o#o#o#ooo#o#o####...................................................####o#o#ooo#o#o#o#ooooo#o#####....",
    "....########ooo#o###o###o###o####.....................................................##o###o#o#o###o###ooo#o######....",
    "...######o#ooooo#o#o#o#o#o#o#o###.....................................................###o#o#o#o#o#o#o#ooooo#o######...",
    "...#######ooooo###o###oo##o######.....................................................####o###oo##o######ooo##o#####...",
    "...######o#ooo#o#o#o#o#o#o#o#o###.....................................................###o#o#o#o#o#o#o#o#ooo#o######...",
    "..######o#oooo##o###o##oo###o###.......................................................#####o##oo###o###ooooo########..",
    "..#####o#ooooo#o#o#o#o#o#o#o#o##.......................................................##o#o#o#o#o#o#o#o#ooooo#o#####..",
    "..########ooo#o###o###oo##o#####.......................................................###o###oo##o#######ooo#o######..",
    ".######o#ooo#o#o#o#o#o#o#o#o#o##.......................................................##o#o#o#o#o#o#o#o#o#ooo########.",
    ".#######oooo####o###o##oo###o###.......................................................#####o##oo###o###o##ooo##o#####.",
    ".######o#ooo#o#o#o#o#o#o#o#o###.........................................................###o#o#o#o#o#o#o#o#ooo#o######.",
    "######o###o###o###o###o###o#####.......................................................###o###o###o#######o###o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####.....................................................#####o#o#o#o#o#o#o#o#o#o###o#####",
    "#################################.....................................................#################################",
    "#################################.....................................................#################################",
    ".###############################.......................................................###############################.",
    "..#############################.........................................................#############################..",
    "...###########################...........................................................###########################..."
  ] };

  const disc = { x: 6, y: 6, rows: [
    "................................................###................................................",
    ".......................................#####################.......................................",
    "...................................#############################...................................",
    "................................########o###o###o###o###o##########................................",
    "..............................#######################################..............................",
    "...........................#######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#######...........................",
    "..........................###############o#o#o#o#o#o#o#o#o###############..........................",
    "........................####o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o######........................",
    "......................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############......................",
    ".....................#####o#o#ooooooooooooooooooo#ooooooooooooooooooo#o#o#####.....................",
    "....................#########o#o#o#o#o#o###################o#o#o#o#o#o#########....................",
    "..................######o###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###o####..................",
    ".................##########o#o#o#o#######o#o#o#o#o#o#o#o#o#######o#o#o#o##########.................",
    "................####o#o#ooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooo#o#o####................",
    "...............########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o########...............",
    "..............######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o####..............",
    ".............########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########.............",
    "............####o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooo#o####............",
    "...........########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########...........",
    "...........#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o###...........",
    "..........#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######..........",
    ".........###o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#o###.........",
    "........#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######........",
    "........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o##........",
    ".......######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.......",
    ".......###o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o###.......",
    "......#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######......",
    ".....###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.....",
    ".....######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######.....",
    ".....###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###.....",
    "....#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######....",
    "....####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o##....",
    "...######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######...",
    "...###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o###...",
    "...######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######...",
    "..######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####..",
    "..#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####..",
    "..##o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o##..",
    "..#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    ".###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    "#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######",
    "##o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o##",
    "#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######.",
    ".###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    "..#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "..##o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o##..",
    "..#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####..",
    "..######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####..",
    "...######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######...",
    "...###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o###...",
    "...######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######...",
    "....####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o##....",
    "....#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######....",
    ".....###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o###.....",
    ".....######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######.....",
    ".....###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.....",
    "......#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######......",
    ".......###o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o###.......",
    ".......######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.......",
    "........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o##........",
    "........#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######........",
    ".........###o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#o###.........",
    "..........#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######..........",
    "...........#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o###...........",
    "...........########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########...........",
    "............####o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooo#o####............",
    ".............########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########.............",
    "..............######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o####..............",
    "...............########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o########...............",
    "................####o#o#ooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooo#o#o####................",
    ".................##########o#o#o#o#######o#o#o#o#o#o#o#o#o#######o#o#o#o##########.................",
    "..................######o###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###o####..................",
    "....................#########o#o#o#o#o#o###################o#o#o#o#o#o#########....................",
    ".....................#####o#o#ooooooooooooooooooo#ooooooooooooooooooo#o#o#####.....................",
    "......................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############......................",
    "........................####o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o######........................",
    "..........................###############o#o#o#o#o#o#o#o#o###############..........................",
    "...........................#######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#######...........................",
    "..............................#######################################..............................",
    "................................########o###o###o###o###o##########................................",
    "...................................#############################...................................",
    ".......................................#####################.......................................",
    "................................................###................................................"
  ] };

  const wheel = { x: 11, y: 10, rows: [
    "....................................#################....................................",
    ".................................######################..................................",
    "................................########################.................................",
    ".................................###.................##..................................",
    ".........................................................................................",
    ".........................................................................................",
    ".........................................................................................",
    ".........................................................................................",
    ".........................................................................................",
    "......................................#o#o#o#o#o.........................................",
    "...................................#################.....................................",
    "................................#o#o#o#o#o#o#o#o#o#o#o#..................................",
    "...............................#o#o###o........###o###o##................................",
    ".............................ooooo#.................#o#o#o#.................o............",
    "...........oo...............o#ooo........oooo.........#######..............ooo...........",
    "..........oooo............oooooo....oooooo...............o#o#o#............oooo..........",
    ".........oooo............oo#oo...oooo......................###o##...........oooo.........",
    "........oooo...........ooooo.................................o#o#oo..........oooo........",
    ".......oooo...........ooo#o...................................##o#ooo.........oooo.......",
    ".......ooo..........ooooo.......................................#ooooo.........ooo.......",
    "......ooo..........#ooo#..........................................o#ooo........oooo......",
    ".....oooo.........oooo..........................................o...oooo........oooo.....",
    ".....ooo.........#ooo...........................................oo...#ooo........ooo.....",
    "....ooo.........oooo.............................................oo...oooo.......oooo....",
    "....ooo........#ooo...............................................oo...#oo........ooo....",
    "...ooo.........ooo.................................................o...oooo........ooo...",
    "...ooo........ooo...................................................o...o#oo.......ooo...",
    "..oooo.......ooo.....................................................o...ooo........ooo..",
    "..ooo.......ooo#......................................................o..oo#o.......ooo..",
    ".oooo.......ooo.......................................................o...ooo.......oooo.",
    ".ooo.......oo#o..o.....................................................o..ooo........ooo.",
    ".ooo.......ooo..oo..........................#..............................ooo.......ooo.",
    "oooo......o#oo..o......................###########.........................#oo.......ooo.",
    "ooo.......ooo...o....................###############.......................ooo........o..",
    ".o........ooo..oo...................#################.......................o#o..........",
    ".........oooo..o...................####o#o#o#o#o#o####......................ooo..........",
    ".........oo#...o..................####o###o###o###o####.....................ooo..........",
    ".........ooo..o..................####o#o#########o#o####....................ooo..........",
    ".........#oo..o.................############o############...................o#o..........",
    ".........ooo..o.................###o#o###ooooooo###o#o###...................ooo..........",
    ".........oo#.o.................###o#####ooo##oo#o#####o###...................oo#.........",
    ".........ooo...................##o#o###oo#######oo###o#o##...................ooo.........",
    ".........###...................#######o###########o#######...................#oo.........",
    ".........o#o...................##o#o##oo#########oo##o#o##...................ooo.........",
    ".........#o#...................###o###o##########oo###o###...................oo#.........",
    ".........o#o..................###o###oo###########oo###o###..................ooo.........",
    ".........###...................#######o###########o#######...................#oo.........",
    ".........o#o...................##o#o##oo#########oo##o#o##...................ooo.........",
    ".........#o#...................###o###o##########oo###o###...................oo#.........",
    ".........o#o...................##o#o###oo#######oo###o#o##...................o#o.........",
    ".........###...................#########o#o###o#o#########.................o.###.........",
    "..........#o#...................###o#o###ooooooo###o#o###.................o..o#o.........",
    "..........o##...................######o#####o#####o######.................o..#o#.........",
    "..........#o#....................####o#o#########o#o####..................o..o#o.........",
    "..........###.....................#####################..................o...###.........",
    "..........#o#......................####o#o#o#o#o#o####...................o..#o#o.........",
    "..........o##.......................######o###o######...................oo..##o........#.",
    "..#........o#o.......................###############....................o...#o#.......###",
    ".###.......###.........................###########......................o..####......####",
    ".###.......o#o..............................#..........................oo..o#o.......###.",
    ".###........##o........................................................o..o###.......###.",
    ".####.......#o#..oo....................................................o..#o#.......####.",
    "..###.......####..o......................................................####.......###..",
    "..###........o#o...o.....................................................o#o.......####..",
    "...###.......#o##...o...................................................##o........###...",
    "...###........#o#o...o.................................................o#o.........###...",
    "....###........###...oo...............................................####........###....",
    "....####.......o#o#...oo.............................................o#o#.........###....",
    ".....###........##o#...oo...........................................##o#.........###.....",
    ".....####........o#o#...o..........................................o#o#.........####.....",
    "......####........#####..........................................#####..........###......",
    ".......###.........o#o#oo.......................................#o#o#..........###.......",
    ".......####.........##o##oo...................................o###o...........####.......",
    "........####..........#ooooo.................................o#o#o...........####........",
    ".........####...........o#ooo#......................oooo...#####............####.........",
    "..........####............oooooo...............oooooo....o#o#o#............####..........",
    "...........###..............ooo#ooo.........oooo........ooo##...............##...........",
    "............#.................ooooooo.................oooooo.............................",
    "................................o#ooo#ooo.........ooo#ooo#...............................",
    "..................................ooooooooooooooooooooooo................................",
    ".....................................oo#ooo#ooo#ooo#oo...................................",
    ".........................................oooooooooo......................................",
    ".........................................................................................",
    ".........................................................................................",
    ".........................................................................................",
    ".........................................................................................",
    ".........................................................................................",
    "..................................oo.................ooo.................................",
    ".................................oooooooooooooooooooooooo................................",
    "..................................oooooooooooooooooooooo.................................",
    "....................................ooooooooooooooooo....................................",
    "...........................................o............................................."
  ] };

  const knife = { x: -3, y: 1, rows: [
    "........###..........................................................",
    ".....##########......................................................",
    "....###############..........#.......................................",
    "...####################....#####.....................................",
    "..###o#o#o#o#o###################....................................",
    ".#######ooo######################....................................",
    ".####o#o#o#ooooo#o#o#o######ooo###...................................",
    ".#############ooooo#########o#o###...................................",
    "###o#o#o#o#o#o#o#ooooo#o###oooo#######...............................",
    ".#####################ooo###o#############...........................",
    ".####o#o#o#o#o#o#o#o#o#o###ooo#################......................",
    ".###########################o######################..................",
    "..###o#o#o#o#o#o#o#o#o#o###ooo#####ooooo###############..............",
    "...#######################o#o#######o#o#o#o#################.........",
    "....#######o#o#o#o#o#o#o##ooo##o###ooooooooooooo###############......",
    ".....#####################o#o#######o#o#o#o#o#o#o#o#o#############...",
    "........###########o#o#o##ooo##o###oooooooooooooooooooooo##########..",
    "...........###############o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "............###ooo#######ooo#####oooooooooooooooooooooooooooooooo####",
    "...........###o#o#o#o#####o#####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............#######ooooo##o##ooooooooooooooooooooooooooooooooooo####.",
    ".............################oooooooooooooooooooooo#o#o#o#o#o#o####..",
    "..............###############ooooooooooooooooooooooooooooooooo####...",
    ".................#################o#ooooooooooooooooooooooooo####....",
    ".....................#################ooooooooooooooooooooooo####....",
    "..........................##################oooooooooooooooo####.....",
    "...............................#################ooooooooooo####......",
    "....................................#################ooooo####.......",
    ".........................................####################........",
    ".............................................###############.........",
    "..................................................#########..........",
    ".......................................................###..........."
  ] };

  const grip = { x: 87, y: 42, rows: [
    ".................###############......",
    "...............###################....",
    "..............#####################...",
    ".............####o#o#o#o#o#o#o#o####..",
    "............####ooooooooooooooooo####.",
    "............###ooooooooooooooooooo###.",
    "...........#####ooooooooooooooooo#####",
    "...........####o#o#o#o#o#o#o#o#o#o####",
    "...........###o#o#o#o#o#o#o#o#o#o#o###",
    "...........####o#o#o#o#o#o#o#o#o#o####",
    "..........######o###o###o###o###o#####",
    ".........######o#o#o#o#o#o#o#o#o#o####",
    ".......#########o#o#o#o#o#o#o#o#o####.",
    "......#####oo##o#o#o#o#o#o#o#o#o#o###.",
    "....######o#o#######o###o###o#######..",
    "...#####oo#ooo#####################...",
    "..######o#o#o#o#o#################....",
    ".####oooooooooooo###############......",
    ".###o#o#o#o#o#o######.................",
    ".###oo#ooo#ooo######..................",
    "####o#o#o#o#######....................",
    ".###ooooooo######.....................",
    ".###o#o#o######.......................",
    ".######o#####.........................",
    "..##########..........................",
    "...########...........................",
    "......##.............................."
  ] };

  const spark = { x: -3, y: -3, rows: [
    "...#..",
    "..#o#.",
    ".#ooo#",
    "#oooo#",
    ".#ooo#",
    ".#oo#.",
    "..#o#.",
    "...#.."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 22, 1, 1);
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
    const t=frame%36, a=t*Math.PI/18;
    paint(trestle);
    paint(disc);
    spin(wheel,55,55,a);
    paint(knife);
    paint(grip,0,Math.round(6*Math.sin(a)));
    for(let i=0;i<5;i++){
      const age=(t+5*i)%12;
      if(age<7)paint(spark,53+4*age,18-Math.round((i+1)*age/2));
    }
    return canvas;
  };
})();
return anvilstone_mono;
},
function(){
const chessknight_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const carving = { x: 3, y: -2, rows: [
    "...............................................###.................................................................",
    ".............................................#######.................###...........................................",
    "............................................#########..............#######.........................................",
    "............................................##########............#########........................................",
    "...........................................#############........###########........................................",
    "...........................................##############......#############.......................................",
    "...........................................#####o+########....##############.......................................",
    "...........................................#####ooo########..########o######.......................................",
    "...........................................#####ooo+################oo######.......................................",
    "...........................................#####ooooo##############ooo######.......................................",
    "...........................................#####o+ooo+############ooo+######.......................................",
    "..........................................######ooooooo#########oooooo######.......................................",
    "........................................########ooo+ooo+#######+ooo+oo######.......................................",
    "......................................#####o####ooooooooo#####oooooooo######.......................................",
    "....................................######o#o###o+ooo+ooo+###+ooo+ooo+######.......................................",
    "..................................#####o#o#o####ooooo#oooooooooooooooo######.......................................",
    "................................######o#o#o#####ooo+o#o+ooo+#oo+ooo+oo######.......................................",
    "...............................####o#ooo#oo#####ooooo##oooo###oooooooo######.......................................",
    ".............................#####o#o#o#########o+ooo###o+o###ooo+ooo+########.....................................",
    "............................#####o#o######oo####ooooo###ooo###oooooooo##########...................................",
    "...........................###o#o#o#####oooo####ooo+o####oo###o+ooo+oo###########..................................",
    "..........................###ooo######oooooo####ooooo#####o###oooooooo#############................................",
    ".........................###o#o#####ooooooo#####o+ooo#####o###ooo+ooo+ooo+##########...............................",
    "........................###o#o#####ooooooo######ooooo###ooo###oooooooooooooo#########..............................",
    ".......................###o#o####oooooo########+ooo+ooo+ooo+#oo+ooo+ooo+ooo+o#########.............................",
    "......................###oo#####oooooo########ooooooooooooooooooooooooooooooooo#######.............................",
    ".....................###o#####ooooo##########+ooo+ooo+ooooooo+ooo+ooo+ooo+ooo+oo#######............................",
    "....................###o#####ooooo####o#####ooooooooooooooooooooooooooooooooooooo#######...........................",
    "...................###o#####ooooo####oo####+ooo+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+oo#######..........................",
    "...................##oo####ooooo###ooo####oooooooooooooooooooooooooooooooooooooooo#######..........................",
    "..................########oooo####ooo####+ooo+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o#######.........................",
    ".................########ooo#####oooo####ooooooooooooooooooooooooooooooooooooooooooo#######........................",
    "................#######oooo#####oooo####ooo+ooo+ooooooooooo+ooo+ooo########+ooo+ooo+o########......................",
    "................##o###ooooo####oooo#####oooooooooooooooooooooooo#############ooooooooo########.....................",
    "...............#######ooo#####ooo######oo+ooo+ooo+ooooooo+ooo+################ooo+ooo+#########....................",
    "..............#######ooo#####ooo#######oooooooooooooooooooooo######o#########oooooooooo#########...................",
    "..............######ooo#####ooo###o###o+ooo+ooo+ooooooooooo+#####oo+####o##+ooo+ooo+ooo+#########..................",
    ".............######oooo####ooo###o####ooooooooooooooooooooo####oooo#########oooooooooooooo########.................",
    "............######ooo#####ooo###oo####ooo+ooo+ooooooooooo+oo##ooo+oo#######oo+ooo+ooo+ooo+o#########...............",
    "...........######ooo#####oo####ooo###o#ooooooooooooooooooooooooooooo#######ooooooooooooooooo#########..............",
    "...........#####oooo####oo####ooo#####o+ooo+ooooooooooo+ooo+ooo+ooo+o#####o+ooo+ooo+ooo+ooo+o#########.............",
    "..........#####ooooo###oo####oooo####oooooooooooooooooooooooooooooooooo#oooooooooooooooooooooo#########............",
    "..........####ooooo###oo####oooo####o#ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o#########...........",
    ".......#######oooo###oo####ooo######oo#ooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooo########..........",
    "......#######oooo####o####ooo#######o#o+ooo+ooooooooooo+ooo+ooo+ooo###o+ooo+ooo+ooo+ooo+ooo+ooo+oo#########........",
    "......###o##oooo####o####ooo#######ooooooooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooooo#########.......",
    "......##o###ooo####oo###ooo####o####o#ooo+ooo+ooooooo+ooo+ooo+ooo+###+ooo+ooo+ooo+ooo+ooo+ooooooo+oo#########......",
    "......#####ooo#o##oo###ooo####o####ooo#ooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooo#oooo#########.....",
    "......##o###o#o###o###ooo####oo#####o#o+ooo+ooooooooooo+ooo+ooo+##o#ooo+ooo+ooo+ooo+ooo+ooooooo###o+oo#########....",
    "......###########o###oooo###ooo###oooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooo####oooooo########...",
    "......##########o###oooo###ooo####o#o#ooo+ooooooooooo+ooo+ooo+####ooo+ooo+ooo+ooo+ooo+ooo+ooo####+ooo+o#o########..",
    "......#############oooo###ooo######ooo#ooooooooooooooooooooo#o#o#oooooooooooooooooooooooooooo###oooooo#ooo########.",
    "......##o###o##o##ooooo###oo######o#o#o+ooo+ooooooooooo+ooo###o#ooo+ooo+ooo+ooo+ooo+ooo+ooo+###+ooo+o#o#o#o#######.",
    "......###ooo#####ooooo###ooo######oooooooooooooooooooooo#o#o#o#oooooooooooooooooooooooooooo###oooooooooooooo#######",
    "......##o#o######oooo###ooo##o####o#o#ooo+ooooooooooo+#######+ooo+ooo+ooo+ooo+ooo+ooo+oooo####ooo+o#o#o#o#o#o######",
    "......###o#o####oooo###ooo##oo###o#ooo#ooooooooooooooooo#o#ooooo##ooooooooooooooooooooooo####ooooo#oo##ooo#oo######",
    "......##o#o####oooo###ooo##oo#####o#o#o+ooo+ooooooooooo+ooo+ooo#######o+ooo+ooo+ooo+ooooo###ooo+o#o#####o#o#o######",
    "......###oo###ooooo###oo##ooo####ooooooooooooooooooooooooooooooo#########ooooooooooooooo###ooooooo#######oooo######",
    ".....###o#o##oooo####oo##oooo#####o#o#ooo+ooooooooooo##oo+ooo+o#############o+ooo+ooooo###ooo+o#o#o#####o#o#######.",
    "...####o#o##oooo####oo###ooo####oo#ooo#ooooooooooooo#o#ooooooo#######o##########oooooo####oooo#ooo#oo##ooo#o######.",
    ".#####o#o###ooo#o##oo###ooo#####o#o#o#o+ooo+ooooooo+##o+ooo+oo#########+o##########oo####oo+o#o#o#o#o#o#o#o#######.",
    "#####ooo#o#ooo#o###o###oooo#####oooooooooooooooooooo#o#ooooooo###########ooo############oooooooooooooooooooo######.",
    "##o#o#o#o###o#o###oo##oooo######o#o#o#ooo+ooooooooooo###o+ooo##############oo+oo##########o#o#o#o#o#o#o#o#o######..",
    "###o#o#o#########oo##oooo#######oo#ooo#ooooooooooooooo#oooooo#################ooooo##########o#ooo#ooo#ooo#######..",
    ".###o#o##########o##ooooo##o####o#o#o#o+ooooooooooo+o#o#ooo+oo##################ooo+oo########o#o#o#o#o#o#o######..",
    "..###ooo#####o##o##ooooo##oo###ooooooooooooooooooooooo#ooooooo######.#############oooooooo#####oooooooooooo#####...",
    "...###o#o###o##o###oooo###o#####o#o#o#o+o+ooooooooo+o###o+o+o+######...#############o+o#o#o#######o#o#o#o#######...",
    "....###o#o#o###o##oooo###oo####ooo#ooo#ooooooooooooooo#ooooooo#######....##############ooo#ooo#####ooo#ooo######...",
    ".....###o#o###o##oooo###ooo###o#o#o#o#o+ooooooooooo+##o+ooo+ooo#######.....#############o#o#o#o#####o#o#o#######...",
    ".....####ooo####oooo####ooo###oooooooooooooooooooooo#o#oo#oooooo######.......#############oooooo#####oooo######....",
    "......####o####oooo####oooo###o#o#o#o#o+ooooooooo+o+o##+o##+o+o+#######.........############o#o#o#####o########....",
    ".......#######oooo#o##oooo#####ooo#ooo#ooooooooooooo#o#ooo##ooooo#######..........##########oo#ooo############.....",
    "........#####oooo#o##oooo#####o#o#o#o#o+ooooooo+ooo###o+ooo#ooo+oo#######...........##########o#o#o###########.....",
    "........#####ooo#o###ooo#o###ooooooooooooooooooooooo#ooooooo#oooooo#######............########ooo############......",
    "......######ooo#####ooo#######o#o#o#o#o+ooooooo+o+o#o#o+o+o+o#o+o+o########............#####################.......",
    ".....######ooo#o###ooo#o#####o#ooo#ooo#ooooooooooo#o#oooooooo##ooooo#########...........##################.........",
    ".....#######o#o###ooooo#######o#o#o#o#ooooooooo+ooo##oo+ooo+oo##ooo+o#########............##############...........",
    ".....##########o#ooooo#o####oooooooooooooooooooooo#oooooooooooo##ooooo#########............###########.............",
    "......###########ooo########o#o#o#o#ooooooo+o+o+o###o+o+o+o+o+o+#+o+o+o#########............########...............",
    "......#######o##ooo##o#o####oo#ooo#ooooooooooooo#o#oooooooooooooo#ooooooo#########............####.................",
    ".......########oooo###o#####o#o#o#o#ooo+ooo+ooo###o+ooo+ooo+ooo+oo#+ooo+o##########................................",
    "........######oooo#o#o#####ooooooooooooooooooooo#ooooooooooooooooo##ooooooo##########..............................",
    ".........#####ooo###########o#o#o#o#o#o+o+o+o+##o+o+o+o+o+o+o+o+o+o##+o#o#o###########.............................",
    "..........#####o#o#o#o#####ooo#ooo#ooo#ooooooo#ooooooooooooooooooooo#o#ooo#ooo##########...........................",
    ".........#########o#######o#o#o#o#o#o#o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o#o#o#o#o#o###########.........................",
    ".........########o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############.....................",
    ".........#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...................",
    "..........#######o###############################################################################..................",
    "...........######################################################################################..................",
    "............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    ".............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................",
    ".............####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.................",
    ".............#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.................",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...........#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######...............",
    "..........###########################################################################################..............",
    "..........######o#############################################################################o######..............",
    ".........#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.............",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.............",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####............",
    ".......####+##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##+####...........",
    "......###ooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo###..........",
    "......##ooo+o#####################################################################################o+ooo##..........",
    ".....###ooooooo#################################################################################ooooooo###.........",
    ".....##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##.........",
    ".....##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##.........",
    "....###+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+###........",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    "....####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####........",
    ".....###oo###########################################################################################oo###.........",
    ".....#####################################################################################################.........",
    "......###################################################################################################..........",
    ".......#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######...........",
    "........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............",
    ".........#############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########.............",
    "...........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...............",
    ".............###############o###o###o###o###o###o###o###o###o###o###o###o###o###o#################.................",
    "................#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################....................",
    "...................#########################################################################.......................",
    ".......................#################################################################...........................",
    "............................#######################################################................................",
    "....................................#######################################........................................",
    "......................................................###.........................................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40;
    const rise=t<14?Math.round(t*(14-t)/4):0;
    const xShift=Math.round(4*Math.sin(t*Math.PI/20));
    paint(carving,0,0,(x,y,col)=>{
      const sweep=Math.abs(x-carving.x+(y-carving.y)/2-8*(t-14));
      dot(x+xShift,y-rise,col==='+'&&sweep<5?'o':col);
    });
    return canvas;
  };
})();
return chessknight_mono;
},
function(){
const locationglobe_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ocean = { x: -2, y: -2, rows: [
    "..............................................................#..............................................................",
    "...................................................#######################...................................................",
    "...............................................###############################...............................................",
    "............................................##################o##################............................................",
    ".........................................##############o###o###o###o###o############.........................................",
    "......................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......................................",
    "....................................#########o###o###o###o###o###o###o###o###o###########....................................",
    "..................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................................",
    "................................#######o###o###o###o###o###o###o###o###o###o###o###o#########................................",
    "...............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............................",
    ".............................########o###o###o###o###o###o###o###o###o###o###o###o###o###o######.............................",
    "............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............................",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###########..........................",
    ".........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "........................#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########........................",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......................",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o############.....................",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    "...................######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################...................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o################.................",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "...............######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################...............",
    "...............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###################..............",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "............#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###################............",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "...........####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o######################...........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..........###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####################..........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#########################........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".......######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########################.......",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "......#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###########################......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".....####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########################.....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".....######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o############################.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########################....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "...####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o##############################...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "...######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o############################...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###############################..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#################################..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".######o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.",
    ".######o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o####################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######################################",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####.",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o############################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####.",
    ".########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###.",
    ".##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o################################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####.",
    "..###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#################################################..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######..",
    "..#################o###o###o###o###o###o###o###o###o###o###o###o###o###o###################################################..",
    "..####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####..",
    "...######o###########o###o###o###o###o###o###o###o###o###o###o###o###o####################################################...",
    "...###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####...",
    "...####################o###o###o###o###o###o###o###o###o###o###o##########################################################...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######....",
    "....#######o#################o###o###o###o###o###o###o###o###o###########################################################....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o####....",
    ".....######o#######################o###o###o###o###o####################################################################.....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####.....",
    ".....###################################################################################################################.....",
    "......####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######......",
    "......#######o#########################################################################################################......",
    ".......###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###.......",
    ".......###############################################################################################################.......",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o####........",
    "........#######o#####################################################################################################........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#####.........",
    "..........#######o#################################################################################################..........",
    "..........####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o######..........",
    "...........#######################################################################################################...........",
    "............####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o######............",
    "............#######o#############################################################################################............",
    ".............#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######.............",
    "..............#######o#########################################################################################..............",
    "...............###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###...............",
    "...............########o######################################################################################...............",
    "................####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o####................",
    ".................########o##################################################################################.................",
    "..................####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o####..................",
    "...................##########o############################################################################...................",
    "....................####o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o####....................",
    ".....................##########o########################################################################.....................",
    "......................########o#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########......................",
    "........................###########o#################################################################........................",
    ".........................#######o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.........................",
    "..........................#############o###########################################################..........................",
    "............................######o###o#ooo###o###o###o###o###o###o###o###o###o###o###o###o######............................",
    ".............................##############o####################################################.............................",
    "...............................#########o###ooo#o###o###o###o###o###o###o###o###o###o#########...............................",
    "................................###############o#o###########################################................................",
    "..................................########o###o###ooooo###o###o###o###o###o###o###o########..................................",
    "....................................###################o#o###############################....................................",
    "......................................##########o###o###o#o#o###o###o###o###o##########......................................",
    ".........................................###########################################.........................................",
    "............................................##################o##################............................................",
    "...............................................###############################...............................................",
    "...................................................#######################...................................................",
    "..............................................................#.............................................................."
  ] };

  const land = { x: -3, y: 7, rows: [
    ".................................................................................##..................................................................................................................",
    "..............................................................................######.................................................................................................................",
    "...........................................................................##########................................................................................................................",
    "........................................................................##########o###...............................................................................................................",
    "......................................................................#########ooo#o###..............................................................................................................",
    "...................................................................#########o#o#o#o#o###.............................................................................................................",
    ".................................................................########ooo#ooo#ooo#o###............................................................................................................",
    ".............##..........#####..................................######o#o#o#o#o#o#o#o####............................................................................................................",
    "............#####.......##############.............##..........####ooooooooooooooooooo####................................................................##.........................................",
    "...........########....###################........####........####o#o#o#o#o#o#o#o#o#o#o####..............................................................######......................................",
    "..........###oo######.###ooo#o#############......#######.......###oo#ooo#ooo#oooooooooo###..............................................................##########...................................",
    ".........###o#o#o#######o#ooo#o#o#o#o#######...#####o####.......##o#o#o#o#o#o#ooo#ooo####...............................................########.......###o#########...........##########............",
    "........###ooooooo#####ooooooooooooooo#ooo###.#####ooo#####......#ooooooooooooooooooo###...............................................##################ooooo############################...........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####......##o#o#o#o#o#o#o#o####...............................................##################o#o#o#o#o##########################..........",
    ".......###oooooooooo#ooooooo#ooo#ooo#ooooooo###o#ooooooo#####.....#o#ooooooooooooooo###.............................................#####ooo#ooo#######ooooooooo#ooo###########o#ooo#ooo#####........",
    "......####ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#o###....##o#ooo#ooo#ooo#o###.................................##.........######o#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#####.......",
    ".....###oooooooooooooooooooooooooooooooooooooo#ooooooooooo#o###....#oooooooooooooo###.................................####.......######ooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...##o#o#o#o#o#o#o###................................#######.....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "...###oooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo###..###oooooooooooo###................................####o#####.####oo#ooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#o###....",
    "...###ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###########ooo#ooo#o###................................####o#o#########ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###...",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooooooooo###................................###oooooo######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###ooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooooooo###o#ooooooooooo###...............................####oo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooooooo#o###",
    ".###o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#####...............................#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o######..............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#########..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    ".....#oo#o###ooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooo###ooo####....................#.....###ooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo############.....",
    ".....###o#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###...................#o#...###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o########..........",
    "....###o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###...................#ooo#..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....................##o##..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "......###.###ooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooooo###....................#ooooo######ooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooooooo####.................",
    ".......#..####ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo###......................#oo#########ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo####................",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#o###.......................#ooo###o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "...........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.........................#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "...........###oooooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#o###########..........................###oooooo#ooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooo####.............",
    "............####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###...#####..........................####ooo#ooo#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o####..............",
    ".............#######oooooooooooooooooooooooooooooooooooooo#o###.................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "..............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "................######oooooooooooooooooooooo#ooo#ooo#o#######.................................####oooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooo####.................",
    "....................####o#ooo#ooo#ooo#o#o#####o#o#o#########.................................###o#ooo#ooo#o#o#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#####.....#.............",
    ".....................###oooooooooooooo#o#######ooo########..................................###ooooooooooo##ooooo######oooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....#o#............",
    ".....................###o#o#o#o#o#o#o###########o#####.....................................###o#o#o#o#########o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....#o#o#...........",
    "......................###ooooooooooo######...#######........................................######oo###############...###ooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooo###......#ooo#...........",
    ".......................###ooo#ooo#o#####......#####..........................................####.####o#o#o########...####ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o####.....##ooo##..........",
    "........................###ooooooo###..........###............................................##...#oooooooooo#oo###...####ooooooooooooooooooooooooooooooooooooooooooooooo####.......#ooo#...........",
    "........................####o#o#####..........###.................................................##o#o#o#o#o#o#o####...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......#o#o#...........",
    ".........................####oo######........#ooo#...............................................#oo#ooo#ooooooooo###....####ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#oo###........#o#............",
    "..........................######o#####.......#ooo#...........................................#..##o#o#ooo#ooo#ooo#o###....########o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o###.........#.............",
    "...........................######o#####.....#ooooo#.........................................####oooooooooooooooooooo#####..############ooooooooooooooo#ooooooooo#############........................",
    "............................######o#o####....#o#o#.........................................#####o#o#o#o#o#o#o#o#o#o#o######..###########o#o#o#o#o#o#o#o#o#o#o#o#############.........................",
    ".............................####ooo#o#####..#ooo#........................................###ooo#ooooooooooooooooooo#o########....#######ooooooooooo###ooooo#ooo###.#######..........................",
    "...............................###ooo#o#####..#o#........................................###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######......####ooo#ooo#o#####o#o#o#o#o###.................................",
    "................................##ooooooo####..#.........................................###oooooooooooooooooooooooooooooo########.....####ooooooo######ooooooooo###.................................",
    "...............................###o#o#o#o#o###....#####..................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....####o#o#o####.####o#o#o#o###.................................",
    "................................###o#ooooooo############................................###ooooooooooooooooooooo#ooo#ooo#ooooooo####.....####ooo####...####o#ooooo###..........#.....................",
    ".................................###o#ooo#o#o############...............................####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo####.....####o####.....####o#ooo####..#......#o#....................",
    "..................................#####ooooooo#####ooo####.............................####ooooooooooooooooooooooooooooooooooooooo###.....###o#o###......######ooo###.#o#....#ooo#...................",
    "...................................#####o#o#o#o#o#o#o#o####............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......###o###.........#####o#o###o#o#...#o#o#...................",
    "....................................#####ooo#ooooooooooo####..........................###ooooooooooooooo#ooo#ooo#ooooooooooooooo###.........#####...........#####oo###ooo#..#ooooo#..................",
    ".....................................###o#o#o#ooo#ooo#ooo#####........................####ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o###...........###..............########ooo##..#ooo#...................",
    "....................................###ooooooooooooooooooo#######.....................###o#ooooooooooooooooooooooooooooooooooo###.............#.................####.#ooo#...#ooo#...................",
    "...................................###o#o#o#o#o#o#o#o#o#o#o##########..................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................................##..#o#o#....###...##...............",
    "..................................###ooooooooooooooooooooooo#o#########.................###o#ooo#ooo#ooo#ooooooooooooooooooo####......................................#o#......#...####..............",
    "..................................####ooo#ooo#ooo#ooo#ooo#ooo#o#o#######.................###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o####........................................#..........######.............",
    "..................................###ooooooooooooooooooooooooooooo#oo####.................###ooooooooooooooooooooooooooooo####..........................................##......####oo###............",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.................###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................................######..#####o####............",
    "..................................###ooooooooooooooooooo#ooo#ooo#oooooo###..................###o#ooooooooooooooooooooooooo###........................................#############ooooo###...........",
    ".................................###o#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo####....................#######o#o#o#ooo#ooo#ooo#o#o####.......................................####o#######o#ooo#o###...........",
    ".................................###oooooooooooooooooooooooooooooooooo###.....................##########oooooooooooooooooo###......................................####ooo#oo##ooooooo####...........",
    ".................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......................#########o#o#o#o#o#o#o#o#o#o###..#................................#####o#o#o#o#o#o#o#o#o####..........",
    ".................................####ooooooooooo#ooo#ooo#ooooooooooooo###...........................#####ooooooooooo#ooo#oo###.#o#..............................#####ooooooooooooooo#ooo###..........",
    ".................................###o#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo###..............................####ooo#o#o#o#o#o#o#o####oo##............................#####o#ooo#ooo#ooo#o#o#o####..........",
    "..................................###o#oooooooooooooooooooooooooooooo###..............................###ooooooooooooooooo#####ooo#...........................###o#ooooooooooooooooooooo###..........",
    "...................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..............................####o#o#o#o#o#o#o#o#o###o#o#o#.........................###o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "....................................#####ooo#ooo#ooooooooooooooooooo###...............................###ooo#ooo#ooooooooo###.#ooo#.........................###o#ooooooooooo#ooo#ooo#ooo####.........",
    ".....................................#####o#o#ooo#ooo#ooo#ooo#ooo#o####...............................####o#o#o#o#ooo#ooo###..#oo##..........................###o#ooo#ooo#o#o#o#o#ooo#ooo###.........",
    "......................................#####ooooooooooooooooooo#ooo####................................###ooooooooooooooo###....#o#............................##oooooooooooooooooooooooooo###........",
    "........................................####o#o#o#o#o#o#o#o#o#o######..................................###o#o#o#o#o#o#o####.....#..............................#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".........................................####ooooooooooooooooo######...................................###ooooooooooooo###.....................................#oooo#ooo#ooo#ooooooooooo#o###........",
    "..........................................####ooo#ooo#ooo#ooo#####.....................................###ooo#ooo#ooo####......................................#o#o#o#o#o#ooo#ooo#ooo#o#o###.........",
    "..........................................###oooooooooooooooo###.......................................####oooooooooo###.......................................#oooooooooo#ooooooooooooo###..........",
    "..........................................####o#o#o#o#o#o#o#o###........................................####o#o#o#o####........................................#o#o#o#o#o###o#o#o#o#o#o###...........",
    "..........................................###ooooooooooo#ooo###..........................................####oooooo###........................................###ooo#oo#######oooooooo###............",
    "..........................................####ooo#ooo#o#o#o####...........................................####o#o####........................................###o#o#############o#ooo####............",
    "..........................................###ooooooooooooo#o###............................................####oo###..........................................############..#####o#oo###.............",
    "..........................................####o#o#o#o#o#o#o###...............................................######............................................########.......####o####...#..........",
    "..........................................###ooo#ooo#ooo#oo###................................................####..............................................###............#######...#o#.........",
    "..........................................####o#o#o#o#o#o####..................................................##................................................................####...##oo#........",
    "..........................................###oooooooooooo###......................................................................................................................##....#ooo#........",
    "..........................................####o#o#o#o#o####............................................................................................................................#o#o#o#.......",
    "..........................................###ooo#oooooo###..............................................................................................................................#ooo#........",
    "..........................................####o#o#ooo####...............................................................................................................................##oo#........",
    "..........................................###oooooooo###.................................................................................................................................#o#.........",
    "..........................................####o#o#o####...................................................................................................................................#..........",
    "..........................................###ooooooo###..............................................................................................................................................",
    "..........................................####ooo#o###...............................................................................................................................................",
    "..........................................###ooooo####...............................................................................................................................................",
    "..........................................####o#o#o###...............................................................................................................................................",
    "...........................................###ooooo###...............................................................................................................................................",
    "............................................####o####................................................................................................................................................",
    ".............................................###oo###................................................................................................................................................",
    "..............................................#######................................................................................................................................................",
    "...............................................#####.................................................................................................................................................",
    "................................................###..................................................................................................................................................",
    ".................................................#..................................................................................................................................................."
  ] };

  const cloud = { x: -2, y: 26, rows: [
    "..............................#.........................................................................................................................................................",
    "..........................####o####.....................................................................................................................................................",
    "......................#.##ooooooooo##...................................................................................................................................#...............",
    "....................##o#ooooooooooooo#..............................................................................................................................####o####...........",
    "...................#ooooooooooooooooo#..........................................................................................................................#.##ooooooooo##.........",
    ".................##ooooooooooooooooooo######..................................................................................................................##o#ooooooooooooo#........",
    "................#ooooooooooooooooooooooooooo#................................................................................................................#ooooooooooooooooo#........",
    "...............#ooooooooooooooooooooooooooooo#.............................................................................................................##ooooooooooooooooooo######..",
    "...............#ooooooooooooooooooooooooooooo#............................................................................................................#ooooooooooooooooooooooooooo#.",
    "...............#ooooooooooooooooooooooooooooo#...........................................................................................................#ooooooooooooooooooooooooooooo#",
    "................#ooooooooooooooooooooooooooo#............................................................................................................#ooooooooooooooooooooooooooooo#",
    ".................###########################.............................................................................................................#ooooooooooooooooooooooooooooo#",
    "..........................................................................................................................................................#ooooooooooooooooooooooooooo#.",
    "...........................................................................................................................................................###########################..",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    ".............#..........................................................................................................................................................................",
    ".........####o####......................................................................................................................................................................",
    ".....#.##ooooooooo##....................................................................................................................................................................",
    "...##o#ooooooooooooo#...................................................................................................#...............................................................",
    "..#ooooooooooooooooo#...............................................................................................####o####...........................................................",
    ".#ooooooooooooooooooo#..........................................................................................#.##ooooooooo##.........................................................",
    "#ooooooooooooooooooooo#.......................................................................................##o#ooooooooooooo#........................................................",
    ".#ooooooooooooooooooooo#.....................................................................................#ooooooooooooooooo#........................................................",
    "..#oooooooooooooooooooo#...............................................................................######ooooooooooooooooooo##########..............................................",
    "...#ooooooooooooooooooo#..............................................................................#ooooooooooooooooooooooooooooooooooo#.............................................",
    "....#ooooooooooooooooo#..............................................................................#ooooooooooooooooooooooooooooooooooooo#............................................",
    ".....#################...............................................................................#ooooooooooooooooooooooooooooooooooooo#............................................",
    ".....................................................................................................#ooooooooooooooooooooooooooooooooooooo#............................................",
    "......................................................................................................#ooooooooooooooooooooooooooooooooooo#.............................................",
    ".......................................................................................................###################################..............................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    "........................................................................................................................................................................................",
    ".................................................................#......................................................................................................................",
    ".............................................................####o####..................................................................................................................",
    ".........................................................#.##ooooooooo##................................................................................................................",
    ".......................................................##o#ooooooooooooo#...............................................................................................................",
    "......................................................#ooooooooooooooooo#...............................................................................................................",
    "..............................................########ooooooooooooooooooo############...................................................................................................",
    ".............................................#ooooooooooooooooooooooooooooooooooooooo#..................................................................................................",
    "............................................#ooooooooooooooooooooooooooooooooooooooooo#.................................................................................................",
    "............................................#ooooooooooooooooooooooooooooooooooooooooo#.................................................................................................",
    "............................................#ooooooooooooooooooooooooooooooooooooooooo#.................................................................................................",
    ".............................................#ooooooooooooooooooooooooooooooooooooooo#..................................................................................................",
    "..............................................#######################################..................................................................................................."
  ] };

  const shine = { x: 11, y: 17, rows: [
    "............................oo..",
    ".........................oooooo.",
    ".......................ooooooooo",
    ".....................oooooooooo.",
    "....................oooooooooo..",
    "..................oooooooooo....",
    ".................ooooooooo......",
    "................oooooooo........",
    "...............ooooooo..........",
    "..............oooooo............",
    ".............oooooo.............",
    "............oooooo..............",
    "...........ooooo................",
    "..........ooooo.................",
    ".........oooooo.................",
    "........oooooo..................",
    "........ooooo...................",
    ".......ooooo....................",
    "......oooooo....................",
    "......ooooo.....................",
    ".....oooooo.....................",
    ".....ooooo......................",
    "....ooooo.......................",
    "....ooooo.......................",
    "...ooooo........................",
    "...ooooo........................",
    "..oooooo........................",
    "..ooooo.........................",
    "...ooo..........................",
    "....o...........................",
    "..o.............................",
    ".ooo............................",
    ".ooo............................",
    "ooo.............................",
    "ooo.............................",
    ".o.............................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%96;
    paint(ocean);
    const delay=Math.round(10*Math.sin(t*Math.PI/48));
    for(let y=-54;y<=54;y++){
      const r=Math.sqrt(55**2-y*y);
      const ground=land.rows[60+y-land.y],mist=cloud.rows[60+y-cloud.y];
      for(let x=-Math.floor(r);x<=r;x++){
        const u=(Math.round(48+Math.asin(x/r)*96/Math.PI)+192-2*t)%192;
        const a=ground?.[u-land.x],b=mist?.[(u+delay+192)%192-cloud.x];
        const col=b&&b!=='.'?b:a;
        if(col)dot(60+x,60+y,col);
      }
    }
    paint(shine);
    return canvas;
  };
})();
return locationglobe_mono;
}
]);
