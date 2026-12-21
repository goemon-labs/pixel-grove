window.pixelBatch("1141-mono",[
function(){
const tofu_mono = (() => {
  // 豆腐　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const curd = { x: -2, y: 7, rows: [
    ".....................................................###########.............................................................",
    "..................................................#################..........................................................",
    "................................................#####################........................................................",
    "..............................................##########################.....................................................",
    "............................................###########ooooooo############...................................................",
    "..........................................###########o#o#o#o#o#o############.................................................",
    ".........................................########oo#ooooooooooo#ooo############..............................................",
    "......................................###########o#ooooooooooooooo#o#o###########............................................",
    "....................................##########ooooooooooooooooooooooooooo###########.........................................",
    "...................................##########o#ooooooooooooooo#ooooooooo#o############.......................................",
    ".................................#########o#ooooooooooooooooooooooooooooooo#o############....................................",
    "...............................##########o#ooooooooo#ooooooooooooooooooooooo#o#o###########..................................",
    ".............................#########oooooooooooooooooooooooooooooooooooooooooooo###########................................",
    "...........................##########o#ooooooo#ooooooooooooooooooooooo#ooooooooooo#o############.............................",
    ".........................#########o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo###########...........................",
    ".......................##########o#ooooooooo#ooooooooooooooooooooooooooooooo#ooooooooo#o############.........................",
    ".....................#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########......................",
    "...................##########o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#o###########....................",
    ".................#########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########.................",
    "...............##########o#ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o############...............",
    ".............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo############............",
    "...........##########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###########..........",
    ".........#########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###########........",
    ".......##########o#ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########......",
    "......########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.....",
    ".....########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########....",
    "....######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...",
    "...######o#ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..",
    "..######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooo######",
    "#####ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooo#####",
    "#####o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooo######",
    "#####ooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooooooooooo#####",
    "#####o#ooo#ooo#ooo#ooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooo######",
    "#####ooo#ooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooooooooooooooooooo#####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooooooooooooooooooooooooo######",
    "#####ooo#ooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooo#####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#oooooooooooo#oooooooooooooooooooooo######",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooo######",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo#####..",
    ".######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...",
    "..#####o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....",
    "...######oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#########.....",
    "....#######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".....#######ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########........",
    "......#########o#o#ooo#o#o#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    ".......##########oo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo#######............",
    ".........##########o#o#o#ooo#ooooooooooooooooooooooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    "...........##########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...............",
    ".............##########o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    "...............##########oo#ooooooo#oooooooooooooooo#oooooooooooooooooooooooooooooooooo#ooo#ooo#ooo########..................",
    ".................##########o#o#o#ooo#ooo#ooooooooooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "....................#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....................",
    "......................#########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########......................",
    "........................#########oo#ooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo#######........................",
    "..........................#########o#o#o#ooo#ooo#ooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "............................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...........................",
    "..............................###########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#########............................",
    "................................##########o#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo########..............................",
    "..................................###########o#o#o#o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#######................................",
    "....................................##########ooooooooooooooooooooooooooooooooooooooo#######.................................",
    "......................................###########o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#########..................................",
    "........................................##########o#ooo#ooo#ooooooooooo#ooo#ooo#oo#######....................................",
    "..........................................###########o#o#o#o#ooo#ooo#o#o#o#o#o#o#######......................................",
    ".............................................#########ooooooooooooooooooooooooo#######.......................................",
    "...............................................##########o#o#o#ooo#o#o#o#o#o#########........................................",
    ".................................................#########o#ooooooo#ooo#ooo########..........................................",
    "...................................................##########o#o#o#o#o#o#o#######............................................",
    ".....................................................###########ooooooo#########.............................................",
    ".......................................................########################..............................................",
    ".........................................................####################................................................",
    "...........................................................################..................................................",
    "..............................................................###########....................................................",
    "...................................................................#........................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 23, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const jiggle=sin(t*PI/4.5)*pulse(t,2,5,9,27);
    paint(curd,0,0,(x,y,c)=>dot(x+R((104-y)*jiggle*.07),y,c));
    return canvas;
  };
})();
return tofu_mono;
},
function(){
const greentea_mono = (() => {
  // 緑茶　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cup = { x: 2, y: 1, rows: [
    "...................................................###############...................................................",
    "..........................................#################################..........................................",
    ".....................................###########################################.....................................",
    ".................................###################################################.................................",
    "..............................#####################ooooooooooooooo#####################..............................",
    "...........................################ooooooooooooooooooooooooooooooo################...........................",
    "........................#############oooooooooooooo###############oooooooooooooo#############........................",
    "......................###########oooooooooo###############################oooooooooo###########......................",
    "....................##########oooooooo##############o#o#o#o#o#o#o##############oooooooo##########....................",
    "..................#########ooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooooo#########..................",
    ".................########oooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooooo########.................",
    "...............########ooooo#########o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o#######ooooo########...............",
    "..............######ooooo#######o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#######ooooo######..............",
    "............#######oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooo#######............",
    "...........######ooooo####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####ooooo######...........",
    "..........######oooo#####o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o#######oooo######..........",
    ".........#####ooooo###o#o#o#ooo#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#ooo#o#o#o###ooooo#####.........",
    "........#####oooo####o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o####oooo#####........",
    ".......#####oooo####o#o#ooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#ooo#o#o####oooo#####.......",
    ".......####oooo######o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o####oooo####.......",
    "......####oooo####o#ooo#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o####oooo####......",
    ".....#####ooo####o#o#o#o#o#####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####ooo#####.....",
    ".....####oooo###o#ooo#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o###oooo####.....",
    "....#####ooo#####o###o#####o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###ooo#####....",
    "....####oooo##o#o#o#o###ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o##oooo####....",
    "....####oooo###o#o#o###o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###oooo####....",
    "..#####oooo###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###oooo#####..",
    ".######oooo##o###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo######.",
    ".######oooo###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###oooo######.",
    "#######oooo##o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#######",
    "#######oooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o###oooo#######",
    "#######ooooo###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#######",
    "#######ooooo##o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##ooooo#######",
    "#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#########",
    ".#######ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###ooooo#######.",
    ".########oooo####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo########.",
    ".########ooooo###oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####oooo#########.",
    ".####o#####oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo#####o####.",
    ".#####o###oooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo####oooo#o###o#####.",
    ".##########o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo#o###o######.",
    ".#####o#####ooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###ooooo#o#####o#####.",
    ".######o#####o#ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#####o######.",
    ".#####o#oo####oooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o####oooooo#o#####o#o#####.",
    ".########o#######o#oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooo#o#########o######.",
    "..####o#ooo######oooooooo#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######ooooo#oo######o#o#o####..",
    "..#####o#o#o#o#####o#o#ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooo#o#o#####o#o#o#o#####..",
    "..####o#ooooooo#####ooooooooooo#######ooooooooooooooooooooooooooooooooooooooo#o#######ooooooo#ooo#####ooo#o#o#o####..",
    "..#######o#o#o#o#######o#o#ooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooooo#o#o#######o#o#o###o#####..",
    "..######o#o#oooooo#######ooooooooooooo##############ooo#ooo#ooo#oo#############oooooooo#o#oo########ooo#o#o#o######..",
    "..#####o#o#o#ooooooo#######o#o#o#oooooooooo###############################oooooooooo#o#o#o#######o#o#o#o#o#o#o#####..",
    "..######o#oooooooooooo########ooooooooooooooooooooo###############ooooooooooooooo#ooooo########oooooooooo#o#o######..",
    "..#######o#o#ooooooooo#o#########o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#########o#o#o#o#o#o#o###o#####..",
    "...#####o#o#ooooooooooooooo##########oooooooooooooooooooooooooooooooo#o#o#o#oooo##########o#ooo#ooo#ooo#o#o#o#####...",
    "...####o#o#o#ooooooooooooooo#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...#####o#ooooooooooooooooooooooo##################ooooooooooooooo##################ooooooooooooooooooo#o#o#o#####...",
    "...######o#o#o#ooooooooooo#o#o#o#o#o#############################################o#o#o#o#o#o#o#o#o#o#o###o###o####...",
    "...#####o#o#oooooooooooooooooooooooooooooo#################################oooooooooooo#ooo#ooo#ooo#ooo#o#o#o#####...",
    "...######o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo###############oo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####...",
    "...######o###o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "....####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o####....",
    "....#####o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######....",
    "....#####o###o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######....",
    "....######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#o#o######....",
    ".....####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o####.....",
    ".....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.....",
    ".....####o###o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....",
    ".....#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#o#o#####.....",
    ".....######o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o######.....",
    "......####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####......",
    "......#######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####......",
    "......######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o######......",
    "......#####o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#####......",
    ".......#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.......",
    ".......######o###o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.......",
    ".......#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#o#o#o#####.......",
    "........#####o#o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#####........",
    "........######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######........",
    "........#####o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######........",
    ".........#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#####.........",
    ".........######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o######.........",
    ".........#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.........",
    "..........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..........",
    "..........######o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#ooo#o#o#o######..........",
    "...........######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o######...........",
    "...........#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####...........",
    "............#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######............",
    "............######o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#o######............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o######.............",
    "..............######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..............",
    "..............#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########..............",
    "...............#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#####...............",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####................",
    ".................#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####.................",
    "..................#######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########..................",
    "...................#######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#######...................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######....................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#######.....................",
    "......................#######o###o###o###o###o###o###o###o#o#o###o###o###o###o###o###o#########......................",
    ".......................#########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................",
    "........................#########o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#########........................",
    "........................############o#o#o#o#o#o#######################o#o#o#o#o#o###########.........................",
    "........................###o#o###########o###o###o###o###o###o###o###o###o#############o####.........................",
    "........................####o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o###.........................",
    "........................###o#o#o#oo###############################################oo#o#o####.........................",
    "........................####o#ooooooo###########################################ooooooo#o###.........................",
    "........................###o#o#ooo#ooo#o#o#################################o#o#ooo#ooo#o####.........................",
    "........................####o#o#ooooooooooo#o#o#######################o#o#ooooooooooo#o#####.........................",
    ".........................####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o###..........................",
    "..........................####o#o#ooooooooooooooooooo#o#o#o#o#o#ooooooooooooooooooo#o#o####..........................",
    "...........................####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####...........................",
    "............................####o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o####............................",
    ".............................####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.............................",
    "..............................######o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o######..............................",
    "...............................########o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o########...............................",
    "................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................................",
    "..................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................................",
    "....................................################o#o#o#o#o#o#################.....................................",
    ".......................................#######################################.......................................",
    "..........................................################################...........................................",
    "................................................#####################................................................"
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

  const { round:R, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    paint(cup);
    for(const start of [0,8]){
      const age=t-start;
      if(age<2||age>=28)continue;
      const r=R(2+age*1.15);
      for(let i=-r;i<=r;i++){
        const h=R(sqrt(r*r-i*i)*.33);
        if(i<r*.4||age<17){
          if(age<20)dot(60+i,33-h,'#');
          dot(60+i,34-h,'o');
        }
        if(i>-r*.7){
          if(age<19)dot(60+i,35+h,'o');
          dot(60+i,36+h,age<19?'#':'o');
        }
      }
    }
    return canvas;
  };
})();
return greentea_mono;
},
function(){
const sodacan_mono = (() => {
  // 飲料缶　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tin = { x: 15, y: 0, rows: [
    ".............................................#.............................................",
    "..............................###############################..............................",
    ".........................#########################################.........................",
    "....................##############ooooooooooooooooooooooo##############....................",
    ".................##########ooooooooooooooooooooooooooooooooooooo##########.................",
    "..............########ooooooooooooooooooooooo#ooooooooooooooooooooooo########..............",
    "............#######oooooooooooo#############################oooooooooooo#######............",
    "...........#####ooooooooo#####ooooooooooooooooooooooooooooooo#####ooooooooo#####...........",
    ".........#####ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo#####.........",
    "........####oooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo###oooooo####........",
    ".......####ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o##ooooo####.......",
    "......####ooooo#ooooooooooooooooooooooooooooooooooooo#################ooooo#ooooo####......",
    ".....#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o###ooo#####.....",
    "....####ooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o####oo#oo#ooooo####....",
    "....####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#ooo####....",
    "...#####ooooo#ooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o##ooooo#ooooo#####...",
    "...#######ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#o###o#o#######...",
    "...#######ooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o###ooo##ooooo#######...",
    "...#########ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o###ooo#########...",
    "...####o####oooooo###oooooooooooooooooooooooooooooooooooooooo#oooooooo###oooooo###o#####...",
    "...#####o#o###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o#o######..",
    "..#####o#ooo#####oooooooo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####oooooooo#####o#o#######..",
    "..######o#oooo######ooo#ooo#ooo#############################ooo#ooo#ooo######oo#o#o######..",
    "..###o###oooooooo#######ooooooooooooooooooooo#ooooooooooooooooooooo#######oooooo#o###o###..",
    "..########o#o#oooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oooooo#o#o#########.",
    ".####o#o#####o#oooooooooo####################o####################oooooooo#o#o#####o#o####.",
    ".#############o#o#oooooooooooo###############################oooooooooo#o#o#o#############.",
    ".####o#o#o#####o#ooo#oooooooooooooooooooooooo#oooooooooooooooooooooo#ooo#ooo#####o#o#o####.",
    "##################o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###########o######",
    "#####o#o#o#o#o#######o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#######o#o#o#o#o#####",
    "##########o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o########",
    "#####o#o#ooooo#o#o###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########o#o#o#o#o#o#o#####",
    "##########o###o#######################o#o#o#o#o#o#o#o###########################o###o######",
    "#####o#o#o#o#o#ooo#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#####",
    "##########o#o#o#o#o#o#################################################o#########o#o########",
    "#####o#o#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#####################o#o#o#o#o###o###########o###o######",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o#o########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o###o######",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o#o########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o###o######",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o#o########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o###o######",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o#o########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######################o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########################o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######################o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########################o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######################o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########################o##########",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######################o##########",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o####################################",
    "#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o##################################",
    "#####o###o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###o#####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o####################################",
    "#####o#o###ooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#####",
    "##############o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o##################################",
    "#####o#o#o######oooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#####",
    ".#########o#########ooo#o#o#o#o#o#o###o###o###o###o###o###################################.",
    ".######o#ooo#############ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o######.",
    "..########o#o#o###################o#o#o#o#o#o#o#o###o###o################################..",
    "...######o#o#o#ooooo###################################################o###o###o#o######...",
    "....########o#o#o#o#o#o#o##############################################################....",
    ".....########ooooooooooooooo#o#o#o#########################o#o#o#o#o#o#o#o###o########.....",
    "......##########o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o############################......",
    ".......#############oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.......",
    "........################o#o#o#o#o#o###o###o###o###o###o############################........",
    "........#####o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################oo####........",
    ".........#####o#o#########################################################o#o#####.........",
    "..........#####oooooo#################################################oooooo#####..........",
    "...........#####o#o#ooo#ooo#####################################ooo#ooo#o#o#####...........",
    "............#####oooooooooooooooooooo#################oooooooooooooooooo#######............",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..............#########o#o#ooooooooooooooooooooooooooooooooooooo#o#o########...............",
    "................##########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o##########................",
    "..................#############o#ooo#ooo#ooo#ooo#ooo#ooo#oo##############..................",
    ".....................#################################################.....................",
    "........................###########################################........................",
    "............................##################################.............................",
    "...................................####################...................................."
  ] };

  const tab = { x: 38, y: 5, rows: [
    "...........###.................",
    "......###############..........",
    "....####################.......",
    "...####o#o#o#o#o#o########.....",
    "..###ooooooooooooooooo######...",
    ".####o#ooooooooooooooooo#####..",
    ".##oooooooo#ooooooooooo#ooo###.",
    "###o#oo#########ooooo######o##.",
    "###ooo###########oooo##o##oo###",
    "###o#o###########o#o##ooo##o###",
    "###ooo###########oooo##o##oo###",
    "###o#o###########o#o##########.",
    ".##oooooooo#ooooooooooo#oo###..",
    "..###o#o#o#o#o#o#o#o#o#o####...",
    "...####oooooooooooooo######....",
    "....#####################......",
    ".....##################........",
    "........###########............"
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
    const t=frame%48;
    const lift=pulse(t,8,17,23,31);
    paint(tin);
    stretch(tab,61,14,1-.2*lift,1+.7*lift);
    if(lift>.2){
      const y=12-R(6*lift);
      stroke(50,y,55,y,1);
    }
    const light=pulse(t,21,26,27,33);
    if(light)glint(80,17,R(6*light));
    return canvas;
  };
})();
return sodacan_mono;
},
function(){
const waterbottle_mono = (() => {
  // ペットボトルの水　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bottle = { x: 21, y: -1, rows: [
    ".....................#####################################.....................",
    "...................#########################################...................",
    "..................###########################################..................",
    ".................#############################################.................",
    ".................####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.................",
    "................######ooooooooooooooooooooooooo#o#o#o#o#o#o####................",
    "................#####ooooooooooooooooooooooooooo#ooo#ooo#o#####................",
    "................####o#ooooooooooooooooooooooooo#o#o###o#o#o####................",
    "................####o###oo###o####oo###oo###oo###o####oo###o###................",
    "................####o###o####oo###o####oo###o####oo###o####o###................",
    "................########oo###oo###oo###o####oo###oo###oo###o###................",
    "................####o###o####oo###o####oo###o####oo###o####o###................",
    "................####o###oo###o####oo###oo###oo###o####oo###o###................",
    "................####o###o####oo###o####oo###o####oo###o####o###................",
    "................########oo###oo###oo###o####oo###oo###oo###o###................",
    "................####o###o####oo###o####oo###o####oo###o####o###................",
    "................########oo###o####oo###o####oo###o####oo###o###................",
    "................##############o###o###############o###o########................",
    "................#####o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#######................",
    "...............#################################################...............",
    "...............#################################################...............",
    "...............###o#o#####################################o#o###...............",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "..............####ooooooooooooooooooooooooooooooooooooooo#ooo####..............",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "...............###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...............",
    ".............#####################################################.............",
    "............#######################################################............",
    "...........########ooooooooooooooooooooooooooooooooooooooo#oo#######...........",
    ".........#######o#o#ooooooooooooooooooooooooooooooooooooooo#o#o######..........",
    "........#######o#o#ooooo#ooooooooooooooooooooooooooooooooooo#o#o######.........",
    ".......#######o#o#ooo#o#ooooooooooooooooooooooooooooooooo#ooo#o#o######........",
    ".......#####oo#ooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo######.......",
    "......######o#o#ooo#o#ooooooooooooooooooooooooooooooooooooo#ooo#o#o######......",
    ".....######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######.....",
    "....######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######....",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####....",
    "...#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...",
    "..######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####..",
    ".#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.",
    ".######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    "#####o#ooooooooooooooooooo################################oooooooooooooooo#####",
    "######o#ooooooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#ooo#o######",
    "#####o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#o#####",
    "####o#o#o##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####",
    "#####o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#o#####",
    "####o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#ooooooo#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####",
    "########ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#o#######.",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.",
    ".#######o###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o###o#####.",
    ".####o#o#o#o#ooooo#o#ooooooooooooooooooooooooooooooooooooo#o#ooooo#o#o#oo#####.",
    ".#####o#o#o##ooooo############################################ooo###o#o#o#####.",
    "..#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#o#####..",
    "..######o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######..",
    "..#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    "...#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####...",
    "...######o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o######...",
    "...#####o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo###o#o#####...",
    "....####oo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "....######o#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############o######....",
    ".....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#####.....",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####....",
    "....####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o######....",
    "...######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######...",
    "...#####o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#####...",
    "..#####ooooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#o#####..",
    "..####o#o#o#o#o#################################################o#o#o#o######..",
    ".######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o######.",
    ".#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#o#####",
    "####o###ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o############",
    "#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####o#o#o##oooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#o###o######",
    "####oo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####",
    "####o#o#o#ooooooo#o#o#####################################o#o#o#o#o#o#o#o######",
    "#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#o#####",
    "####o###ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o############",
    "#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####o#o#o##oooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#o###o######",
    "####oo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####",
    "####o#o#o#o#ooo#o#o#o#####################################o#o#o#o#o#o#o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#####",
    "####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo############",
    "#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    "####o#o#o###o###o###o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#oo####o###o###o###o######",
    "#####o#ooooo#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#ooooooo#####",
    "######o#o#o#####o#o#o#o####################o##############o#o#o#o#o#o#o#o######",
    "#####o#o#ooo###o#ooo#ooo#ooo#ooo#####ooo#ooooooo#ooo#o###ooo#ooooooo#o#o#o#####",
    "######o#o#o####oo#ooooooo#ooo#o#####o#o#o#ooooo#o#o#o#####o#o#ooooo#o#o#o######",
    ".####o#oooo###oooooooooooooooooo###oooooooooooooooooo###oooooooooooooo#ooo####.",
    ".#####o#o#####o#ooo#ooooooo#ooo#####o#o#o#ooooo#ooo#####ooo#ooo#ooooo#o#o#####.",
    ".######o#o###o#ooo#o#o#oooooooo###oo#ooo#ooooooooooo###o#o#o#o#o#ooo#o#o######.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#oo##ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...########o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o########...",
    "....##########o###############o#o#o#o#o#o#o#o#o#o###############o##########....",
    ".....###########################oo#ooo#ooo#ooo############################.....",
    "......###################################################################......",
    "........################..###########################..################........",
    "...........#########.........######################........#########...........",
    "...............................#################...............................",
    "..................................###########.................................."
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

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(bottle);
    for(const [start,x,r]of [[0,63,4],[18,52,2],[37,71,2]]){
      const age=(t+60-start)%60;
      if(age>=40)continue;
      const y=99-R(age*1.3),u=x+R(sin(age*.21)*2.6);
      if(age<5||age>35)disk(u,y,1,'o');
      else{
        disk(u,y,r+1);
        disk(u,y,r,'o');
        disk(u+1,y+1,r>2?2:1);
      }
    }
    return canvas;
  };
})();
return waterbottle_mono;
},
function(){
const popsicle_mono = (() => {
  // アイスキャンディー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stick = { x: 47, y: 67, rows: [
    ".........#########.........",
    ".......#############.......",
    ".....#################.....",
    "....###################....",
    "...#######oo#ooo########...",
    "..######o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o#####..",
    ".#####o#o#o#o#o#o#o#o#####.",
    ".####ooo#ooo#ooo#ooo#o####.",
    "######o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o####",
    "#####ooo#ooooooo#ooo#oo####",
    "####o#o#o#o#o#o#o#o#o#o####",
    "#####ooooooooooooooo#o#####",
    "####ooo#ooo#ooo#ooo#o#o####",
    "#####ooooooooooooooo#oo####",
    "####o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o####",
    "#####o#o#o#o#o#o#o#o#o#####",
    "####o###o###o###o###o######",
    "#####o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o####",
    "#####o#o#o#o#o#o#o#o#o#####",
    "####o###o###o###o###o######",
    "#####o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o####",
    "#####o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#o#o#o#o#o#o#o####",
    "####oooooooooooooooooo#####",
    "####ooooooo#o#o#o#o#o#o####",
    "####ooooooooooooo#ooooo####",
    "####o#ooo#o#o#o#o#o#o#o####",
    "####ooooooooooooo#oooo#####",
    "####ooooooo#ooo#oo##o#o####",
    "####oooooooooo#ooo#oooo####",
    "####o#ooo#o#o#o#o###o#o####",
    "####oooooooooo#ooo#ooo#####",
    "####ooooooo#ooo#ooo#o#o####",
    "####oooooooooo#oooooooo####",
    "####o#ooo#o#o#o#o#o#o#o####",
    "####oooooooooo#ooooooo#####",
    "####ooooooo#ooo#ooo#o#o####",
    "#####ooooooooooooooo#oo####",
    "######ooo#o#o#o#o#o#o######",
    ".####ooooooooooooooo#o####.",
    ".#####o#ooo#ooo#ooo#o#####.",
    "..####oo#ooooooo#ooo#####..",
    "..######o#o#o#o#o#o######..",
    "...########o#o#o########...",
    "....###################....",
    ".....#################.....",
    ".......#############.......",
    ".........#########........."
  ] };

  const drop = { x: 74, y: 74, rows: [
    "..............####.....",
    "........###########....",
    ".....###############...",
    "....#################..",
    "...########o#o#o#o###..",
    "..###ooooooooooooo###..",
    "..#####o#o#o#o#o#o###..",
    "..####o#ooo#ooo#oo###..",
    "...####o#o#o#o#o#o###..",
    "...###oooooooooooo###..",
    "...####o#o#o#o#o#o###..",
    "...###o#ooo#ooo#oo###..",
    "...####o#o#o#o#o#o####.",
    "...###oooooooooooo####.",
    "...####o#o#o#o#o#o####.",
    "...###o#ooo#ooo#oo####.",
    "..#####o#o#o#o#o#o####.",
    "..####oooooooooooo####.",
    "..###o#o#o#o#o#o#o####.",
    ".####oooooooooo#oo####.",
    ".####ooooooo#ooo#o####.",
    "####ooooooooooooooo####",
    "#####o#ooooo#o#o#o#o###",
    "####ooooooooooooooo####",
    "#####ooooooo#ooo#o#o###",
    "####oooooooooooooooo###",
    ".####o#o#o#o#o#o#o#####",
    "..###oooooooooo#ooo###.",
    "...####o#ooo#o#o#o####.",
    "....####oooooooo#####..",
    ".....######o#o######...",
    "......#############....",
    ".......##########......",
    ".........#######......."
  ] };

  const ice = { x: 18, y: 0, rows: [
    "...............#######################################################...............",
    "............#############################################################............",
    "..........#################################################################..........",
    "........#####################################################################........",
    ".......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......",
    "......########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o########......",
    ".....######o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o######.....",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######....",
    "...######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o######...",
    "...#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    "..#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..",
    ".######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.",
    ".####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "#####o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "#####o#ooooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooo#########ooooooooooooooooooooooooo#########ooooooooooooooo#o####",
    "#####o#ooooo#ooo#oo####o#o#o#####ooo#ooo#ooo#ooo#ooo#####o#o#o####oo#ooo#ooo#o#o#####",
    "####oooooooooooooo####ooo#ooo####ooooooooooooooooooo###oo#ooo#oo###oooooooooooo#o####",
    "#####o#ooooo#o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#####",
    "####ooooooooooooo###ooo#o#o#o#o###ooooooooooooooooo##oo#ooo#o#o#oo##ooooooooooo#o####",
    "#####o#ooooo#ooo###o#ooo#o#o#ooo###o#ooo#ooo#ooo#o###o#o#o#o#o#o#o###ooo#ooo#o#o#####",
    "####oooooooooooo##ooooo#o#ooooooo##ooooooooooooooo##o#ooo#o#ooooooo##oooooooooo#o####",
    "#####o#ooooo#o###o#o#o#o#o#o#o#o#o###o#o#ooo#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#####",
    "####ooooooooooo##oo#o#o#oooooooooo##ooooooooooooo###ooo#o#ooooooooo###ooooooooo#o####",
    "#####o#ooooo#oo##o#o#o#o#ooo#ooo#o###ooooooooooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###ooo#oooooooooooo##ooooooooooooo##oooo#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#o###o#o#o#o#o#ooooooo###o#ooooooo#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooooooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#oo##o#o#ooo#ooooooooo###ooooooooooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#o###o#o#o#o#o#ooooooo###o#ooooooo#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooooooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#oo##o#o#ooo#ooooooooo###ooooooooooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#o###o#o#o#o#o#ooooooo###o#ooooo#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooooooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#oo##o#o#ooo#ooooooooo###ooooooo#ooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#o###o#o#o#o#o#ooooooo###o#ooooo#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooooooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#ooooo#oo##o#o#ooo#ooooooooo###ooooooo#ooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#o#o#o###o#o#o#o#o#ooooooo###o#ooooo#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooo#ooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#oo##o#o#ooo#ooooooooo###ooo#ooo#ooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#o###o#o#o#o#o#ooooooo###o#o#o#o#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooo#ooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#oo##o#o#ooo#ooooooooo###ooo#ooo#ooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#o###o#o#o#o#o#ooooooo###o#ooooo#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooo#ooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#oo##o#o#ooo#ooooooooo###ooooooo#ooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#o###o#o#o#o#o#ooooooo###o#ooooo#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooo#ooooooo##oo#o#oooooooooooo##ooooooooooooo###o#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#oo##o#o#ooo#ooooooooo###ooooooo#ooo###o#o#o#ooo#ooooooo##oo#ooo#ooo#####",
    "####ooooooooooo###o#o#oooooooooooo##ooooooooooooo##oo#o#oooooooooooo##ooooooooo#o####",
    "#####o#o#o#o#o###o#o#o#o#o#ooooooo###o#o#o#o#o#o###o#o#o#o#o#ooooooo###o#o#ooo#o#####",
    "####ooo#ooooooo##ooooooooooooooooo##ooooooooooooo###oooooooooooooooo##ooooooooo#o####",
    "#####o#o#ooo#oo##o#o#ooo#ooooooo#o###ooo#ooo#ooo###o#ooo#ooooooooooo##oo#ooo#ooo#####",
    "####oooooooooooo##ooooooooooooooo##ooooooooooooooo##o#ooooooooooooo##oooooooooo#o####",
    "#####o#o#o#o#o#o###o#ooooooooooo###o#o#o#o#o#o#o#o###o#ooooooooooo###o#o#o#ooo#o#####",
    "####ooo#ooooooooo###ooooooooooooo#ooooooooooooooooo##oooooooooooooo#ooooooooooo#o####",
    "#####o#o#ooo#ooo#####ooooooooooo##oo#ooo#ooo#ooo#oo####ooooooooo#o###ooo#ooo#ooo#####",
    "####oooooooooooooo#o##ooooooooo##ooooooooooooooooooo#o#oooooooooo##oooooooooooo#o####",
    "#####o#o#o#o#o#o#oooo##o#o#o###o#o#o#o#o#o#o#o#o#o#oooo##o#o#o###o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooo######oooooooooooooooooooooooooooo######oooooooooooo#ooo#o####",
    "#####o#o#o#o#ooo#oooooooo##ooooo#ooo#ooo#ooo#ooo#ooo#oooooo##ooooooo#ooo#o#o#o#o#####",
    "####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "#####o###o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#####",
    "######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######",
    ".####o#o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####..",
    "..#####o###o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####...",
    "...######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o######.....",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......",
    "........#####################################################################........",
    "..........#################################################################..........",
    "............#############################################################............",
    "...............#######################################################..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 16, 1, 1);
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
    const t=frame%48;
    const drip=pulse(t,11,27,29,39);
    paint(stick);
    if(drip>.08)stretch(drop,86,86,.72+.28*drip,drip);
    paint(ice);
    const sweep=pulse(t,1,9,12,23);
    if(sweep){
      const x=43+R(30*sweep);
      stroke(x,12,x+8,12,1,'o');
      if(sweep>.8)glint(81,16,R((sweep-.8)*27));
    }
    return canvas;
  };
})();
return popsicle_mono;
},
function(){
const acorn_plain_mono = (() => {
  // どんぐり　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const acorn = { x: 8, y: -1, rows: [
    "..........................................................########.......................................",
    ".......................................................############......................................",
    ".....................................................###############.....................................",
    "...................................................##########o#######....................................",
    ".................................................#########o#o#o#o####....................................",
    "................................................#######o###o###o#####....................................",
    "...............................................#####o#o#o#o#o#o#o####....................................",
    "..............................................#######o###o#ooo###o####...................................",
    ".............................................#####o#o#o#ooooo#o#o#####...................................",
    "............................................#######o###o###o###o######...................................",
    "...........................................#####o#o#o#ooo#o#o#o#o#####...................................",
    "..........................................#######o#ooo###o###o###o####...................................",
    "........................................######o#o#ooo#o#o#o#o#o######....................................",
    ".................................####################################....................................",
    ".............................############################################................................",
    ".........................###################################################.............................",
    "......................#############################oooooo######################..........................",
    "....................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############........................",
    "..................##############o#o#o#ooo#o#o#ooo#o#o#ooo#ooo#o#o#ooo#o############......................",
    "................#############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########....................",
    "..............##########o###o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#o#####o############..................",
    ".............##########o#######o#o#o#o#o#o#####o#######o###o#######o####################.................",
    "............########o#o#o#ooooooooooooo###o###o#o#o###o#o#o###o###o#########o#o#o#########...............",
    "..........#########o#o#o#o#o#o#o#o#o#################################o#o#o###o#o#o#########..............",
    ".........#######o#o#o##oooooooo#ooooo#ooooooooooooooooooooooooooooo#ooo#o#o#o#o#o###o#######.............",
    "........###########o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o###o#o#o###o###o#####################............",
    ".......#######ooo#ooooooo#o###o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o################..........",
    ".......######o#o#o#o#o###########o#o#####o#o#o###o#o#o#o###o#o#o#####o###############o#o########.........",
    "......######o#ooooooooooo###o###o###o###o#o#o###o#o#o#o#o###o#o#o###o###########ooo#o#o#oo######.........",
    ".....##########o#o#o#o#o###o#o#############o#######o#######################o#o###o#o#############........",
    "....######o###ooooo#o#o#o#ooo#ooo#ooo#o###o###o###o#o#o###o###o###o#o#o#o#o#o#o#o#o#o###o#o#######.......",
    "....#####o#####o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#################......",
    "...#####o#ooooooo###o#o#o#o#o#o#o#o#ooooo#o#ooooooo#o#ooooooo#o#ooooo#o#o#o#o#o###o#o#######oo#####......",
    "...########o#o#o###########o#######o#o#o###o###o###o###o#o#o###o###o#####################o#o#o######.....",
    "..########ooooo#o#ooo#o###o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#######o#######o#o#o#o#o#o######....",
    "..#########o#o#o#o#o#o#o#############o#######o#o#o#####o#o#o#######o#############o###o#o#o###o#######....",
    "..######o#ooo###ooo#o#oooooooo##o###o###o###o#o#o###o###o#o#o###o###o#######ooo#ooo#o#o#o###o#########...",
    ".######o###o#######o###o#o#o###o#o#o#################################o#o#o#####o#o###############o####...",
    ".#####ooo#oo##o#o#o###o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####o#####o#o######..",
    ".######o#o#o#o#########o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#########o#o#o#o#####..",
    "######o#o#o#ooooo###o###o###o#o#o#o#o#o#ooo#o#o#o#ooooo#o#o#o#ooo#o#o#o#o#o#####o#######ooo#o#o#o#o####..",
    "#######o###o#o#o#o#o###########o#######o###o#######o###o###o###o#####################o#o###o############.",
    "######o#o#o#o#o#o#ooo#o#o#o###o###o###o#o#o###o###o#o#o###o###o#o#o#############o#o#o#o#o#o#o###o#######.",
    "#############o###o#o#o#o#o#o#o###########o#########o#o#########o###########o#o#o#o###o##################.",
    "####ooooo###o###o#o#o#o#o#ooooo#ooooo###o###o###o###o###o###o###o###ooo#o#o#ooo#o#o#o#o#####o####oo#####.",
    "#####o#o#o#########o#######o###o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#################o###o#####",
    "####o#o#o#ooo#o###o###o###o#o#o#o#ooo#o#o#ooo#ooo#o#o#ooo#ooo#o#o#ooo#o#o#o#o#o#############o#o#o#o######",
    "#####o#o#o#o#o#o###########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###########o#o#o#o#o#######",
    "####o###o#o#o#ooooooo###o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#######o#####ooo#ooo#o#o#o########",
    "###############o###o#o#o###########o###########o#######o###o#######o#############o#o#####o###############",
    "##########o###o#o#o#o#ooo#ooo#o###o###o###o###o###o###o###o###o###o#########o#o#o#o#o#o#o#o##############",
    ".####o#########o###o#o#o#o#o#o#o#o#o#################################o#o#o#o#o###o###o###o#########o####.",
    ".#####o####ooo##o###o#o#o#o#ooooo#o#ooooooooooooooooooooooooooooooooo#o#ooo#o#o#o#o#o#############o#####.",
    "..#####o#####o#o#o#####o###o###o###o###o#o#o###o#o#o#o#o###o#o#o#o#o###################################..",
    "..################ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o###o#o#o##########################..",
    "...########o############oo#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#ooo#ooo###############o########...",
    ".....#########o#####################ooooooooooooooooooooooooooooooooo#####################o#########.....",
    "......#############o###############################################################################......",
    "........################o#o###################################################o#o################........",
    "........#######################o#o#o#################################o#o#o###################o###........",
    "........####o#o###########################ooooooooo#o#ooooooooo###########################o#o####........",
    "........#######o#o#o#################################################################o###########........",
    "........####o#o#o#oooooooo######################################################o#o#o#o#o#o#o####........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o###o###o###........",
    "........####o#o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####........",
    "........#######o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........",
    "........####o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####........",
    "........#####o###o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######........",
    ".........###o#o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o####........",
    ".........########o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........",
    ".........###o#o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###.........",
    ".........####o###o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.........",
    ".........#####o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###.........",
    ".........########o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.........",
    ".........#####o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#####.........",
    "..........###o###o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.........",
    "..........####o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooo#o#o#o####..........",
    "..........#########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..........",
    "..........####o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####..........",
    "...........######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..........",
    "...........###o#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###...........",
    "...........########o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "...........#####o#o#o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####...........",
    "............#####o###o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####...........",
    "............####o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####............",
    ".............########o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########............",
    ".............#####o#o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####............",
    ".............####o###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.............",
    "..............####o#o#o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.............",
    "..............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............",
    "...............###o#o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####..............",
    "...............######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####...............",
    "................####o#o#o#o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooo#o#o#####...............",
    "................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########................",
    ".................#####o#o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###.................",
    "..................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.................",
    "..................####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o####..................",
    "...................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...................",
    "....................####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#####...................",
    "....................#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######....................",
    ".....................#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#####.....................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########......................",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.......................",
    "........................#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######........................",
    ".........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####.........................",
    "..........................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o############...........................",
    "...........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######............................",
    "............................#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o######.............................",
    ".............................#####o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######..............................",
    "...............................################o#o#o#o#o#o#o#############................................",
    "................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................................",
    ".................................########o###o###o###o###o###o########...................................",
    "...................................#######o#o#o#o#o#o#o#o#o#o#o######....................................",
    ".....................................##############################......................................",
    "......................................##########o#o#o#o#o#o######........................................",
    ".........................................########o###o###o######.........................................",
    "...........................................#######o#o#o#######...........................................",
    "..............................................##############.............................................",
    "...............................................###o#o#o####..............................................",
    "...............................................######o####...............................................",
    "................................................####o####................................................",
    ".................................................#######.................................................",
    "..................................................#####..................................................",
    "...................................................###...................................................",
    "....................................................#...................................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const lean=sin(t*PI/30);
    paint(acorn,0,0,(x,y,c)=>dot(x+R((117-y)*lean*.072),y,c));
    return canvas;
  };
})();
return acorn_plain_mono;
},
function(){
const seedling_mono = (() => {
  // 双葉　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stalk = { x: 41, y: 35, rows: [
    "................................#........",
    "...............................###.......",
    "..............................#####......",
    ".............................#######.....",
    "............................#########....",
    "...........................#####o####....",
    "..........................#####o#o####...",
    "..........................####o#o#o####..",
    ".........................####o#o#o#o###..",
    ".....##.................####o#o#o#o#####.",
    "....#####..............####o#ooo#o#o#####",
    "...########...........####o#o#ooo#o#o####",
    "..############.......####o#ooooooo#o####.",
    "..####o#########....####o#o#o#o#o#o####..",
    ".####o#o#o#############o#ooooooo#o####...",
    ".###o#o#o#o###########o#o#ooo#o#o####....",
    "#####o#o#o#o#o#######o#ooooooo#o####.....",
    "####o#o#o#o#o#o#o###o#o#o#o#o#o####......",
    ".####o#o#o#o#ooo#o#o#ooooooo#o####.......",
    "..####o#o#o#ooooo#o#o#ooo#o#o####........",
    "...######o#o#ooooo#o#ooooo#o#####........",
    "....######o#o#ooooo#o#o#o#o#####.........",
    ".....######o#o#ooo#ooooo#o#o###..........",
    ".......###o#o#ooooo#o#o#o#o####..........",
    ".......####o#o#ooooo#o#o#o####...........",
    "........####o#o#ooo#o#o#o#####...........",
    ".........####o#ooooo#o#o#o###............",
    ".........#####o#ooo#o#o#o####............",
    "..........###o#ooooo#o#o#####............",
    "..........####o#ooooo#o#o###.............",
    "..........#####o#ooo#o#o####.............",
    "...........###o#ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "............####ooooo#o#####.............",
    "............###o#ooo#o#o####.............",
    "............####ooooo#o#####.............",
    "............###o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........#####ooooo#o#####.............",
    "...........####o#ooo#o#o####.............",
    "...........###o#ooo#o#o#####.............",
    "...........####ooooo#o#o####.............",
    "...........###o#ooo#o#o#####.............",
    "...........####ooooo#o#o####.............",
    "...........###o#ooo#o#o####..............",
    "...........####ooooo#o#o###..............",
    "...........###o#ooo#o#o####..............",
    "...........####ooooo#o#o###..............",
    "..........####o#ooo#o#o####..............",
    "..........#####ooooo#o#o###..............",
    "..........####o#ooo#o#o####..............",
    "..........#####ooo#o#o#o###..............",
    "..........####ooooo#o#o####..............",
    "..........#####ooo#o#o#o###..............",
    "..........####ooooo#o#o####..............",
    "..........#####ooo#o#o#####..............",
    "..........####o#o#o#o#o####..............",
    "..........#####o#o#o#o#####..............",
    "..........####o#o#o#o#o####..............",
    "...........####o#o#o#o####...............",
    "............######o#o#####...............",
    ".............############................",
    "..............##########.................",
    "...............########..................",
    ".................####...................."
  ] };

  const left = { x: -1, y: 16, rows: [
    ".............###############...................................",
    "........#########################..............................",
    ".....################################..........................",
    "...################o#o#o###############........................",
    "..##########o#o#o#o#o#o#o#o#o#o##########......................",
    ".######o#o#o#o#ooooooooooooooooo#o#########....................",
    "####o#o#o#o#ooooooooooooooooooooooo#o########..................",
    "#####o#o#ooooooooooooooooooooooooooooo#o######.................",
    "####o#o#o#ooooooooooooooooooooooooooooo#o#######...............",
    ".####o#ooooooooooooooooooooooooooooooooooo#o#####..............",
    ".###o#o#ooo#ooooooo#ooo#ooo#ooooooooooooooo#o#####.............",
    ".####o#o#ooooooooooooooooooooooooooooooooooo#o#####............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####...........",
    "..###o#o#o#o##oooooooooooooooooooooooooooooooooo#####..........",
    "..####o#o#o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.........",
    "..#####o#o#o######oooooooooooooo#ooooooooooooooooo#####........",
    "...###o#o#o#o#######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...####o#o#ooo#o#######ooooooooooo#ooooooooooooooooo#####......",
    "...#####o#o#o#o#o#o######oooooo#ooo#ooo#ooo#ooo#ooo#o#####.....",
    "....###o#o#o#ooo#o#o#o######oooooooooooooooooooooooo#o####.....",
    "....####o#o#o#o#o#o#o#o#######ooo#o#o#o#o#o#o#o#o#o#o#o####....",
    "....#####o#o#o#ooo#ooo##########oooooooooooooooooooooo#o####...",
    ".....#####o#o#o#o#######o#o######oo#ooo#ooo#ooo#ooo#ooo#####...",
    "......###o#o#ooo#ooo#ooo#ooo#o#####o#ooooooooooooooooo#o####...",
    "......####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####..",
    ".......####o#o#ooo#ooo#ooo#ooo#o#o###ooooooooooooooooooo#o###..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o####oooo#ooo#ooo#ooo#o####..",
    "........###o#o#o#ooo#ooo#ooo#ooo#ooo####oooooooooooooooo#o####.",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####.",
    ".........####o#o#o#ooo#ooo#ooo#ooo#ooo#####ooooooooooooo#o####.",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#o#####.",
    "...........####o#o#o#ooo#ooo#ooo#ooo#ooo#o###ooooooooooooo####.",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###.",
    "............#####o#o#o#ooo#ooo#ooo#ooo#ooo#o###ooooooooooo#####",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o#o####",
    "..............#####o#o#o#ooo#ooo#ooo#ooo#ooo#o###ooo#ooooo#####",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o####",
    "................#####o#o#o#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo####.",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o###.",
    "..................#####o#o#o#o#o#ooo#ooo#ooo#ooo#o###o#o#o####.",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.",
    ".....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o####..",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#########..",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#######...",
    ".........................########o#o#o#o#o#o#o#o#o#o#o######...",
    "...........................#########o#o#o#o#o#o#o#o#o#o####....",
    "............................#############o#o#o#o#o########.....",
    "..............................###########################......",
    ".................................#######################.......",
    ".....................................################.........."
  ] };

  const right = { x: 61, y: 7, rows: [
    "............................................#############...",
    ".....................................#####################..",
    ".................................##########################.",
    "..............................######################o#o#####",
    "..........................###############o#o#o#o#o#o#o#o####",
    "........................############o#o#o#o#o#o#o#o#o#o#####",
    "......................#########o#o#o#o#o#o#o#o#ooooooo#o####",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..................#########o#o#o#o#ooooooooooooooo#o#o#o###.",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####.",
    "...............######o#o#o#oooooooooooooooooooo####o#o#o###.",
    "..............######o#o#o#o#ooooooo#o#o#o#ooo#####o#o#o####.",
    ".............######o#ooooooooooooooooooooooooo###o#o#o#####.",
    "...........#####o#o#o#ooooooooooooo#o#o#ooooo###o#o#o#o###..",
    "..........#####o#ooooooooooooooooooooooooooo###o#ooo#o####..",
    ".........#####o#o#o#ooooooooooooo#o#oooooo####o#o#o#o#####..",
    "........#####o#oooooooooooooooooooooooooo##o#o#ooo#o#o####..",
    "........####o#o#o#ooooooooo#o#o#ooooooo###o#o#o#o#o#o####...",
    ".......####ooooooooooooooooo#oooooooo####o#o#ooo#o#o#####...",
    "......####o#o#ooooooooo#o#o#o#ooooo#####o#o#o#o#o#o#o####...",
    ".....####o#ooooooooooooooooooooooo###o#o#o#ooo#ooo#o####....",
    "....####o#o#ooooooo#o#o#o#o#oooo####o#o#o#o#o#o#o#o#####....",
    "....###o#ooooooooooooooooo#oooo####o#o#o#ooo#ooo#o#o####....",
    "...#####o#o#ooooo#o#o#o#o#ooo#####o#########o#o#o#o####.....",
    "...####ooooooooooooooooooooo#########o#ooo#ooo#o#o#####.....",
    "..####o#o#ooooo#o#o#ooooo#####o#o#o#o#o#o#o#o#o#o#o###......",
    "..###o#ooooooooooooooooo####oo#o#o#o#ooo#ooo#o#o#o####......",
    ".#####o#o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o####.......",
    ".####ooooooooooooooooo####oo#o#o#o#ooo#ooo#ooo#o#####.......",
    ".###o#o#o#o#o#o#ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    "#####ooooooooooooooo###ooo#o#o#o#ooo#ooo#ooo#o#o####........",
    "####o#o#o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "#####oooooooooooo####ooo#o#o#o#ooooooo#ooo#o#o#####.........",
    "####o#o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "###o#oooooooooo###oooooo#o#o#ooo#ooo#ooo#o#o#o###...........",
    "####o#o#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "###o#oooooooo####o#o#o#o#o#ooo#ooo#ooo#o#o#o####............",
    "####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "###o#ooooo#####o#o#o#o#o#ooo#ooo#ooo#o#o#o####..............",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "###o#ooo#####o#o#o#o#o#ooo#ooo#ooo#o#o#o#####...............",
    "####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "#####o###o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#####.................",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "#######o#o#o#o#ooo#ooo#ooo#o#o#o#o#o####....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................",
    ".####o#o#o#o#ooo#ooo#ooo#o#o#o#o######......................",
    "..######o#o#o#o#o#o#o#o#o#o#o########.......................",
    "...########o#o#o#o#o#o#o#o#o#######.........................",
    "....############o#o#o#o###########..........................",
    ".....###########################............................",
    "........#####################...............................",
    "............##############.................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 26, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const wind=sin(t*PI/30),lag=sin((t-5)*PI/30);
    const dx=R(4*wind);
    paint(stalk,0,0,(x,y,c)=>dot(x+R((106-y)*wind*.086),y,c));
    stretch(left,54,57,1,1+lag*.15,dx);
    stretch(right,65,51,1,1-lag*.12,dx);
    return canvas;
  };
})();
return seedling_mono;
},
function(){
const wheat_mono = (() => {
  // 小麦　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ear = { x: 17, y: -2, rows: [
    "...........................................#...................................",
    "..........................................###..................................",
    ".........................................#####.................................",
    "........................................#######................................",
    "........................................#######................................",
    "................#.......................###o####...............................",
    "...............###.....................#########...............................",
    "..............#####....................####o####...............................",
    "...............#####...................###o#o####.....................#........",
    "...............##o###.................####oooo###....................###.......",
    "................##o##.................####o#o#####..................#####......",
    ".................#oo##................###ooo#oo###.................#####.......",
    ".................##o###..............#####o#o#o####...............######.......",
    "..................##o###.............####ooo#ooo###...............##o##........",
    "..................##o#####...........###o#o###o#####.............###o#.........",
    "...................########.........#####ooo#ooo####.............##o##.........",
    "...................###o######.......####ooooo#o#o####...........##o##..........",
    "...................####oo######....####ooooo#oooo####..........###o##..........",
    "...................###o#o########..#####ooo###o#o####........#######...........",
    "..................#####o#o#o##########oooooo#o#o#o####......########...........",
    "..................####o#o#o#o#########ooooo#o#o#o#####....######o###...........",
    "..............#...#####ooo#ooo#o######oooooo#o#ooo####..#######oo###...........",
    ".............###..######o#o#o#o#o#####ooo#o###o#o#o###########o#o###...........",
    "............#####.#####o#o#ooo#o#o#o####oooo#o#o#oo########o#o#o#####..........",
    ".............###########o#o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#o####...#......",
    "..............#oo######ooo#ooooooo#ooo#####o#o#ooo#####ooo#ooo#o#####..###.....",
    "...............#o#######o#o#ooooooo#o#o#######o#o#####o#o#o#o#o######.#####....",
    "...............##oo######o#o#ooooooooo#o###o#o#####o#o#o#ooo#o#o##########.....",
    "................##oo######o#o#ooooooo#o#o###o#####o#o#o#o#o#o#o#o#####oo#......",
    ".................##o#######ooo#ooooooooooo######oo#ooooooo#ooo#o#####oo#.......",
    "..................####o#o#####o#o#ooooo#o#######o#o#ooooooo#o#o#####o###.......",
    "...................####o#o#####o#o#ooooo#o#####o#ooooooooo#o#o######o##........",
    "..................####o#o#o#######o#ooooo#o###o#o#ooooooo#o#o######o##.........",
    "..................#####ooo#ooo######oooooo###o#ooooooooooo#o####o####..........",
    "............##....######ooo#o#o#######ooo#####o#ooooo#o#o#####o#o###...........",
    "...........####...#####o#ooo#o#o#o#####ooo###o#ooooo#o#o#####o#o####...........",
    "..........######..######o#ooo#o#o#o#####o###o#ooooo#o#######o#o#o####..........",
    "...........######.#####ooo#ooooooo#ooo######oooooo#######o#ooo#oo####....##....",
    "............##o#########o#o#ooo#o#o#o#o#####o#ooo#######o#o#ooo######...####...",
    ".............#oo#######o#o#ooooooooo#o#o#####ooo#####o#o#o#ooo#o#####..######..",
    "..............#oo#######o#o#ooooooooo#o#o###o#o#####o#o#o#ooo#o#o####.######...",
    "...............#oo#########ooooooooooo#oo###oo###o#ooo#ooooooo#o########oo#....",
    "................##o###o#####o#o#ooooooo#o###o###o#o#o#o#ooo#o#o#########o#.....",
    ".................##o###o#####o#o#ooooooo#o#####o#o#ooooooooo#o#o######oo#......",
    "..................####o#o#######o#ooooooo#o###o#o#ooooooooo#o#########o#.......",
    "..................#####ooo#o#####o#ooooooo#####ooooooooooo#oo#######oo#........",
    "..................####o#o#o#o#######ooooo#o###o#ooooooo#o#o#####o#####.........",
    "..........##......#####o#o#o#o#o#####ooooo###o#ooooooo#o#o#####o#####..........",
    ".........####.....######o#o#o#o#o#####ooo###o#ooooooo#o#######o#o###...........",
    "........######....#####ooo#ooo#ooo#o####oo##oooooooooo#####ooo#oo####..........",
    ".........######...######o#o#ooo#o#o#o#######o#ooooo#######o#o#o#o####......##..",
    "..........#oo###..#####o#o#o#ooooo#o#o#######ooooo#####o#o#o#o#o#####.....####.",
    "...........######.######o#o#ooooo#o#o#o#####o#ooo#####o#o#o#o#o#o####....######",
    "............##oo#########o#ooooooooooo#oo###oo#####ooo#ooooooo#o#####...######.",
    ".............###o#########o#o#ooooooooo#o###o#####o#o#o#ooo#o#o######..###o##..",
    "...............#oo#########o#o#ooooooooo#o#######o#o#ooooo#o#o#o#####.###o##...",
    "................##o###o#o#####o#o#ooooooo#######o#o#o#ooooo#o#o########oo##....",
    ".................##o###ooo#####ooo#ooooooo#####ooooooooooo#ooo########oo##.....",
    "..................####o#o#o#######o#ooooo#o###o#ooooooooo#o#o#########o#.......",
    "..................#####o#o#o#o#######ooooo###o#ooooooooo#o#o########o##........",
    "..................######o#o#o#o#######ooo#####ooooooo#o#o#####o#o##o##.........",
    "..##..............#####ooooooo#ooo#####ooo##oo#ooooooo#o#####o#oo####..........",
    ".######...........######o#o#o#o#o#o#####oo##o#ooooo#o#######o#o#o####..........",
    "#########.........#####o#o#ooooo#o#o#o#######ooooo#######o#o#o#o#####..........",
    ".###o######.......######o#o#ooooo#o#o#o#####o#ooo#######o#o#o#o#o####..........",
    "..###o#o#####.....#####ooo#ooooooooooo#o####ooooo####o#ooo#ooo#o#####..........",
    "..####o########...####o###o#ooooooo#o#o#o###ooo#####o#o#o#o#o#o######..........",
    "...####o#o#o####...####o#o#o#ooooooooo#o#####o###o#o#o#ooooo#o#o#####..........",
    "....##ooo#o#o#####.###o#o#o#o#o#ooooo#o#o###o###o#o#o#ooooo#o#o#o####..........",
    "....###ooo#o#o#########o#o#ooo#ooooooooooo#####ooo#ooooooooooo#oo####..........",
    ".....####oo###o#############o#o#o#ooooo#o#o###o#o#o#ooooooo#o###o####..........",
    "......###ooooo#o#o#######o#o#ooo#o#ooooooo#####o#ooooooooo#o#o#o####...........",
    "......####o#ooo#o#o#####o###o#o#o#o#ooooo#o###o#o#ooooo#o#o#o###o###...........",
    ".......##o#ooooooo#o#####o#o#o#ooooooooooo###o#ooooooo#ooooooo#o####...........",
    ".......###o#o#ooo#o#############o#o#o#oooo##o#o#ooooo#o#o#o#########...........",
    "........###o#ooooooo#o#####o#o#o#o#ooo#o#o###ooooooo#o#ooo#o#o#####............",
    "........####o#o#ooo#o#o#####o###o#o#o#o#o###o#ooooo#o#ooo###o######............",
    ".........##o#o#ooooooo#o#######o#o#ooo#oo###oooooo#ooooooo#o#o####.............",
    ".........#####o#o#ooo#o#########o#####o#o###ooooo#o#o#o##########..............",
    "..........###o#o#ooooooo#o###########o#o#####o#o#ooo#o#o#o#o####...............",
    "..........####o#o#o#ooo#o#o#################o#o#o#o#o###o######................",
    "...........##o#o#ooooooooo#o##.############ooo#ooo#o#o#o######.................",
    "...........###o###o#o#ooo#o####..###########o#o#o#####o######..................",
    "............###o#o#ooooooooo###......######o#o#o#o##########...................",
    "............####o#o#o#o#ooo#o###.....###o#################.....................",
    ".............##o#o#o#ooooooooo###....###oo##############.......................",
    ".............#####o###o#o#o#o#o##....###o#o###########.........................",
    ".............####o#o#o#ooooooo####...####ooo##o###.............................",
    "..............####o#o#o#o#o#o#o####..###o#o#o#o###.............................",
    "...............##o#o#o#o#ooooooo###..###ooooo#####.............................",
    "...............###o###o###o#ooo#####.###o#o#o#o###.............................",
    "................###o#o#o#o#oooooo###.####ooo##o###.............................",
    ".................###o#o#o#o#o#ooo#######o#o#o#o###.............................",
    ".................####o#o#o#o#ooooo######ooooo#####.............................",
    "..................####o###o###o#o#o#####o#o#o#o###.............................",
    "..................###o#o#o#o#o#ooooo#####ooo##o###.............................",
    "...................###o#o#o#o#o#o#o#####o#o#o#o###.............................",
    "....................###o#o#o#o#o#ooo####ooooo#####.............................",
    ".....................#####o###o###oo####o#o#o#o###.............................",
    "......................###o#o#o#o#o#ooo###ooo##o###.............................",
    ".......................###o#o#o#o#o#o###o#o#o#o###.............................",
    "........................###o#o#o#o#o#o##ooooo#####.............................",
    ".........................#####o###o##oo###o#o#o###.............................",
    "..........................#####o#o#o#ooo#ooo##o###.............................",
    "...........................#####o#o#o#o###o#o#o###.............................",
    ".............................####o#o#o#o##ooo#####.............................",
    "..............................########o#####o#o###.............................",
    "...............................######o#o#o#o##o###.............................",
    ".................................#######o###o#o###.............................",
    "....................................########o#####.............................",
    ".....................................###o###o#o###.............................",
    ".....................................####ooo##o###.............................",
    ".....................................###o#o#o#o###.............................",
    ".....................................###ooooo#####.............................",
    ".....................................###o#o#o#o###.............................",
    ".....................................####ooo##o###.............................",
    ".....................................###o#o#o#o###.............................",
    ".....................................###ooooo#####.............................",
    ".....................................###o#o#o#o###.............................",
    ".....................................####ooo#oo###.............................",
    ".....................................###o#o#o#o###.............................",
    "......................................###o#ooo###..............................",
    "......................................####o#o####..............................",
    "......................................#####o#####..............................",
    ".......................................#########...............................",
    "........................................#######................................",
    "...........................................#..................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64;
    const gust=sin(t*PI/32);
    paint(ear,0,0,(x,y,c)=>dot(x+R(((118-y)/118)**2*gust*8),y,c));
    return canvas;
  };
})();
return wheat_mono;
},
function(){
const cactus_plain_mono = (() => {
  // サボテン　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const left = { x: 1, y: 29, rows: [
    "............#########................................",
    "..........#############..............................",
    "........#################............................",
    ".......###################...........................",
    "......#####o#o#o#o#o#o#####..........................",
    ".....#######################.........................",
    "....#####o#o#o##oooo#o#o#####........................",
    "...###############o#o#########.......................",
    "..#####o#o#o#o###ooooo#o#o#####......................",
    "..##########o#####ooo#o########......................",
    ".####o#o#o#oo####ooooo#o#o#o####.....................",
    ".#########o#o###o#o#o#o#o#######.....................",
    ".####o#o#o#o#####ooooooo#o#o####.....................",
    "##########o#o###o#o##oo#o########....................",
    "#####o#o#o#oo###oooo#ooooo#o#####....................",
    "##########o#####ooooooo#o########....................",
    "#####o#o#o#o###o#oooooo##o#o#####....................",
    "########o#o#####o#oooooo#########....................",
    "###o#o#ooo#o###ooo#o#oo#oo#o#####....................",
    "########o#o#####o#o#o###o#o######....................",
    "###o#o#o#o#o###o#o#ooooo#o#o#####....................",
    "########o#o#####o#ooo#ooo#o######....................",
    "###o#o#ooo#o###ooo#ooooooo#o#####....................",
    "#########oo#####o#o#o#o#o#o######....................",
    "###o#ooo#o#o###o#o#ooooo#o#o#####....................",
    "#####oooooo#####o#ooo#ooo#o######....................",
    "###o#oooooo####ooo#ooooooo#o#o###....................",
    "#######ooooo####o#o#o#o#o#o######....................",
    "###o#o#o#oo####o#o#ooooo#o#o#o####...................",
    "########o#######o#ooo#ooo#o#######################...",
    "###o#o#ooo#o###ooo#ooooooo#o#o#####################..",
    "########o#o#####o#o#o#o#o#o#o#######################.",
    "###o#o#o#o#o###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "##########o#####o#o#o#ooo#o#o########################",
    "#####o#o#o#o####oo##oooooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "##########o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "##########o#o####ooooo#oo#ooo#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#ooo###oooooo#oooooooooooooooooo#ooo#o#####",
    "##########o#o#####o#oo##o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#####o###ooooooooooooooooooooo#o#o#####",
    ".###########o#o#####o#o#o#ooo#ooo#ooo#ooo#o#o#o######",
    ".####o#o#o#ooo#o####oo#ooo#ooooooooooooooo#ooo#o#####",
    ".###########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..############o#o#o#######o#o#o#o#o#o#o#o#o#o#o######",
    "..#####o#o#o#o#ooo#oo##########ooo#ooo#ooo#ooo#o#####",
    "..##############o#o#o#######o#########o#o#o#o#o######",
    "...####o#o#o#o#o#o#o#o#o#oo#o##########o#o#o#o#o#####",
    "...###############o#o#o#oooooo########o#o#o#o#o######",
    "....#####o#o#o#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#####",
    ".....#################o#o#ooooo#o#o#o#o#o#o#o#o######",
    "......###o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#####",
    "......###############################################",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........#############################################",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...........##########################################",
    "............#########################################",
    "..............######################################.",
    "................###################################..",
    "....................##############################..."
  ] };

  const right = { x: 67, y: 14, rows: [
    "................................#########............",
    "..............................#############..........",
    "............................#################........",
    "...........................########o#o########.......",
    "..........................#####################......",
    ".........................####o#o#o#o#o#o#o#o####.....",
    "........................##########o#o############....",
    ".......................####o#o#o#ooo###o#o#o#o####...",
    "......................########o#ooo#####o##########..",
    "......................###o#o#ooooooo###o#o#o#o#o###..",
    ".....................#########o#o#o#o###o###########.",
    ".....................####o#o#o#ooooo#####o#o#o#o####.",
    ".....................#######o#o#ooo#o###o#o#########.",
    "....................#####o#o#oooo#oo#####ooo#o#o#####",
    "....................########ooo##oo#o###o#o##########",
    "....................#####o#o#ooooooo#o###o#o#o#o#####",
    "....................########o#ooooo#o#####o##########",
    "....................###o#o#o#ooooooo#o###ooo#o#o#####",
    "....................######o#o#oo##o#o#####o##########",
    "....................###o#o#o#o##oo#o#o###o#o#o#o#####",
    "....................######o#ooo#ooo#o#####o##########",
    "....................###o#ooo#ooooooo#o###ooo#o#o#####",
    "....................######o#o#o#o#o#o#####o##########",
    "....................###o#o#o#ooooo#o#o###o#o###o#####",
    "....................######o#ooo#ooo#o####oo##oo######",
    "....................###o#ooo#ooooooo#o###ooooooo#####",
    "....................######o#o#o#o#o#o#####ooooo######",
    "....................###o#o#o#ooooo#o#o###ooooo#o#####",
    "...................#######o#ooo#ooo#o#####oo#########",
    "...####################o#ooo#ooooooo#o###o###o#o#####",
    "..######################o#o#o#o#o#o#o#####o##########",
    ".####################o#o#o#o#ooooo#o#o###o#o#o#o#####",
    "########################o#o#ooo#ooo#o#####o##########",
    "###o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o###ooo#o#o#####",
    "####################o#o#o#o#o#o#o###o#####o##########",
    "###o#o#o#o#o#o#o#o#o#o#o#o#ooooo##oo#####o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo###o#o##########",
    "###o#ooo#ooo#ooo#ooo#ooo#ooooo#ooooo#####ooo#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o##########",
    "###o#o#o#ooooooooooooooooooooo#oo##o###o#o#o#o#o#####",
    "####o#o#ooo#ooo#ooo#ooo#ooo#o#o###o###o#o#o##########",
    "###o#ooo#ooooooooooooooooooo#ooo#o###ooo#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###########.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###########.",
    "###o#ooo#ooo#ooo#ooo#ooo#oo#######oo#ooo#o#o#o#o###..",
    "####o#o#o#o#o#o#o#o#o#o#########o#o#o#o############..",
    "###o#o#o#o#o#o#o######o########o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#######o###ooo#o#o#o#o#############...",
    "###o#ooo#ooo#ooo######oooooooooo#ooo#o#o#o#o#o####...",
    "####o#o#o#o#o#o#o#o#o##oooooo#o#o################....",
    "###o#o#o#o#o#o#o#o#o##oooooo#o#o#o#o#o#o#o#o####.....",
    "####################o##oo######################......",
    "###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####......",
    "##############################################.......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "############################################.........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "#########################################............",
    ".######################################..............",
    "..###################################................",
    "...##############################...................."
  ] };

  const stem = { x: 36, y: -2, rows: [
    "......................####.......................",
    ".................##############..................",
    "...............##################................",
    "..............#####################..............",
    "............########################.............",
    "...........#######o#o#o###o#o#o######............",
    "..........#############################..........",
    ".........#####o#o#o###########o#o#o#####.........",
    "........#######o#o#######################........",
    ".......#####o#o#oo####o#oo######o#o#o#####.......",
    "......#######o#o#######o#o#o##############.......",
    ".....#####o#o#o######oooo#o#o#######o#o####......",
    ".....######o#o#########o#o###o##############.....",
    "....####o#o#oo###o##oo#oooo##oo###o###o#o####....",
    "...######o#o#####o#ooooooo#o#o#o#############....",
    "...#####o#o#o###o##oooooo#o###o#####o#o#o#####...",
    "..#######o#o###o###ooooooo#o#o#o##############...",
    "..####o#ooo#####o#oooo#oo#oo#oo#o###o###o#o####..",
    "..#######o#####o###ooo#o#o#o#o#o###############..",
    "..#####oo#o###o#o#ooooooooooo#o#o#####o###o####..",
    ".###oo#o#o#####o###ooo#o#o#o###o#o##############.",
    ".##oooooooo###o##oooooooooooo#o#oo####o###o#####.",
    ".###ooooo####o#o#ooooo#o#o#o###o#o##############.",
    ".###oooooo####o##oooooooooooo#o#o#o#o#o###o#o###.",
    "#######oo####o#o#ooooo#o#o#o###o#o##o###oo#######",
    "####o#o##o###oo##oooooooooooo#o#ooo#ooooooo#o####",
    "#######o#o###o#o#ooooo#o#o#o###o#o###ooooo#######",
    "####o#o#o#####o##oooooooooooo#o#o#o#ooooo#o#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###oo##########",
    "####ooo#oo###oo##oooooooooo#o#o#ooo#####o#o#o####",
    "#####o#o#o###o#o#ooooo#o###oo##o#o###############",
    "####o#o#o#####o##oooooooooooooo#o#o###o#o#o#o####",
    "#####o#o#o###o#o#ooooo##ooooo##o#o###############",
    "####ooo#oo###oo##ooooo#oooooo#o#ooo###o#o#o#o####",
    "#####o#o#o###o#o#ooooo##oo#o###o#o###############",
    "####o##oo#####o##ooooooo##ooo#o#o#o###o#o#o#o####",
    "####oo#o#o###o#o#ooooo#o#o#o###o#o###############",
    "###ooooooo###oo##oooooooooooo#o#ooo###o#o#o#o####",
    "####ooooo####o#o#ooooo#o#o#o###o#o###############",
    "####oooooo####o##oooooooooooo#o#o#o#o#o###o#o####",
    "#####o#oo####o#o#ooooo#o#o#o###o#o##o###oo#######",
    "####ooo##o###oo##oooooooooooo#o#ooo#ooooooo#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###ooooo#######",
    "####o#o#o#####o##oooooooooooo#o#o#o#ooooo#o#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###oo##########",
    "####ooo#oo###oo##oooooooooooo#o#ooo#####o#o#o####",
    "#####o#o#o###o#o#oooo##o#o#o###o#o###############",
    "####o#o#o#####o##ooooo#oooooo#o#o#o###o#o#o#o####",
    "#####o#o#o###o#o#ooooooooo#o###o#o###############",
    "####ooo#oo###oo##oooooooo#ooo#o#ooo###o#o#o#o####",
    "#####o#o#o###o#o#ooooooooo#o###o#o###############",
    "####o##oo#####o##ooooo#oo#ooo#o#o#o###o#o#o#o####",
    "####oo#o#o###o#o#ooooo#o#o#o###o#o###############",
    "###ooooooo###oo##oooooooooooo#o#ooo###o#o#o#o####",
    "####ooooo####o#o#ooooo#o#o#o###o#o###############",
    "####oooooo####o##oooooooooooo#o#o#o#o#o###o#o####",
    "#####o#oo####o#o#ooooo#o#o#o###o#o##o###oo#######",
    "####ooo##o###oo##oooooooooooo#o#ooo#ooooooo#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###ooooo#######",
    "####o#o#o#####o##oooooooooooo#o#o#o#ooooo#o#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###oo##########",
    "####ooo#oo###oo##oooooooooooo#o#ooo#####o#o#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###############",
    "####o#o#o#####o##oooooooooo#o#o#o#o###o#o#o#o####",
    "#####o#o#o###o#o#ooooo#o###oo##o#o###############",
    "####ooo#oo###oo##oooooooooooooo#ooo###o#o#o#o####",
    "#####o#o#o###o#o#ooooo##ooooo##o#o###############",
    "####o##oo#####o##ooooo#oooooo#o#o#o###o#o#o#o####",
    "####oo#o#o###o#o#ooooo##oo#o###o#o###############",
    "###ooooooo###oo##ooooooo##ooo#o#ooo###o#o#o#o####",
    "####ooooo####o#o#ooooo#o#o#o###o#o###############",
    "####oooooo####o##oooooooooooo#o#o#o#o#o###o#o####",
    "#####o#oo####o#o#ooooo#o#o#o###o#o##o###oo#######",
    "####ooo##o###oo##oooooooooooo#o#ooo#ooooooo#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###ooooo#######",
    "####o#o#o#####o##oooooooooooo#o#o#o#ooooo#o#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###oo##########",
    "####ooo#oo###oo##oooooooooooo#o#ooo#####o#o#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###############",
    "####o#o#o#####o##oooooooooooo#o#o#o###o#o#o#o####",
    "#####o#o#o###o#o#oooo##o#o#o###o#o###############",
    "####ooo#oo###oo##ooooo#oooooo#o#ooo###o#o#o#o####",
    "#####o#o#o###o#o#ooooooooo#o###o#o###############",
    "####o##oo#####o##oooooooo#ooo#o#o#o###o#o#o#o####",
    "####oo#o#o###o#o#ooooooooo#o###o#o###############",
    "###ooooooo###oo##ooooo#oo#ooo#o#ooo###o#o#o#o####",
    "####ooooo####o#o#ooooo#o#o#o###o#o###############",
    "####oooooo####o##oooooooooooo#o#o#o#o#o###o#o####",
    "#####o#oo####o#o#ooooo#o#o#o###o#o##o###oo#######",
    "####ooo##o###oo##oooooooooooo#o#ooo#ooooooo#o####",
    "#####o#o#o###o#o#ooooo#o#o#o###o#o###ooooo#######",
    "####o#o#o#####o##oooooooooooo#o#o#o#ooooo#o#o####",
    "#####o#o#o###o#o#o#o#o#o#o#o###o#o###oo##########",
    "####ooo#oo###oo##oooooooooooo#o#ooo#####o#o#o####",
    "#####o#o#o###o#o#o#o#o#o#o#o###o#o###############",
    "####o#o#o#####o##oooooooooooo#o#o#o###o#o#o#o####",
    "#####o#o#o###o#o#o#o#o#o#o#o###o#o###############",
    "####ooo#oo###oo##oooooooooo#o#o#ooo###o#o#o#o####",
    "#####o#o#o###o#o#o#o#o#o###oo##o#o###############",
    "####o##oo#####o##oooooooooooooo#o#o###o#o#o#o####",
    "####oo#o#o###o#o#o#o#o##ooooo##o#o###############",
    "###ooooooo###oo##ooooo#oooooo#o#ooo###o#o#o#o####",
    "####ooooo####o#o#o#o#o##oo#o###o#o###############",
    "####oooooo####o##ooooooo##ooo#o#o#o#o#o###o#o####",
    "#####o#oo####o#o#o#o#o#o#o#o###o#o##o###oo#######",
    "####ooo##o###oo##oooooooooooo#o#ooo#ooooooo#o####",
    "#####o#o#o###o#o#o#o#o#o#o#o###o#o###ooooo#######",
    "####o#o#o#####o##oooooooooooo#o#o###ooooo#o#o####",
    "#######o#o#####o###o#o#o#o#o###o#o###oo##########",
    "####o#o#ooo###o#o#ooooooooooo#o#oo########o#o####",
    "#########o#o###o###o#o#o#o#o###o#################",
    ".#####o#o#o#####o##ooooooooo##o#o###o###o#o#o###.",
    ".##########o#####o#o#o#o#o#o#o#o################.",
    "..####o#o#o#oo###o##ooo#ooo##oo#######o#o#o####..",
    "...##########o#######o#o#o###o################...",
    "....####o#o#o#o#######o#o#o#o#######o#o#o####....",
    ".....####################o##################.....",
    "......######o#o#o###############o#o#o######......",
    ".......###################################.......",
    "........##########o#o#o#####o#o##########........",
    "..........#############################..........",
    "............#########################............",
    "................#################................",
    "........................#........................"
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

  const { round:R, cos, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const open=(1-cos(t*PI/30))/2;
    paint(left,0,0,(x,y,c)=>dot(x-R(open*max(0,79-y)*.13),y,c));
    paint(right,0,0,(x,y,c)=>dot(x+R(open*max(0,64-y)*.13),y,c));
    paint(stem);
    return canvas;
  };
})();
return cactus_plain_mono;
},
function(){
const diamond_mono = (() => {
  // ダイヤモンド　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const crystal = { x: 0, y: 7, rows: [
    "..........................#####################################################################..........................",
    ".........................#######################################################################.........................",
    "........................#########################################################################........................",
    ".......................###########################################################################.......................",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooooooooooooooooooooooo######......................",
    ".....................##########o###o###o###o###o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    ".....................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....................",
    "....................#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#####oooo####o#o#o#o#o#o#o#o#o#o#o#o#o###o#####....................",
    "...................#####oo####o#o#o#o#o#o#o#o#o#o#o#o####ooooooo####oooooooooooooooooooooooo###oo#####...................",
    "..................#####ooo#####o###o###o###o###o###o#####o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o###ooo#####..................",
    ".................#####ooooo###o#o#o#o#o#o#o#o#o#o#o####oo#oooooooo####ooo#ooo#ooo#ooo#ooo#oo##ooo#o#####.................",
    "................#####o#oooo##o#o#o#o#o#o#o#o#o#o#o#####o#oooooooooo####o#o#o#o#o#o#o#o#o#o#o##oooo#o#####................",
    "................#####oooooo###o#o#o#o#o#o#o#o#o#o####ooooooooooooooo####ooooooooooooooooooo###ooooo######................",
    "...............######o#oooo####o###o###o###o###o#####o#o#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o####oooo#o######...............",
    "..............#####ooooooooo##o#o#o#o#o#o#o#o#o####oo#oooooooooooooooo####ooo#ooo#ooo#ooo#o##oooooo#o######..............",
    ".............######o#ooooooo###o#o#o#o#o#o#o#o####oo#o#o#oooooooooooooo####o#o#o#o#o#o#o#o###ooooooo#o######.............",
    "............#####ooooooooooo####o#o#o#o#o#o#o####ooooooooooooooooooooooo####oooooooooooooo###oooooo#o#o######............",
    "............#####o#o#ooooooo###o###o###o###o#####o#o#o#o#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o##oooooooo#o#o#####............",
    "...........#####ooooooooooooo###o#o#o#o#o#o####oo#ooo#oooooooooooooooooooo####ooo#ooo#ooo###ooooooo#o#o#o#####...........",
    "..........#####o#o#o#o#oooooo##o#o#o#o#o#o####oo#o#o#o#oooooooooooooooooooo####o#o#o#o#o#o##oooooo#o#o#o#o#####..........",
    ".........#####ooooooooooooooo###o#o#o#o#o####ooooooooooooooooooooooooooooooo####ooooooooo###ooooo#o#o#o#o#o#####.........",
    ".........####o#o#o#o#o#o#ooooo#####o###o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#####o#o#o#o###ooooo#o#o#o#o#o#o####.........",
    "........####oooooooooooooooooo##o#o#o#o####oo#ooo#ooo#oooooooooooooooooooooooo####ooo#ooo##oooo#o#o#o#o#o#o#o####........",
    ".......####o#o#o#o#o#o#o#o#ooo###o#o#o####oo#o#o#o#o#oooooooooooooooooooooooooo####o#o#o###ooo#o#o#o#o#o#o#o#o####.......",
    "......#####ooooooooooooooooooo####o#o####ooooooooooooooooooooooooooooooooooooooo####oooo###oo#o#o#o#o#o#o#o#o######......",
    ".....######o#o#o#o#o#o#o#o#o#oo####o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o##oo#o#o#o#o#o#o#o#o#o######.....",
    ".....####oooooooooooooooooooooo###o####oo#ooo#ooo#oooooooooooooooooooooooooooooooo####oo##o#o#o#o#o#o#o#o#o#o#o#####.....",
    "....#####o#o#o#o#o#o#o#o#o#o#o########oo#o#o#o#o#o#oooooooooooooooooooooooooooooooo########o#o#o#o#o#o#o#o#o#o#o#####....",
    "...####oooooooooooooooooooooooo######ooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..#####################################################################################################################..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "######ooooooooooooo#################o#################################################################ooooooooooooo######",
    ".#######ooo#o#o#o#oooooooooooooo###oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooooooooooooo#o#o#o#o#o#######.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###################################..",
    "...######oooooooooooooooooooooo#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####o#ooo#ooo#ooo#ooo#o#o#######...",
    "....#######o###o#o#o#o#o#o#o#o#oo###oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####o##o#o#o#o#o#o#o###o#########....",
    ".....#######ooo#ooooooooooooooo#o###ooooooooooooooooooooooooooooooooooooooooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#######.....",
    ".....########o###o#ooo#ooo#ooo#o#o###ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o###o#o#o#o#o#o#o#o##########.....",
    "......######o#ooo#ooooooooooooo#oo###oooooooooooooooooooooooooooooooooooooooooo#ooo####oo#o#ooo#ooo#ooo#o#o#o######......",
    ".......######o#o###o#o#o#o#o#o#o#oo###oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o#o#o#o#o#o##########.......",
    "........######o#o#ooooooooooooooo#o###ooooooooooooooooooooooooooooooooooooooo#ooo#####o#o#o#o#o#o#o#o#o#o#o######........",
    ".........########o##oo#ooo#ooo#o#oo###oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####o##o#o#o#o#o#o#o###o######.........",
    "..........######o#o#oooooooooooooooo###oooooooooooooooooooooooooooooooooooo#ooo#oo###oo#ooo#ooo#ooo#o#o#o######..........",
    "..........#########o#o#o#o#o#o#o#o#o###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o###o#######..........",
    "...........#######ooo#oooooooooooooo####ooooooooooooooooooooooooooooooooo#ooo#ooo####oo#o#o#o#o#o#o#o#o#######...........",
    "............########oo#ooo#ooo#ooo#oo###oooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####o##o#o#o#o#o#o###o#######............",
    "............########ooooooooooooooo#o###ooooooooooooooooooooooooooooooo#ooo#ooo#####o#o#ooo#ooo#ooo#o########............",
    ".............##########o#o#o#o#o#o#ooo###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#o#o###o########.............",
    "..............######o#ooooooooooooo#oo###oooooooooooooooooooooooooooo#ooo#ooo#o####oo#o#o#o#o#o#o#o#o######..............",
    "...............######o##oo#ooo#ooo#o#o####oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####o#o#o#o#o#o#o#o########...............",
    "................######o#o#ooooooooooooo###ooooooooooooooooooooooooooooo#ooo#o#o###ooooo#ooo#ooo#o#o######................",
    ".................######o#o#o#o#o#o#o#oo####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######o##o#o#o#o#o#o########.................",
    ".................#######o#ooooooooooo#o####oooooooooooooooooooooooooo#ooo#o#o#####o#o#o#o#o#o#o#o#######.................",
    "..................#######o#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o###o#o#o#o#o#########..................",
    "...................######ooooooooooooooo###oooooooooooooooooooooooo#ooo#o#o#o####oo#ooo#ooo#o#o#######...................",
    "....................#######o#o#o#o#o#o#oo###oooo#o#o#o#o#o#o#o#o#o#o#o#o###o####oo#o#o#o#o#o#########....................",
    ".....................#######ooooooooooo#o###ooooooooooooooooooooo#ooo#o#o#o#####o#o#o#o#o#o#o#######.....................",
    "......................#######o#ooo#ooo#oo####ooooo#ooo#ooo#ooo#o#o#o#o#o#o#o####o##o#o#o#o#########......................",
    "......................########ooooooooo#oo###oooooooooooooooooo#ooo#o#o#o#o#####o#o#ooo#o#o########......................",
    ".......................######o#o#o#o#o#o#o####oooo#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o##########.......................",
    "........................######o#ooooooooooo###ooooooooooooooo#ooo#o#o#o#o#o###ooo#o#o#o#o#o######........................",
    ".........................######o#o#ooo#o#oo###oooo#ooo#ooo#o#o#o#o#o#o#o#o####o##o#o#o##########.........................",
    ".........................#######o#ooooooooo####oooooooooooooooo#o#o#o#o#o#####o#ooo#ooo#o#######.........................",
    "..........................#######o#o#o#o#ooo###ooo#o#o#o#o#o#o#o###o###o######o##o#o###########..........................",
    "...........................#######o#oooooooo####ooooooooooooo#ooo#o#o#o#o####oo#o#o#o#o#######...........................",
    "............................########oo#ooo#o####oooooo#ooo#o#o#o#o#o#o#o#####o#o#o#o#o#######............................",
    ".............................#######ooooooooo###ooooooooooo#ooo#o#o#o#o#####ooo#ooo#o#######.............................",
    "..............................#######o#o#o#oo####ooo#o#o#o#o###o###o###o####o##o#o#########..............................",
    "..............................########o#ooo#o####oooooooo#ooo#o#o#o#o#o#####o#o#o#o########..............................",
    "...............................######o#o#o#o#o####oooo#o#o#o#o#o#o#o#o#####o#o#o##########...............................",
    "................................######o#ooooooo###ooooo#ooo#o#o#o#o#o#o###ooooo#o#o######................................",
    ".................................######o#o#o#o####oooo#o#o#o###o###o#######o#o##########.................................",
    "..................................######o#ooooo####oooooo#o#o#o#o#o#o#####ooo#o#o######..................................",
    "...................................######o#ooooo###ooo#o#o#o#o#o#o#o######o###########...................................",
    "...................................#######o#ooo####oooo#o#o#o#o#o#o#o#####o#o#o#######...................................",
    "....................................#######o#o#o####oooo###o###o###o#####o###########....................................",
    ".....................................#######o#ooo###ooooo#o#o#o#o#o#####ooo#o#######.....................................",
    ".....................................########o#o#####ooo#o#o#o#o#o#o#####o##########.....................................",
    "......................................#######oo#oo###oooo#o#o#o#o#o#####o#o########......................................",
    ".......................................########ooo###oooo##o###o########o#########.......................................",
    "........................................######o#ooo###ooo#o#o#o#o#o###ooo#o######........................................",
    ".........................................######o#o####oooo#o#o#o#o#####o########.........................................",
    "..........................................######ooo####oooo#o#o#oo####ooo######..........................................",
    "..........................................#######ooo###ooo#o###o#o####o########..........................................",
    "...........................................#######o####oooo#o#o#o#####o#######...........................................",
    "............................................#######o####oooo#o#o#############............................................",
    ".............................................#######o###ooo#o#o#####o#######.............................................",
    "..............................................###########ooo###o###########..............................................",
    "..............................................###########oooo#oo###########..............................................",
    "...............................................##########ooooo############...............................................",
    "................................................##########ooo#o##########................................................",
    ".................................................#########ooo###########.................................................",
    "..................................................#########ooo#########..................................................",
    "..................................................#########ooo#########..................................................",
    "...................................................#########o#########...................................................",
    "....................................................#################....................................................",
    ".....................................................###############.....................................................",
    "......................................................#############......................................................",
    ".......................................................###########.......................................................",
    ".......................................................###########.......................................................",
    "........................................................#########........................................................",
    ".........................................................#######.........................................................",
    "..........................................................#####..........................................................",
    "...........................................................###...........................................................",
    "............................................................#............................................................"
  ] };

  const left = { x: 8, y: 15, rows: [
    "......................o.................",
    ".....................oo.................",
    "....................ooo.................",
    "...................ooo..................",
    "..................oooo..................",
    ".................ooooo..................",
    "................oooooo..................",
    "...............oooooo...................",
    "..............ooooooo...................",
    ".............oooooooo...................",
    "............oooooooo....................",
    "...........ooooooooo....................",
    "..........oooooooooo....................",
    ".........ooooooooooo....................",
    "........ooooooooooo.....................",
    ".......oooooooooooo.....................",
    "......ooooooooooooo.....................",
    ".....oooooooooooooo.....................",
    "....oooooooooooooo......................",
    "...ooooooooooooooo......................",
    "..oooooooooooooooo......................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "........................................",
    "oooooooooooooooooooooo..................",
    ".oooooooooooooooooooooo.................",
    "..ooooooooooooooooooooo.................",
    "...ooooooooooooooooooooo................",
    "....oooooooooooooooooooo................",
    ".....ooooooooooooooooooo................",
    "......oo#ooo#ooo#oooooooo...............",
    ".......oooooooooooooooooo...............",
    ".......ooo#ooo#ooo#ooooooo..............",
    "........oooooooooooooooooo..............",
    ".........ooo#ooo#ooo#ooooo..............",
    "..........ooooooooooooooooo.............",
    "...........ooo#ooo#oooooooo.............",
    "............oooooooooooooooo............",
    ".............ooo#ooo#ooooooo............",
    "..............oooooooooooooo............",
    "..............oooo#ooo#oooooo...........",
    "...............oooooooooooooo...........",
    "................oooo#ooo#ooooo..........",
    ".................ooooooooooooo..........",
    "..................oooo#ooooooo..........",
    "...................oooooooooooo.........",
    "....................oooo#oooooo.........",
    "....................ooooooooooo.........",
    ".....................ooooo#ooooo........",
    "......................oooooooooo........",
    ".......................ooooo#oooo.......",
    "........................ooooooooo.......",
    ".........................o#ooo#oo.......",
    "..........................oooooooo......",
    "...........................o#ooooo......",
    "...........................oooooooo.....",
    "............................oo#oooo.....",
    ".............................oooooo.....",
    "..............................oo#ooo....",
    "...............................ooooo....",
    "................................oo#oo...",
    ".................................oooo...",
    "..................................ooo...",
    "..................................oooo..",
    "...................................ooo..",
    "....................................ooo.",
    ".....................................oo.",
    "......................................o.",
    ".......................................o"
  ] };

  const middle = { x: 38, y: 13, rows: [
    "......................o....................",
    ".....................ooo...................",
    "....................ooooo..................",
    "...................ooooooo.................",
    "..................ooooooooo................",
    ".................ooooooooooo...............",
    "................ooooooooooooo..............",
    "...............ooooooooooooooo.............",
    "..............ooooooooooooooooo............",
    ".............ooooooooooooooooooo...........",
    "............ooooooooooooooooooooo..........",
    "............ooooooooooooooooooooo..........",
    "...........ooooooooooooooooooooooo.........",
    "..........ooooooooooooooooooooooooo........",
    ".........ooooooooooooooooooooooooooo.......",
    "........ooooooooooooooooooooooooooooo......",
    ".......ooooooooooooooooooooooooooooooo.....",
    "......ooooooooooooooooooooooooooooooooo....",
    ".....ooooooooooooooooooooooooooooooooooo...",
    "....ooooooooooooooooooooooooooooooooooooo..",
    "...ooooooooooooooooooooooooooooooooooooooo.",
    "..ooooooooooooooooooooooooooooooooooooooooo",
    "...........................................",
    "...........................................",
    "...........................................",
    "...........................................",
    "...........................................",
    "...........................................",
    "...........................................",
    "oooooooooooooooooooooooooooooooooooooooooo.",
    ".ooooooooooooooooooooooooooooooooooooooooo.",
    ".ooooooooooooooooooooooooooooooooooooooooo.",
    "..ooooooooooooooooooooooooooooooooooooooo..",
    "..ooooooooooooooooooooooooooooooooooooooo..",
    "..ooooooooooooooooooooooooooooooooooooooo..",
    "...ooooooooooooooooooooooooooooooooooooo...",
    "...ooooooooooooooooooooooooooooooooooooo...",
    "....ooooooooooooooooooooooooooooooooooo....",
    "....ooooooooooooooooooooooooooooooooooo....",
    "....ooooooooooooooooooooooooooooooooooo....",
    ".....oooooooooooooooooooooooooooooooooo....",
    ".....ooooooooooooooooooooooooooooooooo.....",
    "......oooooooooooooooooooooooooooooooo.....",
    "......ooooooooooooooooooooooooooooooo......",
    "......ooooooooooooooooooooooooooooooo......",
    ".......ooooooooooooooooooooooooooooo.......",
    ".......ooooooooooooooooooooooooooooo.......",
    "........oooooooooooooooooooooooooo#o.......",
    "........ooooooooooooooooooooooooooo........",
    "........ooooooooooooooooooooooooooo........",
    ".........ooooooooooooooooooooooooo.........",
    ".........ooooooooooooooooooooooooo.........",
    "..........ooooooooooooooooooooooo..........",
    "..........oooooooooooooooooooooo#..........",
    "..........ooooooooooooooooooooooo..........",
    "...........ooooooooooooooooooo#o...........",
    "...........ooooooooooooooooooooo...........",
    "............ooooooooooooooooooo............",
    "............ooooooooooooooooooo............",
    "............ooooooooooooooooooo............",
    ".............ooooooooooooooooo.............",
    ".............ooooooooooooooo#o.............",
    "..............ooooooooooooooo..............",
    "..............oooooooooooo#oo..............",
    "..............ooooooooooooooo..............",
    "...............ooooooooo#ooo...............",
    "...............ooooooooooooo...............",
    "................oooooooooo#................",
    "................ooooooooooo................",
    "................oooooooo#oo................",
    ".................ooooooooo.................",
    ".................ooooo#ooo.................",
    "..................ooooooo..................",
    "..................ooooooo..................",
    "..................ooooooo..................",
    "...................ooo#o...................",
    "...................ooooo...................",
    "....................ooo....................",
    "....................ooo....................",
    "....................ooo....................",
    ".....................o.....................",
    ".....................o....................."
  ] };

  const right = { x: 67, y: 15, rows: [
    "ooooooooooooooooooooooooo....................",
    ".oooooooooooooooooooooooo....................",
    "..ooooooooooooooooooooooo....................",
    "...oooooooooooooooooooooo....................",
    "....oooooooooooooooooooo.....................",
    ".....ooooooooooooooooooo.....................",
    "......oooooooooooooooooo.....................",
    ".......ooooooooooooooooo.....................",
    "........ooooooooooooooo......................",
    ".........oooooooooooooo......................",
    "..........ooooooooooooo......................",
    "...........oooooooooooo......................",
    "............oooooooooo.......................",
    ".............ooooooooo.......................",
    "..............oooooooo.......................",
    "...............ooooooo.......................",
    "................ooooo........................",
    ".................oooo........................",
    "..................ooo........................",
    "...................oo........................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".......................oooooooooooooooooooooo",
    ".......................oooooooooooooooooooooo",
    ".......................ooooooooooooooooooooo.",
    "......................ooooooooooooooooooooo..",
    "......................oooooooooooooooooooo...",
    "......................ooooooooooooooooo#oo...",
    ".....................oooooooooooooooooooo....",
    ".....................oooooooooooooooo#oo.....",
    "....................ooooooooooooooooooo......",
    "....................ooooooooooooooo#oo.......",
    "....................oooooooooooooooooo.......",
    "...................oooooooooooo#o#ooo........",
    "...................ooooooooooooooooo.........",
    "..................ooooooooo#ooo#ooo..........",
    "..................oooooooooooooooo...........",
    "..................ooooooo#o#o#o#oo...........",
    ".................oooooooooooooooo............",
    ".................oooooo#ooo#oooo.............",
    "................ooooooooooooooo..............",
    "................ooooo#o#o#o#ooo..............",
    "................oooooooooooooo...............",
    "...............oooooooo#ooooo................",
    "...............ooooooooooooo.................",
    "..............ooooo#o#o#o#o..................",
    "..............ooooooooooooo..................",
    "..............ooooo#ooo#oo...................",
    ".............oooooooooooo....................",
    ".............oooo#o#o#oo.....................",
    "............ooooooooooo......................",
    "............ooooooo#ooo......................",
    "............oooooooooo.......................",
    "...........oooo#o#o#o........................",
    "...........ooooooooo.........................",
    "...........oooo#oooo.........................",
    "..........ooooooooo..........................",
    "..........ooo#o#oo...........................",
    ".........oooooooo............................",
    ".........ooooooo.............................",
    ".........ooooooo.............................",
    "........ooo#o#o..............................",
    "........oooooo...............................",
    ".......oooo#o................................",
    ".......ooooo.................................",
    ".......oo#oo.................................",
    "......ooooo..................................",
    "......oooo...................................",
    ".....oooo....................................",
    ".....oo#o....................................",
    ".....ooo.....................................",
    "....ooo......................................",
    "....oo.......................................",
    "...oo........................................",
    "...oo........................................",
    "...o.........................................",
    "..o.........................................."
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
    const t=frame%48;
    paint(crystal);
    [left,middle,right].forEach((part,i)=>{
      const a=i*6;
      const light=pulse(t,a+3,a+8,a+9,a+14);
      if(light)paint(part,0,0,(x,y,c)=>{
        if(y-part.y<=light*part.rows.length)dot(x,y,c);
      });
    });
    const r=R(11*pulse(t,26,31,32,39));
    if(r>0){
      const x=27,y=30;
      stroke(x-r,y,x+r,y,1);
      stroke(x,y-r,x,y+r,1);
      disk(x,y,R(.46*r));
      glint(x,y,r);
    }
    return canvas;
  };
})();
return diamond_mono;
}
]);
