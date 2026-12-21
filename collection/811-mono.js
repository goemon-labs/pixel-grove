window.pixelBatch("811-mono",[
function(){
const mouse_mono = (() => {
  // ネズミ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -4, y: 41, rows: [
    ".....................##.................................",
    "..................########..............................",
    "...............#############............................",
    "..............#######o#######...........................",
    "............######ooo#ooo#####..........................",
    "...........######o#o#o#o#o#####.........................",
    "..........#####ooooooooooooo###.........................",
    ".........####o#o#o#o#o#o#o#o###.........................",
    "........####o#ooo#ooo#ooo#ooo###........................",
    "........###o#o#o#o#o#o#o#o#o####........................",
    ".......####oooooooooooooooooo###........................",
    "......#####o###ooo#####o#o#o####........................",
    ".....#####o###ooo#####ooo#ooo###........................",
    ".....####o###ooo#####o#o#o#o####........................",
    "....####oooooooo#####ooooooo###.........................",
    "....###o#o#ooo#######o#o#o#o###.........................",
    "...####oo#ooo#######o#ooo#o####.........................",
    "...####o#o#o#o###.###o#o#o####..........................",
    "...###ooooooo####.###ooooo####..........................",
    "..###o#o#ooo####..#####o#####...........................",
    "..####oo##oo####...#########............................",
    "..###o###ooo###.....#######.............................",
    ".###o##oooo####........#................................",
    ".####o#o#o####..........................................",
    ".###o#ooooo###..........................................",
    ".####o#o#o####..........................................",
    "###oooooooo###..........................................",
    "###o#o#o#o###...........................................",
    "###oo#oooo###...........................................",
    "###o#o#o#o###...........................................",
    "###ooooo#o###...........................................",
    "###o#o###o###...........................................",
    "###oo##ooo###...........................................",
    "###o#o#o#o###...........................................",
    "###ooooooo###....................................#......",
    ".####o#o#oo###................................#######...",
    ".###o#ooo#o###...............................#########..",
    ".####o#o#oo###..............................#####o#####.",
    ".###oooooooo##..............................###ooooo###.",
    ".####o#o#o#####.............................###o#o#o###.",
    "..####ooo##oo##............................###ooo#ooo###",
    "..###o#o###oo###...........................####o#o#o####",
    "..####oooooooo##...........................###ooooooo###",
    "...####o#o#o#o###.........................###o#o#o#o####",
    "...####oo#ooo#o###........................####ooo#oo###.",
    "....###o#o#o#ooo##........................###o#o#o#o###.",
    "....####ooooooooo##.......................###ooooooo###.",
    ".....####o#o#o#ooo##.....................####o#o#o#o###.",
    ".....#####ooo#oooo###....................##oo#ooo#o###..",
    "......###o#o#o#o#o####..................##o##o#o#o####..",
    "......####oooooo##oo###.................#oooooooooo###..",
    ".......####o#o###o#ooo##..............##oo#o#o#o#o###...",
    "........####o#ooo#oooooo##...........#ooo#ooo#ooo####...",
    ".........####o#o#o#o#o#ooo###.....###oo####o#o#o#####...",
    ".........####oooooooooo##oooo#####ooo###ooooooooo###....",
    "..........#####o#o#o#o#o####oo#oooo######o#o#o#o####....",
    "...........####oo#ooo#ooo#oo##########ooo#ooo#oo###.....",
    "............#####o#o#o#o#o###o#o###o#o#o#o#o#o#####.....",
    ".............####ooooooooooooooooooooooooooooo####......",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "...............#####o#ooo#ooo#ooo#ooo#ooo#oo####........",
    "................#######o#o#o#o#o#o#o#o#o#o#####.........",
    "..................######ooooooooooooooooo#####..........",
    "...................########o#o#o#o#o#o#######...........",
    ".....................##########oo#o########.............",
    "........................##################..............",
    "...........................############.................",
    "...............................####....................."
  ] };

  const mouse = { x: 17, y: 8, rows: [
    "...............................#.......................................................................",
    "........................###############................................................................",
    "......................###################..............................................................",
    "....................###########o###########............................................................",
    "..................########o###o###o##########.............................#............................",
    "................#######o#o#o#o#o#o#o#o#o#######.....................#############......................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#####..................#################....................",
    "..............#####o#o#o###############o#o#o#####...............#####################..................",
    ".............#####o###o###################o#######............########o###o###o########................",
    "............#####o#o######ooooooooooo######o#o#####..........######o#o#o#o#o#o#o#o######...............",
    "...........#####o#o#####ooooooooooooooo#####o#o#####........####o#o#o#o#o#o#o#o#o#o#o####..............",
    "..........#####o#o####ooooooooooooooooooo####o#o#####......####o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".........#####o#####ooooooooooooooooooooooo###o#######....####o###o#######o#######o###o####............",
    ".........####o#o###ooooooooooooooooooooooooo###o#o####...####o#o#o###ooooooooooo###o#o#o####...........",
    "........####o#o###ooooooooooooooooooooooooooo###o#o####.####o#o#o###o#o#o#o#o#o#o###o#o#o####..........",
    ".......####o#o###ooooooooooooooooooooooooooooo###o#o#######o#o#o##ooooooooooooooooo##o#o#o###..........",
    ".......###o######oooooooooooooooo#oooooooooooo####o#######o###o###o#o#o#o#o#o#o#o#o###o###o###.........",
    "......#####o#o##ooooooooooooooooooooooooooooooo##o#o#######o#o##ooooooooooooooooooooo##o#o#####........",
    "......####o#o###ooooooooo#o#o#o#o#o#o#o#o#ooooo###o#o#####o#o###o#o#o#o#o#o#o#o#o#o#o###o#o####........",
    "......###o#o###ooooooooooooooooooooooooooooooooo###o#o###o#o##ooooooooooooooooooooooooo##o#o###........",
    ".....#####o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.......",
    ".....####o#o##ooooooooooooooooooooooooooooooooooo##o#o###o#o#ooooooooooooooooooooooooooo#o#o####.......",
    ".....###o#o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####......",
    "....###o#o###ooooooooooooooooooooooooooooooooooooo###o#o#########oooooooooooooooooooooooo##o#o###......",
    "....######o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#############o#o#o#o#o#o#o#o#o#o#o#o######......",
    "....###o#o###ooooooooooooooooooooooooooooooooooooo###o#o###############oooooooooooooooooo##o#o###......",
    "....####o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o####......",
    "....###o#o###ooooooooooooooooooooooooooooooooooooo###o#o###ooo#ooo#ooo####ooooooooooooooo##o#o###......",
    "....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o########......",
    "....###o#o##ooooooooooooooooooooooooooooooooooooooo##o#o###o#o#o#o#o#o#o#####oooooooooooo##o#o####.....",
    "...###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####......",
    "....###o#o###ooooooooooooooooooooooooooooooooooooo###o#o###ooooooooooo#ooo#o###oooooooooo##o#o###......",
    "....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o######......",
    "....###o#o###ooooooooooooooooooooooooooooooooooooo###o#o##oooooooooooooooo#o#o###oooooooo##o#o###......",
    "....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###ooo#ooo#ooo#ooo#o#o#o###o#o#o###o#o####......",
    "....###o#o###ooooooooooooooooooooooooooooooooooooo###o#o##oooooooooooooooooooo#o##oooooo#o#o#o###......",
    "....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#####o#o###o######......",
    "....###o#o#o##ooooooooooooooooooooooooooooooooooo##o#o#o##oooooooooooooooooooo#o####ooo##o#o####.......",
    ".....###o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###ooo#ooo#ooo#ooo#ooo#o#o#######o#o#o###.......",
    ".....####o#o#ooo#ooooooooooooooooooooooooooooooo###o#o###ooooo#ooo#ooo#ooooooo#ooo#####o#o#o###........",
    ".....#####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#######o#o#o#o#o###o###o####........",
    "......###o#o#o#ooo#oooooooooooooooooooooooooooo##o#o#o###o#o#o#o#o#########ooo#o#o#o###o#o#####........",
    "......####o#o##oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o###########o#o#o#o#o###o#o###.........",
    "......#####o#o###ooo#ooooooooooooooooooooooooo###o#o####oo#ooo#oo###########oo#ooo#oo####o###..........",
    ".......###o###o##oo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#o###############o#o#o#o########..........",
    ".......####o#o#o###ooo#ooooooooooooooooooooo###o#o#o###o#o#o#o#o######ooo####o#o#o#o#o######...........",
    "........####o#o#o##oo#ooo#ooo#o#o#ooo#o#o#o###o#o#o###o#o#o#o#o#######ooo#####o#o#o#o#o####............",
    "........#####o#o#o###ooo#ooo#ooo#ooo#oooo####o#o#o###o#ooo#ooo#o######ooo####o#ooo#ooo#o####...........",
    ".......#######o###o##oo#ooo#ooo#ooo#ooo#######o#######o#o#o#o#o###############o#o#o#o#o#o####..........",
    ".......########o#o#o###ooo#ooo#ooo#ooo#####o#o#o#####o#o#o#o#o#o#############o#o#o#o#o#o#o####.........",
    "......####o#####o#o#o#o###ooo#ooo#ooo###o#o#o#o#####o#o#o#o#o#o###############o#o#o#o#o#o#o####........",
    ".....####o#oo####o#o#o#o######oo#oo####o#o#o#o#####ooo#ooo#ooo#o#############o#ooo#ooo#ooo#o####.......",
    ".....###o#o#o#####o###o###o###o###o###o###o#######o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o####......",
    "....#####o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o####.....",
    "....####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o####....",
    "....###ooooooooo#o#####o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo##ooo####ooo#ooo#ooo#ooo#ooo#o####...",
    "...#####o#o#o#o###o#######o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...####o#oooo#ooo#o#oo#########o#########o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o###..",
    "..####o#o#o#o###o#o###o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#####.",
    "..#####oooooooo#oo#oo#ooooooooo#oooooooooo#ooo#ooo#ooooooooooooooo#ooo#ooooooooooooooooooooooooooo####.",
    "..####o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo####",
    ".####o#oooooooooooo#oooooooooooooooooooooo#o#o#o#o#o#ooo#ooo#ooo#o#o#ooooooooooooooooooooooooooooo#####",
    ".#####o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo####",
    ".###oo#oooooooooooooo###########oooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".###o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o####",
    ".####ooooooooooooooooooooooooo#####ooooooooo#o#o#o#o#o#o#ooo#oooooooooooooooooooooooooooooooo##ooo#####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooo####o#o###.",
    ".###ooooooooooooooooooooooooooooo####ooooooooo#ooo#ooo#ooo#oooooooooooooooooooo##ooooooooo#####ooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooo######oo########o#o####..",
    "#####oooooooooooooooooooooooooooooo###oooooooo#o#o#o#o#oooooooooooooooooooooooo#############oo#o#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#oooooooooooooooooooooooooo##########ooo#o#####...",
    ".###ooooooooooooooooooooooooooooooo####ooooooo#####oooooooooooooooooooooooooooooooo####ooooooo#####....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####ooooooooooooooooooooooooooooooooooooo#o#o#####.....",
    ".####o#ooooooooooooooooooooooooooooo###ooooooo#o#####ooooooooooooooooooooooooooooooooooo#o#o#####......",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o######oooooooooooooooooooooooooooooo#o#o#######.......",
    ".####o#ooooooooooooooooooooooooooooo###ooooooo#oooo#####oooooooooooooooooooooooooo#ooo########.........",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#oooooo######ooooooooooooooooooo#o#o#o##########..........",
    "..###o#o#o#ooooooooooooooooooooooooo###o#o#o#ooooooooo######oooooooooo#o#o###o#o###########............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#oooooooooooo#####oooooooo####################..............",
    "..#####ooo#ooooooooooooooooooooooooo###ooo#oooooooooooooo#####ooooo########o##########.................",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooooooooooooooo#####o#####o#o#o#o#o#o######................",
    "...####o#o#o#oooooooooooooooooooooo####o#ooooooooooooooooooo#######ooooooooooooooooo####...............",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o###...............",
    ".....###oo#ooo#ooo#ooo#ooo#ooo#ooo###oooooooooooooooooooooooooo##ooooooooooooooooo#ooo###..............",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo#o###o#o#o#o#o#o#o#o###o###...............",
    "......###o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooo#o#o###oooooooooo#ooo##o####...............",
    ".......###o#o#o#o#o#o#o#o#o#o######ooooooooooooooooooooo##############o#o#o#o#o#o######................",
    "........###ooo#ooo#oo#############oooooooooooooooooooo########o############o##########.................",
    ".........###o#o#o#o#################oooooooooooooooo####o#o#o#o#o#o#o###############...................",
    "..........#####o#####ooooooooooooo####ooooooooooooo###ooooooooooooooooo###########.....................",
    "...........#########o#o#o#o#o#o#o#o####oooooooooo#o###o#o#o#o#o#o#o#o#o#####...........................",
    "............######ooooooooooooooooooo##ooooooo#ooo##ooooooooooooooooo#ooo###...........................",
    ".............#####o#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o#o#o#o#o###o#o#o####............................",
    "..............####ooooooooooo#oooo#oo##o#o#o#o#o#o####oooooooooo#ooo##o####............................",
    "...............#####o#o#o#o#o#o#o#######o#o#o#o#o#o#####o#o#o#o###o#######.............................",
    "................#####oooooooo#ooo######ooo#ooo#ooo############o##########..............................",
    ".................###################o#o#o#o############################................................",
    "...................##################################################..................................",
    ".....................###############################..........#........................................",
    "...........................#.###################......................................................."
  ] };

  const nose = { x: 106, y: 57, rows: [
    ".........#.........",
    ".....#########.....",
    "....###########....",
    "...######o######...",
    "..####ooooo#o####..",
    ".####ooooo#o#o####.",
    ".###ooooooooo#o###.",
    ".####ooooo#o#o####.",
    "####ooooooo#ooo####",
    ".####o#o#o#o#o####.",
    ".###o#ooo#ooo#o###.",
    ".####o#o#o#o#o####.",
    "..####o#ooo#o####..",
    "...######o######...",
    "....###########....",
    ".....#########.....",
    ".........#........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 25, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,a=t*PI/28;
    const sniff=R(2*sin(7*a)*pulse(t,4,9,29,38));
    paint(tail,0,0,(x,y,c)=>dot(x+R((96-y)*.1*sin(a+y*.06)),y,c));
    paint(mouse);
    for(let j=0;j<3;j++){
      stroke(107,68+sniff,78+j*2,70+(j-1)*9-sniff,1,'o');
      stroke(107,68+sniff,78+j*2,70+(j-1)*9-sniff);
    }
    paint(nose,0,sniff);
    return canvas;
  };
})();
return mouse_mono;
},
function(){
const squirrel_plain_mono = (() => {
  // リス　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plume = { x: -2, y: 5, rows: [
    "..............................##########.......................",
    "..........................#################....................",
    "........................#####################..................",
    "......................###########o###o#########................",
    "....................########o#o#o#o#o#o#o#######...............",
    "...................########o###o###o###o###o######.............",
    "..................######o#o#o#o#o#o#o#o#o#o#o######............",
    ".................####o###o###o###o###o###o###o######...........",
    "................####o#o#o#o#o#ooooooooooo#o#o#o#o####..........",
    "...............####o###o###o#ooo#ooo#ooo#o#o###o######.........",
    "..............####o#o#o#ooooooooooooooooooooo#o#o#o####........",
    ".............####o###o#o#o#o#o#o#o#o#ooo#o#o#o###o######.......",
    "............####o#o#o#ooooooooooooooooooooooooo#o#o#o####......",
    "...........####o###o#ooo#ooo#ooo#ooo###o##oo##oo###o######.....",
    "..........####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o####....",
    ".........####o###o#o#o#o#o#o#o###########o###o###o###o#####....",
    "........####o#o#oooooooooooo##o#o#o#o###o#o#o#o#o#o#o#o####....",
    ".......####o###o#ooo#ooo#o#####o###o#######o###o###o###o####...",
    ".......###o#o#ooooooooooo###o#o#o#ooo#ooo#ooo#o#o#o#o#o#o###...",
    "......#######o#o#o#o#o#o#####o###o#o#o#o#o#o#o###o###o#######..",
    "......####o#o#ooooooooo###o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o####..",
    ".....######o#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o###o###o#####..",
    ".....###o#o#oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####..",
    "....#####o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.",
    "....####o#ooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    "...####o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    "...#####o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#####.",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o###o####.",
    "..####o#o#ooooooooo#o#o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#####.",
    "..#####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o###o###o###o###o######.",
    "..####o#ooooooooooo#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#####.",
    "..###o###o#o#o#o#o###o#o#o#o#o#o#o###o###o###o###o###o###o###..",
    ".#####o#ooooooooooo#ooo#ooo#ooo#o#o#o#########o#o#o#o#o#o####..",
    ".######o#ooo#o#o#o#o#o#o#o#o#o#o###o###########o###o###o#####..",
    ".###o#o#ooooooo#ooooo#ooo#ooo#o#o#o###########o#o#o#o#o#o####..",
    ".####o###o#o#o###o#o#o#o#o#o#o###o#####....######o###o######...",
    ".###o#o#ooooo#o#ooo#ooo#ooo#ooo#o#####.....#####o#o#o#o#####...",
    "#######o#ooo###o#o#o#o#o#o#o#o#o#####......####o###o###o###....",
    "####o#o#ooooo#o#o#ooo#ooo#ooo#o#o####......#####o#o#o#o####....",
    "#####o###o#o#o###o#o#o#o#o#o#o#########....######o###o####.....",
    "####o#o#ooooo#o#ooo#ooo#ooo#o#o#o#############o#o#o#o####......",
    "#######o#ooo###o#o#o#o#o#o#o###o###############o###o####.......",
    "####o#o#ooo#o#ooo#ooo#ooo#ooo#o#o###########o#o#o#o####........",
    "#########o###o#o#o#o#o#o#o#o#o###########o###o###o####.........",
    "######o#ooo#o#o#ooo#ooo#ooo#o#o#o###########o########..........",
    ".######o#o#o###o#o#o#o#o#o#o###o####################...........",
    "..####o#ooo#o#ooo#ooo#ooo#ooo#o#o####.#############............",
    "...######o###o#o#o#o#o#o#o#o#o###o###....########..............",
    "...###o#o#o#o#o#ooo#ooo#ooo#o#o#o#####.........................",
    "...####o###o#o#o#o#o#o#o#o#o###o######.........................",
    "...###o#o#o#o#ooo#ooo#ooo#ooo#o#o#o####........................",
    "...######o###o#o#o#o#o#o#o#o#o###o#####........................",
    "...###o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#####.......................",
    "...####o###o###o#o#o#o#o#o#o#o#o###o#####......................",
    "...###o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o######....................",
    "...######o##oo###o#o#o#o#o#o#o###o###o#########......###.......",
    "...#####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o##################......",
    "...####o###o#o#o###o###o#o#o#o#o###o###o##################.....",
    "...#####o#o#ooo#o#ooo#ooo#ooo#ooo#o#o#o#o#o################....",
    "....#####o###oo##ooo#o###o#o#o#o#o###o###o###o###o###o#####....",
    "....####o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....#######o##oo###o###o###o#o#o#o#o###o###o###o###o###o###....",
    "....####o#o#o#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....####o###o##oo#ooo###o###o###o#o#o###o###o###o###o######...",
    ".....###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".....######o###o#o#ooo#ooo#o###o###o#o#o###o###o###o###o####...",
    "......####o#o#o#ooo#ooo#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####...",
    "......###o###o###ooo#oo##o###o###o###o###o###o###o###o######...",
    "......####o#o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###...",
    ".......####o###o###oo##o##oo###o###o###o###o###o###o###o####...",
    ".......#####o#o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".......######o###o###oo#oo#ooo###o###o###o###o###o###o######...",
    "........####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "........#######o###o###oo#oo#o#o###o###o###o###o###o###o#####..",
    ".........###o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".........####o###o###o###ooooooo#o###o###o###o###o###o#######..",
    "..........####o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...........####o###o###o###ooooooo#o###o###o###o###o###o#####..",
    "...........#####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o####..",
    "............#####o###o###o###o#ooooooo###o##oo###o###o###o###..",
    "............####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o####..",
    ".............######o###o###o###o##oo##ooo##o###o###o###o#####..",
    "..............####o#o#o#o#o#o#o#o#o#ooo#ooooo#o#o#o#o#o#o#####.",
    "...............######o###o###o###o###oo##o#ooo###o###o###o####.",
    "................####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####.",
    ".................######o###o###o###o###o#ooo###o###o###o######.",
    "..................####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####.",
    "...................######o###o###o###o###o##oo###o###o###o####.",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".....................######o###o###o###o###o###o###o###o######.",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".......................######o###o###o###o###o###o###o###o#####",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".........................######o###o###o###o###o###o###o#######",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............................#########o###o###o###o###o###o#####",
    "..............................########o#o#o#o#o#o#o#o#o#o#o####",
    "...............................############o###o###o##########.",
    "..................................###########################..",
    "....................................########################...",
    "........................................##################.....",
    ".............................................#######..........."
  ] };

  const squirrel = { x: 31, y: -2, rows: [
    "..........................##...............................................................",
    ".........................####.........................##...................................",
    "........................#######......................####..................................",
    ".......................#########....................#######................................",
    "......................####o######..................#########...............................",
    ".....................####o#o#o####................#####o#####..............................",
    "....................####o#o#o#o####..............#####o#o#####.............................",
    "....................###o#o#o#o#o####............#####o#o#o#####............................",
    "...................#####o#o#o#o#o####...........####o#o#o#o#####...........................",
    "...................####o#o#o#o#o#o####.........####o#o#o#o#o#o###..........................",
    "..................####o#o#o#o#o#o#o####........###o#o#o#o#o#o#####.........................",
    "..................#####o#o#o#o#o#o#o####......#####o#o#o#o#o#o#####........................",
    "..................####o#o#o#o#o#o#o#o###......####o#o#o#o#o#o#o#####.......................",
    "..................###o#o#o#ooo#o#o#o#####.....#####o#o#ooo#o#o#o####.......................",
    "..................####o#o#o#o#o#o#o#o#####....####o#o#o#o#o#o#o#o####......................",
    "..................###o#o#o#ooooo#o#o#o####....###o#o#o#ooooo#o#o#o####.....................",
    "..................####o#o#o#ooo#o#o#o#o###.#######o#o#o#ooo#o#o#o#####.....................",
    "..................###o#o#o#ooooooo#o#o####################oo#o#o#o####.....................",
    "..................####o#o#o#o#o#o#o#o#o#######################o#o#o####....................",
    "..................###o#o#o#ooooooo#o#############o#o#o#########o#o#o###....................",
    "..................####o#o#o#ooo#oo########o#o#o#o#o#o#o#o#o#######o#####...................",
    "..................###o#o#o#ooooo#####ooo#ooo#ooo#ooo#ooo#ooo#o#####o####...................",
    "..................####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###...................",
    "..................###o#o#o#oo####o#o#o#o#o#ooooooooooooo#o#o#o#o########...................",
    "..................####o#o#o#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####...................",
    "..................#####o#o####oo#ooo#ooooooooooooooooooooooooooo#ooo#####..................",
    "..................####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    "..................#####o#####o#o#ooooooooooooooooooooooooooooooo#o#o#o###..................",
    "...................###o#####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#####.................",
    "...................####o##oo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo####................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####...............",
    "...................######o#o#ooooooooooooooooooooo#o#o#o#o#####o#o#o#o#o#####..............",
    "...................#####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######o#o#o#o#o####..............",
    "....................#####ooo#ooooooooooooooooooo#ooo#ooo#########ooo#ooo#o####.............",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o####............",
    "....................###o#o#ooooooooooooooooooooo#o#o#o######ooo####o#o#o#o#o####...........",
    "...................#####o#o#ooo#ooo#ooo#o#o#ooo#o#o#o#o#####ooo###o#o#o#o#o#o#####.........",
    "...................####o#ooooooooooooooo#ooooooo#ooo#oo#####ooo###oo#ooo#ooo#o#####........",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o######......",
    "...................####o#o#ooooooooooooo#o#o#o#o#o#o#o#############o#o#o#o#o#o#o######.....",
    "...................###o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o########....",
    "...................####o#ooooooooooooooo#ooo#ooo#ooo#oo###########oo#ooo#ooo#o##########...",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o############..",
    "...................####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o##############.",
    "...................#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo###oooooooooooooo############.",
    "....................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#####ooooooooooooooo#############",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo#oooooooooooooooooo#######o####",
    "....................#####o#o#ooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#ooo#o###",
    ".....................###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo####",
    ".....................####ooo#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo###",
    "......................####o#o#o#o#o#o#o#ooo#o#o#o#o#ooooooooooooooooooooooooooooooooooo####",
    "......................#####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooo##ooooooo#####",
    ".......................#####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooo####ooooo#o####",
    "........................#####ooo#ooo#oooooooooooooooooooooooooooooo###ooo######ooooo#o####.",
    ".........................#####o#o#o#o#o#oooooooooooooooooooooooooo############ooooo#o####..",
    "..........................###o#o#o#o#o#o#oooooooooooooooooooooooooo##########ooooo#o####...",
    "...........................###o#o#o#o#o#ooooooooooooooooooooooooooooo#####ooooooo#o####....",
    "...........................###oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo######.....",
    "..........................####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o######......",
    "..........................#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o######.......",
    ".........................#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o########........",
    ".........................####ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#########..........",
    "........................####o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o##########............",
    ".......................####o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o###########..............",
    "......................####o#o#o#o#o#o#o#o#o#ooooooooooo#o#o################................",
    ".....................####ooo#ooo#ooo#ooo#ooooooooooooooo#ooo############...................",
    "....................####o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#########.......................",
    "..................#####o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o####...........................",
    ".................#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#####...........................",
    "................#####ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo####...........................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o###...........................",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o####...........................",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o####..........................",
    "............#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#####..........................",
    "...........#############o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o####..........................",
    "..........#################o#o#o#o#o#o#o#ooooooooooooooooo#o#o###..........................",
    ".........#######o#o#o#########o#o#o#o#o#ooooooooooooooooooo#o####..........................",
    "........#####ooo#ooo#ooo#######o#ooo#ooo#ooooooooooooooooooo#o###..........................",
    ".......#####o#o#o#o#o#o#o#o#######o#o#o#ooooooooooooooooooo#o#####.........................",
    "......#####o#o#o#o#o#o#o#o#o#o#####o#o#o#ooooooooooooooooooo#o####.........................",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#####o#o#ooooooooooooooooooo#o#####.........................",
    "....#####ooo#ooo#ooo#ooo#ooo#ooo#####ooooooooooooooooooooooo#o####.........................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooooooooooooooooo#o#####.........................",
    "...####o#o#o#ooooooooooooo#o#o#o#o###o#ooooooooooooooooooooo#o####.........................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooooooooo#o###.........................",
    "..###ooo#ooooooooooooooooooooooo#ooo##oooooooooooooooooooooo#oo###.........................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooo#o###.........................",
    ".####o#o#ooooooooooooooooooooo#o#o#o###ooooooooooooooooooooo#o####.........................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooo#o###.........................",
    "#####ooo#ooooooooooooooooooooooo#ooo####oooooooooooooooooooo#oo###.........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooo#o###.........................",
    "###o#o#o#ooooooooooooooooooooo#o#o#o#o##oooooooooooooooooooo#o####.........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o#o###.........................",
    "###o#ooo#ooooooooooooooooooooooo#ooo#o##oooooooooooooooooooo#o####.........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o#####.........................",
    "###o#o#o#ooooooooooooooooooooo#o#o#o#o##oooooooooooooooooooo#o####.........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o#####.........................",
    "###o#ooo#ooo#ooooooooooooooo#ooo#ooo#o##oooooooooooooooooooo#o###..........................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o####..........................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooo#o#####..........................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo#o#o####..........................",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooooooo####...........................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooo#o#####...........................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo#o#o##########.....................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooo#o#o##############..................",
    "....###o#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooooooooooooooo#oo##o#############................",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o############oooooooo#o#o#####o#o#o#o#o######..............",
    "......###o#o#o#o#o#o#o#o#o#o#o#####o###########ooooo#o#o#####o#o#o#o#o#o#o####.............",
    ".......#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o###.............",
    "........#####ooo#ooo#ooo#####ooo#ooo#ooo#ooo#o###ooo#oo###oo#ooo#ooo#ooo#ooo###............",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o###.............",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o####.............",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######..............",
    "............###o#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#############o#############................",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################..................",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################.....................",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####.........#.............................",
    "..........###ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#oo####........................................",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................................",
    ".........########################################..........................................",
    "..........######################################...........................................",
    "...........####################################............................................",
    "............#################################.............................................."
  ] };

  const paws = { x: 53, y: 60, rows: [
    "......####.............................#########......",
    ".....########........................#############....",
    "....###########.....................###############...",
    "...#############...................######o#ooo######..",
    "..####o#o#o#######................######o#o#o#o#o####.",
    ".####ooo#ooo#o######..........#######o#o#o#o#o#o#o###.",
    ".#####ooo#o#o#o########...##########o#o#o#o#o#o#o#####",
    ".###ooooooooooooo######################ooo#ooo#ooo####",
    "####o#o#o#ooo#o#o#o#####################o#o#o#o#o#####",
    "#####ooo#ooo#ooo#ooo#######o#ooo#ooo#####o#o#o#o#o####",
    "####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooo###ooo#oo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###..",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######o#o###...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#########....",
    "..###ooooooooooooooooooooooooooo###oooooooo######.....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###o####.......",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####........",
    ".....#####ooooooooooooooooooooooo###oooooo####........",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".......######ooo#ooo#ooo#ooo#ooo#ooo#ooo####..........",
    ".........#######o#o#o#o#o#o#o#o#o#o#o######...........",
    "..........##########ooooooooooooooo#######............",
    "............#############################.............",
    "..............##########################..............",
    "..................####################................",
    "......................###########....................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 22, 1, 1);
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
    const t=frame%60,a=t*PI/30,hold=pulse(t,12,22,34,45);
    paint(plume,0,0,(x,y,c)=>dot(x+R((96-y)*.07*sin(a+.027*y)),y-R(3*sin(a)),c));
    paint(squirrel);
    rotate(paws,61,70,-.27*hold,-R(4*hold));
    return canvas;
  };
})();
return squirrel_plain_mono;
},
function(){
const deer_mono = (() => {
  // シカ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const deer = { x: -2, y: -3, rows: [
    ".........................................................#...........................................................#.................",
    "......................................................#######.....................................................#######..............",
    ".....................................................#########...................................................#########.............",
    "....................................................#####o#####.................................................#####o#####............",
    "....................................................####o#o####.................................................####o#o####............",
    "....................................................###o#o#o###.................................................###o#o#o###............",
    ".............................................#.....###o#ooo#o###........#.............................#........###o#ooo#o###.....#.....",
    "...........................................#####...######o######......#####.........................#####......######o######...#####...",
    "..........................................#######..###o#ooo#o###.....#######.......................#######.....###o#ooo#o###..#######..",
    ".........................................####o####.####o#o#o####....#########.....................#########....####o#o#o####.####o####.",
    ".........................................###o#o###.###o#ooo#o###....####o####.....................####o####....###o#ooo#o###.###o#o###.",
    "........................................###o#o#o#########o######...####o#o####...................####o#o####...######o#########o#o#o###",
    "........................................####o#o#######o#ooo#o###...###o#o#o###...................###o#o#o###...###o#ooo#o#######o#o####",
    ".........................................####o#o#######o#ooo#o###..####o#o####...................####o#o####...####o#o#o#######o#o####.",
    ".........................................###o#o#o#######o#o#o####..###o#o#o###...................###o#o#o###..####o#o#o#######o#o#o###.",
    "..........................................###o#o#o#######oo##o###..####o#o####...................####o#o####..###o##oo#######o#o#o###..",
    "..........................................####o#o#o#o#####o#o####.####o#o#o###....................####o#o####.####o#o#####o#o#o#o####..",
    "...........................................####o#o#o#o####oo#o###.###o#o#o###.....................###o#o#o###.###o#oo####o#o#o#o####...",
    "...........................................#####o#o#o#o#o#o######.####o#o####.....................####o#o####.######o#o#o#o#o#o#####...",
    "............................................#####o#o#o#o#oo##########o#o#o###.....................###o#o#o##########oo#o#o#o#o#####....",
    ".............................................#####o#o#o#o#o#########o#o#o####.....................####o#o#o#########o#o#o#o#o#####.....",
    "..............................................#######o#o#ooo#######o#o#o####.......................####o#o#o#######ooo#o#o#######......",
    "................................................######o#o#ooo#####o#o#o#####.......................#####o#o#o#####ooo#o#o######........",
    "..................................................#######o#oo####o#o#o#####.........................#####o#o#o####oo#o#######..........",
    "....................................................######o##o##o#o#o#####...........................#####o#o#o##o##o######............",
    "......................................................#######ooo#o#o#####.............................#####o#o#ooo#######..............",
    ".......................................................#######ooo#o#####.........##############........#####o#ooo#######...............",
    "........................................................#######ooo#######....#####################....#######ooo#######................",
    "........................................................########oo##o#####.#########################.#####o##oo########....###.........",
    ".........................................................########o#o#o###############o#o#################o#o#o#################........",
    "..........................................................####o###ooo#o########ooooooooooooooooo########o#ooo###o###############.......",
    "...........................................................######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#######o#o#o###################......",
    "............................................................####o#o#ooo###o#ooo#ooo#ooo#ooooooo#ooo#o###ooo#o###########ooo#o####......",
    ".............................................................####o#o#####o#o#o#o#o#o#o#o#o#ooooooo#o#o###o#o#######o#o#o#o#o#####......",
    "..............................................................####o####oooooooooooooooooooooooooooooooo#########ooooooooooooo####......",
    "...............................................................########o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#####o#o#o#o#o#o#o#o#####......",
    "................................................................#####oo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o###ooo#ooo#ooo#ooo#o####......",
    ".................................................................####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o###o#o#o#o#o#o#o#o####.......",
    "................................................................####oooooooooooooooooooooooooooooooooooooo###oooooooooooooooo###.......",
    "................................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#####o#o#o#o#o#o#o####.......",
    "...............................................................#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo###o#ooo#ooo#ooo#####.......",
    "...............................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o###o#o#o#o#o#o#o###........",
    "..............................................................####ooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo####........",
    "..............................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o###o#o#o#o#o####.........",
    "..............................................................###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#oo###oo#ooo#oo####.........",
    "..............................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#####o#o#o#####..........",
    ".............................................................####ooooooooooooooooooooooooooooooooooooooooooooooo###ooooo####...........",
    "...##........................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o###o#o#####............",
    "..#####......................................................####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#oo###o####.............",
    ".########....................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#######..............",
    "###########..................................................###oooooooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    "###ooo#######...............................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#####..............",
    "###ooooo######..............................................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooo########.............",
    "###ooooooo######...........................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooo##########............",
    "###ooooooooo#####..............#################################oooooooooooooooooooooooooooooooooooooooooooooooo###oooo#####...........",
    "###oooooooooo#####.........######################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#############..........",
    "###oooooooooooo#####....#########################################oo#ooo#ooo#o#o#ooo#ooo#ooo#ooooooooooooooooooo##############..........",
    "###ooooooooooooo#####.###############o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#############..........",
    "####ooooooooooooo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo#o#o#o#o#oooooooooooooooooooooooooooooo#############..........",
    "####ooooooooooooooo##########o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooo############..........",
    "####ooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#ooo#ooo#oooooooooooooooooooooo#######o###..........",
    "####oooooooooooooo#####o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooo###o#oo#o###..........",
    ".###ooooooooooooo###o#o#o#o#o#ooooooo#o#o#ooooooo#o#o#ooooo#o#o#o###ooooooooo#ooooooooooooooooooooooooooooooooo####oooooo####..........",
    ".###oooooooooooo#####o###o###ooooooooo###ooooooooo###oooooo##o###o###o#o#o#o#o#o#o#o#ooooooooooooooooo##oooooo####oooo#o####...........",
    ".####oooooooooo###o#o#o#o#o#o#ooooooo#o#ooooooooooo#o#ooooo#o#o#o#o###o#ooo#ooo#ooooooooooooooooooooo############oooooo#####...........",
    ".####ooooooooo###o#o#o#o#o#o#ooooooooo#o#ooooooooo#o#o#ooo#o#o#o#o#o###o#o#o#o#o#o#ooooooooooooooooooo##########oooo#o#####............",
    "..###oooooooo###o#o#ooooo#o#o#ooooooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooo#######oooooooo####.............",
    "..####ooooooo####o##oooooo###o##ooo##o###ooooooooo###o###o###o###o###o#####o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#####..............",
    "...###oooooo####o#ooooooooo#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#####...............",
    "...####oooo####o#o#ooooooo#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#####................",
    "....###oooo###o#o#ooooooooo#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooooooooooooooooooooooooooo#####.................",
    "....####oo###o###o##oooooo###o###o###o###o###o###o###o###o###o###o###o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    ".....###oo####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o##########oo#ooo#ooo#ooo#ooo#########...................",
    ".....####o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o############.....................",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##########################.......................",
    ".......######o###o###o###o###o###o#ooooooo###o###oooooo##o###o###o###o###o###o###o#ooo#ooo####################.........................",
    "........####o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#############.............................",
    "........#####o#o#o#o#o#o#o#o###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#####......................................",
    "........####o#o#o#o#o#o#o#o#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o###.......................................",
    "........#####o###o###o###o#######o###ooo#o###o###o###o###o###o###o###o###o#ooo#ooo#ooo#o#o######.......................................",
    "........####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#####.......................................",
    "........#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o###........................................",
    "........####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o####........................................",
    ".........####o###o###o###o###o#######o###o###o###o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo###o#####........................................",
    ".........###o#o#o#o#o#o#o#o#o#oo###oo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o####........................................",
    ".........####o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.........................................",
    ".........#####o#o#o#o#o#o#o#o#oo###oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................",
    "..........###o###o###o###o###o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.........................................",
    "..........####o#o#o#o#o#o#o#o#oo###oooooooooooooooooooooooooooooooooooooooooooooooooo#o#######.........................................",
    "..........#####o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######..........................................",
    "...........###o#o#o#o#o#o#o#o#oo###oooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..........................................",
    "...........######o###o###o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###..........................................",
    "............####o#o#o#o#o#o#o#####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o####..........................................",
    "............#####o#o#o#o#o#########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#####..........................................",
    ".............###o#o#o#o#o#############o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#####ooo###...........................................",
    ".............####o###o#######o###############o###o###o###o###o###o###o###o###o#######o#o####...........................................",
    ".............#####o#o#######o###o#o#################################################ooo#####...........................................",
    "..............###o#######o#o#####################################################o#o#o#o####...........................................",
    "..............#########oo#ooo###o#o#o#o#o#######################o#o#o#########ooo#ooo#ooo###...........................................",
    "..............#######o#o#o#o##############################################.####o#o#o#o#o####...........................................",
    "..............######ooo#ooo#######o#o#o#o#o####..........###o#o#o#o#o#####.#####ooo#ooo#o###...........................................",
    ".............####o#o#o#o#o#####################..........######o###o######.####o#o#o#o#o#####..........................................",
    ".............#####ooo#ooo#o#######o#o#o#o#o#####.........###o#o#o#o#o#####..###oo#ooo#ooo####..........................................",
    ".............####o#o#o#o#o####.#################.........################...###o#o#o#o#o#####..........................................",
    ".............###ooo#ooo#oo####..####o#o#o#o#o####........#####o#o#o#o####...####ooo#ooo#o####..........................................",
    ".............####o#o#o#o#o###...#################........######o###o#####...#####o#o#o#o#####..........................................",
    "............####o#ooo#ooo####....#####o#o#o#o####.........####o#o#o#o####....###o#ooo#ooo####..........................................",
    "............#####o#o#o#o####......################........###############....####o#o#o#o#o###..........................................",
    "............####ooo#ooo#####......####o#o#o#o#####........####o#o#o#o####....####oo#ooo#oo###..........................................",
    "............###o#o#o#o#o####.......################.......################...####o#o#o#o#o###..........................................",
    "...........####oo#ooo#oo###........#######o########.......#######o########...#####ooo#ooo#####.........................................",
    "...........####o#o#o#o#####........########o########......########o########...###o#o#o#o#o####.........................................",
    "...........###o#ooo#ooo###.........#########o#######......#########o#######...####o#ooo#oo####.........................................",
    "...........####o#o#o#o####........###################....###################..#####o#o#o#o####.........................................",
    "..........####ooo#ooo#####........###################....###################...###ooo#ooo#####.........................................",
    "..........#####o#o#o#####.........####################...####################..####o#o#o#o####.........................................",
    "..........################........####################...####################..################........................................",
    "..........#######o########.........##################.....##################...#######o########........................................",
    "..........########o########.........################.......################....########o########.......................................",
    "..........#########o#######..........##############.........##############.....#########o#######.......................................",
    ".........###################..................................................###################......................................",
    ".........###################..................................................###################......................................",
    ".........####################.................................................####################.....................................",
    ".........####################.................................................####################.....................................",
    "..........##################...................................................##################......................................",
    "...........################.....................................................################.......................................",
    "............##############.......................................................##############........................................"
  ] };

  const ear = { x: 36, y: 23, rows: [
    "...###########.....................",
    "..################.................",
    ".###################...............",
    "###o#o#o#o############.............",
    "####ooo#ooo#ooo#########...........",
    "###o#o#o#o#o#o#o#o#######..........",
    "###oo#ooo#ooo#ooo#ooo#####.........",
    "#####o#o#o#o#o#o#o#o#o#####........",
    "####ooo#ooooooo#ooo#ooo#####.......",
    ".####o#o#ooooooo#o#o#o#o#####......",
    ".#####ooo#ooo#ooooooo#ooo#o###.....",
    "..###o#o#ooo#o#ooooo#o#o#o#####....",
    "..####o#ooooooo#ooooooo#ooo#####...",
    "...####o#o#ooo#o#o#ooooo#o#o#####..",
    "...####oo#ooooooo#ooooooo#ooo####..",
    "....#####o#o#ooooo#o#ooooo#o#o####.",
    ".....####oo#ooooooo#ooo#ooo#ooo###.",
    "......###o#o#o#ooooo#o#o#o#o#o#####",
    ".......###ooo#ooo#ooooooo#ooo#o####",
    "........###o#o#o#o#ooooo#ooo#o#o###",
    ".........###ooo#ooo#ooooooo#ooo####",
    "..........#####o#o#o#o#ooooo#o#o###",
    "...........####oo#ooo#ooo#ooo#oo###",
    "............#####o#o#o#o#o#o#o#o###",
    ".............#####o#ooo#ooo#ooo####",
    "..............#######o#o#o#o#o#####",
    "...............###################.",
    ".................################..",
    "...................#############...",
    ".......................######......"
  ] };

  const gaze = { x: 77, y: 36, rows: [
    "......#......",
    "....#####....",
    "...#######...",
    "..#########..",
    ".###########.",
    ".#####ooo###.",
    ".#####ooo###.",
    ".#####ooo###.",
    "#############",
    ".###########.",
    ".###########.",
    ".###########.",
    ".###########.",
    "..#########..",
    "...#ooo###...",
    "....#####....",
    "......#......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,perk=pulse(t,12,16,17,24)+pulse(t,27,30,31,38);
    paint(deer);
    rotate(ear,65,43,.37*perk);
    if([41,42,62,63].includes(t))stroke(77,44,88,46,2);
    else paint(gaze);
    return canvas;
  };
})();
return deer_mono;
},
function(){
const bear_mono = (() => {
  // クマ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const paws = { x: -3, y: 60, rows: [
    ".................#############.............#############...........#############.............#############.........",
    ".....######################################################################################################........",
    "....########################################################################################################.......",
    "...##########################################################################################################......",
    "..####o###o###o###o###o###o###############################o###o###o###o###o###o##############################......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o#######......",
    "..######o###o###o###o###o###o###########################o###o###o###o###o###o################################......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o#####......",
    "..####o###o###o###o###o###o###############################o###o###o###o###o###o##############################......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o#######......",
    "..######o###o###o###o###o###o###########################o###o###o###o###o###o################################......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o####.......",
    "..####o###o###o###o###o###o###############################o###o###o###o###o###o#############################.......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o######.......",
    "..######o###o###o###o###o###o###########################o###o###o###o###o###o###############################.......",
    "..###o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o####.......",
    ".#####o###o###o###o###o###o###############################o###o###o###o###o###o#############################.......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o######.......",
    ".#######o###o###o###o###o###o###########################o###o###o###o###o###o###############################.......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o####.......",
    ".#####o###o###o###o###o###o###############################o###o###o###o###o###o#############################.......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o######.......",
    ".#######o###o###o###o###o###o###########################o###o###o###o###o###o###############################.......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o####.......",
    ".#####o###o###o###o###o###o###############################o###o###o###o###o#################################.......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#####........",
    ".#######o###o###o###o###o###############################o###o###o###o###o###o##############################........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###........",
    ".#####o###o###o###o###o###o###########################o###o###o###o###o###o################################........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#####........",
    ".###o###o###o###o###o###o###############################o###o###o###o###o###o################################......",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o##########.....",
    ".#####o###o###o###o###o###o###########################o###o###o###o###o###o####################################....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o######...",
    ".###o###o###o###o###o###o###############################o###o###o###o###o###o####################################..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o######.",
    ".#####o###o###o###o###o###o###########################o###o###o###o###o###o###################o#####o#####o########",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###ooo#o#ooo###ooo#o#####",
    ".###o###o###o###o###o###o###################o#####o#####o###o###o###o###o###o#################ooo###ooo###ooo######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###ooo#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###ooo#o#ooo###ooo#o###",
    "######o###o###o###o###o###o#################ooo###o###o###o###o###o###o###o####################ooo###ooo###ooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#ooo###ooo#o#ooo#####",
    "####o###o###o###o###o###o####################ooo########o###o###o###o###o###o##################ooo###ooo###ooo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o################o#####o#####o####..",
    "######o###o###o###o###o###o###o##############ooo######o###o###o###o###o###o###o#################################...",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o########o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################....",
    "####o###o###o###o###o###o###o###o#######################o###o###o###o###o###o###o############################......",
    "#####o#o#o#o#o#o#ooo#o#ooo#o#ooo#o#####################o#o#o#o#o#o#ooo#o#ooo#o#ooo#o#####..........................",
    "######o###o###o##ooo##ooooo##ooo##o###################o###o###o###ooooo##ooo##ooooo######..........................",
    "#####o#o#o#o#o#o#ooooo#ooooo#ooooo#o###...........#####o#o#o#o#o#o#ooooo#ooooo#ooooo#o###..........................",
    "####o###o###o###o##ooo##ooooo##ooo#####...........######o###o###o###ooooo##ooo##ooooo####..........................",
    "#####o#o#o#o#o#o#o#ooo#o#ooo#o#ooo#####...........#####o#o#o#o#o#o#o#ooo#o#ooo#o#ooo#####..........................",
    ".#####o###o###o###ooooo##ooo##ooooo####............#######o###o###o##ooo##ooooo##ooo#####..........................",
    "..#####o#o#o#o#o#o#ooo#o#ooo#o#ooo####..............#####o#o#o#o#o#o#ooo#o#ooo#o#ooo####...........................",
    "...#################o#####o#####o####................#################o#####o#####o####............................",
    "....################################..................################################.............................",
    ".....##############################....................##############################..............................",
    "......###########################.......................###########################................................"
  ] };

  const bear = { x: -2, y: 4, rows: [
    "..................................................................#.........................................................",
    "..............................................................#########.....................................................",
    "............................................................#############..............................#....................",
    "..........................................................########o########........................#########................",
    ".........................................................######o#o#o#o######.....................#############..............",
    "........................................................####o#o#ooooooo#o####..................#################............",
    ".......................................................####o#o#ooo#o#o#o#o####................#####o#o#o#o#o#####...........",
    ".......................................................###o#ooo#o###o#o#o#o#################.#####o#ooooooo#o#####..........",
    "......................................................###o#ooo#########o#o#o#####################o#ooo#o#o#o#o#####.........",
    "......................................................####o#o###################################o#ooo#o#o#o#o#o####.........",
    ".....................................................####o#o#######################o###############o#######o#o#o####........",
    ".....................................................###o#o###o#o#o#######o#o#o#o#o#o#o#o#o#o#################o#o###........",
    ".....................................................####o###############o###o###o###o###o###o###o#############o#o###.......",
    "....................................................####o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o####.......",
    "..................................................#####o#o#########o###o###o###o#o#o#o#o#o#o###o###o###########o#o###.......",
    "................................................########o###o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#####o###o####.......",
    "...............................................##########o#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o####......",
    "..............................................######o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.......",
    ".............................................######o#####o#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###.......",
    "............................................####o#o#o#o#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####.......",
    "...........................................##############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###.......",
    ".....................................#########o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..............................#################o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####........",
    ".........................###################o#o#o#o#o#o#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###........",
    ".....................########################################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "...................###############o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".................##########o###o###o###o###o###o###o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "...............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.....",
    "..............#########################o#o###############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.....",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...........########o###o###o###o#o#o#o#o#o#o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o####....",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo#oooo#o####...",
    ".........################o#o#o#o#o#o#o#o#o###############o###o#o#o#o#o#o#o#oooo#oooo#o#o#o#o#o#o#o#o#o#o#ooo#####oo######...",
    "........####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooo#####ooo#o#o#o#o#o#o#o#o#o#o#o#######o#o####...",
    ".......####o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o####ooo##o######..",
    "......####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#o####ooo##o#ooo#ooo#ooo#ooo#oooo####ooo##oo#####..",
    ".....############o#o#o#o#ooooo#ooo#o#o#o#################o#o#o#o#o#o#o#o#oo####ooo##oo###o#o#o#o#o#o#o#o#o####ooo##o#o####..",
    "....######o#o#o#o#o#o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####ooo##o#o#o#o#o#o#o#o#o#o#o###########o#o###..",
    "...########o###o#o#o#o#o#o#ooo#o#o#o#o#o###o###o###o###o###o#o#o#o#o#o#o#o###########o#o###o#o#o#o#o#o#o#o#########o#######.",
    "...#####o#o#o#o#o#o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o###o#o#ooo#ooo#ooo#ooo#o#########o#o#o#o#o#ooo#ooo#oooo#########oo#o####.",
    "..###########o#o#o#o#o#ooo#o#ooo#o#o#o###################o#o#o#o#o#o#o#o#oo#########oo###o###o#o#o#o#o#o#o#########o#o#####.",
    "..######o#o#o#o#o#o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o####.",
    "..#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o###o###o#o#o###o#ooo###o###o###o###o###o###o##oo#####ooo###o###.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#####ooo#o#o#o#o#o#o#o#o#o#o#oooo#oooo#o#o####.",
    "..#########o#o#o#o#o#o#o#ooo#o#o#o#o#o###############o###o###o###o###o###o##ooo#ooo##o###o###o###o###o###o###oo##o###o######",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".######o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###o##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###oo##o##oo###o###o###o###o###o###o###o###o###o###o###o###o###o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o#o#o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#########o#o#o#o#o#o#o#o###o#o#o#o##o#o###o##########o###o###oo#oo#ooo###o###o###o###o###o###o###o###o###o###o###o###o######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o###o#o#o#o#o#o#o#o#o###o#o#o###o#ooo#o#o###o###o###o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#########o#o#o#o#####o#####o#o###o###o#o#############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###o###o#o#o#o#o###o###o#o#o###o###oo##o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "###########o#o###########o###########################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "#######o###o###o###o###o#o#o#######o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####...",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".##########o#############################################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".######o###o###o###o###o###o#######o###o###o###o#######o#######o###o###o###o###o###o###o###o###o###o###o###o###o######......",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "..###############################################################o###o###o###o###o###o###o###o###o###o###o###o######........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..#####o###o###o###o###o###o#######o###o###o###o#######o###o###########o###o###o###o###o###o###o###o###o###o######..........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#######o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "..###########################################################################o###o###o###o###o###o###o#########.............",
    "..####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#########..............",
    "..#####o###o###o###o###############o###o###o###o###o###o###o###o###o###o###########o###o###o###o############................",
    "...###o#o#o#o#o#o#o#o#####.#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################..................",
    "...######################...############################################################################....................",
    "...###o#o#o#o#o#o######......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.......................",
    "....#######o###o######........#########o###o###o###o###o###o###o###o###o###o###################.............................",
    ".....################...........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....................................",
    "......#############...............##################################################........................................",
    ".........#########...................############################################...........................................",
    ".............####........................#####################################..............................................",
    "............................................##############################..................................................",
    "..................................................#################........................................................."
  ] };

  const muzzle = { x: 69, y: 45, rows: [
    "...........................#...........................",
    "...................#################...................",
    "................#######################................",
    ".............#############################.............",
    "...........########oooooo#######oooo########...........",
    "..........######o#o##################oo######..........",
    "........######oooo######################o######........",
    ".......#####o#o#########oooooooo#########oo#####.......",
    "......####ooooo#####ooooooooooooo#########ooo####......",
    ".....#####o#o#o####ooooooooooooo##########oooo####.....",
    "....####ooooooo#####oooo##################ooooo####....",
    "...#####o#o#oooo##########################oooooo####...",
    "...###oooooooooo#########################oooooooo###...",
    "..####o#o#ooooooo########################ooooooooo###..",
    "..###ooooooooooooo######################oooooooooo###..",
    ".###o#o#o#oooooooo######################ooooooooooo###.",
    ".###ooooooooooooooo####################oooooooooooo###.",
    ".###o#o#o#oooooooooo##################ooooooooooooo###.",
    ".###oooooooooooooooooo###############oooooooooooooo###.",
    "####o#o#o#ooooooooooooo############oooooooooooooooo####",
    ".###ooooooooooooooooooooo########oooooooooooooooooo###.",
    ".###o#o#o#ooooooooooooooooo###ooooooooooooooooooooo###.",
    ".###ooooooooooooo#ooooooooo###ooooooooo#ooooooooooo###.",
    ".###o#o#o#o#oooo###oooooooo###oooooooo###oooooooo#o###.",
    "..###oooooooooooo###ooooo######ooooo####oooooooooo###..",
    "..####o#o#o#o#ooo######################oooooooo#o####..",
    "...###oooooooooooo##########o#########ooooooooooo###...",
    "...#####o#o#o#o#o#oo######oooo#######oooooo#o#o#####...",
    "....####ooooooooooooooooooooooooooooooooooooooo####....",
    ".....#####o#o#o#o#o#o#ooooooooooooooooo#o#o#o#####.....",
    "......####ooooooooooooooooooooooooooooooooooo####......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "........######ooooooooooooooooooooooooooo######........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...........########ooooooooooooooooo########...........",
    ".............#############################.............",
    "................#######################................",
    "...................#################...................",
    "...........................#..........................."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,h=R(2*sin(t*PI/15));
    const nose=pulse(t,14,19,22,29)+pulse(t,30,33,35,42);
    paint(paws);
    paint(bear,0,h);
    paint(muzzle,0,h-R(4*nose));
    return canvas;
  };
})();
return bear_mono;
},
function(){
const wolf_mono = (() => {
  // オオカミ　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 175;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -4, y: 51, rows: [
    ".............................#############.....",
    "...........................################....",
    ".........................###################...",
    "........................#########o###o#######..",
    "......................######o#o#o#o#o#o#o####..",
    ".....................#########################.",
    "....................####o#o#o#o#o#o#o#o#o#####.",
    "...................######o###o###o###o###o####.",
    "..................####o#o#o#o#o#o#o#o#o#o#o###.",
    ".................##############o##############.",
    "................####o#o#o#o#ooo#o#o#o#o#o#o###.",
    "................#####o###o##oo###o###o###o####.",
    "...............#####o#o#o#ooo#o#o#o#o#o#o#o###.",
    "..............#######oo##oo####################",
    "..............####o#ooooooo#o#o#o#o#o#o#o#o####",
    ".............####o###o#ooo###o###o###o###o#####",
    ".............###o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............########o##########################",
    "............####o#ooo#o#o#o#o#o#o#o#o#o#o#o###.",
    "...........######o#o#o###o###o###o###o###o####.",
    "...........###o#o#ooo#o#ooo#o#o#o#o#o#o#o#o###.",
    "..........########o######o#########o##########.",
    "..........####o#ooo#o#ooo#o#o#o#ooo#o#o#o#####.",
    "..........###o###o###o#ooo###o#ooo###o###o####.",
    ".........#####o#ooo#o#ooo#ooooooooo#o#o#o####..",
    ".........#######oo###o#o#o#o#o#o#############..",
    ".........###o#o#ooo#ooooooooooooo#o#o#o#o####..",
    "........#####o#o#o##oo#ooo#ooo#o#o###o#######..",
    "........####o#ooooooooooooooooo#o#o#o#o#o###...",
    "........######oo#o#o#o#o#o#o#o##############...",
    ".......#####o#o#ooooooooooooooo#o#o#o#o####....",
    ".......######o##oo#ooo#ooo#ooo###o###o#####....",
    ".......###o#o#ooooooooooooooo#o#o#o#o#####.....",
    "......#########o#o#o#o#o#o#o##############.....",
    "......####o#o#ooooooooooooooo#o#o#o#o####......",
    "......###o###o#ooo#ooo#ooo###o###o######.......",
    ".....#####o#o#ooooooooooooo#o#o#o#o####........",
    ".....##########o#o#o#o################.........",
    "....####o#o#o#ooooooo#o#o#o#o#o#o####..........",
    "....#####o###o#ooo###o###o###o######...........",
    "....####o#o#o#o#o#o#o#o#o#o#o#o####............",
    "...###############################.............",
    "..####o#o#o#o#o#o#o#o#o#o#o######..............",
    "..###o###o#######o###o###o######...............",
    ".#####o#########o#o#o#o#######.................",
    "#############################..................",
    ".#############o#o##########....................",
    "..#######################......................",
    "...###.....############........................",
    "............########...........................",
    ".............###..............................."
  ] };

  const wolf = { x: 14, y: -3, rows: [
    "......................................##............................................................................",
    ".....................................#####.......................................................#..................",
    "....................................#########...................................................###.................",
    "...................................###########.................................................#####................",
    "...................................#####o#######..............................................#######...............",
    "...................................####o#o########...........................................########...............",
    "...................................#####o#o#o######.........................................####o####...............",
    "...................................######o###o######.......................................##########...............",
    "....................................####o#o#o#o#o####.....................................####o#o####...............",
    "....................................###o#o#o#o#o#o#####..................................####o#o#####...............",
    "....................................####o#o#o#o#o#o#####................................####o#o#o####...............",
    "....................................#####o###o###o#######..............................######o#######...............",
    "....................................####o#o#o#o#o#o#o#####............................####o#o#o#o####...............",
    "....................................#####o#o#o#o#o#o#o#####...........................###o#o#o#o#####...............",
    "....................................####o#ooo#o#o#o#o#o####..........................###o#o#o#o#o####...............",
    "....................................#####o#o#o###o###o######........................#####o###o#######...............",
    ".....................................###o#ooooo#o#o#o#o#o####......................#####o#o#ooo#o####...............",
    ".....................................####o#o#o#o#o#o#o#o#o####....................#####o#o#o#o#o#####...............",
    ".....................................###o#ooooooo#o#o#o#o#o####..................#####o#o#ooooo#o####...............",
    ".....................................####o###o#o#o###o###o#####.................#####o###o#o#o#######...............",
    ".....................................#####o#ooooooo#o#o#o#o#####...............#####o#o#o#ooooo#o####...............",
    ".....................................####o#o#o#o#o#o#o#o#o#o####..............#####o#o#o#o#o#o#o#####...............",
    ".....................................#####o#ooooooooo#o#o#o#o####.............####o#o#o#ooooooo#o####...............",
    ".....................................####o###o#o#o#o#o###o###o###################o###o###o#o#o#######...............",
    "......................................####o#ooooooooo#o#o#o#o#o#################o#o#o#ooooooooo#o####...............",
    "......................................###o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#####...............",
    "......................................####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o####...............",
    "......................................###o###o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#######...............",
    "......................................####o#ooooooooooooo#o#o#o#o#o#o#ooooooooo#o#o#ooooooooo#o#o####...............",
    "......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "......................................####o#ooooooooooo#o#o#ooooooooooooooooooooo#o#ooooooooo#o#o####...............",
    ".......................................######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######...............",
    ".......................................###o#ooooo#o#o#o#ooooooooooooooooooooooooooooo#ooooooo#o#o####...............",
    ".......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    ".......................................###o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#ooo#o#o####...............",
    ".......................................######o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "......................................####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o####...............",
    "......................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".....................................#####o#ooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#####..............",
    "....................................#####o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o#####.............",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o####.............",
    "...................................####o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "...................................###o#ooooo#ooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#####............",
    "..................................######oo#o#oo##o###o###o###o###o###o#o#o#o#o#o#o#o#o###o###o###o######............",
    ".................................#####ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o####...........",
    ".................................####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###...........",
    ".............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#####..........",
    "........................#############o###o###o###o###o###o###o###o###o###o#o#o#ooooooo###o###o###o###o####..........",
    ".....................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o######...........",
    "...................################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#######.........",
    "..................########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#####........",
    "................#########o###o#######o###o###o###o###o###o###o###o###o###o###ooooooooooo#o###o###o###o########......",
    "...............#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o######.....",
    "..............#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o##########....",
    ".............#####o#o#o#o#ooooooo###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo############...",
    "............#####o###o###o#o#o#o#####o###ooo#o###o###o##ooooooo##o###o###o#ooooooooooooooooooooooooo####ooooo#####..",
    "...........###o#o#o#o#o#ooo#o#######o#o#o#ooooooo#o#o#o#ooooooooooo#o#o#o#oooooooooooooooooooooooooo###############.",
    "..........###o#o#o#o#o#o#o#o#########o#o#o#ooooooooo#o#o#ooooooooooooo#o#oooooooooooooooooooooooooo################.",
    ".........#####o#o#ooooooooo###o#o#o#o#o#o#o#ooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooo###############.",
    "........#####o###o#o#o#o#o#######o###o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############.",
    "........####o#o#ooo#ooo#ooo#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############",
    ".......####o#o#o#o#o#o#o#o#o#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########o####",
    ".......###o#o#ooooooooooooooo###o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooo##oooooooooooo#####ooo##o#o#####",
    "......#######o#o#o#o#o#o#o###o###o###o###oooooooooooooooooooooooooooooooooooooooooo####ooooooooo######ooooo##o#####.",
    "......####o#o#o#ooo#ooo#o#o#ooo###o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooo######oo#########oooooo#o#o####.",
    "......###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooo##############ooooooo#o#o#####.",
    "......####o#ooooooo#o#o#o#o#o#o#o###o#o###o#o#o#oooooooooooooooooooooooooooooooooooooo###########oooooooo#o#o#####..",
    "......###o###o###o###o###o###o#######o#######o###oooooo##ooooooooooooooooooooooooooooooooo###ooooooooo###o#######...",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "......###o#o#o#o#o#o#o###o#o#o#o#o#######o#####o#o#o#ooo#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.....",
    "......####o#o#o#o#o#o#######o#o#o#o#####o#o#####o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#ooooooooo#o#o#o#o#####......",
    "......###o###o###o###o#######o###o#######o###########o###o###o##oooooooooooooooo#o###o###o###o###o###o#######.......",
    "......####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#######........",
    "......#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#oooooo####o#o#o#####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o###########.........",
    "......####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#oooooo####o#o#######o#o#o#ooooooo#o#o#o#o####################...........",
    ".......######o###o###o###o#######o###o###o###ooooooo#####o##o####o###o##ooo##o###o####################..............",
    ".......###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooooooo#######oo######o#o#o#o#o#o####################.................",
    ".......####o#o#o#o#o#o#o#o#o#####ooooo#o#o#o#o#oooooooo####ooooo#####o#o#o#o##############..........................",
    ".......#####o#o#o#o#o#o#o#o#o###o#ooooooooo#o#o#oooooooo##oooooooo######o#o######oo#o#####..........................",
    ".......######o###o###o###o#######o##oooooooooooooooooooooooooooooooo###########ooo########..........................",
    "........####o#o#o#o#o#o#o#o#o###o#o#o#oooooooooooooooooooooooooooooooo#######oooooo#o#####..........................",
    "........#####o#o#o#o#o#o#o#o#####o#o#o#oooooooooooooooooooooooooooooooo###oooooooo#o######..........................",
    "........####o#o#o#o#o#o#o#o#####o#o#o#o#ooooooooooooooooooooooooooooooooooooo#ooooo#o#####..........................",
    "........#####o###o###o###o#######o###o###o###o###o###o###ooooooooooooooooooo#o###o########..........................",
    "........####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o######...........................",
    "........#####o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#####...........................",
    "........####o#o#o#o#o#o#####################o#o#o#o#o#o#######o#ooooooooooo#o#o#o#o######...........................",
    "........#####o###o###o#####o#####################################ooooooooo###o###o###o###...........................",
    "........####o#o#o#########o###o#o#o#o#o###################o#o###o#o#ooooooo#o#o#o########...........................",
    ".......##################o#####o###o###o###################o#####o#o#ooooo###o#o#o###o###...........................",
    ".......###o###########ooo#####o#o#o#o#o#####.........###o#o#o#o###o#o#o#o#####o#o###o####...........................",
    "......#####o#####o#o#o#o#o##################.........################o###o###########o####..........................",
    "......####o#o#o#o#o#o#o#o###o#o#o#o#o#o####...........####o#o#o#o#####o#o###oo######oo####..........................",
    "......###o#o#o#o#o#o#o#o###o###o###o#######...........#####o###o#######o#####o#####o#o####..........................",
    ".....#####ooo#ooo#ooo#oo####o#o#o#o#o#o####...........####o#o#o#o#o#####o##oo#oo##ooo#####..........................",
    ".....####o#o#o#o#o#o#o#o###################............####################o#o#o#o#o#o####..........................",
    "....####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o######..........###o#o#o#o#o#o#o###o#ooo#ooo#ooo###..........................",
    "....#####o#o#o#o#o#o#o#####o###o###o###########........####o###o###o#######o#o#o#o#o#o####..........................",
    "....###oo#ooo#ooo#ooo#####ooooooooooo###########.......###o#o#o#o#o#o#o###ooo#ooo#ooo#o####.........................",
    "...####o#o#o#o#o#o#o#######o#o#o#o#o#o###########......####o#o#o#o#o#######o#o#o#o#o#o#####.........................",
    "...###o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#o#o#o#####.....###o#ooo#ooo#ooo#####ooo#ooo#ooo####.........................",
    "..#####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#######....####o#o#o#o#o#o#o###o#o#o#o#o#o#o###.........................",
    "..####ooo#ooo#ooo#oo######ooooooooooooooooooo#o####....###ooooooooooooooo###o#ooo#ooo#oo###.........................",
    "..###o#o#o#o#o#o#o#########o#o#o#o#o#o###o#o########..#####o#o#o#o#o#o#o#o###o#o#o#o#o#o###.........................",
    ".#####o#o#o#o#o#o#o#######o#ooo#oo##ooo#ooo#o#o#####..####o#ooo#ooo#ooo#oo##ooo#ooo#ooo#####........................",
    ".####o#o#o#o#o#o#o#########o#o#o#o#o#o###o#o###o####..#####o#o#o#o#o#o###o###o#o#o#o#o#o#######.....................",
    ".###o#ooo#ooo#ooo#########oooooooo##oooo#oooo#o#####..####oooooooo#oooo#oo##o#ooo#ooo#oo#########...................",
    ".####o#o#o#o#o#o###################################...#####o#o#o#o###o#o#o###ooooooooo#o##########..................",
    ".###ooooooooooo###################################....####o#o#o#o#o#o#o#####ooooooooooooooo#oo#####.................",
    ".####ooooooooooo#o#o#o###########################.....#######################ooooooooooooo#o#o#o####................",
    ".###ooooooooooooooooo#oo########################.......#####################ooooooooooooooooo#ooo####...............",
    ".####o#ooo#ooo#ooo#o#o#o#######################.........#####################ooooooooooooooooo#o#o###...............",
    "####ooooooooooooooooooo#o####............................###################ooooooooooooo#ooooo#oo####..............",
    "#####oooooooooooo#oooooo#o####..........................................#####ooooooo#oooo#oooooo#o####..............",
    "####oooooooo#oooo#ooooooo#####..........................................####oooooooo#oooo#ooooooo#####..............",
    "#####o#ooo#o#o#oo##ooo#o#o####..........................................#####ooooooo##oooo#ooooo#o####..............",
    "####oooooooo##oooo#oooo#o#####..........................................####ooo#ooo#o#o#oo##ooo#o####...............",
    "#####o#o#o#o###o#o#o#o#o#####...........................................############################................",
    "############################.............................................##########################.................",
    ".##########################...............................................########################..................",
    "..########################.................................................######################...................",
    "...######################..........................................................................................."
  ] };

  const gaze = { x: 64, y: 27, rows: [
    "..##..................................................##..",
    ".#####..............................................#####.",
    "########..........................................########",
    ".#########......................................#########.",
    "..###########................................###########..",
    "...############............................############...",
    "..###############........................###############..",
    "..###oo############....................###########ooo###..",
    "..###ooooo############..............############ooooo###..",
    "..###ooooooo###########............###########ooooooo###..",
    "...##oooooooo###########..........###########oooooooo##...",
    "...##oooooooo############........############oooooooo##...",
    "...###ooooooo#####o######........######o#####ooooooo###...",
    "...###ooooooo#####ooo####........####ooo#####ooooooo###...",
    "....##ooooooo######ooo###........###ooo######ooooooo##....",
    "....###ooooooo#####ooo##..........##ooo#####ooooooo###....",
    ".....##ooooooo#####oo###..........###oo#####ooooooo##.....",
    ".....###oooooo#####oo###..........###oo#####oooooo###.....",
    "......###ooooo#####o###............###o#####ooooo###......",
    ".......###ooooo###o###..............###o###ooooo###.......",
    "........####oooo#o###................###o#oooo####........",
    ".........###########..................###########.........",
    "...........########....................########...........",
    ".............####........................####............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 30, 1, 1);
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
    const t=frame%68,a=t*PI/34,narrow=pulse(t,15,21,26,31);
    paint(tail,0,0,(x,y,c)=>dot(x+R(sin(2*a-(y-tail.y)*.045)*(y-51)*.16),y,c));
    paint(wolf);
    stretch(gaze,87,39,1,1-.65*narrow);
    return canvas;
  };
})();
return wolf_mono;
},
function(){
const lion_mono = (() => {
  // ライオン　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tuft = { x: 0, y: 5, rows: [
    ".............#...............................",
    "............###..............................",
    "...........#####.............................",
    "..........#######............................",
    ".........#########...........................",
    "........##########...........................",
    "........####o#o####..........................",
    ".......############..........................",
    "......####o#o#o#####.........................",
    ".....###############.........................",
    ".....###o#o#o#o#o####........................",
    "....#################........................",
    "....####o#o#o#o#o#####.......................",
    "...########oo#########.......................",
    "..####o#o#ooo#o#o#o####......................",
    "..########oo###########......................",
    "..####o#o#o#o#o#o#o####......................",
    ".########oo#############.....................",
    ".#####o#ooo#o#o#o#o#o###.....................",
    ".########o###############....................",
    "####o#o#ooo#o#o#o#o#o####....................",
    "########o################....................",
    "####o#o#o#o#o#o#o#o#o####....................",
    "########o################....................",
    "####o#o#o#o#o#o#o#o#o####....................",
    "########o################....................",
    "####o#o#o#o#o#o#o#o#o###.....................",
    ".#######o###############.....................",
    ".#####o#ooo#o#o#o#o####......................",
    "..####################.......................",
    "..####o#o#o#o#o#o####........................",
    "...#################.........................",
    "....####o#o#o######..........................",
    ".....#############...........................",
    ".....#############...........................",
    ".....#############...........................",
    ".....###o###o#o###...........................",
    ".....####o#o#o####...........................",
    ".....###ooooooo###...........................",
    ".....####o#o#o####...........................",
    ".....###o#ooo#o###...........................",
    ".....####o#o#o####...........................",
    ".....###ooooooo###...........................",
    ".....####o#o#o####...........................",
    ".....###o#ooo#o###...........................",
    ".....####o#o#o####...........................",
    "......###ooooooo###..........................",
    "......###o#o#o#o###..........................",
    "......####ooo#oo###..........................",
    "......###o#o#o#o###..........................",
    ".......###ooooooo###.........................",
    ".......####o#o#o#####........................",
    ".......###ooo#ooo####........................",
    "........###o#o#o#o####.......................",
    "........###oooooooo####......................",
    "........#####o#o#o#o####.....................",
    ".........###o#ooo#ooo####....................",
    ".........####o#o#o#o#o#####..................",
    "..........###oooooooooo#########.............",
    "..........#####o#o#o#o#o###############......",
    "...........####oo#ooo#ooo#o###############...",
    "............#####o#o#o#o#o#o#o#o###########..",
    ".............####oooooooooooooooooooooo#####.",
    "..............#####o#o#o#o#o#o#o#o#o#o#o####.",
    "...............#####o#ooo#ooo#ooo#ooo#ooo###.",
    "................#######o#o#o#o#o#o#o#o#o#o###",
    ".................#######ooooooooooooooooo###.",
    "...................########o#o#o#o#o#o#o####.",
    ".....................##########oo#ooo#o#####.",
    "........................###################..",
    "...........................###############...",
    "...............................########......"
  ] };

  const body = { x: 12, y: -1, rows: [
    ".....................................................................###................................................",
    "....................................................................#####...............................................",
    "...................................................................#######..............................................",
    "..................................................................#########.............................................",
    "....................................................###.........######o######.........###...............................",
    "...................................................#########...###############...#########..............................",
    "..................................................################o#o#o#o##################.............................",
    ".................................................###########################################............................",
    "................................................####o#o#o#######o#o#o#o#o#o#o#######o#o#o####...........................",
    "................................................#############################################...........................",
    "................................................####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o####...........................",
    "...............................................######################o########################..........................",
    "...............................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........................",
    "...........................................###########o#############o###############o#############......................",
    ".....................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#############................",
    "....................................##################o#############o#############oo#####################...............",
    "...................................#############o#o#o#o#o#o#o###o#ooo###o#####o#ooo#o#o#o#o###############..............",
    "..................................####################o####################################################.............",
    "..................................####o#######o#######o#o#o#o#############o###########o#o#o#o######o#######.............",
    "..................................#########o#o#o#o####o############o#o#o#o#o#o#o#o#############o#o#o#o#o####............",
    "..................................#######ooooooooooo####o######ooooooooooooooooooooooo####o###ooooooooooo####...........",
    "..................................#######o#o#o#o#o#o#########o#o#ooooooooooooooooo#o#o#o#####o#o#o#o#o#o#o####..........",
    "..................................#####oo#ooo##oo#ooo######ooooooooooooooooooooooooooooooo####ooo#o#o#ooo#o###..........",
    ".................................######o#o#########o#o###o#ooooooooooooooooooooooooooooo#o#o###o#######o#o#o###.........",
    ".................................#####oooo####o####oo###ooooooooooooooooooooooooooooooooooooo###########oooo###.........",
    ".................................######o#######o#######ooooooooooooooooooooooooooooooooooo#o#o#####o#####o#o###.........",
    "................................######ooo###o#o#o#####ooooooooooooooooooooooooooooooooooooooooo###o#o#o###oo###.........",
    "...............................######o#o#####o###o###ooooooooooooooooooooooooooooooooooooooooo#o#####o###o#o####........",
    ".............................#########oo##o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooo###o#o###oo####........",
    "............................###########o###o###o###ooooooooooooooooooooooooooooooooooooooooooooo#o#######o#o#####.......",
    "...........................#####o#o###ooo###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooo###o###oo######......",
    "..........................#############o#####o###ooooooooooooooo#ooooooooooooooooo#o#o#ooooooooooo#o#####o#o#######.....",
    ".........................###o#o#o#o#o##ooo#######ooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo###o#####....",
    ".........................################o#######ooooooooooo#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooo###o#o##########....",
    ".........................#####o#o#o#o#####ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#o#####....",
    "..........................#################o###ooooooooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#ooooo#o##############....",
    "..........................####o#ooo#o#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o####.....",
    "..........................########oo###########ooooo#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#############.....",
    "..........................####o#o#ooo#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o####.....",
    "..........................##########oo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    "...........................###o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o####.....",
    "...........................############oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    "...........................###o#o#o#o#o#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#####......",
    "........................#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    ".....................#########o#o#o##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####....",
    "..................###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############....",
    "................############o#o#o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o####...",
    "...............########o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..",
    ".............#######ooo###o#o#o#o#o#o#o######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#o#o#o####.",
    "............#####o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo#########",
    "...........#####oooooo##o#o#o#o#o#o##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#####",
    "..........#####o#ooooo########oo#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################",
    ".........####oooooooooo###o#o#o#ooo#o#o######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o####.",
    "........#####ooooooooooo###########oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############..",
    ".......####oooooooooooooo###o#o#o#o#o#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o####...",
    ".......####ooooooooooooooo#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############....",
    "......####oooooooooooooooo####o#o#o#o#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#####....",
    ".....####o#ooooooooooo#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.....",
    ".....####ooooooooooooooooooo##o#o#o############ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####......",
    "...######ooooooooooo#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############......",
    "..######oooooooooooooooooooo##o#o#o#o#o##########ooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o###......",
    ".######o#ooooooo#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##########.....",
    "###o###oooooooooooooooooooo###o#o#o#o#o###########ooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o####.....",
    "###o###ooooooo#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo########.....",
    "###o##ooooooooooooooo##oooo###o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooo###o###o#ooo#o####.....",
    "###o###ooooo#o#o#o#o#####################oooo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.....",
    "###o##ooooooooooooooo#########o#ooooooooooo#o#########ooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#####....",
    "#######ooo#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################....",
    "######ooooooooooooooooooo###o#o#o#o#o#o#o#o#############ooooooooooooooooooooooooooooooooooooo###o###o#o#o#o#o#o#####....",
    "#######o#o#o#o#o#o#o#o#o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.....",
    "######ooooooooooooooooooooo#####o#o#o#o#o##################ooooooooooooooooooooooooooooooo####ooo#o#o#o#o#o#o#####......",
    "#######o#o#o#o#o#o#o#o#o#o###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo################.......",
    "######oooooooooooooooooooooo########o#o#o#o#o#o################ooooooooooooooooooooooo########o#o#o#o#o#o#######........",
    "#######o#o#o#o#o#o#o#o#o#o#o###o###################################o#o#o#o#o#o#o#o###############o############..........",
    "######oooooooooooooooooooooo###ooo####o#o#o#o###o#ooo#####################o#################o###ooo#o#o######...........",
    "#######o#o#o#o#o#o#o#o#o#o#o###o#o###############oo##############################################oo#########............",
    "######oooooooooooooooooooooo###ooo####o#o#o#o#o#ooo#o###############################ooo#####o#o#o#o#o#o#####............",
    "###o###o#o#o#o#o#o#o#o#o#o#o###o#o###########ooo#####################################o#############o########............",
    "###o##oooooooooooooooooooooo###oooo###o#o#o#ooo#o#o#######o###o###########o#########ooo#o###o#o#o#ooo#o#####............",
    "###o###o#o#o#o#o#o#o#o#o#o#####o#o########oo##################o######################oo####################.............",
    "###o##ooooooooooooooooooooo###ooooo###o#o#o#o#o#o#o#o#o#o###ooo###########o#########o#o#o#o#o#o#o#o#o#o####.............",
    "###o###o#o#o#o#o#o#o#o#o#o#####o#o###########################o############o###########o####################.............",
    "###o###ooooooooooooooooooo###oo###o###o#o#o#o#o#o#o#o#o###o#o#o#####o###ooo#####o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "###o###o#o#o#o#o#o#o#o#o#o#################################o#############o############o####################.............",
    "###oo##oooooooooooooooooo#######################o#o#o#o#o#ooo#o###o#o###ooo#o###o#o#o#o#o#o###############..............",
    "###o###o#o#o#o#o#o#o#o#########o###o#####################oo##############o############o##################...............",
    "###oo##oooooooooooooo#######o#o#o#o#o#o#o#o#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############................",
    "###o#####o#o#o#o#o#########o#o#o#o#o#o#o#o#o############o###############o#############o###########......................",
    "###ooo###oooooooo###########o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........................",
    "###o#o#####o#o#############o###o###o###o###o###########################o#######################.........................",
    "###ooooo###oo######oo#######o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o######.........................",
    "###o#o#o#########o#o#######o#o#o#o#o#o#o#o#o###################################################.........................",
    "###ooooooo#####oooooo#######o#o#o#o#o#o#o#o#########o#o#o#######o#o#o#o#o#o#o#######o#o#o########.......................",
    "###o#o#o#o###o#o#o#o#######o###o###o###o###o#######################################################.....................",
    "###oooooooooooooooooo#######o#o#o#o#o#o#o#o##################oo###o#o#o#o#####o#o###################....................",
    "###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###############o#o#o#o#############o###o###o###o###o#######...................",
    "###ooooooooooooooooo########o#o#o#o#o#o#o#o#o#o#o###oooooooooooooo####o#####o#o#o#o#o#o#o#o#o#o#o#####..................",
    "###o#o#o#o#o#o#o#o#o#######o###o###o###o###o###o#####o#o#o#o#o#o#o#########o###o###o###o###o###o#######.................",
    "###ooooooooooooooooo########o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#########o###o###o###o#######o######................",
    "###ooooooooooooooooo###.####o#o#o#o#o#o#o#o#o###o###ooooooooooooooooo#####o#o#o#o#o#o#o#o#o#####o#o#o####...............",
    "###o#o#o#o#o#o#o#o#o#######o###o###o###o###o#########o#o#o#o#o#o#o#o#######o###o###o#######o###o###o#####...............",
    "###ooooooooooooooooo########o#o#o#o#o#o###o#o###o###ooooooooooooooooo#####o#o#o#o#o#o#####o#####o#o#o####...............",
    "###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#####o#####o###o#o#o#o#o#o#o#o#########o###o###o###o#######o######................",
    "###oooooooooooooooo#########o#o#o#o#o#o###o#o#######oooooooooooooooo##########o#o#o#o#o###o#o###o#o#####................",
    "###o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o#########o#o#o#o#o#o#o#o#o#o#o#####o###o#######o###########.................",
    "###oooooooooooooooooooooooo###o#o#o#o#o#####o#######oooooooooooooooooooooooo####o#o#o#o###o#o###o#####..................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#########################...................",
    "###oooooooooooooooooooooooooo#######################oooooooooooooooooooooooooo######################....................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o###o#o#o#####################.....................",
    "###ooooooooooooo#oooo###oooooo######################ooooooooooooo#oooo###oooooo##################.......................",
    "###o#o#o#o#o#o#####o#####o#o#o#######################o#o#o#o#o#o###o#o###o#o#o#####.....................................",
    "###oooooooooooo###ooo###oooooo####...............###oooooooooooo###ooo###oooooo####.....................................",
    "#####o#o#o#o#o#####o#o###o#o#o###................####o#o#o#o#o#o###o#o#####o#o####......................................",
    ".####ooooooooooo###ooo###oooo####.................####ooooooooooo###ooo###oooo####......................................",
    "..###o#o#o#o#o#o###o#o###o#o####...................####o#o#o#o#o#####o#####o#####.......................................",
    "..####oooooooooo###oooo#ooo####....................####oooooooooo###oooo#ooo####........................................",
    "...###########################......................###########################.........................................",
    "....#########################........................#########################..........................................",
    ".....#######################..........................#######################...........................................",
    "......####################.............................####################............................................."
  ] };

  const jaw = { x: 72, y: 53, rows: [
    ".................#.................",
    "...........#############...........",
    "........###################........",
    ".......##########o##########.......",
    ".....######ooooooooooooo######.....",
    "....#####o#ooo#ooo#ooo#ooo#####....",
    "...####ooooooooooooooooooooo####...",
    "..#####o#o#o#o#o#o#o#o#o#o#o#####..",
    "..###ooooooooooooooooooooooooo###..",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###ooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###ooooooooooooooooooooooooooooo###",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###ooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..###ooooooooooooooooooooooooo###..",
    "..#####ooo#ooo#ooo#ooo#ooo#oo####..",
    "...####ooooooooooooooooooooo####...",
    "....#####o#o#o#o#o#o#o#o#o#####....",
    ".....######ooooooooooooo######.....",
    ".......##########o##########.......",
    "........###################........",
    "...........#############...........",
    ".................#................."
  ] };

  const face = { x: 62, y: 44, rows: [
    "...............###...................###...............",
    ".........###############.......###############.........",
    ".......#########o#########...#########o#########.......",
    "......####ooooooooooooo#########ooooooooooooo####......",
    "....####ooooooooooooooooo#####ooooooooooooooooo####....",
    "...####ooooooooooo####################oooooooooo####...",
    "..###oooooooooooo######################ooooooooooo###..",
    "..##ooooooooooooo######################oooooooooooo##..",
    ".###oooooooooooooo####ooooooo#########ooooooooooooo###.",
    ".##oooooooooooooooo###################oooooooooooooo##.",
    ".##ooooooooooooo#oo##################oooooooo#oooooo##.",
    "###oooooooooooo###oo################oooooooo###ooooo###",
    "##ooooooooo#oooo#oooo###############oooo#oooo#ooooooo##",
    "###ooooooo###ooooooooo#############oooo###oooooooooo###",
    ".##oooooooo#ooooooooooo###########oooooo#ooooooooooo##.",
    ".##oooooooooooo#ooooooooo########ooooooooooo#ooooooo##.",
    ".###oooooooooo###ooooooooo#####oooooooooooo###ooooo###.",
    "..##ooooooooooo#oooooooooooooooooooooooooooo#oooooo##..",
    "..###ooooooooooooooooooooooooooooooooooooooooooooo###..",
    "...####ooooooooooooooooooooooooooooooooooooooooo####...",
    "....####ooooooooooooooooo#####ooooooooooooooooo####....",
    "......####ooooooooooooo#########ooooooooooooo####......",
    ".......#########o#########...#########o#########.......",
    ".........###############.......###############.........",
    "...............###...................###..............."
  ] };

  const eyes = { x: 68, y: 32, rows: [
    ".....#.............................#.....",
    "...#####.........................#####...",
    "..#######.......................#######..",
    ".#########.....................#########.",
    ".####ooo##.....................####ooo##.",
    ".####ooo##.....................####ooo##.",
    ".####ooo##.....................####ooo##.",
    "###########...................###########",
    ".#########.....................#########.",
    ".#########.....................#########.",
    ".#########.....................#########.",
    ".#########.....................#########.",
    "..#ooo###.......................#ooo###..",
    "...#####.........................#####...",
    ".....#.............................#....."
  ] };

  const shut = { x: 65, y: 38, rows: [
    ".....#######.......................#######.....",
    "....##########....................##########...",
    "...############..................############..",
    "..##############................##############.",
    ".################..............################",
    "######.....######.............######.....######",
    ".###.........###...............###.........###.",
    "..#...........#.................#...........#.."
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

  const { round:R, sin, PI, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,yawn=pulse(t,13,24,32,42);
    rotate(tuft,22,61,.18*sin(t*PI/18));
    paint(body);
    paint(jaw,0,R(11*yawn));
    if(yawn){
      const h=R(12*yawn);
      stroke(89,56,89,56+h,13);
      for(let j=-3;j<5;j++){
        const w=R(8*sqrt(1-j*j/25));
        for(let i=-w;i<=w;i++)if((i+j)%4)dot(89+i,60+h+j,'o');
      }
    }
    paint(face);
    paint(yawn>.16?shut:eyes);
    return canvas;
  };
})();
return lion_mono;
},
function(){
const tiger_mono = (() => {
  // トラ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -3, y: 10, rows: [
    "..........#...............................................",
    ".......#######............................................",
    "......#########...........................................",
    ".....#####o#####..........................................",
    "....####o#o#o####.........................................",
    "...###ooooooooo###........................................",
    "...###o#o#o#o#o###........................................",
    "...###############........................................",
    "..#################.......................................",
    "..#################.......................................",
    ".###################......................................",
    "..#################.......................................",
    "..#################.......................................",
    "..#################.......................................",
    "..####o#o#o#o#o####.......................................",
    "..###ooo#ooo#ooo###.......................................",
    "..####o#o#o#o#o####.......................................",
    ".###oooooooooooo###.......................................",
    ".###o#o#o#o#o#o###........................................",
    ".####ooo#ooo#oo###........................................",
    ".###o#o#o#o#o#o###........................................",
    ".#####o###########........................................",
    ".#################........................................",
    ".#################........................................",
    "###################.......................................",
    ".#################........................................",
    ".#################........................................",
    ".#################........................................",
    ".###o#o#o#o#o#o###........................................",
    ".###ooooooooooo###........................................",
    "..####o#o#o#o#o####.......................................",
    "..###ooo#ooo#ooo###.......................................",
    "..####o#o#o#o#o####.......................................",
    "..###oooooooooo####.......................................",
    "..####o#############......................................",
    "..###o##############......................................",
    "..###################.....................................",
    "..##################......................................",
    "..##################......................................",
    "...#################......................................",
    "...#############o###......................................",
    "...#####ooooooooo###......................................",
    "...###o#o#o#o#o#o######...................................",
    "....###o#ooo#ooo#o#######.................................",
    "....####o#o#o#o#o#########................................",
    "....###ooooooooo##########........#.......................",
    ".....###o#o#o##############.....#####.....................",
    ".....####ooo##############.....#######....................",
    ".....###o#################....########.........###........",
    "......###o#############################.#############.....",
    "......################o#o#############################....",
    ".......############o#ooo#o#####################o#o#####...",
    "........##########o#o#o#o#o#############o#o#o#o#o#o#o###..",
    "........###o###oooooooooooo########ooooooooooooooooooo###.",
    ".........###o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o####.",
    "..........###ooo#ooo#ooo##########oo#ooo#ooo#ooo#ooo#o###.",
    "...........###o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o###",
    "............###ooooooooo########oooooooooooooooooooooo###.",
    ".............#####o#o#o#########o#o#o#o#o#o#o#o#o#o#o####.",
    "..............####oo#o#########o#ooo#ooo#ooo#ooo#ooo#o###.",
    "...............#####o#########o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".................############ooooooooooooooooooooo#####...",
    "..................##########o#o#o#o#o#o#o#o#o#o#######....",
    "....................###########o#ooo#ooo#############.....",
    "......................############################........",
    "........................#######################...........",
    "...............................##########................."
  ] };

  const body = { x: 14, y: 38, rows: [
    ".............................#######################...................................................",
    "........................##################################.............................................",
    ".....................##########################################........................................",
    "..................###############oo#ooo#ooo#ooo###################.....................................",
    ".................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#############....................................",
    "...............########ooooooooooooooooooooooooooooooooooooo########...................................",
    ".............########o#o#o#o#o###########o#########o#o#o#o#o#o#o#####..................................",
    "............######o#ooo#ooo#ooo#########ooo#########ooo#ooo#ooo#oo####.................................",
    "...........######o#########o#o#o#########o#########o#o#o#o#o#o#o#o#####................................",
    "..........####ooooo########ooooo#######oooo#######oooooooooooooooooo#####..............................",
    ".........####o#o#o#########o#o#o#######o#o#########o#o#o#o#o#o#o#o#o######.............................",
    "........####ooo#ooo#######o#ooo#########ooo#######o#ooo#ooo#ooo#ooo#oo#####............................",
    ".......####o#o#o#o#########o#o#o#######o#o#########o#o#o#o#o#o#o#o#o#o######...........................",
    "......####ooooooooo#######ooooooo#####oooooo#####oooooooooooooooooooooooo####..........................",
    ".....####o#o#o#o#o#########o#o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####.........................",
    ".....###ooo#ooo#ooo######oo#ooo#o#####o#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo####........................",
    "....#####o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "....###########ooooo#####oooooooo#####oooooo#####oooooooooooooooooooooooooooo#####.....................",
    "...############o#o#o#####o#o#o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    "...###o#########ooo######oo#ooo#oo######ooo#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...................",
    "..#############o#o#o#####o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "..###oo#######ooooooo#####oooooooooo###oooooooo###oooooooooooooooooooooooooooooooo####.................",
    ".####o#########o#o#o#o#####o#o#o#o#o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    ".####oo#######o#ooo#ooo###o#ooo#ooo#oo##ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...............",
    ".####o#o#####o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    ".###oooo#####oooooooooooo##ooooooooooooo#oooooooooo#oooooooooooooooooooooooooooooooooo#######..........",
    ".####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    ".###ooo#####ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########........",
    "#####o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.......",
    "####oooo#####oooooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.......",
    "#####o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.......",
    "####o###oo####o#ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#oo####o#o#o#####.......",
    "###############o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#######o###o###........",
    "####o##########ooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o####........",
    "###############o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#####o###o#####........",
    "####o#############o#ooo#####ooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo###o#o#o#o#o####........",
    "#####################o#o####oooooooooooooooooo#o#o#o#o#ooooooooooooooooo#o#o#o#####o###o#######........",
    "####o##########oooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o####........",
    "###########o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooo#o#o#o#####o###o###o#####........",
    "#####oo#ooo#ooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooo#ooo#####o#o#o#o#o#o####........",
    "#####o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooo#o#o#o###o###o###o######.........",
    "#####oooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o###.........",
    "#####o#o#o#o#o#o#o#o#o#o#####o#ooooooooooooooooooooooooooooooooooooooo#o#o###o###o###o###o####.........",
    "#####oo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooooooooooooooooooooooooooooooooooo#o###o#o#o#o#o#o#o#####.........",
    "#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#######o###o###o######.........",
    "#####oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooo############o#o#o#####.........",
    "#########o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#ooooooooo#o###################o####.........",
    "####o#####o#ooo#ooo#ooo#####################ooo#ooo#ooo#ooo#ooo#ooo#oo############o#o#o#o####..........",
    "#####o#######o#o#o#o#o#o#######o###################o#o#o#o#o#o#o###############o###o###o#####..........",
    "####o#ooo######ooooooooo####o#o#o#o#o#o#o###############################o#o#o#o#o#o#o#o#o####..........",
    "#########o#########o#o#######o###o###o###o###############################o###o###o###o#######..........",
    "############oo######ooo###o#o#o#o#o#o#o#o#o###########o#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o####..........",
    "###########################o###o###o###o###o###############o#o#o#o#o###o###o###o###o###o#####..........",
    ".#########################o#o#o#o#o#o#o#o#o###################ooooooo###o#o#o#o#o#o#o#o#o####..........",
    ".##############o#o#o#########o###o###o###o#########################o#####o###o###o###o######...........",
    ".#########o#ooo#ooo#oo####o#o#o#o#o#o#o#o#o##################oo#ooo#o###o#o#o#o#o#o#o#o#o#######.......",
    ".####o#o#o#o#o#o#o#o#o#####o###o###o#o#o#o###############o#o#o#o#o#o###o###o###o###o###o#########......",
    ".###o#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#o###oooooooooooooooooo####o#o#o#ooo#ooo#oo##########.....",
    ".####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#####....",
    ".###ooo#ooo#ooo#ooo#oo####o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#o#o#####...",
    ".####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".###o#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#oo##oooooooooooooooooo####o#ooo#ooo#ooo#ooo#ooo#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###ooo#ooo#ooo#ooo#oo#######oo#ooo#ooo#ooo##oo###o#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#o#o#ooo#o#o####",
    ".####o#o#o#o#ooo#ooo###########o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###o#o#o###o###",
    ".###ooooooooooooooooooooo#o####oo#ooo#o#o#ooo#oo##ooooooooooooooooo#########o#ooo#oo##ooo#ooo#ooo#o####",
    ".####o#ooo#ooo#ooo#ooo#ooo#o#####o#o#o###o#o###o###ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#####",
    ".###ooooooooooooooooooooooo#ooo###o#o#o#o#o#o#o###ooooooooooooooooooooo#ooo###o#ooo##oo#oo##ooo#o#o####",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#o#o###################ooooooooooooooooooooooo#o###o###o###o###o###o######.",
    ".###ooooooooooooooooooooooooo#oo##################oooooooooooooooooooooooooooo#######################..",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#o###################ooo#ooo#ooo#ooo#ooo#ooo#o#o######################...",
    ".###ooooooooooooo#oooo#oooooooo#o#################oooooooooooooooooo#oooooo#ooo####################....",
    ".####ooo#ooo#ooo##oo#o#o#ooo#o#o####...........####oooooooooooo#oooo#ooooooo#o###################......",
    ".###ooooooooooooo#ooooo#ooooo#oo####...........###ooooooooooooo#oooo#oooooooooo###.....................",
    ".####o#ooo#ooo#oo##ooo##oo#ooo#o####...........####ooo#ooo#ooo##oo#oo##ooo#o#o####.....................",
    ".###ooo#ooo#ooo#o#o#ooo#ooo#ooo####............###ooooooooooooo#ooooo#ooooo#oo####.....................",
    ".#################################.............####o#o#o#o#o#o###o#o###o#o#o#####......................",
    "..###############################..............#################################.......................",
    "...#############################................###############################........................",
    "....##########################...................#############################.........................",
    "..................................................##########################..........................."
  ] };

  const ears = { x: 36, y: 3, rows: [
    "..................#.....................................................#..................",
    ".............###########...........................................###########.............",
    "..........#################.....................................#################..........",
    ".........###################...................................###################.........",
    "........#####ooooooooooo#####.................................#####ooooooooooo#####........",
    "......#####o#o#o#o#o#o#o#o#####.............................#####o#o#o#o#o#o#o#o#####......",
    ".....#####ooo#ooo##oo#ooo#oo####...........................####oo#ooo#oo##ooo#ooo#####.....",
    ".....####o#o#o#########o#o#o####...........................####o#o#o#########o#o#o####.....",
    "....###ooooo#############ooooo###.........................###ooooo#############ooooo###....",
    "...####o#o#################o#o####.......................####o#o#################o#o####...",
    "..####ooo###################o#o####.....................####o#o###################ooo####..",
    "..###o#o#####################o#o###.....................###o#o#####################o#o###..",
    "..###ooo#####################ooo###.....................###ooo#####################ooo###..",
    ".####o#########################o####...................####o#########################o####.",
    ".###o#o###########o###########ooo###...................###ooo###########o###########o#o###.",
    ".####o#########ooo#ooo#########o####...................####o#########o#ooo#o#########o####.",
    ".###oo########ooooooooo########oo###...................###oo########ooooooooo########oo###.",
    ".####o#######o#o#o#o#o#o#######o####...................####o#######o#o#o#o#o#o#######o####.",
    "###oo#######ooooooooooooo######oo####.................####oo######ooooooooooooo#######oo###",
    ".###########oo#ooo#ooo#oo###########...................############ooo#ooo#ooo############.",
    ".###oo######ooooooooooooo######oo###...................###oo######ooooooooooooo######oo###.",
    ".####o#####o#o#o#o#o#o#o#o#####o####...................####o#####o#o#o#o#o#o#o#o#####o####.",
    ".###o#######ooooooooooooo######oo###...................###oo######ooooooooooooo#######o###.",
    ".####o######oo#ooo#ooo#oo######o####...................####o#######ooo#ooo#ooo#######o####.",
    "..###oo#####ooooooooooooo#####oo###.....................###oo#####ooooooooooooo#####oo###..",
    "..###o#######o#o#o#o#o#o#######o###.....................###o#######o#o#o#o#o#o#######o###..",
    "..####oo######ooooooooo#######o####.....................####o#######ooooooooo######oo####..",
    "...####o#######ooo#ooo#######o####.......................####o#######o#ooo#o#######o####...",
    "....###oo#########o#########oo###.........................###oo#########o#########oo###....",
    ".....####o#################o####...........................####o#################o####.....",
    ".....#####oo##############oo####...........................####oo##############oo#####.....",
    "......#####o#o#########o#o#####.............................#####o#o#########o#o#####......",
    "........#####ooooo#ooooo#####.................................#####ooooo#ooooo#####........",
    ".........###################...................................###################.........",
    "..........#################.....................................#################..........",
    ".............###########...........................................###########.............",
    "..................#.....................................................#.................."
  ] };

  const face = { x: 36, y: 12, rows: [
    ".....................................########################...................................",
    "...............................###################################..............................",
    "...........................##########################################...........................",
    "........................######################oooooooooo################........................",
    "......................###########o#o#o#o#o###############o#o#o###########.......................",
    "....................##########ooo#ooo#o#######################ooo#o########.....................",
    "...................########o#o#o#o#################################o#o######....................",
    "..................#####ooooooooooooo#############################ooooooo######..................",
    "................#####o#o#o#o#o#o#o#o###################o#########o#o#o#o#o#####.................",
    "...............#####o#ooo#ooo#ooo#ooo##################o#######oo#ooo#ooo#oo####................",
    "..............#####o#o#o#o#o#o#o#o#o#o#######o#########o#######o#o#o#o#o#o#o#####...............",
    ".............####ooooooooooooooooooooooo#####o########oo#####ooooooooooooooooo####..............",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#####o#########o###o#o#o#o#o#o#o#o#o#o#####.#...........",
    "...........####o##ooo#ooo#ooo#ooo#ooo#ooo#####o#######oo###oo#ooo#ooo#ooo#ooo#oo######..........",
    "...........####o###o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o###o#o#o#o#o#o#o#o#o#o#o#####...........",
    "..........####ooo###ooooooooooooooooooooooo##ooo#####ooo##ooooooooooooooooooooooo####...........",
    "..........###o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o###o#o#o#o#o#o#o#o#o#o########..........",
    ".........#####ooo######oo#ooo#ooo#ooo#ooo#oo##oo####o#oo##ooo#ooo#ooo#ooo#ooo##########.........",
    ".........####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#######o###.........",
    "........####ooooooooo#####ooooooooooooooooooooooo###ooooooooooooooooooooooo####ooooo####........",
    "........###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o####........",
    "........###oo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#oooooo##ooo#ooo#ooo####.......",
    ".......####o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#####.......",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo###.......",
    ".......####o#o#o###o#o###ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooo#######o###o####......",
    ".......####oo#o##############ooooo#oooooooooo#ooo#ooo#ooo#ooooooooooo#oo#######o##########......",
    ".......####o#o#######################ooooooo#o#o#o#o#o#o#o#oooooooo##########oo###########......",
    ".......###oooo########################oooooooooooooooooooooooooooo#########oooo#######o###......",
    ".......####o#o#o#o#o#o#oooooo###########oooooo#o#o#o#o#o#o#ooooo##########oooooo#o#o#o####......",
    ".......###ooo#ooo#ooo#oooooooo############ooo#ooo#ooo#ooo#oooo#######ooo##ooooooo#ooo#o###......",
    ".......####o#o#o#o#o#o#o#ooooo####oo#######o#o#o#o#o#o#o#o#oo########ooo##oooooo#o#o#o####......",
    ".......###oooooooooooooooooooo####ooo##o##oooooooooooooooooooo##o####ooo##ooooooooooooo####.....",
    ".......####o#o###o#o#o#o#oooo###########oooo#o#o#o#o#o#o#o#o#ooo###########ooo#o#o#o#######.....",
    ".......###ooo#####ooo#ooo#oooo#########oo#ooo#ooo#ooo#ooo#ooo#ooo#########ooo#ooo#o########.....",
    ".......####o#o#####o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#oo#########oo#o#o#o#########.....",
    ".......###oooo#######ooooooooo#########oooooooooooooooooooooooooo#########oooooo##########......",
    ".......####o#o#########o#o#o#o#########o#o#o#o#o#o#o#o#ooo#o#o#o###########o#o############......",
    ".......###ooo###########o#ooo#o#ooo###ooo#ooo#ooo#ooo#ooooooo#ooo##ooo####ooo#############......",
    ".......####o#############o#o#o#o#####o#o#o#o#o#o#o#o#ooooooooo#o#o#######o#o##############......",
    ".....#####ooooooooooo######ooooooo#oooooooooooo################oooooo#oooo######ooooooo###......",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#ooooo#o####......",
    "..########ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#####################ooo#ooo#ooooooooooo#o####.....",
    ".######o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o####ooooooo#######oooo#o#ooooooooooooo#o#o####....",
    "###ooooooooooo###oooooooooooooooooooooooooooooo################ooooooooooooooooooooo###oo###....",
    "#####o#o#o#o#o#####oooooooooooooooooooooooo#oooo##############oooooooooo#ooooooooo#####o#####...",
    ".#####oooooooo#######ooooooooooooooooooooo###oooo############oooooooooo###oooooo#######oo#####..",
    "..#####o#o#ooo#########ooooooooooooooo#oooo#oooooo##########ooooooo#oooo#ooooo#########o#o#####.",
    "...###ooooooooooooooooooooooooooooooo###ooooooooooo########ooooooo###ooooooooooooooooooooooo####",
    "....###o#o#o#ooooooooooooooooooooooooo#oooooooooooooo#####ooooooooo#oooooooooooooooooo##########",
    "...#####o#ooo#oooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooo########.",
    "..#######o#o#o#ooooooooooooooooooooooooooooooooooooooo###oooooooooo#oooooooooooooooooo########..",
    ".########oooooooooo#####oooooooooooooooooo#ooooooooooo###ooooooooo###ooooooo######oooooo#####...",
    "###o#o#o#o#o#o#o#oo###########ooooooooooo####ooooooo#######ooooo####oo###########ooooo#o####....",
    ".#####ooo#ooo#ooo#oo########oooooooooooooo#########################oooooo########oooo#ooo####...",
    "..#####o#o#o#o#o#o#o######ooooooooooooooooo############o##########ooooooooo#####oooo#o#o#####...",
    "...#####ooooooooooooo###oooooooooooooooooooo#########ooooo#######oooooooooooo###oooooooo####....",
    "....#######o#o#o#o#o#o#ooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#o#####.....",
    ".....######oo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####......",
    ".......######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.......",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######........",
    "..........#######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..........",
    "............#######oo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo########...........",
    "..............#######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#######.............",
    "................########oooooooooooooooooooooooooooooooooooooooooooooooooo#######...............",
    "..................#########o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#########.................",
    "....................##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#########...................",
    "......................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....................",
    ".........................##############ooooooooooooooooooooo#############.......................",
    "............................##########################################..........................",
    "...............................####################################.............................",
    "....................................###########################.................................",
    "...........................................#############........................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 27, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,swish=t*PI/32;
    paint(tail,0,0,(x,y,c)=>dot(x+R(sin(swish-.036*y)*max(0,61-y)*.2),y,c));
    paint(body);
    const perk=pulse(t,16,19,20,26);
    stretch(ears,80,30,1+perk*.1,1-.26*perk);
    paint(face);
    return canvas;
  };
})();
return tiger_mono;
},
function(){
const elephant_plain_mono = (() => {
  // ゾウ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 173;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -6, y: 28, rows: [
    "...........................................###################..............................................",
    ".....................................##############################.........................................",
    "..................................#####################################.....................................",
    "...............................###################ooo#o###################..................................",
    ".............................############o#o#o#o#o#o#o#o#o#o#o#o############................................",
    "...........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................",
    ".........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............................",
    "........................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...........................",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........................",
    "......................####o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####........................",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    "....................####o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####......................",
    "...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................",
    "..................####o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....................",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...................",
    "..............######o#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..................",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.................",
    "............######o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "...........#######ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..............",
    "..........###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "..........######o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............",
    ".........###o##oo#ooooooooooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####............",
    "........###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "........########o#ooooooo#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "........###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........",
    ".......###oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..........",
    ".......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".......###o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    "......###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..",
    "......####o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o############.",
    "......###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####",
    "......###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####",
    ".....###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#####",
    ".....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    ".....###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    ".....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####",
    "....###o######ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#####",
    "....#########o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "....##########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "....#########o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####",
    "...###########ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#####",
    "...############o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "..############o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    ".##############o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####",
    ".#############ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#####",
    ".##############o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    ".#############o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####",
    ".##############o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####",
    ".##############oo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#####",
    "###############o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    "################o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####",
    "########.######o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o####",
    "#######..###o##oo#ooo######oo#####ooo#ooo#ooo#ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#########o#o#o#o#o#####",
    "#####...#######o#o#######o#o#o#######o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o##########################",
    ".###....####o#########o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#####",
    "..#.....#####o#######o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o###o###o###o####",
    "........####o#o###ooo#ooo#ooo#ooo#o###############ooo#ooo#ooo#ooo#ooo###############o#o#o#o#o#o#o#o#o#o#####",
    "........#####o#o#o#o#o#o#o#o#o#o#o###########################################o#o############################",
    "........####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###########################o#o#o#####o#o#o#o#o#o#o#o#o#o#####",
    "........#####o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#############o#o#o#o#o#o#o#o###o###o###o###o###o###o####",
    "........####o#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#####",
    "........#####o#####o#o#o#o#o#o#o#o#######################o#o###o#o#o#o#o#o#o#o#o############################",
    "........####o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####",
    "........#####o#o#o#o#####o#o#o#o#o#####o###o###o#########o#o#o#o#o###o#o#o#o#o#o###o###o###o###o###o###o####",
    "........####o#ooo#ooo#ooo#ooo#ooo#o###o#o#o#####o##o######ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#####",
    "........#####o#o#o#o#o#o#o#o#o#o#o###########o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o#o###o#o######",
    "........####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o###oo###oo#####oo######",
    "........#####o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###o#o###o#o######",
    "........####o#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#ooo#####ooo#ooo#ooo#ooo#ooo#oo####o##oo#####oo###oo######.",
    "........#####o#o#o#o#o#o#o#o#o#o#o###########o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o#o###o#o####..",
    "........####o#o#o#o#o#o#o#o#o#o#o#o##########o############o#o#o#o#o#o#o#o#o#o#o#########o#####o#####o####...",
    "........#####o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o########################....",
    "........####o#ooo#ooo#ooo#ooo#ooo#o#######################ooo#ooo#ooo#ooo#ooo#oo#######################.....",
    "........#####o#o#o###o#o###o#o###o#######################o#o#o#o#o#o#o#o#o#o#o#o######################......",
    "........####o#o#o##o##o##o##o##o##o####..............#####o#o#o#o#o#o#o#o#o#o#o#####........................",
    "........#####o#o##ooo###ooo###ooo######..............####o#o#o#ooo#o#ooo#o#ooo#o####........................",
    "........####o#ooo#ooo#o#ooo#o#ooo#o####..............#####ooo##ooo#o#ooo###ooo#o####........................",
    "........###o#o#o#ooooo#ooooo#ooooo#####..............####o#o##ooooo#ooooo#ooooo#####........................",
    "........####o#o#o#ooo#o#ooo#o#ooo#####...............#####o#o##ooo###ooo###ooo#####.........................",
    ".........####o#o##ooo###ooo###ooo####.................#####o#o#ooo#o#ooo#o#ooo####..........................",
    "..........#########o#####o#####o####...................#########o#####o#####o####...........................",
    "...........########################.....................########################............................",
    "............######################.......................######################.............................",
    ".............####################.........................####################.............................."
  ] };

  const head = { x: 42, y: 11, rows: [
    "..................................#..................................",
    "...........................###############...........................",
    "........................#####################........................",
    ".....................###########################.....................",
    "...................########oo#ooo#ooo#ooo#########...................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#####..................",
    "................######o#o#o#ooooooooooooooooooooo####................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..............####ooo#ooooooooooooooooooooooooooooooo##..............",
    "............#####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o###............",
    "...........#####o#o#oooooooooooooooooooooooooooooooooooo##...........",
    "..........#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o###..........",
    ".........#####ooo#oooooooooooooooooooooooooooooooooooooooo##.........",
    ".........####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o##.........",
    "........####o#o#o#ooooooooooooooooooooooooooooooooooooooooo##........",
    ".......####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##.......",
    "......####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo##......",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o###......",
    ".....#####o#o#oooooooooooooooooooooooooooooooooooooooooooooooo##.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#ooo#ooo#o#o#o##.....",
    "....###oo#ooo#ooooooooooooooooooooo###oooo##ooooooooooooooooooo##....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#ooo#o#o###....",
    "...###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#ooooooooooooooooooooooooooooo#oooooooooooooooooooooo###..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o###..",
    ".###o#ooo#ooo#oooooooooooooooooooooooo#######oooooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#oooooooooooooooooooooo###########oooooooooooooooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#oooooooooooooooooooooo#####ooo###oooooooooooooooooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#ooooooooooooooooooooo#############ooooooooooooooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o####.",
    "###oo#ooo#ooo#oooooooooooooooooooooo###########oooooooooooooo#ooo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#oooooooooooooooooo###########oooooooooooo#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#ooo#oooooooooooooooooooo#ooo###oooooooooooooooo#ooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#ooooooooooooooooooooo#ooooooooooooooo#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#o#ooooooooooo#ooo#ooo#ooo###.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "...###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..............####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..............",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "..................#######o#o#o#o#o#o#o#o#o#o#######..................",
    "...................########oo#ooo#ooo#ooo#########...................",
    ".....................###########################.....................",
    "........................#####################........................",
    "...........................###############...........................",
    "..................................#.................................."
  ] };

  const ear = { x: 11, y: 13, rows: [
    ".........................###########.............................",
    ".....................####################........................",
    "..................#########################......................",
    "................##############################...................",
    "..............#########o#o#o#o#o#o#o#o##########.................",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#########...............",
    "............#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#######..............",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "........###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####........",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "......#####o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#####......",
    ".....#####o#o#o#o#o#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#####.....",
    "....#####ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#####....",
    "....####o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o####....",
    "...####o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o####...",
    "...###o#o#o#o#o#ooooooooooo#ooo#ooo#ooooooooooo#o#o#o#o#o#o####..",
    "..####oo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "..####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o###.",
    "..###o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    ".#####o#o#o#ooooooo#ooo#ooo#ooo#o#o#ooo#ooo#ooooooo#o#o#o#o#o####",
    ".####ooo#ooooooooooooooooooo#ooo#ooo#ooooooooooooooooooo#ooo#####",
    ".###o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#####",
    "####o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o####",
    "#####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#####",
    "####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o####",
    "#####ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#ooooooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooooooo#o#o#o#####",
    "####o#o#o#o#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o####",
    "#####ooo#ooooooooooo#ooooooooooooooooooooooo#ooooooooooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#ooooooo#ooooooooooooooooooooooooooo#ooooooo#o#o#o#####",
    "####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####",
    "#####ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    ".###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####..",
    ".####ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#oo####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".####o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o####...",
    "..####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...",
    "..####oo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "...####o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#####....",
    "...#####o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####....",
    "....###o#oo##ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#####....",
    "....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".....####o#o###o#o#ooooooooooooooooooooooooooooo#o#o#o#o####.....",
    ".....#####o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####.....",
    "......####oo#o###ooo#ooooooooooooooooooooooooooo#ooo#ooo###......",
    ".......###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "........###o#o#o###o#o#o#ooooooooooooooooooo#o#o#o#o#o####.......",
    "........####o#o#o###o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#####.......",
    ".........####ooo#o###ooo#ooo#ooooooooooo#ooo#ooo#ooo#####........",
    "..........####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "...........####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "............####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###...........",
    ".............####ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#o####...........",
    "..............######o#o#o#####o#o#o#o#o#o#o#o#o#o####............",
    "...............######o#o#o#o###########o#o#o#o#o####.............",
    "................######o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..................#######ooo#ooo#ooo#ooo#ooo######...............",
    "...................#########o#o#o#o#o#o#o#######.................",
    ".....................############o#o#o#########..................",
    ".......................#######################...................",
    ".........................##################......................",
    ".............................###########........................."
  ] };

  const tusk = { x: 76, y: 59, rows: [
    "....#######...........................",
    "...#########..........................",
    "..###########.........................",
    ".#####ooo#####........................",
    "###oooooooo####.......................",
    "###ooooooooo####......................",
    "###oooooooooo####.....................",
    "###ooooooooooo####....................",
    "###oooooooooooo####...................",
    "###ooooooooooooo###...................",
    "###ooooooooooooo####..................",
    "###o#o#ooooooooo####..................",
    "###oooooooooooooo###..................",
    "#####o#oooooooooo####.................",
    "####oooooooooooooo###.................",
    "####oo#ooooooooooo####................",
    ".####oooooooooooooo####...............",
    ".####o#o#ooooooooooo####..............",
    "..####oooooooooooooo######............",
    "..####oo#o#oooooooooo########.........",
    "...####oooooooooooooooo############...",
    "....####oo#o#ooooooooooo############..",
    ".....###ooooooooooooooooooo##########.",
    "......###ooo#o#o#ooooooooooooooooo####",
    ".......####oooooooooooooooooooooo####.",
    "........####oooo#o#o#o#o#ooooooo####..",
    ".........#####oooooooooooooooo#####...",
    "..........######oooooo#o#ooo######....",
    "...........##########ooo#########.....",
    ".............##################.......",
    "...............##############.........",
    ".................##########..........."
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

  const { round:R, sin, cos, PI, floor, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,curl=.085+.915*pulse(t,9,28,38,62),flutter=sin(t*PI/12);
    paint(body);
    paint(head);
    let x=99,y=49;
    const path=[];
    for(let i=0;i<47;i++){
      const a=.14+.005*i+curl*.101*max(0,i-15);
      path.push([R(x),R(y),11-floor(i/14),a]);
      x+=sin(a); y+=cos(a);
    }
    for(const [u,v,r] of path)disk(u,v,r);
    for(const [u,v,r,a] of path){
      for(let j=3-r;j<=r-3;j++)for(let i=3-r;i<=r-3;i++){
        if(i*i+j*j>(r-2.6)**2)continue;
        const X=u+i,Y=v+j;
        const dark=i*cos(a)-j*sin(a)<-2;
        dot(X,Y,(dark?(X+Y)%2===0:(X+Y*2)%4===0)?'#':'o');
      }
    }
    for(let i=5;i<43;i+=10){
      const [u,v,r,a]=path[i];
      stroke(u-4*cos(a),v+4*sin(a),u+2*cos(a),v-2*sin(a),1);
    }
    paint(tusk);
    stretch(ear,69,43,.94+flutter*.11,1+flutter*.05);
    return canvas;
  };
})();
return elephant_plain_mono;
},
function(){
const panda_plain_mono = (() => {
  // パンダ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const panda = { x: 0, y: 24, rows: [
    ".................................#################............................................................",
    ".............................##########################.......................................................",
    ".........................###################################..................................................",
    ".......................################o######################................................................",
    ".....................##########ooooooooo########################..............................................",
    "...................########oooooooooooo###########################............................................",
    ".................#######ooooooooooooooo#############################..........................................",
    "................######ooooooooooooooooo###############################........................................",
    "...............#####ooooooooooooooooooo################################.......................................",
    "..............#####oooooooooooooooooooo##################################.....................................",
    ".............####ooooooooooooooooooooo####################################....................................",
    "............####ooooooooooooooooooooooo####################################...................................",
    "...........####oooooooooooooooooooooooo#####################################..................................",
    "..........####ooooooooooooooooooooooooo######################################.................................",
    ".........####oooooooooooooooooooooooooo#######################################................................",
    "........####ooooooooooooooooooooooooooo########################################...............................",
    ".......####ooooooooooooooooooooooooooooo########################################..............................",
    ".......###oooooooooooooooooooooooooooooo########################################..............................",
    "......####oooooooooooooooooooooooooooooo#########################################.............................",
    "......###oooooooooooooooooooooooooooooooo#########################################............................",
    ".....####oooooooooooooooooooooooooooooooo##########################################...........................",
    ".....###oooooooooooooooooooooooooooooooooo#########################################...........................",
    "....####oooooooooooooooooooooooooooooooooo##########################################..........................",
    "...####oooooooooooooooooooooooooooooooooooo#########################################..........................",
    "..#####oooooooooooooooooooooooooooooooooooo##########################################.........................",
    "..#####ooooooooooooooooooooooooooooooooooooo#########################################.........................",
    ".#####oooooooooooooooooooooooooooooooooooooo##########################################........................",
    ".#####oooooooooooooooooooooooooooooooooooooo##########################################........................",
    ".#####ooooooooooooooooooooooooooooooooooooooo#########################################........................",
    ".#####ooooooooooooooooooooooooooooooooooooooo##########################################.......................",
    "#####ooooooooooooooooooooooooooooooooooooooooo#########################################.......................",
    ".####ooooooooooooooooooooooooooooooooooooooooo##########################################......................",
    ".####oooooooooooooooooooooooooooooooooooooooooo#########################################......................",
    ".####oooooooooooooooooooooooooooooooooooooooooo#########################################......................",
    ".####oooooooooooooooooooooooooooooooooooooooooo##########################################.....................",
    ".####ooooooooooooooooooooooooooooooooooooooooooo#########################################.....................",
    ".####ooooooooooooooooooooooooooooooooooooooooooo#####################################################.........",
    ".####ooooooooooooooooooooooooooooooooooooooooooo######################################################........",
    ".####oooooooooooooooooooooooooooooooooooooooooooo######################################################.......",
    ".####oooooooooooooooooooooooooooooooooooooooooooo#######################################################......",
    ".####oooooooooooo########oooooooooooooooooooooooo#######################################################......",
    "..###oooooooooo###########ooooooooooooooooooooooo#######################################################......",
    "..###ooooo#ooo#############ooooooooooooooooooooooo######################################################......",
    "..###oooooooo###############oooooooooooooooooooooo######################################################......",
    "..###ooooo#o###o#############ooooooooooooooooooooo######################################################......",
    ".####oooooo####o##############oooooooooooooooooooo######################################################......",
    ".#####oooo##o#o###o###########oooooooooooooooooooo######################################################......",
    ".#####oooo#o##o##o#############oooooooooooooooooooo#####################################################......",
    ".#####ooooo##oo#o##############oooooooooooooooooooo#####################################################......",
    ".#####oooo###o#o###############oooooooooooooooooooo#####################################################......",
    ".######oo###oo#################oooooooooooooooooooo#####################################################......",
    ".######o####o###################ooooooooooooooooooo#####################################################......",
    ".######o########################ooooooooooooooooooo#####################################################......",
    ".###############################ooooooooooooooooooo####################################################.......",
    ".###############################ooooooooooooooooooo####################################################.......",
    ".###############################ooooooooooooooooooo####################################################.......",
    ".################################o#o#o#o#o#o#o#o#o#####################################################.......",
    ".###############################ooooooooooooooooooo####################################################.......",
    ".################################o#o#o#o#o#o#o#o#o#####################################################.......",
    ".###############################ooooooooooooooooooo####################################################.......",
    ".################################o#o#o#o#o#o#o#o#o#####o###############################################.......",
    "################################ooooooooooooooooooo####o###############################################.......",
    "################################oo#o#o#o#o#o#o#o#o#####o###############################################.......",
    "##################################ooooooooooooooooo####o###############################################.......",
    "#####################################ooooooooooo#o#####o##########################o####################.......",
    "##############################o##########oooooooooo####o#########################o#####################.......",
    "################################o#############ooooo####o########################o##o####################......",
    "###############################o##o####################o#######################o##o######################.....",
    "#########o####################o##o###############################################o########################....",
    "########o#######################o##o####################o##o####################o##o#######################...",
    "#######o##o####################o##o#######################o#######################o#########################..",
    "######o##o#######################o#######################o##o####################o##o########################.",
    "########o#######################o##o####################o##o####################o##o#########################.",
    ".######o##o####################o##o#######################o#######################o###########################",
    ".#####o##o#######################o#######################o##o####################o##o#########################",
    ".#######o#######################o##o####################o##o#######################o##########################",
    ".######o##o#######################o##o#####o###o###o######o#######################o##o######o###o###o#########",
    ".########o#######################o##o######oo##oo##o#####o##o#######################o##o####oo##oo##oo########",
    ".#######o##o#######################o##o#####o###o##########o##########################o######o###o###o########",
    ".######o##o##########################o####################o##o#######################o########################",
    ".########o##########################o####################o##o################################################.",
    ".#######o##o###############################################o################################################..",
    ".######o##o###############################################o##o#############################################...",
    "..#######o##o############################################o##o#############################################....",
    "..######o##o#######o###o###o###############################o##o######o###o###o###########################.....",
    "..########o##o#####oo##oo##oo#############################o##o##o####oo##oo##oo#######################........",
    "..#######o##o##o####o###o###o########...............########o##o######o###o###o########.......................",
    "...########o##o######################................#########o########################.......................",
    "...##########o######################.................#################################........................",
    "...################################..................################################.........................",
    "....##############################....................##############################..........................",
    ".....############################......................############################...........................",
    "......##########################........................##########################............................",
    ".......######################............................######################..............................."
  ] };

  const head = { x: 31, y: 4, rows: [
    "..................#........................................................#..................",
    ".............###########..............................................###########.............",
    "..........#################........................................#################..........",
    ".........###################......................................###################.........",
    "........######o#o#o#o#o######....................................#######o#o#o#o#######........",
    "......######oo#ooo#ooo#o#######................................######o#ooo#ooo#oo#######......",
    ".....#####o#o#o#o#o#o#o#o#######..............................######o#o#o#o#o#o#o########.....",
    ".....####ooooooooooooooo########..............#...............####ooooooooooooooo########.....",
    "....####o#o#o#o#o#o#o#o##########....###################.....#####o#o#o#o#o#o#o###########....",
    "...####ooo#ooo##################################################oo#ooo#####################...",
    "..######o#o#o###################################################o#o#o#######################..",
    "..####ooooo###################################o################ooooo########################..",
    "..####o#o#o##########################ooooooooooooooooooo##########o#########################..",
    ".####o#ooo#######################ooooooooooooooooooooooooooo#################################.",
    ".#####o#o#####################ooooooooooooooooooooooooooooooooo##############################.",
    ".###ooooo###################ooooooooooooooooooooooooooooooooooooo############################.",
    ".###o#o#o#################ooooooooooooooooooooooooooooooooooooooooo##########################.",
    ".####o#o################ooooooooooooooooooooooooooooooooooooooooooooo########################.",
    "######o###############ooooooooooooooooooooooooooooooooooooooooooooooooo#######################",
    ".####################ooooooooooooooooooooooooooooooooooooooooooooooooooo#####################.",
    ".###################ooooooooooooooooooooooooooooooooooooooooooooooooooooo####################.",
    ".##################ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###################.",
    ".################ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################.",
    ".###############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo################.",
    "..#############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############..",
    "..############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############..",
    "..############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############..",
    "...##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########...",
    "....########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########....",
    ".....#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooo########.....",
    ".....######oooooooooooooooooooooo######ooooooooooooooooooooooooooooo##########oooo#######.....",
    "......####ooooooooooooooooooooo##########oooooooooooooooooooooooooo#############ooo#####......",
    "......####ooooooooooooooooooo#############oooooooooooooooooooooooo################o####.......",
    ".....####oooooooooooooooooo################oooooooooooooooooooooo##################o####......",
    ".....####ooooooooooooooooo##################ooooooooooooooooooooo#######################......",
    "....#####oooooooooooooooo###################oooooooooooooooooooo#########################.....",
    "....####oooooooooooooooo#####################ooooooooooooooooooo#########################.....",
    "....####ooooooooooooooo######################oooooooooooooooooo##########################.....",
    "...#####ooooooooooooooo######################ooooooooooooooooooo##########################....",
    "...####ooooooooooooooo#######################ooooooooooooooooooo##########################....",
    "...####oooooooooooooo########################ooooooooooooooooooo##########################....",
    "...####oooooooooooooo########################ooooooooooooooooooo##########################....",
    "...####ooooooooooooo#########################ooooooooooooooooooo##########################....",
    "...####ooooooooooooo#########################oooooooooooooooooooo##########################...",
    "...####oooooooooooo#########################ooooooooooooooooooooo##########################...",
    "...####oooooooooooo#########################ooooooooooooooooooooo###########################..",
    "..####oooooooooooo##########################oooooooooooooooooooooo##########################..",
    "...####ooooooooooo#########################ooooooooooooooooooooooo##########################..",
    "...####ooooooooooo#########################oooooooooooooooooooooooo#########################..",
    "...####ooooooooooo########################ooooooooooooooooooooooooo#########################..",
    "...####oooooooooo#########################ooooooooooo#oooooooooooooo#########################.",
    "...####oooooooooo########################oooooooo#########ooooooooooo########################.",
    "...####oo#ooooooo#######################oooooooo###########ooooooooooo##############o########.",
    "...####oooooooooo######o###############oooooooo###oooo######ooooooooooo######o#o###o#o#######.",
    "...#####ooooooooo#####o#o#o###o#######ooooooooo#############oooooooooooo####o#o#o#o#o#######..",
    "....####oooooooooo#####o#ooo#ooo#####ooooooooo###############oooooooooooo####ooo#ooo########..",
    "....####ooo#oooooo######o#o#o#o#####ooooooooooo#############oooooooooooooo######o#o#########..",
    "....#####ooooooooo#########o#o#####oooooooooooo#############oooooooooooooooo###############...",
    ".....####oo#ooooooo##############ooooooooooooooo###########ooooooooooooooooooo############....",
    ".....####ooooooooooo###########oooooooooooooooooo#########ooooooooooooooooooooooo########.....",
    "......####ooo#oooooooo######oooooooooooooooooooooooo###oooooooooooooooooooooooo#ooo####.......",
    "......####oooooooooooooooooooooooooooooooooooooooooo###oooooooooo#ooooooooooooooooo####.......",
    "......#####oooo#oooooooooooooooooooooooooo#ooooooooo###oooooooo####oooooooooooo#oo#####.......",
    ".......#####ooooooooooooooooooooooooooooo####oooooo######oooo#####ooooooooooooooo#####........",
    "........####ooo#o#oooooooooooooooooooooooo#######################oooooooooo#o#ooo####.........",
    "........#####oooooooooooooooooooooooooooooo##########o##########oooooooooooooooo#####.........",
    ".........#####ooooo#oooooooooooooooooooooooo########oooo#####oooooooooooooo#ooo#####..........",
    "..........####ooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo####...........",
    "..........#####oo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#oooo#####...........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "............#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#oooo#####.............",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    "..............######o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#ooo######...............",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooo######................",
    "................######o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo######.................",
    ".................#######ooooooooooooooooooooooooooooooooooooooooooooo#######..................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######....................",
    "....................########ooooooooooooooooooooooooooooooooooooo########.....................",
    "......................########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########.......................",
    ".......................##########ooooooooooooooooooooooooooo##########........................",
    ".........................###########o#o#o#o#o#o#o#o#o#oo############..........................",
    "...........................###################o###################............................",
    "..............................#################################...............................",
    ".................................###########################..................................",
    ".....................................###################......................................",
    "..............................................#..............................................."
  ] };

  const eyes = { x: 58, y: 38, rows: [
    ".......o.....................................o.......",
    "....oooo#oo...............................oooo#oo....",
    "...ooo#####o.............................ooo#####o...",
    "..ooo#####o#o...........................ooo#####o#o..",
    ".ooo#####ooo#o.........................ooo#####ooo#o.",
    ".ooo####oooooo.........................ooo####oooooo.",
    ".ooo#####ooo#o.........................ooo#####ooo#o.",
    ".ooo######o##o.........................ooo######o##o.",
    "ooo###########o.......................ooo###########o",
    ".ooo#########o.........................ooo#########o.",
    ".ooo#########o.........................ooo#########o.",
    ".ooo#########o.........................ooo#########o.",
    ".ooo#########o.........................ooo#########o.",
    "..ooo#######o...........................ooo#######o..",
    "...ooo#####o.............................ooo#####o...",
    "....oooo#oo...............................oooo#oo....",
    ".......o.....................................o......."
  ] };

  const closed = { x: 58, y: 45, rows: [
    ".oo.........oo.........................oo.........oo.",
    "ooooo.....ooooo.......................ooooo.....ooooo",
    ".ooooooooooooo.........................ooooooooooooo.",
    "..ooooooooooo...........................ooooooooooo..",
    "....ooooooo...............................ooooooo...."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 22, 1, 1);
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
    const t=frame%64,x=R(4*sin(t*PI/32)),y=R(3*sin(t*PI/16));
    paint(panda);
    paint(head,x,y);
    paint([19,20,48,49].includes(t)?closed:eyes,x,y);
    return canvas;
  };
})();
return panda_plain_mono;
},
function(){
const monkey_mono = (() => {
  // サル　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -4, y: 38, rows: [
    ".......................#########.................................",
    "....................###############..............................",
    "..................###################............................",
    "................########o#o#o#o########..........................",
    "...............######o#o#o#o#o#o#o######.........................",
    "..............####o#o#o#o#o#o#o#o#o#o####........................",
    ".............####o#o#o#o#o#o#o#o#o#o#o####.......................",
    "............####o#o#o#o#o#o#o#o#o#o#o#o####......................",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "........####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o####..................",
    ".......####o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o####.................",
    "......####o#o#o#o#o#o#ooooo#o#o#o#ooo#o#o#o#o###.................",
    ".....####o#o#o#o#o#o#ooo#######o#o#ooo#o#o#o#o###................",
    "....####o#o#o#o#o#ooo#o#########o#o#o#o#o#o#o####................",
    "....###o#o#o#o#o#o#o#o#############o#ooo#o#o#o####...............",
    "...###o#o#o#o#o#o#o#################o#ooo#o#o#o###...............",
    "...####o#o#o#o#o#oo##################o#ooo#o#o####...............",
    "..####o#o#o#o#o#oo##################o#o#o#o#o#o####..............",
    "..###o#o#o#o#o#o#o##.####o#o#o#######o#ooo#o#o#o###..............",
    "..####o#o#o#o#o#o#######o#o#o#o#######o#o#o#o#o####..............",
    ".####o#o#o#o#o#oo######o#o#o#o#o#######o#o#o#o#o####.............",
    ".###o#o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#o#o#o###.............",
    ".####o#o#o#o#o#oo####o#o#o#o#o#o#######o#o#o#o#o####.............",
    "####o#o#o#o#o#oo######o#o#o#o#o#######o#o#o#o#o#o###.............",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#o#######o#o#o#o#o####.............",
    "####o#o#o#o#o##o####o#o#o#o#o#o#######o#o#o#o#o#o###.............",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#o#o#o###..............",
    "####o#o#o#o#o##o####o#o#o#o#o#######o#o#o#o#o#o####..............",
    "###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..............",
    "####o#o#o#o#o##o####o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    "###o#o#o#o#o#o##o####o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "####o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    "###o#o#o#o#o#o##o####o#o#o#o#o#o#o#o#o#o#o#o#o###................",
    "####o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o###.................",
    "###o#o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o###..................",
    "####o#o#o#o#o#o##o#.####o#o#o#o#o#o#o#o#o#o###...................",
    ".####o#o#o#o#o###o#..####o#o#o#o#o#o#o#o#####....................",
    ".###o#o#o#o#o#o##oo#..####o#o#o#o#o#o#######.....................",
    ".####o#o#o#o#o#o##o#...######o#o#o#########......................",
    "..####o#o#o#o#o#o#oo#...#################........................",
    "..###o#o#o#o#o#o###o#....#############...........................",
    "..####o#o#o#o#o#o##oo#......#######..............................",
    "...####o#o#o#o#o#o##oo#..........................................",
    "...###o#o#o#o#o#o#o##o#..........................................",
    "....###o#o#o#o#o#o#o##o#.........................................",
    "....####o#o#o#o#o#o#o##o#........................................",
    ".....####o#o#o#o#o#o#o##o##......................................",
    ".....###o#o#o#o#o#o#o#o##oo#.....................................",
    "......###o#o#o#o#o#o#o#o##oo##...................................",
    ".......###o#o#o#o#o#o#o#o##oo###.................................",
    "........###o#o#o#o#o#o#o#o#oooo####..............................",
    ".........###o#o#o#o#o#o#o#o#o#ooo#######.........................",
    "..........###o#o#o#o#o#o#o#o#o#oooo######################........",
    "..........####o#o#o#o#o#o#o#o#o#o#ooooo#####################.....",
    "...........####o#o#o#o#o#o#o#o#o#o#o#oooo####################....",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..........................#########o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "............................############o#o#o#o#o#o#o#o#o#####...",
    "...............................##############################....",
    "...................................#########################.....",
    "........................................#################........"
  ] };

  const body = { x: 30, y: 52, rows: [
    "........................#.......................................#.......................",
    ".....................#######.................................#######....................",
    "...................###########.............................###########..................",
    "..................######o######...........................######o######.................",
    ".................####o###o######...........#.............####o###o######................",
    "................####o#o#o#o#o###...#################....####o#o#o#o#o###................",
    "................###o###o###o###########################.###o###o###o#####...............",
    "...............###o#o#o#o#o#o#############################o#o#o#o#o#o####...............",
    "...............######o###o###o#######o#o#o#o#o#o#o###########o###o###o###...............",
    "...............###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o###..............",
    "..............#####o###o###o#####o#o#o#o#o#o#o#o######o####o###o###o######..............",
    "..............####o#o#o#o#o#o###o#o#o#o#o#o#o#o###ooooo###o#o#o#o#o#o####...............",
    "..............###o###o###o###o###o#o#o#o#o#o#o##oo#ooo###o###o###o###o###...............",
    ".............###o#o#o#o#o#o#o###o#o#o#o#o#o#o#oooooooo##o#o#o#o#o#o#o####...............",
    ".............######o###o###o###o#o#o#o#o#o#o#ooo#ooo#o#####o###o###o####................",
    ".............###o#o#o#o#o#o#o###o#o#o#o#o#o#oooooooooo##o#o#o#o#o#o#o###................",
    ".............####o###o###o#####o#o#o#o#o#o#ooo#ooo#ooo###o###o###o######................",
    ".............###o#o#o#o#o#o#o###o#o#o#o#o#oooooooooooo##o#o#o#o#o#o#o####...............",
    ".............######o###o###o###o#o#o#o#o##oo#ooo#ooo#oo####o###o###o#####...............",
    ".............###o#o#o#o#o#o#o###o#o#o#o##oooooooooooooo###o#o#o#o#o#o#o###..............",
    ".............####o###o###o###o###o#o#o##oo#ooo#ooo#ooo###o###o###o###o#######...........",
    "..............####o#o#o#o#o#o###o#o#o#o#oooooooooooooooo##o#o#o#o#o#o#########..........",
    "..............#####o###o###o#####o#o#o###ooo#ooo#ooo#ooo###o###o###o#####o#####.........",
    "..............####o#o#o#o#o#o#o###o#o##ooooooooooooooooo##o#o#o#o#o####ooooo####........",
    ".............########o###o###o#####o#o#ooo#ooo#ooo#ooo#oo####o###o#####o#o#o#####.......",
    ".............#####o#o#o#o#o#o##########oooooooooooooooooo###o#o#o#o##ooooooooo###.......",
    "............#######o###o###o#####o####oo#ooo#ooo#ooo#ooo#o#####o#####o#o#o#o#o####......",
    "............####o###o#o#o#o####ooooo###ooooooooooooooooooo##o#o#o###ooooooooooo###......",
    "............###o#####o###o#####o#o#o####oo#ooo#ooo#ooo#ooo###o###o###o#o#o#o#o####......",
    "............####o###o#o#o#o##ooooooooo##oooooooooooooooo######o#o###ooooooooooo###......",
    "............###o#o#####o#####o#o#o#o#o###ooo#ooo#ooo#o#####o###o#####o#o#o#o#o####......",
    "............####o#o###o#o###ooooooooooo##ooooooooooo####o#ooo###o##ooooooooooooo###.....",
    "............###o#o###o###o###o#o#o#o#o###o#ooo#ooo#####o#o#o#####o###o#o#o###o####......",
    "...........###########o#o###ooooooooooo##ooooooooo####o#o#o#o#######oooooooo######......",
    ".........##########o###o#####o#o#o#o#o###ooo#ooo#####o#o#o#o#o#######o#o#o#o#o####......",
    ".......#######ooo#ooo###o##ooooooooooooo##ooooooo##oo#ooo#ooo#oo####ooooooooooo###......",
    "......#####o#o#o#o#o#####o###o#o#o###o###o#ooo#o###o#o#o#o#o#o#o#####o#o#o#o#o####......",
    ".....#####o#o#o#o#o#o#######oooooooo#####ooooooo##o#o#o#o#o#o#o#o#o##ooooooooo####......",
    "....#####o#o#o#o#o#o#o#######o#o#o#o#o###ooo#oo##o#o#o#o#o#o#o#o#o#####o#o#o#######.....",
    "...####oo#ooo#ooo#ooo#oo####ooooooooooo##oooooo###ooo#ooo#ooo#ooo#oo###ooooo###o###.....",
    "...####o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#####o#####o###.....",
    "..####o#o#o#o#o#o#o#o#o#o#o##ooooooooo##ooooooo###o#o#o#o#o#o#o#o#o#o#########o####.....",
    "..###o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####ooo#o###o#o#o#o#o#o#o#o#############o#o####....",
    ".###o#ooo#ooo#ooo#ooo#ooo#oo###ooooo###oooooooo###ooo#ooo#ooo#########o############.....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o######oo#ooo###o#o#o#o#o#o#####o#o#o#o###o#######.....",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#########o#ooooooo###o#o#o#o#####ooooooooooo#ooo#o#####....",
    ".####o#o#o#o#o#o#o#o#o#o###o#o#o#####o###ooo#oo##o#o#o#o#####ooo#ooo#ooo###o###o#####...",
    "###oo#ooo#ooo#ooo#o#############o#oo##o##ooooooo##ooo#oo###ooooooooooooooo#ooo#ooo####..",
    ".####o#o#o#o#o#o#########o###########o#o###ooo#o###o#o#o###o#ooooooooooooooooooo#o####..",
    ".###o#o#o#o#o#o####oooooooo##oo#######o#o#ooooooo###o#o##ooooooooooooooooooooooooooo###.",
    ".####o#o#o#o#####ooo#ooo#ooo#ooo#o#####o#o#o#ooo#####o###ooooooooooooooooooooooooooo###.",
    ".###o#ooo#oo###ooooooooooooo##oo##oo####o#o#oooooo####o##ooooooooooooooooooooooooooo###.",
    "..###o#o#o#####o#o#oooooooooo#oo###o#####o#o#o#ooo#######o#ooooooooooooooooooooooo#o####",
    "..####o#o#o##ooooooooooooooooooooooooo##o#o#o#oooooo#####ooooooooooooooooooooooooooo###.",
    "...####o#o###ooooooooooooooooooooooo#oo##o#o#o###ooo#o###ooo#ooooooooooooooooooo#ooo###.",
    "...####oo###ooooooooooooooooooooooooooo###o#o#o###ooooo##ooooooooooooooooooooooooooo###.",
    "....#####o###ooooooooooooooooooooooooo###o#o#o#o###########o#o#o#o#o#ooo#o#o#o#o#o####..",
    ".....######ooooooooooooooooooooooooooooo##o#o#o#o#o#o######ooooooooooooooooooooooo####..",
    "......#######ooooooooooooooooooooooo#oo##o#o#o#o#o###########ooo#ooo#ooo#ooo#ooo#####...",
    ".......#####ooooooooooooooooooooooooooo#######################ooooooooooooooooo#####....",
    ".........####o#o#o#ooooooooooooo#o#o#o#################...#######o#o#o#o#o#o#######.....",
    "..........###ooooooooooooooooooooooooo##############........##########o##########.......",
    "..........####oo#ooo#ooo#ooo#ooo#ooo#####..#.................###################........",
    "...........####ooooooooooooooooooooo####........................#############...........",
    "............#####o#o#o#o#o#o#o#o#o#####...............................#.................",
    ".............######ooooooooooooo######..................................................",
    "...............##########o##########....................................................",
    "................###################.....................................................",
    "...................#############........................................................",
    ".........................#.............................................................."
  ] };

  const monkey = { x: 23, y: -2, rows: [
    "..................................##.........................##....................................",
    ".................................#####......................####...................................",
    "................................########...................######..................................",
    "...............................###########...............#########.................................",
    "...............................#############...........###########.................................",
    "................................###o#o########........#####o#o####.................................",
    "................................####o##########......#######o#####.................................",
    "................................#####o#o#o########.######o#o#o####.................................",
    ".................................###o#o#o#o#############o#o#o#####.................................",
    ".................................####o#o#o#o#o#######o#o#o#o#o####.................................",
    ".................................#######o###o#######o###o###o#####.................................",
    "..................................###o#o#o#o#o#o#o#o#o#o#o#o#o#####................................",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o###########...........................",
    "................................#######o#o#o#o#o#o#o#o#o#o#o#o############.........................",
    "...............................#########o###o###o###o###o###o###############.......................",
    ".............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....................",
    "............................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    "...........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    "..........................######o###o###o###o###o###o#o#o###o###o###o###o###o####..................",
    "........................#####o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o####.................",
    ".......................#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "......................#####o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    ".....................#######o###o###o###o###o#o#o#o#o###o###o###o###o###o###o###o####..............",
    "....................#####o#o#o#o#o#o#o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "....................####o#o#o#o#o#o#o#o#ooo#########o#o#o#o#o#o#o#o#o#########o#o#o####............",
    "...................####o#o#o#o#o#o#o#oooo###oooooo#####o#o#o#o#o#o######ooo####o#o#o###............",
    "..................######o###o###o###o#o###o#o#o#o#o#o###o###o###o###o#o#o#o#o###o###o###...........",
    "..............#######o#o#o#o#o#o#o#ooo##ooooooooooooooo##o#o#o#o##ooooooooooooo##o#o#####..........",
    "...........###########o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#o##oo#ooo#ooo#ooo###o#o####..........",
    "..........###########o#o#o#o#o#o#oooo#ooooooooooooooooooo##o#o##ooooooooooooooooo##o#o####.........",
    "........######o#o###o###o###o###o#o###o#o#o#ooooooooo#o#o###o###o#o#o#o#ooo#o#o#o###o######........",
    ".......######o#o###o#o#o#o#o#o#o#o###oooooooooooooooooooooo###oooooooooooooooooooo###o######.......",
    "......####o#o#o#####o#o#o#o#o#o#o#o##oo#ooooooooooooooooooo##oo#ooo#ooooooooooo#ooo###o######......",
    ".....####ooo#ooo###o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooo##o#o######.....",
    "....####o#o#o#o#####o###o###o###o###o#o#ooooooooooooooooo#o#o#o#o#ooooooooooooooo#o#######o####....",
    "....###o#o#o#######o#o#o#o#o#o#o#o##oooooooooooo#oooooooooooooooooooooooo#oooooooooo#o#o###o###....",
    "...###o#o#o#######o#o#o#o#o#o#o#o###oooooooooo#####oooooooo#ooo#ooooooo#####ooooooo###o#####o###...",
    "..####oo#oo##oo####o#o#o#o#o#o#o#o#oooooooooo#######oooooooooooooooooo#######ooooooo###o###o#####..",
    "..####o#o###o#######o###o###o###o###o#oooooo#########oooooo#o#o#ooooo#########ooooo#########o####..",
    "..###o#o###oo######o#o#o#o#o#o#o#o#ooooooooo####ooo##oooooooooooooooo####ooo##oooooo###o###o#o###..",
    ".###o#o#o#########o#o#o#o#o#o#o#o###oooooooo####ooo##oooooo#ooo#ooooo####ooo##ooooo###o#o###o#o###.",
    ".####ooo##o########o#o#o#o#o#o#o#o#ooooooooo####ooo##oooooooooooooooo####ooo##oooooo#o#o###o#oo###.",
    ".###o#o###o###o#####o###o###o###o###ooooooo###########ooooooo#o#oooo###########oooo#####o###o#o###.",
    ".####o#o######o####o#o#o#o#o#o#o#o#ooooooooo#########oooooooooooooooo#########oooooo#o#o###o#o####.",
    ".###o#o#######o###o#o#o#o#o#o#o#o###oooooooo#########oooooo#ooo#ooooo#########ooooo###o#o###o#o###.",
    "###o#oo##o###oo####o#o#o#o#o#o#o#o##oooooooo#########oooooooooooooooo#########ooooo##o#o#####ooo###",
    ".###o#o#######o#####o###o###o###o###o#oooooo#########oooooo#o#o#ooooo#########ooooo#########o#o###.",
    ".####o#o##o###oo###o#o#o#o#o#o#o#o##ooooooooo#ooo###oooooooooooooooooo#ooo###oooooo##o#o###o#o####.",
    ".###o#o###o###o###o#o#o#o#o#o#o#o###oooooooooo#####oooooooooooooooooooo#####oooooo##o#o#####o#o###.",
    ".####ooo##oo#ooo###o#o#o#o#o#o#o###ooooooooooooo#oooooooooooooooooooooooo#ooooooooo##o#o###o#oo###.",
    ".###o#o#o###o#o#####o###o###o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#######o#o#o###.",
    "..###o#o###ooooo###o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#o###..",
    "..####o#o###o#o#####o#o#o#o#o#o#ooo#ooo#ooooooooooooooooo#oooooo#oooooooooooooo#o#o#o#####o#o####..",
    "..####oo#oo##oooo##o#o#o#o#o#o##oooooooooooooooooooooooo###oooo###ooooooooooooooooooo####ooo#####..",
    "...###o#o#o#####o###o###o###o###o#o#o#o#o#o#oooooooooooo###oooo###ooooooooooo#o#o#o#o###o#o#o###...",
    "....###o#o#o#########o#o#o#o##oooo#ooo#ooo#ooooooooooooo###oooo###oooooooooooo#ooo#ooo###o#o###....",
    "....####o#o#o#o#######o#o#o###o#o#o#o#o#o#o#ooooooooooooo#oooooo#oooooooooooo#o#o#o#o###o#o####....",
    ".....####ooo#ooo#o###o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####.....",
    "......####o#o#o#o#o#####o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####......",
    ".......######o#o#o#o###o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "........######o#o#o#####o#o##oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo####........",
    "..........#########o#####o###ooooooooooooooooooooo#oooooooooooooooooooo#ooooooooooooooo##..........",
    "...........###################o#o#o#ooooooooooooo####oooooooooooooooo####oooooooooo#o#o##..........",
    "..............###############ooooooooooooooooooooo####oooooooooooooo####oooooooooooooo###..........",
    "...................#...######oo#ooo#ooooooooooooooo#####oooooooooo#####oooooooooooo#oo###..........",
    "........................#####ooooooooooooooooooooooo##################ooooooooooooooo###...........",
    ".........................#####o#o#o#o#ooooooooooooooo###############ooooooooooooo#o#o###...........",
    "..........................####ooooooooooooooooooooooooo###########oooooooooooooooooo###............",
    "...........................#####ooo#ooo#oooooooooooooooooooo#oooooooooooooooooo#ooo###.............",
    ".............................###oooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "..............................####o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o###...............",
    "...............................####oooooooooooooooooooooooooooooooooooooooooooo####................",
    "................................#####oo#ooo#ooo#ooooooooooooooooooooooo#ooo#o#####.................",
    "..................................#####oooooooooooooooooooooooooooooooooooo#####...................",
    "...................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....................",
    ".....................................#########ooooooooooooooooooooooo#######.......................",
    "........................................################ooo#o#############.........................",
    "............................................###########################............................",
    ".................................................#################................................."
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
    const t=frame%72,tip=pulse(t,12,25,33,46);
    paint(tail,0,0,(x,y,c)=>dot(x+R((y-99)*.09*sin(t*PI/36+(y-tail.y)*.047)),y,c));
    paint(body);
    rotate(monkey,75,62,.22*tip);
    return canvas;
  };
})();
return monkey_mono;
}
]);
