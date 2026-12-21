window.pixelBatch("1091-mono",[
function(){
const like_mono = (() => {
  // いいね　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hand = { x: 20, y: 0, rows: [
    ".......................................#######..........................................................",
    ".....................................############.......................................................",
    "....................................###############.....................................................",
    "...................................##################...................................................",
    "..................................####################..................................................",
    ".................................#########oo###########.................................................",
    "................................#######o#o#o#o##########................................................",
    "................................######o#ooooooo#oo#######...............................................",
    "...............................######o#o#ooo#ooo#o########..............................................",
    "...............................#######ooooooooooo#oo#######.............................................",
    "...............................######o#ooo#ooo#ooo#o########............................................",
    "...............................######oooooooooooooo#oo######............................................",
    "...............................######ooo#ooooooo#ooo#o#######...........................................",
    "...............................#####o#ooooooooooooooo#o######...........................................",
    "...............................######o#ooooooooooo#o#o#o######..........................................",
    "...............................#####ooooooooooooooooooo#######..........................................",
    "..............................#######ooo#ooooooooooo#o#o######..........................................",
    "..............................######o#ooooooooooooooo#ooo######.........................................",
    "..............................#######o#ooooooooooo#ooo#o#######.........................................",
    "..............................######ooooooooooooooooooo#o######.........................................",
    "..............................#####o#ooo#ooooooooooo#o#o#o#####.........................................",
    ".............................######oo#ooooooooooooooooooo######.........................................",
    ".............................######o#o#ooooooooooooooo#o#o#####.........................................",
    ".............................#####o#ooooooooooooooooooo#oo#####.........................................",
    ".............................######o#ooo#ooooooooooo#o#o#o#####.........................................",
    "............................######ooooooooooooooooooooooo######.........................................",
    "............................#####o#ooo#ooooooooooo#ooo#o#o#####.........................................",
    "...........................######oo#ooooooooooooooooooo#oo#####.........................................",
    "...........................######o#o#ooooooooooooooo#o#o#o#####.........................................",
    "..........................######o#ooooooooooooooooooooooo######.........................................",
    "..........................#######o#ooo#ooooooooooo#ooo#o#######.........................................",
    ".........................#######ooooooooooooooooooooooo#o######.........................................",
    ".........................######o#ooo#ooooooooooooooo#o#o#######.........................................",
    "........................######ooo#ooooooooooooooooooo#ooo#####..........................................",
    "........................#######o#o#ooooooooooooooo#ooo#o######..........................................",
    ".......................######oo#ooooooooooooooooooooooo#######..........................................",
    "......................#######o#o#ooooooooooooooo#ooo#o#o######..........................................",
    "......................######o#ooooooooooooooooooooooo#oo#####...........................................",
    ".....................######o#o#ooooooooooooooooooo#o#o#o#####...........................................",
    "....................######o#ooooooooooooooooooooooo#ooo######...........................................",
    "...................########o#ooooooooooooooooooo#ooo#o#####################################.............",
    "...................#######ooooooooooooooooooooooooooo#o#######################################..........",
    "..................#######o#ooo#ooooooooooooooo#ooo#o#o##########################################........",
    ".................#######ooooooooooooooooooooooooooo#oo############################################......",
    "................#######o#ooo#ooooooooooooooooooo#o#o#o#############################################.....",
    "............##########ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###############....",
    ".......##############o#ooo#ooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    ".....###############ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######..",
    "...################o#ooo#ooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######..",
    "..################ooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo######.",
    ".##############o#o#ooo#ooooooooooooooooooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.",
    ".#########o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo######",
    "#####o#o#o#o#o#o#ooo#ooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o######",
    "######ooo#ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#######o#o#ooo#ooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#######o#o#o#ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o######",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "#######o#o#ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    "#######o#o#o#ooo#ooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "######ooo#ooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oo######..",
    "#######o#o#ooo#ooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####...",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######...",
    "#######o#o#o#ooo#ooooooooooooooooooooooo#ooooooooooooooooooooooooooo#######################o########....",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo################################.....",
    "#######o#o#ooo#ooooooooooooooooooooooo#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o########....",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#######...",
    "#######o#o#o#ooo#ooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#o#o######..",
    "######ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    "#######o#o#ooo#ooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######.",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    "#######o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.",
    "#######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.",
    "#######o#o#o#ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.",
    "#######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######..",
    "#######o#o#o#ooo#ooooooooooooooooooooooooooooooooo#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######...",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo########...",
    ".######o#o#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo########################o########....",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################################.....",
    ".######o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#oooooooooooooo##o#o#o#o#o#o#o#o#o#o##########......",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo######......",
    ".######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.....",
    ".######o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#####.....",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.....",
    ".######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####.....",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####.....",
    ".######o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######.....",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####......",
    ".######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o######......",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.......",
    ".######o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#######.......",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#######........",
    ".######o#o#ooo#oooooooooooooooooooooooooooooooooooooooooooooo########################o#o#######.........",
    ".#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooo##################################..........",
    ".######o#o#o#ooo#oooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o###########...........",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#######............",
    ".######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#######.............",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.............",
    ".######o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######.............",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.............",
    ".######o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#######.............",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.............",
    ".######o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######..............",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..............",
    ".######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######..............",
    ".#####o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######...............",
    "..#######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######...............",
    "..#########oo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######................",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "....#############oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.................",
    ".....################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................",
    ".......###################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########...................",
    "..........##########################################################################....................",
    ".............#####################################################################......................",
    "................#################################################################.......................",
    "...................############################################################.........................",
    "......................#######################################################...........................",
    "............................##############################################.............................."
  ] };

  const cuff = { x: -1, y: 46, rows: [
    ".......###########################.......",
    ".....###############################.....",
    "....#################################....",
    "...###################################...",
    "..########o###o###o###o###o###o########..",
    ".######o#ooooooo#ooo#ooo#ooo#ooo#o######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "#####o#ooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "######o#ooooooooooooooooo#o#o#o#o#o######",
    "#####ooooooooooooooooooooooo#ooo#ooo#####",
    "######o#ooooooooooooooooo#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o###o#o#o#o#o#o######",
    "#####oooooooooooooo#######oo#ooo#ooo#####",
    "######o#o#o#o#o#o#####o#####o#o#o#o######",
    "#####o#ooooooooo###ooooooo###o#o#o#o#####",
    "######o#o#o#o#o###ooooooo#o###o#o#o######",
    "#####oooooooooo##ooooooooooo##oo#ooo#####",
    "######o#o#o#o#o##oooooooooo###o#o#o######",
    "#####o#oooooooo##ooooooooooo###o#o#o#####",
    "######o#o#o#o###o#ooooooo#o#o###o#o######",
    "#####oooooooooo##ooooooooooo##oo#ooo#####",
    "######o#o#o#o#o###o#o#o#o#o###o#o#o######",
    "#####o#oooooooo##ooooooooooo###o#o#o#####",
    "######o#o#o#o#o###############o#o#o######",
    "#####ooooooooooo###ooooooo###ooo#ooo#####",
    "######o#o#o#o#o#o#####o#####o#o#o#o######",
    "#####o#oooooooooooo########o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o###o#o#o#o#o#o######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###########################o######",
    "#####o#############################o#####",
    "#########################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o###o###o###o###o###o###o###o#####.",
    "..#######ooooooooooooooooooooo#o#######..",
    "...###################################...",
    "....#################################....",
    ".....###############################.....",
    ".......###########################......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 22, 1, 1);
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
    const t=frame%48;
    const lift=pulse(t,5,12,14,22),settle=pulse(t,22,25,26,32);
    const y=-R(6*lift-2*settle);
    paint(hand,0,y);
    paint(cuff,0,R(y*.72));
    return canvas;
  };
})();
return like_mono;
},
function(){
const bookmarkribbon_mono = (() => {
  // しおり　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const ribbon = { x: 15, y: -2, rows: [
    "..............###############################################################..............",
    "...........#####################################################################...........",
    ".........#########################################################################.........",
    ".......#############################################################################.......",
    "......###############################################################################......",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....###################################################################################....",
    "...######o#o#o#o#o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#o######...",
    "...###########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#############...",
    "..#####o#o#o#o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#o#o#o#o#####..",
    "..##########o+o+o+o+ooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+##o############..",
    ".######o#o#o+o+ooooooooooooooooooooooooooooooooooooooooooo+ooo+ooo+o+o+o+o#o#o#o#o#o######.",
    ".#########o+o+o+ooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o###o###########.",
    ".######o#o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#o#o#o#o######.",
    "##########o+o+ooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#######o#o+ooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o#o#o#o#o#o#######",
    "##########o+ooooooo+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o############",
    "#####o#o#o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o#o#o#o#o#o#######",
    "########o+o+ooooo+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o############",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o############",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+o+o+o+ooooooooooooo+o+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+ooooooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+##o+ooo+o+o+o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+o+o+ooooooooooo#o#ooooooooooo+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+######o#ooo+o+o+o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+o+o+ooo+ooooo#o#ooo#o#o#ooooooo+o+o+o+o+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####o#o######+o#o+o+o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooooo+o+o+ooooooooo#o#ooo###o#o#o#ooooooooooo+o+o+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o+o+o#o+o##################+o#o+o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+ooo+o+o+ooo+ooo+o#o#oo########o#o#o#o#ooooo+ooo+o+o+o+o#o#o#ooo#o#######",
    "#########+o+o+o+o+o+o+o+o+o+o+o#o+o###o#############o#####o#o+o+o+o+o+o+o+o###o#o##########",
    "#####o#o#ooooooooooooo+ooooooooooo#o#oo##############o#o#o#ooooooooo+o+o+o#o#o#ooo#o#######",
    "########o+o+o+o+o+o+o+o+o+o+o#o+o###o#################o#####o+o+o+o+o+o+o+##o###o##########",
    "#####o#o#o+ooo+ooo+o+o+ooo+ooo#o#o#o###################o#o#o#o+ooo+ooo+o+o#o#o#o#o#o#######",
    "#########+o+o+o+o+o+o+o+o+o#o#####o#####################o#####o#o+o+o+o+o+o###o############",
    "#####o#o#ooooooooo+ooooooooo#o#o############...##########ooo#o#o#ooooooooo#o#o#o#o#o#######",
    "########o+o+o+o+o+o+o+o+o+o###o############.....############o###o##+o+o+o+o#o###o##########",
    "#####o#o#o+ooo+o+o+ooo+ooo#o#o############.......###########oo#o#o#ooo+ooo+o#o#o#o#o#######",
    "#########+o+o+o+o+o+o+o+####o############.........############o###o##+o+o+o+##o############",
    "#####o#o#ooooooooooooooo#o#o###########.............###########o#o#o#o#ooooo#o#o#o#o#######",
    "########o+o+o+o+o+o+o+####o###########...............###########o###o###o+o+o###o##########",
    "#####o#o#o+ooo+ooo+o#o#ooo##########...................##########o#o#o#o#o+o#o#o#o#o#######",
    "#########+o+o+o+o+o#####o##########.....................##########o#######o+##o############",
    "#####o#o#o+ooooooo#o#oo###########.......................############o#o#o#o#o#o#o#o#######",
    "########o+o+o+o+o###o############.........................############o#####o###o##########",
    "#####o#o#o+ooo+o#o#o###########.............................###########o#o#o#o#o#o#o#######",
    "#########+o+o+o###o###########...............................###########o#####o############",
    "#####o#o#o+ooo#o#o##########...................................##########ooo#o#o#o#o#######",
    "########o#######o##########.....................................##########o#####o##########",
    "#####o#o#o#o#o#o##########.......................................##########ooo#o#o#o#######",
    "#########################.........................................#########################",
    "#####o#o#o#o###########.............................................##########oo#o#o#######",
    "##########o###########...............................................###########o##########",
    "#####o#o#o##########...................................................#########oo#o#######",
    "###################.....................................................###################",
    "#####o############.......................................................##################",
    "#################.........................................................#################",
    "###############.............................................................###############",
    "##############...............................................................##############",
    ".###########...................................................................###########.",
    ".##########.....................................................................##########.",
    "..########.......................................................................########..",
    "...######.........................................................................######...",
    ".....##.............................................................................##....."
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

  const { round:R, sin, PI, floor, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54;
    const phase=t*PI/27;
    paint(ribbon,0,0,(x,y,c)=>{
      const dx=R(max(0,y-56)*.11*sin(phase-y/40));
      const d=y+floor((x-20)/4)-(t-5)*4.4;
      const light=d>=0&&d<9&&c==='+';
      dot(x+dx,y,light&&(d<5||(x+y)%3===0)?'o':c);
    });
    return canvas;
  };
})();
return bookmarkribbon_mono;
},
function(){
const save_mono = (() => {
  // 保存　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shell = { x: -2, y: -2, rows: [
    "..........#########################################################################################..........................",
    "........#############################################################################################........................",
    "......################################################################################################.......................",
    ".....##################################################################################################......................",
    "....####################################################################################################.....................",
    "...###########o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############....................",
    "..###########################o#o##########################################################################...................",
    "..######o#o#o#o#o#o#o#o#o#####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o########..................",
    ".######o###o#o#o#o#o#o#o#o###o#o###################################################################o########.................",
    ".#####o#o#o#ooooooooooooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o########................",
    "###########ooooooooooooooo###o#o##################################################################oo##########...............",
    "######o#o#oooooooooooooooo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#o########..............",
    "#######o#ooooo#o#o#o#o#o#o###o#o###################################################################ooo#o########.............",
    "######o#ooooo#ooooooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooooo#o########............",
    "#########ooo#ooooooo#o#o#o###o#o###################################################################o#ooo##########...........",
    "######o#ooooooooooooooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooooo#o########..........",
    "#######o#ooo#ooooooo#o#o#o###o#o###################################################################o#o#ooo#o########.........",
    "######o#ooooooooooooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooooo#o########........",
    "#########ooo#ooooooo#o#o#o###o#o###################################################################o#o#o#ooo##########.......",
    "######o#ooooooooooo#ooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooo#ooooo#o########......",
    "#######o#ooo#ooo#o#o#o#o#o###o#o###################################################################o#o#o#o#ooo#o########.....",
    "######o#ooooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooooo#o########....",
    "#########ooo#o#o#o#o#o#o#o###o#o###################################################################o#o#o#o#o#ooo##########...",
    "######o#ooooooooooo#ooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooo#ooo#ooooo#o########..",
    "#######o#ooo#ooo#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#ooo#o########.",
    "######o#ooooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#ooooo#o#######.",
    "#########ooo#o#o#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#ooo#########",
    "######o#ooooooooooo#ooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooo#ooo#ooo#ooooo#o######",
    "#######o#ooo#ooo#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#ooo#o#o#o######",
    "#########ooo#o#o#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooooo#ooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooo#ooo#ooo#ooo#o#o######",
    "#######o#ooo#ooo#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#ooo#o#o#o######",
    "#########ooo#o#o#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooooo#ooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooo#ooo#ooo#ooo#o#o######",
    "#######o#ooo#ooo#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#ooo#o#o#o######",
    "#########ooo#o#o#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooooo#ooo#oo####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#ooo#ooo#ooo#o#o#o#o######",
    "#######o#ooo#ooo#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#o#o#o#o#o######",
    "#########ooo#o#o#o#o#o#o#o###o#o###################################################################o#o#o#o#o#o#o#o#o#########",
    "######o#ooooooooooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o#o#o#o#o#o#o#o######",
    "#######o#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#o#o#########################################################################o#o#o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo#oo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#o#o#######################################################################o#o#o#o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#ooo#o#######################################################################o#o#o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#o#o#o###################################################################o#o#o#o#o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo#ooo#######################################################################o#o#o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#o#############################################################################o#o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#oo##############################################################################o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooooo#ooo#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#o#ooo#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#####o#o######",
    "#########ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o###o#########",
    "######o#ooooo#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o######",
    "#######o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#########",
    "######o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#########",
    "######o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#########",
    "######o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#########",
    "######o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o######",
    "#######o#o#########o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#########o#########",
    "######o#o###########o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########o#o######",
    "#########o#########o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#########o#########",
    "######o#o###########o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########o#o######",
    "#######o#o#########o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#########o#########",
    "######o#o###########o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########o#o######",
    "#########o#########o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#########o#########",
    "######o#o###########o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########o#o######",
    "#######o#o#########o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#########o#########",
    "######o#o###########o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o###########o#o######",
    "#########o#ooooooo#o#o#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o#o#ooooooo#o#########",
    "######o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o######",
    "#######o#o#o#o#o#o#o#o#####o#####################################################################o#####o#o#o#o#o#o#o#########",
    "######o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o######",
    "#############################################################################################################################",
    "######o#o#o#o#o#o#o#o#o#o###########################################################################o#o#o#o#o#o#o#o#o#o######",
    "#######o###########################################################################################################o#########",
    "######o#o###########################################################################################################o#o######",
    "#############################################################################################################################",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..#########################################################################################################################..",
    "...#######################################################################################################################...",
    "....#####################################################################################################################....",
    ".....###################################################################################################################.....",
    "......#################################################################################################################......",
    "........##############################################################################################################.......",
    "..........##########################################################################################################........."
  ] };

  const shutter = { x: 25, y: -1, rows: [
    "....###################################################....",
    "..#######################################################..",
    ".#########################################################.",
    ".#########################################################.",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#ooooooooooooooooooooooooooooo###o###o###o###o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooo#####",
    "####o#ooooooooooooooooooooooooooooo#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooooooooooooooooo###############o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooooooooooooooo#o#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooooooooooooooooo###############o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooooooooooooooo#o#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooooooo#ooooo#o#o###############o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooooooooooo#ooo#o#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooooooo#ooooo#o#o#o#o###############o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooooo#ooooooo#ooo#ooo#o#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooooo#ooooo#o#o#o#o#o#o#o###############o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooooooo#ooooooo#ooo#ooo#ooo#o#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o###############o#o#o####",
    "#####ooooooooooooooooooooooooooooooo#############ooooo#####",
    "####o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o###########o#ooo#o####",
    "####oooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooo#####",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".#########################################################.",
    ".#########################################################.",
    "..#######################################################..",
    "....###################################################...."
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
    const t=frame%60;
    const slide=R(11*pulse(t,6,14,28,42));
    paint(shell);
    paint(shutter,slide);
    return canvas;
  };
})();
return save_mono;
},
function(){
const deletebin_mono = (() => {
  // 削除　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bin = { x: 11, y: 28, rows: [
    ".................................................#.................................................",
    "..............................#######################################..............................",
    ".......................#####################################################.......................",
    ".....#########################################################################################.....",
    "...#############################################################################################...",
    "..###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################..",
    ".#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.",
    ".################ooo#ooo#oo##############################################ooo#ooo#oo###############.",
    "######o#####o#o#o#o#############################################################o#o#o#o#####o######",
    "###########o#o#######################################################################o#o###########",
    "########o#o#############################################################################o#o########",
    "#######o#o###############################################################################ooo#######",
    "######o#o#################################################################################o#o######",
    "#######o#o###############################################################################o#o#######",
    ".#######o#o#############################################################################o#o#######.",
    ".#########oo#oo######################################################################ooo##########.",
    ".#####o#####o#o#o#o#############################################################o#o#o#o#####o#####.",
    ".######oo########o#o#o#o#o###############################################o#o#o#o#o#########o######.",
    ".#####o#o#o####ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####o#######.",
    ".#####oo#o#o#o###ooooo#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########oooo###o#o#o#o######.",
    ".#######o###o###o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o###o#########.",
    ".######ooo#o#o#o#o#o#o#######################################################o#o#o#o#o#o#o#o######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o#o#######.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########.",
    ".######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########..",
    "..#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#o#ooo#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..",
    "..######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#######..",
    "..######o#ooooooooo#ooo#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o###o######..",
    "..#######ooooooooooooooo###o#o#ooooooooooooooo###o#o#ooooooooooooooo###o#o#o#ooo#ooo#o#o#o#######..",
    "..######o#ooooooo#ooo###########o#o#o#o#o#o###########o#o#o#o#o#o###########o#o#o#o#o###o########..",
    "..######oo#ooooooooooo#######o#o#ooooooooooo#######o#o#ooooooooooo#######o#o#ooooo#o#o#o#o#######..",
    "...#####o#ooooooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o###o#####...",
    "...######ooooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o#o######...",
    "...#####o#o#ooooo#ooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o#######...",
    "...#####oo#ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o#o######...",
    "...#####o#o#ooooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o###o#####...",
    "...######ooooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o#o######...",
    "...#######o#ooooo#ooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o#######...",
    "...######o#ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o#o######...",
    "...#######o#ooooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o#########...",
    "...######ooooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o#o######...",
    "...#######o#ooooooooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o#######...",
    "....#####o#ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o#o#####....",
    "....######o#ooooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o########....",
    "....#####ooo#ooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o#o#####....",
    "....######o#ooooooooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o######....",
    "....#####o#ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o#o#####....",
    "....######o#ooooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o########....",
    "....######oo#ooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o#######....",
    "....######o#ooooooooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o######....",
    "....#######ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o#######....",
    "....######o#ooooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o########....",
    "....######oo#ooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o#######....",
    "....######o#o#ooooooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o######....",
    ".....######ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o######.....",
    ".....#####o#o#ooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o#######.....",
    ".....#####oo#ooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o######.....",
    ".....#####o#o#ooooooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o###o#####.....",
    ".....######ooooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooooo#o#o#o######.....",
    ".....#####o#o#ooooo#o############oooo#o#o#o###########ooooo#o#o#o############oooo#o###o#######.....",
    ".....######o#ooooooooo#########o#ooooooooooo#########o#ooooooooooo#########o#ooo#ooo#o#o######.....",
    ".....#######o#ooooooo###########ooooo#o#o#o############oooo#o#o#o###########ooooo#o#o#########.....",
    ".....######ooo#ooooooo#######o#o#ooooooooooo#######o#o#ooooooooooo#######o#o#ooooo#o#o#o######.....",
    ".....#######o#oooooooo###########oooo#o#o#o###########ooooo#o#o#o############oooo#o###o#######.....",
    ".....######o#ooooooooo#o###o#o#o#ooooooooooo#o###o#o#o#ooooooooooo#o###o#o#o#ooo#ooo#o#o######.....",
    ".....#######o#ooooooo#o#ooooooooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#########.....",
    "......#####ooo#ooooooooo#o#o#o#ooooooooooooooo#o#o#o#ooooooooooooooo#o#o#o#ooo#ooo#o#o#o#####......",
    "......######o#o#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o######......",
    "......#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#####......",
    "......######o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "......#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "......######oo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######......",
    ".......######ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######.......",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".......######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.......",
    "........######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o########........",
    "........######oooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".........######oooooo##########################################################ooo#o######.........",
    "..........######ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........########oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#########..........",
    "...........#############################################################################...........",
    "............###########################################################################............",
    ".............#########################################################################.............",
    "...............#####################################################################...............",
    ".................#################################################################.................",
    "...................#############################################################..................."
  ] };

  const lid = { x: 2, y: 2, rows: [
    "............................................##############################...........................................",
    ".........................................####################################........................................",
    "......................................#########################################......................................",
    ".....................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....................................",
    "....................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................................",
    "...................................###ooo#ooooooooooooooooooooooooooooooo#ooo#o###...................................",
    "..................................###o#o#ooooooooooooooooooooooooooooooooo#o#o#o###..................................",
    ".................................###o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o###.................................",
    ".................................####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................................",
    "................................###oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####................................",
    "................................###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###................................",
    "................................####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................................",
    "...............................####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............................",
    "...............................###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...............................",
    "...............................####ooo#o#o#o#############################o#o#o#o#o####...............................",
    "...............................###ooooo#o#o#o###########################o#o#o#o#o#o###...............................",
    "...............................####ooo#o#o#o#############################o#o#o#o#o####...............................",
    "...............................###ooooooo#ooo###.....................###o#ooo#ooo#o###...............................",
    "...............................####ooo#o#o#o####.....................####o#o#o#o#o####...............................",
    "...............................###ooooo#o#o#o###.....................###o#o#o#o#o#o###...............................",
    "...............................####ooo#o#o#o####.....................####o#o#o#o#o####...............................",
    "...............................###ooooooo#ooo###.....................###o#ooo#ooo#o###...............................",
    "..............#####################ooo#o#o#o#############################o#o#o#o#o#####################..............",
    "...........###############################################################################################...........",
    ".........###################################################################################################.........",
    ".......#######################################################################################################.......",
    "......#########################################################################################################......",
    ".....###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.....",
    "....#########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#########....",
    "...#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########...",
    "...######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o######...",
    "..######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######..",
    "..#######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#######..",
    ".#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.",
    ".######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    "#######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#######################################################################################################o######",
    "#####o###############################################################################################################",
    "######o#######################################################################################################o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####################################################################################################################",
    ".###################################################################################################################.",
    ".###################################################################################################################.",
    "..#################################################################################################################..",
    "...###############################################################################################################...",
    ".....###########################################################################################################....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 25, 1, 1);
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
    const t=frame%48;
    const lift=11*pulse(t,5,12,16,24)+3.8*pulse(t,24,27,28,33);
    paint(bin);
    paint(lid,0,-R(lift));
    return canvas;
  };
})();
return deletebin_mono;
},
function(){
const login_mono = (() => {
  // ログイン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const door = { x: 44, y: -2, rows: [
    ".................#############################################.................",
    "..............###################################################..............",
    "............#######################################################............",
    "..........###########################################################..........",
    "........###############################################################........",
    ".......###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.......",
    "......#########o###o###o###o###o###o###o###o###o###o###o###o###o#########......",
    ".....#########o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########.....",
    "....#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#########....",
    "....######o#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o######....",
    "...########o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o########...",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####...",
    "..#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..######o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######..",
    ".######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".#######oo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "######o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o######",
    "#######o#ooooo#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#######",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "########oooooo#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#########",
    "######o#ooooooo#ooo#o#o#o#############################o#o#o#ooo#ooo#ooo#o######",
    "#######o#ooooo#o#o#o#######################################o#o#o#o#o#o#o#######",
    "######o#ooooo#o#o#o#o#####################################o#o#o#o#o#o#o#o######",
    "#####o#ooooooo#o#o###o###################################o###o#o#o#o#o#########",
    "######o#ooooooo#ooo#o#####################################o#ooo#ooo#ooo#o######",
    "#######o#ooooo#o#o#o#######################################o#o#o#o#o#o#o#######",
    "######o#ooooo#o#o#o#o######.........................######o#ooooo#o#o#o#o######",
    "#####o#ooo#ooo#o#o#########.........................#####o###o#o#o#o#o#########",
    "######o#ooooo#o#o#o#o######.........................######o#ooooooo#ooo#o######",
    "#######o##oo###o###o#######.........................#######o#o#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o######.........................######o#ooooo#o#o#o#o######",
    "#####o###o###o###o#########.........................#####o###o#o#o#o#o#########",
    "###########################.........................######o#ooooooo#ooo#o######",
    ".#########################..........................#######o#o#o#o#o#o#o#######",
    ".#########################..........................######o#ooooo#o#o#o#o######",
    "..#######################...........................#####o###o#o#o#o#o#########",
    "...#####################............................######o#ooooooo#ooo#o######",
    ".....#################..............................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    "....................................................#######o#o#o#o#o#o#o#######",
    "....................................................######o#ooooo#o#o#o#o######",
    "....................................................#####o###o#o#o#o#o#########",
    "....................................................######o#ooooooo#ooo#o######",
    ".....#################..............................#######o#o#o#o#o#o#o#######",
    "...#####################............................######o#ooooo#o#o#o#o######",
    "..#######################...........................#####o###o#o#o#o#o#########",
    ".#########################..........................######o#ooooooo#ooo#o######",
    ".#########################..........................#######o#o#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o######.........................######o#ooooo#o#o#o#o######",
    "#####o#o#o#o#o#o#o#########.........................#####o###o#o#o#o#o#########",
    "######o#ooo#ooo#ooo#o######.........................######o#ooo#ooo#ooo#o######",
    "#######o#o#ooo#o#o#o#######.........................#######o#o#o#o#o#o#o#######",
    "######o#o#ooooo#o#o#o######.........................######o#o#o#o#o#o#o#o######",
    "#####o#o#o#ooo#o#o#########.........................#####o###o#o#o#o#o#########",
    "######o#ooooooo#ooo#o######.........................######o#ooo#ooo#ooo#o######",
    "#######o#o#ooo#o#o#o#######################################o#o#o#o#o#o#o#######",
    "######o#o#ooooo#o#o#o#####################################o#o#o#o#o#o#o#o######",
    "#####o#o#o#ooo#o#o###o###################################o###o#o#o#o#o#########",
    "######o#ooooooo#ooo#o#####################################o#ooo#ooo#ooo#o######",
    "#######o#o#ooo#o#o#o#######################################o#o#o#o#o#o#o#######",
    "######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#ooooo#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#########",
    "######o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o######",
    "#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######",
    ".########o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    ".######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######..",
    "..#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    "...#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#####...",
    "...########o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o########...",
    "....######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o######....",
    "....#########o###o###o###o###o###o###o###o###o###o###o###o###o###o#########....",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    "......#########o###o###o###o###o###o###o###o###o###o###o###o###o#########......",
    ".......#################################################################.......",
    "........###############################################################........",
    "..........###########################################################..........",
    "............#######################################################............",
    "..............###################################################..............",
    ".................#############################################................."
  ] };

  const arrow = { x: -2, y: 18, rows: [
    "............................................##..............................................",
    "..........................................######............................................",
    "........................................##########..........................................",
    ".......................................#############........................................",
    ".......................................##############.......................................",
    "......................................######o#o#######......................................",
    "......................................#######o#########.....................................",
    "......................................######o#o#o#######....................................",
    "......................................#####o#o#o#o#######...................................",
    "......................................####o#ooooo#o########.................................",
    "......................................#######o#o#o##########................................",
    "......................................####o#ooooooo#o########...............................",
    "......................................#####o#ooooooo#o########..............................",
    "......................................####o#ooooooooo#o#o######.............................",
    "......................................#######ooooooo#o###o######............................",
    "......................................####o#ooooooooooo#o#o#######..........................",
    "......................................#####o#ooooooooooo#o#o#######.........................",
    "......................................####o#ooooooooooooo#o#o#######........................",
    "......................................#######o#o#ooooooo#o###o#######.......................",
    "......................................####o#ooooooooooooooo#o#o#######......................",
    "......................................#####o#ooo#ooooooooooo#o#o#######.....................",
    "......................................####o#ooooooooooooooooooo#o#######....................",
    "......................................#######o#o#o#o#ooooooooo###o########..................",
    ".......###################################o#ooooooooooooooooooooo#o########.................",
    ".....######################################o#ooo#ooo#ooo#ooooooo#o#o########................",
    "....######################################o#ooooooooooooooooooooooo#o#o######...............",
    "...##########################################o#o#o#o#o#o#o#ooooooo#o#o########..............",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o######.............",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo#o#o#o#######...........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#######..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#########.........",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######........",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.......",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######......",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######....",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######...",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#########.",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o########.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o########..",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#########..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###########...",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#########....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#########.....",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#ooo#o#########......",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########.......",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o########.........",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o##########..........",
    ".#########################################o#ooooooooooooooooooooo#ooo#o##########...........",
    ".############################################ooo#o#o#o#o#o#o#o#o#o#o#o##########............",
    "..########################################o#ooooooo#ooo#ooo#ooo#ooo#o##########.............",
    "...########################################o#ooo#o#o#o#o#o#o#o#o#o#o#########...............",
    "....######################################o#ooooooooooooooooo#ooo#o#########................",
    ".....########################################ooo#o#o#o#o#o###o###o#########.................",
    ".......###################################o#ooooooo#ooo#ooooo#o#o#########..................",
    "......................................#####o#ooo#o#o#o#o#ooo#o###########...................",
    "......................................####o#ooooooooooo#ooo#o##########.....................",
    "......................................#######ooo#o#o#o##oo############......................",
    "......................................####o#ooo#ooo#o#ooo#o##########.......................",
    "......................................#####o#o#o#o#o#ooo#o#########.........................",
    "......................................####o#ooooooo#ooo#o#########..........................",
    "......................................#######o#o#o#ooo###########...........................",
    "......................................####o#ooo#o#ooo#o#########............................",
    "......................................#####o#o#o#o#o##########..............................",
    "......................................####o#o#o#o#o##########...............................",
    "......................................#######o###o##########................................",
    "......................................######o#o#o##########.................................",
    "......................................#####o#o#o##########..................................",
    "......................................######o#o#########....................................",
    "......................................#################.....................................",
    ".......................................###############......................................",
    ".......................................##############.......................................",
    "........................................############........................................",
    "........................................##########..........................................",
    ".........................................########...........................................",
    "...........................................####............................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const enter=pulse(t,5,15,22,36);
    paint(door);
    paint(arrow,R(15*enter));
    return canvas;
  };
})();
return login_mono;
},
function(){
const fullscreen_mono = (() => {
  // 全画面　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const northWest = { x: 1, y: 1, rows: [
    "...........######################################........",
    ".........##########################################......",
    ".......##############################################....",
    "......################################################...",
    ".....##################################################..",
    "....############o###o###o###o###o###o###o###o##########..",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..########o###o###o###o###o###o###o###o###o###o###o#####.",
    "..#######ooooooooooooooooooooooooooooooooooooo#o#o#######",
    ".#######o#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o########",
    ".######ooooooooooooooooooooooooooooooooooooooooo#o#######",
    "######o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o###o######",
    "#######ooooooooooooooooooooooooooooooooooooooo#o#o#######",
    "########ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#######ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#######",
    "######o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######",
    "######o#ooooooo#o#o#o#o#o#o#o#o###############o###o######",
    "#####o#ooooooo#o#o#o#o#o#o#o#o#################o#o#######",
    "########ooooooo#o#o#o#o#o#o#o#o###############o#o########",
    "#####o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#ooooo#o#o#o#o#o###o###o###o###o###o###o###o######",
    "#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "########ooooo#o#o#o#o###o###############################.",
    "#####o#ooooooo#ooo#ooo#o###############################..",
    "######o#ooooo#o#o#o#o#o###############################...",
    "#####o#ooooooo#o#o#o#o#o#############################....",
    "########ooooo#o#o#o#o###o###########################.....",
    "#####o#ooooooo#ooo#o#o#o##########################.......",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o#o#o########..........................",
    "#######o#o#o#o#o#o#o#o#o#######..........................",
    ".#######o###o###o###o###o######..........................",
    ".######o#o#o#o#o#o#o#o#o######...........................",
    "..############################...........................",
    "..###########################............................",
    "...#########################.............................",
    "....#######################..............................",
    "......####################...............................",
    "........################................................."
  ] };

  const northEast = { x: 63, y: 1, rows: [
    "........######################################...........",
    "......##########################################.........",
    "....##############################################.......",
    "...################################################......",
    "..##################################################.....",
    "..########o###o###o###o###o###o###o###o##############....",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    ".#######o###o###o###o###o###o###o###o###o###o##########..",
    "#######o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#######..",
    "######o#o#o#ooo#ooo#ooo#ooooooooooooooo#o#o#o#o#########.",
    "#######o#ooooooooooooooooooooooooooooooo#ooo#ooo#o######.",
    "########o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o########",
    "#####o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o###o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o###o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#######",
    "########o#o###############o#o#o#o#ooooo#o#o#o#o#o########",
    "#####o#o#o#################o#o#o#ooooooo#o#o#o#o#o#######",
    "######o#o#o###############o#o#o#o#ooooo#o#o#o#o###o######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#######",
    "########o###o###o###o###o###o###o#ooooo#o#o#o#o#o########",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#######",
    ".#################################ooooo#o#o#o#o###o######",
    "..#############################o#ooooooo#ooo#ooo#o#######",
    "...#############################o#ooooo#o#o#o#o#o########",
    "....###########################o#ooooooo#o#o#o#o#o#######",
    ".....#############################ooooo#o#o#o#o###o######",
    ".......########################o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o###o########",
    "..........................#####o#ooooooo#o#o#o#o#o#######",
    "..........................########o#ooo#o#o#o#####o######",
    "..........................#####o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o###o########",
    "..........................#####o#ooooooo#o#o#o#o#o#######",
    "..........................########o#ooo#o#o#o#####o######",
    "..........................#####o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o###o########",
    "..........................#####o#ooooooo#o#o#o#o#o#######",
    "..........................########o#ooo#o#o#o#####o######",
    "..........................#####o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o###o########",
    "..........................#####o#ooooooo#o#o#o#o#o#######",
    "..........................########o#ooo#o#o#o#####o######",
    "..........................#####o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o#o#o########",
    "..........................#######o#o#o#o#o#o#o#o#o#######",
    "..........................########o###o###o###o###o#####.",
    "...........................######o#o#o#o#o#o#o#o#o######.",
    "...........................############################..",
    "............................###########################..",
    ".............................#########################...",
    "..............................#######################....",
    "...............................####################......",
    ".................................################........"
  ] };

  const southWest = { x: 1, y: 63, rows: [
    "........################.................................",
    "......####################...............................",
    "....#######################..............................",
    "...#########################.............................",
    "..###########################............................",
    "..############o###o###########...........................",
    ".######o#o#o#o#o#o#o#o#o######...........................",
    ".#######o###o###o###o###o######..........................",
    "#######ooo#ooo#ooo#ooo#o#######..........................",
    "######o#o#o#o#o#o#o#o#o########..........................",
    "#####o#o#ooo#o#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o#######..........................",
    "########o#ooo#o#o#o#####o######..........................",
    "#####o#ooooooo#ooo#o#o#o#######..........................",
    "######o#o#o#o#o#o#o###o########..........................",
    "#####o#ooooooo#o#o#o#o#o##########################.......",
    "########ooooo#o#o#o#o###o###########################.....",
    "#####o#ooooooo#ooo#ooo#o#############################....",
    "######o#ooooo#o#o#o#o#o###############################...",
    "#####o#ooooooo#o#o#o#o#o###############################..",
    "########ooooo#o#o#o#o###o###o###o###o###o###o###########.",
    "#####o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "######o#ooooo#o#o#o#o#o###o###o###o###o###o###o###o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooo#o#o#######",
    "########ooooooooooooooooooooooooo#ooo#ooo#ooo#o#o########",
    "#####o#ooooooooooooooooooooooooooooooooooooooooo#o#######",
    "######o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o###o######",
    "#####o#o#ooooooooooooooooooooooooooooooooooooo#o#o#######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######",
    "######o###o#o#o#o#o#o#o#o#o#o#o###############o###o######",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#################o#o#######",
    ".#######o###o#o#o#o#o#o#o#o#o#o###############o#o########",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..########o###o###o###o###o###o###o###o###o###o###o#####.",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "....###################################################..",
    ".....##################################################..",
    "......################################################...",
    ".......##############################################....",
    ".........##########################################......",
    "...........######################################........"
  ] };

  const southEast = { x: 63, y: 63, rows: [
    ".................................################........",
    "...............................####################......",
    "..............................#######################....",
    ".............................#########################...",
    "............................###########################..",
    "...........................#########o###o###o##########..",
    "...........................######o#o#o#o#o#o#o#o#o######.",
    "..........................########o###o###o###o###o#####.",
    "..........................#######ooo#ooo#ooo#ooo#o#######",
    "..........................######o#o#o#o#o#o#o#o#o########",
    "..........................#####o#o#ooo#o#o#o#o#o#o#######",
    "..........................########o#ooo#o#o#o#####o######",
    "..........................#####o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o###o########",
    "..........................#####o#ooooooo#o#o#o#o#o#######",
    "..........................########o#ooo#o#o#o#####o######",
    "..........................#####o#ooooooo#ooo#o#o#o#######",
    "..........................######o#o#o#o#o#o#o###o########",
    "..........................#####o#ooooooo#o#o#ooo#o#######",
    "..........................########o#ooo#o#o#o#o###o######",
    "..........................#####o#ooooooo#ooo#ooo#o#######",
    "..........................######o#o#o#o#o#o#o#o#o########",
    "..........................#####o#ooooooo#o#o#ooo#o#######",
    "..........................########o#ooo#o#o#o#o###o######",
    "..........................#####o#ooooooo#ooo#ooo#o#######",
    "..........................######o#o#o#o#o#o#o#o#o########",
    ".......########################o#ooooooo#o#o#ooo#o#######",
    ".....#############################ooooo#o#o#o#o###o######",
    "....###########################o#ooooooo#ooo#ooo#o#######",
    "...#############################o#ooooo#o#o#o#o#o########",
    "..#############################o#ooooooo#o#o#ooo#o#######",
    ".#########o###o###o###o###o###o###ooooo#o#o#o#o###o######",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#######",
    "########o###o###o###o###o###o###o#ooooo#o#o#o#o#o########",
    "#######o#o#ooooooooooooooooooooooooooooo#o#o#ooo#o#######",
    "######o#o#o#ooo#ooo#ooo#ooooooooooooooo#o#o#o#o###o######",
    "#####o#o#ooooooooooooooooooooooooooooooo#ooo#ooo#o#######",
    "########o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o########",
    "#####o#o#o#ooooooooooooooooooooooooooo#o#o#o#ooo#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "########o#o###############o#o#o#o#o#o#o#o#o#o#o#o########",
    "#######o#o##########oooooooooooooooooooooooo#o#o#o######.",
    "######o#o#o###############o#o#o#o#o#o#o#o#o#o#o#########.",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".#######o###o###o###o###o###o###o###o###o###o##########..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "..####################################################...",
    "..###################################################....",
    "...#################################################.....",
    "....##############################################.......",
    "......##########################################.........",
    "........######################################..........."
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
    const t=frame%44;
    const spread=R(5*pulse(t,4,12,17,29));
    paint(northWest,-spread,-spread);
    paint(northEast,spread,-spread);
    paint(southWest,-spread,spread);
    paint(southEast,spread,spread);
    return canvas;
  };
})();
return fullscreen_mono;
},
function(){
const record_mono = (() => {
  // 録画　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const idle = { x: 1, y: 1, rows: [
    ".....................................................#############.....................................................",
    "...............................................#########################...............................................",
    "...........................................#################################...........................................",
    "........................................#######################################........................................",
    ".....................................################o#o#o#o#o#o#o################.....................................",
    "...................................#############o#o#o#o#o#o#o#o#o#o#o###############...................................",
    ".................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.................................",
    "...............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########...............................",
    ".............................##########o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##########.............................",
    "...........................#########o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########...........................",
    "..........................#######o#o#ooooooooooooo#ooo#ooo#ooooooooooooooo#ooo#o#o#o#o#######..........................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o###o#######.........................",
    ".......................########o#ooooooooooooooooooooooooooooo#o#o#o#ooooooooooo#o#o#o#o########.......................",
    "......................######o#o#o#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o########......................",
    ".....................######o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooooooo#o#o#o#o######.....................",
    "....................######o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o########....................",
    "...................######o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o######...................",
    ".................#######o#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.................",
    ".................######o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooooooo#o#o#o######.................",
    "................######o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########................",
    "...............######o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######...............",
    "..............######o#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..............",
    ".............######o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo#o#o#o######.............",
    "............######o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########............",
    "............#####o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####............",
    "...........#####o#ooo#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...........",
    "..........#####o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".........#####o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######.........",
    ".........####o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "........######ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########........",
    "........#####ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#######o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########.......",
    ".......####o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......######o#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########......",
    "......#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....#####o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########.....",
    ".....####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....####o##oo#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########....",
    "....#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....######o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############....",
    "...####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...#####o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########...",
    "...####o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############..",
    "..#####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############..",
    "..###o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############.",
    ".####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############.",
    ".####o#ooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############.",
    ".####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o###ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############",
    "#####o#ooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o################",
    "#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############",
    "#####o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o################",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##################",
    "#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##################",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    ".#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    "..##########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..",
    "..############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######################..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...",
    "...#############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######################...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "....##############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o########....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####....",
    "....############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o#o########....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o######.....",
    ".....#############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#############o#o#######.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######......",
    "......##################o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o########......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#######.......",
    ".......###################o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o#########.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#####........",
    "........####################o###o###o###o###o###o#o#o#o#o#o#o###o###o###o###o###o#################ooo#o########........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o######.........",
    ".........#####################o###o###o###o###o###o###o###o###o###o###o###o###o#################ooooo#########.........",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#######..........",
    "...........#########################o###o###o###o###o###o###o###o###o###o#####################ooooo#########...........",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#######............",
    "............##########################o###o###o###o###o###o###o###o###o#####################ooooo##########............",
    ".............########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooo########.............",
    "..............##################################o###o###o###o#############################oooooo#########..............",
    "...............########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo########...............",
    "................######################################################################o#ooooo##########................",
    ".................########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooooooo#o########.................",
    ".................##################################################################oooooooo###########.................",
    "...................########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooooooooo#o########...................",
    "....................############################################################o#o#o#o#o##########....................",
    ".....................############o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o##ooooooooooo###########.....................",
    "......................####################################################ooo#ooo#ooo############......................",
    ".......................############o###o#o#o###o###o###o###o###o###o###ooooooooooooo############.......................",
    ".........................###############o#o#o###########################o#o#o#o#o#############.........................",
    "..........................###############o#o#o#o#o###o###o###o###o###o#oooooooo##############..........................",
    "...........................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###############...........................",
    ".............................##############o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##############.............................",
    "...............................###################o#o#o#o#o#o#o#o#o#o###################...............................",
    ".................................####################o###o###o###o####################.................................",
    "...................................#################################################...................................",
    ".....................................#############################################.....................................",
    "........................................#######################################........................................",
    "...........................................#################################...........................................",
    "...............................................#########################...............................................",
    ".....................................................#############....................................................."
  ] };

  const rise = { x: -1, y: -1, rows: [
    "....................................................###################....................................................",
    "...............................................#############################...............................................",
    "...........................................#####################################...........................................",
    "........................................###########################################........................................",
    "......................................###############ooo#ooo#ooo#ooo#o###############......................................",
    "...................................#############o#o#o#o#o#o#o#o#o#o#o#o#o###############...................................",
    ".................................############o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o############.................................",
    "...............................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............................",
    "..............................########oo#ooooooooooooooooooooooooooooooooooooo#o#o#o#########..............................",
    "............................########o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########............................",
    "...........................########o#ooooooooooooooooo#ooo#ooo#ooooooooooooooo#ooo#o#o#o########...........................",
    ".........................#######o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#######.........................",
    "........................#######o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooo#o#o#o#o#######........................",
    ".......................#######o#o#ooo#ooo#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o###o###o#######.......................",
    ".....................########o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooooo#o#o#o#o########.....................",
    "....................######o#o#o#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o######....................",
    "...................######ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooooo#o#o#o#o######...................",
    "..................######o#ooo#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..................",
    ".................######o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooo#o#o#o#o######.................",
    "................######o#ooo#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o######................",
    "...............######ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o######...............",
    "..............######o#ooo#ooo#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..............",
    "..............#####o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#####..............",
    ".............#####o#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######.............",
    "............#####ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#####............",
    "...........#####o#ooo#ooo#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...........",
    "...........####o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o####...........",
    "..........####o#ooo#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".........######ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######.........",
    ".........#######o#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########.........",
    "........#####o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#####o#o#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.......",
    ".......####o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.......",
    "......######o#ooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############......",
    "......#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....#####o#ooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    ".....####o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####.....",
    ".....######oo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########.....",
    "....#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####o#o#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####....",
    "...####o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####...",
    "...#####o#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########...",
    "...####o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####o#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######..",
    "..#####ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####..",
    "..######o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############..",
    "..###o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".#####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.",
    ".####o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####.",
    ".#######o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############.",
    ".####o#ooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.",
    "#####o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "####o###ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############",
    "#####o#ooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############",
    "#####o#ooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############",
    "#####o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##################",
    "#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########.",
    ".####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########.",
    "..#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..##########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############..",
    "...####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...#############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######################...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#######...",
    "....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########....",
    "....#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####....",
    ".....###############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o#o#######.....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o######.....",
    ".....#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#########.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####......",
    "......##################o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###############o#o#o########......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo########.......",
    ".......#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo#########.......",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#######........",
    ".........###################o###o###o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o###o#################o#o#########.........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o######.........",
    "..........########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####ooo#o########..........",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o######...........",
    "...........#########################o###o###o###o###o###o###o###o###o###o###o#####################ooooo#########...........",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#######............",
    ".............#########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####ooooo#########.............",
    "..............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#######..............",
    "..............##################################o###o###o###o###o###########################o#ooooo##########..............",
    "...............########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o########...............",
    "................##############o###o###o###o###o###o###o###o###o###o###o###o###o###o######oooooooo##########................",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o########.................",
    "..................####################################################################o#ooooo#o##########..................",
    "...................############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooooooooooo##########...................",
    "....................######################o###o###o###o###o###o###o###o###########o#ooo#ooo############....................",
    ".....................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo##########.....................",
    ".......................#######################################################o#o#o#o#o#o###########.......................",
    "........................###########o###o###o###o###o###o###o###o###o###o###ooooooooooooo###########........................",
    ".........................###################o###############################ooo#ooo#o#############.........................",
    "...........................############o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo############...........................",
    "............................################o#o#o#o#o#o#############o#o#o#o#o#o################............................",
    "..............................#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo################..............................",
    "...............................###################o#o#o#o#o#o#o#o#o#o#o#o###################...............................",
    ".................................####################o#o#ooo#ooo#ooo#o####################.................................",
    "...................................#####################################################...................................",
    "......................................###############################################......................................",
    "........................................###########################################........................................",
    "...........................................#####################################...........................................",
    "...............................................#############################...............................................",
    "....................................................###################...................................................."
  ] };

  const bright = { x: -4, y: -4, rows: [
    "...........................................................###########...........................................................",
    "....................................................#########################....................................................",
    "................................................#################################................................................",
    "............................................#########################################............................................",
    "..........................................###################o#o#o#o###################..........................................",
    ".......................................#############ooooooooooooooooooooo#ooo#############.......................................",
    ".....................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....................................",
    "...................................##########oooooooooooooooooooooooooooooooooo#ooo###########...................................",
    ".................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.................................",
    "...............................#########ooooooooooooooooooooooooooooooooooooooooooooo#ooo#########...............................",
    "..............................#########o#ooooooooooooo#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#########..............................",
    "............................########ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o########............................",
    "...........................########o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o########...........................",
    "..........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######..........................",
    "........................#######o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#######........................",
    ".......................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#######.......................",
    "......................#######o#o#ooo#ooo#ooo#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#######......................",
    ".....................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######.....................",
    "....................#####o#o#ooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####....................",
    "...................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...................",
    "..................#####o#ooo#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####..................",
    ".................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.................",
    "................#####o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#####................",
    "...............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...............",
    "..............#####o#ooo#ooo#ooo#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####..............",
    "..............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####..............",
    ".............######ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######............",
    "...........######o#o#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "...........####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####...........",
    "..........#####o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".........#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####.........",
    ".........####o#o#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o######........",
    "........#####ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####.......",
    ".......####o#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o####......",
    "......#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#####.....",
    ".....####o#o#ooo#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####.....",
    "....#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o####....",
    "...####o#ooo#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#####...",
    "...####o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#####...",
    "..#####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o####..",
    "..#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o####..",
    ".####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#####.",
    ".####o#o#o#ooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#####.",
    ".####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#####.",
    ".####o#o#o#ooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o####",
    "#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o####",
    "#####o#o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "######ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o######",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    ".#####o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..####o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o####..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..",
    "..######o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    "...#####o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####...",
    "...#####o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...",
    "....######o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o######....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....#####o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#####.....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....",
    ".....#####o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#####.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####......",
    "......######o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o######......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.......",
    ".......#######o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo#o#######.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#######........",
    "........######o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooooo#o######........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o########.........",
    ".........#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooooo#######.........",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#########..........",
    "...........#######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooo#######...........",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo##########...........",
    "............######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooo#o######............",
    ".............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o######.............",
    "..............######o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o######..............",
    "..............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#######..............",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#######...............",
    "................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#######................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#######.................",
    "..................#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooooo###o#######..................",
    "...................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#########...................",
    "....................#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooo###########....................",
    ".....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#########.....................",
    "......................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o###########......................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#########.......................",
    "........................#############o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo#ooo#ooo###########........................",
    "..........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o##########..........................",
    "...........................############o###o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o############...........................",
    "............................############o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o############............................",
    "..............................###############o#o#o#o#o#o#o###o###o###o###o#o#o#ooo#o#o#############..............................",
    "...............................###############ooooooooooooooooooooooooooooooooooooo###############...............................",
    ".................................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.................................",
    "...................................#################o#ooo#ooo#ooo#ooo#ooo#o#o#################...................................",
    ".....................................########################o###o##########################.....................................",
    ".......................................###################################################.......................................",
    "..........................................#############################################..........................................",
    "............................................#########################################............................................",
    "................................................#################################................................................",
    "....................................................#########################....................................................",
    "...........................................................###########..........................................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42;
    const beat=pulse(t,2,12,14,31);
    paint([idle,rise,bright][R(2*beat)]);
    return canvas;
  };
})();
return record_mono;
},
function(){
const fastforward_mono = (() => {
  // 早送り　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const triangle = { x: -2, y: 14, rows: [
    "........##.........................................................",
    "......#######......................................................",
    "....###########....................................................",
    "...##############..................................................",
    "..#################................................................",
    "..######o#o#########...............................................",
    ".########o###o#######..............................................",
    ".#####o#o#o#o#o#######.............................................",
    "#######o###o###o########...........................................",
    "######ooo#ooo#o#o########..........................................",
    "#####o#o#o#o#o###o########.........................................",
    "######o#ooo#ooo#o#o#o######........................................",
    "#######o#o#o#o#o###o#########......................................",
    "####o#ooooooooooooo#o#o#######.....................................",
    "#####o#o#o#ooooo#o###o##########...................................",
    "####o#o#ooooooooooo#o#o#o########..................................",
    "#######o#ooooooooo#o#o#o##########.................................",
    "####o#ooooooooooooooooo#o#o#o######................................",
    "#####o#o#ooooooooooo#o#o#o###o#######..............................",
    "####o#o#ooooooooooooooo#o#o#o#o#######.............................",
    "#######o#ooooooooooooooo#o#o###o#######............................",
    "####o#ooooooooooooooooooooooo#o#o########..........................",
    "#####o#o#ooooooo#ooooooooo#o#o###o########.........................",
    "####o#o#ooooooooooooooooooo#ooo#o#o########........................",
    "#######o#ooooooo#ooo#ooooooo#o#o###o########.......................",
    "####o#ooooooooooooooooooooooooooo#o#o#o#######.....................",
    "#####o#o#ooooooo#o#o#o#ooooooooo#o###o#########....................",
    "####o#o#ooooooooooooooooooooooooooo#o#o#o#######...................",
    "#######o#ooooooo#ooo#ooo#ooooooooo#o###o#########..................",
    "####o#ooooooooooooooooooooooooooooooooo#o#o########................",
    "#####o#o#ooooooo#o#o#o#o#o#o#ooooooo#o#o#o##########...............",
    "####o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#######.............",
    "#######o#ooooooo#ooo#ooo#o#o#ooooooooo#o#o#o###o#######............",
    "####o#ooooooooooooooooooooooooooooooooooooooo#o#o#######...........",
    "#####o#o#ooooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o###o#######..........",
    "####o#o#ooooooooooooooo#ooo#ooo#ooooooo#ooo#o#o#o#o########........",
    "#######o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.......",
    "####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o######......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.....",
    "####o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######....",
    "#######o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######..",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "####o#o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "####o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.",
    "####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o########..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..",
    "####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#########...",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    "####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo###########.....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o##########.......",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o##########........",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#########..........",
    "####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o#########...........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###########............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###########.............",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...............",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo##########................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###########..................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#########...................",
    "#######o#o#o#o#o#o#o#o#o#o#o###o#o#o###########....................",
    "####o#ooo#ooo#ooo#ooo#ooo#o#o#ooooo###########.....................",
    "#####o#o#o#o#o#o#o#o#o#o#o###o#o#o##########.......................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o##########........................",
    "#######o#o#o#o#o#o#o#o#o###o#o#o##########.........................",
    "####o#ooo#ooo#ooo#ooo#o#ooooooo##########..........................",
    "#####o#o#o#o#o#o#o#o#o###o#o#o##########...........................",
    "####o#o#o#o#o#o#o#o#o#o#ooo#o#########.............................",
    "#######o#o#o#o#o###o#o#o#o###########..............................",
    "####o#ooo#ooo#ooo#o#ooooo##########................................",
    "#####o#o#o#o#o###o#o#o############.................................",
    "####o#o#o#o#o#o#ooo#ooo##########..................................",
    "#######o#o#o###o#o#o############...................................",
    "######ooo#o#o#ooooo#o#########.....................................",
    "#####o#o#o###o#o#o###########......................................",
    "######o#o#o#o#o#o##########........................................",
    "#######o###o###o##########.........................................",
    "######o#o#o#o#o##########..........................................",
    "#########o###o##########...........................................",
    ".#######o#o###########.............................................",
    ".####################..............................................",
    "..##################...............................................",
    "..#################................................................",
    "...##############..................................................",
    "....###########....................................................",
    "......#######......................................................",
    "........##........................................................."
  ] };

  const lit = { x: -2, y: 14, rows: [
    "........##.........................................................",
    "......#######......................................................",
    "....###########....................................................",
    "...##############..................................................",
    "..#################................................................",
    "..#####ooooo########...............................................",
    ".######o#o#o#o#######..............................................",
    ".####oo#ooo#ooo#######.............................................",
    "#####o#o#o#o#o#o########...........................................",
    "#####ooooooooooooo#######..........................................",
    "#####o#ooooooo#o#o########.........................................",
    "#####oooooooooo#ooo#o######........................................",
    "#####o#ooooooooo#o#o#o#######......................................",
    "####ooooooooooooooooooo#######.....................................",
    "#####o#ooooooooooooo#o#o########...................................",
    "####ooooooooooooooooooo#oo#######..................................",
    "#####o#ooooooooooooooo#o#o########.................................",
    "####ooooooooooooooooooooooooo######................................",
    "#####o#ooooooooooooooooo#o#o#o#######..............................",
    "####ooooooooooooooooooooooo#ooo#######.............................",
    "#####o#ooooooooooooooooooooo#o#o#######............................",
    "####oooooooooooooooooooooooooooooo#######..........................",
    "#####o#ooooooooooooooooooooooo#o#o########.........................",
    "####ooooooooooooooooooooooooooo#ooo########........................",
    "#####o#ooooooooooooooooooooooooo#o#o#o######.......................",
    "####ooooooooooooooooooooooooooooooooooo#######.....................",
    "#####o#ooooooooooooooooooooooooooo#o#o#o#######....................",
    "####ooooooooooooooooooooooooooooooooooo#oo######...................",
    "#####o#ooooooooooooooooooooooooooooo#o#o#o#######..................",
    "####oooooooooooooooooooooooooooooooooooooooo#######................",
    "#####o#ooooooooooooooooooooooooooooooooo#o#o########...............",
    "####ooooooooooooooooooooooooooooooooooooooo#ooo#######.............",
    "#####o#ooooooooooooooooooooooooooooooooooooo#o#o#######............",
    "####ooooooooooooooooooooooooooooooooooooooooooooo#######...........",
    "#####o#ooooooooooooooooooooooooooooooooooooooo#o#o#######..........",
    "####ooooooooooooooooooooooooooooooooooooooooooo#ooo########........",
    "#####o#ooooooooooooooooooooooooooooooooooooooooo#o#o########.......",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#o######....",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######...",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "#####o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#o#o#o######.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    "#####o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "#####o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#######.",
    "#####o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o########.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooo########..",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########..",
    "####ooooooooooooooooooooooooooooooooooooooooooo#ooooooo#########...",
    "#####o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo###########....",
    "####oooooooooooooooooooooooooooooooooooooooooooooooo##########.....",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo##########.......",
    "####ooooooooooooooooooooooooooooooooooooooo#ooooo##########........",
    "#####o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#########..........",
    "####ooooooooooooooooooooooooooooooooooooooooooo#########...........",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo###########............",
    "####ooooooooooooooooooooooooooooooooooooooo###########.............",
    "#####o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o##########...............",
    "####oooooooooooooooooooooooooooooooooooooo#########................",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#########..................",
    "####ooooooooooooooooooooooooooo#ooooooo#########...................",
    "#####o#ooooo#ooo#ooo#ooo#ooo#o#o#ooo#o#########....................",
    "####oooooooooooooooooooooooooooooooo##########.....................",
    "#####o#ooo#ooo#ooo#ooo#ooo#o#o#ooo##########.......................",
    "####ooooooooooooooooooooooo#oooooo#########........................",
    "#####o#ooooo#ooo#ooo#ooo#o#o#ooo##########.........................",
    "####ooooooooooooooooooooooooooo##########..........................",
    "#####o#ooo#ooo#ooo#o#o#ooo#o#o##########...........................",
    "####ooooooooooooooo#ooooooo#o#########.............................",
    "#####o#o#ooo#ooo#o#o#ooo#o###########..............................",
    "####oooooooooooooooooooooo#########................................",
    "#####o#ooo#ooo#o#o#ooo#o##########.................................",
    "####ooooooooooo#ooooooo##########..................................",
    "#####o#o#ooo#o#o#ooo#o##########...................................",
    "#####oooooooooooooooo#########.....................................",
    "#####o#ooo#o#o#ooo###########......................................",
    "#####oo#ooo#oooooo#########........................................",
    "#####o#o#o#o#o#o##########.........................................",
    "#####oooooooooo##########..........................................",
    "#######o#o#o#o##########...........................................",
    ".#######ooo###########.............................................",
    ".####################..............................................",
    "..##################...............................................",
    "..#################................................................",
    "...##############..................................................",
    "....###########....................................................",
    "......#######......................................................",
    "........##........................................................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42;
    const step=R(6*pulse(t,11,17,19,27));
    paint(t>=4&&t<13?lit:triangle);
    paint(t>=13&&t<23?lit:triangle,54+step);
    return canvas;
  };
})();
return fastforward_mono;
},
function(){
const shuffle_mono = (() => {
  // シャッフル　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const under = { x: -3, y: 15, rows: [
    "........############################.............................................................................................",
    "......##################################.........................................................................................",
    ".....#####################################.......................................................................................",
    "....########################################.....................................................................................",
    "...###########################################...................................................................................",
    "..#########+o+o+o+o+o+o+o+o+o+##################.................................................................................",
    ".#######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###########................................................................................",
    ".######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#########...............................................................................",
    "######oooooooooooooooooooooooooooooo+o+o+o+########..............................................................................",
    "######o+o+ooooooooooooooooo+o+o+o+o+o+o+o+o+o#######.............................................................................",
    "#####ooooooooooooooooooooooooooooooooooo+o+o+o########...........................................................................",
    "#####+o+o+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o########..........................................................................",
    "#####ooooooooooooooooooooooooooooooooooooo+o+o+o+#######.........................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######.........................................................................",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o+######........................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######.......................................................................",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o#######......................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######......................................................................",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooo+o+o+o######.....................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######....................................................................",
    "######+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+o+ooooooooooo+o+o+######....................................................................",
    "######o###############################o+o+o+o+o+o+o+o+o+######...................................................................",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo+o+o+o+######..................................................................",
    ".#######o###o###o###o###o###o###o###o###o##+o+o+o+o+o+o+o######..................................................................",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo+o+o+o######.................................................................",
    "..##########################o+o+o+o#########o+o+o+o+o+o+o+######.................................................................",
    "...##############################o+o+o#o#o#ooooooooo+o+o+o+######................................................................",
    "....###############################+o+o+o###o+o+o+o+o+o+o+o+#####................................................................",
    ".....###############################+o+o+o#o#ooooooooo+o+o+o######...............................................................",
    "......################################o+o+o###o+o+o+o+o+o+o+o######..............................................................",
    "........###############################o+o+o#ooooooooo+o+o+o+######..............................................................",
    "................................#######+o+o+o##+o+o+o+o+o+o+o+######.............................................................",
    "..................................######+o+o+o#ooooooooo+o+o+o######.............................................................",
    "...................................######+o+o+##o+o+o+o+o+o+o+o######............................................................",
    "...................................######o+o+o+o#ooooooo+o+o+o+o######...........................................................",
    "....................................######o+o+o+o+ooooo+o+o+o+o+######...........................................................",
    ".....................................######o+o+o#ooooooooo+o+o+o+######..........................................................",
    ".....................................######+o+o+##o+ooooo+o+o+o+o######..........................................................",
    "......................................#####o+o+o+o#ooooooooo+o+o+o######.........................................................",
    "......................................######o+o+o###o+ooo+o+o+o+o+######.........................................................",
    ".......................................######o+o+o#ooooooooo+o+o+o+######........................................................",
    ".......................................######+o+o+o##+ooooo+o+o+o+o+#####........................................................",
    "........................................######+o+o+o#ooooooooo+o+o+o######.......................................................",
    ".........................................#####o+o+o+o#o+ooo+o+o+o+o+o#####.......................................................",
    ".........................................######o+o+o#ooooooooo+o+o+o+######......................................................",
    "..........................................#####+o+o+o##+ooooo+o+o+o+o+######.....................................................",
    "..........................................######+o+o+o#ooooooooo+o+o+o######...................##................................",
    "...........................................#####o+o+o+##o+ooo+o+o+o+o+o######................######..............................",
    "...........................................######o+o+o+o#ooooooo+o+o+o+o#####..............##########............................",
    "............................................#####+o+o+o##+o+o+o+o+o+o+o+######............#############..........................",
    "............................................######+o+o+o#ooooooooo+o+o+o+######..........###############.........................",
    ".............................................#####o+o+o+o#o+o+o+o+o+o+o+o######..........################........................",
    ".............................................######o+o+o+o#ooooooo+o+o+o+o######........######+o+o########.......................",
    "..............................................######o+o+o+#+o+o+o+o+o+o+o+######........######o+o+o########......................",
    "..............................................######+o+o+o#ooooooooo+o+o+o+######.......######+o+o+o+#######.....................",
    "...............................................######+o+o+##o+o+o+o+o+o+o+o+######......#####+o+o+o+o+########...................",
    "...............................................######o+o+o+o#ooooooooo+o+o+o######......#####o+o+ooo+o+########..................",
    "................................................######o+o+o+##o+o+o+o+o+o+o+o######.....#####+o+o+o+o+o+########.................",
    "................................................######+o+o+o#ooooooooo+o+o+o+o######....#####o+ooooooo+o+########................",
    ".................................................######+o+o+o##+o+o+o+o+o+o+o+#######...#####+o+o+o+o+o+o+########...............",
    "..................................................#####o+o+o+o#ooooooooo+o+o+o+#######..#####o+o+ooooooo+o+o#######..............",
    "..................................................######o+o+o+##o+o+o+o+o+o+o+o+#############+o+o+ooooo+o+o+o########............",
    "...................................................#####+o+o+o#o#ooooooooo+o+o+o+############o+o+ooooooooo+o+o########...........",
    "...................................................######+o+o+o#o#o+o+o+o+o+o+o+o+###########+o+o+o+ooooo+o+o+o########..........",
    "....................................................#####o+o+o+o#o#ooooooooo+o+o+o+##########o+ooooo+ooooooo+o+o########.........",
    "....................................................######o+o+o+###+o+o+o+o+o+o+o+o+o########+o+o+o+o+ooooo+o+o+o########........",
    ".....................................................#####+o+o+o+o#ooooooooooooo+o+o+o+o+o+o+o+o+ooo+o+ooooooooo+o+#######.......",
    ".....................................................######+o+o+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+#######......",
    "......................................................######+o+o+o#o#ooooooooooooooooooooooooooooooooooo+o+ooooooo+o+########....",
    "......................................................######o+o+o+######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########...",
    ".......................................................######o+o+o+o#o#o+ooooooooooooooooooooooo+ooooooooo+o+ooooooo+o+########..",
    "........................................................#####+o+o+o+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######..",
    "........................................................######+o+o+o#o#o#o+o+ooooooooooooooooooooooooooooo+o+o+ooooooo+o+o######.",
    ".........................................................######+o+o+o#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######.",
    ".........................................................#######+o+o+o#o#o#o+o+o+ooooooooooooooo+ooooooo+o+o+o+o+ooooooo+o+######",
    "..........................................................######o+o+o+##o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####",
    "...........................................................######o+o+o+o#o#o#o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+ooo#o+o+o#####",
    "............................................................######o+o+o+######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####o+o+#####",
    "............................................................#######o+o+o+o#o#o#o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o#o#o#o+o#####",
    ".............................................................########+o+o+##o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o+o######",
    "..............................................................########+o+o+o#o#o#o#o+o+o+o+o+o+ooooo+o+o+o+o+o+o#o#o#o#o+o######.",
    "...............................................................########+o+o+####################o+o#o+o+o+o+o+o#######o+o#######.",
    "................................................................#########o+o+o#o#o#o#o#o#o#o#o#o+ooo#o+o+o+o+o#o#o#o#o+o#######..",
    "..................................................................#########+o+o#o###o###o###o###o+o#o#o+o+o+o###o##+o+o#######...",
    "...................................................................##########o+o#o#o#o#o#o#o#o#ooooo#o+o+o+o#o#o#o+o+o#######....",
    "....................................................................#############+o#############o+o#o+o+o+#######+o+########.....",
    "......................................................................#######################o+o+ooo+o+o#o#o#o#o+o+########......",
    ".......................................................................######################+o+o+o+o+o#o###o#o+o+########.......",
    ".........................................................................####################o+o+o+o+o#o#o#o#o+o########.........",
    "............................................................................#################+o+o+o+o######+o+o########..........",
    "..............................................................................###############o+o+o+o#o#o#o+o+o########...........",
    "...................................................................................##########+o+o+##o###o+o+o########............",
    "........................................................................................#####o+o+o#o#o#o+o+########..............",
    "........................................................................................#####+o+######o+o+########...............",
    "........................................................................................#####o+o#o#o#o+o+########................",
    "........................................................................................#####+o+o###o+o########..................",
    "........................................................................................#####o+o+o#o+o########...................",
    "........................................................................................######o+o+o+o########....................",
    "........................................................................................######+o+o+#########.....................",
    "........................................................................................######o+o+########.......................",
    ".........................................................................................######o#########........................",
    ".........................................................................................###############.........................",
    "..........................................................................................#############..........................",
    "...........................................................................................##########............................",
    "............................................................................................########.............................",
    "..............................................................................................####..............................."
  ] };

  const over = { x: -3, y: 0, rows: [
    "..............................................................................................####...............................",
    "............................................................................................########.............................",
    "...........................................................................................##########............................",
    "..........................................................................................#############..........................",
    ".........................................................................................###############.........................",
    ".........................................................................................######o#########........................",
    "........................................................................................######o+o+########.......................",
    "........................................................................................######+o+o+#########.....................",
    "........................................................................................######o+o+o+o########....................",
    "........................................................................................#####o+o+ooo+o########...................",
    "........................................................................................#####+o+o+o+o+o########..................",
    "........................................................................................#####o+ooooooo+o+#######.................",
    "........................................................................................#####+o+o+o+o+o+o+########...............",
    "........................................................................................#####o+o+ooooooo+o+########..............",
    "...................................................................................##########+o+o+ooooo+o+o+o########............",
    "..............................................................................###############o+ooooooooooo+o+o########...........",
    "............................................................................#################+o+o+o+ooooo+o+o+o########..........",
    ".........................................................................####################o+o+ooo+ooooooo+o+o########.........",
    ".......................................................................######################+o+o+o+o+ooooo+o+o+o+########.......",
    "......................................................................###################o+o+o+ooooo+o+ooooooooo+o+########......",
    "....................................................................#############+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+########.....",
    "...................................................................##########o+o+ooooooooooooooo+ooooooo+o+ooooooo+o+o#######....",
    "..................................................................#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######...",
    "................................................................#########o+o+ooooooooooooooooooooooooooooo+o+ooooooo+o+o#######..",
    "...............................................................########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######.",
    "..............................................................########+o+ooooooooooooooooooooooo+ooooooooo+o+o+ooooooo+o+o######.",
    ".............................................................########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######",
    "............................................................#######o+ooooooooooooooooooooooooooooooooooo+o+o+o+o+ooooooo+o+o#####",
    "............................................................######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####",
    "...........................................................######o+ooooooooooooo+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+ooo#o+o+o#####",
    "..........................................................######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o+o+#####",
    ".........................................................#######+o+ooooooooo+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+o#o#o#o+######",
    ".........................................................######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######o+######.",
    "........................................................######+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o#o#o#o#o+o######.",
    "........................................................#####+o+o+o+o+o+o+o+o+o+o+o#o###o###o###o+o#o+o+o+o+o+o#o###o#o+#######..",
    ".......................................................######o+ooooooooo+o+o+o+o#o#o#o#o#o#o#o#ooooo#o+o+o+o+o#o#o#o#o+########..",
    "......................................................######o+o+o+o+o+o+o+o+o+o#################o+o###o+o+o+o######+o+########...",
    "......................................................######+ooooooooo+o+o+o+o#o#o#o#o#o#o#o#o#o+ooo#o+o+o+o#o#o#o+o+########....",
    ".....................................................######+o+o+o+o+o+o+o+o+o###o###o###o###o###o+o#o+o+o+##o###o+o+#######......",
    ".....................................................#####+o+ooooooooo+o+o+o#o#o#o#o+o+o#####o+ooooo+o+o#o#o#o#o+o+#######.......",
    "....................................................######o+o+o+o+o+o+o+o+#######+o+o########+o+o+o+o+o#######o+o########........",
    "....................................................#####o+ooooooooo+o+o+o#o#o#o+o+##########o+o+o+o+o#o#o#o#o+o########.........",
    "...................................................######+o+o+o+o+o+o+o+o###o#o+o+###########+o+o+o+o###o##+o+o########..........",
    "...................................................#####+o+ooooooo+o+o+o#o#o#o+o+############o+o+o+o#o#o#o+o+o########...........",
    "..................................................######o+o+o+o+o+o+o+######o+o+#############+o+o+#######+o+o########............",
    "..................................................#####o+ooooooooo+o+o#o#o#o+o+#######..#####o+o+o#o#o#o+o+o#######..............",
    ".................................................######+o+o+o+o+o+o+o###o#o+o+#######...#####+o+o###o#o+o+########...............",
    ".................................................#####+o+ooooooo+o+o#o#o#o+o+o######....#####o+o#o#o#o+o+########................",
    "................................................######o+o+ooo+o+o+o+#####+o+o######.....#####+o+####o+o+########.................",
    "...............................................######o+ooooooooo+o+o#o#o+o+o######......#####o+o+o#o+o+########..................",
    "...............................................######+o+ooooo+o+o+##o###o+o+######......#####+o+o+o+o+########...................",
    "..............................................######+ooooooooo+o+o#o#o#o+o+######.......######+o+o+o+#######.....................",
    "..............................................######o+o+ooo+o+o+o######+o+######........######o+o+o########......................",
    ".............................................######o+ooooooooo+o+o#o#o+o+o######........######+o+o########.......................",
    ".............................................#####o+o+ooooo+o+o+o###o+o+o######..........################........................",
    "............................................######+ooooooooo+o+o#o#o#o+o+######..........###############.........................",
    "............................................#####+o+o+ooo+o+o+o#####o+o+######............#############..........................",
    "...........................................######o+ooooooooo+o#o#o#o+o+o#####..............##########............................",
    "...........................................#####o+o+ooooo+o+o+##o##+o+o######................######..............................",
    "..........................................######+ooooooooo+o+o#o#o#o+o######...................##................................",
    "..........................................#####+o+ooooo+o+o+o#####o+o+######.....................................................",
    ".........................................######o+ooooooo+o+o#o#o#o+o+######......................................................",
    ".........................................#####o+o+o+o+o+o+o+o###o+o+o#####.......................................................",
    "........................................######+ooooooooo+o+o#o#o+o+o######.......................................................",
    ".......................................######+o+o+o+o+o+o+######o+o+#####........................................................",
    ".......................................######ooooooooo+o+o#o#o#o+o+######........................................................",
    "......................................######o+o+o+o+o+o+o+##o##+o+######.........................................................",
    "......................................#####o+ooooooooo+o+o#o#o+o+o######.........................................................",
    ".....................................######+o+o+o+o+o+o+######o+o######..........................................................",
    ".....................................######ooooooooo+o+o#o#o#o+o+######..........................................................",
    "....................................######o+o+o+o+o+o+o#o###o+o+######...........................................................",
    "...................................######o+ooooooooo+o+o#o#o+o+o######...........................................................",
    "...................................######+o+o+o+o+o+o+#####+o+o######............................................................",
    "..................................######+ooooooooo+o+o#o#o#o+o######.............................................................",
    "................................#######+o+o+o+o+o+o+o###o#o+o+######.............................................................",
    "........###############################ooooooooooo+o#o#o#o+o+######..............................................................",
    "......################################o+o+o+o+o+o+o+#####+o+o######..............................................................",
    ".....###############################+o+ooooooooo+o+o#o#o+o+o######...............................................................",
    "....###############################+o+o+o+o+o+o+o+o#o###o+o+#####................................................................",
    "...##############################o+ooooooooooo+o+o#o#o#o+o+######................................................................",
    "..#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######+o+######.................................................................",
    ".#######+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o#o#o+o+o######.................................................................",
    ".######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o+o######..................................................................",
    "######oooooooooooooooooooooooooooooooooooo+o+o+o#o#o#o+o+######..................................................................",
    "######o+o+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+#####+o+######...................................................................",
    "#####ooooooooooooooooooooooooooooooooooo+o+o+o+o#o#o+o+######....................................................................",
    "#####+o+o+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+##o###o+o######....................................................................",
    "#####ooooooooooooooooooooooooooooooo+o+o+o+o+o#o#o#o+o######.....................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####o+o######......................................................................",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o+o#######......................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o###o+o+######.......................................................................",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o+o+######........................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######+o+######.........................................................................",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#ooo#o+o+#######.........................................................................",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o###o#o#o+o########..........................................................................",
    "######+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o+o########...........................................................................",
    "######o#############################o#o####+o#######.............................................................................",
    "#######o#ooooooooooooooooooooooooooo#o#o#o+########..............................................................................",
    ".#######o###o###o###o###o###o###o###o#o+o#########...............................................................................",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o+o###########................................................................................",
    "..##############################################.................................................................................",
    "...###########################################...................................................................................",
    "....########################################.....................................................................................",
    ".....#####################################.......................................................................................",
    "......##################################.........................................................................................",
    "........############################............................................................................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54;
    for(const part of [under,over]){
      const time=t-(part===over?10:0);
      const front=R(3.95*time);
      paint(part,0,0,(x,y,c)=>{
        const d=x-front;
        const light=time>=0&&time<=34&&d>=0&&d<=9&&c==='+';
        dot(x,y,light&&(d>=4||(x+y)%3===0)?'o':c);
      });
    }
    return canvas;
  };
})();
return shuffle_mono;
},
function(){
const repeat_mono = (() => {
  // リピート　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const upper = { x: -4, y: 2, rows: [
    "...................................................................................#####......................................",
    ".................................................................................#########....................................",
    "................................................................................############..................................",
    "...............................................................................##############.................................",
    "..............................................................................################................................",
    "..............................................................................######o+o#########..............................",
    ".............................................................................######o+o+o##########............................",
    ".............................................................................######+o+o+o+#########...........................",
    ".............................................................................######o+o+o+o+o#########.........................",
    ".............................................................................#####o+o+ooo+o+o#########........................",
    ".............................................................................#####+o+o+o+o+o+o+#########......................",
    ".............................................................................#####o+ooooooo+o+o+##########....................",
    ".............................................................................#####+o+o+ooo+o+o+o+o#########...................",
    ".............................................................................#####o+o+ooooooooo+o+o#########..................",
    "...............................###################################################+o+ooooooo+o+o+o+o+#########................",
    "..........................########################################################o+ooooooooooooooo+o+##########..............",
    ".......................###########################################################+o+o+ooooooooo+o+o+o+o#########.............",
    "....................##############################################################o+ooo+ooooooooooooooo+o+#########...........",
    "..................################################################################+o+o+o+ooooooooooo+o+o+o+#########..........",
    "................######################o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+ooooooooooooo+o+o#########........",
    "...............#############+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooo+o+o+o+o##########......",
    ".............###########o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooooooooooooooo+o+#########.....",
    "............#########o+o+o+o+o+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+#########....",
    "...........########+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo+ooooooooooo+o########...",
    "..........########+o+o+o+ooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o########..",
    ".........#######o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+ooooooooo+o+#######.",
    "........#######o+o+o+o+ooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######.",
    ".......#######o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+ooooooo+o+######",
    "......#######o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######",
    "......######o+ooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+######",
    ".....######o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o######",
    ".....#####o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o+o+######",
    "....######+o+o+ooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o###o##+o+######.",
    "....#####+ooooooooooo+o+o+o+o+o+o+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o+o+o+o+o+o+o+o+o+o#o#o#o#o+o+#######.",
    "...######o+o+o+ooooo+o+o+o+o+o+#####################################################+o+##o+o+o+o+o+o+o+o+#########+o########..",
    "...#####o+ooooooooo+o+o+o+o+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o+o+o+o+o+o+o#o#o#o#o#o+o########...",
    "..######+o+o+o+ooo+o+o+o+o+##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o+o+o+o+o+o+o###o###o#o+#########....",
    "..######ooooooooo+o+o+o+o+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+o+o+o+o+o+o#o#o#o#o+o+#########.....",
    "..#####o+o+o+o+o+o+o+o+o+##########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#########o+o##########......",
    ".######+ooooooooo+o+o+o+o#o#o#o+o+o+o+o+o#########################################o+o+o+o+o+o+o+o#o#o#o#o+o+o#########........",
    ".######o+o+o+o+o+o+o+o+##o###o+o+o+###############################################+o+o+o+o+o+o+##o###o##+o+#########..........",
    ".#####o+ooooooo+o+o+o+o#o#o#o+o+o#################################################o+o+o+o+o+o#o#o#o#o#o+o+#########...........",
    ".#####+o+o+o+o+o+o+o+o#####o+o+###################################################+o+o+o+o+o########+o+o#########.............",
    ".#####o+ooooooo+o+o+o#o#o#o+o+####################################################o+o+o+o+o#o#o#o#o+o+##########..............",
    "######+o+ooooo+o+o+o+o###o+o+o####################################################+o+o+o#o###o###o+o+#########................",
    "######ooooooooo+o+o+o#o#o#o+o########........................................#####o+o+o#o#o#o#o+o+o#########..................",
    "######+o+ooo+o+o+o+o#####o+o######...........................................#####+o+o########+o+o#########...................",
    "######ooooooooo+o+o+o#o#o+o+######...........................................#####o+o#o#o#o#o+o+##########....................",
    "######+o+ooo+o+o+o+o#o###o+o#####............................................#####+o+o###o+o+o+#########......................",
    "######ooooooooo+o+o+o#o#o+o+#####............................................#####o+o+o#o+o+o#########........................",
    "######+o+o+o+o+o+o+o#####o+o#####............................................######o+o+o+o+o#########.........................",
    "#####+o+ooooo+o+o+o+o#o#o+o+#####............................................######+o+o+o+#########...........................",
    "######+o+o+o+o+o+o+o+o#o+o+######............................................######o+o+o##########............................",
    "######o+o+o+o+o+o+o+o+o+o+o######.............................................######o+o#########..............................",
    "######+o+o+o#o#o#o#o#o#o+o+######.............................................################................................",
    ".#####o+o+o+o+o+o+o+o+o+o+o######..............................................##############.................................",
    ".######o+o+o+o+o+o+o+o+o+o######................................................############..................................",
    "..######o+o+o+o+o+o+o+o+o#######.................................................#########....................................",
    "..#############################....................................................#####......................................",
    "...############################...............................................................................................",
    "....##########################................................................................................................",
    ".....########################.................................................................................................",
    "......#####################...................................................................................................",
    "........#################....................................................................................................."
  ] };

  const lower = { x: -1, y: 55, rows: [
    ".....................................................................................................#################........",
    "...................................................................................................#####################......",
    "..................................................................................................#######################.....",
    ".................................................................................................#########################....",
    "................................................................................................###########################...",
    "......................................#####....................................................#########o+o+o+o+o+##########..",
    "....................................#########.................................................#######o+o+o+o+o+o+o+o+o######..",
    "..................................############................................................######o+o+o+o+o+o+o+o+o+o######.",
    ".................................##############..............................................######o+o+o+o+o+o+o+o+o+o+o#####.",
    "................................################.............................................######+o+o+o+o+o+o+o+o+o+o+######",
    "..............................#########o+o######.............................................######o+o+ooooooooooo+o+o+o######",
    "............................#########+o+o+o######............................................#####o+o+ooooooooooooo+o+o+######",
    "...........................#########+o+o+o+######............................................#####+o+ooooooooooooo+o#o+o######",
    ".........................#########o+o+o+o+o######............................................#####o+o+o+o+o+o+o+o+o###o+######",
    "........................#########o+o+ooo+o+######............................................#####+ooooooooo+o+o+o#o#o#o######",
    "......................#########+o+o+o+o+o+o######............................................#####o+o+o+o+o+o+o+o+o###o+######",
    "....................##########+o+o+ooooooo+######...........................................######+ooooooooo+o+o+o#o#o#o######",
    "...................#########o+o+o+o+ooo+o+o######...........................................######o+o+o+o+o+o+o+o+#####+######",
    "..................#########o+o+ooooooooo+o+######........................................########o+ooooooooo+o+o+o#o#o#o######",
    "................#########+o+o+o+o+ooooooo+o#####################################################o+o+o+o+o+o+o+o+o+o###o+######",
    "..............#########o+o+ooooooooooooo+o+#####################################################+o+ooooooo+o+o+o+o#o#o#o#####.",
    ".............#########o+o+o+o+ooooooooo+o+o####################################################+o+o+o+o+o+o+o+o+o#####o+#####.",
    "...........#########+o+ooooooooooooooo+ooo+##################################################o+o+ooooooooo+o+o+o+o#o#o+o#####.",
    "..........#########+o+o+o+ooooooooooo+o+o+o################################################+o+o+o+o+o+o+o+o+o+o+o#o###o######.",
    "........#########o+o+ooooooooooooo+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooo+o+o+o+o+ooo#o+######.",
    "......##########o+o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o##+o#####..",
    ".....#########+o+ooooooooooooooo+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o#o#o#o######..",
    "....#########+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o##+######..",
    "...########o+ooooooooooo+ooo+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+ooo#o+o#####...",
    "..#######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###o######...",
    ".#######+o+ooooooooo+o+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o#o#o#o+#####....",
    ".######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o###o+######....",
    "######+o+ooooooo+o+o+o+o+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o#ooo#o+o#####.....",
    "######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o####+o######.....",
    "#####o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o+o######......",
    "######o+o+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o###o+o#######......",
    "######+o+o#o#o#o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#ooo#o#o+o#######.......",
    ".######+o+########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######o#####o+o#######........",
    ".#######+o+o#o#o#o#o+o+o+o+o+o+o+o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o+o#######.........",
    "..#######+o+##o###o##+o+o+o+o+o+o#o###o+o+o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o##+o+########..........",
    "...########o+o#o#o#o#o#o+o+o+o+o#o#o#o#ooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o+o+########...........",
    "....#########+o+########o+o+o+o+o######+o+##########################################################o+o+o#########............",
    ".....#########+o+o#o#o#o#o+o+o+o+o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+o+o+o###########.............",
    "......##########o+o###o###o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#############...............",
    "........#########o+o+o#o#o#o#o+o+o+o+o+o+o+###################################################################................",
    "..........#########+o+#########+o+o+o+o+o+o#################################################################..................",
    "...........#########+o+o#o#o#o#o#o+o+o+o+o+###############################################################....................",
    ".............#########o+o+o###o###o+o+o+o+o############################################################.......................",
    "..............#########o+o+o#o#o#o#o+o+o+o+#########################################################..........................",
    "................#########+o+o#########o+o+o#####################################################..............................",
    "..................#########o+o+o#o#o#o#o+o+######.............................................................................",
    "...................#########o+o+##o###o#o+o######.............................................................................",
    "....................##########+o+o#o#o#o#o+######.............................................................................",
    "......................#########+o+o+####o+o######.............................................................................",
    "........................#########o+o+o#o+o+######.............................................................................",
    ".........................#########o+o+o+o+o######.............................................................................",
    "...........................#########+o+o+o+######.............................................................................",
    "............................#########+o+o+o######.............................................................................",
    "..............................#########o+o######..............................................................................",
    "................................################..............................................................................",
    ".................................##############...............................................................................",
    "..................................############................................................................................",
    "....................................#########.................................................................................",
    "......................................#####..................................................................................."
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const front=R((t%30)*4.9)-17;
    for(const part of [upper,lower]){
      const first=part===upper;
      const active=(t<30)===first;
      paint(part,0,0,(x,y,c)=>{
        const u=first?x:120-x,v=first?y:120-y;
        const path=u+(u<32?max(0,58-u-v)*.4-max(0,v-31)*.7:0);
        const d=abs(path-front);
        const light=active&&c==='+'&&d<9;
        dot(x,y,light&&(d<5||(x+y)%3===0)?'o':c);
      });
    }
    return canvas;
  };
})();
return repeat_mono;
}
]);
