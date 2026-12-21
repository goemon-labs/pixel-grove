window.pixelBatch("1421-mono",[
function(){
const stethoscope_mono = (() => {
  // 聴診器　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ears = { x: -6, y: -1, rows: [
    ".....................#######.....................#######.....................",
    "...................###########.................###########...................",
    "..................#############...............#############..................",
    "................######oo#ooo####.............####ooo#oo######................",
    ".............######oo#oooooooo###...........###oooooooo#oo######.............",
    "...........########o###o#ooooo###...........###ooooo#o###o########...........",
    ".........#########ooo#ooooooooo###.........###ooooooooo#ooo#########.........",
    "........##########oo##oo#oooooo###.........###oooooo#oo##oo##########........",
    ".......#######oo##ooo#ooooooooo###.........###ooooooooo#ooo##oo#######.......",
    "......#######ooo###o###o#ooooo####.........####ooooo#o###o###ooo#######......",
    ".....#####o#oooo##ooo#ooooooooo###.........###ooooooooo#ooo##oooooo#####.....",
    "....#####o#ooooo##oo##oo#oooooo###.........###oooooo#oo##oo##ooooo#o#####....",
    "....####o#oooooo##ooo#ooooooooo###.........###ooooooooo#ooo###ooooooo####....",
    "...######ooooo#o###o###o#o#o#o####.........####o#o#o#o###o###o#ooooo######...",
    "...#####ooooooo#o##oo#oooooooo###...........###oooooooo#oo##ooo#ooo#oo####...",
    "..#####o#ooooo#####o##oo#ooo#o###...........###o#ooo#oo##o#####ooooo#o#####..",
    "..####ooooooo########ooooooo####.............####ooooooo#######oooooo#o####..",
    "..#####o#ooo###################...............###################ooo#o#####..",
    ".####oo#oooo######.###########.................###########.######oooooo#####.",
    ".####o#ooooo####.....#######.....................#######.....####ooooo#o####.",
    ".#####oooooo####.............................................#####ooo#oo####.",
    "#####o#ooooo####.............................................####ooooo#o#####",
    "####ooo#ooo####...............................................####ooooo#o####",
    "#####o#oooo####...............................................####oooo#o#####",
    "####o#ooooo####...............................................####ooo#ooo####",
    "#####o#oooo####...............................................####oooo#o#####",
    "####ooo#oooo###...............................................###oooooo#o####",
    "#####o#o#ooo###...............................................###ooo#o#o#####",
    "####o#oooooo####.............................................####oooo#ooo####",
    ".####o#o#ooo####.............................................####ooo#o#o####.",
    ".####oo#oooo####.............................................####oooooo#####.",
    ".####o#o#ooo####.............................................####ooo#o#o####.",
    ".#####ooo#ooo###.............................................###ooooo#oo####.",
    ".####o#o#oooo####...........................................####oooo#o#o####.",
    "..####o#ooooo####...........................................####ooo#ooo####..",
    "..#####o#ooooo###...........................................###ooooo#o#####..",
    "..####ooo#oooo###...........................................###oooooo#o####..",
    "...####o#o#ooo####.........................................####ooo#o#o####...",
    "...#####ooooooo###.........................................###ooooo#oo####...",
    "...####o#o#oooo####.......................................####oooo#o#o####...",
    "....####o#oooooo###.......................................###oooo#ooo####....",
    "....#####o#o#ooo####.....................................####ooo#o#o#####....",
    "....#####oo#oooo####.....................................####oooooo######....",
    ".....####o#o#oooo####...................................####oooo#o#o####.....",
    ".....#####ooo#oooo####.................................####oooooo#o#####.....",
    "......#####o#o#ooo####.................................####ooo#o#o#####......",
    "......######ooo#oo####.................................#####ooo#oo#####......",
    ".......####o#o#o#o#####...............................#####o#o#o#o####.......",
    ".......#####o#ooo#o####...............................####ooo#ooo#####.......",
    "........#####o#o#o####.................................####o#o#o#####........",
    "........#####oo#oo####.................................#####ooo######........",
    ".........######o######.................................######o######.........",
    "..........###########...................................###########..........",
    "...........#########.....................................#########...........",
    "............#######.......................................#######............",
    "...............#.............................................#..............."
  ] };

  const yoke = { x: -3, y: 33, rows: [
    ".........#...................................................#.........",
    "......#######.............................................#######......",
    "....###########.........................................###########....",
    "...#############.......................................#############...",
    "..#####o#o#o#####.....................................#####o#o#o#####..",
    "..###############.....................................###############..",
    ".#################...................................#################.",
    ".#####o###o#######...................................#####o###o#######.",
    ".####o#o#o#o#o####...................................####o#o#o#o#o####.",
    "####o#o#o#o#o#o####.................................####o#o#o#o#o#o####",
    "#####o#o#o#o#o#####.................................#####o#o#o#o#o#####",
    "######o###o########.................................######o###o########",
    ".###################...............................###################.",
    ".###############o###...............................###################.",
    ".####o#o#ooo#o#o####...............................####ooooo#o#o#o####.",
    ".#####o##oooo#o######.............................####o#ooo###o###o###.",
    "..###o#o#ooooo#o#o###.............................###o#ooo#o#o#o#o###..",
    "..######o#oooo##o####.............................#####ooo##o###o####..",
    "..###o#o#o#ooo#o#o####...........................####o#ooo#o#o#o#o###..",
    "...###o###ooooo###o###...........................#####ooo#o###o#####...",
    "...####o#o#ooooo#o#o###.........................###o#ooooo#o#o#o####...",
    "...#####o###ooooo######.........................####ooooo###o###o###...",
    "....###o#o#o#ooo#o#o####.......................####o#ooo#o#o#o#o###....",
    "....######o###ooo#o#####.......................###o#ooo###o###o####....",
    ".....####o#o#ooooo#o#o###.....................###o#ooooo#o#o#o####.....",
    ".....###o###o##ooo##o#####...................######ooo##o###o#####.....",
    ".....####o#o#o#ooooo#o#####.................#####ooooo#o#o#o#o####.....",
    "......####o###o#oooo##o####........#........#####oooo#o###o######......",
    "......###o#o#o#o#ooooo#o####....#######....####o#ooo#o#o#o#o#o###......",
    ".......#####o###o#oooo##o#####.#########.#######ooo#o###o###o###.......",
    ".......####o#o#o#o#ooooo#o#########o#########o#ooo#o#o#o#o#o####.......",
    "........######o###o#ooooo#o##################oooo#o###o###o####........",
    "........#####o#o#o#o#ooooo#o###############ooooo#o#o#o#o#o#####........",
    ".........###o###o###o#ooooooo###########o#ooooo#o###o###o#####.........",
    "..........###o#o#o#o#o#ooooooooo#o#o#o#ooooooo#o#o#o#o#o#o###..........",
    "..........####o###o###o###oooooooooooooooooo##o###o###o######..........",
    "...........####o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o####...........",
    "............####o###o###o###o##oooooooooo###o###o###o######............",
    ".............####o#o#o#o#o#o###############o#o#o#o#o#o####.............",
    "..............####o###o#######################o###o######..............",
    "...............####o#o#o#o##oooooooooooo#o###o#o#o#o####...............",
    "................####o###o###ooo#o#o#o#o#o#######o######................",
    ".................####o#o###ooooooooooooo#o#o###o#o####.................",
    "..................####o#####ooo#o#o#o#o#o#####o######..................",
    "...................########ooooooooooooo#o##########...................",
    "....................########ooo#o#o#o#o#o##########....................",
    "......................######oooooooooooo#o#######......................",
    "........................#######################........................",
    "..........................###################..........................",
    "...........................#################...........................",
    "...........................####o#o#o#o#o####...........................",
    "...........................#################...........................",
    "............................###o#o#o#o#o###............................",
    "............................###############............................",
    "............................###o#o#o#o#o###............................",
    ".............................#############.............................",
    "..............................#####o#####..............................",
    "...............................#########...............................",
    "................................#######................................",
    "...................................#..................................."
  ] };

  const chestpiece = { x: 72, y: 17, rows: [
    ".........................#.........................",
    "...................#############...................",
    "................###################................",
    "..............####ooooooooo##########..............",
    "............####ooooooooooooo#oo#######............",
    "...........###oooooooooooooo#o#o#o######...........",
    ".........###ooooooooooooo#ooooooo#o#o#####.........",
    "........###ooooooooo###########o###o#######........",
    ".......####oooooo#####oooooooo####o#o#o#####.......",
    "......####oooo#o###ooooooooooooo###o#o#######......",
    ".....####ooooo###ooooooooooooooooo####o#o#####.....",
    ".....####oooo###oooooo#######oooooo###########.....",
    "....###ooooo##ooooo#o#o#o#o#o#o#oooo######o####....",
    "...####o#oo##ooooo###############oooo###########...",
    "...###ooooo#ooooo#o####ooooo####o#ooo###o#o#o###...",
    "..#####o#o##ooo######ooo#ooo#o###################..",
    "..###oooo##oooo#o##oooooooooo#o###o#o#o###o######..",
    "..###o#o###ooo####oooooooooo#o#######o###########..",
    ".###ooooo#ooo#o##oooooooooooooooo###o#o###o#o#o###.",
    ".####o#o##ooo####ooooooooooo#o#o##################.",
    ".###oooo##ooo###ooooooooooooo#ooo#o###o#o#####o###.",
    ".####o#o###o#o##oooooooooooooo#o#o###o############.",
    ".###oooo##o#o##oooooooooooooooooo#oo##o#o###o#o###.",
    ".####o#o#######o#ooooooo#ooo#o#o###o##############.",
    "####ooo###o#o##oooooooooooooo#o#o#oo##o#o#####oo###",
    ".####o#o#####o#ooooooooooooo#o###o#o#o############.",
    ".###oooo##o#o##oooooooooooooooo#o#oo##o#o###o#o###.",
    ".####o#o#########o#o#ooo#o#o#o#o##################.",
    "####oooo##o#o###o#ooo#ooo#ooo#o#ooo###o#o#####o####",
    ".####o#o#####o###o#o#o#o#o###o###o###o############.",
    ".###ooooo###o#o###ooooooo#o#o#o#oo##o#o###o#o#o###.",
    ".####o#o###########o###o###o###o##################.",
    ".####oooo###o#o#o###o#o#o#o#oooo##o#o#o###o#######.",
    ".######o#o###o###o###o###o#o#o###o###o############.",
    ".#####ooooo###o#o#o####ooooo####o#o#o###o#o#o#####.",
    "..#####o#oo######################################..",
    "..#####ooooo####o#o#o#o#o#o#o#o#o#o#######o######..",
    "..#######oooo####o###o###o###o###o###############..",
    "...######ooooo####o#o#o#o#o#o#o#o#####ooo#######...",
    "...#######oooo#o###################o##oo########...",
    "....#######oooooo#################o#ooo########....",
    "....#########o#ooooo###########o#o#ooo#########....",
    ".....#####o###o#ooooooooo#ooooooooooo###o#####.....",
    "......###########ooooo#o#o#o#ooooo###########......",
    ".......###o#o######ooooooooooooo######o#o###.......",
    "........#################o#################........",
    ".........#####o#o#o#############o#o#o#####.........",
    "..........###############################..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#####...........",
    "............###########################............",
    "..............#######################..............",
    "...............####################................",
    "...............###ooo#ooo#ooo#o####................",
    "................###ooooo#o#o#o####.................",
    "................##################.................",
    ".................################..................",
    "...................############...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 20, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,tap=pulse(t,3,8,8,13)+.72*pulse(t,13,18,18,24);
    const dx=R(2.5*sin(t*PI/24)),dy=R(7*tap);
    for(const [width,col,offset] of [[7,'#',0],[4,'o',0],[3,'#',1],[1,'o',-2]]){
      let x=32+offset,y=81;
      for(let j=1;j<=36;j++){
        const u=j/36,a=PI*u;
        const nx=32+offset+R((65+dx)*(.5-.5*cos(a)));
        const ny=81+R((dy-13)*u+sin(a)*(38+2*tap));
        stroke(x,y,nx,ny,width,col);
        x=nx;y=ny;
      }
    }
    paint(ears);
    paint(yoke);
    paint(chestpiece,dx,dy);
    return canvas;
  };
})();
return stethoscope_mono;
},
function(){
const ivbag_mono = (() => {
  // 点滴バッグ　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bag = { x: 15, y: -4, rows: [
    "......................................################......................................",
    "..................................########################..................................",
    "................................############################................................",
    "..............................################################..............................",
    "............................##############o#o#o#o#o#############............................",
    "...........................#########oooooooooooooooooooo#########...........................",
    "..........................#######oo#ooo#ooo#ooo#ooo#ooo#ooo#######..........................",
    ".........................######oooooooooooooooooooooooooooooo######.........................",
    "...................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....................",
    "........####################oooooooooooooooooooooooooooooooooooo###################.........",
    "......######################ooo#ooo#####################ooo#ooo######################.......",
    ".....######################oooooo#########################ooooooo######################.....",
    "....######################o#o#o#############################o#o#o#######################....",
    "...########ooooooooooooooooooooo###.....................###oooooooooooooooooooo##########...",
    "..######ooo#ooo#ooo#ooo#ooo#ooo####.....................####ooo#ooo#ooo#ooo#ooo#ooo#######..",
    "..#####oooooooooooooooooooooooo####.....................####ooooooooooooooooooooooooo#####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o####.....................####o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####oooooooooooooooooooooooooo###########################oooooooooooooooooooooooooooo####.",
    ".#####o#ooooooooooooooooooo#ooo#o#########################o#ooooooooooooooooooooooo#ooo#####",
    ".####oooooooooooooooooooooooooooooo#####################ooooooooooooooooooooooooooooooo#####",
    ".#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".#####o#o#o#o#o###############################################################o#o#o#o#o#####",
    ".####oooooooo##################################################################oooooooo#####",
    ".####oo#ooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#####",
    ".####oooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo#####",
    ".#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#####",
    ".####ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#####",
    ".####oo#oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#####",
    ".####ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#####",
    ".#####o#o###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#####",
    "#####ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#####",
    "#####oo#oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#####",
    "#####ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#####",
    "######o#o###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#####",
    "#####ooooo##ooooo#ooooo######oooooooooooooooooooooooooooooooooooooooo######o##oo##ooooo#####",
    "#####oo#oo##oo####ooooo############oooooooooooooooooooooooooooooo##########o######o#ooo#####",
    "#####ooooo##o###oooooooooooooooo########oooooooooooooooooooooo#####o#ooo#o#o#o#o##ooooo#####",
    "######o#o#####o#o#ooooo#ooooooo#o#o#o#########ooo#ooo#ooo#######o#o#o#o#o##oo#####o#o#o#####",
    "#####ooooo###ooooooooooooooooooooooooooooo###################o#o#o#o#o#o#ooooo#o##ooooo#####",
    "#####oo#oo####ooo#ooooo#ooo#o#o#o#o#o#ooooooo#o#o#o###o#o#o#o#o#o#o#oooooooo##o###o#ooo#####",
    "#####ooooo###ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooo#o#o#o#o##ooooo#####",
    "######o#o#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o##oo#####o#o#o#####",
    "#####ooooo###ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo#####",
    "####ooo#oo####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o###o#ooo#####",
    "#####ooooo###ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##ooooo#####",
    "######o#o#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#####o#o#o####.",
    "#####ooooo###ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####.",
    "#####oo#oo####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o###o#ooo####.",
    "#####ooooo###ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##ooooo####.",
    "######o#o#####o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#####o#o#o####.",
    "#####ooooo###ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####.",
    "#####oo#oo####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o###o#ooo####.",
    "#####ooooo###ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##ooooo####.",
    "######o#o#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o####.",
    "#####ooooo###ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####.",
    "#####oo#oo####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo####.",
    ".####ooooo###ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##ooooo####.",
    ".#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o####.",
    ".####ooooo###ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####.",
    ".####oo#oo####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo####.",
    ".####ooooo###ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##ooooo####.",
    ".#####o#o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o####.",
    ".####ooooo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####.",
    ".####oo#oo####o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooo####.",
    ".####ooooo##o##o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo####.",
    ".#####o#o#o#####o###o###o###########o###o###o###o###o###o###o###o###o###o###o#####o#o#o####.",
    ".####oooooo##oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo####.",
    ".####oo#ooo####oo###############################################################ooo#ooo####.",
    ".####oooooooo##################################################################ooooooo#####.",
    ".#####o#o#o#o#o###############################################################o#o#o#o######.",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    "..####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...######################################################################################...",
    "....####################################################################################....",
    ".....##################################################################################.....",
    ".......##############################################################################.......",
    ".........#################################o###ooooooooooooooooooo##################.........",
    "...............####ooooooooooooooo#o#######o##ooooooooooooooooooo##o####....................",
    "...............###############################ooooooooooooooooooo#######....................",
    "...............####o#o#o#o#o#o#o#o#o#######o##ooooooooooooooooooo##o####....................",
    "...............###o###o###o###o###o#######o###ooooooooooooooooooo#######....................",
    "...............####o#o#o#o#o#o#o#o#o#######o##ooooooooooooooooooo##o####....................",
    "...............###############################ooooooooooooooooooo#######....................",
    "................######################.####o##ooooooooooooooooooo##o####....................",
    ".................####################..###o###ooooooooooooooooooo#######....................",
    "....................##############.....####o##ooooooooooooooooooo##o####....................",
    ".......................................#######ooooooooooooooooooo#######....................",
    ".......................................####o##ooooooooooooooooooo##o####....................",
    ".......................................###o###ooooooooooooooooooo#######....................",
    ".......................................####o##ooooooooooooooooooo##o####....................",
    ".......................................#######ooooooooooooooooooo#######....................",
    ".......................................####o##ooooooooooooooooooo##o####....................",
    ".......................................###o###ooooooooooooooooooo#######....................",
    ".......................................####o#######################o####....................",
    ".......................................#######ooooooooooooo#o#o#o#######....................",
    ".......................................####o###o#o#o#o#o#o#o#o#o###o####....................",
    ".......................................###o###o#o#o#o#o#o#o#o#o#o#######....................",
    ".......................................####oo#oo#ooo#ooo#ooo#ooo###o####....................",
    ".......................................#####oo##########################....................",
    "........................................###ooooooooooooooooooo#oo##o###.....................",
    "........................................####ooooo#ooooo#ooo#o#o#o######.....................",
    ".........................................####o#o#o#o#o#o#o#o#o#o#o####......................",
    "..........................................###########################.......................",
    "...........................................#########################........................",
    ".............................................#######o#o#o#o#######..........................",
    "..................................................###oooooooo######.........................",
    "..................................................####ooo#o#o########.......................",
    "..................................................#####ooo#ooo#o########....................",
    "...................................................###o#o#o#o#o#o#########..................",
    "...................................................####oooooooooooooo######.................",
    "....................................................####o#ooo#o#o#o#o#o#####................",
    ".....................................................####o#ooooooo#ooo#oo####...............",
    "......................................................######o#o#ooo#o#o#o#####..............",
    ".......................................................######oooooooooooooo####.............",
    "........................................................########o#o#ooo#o#o####.............",
    "..........................................................#########ooooooo#o####............",
    "............................................................########o#ooo#o#o###............",
    "...............................................................#######ooooooo###............",
    ".................................................................#####o#o#o#o####...........",
    "...................................................................####ooo#ooo###...........",
    "....................................................................####ooo#o####...........",
    "....................................................................###ooooooo###...........",
    ".....................................................................###o#o#o###............",
    ".....................................................................###oo#oo###............",
    ".....................................................................#####o#####............",
    "......................................................................#########.............",
    ".......................................................................#######..............",
    "..........................................................................#................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 22, 1, 1);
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40,cycle=t%20;
    paint(bag);
    const r=cycle<3?0:cycle<7?2:4;
    if(cycle<14){
      const y=79+R(max(0,cycle-8)**2*.49);
      if(cycle>=3&&cycle<10) stroke(70,76,70,y,1);
      disk(70,y,r);
      if(r>0) disk(70,y-1,r-1,'o');
      if(r>2) disk(71,y,1);
    }
    if(cycle>=14&&cycle<18){
      stroke(63,95,77,95,1,'o');
      stroke(66,94,74,94);
    }
    return canvas;
  };
})();
return ivbag_mono;
},
function(){
const eyedrops_mono = (() => {
  // 目薬　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bottle = { x: 12, y: 31, rows: [
    "...................................###########################...................................",
    ".................................###############################.................................",
    "................................#################################................................",
    "...............................###################################...............................",
    "..............................#####oooooooooooooooooooo#ooo#o######..............................",
    "..............................#####ooooo#ooo#o#o#o#o#o#o#o#########..............................",
    ".............................####oooooooo#oooooo####################.............................",
    ".............................####o#ooo####################oooooo####.............................",
    ".............................####################oooooooooo#o#o#####.............................",
    ".............................#########oooooooooooo#o#o#o#o##########.............................",
    ".............................####oooooooo#ooooooooooooo#o#o###o#####.............................",
    ".............................####o#ooooo#ooooo#ooo#ooo#o#o##########.............................",
    ".............................####ooooooooooooooo####################.............................",
    ".............................####o#ooo####################oooooo####.............................",
    ".............................####################oooooooooo###o#####.............................",
    ".............................#########oooooooooooo#ooo#o#o##########.............................",
    "...........................######oooooooooooooooooooooo#ooo#o#o#######...........................",
    ".........................###############################################.........................",
    "........................#################################################........................",
    "........................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........................",
    ".......................###ooooooooooooooooooooooooooooooooooooooooooooo###.......................",
    "....................##########################################################...................",
    ".................################################################################................",
    "...............####################################################################..............",
    ".............###############oooooooooooooooooooooooooooooooooooooooo#################............",
    "...........###########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############..........",
    "..........########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.........",
    "........########oo#ooo#ooo######################################oo#ooo#ooo#o#o#o#########........",
    ".......#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.......",
    ".......######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    ".....######ooo#ooo#oo########################################################o#o#o#o#o######.....",
    ".....####ooooooooo#############################################################oooooooo######....",
    "....#####ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o#o#####....",
    "....####o#ooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo#o#o#####...",
    "...######o#ooo###o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o#o####...",
    "...#####ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#oo#####..",
    "..#####o#ooo###o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#####..",
    "..######o#oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o######..",
    "..#####o#o#o###ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#####..",
    "..####o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#oo#####..",
    "..#####o#oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "..####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o####..",
    "..#####o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#####..",
    "..####o#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo####..",
    "..#####o#oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "..####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o####..",
    "..#####o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#####..",
    ".#####o#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#####.",
    ".######o#oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o###o#o######.",
    ".#####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.",
    ".######o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o###o#o######.",
    ".#####o#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#####.",
    ".######o#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o###o#o######.",
    ".#####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.",
    ".######o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o###o#o######.",
    ".####oo#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#####.",
    ".####o#o#oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o###o#o#o####.",
    ".#####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.",
    ".####o#o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o###o#o#o####.",
    ".####oo#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooo#####.",
    ".####o#o#oo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o###o#o#o####.",
    ".#####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.",
    ".####o#o#o###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o###o#o#o####.",
    "#####oo#ooo##oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo###o#ooo######",
    "#####o#o#oo##o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#####",
    "######o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#oo##o#o#o######",
    "#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#####",
    "#####oo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo###o#ooo######",
    "#####o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###o#o#o#####",
    "######o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#oo##o#o#o######",
    "#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#####",
    "####ooo#oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o##oo#ooo######",
    "#####o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###o#o#o#o#####",
    "######o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####o#o#o######",
    "#####o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####",
    "#####oo#ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo######",
    "#####o#o#ooo#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#####",
    ".#####o#o#ooooo####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####ooo#o#o#o#####.",
    ".####o#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o####.",
    ".#####o#oooooooooo#############################################################oooooooo#ooo#####.",
    ".######o#ooo#ooo#ooo#########################################################o#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...######o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......",
    "........#################################################################################........",
    "..........#############################################################################..........",
    "............#########################################################################............",
    "..............#####################################################################..............",
    ".................###############################################################................."
  ] };

  const cap = { x: 29, y: 0, rows: [
    "..................###########################..................",
    "..............###################################..............",
    "...........#########################################...........",
    ".........#############################################.........",
    "........################o#o#o#o#o#o#o#o################........",
    "......##########ooo##########################o###########......",
    ".....########o############################################.....",
    "....#######o#######o#ooooooooooooooooooooo#o#######o#######....",
    "....##########ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooo##########....",
    "...########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo##o#####...",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "..#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#####..",
    "..############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######..",
    "..#####o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#########ooo#####..",
    "..######o#o#oo########################################o#o####..",
    "..#####o##############################################ooo####..",
    "..########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o####..",
    "..#####o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo#####..",
    "..######o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#o####..",
    "..#####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####..",
    "..########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o####..",
    ".######o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo######.",
    ".#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#o#####.",
    ".######o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#####.",
    ".#########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o#####.",
    ".######o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo######.",
    ".#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#o#####.",
    ".######o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#####.",
    ".#########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o#####.",
    ".####o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o####.",
    ".#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#o#####.",
    ".####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####.",
    ".#########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o#####.",
    ".####o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o####.",
    ".#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#o#####.",
    ".####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####.",
    "##########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o######",
    "#####o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#####",
    "########################################################o######",
    "#####o###################################################o#####",
    "########################################################o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "########o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#o######",
    "#####o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####",
    "##########o#ooooooo#ooo#o#o#o#o#o#o#o#o###############o#o######",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o###############o#######.",
    "..########oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..",
    "...###########ooooo#ooo#o#o#o#o#o#o#o#o#####################...",
    "....#######################################################....",
    "......###################################################......",
    "........###############################################........",
    "...........#########################################...........",
    "..................###########################.................."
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
    const t=frame%48,twist=pulse(t,5,19,24,38),dy=-R(twist*10);
    paint(bottle);
    paint(cap,0,dy);
    for(let x=37+R(twist*24)%8;x<=81;x+=8){
      stroke(x,18+dy,x,36+dy,1);
      stroke(x+2,18+dy,x+2,36+dy,x<60?1:0,'o');
    }
    return canvas;
  };
})();
return eyedrops_mono;
},
function(){
const pill_mono = (() => {
  // 錠剤　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 172;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const edge = { x: -4, y: 49, rows: [
    "....#########################################################################################################################....",
    "..#############################################################################################################################..",
    ".###############################################################################################################################.",
    ".###############################################################################################################################.",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####",
    "##########o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o##########",
    "#####o#####o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "#####oo###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o######",
    ".####o#####o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######o####.",
    ".#####o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#####o#####.",
    ".######o###o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#####o#####.",
    "..#####o#####o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###########..",
    "..####o#o###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o###o#o####..",
    "..#####o#o###o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "...#####oo###oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#####o#####...",
    "...######o#####o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#######o######...",
    "...#####o#o#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#####o#o#####...",
    "....#####o#o###o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####....",
    "....#####oo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o###o#o######....",
    ".....######o#o###ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o########.....",
    ".....#####o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#####.....",
    "......#####o#o#o###ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####......",
    ".......#####ooo#o####oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#####.......",
    ".......######o#o#o####oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###o######.......",
    "........######o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o######........",
    ".........######o#ooo####oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######.........",
    "..........######ooooo#####ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o######..........",
    "...........######ooo#o#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o######...........",
    "...........#######oooooo#####oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######o#o#o#######...........",
    "............#######oooooo######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######............",
    ".............#######o#o#o#o######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######o#o#o#o#######.............",
    "...............######o#o#o#o#######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######o#o#o#o######...............",
    "................########o#o#o#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########o#o#o########................",
    ".................########o#o#o#o#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#########o#o#o#o########.................",
    "..................########o#o#o#o#o#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##########o#o#o#o#o########..................",
    "....................#########o#o#o#o#o###########ooooooo#o#o#o#o#o#o#o#o#ooooooo###########o#o#o#o#o#########....................",
    ".....................#########o#o#o#o#o#o##############ooooooooooooooooooo##############o#o#o#o#o#o#########.....................",
    ".......................##########o#o#o#o#o#o#########################################o#o#o#o#o#o##########.......................",
    ".........................###########o#o#o#o#o#o#o###############################o#o#o#o#o#o#o###########.........................",
    "...........................############o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o############...........................",
    ".............................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.............................",
    "...............................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    ".................................###################o#o#o#o#o#o#o#o#o#o#o#o#o###################.................................",
    "....................................#########################################################....................................",
    ".......................................###################################################.......................................",
    "...........................................###########################################...........................................",
    "...............................................###################################...............................................",
    ".......................................................###################......................................................."
  ] };

  const face = { x: -4, y: 6, rows: [
    "................................................................#................................................................",
    "...................................................###########################...................................................",
    "..............................................#####################################..............................................",
    ".........................................###############################################.........................................",
    "......................................#####################################################......................................",
    "...................................####################ooooooooooooooooooo####################...................................",
    "................................#################o#o#o#ooooooooooooooooooo#o#o#o#################................................",
    "..............................##############ooooooooooooooooooooooooooooooooooooooooo##############..............................",
    "............................#######o####oo#ooooooooooooooooooooooooooooooooooooooooooo#oo############............................",
    "..........................########o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###########..........................",
    "........................#########o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########........................",
    "......................##########o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########......................",
    ".....................##########o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.....................",
    "...................#########ooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########...................",
    "..................#########ooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..................",
    ".................#######ooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.................",
    "...............########ooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...............",
    "..............#######oooooooooooooo###o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..............",
    ".............########ooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.............",
    "............######ooooooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    "...........######o#oooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######...........",
    "..........######oooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    ".........######o#oooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######.........",
    ".........#####oooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.........",
    "........#####o#oooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####........",
    ".......#####oooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.......",
    "......#######oooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#######......",
    "......#####ooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####......",
    ".....######oooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo######.....",
    "....#####ooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####....",
    "....#####o#oooooooooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####....",
    "...#####oooooooooooooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...",
    "...#####ooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####...",
    "..#####o#oooooooooooooooooooooooooooooooooooooooooo####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..",
    "..#####oooooooooooooooooooooooooooooooooooooooooooo#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooo#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o######.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooo#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#o####.",
    ".####oooo#ooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.",
    ".####oooo#ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "#####o#oo#oooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#o#####",
    ".####oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    ".####o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o####.",
    ".####oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    ".####o#oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#oooooooooooooooooooooooooooooooooooooooooooooooo#oo#o####.",
    ".####ooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#oooooooooooooooooooooooooooooooooooooooooooooo#ooooo####.",
    ".######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.",
    ".#####oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####.",
    "..#####ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooooooo##ooo#####..",
    "..#####oooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooooooooooooo#oooo#####..",
    "..#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####..",
    "...####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooooo#ooooo####...",
    "...#####oo#oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooooo#oo#oo#####...",
    "...#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooooooooooooooooooo#oooooo#####...",
    "....#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#####....",
    "....#####oooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooooooo#oooooo#####....",
    ".....######ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo######.....",
    "......#####oooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooooooo#oooooo#####......",
    "......#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#######......",
    ".......#####ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#ooooooooooooooooooooooo#ooooooo#####.......",
    "........#####o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooo#ooo#ooo#ooo###o#o#o#o#####........",
    ".........#####o#ooo#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#oooooooooooooooooo##ooo#ooo#####.........",
    ".........######ooooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooo#ooo#ooo#ooo###o#o#o#o######.........",
    "..........######ooooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#ooooooooooooo###o#o#o#o######..........",
    "...........######ooooo#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#ooo#ooo#oo##o#o#o#o#o######...........",
    "............######ooooo#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#ooooooo###o#ooo#ooo######............",
    ".............#######oooooo#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#ooo#o###o#o#o#o########.............",
    "..............#######oooooo#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#ooo#o#o#o#o#o########..............",
    "...............#######oooooo#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o########...............",
    ".................#######ooooooo#ooo####oooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#ooo#o#######.................",
    "..................########oooooo#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#########..................",
    "...................########oooooooo#o#o#o#####ooooooooooooooooooooooooooooooooooooo#####o###o#o#o#o#o#########...................",
    ".....................########ooooooooo#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#ooo##########.....................",
    "......................##########ooooooooooo#ooo#ooo#############o#############o#ooo#ooo#ooooo#ooo##########......................",
    "........................##########oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo##########........................",
    "..........................###########oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo###########..........................",
    "............................############oooooooooooooooo#o#o#o#o#o#o#o#o#oooooooooooooooo############............................",
    "..............................##############oooooooooooooooooooooooooooooooooooooooooo#############..............................",
    "................................################ooooooooooooooooooooooooooooooooo################................................",
    "...................................####################ooooooooooooooooooo####################...................................",
    "......................................#####################################################......................................",
    ".........................................###############################################.........................................",
    "..............................................#####################################..............................................",
    "...................................................###########################...................................................",
    "................................................................#................................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 25, 1, 1);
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,lean=sin(t*PI/28);
    const shift=y=>R(lean*(105-y)*.057);
    for(const layer of [edge,face]){
      paint(layer,0,0,(x,y,c)=>{
        if(layer===face&&x>=31&&x<=89&&y>=18&&y<=79){
          const v=y-R(18+(x-31)*61/58);
          if(abs(v)<=3){
            if(lean>.3) c=shade(x,y,lean>.72?14:10);
            if(lean<-.25) c=shade(x,y,lean<-.7?1:5);
          }
        }
        dot(x+shift(y),y,c);
      });
    }
    return canvas;
  };
})();
return pill_mono;
},
function(){
const crutch_mono = (() => {
  // 松葉杖　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const post = { x: 15, y: -2, rows: [
    ".......######.................................................................######.......",
    ".....############.........................................................############.....",
    "....#################..................................................################....",
    "...######################.........................................######################...",
    "..######o#o####################.............................####################o#######...",
    "..#####oooooooo#############################################################oooooooo#####..",
    ".#####o#ooo#o#o#o#########################################################o#o#o#o#o#o####..",
    ".####oooooooooooooooooo#############################################ooooooooooooooooo#####.",
    ".#####ooooooooooooo#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####oooooooooooooooooooooooooooooo#####################oooooooooooooooooooooooooooooo####.",
    "######ooo#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######ooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#####",
    "########o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o###o###o###o###o###o###o###########################o###o###o###o###o###o###o#######.",
    "..#####o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#####..",
    "..######o###o###o#######################################################o###o###o########..",
    "...########o#o#o###########################################################o#o#o########...",
    "....###################################################################################....",
    ".....###################oooo#####.........................####ooooo###################.....",
    "......##############o#o##oo#o####.........................####o#oo##o#o##############......",
    "........##################oo#####.........................#####oo##################........",
    "................####o####oo#o####.........................####o#oo####o####................",
    "................#####o#o#ooo#####.........................####oooooo#oo####................",
    "................####o###ooooo####.........................####ooooo###o####................",
    "................#####o#o#ooo#####.........................#####ooo#o#o#####................",
    "................####o#####ooo#####.......................#####ooo#####o####................",
    ".................####o#o#ooo#o####.......................####ooooo#o#o####.................",
    ".................#######ooooo#####.......................#####ooooo#######.................",
    ".................####o#o#ooo#o####.......................####o#ooo#o#o####.................",
    ".................########oooo#####.......................#####oooo########.................",
    ".................####o####oo#o####.......................####oooo####o####.................",
    ".................########oooo#####.......................#####oooo########.................",
    ".................####o#o#ooo#o####.......................####o#ooo#o#o####.................",
    ".................#######o#ooo#################################ooo#o#######.................",
    ".................####o#o##oooo###############################oooo#oo#o####.................",
    ".................#########################################################.................",
    ".................########o#####ooooooooooooooooooooooooooooo#####o########.................",
    ".................#######o#o#####ooooooooooooooooooooooo#ooo#####o#o#######.................",
    ".................#####o#####o##ooooooooooooooooooooooooooooo##o#####o#####.................",
    "..................####o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o####..................",
    "..................###o##o#o##o##oo#ooo#ooo#ooo#ooo#ooo#ooo###o##o#o##o###..................",
    "..................####o##o##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##o##o####..................",
    "..................####o#####o##ooooooooooooooooooooooooooooo##o#####o####..................",
    "..................######o#o#####o###o###o###o###o###o###o#######o#o######..................",
    "..................#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######..................",
    "..................#######################################################..................",
    "..................####oo##ooooo##############################ooo##oo#####..................",
    "..................####o#o#ooooo#############################ooooo#o#o####..................",
    "..................#####o#o#ooo#####.....................#####ooo#o#o#####..................",
    "..................####o#o#ooooo####.....................####ooooo#o#o####..................",
    "..................####oo#oooooo####.....................#####ooo#ooo#####..................",
    "...................#####o#ooooo#####...................#####ooooo#o#####...................",
    "...................####o#o#ooooo####...................####ooooo#o#o####...................",
    "...................#####o#o#ooo#####...................#####ooo#o#o#####...................",
    "....................#####ooooooo#####.................####oooooo#oo####....................",
    "....................####o#o#ooooo####.................####ooooo#o#o####....................",
    "....................#####o#o#ooo######...............######ooo#o#o#####....................",
    ".....................#####o#ooooo#####...............#####ooooo#o#####.....................",
    ".....................####ooo#ooooo#####.............#####ooooooo#o####.....................",
    ".....................#####o#o#ooooo####.............####o#ooo#o#o#####.....................",
    "......................#####o#o#ooo######...........######ooo#o#o#####......................",
    "......................####o#o#ooooo######.........######ooooo#o#o####......................",
    ".......................####o#ooooooo#####.........####oooooo#ooo#####......................",
    ".......................#####o#o#ooooo#####.......#####ooooo#o#o#####.......................",
    ".......................######o#o#ooooo#####.....#####ooooo#o#o######.......................",
    "........................######o#o#ooooo####.....####ooooo#o#o######........................",
    ".........................####ooo#oooooo#####...######ooo#ooo#o####.........................",
    ".........................#####o#o#o#ooo#############ooo#o#o#o#####.........................",
    "..........................#####o#o#o###################o#o#o#####..........................",
    "..........................######o#o#####################o#o######..........................",
    "...........................######o###ooooooooooooooooo###oo#####...........................",
    "............................########o#o#o#o#o#o#o#o#o#o########............................",
    ".............................####o##oo#ooo######oo#ooo###o####.............................",
    ".............................#######o#o#o#o##o##o#o#o#o#######.............................",
    "..............................#######ooo#o##o#o##ooo#oo######..............................",
    "...............................#####o#o#o#o#####o#o#o#o#####...............................",
    "................................#####o#ooo######oo#ooo#####................................",
    ".................................#########################.................................",
    "..................................#######################..................................",
    "...................................#####ooooo#o#o#######...................................",
    "....................................####oo#ooo#o#o#####....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................###oooooooo#o####.....................................",
    ".....................................###oooo####o#####.....................................",
    ".....................................###oo#o###o#o####.....................................",
    ".....................................###oooo####o#####.....................................",
    ".....................................###oooooooo#o####.....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................###oo#ooo#o#o####.....................................",
    ".....................................###oooo####o#####.....................................",
    ".....................................###oooo###o#o####.....................................",
    ".....................................###oooo####o#####.....................................",
    ".....................................###oo#ooo#o#o####.....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................###oooooooo#o####.....................................",
    ".....................................###oooo####o#####.....................................",
    ".....................................###oo#o###o#o####.....................................",
    ".....................................###oooo####o#####.....................................",
    ".....................................###oooooooo#o####.....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................###oo#ooo#o#o####.....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................###oooooooo#o####.....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................###oo#ooo#o#o####.....................................",
    ".....................................###ooooo#o#o#####.....................................",
    ".....................................####ooooooo#o####.....................................",
    "......................................###############......................................",
    ".......................................#############.......................................",
    "........................................###########........................................"
  ] };

  const tip = { x: 43, y: 99, rows: [
    ".......#####################.......",
    ".....#########################.....",
    "....###########################....",
    "....###########################....",
    "...#############################...",
    "...#############################...",
    "...####ooooooooooooooooooooo####...",
    "..######o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#ooo#ooo#ooo#ooo#ooo#####..",
    "..######o#o#o#o#o#o#o#o#o#o######..",
    "..###############################..",
    "..###############################..",
    ".######o#o#o#o#o#o#o#o#o#o#o######.",
    ".#################################.",
    ".######oo##oo##oo##oo##oo##o######.",
    ".#######o###o###o###o###o#########.",
    ".####o#ooo#ooo#ooo#ooo#ooo#o#o####.",
    "########o###o###o###o###o##########",
    "#######oo##oo##oo##oo##oo##o#######",
    "###################################",
    "###################################",
    ".#################################.",
    ".######o###o###o###o###o###o######.",
    "..###############################..",
    "...#############################...",
    "....###########################....",
    ".....#########################.....",
    ".......#####################......."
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
    const t=frame%52,press=pulse(t,7,16,20,31);
    const angle=sin(t*PI/26),compression=R(4.5*press);
    paint(post,0,0,(x,y,c)=>dot(x+R((114-y)*angle*.087),y+compression,c));
    stretch(tip,60,122,1+.07*press,1-.22*press);
    return canvas;
  };
})();
return crutch_mono;
},
function(){
const tooth_mono = (() => {
  // 歯　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const enamel = { x: 3, y: -3, rows: [
    "..............................#######....................................################........................",
    ".........................###################.........................#######################.....................",
    "......................##########################...................###########################...................",
    "....................###############################.............################################.................",
    "..................###################################.........#############ooooooooooo############...............",
    "................###########+ooo+ooo+ooo+o###############.....##########+ooo+ooo+ooo+ooo+oo#########..............",
    "...............########ooooooooooooooooooooooo############.#########ooooooooooooooooooooooooo#######.............",
    ".............########+ooo+ooo+ooo+ooo+ooo+ooo+ooo#################ooo+ooo+ooo+ooo+ooo+ooo+ooo+o######............",
    "............#######ooooooooooooooooooooooooooooooooo############oooooooooooooooooooooooooooooooo#######..........",
    "...........######+o+ooo+ooo+ooo+ooo+++o+ooo+ooo+ooo+oo########o+ooo+ooooooooooooooo+ooo+ooo+o+o+o#######.........",
    "..........######oooooooooooooooooo+o+o+o+o+ooooooooooooo####ooooooooooooooooooooooooooooooooooooooo#####.........",
    ".........######+o+o+o+ooo+ooo+ooo+++o+++o+++o+ooo+ooo+ooo+ooo+ooooooooooooooooooooooo+ooo+ooo+o+o+o+#####........",
    "........######oooooooooooooooooooooooooo+o+o+o+oooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "........#####+o+o+o+ooo+ooooooooooooooooooo+++o+++o+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o#####.......",
    ".......#####oooooooooooooooooooooooooooooooooo+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    "......#####+o+o+o+o+o+ooo+ooooooo+ooo+ooo+ooo+o+o+++o+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o#####.....",
    "......#####ooooooooooooooooooooooooooooooooooooooo+o+oooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".....#####o+o+o+o+ooooooooooooooooooooooooooooooooo+++o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+#####....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooo+o+o+ooooooooooo+oooooooooooooooooooooooooooooooooooo####....",
    "....#####+o+o+o+o+ooo+ooooooooooo+ooo+ooo+ooo+ooo+ooo+++o+++o+++o+++o+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o#####...",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+oooooooooooooooooooo#####...",
    "...#####o+o+o+o+ooooooooooooooooooooooooooooooooooooooooo+o+++o+++o+ooo+ooo+ooo+ooooo+o+ooooo+o+o+o+o+o+o+#####..",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..#####+o+o+o+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o####..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+oooo#####.",
    "..####o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooo+ooo+ooooooooooooooooooooo+o+o+o+o+o+o+o#####.",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+ooooo####.",
    ".#####o+o+o+o+ooooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+####.",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+ooooo#####",
    ".####+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooo#####",
    ".####+o+o+o+o+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooo#####",
    "#####+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooo#####",
    "#####+o+o+o+o+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooo#####",
    "#####+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo#####",
    "#####+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooooo####.",
    ".####+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+oooo#####.",
    ".####+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o#####.",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+oooo####..",
    ".#####o+o+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+#####..",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo#####..",
    "..####o+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+####...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+oooo#####...",
    "..#####+o+o+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o#####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+oooo####....",
    "...#####o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+#####....",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooooo####.....",
    "....####o+o+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+ooo+ooo+o+o+o+o+o+o#####.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+oooo####......",
    "....#####+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+#####......",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo####.......",
    ".....#####o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+ooo+o+o+o+o+o#####.......",
    "......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+oooo####........",
    "......#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####........",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo#####........",
    ".......####+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o+o+o+o+####.........",
    ".......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+oooo#####.........",
    "........####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####..........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooo#####..........",
    "........#####+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o+o+o+#####..........",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo####...........",
    ".........#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####...........",
    "..........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+oo#####...........",
    "..........#####+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o+o+o+o+o####............",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+ooo#####............",
    "...........####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####............",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo#####............",
    "...........#####o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o+o+o+o+####.............",
    "...........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+ooo####.............",
    "............####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.............",
    "............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+oo#####.............",
    "............####ooo+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o#####.............",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+oo#####.............",
    "............#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.............",
    "............#####ooooo+ooooooooooooooooooooooooooo+ooooooooooooooooooooooooooooooooooo+o+o+o+oo#####.............",
    ".............####oo+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+o+o+ooo#####.............",
    ".............####ooooo+ooooooooooooooooooooooooo+ooooooo##oooooooooooooooooooooooooooo+o+o+o+oo#####.............",
    ".............####+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.............",
    ".............####ooooo+ooooooooooooooooooooooo+oooooo########ooooooooooooooooooooooooo+o+o+o+oo####..............",
    ".............####oo+o+o+ooooo+o+o+o+o+o+o+o+o+o+ooo+o#########o+ooo+o+o+o+o+ooo+ooo+ooo+o+o+ooo####..............",
    ".............#####oooo+o+ooooooooooooooooooooooooooo##########oooooooooooooooooooooooo+o+o+oooo####..............",
    ".............#####o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o#####..#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####..............",
    ".............#####oooo+o+ooooooooooooooooooo+oooooo#####...####ooooooooooooooooooooooo+o+o+ooo+####..............",
    ".............#####o+o+o+o+ooooo+o+o+o+o+o+o+ooo+oo#####....#####ooo+o+o+o+o+ooo+ooo+ooo+o+o+o+o####..............",
    ".............#####oooo+o+ooooooooooooooooooooooooo#####....#####oooooooooooooooooooooo+o+o+o+oo####..............",
    "..............####o+o+o+o+ooooo+o+o+o+o+o+o+o+o+o+####......####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####..............",
    "..............####oooo+o+o+ooooooooooooooo+oooooo#####......#####ooooooooooooooooo+ooo+o+o+ooo#####..............",
    "..............####o+ooo+o+ooooo+o+o+o+o+o+o+ooo+o#####.......####oo+ooooo+o+ooo+o+o+o+o+o+o+o+#####..............",
    "..............####oooo+o+o+oooooooooooooooooooooo####........#####oooooooooo+ooo+ooo+o+o+o+o+o#####..............",
    "..............#####+o+o+o+ooooo+o+o+o+o+o+o+o+o+#####........#####o+o+ooo+o+o+o+o+o+o+o+o+o+o+#####..............",
    "..............#####ooo+o+o+ooooooooooooo+ooooooo#####.........####oooo+ooo+ooo+ooo+o+o+o+o+ooo####...............",
    "..............#####+ooo+o+ooooo+o+o+o+o+ooo+ooo+####..........#####+o+ooooo+o+o+o+o+o+o+o+o+o+####...............",
    "...............####ooo+o+o+ooooooooooooo+oooooo#####..........#####o+ooooooo+ooo+ooo+o+o+o+o+o####...............",
    "...............####+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####..........#####+o+o+ooo+o+o+o+o+o+o+o+o+o#####...............",
    "...............####ooo+o+o+oooooooooooooooooooo####............####ooo+ooooooo+ooo+o+o+o+o+oo#####...............",
    "...............#####ooo+o+o+ooo+o+o+o+o+ooo+oo#####............#####o+o+ooo+o+o+o+o+o+o+o+o+o#####...............",
    "...............#####oo+o+o+ooooooooooo+ooooooo#####............#####+ooo+ooo+ooo+o+o+o+o+ooo+####................",
    "...............#####o+o+o+o+o+o+o+o+o+o+o+o+o+####..............####o+o+ooooo+o+o+o+o+o+o+o+o####................",
    "................####oo+o+o+o+ooooooooo+ooo+ooo####..............####oo+ooooooo+ooo+o+o+o+o+o#####................",
    "................####ooo+o+o+ooo+o+o+o+o+o+o+o#####..............#####+o+ooooo+o+o+o+o+o+o+o+#####................",
    "................#####ooo+o+o+ooooooooooo+ooo+####...............#####ooo+ooooooo+o+o+o+o+ooo#####................",
    "................#####+o+o+o+o+o+o+o+o+o+o+o+o####................####+o+o+ooo+o+o+o+o+o+o+o+####.................",
    ".................####ooo+o+o+ooooooooo+ooo+o#####................####o+ooooooo+o+o+o+o+ooo+#####.................",
    ".................####oo+o+o+o+o+o+o+o+o+o+o+#####................#####o+o+ooooo+o+o+o+o+o+o#####.................",
    ".................#####oo+o+o+ooooooo+ooo+ooo####.................#####oo+ooooooo+o+o+o+o+oo####..................",
    "..................####o+o+o+o+o+o+o+o+o+o+o#####.................#####o+o+ooooo+o+o+o+o+o+#####..................",
    "..................####+ooo+o+o+ooooooo+ooo+#####..................####+ooo+ooo+o+o+o+o+ooo####...................",
    "..................#####+o+o+o+o+o+o+o+o+o+o####...................#####+o+o+o+o+o+o+o+o+o+####...................",
    "...................####o+o+o+o+o+ooo+o+o+o#####....................####o+ooo+o+o+o+o+ooo+#####...................",
    "...................#####o+o+o+o+o+o+o+o+o+####.....................####+o+o+o+o+o+o+o+o+#####....................",
    "....................####oo+o+o+o+o+o+o+oo#####.....................#####oo+ooo+o+o+ooo+o#####....................",
    "....................#####+o+o+o+o+o+o+o+o####......................#####o+o+o+o+o+o+o+o#####.....................",
    ".....................#####oo+o+o+o+o+ooo#####.......................#####ooo+ooo+o+o+o######.....................",
    ".....................#####o+o+o+o+o+o+o+####........................#####+o+o+o+o+o+o+#####......................",
    "......................#####o+o+o+o+o+o+#####.........................#####+ooo+ooo+oo#####.......................",
    ".......................#####o+o+o+o+o+#####...........................#####+o+o+o+o######........................",
    ".......................#######oo+ooo+######...........................######+ooo+o######.........................",
    "........................#######+o+o+######.............................#######o########..........................",
    ".........................################...............................##############...........................",
    "..........................##############.................................############............................",
    "............................###########...................................#########..............................",
    "..............................#######.......................................#####................................"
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
    const t=frame%52;
    paint(enamel,0,0,(x,y,c)=>{
      const d=x+R((y-25)*.28)-(t*4.8-10);
      dot(x,y,t<31&&d>=0&&d<10&&c==='+'?'o':c);
    });
    const r=R(10*pulse(t,19,23,24,29));
    if(r>0){
      stroke(99-r,17,99+r,17,1);
      stroke(99,17-r,99,17+r,1);
      glint(99,17,r);
    }
    return canvas;
  };
})();
return tooth_mono;
},
function(){
const ear_mono = (() => {
  // 耳　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ear = { x: 9, y: -4, rows: [
    ".......................................#############...............................................",
    ".................................##########################........................................",
    "..............................#################################....................................",
    "...........................#######################################.................................",
    ".........................############################################..............................",
    ".......................#############ooooooooooooooooooo#################...........................",
    ".....................###########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############.........................",
    "...................##########oooooooooooooooooooooooooooooooooooo###########.......................",
    "..................########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########.....................",
    ".................#######oooooooooooooooooooooooooooooooooooooooooooooo##########...................",
    "...............#######ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo########..................",
    "..............#######oooooooooooooooooooooooooooooooooooooooooooooooooooooo########................",
    ".............#######ooo#ooo#ooo#ooooooooooooooo#ooooooooooooooooooo#ooo#o#o#o#######...............",
    "............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..............",
    "...........#######o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#######.............",
    "..........#######o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    ".........#######o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#######...........",
    ".........######o#o#ooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooo#oo######..........",
    "........######o#o#o#o#ooooooo#ooo#ooo#oo############o###o#o#######o#o#o#ooooo#o#o#o#######.........",
    ".......######o#o#o#ooooooooooooooooo#######o#o#o#o#o#o#o#o#o#########ooooooooooooo#oo######........",
    ".......#####o#o#o#o#ooooooo#ooo#oo####o###o###o###o###o###o###o#########o#o#o#o#o#o#o######........",
    "......#####o#o#o#o#ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooo#ooo#oo#####.......",
    "......####o#o#o#o#ooooooo#ooo#######o###o###o#o#o###o###o###o###o###o#####o#o#o#o#o#o#o######......",
    ".....######o#o#o#oooooooooooo##o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#####ooooooo#ooo#o#####......",
    ".....#####o#o#o#ooooooo#ooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#o#o#o#o#o#####.....",
    "....#####o#o#o#o#ooooooooo###o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o###ooo#ooo#ooo#o####.....",
    "....####o#o#o#o#ooo#o#ooo###o#o#o#o#o###o###o###o###o###o#o#o#o#o###o###o#####o#o#o#o#o#o######....",
    "...######o#o#o#oooooooooo##ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o###ooo#ooo#ooo#####....",
    "...#####o#o#o#ooooo#ooo###o#o#o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#####...",
    "..#####o#o#o#oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo####...",
    "..######o#o#o#ooo#ooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o######..",
    "..#####o#o#o#ooo#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#o#####..",
    ".#####o#o#o#ooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####..",
    ".######o#o#ooooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo######.",
    ".#####o#o#o#ooo#o#######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#####.",
    ".####o#o#o#ooooo#o###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#oo#####.",
    ".#####o#o#ooooo#o#####o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#####.",
    "#####o#o#o#ooo#o#####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o####.",
    "######o#o#ooooo#o###o###o#o#o#o###########o#o###o###o#o#o#o#o###o###o###o###o###o#####o#o#o#o#####.",
    "#####o#o#o#ooo#o#####o#ooooooo##############oooooooooooooooooooo#o#o#o#o#o#o#o#o#o###o#ooo#ooo#####",
    "######o#o#ooooo#o#####o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#o######",
    "#####o#o#ooooo#o###o#o#ooooooo###ooooooo#######ooooooooooooooooooooo#o#o#o#o#o#o#o###ooo#ooo#o#####",
    "######o#o#ooo#o#o###o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#o#o#o######",
    "#####o#o#ooooo#o###o#o#oooooooooooooooooooooo#####oooooooooooooooooooo#o#o#o#o#o#o#####ooo#ooo#####",
    "####o#o#o#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o######",
    "#####o#o#ooooo#o###o#o#o#ooooooooooooooooooooooo###ooooo#o#o#ooooooooooo#o#o#o#o#o####oo#ooo#o#####",
    "######o#o#ooo#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#####o###########o#o#o#o#o###o###o#####o#o#o#o######",
    "#####o#o#ooooo#o###o#o#o#oooooooooooooooooooooooo####o#o#o#o#o#o#ooooooo#o#o#o#o#o###o#ooo#ooo#####",
    "######o#o#ooo#o#o#####o###o#o#o#ooooo#o#o#o#o#o#o###################o#o###o###o###o###o#o#o#o######",
    "#####o#o#o#o#o#o#####o#o#ooooooooooooooooooooooooo###o#o#o#o#o#o#o#ooooooo#o#o#o#o###ooo#ooo#o#####",
    "######o#o#o#o#o#o###o###o###o#o#o#ooooooo#o#o#o#o#####################o#o###o###o#####o#o#o#o#####.",
    "#####o#o#o#o#o#o#o###o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o##oo#ooo#ooo####.",
    ".#####o#o#o#o#o#o#####o###o#o#o#o#o#o#ooo#o#o#o#o#o###########o###o#o###o#o#oooooo##o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o###o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooooooooo##ooo#ooo######.",
    ".#####o#o#o#o#o#o#o#####o###o#o#o#o#o#ooooo#o#o#o###########o###o###o###oooooooooooo##o#o#o#o#####.",
    ".######o#o#o#o#o#o#####o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#######o#oooooo#ooooooo##ooo#oo#####.",
    ".#####o#o#o#o#o#o#o###o###o###o#o#o#o#o#ooo#o#o#o#########o############oooo#o#o#o#o#o###o#o#o####..",
    "..#####o#o#o#o#o#o#o##oooo#o#o#ooooooooooooooooooo#o#o#o#o############oooooo#ooo#ooo#o#o#ooo#####..",
    "..######o#o#o#o#ooo###ooo#o#o###o#o#o#o#ooooo#o#o#####################ooo#o#o#o#o#o#o###o#o######..",
    "..#####o#o#o#o#o#oooo#oooooo#o#o#o#ooooooooooooooo#o#o#o#o###########ooooooooooooooooo#ooo#o#####..",
    "...#####o#o#o#o#o#o#o###ooo#o#o###o#o#o#ooooo#o#o####################oooo#o#o#o#o#o#o###o#o#####...",
    "...######o#o#o#o#ooooo##oooooo#o#o#o#ooooooooooooo#o#o#o############oooo#ooo#ooo#ooo#o#o#ooo####...",
    "...#####o#o#o#o#o#ooo#o###ooo#o#o###o###ooooo#o#o###################ooo#o#o#o#o#o#o#o###o#o#####...",
    "....#####o#o#o#o#o#ooooo##oooooo#o#o#o#ooooooooooo#o#o#o#############ooooooooooooooooo#ooo#####....",
    "....######o#o#o#o#o#o#o#####ooo#o#o###o#o#o#o#o#o#####################o#o#o#o#o#o#o#o###o#o####....",
    "....#####o#o#o#o#o#oooooo###oooooo#o#o#ooooooooooo#o#o#o##############oo#ooo#ooo#ooo###o#o#####....",
    ".....#####o#o#o#o#o#ooo#o###o#ooo#o#o###o#o#o#o#o#######################o#o#o#o#o#o#o###o#####.....",
    ".....######o#o#o#o#ooooooo###ooooooo#o#o#ooooooooo#o#o#o###############oooooooooooooo##oo#####.....",
    "......####o#o#o#o#o#ooo#o#o###o#ooo###o###o#o#o#o#######################o#o#o#o#o#o#o########......",
    "......#####o#o#o#o#oooooooo####ooooooo#o#ooooooooo#o#o#o#################ooo#ooo#ooo##o######......",
    ".......#####o#o#o#o#o#o#o#o#####o#ooo###o#o#o#o#o#########################o#o#o#o#o#o#o#####.......",
    ".......######o#o#o#oooooooooo##o#ooooo#o#ooooooooo#o#o#o#o#################ooooooooo#######........",
    "........######o#o#o#o#o#o#o#o####oo#ooo###o#o#o#o###########################o#o#o#o########........",
    "........#####o#o#o#oooooooooo####ooooooo#ooooooooo#o#o#o#o###########o###o#o#ooo#ooo#o####.........",
    ".........#####o#o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o###################o###o###o#o#o#o#######.........",
    ".........######o#o#ooooooooooo###ooooooo#ooooooooooo#o#o#o#o#o#####ooo#o###ooooooo##o#####.........",
    "..........######o#o#o#o#o#o#o#####o#ooo###o#o#o#o#o###############o###o###o#o#o#o###o#####.........",
    "..........#####o#o#oooooooooooo##ooooooo#o#ooooooooo#o#o#o#o#o#o#ooo#o#o##oo#ooo###o######.........",
    "...........#####o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#########o###o###o#####o#o#o###o#o####..........",
    "............#####o#oooooooooooo###oooooo#o#ooooooooo#o#o#o#o#o#ooo#o####oooooo###o#oo####..........",
    "............######o#o#o#o#o#o#o###o#ooo###o#o#o#o#o#o#####o###o###o###o#o#o#####o#o######..........",
    ".............####o#ooooooooooooo##oooooo#o#ooooooooooooo#o#o#o#o#o#o#oo#######oo#ooo#####..........",
    ".............#####o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o###o###o###########o#o#o#o#####...........",
    "..............#####ooooooooooooo##oooooo#o#ooooooooooooo#o#o#o#o#o#o#o#o###ooooooo######...........",
    "..............######o#o#o#o#o#o###o#ooo###o#o#o#o#o#o#o###o###o###o#######o#o#o#o#o#####...........",
    "...............####oooooooooooooo##ooo#o#o#ooooooooooooo#o#o#o#o#o#o#####ooooooo#o#####............",
    "...............#####o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o###o###o#######o#o#o#o#o######............",
    "................####ooooooooooooo##o#o#o#o#ooooooooooo#o#o#o#o#o######ooooooooooo#####.............",
    "................######o#o#o#o#o#o#####o###o#o#o#o#o#o#o###o###o#####o#o#o#o#o#o######..............",
    "................#####oooooooooooo####o#o#o#ooooooooo#o#o#o#o#####oooooooooooooo######..............",
    ".................#####o#o#o#o#o#o###o###o###o#o#o#o#o###o#######o#o#o#o#o#o#o#######...............",
    ".................####ooooooooooooo###o#o#o#o#o#ooo#o#o#o#o####oooooooooooooo#######................",
    ".................#####o#o#o#o#o#o#o###o###o###o###o###o#######o#o#o#o#o#o#o#######.................",
    ".................#####ooooooooooooo####o#o#o#o#o#o#o#o#o#####ooooooooooooo######...................",
    "..................####o#o#o#o#o#o#o#####o###o###o###o#######o#o#o#o#o#o#o######....................",
    "..................####ooooooooooooooo####o#o#o#o#o#o######ooooooooooooooo#####.....................",
    "..................####o#o#o#o#o#o#o#o#########o#########o#o#o#o#o#o#o#o#o####......................",
    "..................####oooooooooooooooooo##############oooooooooooooooooo#####......................",
    "..................####o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#####.......................",
    "..................####ooooooooooooooooooooooooo##oooooooooooooooooooooo#####.......................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####........................",
    "..................####oooooooooooooooooooooo##oooooooooooooooooooooooo#####........................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "..................#####ooooooooooooooooooo#oooooooooooooooooooooooooo#####.........................",
    "..................######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    "..................#####ooooooooooooooooo#ooooooooooooooooooooooooooo#####..........................",
    "..................######o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o######..........................",
    "..................#####ooooooooooooooooooooooooooooooooooooooooooooo####...........................",
    "...................#####o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#####...........................",
    "...................####oooooooooooooooooooooooooooooooooooooooooooo####............................",
    "...................#####o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o######............................",
    "...................#####oooooooooooooooooooooooooooooooooooo#ooooo####.............................",
    "....................####o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.............................",
    "....................#####ooooooooooooooooooooooooooooooooo#oooooo#####.............................",
    "....................######o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o######..............................",
    ".....................####ooooooooooooooooooooooooooooooo#ooooooo#####..............................",
    ".....................#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####...............................",
    "......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................................",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................................",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................................",
    "........................######o#o#o###o#o#o#o#o#o#o#o#o#o#o######..................................",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o########....................................",
    "..........................#######o#o#o#o#o#o#o#o#o#o#o########.....................................",
    "...........................#######o#o#o#o#o#o#o#o#o##########......................................",
    "............................#########o#o#o#o#o##############.......................................",
    ".............................#############################.........................................",
    "...............................#########################...........................................",
    ".................................#####################.............................................",
    "...................................################................................................",
    ".......................................######......................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 21, 1, 1);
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
    const t=frame%56,twitch=pulse(t,5,11,13,18)+.65*pulse(t,23,27,28,33);
    const lag=pulse(t,10,16,18,25)-.5*pulse(t,25,31,32,40);
    paint(ear,0,0,(x,y,c)=>{
      const dx=R((y-65)*(y<65?.103*twitch:.088*lag));
      dot(x+dx,y,c);
    });
    return canvas;
  };
})();
return ear_mono;
},
function(){
const brain_mono = (() => {
  // 脳　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const stem = { x: 6, y: 59, rows: [
    "..........................#.....................................##.........",
    "...................###############...........................######........",
    "................#####################....................###########.......",
    ".............###########################..............###############......",
    "...........#########o#o#o#o#o#o#o#########.........###########ooo####......",
    "..........#######o###o###o###o###o#########......##########o#o#o#####......",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#####.###########ooo#ooo#o###.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o####.......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooo#ooo#ooo#oo####.......",
    ".....####o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o####.......",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo####........",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####........",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#o####........",
    "...######o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#####........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo###.........",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####.........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#####.........",
    ".####o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o###..........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#oo###..........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####..........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo####..........",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o####...........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo#ooo#o###...........",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o#o#o#o#o####...........",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o#o####o##o##o###oo#ooo#oo####...........",
    ".####o###o###o###o###oo##o###ooo##o##o##o##o##oo###o#o#o#o#o###............",
    ".###o###o#o#o#o####o##ooo#o#ooo##o##o##oo##o##o####oooo#ooo####............",
    "..#####o#ooo#oo#oo##o###ooooo###o##oo##o##o##oo###oo#o#o#o#####............",
    "..#####oo#oo##o##oo##o#########o##oo##o##oo#oo####ooo#ooo#o####............",
    "...#####o##oo##o###o###o#####o###o###o##oo##o####ooo#o#o#o#####............",
    "...######o##oo##o###o###########o###o##oo##o#####oooooo#ooo####............",
    "....###o##o##oo##o################oo##o###oo#o###ooo#o#o#o#o###............",
    ".....###o##o###o###o#############o###oo##o##o##oooooo#oo##oo###............",
    ".....####o##o#########o#######o#####o###o######o#ooooo#o#o#o####...........",
    "......#######oo#######################oo#####oo#ooooooo##oo#####...........",
    "........#######o###############o#####o#######o#o#ooooo#o#o#o####...........",
    ".........#########################o#########o#ooo#ooo#ooo#ooo####..........",
    "..........#####################o#############o#o#o#ooo#o###o#####..........",
    "...........##################################oo#ooooooo#o#o#oo####.........",
    ".............###########################..#####o#o#ooooo###o#o####.........",
    "................#####################.....####ooo#ooooooo#ooo#o#####.......",
    "...................###############.........####o#o#ooooo#o#o#o#o#####......",
    "..........................#.................####ooo#ooooooo#ooo#o######....",
    "............................................#####o#o#ooooo#o#o#o#o######...",
    ".............................................#####ooo#ooooooo#ooo#oo#####..",
    "..............................................###o#o#o#ooooo#o#o#o#o#o####.",
    "..............................................####o#ooo#ooooooo#ooo#ooo####",
    "...............................................####o#o#o#ooooo#o#o#o#o#####",
    "................................................####o#ooo#ooooooo#ooo#####.",
    ".................................................####o#o#o#ooooo#o#o#o###..",
    "..................................................####o#ooo#ooooooo#o####..",
    "...................................................######o#o#ooo#o#o####...",
    "....................................................######ooo#ooo#oo####...",
    ".....................................................######o#o#o#o#####....",
    ".......................................................######oo#ooo###.....",
    "........................................................#######o#o####.....",
    "..........................................................###########......",
    "............................................................########.......",
    "..............................................................#####........",
    "................................................................##........."
  ] };

  const brain = { x: -3, y: 2, rows: [
    "..................................................................######.........................................................",
    ".............................................................################....................................................",
    "...........................................................#####################.................................................",
    "................................................########.#########################...............................................",
    ".............................................#######################################.............................................",
    "...........................................####################oooooooooooo###########...........................................",
    ".........................................###############+####+o+o+o+o+o+o+o+o+#################..................................",
    ".......................................###############+o+o+ooooooooooooooooooooo+o###############................................",
    "......................................########o+o+o+o+++#+++o+o+o+o+o+o+o+o+o+++o+++o##############..............................",
    ".....................................#######oooooooooo+####o+ooooooooooooo+o+o+o##+o+o+##############............................",
    "...............................###########o+o+o+o+o+o+o+####++o+ooooooo+++o+#########+o+o+o+##########...........................",
    "............................###########o#ooooooooooooo+oo###+ooooooooo+o+#############+ooooooooo#######..........................",
    "..........................###########+++o+o+o+o+o+ooooo+o####++oooooo+++#############o++o+o+o+o+o+######.........................",
    "........................#############o+#+ooooooooooooooo+o###o+ooooo+o+#####ooooooooooooooooooooooo######........................",
    ".......................#############++###+o+o+ooooooooo+++###oo+o+o+++####ooooooooooooo+o+o+o+o+o+o+######.......................",
    "......................########oooooo+o###o+ooooooooooooo+o####+ooooo+####oooooooooooooooooooooooooooo######......................",
    ".....................#######o+o+o+o+o+###o++o+o+o+o+o+o+o++###++o+o+o###ooooooo+o+o+o+o+o+o+o+o+o+o+o+#####......................",
    "....................######oooooooooo+o###o+ooooooooooooooo+###oooo+o####oooooooooooooooooo+o+ooooooooo+#####.....................",
    "....................#####+o+o+o+ooo++####oo+o+o+o+o+o+o+o+o###o+o+o+###oo+ooo+o+o+o+o+o+++o+++o+o+o+o+o+######...................",
    "...................#####+ooooooooooo+###oooooooo+o+ooooo+o###ooooo+o###ooooooooooooo+o+o+####o+o+ooooooo########.................",
    "...................#####o+o+o+ooooo+o###oo++o+++o#++o+o+o+###oo+o+++###oo+o+o+o+o+++o+#########+o+o+o+o+##########...............",
    "..................#####ooooooooooooo+###oo+o+o+o###o+ooo+o###o+ooo+o###o+ooooooooo+o############+o+ooo+o############.............",
    "................#######+o+ooooo+o+o++###o+#########+++o++####oo+o+o+###o++o+o+o+++o#######oo#####+o+o+o+o+o+o########............",
    "...............#######+o+ooooooooooo+o#oo#########oooo+o+###oooooo+o###o+ooooooo+o####oooooooo####+ooooo+ooo+oo#######...........",
    ".............#######o+++o+ooo+o+o+++o+ooo########oooo+++###oooo+o+++###oo+o+o+o+o####oooooo+ooo####+o+o+o+o+o+o+o######..........",
    "............########+o#o+ooooooooo+o##+ooooooooooooo+o+####ooooooo+o###o+ooooooo+###oooooooooo+o###o+o+ooo+ooo+ooo######.........",
    "...........#######o++###++o+o+o+o+o###ooooooooooooo++#####ooo+o+o+o####o++o+o+o++###ooo+o+o+o+o+###o++o+o+o+o+o+o+o#####.........",
    "...........#####+ooo+###+ooooooooo+###oooooooooooo+o#####ooooooo+o+###oooooooo+o####oooooooooo+o####+ooo+ooo+ooo+ooo#####........",
    "..........#####+o+o+o###o+o+o+o+o++###o+o+o+o+o+o+++####ooo+o+o+o+####ooo+o+o+++###oo+o+o+o+o+++o###o+o+ooooooo+o+o+o#####.......",
    ".........#####+ooo+o+####o+ooooo+o####oooooooooooo+####ooooooo+o+####ooooooooo+o###ooooooooo+#+o+o#ooo+ooooooooooo+oo#####.......",
    ".........####+o+o+o+++###+o+++o+++###oo+o+o+o+o+o+o###ooo+o+++o#####ooo+o+o+o+o+###o++o+o+o+###+++ooo+o+o+oooooo++o+o+#####......",
    "........#####ooo+ooo+o####+o+o+o####oooooooooooooo+###oooooo+o#####ooooooooooo+####o+ooooo+o###o+o+ooooo+o+o+ooo+o+o+o#####......",
    "........####o+o+o+o+o++############oooo+o+o+o+o+o++####+o+o+o#####ooo+o+o+o+o++###ooo+o+o+++###oo+o+o+o+o++#######++o+o####......",
    ".......#####oo+ooo+ooo+o##########oooooooooooooooo+o###o+ooo+###oooooooooooooo+###oooooooo+o###o+ooooo+o+o#########o+o+#####.....",
    ".......#####o+o+o+o+o+o+oo#######oooo+o+o+o+o+o+o+o+###o++o++###ooo+o+o+o+o+o+o###o+o+o+o+o###ooo+o+o+o++###########++o#####.....",
    ".......####o+o+o+o+o+ooo+ooooooooooooooooooooooooooo+###+o+o+o###o+ooooooooooo+###oooooo+o+###oooooooo+o####ooooo####o+o####.....",
    ".......####+o+++o+++o+o+o++oooooooo+o+++o+++o+o+o+o+o####+++o+o#o+o+o+o+o+o+o+###oo+o+++o####oo+o+o+o++###ooooooooo###++o###.....",
    ".......###+o+o######+o+ooooooooooooo+o+o+o+o+ooooooo+o####+o+o+ooooooooooooo+o###ooooo+o####oooooooooo+###oooo+oooo####o+###.....",
    ".......##+o+##########o+++o+o+o+o+o+++######++o+o+o+++o####+++o+o+o+o+o+o+o++####oo+o+o####oooo+o+o+++###oo+o+o+o+o+####++##.....",
    ".......##o+#############+o+o+ooo+o+o##########+o+ooooo+o#####o+o+o+ooooooo+o+###oooo+o####oooooooooo+o###ooo+ooo+o+oo###+o##.....",
    ".....###o+####ooooo#######++o+++o+############++o+o+o+++o########+++o+o+o+++###oooo+o+###oooo+o+o+o+o+###o++o+o+o+o+oo#oo####....",
    "....#####o+##ooooooooo########+#######ooooo#+o+o+ooooooo+o########+ooooooo+####ooooo+o###ooooooooooo+###oo+ooo+ooo+o+oooo#####...",
    "....#####+ooooooooo+oooo############oooooooo++##++o+o+o+++oo#####oo+o+o+++####ooo+o+++###oo+o+o+o+o+++###oo+o+o+o+o+o+ooo#####...",
    "...#####+ooooooo+ooo+o+ooo#########ooooooooo+#####+o+ooooo+ooooooooooooooo+#oooooooooo+#oooooooooooo+o###o+o+ooo+ooo+ooo+o#####..",
    "..#####+o+o+ooo+o+o+o+o+ooooo##oooooo+o+o+o+o+#####+o+o+o+o+ooooooo+o+o+o++oooo+o+o+o++oooo+o+o+o+o+o+###o++o+++o+o+o+o+o+#####..",
    "..#####ooo+ooo+ooo+ooo+ooo+ooooooooooo+ooo+o+ooo####+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o#####o+o+o+o+ooo+ooo+#####.",
    ".#####o+o+o+o+o+o+o+o+o+o+o+o+ooooooo+o+o+o+++ooo####+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+o+o+o+o+++o#++o########+++o+o+o+o+o#####.",
    ".#####oo+ooo+ooo+o+o+o+o+ooo+ooo+ooo+ooo+ooo+o#o+o###o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+o+o+ooo+o+o+####o+oo########o+o+ooo+ooo####.",
    ".####+o+o+o+o+o+o+++o+++o+++o+o+o+o+o+o+o+o+o+##o+###o++o+++o+++o+o+o+o+o+++o+#######+++o+++o++#####o+o+ooo#######++o+o+o+o+#####",
    "#####o+ooo+o+o+o+o########+o+o+ooo+ooo+ooo+ooo+#+o###o+o+o######+o+ooo+ooo+o#############o+o#######ooo+ooooooo#####o+o+ooo+o#####",
    "#####+o+++o+##o++###########++o+o+o+o+o+o+o+o+oo++###+o+##########o+++o+++o#######################ooo+o+o+o+oooo####++o+o+o+#####",
    "####+o+o+#######+o###########o+o+ooo+ooo+ooo+ooo+o##+o+############o+o+o+o####ooooooo###########oooo+ooo+ooo+o+oo###+ooo+ooo#####",
    "####o++#########o+oooooooo####++o+o+o+o+o+++o+++o+##o+#####oooo######+++o####ooooooooooo#####oooooo+o+o+o+o+o+o+o###o+o+o+o+#####",
    "###o+o######oo####+oooooooo####o+o+ooo+o+o+o+o+o###o+####oooooooo#####+o+o+#oooooo+ooooooooooooooo+ooo+ooo+ooo+o+###oo+ooo+o#####",
    "###++####oooooooo####+o+o+oo####++o+o+o++###########++##ooooo+o+ooo######+ooooo+o+o+o+o++oooooo+o+o+o+o+o+o+o+o+++#oo+o+o+o+#####",
    "##+o####oooooo+ooo###o+o+o+oo###+ooo+o+o###########o+ooooooo+ooo+ooo######+ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooooo+ooo####.",
    "##++###oooo+o+o+o+o###++o+o+o###o+o+o+o+o#######ooooo++oo+o+o+o+o+++o####o+oo+o+o+o+ooo+o+o+o+o+o+o+o+++o+++o+o+o++oo+o+o+o+####.",
    "###o+#oooo+ooo+ooo+###+ooo+o+###oo+ooo+o+ooooooooooooo+ooo+ooo+ooo+o+ooooooooo+ooo+ooooooo+ooo+ooo+o+o+o+o+o+o+ooo+ooo+ooo+#####.",
    "###++oooo+o+o+o+o+o+###+++o++###o+o+o+o+o+ooooooo+o+++o+++o+++o+++o+++ooooo+o+o+ooooooo+o+o+o+o+++o+########++o+++o+o+o+o+o#####.",
    "####+ooo+ooo+ooo+o+o###o+ooo+###oooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o####oooo+ooooooooooo+ooo+ooo+o#############o+ooo+ooo+oo####..",
    "####o+o+o+o+o+o+o+++###oo+o+o###o+o+o+o+o+o+o+o+o+++###################oooo+o+o+ooo+o+o+o+o+o+++o###############o+++o+o+o+#####..",
    "#####o+ooo+ooo+ooo+o###o+o+o+###oo+ooo+o+o+o+o+o+o####################oooo+ooo+ooo+ooo+ooo+ooo+######ooooooo#####o+o+o+oo#####...",
    "#####+o+++o+++o+++o+###o++o++###o+o+++o+++o##+o++####################ooo++o+++o+++o+++o+++o+++#####ooooooooooo####o++#o++#####...",
    "#####o+o+o+o+o+o+o+o###o+o+o+####o+o+o+#######+o#####ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o###ooooo+o+o+o+oo########o+####....",
    "#####+o+o+o+o+o+o++####oo+o+o################++####oooooooooooooooooooo+o+++o+++o+++o+o+o+o+o###ooooo+o+o+o+o++oo######+o####....",
    ".####o+o+o+o+o+o+o+###oo+o+o+o#############ooo+###oooo+o+o+o+o+o+o+o+o+o+o+#######+o+o+o+o+o####oo+o+o+o+o+o+o+ooo####oo####.....",
    ".#####o+++o+++o+++o+#ooo++o+++oo########ooooo+o###oo++o+++o+++o+++o+++o++##########+++o+++o+###oo+o+++o+++o+++o+++o##ooo###......",
    ".#####+o+o+o+o+o+o+ooooo+o+o+o+ooooooooooooo+o###ooo+o+o+o+o+o+o+o+o+o+o############+o+o+o+####ooo+o+o+o+o+o+o+o+o+oooo###.......",
    "..#####+o+o+o+o+o+o+ooo+o+o+o+o+ooooooooo+o+o+###oo+o+o+o+o+o+o+o+o+o+######ooooo##oo+o+o++###ooo+o+o+o+o+o+o+o+o+o+oo###........",
    "..######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o+o+o+o+o+o+o+o+o+o+####ooooooooooooo+o+o+###oo+o+o+o+o+o+o+o+o+o+#####.........",
    "...######+o+++o+++o+++o+++o####+++o+++o+++o+++o#ooo+++o+++o+++o+++o+####ooooo+o+++oo++o+++o###o+++o+++o+++o+++o+++o#####.........",
    "....######+o+o+o+o+o+o+o+##########o+o+o+o+o#o+ooo+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+###oo+o+o+o+o+o+o+o+o+o#####..........",
    ".....#######o+o+o+o+o+#########################+o+o+o+o+o+o+o+o+o++####oo+o+o+o+o+o+o+o+o++###o+o+o+o+o+o+o+o+o+o######..........",
    "......############################################+o+o+o+o+o+o+o+o+###oo+o+o+o+o+o+o+o+o+o+###oo+o+o+o+o+o+o+o+o######...........",
    ".......#####################..#####################+++o+++o+++o+++o###oo++o+++o+++o+++o+++o###o+++o+++o+++o+++o######............",
    "........##################.......############.######+o+o+o+o+o+o+o+###oo+o+o+o+o+o+o+o+o+o+####o+o+o+o+o+o+o+#######.............",
    "..........##############.......................######+o+o+o+o+o+o++###o+o+o+o+o+o+o+o+o+o+++###+o+o+o+o+o+o########..............",
    ".............########...........................######+o+o+o+o+o+o+###oo+o+o+o+o+o+o+o+o+o+oo#oo##################...............",
    ".................................................#######++o+++o+++o###o+++o+++o+++o+++o+++o++ooo#################................",
    "..................................................##########+o+o+o+o#ooo+o+o+o+o+o+o+o+o+o+##oo################..................",
    "....................................................##############++ooo+o+o+o+o+o+o+o+o+o+##################.....................",
    ".....................................................###############+o###o+o+o+o+o+o+o+########.##########.......................",
    ".......................................................####################+++o+++o+##########...................................",
    ".........................................................####################################....................................",
    "................................................................#....######################......................................",
    ".......................................................................##################........................................",
    ".........................................................................#############...........................................",
    "..............................................................................###................................................"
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

  const { abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,light=t*3.2-16;
    paint(stem);
    paint(brain,0,0,(x,y,c)=>{
      const d=abs(light-x-y*.24);
      if(t<47&&c==='+'&&d<12&&(d<5||((x+y)&1)===0)) c='o';
      dot(x,y,c);
    });
    return canvas;
  };
})();
return brain_mono;
},
function(){
const lungs_mono = (() => {
  // 肺　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lobes = { x: -2, y: 8, rows: [
    "..........................................#######...........................#######..........................................",
    "........................................###########.......................###########........................................",
    "......................................###############...................###############......................................",
    "....................................##################.................##################....................................",
    "...................................##########o#########...............#########o##########...................................",
    ".................................########oo#ooo#oo######.............#######ooo#ooo#########.................................",
    "................................#######o#o#o#o#o#o#######...........#######o#o#o#o#o#o#######................................",
    "...............................######oooooooooooooo######...........######oooooooooooooo######...............................",
    "..............................#######o#o#o#o#o#o#o########.........######o#o#o#o#o#o#o#o#######..............................",
    ".............................#######ooo#ooo#ooo#ooo#o#####.........#####o#o#ooo#ooo#ooo#oo######.............................",
    ".............................######o#o#o#o#o#o#o#o#o#######.......#####o###o#o#o#o#o#o#o#o######.............................",
    "............................#####oooooooooooooooooo#o######.......######o#oooooooooooooooooo#####............................",
    "...........................######o#o#o#o#o#o#o#o#o###o#####.......#######o#o#o#o#o#o#o#o#o#o######...........................",
    "..........................######ooo#ooo#ooooooo#ooo#o#o####.......####o#o#o#ooooooooooo#ooo#oo#####..........................",
    ".........................######o#o#o#ooooooooooo#o#o########.....######o###o#ooooooooooo#o#o#o######.........................",
    "........................######ooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooo######........................",
    ".......................######o#o#o#ooooooo#o#ooooo###o######.....########o#ooooo#o#ooooooo#o#o#o######.......................",
    "......................######ooo#ooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooo#ooo#o######......................",
    "......................#####o#o#o#ooooooo#ooo#ooooo#o###o####.....######o###ooooo#ooo#ooooooo#o#o#o#####......................",
    ".....................#####ooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooo#####.....................",
    "....................#####o#o#o#ooooo#o#o#o#o#o#oooo##o######.....####o###ooooo#o#o#o#o#o#ooooo#o#o#o#####....................",
    "...................#####ooo#ooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooo#ooo#o#####...................",
    "...................######o#o#ooooooo#ooo#ooo#ooooooo###o####.....######o##oooooo#ooo#ooo#ooooooo#o#o######...................",
    "..................#####oooooooooooooooooooooooooooo#o#o#####.....#####o#o#oooooooooooooooooooooooooooo#####..................",
    ".................######o#o#ooooo#o#o#o#o#o#o#o#oooo##o######.....####o###ooooo#o#o#o#o#o#o#o#ooooo#o#o######.................",
    "................######o#ooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooo#ooo######................",
    "................#####o#o#o#ooooo#ooo#ooo#ooo#ooo#o#o########.....######o###o#ooo#ooo#ooo#ooo#ooooo#o#o#o#####................",
    "...............#####ooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooooo#####...............",
    "...............######o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o######.....####o###o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######...............",
    "..............######ooo#ooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooo#oo#####..............",
    "..............#####o#o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o########.....######o###o#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#####..............",
    ".............#####ooooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooooooo#####.............",
    "............#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o######.....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####............",
    "............#####oo#ooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooo#ooo######............",
    "...........######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o########.....######o###o#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o######...........",
    "...........#####ooooooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooooooooo#####...........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........######ooo#ooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooo#ooo#oo#####..........",
    ".........######o#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o########.....######o###o#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#o#o######.........",
    ".........#####ooooooooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooooooooooo#####.........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "........######o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#####.....#####o#o#ooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo######........",
    "........#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####........",
    ".......#####o#ooooooooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooooooooooooo#####.......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".......#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.....#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#ooooooooooooooooooooooooooooooooooooo#o#o#####.....#####o#o#ooooooooooooooooooooooooooooooooooooooo#o####......",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".....#####ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######...######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.....",
    ".....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####...#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####ooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#####.#####o#o#o#ooooooooooooooooooooooooooooooooooooooo#oo####.....",
    "....#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######....",
    "....#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...#####o#ooo#ooo#ooooooooooooooooooooooooooooooooo#o#o#o###########o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#####...",
    "...######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...#####o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####...",
    "...####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...####oo#ooo#ooo#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####...",
    "..#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..",
    "..####ooooooo#ooo#ooo#ooooo#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "..#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####ooooooo#ooo#ooo#ooo#ooo#ooooo#o#ooo#ooo#ooo#o#o#o#o#o#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o###o###########o###o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o###########o###o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#ooo#o#o#o#o###########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o####.######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####.#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o###o######.####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#####.#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####.#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####...####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####...#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######...######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###o###o###o###o###o###o########.....######o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o####.......####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o###########o###o#####.......#######o###############o###o###o###o###o###o###o###o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#####.........#####o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######o###o###o###o###o###o###################o###o######.........########o###o###############o###o###o###o###o###o###o#####",
    "######o#ooo#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o######...........######o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#ooo#o######",
    "#####o###o###o###o###o###############o###o###o##########.............########o###o###o###o###########o###o###o###o#o#o#######",
    "######o#ooo#o#o#o#o#o###########o#o#o#o#o#o############...............############o#o#o#o#o#o###########o#o#o#o#o#ooo#o######",
    "#######o###o###o###o###########o###o##################.................################o###o###o###########o###o###o###o#####",
    "######o#o#o#o#o#o#########o#o#o#o#o#################.....................#################o#o#o#o#o#########o#o#o#o#o#o######",
    "#####o###o###o###########o###o####################.........................##################o###o###o#######o###o###o#######",
    ".#####o#o#o#o#o#######o#o#o#o#################.................................#################o#o#o#o#######o#o#o#o#o#####.",
    ".######o###o#######o###o##################.........................................################o###o#######o###o###o####.",
    ".#####o#o#o#o#####o#o#o##############...................................................##############o#o#o#####o#o#o#o#####.",
    ".########o###o###o###o###########...........................................................#############o#######o###o######.",
    "..######o#o#o#o#o#o###########.................................................................###########o#o#o#o#o#o######..",
    "..#########o###o############.....................................................................##########o###o###o#######..",
    "...#######o#o#o###########.........................................................................###########o#o#o#######...",
    "....####################.............................................................................####################....",
    ".....#################.................................................................................#################.....",
    "......#############.......................................................................................#############......",
    "........#########...........................................................................................#########........"
  ] };

  const bronchi = { x: 9, y: -1, rows: [
    "...........................................#################...........................................",
    "..........................................###################..........................................",
    ".........................................###oooooooooooo#o####.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    ".........................................##ooooooooooooo#o#o##.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    "..........................................###################..........................................",
    "..........................................###################..........................................",
    ".........................................###oooooooooooo#o####.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    ".........................................##ooooooooooooo#o####.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    "..........................................###################..........................................",
    "..........................................###################..........................................",
    ".........................................###oooooooooooo#o####.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    ".........................................##ooooooooooooo#o#o##.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    "..........................................###################..........................................",
    "..........................................###################..........................................",
    ".........................................###oooooooooooo#o####.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    ".........................................##ooooooooooooo#o####.........................................",
    ".........................................###o#o#o#o#o#o#o#####.........................................",
    "..........................................###################..........................................",
    "..........................................###################..........................................",
    ".........................................###oooooooooooo#o####.........................................",
    "............................###..........###o#o#o#o#o#o#o#####..........###............................",
    "...........................#####.........##ooooooooooooo#o#o##.........#####...........................",
    "..........................#######........###o#o#o#o#o#o#o#####........#######..........................",
    ".........................###ooo###........###################........###ooo###.........................",
    ".........................###ooo###........###################........###ooo###.........................",
    ".........................###ooo###.......###oooooooooooo#o####.......###ooo###.........................",
    ".........................###ooo###.......###o#o#o#o#o#o#o#####.......###ooo###.........................",
    ".........................###ooo###.......##ooooooooooooo#o####.......###ooo###.........................",
    "....................####.###ooo###.......###o#o#o#o#o#o#o#####.......###ooo###.####....................",
    "...................#########ooo###........###################........###ooo#########...................",
    "..................##########ooo###........#########o#########........###ooo##########..................",
    "..................###oo#####ooo###.......###oooooooooooo#o####.......###ooo#####oo###..................",
    "..................####ooo###ooo###......####o#o#ooooooo#o######......###ooo###ooo####..................",
    "...................#####ooo#ooo###.....####ooooooooooooo#o#o####.....###ooo#ooo#####...................",
    "....................######ooooo###....######o#ooooooooooo########....###ooooo######....................",
    ".....................#######oooo###..####oo###ooooo#ooooo###oo####..###oooo#######.....................",
    ".........###...........#####oooo########oooooooooo###oooooooooo########oooo#####...........###.........",
    "........#####............####ooo#######oooooooooo#####oooo#ooooo#######ooo####............#####........",
    ".......#######............###oooo#####ooooo#oooo#######oooo#ooooo#####oooo###............#######.......",
    "......###ooo###...........###oooo###oooooo#oooo####.####oooo#oooooo###oooo###...........###ooo###......",
    "......###oooo###...........###ooo##oooooo#oooo####...####oooo#oooooo##ooo###...........###oooo###......",
    "......###ooooo###..........###oooooooooooooo#####.....#####oooooooooooooo###..........###ooooo###......",
    ".......###ooooo#########...###ooooooo#ooooo#####.......#####ooooo#ooooooo###...#########ooooo###.......",
    "........###ooooo###############ooooo#ooooo#####.........#####ooooo#ooooo###############ooooo###........",
    ".........###ooooo#############ooooo#ooooo####.............####ooooo#ooooo#############ooooo###.........",
    "..........###ooooooooooo#####ooooo#ooooo####...............####ooooooooooo#####ooooooooooo###..........",
    ".........#####ooooooooooooooooooo#oooo#####.................#####oooo#ooooooooooooooooooo#####.........",
    ".......########ooooooooooooooooo#oooo#####...................#####oooo#ooooooooooooooooo########.......",
    ".....#######oo########ooooooooo#oooo#####.....................#####oooo#ooooooooo########oo#######.....",
    "....######ooo#############oooo#oooo####.........................####ooooooooo#############ooo######....",
    "...#####ooo##############oooo#oooo####...........................####oooo#oooo###############oo#####...",
    "...###oo#######......####ooo#oooo####.............................####oooo#ooo####......#######oo###...",
    "...###########.......###ooo#oooo####...............................####oooo#ooo###.......###########...",
    "....########........####ooooooo####.................................####ooooooo####.........#######....",
    "...######..........####oooo#ooo###...................................###ooo#oooo####..........######...",
    "..#####...........####oooo#ooo####...................................####ooo#oooo####...........#####..",
    ".#######..........###oooo#oooo###.....................................###oooo#oooo###..........#######.",
    "###ooo###........####oooooooo####.....................................####oooo#ooo####........###ooo###",
    "###oooo###.......###ooo#oooo####.......................................####oooo#ooo###.......###oooo###",
    "###oooo###......####ooooooo####.........................................####ooooooo####......###oooo###",
    "###ooooo###....####oooo#ooo###...........................................###ooo#oooo####....###ooooo###",
    ".###oooo###....###oooo#ooo####...........................................####oooooooo###....###oooo###.",
    "..###oooo#####.###ooo#oooo###.............................................###oooo#ooo###.#####oooo###..",
    "..###ooooo#######ooo#ooooo###.............................................###ooooo#ooo#######ooooo###..",
    "...###ooooo######ooooooooo###....####.............................####....###ooooooooo######ooooo###...",
    "...###oooooooo###oooooooooo###..######...........................######..###oooooooooo###oooooooo###...",
    "....###ooooooooooooooooooooo###########.........................###########ooooooooooooooooooooo###....",
    ".....####oooooooooooooo#oooo######oo###.........................###oo######oooo#oooooooooooooo####.....",
    "......#####oooooooooooo#ooooo####oo####.........................####oo####ooooo#oooooooooooo#####......",
    ".......######ooooooooo###oooo###o#####...........................#####o###oooo###ooooooooo######.......",
    ".........######ooooooo####oooooo#####.............................#####oooooo####ooooooo######.........",
    "...........###ooooooo#####ooooo#####...............................#####ooooo#####ooooooo###...........",
    "..........####ooooooo#####oooo####...................................####oooo#####ooooooo####..........",
    "..........###ooooooo#######ooo###.....................................###ooo#######ooooooo###..........",
    "..........###ooooooo###.###ooo###.....................................###ooo###.###ooooooo###..........",
    ".........###oooooooo###.###ooo###.....................................###ooo###.###oooooooo###.........",
    ".........###ooooooo###..###ooo###.....................................###ooo###..###ooooooo###.........",
    "........####ooooooo###..###ooo###.....................................###ooo###..###ooooooo####........",
    ".......####ooooooo####..###ooo###.....................................###ooo###..####ooooooo####.......",
    "......#####ooooooo###...###ooo###.....................................###ooo###...###oooooooo####......",
    ".....####oo#ooooo####...###ooo###.....................................###ooo###...####ooooo#oo####.....",
    "....####oo##ooooo###....###ooo###.....................................###ooo###....###ooooo###o####....",
    "....###oo#####o#####....###ooo###.....................................###ooo###....#####o######o###....",
    "....###############.....###ooo###.....................................###ooo###.....###############....",
    ".....#############.......#######.......................................#######.......#######.#####.....",
    "......####....#...........#####.........................................#####...........#.....###......",
    "...........................###...........................................###..........................."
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
    const t=frame%54,breath=.5-.5*cos(t*PI/27);
    stretch(lobes,60,26,.96+.08*breath,.94+.1*breath);
    stretch(bronchi,60,0,.97+.06*breath,1+.06*breath);
    return canvas;
  };
})();
return lungs_mono;
},
function(){
const foot_mono = (() => {
  // 足　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const foot = { x: -4, y: 7, rows: [
    "...............................#########......................................................................",
    "........................######################................................................................",
    "....................##############################............................................................",
    ".................####################################.........................................................",
    "...............########################################.......................................................",
    "..............#############o#o#o#o#o#o#o#o#o#############.....................................................",
    ".............#########oooooooooooooooooooooooooo##########....................................................",
    ".............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########...................................................",
    "............####oooooooooooooooooooooooooooooooooooooo#####...................................................",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................................................",
    "............####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#####..................................................",
    "............####oo#ooo#o#o#o#ooooooooooooooooooooo#o#o######..................................................",
    "............####ooooooooooooooooooooooooooooooooooooooo#####..................................................",
    "............#####o#ooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######..................................................",
    "............####ooooooooo#ooo#ooooooooooooooooooooooooo#####..................................................",
    "............####oo#ooo#o#o#o#ooooooooooooooooooooo#o#o######..................................................",
    "............####ooooooooooooooooooooooooooooooooooooooo#####..................................................",
    "............#####o#ooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######..................................................",
    "............####ooooooooo#ooo#ooooooooooooooooooooooooo#####..................................................",
    "............####oo#ooo#o#o#o#ooooooooooooooooooooo#o#o######..................................................",
    "............####ooooooooooooooooooooooooooooooooooooooo#####..................................................",
    "............#####o#ooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######..................................................",
    "............####ooooooooo#ooooooooooooooooooooooooooooo#####..................................................",
    "............####oo#ooo#o#o#o#ooooooooooooooooooooo#o#o######..................................................",
    "............####ooooooooooooooooooooooooooooooooooooooo#####..................................................",
    "............#####ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######..................................................",
    "............####ooooo#ooo#ooooooooooooooooooooooooooooo#####..................................................",
    "...........#####oooooo#o#o#o#ooooooooooooooooooooo#o#o######..................................................",
    "...........#####ooooooooooooooooooooooooooooooooooooooo#####..................................................",
    "...........######ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o######..................................................",
    "...........#####ooooo#ooo#ooooooooooooooooooooooooooooo#####..................................................",
    "...........#####oooooo#o#o#o#ooooooooooooooooooooo#o#o#o#####.................................................",
    "...........#####oooooooooooooooooooooooooooooooooooooooo#####.................................................",
    "...........######ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o######................................................",
    "...........#####ooooo#ooo#ooooooooooooooooooooooooooooooo######...............................................",
    "...........#####oooooo#o#o#ooooooooooooooooooooooo#o#o#o#o######..............................................",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooo######.............................................",
    "...........######ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######............................................",
    "...........#####ooooo#ooo#ooooooooooooooooooooooooo#ooooooooo#######..........................................",
    "...........#####oooooo#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#######.........................................",
    "...........#####ooooooooooooooooooooooooooooooooooooo#ooooooooo########.......................................",
    "...........######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#o#########.....................................",
    "...........#####ooooo#ooo#ooooooooooooooooooooooooooooo#oooooooooo##########..................................",
    "...........#####oo#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o##########................................",
    "...........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.............................",
    "...........####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#o#o#o############..........................",
    "...........####oooooo#ooo#ooooooooooooooooooooooooooooooo#oooooooooooooooo#############.......................",
    "...........####ooo#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o##############....................",
    "...........####oooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooo##############.................",
    "..........#####o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#############...............",
    "..........#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############............",
    "..........#####ooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o############..........",
    ".........#####ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.........",
    ".........######o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    ".........#####ooo#ooo#ooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.......",
    "........#####o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o######......",
    "........####ooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".......######o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".......#####o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooooooooooooooooo#####....",
    "......#####o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#ooooooooooooooooooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    "......######oooooooooooo#oooo#o#oooooo#oooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooo#####...",
    ".....######o#o#o#o#o#o#o###o#o#########o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    ".....#####o#o#ooo#ooo#ooo#o##oooooo##oooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".....####o#o#o#o#o#o#o#o#o#o########oo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "....#####oo#ooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...#####o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "...####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "..######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooooooooooooooooooooooooooooooooo#####",
    ".######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooo#ooooooooooooooooooooooooo#####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "######o#o#o#o#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "####o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo####.",
    "#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    ".#####o#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "..#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...#####ooo#ooo###o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    "...########o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.....",
    "....######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....########o###o###############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".......########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######........",
    "........########o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    ".........############o###o###o###########################o###o###o###o###o###o###o###o###o###o######..........",
    "..........##################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "............#######################################################o###o###o###o###o###o##########............",
    "..............###########################.......######################o#o#o#o#o#o#o#o#o##########.............",
    "................#################......................######################o###o#############...............",
    ".....................#####................................####################################................",
    "..............................................................##############################..................",
    "...................................................................#######################....................",
    "........................................................................##############........................"
  ] };

  const big = { x: 76, y: 48, rows: [
    "................####################.............",
    "..........#############################..........",
    ".....####################################........",
    "...#################oooooooooooooo########.......",
    "..###########ooo#ooo#ooo#ooo#ooo#ooo#o#####......",
    ".#######oooooooooooooooooooooooooooooooo####.....",
    "###ooo#ooo#ooo#ooo#ooo#ooo#o###########oo####....",
    "###ooooooooooooooooooooooooooooooooooooooo####...",
    "###o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#oo####..",
    "###oooooooooooooooooooooo#oooooooooooooooooo###..",
    "###ooo#ooo#ooo#ooo#ooo#oo#oooooooooooooooo#o####.",
    "###oooooooooooooooooooooo#ooooooooooooooooooo###.",
    "###o#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#####",
    "###oooooooooooooooooooooo#ooooooooooooooooooo####",
    "###ooo#ooo#ooo#ooo#ooo#oo#oooooooooooooooo#oo####",
    "###oooooooooooooooooooooo#ooooooooooooooooooo####",
    "###o#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#####",
    "###oooooooooooooooooooooo#oooooooooooooooo#oo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#######ooooooo###o#####",
    "###oooooooooooooooooooooooooooooo########oooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oooooooooooooooo#ooooooooooooooooooooooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oooooooooooooooo#ooo#o#ooooooooooooooooooo###.",
    "###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########......",
    ".########################################........",
    "..######################################.........",
    "...##################################............"
  ] };

  const second = { x: 90, y: 63, rows: [
    "..................#######............",
    "............#################........",
    "........#######################......",
    ".....###########################.....",
    "...############oooooooooooo######....",
    "..#########ooo#ooo#ooo#ooo#oo#####...",
    ".######oooooooooooooooooooooooo####..",
    "###o#ooo#ooo#ooo#ooo#ooooooo#ooo###..",
    "###ooooooooooooooooooooooooooooo####.",
    "###ooo#ooo#ooo#ooo###o#ooo#ooo#oo###.",
    "###oooooooooooooooo#ooooooooooooo####",
    "###o#ooo#ooo#ooo#oo#oooooooooooo#####",
    "###oooooooooooooooo#ooooooooooooo####",
    "###ooo#ooo#ooo#ooo##oo#ooo#ooo#oo####",
    "###oooooooooooooooo#oooooooooo#oo####",
    "###o#o#o#o#o#o#o#o#o#####ooo###o#####",
    "###ooooooooooooooooooooo#####oooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oooooooooo#ooooooooooooooooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".###############################.....",
    "..#############################......",
    "...#########################........."
  ] };

  const third = { x: 87, y: 74, rows: [
    "..................#######............",
    "............#################........",
    "........#######################......",
    ".....###########################.....",
    "...#############ooo#ooo#ooo######....",
    "..########ooooooooooooooooooo#####...",
    ".######oo#ooo#ooo#ooo#ooo#ooo#o####..",
    "###ooooooooooooooooooooooooooooo###..",
    "####ooo#ooo#ooo#ooo#ooooooooooo#####.",
    "###oooooooooooooooo##oooooooooooo###.",
    "###oo#ooo#ooo#ooo#o#o#ooo#ooo#ooo####",
    "###oooooooooooooooo#ooooooooooooo####",
    "####ooo#ooo#ooo#ooo#ooooooooooo#o####",
    "###oooooooooooooooo#ooooooooooooo####",
    "###oo#ooo#ooo#ooo#o#o#ooo#ooo##oo####",
    "###ooooooooo#ooooooo#####oooo#ooo####",
    "####o#o#o#o#o#o#o#o#o#o#######o#o####",
    "###oooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oooooooooooooooooooooooooooooo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".###############################.....",
    "..#############################......",
    "...#########################........."
  ] };

  const fourth = { x: 82, y: 85, rows: [
    ".................########..........",
    "...........################........",
    "........#####################......",
    ".....#########################.....",
    "...###########oooooooooooo#####....",
    "..########oo#ooo#ooo#ooo#ooo####...",
    ".#####ooooooooooooooooooooooo####..",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "###oooooooooooooooooooooooooooo###.",
    "###o#ooo#ooo#ooo#o##oooooooo#oo####",
    "###ooooooooooooooo#oooooooooooo####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "###ooooooooooooooo#oooooooooooo####",
    "###o#ooo#ooo#ooo#o#ooooooooo#oo####",
    "###oooooooo#ooooooo####oooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "###oooooooooooooooooooooooooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "###o#o#o#o#o#o#o#o#o#o#o#######....",
    ".#############################.....",
    "..###########################......",
    "...########################........"
  ] };

  const little = { x: 76, y: 94, rows: [
    "..............########.........",
    "..........##############.......",
    ".......###################.....",
    "....#######################....",
    "...#########oo#ooo#ooo######...",
    "..#######oooooooooooooooo####..",
    ".#####oo#ooo#ooo#ooo#ooo#o####.",
    "###ooooooooooooooooooooooo####.",
    "###ooo#ooo#ooo#ooooooooooo#####",
    "###ooooooooooooo##ooooooooo####",
    "###o#ooo#ooo#ooo#ooo#ooo#oo####",
    "###ooooooooooooo#oooooooooo####",
    "###ooo#ooo#ooo#o#ooooooo#o#####",
    "###oooooo#ooooooo###ooo#ooo####",
    "###o#o#o#o#o#o#o#o#o###o#o#####",
    "###oooooooooooooooooooooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####ooo#ooo#ooo#ooo#ooo#oo####.",
    "###o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#######...",
    ".##########################....",
    "..########################.....",
    "...#####################......."
  ] };

  const bridge = { x: 64, y: 57, rows: [
    "....................ooooooo.........",
    "..............oooooooo#ooo#o........",
    "..........oooooooooooooooooooo......",
    ".......ooooooooooooooooooooo#oo.....",
    "......oooooooooooooooooooooooooo....",
    "...ooo#ooo#ooo#ooo#ooo#ooo#ooo#o....",
    "oooooooooooooooooooooooooooooooo....",
    ".ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo....",
    ".ooooooooooooooooooooooooooooooo....",
    ".o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o....",
    ".ooooooooooooooooooooooooooooooo....",
    ".ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo....",
    ".ooooooooooooooooooooooooooooooo....",
    ".o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o....",
    ".oooooooooooooooooooooooooooooo.....",
    "..oo#ooo#ooo#ooo#ooo#ooo#ooo#o......",
    "..ooooooooooooooooooooooooooo.......",
    "..#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o....",
    "..oooooooooooooooooooooooooooooooo..",
    "..#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    "..oooooooooooooooooooooooooooooooooo",
    "..#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#.",
    "..oooooooooooooooooooooooooooooooo..",
    "..#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o..",
    "...oooooooooooooooooooooooooooooo...",
    "...ooo#ooo#ooo#ooo#ooo#ooo#ooo#o....",
    "...oooooooooooooooooooooo#ooooooo...",
    "...o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#...",
    "...oooooooooooooooooo#ooooooooooo...",
    "...ooo#ooo#ooo#ooo#o#o#ooo#ooo#oo...",
    "...oooooooooooooooooooooooooooooo...",
    "...o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#...",
    "....ooooooooooooooooooooooooooooo...",
    "....oo#ooo#ooo#ooo#ooo#ooo#ooo#oo...",
    "....ooooooooooooooooooooooooooooo...",
    "....#o#o#o#o#o#o#o#o#o#o#o#o#o#o....",
    "....ooooooooooooooooooooooooooo.....",
    "....oo#ooo#ooo#ooo#ooo#ooo#ooo......",
    "....ooooooooooooooooooooooooo.......",
    "....#o#o#o#o#o#o#o#o#o#o#o#o........",
    "....o#ooo#ooo#ooo#ooo#ooo#oo........",
    ".....o#o#o#o#o#o#o#o#o#o#o#o........",
    ".....oo#ooo#ooo#ooo#ooo#ooo#........",
    ".....o#o#o#o#o#o#o#o#o#o#o#o........",
    ".....#ooo#ooo#ooo#ooo#ooo#o.........",
    ".....o#o#o#o#o#o#o#o#o#o#o#.........",
    ".....oo#ooo#ooo#ooo#ooo#ooo.........",
    ".....o#o#o#o#o#o#o#o#o#o#o#.........",
    ".....#ooo#ooo#ooo#ooo#ooo#..........",
    ".....o#o#o#o#o#o#o#o#o#o............",
    "........ooo#ooo#ooo#oo..............",
    "...........o#o#o#o#o................",
    "..............ooo#.................."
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
    const t=frame%48;
    paint(foot);
    [big,second,third,fourth,little].forEach((toe,i)=>{
      const lift=pulse(t,5+i,15+i,17+i*2,24+i*3);
      paint(toe,-R(2*lift),-R(lift*(10-i*.85)));
    });
    const bend=R(7*pulse(t,5,15,18,26));
    {
      const up=R(10*pulse(t,5,15,17,24));
      for(let x=60;x<=85;x++){
        const u=(x-60)/27;
        const y=R(49+u*(10-u*7)-u*up);
        stroke(x,y,x,y,2);
      }
      for(let x=60;x<=87;x++){
        const u=(x-60)/27;
        const y=R(49+u*(10-u*7)-u*up);
        for(let j=y+1;j<=72;j++) dot(x,j,shade(x,j,j<60?2:3));
      }
    }
    paint(bridge,0,-R(bend/2));
    return canvas;
  };
})();
return foot_mono;
}
]);
