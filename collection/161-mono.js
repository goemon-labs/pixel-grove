window.pixelBatch("161-mono",[
function(){
const fisher_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fisher = { x: -3, y: -1, rows: [
    ".......................................###.................................................",
    "..............................#####################........................................",
    "..........................#############################....................................",
    ".......................###################################.................................",
    ".....................#######################################...............................",
    "...................#############o#o#o#o#o#o#o#################.............................",
    ".................##########o#o#o#o#ooooooooo#o#o#o#o#o##########...........................",
    "...............#########o#o#o#ooooooooooooooo#####################.........................",
    "..............#########o#o#ooooooooooooooooo#o#o#o#o#o#o#o#########........................",
    ".............#######o#o#ooooooooooooo#o#o#o#o#######################.......................",
    "............#######o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "...........#######o#ooooooooo#o#o#o#o#o#o#o#o#########################.....................",
    "..........#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................",
    ".........#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o###########################...................",
    "........#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    "........######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o############################..................",
    ".......######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    ".......#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################.................",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################................",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "......#####################################################################................",
    "......#####################################################################................",
    ".....########################################################################..............",
    ".....######################################o####################################...........",
    "....##################o###o###o###o###o###o###o###o###o###o###o####################........",
    "...############o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o############.......",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    "######o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o########....",
    "#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######....",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "..########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########......",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.......",
    "....####################o###o###o###o###o###o###o###o###o###o###o##################........",
    "....#####o#o###############################o###########################oooo#####...........",
    "....##############o#o#o##############################################ooooooo#####..........",
    "....#####o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o######ooooooooo####..........",
    "....################o#o#o#o#o#o#o#o#o#o#o#o#o######################oooooooooo#####.........",
    "....#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo#oooo#ooooooo####.........",
    "...#####################o#o#o#o#o#o#o#o#o#o#o################ooooooo#####ooooo####.........",
    "...######o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo#####ooooo####.........",
    "...#############################o#o#o#o#o#o#o############oooooooooo###ooo#oooo####.........",
    "....#####o#o#o#o#o####################################ooooooooooooo###ooo#oooo#####........",
    "....##############################################o##oooooooooooooo###ooo#ooooo####........",
    "....#####o###o###o################oooooo#ooo####ooo##ooooooooooooo#########ooo#####........",
    "....#############################oooooooooo###########ooooooooooooo#######oooo####.........",
    "....#####o#o#o#o#o###############ooooooooooo#########oooooooooooooo#######oooo####.........",
    "....##########################o##ooooooooooo#########oooooooooooooo#######oooo####.........",
    ".....####o###o###o#########ooooo##oooooooooo#########oooooooooooooooooo##ooooo####.........",
    ".....#####################o#o#o##oooooooooooo#ooo###oooooooooooooooo#####oooo#####.........",
    "......#####o#o#o#o######ooooooo##ooooooooo#ooo#####ooooooooooooooooooo#oooooo####..........",
    "......##################o#o#o#o##oooo#o#o#o#oooo#ooooooooooooooooooooooooooo#####..........",
    ".......######o###o#####ooooooo##oooo#o#o#o#oooooooooooo#oooooooo#oooooooooo#####...........",
    "........##################o####oooo#o#o#oooooooooooooo###ooooo####oooooooo######...........",
    "........#######o#o#o#o########ooooooooooooooooooooooooo##########oooooooo######............",
    ".........####################ooooooooooooooooooooooooooo########oooooooo######.............",
    "..........#######o###o###o####ooooooooooooooooooooooooooo######oooooooo######..............",
    "...........#####################ooooooooooooooooooooooooooo#ooooooooo#######...............",
    "............#######o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo#########..............",
    ".............######################ooooooooooooooooooooooooooooooo############.............",
    ".............############o###o########ooooooooooooooooooooooooo###############.............",
    "..............############################ooooooooooooooooo###################.............",
    "...............######o#######o#o#o#o#o############o############ooo###############..........",
    "................####o#o#o###################################o#o#o#o###############.........",
    ".................####ooo#ooo#############o#############o#ooo#ooo#ooo###############........",
    "..................####o#o#o#o#o#####################o#o#o#o#o#o#o#o#########o######........",
    "...................######o#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#########o#o#####........",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.......",
    "...........###########oo###########o#ooo#ooo#ooo#ooo#ooo#oo##############o#o#o#o####.......",
    ".........#############o#o#o#o#o#o#######o#o#o#o#o#o#o###################o###o#######.......",
    "........##################ooooooooooo########o#ooo################oo###o#o#o#o#######......",
    ".......#####################o#o#o#o#o#o#####################o#o#o#o###################.....",
    "......#######ooo#ooo#ooo#o###oooooooooooo#################oooooooo###o#o#o#o#o###ooo####...",
    "......####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#################o#o#o###o###o###o###o#o#o####..",
    ".....#####oooooooooooooooooo##ooooooooooooooo########oo##o##oooo###o#o#o#o#o###oooooooo###.",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#########ooo###o###############o#o#o#o#o####",
    ".....####ooo#ooo#ooo#ooo#ooo###ooooooooooooooooo#####oo##o##ooo####o#o#o#o###oooooooooooo##",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oo######o#####o#######o###o###o#o#o#o#o#o#o##",
    ".....####oooooooooooooooooooo##ooooooooooooooooo#####oooo#ooo####o#o#o#o####oooooooooooo###",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oo######o#o#o#################o#o#o#o#o#o###.",
    ".....####ooo#ooo#ooo#ooo#ooo###ooooooooooooooooo#####oooooo####o#o#o#o####oooooooooooo###..",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oo######o#o#######o###o#####o#o#o#o#o#o###...",
    ".....####oooooooooooooooooooo##ooooooooooooooooo#####oooo##########o####ooooooooooooo###...",
    ".....###########################o#o#o#o#o#o#o#oo######o#######o#########o#o#o#o#o#o####....",
    ".....##########################ooooooooooooooooo#####oo####o#ooo#o####ooooooooooooo###.....",
    ".....###########################o#o#o#o#o#o#o#oo##########o#o#o#o#o###o#o#o#o#o#o#o##......",
    ".....####oooooooooooooooooooo##ooooooooooooooooo#####o#####ooo#ooo###ooooooooooooo###......",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oo##########o#o#o#o#o###o#o#o#o#o#o###.......",
    ".....####ooo#ooo#oo##ooo#ooo###ooooooooooooooooo#########ooo#ooo#ooo##oooooooooo###........",
    ".....#####o#o#o#########o#o###o#o#o#o#o#o#o#o#oo##########o#o#o#o#o###o#o#o#o#o###.........",
    "......####ooo######o######oo##oooooooooooooooooo#######o###ooo#ooo###ooooooooooo##.........",
    "......#########ooooooooo######o#o#o#o#o#o#o#o#oo##########o#o#o#o#o###o#o#o#o#o###.........",
    ".......#######ooooooooooo###oooooooooooooooooooo#####o#o###o#ooo#o##oooooooooooo##.........",
    "........##o##ooooooooooooo##o#o#o#o#o#o#o#o#o#oo####o###o#####o#####o#o#o#o#o#o###.........",
    ".......######ooooooooooooo##oooooooooooooooooooo###o#o#o#o########oooooooooooooo###........",
    ".......#####ooooooooooooooo###o#o#o#o#o#o#o#o#oo################o#o#o#o#o#o#o#o#o##........",
    ".......##o###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#####o#o#####o#o#o#o#o#o#o#o#o#o###........",
    ".......###o##ooooooooooooo##o#o#o#o#o#o#o#o#o#oo############o#o#o#o#o#o#o#o#o#o#o##........",
    ".......##o####ooooooooooo###oo#ooo#ooo#ooo#ooo#o###########ooo#ooo#ooo#ooo#ooo#oo##........",
    "......####o####ooooooooo####o#o#o#o#o#o#o#o#o#oo########o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "......###o#o#######o#######o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.......",
    "......##o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "......##oo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##.......",
    "......##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "......##############################################################################.......",
    ".......############################################################################........",
    "................###########oooooooo###########.#############oooooooo###########............",
    "................##########o###################..###############################............",
    "................#########o####################...########oo####################............",
    "................########o#####################...#######o######################............",
    "................##############################...##############################............",
    "................##############################...##############################............",
    "................##############################...##############################............",
    "................##############################...##############################............",
    "................######oooooooooooooooo########...######oooooooooooooooo########............",
    "................##############################...##############################............",
    ".................############################.....############################.............",
    ".................############################.....############################.............",
    "..................##########################.......##########################..............",
    "...................########################.........########################...............",
    ".....................####################.............####################................."
  ] };

  const hand = { x: 57, y: 66, rows: [
    ".............#.............",
    "........###########........",
    "......###############......",
    ".....########o########.....",
    "....######ooo#ooo######....",
    "...#####ooooo#oooooo####...",
    "..####o#ooo#o#o#ooo#o####..",
    "..###oo#ooooo#oooooooo###..",
    ".###o#o#o#ooo##oo#ooo#o###.",
    ".###oooo#ooooo#oooooooo###.",
    ".###ooo##oo#oo##ooo#ooo###.",
    "###ooooo#ooooo#ooooooooo###",
    ".###o#oo##ooo##oo#ooo#o###.",
    ".###ooooooooooooooooooo###.",
    ".###ooo#ooo#ooo#ooo#ooo###.",
    "..###ooooooooooooooooo###..",
    "..####ooo#ooo#ooo#ooo####..",
    "...####ooooooooooooo####...",
    "....#####oo#ooo#oo#####....",
    ".....########o########.....",
    "......###############......",
    "........###########........",
    ".............#............."
  ] };

  const float = { x: 102, y: 67, rows: [
    "............#............",
    "..........#####..........",
    ".........#######.........",
    ".........#######.........",
    "........#########........",
    "........#########........",
    "........#########........",
    ".......###########.......",
    "......######o######......",
    ".....####o###o######.....",
    "....####ooo#o#o#o####....",
    "...####ooooo###o######...",
    "...###ooooo#o#o#o#o###...",
    "..###ooooo###o###o#####..",
    "..####ooo#o#o#o#o#o####..",
    ".######o###o###o###o####.",
    ".###o#o#o#o#o#o#o#o#o###.",
    ".####o###o###o###o######.",
    ".###o#o#o#o#o#o#o#o#o###.",
    ".######o###o###o###o####.",
    ".###o#o#o#o#o#o#o#o#o###.",
    "#####o###o###o###o###o###",
    ".#######################.",
    ".###ooooooooooooooooo###.",
    ".###ooooooooooooooooo###.",
    ".###ooooooooooooooooo###.",
    ".###ooooooooooooooooo###.",
    ".####ooooooooooooooo####.",
    "..###ooooooooooooooo###..",
    "..###o#o#o#o#o#o#o#o###..",
    "...###ooooooooooooo###...",
    "...####o#ooo#ooo#o####...",
    "....####ooooooooo####....",
    ".....####o#o#o#o####.....",
    "......######o######......",
    ".......###########.......",
    "........#########........",
    "........#########........",
    "........#########........",
    "........#########........",
    ".........#######.........",
    ".........#######.........",
    "..........#####..........",
    "............#............"
  ] };

  const nib = { x: -2, y: -2, rows: [
    "..#..",
    ".###.",
    "#####",
    ".###.",
    "..#.."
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
    const t=frame%56;
    const pull=(1-Math.cos(t*Math.PI/28))/2;
    const tip=40-Math.round(27*pull), lift=Math.round(42*pull);
    paint(fisher);
    for(let i=0;i<=110;i++){
      const u=i/110;
      const x=74+Math.round(40*u);
      const y=Math.round(77*(1-u)+tip*u-105*u*(1-u));
      paint(nib,x,y);
    }
    for(let y=tip;y<=76-lift;y++){
      dot(114,y,'#');dot(115,y,'#');
    }
    paint(float,0,-lift);
    paint(hand);
    return canvas;
  };
})();
return fisher_mono;
},
function(){
const ghost_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sheet = { x: -1, y: 4, rows: [
    "....................................................######################...................................................",
    "................................................##############################...............................................",
    ".............................................###################################.............................................",
    "...........................................##########oooooooooooooooooooo##########..........................................",
    "........................................#########oooooooooooooooooooooooooooo########........................................",
    ".......................................#######ooooooooooooooooooooooooooooooooo#######.......................................",
    ".....................................#######oooooooooooooooooooooooooooooooooooooo######.....................................",
    "....................................#####ooooooooooooooooooooooooooooooooooooooooooo#####....................................",
    "..................................######ooooooooooooooooooooooooooooooooooooooooooooo######..................................",
    ".................................#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####.................................",
    "................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####................................",
    "...............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...............................",
    "..............................####ooooooooooooooo#o#o#o#o#ooooooooooooooooooooooooooooooooo####..............................",
    ".............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............................",
    "............................####ooooooooooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooo####............................",
    "...........................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........................",
    "..........................####o#ooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo####..........................",
    "..........................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........................",
    ".........................####oo#ooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........................",
    "........................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........................",
    "........................####o#o#ooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........................",
    ".......................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......................",
    ".......................###o#ooo#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......................",
    ".......................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###......................",
    "......................####o#o#o#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....................",
    "......................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....................",
    "......................###oo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....................",
    ".....................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....................",
    ".....................###o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....................",
    ".....................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo####...................",
    "...........#########.###ooo#ooo#o#ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooo#######ooooooo###...................",
    "........################oooooooooooooooooooooooooooo#######ooooooooooooooooooooooooooooo#########oooooo###...................",
    "......##################o#o#o#o#oooooooooooooooooo###########oooooooooooooooooooooooooo###########ooooo###...................",
    ".....#######ooooooo#####ooooooooooooooooooooooooo#############oooooooooooooooooooooooo#############oooo####....#########.....",
    "....#####oo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#############oooooooooooooooooooooooo#############oooo####..############....",
    "...####ooooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooooooo###############oooo##################...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#################ooooooooooooooooooooo#######ooo#####ooo#########o#o#o#o####..",
    "..###oooooooooooooooooooooooooooooooooooooooooo#################ooooooooooooooooooooo#######ooo#####oooo######oooooooooo####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo########ooo######ooooooooooooooooooooo#######ooo#####ooo#####ooo#ooo#ooo#o###.",
    ".###ooooooooooooooooooooooooooooooooooooooooooo########ooo######oooooooooooooooooooo#################ooo###oooooooooooooo####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo########ooo######ooooooooooooooooooooo###############ooo###o#o#o#o#o#o#o#o####",
    ".###oooooooooooooooooooooooooooooooooooooooooo###################oooooooooooooooooooo###############oooooooooooooooooooooo###",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#################ooooooooooooooooooooo###############ooo#ooo#ooo#ooo#ooo#oo###",
    ".###ooooooooooooooooooooooooooooooooooooooooooo#################ooooooooooooooooooooo###############oooooooooooooooooooooo###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#################oooooooooooooooooooooo#############oooo#o#o#o#o#o#o#o#o#o####",
    ".###ooooooooooooooooooooooooooooooooooooooooooo#################oooooooooooooooooooooo#############ooooooooooooooooooooooo###",
    ".###ooo##oo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#################ooooooooooooooooooooooo###########ooooo#ooo#ooo#ooo#ooo#oo###",
    ".###ooo###oooooooooooooooooooooooooooooooooooooo###############ooooooooooooooooooooooooo##ooo####ooooooooooooooooooooooooo###",
    ".#####o#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#############ooooooooooooooooooooooooooo#######ooooooo#o#o#o#o#o#o#o#o#o####",
    "..###ooo###oooooooooooooooooooooooooooooooooooooo#############oooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooo###.",
    "..####o#o###ooo#ooo#ooo#ooo#ooo#oooooooooooooooooo###ooo#####oooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo##oo#o###.",
    "...###ooo####ooooooooooooooooooooooooo#ooo#ooo#ooooo#######ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oooooooo##ooo####.",
    "...#####o#######o#o#o#o#o#o#o#o#ooooo###o###o###ooooooo#ooooooooooooooooooooooooooooooooooooooooo###o###o###o#o#o#o#o#o####..",
    "....###oooo######ooooooooooooooooooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo##oooo#o#o#o#o#o#oooooooo#ooo####..",
    "....####ooo#o#######ooo#ooo#ooo#ooooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooo######ooooo#ooo#o#o#o#ooo#oo##ooo###...",
    ".....####ooooo##########oooooooooooo#o#o#o#o#o#oooooooooo###oooooooooooooooooooooo##########oooo#o#o#o#o#o#oooooo#oooo####...",
    "......####o#o#o###############o#ooo#o#o#o#o#o#ooooooooooo########ooooooooo#################oooo#o#o#o#o#o#o#o#o###o#o####....",
    ".......####oooooooo###########oooooo#ooo#ooo#ooooooooooooo#################################ooooo#ooo#ooo#oooooo##oooo###.....",
    "........#####oo#ooo#ooo######oo#oooooooooooooooooooooooooo#################################oooooooooooo#ooo#oo##ooo#####.....",
    ".........######oooooooooooooooooooooooooooooooooooooooooooo###############################ooooooooooooooooooo##oooo####......",
    "..........########o#o#o#o#o#o#o#oooooooooooooooooooooooooooo##############################ooooooooooooo#o#o###o#o#####.......",
    "............#######ooooooooooooooooooooooooooooooooooooooooo#############################ooooooooooooooooo##oooo#####........",
    "..............######ooo#ooo#ooo#ooooooooooooooooooooooooooooo############################oooooooooooooo#o###ooo#####.........",
    "................###ooooo#ooooooooooooooooooooooooooooooooooooo##########################oooooooooooooooo##ooo######..........",
    "................####o#o#o#o#o#o#oooooooooooooooooooooooooooooo#########################ooooooooooooooo##o########............",
    "................###oooooooooooooooooooooooooooooooooooooooooooo#######################ooooooooooooooo##ooo######.............",
    "................####ooo#o#o#ooo#oooooooooooooooooooooooooooooooo#####################oooooooooooooooooo#oo####...............",
    "................###ooooo#ooooooooooooooooooooooooooooooooooooooooo##################oooooooooooooooooooooo###................",
    "................####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo################oooooooooooooooooooo#o####................",
    "................###ooooooo#oooooooooooooooooooooooooooooooooooooooooo############ooooooooooooooooooooooooo###................",
    "................####ooo#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#######ooooooooooooooooooooooooo#oo###................",
    "................###ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###................",
    "................####o#o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####................",
    "...............####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###................",
    "...............###o#ooo#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo###................",
    "...............###oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###................",
    "...............###o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo####................",
    "...............###oooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "...............###o#o#o#o#o#ooo#ooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo###...............",
    "..............####oooooo#ooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...............",
    "..............####o#o#o#o#ooo#ooo#ooo#ooo#o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...............",
    "..............###ooooo#ooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    ".............####oo#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo####..............",
    ".............###oooo#ooo#ooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "............####o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#oo####.............",
    "............###ooooooo#ooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooo###.............",
    "............####ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o###.............",
    "...........####ooooo#ooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    "...........###o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo####............",
    "..........####oooo#ooo#ooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooo####...........",
    ".........####oo#ooo#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo###...........",
    ".........###oooooooo#ooooooooooooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "........####o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o####..........",
    "........###ooooooo#ooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooo####.........",
    ".......#####o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o####........",
    "......####oo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooooooo#o###........",
    ".....#####o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.......",
    ".....###oo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####......",
    "....####o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.....",
    "...####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo###########o#ooo#ooo#ooo#ooo#ooo#ooo####.....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#######..########ooo#ooo#ooo#ooo#ooo#ooo####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####........########o#o#o#o#o#o#o#o#o#o#o###...",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...........######oo#ooo#ooo#ooo#ooo#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o######....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............######o#o#o#o#o#o#o#o######....",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#####........######o#ooo#ooo#ooo#ooo#ooo#ooo#####.................#######ooo#ooo#oo#######.....",
    "..####o#o#o#o#o#o#o#o#o#o#o######............#####o#o#o#o#o#o#o#o#o#o#o#o#####...................######################......",
    "...####o#ooo#ooo#ooo#ooo#o######..............#####o#ooo#ooo#ooo#ooo#ooo#####......................##################........",
    "....######o#o#o#o#o#o#o########.................######o#o#o#o#o#o#o#o#o#####..........................############...........",
    ".....#######oo#ooo#o#########....................######ooo#ooo#ooo#ooo#####..................................................",
    "......#####################.......................######o#o#o#o#o#o#o#####...................................................",
    "........#################...........................######oo#ooo#oo######....................................................",
    "...........##########................................###################.....................................................",
    ".......................................................###############.......................................................",
    ".........................................................###########........................................................."
  ] };

  const tongue = { x: 61, y: 63, rows: [
    "...........###.............",
    "......#############........",
    "..###################......",
    ".#######o#o###o#o######....",
    ".##o#o#o#o#####o#o#o####...",
    ".#####o###o###o###o######..",
    ".##o#o#o#o#####o#o#o#o###..",
    ".###o#o#o#o#####o#o#o#o###.",
    ".##o#o#o#o#o###o#o#o#o#o##.",
    ".#####o###o#######o###o###.",
    ".##o#o#o#o#o###o#o#o#o#o##.",
    ".###o#o#o#o#####o#o#o#o####",
    ".##o#o#o#o#o#####o#o#o#o###",
    ".#####o###o#######o###o####",
    ".##o#ooo#o#o#####o#o#o#o###",
    ".###ooooo#o#o###o#o#o#o###.",
    "###o#ooo#o#o#o#o#o#o#o#o##.",
    "##o###ooo#o###o###o###o###.",
    "###o#ooooo#o#o#o#o#o#o#o##.",
    ".###o#ooo#o#o#o#o#o#o#o###.",
    ".##o#o#o#o#o#o#o#o#o#o####.",
    ".#####o###o###o###o###o##..",
    "..###o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#o#o####...",
    "....######o###o###o####....",
    ".....####o#o#o#o######.....",
    "......##############.......",
    "........##########........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 21, 1, 1);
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
    const t=frame%48, a=t*Math.PI/24;
    const bob=Math.round(4*Math.sin(a));
    paint(sheet,0,0,(x,y,col)=>{
      const wave=Math.round(Math.max(0,y-60)*Math.sin(2*a+y/11)/8);
      dot(x+wave,y+bob,col);
    });
    const length=Math.round(26*Math.max(0,Math.sin(a)));
    paint(tongue,0,0,(x,y,col)=>{
      const row=y+length-26;
      if(row>=65)dot(x,row+bob,col);
    });
    return canvas;
  };
})();
return ghost_mono;
},
function(){
const raccoon_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const raccoon = { x: -2, y: 0, rows: [
    ".................................................###....................................................###....................",
    "............................................#############..........................................#############...............",
    ".........................................###################....................................###################............",
    "........................................#####################..................................#####################...........",
    "......................................#########################..............................############o############.........",
    ".....................................#########o#o#o#o#o#########.....###############################o#o#o#o#o#o########........",
    "....................................#######o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o########.......",
    "...................................#######ooo#ooo#ooo#ooo#oo####################################o#ooo#ooo#ooo#ooo#o######......",
    "..................................#######o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o######.....",
    "..................................######o#o#o#o#o###o#o#o#o#o###############ooo#ooo#ooo#o#########o#o#o#o#o#o#o#o#o#o#####.....",
    ".................................######o#o#o#o#########o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#####....",
    "................................######ooo#oo###################oooooooooooooooooooooooooooooooooo###############o#ooo#o#####...",
    "................................#####o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o######...",
    "................................####o#o#o#################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############o#o#o#####...",
    "...............................######o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#####..",
    "...............................####oo#ooo######oooo###oooooooooooooooooooooooooooooooooooooooooooooooooo###oo######oo#ooo####..",
    "...............................####o#o#o######oo#####o#o#o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o#o####ooo######o#o#####..",
    "...............................#####o#o######o######ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo###oo####o#o#o####..",
    "...............................####o#o#o####o######o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#####o#o#####..",
    "..............................#####oo#oo#########oooooooooooooooooooooooo#o#ooo#o#ooo#o#ooooooooooooooooooooo#######o#ooo#####.",
    "..............................#####o#o###########o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#####o#o#o#o#o#o#o#o#o#o#o#######o#o#o####.",
    "..............................######o#o#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo######o#o#o#####.",
    "...............................####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####..",
    "...............................####oo#oo######o#ooooooooooooooooooooooooooo#ooooo#ooooo#oooooooooooooooooooooooo####o#ooo####..",
    "...............................####o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####..",
    "...............................#####o#o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o####..",
    "...............................######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "................................####o#o###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo####...",
    "................................#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    "................................########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#####...",
    ".................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "..................................######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".................................########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "................................######o#o#o#o#o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#oo#####....",
    "................................#####o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#oooooooooo##ooooo#o#o#o#o######...",
    "...............................#####o#o#o#o#o#o#ooooooooooooooooooooooo#ooooooooooooooooooooooooooo##########oooooooooo######..",
    "...............................######o###o###o##ooooooooooooooo############o#o#o#o#o#o#o#oooooooo##############ooo#o#o#o######.",
    "...............................#####o#o#o#o#o#oooooooooooooo########o###o####oo#ooo#ooo#oooooooo########o########oo#ooo#o#####.",
    "..............................#####o#o#o#o#o#oooooooooooo################o###ooo#o#o#o#oooooooo###########o#######oo#o#o######.",
    "..............................######o#o#o#o#oooooooooooo##########o#o#ooooooo#ooooooooooooooo#######o#o#ooooo######oooo#######.",
    ".............................########o###o##oooooooooo#################ooooo###ooooo#oooooooo###########ooooo################..",
    ".............................#####o#o#o#o#oooooooooo################o#ooooooo###oooooooooooo########o##ooooooo##############...",
    ".............................####o#o#o#o#oooooooooo####################ooooo#####oooooooooo#############ooooo###############...",
    ".............................#######o#o#o#ooooooo#################o#o#ooooooo#####oooooooo########o#o#o#ooooo#o#######o######..",
    "..............................###########ooooo###########################o#########ooooooo################o############o#####..",
    ".............................#########o#o###########################o###o###o#######ooooo###########o###o###o########oo#o#####.",
    "............................#######o#o#o#o###########################################ooo#############################o#o#######",
    "...........................#######o#o#o#ooo#######################o#o#o#o#o#o#########o###########o#o#o#o#o#o#o#####oooooo#####",
    "...........................######o###o###ooo########################################################################oo#o#o#####",
    "...........................#####o#o#o#o#ooooo#######################oo##o###o#######################ooo#o###o######ooo#########",
    "............................#####o#o#o#o#ooooo########################oo###############################oo##########o#o########.",
    "............................######o#o#o#o#ooooo#####################o#o#o#o##oooooooooooo#oo##########o#o#o#######oooo#######..",
    ".............................########o###o#ooooo###########################oooooooooo#########oo#################ooo########...",
    "..............................######o#o#o#o#ooooo#########################ooooooooo#############oooo###########oooo#######.....",
    "...............................######o#o#o#o#oooooo######################ooooooooo####oooo#######ooooooooooooooooo#o#####......",
    "................................########o#o#o#oooooo###################ooooooooooo###############oooooooooooooooooo#####.......",
    ".................................########o###o#ooooooo###############oooooooooooo#################oooooooooooooo#o######.......",
    "..................................########o#o#o#ooooooooo#########oooooooooooooooo###############oooooooooooooo#o######........",
    "....................................#######o#o#o#ooooooooooooooooooooooooooooooooo###############ooooooooooooo#o######.........",
    ".....................................#######o#o#ooooooooooooooooooooooooooooooooooo#############oooooooooooooo#######..........",
    "....................################..###########o###oooooooooooooooooooooooooooooooo#########ooooooooooooo#########...........",
    "................################################o#o#o#oooooooooooooooooooooooooooooooooo##ooooooooooooooo#o########............",
    "..............#######o#o#o#o#o#o###################o#o#o#ooooooooooooooooooooooooo##oooo#ooooooooooooooo#o#######..............",
    "............##########ooo#ooo#ooo#####################o#o#o#ooooooooooooooooooooooo##o##ooooooooooooo#o#########...............",
    "..........###########ooo#o#o#o#o#########################o###o#oooooooooooooooooooooo##ooooooooooo#############................",
    ".........#########ooo#o#ooo#ooo#oo########################o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o###########.................",
    "........########ooo####o#o#o#o#o#o#############################o#o#o#o#o#o#ooooooooooo#o#o#o#o#########o#######................",
    "......########oo######ooo#ooo#ooo#############oo####o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###########o#o#######...............",
    "..#######o#############o#o#o#o#o#o#################o#o#o#o#o#####################################o#o###o#o#######..............",
    ".#######ooo#############ooo#ooo#ooo###############o#o#o#o#o#o#o##############################ooooooooo##o#o######..............",
    ".##o###o#o#############o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o###################o#ooo#ooo#ooo#oo##o#o######.............",
    ".##oo#ooo#o############oo#ooo#ooo#o#############o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooo##o#o#####.............",
    ".##o#o#o#o#############o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####............",
    ".###ooo#ooo#############ooo#ooo#ooo###########o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooo##o#o####............",
    "..###o#o#o#o#############o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o######...........",
    "..##o#ooo#oo############o#ooo#ooo#oo##########o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooo##o#####...........",
    "..###o#o#o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####...........",
    "...##oo#ooo#############ooo#ooo#ooo###########o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o######..........",
    "..###o#o#o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####..........",
    ".###o#ooo#ooo#############ooo#ooo#ooo#######o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooo##o####..........",
    "###o#o#o#o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "##o#ooo#ooo#o############oo#ooo#ooo#o#######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o####..........",
    "###o#o#o#o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..........",
    ".###o#o#o#o#o#############o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........",
    ".####o###o###############o###o###o#########o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.........",
    "..##o#o#o#o#o#############o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........",
    "..###o#o#o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..........",
    "..####o#o#o#o#############o#o#o#o#o#o#######o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "...######o###o###############o###o###o#######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "....##o#o#o#o#############o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o####..........",
    "....###o#o#o#o#############o#o#o#o#o#o#######o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..........",
    ".....###o#o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "......###o###o###############o###o###o#######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "......####o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    ".......####o#o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...........",
    "........####o#############o#o#o#o#o#o#########o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    ".........####o###############o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..........################o#o#o#o#o#o###########o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "...........################o#o#o#o#o#o###########o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.............",
    "............##############o#o#o#ooo#o#############o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooo#####..............",
    "..............###############o###o#o#o#############o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    "...............###########o#o#o#o#o#o###############o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooo######...............",
    ".................##########o#o#o#o#o#o###############o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######................",
    "...................#######o#o#o#o#o#o#################o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooo######.................",
    ".....................########o###o###o#################o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    ".......................#########o#o#o###################o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooo######...................",
    "..........................###############################o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo########...................",
    "..............................####################o#o#o#####o#o#o#o#o#o###ooooooooooooooooooooooooo###o######..................",
    "......................................#######################o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o##############.................",
    "..........................................####o#o#o#o#o#o#######o#o#o#o#o#o####ooooooooooooooo######o#o#o#####.................",
    ".........................................##########################o#o#o#o#o#o########o###########oo###########................",
    ".........................................#####o#o#o#o#o#o#o#oo########o#o#o#o#o#o#o#o###########ooo#o#o#o#o####................",
    ".........................................###################oo#################################oo##############................",
    "..........................................####o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#ooo#####.................",
    "..........................................#########################o##################################o#######.................",
    "...........................................#######o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#ooo######..................",
    "............................................#############################....###############################...................",
    ".............................................#############o#############........###########################....................",
    "..............................................#########################..........#########################.....................",
    "................................................#####################..............#####################.......................",
    "..................................................#################..................#################.........................",
    ".........................................................###................................###................................"
  ] };

  const far = { x: 74, y: 81, rows: [
    "....................#....................",
    "............#################............",
    ".........#######################.........",
    ".......###########################.......",
    ".....#######o#o#o#o#ooooo#o#o#######.....",
    "....#########ooo#ooo#ooo#o###########....",
    "...####oooooooooooooooooo#o#o#o#o#####...",
    "..#####o#o#o#o#o#o#o###################..",
    ".#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".#######################################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###.",
    "##############################oooo#######",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#######################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####.",
    "..############################oooo#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#################################....",
    ".....#######o#o#o#o#o#o#o#o#o#######.....",
    ".......###########################.......",
    ".........#######################.........",
    "............#################............",
    "....................#...................."
  ] };

  const near = { x: 55, y: 69, rows: [
    "....................#....................",
    "............#################............",
    ".........#######################.........",
    ".......###########################.......",
    ".....########o#o#o#ooooooo#o########.....",
    "....########ooo#ooo#ooo#oo###########....",
    "...####ooooooooooooooooooo#o#o#o#o####...",
    "..####o#o#o#o#o#o#o####################..",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####.",
    "##############################oooo#######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####.",
    "..############################oooo#####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....#################################....",
    ".....########o#o#o#o#o#o#o#o########.....",
    ".......###########################.......",
    ".........#######################.........",
    "............#################............",
    "....................#...................."
  ] };

  const splash = { x: -3, y: -4, rows: [
    "...#...",
    "..#o#..",
    ".#ooo#.",
    ".#ooo#.",
    "#ooooo#",
    ".#ooo#.",
    ".#ooo#.",
    "..#o#..",
    "...#..."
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
    const t=frame%32;
    const rub=Math.round(6*Math.sin(t*Math.PI/4));
    paint(raccoon);
    paint(far,-rub,-2);
    paint(near,rub);
    for(let i=0;i<3;i++){
      const age=(t+i*3)%8;
      paint(splash,99+age*2+i*2,87-4*age+Math.round(.4*age**2)-i*5);
    }
    return canvas;
  };
})();
return raccoon_mono;
},
function(){
const fan_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pin = { x: 46, y: 76, rows: [
    "..............#..............",
    "..........#########..........",
    "........#############........",
    "......########o########......",
    ".....######o#o#o#o######.....",
    "....####ooo#oo##ooo#o####....",
    "...####o#o#########o#o####...",
    "...###ooo###########ooo###...",
    "..###o#o#############o#o###..",
    "..###oo####ooo########o####..",
    ".####o####ooooo########o####.",
    ".###oo###ooooooo#######oo###.",
    ".####o###oooooooo######o####.",
    ".###oo###oooooooo#######o###.",
    "###o######oooooooo###o###o###",
    ".###oo#####oooooo###o##oo###.",
    ".####o######ooooo##o###o####.",
    ".###oo########o###o#####o###.",
    ".####o###########o#####o####.",
    "..###oo#########o#####oo###..",
    "..###o#o#######o#####o#o###..",
    "...###o#o#####o#####ooo###...",
    "...####o#o#########o#o####...",
    "....####oooooo#oooooo####....",
    ".....######o#o#o#o######.....",
    "......########o########......",
    "........#############........",
    "..........#########..........",
    "..............#.............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56, age=(t+28)%56;
    const spread=.12+.88*Math.min(1,age/15,(56-age)/15);
    const first=-1.05,last=first+2.1*spread;
    for(let y=-71;y<=0;y++){
      for(let x=-65;x<=65;x++){
        const r=Math.hypot(x,y), a=Math.atan2(x,-y);
        if(a<first-.045||a>last+.045||r>71)continue;
        const u=(a-first)/(last-first);
        const fold=12*u;
        const valley=Math.abs(fold-Math.round(fold))*r*spread;
        const rib=Math.abs(fold-2*Math.round(fold/2))*r*spread;
        let col='#';
        if(r<28){
          if(rib>11)continue;
          if(rib<2&&r>13)col='o';
        }else{
          const onSun=11600*(u-.5)**2+(r-53)**2<152;
          const wave=r-37-2*Math.sin(fold*2);
          const shade=Math.floor(fold)%2;
          const halftone=((x+y)&1)===0;
          col=shade&&halftone||!shade&&!(x&3)&&!(y&1)?'#':'o';
          if(Math.abs(wave)<1.4||Math.abs(wave+4)<.8)col='#';
          if(onSun)col=shade&&x%4===0&&y%4===0?'o':'#';
          if(valley<2.8)col=onSun?'#':halftone?'#':'o';
          if(valley<.75||r<30||r>66||u<0||u>1)col='#';
          if(r>67&&r<69&&u>.02&&u<.98)col='o';
        }
        dot(60+x,90+y,col);
      }
    }
    paint(pin);
    return canvas;
  };
})();
return fan_mono;
},
function(){
const taco_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const filling = { x: -6, y: 21, rows: [
    "................................................................###...............................................................",
    "....................................................###########################...................................................",
    "...............................................#####################################..............................................",
    "............................................###########################################...........................................",
    "........................................##############oooooooooooooooooooooo###############.......................................",
    "......................................###########oooooooooooooooooooooooooooooooo############.....................................",
    "...................................##########ooooooooooooooooooooooooooooooooooooooo############..................................",
    ".................................##########ooooooooooooooooooooooooooooooooooooooooooo############................................",
    "...............................##########ooooooooooooooooooooooooooooo##ooooooooooooooo#o###########..............................",
    "..............................########oooooooooooooooo#o###o#o#o#o#########oooooooo##o#o#o#o#########.............................",
    "............................#########ooooooooooooooooo########oooo###########ooo########oooooo#########...........................",
    "..........................#########ooooooooooo#o#o#o#################o###o#################o#o#o#########.........................",
    ".........................########oooooooooo###o#ooo#####o#o#o#######o#o#o#o#######o#o#o#####o#############........................",
    "........................#######oooooooooo########o#o###o#o#o#o#####o#o#o#o#o#####o#o#o#o###################.####..................",
    "......................########oooooooooo##############o#o#o#######o#o#o#o#o#####o#o#o#o#o#######o#o################...............",
    ".....................########ooooooooo#######o#######o###o###########o###########o###o###o###o###o###o###############.............",
    "....................########ooo##oooooo###o#o#########o#o###o#o#o#o#o#o#########o#o#o#o#######o#o#o#o#o###############............",
    "...................######o#o#############o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#########o#o#o#o#o#o###############...........",
    "..................######ooo#############o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#########o#o#o#o#o#o#####o#o#o#######..........",
    ".................######o#o###############o###o###o###o###o###o##oo#######o###o###o#######o###o###################o#######.........",
    "................######o#oo##o#o###o#o#o#o###o#o#o#ooo#####o#o#ooooo###o#o#o#ooo#o#####o#o#o#######################o######.........",
    "..............#######o#######o###o#o#o#o#####o#o#ooooo###o#o#o#oooo####o#o#ooooo#####o#o#o#o###o###o###o###o#####o#o######........",
    ".............###############o###o#o#o#o#o###o#o#o#oooo##o#o#o#o#ooo###o#o#o#ooooo###o#o#o#o###ooooooooooooooooo###o#o#####........",
    "............#####################o###oo######o###o##oo###o###o###oo##o###o###ooo#####o###oo####ooooo#o#o#o#o#o#######o#######.....",
    "...........###########o#o#######o#o#ooooo###o#o#o#o#oo##o#o#o#o#o#o###o#o#o#o#oo##o#o#o#o#o###ooooooooo#ooo#ooo###o#o#########....",
    ".........############o#o#o#o###o#o#o#oooo##o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#####ooooo#o#o#o#o#o#o##oo#o#########...",
    "......##############o#################ooo###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###ooooooooooooooooo###ooo###########..",
    ".....###################################o####o###o###o###o###o###o###o###o###o#######o###o#####o#o#o#o#o#o#o#o####oo#o###o#######.",
    "....##########o###o###o#o#o#o#o#o#o#o#######o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o###ooo#o#o#o#######",
    "...##############o#####o#o#o#o#o#o#o###########o#o#o#o###o#o#o#o#o#####o#######################o###o###o###o###o##oo#o#o#o#o######",
    "..######o#o#o#o#####ooooooooooooooooooo##oo#####o#o#o#o###o#o#o#o#o###o#######################o#o#o#o#o#ooo#o#o###o#o#o#o#o#o#####",
    ".########o###o###o###ooooooo#o#o#o#o#o###o#o#####o###o#######o###o##############################o#########oo######o##o###o###o####",
    ".#####o#o#o#o#o#####ooooooo#ooo#ooo#ooo##oo#o#####o#o#o#####o#o#o#o#o###o#o#ooo#ooo#ooo#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####",
    "#####o#o#o#ooo###o###o#o#o#o#o#o#o#o#o#################o#####o#o#o#o#####ooooooo#o#o#o#o#o#####oo##o###o###o###o##oo#o#o#o#o#o####",
    "######o#o#ooooo#####o#ooooooooooooooo#o###o#############o#####o#o#o#o###ooooooooooooooooooo###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####",
    "#####o###o##ooo################################o#o#o#####o###o###o#######ooooooo#o#o#o#o#o######o####################o###o###o####",
    "####o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#####o#oooooooo####o###o#o#o#o###ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####",
    "#####o#o#o#o#ooo#######o###o###ooo#o#########o#o#o#o#######o###o#o#o#######o#o#o#o#o#o#o#######o###o###o###o#####o#o#o#o#o#o######",
    "####o#o#o#o#o#oo####o#ooo#o#o#o#ooo#o#o###ooooooo#o#o#o#o###o###########o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#####",
    "#####o###o###o##o######o###########o#######o#o###############o###################################################o###o###o#######.",
    "####o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o##oooo###o###o###o####oo#########o#o#o#o#o#o#ooo#o#o###############o#o#o#o#o#o#o#o#o######.",
    "#####o#o#o#o#o#o#o#####o###o###o###o#######o###############################o###o###o#ooo#########o#o#o#############o#o#o#o#######.",
    "######o#o#o#o#o#####o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o###########o#oo####o#ooo#o#o#o#o#ooo#o###o#ooooooo#############o#o#o#######..",
    "#####o###o###############################################o#o#####o#o#######o###################o#o#o#o#####o#o#o#####o#########...",
    ".#####o#o#o#####oo####o#o#o#o#o#o#o#o###o###o###o#######ooo####ooooo####o#ooo#o#o#o#o#o#o#o##ooooo##o###o#oooooooo############....",
    ".######o#o#######o#####################################o#o#####o#o#########o###o###o###o#####o#o#########o#o#o#o#############.....",
    "..######o###o#oooo##o###################o#o#o#o#o###oooooo##ooooo#o#o###o#o#o#o#o#o#o#o#o#o##oo#o#o###ooooooo#o#o#o#o########.....",
    "..###########o#o#####################################o#o#######o#############################o#########o#o##################......",
    "...#########ooooo###o###o###o#######o###o###o######oooo#o###o###o###o#######################o###o###ooooo###o###o###o#######......",
    "....#######o#o#######################################o#################################################o####################......",
    ".....#####o#ooo#o###o#o#o#o#o#o#o#o#######o#o#o###o#o#o#o###o#o#o#o#o#o#####o#o#o#####o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#####......",
    "......######################################################################################################################......",
    ".....#######o###o#######o###o###o###o###o###o#######o###o###o###o###o###o###########o#######o###o###o###o###o###o###o#######......",
    ".....#######################################################################################################################......",
    ".....#####o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#######o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#####......",
    "......#####################################################################################################################.......",
    "......######o###o###o#######o###o#####o#o#o#o#o#####o###o#######o###o###o###o###o#o#o#o#o###o###o###o###o###o###o###o######.......",
    "......#####################################################################################################################.......",
    "......######o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#####........",
    ".......###################################################################################################################........",
    ".......#####o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#####o###o###############o#o#o#o#o#o#o#o#o###########o###o###o########.........",
    "........#################################################################################################################.........",
    ".........#######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################..........",
    "..........##############################################################################################################..........",
    "...........#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "............###########################################################################################################...........",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..............#######################################################################################################.............",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "...............#####################################################################################################..............",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    ".................#################################################################################################................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "...................#############################################################################################..................",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    ".....................#########################################################################################....................",
    "......................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    "........................###################################################################################.......................",
    ".........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................",
    "..........................###############################################################################.........................",
    "............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........................",
    "..............................#######################################################################.............................",
    "...............................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............................",
    ".................................#################################################################................................",
    "...................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..................................",
    "......................................#######################################################.....................................",
    "........................................###################################################.......................................",
    "............................................###########################################...........................................",
    "...............................................#####################################..............................................",
    "....................................................###########################...................................................",
    "................................................................###..............................................................."
  ] };

  const tomato = { x: 45, y: 43, rows: [
    "....#################....",
    "..#####################..",
    ".#######################.",
    ".###o###o###o###o###o###.",
    "###o#ooooooooooooooo#o###",
    "####ooooooo#o#o#o#o#o####",
    "###ooooooooo#ooo#ooo#o###",
    "####ooooooo#o#o#o#o#o####",
    "###ooooooooooooooooooo###",
    "######o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o#o#o###",
    "####o###o###o###o###o####",
    "###o#o#o#o#o#o#ooo#o#o###",
    "######o#########oo#######",
    "###o#ooo#o#o#o#o#ooo#o###",
    "####o#o#o###o###o###o####",
    "###o#ooo#o#o#o#o#o#o#o###",
    "######o##################",
    "###o#o#o#o#o#o#o#o#o#o###",
    ".###o###o###o###o###o###.",
    ".#######################.",
    "..#####################..",
    "....#################...."
  ] };

  const tortilla = { x: 2, y: 62, rows: [
    "................................................................#####################...................................",
    "............................................................##############################..............................",
    "..........................................................####################################..........................",
    "........................................................############ooooooooooooo################.......................",
    "......................................................#########o#o#o#o#o#o#o#o#o#o#o#o##############....................",
    "....................................................#######ooooooooooooooooooooooooooooooooo###########.................",
    ".......................................###########.######o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o###########...............",
    ".................................######################ooooooooooooooooooooooooooooooooooooooooooo#########.............",
    "............................###########################o#o#ooooooooooooooooooooooooooooooooooooooooo#########...........",
    "........................#####################o#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........",
    "....................#################o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.......",
    "................###############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......",
    "...........################o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo######....",
    "......################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo######...",
    "...################o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooooooooooo######..",
    ".#############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooo######.",
    ".########o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#####.",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooo####",
    "#####ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#####",
    ".####ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo###.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..####ooooooooooooooooo#o#ooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    "..#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####..",
    "...####oooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#ooo#####..",
    "...####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o####..",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o####...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#####...",
    ".....####oooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".......####oooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.....",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "........#####oooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".........######o#o#o###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "..........#####oooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooo#oooooooo#####.........",
    "...........######o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o###o#o#o######..........",
    "............######ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o######...........",
    "..............#####o#o#########o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#########o#o#o######............",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    "................#######o#o#o###o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#######...............",
    "..................########ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#oo#######.................",
    "....................#######o#o#o###############o#o#o#ooo#o#o#o#o#o#o#o###############o#o#o#o#o#######...................",
    ".....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    ".......................##########o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#########.......................",
    "..........................##########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo##########.........................",
    "............................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############...........................",
    "...............................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..............................",
    "..................................#####################o#o#o#o#o#o#####################.................................",
    ".....................................##############################################.....................................",
    "..........................................#####################################.........................................",
    ".................................................#######################................................................"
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
    const t=frame%40;
    const fall=Math.min(14,Math.floor(t*t/11));
    const bounce=[1,3,4,3,2,0][t-13]||0;
    paint(filling);
    rotate(tomato,57,54,.65*(1-fall/14),0,2*(fall-14-bounce));
    paint(tortilla);
    return canvas;
  };
})();
return taco_mono;
},
function(){
const tent_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fly = { x: -1, y: 4, rows: [
    "..................................................................................###..........................................",
    ".................................................................................#####.........................................",
    "................................................................................#######........................................",
    "...............................................................................#########.......................................",
    "..............................................................................##########.......................................",
    ".............................................................................###########.......................................",
    ".............................................................................###########.......................................",
    "............................................................................###########........................................",
    "...........................................................................###########.........................................",
    "........................................................................##############.........................................",
    "......................................................................################.........................................",
    "....................................................................#####oo############........................................",
    ".................................................................#######ooo############........................................",
    "...............................................................######ooooooo####o#######.......................................",
    "............................................................######o#oooooooo####oo######.......................................",
    "..........................................................######oooooooooooo##ooooo######......................................",
    "........................................................######o#ooooooooo#####o#o#o######......................................",
    ".....................................................######ooooooooooooo#o###ooooooo######.....................................",
    "...................................................#######o#ooooooooooo#o#o##oo#ooo#######.....................................",
    "................................................######oooooooooooooooo#o#o###oooooooo#####.....................................",
    "..............................................######o#o#ooooooooooo#o###o###o#o#o#o#o######....................................",
    "............................................#####ooooooooooooooooooooo#o#o##oooooooooo######...................................",
    ".........................................#######o#o#ooooooooooo#o#o#o#o#o###ooo#ooo#oo######...................................",
    ".......................................######ooooooooooooooooooooooooo#o###oooooooooooo#####...................................",
    "....................................######o#o#ooooooooooooo#o#o#o#o#o###o###o#o#o#o#o#o######..................................",
    "...................................#####oooooooooooooooooooooooooooo#o#o###ooooo#ooooooo#####..................................",
    "...................................###o#o#ooooooooooooo#o#o#o#o#o#o#o#o###o#ooo###o#ooo#######.................................",
    "..................................###ooooooooooooooooooooooooooooooo#o#o##oooooo#o#ooooo######.................................",
    "..................................##o#ooooooooooooo#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o######................................",
    ".................................###oooooooooooooo#o#ooooooooooooo#o#o#o##ooooo####oooooo######................................",
    ".................................###ooooooooo#o#o#o###o#o#o#o#o#o#o#o#o##oo#ooo#####ooo#oo#####................................",
    "................................###ooooooooooooooo#ooooooooooooooo#o#o###ooooo#####o#ooooo######...............................",
    "................................##o#ooooo#o#o#o#####o#o#o#o#o#o#o###o#####o#o#######o#o#o#o######..............................",
    "...............................###oooooooooooooo#o#ooooooooooooooo#o#o##oooooo#######oooooo######..............................",
    "...............................###ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o###ooo#o#########o#ooo######..............................",
    "..............................###ooooooooooooooo#o#ooooooooooooo#o#o#o#oooooo########o#ooooo######.............................",
    "..............................##o#ooooo#o#o#o#######o#o#o#o#o#o#o###o###o#o#o#########o#o#o#######.............................",
    ".............................###oooooooooooooo#o#o#ooooooooooooo#o#o###ooooo###########oooooo######............................",
    ".............................###ooooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#ooo#############ooo#o######............................",
    "............................###ooooooooooooooo#o#ooooooooooooooo#o#o##oooooo###########o#ooooo######...........................",
    "............................##o#ooooo#o#o#o#######o#o#o#o#o#o###o#####o#o#o#############o#o#o#######...........................",
    "...........................###oooooooooooooo#o#o#ooooooooooooo#o#o#o##ooooo##############oooooo######..........................",
    "...........................###ooooooo#o#o#o###o###o#o#o#o#o#o#o#o#o##oo#ooo#############o#o#ooo######..........................",
    "..........................###ooooooooooooo#o#o#o#ooooooooooooo#o#o###ooooo###############oooooo######..........................",
    "..........................##o#ooooo#o#o#o#########o#o#o#o#o#o###o#####o#o#################o#o#o#######.........................",
    ".........................###oooooooooooooo#ooo#o#ooooooooooooo#o#o##oooooo#################ooooo######.........................",
    ".........................###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#################o#ooo#o######........................",
    "........................###ooooooooooooo#o#ooo#ooooooooooooo#o#o#o##ooooo##################oooooo######........................",
    "........................##ooooooo#o#o#o#####o###o#o#o#o#o#o#o###o###o#o#o###################o#o#o#######.......................",
    ".......................###oooooooooooooo#ooooo#ooooooooooooo#o#o###ooooo#####################ooooo######.......................",
    ".......................###ooooooo#o#o#o###o###o#o#o#o#o#o#o#o#o#o###ooo#####################ooo#ooo######......................",
    "......................###ooooooooooooo#o#ooo#o#ooooooooooo#o#o#o##oooooo#####################oooooo######......................",
    "......................##ooooooo#o#o#o#####o#o#o#o#o#o#o#o###o#####o#o#o#######################o#o#o#######.....................",
    ".....................###oooooooooooooo#ooooooooooooooooooo#o#o#o##ooooo########################ooooo######.....................",
    ".....................###ooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#######################o#ooo#######.....................",
    "....................###ooooooooooooo#o#ooooooooooooooooooo#o#o#o#ooooo#########################oooooo######....................",
    "....................##ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o###o#####o#o###########################o#o#o#######...................",
    "...................###oooooooooooooo#ooooooooooooooooooo#o#o#o##oooooo#########################o#ooooo######...................",
    "...................###ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###########################ooo#oo######...................",
    "..................###ooooooooooooo#o#ooooooooooooooooooo#o#o#o##ooooo############################oooooo######..................",
    "..................##ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#############################o#o#o######..................",
    ".................###oooooooooooooo#ooooooooooooooooooo#o#o#o#o#ooooo#############################oooooo#######.................",
    ".................###ooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###############################o#ooo#######.................",
    "................###ooooooooooooo#o#ooooooooooooooooooo#o#o#o###ooooo###############################ooooo#######................",
    "................##ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#################################o#o#o######................",
    "...............###oooooooooooo#o#ooooooooooooooooooooo#o#o#o##ooooo################################oooooo#######...............",
    "...............###ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#################################ooo#oo######...............",
    "..............###ooooooooooooo#ooooooooooooooooooooo#o#o#o#o#ooooo###################################ooooo######...............",
    "..............##ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#####o#o#####################################o#o########..............",
    ".............###oooooooooooo#o#ooooooooooooooooooooo#o#o#o###ooooo###################################oooooo######..............",
    ".............###ooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####################################o#ooo#######.............",
    "............###ooooooooooooo#ooooooooooooooooooooooo#o#o#o##ooooo######################################ooooo######.............",
    "............##ooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#####################################o#o#o########............",
    "...........###oooooooooooo#o#ooooooooooooooooooooo#o#o#o#o#ooooo#######################################oooooo######............",
    "...........###ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#########################################ooo#o#######...........",
    "..........###ooooooooooooo#ooooooooooooooooooooooo#o#o#o###ooooo###########################ooo#o#o#o####oooooo######...........",
    "..........##ooooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#########################oooooo##########o#o#o########..........",
    ".........###oooooooooooo#o#ooooooooooooooooooooo#o#o#o#o##ooooo######################ooooooooo#o#o#o#####ooooo#######..........",
    ".........###ooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###################ooooooooo###o###o#######o#ooo######...###....",
    ".......####ooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#ooooo#################ooooooooo#o#o#o#o#o#o#o####ooooo##############..",
    "......#####oooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o###############ooooooooo#####################o#o#o###############.",
    ".....########ooooooooo#o#ooooooooooooooooooooooo#o#o#o###ooooo###########ooooooooooo#o#o#o#o#o#o#o#o#######ooooo##############.",
    "....#########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o##########oooooooo###o###o###o###o###o#########ooo#o##############",
    "....##########oooooooo#ooooooooooooooooooooooo#o#o#o#o##ooooo#########oooooo#o#o#o#o#o#o#o#o#o#o#o#o########ooooo##############",
    "...###########o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#######o##oo###################################o#o#o##############",
    "..###########o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooo####oo#o#o#oo####o#o#o#o#o#o#o#o#o#o#############ooooo#############",
    ".#############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####o#######o#####o###o###o###o###################o#o#############.",
    ".############ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo####oo#########oo##o#o#o#o#o#o#######################o##############.",
    "###########oo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#####o###########o##################################################..",
    "##########oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o##oooo###o#############o###o#o#o########################################...",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###########o###o############################################....",
    "#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##oooo####oo#########oo##o#############################################....",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#######o#######o#################################################.....",
    ".##oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo######oo#o#o#oo######################################.#########......",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###########o######################################......#######.......",
    "..###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o###############################################............###.........",
    ".......###########o#o#o#o#o#o#o#o#o#o#o#o###o#o#########o#########################################.............................",
    "............###########ooo#ooo#ooo#ooo#ooo#o#o###########o#o#o################################.................................",
    ".................###########o#o#o#o#o#o#o#o#o#o#########o#################################.....................................",
    "......................###########ooo#ooo#ooo#o#######################################..........................................",
    "...........................###########o#o#o#o####################################..............................................",
    "................................###########o#################################..................................................",
    ".....................................###################################.......................................................",
    ".........................................###########################...........................................................",
    ".........................................######################................................................................",
    ".........................................##################....................................................................",
    "..........................................#############........................................................................",
    "..........................................#########............................................................................",
    "...........................................#######.............................................................................",
    ".............................................###..............................................................................."
  ] };

  const flap = { x: 53, y: 29, rows: [
    ".........................###.............................",
    "........................#####............................",
    ".......................#######...........................",
    ".......................#######...........................",
    ".......................#######...........................",
    ".......................########..........................",
    "......................#########..........................",
    "......................##########.........................",
    "......................#######o##.........................",
    ".....................###o########........................",
    ".....................##oo####o###........................",
    ".....................###o#########.......................",
    "....................###ooo###o#o##.......................",
    "....................##ooo##########......................",
    "....................##ooo####o#o###......................",
    "...................###o#o###########.....................",
    "...................##oooo####o#o#o##.....................",
    "...................###ooo############....................",
    "..................###ooo#####o#o#o###....................",
    "..................####o###############...................",
    "..................###ooo#####o#o#o#o##...................",
    ".................###o#o#o##############..................",
    ".................##ooooo#########o#o###..................",
    ".................###o#o#################.................",
    "................###ooooo#####o###o#o#o##.................",
    "................##ooo#o#o################................",
    "...............####ooo#o#####o#####o#o###................",
    "...............###o#o#o###################...............",
    "...............##ooooo#o#####o#####o#o#o##...............",
    "..............####ooo#o#o##################..............",
    "..............##oooooo#o#####o#o###o#o#o###..............",
    "..............##o#o#o#o####################..............",
    ".............####ooo#o#o#####o#o#####o#o####.............",
    ".............###o#ooo#o#o###################.............",
    ".............##ooooo#o#o#####o#o#o###o#o#o###............",
    "............####o#o###o######################............",
    "............###ooooo#o#o###o#o#o#o#####o#o####...........",
    "............##o#o#o#o#o#######################...........",
    "...........####ooooo#o#o###o#o#o#o#o###o#o#o###..........",
    "...........###o#o#o###o########################..........",
    "...........##o#ooo#o#o#o###o#o#o#o#o#####o#o####.........",
    "..........####ooo#o#o#o#########################.........",
    "..........##oo#ooo#o#o#o###o#o#o#o#o#####o#o#o###........",
    "..........##o#o#o#o###o##########################........",
    ".........####ooooo#o#o#o###o#o#o#o#o#o###o#o#o####.......",
    ".........###o#ooo#o#o#o###########################.......",
    ".........##ooooooo#o#o#o###o#o#o#o#o#o#####o#o#o###......",
    "........####o#o#o#o###o############################......",
    "........###o#ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o####.....",
    ".......###o#o#ooo#o#o#o#############################.....",
    ".......##o#ooooooo#o#o#o###o#o#o#o#o#o#o#####o#o#o###....",
    ".......###o#o#o#o#o###o##############################....",
    "......###o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o####...",
    "......##o#o#o#o#o#o#o#o###############################...",
    "......##oo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#####o#o#o###..",
    ".....###o#o#o#o#o#o###o################################..",
    ".....##o#o#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#o####.",
    ".....###o#ooo#o#o#o#o#o#################################.",
    "....###ooooooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o###",
    "....##o#o#o#o#o#o#o###o##################################",
    "....###o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#ooo###",
    "...###o#o#ooo#o#o#o#o#o########################oooo######",
    "...##o#ooooooo#ooo#o#o#o###o#o#o#o#o#o#o#ooooooo#o#######",
    "...###o#o#o#o#o#o#o###o##############ooooo##############.",
    "..###o#o#ooo#o#o#o#o#o#o###o#o#o#ooooo#o#o##########.....",
    "..##o#o#o#ooo#o#o#o#o#o#####ooooo##############..........",
    "..##oo#ooooooo#ooo#o#o#ooooooo#o###########..............",
    ".###o#o#o#o#o#o#o#oooooo##############...................",
    ".##o#o#o#o#o#o#ooooo#o#o##########.......................",
    ".###o#o#o#ooooo#o#o##########............................",
    "###ooooooo#ooo#############..............................",
    "##ooooo#o###########.....................................",
    "###o#o##########.........................................",
    "###########..............................................",
    ".######.................................................."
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
    const t=frame%48, pull=(1-Math.cos(t*Math.PI/24))/2;
    paint(fly);
    flap.rows.forEach((row,j)=>{
      const width=Math.round(row.length*(1-.59*pull));
      const left=flap.x+Math.round((row.length-width)*(.5-j/148));
      const y=flap.y+j-Math.round(j*pull*.2);
      for(let i=0;i<width;i++)dot(left+i,y,row[Math.floor(i*row.length/width)]);
    });
    return canvas;
  };
})();
return tent_mono;
},
function(){
const rainbow_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const clouds = { x: -5, y: 58, rows: [
    "......................############..............................................................############.......................",
    "....................################..........................................................################.....................",
    "...................####oooooooooo#####.......................................................####oooooooooo#####...................",
    "..................###oooooooooooooo####.....................................................###oooooooooooooo####..................",
    ".................###ooooooooooooooooo###...................................................###ooooooooooooooooo###.................",
    "................###ooooooooooooooooooo###.................................................###ooooooooooooooooooo###................",
    "...............###ooooooooooooooooooooo###...............................................###ooooooooooooooooooooo###...............",
    "..............###ooooooooooooooooooooooo##..............................................###ooooooooooooooooooooooo##...............",
    "..............##oooooooooooooooooooooooo###.............................................##oooooooooooooooooooooooo###..............",
    ".............###ooooooooooooooooooooooooo##............................................###ooooooooooooooooooooooooo##..............",
    ".............##oooooooooooooooooooooooooo#####.........................................##oooooooooooooooooooooooooo#####...........",
    "............###ooooooooooooooooooooooooooo######......................................###ooooooooooooooooooooooooooo######.........",
    "............##ooooooooooooooooooooooooooo#o#o####.....................................##ooooooooooooooooooooooooooo#o#o####........",
    "............##oooooooooooooooooooooooooo#ooo#oo####...................................##oooooooooooooooooooooooooooo#ooo#####......",
    "............##ooooooooooooooooooooooo#o#o#o#o#o#####..................................##ooooooooooooooooooooooo#o#o#o#o#o#####.....",
    "........######oooooooooooooooooooooooo#ooooooo#ooo###.............................######oooooooooooooooooooooo#ooo#ooooooo#o###....",
    "......#######oooooooooooooooooooooo#o#ooooooooo#o#o###..........................#######oooooooooooooooooooooo#o#ooooooooo#o#o###...",
    ".....####o#o#o#ooooooooooooooooooooo#ooooooooooo#ooo###........................####o#o#o#ooooooooooooooooooo#ooooooooooooooo#o###..",
    "....###oo###o###ooooooooooooooooooo#ooooooooooooo#ooo##.......................###oo#o###o#ooooooooooooooooooo#ooooooooooooo#ooo##..",
    "...###oooo#o#o#o#ooooooooooooooooo#ooooooooooooooo#oo###.....................###oooo#o#o#o#oooooooooooooooooooooooooooooooooooo###.",
    "..###oooooooooo###oooooooooooooooooooooooooooooooooooo##....................###ooooooooo##o#oooooooooooooooooooooooooooooooooooo##.",
    "..##oooooooooooo#o#ooooooooooooooooooooooooooooooooooo##....................##oooooooooooo#o#ooooooooooooooooooooooooooooooooooo##.",
    ".###ooooooooooooo##ooooooooooooooooooooooooooooooooooo##...................###oooooooooooo##oooooooooooooooooooooooooooooooooooo##.",
    ".##ooooooooooooooo#ooooooooooooooooooooooooooooooooooo###..................##ooooooooooooooo#ooooooooooooooooooooooooooooooooooo###",
    "####ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##.................###oo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##",
    "##oooooooooooooooo#oooooooooooooooooooooooooooooooooooo##.................##oooooooooooooooo#oooooooooooooooooooooooooooooooooooo##",
    "##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##.................##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##",
    "##oooooooooooooooooooooooooooooooooooooooooooooooooooo###.................##oooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##..................##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "##oooooooooooooooooooooooooooooooooooooooooooooooooooo##..................##oooooooooooooooooooooooooooooooooooooooooooooooooooo##.",
    "##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..................##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..................###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooo##.....................##ooooooooooooooooooooooooooooooooooooooooooooooooo##...",
    ".###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......................###ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    "...#####o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o######..........................#####o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o######......",
    "....######ooooooooooooooooooooooooooooooooooo#####............................######ooooooooooooooooooooooooooooooooooo#####.......",
    "......######o#o#ooooooooooooo#o#o#o#o#o#o#o####.................................######o#o#ooooooooooooo#o#o#o#o#o#o#o####..........",
    ".........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.....................................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####...........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#####.........................................#####o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "............######oooooooooooooooooooo#####...........................................######oooooooooooooooooooo#####..............",
    "..............########o#o#o#o#o#o########...............................................########o#o#o#o#o#o########................",
    ".................######################....................................................######################..................",
    ".....................##############............................................................##############......................"
  ] };

  const burst = { x: 89, y: 50, rows: [
    "...........#...........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    ".........#ooo#.........",
    ".........#ooo#.........",
    ".......##ooooo##.......",
    ".######ooooooooo######.",
    "#ooooooooooooooooooooo#",
    ".######ooooooooo######.",
    ".......##ooooo##.......",
    ".........#ooo#.........",
    ".........#ooo#.........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "..........#o#..........",
    "...........#..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 19, 1, 1);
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
    const t=frame%64, elapsed=(t+36)%64;
    const stop=Math.PI*Math.min(elapsed/30,1);
    for(let y=-56;y<=0;y++){
      for(let x=-56;x<=56;x++){
        const d=Math.hypot(x,y);
        const a=Math.atan2(-y,-x);
        if(d<21||d>56||a>stop)continue;
        const band=Math.floor((d-23)/4.5);
        const check=(x+y)&1;
        const dark=[true,check===0,!(x&1)&&!(y&1),(x-y)%3!==0,false,(x+y)%3===0,check===0||!(x&3)];
        const sep=(d-23)%4.5<.85;
        dot(60+x,78+y,band>6||sep||dark[band]?'#':'o');
      }
    }
    paint(clouds);
    if(elapsed>=28&&elapsed<=38){
      const size=10-Math.abs(elapsed-33)*2;
      paint(burst,0,0,(x,y,col)=>{
        if(Math.abs(x-100)+Math.abs(y-61)<=size+1)dot(x,y,col);
      });
    }
    return canvas;
  };
})();
return rainbow_mono;
},
function(){
const magnet_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 176;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const magnet = { x: -2, y: -1, rows: [
    "....................................................#..............................................................",
    "...................................................###.............................................................",
    ".................................................######............................................................",
    "................................................#########..........................................................",
    "..............................................######oo####.........................................................",
    ".............................................######ooo#####........................................................",
    "............................................######ooooo#####.......................................................",
    "...........................................######ooooooo#####......................................................",
    "..........................................######oooooooooo####.....................................................",
    ".........................................######ooo#ooooooo#####....................................................",
    ".........................................#####ooooooooooooo#####...................................................",
    "........................................#####ooooooooooo#o#oo####..................................................",
    "......................................######oooooooooooooooooo####.................................................",
    ".....................................######ooo#ooooo#o#o#o#ooo#####................................................",
    "....................................######ooooooooo#ooo#oooooooo####...............................................",
    "...................................######ooooooooooo#o#oooooooooo####..............................................",
    "..................................######ooooooooooooooooooooooo#oo####.............................................",
    ".................................#######oo#ooooooo#o#o#ooo#ooo#ooo#####............................................",
    ".................................########oooooooooo#ooooooooo#oooooo####...........................................",
    "...............................##########ooooo#o#o#ooooooooo#oooooooo####..........................................",
    "..............................######o#####ooooooooooooooooo#oooooooooo####.........................................",
    ".............................########o#####o#o#o#o#ooo#ooo#ooo#ooo#ooo####.........................................",
    "............................######o#o#o######oo#ooooooooo#ooooooooooo####..........................................",
    "...........................######o#o#o#oo######ooooooooo#ooooooooooo#####..........................................",
    "..........................######o#o#o#oooo#####oooooooo##oooooooooo#####...........................................",
    "..........................#######o###oooooo#####oo#ooo#ooo#ooo#ooo######...........................................",
    "........................######o#o#o#ooooooo######oooo#ooooooooooo######............................................",
    ".......................######o#o#o#ooooooo#o######oo#ooooooooooo########...........................................",
    "......................######o#o#o#ooooooo#o#o######oooooooooooo#########...........................................",
    ".....................########o###oooooo##o###o######oo#ooo#ooo###########..........................................",
    "....................######o#o#o#ooooooo#o#o#o#o######oooooooo###########...........................................",
    "...................######o#o#o#ooooooo#o#o#o#o#o######oooooo############...........................................",
    "...................#####o#o#o#ooooooo#o#o#o#o#o#o######oooo############............................................",
    "..................#######o###oooooo##o###o###o###o######oo############.............................................",
    "................######o#o#o#ooooooo#o#o#o#o#o#o#o#o##################..............................................",
    "...............######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o################...............................................",
    "..............######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o##############................................................",
    ".............########o###oooooo##o###o###o###o###o###o############.................................................",
    "............######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############..................................................",
    "............#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############...................................................",
    "...........#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############....................................................",
    "..........#######o###oooooo##o###o###o###o###o###o############...............................##....................",
    ".........#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############..............................#####...................",
    "........#######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############.............................########..................",
    "........######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############.............................##########.................",
    ".......######o###oooooo##o###o###o###o###o###o############.............................######o#####................",
    ".......#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############.............................######oooo####...............",
    "......#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############.............................######oooooo####..............",
    ".....#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o############.............................######oooooooo####.............",
    ".....########o#ooooo#o###o###o###o###o###o############.............................######o#ooooooo#####............",
    "....######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o############.............................######ooooooooooo#####...........",
    "....#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o############.............................######ooooooooooo#o#####..........",
    "...#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o############.............................######oooooooooooooooo####.........",
    "...######o###ooooo###o###o###o###o###o############.............................######o#ooooooo#o#o#o#o#####........",
    "...#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o############.............................######ooooooooooo#ooo#oooo####.......",
    "..#####o#o#ooooooo#o#o#o#o#o#o#o#o#o############.............................######ooooooooooo#o#o#o#oooo####......",
    "..######o#ooooooo#o#o#o#o#o#o#o#o#o############.............................######oooooooooooooooooooooooo####.....",
    "..#######o#ooooo#o###o###o###o###o############.............................######o#ooooooo#o#o#o#o#ooo###o#####....",
    "..####o#o#ooooooo#o#o#o#o#o#o#o#o############.............................#######oooooooooo#ooo#oooooo##oooo####...",
    ".######o#o#ooooo#o#o#o#o#o#o#o#o############.............................#########oooooooo#o#o#o#oooo##oooooo###...",
    ".#####o#o#ooooooo#o#o#o#o#o#o#o############.............................##########oooooooooooooooooo##oooooooo###..",
    ".####o###oooooo##o###o###o###o############.............................############ooo#o#o#o#o#ooo#o#o#ooo#ooo####.",
    ".#####o#o#ooooo#o#o#o#o#o#o#o#o##########.............................######o#o#####ooo#ooo#oooooo##ooooooooooo####",
    ".####o#o#ooo#ooo#o#o#o#o#o#o#o##########.............................######o###o#######o#o#o#oooo##ooooooooooo####.",
    "######o#o#ooooo#o#o#o#o#o#o#o##########.............................######o#o#o#oo#####ooooooooo##ooooooooooo####..",
    "#####o###ooo#oo##o###o###o############.............................##############o#######o#ooo###o#ooo#ooo#o#####..",
    "######o#o#ooooo#o#o#o#o#o#o#o########.............................######o#o#o#ooooo######ooooo##ooooooooooo#####...",
    "#####o#o#ooo#ooo#o#o#o#o#o#o########.............................######o###o###o#o#o######oooo#ooooooooooo#######..",
    "######o#o#ooooo#o#o#o#o#o#o#o#######............................######o#o#o#ooooo#o#o######oo#ooooooooooo########..",
    "#####o###ooo#oo##o###o#############............................##############o#o############oo#ooo#ooo#o##########.",
    "######o#o#ooooo#o#o#o#o#o#o#o######...........................######o#o#o#ooooo#o#o#o#o######oooooooooo#####o####..",
    "#####o#o#ooo#ooo#o#o#o#o###o#######..........................######o###o###o#o#o###o###o######oooooooo###########..",
    "######o#o#ooooooo#o#o#o#o#o#o######.........................######o#o#o#ooooo#o#o#o#o#o#o######oooooo#####o#####...",
    "#####o###o#o#ooo#o#################........................##############o#o####################oo#o###########....",
    "######o#o#ooooooo#o#o#o#o#o#o#o#####......................######o#o#o#ooooo#o#o#o#o#o#o#o#o######oo#####o######....",
    "#######o#o#ooooo#o#o###o###o########.....................######o###o###o#o#o###o###o###o###o##################.....",
    ".#####o#o#o#ooooo#o#o#o#o#o#o#o######...................######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#########o######......",
    ".########o##oo#oo#####################.................##############o#o####################################.......",
    ".#######o#o#ooooo#o#o#o#o#o#o#o#o######...............######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o######........",
    ".######o#o#o#ooooo#o###o###o###o#########...........#######o###o###o#o#o###o###o###o###o###o##############.........",
    ".#######o#o#ooooooo#o#o#o#o#o#o#o#o#########.....#########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#####...........",
    ".########o###ooo#o###############################################o#o###################################............",
    ".#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o###################o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o######............",
    "..#######o#o##oooooo###o###o###o###o###################o###o###o###o###o###o###o###o###o##############.............",
    "..########o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o######..............",
    "..#############oooooo########################################o#o####################################...............",
    "...#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o######................",
    "...########o###ooooooo#o###o###o###o###o###o###o###o###o#o#o#o#o###o###o###o###o###o##############.................",
    "...#########o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#####...................",
    "....##############ooooo##############################o#o#o######################################...................",
    "....########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o######....................",
    ".....##########o###ooooo###o###o###o###o###o###o###o#o#o###o###o###o###o###o###o##############.....................",
    ".....#########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######......................",
    "......###############ooooo##################################################################.......................",
    "......##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######........................",
    ".......############o###ooooo###o###o###o###o###o###o###o###o###o###o###o###o#############..........................",
    ".......###########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######..........................",
    "........#################o##############################################################...........................",
    ".........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######............................",
    ".........##############o###o###o###o###o###o###o###o###o###o###o###o###o##############.............................",
    "..........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######..............................",
    "...........#########################################################################...............................",
    "............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####.................................",
    ".............##############o###o###o###o###o###o###o###o###o###o###o##############.................................",
    ".............###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######..................................",
    "..............##################################################################...................................",
    "...............#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o######....................................",
    "................###################o###o###o###o###o###o###o##################.....................................",
    "..................########o###########o#o#o#o#o#o#o#o#o#o####################......................................",
    "...................########################################################........................................",
    "....................########o###################################o#########.........................................",
    ".....................####################################################..........................................",
    ".......................###########o#######################o###o#########...........................................",
    "........................##############################################.............................................",
    "..........................##############o###o###o###o###o###########...............................................",
    "............................#######################################................................................",
    "..............................###################################..................................................",
    "................................###############################....................................................",
    "...................................#########################.......................................................",
    "......................................##################...........................................................",
    ".............................................######................................................................"
  ] };

  const nail = { x: 89, y: 8, rows: [
    "................###..................",
    "..............#######................",
    ".............#########...............",
    "............###########..............",
    "............############.............",
    "...........######o#######............",
    "...........#####o#o#######...........",
    "...........#####oo#oo######..........",
    "............######o#o#######.........",
    "............#######o#o#######........",
    ".............#######o#o#######.......",
    "..............######oo#oo######......",
    "...............#######o#o#######.....",
    "................#######o#o#######....",
    "...............###o#####o#o#######...",
    "..............###oooo###oo#oo######..",
    ".............###o#ooo#####o#o#######.",
    "............###o#ooo#oo####o#o######.",
    "...........###o#ooo#o#o#####o#o######",
    "..........###oooooooooo#####oo#oo####",
    ".........###o#ooo#o#o#########o######",
    "........###o#ooo#ooo################.",
    ".......###o#ooo#o#o#o##..###########.",
    "......###ooooooooooo###...#########..",
    ".....###o#ooo#o#o#o###.....#######...",
    "....###o#ooo#ooo#o###........###.....",
    "...###o#ooo#o#o#o###.................",
    "...##ooooooooooo###..................",
    "...###o#o#o#o#o###...................",
    "..###ooo#ooo#oo###...................",
    "..##o#o#o#o#o####....................",
    ".###ooooooooo###.....................",
    ".###o#o#o#o####......................",
    ".##o#ooo#oo###.......................",
    "####o#o#o####........................",
    "##ooooo#####.........................",
    "##o########..........................",
    "########.............................",
    ".####................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 34, 1, 1);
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
    const t=frame%48;
    const pull=Math.max(0,Math.min(1,(t-3)/12,(41-t)/10));
    const distance=14-Math.round(14*pull**2);
    paint(magnet);
    rotate(nail,90,45,.22*(1-pull),distance,-distance);
    if(t>14&&t<20)glint(90,45,7-2*Math.abs(17-t));
    return canvas;
  };
})();
return magnet_mono;
},
function(){
const target_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 182;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const target = { x: 15, y: 1, rows: [
    "..................................................###.....................................................",
    ".........................................#####################............................................",
    ".....................................#############################........................................",
    "..................................###################################.....................................",
    "...............................####################o####################..................................",
    ".............................#############o###o###o###o###o###############................................",
    "...........................############o#o#o#o#o#o#o#o#o#o#o#o#o############..............................",
    ".........................###########o##ooo##o###o###o###o###o###o#############............................",
    "........................#########o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########...........................",
    "......................########o##ooooooooooo##o###o###o###o###o###o###o##########.........................",
    ".....................########o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........................",
    "....................########oooooooooooooo##o###o###o###o###o###o###o###o##########.......................",
    "..................#######o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....................",
    ".................#########oooooooooo##o###o###o###o###o###o###o###o###o###o###o#######....................",
    "................#######ooooooooooo#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#######...................",
    "...............########oooooooooo###o##############o############o###o###o###o###o#######..................",
    "..............#######ooooooooo#o#o#o#######ooooooooooooooooo#######o#o#o#o#o#o#o#o#######.................",
    ".............########ooooooo##o###o#####ooooooooooooooooooooooo#######o###o###o###o#######................",
    "............#######ooooooooo#o#o#####ooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#######...............",
    "............#######oooooo###o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o###o###o######...............",
    "...........######ooooooo#o#o#o###ooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o######..............",
    "..........#######oooooo###o#####ooooooooooooooooooo#ooooooooooooooooooo#######o###o###o######.............",
    ".........######o#ooooo#o#o####oooooooooooooo###############oooooooooooooo####o#o#o#o#o#o######............",
    ".........#######ooooo###o#####ooo#ooo#ooo#####################ooo#ooo#ooo#######o###o###o#####............",
    "........#####o#ooooo#o#o####oooooooooo#######o#o#o#o#o#o#o#######oooooooooo####o#o#o#o#o#o#####...........",
    ".......#######oooooo##o####oooooooooo#####o###o###o###o###o#######oooooooooo######o###o###o#####..........",
    ".......######ooooooo#o####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooo####o#o#o#o#o#######.........",
    "......######oooooo##o#####ooo#ooo#######o###o###o###o###o###o###o#####ooo#ooo#######o###o########.........",
    "......#####ooooooo#o####oooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooo####o#o#o#o#o######........",
    ".....#####ooooooo#o####oooooooo###o###o###o###o###o###o###o###o###o#####oooooooo##o###o###o########.......",
    ".....####o#ooooo#o#o##oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo##o#o#o#o#o#o#####.......",
    "....######ooooooo#####ooo#ooo###o###oo##o###o###o###o###o###o###o###o#####ooo#ooo###o###o###o#######......",
    "....#####ooooooo#o###ooooooo###o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###ooooooo###o#o#o#o#o######......",
    "....#####oooooo#####ooooooo###o##oooooo###o###############o###o###o###o#####ooooooo###o###o###o######.....",
    "...######ooooo#o#o##ooooooo##o#ooooooo#o#o#########o#########o#o#o#o#o#o#o##ooooooo##o#o#o#o#o###o###.....",
    "...#####o#ooo###o##oo#ooo#######ooo#o###o#####ooooooooooo#######o###o###o#####ooo#oo####o###o#########....",
    "...####o#o#o#o#o###ooooooo###o#ooo#o#o#o###ooooooooooooooooo###o#o#o#o#o#o###ooooooo###o#o#o#o#o###o##....",
    "..########o###o###ooooooo#####ooooo###o###ooooooooooooooooooo#####o###o###o###ooooooo#####o###########....",
    "..#####o#o#o#o#o##oooooo###o#ooooo#o#o###ooooooooooooooooooooo###o#o#o#o#o#o###oooooo##o#o#o#o#o###o###...",
    "..######o###o#####ooo#oo####ooooo###o##oooooooooooo#oooooooooooo####o###o###o##oo#ooo###o##############...",
    "..#####o#o#o#o###ooooooo###ooooo#o#o###oooooooo#########oooooooo###o#o#o#o#o###ooooooo###o#o###o###o###...",
    ".#####o###o###o##oooooo###o#ooo###o###ooooooo#############ooooooo#####o###o#####oooooo##################..",
    ".####o#o#o#o#o###oooooo##o#ooooo#o###ooooooo###o#o#o#o#o###ooooooo###o#o#o#o#o##oooooo###o#o#o#o#o###o##..",
    ".#######o###o###o#ooo#o####ooo##o###ooooooo#################ooooooo#####o###o###o#ooo#o#################..",
    ".####o#o#o#o#o##oooooo###o#ooo#o#o##oooooo###o#o#o#o#o#o#o###oooooo##o#o#o#o#o###oooooo####o###o########..",
    ".#####o###o#####oooooo####o###o#####ooooo#####o###o###o###o###ooooo###o###o###o##oooooo##################.",
    ".####o#o#o#o#o##oooooo###o#o#o#o###oooooo##o#o#o#o#o#o#o#o#o##oooooo###o#o#o#o###oooooo##o#o#o#o#o###o###.",
    ".#######o###o###o#ooo###o###o###o##ooooo#######################ooooo####o###o#####ooo#o##################.",
    ".####o#o#o#o#o##oooooo###o#o#o#o###ooooo###o#o#o#o#o#o#o#o#o###ooooo###o#o#o#o###oooooo####o###o#########.",
    ".#####o###o#####oooooo####o###o####ooooo##o###o###o###o###o####ooooo##o###o###o##oo#o#o##################.",
    "#####o#o#o#o#o##oooooo###o#o#o#o###ooooo###o#o#o#o#o#o#o#o#o###ooooo###o#o#o#o###oooooo##o#o#o#o#o###o###.",
    "####o###o###o##oo#ooo###o###o#####ooooo#########################ooooo###o###o#####o#o#o##################.",
    "#####o#o#o#o#o##oooooo###o#o#o#o###ooooo###o#o#o#o#o#o#o#o#o###ooooo###o#o#o#o###oooooo####o###o#########.",
    ".#####o###o#####oooooo####o###o####ooooo##o###o###o###o###o####ooooo##o###o#######o#o#o##################.",
    ".####o#o#o#o#o##oooooo###o#o#o#o###ooooo###o#o#o#o#o#o#o#o#o###ooooo###o#o#o#o###oooooo##o#o#o#o#o###o####",
    ".#######o###o###o#ooo###o###o###o##ooooo#######################ooooo####o#########o#o#o###################",
    ".####o#o#o#o#o##oooooo###o#o#o#o###oooooo##o#o#o#o#o#o#o#o#o##oooooo###o#o#o#####oooooo####o###o##########",
    ".#####o###o#####oooooo####o###o#####ooooo#####o###o###o###o###ooooo###o###########o#o#o##################.",
    ".####o#o#o#o#o##oooooo###o#o#o#o#o##oooooo###o#o#o#o#o#o#o###oooooo##o#o#o#o#o###oooooo##o#o#ooo#o###o###.",
    ".#######o###o###o#ooo#o#####o###o###ooooooo#################ooooooo#############o#o#o#o#######o##########.",
    ".####o#o#o#o#o###oooooo##o#o#o#o#o###ooooooo###o#o#o#o#o###ooooooo###o#o###o####oooooo#####o#o#o#########.",
    ".#####o###o###o##oooooo###o###o###o###ooooooo#############ooooooo###############o#o#o#########o##########.",
    "..#####o#o#o#o###ooooooo###o#o#o#o#o###oooooooo#########oooooooo###o#o#o#o#o###ooooooo###o#ooooo###o#o###.",
    "..######o###o#####ooo#oo####o###o###o##oooooooooooo#oooooooooooo################o#o#o#######o#o##########.",
    "..#####o#o#o#o#o##oooooo###o#o#o#o#o#o###ooooooooooooooooooooo###o#o###o###o###oooooo##o###ooo#o###o#####.",
    "..########o###o###ooooooo#####o###o###o###ooooooooooooooooooo#################o#o#o#o#######o#o##########.",
    "...####o#o#o#o#o###ooooooo###o#o#o#o#o#o###ooooooooooooooooo###o#o#o#o#o#o###ooooooo###o#o#ooo#o###o#o##..",
    "...#####o###o###o##oo#ooo#######o###o###o#####ooooooooooo#####################o#o#o#########o###########..",
    "...######o#o#o#o#o##ooooooo##o#o#o#o#o#o#o#########o#########o#o###o###o####ooooooo####o###oo######o####..",
    "....######o###o#####ooooooo###o###o###o###o###############o#################o#o#o#o#######o#o###########..",
    "....#####o#o#o#o#o###ooooooo###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###ooooooo###o#o#ooo#o###o#o###...",
    "....########o###o#####ooo#ooo###o###o###o###o###o###o###o#################o#o#o#o#######o#o############...",
    ".....####o#o#o#o#o#o##oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####oooooooo##o###ooo#o#######o###...",
    ".....#####o###o###o####oooooooo###o###o###o###o###o###o#################o#o#o#o#########o#############....",
    "......#####o#o#o#o#o####oooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooo####o#ooooo#o###o#o#o##....",
    "......######o###o###o#####ooo#ooo#######o###o###o###o#################o#o#o#o#########o#o#############....",
    ".......######o#o#o#o#o####ooooooooo####o#o#o#o#o#o#o#o#o###o###o####ooooooooo######ooo#o#######o#####.....",
    ".......#######o###o###o####oooooooooo#####o###o###o###############o#o#o#o#o#########o#o##############.....",
    "........#####o#o#o#o#o#o####oooooooooo#######o#o#o#o#o#o#o#######oooooooooo####o#o#ooo#o#o###o#o#o##......",
    ".........#######o###o###o#####ooo#ooo#ooo#####################o#o#o#o#o#o#########o#o###############......",
    ".........######o#o#o#o#o#o####oooooooooooooo###############oooooooooooooo######o#o#oo##o###o###o###.......",
    "..........########o###o###o#####ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#########o#o################.......",
    "...........######o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###o#o#o#ooooo#o###o#o#o####........",
    "............########o###o###o######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###########o#o################.........",
    "............#######o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooo#####o###o###o###o#######o#####.........",
    ".............#########o###o###o###o#####ooooooo#o#o#o#o#o#o#o#o#################################..........",
    "..............#######o#o#o#o#o#o#o#o#######ooooooooooooooooo#######o#o#o#o#o#o#o#o#####o#o#o###...........",
    "...............#########o###o###o###o#########################################################............",
    "...............########o#o#o#o#o#o#o#o#o#o#####################o###o###o###o###o#######o######............",
    "................##########o###o###o###o######################################################.............",
    ".................####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####..............",
    "..................##########o###o###o######################################################...............",
    "...................####o#####o#o#o#o#o#o###o###o###o###o###o###o###o###o#######o###o######................",
    "....................##########o###o######################################################.................",
    ".....................####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####..................",
    ".......................###############################################################....................",
    "........................#######o#######o###o###o###o###o###o###o#######o###o###o#####.....................",
    ".........................###########################################################......................",
    "...........................####o#o#o#o#############o#############o#o#o#o#o#o#o####........................",
    "............................#####################################################.........................",
    "..............................#####o###o###o###o#######o###o###o###o###o#######...........................",
    "................................#############################################.............................",
    "..................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............................",
    ".....................................###################################..................................",
    "........................................#############################.....................................",
    "............................................#####################.........................................",
    ".....................................................###.................................................."
  ] };

  const arrow = { x: -3, y: 48, rows: [
    ".................................................................###......",
    "..............................................................##########..",
    ".............................................................############.",
    "............................................................########ooo##.",
    "...........................................................#######ooooo##.",
    "..........................................................######oooooo###.",
    "........................................................######ooooooo#####",
    ".....................................................######ooooooooooo####",
    "...................................................#######ooooooo#o#o#####",
    "................................................######ooooooooooooooo####.",
    "...............................................#####o#o#ooooooo#o#o#o####.",
    "...............................................##ooooooooooooooooooo#####.",
    "...............................................#########ooo#o#o#o#o#####..",
    "................................................#########o#o#oooooo####...",
    ".................................................#######o###o#o#o#o###....",
    "................................................#######o#o#o#oooooo##.....",
    "...............................................#######o###o###o#o####.....",
    "..............................................#######o#o#o#o##oooo##......",
    ".............................................#######o###o#####o#o###......",
    "............................................#######o#o#o#o#####oo###......",
    "...........................................#######o###o#########o##.......",
    "..........................................#######o#o#o#o#######oo##.......",
    ".........................................#######o###o##############.......",
    ".........................###............#######o#o#o#o#########o##........",
    "........................#####..........#######o###o#########.#####........",
    ".......................#######........#######o#o#o#o#######...###.........",
    "......................#########......#######o###o#########................",
    ".....................##########.....#######o#o#o#o#######.................",
    "...................############....#######o###o#########..................",
    "..................#######o#####...#######o#o#o#o#######...................",
    ".................#######o######..#######o###o#########....................",
    "................#######o#o#####.#######o#o#o#o#######.....................",
    "...............#######o#o#############o###o#########......................",
    "..............#######ooo#o###########o#o#o#o#######.......................",
    ".............#######o#o#o###########o###o#########........................",
    "............#######o#ooo#o#########o#o#o#o#######.........................",
    "...........#######o#o#o#o#########o#o#o#########..........................",
    "..........#######o#o#ooo#o#######o#ooo#o#######...........................",
    ".........#######o#o#o#o#o#######o#ooo#########............................",
    "........#######ooo#o#ooo#o#####o#ooo#o#o#####.............................",
    ".......#######o#o#o#o#o#o#####o#ooo#########..............................",
    "......#######o#ooo#o#o#o#####o#ooo#o########..............................",
    ".....#######o#o#o#o#o#o#####o#ooo##########...............................",
    "....#######o#o#ooo#o#o#####o#ooo#o##############..........................",
    "...#######o#o#o#o#o#o#####o#ooo##################.........................",
    "..#######ooo#o#ooo#o#####o#ooo#o##################........................",
    "..####o#o#o#o#o#o#o#####o#ooo######################.......................",
    "..#####o#ooo#o#o#o#####o#ooo#o###o#o#o#o#o#o#o#####.......................",
    "..####o#o#o#o#o#o#####o#ooo########################.......................",
    "..#####o#ooo#o#o#####o#ooo#o###o#o#o#o#o#o#o######........................",
    "..####o#o#o#o#o#####o#ooo#######o###o###o########.........................",
    "..#####o#ooo#o#####o#ooo#o###o#o#ooooooooo######..........................",
    "..####o#o#o#o#####o#ooo########################...........................",
    "..#####o#o#o#####o#ooooo###o#o#o#o#o#o#o######............................",
    "..####o#o#o#####o#oooo######o###o###o#########............................",
    "..#####o#o#####o#ooo#o###o#o#o#o#o#o#o#######.............................",
    "..####o#o#####o#ooo#########################..............................",
    "..#####o#####o#ooo#o###o#o#ooooooooo#######...............................",
    "..####o#####o#ooo#######o###o###o#########................................",
    "..#########o#ooo#o###o#o#o#o#o#o#o#######.................................",
    "..########o#ooo#########################..................................",
    "..#######o#ooo#o###o#o#o#o#o#o#o#######...................................",
    ".#######o#ooo#######o###o###o#########....................................",
    ".######o#ooo#o###o#o#ooooooooo#######.....................................",
    ".#####o#ooo#########################......................................",
    "#####o#ooo#o###o#o#o#o#o#o#o#######.......................................",
    "####o#ooo#######o###o###o#########........................................",
    "#####ooo#o#######################.........................................",
    ".###ooo#########################..........................................",
    ".####o#o#######################...........................................",
    ".#############################............................................",
    "..###########################.............................................",
    "...#########..............................................................",
    "......###................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 23, 1, 1);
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
    const t=frame%48, age=(t+16)%48;
    paint(target);
    if(age>=6){
      const move=Math.max(0,10-age)*6;
      const wobble=[.1,-.14,.1,-.07,.05,-.04,.02][age-10]||0;
      rotate(arrow,66,52,wobble,-move,move);
    }
    return canvas;
  };
})();
return target_mono;
},
function(){
const scissors_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ribbon = { x: 83, y: 5, rows: [
    "...#######################...",
    "..#########################..",
    ".####ooooooooooooooooo#o####.",
    "####o#o#o#o#o#o#o#o#o########",
    "###ooo#ooooooooooooooo#o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "##oo#oooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o########",
    "###oooooooooooooooooo##o#o###",
    "##o#o#ooo#o#o#o#o#o#o#o###o##",
    "###o#ooooooooooooooooo#o#o###",
    ".###o#o#o#o#o#o#o#o#o#######.",
    "..#########################..",
    "...#######################..."
  ] };

  const upper = { x: 5, y: 7, rows: [
    "...................#..................................................................................................",
    "..............###########.............................................................................................",
    "...........#################..........................................................................................",
    "..........#########o#########.........................................................................................",
    "........######ooooooooooo######.......................................................................................",
    ".......#####ooo#ooo#ooo#ooo#####......................................................................................",
    "......####ooooooooooooooooooo####.....................................................................................",
    ".....#####ooo#ooo#ooo#ooo#ooo#####....................................................................................",
    "....####oooooooooooooooooooo#o#####...................................................................................",
    "....####ooo#ooo#########ooo###o####...................................................................................",
    "...###ooooooo##############o#o#o####..................................................................................",
    "..####ooo#oo################o###o####.................................................................................",
    "..###oooooo####.........#####o#o#o###.................................................................................",
    "..###oo#oo####...........#####o######.................................................................................",
    ".###oooooo###.............###o#o#o####................................................................................",
    ".###o#ooo###...............#####o#####................................................................................",
    ".###ooooo###...............####o#o####................................................................................",
    ".###ooo#o###...............###o###o###................................................................................",
    ".###ooooo###...............####o#o####................................................................................",
    "###oo#ooo###..............######o######...............................................................................",
    ".###ooooo###.............######o#o####................................................................................",
    ".###ooo#o###............######o###o####...............................................................................",
    ".###ooooo###...........########o#o######..............................................................................",
    ".###ooooo###..........##########o#########............................................................................",
    ".###oooooo###.........#######o#o#o##########..........................................................................",
    "..###ooooo####........########o##############.........................................................................",
    "..###ooooo#####......########o#o#o############........................................................................",
    "..####ooo###################o###o###o#o#########......................................................................",
    "...###oooo#o###############o#o#o###ooo#o##########....................................................................",
    "....###oooo###o###########o###o###o#o#o#o##########...................................................................",
    "....####oooo#o#o#o#o#o#o#o#o#o#####o#o#o#o###########.................................................................",
    ".....####ooooo##o###o###o###o#####o#o#o#o#o#####o######...............................................................",
    "......####oooooooo#ooo#o#o#o####oo#ooo#ooo#oo###oo######..............................................................",
    ".......####oooooooooooo###o#####o#o#o#o#o#o#o###ooo#######............................................................",
    "........#####ooooooooo#o###########o#o#o#o#o#o###oooo######...........................................................",
    "..........######oooo################o#o#o#o#o###o#ooo#o######.........................................................",
    "...........#################..#######o#ooo#oo###ooooooooo######.......................................................",
    "..............###########......#######o#o#o#######o#ooo#oo#######.....................................................",
    "...................#.............########o#####o#o#o#ooooooo#######...................................................",
    "..................................############ooo#o#o#ooo#ooo#######..................................................",
    "...................................##########ooooooo#o#oooooooo########...............................................",
    "....................................######o#ooo#ooo#ooo##oo#ooo#o########.............................................",
    ".....................................####ooooooooooooooo#o#oooooooo########...........................................",
    "......................................####ooo#ooo#ooo#ooo#o#o#ooo#ooo########.........................................",
    ".......................................####ooooooooooooooooo#oooooooooo########.......................................",
    "........................................####ooo#ooooooooooo#ooo#ooo#ooo#o########.....................................",
    ".........................................####ooooooooooooooooooo#oooooooooo########...................................",
    "..........................................####ooo#ooooooooooo#ooo#ooo#ooo#ooo#######..................................",
    "...........................................####oooooooooooooooooooooooooooooooo########...............................",
    "............................................####ooo#ooo#ooooooooooo#o#o#ooo#ooo#o########.............................",
    ".............................................####oooooooooooooooooooooooooooooooooo########...........................",
    "...............................................###ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo########.........................",
    "................................................#####oooooooooooooooooooooooooooooooooo#######........................",
    ".................................................#######ooo#ooo#ooooooooooo#ooo#ooo#ooo#o########.....................",
    "..................................................#########oooooooooooooooooooooooooooooooo########...................",
    "....................................................##########ooo#ooo#ooooooooooo#ooo#ooo#ooo########.................",
    "......................................................###########oooooooooooooooooooooooooooooo########...............",
    "..........................................................##########ooo#ooo#ooooooooooo#ooo#ooo#o#######..............",
    ".............................................................##########oooooooooooooooooooooooooooo########...........",
    "...............................................................###########ooo#ooooooooooo#ooo#ooo#ooo#######..........",
    "..................................................................###########oooooooooooooooooooooooooo#######........",
    ".....................................................................###########ooo#ooooooooooo#ooo#ooo#o######.......",
    "........................................................................##########ooooooooooooooooooooooooo#####......",
    "...........................................................................###########ooo#ooooooooooo#ooo#ooo####.....",
    "..............................................................................##########oooooooooooooooooooooo####....",
    ".................................................................................###########ooooooooooo#ooo#ooo####...",
    "....................................................................................##########oooooooooooooooooo####..",
    "......................................................................................############ooooooooooo#ooo####.",
    "..........................................................................................##########oooooooooooooo####",
    "............................................................................................############ooooooo#oo####",
    "...............................................................................................###########ooooooooo###",
    "..................................................................................................############ooo#####",
    ".....................................................................................................##########oo#####",
    "........................................................................................................#############.",
    "...........................................................................................................#########..",
    "..............................................................................................................#####..."
  ] };

  const lower = { x: 5, y: 24, rows: [
    "..............................................................................................................#####...",
    "...........................................................................................................#########..",
    "........................................................................................................#############.",
    ".....................................................................................................##########oo#####",
    "..................................................................................................############o#o#####",
    "...............................................................................................###########ooooooooo###",
    "............................................................................................############ooooooo#o#####",
    "..........................................................................................##########oooooooooooooo####",
    "......................................................................................############o#ooooooooo#o#o####.",
    "....................................................................................##########oooooooooooooooooo####..",
    ".................................................................................###########o#ooooooooo#o#o#o#o####...",
    "..............................................................................##########oooooooooooooooooooooo####....",
    "...........................................................................###########o#o#ooooooooo#o#o#o#o#o####.....",
    "........................................................................##########ooooooooooooooooooooooooo#####......",
    ".....................................................................###########o#o#o#ooooooooo#o#o#o#o#o######.......",
    "..................................................................###########oooooooooooooooooooooooooo#######........",
    "...............................................................###########o#o#o#ooooooooo#o#o#o#o#o#o#######..........",
    ".............................................................##########oooooooooooooooooooooooooooo########...........",
    "..........................................................##########o#o#o#o#ooooooooo#o#o#o#o#o#o#######..............",
    "......................................................###########oooooooooooooooooooooooooooooo########...............",
    "....................................................##########o#o#o#o#o#ooooooooo#o#o#o#o#o#o########.................",
    "..................................................#########oooooooooooooooooooooooooooooooo########...................",
    ".................................................#######o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o########.....................",
    "................................................#####oooooooooooooooooooooooooooooooooo#######........................",
    "...............................................###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o########.........................",
    "..............................................###oooooooooooooooooooooooooooooooooo########...........................",
    "............................................####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o########.............................",
    "...........................................####oooooooooooooooooooooooooooooooo########...............................",
    "..........................................####o#o#o#ooooooooo#o#o#o#o#o#o#o#o########.................................",
    ".........................................####ooooooooooooooooooo#oooooooooo########...................................",
    "........................................####o#o#o#ooooooo#o#o#o#o#o#o#o#o########.....................................",
    ".......................................####ooooooooooooooooo#oooooooooo########.......................................",
    "......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................................",
    ".....................................####ooooooooooooooo#o#oooooooo########...........................................",
    "....................................######o#o#o#o#o#o#o#o#o#o#o#o########.............................................",
    "...................................##########ooooooo#o#oooooooo########...............................................",
    "..................................############o#o#o###o#o#o#o#######..................................................",
    "...................#.............########o#####o#o#o#ooooooo#######...................................................",
    "..............###########......#######o#o#o#####o#o#o#o#o########.....................................................",
    "...........#################..#######o#ooo#oo###ooooooooo######.......................................................",
    "..........#######oo#################o#o#o#o#o###o#o#o#o######.........................................................",
    "........#####oooooooooooo##########o#o#o#o#o#o###oooo######...........................................................",
    ".......####oooooooooooooo#o#####o#o#o#o#o#o#o###o#o#######............................................................",
    "......####ooooooooooooooooooo###oo#ooo#ooo#oo###oo######..............................................................",
    ".....####oooooo#ooo#ooo#ooo#o#####o#o#o#o#o#####o######...............................................................",
    "....####oooooooooooooooooooo#o#####o#o#o#o###########.................................................................",
    "....###oooooo#o#########o#o#o#####o#o#o#o##########...................................................................",
    "...###ooooooo##############o#o#o###ooo#o##########....................................................................",
    "..####ooooo###################o#####o#o#########......................................................................",
    "..###oooooo####......########o#o#o############........................................................................",
    "..###oooo#####........##########o############.........................................................................",
    ".###oooooo###.........#######o#o#o##########..........................................................................",
    ".###ooo#o###..........########o###o#######............................................................................",
    ".###ooooo###...........########o#o######..............................................................................",
    ".###o#ooo###............########o######...............................................................................",
    ".###ooooo###.............######o#o####................................................................................",
    "####ooo#o###..............####o###o####...............................................................................",
    ".###ooooo###...............####o#o####................................................................................",
    ".###o#ooo###...............#####o#####................................................................................",
    ".###ooooo###...............####o#o####................................................................................",
    ".###ooo#o###...............###o###o###................................................................................",
    ".###oooooo###.............###o#o#o####................................................................................",
    "..####ooo#####...........#######o####.................................................................................",
    "..###ooooo#####.........#####o#o#o###.................................................................................",
    "..####o#o#o###################o######.................................................................................",
    "...###oo#o#o###############o#o#o####..................................................................................",
    "....####o###o###########o###o######...................................................................................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#####...................................................................................",
    ".....#####o###o###o###o###o#######....................................................................................",
    "......#####o#o#o#o#o#o#o#o#o#####.....................................................................................",
    ".......#####o###o###o###o#######......................................................................................",
    "........#######o#o#o#o#o#######.......................................................................................",
    "..........###################.........................................................................................",
    "...........#################..........................................................................................",
    "..............###########.............................................................................................",
    "...................#.................................................................................................."
  ] };

  const bolt = { x: 46, y: 41, rows: [
    "...........###...........",
    ".......###########.......",
    ".....###############.....",
    "....#################....",
    "...#########o#########...",
    "..#######o#o#o#o#######..",
    "..#####ooooooooooo#####..",
    ".######o#o#o#o#o#o######.",
    ".#####ooooooooo##oo#####.",
    ".####o#o#o#o#o#####o####.",
    ".####oooooooo####ooo####.",
    "#####o#o#o#o#####o#o#####",
    "####oooooo#####oooooo####",
    "#####o#o#####o#o#o#o#####",
    ".####ooo####oooooooo####.",
    ".####o#####o#o#o#o#o####.",
    ".#####oo##ooooooooo#####.",
    ".######o#o#o#o#o#o######.",
    "..#####ooooooooooo#####..",
    "..#######o#o#o#o#######..",
    "...#########o#########...",
    "....#################....",
    ".....###############.....",
    ".......###########.......",
    "...........###..........."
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
    const t=frame%48;
    const angle=t<40 ? .34*Math.max(0,Math.sin(t*Math.PI/10)):0;
    const drop=2*Math.max(0,Math.min(10,t-25));
    paint(ribbon,0,0,(x,y,col)=>{
      const v=y>53?y+drop:y;
      dot(x,v,drop&&(y===53||y===54)?'#':col);
    });
    rotate(upper,58,53,-angle);
    rotate(lower,58,53,angle);
    paint(bolt);
    return canvas;
  };
})();
return scissors_mono;
}
]);
