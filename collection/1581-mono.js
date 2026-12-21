window.pixelBatch("1581-mono",[
function(){
const bacon_mono = (() => {
  // ベーコン　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const strip = { x: -2, y: 15, rows: [
    ".....................................................................................................######.....................",
    "..................................................................................................###########...................",
    "................................................................................................##############..................",
    "..............................................................................................#################.................",
    ".............................................................................................#########o#o#######................",
    "............................................................................................####################................",
    "...........................................................................................#######o#o############...............",
    ".........................................................................................################o#######...............",
    "........................................................................................########o#o###o#o#o#o#####..............",
    ".......................................................................................##############o###o########..............",
    ".....................................................................................#######o#o#####o#o#o#o########.............",
    "....................................................................................#############o#o#o#o#o#o#######.............",
    "..................................................................................########o#o###o#o#o#o#o#o###o#####............",
    ".................................................................................################o###o###o##########............",
    ".............................................................................###########o#o###o#o#o#o#o#o#o#o########...........",
    "..................................................................###########################o#o#o#o#o#o#o#o#o########..........",
    "..............................................................######################o#o#o###o#o#o#o#o#o#o#oooo##o######.........",
    "............................................................#################################o###o###o##oo#ooo#########.........",
    "..........................................................######################o#o#o###o#o#o#####o#o#ooooooooo###o#####........",
    "........................................................###############################o#o#o#o###o#o#ooo#ooo#ooo#########.......",
    "......................................................##########o#o#o#o#o#o#o#######o#o#o#o#o#ooo#o#ooooooooooooo###o#####......",
    ".....................................................############################o###o###o###o###o#ooo#ooo#ooo#oo##########.....",
    "....................................................########o#o###########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o########.....",
    "...................................................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo###o########....",
    "..................................................######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o###o#####....",
    ".................................................############o###o###o###o###o###o###o###o###o#ooo#ooo#ooo#oo################...",
    "................................................######o#o###o#ooo#o#o#o#o#o#o###o###o#o#o#o#ooooooooooooooooo#o#o#o#o########...",
    "...............................................############o#o#o#o#o#o#o#o#o#####o#o#o#o#ooo#ooo#ooo#ooo#ooo###o###o##########..",
    "..............................................######o#o###o#ooo#o#o#o#o#o#o#o###ooooo#o#ooooooooooooooooooo#o###o#o#o###o#####..",
    ".............................................############o###o###o###o###o###ooo#o###o#ooo#ooo#ooo#ooo#o#########o###o########..",
    ".............................................#####o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#ooooo#o#o#o#o#####..",
    "............................................###########o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###########.",
    "...........................................#####o#o###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#ooo#o#o#ooo########.",
    "..........................................###########o###o###o##oo#ooooooooooooooo#ooo#ooo#ooo#ooo#######o###o###o#ooo#########.",
    ".........................................#######o###o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#o#o#ooooo###o####.",
    "........................................###########o#o#o#o#o#ooooooooooooooooooo#ooo#ooo#o#o#ooo###o###o#o#o###ooooooooo########",
    ".......................................#######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#o#ooooooooo###o#####",
    "......................................###############o##oo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#######o###o#o#o###ooooo#ooo##########",
    ".....................................#######o#o###o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#o#o#ooooooooo#o###o#####",
    "...................................##############o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o##oooooooooo############",
    ".................................#########o#o###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#o#ooooooooooo#o#o###o#####",
    "..............................###################o##oo#ooooo#o#o#########################o###o###o###o#ooooooo#o#o###o##########",
    "..........................############o#o#####o#ooooooooooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooo#o#o#o###o#o#####",
    "....................#######################o#o#o#o#o#ooooo#o###o###o###o###############o###o#o#oooooooooooooo##o###o############",
    "...............#####################o#o###o#o#o#o#ooooooooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#####o#o######.",
    "............#############################o###o###o#ooo#o#o#######################o##oo#ooo#ooooooooooo#ooo###o#################.",
    "..........####################o#o#o#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o###o#o#o#o#o#####..",
    "........#############################o#o#o#o#o#o#ooo#o#o###o###o#######o###ooooooooooooooooooooooooooooo#####################...",
    "......############o#o#o#o#o#######o#o#o#o#o#o#ooooooooo#o#o#o###o#o#o#o#o#ooooooooooooooooooooooooooo#o#o###o#o#o#o#o#######....",
    ".....############################o###o###o###o#ooo#o#o##################oo#ooooooooooooooooooo#ooo###o######################....",
    "....########o#o#########o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#ooooo#o#o#ooooooooooooooooooooooooooo#o#o#####o#o##############.....",
    "...################o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#######o###o##ooooooooooooooooooooooo##o###o######################......",
    "..######o#o###o#o#o#o#ooooooooooooo#o#o#ooooooooooooo#o#o#####o#o#o#ooooooooooooooooooo#o#o#o#o#o#####o#o###############........",
    ".############o###o#o#o###o###o###o###o##oo#ooooooo###############o#ooo#ooo#ooo###o###o###o###o#####o##############..............",
    ".#####o###o#o#ooooo#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#ooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o###o#o##########.................",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo###o###o###o###o#ooooooo###o###o###o###o###o###o#o##########....................",
    "########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#####ooo#o#######......................",
    ".########o###o###o###o###o##oo#ooo#ooooooooooo###########o###o##oo#ooo###o###o###o#########o#o###########.......................",
    ".#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o###o#o#ooooooo#o#o#o#############o#o#o#o########.........................",
    ".########o#o#o#o#ooo#ooo#ooooooooooooooooo#o###o###o#######o##oooooo###o###########o#o#o#o############..........................",
    "..####o###o#ooooooooooooooooooooooooooooooooo#o#o#o#o###o#o#ooooo#o#o#o#####o#ooo#o#o#o#o#o#########............................",
    "..#########ooo#ooo#ooooooooooooooooooo#o#o#######o###o###o#ooooo#o###o#############################.............................",
    "...#####ooooooooooooooooooooooooooooooooo#o#o#o#o###o#o#o#ooooooo#o#####o#o#o#####o##############...............................",
    "...#######oo#ooo#ooooooooooooooo#o#o###o###o###o###o###ooooooooo###############################.................................",
    "....####o#ooooooooooooooooooooooo#o#o#o#o#o#o#o###o#o#ooooooooo#o###o#o######################...................................",
    "....#######o#o#o#o#oooo##################o#######o###o#ooooo#o#############################.....................................",
    "....######ooooooooo#o#o#o#o#o#o#o#o#o#o#####o#####ooooooooo#o#o###o####################.........................................",
    ".....######o#o#o###o###o###o###o###o#######o####oooooooooo#o###############.....................................................",
    ".....#####ooooo#o#o#o#o#o#o#o#o#o#o###o###o#ooooooooooo#o#o#o###o########.......................................................",
    "......######################ooo##o###o#ooooooooooooooo###o#############.........................................................",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o###o#o#######..........................................................",
    ".......########o###o#######o###o##ooooooooooo##o###o###o#############...........................................................",
    ".......#####o###o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o###o#o######.............................................................",
    "........##############oooo###ooooooooo###o###o###o###o############..............................................................",
    ".........#####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#####o#o######...............................................................",
    ".........##########o###o##oooooo###o###o###o####################................................................................",
    "..........########o#o#o#ooooooo#o#o#o#o#o#o#o#######o#o########.................................................................",
    "..........###########o#ooo#o#o###o###o###o####################..................................................................",
    "...........#####o#o#ooooooo#o#o#o#o#o#o#o###o#o#o#o#o########...................................................................",
    "...........########ooooooo#o###o###o###o###################.....................................................................",
    "............####o#ooooooo#o#o#o#o#o#o#o###o#o#o###########......................................................................",
    "............#######ooo###o###o###o###o##################........................................................................",
    "............######ooooo#o#o#o#o#o#o#o#o#o#o###########..........................................................................",
    ".............#######o##o###o###o###o################............................................................................",
    ".............#####o###o#o#o#o#o#o#o#o#o#o#########..............................................................................",
    "..............###########o###o#o################................................................................................",
    "..............######o#o#o#o#ooo#o#o#o#########..................................................................................",
    "...............########o#o#o################....................................................................................",
    "...............#####o#o#o#o#o#o#o##########.....................................................................................",
    "................#########################.......................................................................................",
    "................######o#o##############.........................................................................................",
    ".................#####################..........................................................................................",
    "..................##################............................................................................................",
    "...................##############...............................................................................................",
    ".....................#########.................................................................................................."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40,heat=t*PI/20;
    paint(strip,0,0,(x,y,c)=>{
      const lift=R(((x-61)/58)**2*(4.5+5.4*sin(heat+(x-61)*.032)));
      dot(x,y-lift,c);
    });
    if(t>=5&&t<=13)glint(43,70,t<11?4:7);
    if(t>=23&&t<30)glint(86,52,4);
    return canvas;
  };
})();
return bacon_mono;
},
function(){
const shumai_mono = (() => {
  // シュウマイ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pastry = { x: 1, y: 3, rows: [
    "...................................................................########..............................................",
    ".........................................####....................############............................................",
    "......................................###########.............#################..........................................",
    "....................................###############........######################........................................",
    "...................................###################################ooo#########.......................................",
    "..................................################################o#ooo#ooo########......................................",
    "................................########ooooooo################ooooooooooooooo#######....................................",
    "...............................#######ooo#ooo#ooo#############ooo#ooo#ooo#ooo#o#########.................................",
    "..............................######ooooooooooooooooo####oooooooooooooooooooooooo############............................",
    "............................########ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#oo###############........................",
    "..........................########oooooooooo#ooooooooooooooooooooooooooooooooooooooo#################....................",
    "................##################ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#o#ooooooooooo#o#ooo##################..................",
    "............###################ooooooooooo#ooo#ooo#ooooooooooooooo#ooooooo#ooooooo#ooooooo###############................",
    "..........####################o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#o#ooooo#o#o#ooooooo#ooo#ooo#ooo############..............",
    ".........##################ooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooooo#oooooooooooooo#########.............",
    "........##############ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#ooooo#ooo#ooo#o#ooo#o#o#o#ooo#ooo#ooo########............",
    ".......#######ooooooooooo#oooooooooooo#ooo#ooooooo#ooo#ooo##oo#ooooooooooooooooooo#ooo#ooooooooooooooooo######...........",
    "......######ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#############################o#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o######..........",
    ".....#####oooooooooo#ooo#o#o#ooo#ooo#oo####################o####################oooo#ooo#o#o#ooo#ooooooooo######.........",
    ".....#####ooo#ooo#o#o#o#o#o#o#o#o#o#############o###o###o###o###o###o###o###########o#o#o###o#o#o#o#o#ooo#o#####.........",
    "....#####ooooooooo#ooo#ooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo##ooo#ooo#ooooooooo#####........",
    "....####ooo#ooo#o#o#o#o#o#o###########o###o###o###o###o###o###o###o###o###o###o###o#######o#o#o#o#o#o#o#ooo######........",
    "...#####oooooooo#ooo#ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo#oooooooo####........",
    "...####oo#ooo#o#o#o#o#oo########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######oo#o#o#o#o#ooo#####.......",
    "...####ooooooo#ooo#ooo#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####ooooo#oooooo#####.......",
    "..######ooo#o#o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#o#o#o######......",
    "..#####ooooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#oooo#######.....",
    "..####o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o######....",
    "..#####ooo#ooo#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###ooo#ooo#o#####....",
    ".#####o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#####...",
    ".######o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#o####...",
    ".#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o######..",
    ".####o#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#####..",
    ".#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####.",
    ".####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######.",
    "######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####.",
    "#####o#oo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o####.",
    "######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####.",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####",
    "######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o#####",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####",
    "######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    ".####o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o#####",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######",
    ".####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####.",
    ".####o#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o####.",
    ".#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####.",
    ".######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####.",
    ".#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####.",
    ".######ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#o####.",
    "..####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####.",
    "..#####o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o######.",
    "..####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####.",
    "..#####ooo#ooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#ooo#ooo#ooo######.",
    "..####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#ooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#o#o#o#####..",
    "..######o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o######..",
    "..#####ooo#ooooooooooooooo#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######ooooooooo#ooo#ooo#ooo#####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#o#o#ooooooooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooooooooooo#o#o#o#o#o#o####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o###o###o###o###o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooo#oooooooooooooooooooooooooooo####################o####################oooooooooooooooooooooo#ooo#ooo#oo#####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####o#o#o#oooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo####....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "...######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####....",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "....####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######.....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####......",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####......",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".....####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#####.......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".....######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####........",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####.........",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".......######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####...........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####............",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    ".............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "...............#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..................",
    "................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...................",
    ".................#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########....................",
    "...................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......................",
    ".....................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########........................",
    ".......................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..........................",
    ".........................###############ooooooooooooooooooooooooooooooooooooo###############.............................",
    "...........................#######################o#o#o#o#o#o#o#o#########################...............................",
    "..............................##########################################################.................................",
    ".................................###################################################.....................................",
    ".....................................###########################################.........................................",
    "...........................................##############################................................................"
  ] };

  const filling = { x: 16, y: 17, rows: [
    "...................................#####...............................................",
    "................................############...........................................",
    "...............................#################....#########..........................",
    "..............................###o#o#o#o#o######################.......................",
    "............................####o#o#o#o#o#o#o#########o#o#o#######.....................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    ".....................########oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o####..................",
    "..................#########o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "................########o#o#o#ooooooooooooooooo#o#o#o#ooooo#o#o#o#o####................",
    "...............######o#o#o#o#o#ooooooo#ooo#ooo#o#o#ooooooo#ooo#o#o#o########...........",
    "..............###oo#ooo#ooo#ooooooooooooooooooo#ooooooooooooooo#ooo#oo#########........",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooo#o#o#o#o#o#o#o#o########.......",
    "............####ooooooooo#o#o#oo##o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o####......",
    "...........####ooooooo#ooo#o#o#o#o###o#####o#o#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o####.....",
    ".........####oooooooooooooooooo#ooo#o###ooo#ooo#ooooooo#ooo#oo##ooooooooooo#ooo####....",
    "......#######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#ooooo#o#o#o#o####...",
    ".....#######ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooo#o#o####..",
    "....#####o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#ooooooo#o#o###o###o#ooo#ooo#ooo#ooo#o#o###..",
    "...###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o###o#ooooooooooooooo#o#o#o###.",
    "..#####o###o###o###########ooo#o###o###o###ooooo#o#o#o#o###o###o#o#o###o#######o######.",
    ".###o#o#o#o#o#o#o#o###o#ooooooooooo#o#o#ooooooooooooooo#o#o#o#o#ooo###o#o#o#o#o#o#o###.",
    ".##o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o###o#o#o#o####.",
    "####ooooooooooo#o#o#o#ooooooooooooooo#o#ooooo#o#o#ooo#o#o#ooooooooo#o###o#o#o#o#o#o###.",
    "###o#ooooooo#o#o###o###o#ooo#o#o#o#o#o#o###o###o#######o###ooooo#o#o###o###o###o#####..",
    "##ooooooooooooooo#o#ooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#ooooooooo###.",
    "###ooooooo#ooo#ooo#o#o#ooo#o#o#o#o###o#o#o#o#o#####o#o#ooo#ooo#ooo#ooo#o#ooooooooo####.",
    "#oooooooooooooooo#o#o#ooo###o#o#o###o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#oooooooooooo##.",
    "###o#o#o###o#######o###o#######o###o###o###o###o###o###o#o#o###o#######o#ooo#o#o#o#o###",
    "##ooo#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#oooooooooooooo###",
    "###o#o###o###o#o#o#ooo#o#o#o#####o#ooooooo#o#o#o#o#ooo#o#o#o###o###o#o#ooo#o#o#o#o#o###",
    "##o#o#o#o###o#o#ooooooooooo#o#o#o#ooooooooooo#o#ooooooooooo#o###o#o#o#o#o###o#o#o#o#o##",
    "###o###o###o###ooooooo#o#o#o###o#ooooooo#o#o###ooooooo#o#o#o###o###o#o#o#o#########o###",
    "####o#o#o#o#o#ooooooooooooooo#o#ooooooooooooooooooooooooooooo#o#o#ooooooooooo#o#o#o#o##",
    "#####o###o###o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooooooo#ooo###o#####",
    ".###o#o#o#o#ooooooo#o#ooooooo#ooooooo#o#ooooooooooo#o#ooooooo#o#ooooooooooooooo#o#o####",
    ".######o###o#o#o###o###o#o#o###o#o#o###o###o#o#o###o###o#o#o###o#o#ooo#o#o#o#o#o###o###",
    "..##o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooooooo#ooooooo#o#o###.",
    "..###o###o###o#######o###o###o###o###o#######o#######o###o#ooo#ooo#o#o###o#o#o###o####.",
    "...###o#o#o#o#o#o#o#o###o#o#oooooooooo##o#o#o#o#o#o#o###ooooooooooooo#o#o#o#o#o#o#o##..",
    "....###o###o###o###o###o###o#ooooooo#o#o###o###o###o###ooooooo#o#o#o###o###o###o#####..",
    ".....###o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o###...",
    "......###o###o###o###o###o#ooooooo#ooo#ooo###o###o###o#ooo#ooo#ooo#ooo###o###o#####....",
    ".......###o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#ooooo#o#o#o###o#o#o#o#o#o###.....",
    "........#######o###o###o###o#o#o###o#######o###o###o###o###o###o###o###o###o#####......",
    ".........#####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#####.......",
    "...........######o###o###o###o###o###o###o###o###o###o###o#######o###o###o#####........",
    "............######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..............#########o###o###o###o###o###o###o###o###o###o###o###o#######............",
    "................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..................###########o###o###o###o###o###o###o###o###o#########................",
    ".....................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..................",
    "........................###################o###o##################.....................",
    ".............................#################################.........................",
    "...................................#####################..............................."
  ] };

  const folds = { x: 2, y: 31, rows: [
    "....#................................................................................................................",
    "...####..............................................................................................................",
    "..######.............................................................................................................",
    ".########............................................................................................................",
    ".###oo####...........................................................................................................",
    ".###oo#####..........................................................................................................",
    ".###oooo####.........................................................................................................",
    ".###ooooo####........................................................................................................",
    ".###oooooo####.......................................................................................................",
    ".###oo#ooo####.......................................................................................................",
    ".###ooooooo####.........................................................................................######.......",
    ".###oooooooo####.......................................................................................########......",
    ".###oooooooo####.....................................................................................###########.....",
    ".###oo#o#o#oo####...................................................................................#######o#####....",
    ".###ooooo#oooo###..................................................................................#####oooooo####...",
    ".###oooooo#ooo####.........####...................................................................#####o#o#o#o#####..",
    ".###ooooooo#ooo###.......########................................................................####oooooooo#oo###..",
    ".###oo#ooooo#o#####.....##########..............................................................#####o#o#o#o###o####.",
    "####ooooooooo######...##############...........................................................####ooooooooo#oooo###.",
    "####oooooooo#o############oooooo#####........................................................######o#o#o#o###o#o####.",
    "####ooooooooo#o##########oooooooo#####......................................................#####oooooooooo#ooooo####",
    "####oo#ooooooo#########ooo#ooo#ooo#####.......................................#####........####o#o#ooo#o#o###o#o#####",
    "####ooooooooo#o######ooooooooooooooo####....................................##################oooooooooooo##ooooo####",
    "####oooooooooo#o###o##ooooooooooooooo####................................####################o#o#ooooooo###o#o#o#o###",
    "####ooooooooooo####oo##ooooooooooooooo####...............#####..........############o######ooo#oooooooooo#o#oooooo###",
    "####oo#ooo#ooo#o###ooo##oo#ooooooooooo######..........#########........######o#ooo###o#####o###o#o#ooo#o#####o#o#o###",
    "####ooooooooooo#####ooo##ooooooooooooooo######......#############.....#####oooooooo#o#ooooooo#oooooooooo##o#oooooo###",
    "####oooooooooo#o####oo#o#ooooooooooo#oooo################################ooooooooo#o#o#o#o#o###ooooooo#o###o#o#o#o###",
    "####ooooooooooo#o###oooo##ooooooooooo#ooooo#############oooooo##########ooooooooo#o#oooooooo###ooooooooo##o#oooooo###",
    "####oo#ooo#ooooo####oo#o###ooo#ooooooo#ooo#o#########o#ooo#ooo#o#######ooo#ooooooo###o#o#o#####ooo#ooo#o#o###o#o#o###",
    "####ooooooooooo#o###ooo#o##oooooooooooooooooooo####oooooooooooooo###o#ooooooooooooo#ooooooo###ooooooooo###o#oooooo###",
    "####oooooooooooo####oooo#o#ooooooooooo#ooooooooooo##oooooooooooooooo##oooooooooooo#o#o#o#o#####ooooo#o#####o#o#o#o###",
    "###oooooooooooo#o####oooo#o#ooooooooooo#ooooooooooo##oooooooooooooooo##ooooooooooooooooooo###oooooooooo#o#o#oooooo###",
    "####oo#ooo#ooooo#####o#o#o##oo#ooooooooo#o##oo#ooo#o#ooooooooo#ooo#o#o#ooo#ooooooo#o#o#o#o###o#ooo#o#o###o###o#o#o###",
    "####ooooooooooo#o####oooo#o##oooooooooooooo#ooooooo#ooooooooooooooooo##oooooooooooooooooo####oooooooooo#o#o#ooooo####",
    ".###oooooooooooo#o###ooo#o#o#oooooooooooooo#oooooooo#ooooooooooooooo#o#ooooooooooooo#o#o#####ooooooo#o#o###o#o#o#####",
    ".###ooooooooooo#o####oooo#oo#oooooooooooo#oo#oooooooo#ooooooooooooooo##oooooooooooooooooo###oooooooooo##o#o#ooooo####",
    ".####o#ooo#ooooo#o###o#ooo#o###ooo#ooooooo#o#o#ooo#o#o##oooooooooo#o#o#ooo#ooooooo#o#o#o#####o#ooo#o#o###o###o#o#####",
    ".####oooooooooo#o#o#o#ooo#o#o#ooooooooooooo##oooooooo#o#ooooooooooo#o##ooooooooooooooooo####oooooooooo##o#o#ooooo###.",
    ".####ooooooooooo#o#o##oooo#o###ooooooooooooo#ooooooo#o###ooooooooooo#o#ooooooooooooo#o#o###o#ooooooo#o#o###o#o#o####.",
    "..###oooooooooooo#o#o#ooo#ooo##oooooooooooooo#ooooooo#oo#oooooooooo#o##ooooooooooooooooo##o#oooooooooo##o#o#ooooo###.",
    "..###o#ooo#ooooo#o#o###ooo#o#o#ooo#ooooooo#ooo#ooo#ooo#o#o#ooooooo#o#o#ooo#ooooooo#o#o#o#o###o#ooo#o#####o###o#o####.",
    "..####ooooooooooo#o#o#ooooo#o###ooooooooooooo#ooooooo#o##oooooooooo#o##oooooooooo#ooooo#o#o#ooooooooo#o#o#o#oooo####.",
    "..####oooooooooooo#o##oooo#o#o##oooooooooooooo#ooooooo#o#ooooooooooo#o#ooooooooooo#o#o#####o#ooooo#o###o###o#o#o####.",
    "...###ooooooooooo#o#o##oooooo#o#ooooooooooooooo#ooooo#oo##ooooooooo#o##oooooooooo#ooooo#o#o#ooooooooo#o#o#o#oooo###..",
    "...####ooo#ooooooo#o#o#ooo#o#o###o#ooooooooooo#o#o#ooo#o###ooooooo#o#o#ooo#ooooooo#o#o###o##oo#ooo#o#####o#o#o#####..",
    "...###ooooooooooo#o#o##oooo#o#o##oooooooooooooooo#ooo#o#o#ooooooooo#o##oooooooooooooooo#o#ooooooooooo#o#o#ooooo####..",
    "...####ooooooooooo#o#o#ooooo#o#o#ooooooooooooooooooooo#o##oooooooooo#o#ooooooooooooo#o#o###ooooooo#o###o###o#o####...",
    "...####oooooooooooo#o##oooooo#oo##ooooooooooooooooooooooo#ooooooooo#o##ooooooooooooooo##o#oooooooooo##o#o#ooooo###...",
    "....###ooo#ooooooo#o#o#ooo#o#o#o###ooo#ooooooo#ooo#ooo#o###ooooooo#o#o#ooo#ooooooo#o#o###o#ooo#ooo#o#o###o#o#o####...",
    "....###oooooooooooo#o#o#ooooo#o#o#ooooooooooooooooooooo#o#ooooooooo#o##ooooooooooooooo##o#oooooooooo##o#o#oooo####...",
    "....####oooooooooooo#o##oooooo#o###ooooooooooooooooooo#o##oooo#ooooo#o#ooooooooooooo#o#o###ooooo#o#o###o###o#o####...",
    "....####ooooooooooo#o#o#ooooo#ooo##oooooooooooooooooooooo##oooooooo#o##ooooooooooooooo##o#ooooooooo###o#oooooo###....",
    "....####oo#ooooooo#o#o##oo#ooo#o#o#ooo#ooo#ooooooo#ooo#o#o#ooo#ooo#o#o#ooooooooooo#o#####o#ooo#o#o###o###o#o#####....",
    ".....###ooooooooooooo#o#ooooooo#o#o#ooooooooooooooooooo#o##oooo#ooo#o##oooooooooooooo#o#o#ooooooooo#o#o#ooooo####....",
    ".....###oooooooooooo#o##oooooo#o#o##oooooooooooooooooooo#o#ooooooooo#o#ooooooooooooo###o###ooo#o#o#####o#o#o####.....",
    ".....####oooooooooooo#o##oooooooo#o##oooooooooooooooooooo##oooooooo#o##oooooooooooooo#o#o#oooooooo##o#ooooooo###.....",
    ".....####o#ooo#ooooooo#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooooooooooo#o#####o#o#o#o#o###o#o#o#o####.....",
    "......###oooooooooooo#o##oooooo#o#o##oooooooooooooooooo#o##oooo#ooo#o##ooooooooooooo##o#o#oooooooo##o#oooooo####.....",
    "......###ooooooooooooo#o#ooooooo#o#o##oooooooooooooooooo#o##oo#ooooo#o#ooooooooooooo###o###o#o#o#o#o#o#o#o#o###......",
    "......###oooooooooooooo##oooooooo#ooo#ooooooooooooooooooo#o#ooooooooo###oooooooooooo##o#o#ooooooo###ooooooo####......",
    "......#####ooo#ooo#ooo#o###ooo#ooo#o###ooo#ooo#ooo#ooo#o#o##oo#ooo#o#o##oo#ooo#ooo#o#o###o#o#o#o#####o#o#o#####......",
    ".......###ooooooooooooooo#ooooooooo#o##oooooooooooooooooo#o#ooooooooo#o#ooooooooooo#o#o#ooooooooo#ooooooooo###.......",
    ".......####oooooooooooooo#oooooooo#o#o#ooooooooooooooooo#o###ooooooooo##ooooooooooo####o#o#o#o#o###o#o#o#o####.......",
    "........####ooooooooooooo#ooooooooooo###ooooooooooooooooo#oo#oooooooooo#ooooooooooo#o#o#oooooooo#oooooooo####........",
    ".........###oo#ooo#ooo#ooo#ooo#ooo#o#o##oo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo###o###o#o#o#o#o#o#o#o####.........",
    ".........####oooooooooooooooooooooooo#o##oooooooooooooooo#o##ooooooooooo#ooooooooo##o#oooooooooooooooooo###..........",
    "..........####oooooooooooooooooooooooo#o#ooooooooooooooooo#o##oooooooooooooooooooo#o###o#o#o#o#o#o#o#o#####..........",
    "...........####ooooooooooooooooooooooooo##ooooooooooooooooooo#ooooooooooooooooooo#o#o#oooooooooooooooo####...........",
    "............####oo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#####............",
    ".............####oo#ooo#ooooooo#ooo#ooo#o###ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#####.............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#####..............",
    "...............####oo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#o#o#ooo#ooo##oo#ooo#####...............",
    "................#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o###o#o#o#o#####................",
    ".................#####o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#####ooo#oo#####..................",
    "..................#######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######...................",
    "....................######ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo########....................",
    ".....................########o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#######......................",
    ".......................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######ooo#ooo#ooo#o########........................",
    ".........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..........................",
    "...........................###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo############............................",
    ".............................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..............................",
    "................................#####################oo#ooo#ooo#oo##################.................................",
    "....................................############################################.....................................",
    "........................................#####################################........................................",
    "..............................................#########################.............................................."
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
    const t=frame%54;
    const puff=pulse(t,3,14,18,32)-.28*pulse(t,31,34,37,44);
    const wobble=pulse(t,7,18,22,37);
    stretch(pastry,60,103,1+.045*puff,1-.082*puff);
    paint(filling,R(2*wobble),R(7*puff-7*wobble));
    stretch(folds,60,103,1+.045*puff,1-.12*puff);
    return canvas;
  };
})();
return shumai_mono;
},
function(){
const springroll_mono = (() => {
  // 春巻き　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pastry = { x: 0, y: 4, rows: [
    "......................................................................................###########............................",
    "...................................................................................################..........................",
    ".................................................................................####################........................",
    "...............................................................................########################......................",
    "..............................................................................###########o#o#o##########.....................",
    ".............................................................................#########o#o#oooooooo#######....................",
    "...........................................................................########o#o#o#o#ooo#ooo#o######...................",
    "..........................................................................########o#o#o#o#o#o#o#ooooo#######.................",
    "........................................................................#########o#o###o###o###o###o#o#######................",
    ".......................................................................#######o#o#o###ooooooooo#o#o#o#oo######...............",
    "......................................................................#######o#o#o###o#o#o#o#o#o#o#o#o#o######...............",
    "....................................................................########o#o#o##oooooooooooooooooo#o#oo#####..............",
    "..................................................................#########o#o#o###o#o#o###o###o#o#o#o#o#o######.............",
    ".................................................................#######o#o#o###o####oooo#o#o#o#ooooooo#o#o######............",
    "................................................................#######o#o#o###o###########o#o#o#o#o#o#o#o#o######...........",
    "..............................................................########o#o#o##oooo#############o#o#o#ooooooo#o######..........",
    ".............................................................########o#o#o###o#o#o#o###############o###o#o#o#o######.........",
    "...........................................................#########o#o#o##oooooooooooooo#########o#o#o#ooooo#o#####.........",
    "..........................................................#######o#o#o###o#ooo#ooo#o#o#o#o#o#######o#o#o#o#o#o#o#####........",
    ".........................................................#######o#o#o###ooooooooooooooooo#o#o#o#######o#o#ooooo#o#####.......",
    ".......................................................########o#o#o###o#ooo#o#o#o#o#o#o###o###o#######o###o#o#o######.......",
    "......................................................########o#o#o##oooooooooooo#ooo#ooo#o#o#o#o#o#####o#o#ooooo######......",
    "....................................................#######o#o#o###ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####......",
    "...................................................#######o#o#o###ooooooooooooooooooooooooooooo#ooo#oo####o#o#o#o#o#####.....",
    "..................................................#######o#o#o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o########.....",
    "................................................########o#o#o##oooooooooooooo#ooo#ooo#ooo#o###o#o#o#o#o#####o#o#o#o######....",
    "..............................................#########o#o#o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######....",
    ".............................................#######o#o#o###ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#####o#o#o#o#####...",
    "............................................#######o#o#o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o######...",
    "..........................................########o#o#o###ooooooooooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######..",
    ".........................................########o#o#o##oo#ooooooo#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#####..",
    ".......................................#########o#o#o#oooooooooooooooooooo#ooo#oooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o####..",
    "......................................#######o#o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o###o###o###########o#######..",
    ".....................................#######o#o#o###ooooooooooo###ooo#ooo#####o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#####o#o#o#####.",
    "...................................########o#o#o###ooooooooooo#####o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o###o###o#o#o######.",
    "..................................########o#o#o##oooooooooooooo###ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####.",
    "................................#######o#o#o#o#o#ooooooooooo#oo####o#o#o#o#o#o#o#o#o#######o###o############################.",
    "...............................#######o#o#o###ooooooooooooooo#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o######",
    ".............................########o#o#o###o#ooooooooooo#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o#######",
    "............................########o#o#o##oooooooooooooooooooo##oooooooooo#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####o#o######",
    "..........................#########o#o#o###o#ooooooooooo#o#o#oo##o#o#ooo#ooo#ooo###o###o###o######o#o########################",
    ".........................#######o#o#o###ooooooooooooooooo#ooooo###o#ooo#o#ooooooo#o#o#o#o#o#o#o#o#####o#o#o###o#######o######",
    ".......................########o#o#o###ooooooooooooo#o#o#o#o#o###o#o#o#o#o#######o#o#o#o#o###o###o###o#######################",
    "......................########o#o#o###oooooooooooooooooooooooo###oo#o#o#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o###o###o###o###o####",
    ".....................########o#o#o###o#ooooooooooo#o#o#o#o#o#o###o#o###o#######o###o#####oo###oo#############################",
    "...................#######o#o#o#o##oooooooooooooo#ooo#ooo#oooo####o#o#######o#o#o#o#o#o#ooo#o#ooo#o###o###o###o###o###o######",
    "..................#######o#o#o###o#ooooooooooo#o#o#o#o#o#ooooo###o#o#o#o#o#o#o#o#o#oooo##o###o###o###########################",
    "................########o#o#o###ooooooooooooooooooooooooooo#oo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#######.",
    "...............########o#o#o###o#oooooooo#oo###o#o#o#o#o#o###o###o#o###o###o###o###############################o############.",
    ".............#########o#o#o##oooooooooooo#ooo#ooo#ooo#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#########o###o###o###o###o########..",
    "............#######o#o#o#o#oooooooooooooo####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o###o###o#################o###############..",
    "...........#######o#o#o###ooooooooooooooooooooooooooooooooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o###o#####...",
    ".........########o#o#o###o#ooooooooooo#o#o#o#o#o#ooo#o#ooo#o#o#####o###o###o###################ooo#######o###############....",
    "........########o#o#o##oooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o###o###oo#oo###ooo#o###o###o#####.....",
    ".......######o#o#o#o###ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o###o###o#################o###o############.....",
    "......######o#o#o#o#ooooooooooooooooooooooooooo#oo##ooo###o#oo####o#o#o#o#o#o#o#o#o#o###o###o###o###oo##ooo#o##########......",
    ".....######o#o#o###o#ooooo#ooooo#o#o#o#o#o#o#o#o#o###o#####o#o#####o###############################o#####o############.......",
    "....######o#o#o###ooooooooooooooooooo#ooo#o#o#o#o#o#####o#o#oo####o#o#o#o#ooooo#o#o###o###o###o###o###o###o#########.........",
    "...######o#o#o##oooooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###ooo#oo##############o###o###o#############..........",
    "..######o#o#o##oooooooooo#ooo#oo###oooooooo#ooo#ooo#o#o#o#o#oo####o#o#o#o###o###o###o###o###o###o###oo##o#########...........",
    "..#####o#o###o#ooooo#oooo##o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#############################o#o#####o############.............",
    ".#####o#o###ooooooooooooo#####ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#oo####o#o#o#o#####o###o###o###o#o#o###o###o########..............",
    ".####o#o###ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###o#ooo###o###############o#o##################...............",
    "######o#ooooooooooooooooooooooooooo#ooo#ooo#oo####o#o#o#o#o#oo##o#ooooo#o###o###o###o###ooo#o#o#o###o#######.................",
    "#####o#o###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#########################o#o###o#############..................",
    "####o##########oooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o#o#o#o###o###o###o###oo##o#o#o###########...................",
    "#############o#o##oo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o###o###o###o###############o#####o############.....................",
    "########ooooooooooo#ooooooooooo#ooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o###o###o###oo##o##########......................",
    "#######o#o#o#o#o#o#o###o#o#o#o#o#ooo#o#oo##o###o###o########o######################o###o#############........................",
    "######ooo#ooo#ooo#ooo##oo#o#o#o#o#o#o#o###o#o#o#o#o#ooo#o#o#o###o#o###o###o###o###o###o###o#########.........................",
    "#######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o##o####################o###o#############..........................",
    "######oooooooooooooooooo##o#ooo#oo##o#o###o#o#o#o#o#####o#o#o###o###o###o###o#o#o###o###o########............................",
    "#######o#ooooooo#o#o#o#o###o#o#o###########o################o###################################.............................",
    ".#####ooooooooooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###ooo#o#o#o###o#######...............................",
    ".#####oooooooooooooooo#o#o###o#o#o#o#o#o#o#o#o###o###o###o#o###################o#############................................",
    ".#####oooooooooooooooooooooo##o#o#o#o#ooooo#o#o#o#o#o#o#o##o####o###o###o#o#ooo#o###o#######.................................",
    ".######o#o#o#o#o#o#ooooooo#o###o###o###o#o#################o###########o#####o#############..................................",
    ".#####ooo##########oooooooooo###o#o#o#o###o#o#o#o#o#o#o###oo##o###o###o###o###o##########....................................",
    ".######o###############ooooo#o###o#o#o###o###o###o########o##########o###o#############......................................",
    ".#####o################oooooooo###o#o#o#o#o#o#o#o#o#o###o#o#####o###o###o###o#########.......................................",
    "..#####o###o###o#########o#o#o#####o######################o########o###o#############........................................",
    "..####ooo#o#o#o###o#o#####ooo#o#####o#o#o#o#o#o#o#o###o###o###o#o#o###o###o#########.........................................",
    "..#######o#o#o#o#####o#######o#o#####o###o###o###########o########################...........................................",
    "..######o#o#o#o#o#o#o#o######oooo###o#ooo#o#o###o###o###oo####o#o#o#o###o########............................................",
    "...########o###o###o###o#######o#####oo#oo##############oo###o###o#############..............................................",
    "...#######o#o#o###o#o#o#o#o####oo#####o#o#ooo#o###o###o#o#####o#o#o###o#######...............................................",
    "...######o#o#o#o###o#o###o#o#####o########o#o###########o######o#############................................................",
    "...#######o#o#o#o#o#o#o#o#o#o####oo#############o###o##oo###oo##o##########..................................................",
    "....#######o###o###o###o###o###########################o###o##############...................................................",
    "....######o#o#o###o#o#o#o#o#o#o###########o###o###o###oo##o###o#########.....................................................",
    "....#######o#o#####o#o#o#o###o#o###################o##o##o#############......................................................",
    ".....#######o#o#o#o#ooo#o#o#o#o#o#######o###o###o#o#o###o###o#########.......................................................",
    ".....######o#######oo#oo###o###o#################o#####o############.........................................................",
    ".....#######o#o###o#####o#o#o#o#o#o#######o###ooo#o#o#o###o########..........................................................",
    "......#######o#####o#o#o#o#o#o###o#o###########o###o#############............................................................",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo##ooo#o###o#######.............................................................",
    ".......############o###o###o###o###o###o###o#####o#############..............................................................",
    ".......#######o###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o##########................................................................",
    "........###########o#o#o#o#o#o#o#o###o#o#####o##############.................................................................",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########...................................................................",
    ".........##########o###o###o###o###o###o#################....................................................................",
    "..........########o#o#ooo#o#o#o#o#o#o#o#o#####o#########.....................................................................",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o###############......................................................................",
    "...........#######o#o#o#o#ooooooo#o#o#o#####o########........................................................................",
    "............#######o###o###o###o###o###o###########..........................................................................",
    ".............#######o#o#o#o#o#o#o#o#o#o###o#######...........................................................................",
    ".............########o#o#o#o#o#o#o#o#o###########............................................................................",
    "..............########o#o#o#o#o#o#o#o#o#########.............................................................................",
    "...............########o###o###o###o##########...............................................................................",
    ".................#########o#o#o#o#o#o########................................................................................",
    "..................#########o#o#o#o#o#######..................................................................................",
    "...................#######################...................................................................................",
    "....................#####################....................................................................................",
    "......................#################......................................................................................",
    ".......................##############........................................................................................",
    ".........................##########.........................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 23, 1, 1);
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
    const t=frame%56;
    const settle=pulse(t,3,15,18,30)-.35*pulse(t,30,34,35,42);
    rotate(pastry,60,60,-.117*settle,R(2*settle),-R(3*settle));
    if(t>18&&t<37){
      const i=t-19,x=30+R(2.3*i),y=65-R(1.7*i+3.5*settle);
      stroke(x,y,x+7,y-5,1,'o');
    }
    return canvas;
  };
})();
return springroll_mono;
},
function(){
const friedchicken_mono = (() => {
  // フライドチキン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bone = { x: -2, y: 51, rows: [
    ".........................................................#......................",
    ".......................................................#####....................",
    "......................................................#######...................",
    ".....................................................#########..................",
    "....................................................###########.................",
    "...................................................######o######................",
    "..................................................######ooo######...............",
    ".................................................######ooooo######..............",
    "................................................######ooooooo######.............",
    "...............................................######ooooooooo######............",
    "..............................................######ooooooooooo######...........",
    ".............................................######ooooooooo#ooo######..........",
    "............................................######ooooooooooooooo######.........",
    "...........................................######ooooooooo#o#o#o#o######........",
    "..........................................######ooooooooooooooooooo######.......",
    ".........................................######ooooooooo#ooo#ooo#o#o######......",
    "........................................######ooooooooooooooooooo#ooo######.....",
    ".......................................######ooooooooo#o#o#o#o#o#o#o#o#####.....",
    "......................................######ooooooooooooooooooo#ooo#ooo#####....",
    ".....................................######ooooooooo#ooo#ooo#o#o#o#o#o#o#####...",
    "....................................######ooooooooooooooooooo#ooo#ooo#ooo#####..",
    "...................................######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..................................######ooooooooooooooooooo#ooo#ooo#ooo#ooo####.",
    ".................................######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o######",
    "................................######ooooooooooooooooooo#ooo#ooo#ooo#ooo######.",
    "...............................######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..............................######ooooooooooooooooooo#ooo#ooo#ooo#ooo#######..",
    ".............................######ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#########...",
    ".............................#####ooooooooooooooooooo#ooo#ooo#ooo#oo#######.....",
    "............................#####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "..........................######ooooooooooooooooooo#ooo#ooo#ooo#o#######........",
    ".........................######ooooooooo#ooooooo#o#o#o#o#o#o#o#########.........",
    "........................######ooooooooooooooooooo#ooo#ooo#ooo########...........",
    ".......................######ooooooooooooooo#o#o#o#o#o#o#o#o########............",
    "......................######ooooooooooooooooooo#ooo#ooo#ooo#######..............",
    "......................#####ooooooooooooooooo#o#o#o#o#o#o#########...............",
    ".....................#####ooooooooooooooooooo#ooo#ooo#oo#######.................",
    "....................#####ooooooooooooooo#o#o#o#o#o#o#o#######...................",
    "...................#####ooooooooooooooooooo#ooo#ooo#########....................",
    "...........############ooooooooooooooooo#o#o#o#o#o#########.....................",
    ".........#############ooooooooooooooooooo#ooo#ooo########.......................",
    ".......##############ooooooooooooooo#o#o#o#o#o#o#######.........................",
    "......##############ooooooooooooooooooo#ooo#oo########..........................",
    ".....#######oooooooooooooooooooooooo#o#o#o#o#########...........................",
    "....######ooooooooooooooooooooooooooo#ooo#o########.............................",
    "...######ooooooooooooooooooooo#o#o#o#o#o#o#######...............................",
    "..#####oooooooooooooooooooooooooooo#ooo#########................................",
    ".#####oooooooooooooooooooooo#ooo#o#o#o########..................................",
    ".####oooooooooooooooooooooooooooo#ooo########...................................",
    "#####ooooooooooooooo#ooooo#o#o#o#o#o#######.....................................",
    "####ooooooooooooooooooooooooooo#oo#######.......................................",
    "####oooooooooooooo#o#ooo#ooo#o#o########........................................",
    "####oooooooooooooo#oooooooooo#o########.........................................",
    "####oooooooooooo#####o#o#o#o#########...........................................",
    "####oooooooooooo####ooooooo#oo#####.............................................",
    "#####ooooooo#o#####o#ooo#ooo#o#####.............................................",
    ".####oooooooooo###ooooooooooo#o#####............................................",
    ".#####oooooooo###o#o#o#o#ooooo######............................................",
    "..######ooooo###ooooooo#ooooooo#####............................................",
    "..###########o#o#o#o#o#o#ooooo#o#####...........................................",
    "...###########ooooooo#ooooooo#oo#####...........................................",
    ".....##########o#o#o#o#ooooo#o#o#####...........................................",
    ".......#######ooooooooooooooooo######...........................................",
    ".........#####oo#o#o#o#ooo#o#o#o#####...........................................",
    "..........#####oo#ooooooooooo#oo####............................................",
    "...........####o#o#o#o#o#o#o#o######............................................",
    "...........######oo#ooo#ooo#oo#####.............................................",
    "............#######o#o#o#o#o#######.............................................",
    ".............#####################..............................................",
    "..............###################...............................................",
    "...............#################................................................",
    ".................#############..................................................",
    "...................########....................................................."
  ] };

  const crust = { x: 14, y: 2, rows: [
    "....................................................................#######.....................................",
    "..............................................................###############...................................",
    "..........................................................#######o############..................................",
    ".........................................................#oooooooooo############................................",
    "..................................................####..#oooooooooooo######################.....................",
    "................................................#########oooooooooooooo#o#o##################...................",
    "...............................................##########ooo#o#o#o#ooooo#o#o###o#o############..................",
    "..............................................###########oooooo#ooo#ooooo#o#o#oooooooo#########.................",
    "............................................#############ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o########................",
    "......................................############ooo#ooooooooo#ooo#ooooooooooooo#ooooo#o#o######...............",
    "....................................#############o#o#o#ooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "...................................#############ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#####..............",
    "...................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "..................................####ooooooo#ooo#ooo#ooo#o#######oooo#oooo#o#o#o#o#o###o#o#o#o####.............",
    ".................................######o#ooo#o#o#o#o#o#o#o#########o###o#o#o#o#o#o#o###o#o#o#o#######...........",
    "................................#oooooooooooooo#ooo#ooo#o#o###########ooo#o#o#o#o#o###o#o#ooo#o########.........",
    "...............................#oooooooooooooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o###########.......",
    "..............................##ooooooooooooooooo#ooooooooo#o#o#o#####ooooo#o#o#o#o#ooo#o#o#o#ooo#########......",
    "............................####oooo#o#o#o#o#ooooo#ooo#o#o#o#o#o#o###ooooooooo###o#o#o#o#o#o#o#o#o########......",
    "..........................######ooooooooooooooooooooooo#ooo#o#o#o#o#ooooooooooo#####ooo#o#o#o#o#o#o#o######.....",
    ".........................#######oooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#ooooooo#o#ooo#o#o#o#o#o#o###o#o###o#######.....",
    ".........................######oooooooo#ooo#ooooo#ooo#ooo#o#o#o#ooooooooooooooo#o#o#o#o#o###o#o###o#o######.....",
    "........................#####o#ooo#o#o#o###o#o#ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#######o#######o#####.....",
    "........................#####oo#ooooooooo#ooooooooo#ooo#o###o#ooooo#ooo#ooo#ooo#o#o#o#############o#o######.....",
    "........................#####o#o#o#o#o#o#o#o#o#ooo#o###o###o#o#ooo#o#o#o#o#o#o#o#o#oooo##o#####o###o#######.....",
    ".........................#####ooo#o######oooooo#o#oo######o#o#ooooooooooooooo#o#o#ooo#ooo#o#####o#o#o#####......",
    "........................#####o#o#o#ooo#####o#o###o#ooo#o#o#o#ooooo#o#o#o#o#o###ooooo#o#o#o#######o###o####......",
    "........................#####oo#ooooooo###ooooooooooooo#o#o#o#ooooo#ooo#ooo##oooo#o#o#o#o#o#o#o#o#o#o#####......",
    ".......................######o#ooo#o#o#o#ooooooooooooooo#o#o#ooooo#o#o#o#o###o#o#o#o#o#o###o###o###o######......",
    "......................#####oo#ooooooooooooooooooooooooooo#o#o#oooooo#####o#oo#ooo#ooo#o#o#o#o#o#o#ooo#####......",
    ".....................######o#ooo#o#o#o##oooo#o#o#o#o#ooooooo#o#o#o###o#o###o#o#o#o#o#o###o###o###o#o#o#####.....",
    ".....................#####o#oooooooooo#oooo#ooo#ooo#ooooooooo#o#o#ooooo#ooo#o#o#o#######o#o#o#ooo#o#o#o#####....",
    "....................#####o#o#ooo#o#o###ooooo#o#o#o#o#o#o#ooo#o#ooo#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o#######...",
    "....................####o#ooo#ooo###o#o#ooooooooooooo#ooooo#o#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o########...",
    "....................#####o#o#o###o#o#o#ooooo#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o##########..",
    "....................#####oo#ooo#ooo#o#ooooo#ooo#o#o#ooo#ooo#ooo#o#o#o###ooooooooooooooo#o#o#ooo#o#o###o#o#####..",
    ".....................####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o###o##########..",
    ".....................#####ooo#ooo#o#o#o#oooooooooooooooooo###oooo#oo##o#ooo#o#o#o#o#ooooo#o#o###o#o#o#o#o####...",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o###o###o###########...",
    ".....................#####o#ooo#o#o#ooo#o#o#######o#ooo#####o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    ".....................######o#ooooooooooo#o###########o###ooooo#o#o#o#o#o#o#o#o###o###o#o###o###o#############...",
    ".....................#####ooo#ooooooooooo#o##########o##ooooooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####....",
    "......................#####o#ooo#o#o#o#ooo#o#o#o#o####oooooooooooo#o#o#o#o#o#o#o###o#o#o#####o##oo#ooo######....",
    "......................####o#ooo#ooo#ooo#ooo#o#o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o#o########...",
    "......................#####o#o#o#o#####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#########o#o#o#####o#o#o#o#o#o#######...",
    "......................####o#ooooooo#o#oooo##o#o#ooooooooooooooooo#o#o#o#o#########o#o#####o#ooooo#ooo###o#####..",
    "......................#####o#o#o#o#o#o#o#####o#o#ooo#o#o#o#o#o#o#o#o#o###o#########o#o#o#o#o#o#o#o#o###########.",
    "......................####o#o#o######oo#####o#o#ooooooo#ooo#ooo###o#o#o#o#o#o#o###ooooooooooooo#o#o#####o######.",
    "......................#####o#o#############o#o#o#ooo#o#o#o#o#o###o#o###o###o###o#o#o#o#o#o#o#o#o###o############",
    ".....................#####o#o#o###########o#o#o#oooooooooooooo##o#ooo#o#o#o#o#o#ooooo#o#o#o#o###o#o#o#o#o#o#####",
    ".....................######o#o#o#o#o#####o#o#o#ooooo#o#o#o#o#o#ooooooo###o###o###o#o#o###o###o###o#o############",
    ".....................#####o#o#ooo#o#o###o#o#o#ooooo#ooo#ooo#o#ooo#o#ooo#o#o#o#o#ooooo#o#o#o#o#o#o#ooo###o######.",
    ".....................####o#o#ooooooo#o#o#ooooooo#ooo#o#####o#o#o#####o#o###o###o#o#o#o#o#o#o#o#o#o#o###########.",
    "..................########ooooooo#o#o#o#ooooo#ooo#oo###ooo####oo####o###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#####..",
    "................#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o###o#o#o###o#######o###########...",
    "..............##########ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#########o#o#ooooooo#o#o#o#o#o#o#o#o###o#####....",
    "............###########ooo#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "..........##########o#o#o#ooo#ooo##oo#o#o#ooo##oo#ooooooooooooo#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o##o##o#####....",
    ".........########o#o#o#ooo#o#o#o###o#o#o#o#######ooooooooooooooo#o###o###o#o#o#o#o###########o#####o#o######....",
    "........########o#o#o#o#ooo#o#o#o#o#o#o#o#########ooooooooooooooooo#o#ooo#o#o#o#o#############o##oo#o#o#####....",
    "........#####o#o#o#ooo#o#o###o###o#o#o#o#o###o###ooooo#o#o#o#ooooooo###o#o#o#o#o#################o#o########....",
    ".......#####o#o#o#ooooooo##oo#oo##o#o#o#o#o#o#o##oooo#ooo#ooo#ooooooo#ooo#o#o#o###o#o#o#o#o#####o#o#o#o#####....",
    ".......####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#########o#####o############....",
    ".......#####o#ooooo#ooo#o#o#ooooooooooo#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#######....",
    ".......####o#ooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#ooo#o#o###o###o#o#o###o###o#o#############################.....",
    ".......#####oooooooooooo##ooooooooooooooo#o#o#o#ooooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".....######o#o#o#o#o#o###o#ooo#o#o#o#ooooo#o#o#o#ooo#o#o#o###o#o#o#o#o#################o##################......",
    "....########ooo#ooo#oo##o#ooooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o#oo##o###o#ooooo#ooo#o#o#o#o######.......",
    "...########o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o############........",
    "...#####o#o#oooo##o###o#o#ooooooo#ooo#ooooo#o#o#o#oo#######oo#ooo#o#o#o#o#ooo#o#ooo#o#o#o#o#o#o#o######.........",
    "..#####o#o#o#o###o#o###o#ooooo#o#o###o#o#o#o#o#o#o###########o#o#o###o###o###o###o####################..........",
    "..####o#o#o#o#o#o#o#o#o#o#ooooo#ooo#ooo#oo#oooo#o#o###########o##oo#o#o#o#o#o#o#ooo#o#o#o#o###o#o#####..........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#######o#o#o#####o#o###o#o###o#o############..........",
    ".#####o#ooooooooooo#o#o#o#o#o#######oooo##o#o#o#o#o#o#o#o#oo#####oo#o#o#o#o#o###o#o#####o#####o#o#####..........",
    ".######ooo#o#o#o#ooo#o#o#o#o#########o#######o###########o#######o###o###o############################..........",
    ".#####o#ooo#ooo#ooooo#o#o#o#o#############o#o#o###o#o#o#o#o#o#o#o#o#######o#####o#o##################...........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#######################################################...........",
    ".#####ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#############............",
    "#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####o########################################################..............",
    "######o#ooo#ooo#ooo###o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#########..................",
    "#####o#o#######o#o#####o#o#o#o###o#o#o#o#o#################################################.....................",
    "####o#o#########o#####ooo#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############......................",
    "#####o#o#############o#o#o#######o#o#####o################################################......................",
    ".#####o#o#o#oo#####oooo#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o###o############################.......................",
    ".########o#o#o###o#o#o#o#o#############o###########o####################################........................",
    "..######o#o#o#o##oo#o#o#o#o#o#o#o###########o#o################################...####..........................",
    "...####o#####o#o#o###o###o###################o################################..................................",
    "...#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#################......########....................................",
    "....#############o#o#o#o#####o#############o#################...................................................",
    "....####o#o#o#o#o#o#o#o#o#ooo#ooooo#o#o#o##################.....................................................",
    "....#############o###o###########o###o##########................................................................",
    "....####o#o#o#o#o###o#o##oo#o#o#o#o#o#o########.................................................................",
    "....#####o####################################..................................................................",
    "....####o#o#o#o#o#o#o#ooo#o#################....................................................................",
    "....#####o###############o#################.....................................................................",
    ".....#####o#o#o#o#o#o#o#o#################......................................................................",
    ".....######o#o#o#o#o###o#######...######........................................................................",
    "......######o#o#o#o#o#o#######..................................................................................",
    ".......######################...................................................................................",
    "........####################....................................................................................",
    "..........#################.....................................................................................",
    "...........##############.......................................................................................",
    ".............######............................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 23, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const rattle=pulse(t,3,10,11,16)+.57*pulse(t,16,20,21,25);
    paint(bone);
    stretch(crust,31,85,1+.034*rattle,1+.057*rattle,2,-3);
    for(const [x,y,start] of [[42,54,3],[74,37,10],[94,19,17],[102,47,23]]){
      if(t>=start&&t<=start+7)glint(x+2,y-3,t-start<4?6:3);
    }
    return canvas;
  };
})();
return friedchicken_mono;
},
function(){
const cupnoodles_mono = (() => {
  // カップ麺　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const cup = { x: 2, y: 1, rows: [
    ".................................................###################.................................................",
    ".......................................#######################################.......................................",
    ".................................###################################################.................................",
    ".............................###########################################################.............................",
    ".........................########################ooooooooooooooooooo########################.........................",
    ".....................##################ooooooooooooooooooooooooooooooooooooooo##################.....................",
    "...................##############ooooooooooooooooooooooooooooooooooooooooooooooooooo##############...................",
    "................############oooooooooooooooooo#########################oooooooooooooooooo############................",
    "..............##########ooooooooooooo###########################################ooooooooooooo##########..............",
    "............#########oooooooooo#######################################################oooooooooo#########............",
    "..........########ooooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooooooooo########..........",
    ".........#######ooooooo#######################################################################ooooooo#######.........",
    ".......#######oooooo########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########oooooo#######.......",
    "......######oooooo#################################################################################oooooo######......",
    ".....#####oooooo####o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####oooooo#####.....",
    "....#####ooooo#############ooo#############ooo###########ooooo#############o##############ooo##########ooooo#####....",
    "...#####oooo########o####oo#oooo####o####oo#ooo#####o###ooo#ooo#o###o###ooo#ooo#o###o###ooo#ooo#o###o####oooo#####...",
    "..#####oooo#####o#######oo#o#o#oo######ooo#o#o#oo######o#o###o#o#######o#o#o#o#o#######o#o#o#o#o##########oooo#####..",
    "..####oooo##o##ooo#####oo#o###ooooooooooo#o###oooo####ooo#####oooo####ooo#o#o#ooooooooooo#####ooo#####o#o##oooo####..",
    ".####oooo########oo##############o#o#o#o#######o#oo####o#######o#oo####o#######o#o#o#o#o#######o#o##o#######oooo####.",
    ".####ooo####o####o#ooooo####o####o##########o####o#oooo#o###o###o##ooo##o###o###o#######o###o###o#ooooo#o####ooo####.",
    "####oooo##########oo#o#oo#########oooooo##########oo#o#o#########ooo#ooo#########ooooooo#########o#o#o#o#####oooo####",
    "####ooo###o#o#o##oooo#oooo##o####oooo#oooo##o#o#ooooo#ooo#o#o#o#o#ooo#ooo#######o#ooo#ooo###o###o#oo##ooo#o###ooo####",
    "####ooo#########oo#######ooo##oooo#o#o#o#ooo###o#o#####o#o#####o#o#####o#ooooooo#o#o#o#o#oo###oo#o#####o######ooo####",
    "####ooo#####o#oo#o##o####oo#o###oo######ooo#o###oo##o###ooo##o##o###o###ooo#ooo#o#######ooo#####o###o###o#####ooo####",
    "#####ooo#####o##o############oo##############ooo#########o#ooooo#########o###############o#oooo##############ooo#####",
    ".####ooo####o##ooo##o#o#o##oo#ooo###o#o#o##oo#ooo###o#o#o#ooo#ooo#o#o#o#o#ooooooo#o#o#o#o#ooo#ooo#o#o#o#o####ooo####.",
    ".####oooo####o###oo#######oo#o#o#oo######ooo#o#o#oo######o#o###o#o#######o#o#o#o#o#######o#o#o#o#o##########oooo####.",
    "..####oooo#######ooo####ooo#o###ooooooooooo#o###oooo####ooo#####oooo###oooo#ooo#ooooo#ooooo#####ooo#o######oooo####..",
    "..#####oooo########ooooo#o#######o#o#o#o#o#######o#oo####o#######o#oo####o#######o#o#o###o#######o#o######oooo#####..",
    "...####ooooo#######oo#o#o###o#o#o##o########o#o#o##o#oooo#o#o#o#o#o##ooo##o#o#o#o#o###oo##o#o#o#o#o######ooooo#####..",
    "...######o#ooo#######o#o#oo#########oooooo##########oo#o#o#########ooo#ooo#########ooo#ooo#############ooo#o#######..",
    "...#######o#oooo########oooo######ooooo#oooo####o#ooooo#ooo#o###o#o#ooo#ooo#######o#ooo#ooo#o#########ooooo########..",
    "...########o#ooooo#########ooo##oo#o#o#o#o#ooo###o#o#####o#o#####o#o#####o#ooooooo#o#o###o#########o#ooo#o#########..",
    "....####o####ooooooo############o#oo######ooo#ooo#oo##o#o#ooooooo#o###o###ooo#ooo#o##############ooooooo####o#####...",
    "....#####o#####o#oooooo######################o#o#o#########o#o#o#o#########o#o#o###############ooooo#o############...",
    "....####ooo######oo#ooooooo###################o#o###o###o###ooo#o###o#####################o#o#ooooo#######o#o#####...",
    "....#####o#o#o#######o#ooooooo########################################################oooooo#o#o#######o###o######...",
    "....#####ooooooo#######oooooooooooooo###########################################oooooooooooooo########o#o#o#o#####...",
    "....#####o#o#o#o#o#########o#o#ooooooooooooooo#########################ooooooooooooooo#o#o########################...",
    ".....####oo#ooo#ooo#o###########ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#oo##########o#o#o#o#o#o#o####....",
    ".....####o#o#o#o#o#oooooo############o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#############o#o#o#o###o###o#####....",
    ".....####o##ooooooooooooooooo#################ooooooooooooooooooooooooo#################ooo#o#o#o#o#o#o#o#o#o####....",
    ".....########o#o#o#oooooooooooooo####################################################o#o#o#o#o#o#o###############....",
    ".....###########ooo#ooooooooooooooooooo#######################################ooooooooooooo#o#o#o#o#o#o##########....",
    ".....############o#oooooooooooooooooooooooooooooo###################oooooooooo#o#o#o#o#o#o#o#o#o#o#o#############....",
    ".....#######o######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#########o######....",
    "......################oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o##################.....",
    "......######o###o########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o###o#######.....",
    "......#############o##########oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o##########################.....",
    "......######o#o#o#oooooo############ooooooooooooooooooooooooooooooooooooooooooooo#############o###o###o###o#####.....",
    "......###########o#o#o#o#o#o################oooooooooooooooooooooo#ooo#oo############################o##########.....",
    "......######o###o###ooo#ooo#o#o#######################################################o#o###o###o#o#o###o#######.....",
    "......#############o#o#o#o#o#o#o#o#o###########################################################o#o##############.....",
    ".......#####o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o########......",
    ".......############o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###################o#o###################......",
    ".......#####o###o###ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o###o###o######......",
    ".......############o#ooo#o#o#o#o#o#o###o#o#o#o#o###o###o###o###o###o###o#####o#o#o#o###########################......",
    ".......#####o#o#o#ooooooooooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o###o###o###o########......",
    ".......############o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#########################################......",
    "........########o###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####.......",
    "........###########o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o######################################.......",
    "........######o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######.......",
    "........###########o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o########################################.......",
    "........########o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####.......",
    "........###########o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o######################################.......",
    "........######o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######.......",
    ".........##########o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o########################################.......",
    ".........#######o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########........",
    ".........##########o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#####################################........",
    ".........#####o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######........",
    ".........##########o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#######################################........",
    ".........#######o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########........",
    ".........##########o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#####################################........",
    "..........######o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####.........",
    "..........#########o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o######################################.........",
    "..........######o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######.........",
    "..........#########o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o####################################.........",
    "..........######o#o##oooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#####.........",
    "..........###############o#o#o#o#o###o###o###o###o###o###o###o###o###o######################################.........",
    "..........######o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#######.........",
    "...........########o###########o#o#o###o###o###o###o###o###o###o###o###o###################################..........",
    "...........#######oooooo############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o###o####..........",
    "...........####o#####o#o#o###############o###o###o###o###o###o###o###o#####################################..........",
    "...........#####o#######ooo#o###################o#o#o#o#o#o#o#o#o#o#o###################o###o#######o######..........",
    "...........######o#########o#o#o#o#################################################################o#######..........",
    "...........#####ooooo#########ooo#o#o#o#######################################o#o#o#o#o#########o#o#o######..........",
    "............#####o#ooooo#############o###o###o#######################o#######################o#o#o########...........",
    "............####ooo#ooooooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############oo#o#o#o#o#o#####...........",
    "............#####o#oooooooooooo######################################################o#o#o#o#o#o#o#o######...........",
    "............#####ooooooooooooooooooo###########################################oooooooooooo#o#o#o#o#o#####...........",
    "............#####o#oooooooooooooooooooooooooo##########################ooo#ooo#o#o#o#o#o#o#o#o#o#o########...........",
    "............#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####...........",
    "............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o########...........",
    ".............#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o########............",
    ".............############ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#####............",
    ".............#####o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####oo######............",
    ".............######o###o#o######oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#######o#o#####............",
    ".............#####o#o#oooooooo#######oooooooooooooooooooooooooooooooooooooooooooooooo#######o#oooooo#####............",
    ".............##########ooooooooooo##########oooooooooooooooooooooo#ooo#ooo#ooo#############oooo##o#o#####............",
    "..............####o#o#ooooooooooooooooo##################ooooooooo##################o##oooooo###ooo#####.............",
    "..............#####o###o#o#o#ooooooooooo#ooooooo###########################o#o#o#oooooo##########o#o####.............",
    "..............####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#####.............",
    "..............#########o#o#o#ooooooooo#o#o#ooo#o#ooooooooooooooooooooooooo###o###o######################.............",
    "..............########ooooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o###o#####o#####.............",
    "..............#####o#####o#o#ooooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o######.............",
    "..............#####ooo######ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#######o#o#o#####.............",
    "...............####oooooo#######oooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o#o#####..............",
    "...............#####ooooooooo########oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########ooooo#o#o#o#o####..............",
    "...............####ooo#ooooooooooo###########ooo#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#####..............",
    "...............####oooo#oooooooooooooooo###################################oooooooooooooooo#o#o#o######..............",
    "...............#####oooooo#ooooooooooooooooooooooooo############oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####..............",
    "................#####oooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####...............",
    "................######oooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######...............",
    ".................######oooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#ooooooooo#o#o######................",
    "..................#######ooooooooooooooooo#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    "...................########oooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo########..................",
    "....................##########oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o##########...................",
    ".....................##############oooooooooooooooooooooooooooooooooooooooooooooooo##############....................",
    ".......................#################oooooooooooooooooooooooooo#ooo#ooo#oo##################......................",
    "..........................##########################ooooooooooooo###########################.........................",
    ".............................#############################################################...........................",
    "................................######################################################...............................",
    ".....................................############################################....................................",
    ".............................................############################............................................"
  ] };

  const foil = { x: 2, y: 1, rows: [
    ".............................................###########################.............................................",
    ".....................................###########################################.....................................",
    "...............................##############oooooooooooooooooooooooooo###############...............................",
    "...........................##########ooooooooooooooooooooooooooooooooooooooooooo##########...........................",
    ".......................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.......................",
    "...................#######oooooooooooooooooooo#########################oooooooooooooooooooo#######...................",
    ".................#####ooooooooooooooo########+++++++++++++++++++++++++++########ooooooooooooooo#####.................",
    "..............#####oooooooooooo#####+++++++++o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++#####oooooooooooo#####..............",
    "............#####oooooooooo###++++++o#o#o#o#o#++++++++++++++++++++++++++o#o#o#o#o++++++####ooooooooo#####............",
    "..........####ooooooooo###++++#o#o#o+++++++++++++++++++++++++++++++++++++++++++++o#o#o#++++###ooooooooo####..........",
    "........#####ooooooo###++#ooo#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo#oo++###oooooooo####........",
    ".......####oooooo###++#o#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#o#++###oooooo####.......",
    "......###oooooo##++#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#++##ooooo####......",
    ".....###oooooo#++o#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#o++#ooooo####.....",
    "....###ooooo##+oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#+##ooooo###....",
    "...###oooo##+o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o+##o#o####...",
    "..###ooooo#+o#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o+#ooooo###..",
    "..###ooo##+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++##ooo###..",
    ".###ooooo#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooooo###.",
    ".###oooo#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o#o####.",
    "####oooo#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#oooo####",
    "#####ooo#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooo#####",
    "####ooooo#+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#ooooo####",
    "#####o#o##++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++##o#o#####",
    "#####ooooo#++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++#oooooo####",
    "######oo#oo#++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++#oo#oo######",
    "#####o#ooooo##++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo++##ooooo##o####",
    ".####o###o#o#o#++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo++#o#o#o########.",
    ".####oo###ooooo##+++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo+++##ooooo##oo#####.",
    "..###########ooo####+++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo+++####ooo#####o#####..",
    "...#####oo####oooooo###+++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++ooooo+++###oooooo#####oo####...",
    "...######o#o#####o#o#o####++++ooooooo+++++++++++++++++++++++++++++++++++++++++++oooooo+++++####o#o#o#####o########...",
    "....#####oo########ooooooo####+++++++ooooooooo+++++++++++++++++++++++++oooooooooo++++++####ooooooo######o#o######....",
    ".....######o#o#o######oo#ooo#oo#####+++++++++############################++++++++#####oo#ooo#oo########o#o######.....",
    ".......#######ooo#o#######oooooooooo#############################################oooooooooo######oo#o#o#######.......",
    "........#######o#o###o#########o#o#o#o#o#o###+++++++++++++++++++++++++++###o#o#o#o#o#o#########o#o#o#########........",
    "..........########o#o#ooo#o##########oooooo##++ooooooooooooooooooo++++++###ooooo##########o#o#o#ooo########..........",
    "...........##########o#o#o#o#o###############++oooooooooooooooooo+++++++###############o#o#o###o##########...........",
    ".............##########oo#o###o#ooo#o########++ooooooooooooooooo++++++++########o#o#o#o#o#o#o###########.............",
    "...............############o#o#o#o#o#o#o#o###++o#o#o#o#o#o#o#o#o#o#o#o++###o#o#o#o###o#o#o############...............",
    "..................##############ooo#o###o#o##++ooooooooooooooo++++++++++####o#o#o#o#o##############..................",
    "....................#################o#o#o###++oooooooooooooo+++++++++++###o#o#o#################....................",
    "........................#####################++ooooooooooooo++++++++++++#####################........................",
    "...........................##################++oooooooooooo+++++++++++++##################...........................",
    "................................#############++oo#oooooooo++++++++++++++#############................................",
    ".....................................########++oo##oooooo++++++++++##+++########.....................................",
    "..........................................####+++o##oooo++++++++###+++++####.........................................",
    "..........................................####++++oo###+++++#####+++++++####.........................................",
    "...........................................####++++ooo#######+++++++++++###..........................................",
    "............................................####+++++++++++++++++++++++####..........................................",
    ".............................................####+++++++++++++++++++++####...........................................",
    "..............................................####++++++++++++++++++#####............................................",
    "...............................................#####++++++++++++++######.............................................",
    "................................................########+++++++########..............................................",
    ".................................................#####################...............................................",
    "...................................................#################.................................................",
    ".....................................................############...................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 16, 1, 1);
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

  function resize(part, cx, cy, sx, sy, effect) {
    const w=Math.round(part.rows[0].length*sx), h=Math.round(part.rows.length*sy);
    const left=cx+Math.round((part.x-cx)*sx), top=cy+Math.round((part.y-cy)*sy);
    for(let j=0;j<h;j++){
      const v=Math.floor((j+.5)*part.rows.length/h), row=part.rows[v];
      for(let i=0;i<w;i++){
        const u=Math.floor((i+.5)*row.length/w);
        if(row[u]!=='.') effect(part.x+u,part.y+v,row[u],left+i,top+j);
      }
    }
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
    const t=frame%62,peel=pulse(t,4,20,31,47);
    paint(cup);
    resize(foil,60,5,1,1-.53*peel,(x,y,c,X,Y)=>{
      const d=x+y;
      const silver=y>=36?4:d<41?7:d<48?3:d<67?0:d<75?4:d<80?1:d<90?5:d<109?3:6;
      dot(X,Y,c==='+'?shade(X,Y,silver):c);
    });
    if(peel>.25){
      const y=45-R(22*peel);
      stroke(46,y-6,74,y-6,3);
      stroke(47,y-6,73,y-6,1,'o');
      stroke(49,y-4,71,y-4,0,'o');
    }
    return canvas;
  };
})();
return cupnoodles_mono;
},
function(){
const natto_mono = (() => {
  // 納豆　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tray = { x: 0, y: 12, rows: [
    ".........#######################################################################################################.........",
    ".......###########################################################################################################.......",
    ".....###############################################################################################################.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "...####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####...",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".###ooooooooooooooooooooooooooooooo########oooooooooooooooooooo#########ooooooooooooooooooooooooo#########ooooooooooo###.",
    ".###ooooooooo##########################o###########################o########################################ooooooooo###.",
    "###ooooooo########################o#o#o#o#o###################o#o#o#o#o#o#######################o#o#o#o#o######ooooooo###",
    "###oooooo####o#####o#o#o#####o###o#o#o#o#o#o###o#####o###o###o#o#ooooo#o#o#######o###o#####o#####o#ooo#o#o######oooooo###",
    "###ooooo####o###o#o#o#o#o#o#####o#ooooooooo#o#####o#o#o#o#o###ooooooooo#ooo###o#o#o#o#o#o#####o#ooooooo#o#o#o####ooooo###",
    "###ooooo###o###o###ooo#o#o#o###o#ooooo#ooo#o#######ooo#o#o####oooooooo#o#o#####ooooooooo#######ooooooo#ooo#o#####ooooo###",
    "###ooooo##o###o#ooooooooo#ooo#o#ooooo#o#o#o#o#o#o#ooooo#o###o#ooooooo#ooo###o#ooooooooooo#o###ooooooo#o#o#o#o####ooooo###",
    "###oooo##o###o#ooooooo#ooo#o####oooo#o#o#o#o#####ooooo#ooo###o#o#o#o#o#ooo###ooooooooooo#o###o#ooo#o#o#o#o#o#o####oooo###",
    "###oooo##o##o#ooooooooo#ooo###o#ooo#ooo#ooo###o#ooooo#o#o###o#o#ooo#ooo#o###ooooooo#ooo#ooo###o#o#o#o#o#o#o#o#####oooo###",
    "###oooo##o###ooooo#o#o#o#o#o###ooooo#o#o#o#####ooooo#o#o#o#####o#o#o#o#o###o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o######oooo###",
    "###oooo#####o#ooo#ooo#ooo#oo##ooooo#o#o#o#o###ooooo#o#o#o###o#o#o#ooo#ooo###o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#######oooo###",
    "###oooo##o#o#o#o#o#o#o#o#o#o###ooo#o#o###o###o#ooo#o#o#o#o###o#o#o#o#o#o#####o###o#o#o#o#o###o###o###o###o###o####oooo###",
    "###oooo##o##o#o#ooo#ooo#ooo###o#oo######o#####o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#ooo#ooo###o#o#o#o#o#o###o#####oooo###",
    "###oooo##o#####o###o###o###o###################o#o#o###############o###o#######o###o#o#o#o#o###################o##oooo###",
    "###oooo###o#o#o#o#o#ooo#o#o#######o#o#o#######o###########o###############o#####o###########o#################oo##oooo###",
    "###oooo##o###o#o#######ooo#######o###o###o###o#####o#o#######o#######o#######o#######o#######o###o#o#o#o#######o##oooo###",
    "###oooo##oo###o###o#o#o#oooo##o#o#ooooo#o#o####oo#o#ooo#o###o###o#o#ooo#o#o###o###o#o#o#o#o#####o#o#o#o#o#o###o###oooo###",
    "###oooo##o#########o###o#####ooo#ooooooo#o#o#ooo#ooo#o#o#o#####o#o#o#o#o#o#o#######ooooo#o#####o#ooooooooo#o###o##oooo###",
    "###oooo###o#####o#ooooooo#o#o#ooooooooooooo###o#ooooo#ooo#o###o#ooo#ooo#o#o#o###o#ooooooo#o###o#ooooooooooooo##o##oooo###",
    "###oooo##o#######ooooooooo###o#ooo#o#o#o#o###o#ooooo#ooo#o###o#ooooo#ooo#o#o#####ooooooo#o#o#o#ooooooooooo#o#o####oooo###",
    "###oooo##oo###o#oooooooooo##o#o#o#o#o#o#ooo#o#ooooo#ooo#oo##o#ooooo#ooo#ooo###o#ooooo#o#ooo###o#ooo#ooo#ooo#ooo###oooo###",
    "###oooo##o#####o#ooo#o#ooo#####o#o#o#o#o#o###ooooo#o#o#o###o#ooooo#o#o#o#o#o###ooooo#o#o#o#####o#o#o#o#o#ooo#o#o##oooo###",
    "###oooo###o###o#o#o#o#o#o###o#o#o#o#o#o#o###ooooo#ooo#ooo###ooooo#o#o#o#o#o###o#ooo#o#o#o#o###o#o#ooo#ooo#ooo#o###oooo###",
    "###oooo##o#######o#o#o#o#o###o###o#o#o#o#o#o#ooo#o#o#o#o#####ooo#o#o#o#o#o#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o##oooo###",
    "###oooo##oo###o#o#o#ooo#ooo#o#o#o#o#o#o#o###ooo#ooo#ooo#o###ooooooo#ooo#o#o###o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo###oooo###",
    "###oooo##o#####o###o#o#o#o###################o#o#######o###o#ooo#o#o###o#######################o###o###o#o#o#o#o##oooo###",
    "###oooo###o###############o###o#####o#o#o###o#o#############o#o#o#o#o#o#o#####o#o#################o#o#o#o#ooo#o###oooo###",
    "###oooo##o###########o###########o###########o###o###o#######o###o###o###o###########o#o#o#####o#####o#o#o#o#o#o##oooo###",
    "###oooo##oo#####o#o#o#o#o#o#############o#o#####o#o#o#o#o#####o#o#########o#o#####o#ooo#ooo#o###o#########o###o###oooo###",
    "###oooo##o#######ooo#o#o#o#########o###########o#ooooooo###o###o###################o#o#o#o#o#######o###o###o######oooo###",
    "###oooo###o###o#ooooo#o#o#o#o###o#o#o#o#o#####o#ooooooooo#o#o#####o#o#o#o#o#####o#ooo#ooo#ooo###o#o#o#o#o######o##oooo###",
    "###oooo##o###o#ooooo#ooo#o#o###o#ooooo#o#o###o#ooooooooooo#o#####o#ooooo#o#####o#ooooo#ooo#o#####ooo#o#o#o#####o##oooo###",
    "###oooo##o##o#ooooo#o#o#o#o###o#ooooooo#oo##ooo#ooo#ooooooo#o###o#ooooooo#o###o#ooooooo#ooo###o#ooooooo#ooo###o###oooo###",
    "###oooo######ooooo#o#o#o#o#####ooooooo#o#o#####o#o#o#o#o#ooo#####ooooooo#o#####ooooo#o#o#o#####ooooo#ooo#o#o###o##oooo###",
    "###oooo#####ooooo#o#o#o#o###o#ooooooo#ooo###o#o#o#o#o#o#o#o###o#ooooo#o#ooo###ooooooo#ooo#o#o#ooooooooooooo#o##o##oooo###",
    "###oooo######ooo#o#o#o#o#o###o#ooo#o#o#ooo###o###o#o#o#o#o#o###ooooo#o#o#o###o#ooo#o#o#o#o###ooooo#o#o#o#o#####o##oooo###",
    "###oooo#####o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo###o#ooo#o#o#o#o###o#ooo#ooo#o#ooooooooo#ooo#ooo#######oooo###",
    "###oooo######o#o#o#o###########o#o#o#o#o#o#####o###o###o#o#o###o#o#o#o#o#o#####o#o#o#o#o#ooo#ooo#o#o#o#o#######o##oooo###",
    "###oooo#####o#o#o#o#o#o#o###o#o#o#ooo#ooo#oo##o###o#o#o#o#o###o#o#o#o#o#o#o###ooo#####ooo###o#o#o#o#o#o#o#o#o##o##oooo###",
    "###oooo##o###o###############o#o#o#o#o#o#o#o#####################o###o###o###o#######oo######o#o#o#o#o###o#####o##oooo###",
    "###oooo##o##o#o#####o#o#######o#o#o#o#o#o#o#########o#o#o#####o#o#######o#o#####o#ooo#o#####ooo#o#o#o#o###o###o###oooo###",
    "###oooo##o#########o#o#o#######o#######################o#######################o##oo###o#######o###############o##oooo###",
    "###oooo###o#####o#ooo#ooo#o####oooooooooooooooo#o#o#ooo#o#o#o###o#o#o#o#######o#ooooooo#o#########o#o#o#######oo##oooo###",
    "###oooo##o#####o#ooooo#o#o#ooo#o#####o#o#o#####ooo#ooooo#o#o###o#o#o#o#o#o###o#ooooooooo#o#######o###o#o#o#####o##oooo###",
    "###oooo##oo###o#ooooooooooooo###o#o#ooo#ooo#o#o#ooooooo#ooo###o#ooooooooo#o#o#ooooooooo#ooo###o#o#ooo#o#o#o###o###oooo###",
    "###oooo##o#####ooooo#o#o#o#o###o##oooo#ooo#o####oooooooo#o#####ooooooooooo###ooooo#o#o#ooo#####ooooooo#o#o#o###o##oooo###",
    "###oooo###o###ooooooooooo#oo##o#ooooooo#o#o###o#ooo#o#ooooo#o#ooooooooooo###o#o#o#o#o#o#o###o#ooooooo#ooo#o#o##o##oooo###",
    "###oooo##o###ooooo#ooo#o#o#o#o##oooooo#o#o#o###ooooo#o#o#o#o#o#ooo#o#o#o#o###o#o#o#o#o#oo####ooooooo#o#o#o#o#o####oooo###",
    "###oooo##oo#o#ooooooooo#ooo###ooooo#ooo#ooo###o#ooo#o#o#o##oooo#ooo#ooo#oo##o#o#ooo#ooo#o###ooooo#o#o#o#o#o#o#####oooo###",
    "###oooo##o#####o#o#o#o#o#o#####ooo#o#o#o#o#o###o#o#o#o#o#o###ooo#o#o#o#o#o#####o###o#o#o#####ooo#o#o#o#o#o#o######oooo###",
    "###oooo###o###ooo#o#o#o#o#o###ooooo#o#o#o#o###o#o#o#o#o#o###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooo###",
    "###oooo##o###o#o#o#o#o#o#o###o#ooo#o#o#o#o#######o###o###o###o#o#o#o#o#o#o###o###o###o#######o#o#o#o#o#o#o###o####oooo###",
    "###oooo##oo###o#o#o#o#o#######o#ooo#ooo#o#o#####o#o#o#o#o#####o#o#o#o#o#ooo###o###o#o#o#o###o#o#o#o#o#o#o#o#o#####oooo###",
    "###oooo##o#####o###############o#o#o###o###########################o###o###o###o###############################o##oooo###",
    "###oooo###o#####o#o#o#o#o#####o#o#o#o#o#o###o#####o#o#o#o#o###o#####o#o#o#o#####o#o#o###o###o#o#o#o#o#o###o###oo##oooo###",
    "###oooo##o#o#######o#o#o#########o###o###############o#########o#o#####o#####o#######o#######o###########o###o#o##oooo###",
    "###ooooo##o#####o###########o###o#o#####o#o#####o###########o#####o#o#####o#o###o#############o#o#o#o#o#o####oo##ooooo###",
    "###ooooo###o#######################o###o###########################o###o#####################################o###ooooo###",
    "###ooooo####o#o###########################################################################################ooo####ooooo###",
    "###oooooo####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo###",
    "###ooooooo#####################################################################################################ooooooo###",
    "####ooooooooo###############################################################################################ooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#######",
    ".########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.",
    ".####o#############################################################################################################o####.",
    ".#####ooo#######################################################################################################ooo#####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "....##################################################################################################################...",
    "....##################################################################################################################...",
    "....###########################################################################################################oo#####...",
    "....#####o#o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#ooo#o####....",
    ".....####o#o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".....#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo#####....",
    ".....######o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "......####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#ooo#####.....",
    "......#####o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "......####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".......#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#####......",
    ".......######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######......",
    "........######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo######.......",
    ".........######o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######........",
    "..........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo######.........",
    "...........####################################################################################################..........",
    "............##################################################################################################...........",
    ".............################################################################################################............",
    "..............##############################################################################################.............",
    "................##########################################################################################..............."
  ] };

  const bean = { x: -13, y: -11, rows: [
    "........#########..........",
    "......#############........",
    ".....####o#o#o#######......",
    "....####o#o#o#o#o#####.....",
    "...##o#o#o#ooo#ooo#o###....",
    "..##o#o#ooooooo#o#o#o###...",
    ".####ooooooooooooooooo###..",
    ".###o#ooooooooo#o#o#o#o##..",
    "###ooo#ooo#ooo#ooooooo####.",
    "####o#o#o#o#o#o#o#o#o#o###.",
    "###o#ooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#ooo#ooo#ooo#o###",
    ".###o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o###",
    "..####o###o#o#o#o#o#o#####.",
    "...####o#####o#o#o###o####.",
    "....####o#o#########o####..",
    ".....####o#o#o#o#o#o####...",
    "......######o#o#o######....",
    "........#############......",
    "..........#########........"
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
    const t=frame%56,lift=pulse(t,3,18,20,39);
    const u=53+R(2*lift),v=50-R(34*lift);
    paint(tray);
    for(const [x,y] of [[38,56],[65,63],[74,51],[51,63]]){
      stroke(x+1,y,u+1,v,0);
      stroke(x,y,u,v,0,'o');
    }
    stroke(24,41,78,51,0,'o');
    stroke(71,51,101,39,0,'o');
    paint(bean,u,v);
    return canvas;
  };
})();
return natto_mono;
},
function(){
const potatochip_mono = (() => {
  // ポテトチップス　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const crisp = { x: -1, y: 13, rows: [
    "..................................................................##########...................................................",
    "...............................................................###############.................................................",
    ".............................................................###################...............................................",
    "...........................................................#######################.............................................",
    "..........................................................###########o#o###########............................................",
    ".........................................................#######o#o#o#o#o#o#o########..........................................",
    "........................................................#######o#o#o#ooooo#o#o########.........................................",
    ".......................................................#######o#o#ooo#ooo#ooo#o########........................................",
    "......................................................#######o#ooooooooooooooooo#o######.......................................",
    ".....................................................#######o#o#ooooooooooo#ooo#o#o#######.....................................",
    "....................................................#######o#ooooooooooooooooooooo#o#######....................................",
    ".................................................#########o#o#ooo#ooo#ooo#ooo#ooo#o#o#######...................................",
    ".........................................##############o#ooooooooooooooooooooooooooo#o#######..................................",
    ".....................................#################o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#######.................................",
    "..................................###################o#ooooooooooooooooooooooooooooooo#o########.................####..........",
    "................................####################o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#########...........##########........",
    "..............................#################o#o#o#ooooooooooooooooooooooooooooooooooo#o##############################.......",
    "............................############o#o#o#o#o#o#ooooooo#ooooooo##oo#ooo#ooo#ooo#ooo#o#o#o############################......",
    "..........................###########o#o#ooo#ooooooooooooooooooo#ooo#ooooooooooooooooooooo#o#o############################.....",
    "........................##########o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#######ooo#o#o#o#o#o#o#o#o#o#o#o#################o#o#o######....",
    ".......................########o#o#o#o#o#o#o#o#ooooooooooooooooo###ooooooooooooooooooooooooo#o#o#o#########o#o#o#o#o#o#####....",
    ".....................#########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....................#######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#ooo####...",
    "...................#######o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo#####..",
    ".................########o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#o#o#o#o#o#o#o#ooo#ooooo#####..",
    "................########o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o#o#o#o#o#o#o###ooo#o####..",
    "...............######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#ooooooo#ooooooo######.",
    "..............######o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o###ooooo#o#####.",
    ".............######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo#ooo#ooo#ooo#ooooooo#o######.",
    "............######o#o#o#ooooooooooo#ooo#ooo#ooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo###o#o#o#o###o#o#ooo#o#o#####.",
    "...........######ooo#oooooooooooooooooooooooooooooooo##o##oooooooooooooooooooooooooooooooooooooo##oo#o#o#o#ooooooooooooo#o####.",
    "..........######o#o#o#ooooooooooo#ooo#ooo#ooooooo#ooo#####ooo#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooooo#o#o#####.",
    ".........######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###o#ooo#ooo#ooo#ooooooo#o#o#####",
    "........######o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooooooooo###ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######",
    ".......######ooo#ooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooo##oooooooooooooooooooooooooooo#ooooo#o#o#o#####",
    ".......#####o#o#o#ooooooo#ooooooooooo#ooo#ooo#o#o#o#o##oo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######",
    "......#####o#o#oooooooooooooooooooooooooooooo##ooo#o##oooooooooooooooooooo#ooo#o##oooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#o####.",
    ".....#####o#o#o#ooooooo#ooo#ooooo###ooo#ooo#oo#######oo#ooo#ooo#ooo#ooo#oo#######oo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#####.",
    ".....#####oo#ooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooo#ooo#o#o#o####.",
    "....######o#o#ooooooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#####.",
    "....#####o#ooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#ooo#ooooooo#ooo#o#o#o######.",
    "...#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo###o#o#o#o#o#ooooo#o#ooo#o#o#o#####.",
    "...####o#oooooooooooo###ooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo##o##ooooooooooo#ooo#ooooooo#o#o######.",
    "..######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o####..",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooo#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#####..",
    ".#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#ooo#o#o#o#o######..",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#o#o####...",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#####...",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o#o######...",
    "####o#o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooo#o#ooo#ooo#ooo#ooooooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o####....",
    "#####o#ooooooooooooooooooooo##ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#####....",
    "####o#ooo#ooo#ooo#ooo#ooo#####ooooooooooo#o#o#o#o#o#o#o#o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#####.....",
    "#####o#ooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooooo#o#o#o######.....",
    "####o#ooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#ooo#o#o#o#o#o####......",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###oooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#ooo#####......",
    "####o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#####.......",
    "####oo#ooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooooo#ooo#ooo######.......",
    "######o#o#ooooo#ooo#ooo#ooo#ooo#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#ooo#o#o#o#o#o######........",
    "#####ooo#oooooooooooooooooooooo##ooo#o##oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#ooo#######........",
    "######o#o#o#ooooo#ooo#ooo#ooo#oo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oooooo##o###ooo#ooooooo#ooo#ooo#o#####..........",
    "######o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooo#o#####o#o#o#ooo#o#o#o#o#o#o######..........",
    ".####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#ooo#ooo#o######...........",
    ".#####o#o#o#o#o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    ".######ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.............",
    "..####o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..####oo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...............",
    "..######o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "...####ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.................",
    "...#######o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##########..................",
    "....#####o#o#o#o#ooo#ooo#ooo#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o########...................",
    "....########o###o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o##########....................",
    ".....####o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#########......................",
    ".....#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#########.......................",
    "......#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o########.........................",
    "......######o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o#######...........................",
    ".......######o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o#o#########............................",
    "........######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###########.............................",
    ".........######o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#ooo#######o#o#o########...............................",
    "..........######o###o###o#o#o#####o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o###o#o###########o#########.................................",
    "...........########o#o#o#o#o#######o#o#ooo#ooo##o##ooo#ooo#ooo#o#o#ooo#########o#o#o#########..................................",
    "............##########o###o#o#######o#o###o###o###o#o#o###o###o#o#o###########o############....................................",
    ".............########o#o#o#o#o###########ooo#o#o#o#o#o#o#ooo#ooo###########o#o#o#########......................................",
    "...............#########o###o###o#############o#o#o#o#o#o###############o###o##########........................................",
    "................###########o#o#o#o#o#################################o#o#o#o#########..........................................",
    "..................############o###o###o###########################o###o############............................................",
    "....................#############o#o#o#o#o#o#o#############o#o#o#o#o#o############.............................................",
    "......................##################o###o###o###o###o###o###o###############...............................................",
    "........................#############################o#o#o###################..................................................",
    "...........................################################################....................................................",
    "..............................##########################################.......................................................",
    "...................................##################################..........................................................",
    "..........................................######################..............................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 19, 1, 1);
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
    const a=(frame%56)*PI/28;
    paint(crisp,0,0,(x,y,c)=>{
      const u=(x-60)/2.3;
      const curl=4.2*(u/24)**2*sin(a+u/15);
      const bend=R(2.3*(curl+cos(a)*(1-(u/25)**2)));
      dot(x,y+bend,c);
    });
    return canvas;
  };
})();
return potatochip_mono;
},
function(){
const chococornet_mono = (() => {
  // チョココロネ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tip = { x: -1, y: 48, rows: [
    "....................#########...............",
    ".................################...........",
    "...............####################.........",
    "..............######################........",
    ".............#######o#o#o#o#o#o#######......",
    "...........######o#o#o#o#o#o#o#o#o#####.....",
    "..........######o#o#o#o#o#o#o#o#o#o#####....",
    ".........#####ooooooooooooooooooooooo####...",
    "........####o#o#ooooo#o#o#o#o#o#o#o#o####...",
    ".......####oooooooooooooooooooooooooooo###..",
    "......####o#ooooooo#ooo#ooo#ooo#ooo#ooo####.",
    "......###ooooooooooooooooooooooooooooooo####",
    ".....###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "....####ooooooooooooooooooooooooooooooooo###",
    "...####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "...###ooooooooooooooooooooooooooooooooooo###",
    "..####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..###oooooooooooooooooooooooooooooooooooo###",
    ".####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    ".####ooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "####o###o###o###o###o###o###o###o#####......",
    ".####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o####......",
    ".#####o###o###o###o###o###o###o######.......",
    ".####ooo#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..######o###o###o###o###o###o######.........",
    "...####o#o#o###o###o###o###o######..........",
    "....########o#o#o#o#o############...........",
    ".....####o#o#o#o#ooo#o#o#o#####.............",
    "......########################..............",
    ".......######################...............",
    "........###################.................",
    "..........###############...................",
    ".............########......................."
  ] };

  const second = { x: 10, y: 35, rows: [
    "........................#########..................",
    ".....................###############...............",
    "...................###################.............",
    "..................######################...........",
    "................######o#o#o#o#o#o########..........",
    "...............######o#o#o#o#o#o#o#o######.........",
    "..............######o#o#o#o#o#o#o#o#o#o####........",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "............####oooooooooooooooooooooooooo###......",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "..........####o#ooo#ooooooo#ooo#ooo#ooo#ooo####....",
    ".........####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o####...",
    "........####ooooooooooooooooooooooooooooooooo####..",
    "........###o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".......####ooooooooooooooooooooooooooooooooooo###..",
    "......####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".....####ooooooooooooooooooooooooooooooooooooo####.",
    ".....####ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "....####ooooooooooooooooooooooooooooooooooooooo###.",
    "....###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "...####oooooooooooooooooooooooooooooooooooooooo####",
    "...####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..####ooooooooooooooooooooooooooooooooooooooooo####",
    "..####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "..###oooooooooooooooooooooooooooooooooooooooooo###.",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooooooooooooooooooooooooooo###.",
    ".####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "#######o#o#o###o###o###o###o###o###o###o####.......",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".####o###o###o###o###o###o###o###o###o#####........",
    ".###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    ".######o###o###o###o###o###o###o###o######.........",
    ".#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..###o#o#o###o###o###o###o###o###o######...........",
    "...###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "...########o##########################.............",
    "....####o#ooooo#o#o#o#o#o#o#o#o#o####..............",
    ".....##########o#o#o#o#o############...............",
    "......######o###o###o###o###o######................",
    ".......###########################.................",
    "........######o#o#o#o#o#o#######...................",
    ".........######################....................",
    "..........###################......................",
    "............###############........................",
    "................#######............................"
  ] };

  const third = { x: 22, y: 23, rows: [
    "............................#########......................",
    "..........................###############..................",
    ".......................####################................",
    "......................#######################..............",
    ".....................#######o#o#o#o#o#o########............",
    "...................######o#o#o#o#o#o#o#o#o######...........",
    "..................######o#o#o#o#o#o#o#o#o#o######..........",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "................####ooooooooooooooooooooooooooo####........",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "..............####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####......",
    ".............####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o####.....",
    "............####ooooooooooooooooooooooooooooooooooo####....",
    "............###o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###....",
    "...........###o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####...",
    "..........####oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    ".........####oooooooooooooooooooooooooooooooooooooooo####..",
    ".........####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "........####oooooooooooooooooooooooooooooooooooooooooo####.",
    ".......####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooo###.",
    "......#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "......###oooooooooooooooooooooooooooooooooooooooooooooo####",
    ".....####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".....###ooooooooooooooooooooooooooooooooooooooooooooooo####",
    "....####oooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "....###oooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...####o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "#####o###o###o###o###o###o###o###o###o###o###o#####........",
    "####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    ".######o###o###o###o###o###o###o###o###o###o######.........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".####o###o###o###o###o###o###o###o###o###o#######..........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "..#####o###o###o###o###o###o###o###o###o#######............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "..#######o###o###o###o###o###o###o###o###o####.............",
    "...#####o#o#o###o###o###o###o###o###o###o####..............",
    "....#######o################################...............",
    "....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####................",
    ".....##########o#o########################.................",
    "......######o###ooo#ooo#ooo#o###o#######...................",
    ".......################################....................",
    "........####o#o#o#o#o#o#o#o#o#o#o#####.....................",
    ".........############################......................",
    "..........##########o###o###########.......................",
    "...........#######################.........................",
    ".............###################...........................",
    "...............###############.............................",
    "....................#####.................................."
  ] };

  const fourth = { x: 40, y: 14, rows: [
    "................................#########........................",
    ".............................################....................",
    "...........................####################..................",
    ".........................########################................",
    "........................#######o#o#o#o#o#o#########..............",
    "......................######o#o#o#o#o#o#o#o#o#######.............",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#####............",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..................####oooooooooooooooooooooooooooooo#####........",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "................####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.......",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "..............####oooooooooooooooooooooooooooooooooooooo####.....",
    "..............###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".............###o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo####....",
    "............#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...........####oooooooooooooooooooooooooooooooooooooooooooo###...",
    "...........####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".........####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".........###oooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "........#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........###oooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".......####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "......####oooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".....####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "....#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "....###oooooooooooooooooo#oooooooooooooooooooooooooooooooooooo###",
    "....###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "...####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "#######o###o###o###o###o###o###o###o###o###o###o###o####.........",
    "####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".####o###o###o###o###o###o###o###o###o###o###o###o#####..........",
    ".###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".######o###o#o#o###o###o###o###o###o###o###o###o######...........",
    ".#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "..###o###o###o###o###o###o###o###o###o###o###o#######............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "..#####o#o#o###o###o###o###o###o###o###o###o#######..............",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    "...######o#o#o###o###o###o###o###o###o###o###o###................",
    "....####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "....#########o##################################.................",
    ".....#####o###ooo#o###o###o###o###o###o###o####..................",
    "......###########o#o##########################...................",
    ".......###o#o#o#o#ooooooooooooooo#o#o#o######....................",
    ".......#####################################.....................",
    "........######o###o###o###o###o###o#######.......................",
    ".........################################........................",
    "..........######o#o#o#o#o#o#o#o#o#######.........................",
    "............##########################...........................",
    ".............########################............................",
    "...............###################...............................",
    "..................##############.................................",
    "......................#####......................................"
  ] };

  const mouth = { x: 55, y: 10, rows: [
    "...................................##########..........................",
    "...............................##################......................",
    ".............................######################....................",
    "............................#########################..................",
    "..........................########o#o#o#o#o#o#o########................",
    ".........................######o#o#o#o#o#o#o#o#o#o#######..............",
    "........................######o#o#o#o#o#o#o#o#o#o#o#######.............",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".....................####oooooooooooooooooooooooooooooooo####..........",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####........",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".................####oooooooooooooooooooooooooooooooooooooooo####......",
    "................####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "...............####ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo####.....",
    "..............####o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooo####...",
    ".............###o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "............####ooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...........#####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "...........###oooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "..........####o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".........####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "........####ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".......###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "......####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".....####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "....####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "...#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "...###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "..####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o######..........",
    ".####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".###o###o###o###o###o###o###o###o###o###o###o###o###o###o###...........",
    ".####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o####............",
    ".####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "..######o###o###o###o###o###o###o###o###o###o###o###o#####.............",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..####o#o#o###o###o###o###o###o###o###o###o###o###o#####...............",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "...#####o#o#o###o###o###o###o###o###o###o###o###o######................",
    "...####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "....########o########################################..................",
    ".....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".....###########o##################################....................",
    "......#####o###o#o#o###o###o###o###o###o###o######.....................",
    ".......#############o#o##########################......................",
    "........#####o#o#o#o#o#ooooooooooooo#o#o#o######.......................",
    ".........######################################........................",
    "..........#####o###o###o###o###o###o###o#####..........................",
    "...........#################################...........................",
    "............#######o#o#o#o#o#o#o#o#o#######............................",
    ".............############################..............................",
    "...............########################................................",
    "................#####################..................................",
    "....................##############.....................................",
    ".........................####.........................................."
  ] };

  const chocolate = { x: 70, y: 21, rows: [
    "........................#######........................",
    ".....................#############.....................",
    "..................###################..................",
    ".................#####################.................",
    "...............#########oooooooo########...............",
    "..............#######ooooooooooooo#######..............",
    ".............######ooooooooooooooooo######.............",
    "............#####ooooooo#o#o#o#ooo#o#######............",
    "...........#####ooooooooooooooooooooooo#####...........",
    "..........#####ooooo#ooo#ooo#ooo#ooo#ooo#####..........",
    ".........#####oooooooooooooo#oooooooooooo#####.........",
    "........#####ooooo#o#o#############o#o#o#o#####........",
    "........####ooooooooo#######o#######ooooooo####........",
    ".......#####oooo#ooo#################ooo#oo#####.......",
    "......#####ooooooo####o#o#o#o#o#o#o####ooooo#####......",
    "......####oooo#o#########################o#o#####......",
    ".....#####oooooo####o###o###o###o###o####oooo#####.....",
    ".....####ooo#oo###########################oo#o####.....",
    "....#####oooooo###o#o#o###o#o#o#o#o#o#o###oooo#####....",
    "....####oooo#o#############################o#o#####....",
    "...#####ooooo###o###o###o###o###o###o###o###ooo#####...",
    "...####ooooo#################################ooo####...",
    "...####ooooo####o#o###o###o#######o#o#o#o####ooo####...",
    "..####oooo#o#################################o#o#####..",
    "..####ooooo#####o#######o#o#o###########o#####o#o####..",
    "..####oooo#################o###################o#####..",
    "..####ooooo###o#######o###o#o#o#o#o#######o###ooo####..",
    ".####ooooo#####################################o#o####.",
    ".####ooooo##o#######o###o#o#o#o#o#o#o#o#o###o###oo####.",
    ".####ooo#o#############o###o###o###o###o#######o#o####.",
    ".####oooo#########o#o#o#ooooooooooo#o#o#o#o#####oo####.",
    ".####ooo##############ooooooooooooo##############o####.",
    "####ooo#o#######o#o#ooooooooooooooo#o#o#o#o#o###ooo####",
    "#####o#o##########oooooooooo###o###o###o###o#####o#####",
    "####ooooo#####o#ooooooooooo#o#o#o#o#o#o#o#o#o###ooo####",
    "#####o#o########oooo##oo#########################o#####",
    "####ooo#####o#ooooo#o#o#o#o#o###########o#o#o###ooo####",
    "#####o#o######oooo#o###o###################o#####o#####",
    "####oooo##o###ooo#o#o#o###################o#o####oo####",
    "#####o#o#####oooo################################o#####",
    "####ooo#####ooooo#o#########################o####oo####",
    "#####o#o######oo#########################o#######o#####",
    "####oooo##o#o#o#oooo######o###o###o###o###o###o##oo####",
    "#####o#o#########ooo#######################o#####o#####",
    "####ooo#####o###oooo####o###o###o###o#######o####oo####",
    "#####o#o#####################o#o#o#o#############o#####",
    "####oooo##o###o#######o###ooo#ooo#ooo#o#####o#o##oo####",
    ".####o#o#################o#o#o#o#o#o#############o####.",
    ".#####o#####o#######o###o#o#o###o###o#######o#########.",
    ".####o#o###############o#o#################o#####o####.",
    ".#####o#o#########o###ooo#o###o###########oo####o#####.",
    ".####o###############o#o#########################o####.",
    "..####o#o###o###o###o#o#o###o###########ooo#o###o####..",
    "..#####o#o###########o###################o#####o#####..",
    "..####o#o#####o###o###o###o###o#######o#o#o#####o####..",
    "..#######o###########################################..",
    "...#####o#o#####o###o###o###o###o###o###o#####o#####...",
    "...####o#o#o#################################o#o####...",
    "...#####o#o#o#####o###o###o###o###o###o#####o#o#####...",
    "....#####o###o###############################o#####....",
    "....######o#o#o#########o###o###o#########o#o######....",
    ".....####o#o#o#############################o#o####.....",
    ".....#####o#o#o###########################o#o#####.....",
    "......#####o#o###########################o#o#####......",
    "......#####oo#o#o#######o###o###o#######o#oo#####......",
    ".......######o#o#o#o#################o#o#o######.......",
    "........####ooo#o#o#o#######o#######o#o#ooo####........",
    "........#####o###o###o###############o###o#####........",
    ".........#####ooo#o#o#o#o#o###o#o#o#o#ooo#####.........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "...........#####ooo#o#o#o#o#o#o#o#o#ooo#####...........",
    "............#######o#o###o###o###o#o#######............",
    ".............#######ooooo#o#o#ooooo#######.............",
    "..............#######o#o#o#o#o#o#o#######..............",
    "...............#########o#o#o#o#########...............",
    ".................#####################.................",
    "..................###################..................",
    ".....................#############.....................",
    "........................#######........................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 26, 1, 1);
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
    const t=frame%54;
    [tip,second,third,fourth,mouth].forEach((part,i)=>{
      const puff=pulse(t,2+3*i,8+3*i,12+3*i,20+3*i);
      stretch(part,60,65,1+.035*puff,1+.1*puff,0,-R(2*puff));
    });
    const filling=pulse(t,17,24,25,32)-.6*pulse(t,31,34,35,42);
    stretch(chocolate,81,60,1+.074*filling,1,0,R(2*filling));
    return canvas;
  };
})();
return chococornet_mono;
},
function(){
const creampuff_mono = (() => {
  // シュークリーム　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lower = { x: 3, y: 47, rows: [
    "................................................###################..................................................",
    ".....................................###########################################.....................................",
    "..............................#########################################################..............................",
    ".........................####################################################################........................",
    "......................############################################################################...................",
    "...................##################################################################################................",
    "................###################o###o###o###o###o###o###o###o###o###o###o###o###o####################.............",
    "..............############################################################################################...........",
    "............#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.........",
    "...........##################################################################################################........",
    ".........##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########.......",
    ".......########################################################################################################......",
    "......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".....###########################################################################################################.....",
    "....#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####....",
    "...##############################################################################################################....",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..################################################################################################################...",
    "..#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..",
    ".##################################################################################################################..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".###################################################################################################################.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.",
    "####################################################################################################################.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####################################################################################################################.",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "#####################################################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################################################################################################################",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####################################################################################################################.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######....",
    "..#####o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#####....",
    "..####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####.....",
    "..#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######.....",
    "..######o###o#o#o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o######......",
    "...######o#o#o#ooooooooooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####......",
    "...#####o#o#o#o#o#o#ooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###########o#o#o#o#####.......",
    "....#####o#o#o#o#ooo#ooooooo#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######.......",
    "....########o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o########ooo##o###o###o########........",
    ".....######o#o#o#o#ooo#ooooooo#ooooooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    ".....#####o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######..........",
    "......#####o#o#o#o#o#ooo#ooo#ooooooooooo#oooooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#######..........",
    ".......#####o###o###o###o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########...........",
    ".......######o#o#o#o#o#o#o#ooo#ooo#ooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#######............",
    "........########################o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###################################.............",
    ".........########o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#######..............",
    "..........############################################################################################...............",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    ".............#####################o###############################################o################..................",
    "..............###########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o##########...................",
    "................########################o#o#o###########################o#o#o###################.....................",
    "..................###########o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o############.......................",
    "....................########################################################################.........................",
    "......................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################...........................",
    ".........................##############################################################..............................",
    "...........................#########################################################.................................",
    "...............................##################################################....................................",
    "...................................#########################################.........................................",
    ".........................................#############################..............................................."
  ] };

  const custard = { x: 2, y: 45, rows: [
    "...................................########...............################.............................................",
    "...............................################........########################........................................",
    ".............................####################....##############################.....###............................",
    "...........................#######################.##########o#o#o#o#o#########################........................",
    "..........................#######oooooooooooo############oooooooooooooooooooo####################......................",
    "................#######..######o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o####################...................",
    ".............################oooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooo########..................",
    "...........################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "..........################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...............",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".###ooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "####oooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...",
    "####ooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "####oooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####..",
    "####ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo###..",
    "####oooooo#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooo#o##oo####.",
    "####ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo##oooooooooooooooo#o#oo####.",
    "###ooooooo#o##oooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooooooooooo##oooooooooooooooo#o##oo####.",
    "###oooooooooo#ooooooo#ooooooooooooooo#o#ooooooooooooooooooooooooo#ooooooooooo#ooooooooooo#o#ooooooooooooooooo#o#ooo###.",
    "###ooooooo#o##oooooo#o#ooooooooooooooo##oooooooooooooooooooooooo#o#ooooooooo#o#ooooooooo#o##oooooooooooooooo#o##oo####.",
    "###oooooooo#o##oooo#ooooooooooooooooo##oooooooooooooooooooooooooo##oooooooo#o#ooooooooooo#o#ooooooooooooooooo#o##oo###.",
    "###ooooo#ooo#o#ooooo#ooooooooooooooo#o#ooooooooooooooooo#ooooooo##oooooooooo#ooooooooooo#o##oooooooooooooo#ooo#o#oo###.",
    "###ooooooooooo##ooooo#ooooooooooooooo##oooooooooooooooooo#ooooooo#ooooooooooo#ooooooooooo#o#oooooooooooooooooooo##o####",
    "###ooooo#ooo#oo#oo#o#ooooooooooooooo#o#ooooooooooooooo#o#ooooo#o##oooooooooo#ooooooooooo#o##oooooooooooooo#ooo#oo#o####",
    "###oooooooooo#o##oo#ooooooooooooooo#o##oooooooooooooooo#ooooooo#o#ooooooooo#o#ooooooooooo#o##oooooooooooooooooo#o######",
    "###ooooooooooooo#o#o#ooooooooooooooo#o#ooooooooooooooo#ooooooo#o##oooooooooo#ooooooooo#ooo#o#ooooooooooooooooooooo#####",
    "####oooooooooooo##ooooooooooooooooooo##oooooooooooooo#ooooooooooo#ooooooooooo#oooooooooooooo##oooooooooooooooooooo#####",
    "####oooooo#oooooo##o#ooooooooooooooo#o##oooooooooooooo#ooooooo#o##oooooooooo#o#ooooooo#ooo#oo#oooooooooooooo#oooooo###.",
    ".###ooooooooooooo###ooooooooooooooooo#o#ooooooooooooooo#ooooooo#o##oooooooooo#o#ooooooooooo#o##oooooooooooooooooooo###.",
    ".####ooooo#oooooo##o#oooooooooooooooooo##ooooooooooooo#o#ooo#ooo#o#ooooooooooo#o#ooooooooooooo#ooooooooooooo#ooooo####.",
    "..####ooooooooooo#ooo#ooooooooooooooo#oo#ooooooooooooooooooooooooo##ooooooooooooo#oooooooooooo##oooooooooooooooooo###..",
    "...###oooooooo#ooo#o#o#ooooooooooo#ooo#o##oooooooooooooo#o#o#ooo#oo#oooooooooooo#o#o#ooo#oooooo#oooooooooooooooo######.",
    "....####ooooooooooooooo#ooooooooooooooooo#ooooooooooooooooo#ooooo#o##oooooooooooooo#o#ooooooooo##ooooooooooooooo#####..",
    ".....####ooo#ooo#ooo#o#o#o#o#ooo#o#o#ooo###o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#o#####....",
    "......#######oooooooooooo#ooo#oooooooooooo#oooooooooooooooooo#ooo#oo##ooooooooooooooooooooooooo#oooooooooo########.....",
    ".......##########o#ooo#ooo#o#o#ooo#ooo#ooo##oo#ooo#ooo#ooo#o#o#o#o#oo##ooo#ooo#ooo#ooo#ooo#o#o#o#o###############......",
    "........##########oooooooooooooooooooooooo##ooooooooooooooooooo#ooooo##ooooooooooooooooooooooooooo#############........",
    "..........#########o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#########ooo#ooo#ooo#ooo#ooo#############..........",
    "................####oooooooooooooooooooooooo###oooooooooooooooooooooo############ooooooooooooo######...................",
    ".................####o#ooo#ooo#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#oo##############################....................",
    "..................#####oooooooooooooooooo########ooooooooooooooooooo##############################.....................",
    "...................#######oo#ooo#ooo#o#######.#####o#ooo#ooo#ooo#o#####.......#################........................",
    "....................########################...######ooooooooooo######.............#########...........................",
    "......................####################......###########o########...................................................",
    "........................################..........#################....................................................",
    ".............................#######................##############.....................................................",
    ".......................................................########........................................................"
  ] };

  const top = { x: 1, y: 8, rows: [
    "........................................................##..............................................................",
    "...................................................############.........................................................",
    "................................................##################......................................................",
    "..............................................######################....########........................................",
    "............................................########################################....................................",
    "...........................................##########ooo#ooo##########################..................................",
    ".........................................#########o#o#o#o#o#o#o#o#######################................................",
    "........................................########ooooooooooooooooooo#######################..............................",
    ".......................................#######o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o##########.............................",
    "......................................#######ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo########............................",
    ".....................................#######o#o#o#ooooo#ooooooooooooo#o#o#o#o#o#o#o#o#o######...........................",
    "...................................#######oooooooooooooooooooooooooooooooooooooooooooooo######..........................",
    "..................................########o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#######........................",
    ".................................######o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#######.......................",
    "................................######o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...................",
    ".............................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.................",
    "...........................#########o#o#o#o#ooooo#o#o###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o############...............",
    "........................###########o#ooo#oooooooooooo###oooooooo#ooooooooooo#ooo#ooo#ooo#o###ooo##########..............",
    "......................############o#o#o#o#ooooo#o#o#o###o#o#o#o###o#o#ooooo#o#o#o#o#o#o#o#####o#o#o########.............",
    "....................###########ooooooooooooooooooooooooooooooooo#ooooooooo#ooo#ooo#ooo#ooo#o#ooooooooo######............",
    "...................#########o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####............",
    "..................#######ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooooooooooooooo#ooo#ooo#ooo#ooo#oo##o#o#ooo#ooo#####...........",
    ".................#######o#o#o#o#ooooooooo#o#o#o#o#o#o#o#####o#o#o#oooo##o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####...........",
    "................#######ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#ooooooooo#ooo#ooo##oo#o#o#ooo#ooo#ooo#ooo#oo#####..........",
    "...............#####o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#######ooooo#o###o#o#######o#o#o#o#o#####o#o#o#o#####..........",
    "...............####o#o#o#ooooooooooooooooooooooo#o#o#o#o#o###o#ooooo#ooo#ooo#oo##ooo#ooo#ooo#o###o#o#o#o#o#####.........",
    "..............######o#o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###ooooo#o#o#o###o#ooo#o#o#o#o#o#o#o###o#o#o#o######.........",
    "..............#####ooo#ooooooooooooooooooooooooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#####.........",
    "..............####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#####........",
    "..............#####o#ooooooooo###ooooooooooooooooo#ooooo#o#ooooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o###o#ooo#o#o######........",
    "..............####o#ooooo#ooo#o#o#ooo#ooo#ooo#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooo#o#o#####........",
    "..............#####ooooooooooooooooooooooooooo###o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#ooooooooooo#o####........",
    "..............####o#ooo#o#o#o#o#ooooo#o#o#o#ooo#ooooo#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#######o#o#ooooo#o#o######.......",
    ".............######o#o#o#ooooooooooooooooooooooooooooo###o#o#o#o#ooo#ooo#ooo#o###o###o###o###o#o#ooo#ooo#o#o#####.......",
    "............######o#o#o#o#ooooooooooooooo#ooooooo#oo####o#ooo#o#o#o#o#o#o#o###############o#o#o#ooooo#ooo#o#o#####......",
    "...........######o#ooo#ooooooooooooooooooooooooooooo#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooooooooooo#oo######.....",
    "..........######o#o#o#o#oooooo####o#o#ooooooo#o#o#o###ooooooo#o#o#o#o#o#o###o#o#o#o#####o#o#o#ooooo#o##oooo#o#######....",
    ".........######o#o#o#o#o#ooo#o###ooooooooooooooooo#ooooooooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o####oo#o#o#######...",
    "........######o#o#o#ooooo#o#o#o###ooo#ooo#ooo#oo#oooooooo#o#o#o#o#o#o#o###o#o#o#o#o#ooo#o#o#o#ooo#o#o###o#o#o#o#######..",
    ".......######o#ooo#ooooooooooo#o#o#ooooooooooooooooooooooooooooooo#ooo#o#o#ooo#ooooooooooo#ooo#ooo#ooooooo#ooo#oo#####..",
    ".....#######o#o#ooooooooooooooo#####o#o#o#o##oooooo#o#o#o#o#o#o#o###o###o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "....#######o#o#ooooooooooooooooooo##oooooo##oooooooo#ooo#ooo#ooo#o###o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....######o#ooooooooo#o#o#oooooooo####oo###oooo#o#o#o#o#o#o#o#o#o###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...######o#ooooooooooooooooooooooo#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o######",
    "...#####o#ooooooo#o#o#o#o#o#o#o#o#########ooo#o#o#o#o#o#o#ooooo#o###o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####",
    "..#####o#ooooooo#ooo#ooo#ooo#ooo#o###o###ooooooo#ooo#ooooooooooo#o###o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o###o###o###o#o####",
    "..####o#o#ooo#o#o#o#o#o#o###o#o#o#o###o#ooooo#o#o#o#o#ooooooo#o#o###o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#############o#####",
    ".######ooo#oooooooooooooo###oooooooooo#ooooooooo#ooooooooooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####",
    ".#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooooo#o#o###o#ooooo#o#o#o#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####",
    "#####o#o#o#o#ooo##oo#ooo#ooo#ooo#ooo#o#ooooo#ooo#ooo#ooo#ooo#ooo########oooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o####",
    "######o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooo#o#o#ooooo#o#o#o#o#o#o#############o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#####",
    "#####o#o#o#oooooo#oooooooooo###ooooooooooooooooooooooooooooooo#o#o#o########oo#ooo#ooo#####o###ooo#ooo#o#o#o#o#o#o######",
    "######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#####o#o#oo######o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#####",
    "#####o#o#o#o#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o#o#oooooo###oo#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#####.",
    "######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#######o#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######.",
    ".####o#o#o#o#o#ooooooooooooooooooooooo#o#o#ooo#o#o#o#o###o#o#o#ooo#ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####..",
    ".#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#####o#o#o#############o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######o#o#o#o#####..",
    ".######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o###o###o#o#o#o#####...",
    "..######################o#o#o#o#o#o###########o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o##############...",
    "..#####o#o#o#o#o#o#o#o#o#o#ooooooooo###o###o###ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o######....",
    "..##############################o#####o#########o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#########o#o##############.....",
    "...####o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o######......",
    "...###################################################o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#################......",
    "....#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#ooo#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#######.......",
    "....##################ooo######################################################################################.........",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o###o###o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o########..........",
    "......#######################################################################################################...........",
    ".......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#######.............",
    "........##########################################################################ooo#####################..............",
    ".........##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    "...........############################################################################################.................",
    ".............##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..................",
    ".......................#############################################################################....................",
    ".........................##########o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o######################......................",
    "...........................#################################################################............................",
    "............................######################################################......................................",
    "..............................###################################################.......................................",
    ".................................#################....#########################.........................................",
    "....................................##########.............#################............................................",
    "................................................................#######................................................."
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
    const t=frame%54;
    const lift=pulse(t,3,16,20,35),squish=pulse(t,20,34,36,46);
    paint(lower);
    stretch(custard,60,80,1+.085*squish,1+.17*lift);
    paint(top,0,-R(9*lift)+R(2*squish));
    return canvas;
  };
})();
return creampuff_mono;
},
function(){
const montblanc_mono = (() => {
  // モンブラン　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sponge = { x: 3, y: 64, rows: [
    ".........................................................#..........................................................",
    "........................................###################################.........................................",
    ".................................##################################################.................................",
    "...........................##############################o###############################...........................",
    ".......................#################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##################.......................",
    "...................##############ooooooooooooooooooooooooooooooooooooooooooooooooo###############...................",
    "...............#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############................",
    ".............###########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########..............",
    "...........###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########............",
    ".........#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..........",
    ".......#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########........",
    "......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.......",
    ".....######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######......",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    "...######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######....",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...",
    "..#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "####o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########",
    "####o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#####",
    "#####oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o######",
    "####o#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#o#####",
    "#####ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooo#####",
    "####ooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooo#####",
    "#####oooooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooo#####",
    "####o#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#ooo#ooo#o#####",
    "######oooooooooooo######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooooooooooo######",
    "####oo#oooooooooooooo#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######ooooooooooooooo#o#####",
    "####ooo#oooooooooooooooo#########ooooooooooooooooooooooooooooooooooooooooooooooooo#########ooooooooooooooooo########",
    "####o#oo##ooo#ooo#ooo#ooo#oo############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o############oo#ooo#ooo#ooo#ooo#o#o#######",
    "#####o#oo##oooooooooooooooooooooo########################o########################oooooooooooooooooooooooo#o#o######",
    "####o#o#ooo##ooooooooooooooooooooooooooo###################################ooooooooooooooooooooooooooooo##o###o#####",
    "#####o#o#oooo###ooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooo##oo#o#o######",
    "######o#o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###########",
    "#####o#o#o#o#ooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo#o#o#o#o#####.",
    ".#####o#o#o###ooo#ooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o###o###o########.",
    ".######o#o#o#o#o###ooo#oo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo###o#o#o#o#o#o####..",
    "..######o#o#o#######o###o#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######o####o###o#######o#####..",
    "..#######o#o#o#o#o#o#o#ooooooooooo########ooooooooooooooooooooooooooooooooooooo#######oooo#####o#o#o#o#o#o#o#####...",
    "...#######o#o#o#o#o###o###oooooo#ooooooooo###############ooooooo################oo#oo#ooo#o###o###o###o###o#####....",
    "....#######o#o#o#o#o#o#o#o#oooo###ooo#ooooooooooooooooooo########oooooooooooo#oo#####o#o#o#o#o#o#o#o#o#o########....",
    ".....#######o#o#o#o#o#############o####oo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#####o###o###o###########o##########.....",
    "......#########o#o#ooooo#o#o#o#o#o#o##oooooooo###o#o#o#ooo#ooo#ooo##oo#ooo#oo##ooo#o#o#o#o#o#o#o#o#o#o########......",
    ".......#########o#o#o#o#o#o###o###o###o###o#o#o#o#o###o#ooo#o###o#####o#o#o#o#o###o###o###o###o###o#########........",
    ".........##########ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........",
    "...........###########o#o#o#o#o#o#o#o###################################################o###o############...........",
    ".............############ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o###########.............",
    "...............###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o##############...............",
    ".................#################oooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo################.................",
    "....................######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################...................",
    ".......................#######################################################################......................",
    "...........................###############################################################..........................",
    "...............................######################################################...............................",
    "......................................#########################################.....................................",
    "................................................######################.............................................."
  ] };

  const filling = { x: 5, y: 7, rows: [
    ".......................................................#.......................................................",
    ".....................................................#####.....................................................",
    "...................................................#########...................................................",
    "..................................................###########..................................................",
    ".................................................######o######.................................................",
    "................................................###############................................................",
    "..............................................#######o#o#o######...............................................",
    ".............................................#####################.............................................",
    "............................................#####o#o#o#o#o#o#o#####............................................",
    "...........................................#########################...........................................",
    ".........................................######o#o#o#o#o#o#o#o#o#####..........................................",
    "........................................##############################.........................................",
    ".......................................######o#o#o#o#o#o#o#o#o#o#o#####........................................",
    "......................................###################################......................................",
    ".....................................######o#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    "....................................#######################################....................................",
    "...................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................................",
    "..................................###########################################..................................",
    ".................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................................",
    "...............................#################################################...............................",
    "..............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............................",
    "..............................####################################################.............................",
    "............................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    "...........................#########################################################...........................",
    "...........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................",
    "..........................############################################################.........................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "........................################################################################.......................",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "......................####################################################################.....................",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    "....................########################################################################...................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "...................##########################################################################..................",
    "..................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    ".................##############################################################################................",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "................#################################################################################..............",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..............####################################################################################.............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".............#######################################################################################...........",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "............#########################################################################################..........",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "...........###########################################################################################.........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..........#############################################################################################........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".........###############################################################################################.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......###################################################################################################.....",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "......#####################################################################################################....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".....#######################################################################################################...",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".....#######################################################################################################...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "....#########################################################################################################..",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "...###########################################################################################################.",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..############################################################################################################.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..############################################################################################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".##############################################################################################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".##############################################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###############################################################################################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###############################################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".##############################################################################################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..############################################################################################################.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#########################################################################################################...",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "......####################################################################################################.....",
    ".......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".........##############################################################################################........",
    "...........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...........",
    ".............#####################################################################################.............",
    "................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################................",
    "....................#######################################################################....................",
    "........................##############################################################.........................",
    "..............................##################################################...............................",
    ".......................................################################........................................"
  ] };

  const swirl0 = { x: 2, y: 72, rows: [
    ".......##............................................................................................................",
    "....########.........................................................................................................",
    "...####o#####........................................................................................................",
    "..##o#ooo#o####......................................................................................................",
    ".##o#ooooo#o#####....................................................................................................",
    ".###o#ooooooo#o####..................................................................................................",
    ".##o#o#ooooooo#o#####................................................................................................",
    "##o#o#o#o#ooooooo#o#####.............................................................................................",
    ".##o#o#ooo#ooooooo#o#######..........................................................................................",
    ".###o#o#ooo#oooooooooooo######.............................................................................###.......",
    ".##o#o###ooo#o#ooooooooo#o#######......................................................................##########....",
    "..##o#####o#ooo#o#oooooooooooo########............................................................##########o#####...",
    "...##o#o#####o#o#o#ooooooooooo#o############................................................#############o#o#o#####..",
    "....####o#####oooooooooooooooooooooooo##############...............................###############o#o#ooooooooo#o###.",
    ".....####o#o#####ooooooooooooooooooooo#o#o#o#################################################o#o#ooo#ooo#ooo#o#o#o##.",
    ".......###o#o#####oooooooooooooooooooooooooooooooooo################################o#o#o#o#ooooooooooooooo#o#o#o###.",
    ".........####o#o#####o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###",
    "..........######o######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#o###.",
    "............#####o#o#######o#ooooo#o#o#o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o##.",
    "...............#####o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooooooo#o###o#o###.",
    ".................######o#o#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o###o#############..",
    "....................######o#o#########ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o###########o#####...",
    ".......................######o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#######....",
    "..........................########ooo###############ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###############ooo#oo######.......",
    ".............................##########o#o#o#################################################o#o#o#########..........",
    ".................................###########o#o#o#o#################################o#o#o#o#############.............",
    "......................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################..................",
    "...........................................#################################################.........................",
    "....................................................###############################.................................."
  ] };

  const swirl1 = { x: 2, y: 66, rows: [
    ".......#..............................................................................................................",
    "....#######...........................................................................................................",
    "...####o######........................................................................................................",
    "..##o#ooo#o####.......................................................................................................",
    ".##o#ooooooo#o####....................................................................................................",
    ".###o#ooooooo#o#####..........................................................................................#.......",
    ".##o#o#ooooooooo#o####.....................................................................................#######....",
    "##o#o#o#o#ooooooo#oo#####...............................................................................######o####...",
    ".##o#o#o#o#ooooooooo#o######..........................................................................#####o#ooo#o##..",
    ".###o#o#ooo#o#ooooooooooo######.....................................................................####o#ooooooo#o##.",
    ".##o#o###o#o#o#ooooooooo#o#o######...............................................................########o#o#o###o###.",
    "..##o#######ooooooooooooooooooo########.......................................................######o#ooooooooo#o#o##.",
    "...##o#o#####ooooooooooooooooooo#o#########................................................######o#o#ooo#ooo#o#o#o#o##",
    "....####o#o#####ooooooooooooooooooooooo##########....................................#########o#o#ooooooooo#o#o#o#o##.",
    ".....####o#o#####o#ooooooooooooooooooooo#o###############.....................###############o#o#o#o#o#o#o#o#o###o###.",
    ".......#####o#o####oooooooooooooooooooooooooooooo#####################################o#o#ooooooooooo#o#ooo#o###o#o##.",
    ".........####o#o#######ooooooooooooooooooooooooooo#o#o#o#######################o#o#o#ooo#ooo#ooo#o#o#o#o#o#######o##..",
    "...........#####o#o#####ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#ooooo#####o#o##...",
    ".............######o#o#######ooooo#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#####o#o####....",
    "................#####oo########oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#######o#o####.....",
    "...................######o#o#######o#ooooooo#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o###o###o#o#o#o#####o#o#####.......",
    ".....................######oo#o########oooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooo#o#######o#oo#####.........",
    "........................#######o#o#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o###o#########o#######...........",
    "...........................#######o#o#o##########oooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########o#o#######..............",
    "..............................#########o#o###############o#o#o#o#o#o#o#o#o#o#o#############o#o#######.................",
    "..................................#########oo#ooo#####################################ooo#o#######....................",
    "......................................###########o#o#o#o#######################o#o#o#o#########.......................",
    "...........................................#############o#o#o#o#o#o#o#o#o#o#o#o############...........................",
    "................................................######################################................................",
    "........................................................#######################......................................."
  ] };

  const swirl2 = { x: 4, y: 58, rows: [
    ".........................................................................................................##.......",
    "......................................................................................................########....",
    ".....................................................................................................##########...",
    "...................................................................................................###o#ooo#o###..",
    "..................................................................................................###o#ooo#o#o###.",
    "................................................................................................####o#ooooo#o#o##.",
    "..............................................................................................#####o#o#o#o#o#####.",
    "...........................................................................................#####o#ooooooo#o#o#o###",
    ".........................................................................................######o#o#ooo#o#o#o#o###.",
    "......................................................................................######o#ooooooo#o#ooo#o#o##.",
    ".......##..........................................................................########o#o#o#o#o###o###o#####.",
    "....########...................................................................#######o#ooooooooo#o#o#o#####o###..",
    "...####o#########..........................................................########o#o#ooo#ooo#o#o#o#o###o#o###...",
    "..##o#ooo#o##########..................................................#########o#ooooooooooo#o#ooo#o###ooo###....",
    ".##o#ooooooo#o#o###########......................................##########o#o#o#o#o#o#o#o#o###o#######o#####.....",
    ".###o#ooooooooooooooo###############...................################oo#ooooooooooooo#o#o#o#o#o#####o####.......",
    ".##o#o#o#ooooooooooooo#o#o#######################################o#o#o#ooo#ooo#ooo#o#o###o#o#o#####o#o####........",
    "##o#o#o#o#o#oooooooooooooooooooooooo####################ooo#ooo#ooooooooooooooooo#o#o#ooooo######oo#####..........",
    ".##o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o######............",
    ".###o#o#ooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#######o#o#####..............",
    ".##o#o###o#ooooooo#o#o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#######o#o######................",
    "..##o#######o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooooooo#######o#oo######..................",
    "...####o#########o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#########o#o#######.....................",
    "....######o##########oooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#########o#o#######........................",
    "......#######o#o###########o#o#o#o#ooooooooooooooooooooo#o#o#o#o###########o#o#o#######...........................",
    ".........#######ooo#o###############ooooooooooooooooooo#################ooo#########..............................",
    "............#########o#o#o#######################################o#o#o##########..................................",
    "................##########o#o#o#o#o#####################o#o#o#o#o###########......................................",
    ".....................##############o#o#o#o#o#o#o#o#o#o#################...........................................",
    "..........................#######################################.................................................",
    "...................................####################..........................................................."
  ] };

  const swirl3 = { x: 7, y: 51, rows: [
    "....................................................................................................#.......",
    ".................................................................................................#######....",
    "...............................................................................................##########...",
    "..............................................................................................####o#o#o###..",
    "............................................................................................###o#ooooo#o###.",
    "..........................................................................................######o#o#o###o##.",
    "........................................................................................#####o#ooooo#o#o###.",
    ".......##.............................................................................####o#ooo#ooo#o#o#o###",
    "....########........................................................................#####o#ooooooo#ooo#o###.",
    "...#####o#####...................................................................#######o#o#o#o#o#o#o###o##.",
    "..###o#ooo#o####..............................................................#######o#ooooooo#o#o#o#o#o###.",
    ".###o#ooooo#o######........................................................#######o#ooo#ooo#o#o#o#####o###..",
    ".##o#o#ooooooooo#######................................................########o#ooooooooo#o#ooo#####o###...",
    ".###o#o#ooooooooo#o########........................................#########o#o#o#o#o#o#o###o#####o#o###....",
    "###o#o#o#o#oooooooooooo#########............................###########ooo#ooooooooooo#o#o#o#####o#o###.....",
    ".###o#ooo#o#ooooooooooo#o#o##################..#####################o#o#ooo#ooo#ooo###o#o#o#####o#####......",
    ".##o#o#o#ooo#ooooooooooooooooooo#############################ooo#ooooooooooooooo#o#o#ooo#####ooo####........",
    ".###o#o###ooo#o#o#ooooooooooooooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######o#####..........",
    "..###o#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#o#####o#o####............",
    "...###o#o#####o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######o#####..............",
    "....#####oo#####oooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#######ooo####................",
    "......####o#o#######o#ooooooooooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####..................",
    "........#####o#o#######ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#########o#o######....................",
    "..........######o#o#########o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#########o#o######.......................",
    ".............#####oo#oo#########oooooooooooooooooooo#ooo#ooo###########o#ooo######..........................",
    "...............#######o#o#o###################o#####################o#o########.............................",
    "..................#########o#o#o#############################o#o#o##########................................",
    "......................##########o#o#o#o#o#o#o###o#o#o#o#o#o#o###########....................................",
    "..........................###################oo####################.........................................",
    "................................#############################...............................................",
    ".............................................##............................................................."
  ] };

  const swirl4 = { x: 11, y: 41, rows: [
    ".......#............................................................................................",
    "....#######.........................................................................................",
    "...####o####........................................................................................",
    "..##o#ooo#o##.......................................................................................",
    ".##o#ooooooo##......................................................................................",
    ".###o#ooooo#o##.....................................................................................",
    ".##o#o#ooooooo##............................................................................#.......",
    "##o#o#o#ooooo#o###.......................................................................#######....",
    ".##o#o#o#ooooooo###.....................................................................#########...",
    ".###o#o#o#ooooo#o####.................................................................####o#o#o###..",
    ".##o#o###oooooooooo####.............................................................#####o#ooo#o###.",
    "..##o#####o#ooooooo#o####.........................................................######o#o#o###o##.",
    "...##o#o##ooooooooooooo#####...................................................######o#ooooo#o#o###.",
    "....##o#o##oo#o#ooooooo#o#######..........................................########o#ooo#ooo#o#o#o###",
    ".....##o#o##oooooooooooooooo########.................................##########o#ooooooooo#ooo#o###.",
    ".....###o#o###ooooooooooooooo#o##############..............#################o###o#o#o#o#o###o###o##.",
    "......###o#o###ooooooooooooooooooooo#################################o#o#ooooooooooooo#o#o#o#o#o###.",
    ".......###o#o###ooooooooooooooooooooo#o#o#o#o###############o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o###o###..",
    "........####ooo###oooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooo#o#o#ooo#####o###...",
    "..........####o#####o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#######o###....",
    "............##oo#o####oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#o#####o#o###.....",
    ".............#####o#######o#ooooooooo#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o###o#o#o#o#######o#o###......",
    "..............#####o#o######oooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#######ooo####........",
    ".................#####o#o#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o######.........",
    "...................######o#o########oooooooooo#ooo#ooo#ooo#ooo#ooo#oo##########o#o######............",
    "......................######o#o###############o#o#o#o#o#o#o###############o#o#o######...............",
    ".........................######o#ooo#################################ooo#o########..................",
    "............................########o#o#o#o#o###############o#o#o#o#o##########.....................",
    "...............................##############o#o#o#o#o#o#o#o##############..........................",
    "....................................#################################...............................",
    "............................................################........................................"
  ] };

  const swirl5 = { x: 15, y: 33, rows: [
    "...................................................................................#.......",
    "................................................................................#######....",
    "...............................................................................####o####...",
    ".............................................................................###o###o####..",
    "............................................................................###o#ooooo#o##.",
    ".......##..................................................................###o#ooo#o#o###.",
    "....########..............................................................###o#ooooo#o#o##.",
    "...#####o#####..........................................................####o#o#o###o###o##",
    "..###ooooooo####......................................................#####o#ooooo#o#o#o##.",
    ".###o#ooooo#o######..................................................###o#o#ooo#o#o#o#o###.",
    ".##o#ooooooooooo#####..............................................####o#ooooo#ooo###o#o##.",
    ".###o#o#ooooooooo#o#####.........................................#######o#o#o###o########..",
    "###o#oooooooooooooooo#######..................................#####o#ooooooo#o#o###o#o##...",
    ".###o#ooo#o#ooooooooo#o#########...........................#######o#ooo#ooo#o#o###o#o##....",
    ".##o#ooooooooooooooooooooooo##########...............#########oo#ooooooo#o#ooo###o#o##.....",
    ".###o#o###ooo#o#o#ooooooooooo#o#############################o#o#o#o#o#####o#o###o####......",
    "..###o#####ooooooooooooooooooooooooooo###############o#ooo#ooooooooo#o#ooo#####o####.......",
    "...###o#o#####ooooooooooooooooooooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo###o#o#####o####........",
    "....#####oo#####oooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o###o#o###..........",
    ".....#####o#o#####o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####o#o#####o#o###...........",
    "........####oo#o#####ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#####o#####............",
    "..........######o#######o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####..............",
    "............######oo########oooooooooooooooo#ooo#ooo#ooooooo#o#######o#####................",
    "...............#######o#########o#o#o#ooo#o#o#o#o#o#o#o#o#o#######o#o####..................",
    "..................#######o#o##########oooo#ooo#ooo#oo##########o#o#####....................",
    ".....................#######o#o#############################o#o######......................",
    "........................#########ooo#o###############ooo#oo#######.........................",
    "...........................###########o#o#o#o#o#o#o#o##########............................",
    "................................###########################................................",
    "......................................################....................................."
  ] };

  const swirl6 = { x: 20, y: 22, rows: [
    "........................................................................#.......",
    ".....................................................................#######....",
    "....................................................................#########...",
    "...................................................................###o#o#o###..",
    "..................................................................###o#ooo#o###.",
    "................................................................####o#ooo#o#o##.",
    "...............................................................####o#o#o###o###.",
    "..............................................................##o#ooooo#o#o#o###",
    ".............................................................##o#o#ooo#o#o#o###.",
    "...........................................................###o#ooooo#ooo#o#o##.",
    "..........................................................###o#o#o#o###o###o###.",
    "........................................................###oo#ooooo#o#o###o###..",
    ".......................................................####o#o#ooo#o#o###o###...",
    ".....................................................###ooooooooo#ooo###o###....",
    ".......##..........................................####o#o#o#o#o#o#####o###.....",
    "....########.....................................#####ooooooooo#o#####o###......",
    "...####o######................................#####o#o#ooo#o#o#o###o#o###.......",
    "..##oooooooo#####..........................######oo#ooooooo#o#o###o#o###........",
    ".##o#ooooooo#o########................#########o#o#o#o#o#o###o###o#o###.........",
    ".##oooooooooooooo##########################oo#ooooooooooo#ooo###o#o###..........",
    ".##o#o#ooooooooooo#o#o#################o#o#ooo#ooo#o#o#o#o#####o#o##............",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo###oo#o##.............",
    ".##o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o#o####..............",
    ".##oooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####o#o####...............",
    ".##o#o###o#ooo#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#####o#o###.................",
    "..##oo#####oooooooooooooooooooooooooooo#ooooooo#o#####o#oo###...................",
    "...##o#o#######o#ooooooooooooooo#o#o#o#o#o#o#o#######o######....................",
    "....####o#o######oooooooooooooooo#ooo#ooo#o#######o#o#####......................",
    ".....######o#o#########o#o#o#o#o#o#o#o#########o#o#####.........................",
    "........#####oo#o###########################ooo######...........................",
    "..........#######o#o#o#################o#o#o######..............................",
    ".............#########o#o#o#o#o#o#o#o#o########.................................",
    ".................###########################....................................",
    "......................#################........................................."
  ] };

  const swirl7 = { x: 27, y: 21, rows: [
    ".......#............................................................",
    "....#######.........................................................",
    "...####o####........................................................",
    "..##o#ooo#o###..............................................#.......",
    ".##ooooooooo####.........................................#######....",
    ".###o#ooooo#o####.......................................####o####...",
    ".##ooooooooooooo####..................................###o#ooo#o##..",
    "##o#o#o#ooooooo#o#####..............................####o###o###o##.",
    ".##ooooooooooooooooo######.......................######o#ooooo#o###.",
    ".###o#o#o#o#ooooooo#o############..........#########o#o#ooo#o#o#o##.",
    ".##oooo#oooooooooooooooooo#######################ooo#ooooooo#o#o#o##",
    "..##o#####ooo#ooooooooooooo#o#o#o###########o#o#o#o#o#o#o###o###o##.",
    "...##ooo###ooooooooooooooooooooooo#ooo#ooo#ooooooooooooo#o#o#o#o###.",
    "....##o#o#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o###o#o##.",
    ".....###ooo###oooooooooooooooooooooooooooooooooooooo#o#ooo#####o##..",
    "......####o#o#####ooooooooo#o#o#ooo#o#o#o#o#o#o#o#####o#o###o####...",
    "........###o#o#####ooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#####o#o##....",
    ".........#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o##.....",
    "...........######oo#######oooooooooooooooooo#ooo#######o#o####......",
    ".............#######o#############o#o#o#o#o###########o######.......",
    "................#######o#o#######################o#o#######.........",
    "...................#######o#o#o#o###########o#o#o#######............",
    "......................###########ooo#ooo#oo##########...............",
    "..........................########################..................",
    "................................###########........................."
  ] };

  const swirl8 = { x: 36, y: 3, rows: [
    ".........................##......................",
    "........................####.....................",
    ".......................######....................",
    "......................########...................",
    "......................####o####..................",
    ".....................####o#o####.................",
    "....................####o#o#o####................",
    "...................####o#o#o#o####...............",
    "..................####o#ooo#o#o####..............",
    "................#####o#ooooo#o#o####.............",
    "..............######o#ooooooooo#o####............",
    "............#######o#ooooo#o#o#o#o#######........",
    "..........########o#ooooooooooo#o#o########......",
    "........#######o#o#ooooo#o#o#o#o#o#o#########....",
    ".......#######o#ooooooooooooo#o#o#o#o#########...",
    "......#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#####..",
    "....######ooooooooooooooooo#o#o#o#o#o#o#o#o#####.",
    "...######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..######oooooooooo####################o#o#o#o####",
    ".####o#ooooooo###########################o#o#o###",
    "####o#ooooooo###################oo########o#o####",
    "###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######o#o###",
    "####o#ooooo#o#o#o#o#o#o#o#o#ooooooooo#o###o#o####",
    "###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o####.",
    "####o#ooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#####.",
    ".####o#o#o#ooo#o#ooooooooo#o#o#o#o#o#o#o#######..",
    "..####ooooooooooooooooooooooooooo#o#o#o#######...",
    "...####o#o#ooooooooooooo#o#o#o#o#o#o#o#######....",
    "....#####oooooooooooooooooo#o#o#o#o#o#o####......",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#######ooooooo#o#o#o#o#o#o#o#####.........",
    "........#########o#o#o#o#o#o#o#o#######..........",
    ".........#############################...........",
    "...........##########################............",
    "..............####################...............",
    "...................###########..................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    paint(sponge);
    paint(filling);
    const layers=[swirl0,swirl1,swirl2,swirl3,swirl4,swirl5,swirl6,swirl7,swirl8];
    layers.forEach((part,i)=>{
      const k=i*2+3;
      const wave=pulse(t,k,k+5,k+6,k+13);
      paint(part,0,-R(4.5*wave));
    });
    return canvas;
  };
})();
return montblanc_mono;
}
]);
