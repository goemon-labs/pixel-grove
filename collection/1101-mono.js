window.pixelBatch("1101-mono",[
function(){
const goat_plain_mono = (() => {
  // ヤギ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const coat = { x: -2, y: 27, rows: [
    "...........................................................................##................",
    "..........................................................................####...............",
    ".........................................................................######..............",
    "........................................................................########.............",
    ".......................................................................####oo#####...........",
    "......................................................................#####o#o#####..........",
    "......................................................................###ooooooo####.........",
    ".....................................................................####o#o#o#o#####........",
    "....................................................................####oooooooooo####.......",
    "...................................................................####o#o#o#o#o#o#####......",
    "..................................................................####oooooooooooooo####.....",
    "..................................................................###o#o#o#o#o#o#o#o####.....",
    ".................................................................####oooooooooooooooo####....",
    "...##....##.....................................................#####o#o#o#o#o#o#o#o#o####...",
    "..####..######.................................................####ooooooooooooooooooo####...",
    ".##############..............................................######o#o#o#ooo#o#o#o#o#o#####..",
    "################............#################...............#####oooooooooooooooooooooo####..",
    "###########o######.......###########################....#########o#o#ooooooo#o#o#o#o#o#o###..",
    "####oo####oooo#####...#########################################ooooooooooooooooooooooooo####.",
    "#####o#o###o#o#o####.##########o#o#o#o#######################o#o#o#ooooooooo#o#o#o#o#o#o####.",
    ".###ooooo#ooooooo#########oooooooooooooooooooooo###########oooooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#####",
    ".####ooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#ooo#o#o#####o#ooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#####",
    ".####ooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "..###o#o#ooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###",
    "..####oooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "..#####o#o#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###",
    "...###ooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "...####o#o#o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###",
    "....###ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "....#####o#####ooooooooooooooooooooooooooooooooooooooooooooo##oo#ooooooooooo#o#o#o#o#o#o#####",
    ".....###ooo###ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooo####",
    ".....####o###o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooo#o#o#o#o#o#o#####",
    "......#######oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooo####",
    ".......######oooooo#oooooooooooooooooooooooooooooooooooooooooo#ooooo#ooooooo#o#o#o#o#o#o####.",
    "........####oooooo##oo#oooooooooooooooooooooooooooooooooooooooo#ooooo#ooooooooooooooooooo###.",
    ".........####ooooo#oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o####.",
    "........####ooooo##oo#oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "........#####oooo#oo#ooo#oo#oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###..",
    "........####oooooooo#oo#oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "........#####ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####..",
    "........####ooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "........#####oooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####...",
    "........####ooooooooooooo#ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "........#####o#ooooooooooooooooo###ooooooooooooooo#ooooooooooooooooooooooooo#o#o#o#o#####....",
    ".........###oooooooooooooooooooo###oooooooooooo#oo##ooooooooooooooooooooooooooooooooo####....",
    ".........####o#oooooooooooooooooo###oooooooooooo#oo#oooooooooooooooooooooo#o#o#o#o#o####.....",
    ".........###ooooooooooooooooooooo###ooooooooo#oo#ooo#oooo#oooooooooooooooooooooooooo####.....",
    ".........####o#oooooooooooooooooo###oooooo#oo#oooooo#ooo###ooooooooooooooo#o#o#o#o#o####.....",
    ".........####oooooooooooooooooooo###oooooo##oo#ooooooooo###oooooooooooooooooooooooo#####.....",
    "..........###o#oooooooooooooooooo###ooooooo#oooooooooooo###ooooooooooooo#o#o#o#o#o######.....",
    "..........###oooooooooooooooooooo###ooooooo#oooooooooooo###ooooooooooooooooooooooo######.....",
    "..........#####o#oooooooooooooooo###oooooooo#ooooooooooo###ooooooo#o#o#o#o#o#o#o########.....",
    "...........###oooooooooooooooooo####oooooooooooooooooooo###oooooooooooooooooooooo#######.....",
    "...........####o#ooooooooooooooo###o#ooooooooooooooooooo###o#o#ooo#o#o#o#o#o#o#o###o####.....",
    "...........####ooooooooooooooooo###oooooooooooooooooooooo###ooooooooooooooooooo###o#####.....",
    "............###o#ooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o######.....",
    "............####ooooooooooooooo###o#o#ooooooooooooooooooo###oooooooooooooooooo####o####......",
    "............#####ooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###......",
    "............####oooooooooooooo###oooo#o#o#o#o#ooooooooo#o###oooooooooooooooo###oo#o####......",
    "............#####ooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#####......",
    "............####ooooooooooooo######oooo#o#o#o#o#o#o#o#o#o###ooooooooooooooo###ooo#o####......",
    ".............####ooooo#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###......",
    ".............###ooooooooooooo###########oooooooooooooooo####ooooooooooooo###o#ooo#o####......",
    ".............####ooooo#o#o#o#####o#############o#o###########o#o#o#o#o#o#####o#o#o#####......",
    ".............###ooooooooooooo###o#o#oo######################ooooooooooooo###o#ooo#o####......",
    ".............####ooooo#o#o#o###o#o#o#o#o#o###################o#o#o#o#o#o#####o#o#o#o###......",
    ".............###ooooooooooo###o#o#o#o#ooo#o############.####ooooooooooooo###o#ooooo####......",
    ".............####ooooo#o#o#######o###o#o#o####..........#####o#o#o#o#o#o#####o#o#o#####......",
    "............####oooooooooo######o#o#o#ooo#o###..........####ooooooooooooo###o#ooooo####......",
    "............#####ooooo#o#o#####o#o#o#o#o#o#####.........#####o#o#o#o#o#o#####o#o#o#o####.....",
    "............###ooooooooooo######o#o#o#ooo#o####.........####ooooooooooooo###o#ooooo#####.....",
    "............###ooooooo#o#o#######o###o#o#o#####..........####o#o#o#o#o#o#####o#o#o######.....",
    "...........####ooooooooooo######o#o#o#ooo#o####..........###ooooooooooooo###o#ooooo#o###.....",
    "...........####ooooo#o#o#o#######o#o#o#####o####.........####o#o#o#o#o#o###o#o###########....",
    "...........###oooooooooooo######o###############.........###ooooooooooooo################....",
    "..........#####ooo#o#o#o#o######################.........####o#o#o#o#o#o#################....",
    "..........####oooooooooooo########o#o#ooooo#o####........###ooooooooooooo###o#o#ooo#o#####...",
    "..........###o#o#######o#o###.#####oooo##########........####o#o#######o####oooo##########...",
    "..........##############oo###.####ooo#o#o#o#o#o###.......###############o###o#o#o#o#o#o####..",
    ".........################o###..###oo##############.......##################oo##############..",
    ".........###o#o#ooooo#o######..###o#o#o###o#o#o###.......###o#o#ooooo#o####oo#o#####o#o#o##..",
    ".........####oooo###########..####o################......####oooo##########o################.",
    ".........###ooo#o#o#o#o#o####.##o#o#o#o#####o#o####......###ooo#o#o#o#o#o###o#o#o###o#o#o###.",
    ".........###oo################.####################......###oo##############################.",
    ".........###o#o#o#####o#o#o###..###################......###o#o#o#####o#o#o#################.",
    "........####o##################..#################......####o##############################..",
    "........##o#o#o#o#o###o#o#o####...###############.......##o#o#o#o#o###o#o#o###############...",
    ".........######################..........................######################..............",
    "..........#####################...........................#####################..............",
    "...........###################.............................###################...............",
    "............#################...............................#################................"
  ] };

  const beard = { x: 85, y: 59, rows: [
    "......###########.............",
    ".....######################...",
    "....########################..",
    "...##########################.",
    "...####ooo#ooo#ooo#ooo#ooo####",
    "...###o#o#o#o#o#o#o#o#o#o#####",
    "..####oo#ooo#ooo#ooo#ooo#o####",
    "..####o#o#o#o#o#o#o#o#o#o####.",
    "..###o#ooo#ooo#ooo#ooo#ooo###.",
    "..####ooooooooooooooooo#o####.",
    ".####ooooooooooooooooooo#####.",
    ".#####ooooooooo#ooooooo#o####.",
    ".####o#ooooooo##oooooo#oo###..",
    ".###o#oooooooo#oooooo#o#o###..",
    ".####oooooooo##ooooo#ooo####..",
    ".###o#ooooooo#ooo#ooo#o#####..",
    ".###oo#ooooo##oooooooo#o###...",
    "####o#oooooo#oooo#o#o#o####...",
    "#####oooooo##ooo#ooo#oo####...",
    "####o#ooooo#ooo#o#o#o#o###....",
    "####oo#ooo#ooo#ooo#ooo####....",
    "####o#ooo#ooo#o#o###o####.....",
    "#####ooo#ooooooo#o#o#####.....",
    "####o#o#o#ooo#o#o###o####.....",
    "####oo#ooo#ooo#oo#######......",
    ".###o#o#o#o#o#o########.......",
    ".####o###ooo#oo#######........",
    ".#######o#o#o#####..#.........",
    "..######oo#oo#####............",
    "...#####o#o######.............",
    "....###o#oo#####..............",
    "...#####o######...............",
    "...##########.................",
    "....########..................",
    ".....#####....................",
    "......##......................"
  ] };

  const head = { x: 33, y: 1, rows: [
    "...........################.................................................................",
    "........######################..............................................................",
    "......##########################...#########................................................",
    ".....#########o#o#o#o#o#########################............................................",
    "....######oo#ooo#ooo#oooo#oo#######################.........................................",
    "...###o#o#o#o#o#o#o#oooo###oo#o######################.......................................",
    "....#####o#ooo#ooo#ooooo###ooo#oo######o#o#o#o#########.....................................",
    ".....#######o#o#o#o#o#o###ooooooo#o#######o#o#o##########...................................",
    "......########oo#ooo#oo###oooooooooo####oooo###ooo#o######..................................",
    "........########o#o#o#o###o#o#ooooo#######o####oo#o#o######.................................",
    "..........#########ooo###o#ooo#oooo###########oooooooo#o####................................",
    ".............#######o#####o#o#o#oo####o#######o###o#o#o######...............................",
    "...............######oo##ooo#ooo####oooo#######o#o#oooo##o####..............................",
    ".................#######o#o#o#o####oooo#o#######o###o##########.............................",
    "...................#####oo#ooo#####ooooooo###o#o#o#o#####o#o####............................",
    "....................######o#o#####o#ooooo#o###o###o#####o#o######...........................",
    "......................####oo#####ooo#ooo###o###o#o#####ooooo#o####..........................",
    ".......................#####o###o#o#o###########o#######o#o#o#####..........................",
    "........................####oo#ooo#o#######oo##o#########ooo#o#####.........................",
    ".........................#####o#o#########################o#########........................",
    "..........................####oo#####################oo#############......#######...........",
    "...............###############o#######o###o#o#########o#########o####.###############.......",
    "...........####################o###ooo#o###oooooo####oooo##############################.....",
    ".........#######################o#o#o#o#####o#o#o#o#o#ooooo#o###########################....",
    ".......##########################ooo#########oooooooooooooooooooo########ooo#ooo#oo######...",
    ".....#########ooo#ooo#ooo#oo##################ooooooo#ooooooooo#o#o###o#o#o#o#o#o#o#o#####..",
    "....######oooooooooooooooooooooo########ooooooooooooooooooooooooooooo##ooo#ooo#ooo#ooo####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#ooooooooooooooooooooo#o###o#o#o#ooooo#o####...",
    "..####oooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooo##ooo#ooooooo#####...",
    ".#####ooo#ooo#######o#ooo#ooo#o###o#o#o#ooooo#ooooooooo#ooooooooooooo#o###ooooooo#o#o####...",
    "###ooooooooo###########ooooooo###ooooooooooooooooooooooooooooooooooooooo###ooooooo#oo###....",
    "####o#o#o#o###############o#o###o#o#o#ooooooo#ooooo#o#ooooooooooooooooo#o##oo#o#o#o#####....",
    ".###oooooooo###o#oo########o###oooooooooooooooooooooooooooooooooooooooooo####ooo#ooo###.....",
    ".#####ooo#o#o#o#o#o#o#o#########o#o#ooooo#o#o#o#o#o#o#ooooooooooooooooo#o###o#o#o#o####.....",
    "..####oooooooo#ooo#ooo#oo#####oooooooooooooooooooooooooooooooooooooooooooo###o#ooo####......",
    "..####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#####o#o#####......",
    "...####ooooooooo#ooo#ooo#oo##oooooooooooooooooooo#####ooooooooooooooooooooo##ooo#####.......",
    "....####o#ooo#o#o#o#o#o#o#####o#o#ooooo#o#o#oo####ooo##oooooooooooooooooo#o###o#####........",
    ".....###oooooooooo#ooo#ooo###oooooooooooooooo##oooooooooooooooooooooooooooo########.........",
    "......####o#o#o#o#o#o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooo#o#######..........",
    ".......###oooooooooo#ooo#o##oooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "........####o#ooo#ooo#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooo#o####...........",
    ".........####oooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "..........######o#o#o#o#o###o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o###..........",
    "...........######oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "............########o#ooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "..............##########o##oooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "...............#############o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    "..................#########ooooooooooooooooooooooooooooooooooooooooooooo#########oo####.....",
    ".....................#######o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo###oooo#######.....",
    "........................###ooooooooooooooooooooooooooooooooooooooooooooooo##########o###....",
    "........................####o#o#o#o#ooo#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#########o####...",
    "........................###oooooooooooooooooooooooooooooooooooooooooooooooo########ooo####..",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#oo#######oo#o###..",
    "........................####ooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooo####.",
    "........................####o#o#o#o#ooo#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#o###ooo#o#o####.",
    ".........................###ooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo###.",
    ".........................#####o#o#o#o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o####.",
    "..........................###ooooooooooooooooooooooooooooooooooooo#oooooooooo###oooooooo####",
    "..........................####o#o#o###o#o#o#ooooooooooooooo#ooo#o###ooo#ooo#o####oo#o#o#####",
    "...........................####ooooo#o#o#ooooooooooooooooooooooooo####oooooo#######ooooo####",
    "............................####o#o#o#o#o#o#o#o#ooooooo#o#ooo#ooo#o############oo#ooo#o####.",
    ".............................####ooooooo#o#o#ooooooooooooooooooooooo##########oooooooooo###.",
    "..............................######o#o#o#o###o#o#o#o#o#o#o#ooo#ooo#o#######ooo#ooo#o#o####.",
    "...............................######oooooooooooooooooooooooooooooooooooo#ooooooooooooo###..",
    "................................########o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#####..",
    ".................................##############oooooooooooooooooooooooooooooooooooooo####...",
    "...................................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "......................................##############oooooooooooooooooooooooooooooo#####.....",
    "..........................................############o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "................................................#########ooooooooooooooooooo########........",
    "..................................................############o#o#o#o#o############.........",
    ".....................................................############################...........",
    "........................................................######################..............",
    "...........................................................################................."
  ] };

  const eyeOpen = { x: 75, y: 39, rows: [
    ".........#......",
    "......#######...",
    ".##..#########..",
    "##############..",
    ".########ooo###.",
    "...######ooo###.",
    "....#####ooo###.",
    "...#############",
    "....###########.",
    "....###########.",
    "....###########.",
    ".....#########..",
    ".....##ooo####..",
    "......#######...",
    ".........#......"
  ] };

  const eyeClosed = { x: 76, y: 43, rows: [
    ".....########....",
    "...###########...",
    "..#############..",
    ".####.......####.",
    "###...........###",
    ".#.............#."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 20, 1, 1);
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
    const t=frame%52;
    const nod=pulse(t,6,16,20,33),dy=-R(5.6*nod);
    paint(coat);
    paint(beard,0,0,(x,y,c)=>dot(x+R((y-63)*.18*sin(t*PI/13)),y+dy,c));
    paint(head,0,dy);
    paint(nod>.78||t===43?eyeClosed:eyeOpen,0,dy);
    return canvas;
  };
})();
return goat_plain_mono;
},
function(){
const donkey_mono = (() => {
  // ロバ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -2, y: 59, rows: [
    "....................#########....",
    ".................##############..",
    "...............#################.",
    ".............########o#o#o#o####.",
    "............######ooo#ooo#ooo####",
    "...........####o#o#o#o#o#o#o####.",
    "..........####o#o#o#o###########.",
    ".........####o#o###############..",
    "........####o#oo#############....",
    "........###o#o#######............",
    ".......###o#o#####...............",
    ".......####o####.................",
    ".......###ooo###.................",
    "......###o#o###..................",
    "......####o####..................",
    "......###o#o###..................",
    "......####oo###..................",
    "......###o#o###..................",
    "......####o####..................",
    "......###o#o###..................",
    "......####oo###..................",
    "......###o#o###..................",
    "......####o####..................",
    "......#####o###..................",
    ".....#########...................",
    ".....#########...................",
    "....##########...................",
    "....#####o#####..................",
    "...#####oo######.................",
    "..###############................",
    "..######o########................",
    ".######o##########...............",
    ".######o####o#####...............",
    ".######o##########...............",
    ".#####o#####o######..............",
    "###################..............",
    "######o####o#######..............",
    "###########o#######..............",
    "######o############..............",
    "###########o######...............",
    "######o###########...............",
    "##################...............",
    ".################................",
    "..###############................",
    ".###############.................",
    ".##############..................",
    ".##############..................",
    "..############...................",
    "...##.#######....................",
    "......######.....................",
    ".......###.......................",
    "........#........................"
  ] };

  const body = { x: 12, y: 25, rows: [
    "....................................................##.................................",
    "...................................................#####...............................",
    "..................................................########.............................",
    ".................................................############..........................",
    ".................................................#############.........................",
    ".................................................##############........................",
    "..............................................##################.......................",
    ".............................................####################......................",
    "............................................#####################......................",
    "...........................................#######################.....................",
    "...........................................#######################.....................",
    ".........................................##########################....................",
    "........................................#########o#################....................",
    ".......................................###########oo###############....................",
    "......................................#############oo###o###########...................",
    "......................................#################o#o##########...................",
    "......................................#########oo#####o#o#o#########...................",
    "......................................###########oo##o#o#o#o#######....................",
    "......................................##############o#o#ooo#o######....................",
    "...................................#########oo#######o#o#o#o#o#####....................",
    "..................................############oo####o#ooo#o#o#o###.....................",
    ".................................##################o#o#o#o#o#o#####....................",
    "...................####.........##########o#######o#ooooooooo#o#####...................",
    "...............##############...###########oo####o#o#o#o#o#o#o#o####...................",
    "............####################################o#ooo#ooo#ooo#o#o####..................",
    "...........####################################o#o#o#o#o#o#o#o#o#o####.................",
    ".........#######o#o#o#o#o#####################o#ooooooooooooo#o#o#o####................",
    "........#####o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o###...............",
    "......#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".....#####o#ooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#####.............",
    "....#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "....####o#ooooooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####............",
    "...####o#o#ooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "..####o#oooooooooooo#oo#oo#oooooooooooooooooooooooooooooooooooooo#o#o#o#o####..........",
    "..#####o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "..####ooooooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###.........",
    ".####o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".###o#oooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####.......",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####......",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####......",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "####o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######....",
    "###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "####o#oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooo#o#o#o########....",
    "###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "####o#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o###.....",
    "#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    ".###o#oooooooooooooooooooo###oooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###o###.....",
    ".####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    ".#####o#o#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#oo##ooo#ooo#o#o#o#o#o#o#o#o#########.....",
    "..###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o####.....",
    "..####o#ooooooooooooo#ooo###ooooooooooooooooooo###ooooooo#o#o#o#o#o#o#o#o###o#####.....",
    "..#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o##########.....",
    "...#####o#ooo#ooo#ooo#o#o###ooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###o#o#####.....",
    "....###o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o###o###o####.....",
    "....####ooooooooooo#o#o####ooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#####o#o####......",
    "....#####o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#############......",
    "....####o#ooo#ooo#o#o#o###o#oooooooooooooooooooo####o#o#o#o#o#o#o#o#####o#o#o####......",
    "....#####o#o#o#o#o#o#o#####o#o#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#######o###o###......",
    ".....###o#ooooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o####......",
    ".....####o#o#o#o#o#o#########o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###############......",
    ".....###o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#####o#o#o#o#####.....",
    ".....####o#o#o#o#o#o#o###o#######################o#ooo#ooo#ooo#o#o###o###o###o####.....",
    ".....###ooooooooooo#o#####o#o#o###################ooooooooooooooo#####o#o#o#o#####.....",
    ".....####ooo#ooo#ooo#o####################....###ooo#ooo#ooo#ooo#o################.....",
    ".....###ooooooooooo#o#####o#o#o#o#o#o###......####ooooooooooooooo#####o#o#o#o#o###.....",
    ".....####o#ooo#ooo#o#####o###o###o#######.....###o#ooo#ooo#ooo#o#o###o###o###o#####....",
    "....####ooooooooooo#o#####o#o#o#o#o#o####.....####ooooooooooooooo#####o#o#o#o#o####....",
    "....#####ooo#ooo#ooo#####################.....###ooo#ooo#ooo#ooo#o#################....",
    "....####ooooooooooo######################.....####ooooooooooooooo##################....",
    "....###ooo#ooo#ooo#o######################....###o#ooo#ooo#ooo#o#o##################...",
    "....###oooooooooooo#######o#o#ooooo#o#####....####ooooooooooooooo###o#o#ooooo#o#####...",
    "...####o#ooo#ooo#oo########oooo###########....###ooo#ooo#ooo#ooo#o###oooo###########...",
    "...####ooo######ooo#######ooo#o#o#o#o#o####...####ooooo######oooo###ooo#o#o#o#o#o####..",
    "...################o######oo################..###################o##oo################.",
    "..##o#o#o#o#o#o#o#########o#o#o#####o#o#o###..####o#o#o#o#o#o#######o#o#o#####o#o#o###.",
    "..########ooooo###########o##################.#########ooooo########o##################",
    ".###ooooooo#o#o#o#o#o###o#o#o#o#o###o#o#o####.####ooooooo#o#o#o#o###o#o#o#o###o#o#o####",
    ".####o#######################################.####o####################################",
    ".###ooo#o#o#o#o#o#o#o#o######################.##o#o#o#o#o#o#o#o#o#o####################",
    ".###oo######################################..###oo###################################.",
    "####o#o#o#o#####o#o#o#o####################..###ooo#o#o#o###o#o#o#o#o################..",
    "####o######################..................####o######################...............",
    "##o#o#o#o#o#o###o#o#o#o####..................###o#o#o#o#o#####o#o#o#o###...............",
    ".##########################...................##########################...............",
    "..#########################....................#########################...............",
    "...#######################......................#######################................",
    "....#####################........................#####################................."
  ] };

  const farEar = { x: 76, y: -1, rows: [
    "........................###.......",
    "......................######......",
    "....................#########.....",
    "...................###########....",
    "..................######o#o####...",
    "................#####o#o#o#o####..",
    "...............#####o#o#o#o#o####.",
    "..............#####o#o#o#o#o#o###.",
    ".............#####o#o#o#o#o#o####.",
    ".............####o#o#o#o#o#o#o####",
    "............####o#o#o#ooo#o#o#####",
    "...........####o#o#o#o#ooo#o#o####",
    "..........####o#o#o#ooooo#o#o#####",
    ".........####o#o#o#o#o#o#o#o#o####",
    "........####o#o#o#oooo#oo#o#o#####",
    "........###o#o#o#o#oo##o#o#o#o####",
    ".......#####o#o#ooooo#ooo#o#o#####",
    "......#####o#o#o#o#o#o#o#o#o#o####",
    "......####o#o#o#oooo#oooo#o#o#####",
    ".....####o#o#o#ooo##oo#o#o#o#o###.",
    ".....###o#o#o#oooo##ooo#o#o#o####.",
    "....#####o#o#o#o#o#o#o#o#o#o#####.",
    "....####o#o#o#ooo#ooooo#o#o#o###..",
    "...####o#o#o#o#oo##ooo#o#o#o####..",
    "...#####o#o#oooo#oooo#o#o#o#####..",
    "..#####o#o#o#o#o#o#o#o#o#o#o###...",
    "..####o#o#o#ooo#ooo#o#o#o#o####...",
    "..###o#o#o#ooo##oo#o#o#o#o####....",
    "..####o#o#oooo#oooo#o#o#o#####....",
    ".####o#o#o#o###o#o#o#o#o#o###.....",
    ".#####o#o#ooo#o#o#o#o#o#o####.....",
    ".####o#o#o#o#o#o#o#o#o#o####......",
    ".###o#o#o#o###o#o#o#o#o#####......",
    "#####o#o#o###o#o#o#o#o#####.......",
    "####o#o#o#o#o#o#o#o#o#####........",
    "#####o#o#o#o#o#o#o#o#####.........",
    "####o#o#o#o#o#o#o#o#####..........",
    "#####o#o#o#o#o#o#o#####...........",
    "####o#o#o#o#o#o#o#####............",
    "#####o#o#o#o#o#o#####.............",
    "####o#o#o#o#o#o#####..............",
    ".##################...............",
    "..###############.................",
    "...#############..................",
    "........#######..................."
  ] };

  const ear = { x: 40, y: -2, rows: [
    "........######..........................",
    "......##########........................",
    ".....#############......................",
    "....###############.....................",
    "...####o#o#o#o######....................",
    "..####o#ooo#ooo#o####...................",
    ".####o#o#o#o#o#o#o####..................",
    "###oo#ooo#ooo#ooo#o####.................",
    "###o#o#o#o#o#o#o#o#o####................",
    "####ooo#ooo#ooo#ooo#o####...............",
    "###o#o#ooo#o#o#o#o#o#o####..............",
    "###oo#ooo#ooo#ooo#ooo#o####.............",
    "###o#o#ooo#ooo#o#o#o#o#o###.............",
    "####ooo#ooo#ooooooo#ooo#####............",
    "#####o#o#o#o#o###o#o#o#o#####...........",
    "####o#oooooooo###oooo#ooo####...........",
    "#####o#o#o#ooo#####ooo#o#o####..........",
    "####ooo#ooo#oooo####ooo#ooo####.........",
    ".####o#o#o#o#o#o#####o#o#o#o####........",
    ".###o#oooooooooooo###oooo#ooo###........",
    ".####o#o#o#o#o#ooo#####o#o#o#####.......",
    "..###oo#ooo#ooooooo####oooo#oo####......",
    "..###o#o#o#o#o#o#o#o#####o#o#o####......",
    "..####ooo#ooo#ooooooo###ooooo#o####.....",
    "...####o#o#o#o#ooo#oo####o#o#o#o####....",
    "...#####ooo#ooo#oooooo###oo#ooo#####....",
    "....###o#o#o#o#o#o#o#o#####o#o#o#####...",
    "....####o#ooo#ooooooooo####oo#ooo####...",
    ".....####o#o#o#o#o#ooo#o###o#o#o#o###...",
    "......####o#ooo#oooooooo####ooo#oo####..",
    ".......####o#o#o#o#o#o#o#####o#o#o####..",
    "........###oo#ooo#ooooooo#####ooo#o####.",
    ".........####o#o#o#o#o#ooo###o#o#o#####.",
    "..........###oo#ooo#ooooooo#ooo#ooo####.",
    "...........####o#o#o#o#o#o#o#o#o#o#o###.",
    "............####o#ooo#ooooooooooo#oo####",
    ".............####o#o#o#o#o#ooo#o#o#o####",
    "..............######ooo#ooo#ooo#ooo#####",
    "...............######o#o#o#o#o#o#o#o####",
    "................######ooo#ooo#ooo#oo####",
    "..................#######o#o#o#o#o#o####",
    "....................########ooo#o######.",
    ".....................#################..",
    ".......................##############...",
    "..........................#########.....",
    "............................###........."
  ] };

  const head = { x: 56, y: 23, rows: [
    "......................#............................................",
    "....................#############..................................",
    ".................###################...............................",
    "......##.......#######################.............................",
    ".....######..###########################...........................",
    ".....##################o#o###############..........................",
    ".....###########o#########ooo#############.........................",
    "......#######################o#o###########........................",
    "......#############ooooooo#######ooo########.......................",
    "......#########o#o#o#####o#o#o###############......................",
    "......#######ooo#############################......................",
    "......########################################.....................",
    ".....##########################################....................",
    ".....####################o#o#########o#########....................",
    "....####################o#ooo#o#####oooo########...................",
    "....###################o#o#o#o#o#####o#o#o#######..................",
    "...##################oooooooooooooo##oooooo#o####..................",
    "...##########o#o#####o#o#o#o#o#o#ooo#ooo#o#o#o###..................",
    "..##########o#o###ooo#ooo#ooo#ooo#ooooooooo#o#####.................",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o####.................",
    "..######ooo#oooooooo#####oooooooooooooooooooooo###.................",
    ".####o#o#o#o#o#o#o#########o#o#o#o#o#ooo#ooo#o#####................",
    ".#####o#o#o#o#ooo##########oo#ooo#ooooooooooo#o####................",
    ".####o#o#o#o#o#o#############o#o#o#ooo#ooo#ooo#o####...............",
    ".###ooo#ooooooooo#####ooo###ooooooooooooooooooo#o####..............",
    ".####o#o#o#o#o#o######ooo####o#o#o#o#ooo#ooo#ooo#o####.............",
    ".###o#o#o#ooo#ooo#####ooo###o#ooo#ooo#ooooooooo#o#o####............",
    ".####o#o#o#o#o#o#############o#o#o#o#o#ooo#ooo#ooo#o####...........",
    ".###ooo#ooooooooo###########ooooooooooooooooooooooo#o####..........",
    "#####o#o#o#o#o#o#############o#o#o#o#o#o#ooo#ooo#ooo#o####.........",
    "####o#o#o#ooo#ooo###########o#ooo#ooo#ooooooooooooooo#o####........",
    "#####o#o#o#o#o#o#############o#o#o#o#o#ooo#ooooooo#ooo#o###........",
    ".###ooo#oooooooooo#########oooooooooooooooooooooooooooo#o###.......",
    ".####o#o#o#o#o#o#o##ooo####o#o#o#o#o#ooooooooooooooooooo#o###......",
    ".###o#o#o#ooo#ooo#oo######ooo#oooooooooooooooooooooooooo#oo###.....",
    ".####o#o#o#o#o#ooo#o#o#o#o#o#o#oooooooo#oooooooooooooo#########....",
    ".###ooo#oooooooooooooooooooooooooooooo###ooooooooooooo#####o####...",
    ".####o#o#ooooooooo#o#o#o#o#o#ooooooooo###oooooooooooo#######o###...",
    ".#####o#ooooooo#o#o#o#o#o#ooooooooooo#####oooooooooooo#####ooo###..",
    "..###o#o#ooo#o#o#o#o#o#o#o#ooo#ooooooo###ooooooooooooo#####ooo###..",
    "..###oo#ooo#ooo#ooo#ooo#oooooooooooooo###ooooooooooooooo#ooooo###..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#oooooooooo#ooooooooooooooooooooooo###.",
    "...###o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo###.",
    "...####o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooo#####",
    "...#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo####",
    "....#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o###",
    ".....#####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo####",
    "......###o#o#o#o#o#o#o#o#o#ooo#ooooo##ooooooooooooo##ooooooooo#o###",
    ".......###o#ooo#ooo#ooo#ooooooooooo####oooooooooo#####ooooooooo####",
    "........#####o#o#o#o#o#o#o#o#ooo#ooo#####oooooo######ooo#ooo#o#o###",
    ".........#####o#o#o#o#o#o#o#ooooooooo###############ooooooooo#o####",
    "..........#####o#o#o#o#o#o#o#o#ooo#ooo#############ooo#ooo#o#o#o###",
    "...........######oo#ooo#ooo#ooooooooooooo#######ooooooooooo#ooo####",
    "............#########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    ".............#############o#o#o#ooooooooooooooooooooooooo#o#o#####.",
    "................#############o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o###..",
    "..................############o#ooo#ooooooooooooooo#ooo#ooo#o###...",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".............................##########o#o#o#o#o#o###########......",
    "..............................##############################.......",
    ".................................#########################.........",
    "....................................###################............"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 23, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const a=pulse(t,3,8,10,16),b=pulse(t,16,22,23,29);
    const swing=sin(t*PI/28);
    paint(tail,0,0,(x,y,c)=>dot(x+R(max(0,y-69)*swing*.17),y,c));
    paint(body);
    paint(farEar,0,0,(x,y,c)=>dot(x+R(b*(38-y)*.3),y+R(4*b),c));
    paint(ear,0,0,(x,y,c)=>dot(x-R(a*(38-y)*.36),y+R(6*a),c));
    paint(head);
    return canvas;
  };
})();
return donkey_mono;
},
function(){
const camel_mono = (() => {
  // ラクダ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const farLegs = { x: 27, y: 52, rows: [
    ".....#######....................................#######...............",
    "....##############.............................##############.........",
    "...################...........................################........",
    "..##################.........................##################.......",
    "..######o###o###o####........................###o###o###o#######......",
    "..###o#o#o#o#o#o#####........................####o#o#o#o#o#o####......",
    "..####o###o###o######........................#####o###o###o#####......",
    "..###o#o#o#o#o#o#####........................####o#o#o#o#o#o####......",
    "..######o###o###o####........................###o###o###o#######......",
    "..###o#o#o#o#o#o#####........................####o#o#o#o#o#o####......",
    ".#####o###o###o######.......................######o###o###o#####......",
    ".####o#o#o#o#o#o#####.......................#####o#o#o#o#o#o####......",
    ".#######o###o###o####.......................####o###o###o#######......",
    ".####o#o#o#o#o#o#####.......................#####o#o#o#o#o#o####......",
    ".#####o###o###o######.......................######o###o###o#####......",
    ".####o#o#o#o#o#o#####.......................#####o#o#o#o#o#o####......",
    ".#######o###o###o###........................####o###o###o######.......",
    ".####o#o#o#o#o#o####........................###o#o#o#o#o#o#o###.......",
    ".#####o###o###o#####........................######o###o###o####.......",
    ".####o#o#o#o#o#o####........................###o#o#o#o#o#o#o###.......",
    ".###o###o###o###o###........................####o###o###o######.......",
    ".####o#o#o#o#o#o####........................###o#o#o#o#o#o#o###.......",
    ".#####o###o###o#####........................######o###o###o####.......",
    "#####o#o#o#o#o#o####.......................####o#o#o#o#o#o#o###.......",
    "####o###o###o###o###.......................#####o###o###o######.......",
    "#####o#o#o#o#o#o####.......................####o#o#o#o#o#o#o###.......",
    "######o###o###o#####.......................#######o###o###o####.......",
    "#####o#o#o#o#o#o####.......................####o#o#o#o#o#o#####.......",
    "####o###o###o######........................#####o###o###o#####........",
    "#####o#o#o#o#o#####........................####o#o#o#o#o#o####........",
    "######o###o###o####........................###o###o###o#######........",
    "#####o#o#o#o#o####.........................####o#o#o#o#o#o###.........",
    ".###o###o###o#####..........................####o###o###o####.........",
    ".####o#o#o#o#o###...........................###o#o#o#o#o####..........",
    ".#####o###o######...........................######o###o#####..........",
    ".####o#o#o#o#o###...........................#####o#o#o#o####..........",
    "..######o###o####............................###o###o###o###..........",
    "..###o#o#o#o#o###............................####o#o#o#o####..........",
    "..####o###o######............................#####o###o#####..........",
    "..####oo#o#o#o####...........................####ooo#o#o#####.........",
    "..####o#o###o#####...........................#####o#o###o####.........",
    "..#####ooo#o#o####...........................####o#o#o#o#####.........",
    "..####o#o#o#######...........................#####o###o######.........",
    "..####oo#o#o#o####...........................####ooo#o#o#o###.........",
    "...#####o###o#####............................####o#o###o####.........",
    "...####ooo#o#o####............................###o#ooo#o#o###.........",
    "...###o#o#o###o###............................####o#o#o######.........",
    "...####o#o#o#o#####...........................###ooo#o#o#o####........",
    "...#####o###o######...........................######o###o#####........",
    "...####o#o#o#o#####...........................###o#o#o#o#o####........",
    "...###o###o###o#####..........................####o###o########.......",
    "...####o#o#o#o########........................###o#o#o#o#o#######.....",
    "...#####o###o###o######.......................######o###o#########....",
    "..#####o#o#o#o###o######.....................####o#o#o#o#o#o#o#####...",
    "..####o###o###o###o######....................#####o###o#######o#####..",
    "..########################...................########################.",
    "..#########################..................#########################",
    "...####################o###...................###################o####",
    "...#######o###o###o###o####...................####o###o###o###o#######",
    "....######################.....................######################.",
    ".....####################.......................####################..",
    "......##################.........................##################...",
    ".......################...........................################...."
  ] };

  const body = { x: -4, y: 10, rows: [
    "..........................................########..................................",
    "........................................############................................",
    ".......................................###############..............................",
    "......................................########o########.............................",
    "....................................#####o#o#o#o#o######............................",
    "...................................#####ooo#ooo#ooo#o####...........................",
    "..................................#####o#o#o#o#o#o#o#o####..........................",
    ".................................#####o#o#ooooooooo#o#o####.........................",
    ".................................####o#o#o#ooooooo#o#o#o###.........................",
    "................................####ooo#ooooooooooooooo#####........................",
    "................................###o#o#o#ooooooooooo#o#o#####.......................",
    "...............................###o#o#ooooooooooooooooo#o####.......................",
    "..............................#####o#o#o#ooooooo#o#o#o#o#o####......................",
    "..............................###oo#ooooooooooooooooooo#ooo###......................",
    ".............................####o#o#o#ooooo#o#o#o#o#o#o#o#####.....................",
    ".............................###o#o#ooooooooooooooooooooo#o####.....................",
    "............................#####o#o#o#ooooo#o#o#o#o#o#o#o#o###.....................",
    "............................####ooo#ooooooooooooooooooooooo#####....................",
    "............................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o####....................",
    "...........................#####o#ooooooooooooooooooooooo#o#o####...................",
    "...........................####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###...................",
    "...........................###o#ooooooooooooooooooooooooooo#oo####..................",
    "..........................#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o####..................",
    "..........................####o#o#ooooooooooooooooooooooooooo#o###..................",
    "..........................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####.................",
    ".........................####oo#ooooooooooooooooooooooooooooooo####.................",
    ".........................####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "........................####o#o#ooooooooooooooooooooooooooooooo#o###................",
    "........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    ".......................###o#ooooooooooooooooooooooooooooooooooo#oo####..............",
    "......................#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".....................#####o#o#ooooooooooooooooooooooooooooooooooo#o####.............",
    "....................#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "...................#####ooo#ooooooooooooooooooooooooooooooooooooooo#o###............",
    "..................#####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".................#####o#o#ooooooooooooooooooooooooooooooooooooooooo#o#####..........",
    "................#####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...............#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "..............####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####......",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".............####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####....",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "...........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####...",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..........###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".........###o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "........####o###ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "........###o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".......###o#o###ooo##oo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    ".......####o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".......###o#oo##ooo#oo#oo##oooo###ooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    ".......####o#o###o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "......####o#o###o#o#o#o#oooooooo###ooooooooooooooo#oooooooooooooooooo#o#o#o#o#o####.",
    "......###o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......###oo#oo###oo#ooo#ooo#oooo###ooooooooo#oo##oo#ooooooooooooooooooo#ooo#ooo###..",
    "......###o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......####o#o#####o#o#o#o#o#o#o####ooooooo#oo#ooo#ooooooooooooooo#o#o#o#o#o#o#####..",
    ".....####o#o#o###o#o#o#o#o#o#o#o###o#o###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".....###ooo#o#######ooo#ooo#ooo#####ooo##oo#ooooooooooooooooooo#ooo#ooo#ooo#o####...",
    ".....####o#o###o###o#o#o#o#o#o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....###o###o##oo#ooo#ooo#o#o#o###o#o#o###o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#####....",
    ".....##########o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####.....",
    ".....###########ooo#ooo#oo##oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo###......",
    ".....##########o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###.......",
    ".....###########o#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".....############o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######........",
    "....#####o######ooo#ooo#ooo##########oo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#oo######........",
    "....#####o#######o#o#o#o#o####.########o#o#o#o#o#o#o#o#o#o#o###o#o#########.........",
    "...#####o######oo#ooo#ooo#####...###########o#o#o#o#o#o#o#o#o##############.........",
    "...#####o######o#o#o#o#o#o####.....##############o#o#o#o#############o#####.........",
    "..######o#######ooo#ooo#oo###........#############################o#ooo###..........",
    "..#####o#######o#o#o#o#o#####............####################o#o#o#o#o####..........",
    "..#####o#######oo#ooo#ooo###.................###############o#ooo#ooo####...........",
    ".######o#########o#o#o#o####.............................####o#o#o#o#####...........",
    ".#####o#########ooo#ooo#o###.............................####oo#ooo#oo###...........",
    ".#####o##########o#o#o#o####..............................###o#o#o#o#o###...........",
    ".###############o#ooo#ooo###..............................####ooo#ooo####...........",
    "#################o#o#o#o####..............................#####o#o#o#o###...........",
    "#################oooooo#o###..............................####ooooo#oo###...........",
    "#################ooo#o#o#####.............................####oo#o#o#o####..........",
    ".###########.####oooo#ooo####.............................####ooo#ooo#####..........",
    "..########...####o#o#o#o#####.............................#####ooo#o#o####..........",
    "....#####....####oooooo#o####.............................####ooooo#oo####..........",
    ".....##......####ooo#o#o#####.............................####oo#o#o#o####..........",
    ".............####oooo#ooo####.............................####ooo#ooo#####..........",
    ".............####o#ooo#o#o###.............................#####ooo#o#o####..........",
    ".............####oooooo#oo###.............................####ooooo#ooo###..........",
    "..............###ooo#o#o#o###..............................####o#o#o#o####..........",
    "..............####ooo#ooo####..............................###ooooooo#o###..........",
    "..............###o#ooo#o#o###..............................####ooo#o#o####..........",
    "..............###oooooo#oo###..............................###ooooo#ooo###..........",
    "..............###ooo#o#o#o####.............................####o#o#o#o#####.........",
    "..............####ooo#ooo#####.............................###ooooooo#o####.........",
    "..............###o#o#o#o#o####.............................####ooo#o#o#####.........",
    "..............###oo#ooo#oo####.............................###o#ooo#ooo####.........",
    "..............###o#o#o#o#o#####............................####o#o#o#o######........",
    "..............####ooo#ooo########..........................###ooo#ooo#o#######......",
    "..............###o#o#o#o#o#o######.........................####o#o#o#o#o#######.....",
    ".............####oo#ooo#oo##oo#####.......................####o#ooo#ooo#ooo#####....",
    ".............####o#o#o#o#o###o#o####......................#####o#o#o#o###o#o#####...",
    ".............########################.....................########################..",
    ".............#########################....................#########################.",
    "..............###################oo###.....................###################o####.",
    "..............#####o#o#o#o#o#o#o#o####.....................####o#o#o#o#o#o#o#o#####.",
    "...............######################.......................######################..",
    "................####################.........................####################...",
    ".................##################...........................##################....",
    "..................################.............................################....."
  ] };

  const neck = { x: 54, y: 13, rows: [
    ".....................##..................",
    "....................####.................",
    "...................#######...............",
    "..................##########.............",
    ".................###ooo######............",
    "................###o#o#o########.........",
    "...............####oo#ooo#o######........",
    "..............#####o#o#o#o#o#######......",
    ".............####oo#ooo#ooo#oo#######....",
    ".............####o#o#o#o#o#o#o#o######...",
    "............####o#ooo#ooooooo#ooo######..",
    "............###o#o#o#o#o#o#o#o#o#o#o####.",
    "...........#####ooo#ooooooooooo#ooo#o####",
    "...........####o#o#o#o#o#o#o#o#o#o#o#####",
    "...........###ooo#ooooooooooo#ooo#oo####.",
    "..........#####o#o#o#o#o#o#o#o#o#o#o###..",
    "..........####o#ooooooooooooooo#ooo####..",
    "..........###o#o#o#o#o#o#o#o#o#o#o#####..",
    "..........####ooooooooooooooooooo#o###...",
    ".........####o#o#o#o#o#o#o#o#o#o#o####...",
    ".........####oo#oooooooooooooooooo####...",
    ".........####o#o#o#o#o#o#o#o#o#o#o####...",
    ".........#####ooooooooooooooooooo####....",
    ".........####o#o#o#o#o#o#o#o#o#o#o###....",
    ".........###ooo#oooooooooooooooooo###....",
    ".........####o#o#o#o#o#o#ooo#o#o#o###....",
    ".........###o#ooooooooooooooooooo####....",
    "........#####o#o#o#o#o#ooo#ooo#o#o###....",
    "........####oooooooooooooooooooooo###....",
    "........#####o#o#o#o#o#ooooooo#o#o###....",
    "........####o#ooooooooooooooooooo####....",
    "........###o#o#o#o#o#o#o#o#ooo#o#o###....",
    "........####oo##oooooooooooooooooo###....",
    "........###o#o#o###o#o#o#ooooooo#o###....",
    ".......####o##oooo#oooooooooooooo#####...",
    ".......####o###o#o#o#o#o#o#ooo#o#o####...",
    ".......###o#ooooooooooooooooooo#oo####...",
    "......#######o#o#o#o#o#o#ooooooo#o####...",
    "......####ooo#ooooooooooooooooooo#####...",
    ".....######o#o#o#o#o#o#o#o#ooo#o#o####...",
    "....####oo##ooooooooooooooooooo#oo####...",
    "...####o#o#o###o#o#o#o#o#ooooooo#o####...",
    "..####ooooooo#ooooooooooooooooooo#####...",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####...",
    "####ooooooooooooooooooooooooooo#oo####...",
    ".####o#o#o#o#o#o#o#o#o#o#ooooooo#o####...",
    "..##o#ooooooooooooooooooooooooooo####....",
    "...##o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###....",
    "...#ooooooooooooooooooooooooooo#o####....",
    "...##o#o#o#o#o#o#o#o#o#ooooooo#o#####....",
    "...#ooooooooooooooooooooooooo#oo####.....",
    "...##o#o#o#o#o#o#o#o#o#ooo#ooo#o####.....",
    "...#ooooooooooooooooooooooooooo#####.....",
    "...##o#o#o#o#o#o#o#o#ooooooo#o#o###......",
    "...#ooooooooooooooooooooooooo#o####......",
    "...##o#o#o#o#o#o#o#ooo#ooo#o#o#####......",
    "...#ooooooooooooooooooooooo#ooo###.......",
    "...##o#o#o#o#ooooooooooo#o#o#o####.......",
    "..#oooooooooooooooooooooo#ooo####........",
    "...##o#o#o#ooo#ooo#ooo#o#o#o#####........",
    "....#oooooooooooooo#ooo#ooo#####.........",
    "....#o#o#o#ooooooo#o#o#o#o#o####.........",
    "....##ooooooooooo#ooo#ooo#o####..........",
    "....#o#o#o#o#o#o#o#o#o#o#o####...........",
    "....#oo#ooo#ooo#ooo#ooo#o####............",
    "....#o#o#o#o#o#o#o#o#o#o####.............",
    "...###ooo#ooo#ooo#ooo######..............",
    "..###o#o#o#o#o#o#o#o######...............",
    "...######################................",
    "....###################..................",
    ".....################....................",
    "..........########......................."
  ] };

  const head = { x: 56, y: 2, rows: [
    ".........................##......................................",
    "....######..............####.....................................",
    "...#########...........######....................................",
    "..############........#########...#####..........................",
    ".####o#########......#####################.......................",
    "####ooo#ooo#####....######o################......................",
    "#####o#o#o#o#####..########o#o###############....................",
    "###oo#ooo#ooo#############ooo#ooo#ooo#oo######...................",
    "###o#o#ooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#####..................",
    "####ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#ooo#####.................",
    "#####o#o#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "####o#ooo#ooooooo#####ooo#ooo#ooooooooooooooo#####...............",
    ".####o#o#o#ooo#o#o###o#o#o#ooo#ooo#ooo#ooo#o#o#####..............",
    ".####oo#ooo#ooo#ooo##oo#ooooooooooooooooooooooo#####.............",
    "..#####o#o#o#o#o#o#o#o#o#o#ooo#o#ooooooo#o#o#o#o####.............",
    "...####oo#ooo#ooo#ooo#ooooooooooooooooooooooooooo####............",
    "....#####o#o#o#o#o#ooo#ooooooooooooooo#ooo#ooo#o#o####...........",
    ".....####oo#ooo#oooooooooooooooooooooooooooooooooo######.........",
    "......#####o#o#o#o#ooo#ooooooooooooo#o#o#o#o#o#o#o########.......",
    ".......#####o#ooooooooooooooooooooooooooooooooooooo########......",
    "........#######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######.....",
    "..........######ooooooooooooooooooooooooooooooooooo#ooo#o####....",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..........####ooooooooooooooooooooooooooooooooooooooo#ooo#o####..",
    ".........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o###..",
    ".........###ooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo###o####.",
    "........####oooooooooooooooooooooooooooooooooooooooooo#####oo###.",
    "........###o#o#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooo#####oo#####",
    "........####oooooooooooooooooooooooooooooooooooooooooo##ooooo####",
    "........###o#o#o#o#ooooooooo#o#o#o#o#ooo#ooo#ooo#ooooooooooo#####",
    "........####o#ooooooooooooooooooooooooooooooooooooooooooooooo####",
    "........#####o#o#o#ooooooo#ooo#oooooooooooooooooooooooooooooo####",
    ".........###ooo#oooooooooooooooooooooooooooooooooooooooooooooo###",
    ".........####o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###ooo#ooo#oo##ooo#o###",
    "..........####ooo#ooooooooooooooooooooooo####ooooooooo####ooo####",
    "..........#####o#o#o#o#ooo#ooo#ooooooooooo###############ooo#o###",
    "...........#####ooo#ooooooooooooooooooooooo#############ooo#oo###",
    "............###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo##########oooo#o#####",
    "............####o#ooo#ooo#ooooooooooooooooooooooo#ooooooo#ooo####",
    ".............####o#o#o#o#o#o#o#ooo#ooooooooooooooooooooo#o#o####.",
    "..............######ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo####..",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    "..................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....................##############o#ooo#ooo#ooo#o###########.....",
    "......................####################################.......",
    ".........................###############################.........",
    ".............................########################............"
  ] };

  const look = { x: 79, y: 19, rows: [
    ".#............",
    "###.....#.....",
    ".###..#####...",
    "..##########..",
    "...#######o##.",
    "....####ooo##.",
    "....####ooo##.",
    "...###########",
    "....#########.",
    "....#########.",
    "....#########.",
    ".....#ooo###..",
    "......#####...",
    "........#....."
  ] };

  const lash = { x: 79, y: 24, rows: [
    ".#...........#.",
    "###.........###",
    ".####......####",
    "..############.",
    "...##########..",
    "...########....",
    "........#......"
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64;
    const reach=pulse(t,9,23,32,49);
    const dx=R(6*reach),dy=R(4*reach);
    paint(farLegs);
    paint(body);
    paint(neck,0,0,(x,y,c)=>dot(x+R(max(0,71-y)*.18*reach),y,c));
    paint(head,dx,dy);
    paint(t===6||(t>=28&&t<31)?lash:look,dx,dy);
    return canvas;
  };
})();
return camel_mono;
},
function(){
const gorilla_mono = (() => {
  // ゴリラ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const legs = { x: 0, y: 39, rows: [
    "..............................................................................##.............................................",
    "............................................................................######...........................................",
    "...........................................................................#########.........................................",
    "...........................................................................###########.......................................",
    "..........................................................................##############.....................................",
    "..........................................................................################...................................",
    "..........................................................................####o#############.................................",
    "..........................................................................####################...............................",
    "..........................................................................####o#o#o#o###########.............................",
    "............................................###...........................########################...........................",
    ".......................................##########.........................####o###o###o#############.........................",
    "..................................################........................############################.......................",
    ".............................######################.......................####o#o#o#o#o#o#o#o###########.....................",
    ".........................##########################.......................################################...................",
    "...................#######################o###o#####......................####o###o###o###o###o############..................",
    "...............#####################################......................##################################.................",
    "..........######################o#o#o#o#o#o#o#o######.....................####o#o#o#o#o#o#o#o#o#o#o#o########................",
    ".......##############################################.....................###################################................",
    ".....#################o###o###o###o###o###o###o#######....................####o###o###o###o###o###o###o#######...............",
    "....##################################################....................####################################...............",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "...####################################################...................#####################################..............",
    "...#######o###o###o###o###o###o###o###o###o###o###o#####..................####o###o###o###o###o###o###o###o#####.............",
    "..#######################################################.................######################################.............",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "..########################################################................#######################################............",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o#######................####o###o###o###o###o###o###o###o######............",
    ".##########################################################..............############################o############...........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".###########################################################.............##############################o###########..........",
    ".#####o###o###o###o###o###o###o###o###o###o###o###o###o#####.............#####o###o###o###o###o###o#o#o#o#o########..........",
    "#############################################################............############################o###o#########..........",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "##############################################################...........##############################o############.........",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o########..........#####o###o###o###o###o###o#o#o#o#o###o#####.........",
    "#############################o#################################..........############################o###o##########.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "#######################o#o#o#o#o################################.........##############################o###o#########........",
    "######o###o###o###o###o#o#o#o#o###o###o###o###o###o###o###o####..........#####o###o###o###o###o###o#o#o#o#o#o#o######........",
    "#####################o#o#o#o#o#################################..........############################o###o###o#######........",
    "####o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "###################o#o#o#o###################################............##########################o###o###o#########........",
    "######o###o###o#o#o#o#o###o###o###o###o###o###o###o###o#####.............#####o###o###o###o###o###o#o#o#o#o#o#o######........",
    "###############o#o#o#o######################################.............############################o###o###o#######........",
    "######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "###############o#o########################################...............##########################o###o###o##########.......",
    ".#####o###o###o#o#o###o###o###o###o###o###o###o###o######................#####o###o###o###o###o###o#o#o#o#o#o#o#######.......",
    ".############o#o#o######################################.................############################o###o###o#######........",
    ".#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "..#########o#o#o######################################...................##########################o###o###o#########........",
    "..########o#o#o###o###o###o###o###o###o###o###o######.....................####o###o###o###o###o###o##################........",
    "...########o#o#o#####################################.....................###########################################........",
    "...#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................#####o#o#o#o#o#o#o#o#######################.......",
    "...########o#o#####################################.........................###########################o###o###########......",
    "...#######o#o#o###o###o###o###o###o###o###o#######...........................#####o###o###o#######o#o#o#o#o#o#o#o#######.....",
    "...########o#o###################################............................####################o###o#o#o#o#o###o#######....",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............................######o#o#o#######o#ooooooooooooooooo#o#####...",
    "..##################################################...........................################o#o#o#o#o#o#o#o#o#o#o#######..",
    ".#####o###o###o###o###o###o###o###o###o###o#############........................######o#######ooo#ooo#ooo#ooo#ooo#ooo######..",
    ".#########################################################.......................############o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.......................##########ooooooooooo#o#o#oooooooooooo####.",
    ".##########################################################........................########o#o#o#o#o###o###o###o###o#o#o#####",
    ".#####o###o#o#ooo#o###o###o###o###o###o###o###o###o###o#####........................######ooo#ooo#o#o#ooo#o#ooo#o#o#ooooo####",
    ".##########o#o#o#o#o#o#o#o##################################........................#######o#o###o##oo###o#ooo###ooo#o#o#####",
    ".#####o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####.........................####oooooo#o###o#o#o#o#o#o###o#o#o######",
    ".################o#o###o#o#o#o#o############################..........................###o#o#o#o#######o###o#######o###o#####",
    ".#####o###o###o###o#######o###ooo#####o###o###o###o###o#####..........................####ooo#o#o###o#o#####o#o###o#o#o######",
    ".##############################o#o###########################.........................#####o#o#######o#######o#######o#######",
    "..####o#o#o#o#o#o#o#####o#o###o#oo###oo#o#o#o#o#o#o#o#o######.........................####ooo#o#o###o#o#####o#o###o#o#o######",
    "..###################################o#######################.........................#####o###o#######o###o#######o###o#####",
    "...#######o###o###o###o#######o#####o#oo##o###o###o###o######.........................####o##################################",
    "...##################################o#######################.........................#######################################",
    "....#########################################################.........................#######################################",
    ".....#######################################################...........................#####################################.",
    "......######################################################...........................#####################################.",
    "........###################################################.............................#########o###o###o###o#############..",
    "..........###############################################................................#################################...",
    "...........................................................................................##############################....",
    ".............................................................................................##########################......",
    "...............................................................................................####################.........."
  ] };

  const back = { x: -2, y: 8, rows: [
    "..................................................############.....................................",
    "..............................................###################..................................",
    "...........................................########################................................",
    "........................................#############################..............................",
    "......................................#################################............................",
    "....................................############o#o#o#o#o#o#o#o##########..........................",
    "..................................#############o###o###o###o###o##########.........................",
    "................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................",
    "..............................#####################o#o#o#o#o#################......................",
    ".............................#########o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#######.....................",
    "...........................########o###o###ooo#o#o#o#o#o#o#o###o###o###o#######....................",
    "..........................########o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#######...................",
    ".........................############o#ooooooooo#o#o#o###########################..................",
    "........................########o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######.................",
    ".......................########o#o#ooooooooooo#o#o#o###o###o###o###o###o###o#######................",
    ".....................#######o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "....................#########o#o#ooooooooooo#o#o#o##################################...............",
    "....................######o#ooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..................#########o#ooooooooo#o#o#o#o#o###o###o###o###o###o###o###o###o######.............",
    ".................#######ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    ".................########o#ooooooooo#o#o#o#o###########################################............",
    "................######o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...............######o#o#ooooooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####..........",
    "..............######ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".............######o#ooooooooo#o#o#o#o#o##################################################.........",
    ".............#####o#oooooo##ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "............#######ooooooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#######........",
    "...........#####ooooooooooooo##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...........######o#ooooo###o#o###o#o#o######################################################.......",
    "..........######ooooooo#o###ooo##oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..........#####o#ooooooo#o###o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####......",
    ".........#####ooooooo##ooooo#ooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "........#####o#ooooooo###o#o###o#o#o##########################################################.....",
    "........#####oooooooooo###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".......######oooooo##o#o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#######....",
    ".......#####oooooooo##oooo##ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "......#####o#ooooo#o###o#o###o#o#o#o###########################################################....",
    "......####o#oooo##o#oo##ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".....######oooooo##o#o###o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####...",
    ".....#####ooooooooo#ooooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#####o#ooo#o#o###o#o#ooo#ooo#o###############################################################..",
    "....#####oo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "....#####o#o#o###o#o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..",
    "...#####ooo##oooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...######o#o###o#o#o#o#o#o#ooo#o#o################################################################.",
    "...#####ooo#o###oooo#oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o###o#ooo#ooo#o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "..#####oooooooooooooooooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o#oo##o#o#o#o#####o##################################################################.",
    "..####o#ooo#ooo#oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o#o#o#o#o#ooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    ".#####ooooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o#o#o#ooo#####o#############################################################################",
    ".#####o#ooo#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o#o#o#o#o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#######################################################################################",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o#o#########################################################################################",
    "####o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#######o###o###########################o###o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "####o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "########################....######################################################################.",
    "####o#o#############.............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "###############......................######o###o###o###o###o###o###o###o###o###o###o###o###o######.",
    "############...........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".##########.............................#########################################################..",
    ".########................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..######..................................#####o###o###o###o###o###o###o###o###o###o###o###o####...",
    "....##.....................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "............................................####################################################...",
    ".............................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "..............................................#####o###o###o###o###o###o###o###o###o###o#######....",
    "...............................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    "................................................#############################################......",
    ".................................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#########.......",
    "..................................................#############o###o###o###o###o###########........",
    "....................................................############o#o#o#o#o#o#o############..........",
    "......................................................#################################............",
    "........................................................#############################..............",
    "...........................................................########################................",
    "..............................................................##################...................",
    "...................................................................########........................"
  ] };

  const arm = { x: 16, y: 31, rows: [
    ".......................#######.................................",
    "....................#############..............................",
    "..................#################............................",
    "................#####################..........................",
    "..............########################.........................",
    ".............##########################........................",
    "............##########o###o###o#########.......................",
    "..........###############################......................",
    ".........#######o#o#o#o#o#o#o#o#o#o#######.....................",
    "........###############o#o#o#o#############....................",
    "........######o###oooooooooooooo##o#########...................",
    ".......############ooo#ooo#ooo#ooo##########...................",
    "......######o#o#ooooooooooooooooo#o#o#o######..................",
    "......#########o#o#o#o#o#o#o#o#ooo#o#########..................",
    ".....#####o###ooooooooo#o#o#o#o#o#o#o#o#######.................",
    "....#########o#ooo#o#o#ooo#ooo#o#o#o##########.................",
    "....######o#ooooooo#o#o#ooo#ooo#ooo#o#o#o######................",
    "...########o#o#o#o#ooo#o#o#o#o#o#ooo#o#########................",
    "...#######ooooooooo#ooo#ooo#ooo#o#o#o#o###o#####...............",
    "..#########ooo#o#o#o#o#o#ooo#ooo#o#o#o##########...............",
    "..######o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "..#######o#o#o#o#ooo#ooo#ooo#o#o#o#o#o###########..............",
    ".#####o##oooooo#o#o#o#ooo#ooo#o#o#o#o#o###o######..............",
    ".#######oo#ooooo#o#o#o#o#o#o#o#o#o###o#o#########..............",
    ".#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o################.............",
    "######o###o#o#ooo#o#o#o###o#o#o#o#o###o###o#######.............",
    "#########o#o#o#ooo#o#o#######o#o#o#o##############.............",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "#########o#o#o#o#o#o###############o##############.............",
    "######o###o#o#o#o#o###o###########o###o###o#######.............",
    "#########o#o#o#o#o#o##############################.............",
    "####o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####.............",
    "#########o#o#o#o#o#############o###################............",
    "######o###o#o#o#o#o#######o#o#o#o#o###o###o########............",
    "#############o#o#########o###o##oo#################............",
    "######o#o#o#o#o#o#####o#o#o#o#o#ooo#o#o#o#o#o#o####............",
    "#######################o###o#o#o#ooo###o############...........",
    "######o###o###o#######o#o#o#ooo#o#o#o#o#o#o###o#####...........",
    "#####################o###oo##oo##o#o#o###o##########...........",
    ".#####o#o#o#o#####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o######..........",
    ".##################o###o##oo###oo##ooo#o###o#########..........",
    ".#####o###o#######o#o#ooo#ooo#o#o#o#ooo#o#o###o######..........",
    "..###################o#o#o##oo###o###oo##o###########..........",
    "..####o#o#o#o#o#o#ooo#o#o#o#ooo#ooo#o#o#o#o#o#o#o#####.........",
    "..#################oo##o#o#o#ooo##oo###o###o##########.........",
    "...#######o###o###o#o#o#ooo#o#o#o#ooo#o#o#o#o#o#######.........",
    "...##################o###oo##o###o###o###o###o########.........",
    "...#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o######........",
    "....###############o##oo###o###o###o###o###o###########........",
    "....######o###o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o########........",
    ".....################o##oo###o###o###o###o###o#########........",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "......#################o#o#o###o###o###o###o###########........",
    ".......#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    "........#############o###o###o###o###o###o###o#########........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".........##############o###o###o###o###o###o###o#######........",
    "..........########o###o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "...........##############o###o###o###o###o###o########.........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".............##########o###o###o###o###o###o###o######.........",
    "..............########o#o#o#o#o#o#####################.........",
    "...............##########o############################.........",
    ".................#######o#o#############################.......",
    "..................#################o###o###o#############......",
    "...................#############o#o#o#o#o#o#o#o#o#########.....",
    "....................#########o###o#o#o#o#o#o#o###o#########....",
    "....................########o#ooooooooooooooooooooo#o#######...",
    "...................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######..",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".................#####ooooooooooooo#o#o#o#o#oooooooooooooo####.",
    ".................####o#o#o#o#o#o###o###o###o###o###o#o#o#o#####",
    "................####o#ooo#o#o#o#o#o#ooo#o#ooo#o#o#ooo#ooo#o####",
    "................#####o#o#o###o###ooo#o###oo##o##oo###o#o#o#####",
    "................###oooooo#o#o#o###o#o#o#o#o#o###o#o#o#o#o######",
    "................###o#o#o###o#######o#######o#######o###o#######",
    "................###oo#ooo#o#o#o###o#o#####o#o###o#o#o#o#o######",
    "................#####o###o###o#######o###o#######o###o###o#####",
    "................####ooo#o#o#o#o###o#o#####o#o###o#o#o#o#o######",
    "................#######o###o#######o#######o#######o###o#######",
    "................####o##########################################",
    "................###############################################",
    "................###############################################",
    ".................#############################################.",
    ".................#############################################.",
    "..................###########o###o###o###o###################..",
    "...................#########################################...",
    ".....................#####################################.....",
    ".......................#################################.......",
    ".........................##########################............"
  ] };

  const crown = { x: 38, y: -2, rows: [
    "................................##############..................................",
    ".............................####################...............................",
    "...........................########################.............................",
    ".........................############################...........................",
    ".......................################################.........................",
    "......................##########o#o#o#o#o#o#o#o##########.......................",
    ".....................#####################################......................",
    "...................#########o###o###o###o###o###o##########.....................",
    "..................#################o#o#o#o#o################....................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    ".................################o###o###o###o###o############..................",
    "................########o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..................",
    "...............############o#o#o#o#o#o#o#o#o#o#o#o#o###########.................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    ".............############o###o###o###o#o#o#######o###o##########................",
    "............########o###o#o#o#o#o#ooo##oo#o#o###o#o#o#o#o########...............",
    "............###########o#o#o#o#o#o#oo###o####o#######o#o##########..............",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####..............",
    "..........###########o###o###o##o###oo###oo########################.............",
    "..........######o###o#o#o#o#o#o#oo##o###o###o#o#o#o#o###o###o######.............",
    ".........##########o#o#o#o#ooo###o#######o#o#o#o#o#o#o#############.............",
    ".........#####o#o#o#o#o#o#o#ooo#ooo#o#ooo#ooo#ooo#ooo#ooo#o#o#o#####............",
    "........#############o###o####o###oo#o#o#o#o#######o#o#o#o##########............",
    "........####o###o#o#o#o#ooo#o#o#o#o#ooo#o###ooo#o#####o#o#o#o########...........",
    ".......##########o#o#ooo##o####o#o#o#o###o#o#o#o#o#o#o#o#o#o#########...........",
    ".......#####o#o#o#o#o#o#o#ooo#oooooo##ooooooooooooooooooooooo#o#o####...........",
    ".......##########oo##o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........",
    "......######o###o#ooo##oo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######........",
    "......#########o#o#o####o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############......",
    "......####o#o#o#o#o#o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo##########.....",
    ".....############o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    ".....#######o#o#o###oo#ooooooo######ooooooooooo#o#o#o#o#o#o#ooo#ooo#o########...",
    ".....##########o#######o#o###############o#o#o#o#o#o#o###o#o#o#o#o###########...",
    ".....#####o#o#o#o#o#o##oo##################oooooo#########oooo##########o#####..",
    "....###########################################o##############################..",
    "....############o##############################################################.",
    "....###########################################################################.",
    "....##############o#######################################################o####.",
    "...######o#o#o#################################################################.",
    "..##########o#o#####o##########################################################.",
    "..###########o#o###############################################################.",
    ".#############o#o###o###################################################o#o####.",
    ".####o###o#####o#o#o#o#########################################################.",
    ".#########o#####o###o#o#################################################o######.",
    ".####o###o#o#####o#o#o#############################o###o######################..",
    ".#########o#####o##oo#ooo#######################o#o#o#o#o#o###########o#o#####..",
    "#####o###o#o###o#o#o#o#o#o#o###############o#o###o###o###o###################...",
    ".#####o#o#o#####o###o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#####o########...",
    ".####o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o###o###o###o###o###o#o#o########....",
    ".#####o#o#####o#o##oo#ooo#ooo#ooo##oo#ooo#o#o#o###o#o#o#o#o#o###o#ooo#o######...",
    ".####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o#######o#o#o#######...",
    ".#####o#o#o#o#o#o###o#o#o#o#o#o#ooo#ooo#ooo#o#o#####o#o#o#o#####o#o#ooo#o#####..",
    "..#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o#######o#######o###o#o#o######..",
    "..######o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####o#o#####o#o#ooo#ooo######.",
    "...######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#o#######.",
    "....################o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oo#####.",
    ".....##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o######",
    "......##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#####",
    "........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o######",
    "...........#####o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######",
    "...........########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "............####o#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o#####",
    "............#########o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o###########o#o#o######",
    ".............#######o#o#o#o#ooo#ooo#ooo#############################ooo#o#######",
    ".............##########o#o#o#o#o#o#o#o#o#o#######################o#o#o#o########",
    "..............######o#ooo#ooo#ooo#ooo#ooo#ooo##############oo#ooo#ooo#ooo#o#####",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#######.",
    "................########o#o#o#o#o#o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o######.",
    "................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    ".................#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####..",
    "..................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "...................#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######....",
    "...................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.....",
    "....................########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######......",
    ".....................####################o#o#o#o#o#######################.......",
    "......................##############o###o###o###o###o###o###o###o#######........",
    "........................##############################################..........",
    "...........................###############o#o#o#o#o#o#o#o#o##########...........",
    ".............................#######################################............",
    "................................##################################..............",
    "....................................############################................",
    ".......................................#######################..................",
    "...........................................################....................."
  ] };

  const eyes = { x: 70, y: 33, rows: [
    ".....#........................#.....",
    "..####o##..................####o##..",
    ".####ooo##................####ooo##.",
    ".###ooooo#................###ooooo#.",
    "#####ooo###..............#####ooo###",
    "######o####..............o#####o###o",
    ".#########................#########.",
    ".o#######o................#########.",
    ".#ooooo#o#................o#ooooo#o.",
    "..#o#o#o#..................o#o#o#o..",
    ".....#........................o....."
  ] };

  const closed = { x: 71, y: 37, rows: [
    "oo......o................oo......o",
    ".oo...oo..................oo...oo.",
    "..ooooo....................ooooo.."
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
    const t=frame%48;
    const breath=sin(t*PI/24),dy=R(3.7*breath),headY=R(2.8*breath);
    paint(legs);
    paint(back,0,dy);
    stretch(arm,43,118,1,1-dy/82);
    paint(crown,0,headY);
    paint(t>=29&&t<32?closed:eyes,0,headY);
    return canvas;
  };
})();
return gorilla_mono;
},
function(){
const kangaroo_plain_mono = (() => {
  // カンガルー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -1, y: 66, rows: [
    "..........................................................#...........",
    "........................................................####..........",
    ".......................................................######.........",
    "......................................................########........",
    ".....................................................#####o####.......",
    "...................................................######o#####.......",
    "..................................................######o#o####.......",
    ".................................................####o#o#o#o####......",
    "................................................####o#o#o#o#o###......",
    "...............................................####o#o#o#o#o#####.....",
    "...............................................###o#o#o#o#o#o####.....",
    "..............................................###o#o#ooooo#o#o###.....",
    ".............................................###o#o#ooo#o#o#o#####....",
    "............................................###o#o#ooooo#o#o#o####....",
    "...........................................#####o#o#o#o#o#o#o#o####...",
    "..........................................#####o#o#ooo#o#o#o#o#o###...",
    ".........................................#####o#o#o#ooo#o#o#o#o#####..",
    ".........................................####o#o#ooooo#o#o#o#o#o####..",
    "........................................####o#o#o#o#o#o#o#o#o#o#o###..",
    ".......................................####o#o#ooooo#o#o#o#o#o#o#####.",
    "......................................####o#o#o#ooo#o#o#o#o#o#o#o####.",
    ".....................................####o#o#ooooo#o#o#o#o#o#o#o#o####",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...................................####o#o#ooooo#o#o#o#o#o#o#o#o#o####",
    "..................................####o#o#o#ooo#o#o#o#o#o#o#o#o#o#####",
    ".................................####o#o#ooooo#o#o#o#o#o#o#o#o#o#o####",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...............................####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####.",
    "..............................####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####..",
    "............................#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###...",
    "...........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    ".........................######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......................#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".............###########o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######..........",
    "........#############o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######...........",
    "....##############o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o######.............",
    "...############o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o########..............",
    "..##########o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#########................",
    ".####o#o#o#o#o#ooooo#o#o#o#o#ooooo#o#o#o#o#o########..................",
    "####o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#########....................",
    "#####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o##########......................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.........................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###############...........................",
    "..######o#o#o#o#o#o#o###################..............................",
    "...#################################..................................",
    "....############################......................................",
    "......####################............................................"
  ] };

  const farFoot = { x: 54, y: 67, rows: [
    "............#####..........................................",
    ".........#############.....................................",
    ".......#################...................................",
    "......####################.................................",
    ".....#####o#o#o#o#o#########...............................",
    "....#####o###o###o###o#######..............................",
    "...#####o#o#o#o#o#o#o#o#o#####.............................",
    "..#####o###o###o###o###o#######............................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#####...........................",
    ".####o###o###o###o###o###o#######..........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "###o###o###o###o###o###o###o#######........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    ".####o###o###o###o###o###o###o#######......................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####......................",
    "..#####o###o###o###o###o###o###o#####......................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................",
    "...######o###o###o###o###o###o###o####.....................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................",
    "....###o###o###o###o###o###o###o######.....................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o####......................",
    "....#####o###o###o###o###o###o#######......................",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o###.......................",
    ".....######o###o###o###o###o###o###........................",
    "......####o#o#o#o#o#o#o#o#o#o#o###.........................",
    "......#######o###o###o###o###o###..........................",
    ".......###o#o#o#o#o#o#o#o#o#o###...........................",
    ".......####o###o###o###o###o####...........................",
    "........####o#o#o#o#o#o#o#o####............................",
    "........#####o###o###o###o####.............................",
    "........####o#o#o#o#o#o#o####..............................",
    ".........######o###o###o####...............................",
    "........####o#o#o#o#o#o####................................",
    "........#####o###o###o##########...........................",
    ".......###o#o#o#o#o#o###########################...........",
    "......#####o###o###o###############################........",
    ".....#####o#o#o#o#o##################################......",
    ".....####o###o###o###o###o###o###o###o###o############.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...####o###o###o###o###o###o#o#o#o#o#o#o###o###o###o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o####..",
    "..#######o###o###o###o###o###o#o#o#o#o#o#o#o#o###o###o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo###o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o#######o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####",
    ".########o###o###o###o###o###o###o###o###o###o#######o#####",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####",
    "...#######################################################.",
    ".....####################################################..",
    ".......#################################################...",
    "..........#############################################...."
  ] };

  const trunk = { x: 42, y: 37, rows: [
    "............................####.........................................",
    "...........................###########...................................",
    "..........................###################............................",
    ".........................#######################.........................",
    ".........................###ooo#ooo##############........................",
    ".........................####o#o#o#o#o#o##########.......................",
    ".........................###o#ooo#ooo#ooo#ooo#o####......................",
    "........................#####o#o#o#o#o#o#o#o#o#o####.....................",
    "........................####ooo#ooo#ooo#ooo#ooo#o###.....................",
    "........................#####o#o#o#o#o#o#o#o#o#o#####....................",
    "........................####o#ooo#ooo#ooo#ooo#ooo####....................",
    "........................###o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "........................####ooo#ooo#ooo#ooo#ooo#ooo###...................",
    "........................###o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "........................###oo#ooo#ooo#ooo#ooo#ooo#o####..................",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o###..................",
    ".......................#####ooo#ooo#ooo#ooooooo#ooo#####.................",
    ".......................####o#o#o#o#o#o#o#ooo#ooo#o#o####.................",
    ".......................###ooo#ooo#ooo#ooooooooooo#ooo###.................",
    "......................#####o#o#o#o#o#o#o#o#ooo#ooo#o####.................",
    "......................###oo#ooo#ooo#ooo#ooooooooooo#o####................",
    ".....................####o#o#o#o#o#o#o#o#ooo#ooo#o#o#####................",
    "....................####o#ooo#ooo#ooo#ooooooooooooooo####................",
    "...................####o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#####................",
    "..................####o#ooo#ooo#ooo#ooo#ooooooooooo#o####................",
    ".................####o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#####................",
    "................####o#ooo#ooo#ooo#ooo#ooooooooooooooo####................",
    "...............####o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#####................",
    "..............####o#ooo#ooo#ooo#ooo#ooooooooooooooo#o####................",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooo#o#####................",
    "............####o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#######.............",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o##########...........",
    "..........####o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o###########.........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooo#o###o#o#########......",
    "........####o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#oo####o#o#########.....",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#o#####o###o#######....",
    "......####o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo###o#o#o#o#o#o#####...",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#####o#o#o###o#o#####..",
    "....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o###o#o#o#o###o#o#####.",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooo#o###o###o###o###o######.",
    "...###o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#oo####o#o#o#o###o#o#o####",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#o###o#o#o#o#o###o#o#####",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#######o#o#o#o###o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#o#############o###o###o###",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo###############o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#o#o###...###########o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#o####.......########o#####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooo#o####...........##########..",
    "####ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#oo####.............#######...",
    "###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooo#o#####................####....",
    "###oo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo###..................##.....",
    "###o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooo#o#o####.........................",
    "####ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo####..........................",
    "###o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooo#o#o####...........................",
    "####o#ooo#ooo#ooo#ooooooooooooooooooo#ooo####............................",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o####.............................",
    ".###ooo#ooo#ooo#ooooooooooooooooooo#ooo####..............................",
    ".####o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o####...............................",
    ".###o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo####................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................................",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######..................................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o########...................................",
    "...########oo#ooo#ooo#ooo#ooo#######.....................................",
    "....#############o#o#o#o###########......................................",
    ".....############################........................................",
    ".........#####################...........................................",
    ".............##############.............................................."
  ] };

  const thigh = { x: 36, y: 67, rows: [
    ".............#########.......................................",
    "..........###############....................................",
    ".........##################..................................",
    ".......########o#o#o#########................................",
    "......######ooo#ooo#ooo#######...............................",
    ".....######o#o#o#o#o#o#o#o#####..............................",
    "....####o#o#o#o#o#o#o#o#o#o#####.............................",
    "...####o#o#o#o#o#o#o#o#o#o#o#####............................",
    "...###o#ooooooooooooooooooo#oo####...........................",
    "..#####o#o#ooooooooooooooo#o#o#o###..........................",
    "..####o#ooooooooooooooooooo#o#o#o###.........................",
    ".####o#o#ooooooo#o#o#ooooooo#o#o#####........................",
    ".###ooo#ooooooooooooooooooooooo#oo####.......................",
    "#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "####o#ooooooooooooooooooooooooooo#o#####.....................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "####ooooooooooooooooooo#ooo#ooo#ooo#o####....................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....................",
    "####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#####...................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "####ooooooooooo#ooo#ooo#ooo#ooo#ooo#oo####...................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###....................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    "..####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###.....................",
    "...####o#o#####o#o#o#o#o#o#o#o#o#o#o####.....................",
    "....####ooo######oo#ooo#ooo#ooo#ooo####......................",
    "....#####o#o#######o#o#o#o#o#o#o#o####.......................",
    ".....###o#o#o#####o#o#o#o#o#o#o#o####........................",
    "......#####o#o###o#o#o#o#o#o#o#o####.........................",
    ".......#####o###ooo#ooo#ooo#ooo####..........................",
    "........#########o#o#o#o#o#o#o####...........................",
    "........########o#o#o#o#o#o######............................",
    "........#######o#o#o#o#o#o######.............................",
    ".......#######o#ooo#ooo#oo#####..............................",
    "......#########o#o#o#o#o#####................................",
    "......########o#o#o#o#o#####.................................",
    ".....########o#o#o#o#o#####..................................",
    "....####o###ooo#ooo#o##########..............................",
    "....###o###o#o#o#o#o##############################...........",
    "...#########o#o#o#o##################################........",
    "..#########o#o#o#o#####################################......",
    ".####oo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############.....",
    ".####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "####o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#####...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#####..",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oo###oo#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o###",
    "..######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#####oo###",
    "...##########################################################",
    "....########################################################.",
    "......#####################################################..",
    "..........################################################..."
  ] };

  const arm = { x: 56, y: 53, rows: [
    "............#...........................",
    "...........###..........................",
    "..........#####.........................",
    ".........#######........................",
    "........####o##.........................",
    ".......####o#o##........................",
    "......####o#ooo###..#...................",
    ".....####o#o#o#o#o####..................",
    ".....###o#ooo#ooo#o####.................",
    "....###o#o#ooo#o#o#o####................",
    "...#####ooooooo#ooo#####................",
    "..#####o#ooo#o#o#o#####.................",
    "..####ooooooo#ooo#o###..................",
    "..###o#o#o#o#o#o#o####..................",
    ".####oo#ooo#ooo#o####...................",
    ".####o#o#ooo#o#o########................",
    ".###o#ooooooo#oo###########.............",
    "#####o#ooo#o#o################..........",
    "####ooooooooooo#ooo#o###########........",
    ".####o#o#ooo#ooo#o#o#o#o##########......",
    ".###o#ooo#ooooooo#ooo#ooo#ooo######.....",
    ".####o#o#o#ooo#ooo#o#o#o#o#o#o######....",
    ".####oo#ooo#ooooooo#ooo#ooo#ooo#o####...",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    "....###o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    ".....########oo#ooo#ooo#ooo#o###ooo####.",
    "......#############o#o#o#o#o#o#o#o#o####",
    ".......#################o#ooo###o#oo####",
    "..........#################o#o###o#o####",
    "................############ooo##oo#####",
    ".....................########o#o#o#o####",
    ".........................#####ooo#oo####",
    "..........................#####o#o#o####",
    "............................####oo#####.",
    ".............................#########..",
    "..............................#######...",
    "...............................#####...."
  ] };

  const ears = { x: 52, y: 3, rows: [
    "...#####...................................................",
    "..#########.....................................#######....",
    ".###########..................................##########...",
    "###o##########...............................############..",
    "###ooooooo#####.............................######o#oo####.",
    "###o#o#o#o#o####..........................#####o#o#o#o####.",
    "###oo#ooo#ooo####........................#####o#o#o#o#o####",
    "###o#o#o#o#o#o####......................#####o#o#o#o#o#####",
    "###oooo#ooooooo####....................#####ooo#ooooooo####",
    "###o#o#o#o#o#o#o####...................####o#o#o#ooo#o#o###",
    "###oo#o#o#o#o#ooo####.................####o#o#o#ooooooo####",
    "###o#o#o#o#o#o#o#o####...............####o#o#o#ooo#ooo#o###",
    "###oooooo#ooooooooo####..............###ooo#ooooooooooo####",
    "#####o#o#o#ooo#o#o#o###.............#####o#o#ooo#ooo#o#o###",
    "####o#ooo#o#o#ooo#oo####...........#####o#o#ooooooo#o#o####",
    "#####o#o#o#o#o#o#o#o#####..........####o#o#o#o#ooo#o#o#####",
    ".###ooooo#o#ooo#oooooo###.........####o#ooo#ooooooo#ooo####",
    ".####o#o#o#o#ooo#o#o#o####........###o#o#o#o#ooo#o#o#o####.",
    ".#####ooo#o#o#ooo#ooo#o####......#####o#o#ooooooo#o#o#####.",
    "..###o#o#o#o#o#ooo#o#o#o###......####o#o#o#ooo#o#o#o#o####.",
    "..####ooooo#o#o#o#oooooo####.....###ooo#ooooooo#ooo#o####..",
    "..#####o#o#o#o#o#o#o#o#o####....#####o#o#ooo#o#o#o#o####...",
    "...####oo#ooo#o#ooooo#ooo####...####o#o#ooooooo#o#o#####...",
    "...####o#o#o#o#o#ooo#o#o#o###..####o#o#ooo#ooo#o#o#o####...",
    "....####ooooooo#o#o#oooooo####.#####ooooooooooo#ooo####....",
    ".....####o#o#o#o#o#o#o#o#o####.####o#ooo#ooo#o#o#o####.....",
    "......####ooo#ooo#o#o#ooo#o#######o#ooooooo#o#o#o#####.....",
    ".......####o#o#o#o#o#o#o#o#######o#o#o#ooo#o#o#o#####......",
    "........####ooooooooooooo########oo#ooooooo#ooo#####.......",
    ".........####o#o#o#o#o###########o#o#o#o#o#o#o#####........",
    "..........#####oo#o#########.###o#o#o#o#o#o#o#####.........",
    "...........###############....#########o#o#o#####..........",
    "............############.......#################...........",
    "..............#######...........###############............",
    "...............###.................###########.............",
    ".........................................####.............."
  ] };

  const head = { x: 61, y: 21, rows: [
    "................###############.................................",
    "............#######################.............................",
    "..........###########################...........................",
    ".........###########o#o################.........................",
    ".......#######oo#ooo#ooo#ooo#ooo########........................",
    "......######o#o#o#o#o#o#o#o#o#o#o#o######.......................",
    ".....####o#ooo#ooo#ooooooooooo#ooo#ooo####......................",
    "....####o#o#o#o#ooooooooooooooooo#o#o#o####.....................",
    "....###o#ooo#ooooooooooooooooooooooo#ooo####....................",
    "...#####o#o#o#ooooo#o#o#o#o#ooooooo#o#o#o####...................",
    "..#####ooo#ooooooooooooo###ooooooooooo#ooo####..................",
    "..####o#o#o#ooo#o#o#o#####o#o#o#o#o#o#o#o#o###..................",
    "..###ooo#ooooooooooooooooo#ooooooooooooo#oo####.................",
    ".#####o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o####.................",
    ".####o#oooooooooooooooo#######oooooooooooo#o###.................",
    ".#####o#o#o#o#o#o#o#o###########o#o#o#o#o#o######...............",
    ".####ooooooooooooooooo####ooo##ooooooooooooo########............",
    ".###o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o############.........",
    ".###oo#ooooooooooooooo####ooo##ooooooooooooooo###########.......",
    "####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#########......",
    "#####ooooooooooooooooo#########ooooooooooooooooo#ooo#######.....",
    "####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o###########....",
    "####oooooooooooooooooo#########oooooooooooooooooo###oo#######...",
    "####o#o#o#o#o#o#o#o#o###########o#o#ooo#ooo#ooo###oo##########..",
    "#####oooooooooooooooooo#ooo###oooooooooooooooooo##############..",
    "####o#o#o#o#o#o#ooo#o#o######oooooooooooooooooo################.",
    "####oo#ooooooooooooooooooo#ooooooooooooooooooooo###########o###.",
    "####o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo################.",
    ".####ooo#oooooooooooooooooooooooooooooooooooooooo#########oo####",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooo#########o#####",
    "..###o#ooo#oooooooooooooooooooooooooooooooooooooo###o#oooo#o####",
    "..####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#####ooo#o#o#####",
    "...####o#ooo#ooo#ooooooooooooooooooooo####oo#######ooooo#ooo###.",
    "....####o#o#o#o#o#ooooooooooooooooooooo###########ooo#o#o#o####.",
    ".....######ooo#ooo#ooooooooooooooooooooo########oooooo#ooo####..",
    "......######o#o#o#o#o#o#ooo#ooo#ooo#ooo#oo##ooo#ooo#o#o#o#####..",
    ".......######ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#####...",
    "........##########o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#####....",
    "..........##########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.....",
    "............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "...............###############oo#ooo#ooo#ooo#ooo#########.......",
    "..................#####################################.........",
    "......................################################..........",
    "...........................########################.............",
    ".................................##############................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 24, 1, 1);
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const dip=pulse(t,3,8,9,12)+pulse(t,24,27,28,34);
    const jump=max(0,1-((t-18)/7)**2);
    const dy=-R(10*jump),top=dy+R(6*dip);
    const lag=pulse(t,9,13,15,20)-pulse(t,24,27,29,36);
    paint(tail,0,R(dy*.75));
    paint(farFoot,2,dy);
    paint(trunk,0,top);
    stretch(thigh,58,119,1,1-dip*.14,0,dy);
    paint(arm,0,top-R(4*jump));
    paint(ears,0,0,(x,y,c)=>dot(x+R((y-33)*lag*.21),y+top+R(abs(lag)*4),c));
    paint(head,0,top);
    return canvas;
  };
})();
return kangaroo_plain_mono;
},
function(){
const hippo_plain_mono = (() => {
  // カバ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 32, y: 69, rows: [
    ".......############...........................############.......",
    ".....################.......................################.....",
    "....##################.....................##################....",
    "...####################...................####################...",
    "..######o#o#o#o#o#######.................#######o#o#o#o#o######..",
    ".########################...............########################.",
    ".#####o#o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#o#####.",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "####o#o#o#o#o#o#o#o#o#####.............#####o#o#o#o#o#o#o#o#o####",
    "##########################.............##########################",
    "######o#o#o#o#o#o#o#o#####.............#####o#ooo#o#o#o#o#o######",
    ".######o#o#####o#########...............#######o################.",
    ".#####ooooo#o#o#o#o######...............######o#ooo#ooooo#o#####.",
    "..###########o###o######.................####o###o#o###########..",
    "...##o#####oo#####o####...................##o#####oo#####o####...",
    "....##################.....................##################....",
    ".....################.......................################.....",
    ".......############...........................############......."
  ] };

  const body = { x: -3, y: 28, rows: [
    "...........................................################....................................",
    "...................................##############################..............................",
    "................................#####################################..........................",
    ".............................##########################################........................",
    "...........................##############################################......................",
    ".........................##############o#o#o#o#o#o#o#o#o#o#o#o#############....................",
    ".......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..................",
    ".....................##########o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    "....................##########o###o#o#o#ooo#ooo#ooo#ooo###o###o###o###o##########..............",
    "...................########o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o########.............",
    "..................########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o########............",
    ".................######o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o########...........",
    "................######o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o###o######..........",
    "...............######o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..............######o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "..............#####o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".............#####o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#####.......",
    ".............####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "............######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "...........######o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "...........#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o########....",
    "..........#####o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..........####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..........#####o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "........######o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o######..",
    "......#######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "....#########o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "...#####o#####o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######.",
    "...####o#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####o#o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..###o#o#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###o#########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o########",
    ".############o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o####",
    "###o#########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o####",
    "...##########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....##.####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "........#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o####",
    "........#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".........######o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".........#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#######.",
    "..........#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...........####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######.",
    "...........######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "............#####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#####...",
    "..............#####o#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..............####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "..............#####o#ooooooooooooo###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".............#####o###o#o#o#o#o#o#####o###o###o###o###o#######o###o###o###o###o###o######......",
    ".............####o#o#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".............#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "............#####o#oooooooooooooooo####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "............######o#o#o#o#o#o#o#o#o###o###o###o###o###o#######o###o###o###o###o########........",
    "............#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o######.........",
    "............####o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o######..........",
    "...........######o#ooooooooooooooo#o#######################o#o#o#o#o#o#o#o#o#o#o#####..........",
    "...........#######o#o#o#o#o#o#o#o#o#######################o###o###o###o###o###o######..........",
    "...........####o#ooo#ooo#ooo#ooo#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o####............#####o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........####o###o###o###o###o###o#####............######o###o###o###o###o###o######..........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o####............#####o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........####o#o###o#o#o#o#o#o###o#####............####o#o#o#o#o###o#o#o#o#o#o######..........",
    "..........#####o##o##o###o###o##o#######............#######o###o##o##o###o###o#o#####..........",
    "..........####o#o#o#o###o#o###o#o#o#####............######o#o###o#o#o###o#o###o######..........",
    "..........######ooooo##ooooo##ooooo#####............#####ooooo##ooooo##ooooo#o#o#####..........",
    "..........######o#o#o#o#o#o###o#o#o####.............####o#o#o###o#o#o#o#o#o#o#o######..........",
    "..........######ooooo##ooooo##ooooo####..............####ooooo##ooooo##ooooo#o#o#####..........",
    "..........####o#o#o#o###o#o###o#o#o####..............#####o#o###o#o#o###o#o###o#####...........",
    "..........#####o##o##o###o###o##o######..............######o###o##o##o###o###o######...........",
    "...........#########o#o#o#o#o#o#######...............#####o#o#o#o###o#o#o#o#o######............",
    "...........##########o#o#o#o##########................###########o#o#o#o#o#########............",
    "............#########################.................############################.............",
    ".............#######################...................#########################...............",
    "...............###################.......................#####################.................",
    "..................##############............................################...................",
    ".........................#....................................................................."
  ] };

  const mouth = { x: 67, y: 62, rows: [
    ".........................#.........................",
    "................###################................",
    "............###########################............",
    "..........###############################..........",
    ".......#####################################.......",
    "......#######################################......",
    "....###########################################....",
    "...#############################################...",
    "..###############################################..",
    "..###############################################..",
    ".#################################################.",
    ".#################################################.",
    ".#################################################.",
    "###################################################",
    ".#################################################.",
    ".#################################################.",
    ".#################################################.",
    "..###############################################..",
    "..###############################################..",
    "...#############################################...",
    "....###########################################....",
    "......#######################################......",
    ".......#####################################.......",
    "..........###############################..........",
    "............###########################............",
    "................###################................",
    ".........................#........................."
  ] };

  const jaw = { x: 65, y: 64, rows: [
    "...........................#...........................",
    "..................#########o#########..................",
    "...............###o#o#o#o#o#o#o#o#o#o###...............",
    "...........####ooo#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".........#########o###o###o###o###o###o########........",
    "........###########o#o#o#o#o#o#o#o#o#o##########.......",
    ".......####ooooo####o###o###o###o###o###ooooo###.......",
    "......####ooooooo##o#o#o#o#ooo#o#o#o###ooooooo###......",
    ".....#####ooooooo#####o#o#o###o#o#o####oooooo#####.....",
    "....##oo##ooooooo##ooooooooo#oooooooo##ooooooo#####....",
    "...###o###ooooooo###o#o#o#o###o#o#o#o##oooooo###o###...",
    "..###o#o##ooooooo##ooooooooo#oooooooo##ooooooo##oo###..",
    ".#####o###ooooooo###o#o#o#o#o#o#o#o#o##oooooo###o#####.",
    ".####ooo##ooooooo##oooooooooooooooooo##ooooooo###oo###.",
    ".#####o###ooooooo###o#o#o#o#o#o#o#o#o##oooooo###o#####.",
    ".####o#o##ooooooo##oooooooooooooooooo##ooooooo##oo####.",
    "######o#o##ooooo##o#o#o#o#o#o#o#o#o#o###ooooo###o#o####",
    ".####ooo##########oo#ooo#ooooooo#ooo#o#########o#o####.",
    ".#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####.",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####....",
    ".....#####o###o###o#o#o#o#o#o#o#o#o#o#o###o#######.....",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#########.......",
    "........###########o#o#o#o#o#o#o#o#o###########........",
    "..........###################################..........",
    "............###############################............",
    "...............#########################...............",
    "..................###################..................",
    "...........................#..........................."
  ] };

  const head = { x: 42, y: 16, rows: [
    "..............#....................................#..............................",
    "..........#########............................#########..........................",
    "........#############........................#############........................",
    ".......###############......................###############.......................",
    "......#################....................########o########......................",
    ".....#######o#o#o#######......##################o#o#o#o######.....................",
    ".....####o#o#o#o#o#o####...####################o#o#o#o#o#####.....................",
    "....######ooo##oo#oo############################o#o#o#ooo#####....................",
    "....#####o#########o#############o#o#o#o###############o#o####....................",
    "...#####o#####o#####o#########o#o#o#o#o#o#o#o###########o#o####...................",
    "...####o#o###ooo###o#o#####o#o#o#o#o#o#o#o#o#o#o#####o###o#####...................",
    "...####oo##ooooooo##o#####o#o#ooooooooooooooooo#o#o###o###o####...................",
    "...####o###o#o#o#o#######o#o#ooooooooooooooooo#o#o#o#####o#####...................",
    "..####o#o##ooooooo####o#o#o#ooooooooooooooooooo#ooo#o#####o#####..................",
    "...####o##oo#ooo#o###o#o#ooooooooo#o#o#o#o#ooo#o#o#o#o#########...................",
    "...####oo##oooooo###o#o#ooooooooooooooooooooooooooooo#o###o####...................",
    "...####o###o#o#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    "...#####o##oooo###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oooooo#oooo####...................",
    "....#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo##....................",
    "....############o#o#ooooooooooooooooooooooooooooooo#######ooo#....................",
    ".....####o#######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####ooo##o###...................",
    ".....###########o#o#ooooo#####ooooo#ooo#ooo#ooo#oo####ooo##oo##...................",
    "......#########o#o#o#ooo#######o#o#o#o#o#o#o#o#o#o####ooo##o####..................",
    ".......#######o#ooooooo####ooo##ooooooooooooooooo###########oo##..................",
    ".......######o#o#o#o#o#####ooo###o#o#o#o#o#o#o#o#o#########o####..................",
    "......######o#o#ooo#ooo####ooo##ooo#ooo#ooo#ooo#oo#########oo####.................",
    ".....####o#o#o#o#o#o#o###########ooo#o#o#o#o#o#o#o#########o#####.................",
    "....####o#o#o#ooooooooo#########ooooooooooooooooo###################..............",
    "...####o#o#o#o#o#o#o#o###########o#o#o#o#o#o###########################...........",
    "..####o#o#o#ooo#ooo#ooo#########ooo#ooo##############oo#ooo#oo##########..........",
    "..###o#o#o#o#o#o#o#o#ooo#ooo###o###############o#o#o#o#o#o#o#o#o#o#######.........",
    ".#####o#o#ooooooooooooooo#################ooo#ooo#ooooooooooo#ooo#ooo#####........",
    ".####o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#ooooooooooooooooo#o#o#o#o#####.......",
    ".###o#o#ooo#ooo#ooo#ooo#oo######ooo#ooooooooooooooooooooooooooooooo#ooo#####......",
    ".####o#o#o#o#o#o#o#o#o#o#####o#o#ooo#ooooooooooooooooooooooooooo#ooo#o#o#####.....",
    ".###o#o#oooooooooooooooo###oo#ooooooooooooooooooooooooooooooooooooooo#ooo#####....",
    "#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooooooooooooo#o#o#ooooo#o#o#o#o#o#o#####...",
    "####o#o#ooo#ooo#ooo#oo###oo#ooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "#####o#o#o#o#o#o#o#o#####o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####..",
    "####o#o#ooooooooooooo##oo#oooooooo#####oooooooooooooooooooooooooo#####oooooo####..",
    "#####o#o#ooooooooooo###o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.",
    "####o#o#ooooooooooo#####oooooooo#########oooooooooooooooooooooo#########ooo#o####.",
    ".####o#o#ooooooo#o#o###o#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#oo##########ooo#o###.",
    ".###o#o#oooooooooooo##oooooooooo#########oooooooooooooooooooooo#########ooooo####.",
    ".####o#o#o#o#o#o#o#o###o#o#o#o#############o#o#o#o#o#o#o#o#o#o###########o#o#o####",
    ".###o#o#ooo#ooo#ooo###o#oooooooo#########oooooooooooooooooooooo#######o#oooooo####",
    ".####o#o#o#o#o#o#o#o###o#ooo#ooo#######o#ooo#ooo#ooo#ooo#ooo#oo######o###ooo#o####",
    ".#####o#oooooooooooo##oooooooooo######o##oooooooooooooooooooooo######o##ooooo#o###",
    "..###o#o#o#o#o#o#o#o###o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o####",
    "..####o#ooo#ooo#ooo###o#oooooooooo#####oooooooooooooooooooooooooo#####ooooo#ooo###",
    "..#####o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "...###o#o#ooooooooooo##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "...####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...#####o#o#o#o#ooo#oo###oo#ooooooooooooooooooooooooooooooooooooooooooooooo#oo####",
    "....###o#o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###.",
    "....####o#o#o#o#o#ooo#o###ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    ".....####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......####o#o#o#o#o#o#o#o###ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#####..",
    "......#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####...",
    ".......#####o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    "........#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".........#####o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "..........#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "...........#####o#o#o#o#o#o#o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.........",
    "............#######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o##########..........",
    "..............######o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo###########............",
    "...............########o#o#o#o#o#o###########o#o#o#o################..............",
    "................##############o#o#o#o###########################..................",
    "...................##########################################.....................",
    ".....................####################################.........................",
    "..........................#################......................................."
  ] };

  const smile = { x: 72, y: 70, rows: [
    "........................................##.",
    ".##..................................######",
    "####..............................########.",
    ".######.......................##########...",
    "..########...............#############.....",
    "....###############################........",
    "......#########################............",
    "..........################................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 17, 1, 1);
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
    const t=frame%60;
    const gape=pulse(t,6,22,28,45);
    paint(feet);
    paint(body);
    stretch(mouth,92,72,1,1+.55*gape);
    paint(jaw,-R(2*gape),R(10*gape));
    paint(head,0,-R(8*gape));
    if(gape<.2)paint(smile,0,-R(8*gape));
    return canvas;
  };
})();
return hippo_plain_mono;
},
function(){
const koala_plain_mono = (() => {
  // コアラ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const seat = { x: 10, y: 49, rows: [
    ".................................................#.................................................",
    "........................................###################........................................",
    "....................................###########################....................................",
    ".................................#################################.................................",
    "...............................#####################################...............................",
    ".............................############o#o#o#o#o#o#o#o#o############.............................",
    "...........................###########ooo#ooo#ooo#ooo#ooo#ooo###########...........................",
    ".........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................",
    "......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......................",
    "....................###########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###########....................",
    "...................######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######...................",
    ".................#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...............####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####...............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".............#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "............#####o#o#o#o#o#o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#####............",
    "............###oo#ooo#oooooo###oo#ooo#ooo#ooooooooooooooooooooooo#oo##ooooooo#ooo#oo###............",
    "...........####o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#ooooooooooooooo#ooo#o###o#o#o#o#o#o#o####...........",
    "..........####o#o#ooooooooooo###o#o#o#o#ooooooooooooooooooooooooooo###ooooooooooo#o#o####..........",
    ".........####o#o#o#o#o#o#o#o#####o#o#ooo#ooo#oooooooooooooooooooooo####o#o#o#o#o#o#o#o####.........",
    ".........###o#ooooooooooooooo###o#ooooooooooooooooooooooooooooooooo###ooooooooooooooo#o###.........",
    "........#####o#o#o#o#o#o#o#o#o###o#ooo#oooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#####........",
    "........####o#o#ooooooooooooo###o#ooooooooooooooooooooooooooooooooo###ooooooooooooo#o#o####........",
    ".......####o#o#o#o#o#o#o#o#o#o###ooo#ooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oo#ooooooooooooooo####ooooooooooooooooooooooooooooooooo####ooooooooooooooo#oo####.......",
    ".......####o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o####.......",
    ".......###o#o#ooooooooooooooooo##ooooooooooooooooooooooooooooooooo##ooooooooooooooooo#o#o###.......",
    "......#####o#o#o#o#o#o#o#o#o#o####oo#oooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#####......",
    "......####ooo#ooooooooooooooooo###ooooooooooooooooooooooooooooooo###ooooooooooooooooo#ooo####......",
    "......###o#o#o#o#o#o#o#o#o#o#o#####oooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o###......",
    "......####o#o#ooooooooooooooo#o###ooooooooooooooooooooooooooooooo###o#ooooooooooooooo#o#o####......",
    "......###o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o###......",
    "......####ooo#ooooooooooooooo#oo##ooooooooooooooooooooooooooooooo##oo#ooooooooooooooo#ooo####......",
    "......###o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o###......",
    "......####o#o#o#ooooooooooo#o#o###ooooooooooooooooooooooooooooooo###o#o#ooooooooooo#o#o#o####......",
    "......#####o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####ooo#ooo##oooooo#ooo#o###ooooooooooooooooooooooooooooooo###o#ooo#oooooo##ooo#ooo####......",
    ".......####o#############o#o#o####ooooooooooooooooooooooooooooooo####o#o#o#############o####.......",
    ".......###########o#########o#o##ooooooooooooooooooooooooooooooooo##o#o#########o###########.......",
    ".......######o#o#o#o#o#o#####o###ooooooooooooooooooooooooooooooooo###o#####o#o#o#o#o#o######.......",
    "......#####ooooooooooooooo#######ooooooooooooooooooooooooooooooooo#######ooooooooooooooo#####......",
    ".....####o#o#o#o#o#o#o#o#o#o####oo#oooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o####.....",
    "....####ooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooo####....",
    "...####o#o#o#o#o#o#####o#o#o#o###ooooooooooooooooooooooooooooooooo###o#o#o#o#####o#o#o#o#o#o####...",
    "...###oooooooooooo#####oooooooo##ooooooooooooooooooooooooooooooooo##oooooooo#####oooooooooooo###...",
    "..#####o#o#o#####o#####o#####o#####oooooooooooooooooooooooooooooo####o#####o#####o#####o#o#o#####..",
    "..###ooooooo#####o#####o#####ooo##ooooooooooooooooooooooooooooooo##ooo#####o#####o#####ooooooo###..",
    ".####o#o#o#o#####o#####o#####o#o###o#ooooooooooooooooooooooooooo###o#o#####o#####o#####o#o#o#o####.",
    ".####ooooooo#####ooooooo#####ooo###ooooooooooooooooooooooooooooo###ooo#####ooooooo#####ooooooo####.",
    ".####o#o#o#o#####o#o#o#o#####o#o###ooooooooooooooooooooooooooooo###o#o#####o#o#o#o#####o#o#o#o####.",
    ".###oooooooooooooooo#oooooooooooo##ooooooooooooooooooooooooooooo##oooooooooooo#oooooooooooooooo###.",
    ".####o#o#o#o#o#o#########o#o#o#o###o#ooooooooooooooooooooooooooo###o#o#o#o#########o#o#o#o#o#o####.",
    "####ooooooooooo###########ooooooo###ooooooooooooooooooooooooooo###ooooooo###########ooooooooooo####",
    ".####o#o#o#o#o#############o#o#o###ooo#ooooooooooooooooooooooooo###o#o#o#############o#o#o#o#o####.",
    ".####ooooooooo#############ooooo###ooooooooooooooooooooooooooooo###ooooo#############ooooooooo####.",
    ".####o#o#o#o#################o#o###o#ooo#ooo#ooooooooooooooooooo###o#o#################o#o#o#o####.",
    ".#####oooooooo#############ooooo###ooooooooooooooooooooooooooooo###ooooo#############oooooooo#####.",
    ".######o#o#o#o#############o#o#####o#o#ooo#ooo#ooooooooooooooo#o#####o#o#############o#o#o#o######.",
    "..####o#ooooooo###########ooo#o###o#o#o#ooooooooooooooooooooooooo###o#ooo###########ooooooo#o####..",
    "..#####o#o#o#o#o#########o#o#o#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#########o#o#o#o#o#####..",
    "...####oo#oooooooooo#oooooooo#########ooo#ooooooooooooooooooooo#######oooooooo#oooooooooo#oo####...",
    "...######o#o#o#o#o#o#o#o#o#o#############o#o#o#ooo#ooo#ooo#oo##########o#o#o#o#o#o#o#o#o#o######...",
    "....######o#o#o#o#o#o#o#o#o##########################o##################o#o#o#o#o#o#o#o#o######....",
    ".....######o#o#o#o#o#o#o#o######.#################################.######o#o#o#o#o#o#o#o######.....",
    "......########ooo#ooo#oo#######.....###########################.....#######oo#ooo#ooo########......",
    ".......#######################..........###################..........#######################.......",
    ".........###################.....................#.....................###################.........",
    "..........#################.............................................#################..........",
    ".............###########...................................................###########.............",
    "..................#.............................................................#.................."
  ] };

  const left = { x: -3, y: 0, rows: [
    ".......................#..............................",
    "......................###.............................",
    "....................######.#######....................",
    "...................####################...............",
    ".................#####o##################.............",
    "..............#######oo####################...........",
    ".............#######o#o#o#o#o#o#o#o#o#######..........",
    "...........########ooo#ooo#ooo#ooo#ooo#o######........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".........#####oo#ooo#ooo#ooooooo#ooo#ooo#oo#####......",
    "........####o#o#o#o#o#ooooooooooo#o#o#o#o#o#o####.....",
    ".......####ooo#ooo#ooooooooooooooooooo#ooo#ooo###.....",
    "......####o#o#o#o#ooooooooooooooooo#o#o#o#o#o#####....",
    ".....####ooo#ooooooooooooooooooooooooooo#ooo#oo####...",
    "....####o#o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o####...",
    "...####ooo#ooooooooooooooooooooooooooo#ooo#ooo#o####..",
    "...###o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####oo#ooooooooooooooooooooooooooooooo#ooo#ooo#####.",
    "..####o#o#ooooooo#ooooooooooooooooooo#o#o#o#o#o#o####.",
    ".####o#ooooooooooooooooooooooooooooooooooo#ooo#ooo###.",
    ".#####o#o#ooooo#ooooooooooooooooooooooo#o#o#o#o#o####.",
    ".####ooooooooooooooooo#o#o#o#ooooooooooooooo#ooo#o####",
    ".###o#o#o#ooo#ooooooo#o#o#o#o#o#ooooo#ooo#o#o#o#o#####",
    "####oo#ooooooooooooooo#ooo#ooo#ooooooooooo#ooo#ooo####",
    "####o#o#ooooo#ooooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#####",
    "#####ooooooooooooo#o#o#o#o#o#o#ooooooooooooo#ooo#o####",
    "####o#ooo#ooooooo#o#o#o#o#o#o#o#ooooo#ooo#o#o#o#o####.",
    "####oo#ooooooooooo#ooo#ooo#ooo#ooooooooooooooo#ooo###.",
    "####o#o#o#o#ooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o####.",
    "#####ooooooooooooo#o#o#o#o#o#ooooooooooooooo#ooo#####.",
    "####o#ooo#ooooooo#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o###..",
    "####oo#ooooooooooo#ooo#ooo#ooooooooooooooooooo#o####..",
    "####o#o#o#o#ooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#####..",
    ".####ooooooooooo#o#o#o#o#o#ooooooooooooooooo#ooo###...",
    ".###o#ooo#ooooooo#ooo#ooo#o#ooooo#ooo#ooo#o#o#o####...",
    ".####o#ooooooooooooooooooooooooooooooooooo#ooo#####...",
    ".#####o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o####...",
    ".####ooooooooooooooo#ooooooooooooooooooo#ooo#oo###....",
    "..####o#o#ooooooooooooooooooooooo#ooo#o#o#o#o#####....",
    "..###o#ooooooooooooooooooooooooooooooo#ooo#ooo####....",
    "..####o#o#o#o#o#ooooo#ooooooo#o#o#o#o#o#o#o#o####.....",
    ".####ooo#ooooooooooooooooooooooooooo#ooo#ooo#o###.....",
    ".###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.....",
    ".###oo#ooooooooooooooooooooooooooooooo#ooo#oo####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "#########ooooooooooooooooooooooooooo#ooo#ooo####......",
    ".#######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####......",
    "..######oo#ooo#ooooooooooooooooooo#ooo#ooo#o###.......",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "....#####ooo#ooo#ooooooo#ooooooo#ooo#ooo#oo####.......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "....####o####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo####........",
    "....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".....############ooo#ooo#ooo#ooo#ooo#ooo#####.........",
    "......#####.######o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".......##....######ooo#ooo#ooo#ooo#oo######...........",
    "...............#######o#o#o#o#o#o#o#######............",
    "................###########o#o##########..............",
    "..................#####################...............",
    "....................#################.................",
    "........................##########...................."
  ] };

  const right = { x: 71, y: 0, rows: [
    "..............................##......................",
    ".............................####.....................",
    "....................#######.######....................",
    "...............####################...................",
    ".............#################o######.................",
    "...........####################oo#######..............",
    "..........########o#o#o#o#o#o#o#o########.............",
    "........######oo#ooo#ooo#ooo#ooo#oo########...........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "......#####ooo#ooo#ooo#ooooooo#ooo#ooo#o#####.........",
    ".....#####o#o#o#o#o#ooooooooooo#o#o#o#o#o#####........",
    ".....####ooo#ooo#ooooooooooooooooooo#ooo#oo####.......",
    "....####o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#####......",
    "...####ooo#ooo#ooooooooooooooooooooooooooo#oo####.....",
    "...###o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo#o#o#o#####....",
    "..####oo#ooo#ooooooooooooooooooooooooooooooo#oo####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o####...",
    ".####o#ooo#ooo#ooooooooooooooooooooooooooooooo#o####..",
    ".#####o#o#o#o#o#ooo#ooooooooooooooo#ooooooo#o#o#o###..",
    ".####ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#####.",
    ".###o#o#o#o#o#ooooooooooooooooooooooo#o#ooo#o#o#o####.",
    "####oo#ooo#ooooooooooooooo#o#o#ooooooooooooooo#ooo###.",
    "####o#o#o#o#ooo#ooooooo#o#o#o#o#o#ooooo#ooooooo#o####.",
    "#####ooo#ooooooooooo#ooo#ooo#ooo#ooooooooooooooo#o####",
    "####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#ooooo#ooo#o#o#####",
    "####oo#ooo#ooooooooooo#o#o#o#o#o#o#ooooooooooooooo####",
    ".###o#o#o#o#ooo#ooooooo#o#o#o#o#o#o#ooooooo#ooo#o#####",
    ".####ooo#ooooooooooooooo#ooo#ooo#ooo#ooooooooooo#o####",
    ".#####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooooo#o#o#o#o#####",
    ".####o#ooooooooooooooooo#o#o#o#o#o#o#ooooooooooooo####",
    "..####o#o#o#ooo#ooooooooo#o#o#o#o#o#ooooooo#ooo#o#####",
    "..###ooo#ooooooooooooooo#ooo#ooo#ooo#ooooooooooo#o####",
    "..####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooooo#o#o#o#####",
    "...####ooo#ooooooooooooooo#o#o#o#o#o#ooooooooooooo###.",
    "...###o#o#o#ooo#ooo#ooooooo#ooooooo#o#ooooo#ooo#o####.",
    "...####o#ooo#ooooooooooooooooooo#ooooooooooooooo#####.",
    "...#####o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o####.",
    "....###ooo#ooo#ooooooooooooooooooooooooooooooo#oo####.",
    "....####o#o#o#o#ooo#ooo#ooooooooooooooooooo#ooo#o###..",
    "....#####ooo#ooooooooooooooooooooooooooooooooooo####..",
    ".....###o#o#o#o#o#o#o#o#o#ooooo#o#ooooo#o#o#o#o#o###..",
    ".....###oo#ooo#ooooooooooooooooooooooooooooooo#oo####.",
    ".....#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.",
    ".....####ooo#ooo#ooooooooooooooooooooooooooo#ooo#o###.",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "......###o#ooo#ooo#oooooooooooooooooooooooooo#########",
    "......####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o########.",
    ".......###oo#ooo#ooo#ooooooooooooooo#ooo#ooo#o######..",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    ".......####ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo####....",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "........###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o####....",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    ".........####o#ooo#ooo#ooo#ooo#ooo#ooo###########.....",
    "..........######o#o#o#o#o#o#o#o#o#o#o#####.#####......",
    "...........######ooo#ooo#ooo#ooo#oo######....##.......",
    "............########o#o#o#o#o#o########...............",
    "..............##########oo############................",
    "...............#####################..................",
    ".................#################....................",
    "....................##########........................"
  ] };

  const mask = { x: 14, y: 0, rows: [
    "..................................................##.............................................",
    "...............................................######............................................",
    ".............................................#########..##.......................................",
    "...........................................################......................................",
    "....................................#############o##########.....................................",
    "...............................###############o#o#o##########....................................",
    ".............................################o#o#o#####o##########...............................",
    "...........................###############ooo#ooo#ooo#ooo############............................",
    ".........................########o#o#o#o#o#o#o#o#o#o#o#o################.........................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.......................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....................",
    ".....................#####ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo########....................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    "...................#####o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#######.................",
    "..................#####o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    ".................#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...............",
    "................#####o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "...............#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.............",
    "..............#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".............#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...........",
    ".............####o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "............####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####..........",
    "...........####o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "...........###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###.........",
    "..........#####o#o#o#o#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..........####o#oooooooooooooooooooooooooo##oo#oooooooooooooooooooooooooooooooooooo#o####........",
    ".........####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".........###o#oooooooooooooooooooooooooooo#oo#oo#oooooooooooooooooooooooooooooooooooo#o###.......",
    "........#####o#o#o#ooo#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "........####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####......",
    "........###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".......####oo#oooooooooooooooooooooooooooooooooooooo##########ooooooooooooooooooooooo#oo####.....",
    ".......####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".......###o#oooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooooooo#o###.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#####....",
    "......####ooooooooooooooooooooooooooooooooooooooo#######o##########oooooooooooooooooooooo####....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo##o#########o#o#o#o#o#o#o#o#o#o#o#o####...",
    "......####o#oooooooooooooooooooooooooooooooooooo####ooooo#o#o#######ooooooooooooooooooo#o#####...",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#######o#o#o#o#o#o#o#o#o#o#o####...",
    ".....#####ooooooooooooooooooooooooooooooooooooo###o#ooooo#o#o#o######oooooooooooooooooooo#o####..",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo##o###o#######o#o#o#o#o#o#o#o#o#o#o#####..",
    ".....#####ooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o########oooooooooooooooooooo#o####..",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....###o#ooooooooooooooooooooooooooooooooooooo#########o############oooooooooooooooooooo#oo####.",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....###o#oooooooooooooooooooooooooooooooooooo#######################oooooooooooooooooooo#o#o###.",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....###o#oooooooooooooooooooooooooooooooooooo#######################oooooooooooooooooooo#ooo###.",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#####o#o#oooooooooooooooooooooooooooooooooo##################o####oooooooooooooooooooo#o#o####",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#######o#oooooooooooooooooooooooooooooooooooo##################o####oooooooooooooooooooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#################o#####o#ooo#o#o#ooooooooo#o#o#####",
    "####o#o#o#o#o#oooooooooooooooooooooooooooooooo#######################oooooooooooooooooo#o#o#o####",
    ".####o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#ooooo#######################ooooooo#o#ooooo#ooo#o#o#####",
    "..####ooo#ooo#ooooooooooooooooooooooooooooooooo######################oooooooooooooooooooo#ooo####",
    "...####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#oooooooo#####################oooooooooo#ooo#ooo#o#o#o####.",
    "..####o#o#o#o#o#oooooooooooooooooooooooooooooooo####################ooooooooooooooooooo#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oooooooooooo##################ooooooooooooo#ooo#o#o#o#o####.",
    "###oo#ooo#ooo#oooooooooooooooooooooooooooooooooooo################ooooooooooooooooooo#ooo#oo####.",
    ".######o#o#o#o#o#o#ooo#o#o#ooo#ooo#oooooooooooooooo##############ooooooooooooo#ooo#o#o#o#o#o###..",
    "..######o#o#o#o#o#ooooooooooooooooooooooooooooooooooo###########ooooooooooooooooooooo#o#o#o####..",
    "...######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####..",
    ".....#####ooo#ooo#oooooooooooooooooooooooooooooooooo#oooooooooo#ooooooooooooooooooooo#ooo#####...",
    ".......####o#o#o#o#o#o#ooo#ooo#ooo#oooooooooooooooo####oooooo####ooooooooooooo#ooo#o#o#o#o###....",
    ".......#####o#o#o#o#o#oooooooooooooooooooooooooooooo############ooooooooooooooooo#o#o#o#o####....",
    "........#####o#o#o#o#o#o#ooo#ooo#ooo#oooooooooooooooo##########ooooooooooooo#ooo#o#o#o#o####.....",
    ".........#####ooo#ooo#oooooooooooooooooooooooooooooooo########ooooooooooooooo#ooo#ooo#o####......",
    "..........###o#o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooo#ooooooooooooooo#o#o#o#o#o#o####.......",
    "...........###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####........",
    "............#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#o#o####.........",
    ".............#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo######..........",
    "..............#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######...........",
    "...............#####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o########............",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#########................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################....................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o##################.......................",
    "........................###############################################..........................",
    "...........................#######################################...............................",
    "..............................#############################......................................",
    "...................................#################............................................."
  ] };

  const eyes = { x: 40, y: 35, rows: [
    "......................................................#.....",
    "......#.............................................#####...",
    "...#######.........................................#######..",
    "..#########.......................................#########.",
    "..#########.......................................####ooo##.",
    ".#####ooo###......................................####ooo##.",
    ".#####ooo###......................................####ooo##.",
    ".#####ooo###.....................................###########",
    "#############.....................................#########.",
    ".###########......................................#########.",
    ".###########......................................#########.",
    ".###########......................................#########.",
    "..#########........................................#ooo###..",
    "..##ooo####.........................................#####...",
    "...#######............................................#.....",
    "......#....................................................."
  ] };

  const lids = { x: 39, y: 42, rows: [
    ".##..........#...................................##..........#.",
    "####.......####.................................####.......####",
    ".#####....####...................................####.....####.",
    "..###########.....................................###########..",
    "...#########.......................................#########...",
    ".....#####...........................................#####....."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const sleep=pulse(t,12,21,32,42);
    const dy=R(3.2*sleep);
    paint(seat);
    paint(left,0,dy+R(4*sin(t*PI/15)));
    paint(right,0,dy+R(4*sin((t-2)*PI/15)));
    paint(mask,0,dy);
    if(sleep>.85)paint(lids,0,dy);
    else stretch(eyes,69,45,1,1-sleep,0,dy);
    return canvas;
  };
})();
return koala_plain_mono;
},
function(){
const riverotter_mono = (() => {
  // カワウソ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const brush = { x: -3, y: 55, rows: [
    "........................................................#..........",
    ".......................................................###.........",
    "......................................................#####........",
    "...###...............................................#######.......",
    "..#####.............................................########.......",
    ".#######...........................................##########......",
    "#########.........................................#####o#o###......",
    "####o#####.......................................#######o#####.....",
    "###o#o#####.....................................#####o#o#o####.....",
    "############..................................################.....",
    "#####o#o#####................................######o#o#o#o#####....",
    ".###o###o######............................#########o###o######....",
    ".####o#o#o######..........................#####o#o#ooo#o#o#o####...",
    "..########o#######.....................#########o#o#o###########...",
    "..#####o#o#o#o#######...............#########ooo#ooo#o#o#o#o####...",
    "...#####o###o#############.....#############o#o#o#o#o###o###o####..",
    "...####o#o#o#o#o#########################o#ooo#ooo#ooo#o#o#o#o###..",
    "....############o#######################o#o#o#o#o#o###############.",
    ".....####o#o#o#o#ooo#o#############o#ooo#ooo#ooo#o#o#o#o#o#o#o####.",
    "......######o###o#o#o#o#o###o###o#o#o#o#o#ooo#o#o###o###o###o#####.",
    ".......####o#o#o#ooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#####",
    "........############o#o#o#o#o#o#o#o#o#o#o#o#o######################",
    ".........####o#o#o#o#ooooooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o####.",
    "..........######o###o###o#ooo#ooo#o#o#o#o###o###o###o###o###o####..",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "............###################################################....",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "...............#####o###o###o###o###o###o###o###o###o########......",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    ".................#########################################.........",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    "....................############o###o###o###o##########............",
    "......................##############################...............",
    "........................##########################.................",
    "...........................####################....................",
    "...............................###########........................."
  ] };

  const far = { x: 46, y: 67, rows: [
    "..............###..............................###...........",
    "..........########.........................########..........",
    ".....##############...................##############.........",
    "...#################................#################........",
    "..##########o#o#####...............###########o#o####........",
    ".###################..............###################........",
    "####o#o#o#o#o#o#####.............###o#o#o#o#o#o#o####........",
    "####################.............####################........",
    "####o#o#o#o#o#o#####.............#####o#o#o#o#o#o####........",
    "####################.............####################........",
    "####o#o#o#o#o#o#####.............#####o#o#o#o#o#o####........",
    "####################.............####################........",
    ".###o#o#o#o#o#o#####..............####o#o#o#o#o#o####........",
    ".###################..............###################........",
    ".###o#o#o#o#o#o#####..............####o#o#o#o#o#o####........",
    ".#####################............#####################......",
    ".###o#o#o#o#o#o########...........####o#o#o#o#o#o#######.....",
    ".#######################..........#######################....",
    ".#####o#o#o#o#o#o#o######.........####o#o#o#o#o#o#o#o#####...",
    ".#########################........#########################..",
    ".#####o#o#o#o#o#ooo#o#o####.......####o#o#o#o#o#ooo#o#o#####.",
    ".################ooo########......################ooo########",
    "..####o#o#o#o#o#o#ooo#o#####.......###o#o#o#o#o#o#o#ooo#o####",
    "..##########################.......##########################",
    "..####o#o#o#o#o#o#o#o#o####........###o#o#o#o#o#o#o#o#o#o###.",
    "..#########################........#########################.",
    "..########################.........########################..",
    "...######################...........######################...",
    "....####################.............####################....",
    ".....##################...............##################....."
  ] };

  const longcoat = { x: 28, y: 36, rows: [
    "...................................................####...................",
    "..............................................##########..................",
    ".........................................################.................",
    "......................................####################................",
    "...................................################o#######...............",
    ".................................###########o#o#o#o#o#o#####..............",
    "..............................###########o###o###o###o#######.............",
    "............................##########o#o#o#o#o#o#o#o#o#o#####............",
    "..........................#########o###o###o###o###o###o#######...........",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".......................######o###o###o#o#o#o#o#o#o#o#o###o#######.........",
    ".....................#######o#o#o#ooooooooooooo#ooo#ooo#o#o#o#####........",
    "...................########o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.......",
    "..................######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######.....",
    "...............#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####....",
    "..............#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###...",
    ".............#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##..",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo###.",
    "...........#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oooooooooo###.",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo###.",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo#ooo#ooo####",
    ".......#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#oooooooooooooo####",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o######",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o###",
    ".....####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#ooo#ooo#ooo#ooo####",
    ".....###o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo#oooooo#o###",
    "....#######o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#####o#o######",
    "....####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo#####oooo#o###",
    "...######o#o#o###o###o###o###o###o###o###o###o###o#o#o#ooo#o#o###o#o#o####",
    "...#####ooooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o###ooo#o###",
    "...####o#o#o###o###o#######o###o###o###o###o###o#o#o#o#o###o#######o######",
    "...###o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o###o#o#####",
    "..#######o###o###o###o###o###o###o###o###o##oo#ooo#o#o###o###o#######o####",
    "..#####oooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooo###ooooo#o#o#o#o#o###o#o####.",
    "..#####o#o#o###o###o#######o###o###o###o#o#o###o#o#o###o###o###o###o#####.",
    "..####ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oooo##ooooo#o#o#o#o#o#o###o#o####.",
    "..###o#o#o###o###o###o###o###o###o###o#ooo#o#####o###o###o###o##########..",
    "..####o#o#o#o#o#o#o#o#####o#o#o#o#o#oooooooo##o#o#o#o#o#o#o#o#o###o#####..",
    "..#####o###o###o###o#######o###o###o#o#o#o#o###o###o###o###o###########...",
    "..####o#o#o#o#o#o#o#o###o#o#o#oooooooooooooo##o#o#o#o#o#o#o#o#####o###....",
    "..###o###o###o###o#######o#ooo#ooo#ooo#ooo#o#####o###o###o###o###o###.....",
    "..####o#o#o#o#o#o#o####ooooooooooooooooooooo##o#o#o#o#o#o#o#o###o####.....",
    "..#####o###o###o#######o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o####......",
    "..####o#o#o#o#o#o#o###oooooooooooooooooooooo##o#o#o#o#o#o#o########.......",
    "..###o###o###o#######o#ooo#ooo#ooo#ooo#ooo#o#####o###o###o########........",
    "..####o#o#o#o#o#o###o#oooooooooooooooooooooo##o#o#o#o#o#o#######..........",
    ".######o###o###o#######o#o#o#o#o#o#o#o#o#o#####o###o###o#######...........",
    ".#####o#o#o#o#o#o#######o#o#ooooooooooooooo###o#o#o#o#o#o#####............",
    ".####o###o###o###############o###o#ooo#ooo#######o###o###o####............",
    ".###o#o#o#o#o#o#o#############o#o#o#o#o#o#o###o#o#o#o#o#o####.............",
    ".######o###o###o#######################o#######o###o###o#######...........",
    "####o#o#o#o#o#o#o#######.#####################o#o#o#o#o#o########.........",
    "#####o###o###o#o#########...#################o###o###o#o#o########........",
    "####o#o#ooooo#o#o#o#######......############o#o#o#ooooo#o#o#o######.......",
    "###o###o###o###o###o#######..............######o###o###o###o###o####......",
    "####o#o#o#o###o#####o#o#####.............###o#o#o#o#####o###o#o#o####.....",
    "#####o###o###########o######.............####o###o###########o#######.....",
    "####o#o#o#o#####o###o#o#o###.............#####o#o#o#o###o#####o#o####.....",
    "#######o###o###o#######o####.............######o###o###########o#####.....",
    ".#####o#o#o#o###o#####o#####..............####o#o#o#o#####o###o#o####.....",
    "..#######o#################................##########o##############......",
    "...#######################..................#######################.......",
    "....#####################....................#####################........",
    "......##################.......................##################........."
  ] };

  const head = { x: 60, y: 22, rows: [
    "..........................###########..........................",
    ".......................##################......................",
    ".....................#######################...................",
    "...................###########o#o#############.................",
    "..................#######o#o#o#o#o#o#o##########...............",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#######.............",
    "................#######o###o#o#o#o#o#o#o###o#######............",
    "...............#####o#o#o#ooooooooooooooo#o#o#o#####...........",
    "..............#####o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#####..........",
    ".........#...#####o#ooooooooooooooooooooooo#ooo#o#####.........",
    "......#############o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######........",
    "....############o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####.......",
    "...######o#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...###o#ooo###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.....",
    "..###o#o#o#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".#####o#######o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o####....",
    ".####o#######o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#######o###....",
    ".###ooo##o##o#o#ooo#ooo#ooo#########ooo#ooo#ooo####ooo######...",
    ".####o##o######o#o#o#o#o#o#####ooo###o#o#o#o#o#o###ooo#o####...",
    "####o###o###o#ooo#ooo#ooo#o####ooo##o#ooo#ooo#oo###ooo##o###...",
    ".####o#o###o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o###############..",
    ".###ooo#####o#o#ooo#ooo#oo###########oo#ooo#ooo#########o####..",
    ".####o#####o###o#o#o#o#o#o###########o#o#o#o#ooo#######o#####..",
    ".#####o#####o#ooo#ooo#ooo#o#########o#ooo######o#######oo####..",
    "..###o#o###o#o#o#o#o#o#o#o###########oo################o#o###..",
    "...###o#####o#o#ooo#ooo#ooo##ooo###ooo####ooo#####o#ooo#o####..",
    "...########o###o#o#o#o#o#o#o######ooo###ooo########ooooo#####..",
    "....######o#o#ooo#ooo#ooo#ooo#o#ooooo##############oooooo####..",
    "......#####o#o#o#o#o#o#o#o#o#o#oooooo##############ooooooo####.",
    ".......###o#o#o#ooo#ooo#ooo#oooooooooo############ooooooo######",
    "......#####o###o#####o#o#o#o#oooooooooo###########ooooo#######.",
    "......####o#o#o#o#o######ooooooooooooooo#########oooo###o#####.",
    "......#####o#o#o#o#o#o#oo######oooooooooo#######oooooooooo####.",
    "......####o#oooooooooooooooooo###ooooooooo#####oooooooooo#####.",
    "......#####o#ooo#ooo#ooo#ooo#oooooooooooooo###ooooooo##########",
    "......####o#o#ooooooooooooooooooooooo#ooooo###oooo#oooooo#####.",
    ".......####o#o#oo################ooo####o######oo##ooooo#o####.",
    "........####o#o#ooooooooooooooooooooo########o####ooo###o####..",
    ".........######o##oo#ooo#ooo#ooooooooo######ooooooooooo#######.",
    ".........#####o#o#o#oooooooooo###oooooo###ooooooooooooo#o######",
    "..........#####o#o#o#o#oo######ooooooooooooooooooooooo#o######.",
    "...........#####o#o######oooooooooooooooooooooooooooo#o####....",
    "............###########o##oo#ooo#ooo#ooooooooooooo#o######.....",
    ".............#####o#o#o#o#o#ooooooooooooooooooooo#o#o####......",
    "..............#######o#o#o#o#o#o#o#ooo#ooo#ooo#o#o######.......",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".................##########o###o###o###o###o##########.........",
    "..................############o#o#o#o#o#o###########...........",
    "....................##############################.............",
    ".......................#########################...............",
    "..........................##################..................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const sniff=pulse(t,4,9,10,15)+pulse(t,15,19,21,28);
    paint(brush,0,0,(x,y,c)=>{
      const wave=6*sin((t-(x-10)*.3)*PI/24);
      dot(x,y+R(wave*max(0,44-x)/34),c);
    });
    paint(far);
    paint(longcoat);
    paint(head,R(2*sniff),-R(6*sniff));
    return canvas;
  };
})();
return riverotter_mono;
},
function(){
const seal_plain_mono = (() => {
  // アザラシ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -2, y: 51, rows: [
    ".........########...............................",
    "........###########.............................",
    ".......##############...........................",
    "......#####o##########..........................",
    ".....###oooooooooo#####.........................",
    "....#####ooo#o#o#o#o####........................",
    "...#####ooooooo#ooo#o####.......................",
    "...####ooooooooo#o#o#o####......................",
    "...####oooooooooooooooo####.....................",
    "...####o#ooooooooo#o#o#o####....................",
    "...###o#ooo#ooooooo#ooo#o###....................",
    "...####o#o#o#ooooooo#o#o#####...................",
    "...####ooooooooooooooooooo####..................",
    "...####o#o#o#o#o#ooooo#o#o#####.................",
    "...#####ooo#ooo#ooooooo#ooo####.................",
    "....###o#o#o#o#o#ooooooo#o#o####................",
    "....####ooooooooooooooooooooo####...............",
    ".....####o#o#o#o#o#ooooooo#o#o####..............",
    ".....####oo#ooo#ooo#ooooooo#ooo#####............",
    "......###o#o#o#o#o#o#ooooo#o#o#o######..........",
    "......####ooooooooooooooooooooooo#######........",
    ".......####o#o#o#o#o#ooooooo#o#o#o#########.....",
    "........####ooo#ooo#ooooooooooo#ooo##########...",
    "........#####o#o#o#o#o#ooooooooo#o#o#o########..",
    ".........####ooooooo###########################.",
    "..........#####o################################",
    "..........################ooooooooo#############",
    ".........##########o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".......#######oooooooooooooooooooooooooooooo###.",
    "......#######o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o###.",
    ".....#####oooooooooooooooooooooooooooooooooo###.",
    "....#####o#o#ooooooooooooooooooooooo#o#o#o#o####",
    "...####ooooooooooooooooooooooooooooooooooooo####",
    "..#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    ".####ooooooooooooooooooooooooooooooooooooooo####",
    ".####o#ooooooooo#o#o#o#o###o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooo####oooooooooooooooooooo###.",
    "###o#o#ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####.",
    "###ooooooooooo###ooooooooooooooooooooooooo####..",
    "#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".###oooo##ooooooooooooooooooooooooooooo#####....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..#####oooooooooooooooooooooooooooo######.......",
    "...######o#o#o#o#o#o#o#o#o#o#o#o########........",
    "....#########oooooooooooooo###########..........",
    "......##############################............",
    ".......##########################...............",
    "...........###################..................",
    "..................###..........................."
  ] };

  const far = { x: 85, y: 62, rows: [
    "...######............................",
    "..###########........................",
    ".###############.....................",
    "##################...................",
    "####o#o#o#o#########.................",
    "###ooo#ooo#ooo########...............",
    "####o#o#o#o#o#o#o######..............",
    "###o#o#o#o#o#o#o#o######.............",
    "####o#o#o#o#o#o#o#o######............",
    "###ooo#ooo#ooo#ooo#ooo####...........",
    "####o#o#o#o#o#o#o#o#o#o#####.........",
    "###o#o#o#o#o#o#o#o#o#o#o#####........",
    "####o#o#o#o#o#o#o#o#o#o#o#####.......",
    "###ooo#ooo#ooo#ooo#ooo#ooo#####......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "####o#o#o#o#o#o#o#o#ooo#o#o#o#o###...",
    "###o#o#o#o#o#o#o#o#o#ooo#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#ooo#o#o#o#####.",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".#####o#o#o#o#o#o#o#o#o#ooo#o#o#o###.",
    "..#####o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....#####o#ooo#ooo#ooo#ooo#ooo#oo####",
    ".....#######o#o#o#o#o#o#o#o#o#o#o####",
    ".......######o#o#o#o#o#o#o#o#o#o#####",
    "........########o#o#o#o#o#o#o#o#o####",
    "..........#########ooo#ooo#ooo#o####.",
    "...........###########o#o#o#o#o####..",
    ".............#####################...",
    "................#################....",
    "...................#############.....",
    ".......................#######......."
  ] };

  const pelt = { x: 21, y: 18, rows: [
    ".......................................................################...............................",
    "....................................................#######################...........................",
    ".................................................#############################........................",
    "...............................................###########oo#ooo#ooo############......................",
    ".............................................#########o#o#o#o#o#o#o#o#o#o#########....................",
    "............................................######oooooooooooooooooooooooooo########..................",
    "...........................................#####o#o#o#o#ooo#ooo#ooo#ooo#o#o#o########.................",
    "..........................................#####o#ooo#ooooooooooooooooooooooo#ooo#######...............",
    ".........................................#####o#o#o#ooooooooooooooooooooooooooo#o#o#####..............",
    "........................................####oooooooooooooooooooooooooooooooooooooooo#####.............",
    ".......................................#####o#o#ooo#ooooooooooooooooooooooooooooo#o#o#####............",
    "......................................####oo#ooooooooooooooooooooooooooooooooooooooo#oo####...........",
    ".....................................#####o#o#ooooooooooooooooooooooooooooooooooooooo#o#####..........",
    "....................................####ooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "...................................#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#####........",
    "...................................###oo#ooooooooooooooooooooooooooooooooooooooooooooooo#oo####.......",
    "..................................####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#####......",
    ".................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###......",
    ".................................###o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o####.....",
    "................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####....",
    "................................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "...............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "...............................#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...",
    "...............................###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..............................####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..............................####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###..",
    "..............................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".............................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".............................###o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    ".............................###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "............................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "............................####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "............................###o#ooo#ooooooooooooooooooooooooooooooooo#####ooooooooooooooooooooooo####",
    "...........................#####o#o#o#ooooooooooooooooooooooooooooo###oooo###oooooooooooooooooooo#####",
    "...........................###oooooo#oooooooooooooooooooooooooooo#############oooooooooooooooooooo####",
    "..........................####o#o#o#o#o#ooo#ooo##ooooooooooooooooo############ooooooooooooo###o#o#####",
    ".........................####ooo#ooo#o#oooooooooo###ooooooooooooooo##########oooooooooooo###oooooo####",
    "........................####o#o#o#ooo#oooooooooooooo###oooooooooooo#########oooooooooo####ooooooo####.",
    ".......................#####oooooooo#o#oooooooooooooooo###oooooooooo#######ooooooooo###ooooooooooo###.",
    "......................######o#o#ooo#o#o#ooo#oooooooooooooo##ooooooooo#####oooooooo##ooooooo#ooo#o####.",
    ".....................####ooo#ooooooooo#oooooooo####oooooooooooooooooo####ooooooooooooooooo####oo#####.",
    "...................#####o#o#o#ooo#ooo#o#oooooooooo#######ooooooooooooo###ooooooo#oooo######oooooo####.",
    "..................#####ooooooooo#o#ooo#o#ooooooooooooooo####oo#ooooooo###oooooo#######ooooooooooo####.",
    "................######o#o#o#ooo###o##oo#o#o#ooo#ooooooooooooo###ooooo######ooo###oooooooooo#ooo#o####.",
    "...............######ooo#ooooo#o#o#o#ooo#o#oooooooooooooooooo####oo##############ooooooooooooooo####..",
    "..............######o#o#o#ooo#o#o#o#o#ooo#ooooo#############oo#########oo#######oo############o#o###..",
    "............#####ooooooooooooooo#o#ooooo#o#oooooooooooooooooooo######ooooo####oooooooooooooooooo####..",
    "...........#####o#o#o#o##oo#ooo#o#o#ooo#o#o#ooo#ooo#oooooooooooo####ooooooooooooooooooooooo#o#o####...",
    ".........#####oo#ooooo#o#o#ooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo#oo####...",
    "........######o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o###....",
    ".......#####oooooooo#o#o#o#o#ooooo#o#o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "......####o#o#o#ooo###o###o###o#ooo###o#ooo#o#o#o#ooooo#ooo#ooooooooooooooooooooooo#ooo#o#o#o####.....",
    ".....####ooo#ooooooo#o#o#o#o#ooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooo#ooo####......",
    "....####o#o#o#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooooooooooooooooooooooo#o#o#o#o####.......",
    "...####ooooooo#ooooooo#o#o#ooooooooooooooooooooooo#o#o#o#o#oooooooooooooooooooooooooooooo#####........",
    "..####o#o#o###o##oo#ooo##oo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o######.........",
    ".####ooo#ooo#o#o#ooooooooooo#ooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooo#ooo#ooo########..........",
    "####o#o#o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooooooooooooooooooooo#o#o#ooooooooooo#o#o#o#########............",
    "###ooooooooo#o#o#ooooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooo############.............",
    "####o#o#ooo###o##oo#ooo#ooo###o#ooo#ooooooooooooooooooooooooooooooooooooo#o#o#########................",
    "###o#ooooooooo#ooo#o#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo########..................",
    "####o#ooo#ooo#ooo#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#####......................",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......................",
    "####o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.......................",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###........................",
    "####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####........................",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........................",
    ".#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###..........................",
    "..###ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####..........................",
    "..####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####...........................",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............................",
    "....####o#o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o####.............................",
    ".....#####oo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#oo#####..............................",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............................",
    ".......#######oooooooooooooooooooooooooooooooooooooooooooooooooo######................................",
    "........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................................",
    "..........###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########...................................",
    "............################o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....................................",
    "...............######################oooooooooo################.......................................",
    "...................#########################################..........................................",
    "........................#################################.............................................",
    "...............................#####################.................................................."
  ] };

  const open = { x: 71, y: 40, rows: [
    "......#..............................#.....",
    "...#######.........................#####...",
    "..#########.......................#######..",
    "..#########......................####ooo##.",
    ".#####ooo###.....................####ooo##.",
    ".#####ooo###.....................####ooo##.",
    ".#####ooo###....................###########",
    "#############....................#########.",
    ".###########.....................#########.",
    ".###########.....................#########.",
    ".###########......................#ooo###..",
    "..#########........................#####...",
    "..##ooo####..........................#.....",
    "...#######.................................",
    "......#...................................."
  ] };

  const shut = { x: 70, y: 47, rows: [
    ".##..........#..................##..........#.",
    "####.......####................####.......####",
    ".#####....####..................#####....####.",
    "..###########....................###########..",
    "...#########......................#########...",
    ".....#####..........................#####....."
  ] };

  const fin = { x: 45, y: 73, rows: [
    "..........................##............",
    ".......................######...........",
    ".....................#########..........",
    "....................###########.....#...",
    "..................#######ooooo###..###..",
    "................######o#o#o#o#o#o######.",
    "...............######ooooooooooooooo####",
    "..............######o#o#ooo#o#o#o#o#o###",
    "............#####ooooooooooooooooooo####",
    "...........#####o#ooooooooo#o#o#o#o#####",
    "..........####oooooooooooooooooooooo####",
    ".........#####o#ooo#ooo#o#o#o#o#o#o####.",
    "........####oooooooooooooooooooooooo###.",
    ".......#####ooooooooooooo#o#o#o#o#o####.",
    "......####ooooooooooooooooooooooooo###..",
    ".....#####o#ooo#ooo#ooo#o#o#o#o#o#####..",
    "....####oooooooooooooooooooooooooo###...",
    "...#####o#ooooooooooo#o#o#o#o#o#o####...",
    "...###oooooooooooooooooooooooooo####....",
    "..####o#ooo#ooo#ooo#o#o#o#o#o#o####.....",
    ".####ooooooooooooooooooooooooo####......",
    ".#####ooooooooo#o#o#o#o#o#o#o####.......",
    "####oooooooooo#ooooooooooooo####........",
    "####o#o#ooo#o#o#o#o#o#o#o#o####.........",
    "###ooooooooo#ooooo#ooooooo####..........",
    "####o#ooooo#o#o#o#o#o#o#o####...........",
    "###ooooooo#oooooooooooo#####............",
    "####o#o###o#o#o#o#o#o######.............",
    "###ooooo#ooooo#ooooo######..............",
    "####o#o#o#o#o#o#o#######................",
    ".###oooooooooooo#######.................",
    "..####o#o#o#o########...................",
    "...#################....................",
    "....#############.......................",
    ".....##########.........................",
    ".......####............................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const flick=pulse(t,5,11,12,18)+.74*pulse(t,18,23,24,31);
    paint(tail,0,0,(x,y,c)=>dot(x+R(3*flick),y-R(flick*max(0,39-x)*.48),c));
    paint(far);
    paint(pelt);
    paint(t===7||(t>33&&t<37)?shut:open);
    paint(fin);
    return canvas;
  };
})();
return seal_plain_mono;
},
function(){
const redpanda_plain_mono = (() => {
  // レッサーパンダ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: 3, y: 15, rows: [
    "...........#########.........................................",
    ".........##############......................................",
    ".......##################....................................",
    "......####################...................................",
    ".....########ooo#o##########.................................",
    "....######o#o#o#o#o#o########................................",
    "...######o#ooo#ooo#ooo########...............................",
    "..######o#o#ooo#ooo#o#o#o######..............................",
    "..#####o#ooooooooooooooo#o#o#o##.............................",
    ".#####o#o#o#o#o#o#o#o#o##########............................",
    ".######ooooooo#o###oooooo##o###o##...........................",
    ".#####o#ooo###########o###########...........................",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#..........................",
    "######o#o#o########################..........................",
    "#######ooo#o###o###o###o###o###o####.........................",
    "########o###########################.........................",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#........................",
    "#####################################........................",
    "###o###o###o###o###o###o###o###o###o#........................",
    "######################################.......................",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.......................",
    "#######################################......................",
    "###o###o###o###o###ooo#ooo#ooo#ooo#o###......................",
    "##############o#o#o#o#o#o#o#o#o########......................",
    "#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo#####.....................",
    ".#####o#o#o#o#o#o#o#o#o#o#########o#####.....................",
    ".######ooo#ooo#ooo#ooo#o###o###ooo#o#####....................",
    ".#####o#o#o#o#o#o#o#o#########o#o#o######....................",
    "..####oo#ooooooo#ooo#o#o#o#o#ooo#o#o#######..................",
    "..####o#o#o#o#o#############o#o#o###o#######.................",
    "..#####ooo#ooo#o###o###o#o#ooo#o###ooo#o######...............",
    "...#####o#o##o##########o#o#o#o#####o#o##########............",
    "...######o#o#o#o#o#o#ooo#ooo#o#o#ooo#o#o#####o########.......",
    "....##########o#######o#o#o#o#####o#o#####o##############....",
    "....###o###o##oo###ooo#ooo#o###o#o#ooo#o#o#oo##o###########..",
    ".....#############o#o#o#o#o#######o#o#####o#o###############.",
    ".....##o#o#o#o#o#ooo#ooo#o#o#o#o#ooo#o#o#ooo#o#o#oo##o######.",
    "......########o#o#o#o#o#o#######o#o#o#####o#o#####o#o#o######",
    "......#o###o#o#ooo#ooo#o###o###ooo#o###ooo#oo##o#o#ooo#o#####",
    "......######o#o#o#o#o#o#######o#o#o#####o#o#o#####o#o#o#####.",
    ".......##o###ooo#ooo#o#o#o#o#ooo#ooo#o#o#ooo#o#o#ooo#oo#####.",
    ".......#####o#o#o#o#o#########o#o#o#####o#o#o#####o#o#o#####.",
    "........#####o#ooo#o###o###ooo#ooo#o###ooo#oo##o###ooo#####..",
    ".........#####o#o#o#########o#o#o#######o#o#o#####o#o######..",
    ".........#####oo#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o####...",
    "..........######o#########o#o#o#o#######o#o#o#######o#####...",
    "..........#########o###o#o#ooo#oo##o###ooo#oo##o###oo#####...",
    "...........###############o#o#o#o#######o#o#o#######o####....",
    "............###o#o#o#o#o#ooo#ooo#o#o#o#o#ooo#o#o#o#o#####....",
    ".............###########o#o#o#o#########o#o#o############....",
    ".............##o###o###ooo#ooo#o###o###ooo#ooo#o###o####.....",
    "..............########o#o#o#o#o#######o#o#o#o###########.....",
    "...............##o#o#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o###......",
    "................######o#o#o#o#o#######o#o#o#o##########......",
    ".................##o###ooo#ooo#o###o###ooo#ooo#o###o###......",
    "..................########o#o#########o#o#o#o#########.......",
    "...................########o#o#o#o#o#ooo#ooo#o#o#o#o##.......",
    "....................##################o#o#o#o########........",
    "......................#########o###o#o#ooo#ooo#o###o#........",
    "........................##############o#o#o#########.........",
    ".........................####o#o#o#o###########o#o##.........",
    "...........................########################..........",
    "..............................#####o#############............",
    ".................................##############.............."
  ] };

  const coat = { x: 24, y: 31, rows: [
    "..................................########.............................................",
    ".............................##################........................................",
    "..........................########################.....................................",
    "........................############################...................................",
    "......................##########ooo#ooo#ooo#o##########................................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o########...............................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o######..............................",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "................#####oo#ooo#ooo#ooooooooooooooo#ooo#ooo#####...........................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................",
    "..............####o#o#o#o#o#ooooooooooooooooooooooooo#o#o#####.........................",
    ".............####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "............####ooo#ooo#ooooooooooooooooooooooooooooooooooo#####.......................",
    "............###o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "...........###o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o####......................",
    "..........#####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    ".........####oo#ooooooooooooooooooooooooooooooooooooooooooo#ooo####....................",
    ".........####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....................",
    "........####o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#####...................",
    "........###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".......#####ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o###...................",
    ".......####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".......###o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###...................",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "......####o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o###...................",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "......####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###...................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    ".....####oo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o####..................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "....####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o####..................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###############.......",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################....",
    "....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#################....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#################....",
    "....####o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o##################....",
    "....###o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#################o#o#################....",
    "....####ooo#o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#oo##################...",
    "....###o#o###################o#o#o#o#o#o#o#o###################o#o##################...",
    "....####o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o###################...",
    "....###o#o###################o#o#o#o#o#o#o#o###################o#o##################...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#oo##################...",
    "....###o#######################o#o#o#o#o#o#o###################o#o##################...",
    "....####o#o###o###o###o###o###o###o###o#o#o###o###o###o###o###o#o###################...",
    "....###o###############################o#o#####################o#o##################...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#oo###################..",
    "....###o#################################o#####################o#o###################..",
    "....####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#o####################..",
    "....###o#######################################################o#o###################..",
    "....####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#oo###################..",
    "....###o###o#######################################o###########o#o###################..",
    "...#######ooo#o###o###o###o###o###o###o###o###o###ooo#o###o###o#o####################..",
    "...####o#o#o###########o#o#o#o#o#o#o#o#o#o#o#####o#o###########o#o###################..",
    "...#####ooooo#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#o#o#o#o#oo###################..",
    "...####o#o#o###########o#########################o#o###########o#o####################.",
    "...###o###oo##o###o###o#o###################o#o###oo##o###o###o#o#####################.",
    "...######o#o###########o#########################o#o###########o######################.",
    "..####o#ooo#o#o#o#o#o#o#o###################o#o#ooo#o#o#o#o#o#o#o#####################.",
    "..###o###o#############o#########################o#############o######################.",
    ".#####o#o#o###o###o###o#####################o#o#o#o###o###o###o#o#####################.",
    ".####o#o#o###########o#o#####################o#o#o#############o######################.",
    ".###ooooooo#o#o#o#o#ooo#####################ooooooo#o#o#o#o#o#o#######################.",
    "#####o###############o#####################o#o#################o######################.",
    "####o#o###o###o###o#o#o#####################o#o###o###o###o###o#o######################",
    "###o#o###############o#o###################o#o###################o#####################",
    "####ooo#o#o#o#o#o#o#o#o#oo##################ooo#o#o#o#o#o#o#o#o#ooo####################",
    "###o#o#########o#######o#o#################o#o#########o#########o#####################",
    "####o#o###oo##ooo#o###o#o#o#################o#o###oo##ooo#o###o###o###ooo#ooo#oo#######",
    "###o#o#####o####o########o#o###############o#o#####o####o##########o###################",
    "####o#o#o#o#o#o#ooo#o#o#ooo#################ooo#o#o#o#o#ooo#o#o#o#o###################.",
    "#####o#####################o###############o#o#####################o#################..",
    ".###o#o###o###o###o###o###o#################o#o###o###o###o#o#o#o#o#################...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#################o#########o#o#o#o#o#o#################....",
    "..####o#ooo#ooo#ooo#ooo#ooo##################oo#ooo#ooo#ooo#ooo#oo################.....",
    "...###########################.............#####################################.......",
    "....#########################...............#################################..........",
    ".....#######################.................######################....................",
    "......####################....................###################......................"
  ] };

  const mask = { x: 43, y: 6, rows: [
    "........#######....................................................#######........",
    "......############..............................................############......",
    ".....###############..........................................###############.....",
    "....##################......................................##################....",
    "...#####################..................................#####################...",
    "..######ooooooooo#########..............................#########ooooooooo######..",
    "..#####oooooooooooo########............................########oooooooooooo#####..",
    ".#####ooooooooooooooo########........................########ooooooooooooooo#####.",
    ".#####ooooooooooooooooo#######......................#######ooooooooooooooooo#####.",
    ".####oooooooooooooooooooo######....................######oooooooooooooooooooo####.",
    "#####ooooooo#ooooooooooooo######..................######oooooooooooo##ooooooo#####",
    "#####oooooo####oooooooooooo######................######oooooooooooo####oooooo#####",
    "#####oooooo#####oooooooooooo######........############oooooooooooo#####oooooo#####",
    "#####ooooo#######oooooooooooo######...################ooooooooooo#######ooooo#####",
    "#####ooooo########oooooooooooo############################oooooo######o#ooooo#####",
    "#####ooooo#o#######oooooooooooo##############o#o#o##########ooo#######o#ooooo#####",
    "#####ooooo##o#######oooooooooooo########o#o#o#o#o#o#o#o################oooooo#####",
    "#####oooooo#o########oooooooo########ooo#ooo#ooo#ooo#ooo#oo##########o#oooooo#####",
    "#####oooooo#o#########ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oooooo#####",
    ".####oooooo#o##########oo######o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#######o#oooooo####.",
    ".#####ooooo#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##ooooo#####.",
    ".#####oooooo#o############oo#ooo#ooooooooooooooooooooooooooooooo####o#oooooo#####.",
    "..####oooooo##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooo####..",
    "..#####ooooo###########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####ooooo#####..",
    "..#####oooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#####..",
    "...#####ooooo########ooo#ooo#oooooooooooooooooooooooooooooooooooooooo##ooo#####...",
    "...#####oooooo######o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#oooooooooooooo#####...",
    "....#####ooooo#####o#o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#oooooooooooooo#####....",
    ".....####oooooo###o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#oooooooooooooo###.....",
    ".....#####ooooo###oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo##.....",
    "......#####ooo####o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#oooooooooooooooooo#.....",
    "......######oo###o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#.....",
    ".......#########o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#....",
    "........#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo#....",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#....",
    "..........#####o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....",
    "...........###o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o######.....",
    "..........####oo#ooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o###.....",
    "..........####o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#################....",
    ".........####o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o##....",
    ".........#####o#o#o#o#o#o#o###o###o###o###o###o#o#o#ooo#o#o###o###o###o###o####...",
    ".........####ooooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#...",
    "........####o#o#o#o#o#o#o#####################o#o#ooo#ooo#o#####################..",
    "........###o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o##..",
    ".......#####o#o#o#ooo#o#o#o###o###o###o###o###o#ooo#ooo#o#o###o###o###o###o###o#..",
    ".......###oo#ooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o##..",
    "......####o#o#o#ooooo#ooo#####################ooo#ooo#ooo#o######################.",
    "......###o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#ooooooooooooooo#ooo#o#o#o#o#o#o#o#o####",
    ".....#######o#o#ooooooooooo###o###o###o###o#ooooooooooooooo#o#o###o###o###o###o##.",
    ".....######o#ooooooooooooooo#o#o#o#o#o#o#o#ooooo##########oooo#o#o#o#o#o#o#o#o##..",
    "......####o#o#ooooooooooooooo#############oooo#############oooooo###############..",
    "......#####o#ooooooooooooooooo#o#o#o#o#o#oooo####oooo#######oooooooooo#o#o#o#####.",
    "......####o#o#ooooooooooooooooo###o###o#oooooo#############oooooooo#ooo#o#o#o####.",
    ".....####ooo#ooooooooooooooooooooooooo#oooooooo###########oooooooooooooooooo#o####",
    ".....#######o#ooooooooooooooooooooooo##ooooooooo#########oooooooooooo#ooo#o#o#####",
    "......#######o#ooooooooooooooooooooo#o#oooooooooo#######oooooooooooooooooo#o#o####",
    ".......#####o#o#ooooooooooooooooooo###oooooooooooo#####oooooooooooo#ooo#ooo#o#####",
    "........#####ooooooooooooooooooooooo#oooooooooooooo###oooooooooooooooooooooo#o###.",
    ".........#####o#ooooooooooooooooo#o#o#ooooooo##ooo####ooooooooooooooo#ooo#o#o####.",
    ".........####o#o#ooooooooooooooo#o#o#ooooooo###########o###ooooooooooooooo#o####..",
    "..........####o#ooooooooooooooo#o#o#ooooooooo#######oo###oooooooooo#ooo#o#o#####..",
    "...........###oo#ooooooooooooooo#ooooooooooooo#####ooooooooooooooooooooo#ooo###...",
    "...........#####o#o#o#ooooooo#o#o#ooo#ooooooooooooooooooooooooooo#ooo#o#o#o####...",
    "............#####o#o#o#o#ooo#o#o#ooooooooooooooooooooooooooooooooooooo#o#o####....",
    ".............#####o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooo#ooo#o#o#o####.....",
    "..............####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo####......",
    "...............#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#o#o#o####.......",
    "................#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o####........",
    ".................#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.........",
    "...................######ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#oo#####..........",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    ".......................###########o#o#o#o#o#o#o#o#o#o#o#o###########..............",
    ".........................################ooo######################................",
    "...........................####################################...................",
    "..............................#############################.......................",
    "...................................###################............................"
  ] };

  const eyes = { x: 75, y: 40, rows: [
    "......#...........................#......",
    "...o#####o.....................o#####o...",
    "..o#######o...................o#######o..",
    ".o####ooo##o.................o####ooo##o.",
    ".#####ooo###.................#####ooo###.",
    ".o####ooo##o.................o####ooo##o.",
    "o###########o...............o###########o",
    ".o#########o.................o#########o.",
    ".###########.................###########.",
    ".o#########o.................o#########o.",
    "..o#ooo###o...................o#ooo###o..",
    "...o#####o.....................o#####o...",
    "......#...........................#......"
  ] };

  const blink = { x: 75, y: 45, rows: [
    "....oooooo......................oooooo...",
    "..ooooooooo...................ooooooooo..",
    ".ooooooooooo.................ooooooooooo.",
    "oooo.....oooo...............oooo.....oooo",
    "ooo.......ooo...............ooo.......ooo",
    ".o.........o.................o.........o."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 24, 1, 1);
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
    const t=frame%56,phase=t*PI/28;
    paint(tail,0,0,(x,y,c)=>dot(x+R(sin(phase)*max(51-y,0)*.19),y+R(6*sin(phase+.6)),c));
    paint(coat);
    paint(mask);
    paint(t===19||t===20||t===42?blink:eyes);
    return canvas;
  };
})();
return redpanda_plain_mono;
}
]);
