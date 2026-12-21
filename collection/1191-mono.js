window.pixelBatch("1191-mono",[
function(){
const banknote_mono = (() => {
  // 紙幣　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 150;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const note = { x: 1, y: 23, rows: [
    "...#################################################################################################################...",
    "..###################################################################################################################..",
    ".#####################################################################################################################.",
    "#######################################################################################################################",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#########################################################################################################o#o####",
    "####ooo####################################################o####################################################ooo####",
    "####o#o###o#o#######o#######o#o#o#o#o#o#o#o#o#o#o#####o###o###o#######o#o#o#o#o#o#o#o#o#o#o#######o#######o#o###o#o####",
    "####ooo##ooo#####o#o#o#o#####ooo#ooo#ooo#ooo#ooo#####o###########o#####o#ooo#ooo#ooo#ooo#oo####o#o#o#o####oo#o##ooo####",
    "####o#o###o#####o#######o#########################o########o########o#########################o#######o#####o###o#o####",
    "####ooo##o##########o#########oooooooooooooooo###o#####ooooooooo#####o###oooooooooooooooo#########o#########oo##ooo####",
    "####o#o###o######ooo#ooo######o######oo#ooo#o########oooooo#oooooo####o###o#ooo#oo######o######ooo#ooo######o###o#o####",
    "####ooo##o###o##o#######o##o####ooooo#####oo###o####ooo####o####ooo####o###oo#####ooooo####o##o#######o##o###o##ooo####",
    "####o#o#####o##o####o####o#####oo#ooo#ooo#####o###ooo###o#ooo#o###ooo###o#####ooo#ooo#oo#####o####o####o##o#####o#o####",
    "####ooo##o#####o##ooooo##o#####oooooooooooo##o###ooo#ooooooooooooo#ooo###o##oooooooooooo#####o##ooooo##o#####o##ooo####",
    "####o#o#####o##o##o#o#o#####o###ooo#ooo#oo#######oo#ooo#ooo#o#o#o#o#oo####o##oo#ooo#ooo###o#####o#o#o##o##o#####o#o####",
    "####ooo####o##o##ooo#ooo##o##o##ooooooooo####o##oo#ooooooooooooooooo#oo##o####ooooooooo##o##o##o#ooo#o##o##o####ooo####",
    "####o#o#####o##o##o#o#o#####o##oo#ooo#ooo###o##oo#ooo#o#o#o#o#o#o#o#o#oo##o###ooo#ooo#oo##o#####o#o#o##o##o#####o#o####",
    "####ooo##o#####o##ooooo##o#####ooooooooo###o###o#ooooooooooooooooooooo#o###o###ooooooooo#####o##ooooo##o#####o##ooo####",
    "####o#o#####o##o####o####o##o###ooo#ooo###o###oo#oo#o#o#o#o#o#o#o#o#o##oo#######ooo#ooo###o##o####o####o##o#####o#o####",
    "####ooo##o###o##o#######o##o###oooooooo#######o#ooooooooooooooooooooooo#o#######oooooooo###o##o#######o##o###o##ooo####",
    "####o#o###o######ooo#ooo######ooo#ooo#o###o##oooo#o#o#o#o#o#o#o#o#o#o#o#oo##o###o#ooo#ooo######ooo#ooo######o###o#o####",
    "####ooo##o##########o#########ooooooooo##o###o#ooooooooooooooooooooooooo#o###o##ooooooooo#########o#########oo##ooo####",
    "####o#o###o#####o#######o####oo#ooo#oo######ooo#ooo#o#o#o#o#o#o#o#o#o#o##oo###o##oo#ooo#oo####o#######o#####o###o#o####",
    "####ooo##oo#o####o#o#o#o#####ooooooooo###o##o#ooooooooooooooooooooooooooo#o##o###ooooooooo#####o#o#o#o####o##o##ooo####",
    "####o#o###o#o#######o######oo#o#o#ooo###o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#oo######o#######o#o###o#o####",
    "####ooo##o##oooo#########ooooooooooo#####o##ooooooooooooooooooooooooooooo#o##o#####ooooooooooo#########oooo#oo##ooo####",
    "####o#o###o#ooo#o#o###o#ooo#ooo#ooo#o######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###o#ooo#ooo#ooo#o###o#o#ooo#o###o#o####",
    "####ooo##oo#oo#ooooooooo#o#o#oooooooo##o###o#ooooooooooooooooooooooooooooo#o###o##oooooooo#o#o#ooooooooo#oo##o##ooo####",
    "####o#o###o#o#ooo#ooo#ooo#ooo#o#o#ooo###o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###ooo#o#o#ooo#ooo#ooo#ooo#o#o###o#o####",
    "####ooo##o##oooooooooooooooooooooooo###o###o#ooooooooooooooooooooooooooooo#o###o###oooooooooooooooooooooooo#oo##ooo####",
    "####o#o###o#ooo#o#o#o#o#ooo#ooo#ooo#o######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###o#ooo#ooo#ooo#o#o#o#o#ooo#o###o#o####",
    "####ooo##oo#oo#ooooooooo#o#o#oooooooo##o###o#ooooooooooooooooooooooooooooo#o###o##oooooooo#o#o#ooooooooo#oo##o##ooo####",
    "####o#o###o#o#ooo#ooo#ooo#ooo#o#o#ooo###o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###ooo#o#o#ooo#ooo#ooo#ooo#o#o###o#o####",
    "####ooo##o##oooooooooooooooooooooooo###o###o#ooooooooooooooooooooooooooooo#o###o###oooooooooooooooooooooooo#oo##ooo####",
    "####o#o###o#ooo#o#o#o#o#ooo#ooo#ooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#ooo#o#o#o#o#ooo#o###o#o####",
    "####ooo##oo#oo#ooooooooo#o#o#oooooooo##o###o#ooooooooooooooooooooooooooooo#o###o##oooooooo#o#o#ooooooooo#oo##o##ooo####",
    "####o#o###o#o#ooo#ooo#ooo#ooo#o#o#ooo###o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###ooo#o#o#ooo#ooo#ooo#ooo#o#o###o#o####",
    "####ooo##o##oooooooooooooooooooooooo###o###o#ooooooooooooooooooooooooooooo#o###o###oooooooooooooooooooooooo#oo##ooo####",
    "####o#o###o#ooo#o#o#o#o#ooo#ooo#ooo#o######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###o#ooo#ooo#ooo#o#o#o#o#ooo#o###o#o####",
    "####ooo##oo#oo#ooooooooo#o#o#oooooooo##o###o#ooooooooooooooooooooooooooooo#o###o##oooooooo#o#o#ooooooooo#oo##o##ooo####",
    "####o#o###o#o#ooo#ooo#ooo#ooo#o#o#ooo###o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###ooo#o#o#ooo#ooo#ooo#ooo#o#o###o#o####",
    "####ooo##o##oooooooooooooooooooooooo###o###o#ooooooooooooooooooooooooooooo#o###o###oooooooooooooooooooooooo#oo##ooo####",
    "####o#o###o#ooo#o#o###o#ooo#ooo#ooo#o######o##o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###o#ooo#ooo#ooo#o###o#o#ooo#o###o#o####",
    "####ooo##oo#oo#o#########o#o#oooooooo####o##o#ooooooooooooooooooooooooooo#o##o####oooooooo#o#o#########o#oo##o##ooo####",
    "####o#o###o#o#######o######oo#o#o#ooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#oo######o#######o#o###o#o####",
    "####ooo##o##o####o#o#o#o####oooooooo#o###o##o#ooooooooooooooooooooooooooo#o##o###o#oooooooo####o#o#o#o####o#oo##ooo####",
    "####o#o###o#####o#######o####oo#ooo#oo######oo##o#o#o#o#o#o#o#o#o#o#o#o##oo###o##oo#ooo#oo####o#######o#####o###o#o####",
    "####ooo##oo#########o#########ooooooooo##o###o#ooooooooooooooooooooooooo#o###o##ooooooooo#########o##########o##ooo####",
    "####o#o###o######ooo#ooo######ooo#ooo#o###o##oo#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o#ooo#ooo######ooo#ooo######o###o#o####",
    "####ooo##o###o##o#######o##o###oooooooo#######o#ooooooooooooooooooooooo#o#######oooooooo###o##o#######o##o###o##ooo####",
    "####o#o#####o##o####o####o##o###ooo#ooo###o###oo##o#o#o#o#o#o#o#o#o#o##oo#######ooo#ooo###o##o####o####o##o#####o#o####",
    "####ooo##o#####o##oo#oo##o#####ooooooooo###o###o#ooooooooooooooooooooo#o###o###ooooooooo#####o###ooo###o#####o##ooo####",
    "####o#o#####o##o##o#o#o#####o##oo#ooo#ooo###o##oo#o#o#o#o#o#o#o#o#o#o#oo##o###ooo#ooo#oo##o#####o#o#o##o##o#####o#o####",
    "####ooo####o##o##ooooooo##o##o##ooooooooo####o##oo#ooooooooooooooooo#oo##o####ooooooooo##o##o##ooooooo##o##o####ooo####",
    "####o#o#####o##o##o#o#o#####o###ooo#ooo#oo#######oo#o#o#o#o#o#o#o#o#oo####o##oo#ooo#ooo###o#####o#o#o##o##o#####o#o####",
    "####ooo##o#####o##oo#oo##o#####oooooooooooo##o###ooo#ooooooooooooo#ooo###o##oooooooooooo#####o###ooo###o#####o##ooo####",
    "####o#o#####o##o####o####o#####oo#ooo#ooo#####o###ooo###o#o#o#o###ooo###o#####ooo#ooo#oo#####o####o####o##o#####o#o####",
    "####ooo##o###o##o#######o##o####ooooo#####oo###o####ooo####o####ooo####o###oo#####ooooo####o##o#######o##o###o##ooo####",
    "####o#o###o######ooo#ooo######o######oo#ooo#o########oooooo#oooooo####o###o#ooo#oo######o######ooo#ooo######o###o#o####",
    "####ooo##oo#########o#########oooooooooooooooo###o#####ooooooooo#####o###oooooooooooooooo#########o##########o##ooo####",
    "####o#o###o#####o#######o#########################o########o########o#########################o#######o#####o###o#o####",
    "####ooo##o#oo####o#o#o#o####oo#ooo#ooo#ooo#ooo#o#####o###########o#####ooo#ooo#ooo#ooo#ooo#####o#o#o#o#####ooo##ooo####",
    "####o#o###o#o#######o#######o#o#o#o#o#o#o#o#o#o#o#####o###o###o#######o#o#o#o#o#o#o#o#o#o#o#######o#######o#o###o#o####",
    "####ooo####################################################o####################################################ooo####",
    "####o#o#########################################################################################################o#o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####",
    "#######################################################################################################################",
    ".#####################################################################################################################.",
    "..###################################################################################################################..",
    "...#################################################################################################################..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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
    const t=frame%48;
    paint(note,0,0,(x,y,c)=>{
      const phase=(t*5.35-x+4)/105;
      const dy=phase>0&&phase<1?R(5*sin(phase*PI*2)):0;
      dot(x,y+dy,c);
    });
    return canvas;
  };
})();
return banknote_mono;
},
function(){
const coinpurse_mono = (() => {
  // がま口財布　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const leather = { x: 0, y: 21, rows: [
    "...................................................######################...............................................",
    "..............................................################################..........................................",
    "...........................................######################################.......................................",
    "........................................###########################################.....................................",
    ".....................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................................",
    "...................................#####################################################................................",
    "..................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............................",
    "................................###########################################################.............................",
    "..............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................",
    ".............................######################o#o#o#o#o#o#o#o#o#o#o######################..........................",
    "............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................",
    "..........................#################o###o###o###o###o###o###o###o###o###o################........................",
    ".........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    "........................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############......................",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "......................#############o###o###o###o###o###o###o###o###o###o###o###o###o###o############....................",
    ".....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "....................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................",
    "....................####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###..................",
    "...................############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######.................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########................",
    ".................#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o####...............",
    "................###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########..............",
    "................####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###..............",
    "...............########o#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#########.............",
    "..............####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#####............",
    "..............#########o###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o########............",
    ".............#####o#o###o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o###o#o#o####...........",
    "............#############o#o##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o#o#############...........",
    "............####o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####o#o#####..........",
    "...........########o###o#o#oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o##############..........",
    "...........###o#o#o###o#o#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o###o#o#o####.........",
    "..........#######o#####o#oooooo####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######o#o#o#############.........",
    "..........####o#o#####o#ooooooo#o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#o#o#ooo#o#o#####o#o#####........",
    ".........############o#o#oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o###o########........",
    ".........###o#o#o###o#ooo#ooo#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o###o#o#o####.......",
    "........#######o#####o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#############.......",
    "........####o#o#####ooooooo#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#####o#o####.......",
    ".......############o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o##############......",
    ".......###o#o#o###o#o#ooo#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o###o#o#o###......",
    "......#############o#oooo##########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###########o#o#o#############.....",
    "......####o#o#####o#ooooooo#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o####.....",
    ".....##############oooooo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o###########.....",
    ".....###o#o#o#####ooooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#####....",
    "....#############o#ooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o############....",
    "....####o#o#o###ooooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o###....",
    "....#######o#####oooooo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o#############...",
    "...#####o#o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####...",
    "...########o###o#ooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o############..",
    "...###o#o#o#####ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####o#o#####..",
    "..#############o#ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o##############..",
    "..####o#o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###..",
    "..#############ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#############.",
    "..####o#o#####o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o####.",
    "..#############ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###########.",
    ".#####o#o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####.",
    ".########o###o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###########.",
    ".###o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.",
    ".##########o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########.",
    ".###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".########o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o##########",
    ".###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########o###o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o############",
    "####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#########o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "####o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###########.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    ".###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".##########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###########.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    ".#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o##############..",
    "..####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####...",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...",
    "...###o#o#ooo#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###....",
    "...##########o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o########....",
    "...#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####.....",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######.....",
    "....####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####......",
    ".....##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#######.......",
    "......####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####........",
    ".......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######.........",
    ".......#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..........",
    "........###########o#o#o###o###o###o###o###o###o###o###############################o###o###o#######o#########...........",
    ".........#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####............",
    "..........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o###############o#o###########.............",
    "...........#####o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#####..............",
    "............###############o###o###o#####################################################################...............",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "..............########################################################################################..................",
    "................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o##############...................",
    "..................#################################################################################.....................",
    "...................###########o#o#o#o#o#o#o#o#o#o#o#o###########################################........................",
    ".....................#######################################################################............................",
    "........................######################################..........................................................",
    "............................#############################...............................................................",
    ".................................################......................................................................."
  ] };

  const back = { x: 12, y: 16, rows: [
    "...........................###########################################...........................",
    "........................#################################################........................",
    ".....................#######################################################.....................",
    "...................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########...................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    ".................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o######................",
    "................###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...............",
    "...............###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####..............",
    "..............###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o####.............",
    ".............###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o####............",
    "............###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####...........",
    "...........###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo###...........",
    "..........###o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o###..........",
    "..........####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###.........",
    ".........####o#ooooo#o#o#o#o#########################################o#o#o###ooooo#o####.........",
    ".........###ooooooo#o#o#oo##############################################ooo#o#ooooo#oo###........",
    "........###o#o#ooo#o#o#o#################################################o#o###ooooo#o###........",
    ".......###o#o#ooo#o#o#o#####.........................................#####o#o#o#ooo#o#o###.......",
    ".......####o#ooooo#o#o####..............................................###o#o###ooo#o####.......",
    "......###oo#ooooo#o#oo###...............................................####ooo#ooooooo####......",
    "......###o#ooooo###o#o###................................................####o#o#ooooo#o###......",
    ".....###o#o#ooo#o#o#o###..................................................####o#o#ooo#o#o###.....",
    ".....####o#oooo##o#o###...................................................###o#o#ooooo#o####.....",
    ".....###ooooooo#ooo####....................................................###o#ooooooo#oo###....",
    "....###o#o#ooo#o#o####.....................................................####o#o#ooooo#o###....",
    "....####o#ooo#o#o#o###......................................................####o#o#ooo#o####....",
    "...####o#ooooo#o#o###.......................................................###o#o##oooo#o####...",
    "...###o#ooooo#o#oo###.......................................................####ooo#ooooooo###...",
    "..###o#o#ooo#o#o####.........................................................####o#o#ooo#o#o###..",
    "..####o#ooooo#o#o###.........................................................###o#o#o#ooo#o####..",
    "..###o#oooo##o#o###...........................................................###o#o#ooooo#o###..",
    ".###ooo#ooo#ooo####...........................................................###oo#o#ooooo#o###.",
    ".####o#ooo#o#o####.............................................................####o#o#ooo#o####.",
    ".###o#ooooo#o#o###.............................................................###o#o#ooooo#o###.",
    "###o#o#ooo#o#o####.............................................................####o#o##oo#o#o###",
    "####ooo#o#o#oo###...............................................................####ooo#ooo#oo###",
    ".####o#o###o#o###...............................................................###o#o#o#o#o####.",
    ".###o#o#o#o#o###.................................................................###o#o#o#o#o###.",
    ".####o#o#o#o####.................................................................####o#o#o#o####.",
    "..###oo#ooo####...................................................................###oo#ooo####..",
    "...###########.....................................................................###########...",
    "....#########.......................................................................#########....",
    ".....#######.........................................................................#######.....",
    "........#...............................................................................#........"
  ] };

  const front = { x: 10, y: 21, rows: [
    "............................############################################.............................",
    ".........................###################################################.........................",
    "......................#########################################################......................",
    "....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................",
    "..................#####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.................",
    ".................###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####................",
    "................###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...............",
    "...............###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o####..............",
    "..............###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o####.............",
    ".............###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo####............",
    "............###o#o#ooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#ooooo#o###............",
    "...........###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###...........",
    "..........###o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o###..........",
    "..........####ooooooo#o#o#ooo###########################################o#ooo#o#o#ooo#oo###..........",
    ".........####o#ooooo#o#o#o#################################################o#o###ooooo#o####.........",
    ".........###o#ooooo#o#o#o###################################################o#o#o#ooooo#o####........",
    "........###o#o#ooo#o#o#o#####...........................................#####o#o###ooooo#o###........",
    ".......###ooo#ooo#o#o#oo###................................................###ooo#ooooooo#o###.......",
    ".......####o#ooooo#o#o####..................................................###o#o##oooo#o####.......",
    "......####o#ooooo#o#o####...................................................####o#o#ooooo#o####......",
    "......###o#ooooo#o#o####.....................................................####o#o#ooooo#o###......",
    ".....##########oo#ooo###.....................................................###o#ooo###########.....",
    "....#####o#######o#o###.......................................................###o#o#####o#######....",
    "...###ooooooo#####o####.......................................................####o###ooooooo#####...",
    "..###ooooooo#o########.........................................................######ooooooo#o#####..",
    ".###ooooooooooo#######..........................................................####ooooooooooo#####.",
    ".##o#ooooo#o#o#o#####...........................................................###o#ooooo#o#o#o####.",
    ".##oooooooooooo#o###.............................................................##oooooooooooo#o###.",
    ".####ooo#ooo#ooo####.............................................................####ooo#ooo#ooo####.",
    "####ooooooooooo#o####...........................................................####ooooooooooo#o####",
    ".####o#o#o#o#o#o####.............................................................####o#o#o#o#o#o####.",
    ".###o#ooooooo#o#o###.............................................................###o#ooooooo#o#o###.",
    ".####o#o#o#o#o#o####.............................................................####o#o#o#o#o#o####.",
    ".#####o#o#o#o#oo####.............................................................#####o#o#o#o#oo####.",
    "..#####o#o#o#o#####...............................................................#####o#o#o#o#####..",
    "...#####o#o#oo####.................................................................#####o#o#oo####...",
    "....#############...................................................................#############....",
    ".....###########.....................................................................###########.....",
    "......#########.......................................................................#########......",
    "..........#...............................................................................#.........."
  ] };

  const lining = { x: 25, y: 19, rows: [
    "...................................#...................................",
    "......................###########################......................",
    ".................#####################################.................",
    ".............#############################################.............",
    "..........###################################################..........",
    "........#######################################################........",
    "......###########################################################......",
    "....###############################################################....",
    "...#################################################################...",
    "..###################################################################..",
    ".#####################################################################.",
    ".#####################################################################.",
    ".#####################################################################.",
    "#######################################################################",
    ".#####################################################################.",
    ".#####################################################################.",
    ".#####################################################################.",
    "..###################################################################..",
    "...#################################################################...",
    "....###############################################################....",
    "......###########################################################......",
    "........#######################################################........",
    "..........###################################################..........",
    ".............#############################################.............",
    ".................#####################################.................",
    "......................###########################......................",
    "...................................#..................................."
  ] };

  const knob = { x: -13, y: -13, rows: [
    ".............#.............",
    ".........#########.........",
    ".......#############.......",
    "......###############......",
    ".....####ooooooo#o####.....",
    "....###oooooooooo#o####....",
    "...###oooooooooooo#o####...",
    "..###oooooooooo#ooo#o####..",
    "..##oooooooooooooooo#o###..",
    ".###ooooooooo#ooo#o#o#o###.",
    ".###oooooooooooooooo#o####.",
    ".###ooo#ooo#ooo#ooo#o#o###.",
    ".###oooooooooooooooo#oo###.",
    "####o#ooo#ooo#ooo#o#o#o####",
    ".####ooooooooooooo#o#o####.",
    ".###o#o#ooo#ooo#o#o#o#o###.",
    ".####ooooooooooo#ooo#oo###.",
    ".###o#o#o#o#o#o#o#ooo#o###.",
    "..###o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o####..",
    "...###oo#ooo#ooooooo####...",
    "....####o#o#o#o#o#o####....",
    ".....####o#o#o#o#o####.....",
    "......###############......",
    ".......#############.......",
    ".........#########.........",
    ".............#............."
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
    const t=frame%48;
    const opening=pulse(t,6,19,24,29);
    const gap=R(11*opening),move=R(9*opening);
    paint(leather);
    stretch(back,60,51,1,1+.31*opening);
    if(opening>.1)stretch(lining,60,32,1,opening);
    paint(knob,71+move,16-gap);
    stretch(front,60,51,1,1-.35*opening);
    paint(knob,49-move,16+gap);
    return canvas;
  };
})();
return coinpurse_mono;
},
function(){
const creditcard_mono = (() => {
  // クレジットカード　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const card = { x: 0, y: 19, rows: [
    "..........#####################################################################################################..........",
    ".......###########################################################################################################.......",
    "......#############################################################################################################......",
    ".....###############################################################################################################.....",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o######....",
    "...#####+oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++++++++#####...",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+#####..",
    ".#####+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+++o+++o+#####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####.",
    ".####ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o++++++++++++++++####.",
    "####ooooo+ooooooooooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+ooooooooooooooooooooooooo+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++####",
    "####ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++####",
    "####ooooooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++o+####",
    "####ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+####",
    "####ooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++++++o+o+o+o+####",
    "####ooooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+####",
    "####ooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++o+o+o+o+o+o+o+####",
    "####ooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+####",
    "####ooooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+####",
    "####ooooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+++####",
    "####ooooooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++o+####",
    "####ooooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++####",
    "####ooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+++o+++o+++o+####",
    "####ooooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++####",
    "####ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+####",
    "####o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++####",
    "####ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+####",
    "####o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++####",
    "####ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++####",
    "####o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++####",
    "####ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++++++++++++####",
    "####o+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++++++++++++++####",
    "####ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+++o+++o+++o+++o+++++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++++++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+++o+++o+++o+++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+o+o+o+o+o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####",
    "####+++o+++++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++++++++++++####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#+o####",
    "####+o+++o+++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++++++++++++++++++++++++++++++++++###+####",
    "####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o####",
    ".####++++++++++++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o++++++++++++++++++++++++++++++++++++++####++####.",
    ".####+o+o########################################################################################################+o+####.",
    ".#####++########################################################################################################+++#####.",
    "..#####+o######################################################################################################+o+#####..",
    "...#####++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++#####...",
    "....######o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o######....",
    ".....###############################################################################################################.....",
    "......#############################################################################################################......",
    ".......###########################################################################################################.......",
    "..........#####################################################################################################.........."
  ] };

  const chip = { x: 16, y: 45, rows: [
    "......##############################......",
    "....##################################....",
    "...####################################...",
    "..####oooooooo###oooooooo###oooooooo####..",
    ".###oooooooooo###oooooooo###oooooooooo###.",
    ".###oo#ooooooo###oooooooo###oooooooooo###.",
    "###ooooooooooo###oooooooo###ooooooooooo###",
    "###o#ooo#ooo#o###ooo#ooo#####ooo#ooo#o####",
    "###ooooooooooo###oooooooo###ooooooooooo###",
    "###ooo#ooo#ooo##############oo#ooo#ooo####",
    "##########################################",
    "#################ooo#ooo#o################",
    "###############oooooooooooo###############",
    "###ooo#ooo#oo##ooo#ooo#ooo###o#ooo#ooo####",
    "###oooooooooo##oooooooooooo##oooooooooo###",
    "###o#ooo#ooo###o#ooo#ooo#oo##ooo#ooo#o####",
    "###oooooooooo##oooooooooooo##oooooooooo###",
    "###o#o#o#o#o###ooo#ooo#ooo###o#o#o#o#o####",
    "###oooooooooo##oooooooooooo##oooooooooo###",
    "###o#o#o#o#o###o#ooo#ooo#oo##o#o#o#o#o####",
    "###oooooooooo##oooooooooooo##oooooooooo###",
    "###############ooo#ooo#ooo################",
    "###############oooooooooooo###############",
    "#################ooo#ooo#o################",
    "###ooooooooooo##############ooooooooooo###",
    "###o#o#o#o#o#o###############o#o#o#o#o####",
    "###ooooooooooo###oooooooo###ooooooooooo###",
    "###o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o####",
    "###ooooooooooo###oooooooo###ooooooooooo###",
    ".####o#o#o#o#o###o#o#o#o#####o#o#o#o#o###.",
    ".########################################.",
    "..#####o#o#o#o###o#o#o#o#####o#o#o#o####..",
    "...####################################...",
    "....##################################....",
    "......##############################......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const line=26+R((t-16)*4.24);
    paint(card,0,0,(x,y,c)=>{
      const d=x+R((y-20)*.7)-line+22;
      const shine=t>=16&&t<54&&c==='+'&&d>=0&&d<=13;
      dot(x,y,shine&&(d>=4&&d<9||(x+y)%3!==0)?'o':c);
    });
    paint(chip);
    const r=R(9*pulse(t,4,9,10,16));
    if(r)glint(29,56,r);
    return canvas;
  };
})();
return creditcard_mono;
},
function(){
const lightbulb_mono = (() => {
  // 電球　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const glass = { x: 15, y: -1, rows: [
    "......................................###############......................................",
    ".................................#########################.................................",
    "..............................###############################..............................",
    "...........................#####################################...........................",
    ".........................##########o#ooo#ooo#ooo#ooo#ooo##########.........................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    "..................#######ooo#ooo#ooooooooooooooooooooooooooo#ooo#oo######..................",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................",
    "................#####o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#####................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "..............####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#####..............",
    ".............#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "............#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####............",
    "...........###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###...........",
    "..........####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    ".........#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.........",
    "........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####........",
    ".......#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "......####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####......",
    ".....####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.....",
    ".....#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.....",
    "....#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####....",
    "....####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####....",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...",
    "...#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####...",
    "...###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###..",
    "..####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####..",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    "####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    ".###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###.",
    ".####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###.",
    ".#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    ".#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###..",
    "..####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..",
    "...#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####...",
    "....####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####....",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####....",
    ".....#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "......###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###......",
    "......####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".......####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.......",
    "........####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".........####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo###.........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "..........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "............#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo####............",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "..............#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..............",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "................#####ooo#ooooooooooooooooooooooooooooooooooooooooooo#oo####................",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................",
    "..................#####o#ooooooooooooooooooooooooooooooooooooooo#o#o#####..................",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    "....................###o#ooooooooooooooooooooooooooooooooooooooo#ooo###....................",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####....................",
    ".....................####o#o#oooooooooooooooo#########################.....................",
    ".....................#####o#o#o#o#########################o#o#o#######.....................",
    "......................###oo##################o#o#o#o#o#o#ooooooo#o###......................",
    "......................##############o###o###o#o#o#o#o#o#o###o###o####......................",
    "......................#####o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o####.....................",
    "......................####o#ooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o####......................",
    "......................###o#o#o#o#ooooooooooo#o#o#o#o#o#o#######o#o###......................",
    ".....................###o###o###o##oooo#o###o########################......................",
    "......................###o#o#o#o#o#######################o#o#o######.......................",
    "......................####o###################o#o#o#o#o#ooo#ooo#o###.......................",
    "......................#############o#o#o#o#o#ooooooooooo#o#o#o#o####.......................",
    ".......................#####o###o#o#o#ooooo#o###o###o###o###o###o####......................",
    ".......................####ooooooo#ooooooooo#o#o#o#o#o#o#o#o#o#o####.......................",
    ".......................###o#o#o#o#ooooooooo#o#o#o#o#o#o#######o#o###.......................",
    "......................###o#o#o#o#o#ooooo#o#o########################.......................",
    ".......................#####o###o#######################o###o######........................",
    ".......................####o#################o#o#o#o#o#ooooooo#o###........................",
    ".......................#############o#o#o#o#ooo#ooo#ooo#o#o#o#o####........................",
    "........................#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o####.......................",
    "........................####o#o#o#ooooooooooo###o###o###o###o######........................",
    "........................###o#o#o#ooooooooooo#o#o#o#o#o#######o#o###........................",
    ".......................###o#o#o#o#ooooo#o#o#o######################........................",
    "........................###o#o#o#o#####################o#o#o######.........................",
    "........................####o###################o###o#o#o#o#o#####.........................",
    "........................###########o#o#o#o#o#ooooooooooo#o#o#o####.........................",
    ".........................#####o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o####........................",
    ".........................####ooooooooooooooo#o#o#o#o#o#o#o#o#o####.........................",
    ".........................###o###o#ooooooooo#o###o###o###o###o#####.........................",
    "........................###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o######.........................",
    ".........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..........................",
    ".........................####o#o#o#o#o#o#o#o#o##################...........................",
    ".........................#######o#############################.............................",
    "..........................#####################o#o#o#o#o#o###..............................",
    "...........................#################o#o#o#o#########...............................",
    "..............................#######o#o#o#o#o#o#o#o#o#####................................",
    ".................................#########################.................................",
    "..................................###########o###########..................................",
    "....................................###################....................................",
    ".......................................#############.......................................",
    ".............................................#............................................."
  ] };

  const light = { x: 23, y: 8, rows: [
    "............................o#ooo#ooo#ooo#ooo#o...........................",
    ".........................ooooooooooooooooooooooooo........................",
    "......................ooooooooooooooooooooooooooooooo.....................",
    "....................ooooooooooooooooooooooooooooooooooo...................",
    "..................ooo#ooo#ooooooooooooooooooooooo#ooo#ooo.................",
    "................ooooooooooooooooooooooooooooooooooooooooooo...............",
    "...............ooooooooooooooooooooooooooooooooooooooooooooo..............",
    ".............ooooooooooooooooooooooooooooooooooooooooooooooooo............",
    "............o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o...........",
    "...........ooooooooooooooooooooooooooooooooooooooooooooooooooooo..........",
    "..........ooooooooooooooooooooooooooooooooooooooooooooooooooooooo.........",
    ".........ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo........",
    "........o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o.......",
    "........ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.......",
    ".......ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo......",
    "......ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.....",
    ".....#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#....",
    ".....ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo....",
    "....ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    "....ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    "...oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo..",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "..ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo.",
    "..ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "...ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo..",
    "...oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo..",
    "....ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    "....ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo...",
    ".....ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo....",
    "......ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo.....",
    "......ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.....",
    ".......ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo......",
    "........ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo.......",
    "........o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o.......",
    ".........ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo........",
    "..........ooooooooooooooooooooooooooooooooooooooooooooooooooooooo.........",
    "...........ooooooooooooooooooooooooooooooooooooooooooooooooooooo..........",
    "............o#ooooooooooooooooooooooooooooooooooooooooooooooo#o...........",
    ".............ooooooooooooooooooooooooooooooooooooooooooooooooo............",
    "..............ooooooooooooooooooooooooooooooooooooooooooooooo.............",
    "..............ooooooooooooooooooooooooooooooooooooooooooooooo.............",
    "...............oo#ooo#ooooooooooooooooooooooooooooooo#ooo#oo..............",
    "................ooooooooooooooooooooooooooooooooooooooooooo...............",
    ".................ooooooooooooooooooooooooooooooooooooooooo................",
    "..................ooooooooooooooooooooooooooooooooooooooo.................",
    "...................oo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#oo..................",
    "....................ooooooooooooooooooooooooooooooooooo...................",
    "....................ooooooooooooooooooooooooooooooooooo...................",
    ".....................ooooooooooooooooooooooooooooooooo...................."
  ] };

  const wire = { x: 41, y: 39, rows: [
    "...................#...................",
    ".................#####.................",
    "...#............###o###............#...",
    ".#####.........#####o###.........#####.",
    ".##o###........##o#o#o##........###o##.",
    "########......###########......########",
    ".##o#o###....####o###o####....###o#o##.",
    ".###o#####..####o##########..###o#####.",
    "..###o#o#######o#######o#######o#o###..",
    "...################.################...",
    "....###o#o###o#o##...##o#o###o#o###....",
    "....####o###o#####...###o###o######....",
    ".....####o#o#o###.....###o#o#o####.....",
    ".....###########.......###########.....",
    "......#####o###.........###o#####......",
    "......########...........########......",
    ".......###.#...............#.###.......",
    ".......###...................###.......",
    ".......####.................####.......",
    "........###.................###........",
    "........###.................###........",
    ".........###...............###.........",
    ".........###...............###.........",
    ".........####.............####.........",
    "..........###.............###..........",
    "..........###.............###..........",
    "..........###################..........",
    "..........####ooooooooooo####..........",
    "..........###ooooooooooooo###..........",
    "..........####ooooooooooo####..........",
    "..........####oo#ooo#ooo#####..........",
    "..........####ooo#o#o#o#o####..........",
    "..........####oooo#ooo#oo####..........",
    "..........####ooo#o#o#o#o####..........",
    "..........####oo#ooo#ooo#####..........",
    "..........####ooo#o#o#o#o####..........",
    "..........####oooo#ooo#oo####..........",
    "..........#####oo#o#o#o######..........",
    "..........#####o#ooo#ooo#####..........",
    "..........#####oo#o#o#o######..........",
    "..........#####ooo#ooo#o#####..........",
    "...........#################...........",
    "............###############............"
  ] };

  const reflection = { x: 26, y: 10, rows: [
    "........................ooo..........................................",
    ".....................ooooooo.........................................",
    "................oo..ooooooo..........................................",
    "..............ooooooooooo............................................",
    "............oooooooo.o...............................................",
    "...........oooooooooo................................................",
    "..........oooooooooo.................................................",
    ".........ooooooooooo.................................................",
    "........ooooooooooo..................................................",
    ".......oooooooooo....................................................",
    "......oooooooooo.....................................................",
    ".....oooooooooo......................................................",
    ".....ooooooooo.......................................................",
    "....ooooooooo........................................................",
    "...ooooooooo.........................................................",
    "...oooooooo..........................................................",
    "..oooooooo...........................................................",
    "..oooooooo...........................................................",
    ".oooooooo............................................................",
    ".ooooooo.............................................................",
    "oooooooo.............................................................",
    "ooooooo..............................................................",
    "ooooooo..............................................................",
    ".ooooo...............................................................",
    ".ooooo...............................................................",
    "...o.................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    "...................................................................o.",
    "..................................................................ooo",
    ".................................................................oooo",
    ".................................................................ooo.",
    "................................................................oooo.",
    "................................................................ooo..",
    "...............................................................oooo..",
    "...............................................................ooo...",
    "..............................................................oooo...",
    ".............................................................oooo....",
    "............................................................oooo.....",
    "............................................................ooo......",
    "...........................................................ooo.......",
    "..........................................................oooo.......",
    "...........................................................oo........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const on=pulse(t,4,14,36,52);
    paint(glass);
    if(on>.15)paint(light,0,0,(x,y,c)=>{
      if((x-60)**2+(y-48)**2<(46*on)**2)dot(x,y,c);
    });
    paint(wire);
    if(on>.2){
      const r=on>.78?1:0;
      for(const [u,v,x,y] of [[44,44,52,52],[52,52,60,42],[60,42,68,52],[68,52,76,44]]){
        stroke(u,v,x,y,r,'o');
      }
    }
    paint(reflection);
    return canvas;
  };
})();
return lightbulb_mono;
},
function(){
const skull_mono = (() => {
  // ドクロ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const mouth = { x: 28, y: 67, rows: [
    ".............#######################################.............",
    "..........#############################################..........",
    "........#################################################........",
    "......#####################################################......",
    ".....#######################################################.....",
    "....#########################################################....",
    "...###########################################################...",
    "...###########################################################...",
    "..#############################################################..",
    "..#############################################################..",
    ".###############################################################.",
    ".###############################################################.",
    ".###############################################################.",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    "#################################################################",
    ".###############################################################.",
    ".###############################################################.",
    ".###############################################################.",
    "..#############################################################..",
    "..#############################################################..",
    "...###########################################################...",
    "...###########################################################...",
    "....#########################################################....",
    ".....#######################################################.....",
    "......#####################################################......",
    "........#################################################........",
    "..........#############################################..........",
    ".............#######################################............."
  ] };

  const jaw = { x: 26, y: 77, rows: [
    "...###############################################################...",
    "..#################################################################..",
    ".###################################################################.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o###################################################o#o#o####",
    "#####o#o#####################################################o#o#####",
    "####o#o#######################################################ooo####",
    "#####o#########################################################o#####",
    "####o###########################################################o####",
    "#####o#########################################################o#####",
    "####o##########################################################oo####",
    "#####o#########################################################o#####",
    "####o###########################################################o####",
    "#####o#########################################################o#####",
    ".###o##########################################################oo####",
    ".####o#########################################################o####.",
    ".###o###########################################################o###.",
    ".####o########oooooooo#########################oooooooo########o####.",
    ".###o########oooooooooo#######################oooooooooo#######oo###.",
    ".####o#######oooooooooo##oooooooo###oooooooo##oooooooooo#######o####.",
    ".###o#o######oooooooooo#oooooooooo#oooooooooo#oooooooooo######o#o###.",
    ".####o#o#####oooooooooo#oooooooooo#oooooooooo#oooooooooo#####o#o####.",
    ".###o#ooo##o#oooooooooo#oooooooooo#oooooooooo#oooooooooo#o#oo#ooo###.",
    ".####o#o#o#o#oooooooooo#oooooooooo#oooooooooo#oooooooooo#o#o#o#o####.",
    ".###o#o#o#oo#oooooooooo#oooooooooo#oooooooooo#oooooooooo#oo#o#o#o###.",
    ".####o#o#ooo#oooooooooo#oooooooooo#oooooooooo#oooooooooo#ooo#o#o####.",
    ".#####oooooo#oooooooooo#oooooooooo#oooooooooo#oooooooooo#oooo#oo####.",
    ".####o#o#o#oo#oooooooo##oooooooooo#oooooooooo##oooooooo#oo#o#o#o####.",
    ".#####o#oooooo########o#oooooooooo#oooooooooo#o########oooooo#o#####.",
    "..###o#o#ooo#o#o#ooo#ooo#oooooooo#o#oooooooo#ooo#ooo#o#o#ooo#o#o###..",
    "..####ooo#ooooooooooooooo########ooo########ooooooooooooooooo#o####..",
    "...####o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o####...",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#####...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".....#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........",
    ".........##################################################..........",
    "...........##############################################............",
    "..............########################################...............",
    "....................############################....................."
  ] };

  const skull = { x: 3, y: -1, rows: [
    "...............................................#####################...............................................",
    ".........................................#################################.........................................",
    "....................................###########################################....................................",
    ".................................#################################################.................................",
    "..............................#######################################################..............................",
    "............................################o#o#o#o#o#o#o#o#o#o#o#o#o#o################............................",
    "..........................#############o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#############..........................",
    "........................############o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o############........................",
    ".......................##########ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#oo#########.......................",
    ".....................#########o#o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#########.....................",
    "...................########o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o########...................",
    "..................########o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o########..................",
    ".................########ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#######.................",
    "................######o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o######................",
    "...............######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######...............",
    "..............######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######..............",
    ".............#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######.............",
    "............######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#ooo#o#o#o#o######............",
    "...........######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o######...........",
    "..........######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#ooo#o#o#o#o######..........",
    ".........######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#ooo######.........",
    ".........#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#ooo#o#o#o#o#####.........",
    "........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#ooo#ooooooo#o#o#o#o#####........",
    ".......#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#ooo#o#o#o#o#o#o#o#####.......",
    ".......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#oo#####.......",
    "......######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######......",
    "......#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o#####......",
    "......####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#o#o####......",
    ".....#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######.....",
    ".....#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#####.....",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "....####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o####....",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#####...",
    "...#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####...",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####...",
    "..######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######..",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    "..####o#o#ooo#oooooooooooooooo#######ooooooooooooooooooooooooooooooooooooooooo#######oooooooooooo#ooo#o#o#o#o####..",
    "..#####o#ooooooooooooooooo#oo###########ooooooooooooooooooooooooooooooooooo############ooooooooooooooo#o#o#o#####..",
    ".#####o#ooo#ooooooooooo#o#o#o##############ooooooooooooooooooooooooooooo##############o#o#o#ooooooo#ooo#o#o#o#####.",
    ".#####oo#ooooooooooooooooooooooooooo########ooooooooooooooooooooooooooo########ooooooooooooooooooooooooo#ooo######.",
    ".#####o#o#ooo#ooooo#o#o#o#o#o#o#######o#######ooooooooooooooooooooooo#######o#######o#o#o#o#o#o#o#ooo#o#o#o#o#####.",
    ".####o#o#ooooooooo#ooo#oo################o#####ooooooooooooooooooooo#####o#################ooo#ooooooo#o#o#o#o####.",
    ".#####o#ooo#ooooo#o#o###########################ooooooooooooooooooo###########################o#o#o#ooo#o#o#o#####.",
    ".####ooooooooooooooo#############################ooooooooooooooooo#############################ooooooooo#ooo#o####.",
    "######o#o#ooooo#o#o###############################ooooooooooooooo###############################o#o#o#o#o#o#o######",
    "#####o#ooooooo#ooo#################################oooooooooooooo################################o#ooooo#o#o#o#####",
    "######o#ooo#o#o#o###################################ooooooooooo###################################o#o#o#o#o#o######",
    "#####ooooooooooo##################################ooooooooooooooo##################################ooooo#ooo#o#####",
    "######o#o#ooo#o###################################o#ooooooooooo#o###################################o#o#o#o#o######",
    "#####o#ooooooo#####################################ooooooooooo#oo###################################oo#o#o#o#o#####",
    "######o#ooo#o#o###################################o#o#ooooooo#o#o###################################o#o#o#o#o######",
    "#####ooooooooo#####################################ooooooooooooo#####################################ooo#ooo#o#####",
    "######ooo#o#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    "#####o#ooo#ooo#####################################ooo#ooooooo#o#####################################o#ooo#o#o#####",
    "######o#ooo#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    "#####ooooooooo#####################################oooooooooooo######################################ooooooo#o#####",
    "######o#o#o#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    "#####o#ooo#oo#######################################oo#ooooooo#########################################ooo#o#o#####",
    "######o#ooo#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    "#####oooooooo#######################################ooooooooooo#######################################oooooo#o#####",
    "######o#o#o#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    "#####o#ooo#oo#######################################oo#ooooooo#######################################o#ooo#o#o#####",
    "######o#ooo#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    ".####ooooooooo#######o###o###o###o###o#############ooooooooooooo#############o###o###o###o###o#######ooooooo#o#####",
    ".#####o#o#o#o#######################################o#ooooooo#o#######################################o#o#o#o######",
    ".######o#ooooo#####o###o###o###o###o###o###########ooooooooooo#o###########o###o###o###o###o###o#####o#o#o#o#o####.",
    ".#####o#ooo#o#o###################################o#o#oo###oo#o#o###################################o#o#o#o#o#####.",
    "..####oo#oooooo######o###o###o###o###o###o########ooooo#####ooooo########o###o###o###o###o###o######oooo#ooo######.",
    "..####o#o#ooo#o###################################o#oo#######oo#o###################################o#o#o#o#o#####.",
    "..#####o#o#ooo#o#######o###o###o###o###o###o#####o#ooo#######o#ooo#####o###o###o###o###o###o#######ooo#o#o#o#####..",
    "...#####o#o#o#o#o###############################o#o#o#########o#o#o###############################o#o#o#o#o######..",
    "...######ooooooooo#######o###o###o###o###o#####oooooo#########oooooo#####o###o###o###o###o#######ooooooo#ooo#####..",
    "....######o#o#o#o#o###########################o#o#oo###########oo#o#o###########################o#o#o#o#o#o#####...",
    "....#####o#o#ooooo#oo##########o###########o#o#ooooo###########ooo#ooo#o###########o###########ooo#o#o#o#o######...",
    ".....#####o#o#o#o#o#o#o###################o#o#o#ooo#############ooo#o#o#o###################o#o#o#o#o#o#o######....",
    "......#####o#ooo#ooooooo#o###########o#o#o#o#oooooo#############oooooo#o#o#o#############o#ooooooooo#ooo######.....",
    ".......#######o#o#o#o###o###o###o###o###o###oooooo###############oooooo#o###o###o###o###o###o#o#o#o#o#o#######.....",
    "........#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###############ooooooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#######......",
    ".........#######o#o##oo#o#o#o#o#o#o#o#o#ooooooooo#################ooooooooo#o#o#o#o#o#o#o#o#oo##o#o#o#######.......",
    "..........#####ooo######ooooooooooooooooooooooooo#################ooooooooooooooooooooooooo######oo########........",
    "...........#####o#o########oo#oooooooooooooooooooo#######oo######oooooooooooooooo#ooo#oo########o#o#######.........",
    "...........####ooo#oo########oooooooooooooooooooooo#####oooo###ooooooooooooooooooooooo#########ooo#######..........",
    "...........#####o#o#o#o#######o#ooooooooooooooooooooo##oooooooooooooooooooooooo#ooo#o#######o#o#o#o#####...........",
    "...........####o#oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooo#####...........",
    "...........#####o#o#o#o#o#o#o#ooo##ooooooooo##ooooooooooo#ooooooo#o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#####...........",
    "...........####o#o#ooo#ooo#oooooo##ooooooooo##oooooooooooooooooooo##ooooooooo##ooooooo#ooo#ooo#ooo######...........",
    "...........#####o#o#o#o#o#o#o#o#o##ooooooooo##ooooooooo##ooooooooo##ooooooooo###ooo#o#o#o#o#o#o#o#o####............",
    "...........######ooo#ooo#oooooooo##ooooooooo##ooooooooo##ooooooooo##ooooooooo##ooooooooo#ooo#ooo#o#####............",
    "............####o#o#o#o#o#o#o#o#o##ooooooooo##ooooooooo##ooooooooo##ooooooooo##oo#o#o#o#o#o#o#o#o######............",
    "............#####o#o#o#o#o#o#o#o###ooooooooo##ooooooooo##ooooooooo##ooooooooo##o#o#o#o#o#o#o#o#o######.............",
    ".............#####o#o#o#o#o#o#o#o##ooooooooo##ooooooooo##ooooooooo##ooooooooo###o#o#o#o#o#o#o#o#######.............",
    ".............########ooo#ooo#ooo###ooooooooo##ooooooooo##ooooooooo##ooooooooo##o#ooo#ooo#ooo#########..............",
    "..............#####################ooooooooo##ooooooooo##ooooooooo##ooooooooo#######################...............",
    "...............####################ooo#ooo#o##ooooooooo##ooooooooo##oo#ooo#oo######################................",
    ".................###################ooooooo###ooooooooo##ooooooooo###ooooooo#####################..................",
    "...................###########################ooooooooo##ooooooooo############################.....................",
    ".......................########################ooooooo####ooooooo##########################........................",
    "...................................##########################################......................................",
    ".............................................######################................................................",
    "..............................................#########..#########................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 16, 1, 1);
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
    const clack=pulse(t,5,10,11,14)+pulse(t,14,18,20,23);
    paint(mouth);
    paint(jaw,0,R(11*clack));
    paint(skull);
    return canvas;
  };
})();
return skull_mono;
},
function(){
const puzzlepiece_mono = (() => {
  // パズルピース　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const piece = { x: 0, y: -2, rows: [
    "...........................................############....................................................................",
    ".........................................#################.................................................................",
    ".......................................#####################...............................................................",
    ".....................................########################..............................................................",
    "....................................##########+++++++##########............................................................",
    "...................................#######++++++++++++++########...........................................................",
    "..................................######++++++++++++++++++#######..........................................................",
    ".................................######+++++++++++++++++++++######.........................................................",
    "................................######+++++++++++++++++++++++#####.........................................................",
    "................................#####+++++++ooo+++++++++++++++#####........................................................",
    "...............................#####+++++ooooooo++++++++++++++#####........................................................",
    "...............................####+++++ooooooooo++++++++++++++#####.......................................................",
    "..............................#####++++ooooooooo++++++++++++++++####.......................................................",
    "..............................####++++ooooooooo+++++++++++++++++#####......................................................",
    ".............................#####+++ooooooo++++++++++++++++++++#####......................................................",
    ".............................####+++oooooo++++++++++++++++++++++#####......................................................",
    ".............................####+++ooooo++++++++++++++++++++++++####......................................................",
    ".............................####++ooooo+++++++++++++++++++++++++####......................................................",
    "............................#####++ooooo+++++++++++++++++++++++++####......................................................",
    "............................#####+oooooo+++++++++++++++++++++++++####......................................................",
    "............................#####+ooooo++++++++++++++++++++++++++####......................................................",
    "............................#####+ooooo+++++++++++++++++++++++++#####......................................................",
    "............................#####+ooooo+++++++++++++++++++++++++#####......................................................",
    ".............................####++ooo++++++++++++++++++++++++++#####......................................................",
    ".............................####+++o+++++++++++++++++++++++++++#####......................................................",
    ".............................#####++++++++++++++++++++++++++++++#####......................................................",
    ".............................#####+++++++++++++++++++++++++++++#####.......................................................",
    "........##########################+++++++++++++++++++++++++++++########################....................................",
    "......############################++++++++++++++++++++++++++++###########################..................................",
    "....###############################+++++++++++++++++++++++++++#############################................................",
    "...################################++++++++++++++++++++++++++###############################...............................",
    "..#########++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##########..............................",
    ".######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..............................",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.............................",
    "#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.............................",
    "#####++++ooooooooooooooooooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "#####+++ooooooooooooooooooooooooooooo++++++++++++++++++++++++++ooo#ooo#ooo#ooo#ooo#o++++++#####............................",
    "####+++ooooooooooooooooooooooooooooooo++++++++++++++++++++++++ooooooooooooooooooooooo+++++#####............................",
    "####++++ooooooooooooooooooooooooooooo++++++++++++++++++++++++++o#o#o#o#o#o#o#o#o#o#o++++++#####............................",
    "####+++++ooooooooooooooooooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####+++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####+++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####+++++++++##########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####+++++################+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####............................",
    "####+++####################+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...##########...............",
    "####++#######+++++++++#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####################.............",
    "####+++##++++++++++++++++#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######################...........",
    "####++++++++++++++++++++++####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########################.........",
    "####+++++++#######++++++++++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##########++++++#########........",
    "####+++##############++++++++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######+++++++++++++#######.......",
    "#######################++++++####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++####+++++++++++++++++######......",
    ".########################+++++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++##+++++oooooooo+++++++######.....",
    ".#########################++++####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooooooooooo++++++#####.....",
    "..#######...........#######++++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooooooooooooo++++++#####....",
    "....##................######+++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooooooooooooooo++++++#####...",
    ".......................######++####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooooooooooooooooo+++++#####...",
    "........................#####+++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooooo+++++++oooooo+++++#####..",
    ".........................#####++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++++++++++oooo+++++++####..",
    "..........................####++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++++++++#####.",
    "..........................#####+###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++#####.",
    "..........................#####+####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###++####.",
    "...........................####++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+#####",
    "...........................####++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+#####",
    "...........................####++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####++####",
    "...........................####++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####++####",
    "...........................####++###++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####++####",
    "...........................####++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++####",
    "..........................#####++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++####",
    "..........................#####++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++####",
    "..........................#####+++#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++####",
    "..........................####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####++++####",
    ".........................#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++#####",
    "....##..................#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##++++++++++++++++++++######+++#####",
    "..######...............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####++++++++++++++++++#####++++####.",
    ".###########.........#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++########+++++++++++++++######+++#####.",
    ".##########################++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##########++++++++++++######++++####..",
    "##########################+++++++++++++++++o#ooo#oo++++++++++++++++++++++++++++++++++##############+++++########++++#####..",
    "####++##################++++++++++++++++ooooooooooooooo++++++++++++++++++++++++++++++##########################++++#####...",
    "####+###############oo#o++++++++++++++#ooo#ooo#ooo#ooo#o+++++++++++++++++++++++++++++#########################+++++#####...",
    "####+#####++++#oooooooooo+++++++++++ooooooo++++++++ooooooo+++++++++++++++++++++++++++########################++++######....",
    "####+#####++#o#o#o#o#o#o+++++++++++o#ooo++++++++++++++oo#oo+++++++++++++++++++++++++#######################+++++#######....",
    "####+#####+oooooooooo+++++++++++++oooo++++++++++++++++++oooo++++++++++++++++++++++++o####################++++#########.....",
    "####+#####++oo#o+++++++++++++++++o#oo+++++++++++++++++++++#oo+++++++++++++++++++++++o###############################.......",
    "####+#####+++++++++++++++++++++++ooo++++++++########+++++++ooo++++++++++++++++++++++o##############################........",
    "####+#####++++++++++++++++++++++#oo++++++##############+++++#oo+++++++++++++++++++++#############################..........",
    "####+#####+++++++++++++++++++++oooo++++##################+++oooo++++++++++++++++++++o##########..##############............",
    "####+#####+++++++++++++++++++++ooo++++####################+++o#o++++++++++++++++++++o##########........####................",
    "####+#####+++++++++++++++++++++ooo+++######################+++ooo+++++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++oo#+++######...........#######++oo#+++++++++++++++++++###########............................",
    "####+#####++++++++++++++++++++ooo++#####...............######++ooo++++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++#oo+######................#####++ooo++++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++ooo+#####..................#####+ooo++++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++oo#+####....................####+o#oo+++++++++++++++++###########............................",
    "####+#####++++++++++++++++++++ooo#####....................####++ooo+++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++#oo#####....................#####+oo#+++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++ooo#####....................#####+ooo+++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++oo#####.....................#####+#oo+++++++++++++++++###########............................",
    "####+#####++++++++++++++++++++ooo####.....................#####++o++++++++++++++++++o##########............................",
    "####+#####++++++++++++++++++++#oo####.....................#####+++++++++++++++++++++o##########............................",
    "####+#####+++++++++++++++++++++o+#####....................#####+++++++++++++++++++++o##########............................",
    "####+#####+++++++++++++++++++++++#####....................####+++++++++++++++++++++o+##########............................",
    "####+#####+++++++++++++++++++++++#####....................####++++++++++++++++++++o++##########............................",
    "##########++++++++++++++++++++++++####...................#####+ooo#ooo#ooo#ooo#ooo++###########............................",
    "################################++####...................#####+##########################+#####............................",
    "#####+###########################+#####..................####+###########################+#####............................",
    ".####++################################.................################################++####.............................",
    ".#####++#########################++####.................####++#########################++#####.............................",
    "..#####+++######################+++#####...............#####+++######################+++#####..............................",
    "..######################################...............######################################..............................",
    "...####################################.................####################################...............................",
    "....###################################.................###################################................................",
    "......################################...................################################..................................",
    "........############################.......................############################...................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 28, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const lift=max(0,1-((t-16)/13)**2);
    const twist=sin((t-4)*PI/14)*lift;
    const angle=twist*.15;
    const k=Math.tan(angle/2),s=sin(angle);
    const weave=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    paint(piece,0,0,(x,y,c)=>{
      const i=x-R((y-58)*k),v=y+R((i-56)*s);
      const u=i-R((v-58)*k);
      if(c==='+'){
        const h=x+y;
        const density=y<=39?6:h<87?7:h<113?8:h<126?6:9;
        c=weave[v&3][u&3]<density?'#':'o';
      }
      dot(u,v-R(lift*9),c);
    });
    return canvas;
  };
})();
return puzzlepiece_mono;
},
function(){
const foldedmap_mono = (() => {
  // 地図　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const middle = { x: 38, y: 5, rows: [
    "...##........................................",
    "..#####......................................",
    ".#########...................................",
    "############.................................",
    "####o#########...............................",
    "###o#o#o#########............................",
    "###oo#ooo#o########..........................",
    "###o#o#o#o#o##########.......................",
    "####o#o###o#o#o#########.....................",
    "###o#######o#o#o#o########...................",
    "###oo#o#o###o#ooo#oo#########................",
    "###o#o###o#o###o#o#o#o#########..............",
    "####o#o#o#o#o###o#o#o#o#o########............",
    "###o#####o#o#o###o#o#o#o#o##########.........",
    "###oo#o#o#ooo#oo###oo#ooo#ooo#########.......",
    "###o#o###o#o#o#o#o###o#o#o#o#o#o#########....",
    "####o#o#o#o#o#o#o#o###o#o#o#o#o#o#########...",
    "###o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#######..",
    "###oo#ooooooooooooooo#####ooo#ooo#ooo#o#####.",
    "###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####",
    "####o#o#o#o#ooo#ooo#ooo#oo##o#o#o#o#o#o#o####",
    "###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#o#o#ooooooooooooooooooooooo#ooo#o#o####",
    "###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#o#o#ooo#ooooooooooooooooooooooooo#o####",
    "###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#o#o#ooo#ooooooooooooooooooooooooo#o####",
    "###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo######oo#ooo#ooo#ooo#ooo#ooooooooo#o####",
    "###o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o#o#####o#o#o#o#o#o#o#o#ooo#ooo#o####",
    "###o#############o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooo#o#o#o####oo#ooo#ooo#ooo#ooooo#o####",
    "###o#o#o#o#############o#o#o#o#o#o#o#o#######",
    "####o#ooooooo#o#o#o#####o#o#o#o#o#o#ooo######",
    "###o#####o#o#o#############o#o#o#o#o#o#oo####",
    "###oo#o#ooooooooo#o#o#o#####o#ooo#oooo##o####",
    "###o#o#######o#o#o###########o#o#o#o#o##o####",
    "####o#o#o#o#o#ooooooo#o#o#o###o#o#o#o#o#o####",
    "###o#############o#o#o#########o#o#o#oooo####",
    "###oo#o#o#o#o#o#o#ooooooo#o#o###o#o#ooo#o####",
    "###o#o###############o#o#########o#oooo#o####",
    "######o#o#o#o#o#o#o#o#ooooo#o#o####oooo#o####",
    "###o#####################o########ooooooo####",
    "###oo#######o#o#o#o#o#o#ooooo#o##oooooo#o####",
    "###o#o#####################o####ooooooo#o####",
    "####o#o#o#o#####o#o#o#o#o#oooo#oooooooo######",
    "###o#####o#o###############o#o#ooooooooo#####",
    "###oo#o#o#ooo#o#####o#o#o#o#o#oooooooo##o####",
    "###o#o###o#o#o#o#############ooooooooo#######",
    "####o#o#o#o#o#o#o#o###o#o#o##oooooooo########",
    "###o#####o#o#o#o#o#o########oooooooo###o#####",
    "###oo#o#o#ooo#ooo#ooo###o##ooooooooo##o######",
    "###o#o###o#o#o#o#o#o#o####ooooooooo##########",
    "####o#o#o#o#o#o#o#o#o####ooooooooo#oo#o#o####",
    "###o#####o#o#o#o#o#o#o###oooooooo##o#o#o#####",
    "###oo#o#o#ooo#ooo#ooo#o#oooooooo##o#ooo#o####",
    "###o#o###o#o#o#o#o#o#o#ooooooooo#####o#######",
    "####o#o#o#o#o#########ooooooooo#o#o#o#o#o####",
    "###o#########ooooooooooooooooo#########o#####",
    "###oo#ooooooooooooooooooooooo###o#o#o#o#o####",
    "###ooooooooooooooooooooooooo#################",
    "####o#oooooooooooooooooooooo######o#o#o#o####",
    "###oo#ooooooooooooooooooooo##o#########o#####",
    "###oo#oooooooooooooooooooo#oo#oo######o#o####",
    "###ooooooooooooooooooooo###o#o#o#o###########",
    "####o#oooooooo##########o#o#o#o#o#o#o########",
    "###o###########o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###oo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o####",
    "###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o###o####",
    "###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "###oo#ooooooooooooooooooo#ooo#ooo#ooo###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooooooooooooooooooooooooooo#ooooo#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooooooooooooooooooooooooooooooooo#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooo#ooo#ooo##oooooooooooooooooooo#o####",
    "###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#######",
    ".#####o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o####",
    "..#######o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####",
    "...########oo#ooo#ooo#oo###oooooooooooo#o####",
    "....#########o#o#o#o#o#o#o###o#o#o#o#o#######",
    ".......#########o#o#o#o#o#o###o#ooo#ooo#o####",
    ".........##########o#o#o#o#o###o#o#o#o#o#####",
    "............########o#ooo#ooo#####ooo#o#o####",
    "..............#########o#o#o#o#o###o#########",
    "................##########o#o#o#o###o###o####",
    "...................########o#o#o#o#####o#####",
    ".....................#########ooo#oo##o#o####",
    ".......................##########o#o#o#######",
    "..........................########o#o#o#o####",
    "............................#########o#o#####",
    "...............................########oo####",
    ".................................############",
    "...................................#########.",
    "......................................#####..",
    "........................................##..."
  ] };

  const left = { x: 1, y: 5, rows: [
    ".......................................##...",
    ".....................................#####..",
    "...................................########.",
    "................................############",
    "..............................########oo####",
    "............................########oooo####",
    ".........................#########oooooo####",
    ".......................########ooooooooo####",
    ".....................########ooooooooooo####",
    "..................#########ooooooooooooo####",
    "................########oooooooooooooooo####",
    "..............########ooooooooooooo##ooo####",
    "...........#########ooooooooooooo#####oo####",
    ".........########oooooooooooooo###o###oo####",
    ".......########oooooooooooooo###oooo##oo####",
    "....#########ooooooooooooo####o#o#o###oo####",
    "...#######ooooooooooooooo###oooooooo##oo####",
    "..######oooooooooooooo####ooo#ooo#ooo#oo####",
    ".#####oooooooooooooo###ooooooooooooooooo####",
    "###ooooooooooooooo###oo#ooo#ooo#ooo#ooo#####",
    "###ooooooooooooo###ooooooooooooooooooooo####",
    "###ooooooooooo##o#ooo#ooo#ooo#ooo#ooo#oo####",
    "###ooooooooo##oooooooooooooooooooooooooo####",
    "###oooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###ooooo#ooooooooooooooooooooooooooooooo####",
    "###oooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "###oooo#oooooooooooooooooooooooooooooooo####",
    "###oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo####",
    "###oooo#ooooooooooooooooooooooooooooo#oo####",
    "###oooo#o#ooo#ooo#ooo#ooo#ooo#ooo#oo##oo####",
    "###oooo#oooooooooooooooooooooooooooo##oo####",
    "###oooo#o###ooo#ooo#ooo#ooo#ooo#ooo###oo####",
    "###oooo#oooo#####ooooooooooooooooooo##oo####",
    "###oooo#ooooooooo#####ooo#ooo#ooo#o###o#####",
    "###oooo#oooooooooooooo###oooooooooo###o#####",
    "###oooo#ooooooooooooooooo###o#o#o#####o#####",
    "###oooo#ooooooooooooooooooo#ooo####o#ooo####",
    "###oooo#ooooooooooooooooooo#o#######o#o#####",
    "###oooo#oooooooooooooooooooo###o#o#o#ooo####",
    "###oooo#o##ooooooooooooooooo##o###o#o#o#####",
    "###oooo#ooo#####oooooooooooo#o#o#ooooooo####",
    "###oooo#o#ooo#oo#####oooooooo###o#o#o#o#####",
    "###oooo#ooooooooooooo#ooooooo##ooooooooo####",
    "###oooo#ooo#o#o#o#o#o#ooooooo#o#o#o###o#####",
    "###oooo#ooooooooooooo#ooooooo#oooo#o#ooo####",
    "###oooo#o#o#o#o#o#o#o#ooooooo#o#o###o#o#####",
    "###oooo#oooooooooooo###ooooooo#o#o#o#ooo####",
    "###oooo#o#o#o#o#o#o####ooooooo####o###o#####",
    "###oooo#oooooooooo###o#ooooooo#o#o#o#ooo####",
    "###oooo#o#o#o#o#o###o##ooooooo##o###o#o#####",
    "###oooo#oooooooo###o#o#ooooooo#o#o#o##o#####",
    "###oooo#o#o#o#o###o###o#ooooooo###o###oo####",
    "###oooo#oooooo###o#o#oo#ooooooo##o####oo####",
    "###oooo#o#o#o###o###o#o#ooooooo#o#####oo####",
    "###oooo#ooooo##o#o#oooo#ooooooo####o##oo####",
    "###oooo#o#o###o###o#o#o#ooooooo###o###oo####",
    "###oooo#ooo####o#ooooo#o#ooooooo#ooo##oo####",
    "###oooo#o#######o#o#o####ooooooo##o###oo####",
    "###oooo#o####o#o#ooo#o#o#ooo##oo#ooo##oo####",
    "###oooo#o#####o#o#o###o##o##oo####o###oo####",
    "###oooo#o##o#o#ooo#o#o##o#oooooo#ooo##oo####",
    "###oooo#o###o#o#o###o###o#ooooooo#####oo####",
    "###oooo#oo#o#ooooo#o#o###oooooooooo###oo####",
    "###oooo#o#o###o###o###o#o#ooooooooooo#oo####",
    "###oooo#oo#ooooo#o#o#o#oo#ooooooooooooo#####",
    "###oooo#o###o###o###o##ooo#ooooooooooooo####",
    "###oooo#oooooo#o#o#o#o#oooo##ooooooooooo####",
    "###oooo#o#o#o#o###o###ooooooo##ooooooooo####",
    "###oooo#oooo#o#o#o#o##ooooooo#o#oooooooo####",
    "###oooo#o#o#o###o#####ooooooo#o###oooooo####",
    "###oooo#oo#o#o#o#o###ooooooo#ooooo##oooo####",
    "###oooo#o#o###o######ooooooo##o#o#o##ooo####",
    "###oooo#oo#o#o#o###o#ooooooo#ooooooo##oo####",
    "###oooo#o###o#####o##ooooooo##o#o#o###o#####",
    "###oooo#oo#o#o####o#ooooooo#oooooooo##oo####",
    "###oooo#o#o#######o#ooooooo#o#o#o#o###oo####",
    "###oooo#oo#o####ooo#ooooooo#oooooooo##oo####",
    "###oooo#o#######o##ooooooo##o#o#o#o###oo####",
    "###oooo#oo####oooo#ooooooo#ooooooooo##oo####",
    "###oooo#o#####o#o##ooooooo##o#o#o#o###oo####",
    "###oooo#o###ooooo#ooooooo#oooooooooo##oo####",
    "###oooo#o#o#o#o#o#ooooooo#o#o#o#o#o###oo####",
    "###oooo#oooooooo#oooooooo#oooooooooooooo####",
    "###oooo#o#o#o#o##ooooooo##o#o#o#o#o#ooo#####",
    "###oooo#oooooooo#ooooooo#ooooooooooooooo####",
    "###oooo#o#o#o#o#oooooooo##o#o#ooo#ooo#oo####",
    "###oooo#ooooooo#ooooooo#ooooooooooo##ooo####",
    "###oooo#o#o#o#o#ooooooo#o#o#ooo#####oooo####",
    "###oooo#oooooo#oooooooo#oooooo###ooooooo####",
    "###oooo#o#o#o##ooooooo#oo#oo###ooooooooo####",
    "###oooo#oooooo#ooooooo#ooo###ooooooooooo####",
    "###oooo#o#o#o#ooooooo#o####ooooooooooooo####",
    "###oooo#ooooo#ooooooo####ooooooooooooo#####.",
    "###oooo#o#o#o##oooo####ooooooooooooo######..",
    "###oooo#oooooo#oo###oooooooooooooo#######...",
    "###oooo#o#o#ooo####oooooooooooo#########....",
    "###oooo#ooooo###ooooooooooooo########.......",
    "###oooo#o#o###ooooooooooooo########.........",
    "###oooo#####oooooooooooo#########...........",
    "###ooooo##oooooooooooo########..............",
    "###ooooooooooooooooo########................",
    "###oooooooooooooo#########..................",
    "###oooooooooooo########.....................",
    "###oooooooooo########.......................",
    "###ooooooo#########.........................",
    "###ooooo########............................",
    "###ooo########..............................",
    "############................................",
    ".########...................................",
    "..#####.....................................",
    "...##......................................."
  ] };

  const right = { x: 76, y: 5, rows: [
    ".......................................##...",
    ".....................................#####..",
    "...................................########.",
    "................................############",
    "..............................########oo####",
    "............................########oooo####",
    ".........................#########oooooo####",
    ".......................########ooooooo#o####",
    ".....................########ooooooooooo####",
    "..................#########ooooooooooo#o####",
    "................########oooooooooooooooo####",
    "..............########ooooooooooooo##o#o####",
    "...........#########ooooooooooooo#####oo####",
    ".........########oooooooooooooo####o###o####",
    ".......########oooooooooooooo###oooo##oo####",
    "....#########ooooooooooooo#####o#o#o###o####",
    "...#######ooooooooooooooo###oooooooo##oo####",
    "..######oooooooooooooo#####o#o#o#o#o###o####",
    ".#####oooooooooooooo####oooooooooooo##oo####",
    "###ooooooooooooooo###o#o#o#o#o#o#o#o###o####",
    "###ooooooooooooo####oooooooooooooooo##oo####",
    "###ooooooooooo##o##o###ooo#ooo#ooo#o###o####",
    "###ooooooooo##oo#ooooo#ooooooooooooo##oo####",
    "###oooooo####ooo#ooooo#o#ooo#ooo#ooo###o####",
    "###ooooo#oooooo#ooooooo#oooooooooooo##oo####",
    "###ooooooo#ooo##ooooooo#oo#ooo#ooo#o###o####",
    "###oooooooooooo#ooooooo#oooooooooooo##oo####",
    "###o#ooo#ooo#o##ooooooo##ooo#ooo#ooo###o####",
    "###oooooooooo#o#ooooooo#oooooooooooo##oo####",
    "###ooo#ooo#o#oo#ooooooo#oo#ooo#ooo#o###o####",
    "###oooooooo#ooo#ooooooo#oooooooooooo##oo####",
    "###o#ooo#o#ooooo#ooooooo#ooo#ooo#ooo###o####",
    "###oooooo#oooooo#ooooooo#ooooooooooo##oo####",
    "###ooo#o#ooooooo#ooooooo#o#ooo#ooo#o###o####",
    "###oooo#oooooooo#ooooooo#ooooooooooo##oo####",
    "###o#o#ooooooooo#ooooooo#ooo#ooo#ooo###o####",
    "###ooo#ooooooooo#ooooooo#ooooooooooo##oo####",
    "###oooooooooooo##ooooooo#o#o#o#o#o#o###o####",
    "###o#ooooooooo#o#ooooooo#ooooooooooo##oo####",
    "###oooooooooo##o#ooooooo#o#o#o#o#o#o###o####",
    "###ooooooooo#ooo#ooooooo#ooooooooooo##oo####",
    "###oooooooo##o#o#ooooooo#o#o#o#o#o#o###o####",
    "###ooooooo#ooooo#ooooooo#ooooooooooo##oo####",
    "###oooooo##o#o#o#ooooooo#o#o#o#o#o#o###o####",
    "###ooooo#oooooooo#ooooooo#oooooooooo##oo####",
    "###ooooo#o#o#o#o##ooooooo##o#o#o#o#o###o####",
    "###oooo#ooooooooo#ooooooo#oooooooooo##oo####",
    "###ooo###o#o#o#o##ooooooo##o#o#o#o#o###o####",
    "###oooo#ooooooooo#ooooooo#oooooooooo##oo####",
    "###o#oo##o#o#o#o##ooooooo##o#o#o#o#####o####",
    "###o#oo#ooooooooo#ooooooo#oooooo######oo####",
    "###oooo##o#o#o#o##ooooooo##o#######o###o####",
    "###oooo#ooooooooo#ooooooo#o#####o#o###oo####",
    "###oooo##o#o#o#o##ooooooo####o###o#####o####",
    "###oooo#ooooooooo#ooooooo###o#o#o#oo##oo####",
    "###oooo##o#o#o#o##ooooooo##o###o#o#o###o####",
    "###oooo#ooooooooo#ooooooo#o#o#oooooo##oo####",
    "###o#oo##o#o#o#####ooooooo###o#o#o#####o####",
    "###o#o###ooo#######ooooooo#oooooo#o###oo####",
    "###o#o#########o###ooooooo#o#o#o###o###o####",
    "###oooo#o###o#o#o##ooooooo#oo#o#o#o###oo####",
    "###o#o###o###o###o#ooooooo###o###o#####o####",
    "###oooo#o#o#o#oooo#ooooooo##o#o#o#o###oo####",
    "###o#o#o###o#o#o#o#ooooooo#o###o###o###o####",
    "###ooooooooooooooo#ooooooo##o#o#o#o###oo####",
    "###o#o#o#o#o#o#o#o#ooooooo###o#########o####",
    "###oooo#ooooo#o#o##ooooooo##o#o#######oo####",
    "###o#o#o###o###o###ooooooo#o#####o#####o####",
    "###oooo#o#o#o#o#o##ooooooo#####o###o##oo####",
    "###o#o###o###o###o#ooooooo###o##oooo###o####",
    "###oooo#o#o#o#o#o#o#ooooooo###oooooo##oo####",
    "###o#o#o###o###o####oooooooooooooooo###o####",
    "###o#oo#o#o#o#o#####oooooooooooooooo##oo####",
    "###o#o###o##########oooooooooooooooo###o####",
    "###ooo##########ooo#oooooooooooooooo##oo####",
    "###o#ooo#####ooo#oo#ooooooooooooooo####o####",
    "###oooooooooooooooo#ooooooooooooo##o##oo####",
    "###ooo#ooo#ooo#ooo#o#ooooooooo###o#o###o####",
    "###ooooooooooooooooo#ooooooo##oooooo##oo####",
    "###o#ooo#ooo#ooo#ooo###oo####ooo#ooo###o####",
    "###oooooooooooooooooooo##ooooooooooo##oo####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o####",
    "###ooooooooooooooooooooooooooooooooo##oo####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o####",
    "###ooooooooooooooooooooooooooooooooo##oo####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o####",
    "###oooooooooooooooooooooooooooooooo##ooo####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oo#o####",
    "###ooooooooooooooooooooooooooo###ooooooo####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooo#o####",
    "###ooooooooooooooooooooooo###ooooooooooo####",
    "###o#ooo#ooo#ooo#ooo#ooo###ooooooooooooo####",
    "###oooooooooooooooooo####ooooooooooooo#####.",
    "###ooo#ooo#ooo#ooo#####ooooooooooooo######..",
    "###oooooooooooooo###oooooooooooooo#######...",
    "###o#ooo#ooo#o#####oooooooooooo#########....",
    "###oooooooooo###ooooooooooooo########.......",
    "###ooo#ooo####ooooooooooooo########.........",
    "###oooo#####oooooooooooo#########...........",
    "###o#ooo##oooooooooooo########..............",
    "###ooooooooooooooooo########................",
    "###oooooooooooooo#########..................",
    "###oooooooooooo########.....................",
    "###oooooooooo########.......................",
    "###ooooooo#########.........................",
    "###ooooo########............................",
    "###ooo########..............................",
    "############................................",
    ".########...................................",
    "..#####.....................................",
    "...##......................................."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const unfold=(1-cos(t*PI/28))/2;
    const scale=.95+.13*unfold;
    paint(middle);
    stretch(left,41,60,scale,1);
    stretch(right,79,60,scale,1);
    return canvas;
  };
})();
return foldedmap_mono;
},
function(){
const flag_mono = (() => {
  // 旗　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const pole = { x: 1, y: -1, rows: [
    "..............#..............",
    "..........#########..........",
    "........#############........",
    "......########o########......",
    ".....#####oooooo#o######.....",
    "....####o#ooooo#o#o#o####....",
    "...###oooooooooooo#o#o####...",
    "...###ooooooooooo#o#o#o###...",
    "..###ooooooooooooooo#o#o###..",
    "..####ooooooooo#o#o#o#o####..",
    ".###oooooooooooooooooo#o####.",
    ".###o#ooooooo#ooo#ooo#o#o###.",
    ".###oooooooooooooooooo#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o###.",
    "###o#ooooooooooooooo#o#o#o###",
    ".###o#ooo#ooo#ooo#o#o#o#o###.",
    ".####ooooooooooooo#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#ooooooo#o#o#ooo####.",
    "..####o#o#o#o#o#o#o#ooo####..",
    "..###o#o#o#o#o#o#o#ooo#o###..",
    "...###o#o#o#o#o#o#ooo#o###...",
    "...####o#o#o#o#o#ooo#o####...",
    "....####o#o#o#o#o#o#o####....",
    ".....######o#o#o#o######.....",
    "......########o########......",
    "......###o#########o###......",
    "......####oooo##o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......###o#ooo#o###o###......",
    "......####ooooo#o#o####......",
    "......#################......",
    "......#################......",
    ".....####o#o#o#o#o#o####.....",
    ".....#####o###o###o#####.....",
    "....###ooo#o#o#o#o#o#o###....",
    "....###oo#o#o#o#o#o#o####....",
    "....###ooo#o#o#o#o#o#o###....",
    "....####ooo###o###o######....",
    "....###ooooo#o#o#o#o#o###....",
    "....####o#ooo#o#o#o#o####....",
    ".....####ooooo#o#o#o####.....",
    ".....#####o#ooo###o#####.....",
    "......######oo#########......",
    ".......###############.......",
    ".........###########.........",
    "...........#######...........",
    "..............#.............."
  ] };

  const flag = { x: 17, y: 23, rows: [
    "...###############################################################################################...",
    "..#################################################################################################..",
    ".###################################################################################################.",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    "###o#o#o++oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo++###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "####o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "###o#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+###",
    "######o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###",
    "###++++++########################################################################################+###",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    ".###################################################################################################.",
    "..#################################################################################################..",
    "...###############################################################################################..."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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

  const { round:R, sin, cos, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%36;
    paint(pole);
    const phase=t*PI/18;
    const weave=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    paint(flag,0,0,(x,y,c)=>{
      const u=max(0,x-23);
      const angle=u*.069-phase;
      const dy=R((1-Math.exp(-u/26))*7.3*sin(angle));
      if(c==='+'){
        const light=cos(angle+(y-6)*.0118);
        const tone=(light>.73?5:light<-.52?12:8)+(y<33?-2:y>80?2:0);
        c=weave[(y+dy)&3][x&3]<tone?'#':'o';
      }
      dot(x,y+dy,c);
    });
    return canvas;
  };
})();
return flag_mono;
},
function(){
const pawprint_mono = (() => {
  // 肉球　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const pad = { x: 14, y: 46, rows: [
    "..........................................#########..........................................",
    ".......................................###############.......................................",
    ".....................................###################.....................................",
    "...................................#######################...................................",
    ".................................###########################.................................",
    "................................########+++++++++++++########................................",
    "...............................#######+++++++++++++++++#######...............................",
    "..............................#######+++++++++++++++++++#######..............................",
    "..............................#####+++++++++++++++++++++++#####..............................",
    ".............................#####+++++++++++++++++++++++++#####.............................",
    "............................#####+++++++++++++++++++++++++++#####............................",
    "...........................#####++++++++++++ooooo++++++++++++#####...........................",
    "...........................#####++++++++++oooooooo+++++++++++#####...........................",
    "..........................#####++++++++++oooooooooo+++++++++++#####..........................",
    ".........................#####++++++++++oooooooooo+++++++++++++#####.........................",
    ".........................#####+++++++++oooooooooo++++++++++++++#####.........................",
    "........................#####+++++++++oooooo++++++++++++++++++++#####........................",
    ".......................#####+++++++++oooooo++++++++++++++++++++++#####.......................",
    ".......................#####++++++++oooooo+++++++++++++++++++++++#####.......................",
    "......................#####+++++++++ooooo+++++++++++++++++++++++++#####......................",
    ".....................#####+++++++++oooooo++++++++++++++++++++++++++#####.....................",
    "....................######+++++++++ooooo+++++++++++++++++++++++++++######....................",
    "....................#####+++++++++++ooo+++++++++++++++++++++++++++++#####....................",
    "...................#####+++++++++++++o+++++++++++++++++++++++++++++++#####...................",
    "..................#####+++++++++++++++++++++++++++++++++++++++++++++++#####..................",
    ".................######+++++++++++++++++++++++++++++++++++++++++++++++######.................",
    "................######+++++++++++++++++++++++++++++++++++++++++++++++++######................",
    "..............#######+++++++++++++++++++++++++++++++++++++++++++++++++++#######..............",
    ".............#######+++++++++++++++++++++++++++++++++++++++++++++++++++++#######.............",
    "............#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++#######............",
    "..........#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######..........",
    ".........#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.........",
    "........######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######........",
    ".......######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......",
    "......######+++++++++++++++++o+++++++++++++++++++++++++++++++++++++++++++++++++++######......",
    ".....######+++++++++++++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++######.....",
    "....######+++++++++++++++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    "....#####++++++++++++ooo++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    "...#####+++++++++++oooooo++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++####....",
    "...####+++++++++++oooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "..#####++++++++++oooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####...",
    "..####++++++++++oooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    ".#####+++++++++ooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####..",
    ".####+++++++++oooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    "#####++++++++oooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    "#####++++++++ooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    "#####+++++++oooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    "####++++++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    "####++++++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####",
    "####+++++++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####",
    "####++++++++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    "#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++++####.",
    "#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+++#####.",
    "#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++++#####.",
    ".####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++++####..",
    ".#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o++++#####..",
    "..####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+++++####...",
    "..#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#++++#####...",
    "...####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+++++####....",
    "...#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+++++#####....",
    "....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+++++#####.....",
    "....######++++++++++++++++++++++++++++++++++++++++++++++++#o++++++++++++++#o++++++#####......",
    ".....######++++++++++++++++++++++++++++++++++++++++++++++++oooo+++++++++ooo++++++######......",
    "......######++++++++++++++++++++++++++++#############++++++++++o#ooo#ooo+++++++#######.......",
    ".......#######+++++++++++++++++++++++###################++++++++++++++++++++++#######........",
    "........########++++++++++++++++++########################++++++++++++++++++########.........",
    ".........#########++++++++++++++#############################++++++++++++#########...........",
    "..........#############++++###############........###############################............",
    "............###########################...............#########################..............",
    "..............######################.....................####################................",
    "................##################.........................################..................",
    "....................##########.................................########......................"
  ] };

  const first = { x: 3, y: 31, rows: [
    "...........#####...................",
    "........############...............",
    ".......##############..............",
    "......######o#o########............",
    ".....####oooooooooo#####...........",
    "....####o#o#o#o#o#o######..........",
    "...####ooooooooooooooo####.........",
    "..####o#o#o#o#o#o#o#o#o####........",
    "..###ooooooooooooooooooo####.......",
    ".#####o#o#o#ooooo#o#o#o#o####......",
    ".###oooooooooooooooooooooo####.....",
    ".###o#o#o#ooooooo#o#o#o#o#o###.....",
    ".###oooooooooooooooooooo#oo####....",
    "####o#o#ooooooo#o#o#o#o#o#o#####...",
    "###ooooooooooooooooooooooo#oo###...",
    "####o#o#ooooooo#o#o#o#o#o#o#o####..",
    "###ooooooooooooooooooooo#ooo#o###..",
    "####o#o#ooooo#o#o#o#o#o#o#o#o####..",
    "###ooooooooooooooooooooooo#ooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oooooooooooooooooooo#ooo#oo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###oooooooooooooooooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####ooooooooooooooo#ooo#ooo#o#o###",
    "..####o#o#o#o#o#o#o#o#o#o#o#o######",
    "..###o#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...###oo#ooo#ooo#ooo#ooo#o#o#o#o###",
    "...#####o#o#o#o#o#o#o#o#o###o######",
    "....####oo#ooo#ooo#ooo#o#o#o#o####.",
    ".....###o#o#o#o#o#o#o#o#o#o#######.",
    ".....####ooo#ooo#ooo#o#ooo#o#o####.",
    "......######o###o###o###o#########.",
    ".......####o#o#o#o#o#ooo#o#o#o###..",
    "........####o#o#o#o#o############..",
    ".........####o#o#o#ooo#o#o#o####...",
    "..........#####################....",
    "...........######o#o#o#o#o####.....",
    "............#################......",
    "..............##############.......",
    "...............############........",
    "...................#####..........."
  ] };

  const second = { x: 25, y: 3, rows: [
    "...........###########.............",
    ".........###############...........",
    "........#################..........",
    ".......#####o#o#o#o#o#####.........",
    "......####oooooooooooo#####........",
    ".....#####o#o#o#o#o#o#o#####.......",
    "....####oooooooooooooooo#####......",
    "....####o#o#o#o#o#o#o#o#o#####.....",
    "...####ooooooooooooooooooo#####....",
    "..####o#o#o#ooooo#o#o#o#o#o####....",
    "..###ooooooooooooooooooo#ooo####...",
    "..####o#o#ooooooo#o#o#o#o#o#o###...",
    ".####ooooooooooooooooooooo#oo####..",
    ".###o#o#ooooooo#o#o#o#o#o#o#o####..",
    ".###oooooooooooooooooooooooo#o###..",
    ".###o#o#ooooooo#o#o#o#o#o#o#o#####.",
    ".###oooooooooooooooooooooo#ooo####.",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o###.",
    "###ooooooooooooooooooooo#ooo#oo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###ooooooooooooooooooooooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####oooooooooooooooooooo#ooo#o#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###oooooooooooooooooo#ooo#ooo#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o###o####",
    ".####ooo#ooooooo#ooo#ooo#ooo#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..###o#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "..####o#o#o#o#o#o#o#o#o###o#######.",
    "..####oo#ooo#ooo#ooo#ooo#o#o#o####.",
    "...###o#o#o#o#o#o#o#o#o#o#o######..",
    "...####ooo#ooo#ooo#o#o#ooo#o#o###..",
    "....######o#o#o###o###o##########..",
    "....#####o#o#o#o#o#o#ooo#o#o####...",
    ".....#####o#o#o#o#o#o##########....",
    "......#####o#o#o#o#ooo#o#o#####....",
    ".......#######################.....",
    "........#####o#o#o#o#o#o#####......",
    ".........###################.......",
    "..........#################........",
    "...........###############.........",
    ".............###########..........."
  ] };

  const third = { x: 61, y: 3, rows: [
    ".............###########...........",
    "...........###############.........",
    "..........#################........",
    ".........#####o#o#o#o#o#####.......",
    "........####oooooooooo#oo####......",
    ".......#####o#o#o#o#o#o#o#####.....",
    "......####oooooooooooooo#oo####....",
    ".....#####o#o#o#o#o#o#o#o#o####....",
    "....####oooooooooooooooooo#o####...",
    "....####o#o#ooooo#o#o#o#o#o#o####..",
    "...####ooooooooooooooooo#ooo#o###..",
    "...###o#o#ooooooo#o#o#o#o#o#o####..",
    "..####oooooooooooooooooooo#ooo####.",
    "..####o#ooooooo#o#o#o#o#o#o#o#o###.",
    "..###ooooooooooooooooooooooo#oo###.",
    ".#####o#ooooooo#o#o#o#o#o#o#o#o###.",
    ".###oooooooooooooooooooooo#ooo####.",
    ".###o#o#ooooo#o#o#o#o#o#o#o#o#o####",
    ".###oooooooooooooooooooo#ooo#ooo###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####oooooooooooooooooooooo#ooo#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooo#ooo#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###ooooooooooooooooooo#ooo#ooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o###o###.",
    ".####ooo#ooooooo#ooo#ooo#ooo#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#o#o###..",
    ".###o#o#o#o#o#o#o#o#o#o###o######..",
    ".####ooo#ooo#ooo#ooo#ooo#o#o#####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#####...",
    "..###o#ooo#ooo#ooo#o#o#ooo#o####...",
    "..####o###o#o#o###o###o########....",
    "...####o#o#o#o#o#o#o#ooo#o#####....",
    "....####o#o#o#o#o#o#o#########.....",
    "....#####o#o#o#o#o#ooo#o#####......",
    ".....#######################.......",
    "......#####o#o#o#o#o#o#####........",
    ".......###################.........",
    "........#################..........",
    ".........###############...........",
    "...........###########............."
  ] };

  const last = { x: 83, y: 31, rows: [
    "...................#####...........",
    "...............############........",
    "..............##############.......",
    "............########o#o######......",
    "...........#####oooo#ooo#o####.....",
    "..........######o#o#o#o#o#o####....",
    ".........####ooooooooo#ooo#o####...",
    "........####o#o#o#o#o#o#o#o#o####..",
    ".......####ooooooooooooo#ooo#o###..",
    "......####o#ooooo#o#o#o#o#o#o#####.",
    ".....####ooooooooooooooooo#ooo####.",
    ".....###o#ooooooo#o#o#o#o#o#o#o###.",
    "....####oooooooooooooooo#ooo#oo###.",
    "...#####ooooooo#o#o#o#o#o#o#o#o####",
    "...###oooooooooooooooooooo#ooo#o###",
    "..####o#ooooooo#o#o#o#o#o#o#o#o####",
    "..###ooooooooooooooooooo#ooo#ooo###",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o####",
    ".####ooooooooooooooooooooo#ooo#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###oooooooooooooooooooo#ooo#oo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###oooooooooooooooooo#ooo#ooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###o#ooooooooooooooo#ooo#ooo#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###ooo#ooo#ooo#ooo#ooo#ooo#o#o###..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###o#ooo#ooo#ooo#ooo#ooo#o#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#######...",
    ".###oo#ooo#ooo#ooo#ooo#o#o#####....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".####ooo#ooo#ooo#ooo#o#ooo####.....",
    ".#######o###o###o###o###o####......",
    "..###o#o#o#o#o#o#o#o#ooo####.......",
    "..####o#o#o#o#o#o#o#o######........",
    "...####o#o#o#o#o#o#ooo####.........",
    "....########o############..........",
    ".....####o#o#o#o#o######...........",
    "......#################............",
    ".......##############..............",
    "........############...............",
    "...........#####..................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 24, 1, 1);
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

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const press=pulse(t,2,9,11,18);
    const sx=1-press*.14,sy=1-press*.16;
    const pattern=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    for(let y=45;y<=120;y++){
      const v=R(87+(y-87)/sy),row=pad.rows[v-pad.y];
      if(!row)continue;
      for(let x=11;x<=109;x++){
        const u=R(60+(x-60)/sx);
        let c=row[u-pad.x];
        if(!c||c==='.')continue;
        if(c==='+'){
          const edge=109+5*sin((u-60)*.078)**2;
          const n=v>edge-6||u>92?10:v+.6*u<114?3:6;
          c=pattern[y&3][x&3]<n?'#':'o';
        }
        dot(x,y,c);
      }
    }
    [first,second,third,last].forEach((toe,i)=>{
      const k=i*5,hop=pulse(t,7+k,11+k,12+k,18+k);
      paint(toe,i===0?-4:i===3?4:0,-R(7*hop));
    });
    return canvas;
  };
})();
return pawprint_mono;
},
function(){
const wallclock_mono = (() => {
  // 掛け時計　12fps・720コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const clock = { x: 0, y: 0, rows: [
    "............................................................#............................................................",
    "..................................................#####################..................................................",
    ".............................................###############################.............................................",
    "..........................................#####################################..........................................",
    ".......................................###########################################.......................................",
    ".....................................#############ooo#ooo#ooo#ooo#ooo#o#############.....................................",
    "...................................############ooooo#o#o#o#o#o#o#o#o#o#o#o############...................................",
    ".................................#########o#ooooooooooo#ooooooooooooo#o#o#o#o#o#########.................................",
    "...............................##########ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...............................",
    ".............................#########ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o#########.............................",
    "............................#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#######............................",
    "..........................#######oooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o########..........................",
    ".........................########ooooooo#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o########.........................",
    "........................######ooooooo#ooo#ooo#o#############o#############o#o#o#o#o#o#o#o#o######........................",
    "......................#######ooooooo#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o###o#########......................",
    ".....................#######ooooooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#oo######o#o#o#o#o#o#o#######.....................",
    "....................#######ooooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#################....................",
    "...................#######ooooooo#ooo#####ooo#ooo#ooooooooooooooooooooooo#ooo#o#####o#o#o#o#o#o#######...................",
    "..................#####o#ooooo#o#o#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o###o###o#####..................",
    ".................#####ooooooooo#oo####o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#####o#o#o#o#o#o#####.................",
    "................#####ooooo#o#o#o#####o#o#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#o#o#####################................",
    "...............#####ooooo#ooo#o###ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#o#o#o#o#o#####...............",
    "..............#####ooooo#o#o#o###o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####o###o###o#####..............",
    "..............####ooooo#ooo#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o#o#o#o#o####..............",
    ".............#####oooo#o#o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o##################.............",
    "............######ooo#ooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####o#o#o#o######............",
    "...........######ooo#o#o#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####o###o########...........",
    "...........#####ooo#ooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####o#o#o#o#####...........",
    "..........#####ooooo#o#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#################..........",
    ".........#####ooooooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#o#o#o#o#####.........",
    ".........####ooooo#o#o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####o###o######.........",
    "........#####oooooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o######........",
    "........#####ooo#o#o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###############........",
    ".......####oooooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#####.......",
    ".......####ooooo#o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####o###o####.......",
    "......####ooooo#oo###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o####......",
    "......#####ooo#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###############......",
    ".....#####ooo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#####.....",
    ".....####o#o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o###o######.....",
    "....#####oo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o######....",
    "....#####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###############....",
    "....####o#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o####....",
    "...####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o########...",
    "...#####ooo#ooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#####...",
    "...####o#o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##############...",
    "..#####oo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o########..",
    "..#####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###############..",
    "..####o#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o###o######..",
    "..#####o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#############..",
    "..####ooo#ooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o####..",
    ".####o#o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o##############.",
    ".####oo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#######.",
    ".####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##############.",
    ".#####ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o#####.",
    ".####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.",
    ".####oo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#######.",
    ".####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##############.",
    ".#####ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o#####.",
    ".####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.",
    ".####oo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#######.",
    "#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#############",
    ".#####ooo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#####.",
    ".####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.",
    ".####oo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#######.",
    ".####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##############.",
    ".#####ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o#####.",
    ".####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.",
    ".####oo#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#######.",
    ".####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##############.",
    ".#####o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o#####.",
    ".####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############.",
    "..####o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o######..",
    "..#####o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#############..",
    "..####o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o####..",
    "..#####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########o#####..",
    "..######o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###oo#####..",
    "...####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o####...",
    "...#####o#o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#o#####...",
    "...####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##############...",
    "....####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o##oo####....",
    "....#####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########o#####....",
    "....######o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###oo#####....",
    ".....####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########o####.....",
    ".....#####o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#o#####.....",
    "......#####o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#####......",
    "......####o#o#o#o#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o###o####......",
    ".......####o#o###o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########o####.......",
    ".......#####o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#####.......",
    "........###############o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########o#####........",
    "........######o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###oo#####........",
    ".........####o###o###o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o################.........",
    ".........#####o#o#o#o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###ooo#####.........",
    "..........#################o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o#####..........",
    "...........#####o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#o#####...........",
    "...........######o###o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o######...........",
    "............######o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#oo#####............",
    ".............##################o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o######.............",
    "..............####o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#o#o####..............",
    "..............#######o###o###o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o#######..............",
    "...............#####o#o#o#o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###o#ooo#####...............",
    "................#####################ooooooooooooooooooooooooooooooooooooooooooooooo#############o#######................",
    ".................#####o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooo#o#######o###o#o#o#####.................",
    "..................#######o###o###o#####o#o#ooooooooooooooooooooooooooooooooooo#o#o#############o#######..................",
    "...................#######o#o#o#o#o#o#####o#ooooooooooooooooooooooooooooooooooo#####o###o###o#oo######...................",
    "....................#########################o#o#ooooooooooooooooooooooo#o#o#################o#######....................",
    ".....................#######o#o#o#o#o#o#o######oo#ooooooooooooooooooooooo#########o###o###ooo#######.....................",
    "......................#######o###o###o###o#########o#o#o#o#ooo#o#o#o#o#####################o#######......................",
    "........................######o#o#o#o#o#o#o#o#o#############o###############o###o###o###oo#######........................",
    ".........................##############################################################o########.........................",
    "..........................########o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o########..........................",
    "............................#########o###o#########################################o#########............................",
    ".............................#########o#o#o#o###o###o###o###o###o###o###o###o##oooo#########.............................",
    "...............................##############################################o#o##########...............................",
    ".................................#########o###o###o###o###o###o###o###o###ooo#o#########.................................",
    "...................................###################################################...................................",
    ".....................................###############o###o###o###o###o###############.....................................",
    ".......................................###########################################.......................................",
    "..........................................#####################################..........................................",
    ".............................................###############################.............................................",
    "..................................................#####################..................................................",
    "............................................................#............................................................"
  ] };

  const hours = { x: 17, y: 17, rows: [
    "...........................................#...........................................",
    "..........................................###..........................................",
    ".........................................#####.........................................",
    ".........................................#####.........................................",
    ".........................................#####.........................................",
    ".........................................#####.........................................",
    "......................#..................#####.................#.......................",
    ".....................###.................#####................###......................",
    ".....................####................#####................###......................",
    "......................###................#####...............###.......................",
    ".......................###...............#####...............###.......................",
    ".......................###...............#####..............####.......................",
    "........................###...............###...............###........................",
    "........................####...............#...............####........................",
    ".........................###...............................###.........................",
    "..........................#.................................#..........................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......##.....................................................................##.......",
    "......####...................................................................####......",
    ".......#####...............................................................#####.......",
    "........######...........................................................######........",
    "..........#####.........................................................#####..........",
    "............####.......................................................####............",
    ".............##.........................................................##.............",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    "..##########...............................................................##########..",
    ".############.............................................................############.",
    "##############...........................................................##############",
    ".############.............................................................############.",
    "..##########...............................................................##########..",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".............##.........................................................##.............",
    "............####.......................................................#####...........",
    "..........#####.........................................................######.........",
    "........######...........................................................#######.......",
    ".......#####................................................................#####......",
    "......####....................................................................##.......",
    ".......##..............................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    ".......................................................................................",
    "..........................#.................................#..........................",
    ".........................###...............................###.........................",
    ".........................###...............#...............####........................",
    "........................###...............###...............###........................",
    "........................###..............#####..............###........................",
    ".......................####..............#####...............###.......................",
    ".......................###...............#####...............###.......................",
    "......................####...............#####................###......................",
    "......................###................#####................###......................",
    ".......................#.................#####.................#.......................",
    ".........................................#####.........................................",
    ".........................................#####.........................................",
    ".........................................#####.........................................",
    ".........................................#####.........................................",
    "..........................................###..........................................",
    "...........................................#..........................................."
  ] };

  const hands = { x: 36, y: 33, rows: [
    "....................................................#...",
    "..................................................#####.",
    ".................................................######.",
    "................................................########",
    "..............................................#########.",
    ".............................................##########.",
    "............................................##o#######..",
    "...........................................##########...",
    "..........................................##o#######....",
    ".........................................##########.....",
    "....##.................................###o#######......",
    "..######..............................###########.......",
    ".########............................###o######.........",
    ".#########..........................##########..........",
    "############.......................###o######...........",
    ".#############....................##########............",
    ".##############.................##o########.............",
    "..##############...............###########..............",
    "...###############............##o#######................",
    ".....###############.........##########.................",
    "......###############.......##o#######..................",
    "........###############....##########...................",
    ".........###############.###o#######....................",
    "...........########################.....................",
    "............##############o######.......................",
    "..............##################........................",
    "...............################.........................",
    ".................#############..........................",
    "...................##########...........................",
    "....................########............................",
    ".....................######.............................",
    ".......................##..............................."
  ] };

  const center = { x: 52, y: 52, rows: [
    "........#........",
    ".....#######.....",
    "...###########...",
    "..###ooooooo###..",
    "..###o#o#o#o###..",
    ".##ooo#o###ooo##.",
    ".##o##ooo####o##.",
    ".##ooooooo##oo##.",
    "###o##ooo####o###",
    ".##oo##o####oo##.",
    ".##o#########o##.",
    ".##ooo#####ooo##.",
    "..###o#o#o#o###..",
    "..###ooooooo###..",
    "...###########...",
    ".....#######.....",
    "........#........"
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

  const { round:R, sin, cos, PI, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%720;
    paint(clock);
    paint(hours);
    paint(hands);
    const a=(floor(t/12)+19)*PI/30;
    const x=sin(a),y=-cos(a);
    stroke(60-R(11*x),60-R(11*y),60+R(38*x),60+R(38*y),1);
    paint(center);
    return canvas;
  };
})();
return wallclock_mono;
}
]);
