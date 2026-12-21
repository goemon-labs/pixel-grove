window.pixelBatch("751-mono",[
function(){
const netcaster_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fisher = { x: -12, y: -3, rows: [
    "..........................................########..................................",
    "....................................####################............................",
    ".................................#########################..........................",
    "...............................##############################.......................",
    ".............................###########o#o#o#o#o#o#o##########.....................",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#########...................",
    "..........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    "........................#######o###o###oooooooooooooo##o###o#########...............",
    ".......................#####o#o#o#o#ooooooooooooooooooooo#o#o#o#######..............",
    "......................#####o#o#o#ooooooooooooooooooooooooooo#o#o#o######............",
    ".....................#####o#o#o#ooooooooo#o#o#o#o#o#ooooooooo#o#o#o######...........",
    "....................#######o##ooooooo##o###o###o###o###ooooooo#o###o######..........",
    "...##..............#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o####.........",
    "..######...........####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o####........",
    ".#########........####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####.......",
    "#############....######o#oooo##o###o###o###o###o###o###o###o###o###o###o######......",
    "####o###############o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".####o#o###########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "..####o#o#o#########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "..#####o#o#o#o########ooo##o###o###o###o###o###o###o###o###o###o###o###o###o#####...",
    "...###o#o#o#o#o#o####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...####o#o#o#o#o#o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o####..",
    "....####o#o#o#o###o###o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o####.",
    ".....####o#o###########o###o###o#################o#o#o#o#o#o#o#o#o#o#o#####o###o###.",
    ".....#####o#####o#####o#o#o#o#o###########ooooooooooooooooooooooooooooooooo###o#####",
    ".....####o###o#o#o#o###o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "......######ooooooooo###o#########oooooooooooooooo###################ooooooooo##o###",
    ".......######o#o#o#o###########o#o#o#o#o#o#################################o########",
    ".......#####ooooooooo######ooooooooooo##########################################o###",
    "........###o#o#o#o#o#o###o#o#o#o#o##################################################",
    "........####ooooooooo##oooooooo#####################################################",
    ".........####o#o#o#o###o#o#########################################################.",
    "........####ooooooooo##oo#############################oooooooooooooooooooooo######..",
    ".......######o#o#o#o##########################ooooooooooooooooooooooo#ooooooooo###..",
    "......####o#####o######################oooo#####ooooooooooooooooooo#####ooooooo###..",
    ".....####o#o######################oooooooo#######oooooooooooooooooo#####ooooooo####.",
    "....####o#o#o####################ooooooooo#######ooooooooooooooooo#######oooooo####.",
    "...####o#o######################ooooooooo#########oooooooooooooooo###ooo#oooooo####.",
    "...###o#o############ooo#######oooooooooo####ooo##oooooooooooooooo###ooo#oooooo####.",
    "..###o###############o#o#o#####oooooooooo####ooo##oooooooooooooooo###ooo#oooooo####.",
    ".###o##############ooooooooooo##ooooooooo####ooo##ooooooooooooooo#########ooooo####.",
    "###################oo###oo#ooo##oooooooo###########ooooooooooooooo#######oooooo####.",
    ".########.#########oo#oo###ooo##ooooooooo#########oooooooooooooooo#######oooooo####.",
    "..####....#########o###o#o#o#o##ooooooooo#########oooooooooooooooo#######oooooo####.",
    "...##.....########oooo#ooo##ooo##oooooooo#########oooooooooooooooo#######oooooo####.",
    "...........########ooo#ooo##oo##ooooooooo#########oooooooooooooooooooo##ooooooo###..",
    "...........########ooo#oooo#oo##oooooooooo#######oooooooooooooooooo#####ooooooo###..",
    "............#######o#o#o#o#o#o##oooooooooo#ooo###oooooooooooooooooooo#ooooooooo###..",
    "............#######ooooooooooo##ooooooooooo#####oooooooo####oooooooooooooooooo####..",
    ".............#######oo#ooo#oo##o#oo#oo#oooooo#ooooooooo##########ooooo#oo#oooo####..",
    "..............#######ooooooo#####o##o##oooooooooooooo###############o##o##oooo###...",
    "..............#########o#o####o#oo#oo#oooooooooooooo##################oo#oooo####...",
    ".............###########o####o#oo#oo#ooooooooooooo####o#ooooo#o#o#o###o#ooooo####...",
    "............################ooooooooooooooooooooo####o##oooooooooo#####ooooo####....",
    "...........####oooo#######oooooooooooooooooooooo####o#ooooooooooooo#o##ooooo####....",
    "...........####o#o#o######ooooooooooooooooooooo######oooo####oooo#######ooo####.....",
    "..........###oooooooo#####ooooooooooooooooooooo###o#ooooo#o#o#o#o#o#o####o####......",
    "..........###o#o#o#o#o#######ooooooooooooooooooo#####oo##o###o###o###o#######.......",
    ".........###oooooooooooo########ooooooooooooooooo###o#o#o#o#o#o#o#o#o#######........",
    ".........####o#o#o#o#o#o#o#########oooooooooooooo##########################.........",
    ".........###oooooooooooooooo##########oooooooooooo##ooo#o#o#o#o#o#o########.........",
    ".........####o#o#o#o#o#o#o#o#o##########oooooooooo###ooo#o###o###o#####o###.........",
    "........###ooooooooooooooooooooooo#########oooooooo###ooo#o#o#o#o####ooo####........",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o##########ooooo######o###########o#o####........",
    ".........###oooooooooooooooooooooooo###ooo#######ooo##o#o#o#o#o####oooooo###........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#################o#####o#o#o####........",
    ".........###oooooooooooooooooooooooooo#####oooo##################oooooooo####.......",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###############o#o#o#o#####.......",
    "..........###oooooooooooooooooooooooooo###########o######ooo###ooooooooooo###.......",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o###o#############o#o#o#o#o#o#o#o#o#o###.......",
    "...........###ooooooooooooooooooooooooo##ooooo########oooooooooooooooooooo####......",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o####......",
    "............###ooooooooooooooooooooooooo##ooooooooo###oooooooooooooooooooo####......",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o#o#o#o#o####......",
    ".............###ooooooooooooooooooooooo##oooooooo#o###ooooooooooooooooooooo###......",
    ".............####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o####......",
    ".............####oooooooooooooooooooooo##oooooo#######ooooooooooooooooooooo###......",
    ".............######o#o#o#o#o#o#o#o#o#o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#####.....",
    ".............#####oooooooooooooooooooo##ooooooooo#o###ooooooooooooooooooooo####.....",
    ".............######o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####.....",
    ".............###o###ooooooooooooooooo##ooooooooooooo###oooooooooooooooooooo####.....",
    "............#####o###o#o#o#o#o#o#o#o###o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#####.....",
    "............####ooo###ooooooooooooo###oooooooooo###o###oooooooooooo#######o####.....",
    "............#############o#o#o#o#########o#o#o#########o#o#o#########o#o###o###.....",
    "............####ooo#o#######o######oooo#oooooooo###o###oooooo#ooooooooooo#oo###.....",
    "............###o#o#ooooo#########ooo#o###o#o#o#o###o###o#o#o###o#o#o#o#o###o###.....",
    "............###oooo#o#o#o#o###o#ooooooo#oooooooooooo###oooooo#ooooooooooo#oo###.....",
    "............###o#o#o###o###o###o###o#o###o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o###.....",
    "............###oooo#o#o#o#o#o#o#o#ooooo#ooooooooo#oo###ooooooo#ooooooooooo#o###.....",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###.....",
    "...........####oooo#o#o#o#o#o#o#o#ooooo#ooooooo########ooooooo#ooooooooooo#o###.....",
    "...........####o#o#o#######################o###o###o###o#o#o#o#############o###.....",
    "...........###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo####.....",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####.....",
    "............####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo####.....",
    ".............####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#o####......",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo###......",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o####......",
    "................#############################################################.......",
    ".................###########################################################........",
    "..................#########################################################.........",
    "..................###########################################################.......",
    ".................#############################...#############################......",
    "................#######ooooooooooo#############.#######ooooooooooo#############.....",
    "................######oooooooooooooo###########.######oooooooooooooo###########.....",
    "...............########ooooooooooooooo#################ooooooooooooooo##########....",
    "...............###################ooooo###########################ooooo#########....",
    "...............#####################oo##############################oo##########....",
    "...............#################################################################....",
    "...............#####ooooooooooooooooooooooo#########ooooooooooooooooooooooo#####....",
    "................###############################.###############################.....",
    "................###############################.###############################.....",
    ".................#############################...#############################......",
    "..................###########################.....###########################.......",
    "....................#######################.........#######################........."
  ] };

  const hand = { x: -11, y: -11, rows: [
    "...........#...........",
    ".......#########.......",
    ".....#############.....",
    "....#######o#######....",
    "...#####ooooooo#####...",
    "..####ooooooooooo####..",
    "..###oooooo##ooooo###..",
    ".####oooooooo##ooo####.",
    ".###ooooooooooo##oo###.",
    ".###oooooooooooo#oo###.",
    ".###oooooooooooo##o###.",
    "###oooooooooooooo#oo###",
    ".###ooooooooooooo#o###.",
    ".###o#ooooooooooooo###.",
    ".##ooo#oooooooooooo###.",
    ".###o#o#oooooooooo####.",
    "..###ooo#ooooooooo###..",
    "..####o#o#o#o#o#o####..",
    "...#####oo#ooo#o####...",
    "....######o#o######....",
    ".....#############.....",
    ".......#########.......",
    "...........#..........."
  ] };

  const sink = { x: -7, y: -7, rows: [
    ".......#.......",
    "....#######....",
    "...#########...",
    "..##o#o#o####..",
    ".##o#ooo#o####.",
    ".###ooo#o#####.",
    ".##ooooooo####.",
    "####o#o#o#o####",
    ".####ooo#o####.",
    ".###o###o#oo##.",
    ".####o#o#oo###.",
    "..#######o###..",
    "...#########...",
    "....#######....",
    ".......#......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 28, 1, 1);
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
    const k=(frame%64+24)%64,cast=pulse(k,7,23,36,58),wave=pulse(k,6,14,15,26);
    const x=51+R(33*cast),y=62+R(6*cast-25*wave),width=8+19*cast;
    const hx=37+R(25*cast),hy=74-R(16*wave+4*cast);
    paint(fisher);
    stroke(20,66,hx,hy,10);
    stroke(20,65,hx,hy-1,7,'o');
    stroke(20,70,hx,hy+4,1);
    stroke(hx,hy,x,y,3);
    stroke(hx,hy,x,y,1,'o');
    paint(hand,hx,hy);
    function rim(j,s){
      const v=(j-3)/3;
      return [x+R(v*width*s),y+R((33-v*v*10)*s)];
    }
    for(const [c,w]of [['#',2],['o',0]])for(let j=0;j<=6;j++){
      stroke(x,y,...rim(j,1),w,c);
      if(j>0)for(const s of [.46,.74,1])stroke(...rim(j-1,s),...rim(j,s),w,c);
    }
    for(let j=0;j<=6;j++)paint(sink,...rim(j,1));
    if(k>=24&&k<37)for(let j=0;j<7;j++){
      const h=R(sin((k-24)*PI/12)*(8+j%3*6));
      disk(60+j*8,99-h,4);
      disk(60+j*8,98-h,2,'o');
    }
    return canvas;
  };
})();
return netcaster_mono;
},
function(){
const cuckoohouse_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const feet = { x: 9, y: 78, rows: [
    ".................#...............................#.................",
    "..............#######.........................#######..............",
    ".............#########.......................#########.............",
    "............#####o#####.....................#####o#####............",
    "............####o#o####.....................####o#o####............",
    "............###ooooo###.....................###ooooo###............",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###oo#ooo####...................###oo#ooo####...........",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###ooooooo###...................###ooooooo###...........",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###oo#ooo####...................###oo#ooo####...........",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###ooooooo###...................###ooooooo###...........",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###oo#ooo####...................###oo#ooo####...........",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###ooooooo###...................###ooooooo###...........",
    "...........###o#o#o#o###...................###o#o#o#o###...........",
    "...........###oo#ooo####...................###oo#ooo####...........",
    "...........###o#####o###...................###o#####o###...........",
    "...........#############...................#############...........",
    ".........#########o#######...............#########o#######.........",
    ".......#########ooooo#######...........#########ooooo#######.......",
    ".....#######o###o#o#o#o#######.......#######o###o#o#o#o#######.....",
    "...######oooo###oooooooooo######...######oooo###oooooooooo######...",
    "..######o#o#o#####o#o#o#o#o######.######o#o#o#####o#o#o#o#o######..",
    ".####oooooooo#####oooooooooooo#######oooooooo#####oooooooooooo####.",
    ".###o#o#o#o#o#########o#o#o#o#o#####o#o#o#o#o#########o#o#o#o#o###.",
    "###ooooooooo###ooo#####ooooooooo###ooooooooo###ooo#####ooooooooo###",
    ".###o#o#o#######o#o#######o#o#o#####o#o#o#######o#o#######o#o#o###.",
    ".####oo########ooooo########oo#######oo########ooooo########oo####.",
    "..##############o#o##############.##############o#o##############..",
    "...#######...###ooo###...#######...#######...###ooo###...#######...",
    ".....##......#########......##.......##......#########......##.....",
    "..............#######.........................#######..............",
    "...............#####...........................#####...............",
    ".................#...............................#................."
  ] };

  const house = { x: -7, y: -4, rows: [
    "...........................................########.............................................",
    "..........................................##########............................................",
    ".........................................############...........................................",
    "........................................###o#o#o#o####..........................................",
    ".......................................###o##oooooo####.........................................",
    "......................................###o#ooooooooo#####.......................................",
    ".....................................###o#ooooooooooo#####......................................",
    "...................................####o#ooooo#o#ooooo#####.....................................",
    "..................................####o##ooo##o###ooooo#####....................................",
    ".................................####o#ooooo#o#o#o#ooo#######...................................",
    "................................####o#ooooo#o#o#o#o#oo########..................................",
    "...............................####o###ooo#o#o#o#o#o####oo#####.................................",
    "..............................####o#o#####o###o###o####oooo#####................................",
    ".............................####o#ooo###o#o#o#o#o#####ooooo#####...............................",
    "............................####o#ooooo###o#o#o#o#o###o#ooooo#####..............................",
    "...........................####o#ooooo#o###o#o#o#o#o#o#o#ooooo######............................",
    "..........................####o#oooo##o#######o###o###o###o#ooo######...........................",
    ".........................####o#ooooo#o#o#o###o#o#o#o#o#o#o#o#ooo#o####..........................",
    "........................####o#ooooo#o#o#o#o###o###o#o#o#o#o#o#ooooo####.........................",
    ".......................####o#ooooo#o#o#o#o#o#o#####o#o#o#o#o#o#ooo######........................",
    "......................####o#oooo##o###o###o#####o#####o###o###o#o########.......................",
    ".....................####o#ooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o####oo####......................",
    "....................####o###ooo#o#o#o#o#o#o###o#o#o###o#o#o#o#o####oooo####.....................",
    "...................####o#o###o#o#o#o#o#o####oo#ooo#oo##o#o#o#o#####ooooo####....................",
    "..................####o#ooo###o###o###o#####o#o#o#o#o#####o#######o#oooo#####...................",
    ".................####o#ooooo###o#o#o#o####oo#ooo#ooo#oo####o#o###o#o#ooooo####..................",
    "................####o#ooooo#o###o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#ooooo####.................",
    "...............####o#ooooo#o#o###o#o####oo#####################o#o#o#o#ooooo####................",
    "..............####o#oooo##o###o###o###############################o###o#oooo#####...............",
    ".............####o#ooooo#o#o#o#o#####oo##########################o#o#o#o#ooooo#####.............",
    "............####o#ooooo#o#o#o#o#o###o#############################o#o#o#o#ooo#######............",
    "...........####o#ooo#o#o#o#o#o#o###oo##############################o#o#o#o#o#########...........",
    "..........####o#ooo###o###o###o###o#o#################################o###o####oo#####..........",
    ".........####o###ooo#o#o#o#o#o###ooo#################################o#o#o####oooo#####.........",
    "........####o#o###o#o#o#o#o#####o#o#################################o#o#o#####ooooo#####........",
    ".......####o#ooo###o#o#o#o#####ooo#o#################################o#o#####o#ooooo#####.......",
    "......####o#oooo######o#######o#o#o###########################################o##oooo#####......",
    ".....####o#ooo#o#o###o#o#####ooo#ooo#####################################o#o#o#o#ooooo#####.....",
    "....####o#ooo#o#o#o###o#####o#o#o#o#################################o#####o#o#o#o#ooooo#####....",
    "...####o#ooo#o#o#o#o#######ooo#ooo#o################################oo#####o#o#o#o#o#ooo#####...",
    "..####o#ooo###o###o#####o#o#o#o#o#o#################################o#o#######o###o###ooo#####..",
    ".####o#ooo#o#o#o#o#o###o#ooo#ooo#ooo#################################ooo#####o#o#o#o#o#ooo#####.",
    "####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#################################o#o#o#o###o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o################################oo#ooo#o###o#o#o#o#o#o#o####",
    "######o###o###o#####oooooooooooooooo################################ooooooooo#####o###o###o#####",
    "###o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#################################ooo#ooo#o###o#o#o#o#o#o####",
    "####o#o#o#o#o#######o###o###o###o###################################o###o###o#####o#o#o#o#o#####",
    "###o#o#o#o#o####oo#ooo#ooo#ooo#ooo#o################################oo#ooo#ooo#o###o#o#o#o#o####",
    "######o###o#####o#o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#####o###o#####",
    "###o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#################################ooo#ooo#ooo#oo####o#o#o###.",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#########################################o#o#o###o#o#####o#o####.",
    "###o#o#o#####o#ooo#ooo#ooo#ooo##########################################oo#oo###oo#######o#o###.",
    "######o#######o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o###o#o#######o####.",
    "###o#o#######ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####oo########o###.",
    "####o####.####o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o############.",
    "########..###o#oo###oo#ooo#ooo##########################################oo#oo###oo#####..#####..",
    ".######...####o#o###oooooooooooo#######################################oooooo###o#o####...###...",
    "..####....###ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oo####....#....",
    "...##.....####o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o####.........",
    "..........###o#oo###oo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#oo###oo#####.........",
    "..........####o#o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#########o###o#o####.........",
    "..........###ooo#####ooo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#oo##############oo####.........",
    "..........####o#o###o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###############o#o####.........",
    "..........###o#oo###oo#ooo#ooo#ooo#############ooo#ooo#ooo#ooo#ooo##############oo#####.........",
    "..........####o#o###o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o###############o#o####.........",
    "..........###ooo#####ooo#ooo#ooo#o######ooo####o#ooo#ooo#ooo#ooo#######ooo#######oo####.........",
    "..........####o#o###o#o#o#o#o#o#o#######ooo#####o#o#o#o#o#o#o#o#o######ooo######o#o####.........",
    "..........###o#oo###oo#ooo#ooo#ooo######ooo####ooo#ooo#ooo#ooo#oo######ooo######oo#####.........",
    "..........####o#o###o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#################o#o####.........",
    "..........###ooo####oooooooooooooo#############oooooooooooooooooo################oo####.........",
    "..........####o#o###o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o###############o#o####.........",
    "..........###o#oo####o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#################o#####.........",
    "..........####o#o###o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o###############o#o####.........",
    "..........###ooo#####ooo#ooo#ooo#oo###########oo#ooo#ooo#ooo#ooo#o###############oo####.........",
    "..........####o#o###o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###############o#o####.........",
    "..........###o#oo###oo#ooo#ooo#ooo#o##ooo####o#ooo#ooo#ooo#ooo#ooo###ooo####o###oo#####.........",
    "..........####o#o###o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#########o###o#o####.........",
    "..........###ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#####oo####.........",
    "..........####o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o###o#o####.........",
    "..........###o#oo###oo#ooo##o##o###ooo#ooo#ooo#ooo#o########oo#ooo#ooo#ooo##o###oo#####.........",
    "..........####o#o###o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###o###o#o####.........",
    "..........###ooo#####ooo##oo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#####oo####.........",
    "..........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.........",
    "..........###o#oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo#####.........",
    "..........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.........",
    "..........###ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo####.........",
    "..........####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.........",
    "..........###o#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#####.........",
    "..........####o#o###############################################################o#o####.........",
    "..........###ooo#################################################################oo####.........",
    "..........####o#o###############################################################o#o####.........",
    "..........###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.........",
    "..........#############################################################################.........",
    "...........###########################################################################..........",
    "............#########################################################################...........",
    ".............#######################################################################............"
  ] };

  const door = { x: 29, y: 23, rows: [
    "......####################......",
    "....########################....",
    "...##########################...",
    "..####o#o#o#o#####o#o#o#o#####..",
    ".###oooooooooo###ooooooooooo###.",
    ".###o#o#o#o#o#####o#o#o#o#o####.",
    "###o#oo##oo##o###ooo##oo##o#####",
    "####o#o#o#o#o#####o#o#o#o#######",
    "###o##o#ooo#oo###oooo#ooo###o###",
    "########o#o#o#####o#o#o#####o###",
    "###o#####oo##o###ooo##o###oo####",
    "####o#####o#o#####o#o#####o#o###",
    "###ooo####o#oo###oooo#####ooo###",
    "####o#o#####o#####o#####o#o#o###",
    "###o#oo######o###ooo###o##oo####",
    "####o#o#o#########o###o#o#o#o###",
    "###oooo#ooo######o####ooo#ooo###",
    "####o#o#o#o#########o#o#o#o#o###",
    "###o#oo##oo##o###o#o##oo##oo####",
    "####o#o#o#o#o#####o#o#o#o#o#o###",
    "###oooo#ooo#oo###oooo#ooo#ooo###",
    ".###o#o#o#o#o#####o#o#o#o#o####.",
    ".####oo##oo##o###ooo##oo##oo###.",
    "..####o#o#o#o#####o#o#o#o#####..",
    "...##########################...",
    "....########################....",
    "......####################......",
    "...............#................"
  ] };

  const bird = { x: 20, y: 9, rows: [
    "...........................#########..........................",
    "........................##############........................",
    "......................##################......................",
    ".....................####################.....................",
    "....................######o#o#o#o#o#o#####....................",
    "...................####o#o#o#o#o#o#o#o#####...................",
    "..................####o#ooo#ooooooo#ooo#####..................",
    ".................####o#o#o#ooooooo#o#o#o#####.................",
    "................####o#o#ooooooooo#o#o#o#o#####................",
    "...............####o#o#ooooo#o#o#o#o#o#o#o#####...............",
    "..............####o#ooooooo#ooo#ooo##oo#ooo####...............",
    "..............#####o#ooooo#o#o#o#o#####o#o#o####..............",
    "..............####o#o#ooo#o#o#o#o#######o#o#o###..............",
    "...##........####o#o#o#o#o#o#o#o#########o#o#####.............",
    "..####.......###ooo#ooo#ooo#ooo#####ooo##oo#######............",
    ".#######....#####o#o#o#o#o#o#o#o####ooo##o#########...........",
    "#########...####o#o#o#o#o#o#o#o#####ooo#####oo########........",
    "###o#######.#####o#o#o#o#o#o#o##############oo#o########......",
    "####ooo#########ooo#o#o#ooo#ooo##########o##oooooo########....",
    "###o#o#o#######o###########o#o#o#########o###o#o#o#o#######...",
    "####o#o#o#########o#o#o#o###o#o#############oooooooooo######..",
    "###o#o#o#o#######o###o###o#####o#########o##oo#ooo#ooo#o#####.",
    "####ooo#ooo###o#o#o#o#o#o#o#o###o#ooo###oo##oooooooooooooo####",
    "#####o#o#o#####o###o###o###o###o#o#####o#o###o#o#o#o#o#######.",
    "####o#o#o#o#o#o#o#o#ooo#o#o#o###o#o###o#oo##ooooooo#########..",
    "#####o#o#o###o###o#ooo###o###o###o#o#o#ooo##oo#o###########...",
    ".###ooo#o###o#o#ooooo#o#o#o#o#o#ooo#oooooo###############.....",
    ".####o#o###o###ooo#o###o###o#####o#o#oooooo##########.........",
    ".#####o###o#o#ooo#o#o#o#o#o#o#o#o#o#ooooooo#######............",
    "..###o#o#o###o###o###o###o###o###ooooooooooo#o###.............",
    "..####o###o#o#o#o#o#o#o#o#o#o##oooooooooooo#o####.............",
    "...########o###o###o###o###o##oooooooooooo#o#####.............",
    "...#########o#o#o#o#o#o#o#o##oooooooooooo#o#o###..............",
    "....#####o#######o###o######oooooooooooooo#o####..............",
    ".....###ooo#######o#o######oooooooooooooooo####...............",
    ".....####o#o#o###########ooooooooooooooo#o#####...............",
    "......####o#o#o#o#o#ooooooooooooooooooo#o#####................",
    ".......####o#o#o#o#o#o#ooooooooooooo#o#o#####.................",
    "........####ooo#ooo#ooo#ooo#ooooooo#ooo#####..................",
    ".........######o#o#o#o#o#o#o#o#o#o#o#######...................",
    "..........######o#o#o#o#o#o#o#o#o#o#######....................",
    "...........########o#o#o#o#o#o#o#########.....................",
    ".............#########o#ooo############.......................",
    "..............#######################.........................",
    "................##################............................",
    "...................############..............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 35, 1, 1);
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

  const { round:R, sin, PI, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,pop=pulse(t,13,20,35,45),open=pulse(t,5,14,45,53);
    const y=-R(14*sin(PI*max(0,min(1,(t-15)/15))));
    paint(feet,0,y);
    paint(house,0,y);
    stretch(door,32,35,1-open,1,0,y);
    if(pop>0){
      const x=R(39*pop);
      stroke(44,45+y,51+x,45+y,5);
      stroke(44,43+y,51+x,43+y,2,'o');
      stretch(bird,47,45,.4+.6*pop,pop,x,y);
      disk(49,76+y,6);
      stroke(46,78+y,51,78+y,1,'o');
    }
    return canvas;
  };
})();
return cuckoohouse_mono;
},
function(){
const chinchilla_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 169;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -9, y: 12, rows: [
    "......................##.........................................",
    "..................##########.....................................",
    "................###############..................................",
    "...............###################...............................",
    ".............#######o#o#o###########.............................",
    "............#####o#ooo#ooo#o#########............................",
    "...........#####o#o#o#o#o#o#o#o#o#####...........................",
    "..........####oo#ooo#ooo#ooo#ooo#oo#####.........................",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o####........................",
    "........####oo#ooo#ooo#ooooooooooo#ooo####.......................",
    ".......#####o#o#o#o#o#ooooooooo#o#o#o#o####......................",
    ".......###oo#ooo#ooooooooooooooooooo#ooo###......................",
    "......####o#o#o#o#ooooooooooooo#o#o#o#o#####.....................",
    ".....####o#ooo#ooooooooooooooooooooooo#oo####....................",
    ".....#####o#o#o#ooooooooooooooo#ooo#o#o#o####....................",
    "....#####ooo#ooooooooooooooooooooooooooo#o###....................",
    "....####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#####...................",
    "....###ooo#ooooooooooooooooooooooooooo#ooo####...................",
    "...#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o###...................",
    "...####o#ooooooooooooooooooooooooooooooo#oo###...................",
    "...###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...................",
    "...####ooo#ooooooooooooooooooooooooooo#ooo#####..................",
    "..####o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o####..................",
    "..####oo#ooooooooooooooooooooo#ooooooooo#oo####..................",
    "..####o#o#ooooooo#o#o###o#o#o#o#o#o#o#o#o#o####..................",
    "..#####ooooooooooooooo#ooooo#ooooooooo#ooo#####..................",
    "..####o#o#ooooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o####..................",
    "..####oo#ooooooooooo#ooooo#ooooooooo#ooo#oo###...................",
    "..####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...................",
    "..#####ooooooooooooo#ooo#ooooooooooooo#ooo####...................",
    "..####o#o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####...................",
    "...###oo#ooooooooo#ooooooooooooooooo#ooo#o####...................",
    "...###o#o#ooooooo###o#o#o#o#o#o#o#o#o#o#o####....................",
    "...####ooo#ooooooooooooooooooooooo#ooo#ooo###....................",
    "...#####o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o####....................",
    "...####o#ooooooooooooooooooooooooooo#ooo#####....................",
    "....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.....................",
    "....####oo#ooo#ooooooooo##oooooooo#ooo#o####.....................",
    "....####o#o#o#o#ooo#ooo##oo#ooo#o#o#o#o#####.....................",
    ".....####ooo#oooooooooo#oooooooo#ooo#oo####......................",
    ".....###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####......................",
    "....####oo#ooo#oooooo##ooooooo#ooo#ooo####.......................",
    "....####o#o#o#o#o#o#o#o#ooo#ooo#o#o#o####........................",
    "...####o#ooo#ooo##oo#ooooooooooo#ooo#####........................",
    "...###o#o#o#o#o#o###o#o#o#o#o#o#o#o#####.........................",
    "...####ooo#ooo#ooo##oooooooooo#ooo#o####.........................",
    "..####o#o#o#o#o#oo##ooo#ooo#o#o#o#o#o####........................",
    "..###ooo#ooo#ooo#ooooooooooo#ooo#ooo#####........................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........................",
    ".###oo#ooo#ooo#ooooooooooooooo#ooo#o####.........................",
    "####o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#####.........................",
    "#############ooo#ooooooooooo#ooo#ooo###..........................",
    ".#############o#o#o#o#o#o#o#o#o#o#o####..........................",
    "..###########o#ooooooooooooooo#ooo#####..........................",
    "...###########o#ooo#ooo#ooo#o#o#o#o####..........................",
    ".........####ooo#ooooooooooo#ooo#oo####..........................",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    ".........###oo#ooooooooooooooo#ooo#####..........................",
    ".........###o#o#o#o#ooo#ooo#o#o#o#o####..........................",
    ".........####ooo#ooooooooooooooo#ooo###..........................",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".........###oo#ooo#ooooooooooo#ooo#oo###.........................",
    ".........###o#o#o#o#ooooooo#o#o#o#o#o#####.......................",
    ".........####ooo#ooo#ooooooooooo#ooo#o########............####...",
    ".........#####o#o#o#o#ooo#o#o#o#o#o#o#o########################..",
    ".........####o#ooo#ooooooooooo#ooo#ooo#oo#######################.",
    ".........#####o#o#o#o#ooooo#ooo#o#o#o#o#o#o######################",
    "..........###ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "..........####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..........#####ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "...........###o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...........###oo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "...........#####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............###ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "............####o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".............####ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".............#####o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###.",
    "..............#####ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#oo###.",
    "...............#####o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o###.",
    "................#####ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo####.",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "....................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......................#########ooo#ooo#ooo#ooo#ooo#ooo#o#######..",
    "........................##########o#o#o#o#o#o#o#o#o###########...",
    "..........................###################################....",
    "............................###############################......",
    "...............................#######################...........",
    ".....................................#########..................."
  ] };

  const mouse = { x: 14, y: -4, rows: [
    "........................#.......................................................................",
    "..................#############.................................................................",
    "................#################...............................................................",
    "..............##########o##########.................................#...........................",
    "............#######o#o#o#o#o#o#######..........................###########......................",
    "...........#####ooo#ooo#ooo#ooo#o#####......................#################...................",
    "..........#####o#o#o#o###o#o#o#o#o#####...................#####################.................",
    ".........####ooooo###########ooooooo####.................######oo#ooo#ooo#######................",
    "........#####o#o#####ooooooo###o#o#o#####...............#####o#o#o#o#o#o#o#o#####...............",
    ".......#####ooo###oooooooooooo##ooo#oo####.............#####ooo#ooo#oo##ooo#oo####..............",
    "......#####o####oooooooooooooooo###o#o#####...........#####o#o#o#o#########o#o#####.............",
    ".....####ooo###oooooooooooooooooo##ooooo####.........#####ooo#oo##ooooooooo###oo####............",
    ".....####o####oooooooooooooooooooo###o#o####........#####o#o#o###o#ooooo#o#o###o#####...........",
    "....####ooo##oooooooooooooooooooooo#ooo#oo###......#####ooo#o##ooooooooooooooo##oo####..........",
    "....###o#o##oooooooo#o#o#o#o#ooooooo#o#o#o###......####o#o#o###ooooooooooooo#o###o####..........",
    "...###ooo##oooooooooooooooooooooooo###ooooo###....####ooo#oo#ooooooooooooooooooo##oo###.........",
    "...####o##oooooo#o#o#o#o#o#o#o#o#o#o###o#o####....###o#o#o###ooooo#o#o#o#ooooo#o###o###.........",
    "..###oo##ooooooooooooooooooooooooooo####ooo####..###ooo#ooo#ooooooooooooooooooooo#o#o###........",
    "..###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o###..####o#o#o#ooooo#o#o#o#o#o#ooooo#o#o####........",
    "..###oooooooooooooooooooooooooooooooo##ooooo########o#ooo##ooooooooooooooooooooooo#oo###........",
    ".####o##oooooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o###############o#o#o#o#o#o#o#o#o#ooooo###o###.......",
    ".###ooo#oooooooooooooooooooooooooooooo##ooo#o####o##############ooooooooooooooooooo#oo###.......",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#########o#o#o#o#o#ooooo###o###.......",
    ".###oooooooooooooooooooooooooooooooooo##ooooo##oooooooooooooooo######oooooooooooooo#o####.......",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#ooo###o###.......",
    ".###oooooooooooooooooooooooooooooooooo##ooo#o##oooooooooooooooooooooo####oooooooooo#oo###.......",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#####o#ooooo#o#o####......",
    "###oooooooooo#oooooooooooooooooooooooo##oooooo##oooooooooooooooooooooooo####ooooooo#o####.......",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###.......",
    ".###ooo#ooooo#oooooooooooooooooooooooo##ooo#o##oooooooooooooooooooooooooooo####oooo#oo###.......",
    ".####o##oooo###o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#####o###o###.......",
    ".###ooo#ooooo#oooooooooooooooooooooooo##ooooo##ooooooooooooooooooooooooooooooo###oo#o####.......",
    ".####o###ooooo###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######o###.......",
    ".###ooo##oooo#o#ooooooooooooooooooooo###ooo#o##ooooooooooooooooooooooooooooooooo####o###........",
    ".####o#o##ooo##o#o#o#o###o#o#o#o#o#o###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####........",
    "..###ooo###oooo#oooooo##oooooooooooo###ooooo##oooooooooooooooooooooooooooooooooooo##o###........",
    "..###o#o###o#o###o#o###o#o#o#o#o#o#o###o#o#o###ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#o#o#####.........",
    "..###oo#o###ooooo###ooooooooooooooo###o#ooo###oooooooooooooooo#######oooooooooooooo####.........",
    "...####o#o###o#o###o###o#o#o#o#o#o###o#o#o###ooo#ooo#ooo#ooo##########oo#ooo#ooo#o#o###.........",
    "...###ooooo##oooooo#o#o#oooooooooo##ooooooo##ooooooooooooooo###########ooooooooooooo###.........",
    "....###o#o#####o#o#o#o###o#o#o#o#####o#o#o##oo#ooo#ooo#ooo##############oo#ooo#ooo#o####........",
    "....####ooo####oooooooo#o#o#oooo####ooo#oo##ooooooooooooooo#############ooooooooooooo###........",
    ".....####o#o#####o#o#o#o###o#o#####o#o#o###o#ooo#ooo#ooo#o###############ooo#ooo#ooo####........",
    ".....####oooooo####oooooooo#o###oooooooo###ooooooooooooooo#######ooo#####ooooooooooooo###.......",
    "......#####o#o#o#######o#######o#o#o#o#####ooo#ooo#ooo#ooo#######ooo#####o#ooo#ooo#o#o###.......",
    ".......#####ooo#oo###########oo#ooo#oo###ooooooooooooooooo#######ooo#####ooooooooooooo###.......",
    "........#####o#o#o#o#o###o#o#o#o#o#o#####ooo#ooo#ooo#ooo##################oo#ooo#ooo#o###.......",
    ".........####ooooooooooooooooooooooo###ooooooooooooooooooo###############ooooooooooooo###.......",
    "........#######o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo###############o#ooo#ooo#ooo###.......",
    ".......#########ooo#ooo#ooo#ooo#o####ooooooooooooooooooooo###############oooooooooooooo###......",
    ".......######o#####o#o#o#o#o#o#####o#o#o#ooo#ooo#ooo#ooo#o###############o#o#ooo#ooo#o###.......",
    "......####o##ooo########o########oooooooooooooooooooooooooo#############oooooooooooooo###....##.",
    ".....####o###o#o#o#############o#o#o#o#ooo#ooo#ooo#ooo#ooo##############oooooooooooooo###..#####",
    ".....###o#o##ooooooooooo#ooooooooooooooooooooooooooooooooooo###########oooooooooooooo##########.",
    "....###o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo###ooo####oooooooooooo############..",
    "....###oo#o##oooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo#######ooooooooooo############....",
    "...####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oooooo#oooooooooooooo############....",
    "...###o#o#oo##ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooo##############...",
    "..#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#oooooooooooooooooooooooooo#############....",
    "..####ooo#ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o############....",
    "..###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oooooooooooooooooooooooo##ooooo#########.....",
    "..####o#o#oooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo#####.......",
    ".####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooo###o#oo#.........",
    ".###o#ooo#ooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oo#.........",
    ".####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#####.......",
    ".###o#o#o#ooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo####oo######.....",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooo####oooooo#########..",
    ".###o#ooo#ooooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#...#######.",
    ".####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooo#.......#####",
    "####o#o#o#ooooo#o#oo####ooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooo#..........##.",
    ".####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo##..............",
    ".###o#ooo#ooo#ooooooooo####oooooo#oooooooooooooooooooooooooooooooooooooooooooo##................",
    ".####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooooo####..................",
    ".###o#o#o#ooo#oooooooooooo####ooooo#ooooooooooooo#############ooooooo######.....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######o#o#########o########......................",
    ".###o#ooo#ooo#oooooooooooooooo#####oo#ooooooo###oooooooooooooo#######oo###......................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o###ooooooooooooo#o#o###o#o####......................",
    "..####o#o#o#o#ooooooooooooooooooooo#o#o#######ooooooooooooooooooo###oo###.......................",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooo#o###o###.......................",
    "..####ooo#ooo#ooooooooooooooooooooooo#ooooo##ooooooooooooooooooooo##oo###.......................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooooooo#o#o#o#######.......................",
    "...###o#o#o#o#ooooooooooooooooooooooo#o#ooo##oooooooooooooooo#oooo##o###........................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooo#ooo#ooo#ooo##oo#o######........................",
    "....###oo#ooooooooooooooooooooooooooo#ooooo###oooooooooooooo##ooo######.........................",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o###o###.........................",
    ".....###o#ooooooooooooooooooooooooooooooooooo####ooooooooooo#o####o###..........................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo########o########oo####..........................",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#############ooo####...........................",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo#ooooooooo###............................",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooo#oooooo###............................",
    "........#####o#o#o###############o#o#ooooooooooooooo###############.............................",
    ".........#####ooo######o#o########oooooooooooooooo######o#o##########...........................",
    "..........########oooooooooooo#o####oooooooooooo###ooooooooooo#o######..........................",
    "...........######ooooooooooooooooo###oooooooooo###ooooooooooooooooo####.........................",
    "............####oooooooooooooooo#oo###oooooooo###ooooooooooooooo#ooo####........................",
    "............###ooooooooooooooooooooo##oooooooo##ooooooooooooooooooooo###........................",
    "............###ooooooooooooooooo#o#o##oooooooo###ooooooooooooooo#o#o####........................",
    "...........###ooooooooooooooooooooooo##oooooo##ooooooooooooooooooooooo###.......................",
    "............###o#oooooooooooooo##ooo###ooooooo###ooooooooooooooo#ooo####........................",
    "............###oooooooooooooooo#oooo##ooo#oooo##oooooooooooooooo#oooo###........................",
    "............#####o#o#o#o#o#o#o###o#####o#o#ooo###o#o#o#o#o#o#o###o#o####........................",
    ".............####ooooooooooooo#ooo################ooooooooooooo#ooo####.........................",
    "..............#####o#ooo#ooo#o#o#####################ooo#ooo#oo#######..........................",
    "...............##########o####################..##########o##########...........................",
    ".................#################...#............#################.............................",
    "...................#############....................#############...............................",
    ".........................#................................#....................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 41, 1, 1);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, PI, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,roll=max(0,min(1,(t-13)/28)),tuck=pulse(t,6,16,38,50);
    const x=R(8*sin(roll*PI)),y=-R(tuck*(2+14*sin(roll*PI)**2));
    if(tuck<.96)stretch(tail,46,72,1-.7*tuck,1-.55*tuck,x,0);
    rotate(mouse,56,52,roll*2*PI,x,y);
    for(let j=0;j<14;j++){
      const seed=(j*7+t)%17;
      const dust=R(sin(seed*PI/17)*tuck*(8+(j%4)*8));
      const u=6+8*j,v=96+2*((j*7)%4)-dust;
      disk(u,v,j%3?2:4);
      disk(u,v-1,1,'o');
    }
    return canvas;
  };
})();
return chinchilla_mono;
},
function(){
const embertongs_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ember = { x: 58, y: 12, rows: [
    "............................##.................",
    "........................#######................",
    ".....................###########...............",
    "..................###############..............",
    "..............####################.............",
    "............#######################............",
    "...........################o#o######...........",
    "..........#############oo#ooo#o######..........",
    ".........############o#o#o#o#o#o######.........",
    "........#########oo#ooo#ooo#ooo#o######........",
    "........#######o#o#o#o#o#o#o#o#o########.......",
    ".......#######ooo#ooo#ooo#ooo#ooo########......",
    "......#######o#o#o#o#o#o#ooooo#o#o########.....",
    "......######ooo#ooo#ooooooooooo#ooo#######.....",
    ".....########o#o#o#ooooooooooooo#o#o#######....",
    ".....######oo#ooo#ooooooooooooooo#ooo#######...",
    "....#######o#o#o#ooooooooooooooooo#o#o#######..",
    "...#######o#ooooooooooooooooooooooo#ooo#######.",
    "...######o#o#ooooooooooo#o#o#ooooooo#o#o#######",
    "..######o#ooooooooooooooo#ooo#ooo#ooo#oo#######",
    "..#######ooooooooooooo#o#o#o#o#o#o#o#o#o#######",
    ".#######ooo#ooooooooooo#ooo#ooo#ooo#ooo#######.",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "#######oooo########oo#ooo#oo###oo#ooo#########.",
    "#######o#o#o#o#o#####o#o#o###o#####o#o########.",
    ".#######ooo#ooo#ooo##oo#ooo##oo###############.",
    "..#########o#o#o#o#o###o#o####o##############..",
    "...############ooooo##ooo######o######o######..",
    "....###############o###o#######o#####o#######..",
    ".....#############o#o###o#######o##oo########..",
    ".....##############o############oooo########...",
    "......############ooo############oo#########...",
    ".......############o#o######################...",
    "........############ooo####################....",
    ".........############o#o#o################.....",
    "..........###########ooooooo#############......",
    "..........#############o#o#o############.......",
    "...........##############oo#oo#########........",
    "............###############o#########..........",
    ".............#######################...........",
    "..............#####################............",
    "...............##################..............",
    "..................#############................",
    ".....................#########.................",
    ".........................####.................."
  ] };

  const upper = { x: 9, y: 13, rows: [
    "....................................................................#####...",
    "...............................................................###########..",
    "............................................................###############.",
    "..........................................................##################",
    ".........................................................##################.",
    ".......................................................###################..",
    "......................................................##########oo#######...",
    ".....................................................###########o#o######...",
    "....................................................##########oo#o######....",
    "...................................................#########o#o#o######.....",
    "..................................................#########ooo########......",
    ".................................................#########o#o########.......",
    "................................................#######o#ooo########........",
    "...............................................#######o#o#o########.........",
    "..............................................######oo#oo#########..........",
    "..............................................######o#o##########...........",
    ".............................................#####oo#o#########.............",
    ".............................................#####o#o#######................",
    "............................................#####o#o########................",
    "............................................####o#o########.................",
    "...........................................######oo########.................",
    "...........................................#####o##########.................",
    "..........................................#####ooo########..................",
    "..........................................####o#o#########..................",
    ".........................................#####oo##########..................",
    ".........................................#####o##########...................",
    "........................................####oo#o#########...................",
    ".......................................#####o#o##########...................",
    ".......................................####o#oo#########....................",
    "......................................######o###########....................",
    "......................................#####oo###########....................",
    ".....................................#####o#o##########.....................",
    ".....................................####ooo###########.....................",
    "....................................####o#o############.....................",
    "...................................#####oo############......................",
    "...................................#####o#o###########......................",
    "..................................#####o#o############......................",
    "..................................####o#o######o#####.......................",
    ".................................######oo#####oo#####.......................",
    "................................######o#o#####o######.......................",
    "................................#####ooo#####o######........................",
    "...............................#####o#o######o######........................",
    "...............................#####oo######o#######........................",
    "..............................######o#######o######.........................",
    "..............................####oo#o#####o#######.........................",
    ".............................#####o#o######o######..........................",
    "............................#####o#oo#####o#######..........................",
    "............................######o######oo######...........................",
    "...........................######oo######o#######...........................",
    "...........................#####o#o#####o#######............................",
    "..........................#####ooo######o#######............................",
    "..........................######o######o########............................",
    ".........................#####oo#######o#######.............................",
    "........................######o#o#####o########.............................",
    "........................#####o#o######o#######..............................",
    ".......................#####o#o######o########..............................",
    ".......................######oo#####oo#######...............................",
    "......................##############o########...............................",
    "......................######################................................",
    ".....................#######################................................",
    "....................########################................................",
    "...................#######o################.................................",
    "..................#####o#o#o#o#############.................................",
    ".................#####o#o#o#o#o###########..................................",
    "................#####o#o#o#o#o#o##########..................................",
    "...............#####o#o#o#o#o#o#o########...................................",
    "...............####o#o#o#o#o#o#o#o#######...................................",
    "..............####o#o#o#o#o#o#o#o#o######...................................",
    ".............####o#o#o#o#o#o#o#o#o######....................................",
    ".............###o#o#ooo#o#o#o#o#o#o#####....................................",
    "............###o#o#ooooo#o#o#o#o#o#o###.....................................",
    "............####o#ooooo#o#o#o#o#o#o####.....................................",
    "...........####o#ooooo#o#o#o#o#o#o####......................................",
    "...........###o#ooooo#o#o#o#o#o#o#o###......................................",
    "..........###o#o#ooo#o#o#o#o###o#o####......................................",
    ".........#####o#ooooo#o#o#o###o#o#o###......................................",
    "........#####o#ooooo#o#o#o###o#o#o###.......................................",
    "........####o#ooooo#o#o#o#o#o#o#o####.......................................",
    ".......####o#ooooo#o#o#o#o#o#o#o####........................................",
    ".......###o#o#ooo#o#o#o#o###o#o####.........................................",
    "......###o#o#ooooo#o#o#o###o#o#o###.........................................",
    ".....#####o#ooooo#o#o#o###o#o#o###..........................................",
    ".....####o#ooooo#o#o#o#o#o#o#o####..........................................",
    "....####o#ooooo#o#o#o#o#o#o#o####...........................................",
    "....###o#ooooo#o#o#o#o###o#o#####...........................................",
    "...###o#o#ooo#o#o#o#o###o#o#o###............................................",
    "..#####o#ooooo#o#o#o###o#o#o####............................................",
    "..####o#ooooo#o#o#o#o#o#o#o#####............................................",
    ".####o#ooooo#o#o#o#o#o#o#o#####.............................................",
    ".###o#ooooo#o#o#o#o###o#o######.............................................",
    ".####o#ooo#o#o#o#o###o#o######..............................................",
    ".###o#o#o#o#o#o#o###o#o#o#####..............................................",
    "###o#o#o#o#o#o#o#o#o#o#o#####...............................................",
    "####o#o#o#o#o#o#o#o#o#o######...............................................",
    ".####o#o#o#o#o#o###o#o######................................................",
    ".###o#o#o#o#o#o###o#o#######................................................",
    ".####o#o#o#o#o#o#o#o#o######................................................",
    ".###o#o#o#o#o#o#o#o#o######.................................................",
    "..###o#o#o#o#o#o#o#o######..................................................",
    "..####o#o#o#o#o#o#o######...................................................",
    "...####o#o#o#o#o#o######....................................................",
    "....####o#o#o#o#o####.......................................................",
    ".....###############........................................................",
    "......#############.........................................................",
    "........#########...........................................................",
    "............#..............................................................."
  ] };

  const lower = { x: -4, y: 28, rows: [
    ".......................................................................................................#.........",
    "......................................................................................................###........",
    ".....................................................................................................#####.......",
    "....................................................................................................#######......",
    "...................................................................................................#########.....",
    "...................................................................................................#########.....",
    "..................................................................................................##########.....",
    "..................................................................................................###########....",
    ".................................................................................................############....",
    ".................................................................................................#############...",
    "...............................................................................................###############...",
    "............................................................................................###################..",
    "..........................................................................................#####################..",
    "........................................................................................########################.",
    ".....................................................................................####################o######.",
    "...................................................................................#####################oo#######",
    "................................................................................#######################o#########",
    "..............................................................................######################o#oo#########",
    ".............................................................................######################o#o##########.",
    "..........................................................................######################ooo#oo#########..",
    ".........................................................................######################o#o#o##########...",
    ".......................................................................####################oo#ooo############....",
    "....................................................................#####################o#o#o#o############.....",
    "...................................................................###################o#ooo#oo#############......",
    ".................................................................####################o#o#o#o##############.......",
    "..............................................................####################ooo#ooo################........",
    ".............................................................####################o#o#o##################.........",
    "...........................................................###################o#ooo#o##################..........",
    ".........................................................####################o#o#o##################.............",
    ".......................................................###################ooo#oo##################...............",
    ".....................................................##################o#o#o#o#################..................",
    "...................................................##################oo#ooo##################....................",
    ".................................................##################o#o#o###################......................",
    "...............................................#################o#ooo#o##################........................",
    ".............................................##################o#o#o##################...........................",
    "............................................################ooo#ooo#################.............................",
    ".........................................################o#o#o#o#################................................",
    ".......................................################oo#ooo#o################..................................",
    ".................................##...###############o#o#o#o#################....................................",
    ".............................#######################ooo#oo################.......................................",
    "...........................######################o#o#o##################.........................................",
    "..........................########o############oo#ooo#################...........................................",
    "........................#####o#o#o#o#o#########o#o#################..............................................",
    ".......................#####o#o#o#o#o#o#########o################................................................",
    ".....................######o###o###o###o#######################..................................................",
    "....................######o#o#o#o#o#o#o#o###################.....................................................",
    "..................#####o#o#o#ooo#o#o#o#o#o################.......................................................",
    "................######o#o#o#ooooo#o#o#o#o#o#############.........................................................",
    "...............########o##oooooo###o###o#############............................................................",
    ".............#####o#o#o#ooooooo#o#o#o#o#o#o########..............................................................",
    "............#####o#o#o#ooooo#o#o#o#o#o#o#o#o####.................................................................",
    "..........######o#o#ooooooo#o#o#o#o#o#o#o#o###...................................................................",
    ".........######o###oooooo##o###o###o##########...................................................................",
    ".......#####o#o#o#ooooo#o#o#o#o#o#o#o#####o###...................................................................",
    "......#####o#o#o#ooooo#o#o#o#o#o#o#o#####o####...................................................................",
    ".....#####o#o#ooooooo#o#o#o#o#o#o#######o####....................................................................",
    "....#######o#ooooooo###o###o###o#######o#####....................................................................",
    "...#####o#o#ooooo#o#o#o#o#o#o#o#####o#o#####.....................................................................",
    "..#####o#ooooooo#o#o#o#o#o#o#######o#o#####......................................................................",
    "..####o#ooooooo#o#o#o#o#o#o#######o#o#####.......................................................................",
    ".######ooooo###o###o###o#######o###o#####........................................................................",
    ".###o#o#ooo#o#o#o#o#o#o#o#####o#o#o#####.........................................................................",
    ".####o#o#o#o#o#o#o#o#o#######o#o#o####...........................................................................",
    ".###o#o#o#o#o#o#o#o#o#######o#o######............................................................................",
    "###o###o###o###o###o#######o########.............................................................................",
    ".###o#o#o#o#o#o#o#o#####o#o#o#####...............................................................................",
    ".####o#o#o#o#o#o#######o#o######.................................................................................",
    ".###o#o#o#o#o#o#######o#o######..................................................................................",
    ".######o###o#######o###o#####....................................................................................",
    "..####o#o#o#o#o###o#o#o####......................................................................................",
    "..#####o#o#o#o#o#o#o######.......................................................................................",
    "...#####o#o#o#o#o#o######........................................................................................",
    "....#######o###o#######..........................................................................................",
    ".....#######o########............................................................................................",
    "......##############.............................................................................................",
    "........##########...............................................................................................",
    "............##..................................................................................................."
  ] };

  const rivet = { x: 26, y: 55, rows: [
    "...............#...............",
    "..........###########..........",
    "........###############........",
    ".......########o########.......",
    "......#####ooooooooo#####......",
    ".....####o#o#o###o#o#o####.....",
    "....####ooo#########ooo####....",
    "...####o###############o####...",
    "..####oo###############oo####..",
    "..###o##############o####o###..",
    ".####oo#####ooo####ooo##oo####.",
    ".####o#####ooooo##ooo####o####.",
    ".###oo####oooooooooo#####oo###.",
    ".####o####ooooooooo######o####.",
    ".###oo####oooooooo#######oo###.",
    "###o#######oooooo######o###o###",
    ".###oo######oooo######o##oo###.",
    ".####o######ooo######o###o####.",
    ".###oo#####ooo######o####oo###.",
    ".####o####ooo######o#####o####.",
    ".####oo##ooo######o#####oo####.",
    "..###o####o######o#######o###..",
    "..####o#########o#######o####..",
    "...####o#######o#######o####...",
    "....####ooo#########ooo####....",
    ".....####o#o#o###o#o#o####.....",
    "......######ooo#ooo######......",
    ".......########o########.......",
    "........###############........",
    "..........###########..........",
    "...............#..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 28, 1, 1);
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
    const t=frame%68,grip=pulse(t,6,19,51,59),lift=pulse(t,19,30,40,51);
    const y=-R(20*lift),gap=.21*(1-grip);
    paint(ember,0,y);
    rotate(upper,41,70,-gap,0,y);
    rotate(lower,41,70,gap,0,y);
    paint(rivet,0,y);
    if(lift>0)for(let j=0;j<4;j++){
      const f=(t+j*4)%16;
      const x=80+R(12*sin(j*2+f/5)),v=45+y+R(f*f/5);
      disk(x,v,3);
      disk(x,v-1,1,'o');
    }
    return canvas;
  };
})();
return embertongs_mono;
},
function(){
const samosa_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chutney = { x: -4, y: 37, rows: [
    "..................................#..................................",
    "........................#####################........................",
    "...................###############################...................",
    "................#####################################................",
    "..............##########o#o#o#o#o###o#o#o#o#o##########..............",
    "............#########o#o#####################o#o#########............",
    "..........########o###############o###############o########..........",
    ".........######o########oooooooooo#oooooooooo########o######.........",
    "........####o#o#####ooooo###################ooooo#####o#o####........",
    ".......####o#####oooo###########################oooo#####o####.......",
    "......####o####ooo######o#o#o#o#o#o#o#o#o#o#o######ooo####o####......",
    ".....####o####oo#######o###o###o###o###ooo#o###o#####oo####o####.....",
    "....####o###oo####o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o####oo###o####....",
    "...####o###oo####o###ooooooo#o###o#ooooooo###o###o######oo###o####...",
    "...###o###oo####o#o#ooooooooooooooooooooo#o#o#o#o#o#o####oo###o###...",
    "...####o##o####o##oooooooooooooooooooo#o###o###o###o######o##o####...",
    "..####o###o###o#ooooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o###o###o####..",
    ".####o###oo##o##oooo#o###o###o###o###o###o###o###o###o####oo###o####.",
    "######o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#######o##o####ooo#o###o###o###o###o###o###o###o###o###o##o##o#######",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######",
    ".######o#########o###o###o###o###o###o###o###o###o###o#######o#######",
    ".###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###.",
    ".########o#########o###o#o#o###o###o###o###o###o###o#######o###o####.",
    "..####o###o#######o#o#o#o#ooooo#o#ooooo#o#o#o#o#o#o#######o###o#####.",
    "..###o#o###o#########o###o###o#ooo###o###o###o###########o###o######.",
    "..####o#o###o#o#########o#o#o#o#o#o#o#o#o#o#o#########o#o###ooo####..",
    "...####o#o#####o#####################################o#####oo##o###..",
    "...#####o#oo######o###############################o######oooo#o####..",
    "....#####o#ooo#######o#o#####################o#o#########ooo#o#####..",
    "....####o#o#oooo########o#o#o#o#o###o#o#o#o#o#########o#ooo#o#####...",
    ".....######o#ooooo#################################o##oooooo######...",
    "......####o#o#ooooooo#o#######################o#o#o#ooooooo#o####....",
    "......#######o##ooooooo##o###o###o###o###o###o###o#ooooo#o#######....",
    ".......#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#####.....",
    "........###o###o###ooooooooooooo###o###o###oooooooooo##o###o###......",
    ".........###o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o####......",
    "..........###o###o###o###ooooooooooooooooooooooooo###o###o####.......",
    "...........#####o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o####........",
    "............#######o###o###o###o###o###o###o###o###o###o####.........",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..............#######o###o###o###o###o###o###o###o########...........",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "................#######o###o###o###o###o###o###o########.............",
    "..................########o#o#o#o#o#o#o#o#o#o#o#######...............",
    "...................##############o###o###o###########................",
    "......................#############################..................",
    "........................#########################....................",
    "...........................###################.......................",
    "................................#########............................"
  ] };

  const potato = { x: 38, y: 13, rows: [
    "...........................#............................",
    "..........................###...........................",
    ".........................#####..........................",
    "........................#######.........................",
    ".......................#########........................",
    ".......................####o####........................",
    "......................####o#o####.......................",
    "......................###o###o###.......................",
    ".....................###o#o#o#####......................",
    "....................#####o#o#o#####.....................",
    "....................####o#o#o#o####.....................",
    "...................######o###o######....................",
    "...................###o#o#o#o#o#o###....................",
    "..................###o#o#o#o#o#o#####...................",
    ".................#####o#####o#o#o#####..................",
    ".................####o#######o###o####..................",
    "................####o###ooo###o#o#o####.................",
    "................###o###o#ooo###o#o#o###.................",
    "...............###o##oooooooo###o#o#####................",
    "..............#######o#o#o#o#o###o#######...............",
    "..............#####oooooooooooo###o#o####...............",
    ".............####ooo#ooo#ooo#oo##o########..............",
    "............######ooooooooooooo############.............",
    "............#######o#o#o#o#o#o#####o#o#####.............",
    "...........#######ooo#ooooooooo###ooooo#####............",
    "...........####o##oo#o#o#ooo#o###ooo#ooo####............",
    "..........####o#o#ooooo#ooo#o##oooooooooo####...........",
    ".........####o#####o#o#o#o#o###o#o#o#o#o#o####..........",
    ".........###o#o#o#ooooooooo#oooooooooooooo####..........",
    "........#####o#o#############ooo#ooo#ooo#o#####.........",
    "........####o#o#o############oo#o#######oo#####.........",
    ".......######o###o###o###o###o#o#o#o#o###o######........",
    "......####o#o#o#o#o#o##ooooo##o#ooo#ooo#####o####.......",
    "......###o#o#o#o#o###ooo#ooo###o#ooo#o#o###o#####.......",
    ".....#####o#o#o#####oooooooooo#oooooooooo###o####.......",
    ".....####o###o#####o#o#o#o#o#o#o#o#o#o#o#####o###.......",
    "....####o#o#o##o#oooooooooooo###ooo#ooo#o###o#####......",
    "...####o#o#o##oo##oo#ooo#ooo#o###o#o#o#o###o#o####......",
    "...###o#o###oooo##o#oooo#ooooo##o#ooo#o#o###o#o###......",
    "...########o#o#o###o#########o###o###o#oo####o####......",
    "...###o###oooooo##oo#oo#oo########o#o#o###o#o#o###......",
    "...######ooo#ooo##o##o#o#o#o#############o#o#o#####.....",
    "...###o##oooooooo##oooooooooo###o#######o#o#o#o####.....",
    "...######o#o#o#o###o#ooo#o#o#####o###o###o###o#####.....",
    "...###o##oo#ooooo###ooo#ooo#o###o#o#o#o#o#o#o#o####.....",
    "..#######ooo#ooo###o#o#o#o#o#####o#####o#o#o#o#o####....",
    "..####o##oooooooo###ooooooo#o###o#######o#o#o#o#####....",
    "..#######o#o#o#o#o###o#o#o##o######o#o###o###o######....",
    "..####o##ooooooooo##o#o#o#ooo#####ooooo###o#o#o#o###....",
    "..#####o###############o##oo#####ooo#ooo###o#o#o####....",
    "..####o#o###############o######oooooooooo###o#o#o####...",
    "..###o###o#####################o#o#o#o#o#o###o#######...",
    "..####o#o#o##oo#oo####o###o#oooooooooooooo##o#o#o####...",
    "..###o#o#o###o#o#o#o###o#o###ooo#ooo#ooo#o###o#o#o###...",
    "..####o#o##oooooooooo###o#o##oo#oooooooooo##o#o#o####...",
    "..###o###o#o#ooo#o#o#####o###o#o#o#o#o#o#o###o###o####..",
    "..####o#o###ooo#ooo#o###o#o##o#oo#ooooo#o###o#o#o#####..",
    "..###o#o###o#o#o#o#o#####o#########o#o#o###o#o#o#o####..",
    ".#####o#o###ooooooo#o######ooooo####ooooo#o#o#o#o#o###..",
    ".####o###o###o#o#o##o##o###o#o#o#o###o#o#####o###o####..",
    ".#####o#o###o#o#o#ooo##o#oooooo#ooo#######o#o#o#o#o####.",
    ".####o#o#o#####o##oo##oo#o#ooo#o#o#########o#o#o#o#####.",
    ".#####o#o#o#####o####ooo#oooooooooo####ooo##o#o#o#o####.",
    ".####o###o###########o###o#o#o#o#o#####o#o###o###o#####.",
    ".###o#o#o#o#o#oo#ooooooo##o#ooo#o#o##ooooooo##o#o#o####.",
    ".####o#o#o#o###o#ooo#ooo###o#o#o##o##ooo#ooo###o#o#o####",
    ".###o#o#o#o#o##oo#oooooo##o#o#o#ooo##ooooooooo##o#o#####",
    ".####o###o#####o#o#o#o#o#####o##oo###o#o#o#o#o###o######",
    ".###o#o#o#o#o##oooo#ooooo#####o####ooooooooooo##o######.",
    ".####o#o#o#o#o#o#ooo#ooo#oo########o#ooo#ooo#o#o######..",
    "####o#o#o#o#o##oooooo#ooooo#o####oo#oooooooooo#######...",
    "#####o###o###o#o#o#o#o#o#o###o###o#o#o#o#o#o########....",
    "####o#o#o#o#o###############o#o##oooooooo#ooo####.......",
    "#####o#o#o#o#o#############o#o#o#ooo#ooo#ooo###.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo##.........",
    "#####o###o###o###o###o###o###o#################.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..........",
    ".################o#o#o#o#o#o#o###############...........",
    "..##################################....................",
    "...###############################......................",
    "..........######################........................",
    "......................########.........................."
  ] };

  const left = { x: 10, y: 2, rows: [
    "....................................................##........",
    "...................................................####.......",
    "..................................................######......",
    "................................................#########.....",
    "...............................................######o###.....",
    "..............................................#####ooo###.....",
    "............................................#####o###o####....",
    "...........................................#####ooo#oo####....",
    "..........................................#####o###o######....",
    ".........................................####oooo#o#o#o###....",
    "........................................###o#o#o###########...",
    ".......................................#####ooo#o#o#o#o####...",
    ".......................................####o#o#o#o#o#######...",
    "......................................####ooooooooo#o#oo###...",
    "......................................###o#o#o#o#o#####o###...",
    ".....................................####oo#ooo#ooo#o#o#####..",
    "....................................#####o#ooo#o#o#o###o####..",
    "....................................###oooooooooooo#o#o#o###..",
    "...................................####o#ooooooo#o##########..",
    "...................................###o#ooooooo#ooo#o#o#o###..",
    "..................................#####o#ooooo#o#o#o###o#####.",
    ".................................####oooooooooooooo#o#o#o####.",
    ".................................####o#ooooooo#o#o#######o###.",
    "................................####ooooooooooo#ooo#o#o#oo###.",
    "................................###o#ooooooo#o#o#o#o###o#o####",
    "...............................####oooooooooooooooooo#o#oo####",
    "..............................#####o#ooooo#o#o#o#o#o#####o####",
    "..............................###oo#ooooooo#ooo#o#o#o#o#oo####",
    ".............................####o#ooooooo#o#o#o#o#o###o#####.",
    ".............................###ooooooooooooooo#o#o#o#oo####..",
    "............................#####o#ooooo#o#o#o#o#o#########...",
    "............................####ooooooooooo#ooo#o#o#ooo###....",
    "...........................####o#ooooooo#o#o#o#o###o#o####....",
    "..........................####ooooooooooooooooo#o#o#o####.....",
    "..........................###o#ooooooo#o#o#o#o#####o####......",
    ".........................####oo#ooooooo#ooo#o#o#o#o####.......",
    ".........................####o#ooooooo#o#o#o###o#######.......",
    "........................###oooooooooooooooo#o#o#oo####........",
    ".......................####o#ooooooo#o#o#o###########.........",
    ".......................###o#ooooooo#ooo#ooo#o#o#oo####........",
    "......................#####o#ooooo#o#o#o#o#o###o#o####........",
    ".....................####oooooooooooo#o#ooooo#o#o#o####.......",
    ".....................####o#ooooooo#o#o###o#o#######o###.......",
    "....................####ooooooooooo#o#o#o#o#o#o#o#o#####......",
    "....................###o#o#ooooo#o#o#o#o#o#o#o#o###o####......",
    "...................####oooooooooooooo#o#ooooooo#o#ooo####.....",
    "..................#####o#ooooo#o#o#o#o#o#o#o#o#######o###.....",
    "..................####o#ooooooo#ooo#ooo#ooo#ooo#o#o#oo####....",
    ".................####o#ooooooo#o#o#o#o#o#o#o#o#o###o#o#####...",
    ".................###ooooooooooooooooooooooooooooo#o#ooo####...",
    "................#####o#ooooo#o#o#o#o#o#o#o#o#o#######o#####...",
    "...............#####ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####....",
    "...............####o#ooooooo#o#o#o#o#o#o#o#o#o#o###o#o###.....",
    "..............####ooooooooooooooooooooooooooooo#o#ooo####.....",
    "..............###o#ooooooo#o#o#o#o#o#o#o#o#o#######o####......",
    ".............####oo#ooooooo#o#o#ooo#ooo#ooo#o#o#o#o#####......",
    ".............####o#ooooooo#o#o#o#o#o#o#o#o#o###o#o#####.......",
    "............####ooooooooo#o#o#o#o#ooooooooooo#o#ooo###........",
    "...........####o#ooooooo#o###o###o#o#o#o#o#######o####........",
    "...........###o#ooooooo#o#o#o#o#o#o#ooo#ooo#o#o#o####.........",
    "..........#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#####.........",
    "..........###oooooooooooo#o#o#o#o#ooooooo#o#o#oo####..........",
    ".........####o#ooooooo#o#o###o###o#o#o#o#######o###...........",
    "........####ooooooooooo#o#o#o#o#o#o#ooo#o#o#ooo####...........",
    "........###o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#o####............",
    ".......####oooooooooo#o#o#ooo#ooooooooo#o#o#ooo####...........",
    "......#####o#ooooooo#o###o#o#o#o#o#o#o#######o#o####..........",
    "......###oo#ooooooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o###..........",
    ".....####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#o###.........",
    "....####ooooooooooooooo#ooooooooooooooooooo#o#oooo####........",
    "....#####o#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#######o#####.......",
    "...#####ooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#####......",
    "...####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####......",
    "..####ooooooooooooooo#ooooooooooooooooooooooo#o#o#ooo####.....",
    "..#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####....",
    "..###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo####...",
    ".####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####..",
    ".####oooo#ooooooooooooooooooooooooooooooooooooooo#oooooo####..",
    ".####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "####ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "#####o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#####...",
    "####ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#oooo####....",
    "#####o#o#o###o#######o###o###o###o###o#######o###o#o#o####....",
    "####ooo#o#o#o#o#o#o#o#########o#o#o#####o#o#o#o#o#o#o####.....",
    "#####o#o###o###o###o###o###o#######o###o###o###o#o#o#####.....",
    ".###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####......",
    ".####o#o#o###o###o###o###o###o###o###o###o###o###o#o####......",
    ".####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####.......",
    "..#####o#o#o###o###o###o###o###o###o###o###o###o#o#####.......",
    "...####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####........",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".....########oo######################################.........",
    "......##############################################..........",
    ".......############################################...........",
    ".........#########################################............"
  ] };

  const right = { x: 53, y: 2, rows: [
    "..........##...................................................",
    ".........#####.................................................",
    "........########...............................................",
    ".......############............................................",
    ".......#####o########..........................................",
    ".......####ooo########.........................................",
    "........####o#o#o######........................................",
    "........###o#ooo#oo#####.......................................",
    "........####o#o#o#o#o####......................................",
    "........####oo#ooo#ooo####.....................................",
    ".........###o#o#o#o#o#o###.....................................",
    ".........####ooo#ooo#oo####....................................",
    ".........###o#o#o#o#o#o####....................................",
    ".........####o#ooo#ooo#oo###...................................",
    ".........#####o#o#o#o#o#o####..................................",
    "..........###ooo#ooo#ooo#o####.................................",
    "..........####o#o#o#o#o#o#####.................................",
    "..........#####ooo#ooo#ooo#####................................",
    "..........####o#o#o#o#o#o#o####................................",
    "..........####oo#ooo#ooo#ooo####...............................",
    "...........###o#o#o#o#o#o#o#o####..............................",
    "...........####ooo#ooo#ooo#oo####..............................",
    "...........#####o#o#o#o#o#o#o#####.............................",
    "...........####o#ooo#ooo#ooo#oo###.............................",
    "............####o#o#o#o#o#o#o#o####............................",
    "............###ooo#ooo#ooo#o#o#o####...........................",
    "............####o#o#o#o#o#o###o#o###...........................",
    "...........####o#ooo#ooo#ooo#ooo#####..........................",
    "..........####o#o#o#o#o#o#o#o#o#o####..........................",
    "..........###o#ooooooo#ooo#ooo#ooo####.........................",
    ".........###o#o#ooo#o#o#o#o#o#o#o#o####........................",
    "........#####ooooooo#o#o#ooo#o#o#ooo###........................",
    ".......#####o#ooo#o#o###o#o#o#o#o#o#####.......................",
    ".......####ooooooo#o###ooo#ooo#o#o#oo####......................",
    "......####o#ooooo#o###o#o#o#o#o###o#o####......................",
    ".....####ooooooo#oo##ooo#ooo#ooo#o#o#o####.....................",
    "....####o#ooooo#o###o#o#o#o#o#o#o#o#o#o###.....................",
    "...####ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####....................",
    "...###o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#####...................",
    "...####o#ooooooo#ooo#ooo#ooo#ooo#o#o#ooo####...................",
    "....####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    ".....###oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo###..................",
    ".....#####ooooo#o#o#o#o#o#o#o#o#o#o###o#o#####.................",
    "......###ooooooo#ooo#ooo#ooo#o#o#ooo#o#o#oo###.................",
    "......####o#ooooo#o#o#o#o#o#o###o#o#o#o#o#o####................",
    ".......####ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o####...............",
    ".......#####o#ooo#o#o#o#o#o###########o###o#o####..............",
    "........###o#ooooooo#ooo#ooo#o#o#ooo#o#o#o#o#####..............",
    "........####o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#####.............",
    ".........###oo#ooooooo#ooo#o#o#o#o#ooo#o#o#o#o####.............",
    "........####o#ooooo#o#o#o#o#o###o#o#o#o###o###o####............",
    "........###o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo####...........",
    ".......#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "......#####ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo####..........",
    "......####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#o####..........",
    ".....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####.........",
    ".....###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "....####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####........",
    "...#####o#ooooo#o#o#o#####o#o#o#o#o#o#o#o#o###o###o####........",
    "...###oo#ooooooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.......",
    "..####o#o#ooo#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "..###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo####......",
    ".#####o#ooooo#o#o#o#o#oo####o#o#o#o#o#o#o#o###o###o######......",
    "#####ooooooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o####.....",
    "####o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o###.....",
    "####oo#ooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####....",
    ".#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o####....",
    "..####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###....",
    "...#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#####...",
    "....###ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#oo###...",
    "....####o#o#ooooo#o#o#o#o#o#o#o#o#o#########o#o###o###o######..",
    ".....####ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#####..",
    "......####o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####..",
    ".......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.",
    "........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo###.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###.",
    "..........###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####",
    ".........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####",
    "........###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#####",
    ".......#####o#o#o#o#o#o#################################o#o####",
    ".......###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo###.",
    ".......###o###########################################o#o#####.",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###..",
    ".....#####o###############################o#o#o#o#o#o#o#o####..",
    ".....####ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    "....###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######################.....",
    "...#####o#o#o#o#o#o#o###################################.......",
    "...###################################################.........",
    "....########################################...................",
    ".....#########################.................................",
    "......########................................................."
  ] };

  const pea = { x: -12, y: -12, rows: [
    "............#............",
    "........#########........",
    "......#############......",
    ".....#######o#######.....",
    "....#####o#o#o#o#####....",
    "...###ooooooooooo#####...",
    "..###o#ooooo#o#o#o#####..",
    "..##ooooooooooooo#o####..",
    ".####ooooooo#o#o###o####.",
    ".###ooooooooooooooo#o###.",
    ".####o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooo#o#o###.",
    "###o#o#o#o#o#o#o###o#####",
    ".###ooooooooooooo#o#o###.",
    ".####o#o#o#o#o#o#o#o####.",
    ".###o#o#ooooooo#o#ooo###.",
    ".######o###o###o##oo####.",
    "..####o#o#o#o#o#ooo####..",
    "..#####o#o#o#o#ooo#####..",
    "...#####o#o#o#ooo#####...",
    "....#######o###o#####....",
    ".....#######o#######.....",
    "......#############......",
    "........#########........",
    "............#............"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { round:R, sin, PI, abs, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame%64+29)%64,split=pulse(k,8,17,46,60),f=max(0,min(1,(k-16)/26));
    const x=R(10*split);
    paint(chutney,-4,-19);
    if(split>0)paint(potato);
    rotate(left,58,77,-.11*split,-x);
    rotate(right,65,77,.11*split,x);
    if(k>=16&&k<52){
      const hop=abs(sin(2*PI*f))*(1-f)*19;
      const s=min(1,(52-k)/6);
      stretch(pea,0,0,s,s,63+R(35*f),69+R(29*min(1,f*2)-hop));
    }
    return canvas;
  };
})();
return samosa_mono;
},
function(){
const lumberyard_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shed = { x: 1, y: 0, rows: [
    "...........................................................................................###.......................",
    "........................................................................................#######......................",
    "....................................................................................#############....................",
    ".................................................................................##################..................",
    ".............................................................................#############o#o#######.................",
    "..........................................................................############oo#ooo#ooo######...............",
    ".......................................................................###############o#o#o#o#o#o#######.............",
    "....................................................................###########ooo####ooooooooooooo#######...........",
    "................................................................############o#o#o#o#####ooo#o#o#o#o#o#######.........",
    ".............................................................############ooo#ooo#ooo#####ooo#ooo#ooo#oo######........",
    "..........................................................############o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o######......",
    "......................................................############o####oooooooooooooooo#####oooooooooooooo#######....",
    "...................................................#############o#o#####ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#######...",
    "................................................#############ooo#ooo#####ooo#ooo#ooo#ooo#o#####ooooo#ooo#ooo#o#####..",
    "............................................############o#o#o#o#o#o#o######oo#o#o#o#o#o#o#o#####ooo#o#o#o#o#oooo####.",
    ".........................................##############ooooooooooooooooo####ooooooooooooooooo####oooooooooooooooo####",
    "......................................############o#####ooo#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#####oooooooooooooo#####",
    "...................................###########oo#ooo######oo#ooo#ooo#ooo#o#####ooooo#ooo#ooo#ooo###oooooooooo########",
    "................................############o#o#o#o#o#o####oo#o#o#o#o#o#o#o######oo#o#o#o#o#o#ooo#oooooooo######o####",
    "..............##########################oooooooooooooooo####ooooooooooooooooo#####oooooooooooooooooooo#######o#o#####",
    ".............#######################o####oo#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o####oo#oooooooooooo###################",
    "............#####################ooo#o####oo#ooo#ooo#ooo#oo#####oooo#ooo#ooo#ooo####oooooooooo#######o#o#o#o#o#o#####",
    "............####o###o#########o#o#o#o#o####oo#o#o#o#o#o#o#o######oo#o#o#o#o#o#ooo##ooooooo##########o###o###o###o####",
    "............###o#o#########ooooooooooooo#####ooooooooooooooooo####oooooooooooooooooooo#########o#o#o#o#o#o#o#o#o#####",
    "...........###############o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#####o#oooooooooooo###################################",
    "........#############o####oo#ooo#ooo#ooo#oo#####oooo#ooo#ooo#ooo####ooooooooooo########o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....#############o#o#o#####ooo#o#o#o#o#o#o######oo#o#o#o#o#o#oooo###ooooo##########o###o###o###o###o###o###o#######.",
    "...##########oooooooooooo####ooooooooooooooooo#####oooooooooooooooo#oo#########o#o#o#o#o#o#o#o#o#o#o#o#o###########..",
    "..########o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#####oooooooooooooo################################################...",
    ".##########ooooo#ooo#ooo#oo#####oooo#ooo#ooo#ooo#####oooooooooo########o#o#o#o#o#o#o#o#o#o#o#o#o###############......",
    "####o#o#####ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#oooo####ooooo#########o###o###o###o###o###o###################.........",
    "#####oooo####ooooooooooooooooo#####oooooooooooooooo##oo##########o#o#o#o#o#o#o#o#o#o#o#o###########o###o###..........",
    "######o#o######oo#o#o#o#o#o#o#o#####ooooooooooooooo###############################################o########..........",
    "###o###o#ooo####oooo#ooo#ooo#ooo#####oooooooooo##########o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o###o###..........",
    "####o#####o#o#####ooo#o#o#o#o#oooo####ooooo#############o###o###o###o###o#############o#o#o#ooo#o#o#o######..........",
    "###o#o####oooo#####ooooooooooooooooo###o#########o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o###o#o#o#o###o###..........",
    "############o#o######oooooooooooooo###########################################o###oo##o###o##oo###o########..........",
    "###o#o#o#####ooo######oooooooooo###########o#o#o#o#o#o#o#o#o#o###########o#o#o#o###o#o#o#o###o#o#o#o###o###..........",
    "####o###o#####ooooo####oooo#o###########o###o###o###o###o#############o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#o######..........",
    "###o#o#o#o#ooooooooo####o##########o#o#o#o#o#o#o#o#o#o###########o#o#o###o#o#o#o###o#o#o#o###o#o#o#o###o###..........",
    "########ooooooooooo#o######################################################################################..........",
    "###o#ooooooooooo###########o#o#o#o#o#o#o#o#o#o#########################################################o###..........",
    "####ooooooooo###########o###o###o###o###o############oooooooooooooooooooooooooooooooooooooooooooooo########..........",
    "###o#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o############oooooooooooooooooooooooooooooooooooooooooooooooooooo###o###..........",
    "##############################################o###o###o###o###o###o###o###o###o###o###o###o#######o########..........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o###..........",
    "####o###o###o###o###o###o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o############..........",
    "###o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o###o###..........",
    "##############################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########..........",
    "###o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o###..........",
    "####o###############o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########..........",
    "###############oo######################################################################################o###..........",
    ".###############o##########################################################################################..........",
    "..########..###o#ooo#o#o#o#o###############################################################o#ooo#o#o#o#o###..........",
    "...###......####o#o#oo##o###################################################################o#o#oo##o######..........",
    "............###ooo#o#o#o#o#o###############################################################ooo#o#o#o#o#o###..........",
    "............####o#o##o######################################################################o#o##o#########..........",
    "............###o#ooo#o#o#o#o###############################################################o#ooo#o#o#o#o###..........",
    "............####o#o#o#o#o###################################################################o#o#o#o#o######..........",
    "............###ooo#o#ooo#o#o###############################################################ooo#o#ooo#o#o###..........",
    "............####o#o###o#####################################################################o#o###o########..........",
    "............###o#ooo#ooo#o#o###############################################################o#ooo#ooo#o#o###..........",
    "............####o#o#o#o#o###################################################################o#o#o#o#o######..........",
    "............###ooo#o#ooo#o#o###############################################################ooo#o#ooo#o#o###..........",
    "............####o#o###o#####################################################################o#o###o########..........",
    "............###o#ooo#ooo#o#o###############################################################o#ooo#ooo#o#o###..........",
    "............####o#o#o#o#o###################################################################o#o#o#o#o######..........",
    "............###ooo#o#ooo#o#o###############################################################ooo#o#ooo#o#o###..........",
    "............####o#o###o#####################################################################o#o###o########..........",
    "............###o#ooo#ooo#o#o###############################################################o#ooo#ooo#o#o###..........",
    "............####o#o#o#o#o###################################################################o#o#o#o#o######..........",
    "............###ooo#o#ooo#o#o###############################################################ooo#o#ooo#o#o###..........",
    "............####o#o###o#####################################################################o#o###o########..........",
    "............###o#ooo#ooo#o#o###############################################################o#ooo#ooo#o#o###..........",
    "............####o#o#o#o#o###################################################################o#o#o#o#o######..........",
    "............###ooo#o#ooo#o#o###############################################################ooo#o#ooo#o#o###..........",
    "............####o#o###o#####################################################################o#o###o########..........",
    "............###o#ooo#ooo#o#o###############################################################o#ooo#ooo#o#o###..........",
    "............####o#o#o#o#o###################################################################o#o#o#o#o######..........",
    "............###ooo#o#ooo#o#o###############################################################ooo#o#ooo#o#o###..........",
    "............####o#o###o#####################################################################o#o###o########..........",
    "............###o#ooo#o#o#o#o###############################################################o#ooo#o#o#o#o###..........",
    "............####o#o#oo##o###################################################################o#o#oo##o######..........",
    "............###ooo#o#o#o#o#o###############################################################ooo#o#o#o#o#o###..........",
    "............####o#o##o######################################################################o#o##o#########..........",
    "............###o#ooo#o#o#o#o###############################################################o#ooo#o#o#o#o###..........",
    "............####o#o#oo##o###################################################################o#o#oo##o######..........",
    "............###ooo#o#o#o#o#o###############################################################ooo#o#o#o#o#o###..........",
    "............####o#o##o######################################################################o#o##o#########..........",
    "............###o#ooo#o#o#o#o###############################################################o#ooo#o#o#o#o###..........",
    "............####o#o#o###o###################################################################o#o#o###o######..........",
    "............###ooo#o#o#o#o#o###############################################################ooo#o#o#o#o#o###..........",
    "............####o#o#########################################################################o#o############..........",
    "............###o#ooo#o#o#o#o###############################################################o#ooo#o#o#o#o###..........",
    "............####o#o#o###o###################################################################o#o#o###o######..........",
    "............###ooo#o#o#o#o#o###############################################################ooo#o#o#o#o#o###..........",
    "............####o#o#########################################################################o#o############..........",
    "............###o#ooo#o#o#o#o###.........................................................###o#ooo#o#o#o#o###..........",
    "............####o#o#o###o######.........................................................####o#o#o###o######..........",
    "............###################.........................................................###################..........",
    "...........#####################.......................................................#####################.........",
    "...........####o#o#o#o#o#o#o####.......................................................####o#o#o#o#o#o#o####.........",
    "...........###o#o#o#o#o#o#o#o###.......................................................###o#o#o#o#o#o#o#o###.........",
    "...........####o#o#o#o#o#o#o####.......................................................####o#o#o#o#o#o#o####.........",
    "...........###oo##o#######o#####.......................................................###oo##o#######o#####.........",
    "...........####o#o#o##o##o#o####.......................................................####o#o#o##o##o#o####.........",
    "...........###ooo#o##ooo##o#o###.......................................................###ooo#o##ooo##o#o###.........",
    "...........####o#o#o##o##o#o####.......................................................####o#o#o##o##o#o####.........",
    "...........###oo##o#######o#####.......................................................###oo##o#######o#####.........",
    "...........####o#o#o#o#o#o#o####.......................................................####o#o#o#o#o#o#o####.........",
    "...........###ooo#o#o#o#o#o#o###.......................................................###ooo#o#o#o#o#o#o###.........",
    "...........####o#o#o#o#o#o#o####.......................................................####o#o#o#o#o#o#o####.........",
    "...........#####################.......................................................#####################.........",
    "............###################.........................................................###################..........",
    ".............#################...........................................................#################...........",
    "..............###############.............................................................###############............"
  ] };

  const log = { x: -7, y: 65, rows: [
    "..............########################################.........",
    ".............##########################################........",
    "..........##############################################.......",
    "........##############o###o###o###o###o###o###o###o######......",
    "......########o######ooooooooooooooooooooooooooo#o#o#o####.....",
    ".....#####ooo#ooo#o####oooooooooooooooooooooooooo#o#o#o####....",
    "....####oooooo#oooooo###oooooooooooooooooooooooo#o#o#o#o####...",
    "...#####o#####o#####o#####o###o###o###o###o###o###o###o#####...",
    "...###ooo##ooooooo##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####oo#ooooooooooo##oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..###oo#ooooo#####ooo#oo###ooooooooooooo#o#o#o#o#ooooo#o#o#####",
    ".###o###oooo##ooo##oo###o#####o###o###ooooooooooooo###o###o####",
    ".###oo#oooo#oooooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".###o##ooo##oooooo#ooo#oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###oo#ooo#oooo#oo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#oooo#oooo#oo#oooo#o#####o###o###########o###o###o###o####",
    ".###oo#ooo#oooo#o##ooo#oo##############################o#o#####",
    ".###o##ooo#oooo###oooo#oo###############################o#o####",
    ".###oo#oooo#oooooooooo#oo############o#o#o#o###########o#o####.",
    ".###o###ooo###ooo##oo###o#####o###o###o###o###o###o###o###o###.",
    "..###oo#ooooo####oooo#oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####oo#ooooooooooo##oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...###ooo##ooooooo##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...#####o#####o#####o#####o###o###o###o###o###o###o###o###o###.",
    "....####oooooo#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....#####ooo#ooo#o#####o#o#o#o#o#o##########################..",
    "......########o#############################################...",
    "........###################################################....",
    "..........######################################...............",
    "..............############....................................."
  ] };

  const board = { x: 64, y: 74, rows: [
    "..##########################################################..",
    ".############################################################.",
    "##############################################################",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o####",
    "####ooo#ooo#ooo#ooo#o########oo#ooo#ooo#ooo#############ooo###",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "##############################################################",
    ".############################################################.",
    "..##########################################################.."
  ] };

  const saw = { x: 31, y: 41, rows: [
    "...............................#...............................",
    "..............................###..............................",
    "..............................###..............................",
    ".............................#oo##.............................",
    "................#............#oo##...........##................",
    "...............###..........#ooo##..........####...............",
    "...............####.........#oooo##.......######...............",
    "...............##o###......#ooooo##......###oo##...............",
    "...............##oo###..####ooooo###...####oo##................",
    "...............##ooo####oo##oooooo#######oooo##................",
    "...............##oooo#ooooooooo#oo#####oooooo##................",
    "...............##ooooooooo############ooooooo##................",
    "...............##ooooooooooooooooooooo##ooooo##................",
    "...............##oooooooooo#ooo#ooo#ooo#o#oo##.................",
    "...............##ooooooooooooooooooooooo#o#####................",
    ".....###.......#ooooooooooo#o#o#o#o#o#o#o#o#o#############.....",
    "....#########.#ooooooooooooooooooooooo#o#o#o#oo############....",
    "....###o######ooooooooooooo#ooo#ooo#o#o#o#o#o#oooooooooo##.....",
    ".....##oooooo#ooooooooooooooooo#oooooo#o#o#o#o#oooooooo##......",
    "......##ooooooooooooooooooo#########o#o#o#o#o#o##ooooo##.......",
    "......###oooooooooooooooo######o#######o#o#o#o#o#oooo###.......",
    ".......##oooooooooooooo#######o###o#####o#o#o#o#o#oo###........",
    "........##oooooooooooo###o#o#o###o#o#o###o#o#o#o#oo###.........",
    "........##ooooooooooo###o###########o#####o#o#o#o####..........",
    ".........#ooooooooooo##o#o###ooo#####o#o###o#o#ooo###..........",
    ".........#oooooooooo##o####oooooooo###o#####o#o#ooo###.........",
    "........#ooooooooooo###o#ooooooooooo###o###oooooooo#o##........",
    "........#oooo#ooooo######oooooooooo#o###o###o#o#o#o#o####......",
    "......####o#ooooooo##o##ooooooo#oooooo###o##ooooooo#oo#####....",
    "...######oo#ooo#ooo###o#ooooo#####ooo#######ooo#ooo#ooooo####..",
    ".#####ooooo#ooooooo##o###oooo##o##oooo###o##ooooooo#oooooo####.",
    "###ooooooo##o#o#o###o###oooo##ooo###o#o#######o#o#o##ooooooo###",
    ".####oooooo#ooooooo##o###oooo##o##oooo###o##ooooooo#ooooo#####.",
    "..####ooooo#ooo#ooo###o###ooo#####o#o#######ooo#ooo#oo######...",
    "....#####oo#ooooooo##o###oooooo#oooooo###o##ooooooo#o####......",
    "......####o#o#o#o#o#######o#o#o#o#ooo###o###ooo#o#oooo#........",
    "........##o#oooooooo###o###ooo#ooooo###o###ooooooooooo#........",
    ".........###ooo#o#o###o#####o#o#o#o###o####oooooooooo#.........",
    "..........###ooo#o#o###o#o#####o#####o#o##ooooooooooo#.........",
    "..........##o#o#o#o#o###o###########o#####ooooooooooo##........",
    ".........###oo#o#o#o#o###o#o#o###o#o#o###oooooooooooo##........",
    "........###oo#o#o#o#o#o#######o###o#####oooooooooooooo##.......",
    ".......###oooo#o#o#o#o#o#######o######oooooooooooooooo###......",
    ".......##ooooo##o#o#o#o#o#o#########ooooooooooooooooooo##......",
    "......##oooooooo#o#o#o#o#oooooo#ooooooooooooooooo#oooooo##.....",
    ".....##oooooooooo#o#o#o#o#o#ooo#ooo#ooooooooooooo######o###....",
    "....############oo#o#o#o#ooooooooooooooooooooooo#.#########....",
    ".....#############o#o#o#o#o#o#o#o#o#ooooooooooo#.......###.....",
    "................#####o#ooooooooooooooooooooooo##...............",
    ".................##oo#o#ooo#ooo#ooo#oooooooooo##...............",
    "................##ooooo##ooooooooooooooooooooo##...............",
    "................##ooooooo############ooooooooo##...............",
    "................##oooooo#####oo#ooooooooo#oooo##...............",
    "................##oooo#######oooooo##oo####ooo##...............",
    "................##oo####...###oooo#####..###oo##...............",
    "...............##oo###......##oooo##......###o##...............",
    "...............######.......##oooo##........####...............",
    "...............####..........##oo##..........###...............",
    "................##...........##o###...........#................",
    ".............................##o##.............................",
    "..............................####.............................",
    "..............................###..............................",
    "...............................#..............................."
  ] };

  const rail = { x: 4, y: 86, rows: [
    "....#######################################################################################################....",
    "..###########################################################################################################..",
    ".#############################################################################################################.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "###o#oooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#o###",
    "####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o####",
    "###o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####o####o#o#o#o#o#o###",
    "####o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o####",
    "###o#o#o#o#o###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o#o#o#o#o###",
    "####o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o####",
    "###o#o###########o##########################################################################o############o#o###",
    "####o#####################################################################################################o####",
    ".####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#############################################################################################################.",
    "..###########################################################################################################..",
    "....#######################################################################################################...."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56, cut=pulse(t,4,34,40,54);
    paint(shed);
    paint(log,R(18*cut));
    if(cut>.28)stretch(board,65,75,.08+1.28*(cut-.28),1);
    rotate(saw,62,72,t*PI/7);
    paint(rail);
    if(t>9&&t<39)for(let i=0;i<4;i++){
      const k=(t+i*3)%12, x=45-2*k,y=70-R(sin(k*PI/12)*(19+4*i));
      stroke(x,y,x+3,y+i%2*2,2);
      stroke(x,y,x+3,y+i%2*2,1,'o');
    }
    return canvas;
  };
})();
return lumberyard_mono;
},
function(){
const balloonflower_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bough = { x: 2, y: 31, rows: [
    ".............................................................................#............................",
    "..........................................................................#######.........................",
    ".........................................................................#########........................",
    "........................................................................###########.......................",
    "...........................#............................................####o#o####.......................",
    ".........................#####..........................................#####o#####.......................",
    "........................#######........................................###o#o#o#o###......................",
    ".......................####o####.......................................####o###o####......................",
    ".......................###ooo####......................................###o#o#o#o###......................",
    "......................###o#o#o###.....................................###o###o#####.......................",
    "......................###oo#ooo###....................................####o#o#o####.......................",
    ".......................####o#o####....................................#####o###o###.......................",
    ".......................###oooooo###...................................####o#o#o####.......................",
    "........................###o#o#o###...................................###o###o#####.......................",
    "........................####ooo####..................................###o#o#o#o###........................",
    ".........................####o#o####.................................######o######........................",
    ".........................###ooooo###.................................###o#o#o#o###........................",
    ".........................####o#o#o###...............................#####o###o####........................",
    "..........................###oo#oo###...............................####o#o#o####.........................",
    "..........................###o#o#o###...............................###o###o#####.........................",
    "...........................###ooooo###..............................####o#o#o####.........................",
    "...........................####o#o####.............................######o######..........................",
    "............................####ooo####............................###o#o#o#o###..........................",
    "............................###o#o#o###............................####o###o####..........................",
    "............................###ooooo###...........................####o#o#o####...........................",
    ".............................####o#o####..........................###o###o#####............############...",
    ".............................###ooo#o###..........................####o#o#o####.......##################..",
    "..............................###o#o#o###........................######o###o###...#######################.",
    "..............................###ooooo###........................###o#o#o#o###.###########################",
    "..............................###o#o#o####......................#####o###o###############o#o#o#o#o#o#o####",
    "...............................###o#ooo###......................####o#o#o###########ooo#ooo#ooo#ooo#o#####",
    "...............................####o#o####......................###o###o#########o#o#o#o#o#o#o#o#o#o######",
    "...............................###oooooo###....................###o#o#o#o#####ooo##ooooooooooooo#oo#o####.",
    "................................###o#o#o###....................######o#######o#o###o#o#o#o#o#o#######o###.",
    "................................####ooo#o###..................####o#o#####o#ooo#o#o#ooo#ooo#o#####o#o####.",
    ".................................####o#o####..................#####o#####o#o#o#o###o#o#o#o#o#######o#####.",
    ".................................###ooooo###.................#########ooooooooooo#ooooooooo#####o#o#o###..",
    "..................................###o#o#o###................########o#o#o#o#o#o###o#o#o#o###o###o######..",
    "..................................###oo#oo###...............########ooo#o#o#ooo##oo#ooo#o###o#o#o#o####...",
    "..................................###o#o#o####.............########o#o#o###o#o#o#o#o#ooo###o###o###o###...",
    "...................................###ooooo###.............######oooooooo#oooooo#oooooo###o#o#o#o#o####...",
    "...................................####o#o#o###...........#######o#o#o#o#o#o#o#o#o#ooo###o###o###o####....",
    "....................................####ooo####...........######ooo#ooo##oo#ooo##ooo####o#o#o#o#o#####....",
    "....................................###o#o#o###..........######o#o#o#o#o#o#o#o#o#oo####o###o###o#####.....",
    ".....................................###ooooo###.........####ooooooooooo#oooooo#oo####o#o#o#o#o#o####.....",
    ".....................................####o#o####........#####o#o#o#o#o#o#o#o#oo######o###o###o#######.....",
    ".......#############.................###ooo#oo###......#####ooo##oo#ooo##oo#ooooooo#o#o#o#o#o#o#####......",
    "...######################.............###o#o#o###......####o#o#o#o#o#o###o#ooo#####ooooooooooooo###.......",
    "..#########################...........###oooooo###....####oooooo#oooooo#oooo####o#o#o#o#o#o#o#o####.......",
    ".#############################.........####o#o####...####o#o#o###o#o#o###oo######o###o###o###o####........",
    "####o#o#o#o#o#o#o#ooo#o########........###o#ooo####..####oo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o####.........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#######.......###o#o#o###.#####o#o#o###o#o#o##o######o###o###o###o#####.........",
    "####ooo###o#o#o#o#ooo#o#o#o#######......###oooooo#######ooooooo#oooooo####o#o#o#o#o#o#o#o#o#####..........",
    ".####o#######o###o##oo###o###o#####......####o#o#######o#o#o#o###o#ooooooooooo###o###o###o#####...........",
    ".####oo#####o#o#o#o#o#o#o#o#o#o#####.....####oo#oo######ooo#ooo#ooooo###o#o#ooooooooooo#o#o####...........",
    ".####o#o#######o#o#ooo#o#ooo#o#o#####.....###o#o#o#####o#o#o#o#o#oo####o###o###o###o###o######............",
    "..###ooooo######o#o#o#o#o#ooo#o#o#####....###oooooo###oooooooo#ooo####o#o#o#o#o#o#o#o#o#o####.............",
    "..#####o#o#ooo###o###o###o#o#o###o#####....####o#o#####o#o#o#o#oo####o###o###o###o###o######..............",
    "...###ooooooooo#####ooo#o#ooo#o#o#o#o###...#####ooo##oo#ooo#oo#o####o#o#o#o#o#o#o#o#o#o####...............",
    "...####o#o#o#o#oo####o#o#o#o#o#o#o#o#####...###o#o###o#o#o#o#o############################................",
    "....###oooooooooooo##oo#o#o#o#o#o#o#o#####...###oo###oooooooo#o############################...............",
    "....#####o#o#o#o#ooo##o##o##oo###oo##o#####..####o###o#o#ooo###########o#o#o###o#############.............",
    ".....####ooooooooo########o#o#o#o#o#o#o####..#######ooo#oo########o#o#o#o#o###o#o#o#o#########............",
    "......###o#o#o#####o#ooo####oo#o#ooo#o#o#############o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "......####o###oooooooooooo###oo#o#ooo#o#o#######o###ooo####oo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#oo####..........",
    ".......####o#o#o#o#o#o#o#oo##o###o#o#o###o#################o#o#o#o#o#o#o#o###o#o#o#o#####o######..........",
    "........####oooooooooooooo###o####ooo#o#o#####o#o#######o#o#o#o#o#o###o#o###o#o#ooo#######o####...........",
    ".........####o#o#o#o#o#####o#oo####ooo#o#o#####o#######o#o#o#o#o#o###o#o###o#oooo##############...........",
    "..........###ooooo#####ooooooooo####o#o#o#o###o#o#####ooo#o###ooo##oo#oo##oooo########o#o#####............",
    "...........####o#o#o#o#o#o#o#o#ooo##o####o###########o#o#o###o#o###o##oo#o###################.............",
    "............####oooooooooooooooooo##o###o#o###o#####o#o#o###o#o###oooo#o######o#o#o#o#o#####..............",
    ".............####o#o#o#o#o#o#o#####ooo###o#o#######o#o#o###o#oo##o######ooo################...............",
    "..............####oooooooo####ooooooooo#####o#####ooo#oo##oooo#o######o#o#ooo#o#o#o#o#####................",
    "...............######o#o###o#o#o#o#o#o#oo########o#o#oo##o#####ooo###########oo##########.................",
    "................######oooooooooooooooooooo######o#oooooo########o#ooo#o#o#o#o#ooo#o#####..................",
    ".................########o#o#o#o#o#o#o#o#o#######oo####ooo##########ooo##########o#####...................",
    "...................########ooooooooooooooo##############o#ooo#o#o#o#o#ooo#o#o#o######.....................",
    "....................#######################################ooo###########o##########......................",
    "......................##########################o#o#o#o#o#o#o#ooo#o#o#o#o#o#o######.......................",
    ".........................##################o####################oo################........................",
    ".............................#############o#o#########o#o#o#o#o#o#o#o#o#########..........................",
    "......................................###o###o################################............................",
    "......................................####o#o#o#############################..............................",
    ".......................................####o######..#####################.................................",
    ".......................................###o#o#o###......#############.....................................",
    ".......................................###########........................................................",
    "........................................#########.........................................................",
    ".........................................#######..........................................................",
    "............................................#............................................................."
  ] };

  const violet = { x: -6, y: 7, rows: [
    "..................................#........................................",
    ".................................###.......................................",
    "................................#####......................................",
    "...............................#######.....................................",
    "...............................###o###.....................................",
    "..............................###o#####....................................",
    ".............................###o#o#o###...................................",
    ".............................##o#o#o#o###..................................",
    "............................####o#o#o#o###.................................",
    "............................#####o#o#o#####................................",
    "...........................###o#ooooo#o#o###...............................",
    "...........................##o#o#ooo#o#o#o###..............................",
    "..........................####o#ooooo#o#o#o###.............................",
    "..........................###o#o#ooo#o###o####.............................",
    ".........................###o#ooooooo#o#o#o####............................",
    ".........................##o#o#o#ooo#o#o#o#o####...........................",
    ".........................###o#ooooo#ooo#o#o#o###...........................",
    "........................#####o#o#oo##o###o###o###..........................",
    "........................##o#oooooooo#oo#o#o#o#o##..........................",
    ".......................####o#o#o#ooo#o#o#o#o#o################.............",
    ".......................###o#ooooooooooooo#o###o#####################.......",
    ".......................######ooooooo#o#o#o###o###########################..",
    "......................####o#ooooooooooooo#o#####o#o#o#o#o#o#o#o#o#########.",
    ".................##########o#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..............#################oooooooooo###o#o#o#ooooooooooooo#o#o#o#o###.",
    "...........##########o###o#######o#o#o#o#####o#o#o#ooooo#o#o#o#o#o#o#o####.",
    ".........#######o#o#o#o#o#o#o#o###oooooo##o#o#ooooooooooooooooooooo#o#o##..",
    ".......######o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooooooo#ooooooo#o#o#o###..",
    ".....#######o#o#o#o#o###o#o#o#o#oooo######ooooooooooooooooooooooo#o#o###...",
    "...######o###o###o###o#######o###o###ooo###o#ooooo#ooooooo###o###o######...",
    "..####o#o#o#o#o#o#o#o#o#o###o#o#####ooooo####oooooooooooo##oooo#o#o####....",
    ".####o#o#o#o#o#o#o#o#o#o#o###o#####ooooooo#####o#o#o#o#o###o#o#o#o#o###....",
    "##o#o#o#o#o#o#o#o#ooooooo#o########ooooooo#####oooooooooooooo#o#o#o###.....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#######o#o#o#o#o###o###o###......",
    ".###o#oooooooooooooooooooooo##oooo#########oooo##oooooooo#o#o#o#o####......",
    "..###o#o#o#oooo####o#o#o#o#o#ooooo#ooooo###ooooo#o#o#o#o#o#o#o#o####.......",
    "...###o#ooooooooooooooooooo#ooooo#ooooooo###ooooo#oo#oo#o#o#o#o#o###.......",
    "....#####o#o#o#ooooooo#o#o##ooooo#oooooooo##ooooo########o###o#####........",
    ".....###o#ooooooooooooooooo##oooo#oooooooo##oooo##o#o###o#o#o#o###.........",
    "......###o#o#o#o#ooo#ooo#o###ooo##oooooooo###ooo###o#o#####o#o###..........",
    ".......###o#o#oooooooooooooo##ooo##ooooooo##ooo##oo#o#o###o#o###...........",
    "........#####o#o#ooooooooooo#######o#o#o#oo######o#o#o#########............",
    ".........###o#o#oooooooooooo####o###oooooo##o####oooo#o#o#####.............",
    "..........###o#o#o#o#ooooo#o###ooo######o##ooo###o#o#o#o#o###..............",
    "...........#####o#o#ooooooooo##oooo#######oooo##ooooooo#o#o##..............",
    "............#####o###o#o#o#o###ooooooo#ooooooo###ooooo#o#o####.............",
    "..............####o#o#o#o#o#o##ooooooo#ooooooo#oooooooooo#o###.............",
    "...............######o#o#o#o#o##ooooo###ooooo##o#o#ooooo#o#o###............",
    ".................#######o#o#o#o##oo#######oo##ooooooooooooo####............",
    ".................############o#o#############o#o#o#o#ooooo#####............",
    ".................###o#o#####oooooooooo#oo#o#ooooooooooooooo#o###...........",
    ".................##o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#ooo#o#o#o####...........",
    ".................###o#o#o#ooooooooooooooo#o###ooooooooooooo#o###...........",
    ".................####o###o#o#o#o#o#ooo#o#o#####o#o#o#ooo#o###o##...........",
    ".................###o#o#o#ooooooooooooooo#o###ooooo#ooooooo#o####..........",
    ".................##o#o#o#o#o#o#ooo#ooo#o#o###o#o#o#o##oooo#o#o###..........",
    ".................###o#o#o#ooooooooooooo#o#o###o#o#oooo#oooooo####..........",
    ".................####o###o#o#ooo#ooooo###o###o###o#o#o#ooo#o#o###..........",
    ".................###o#o#ooo#ooooooooooo#o#####o#o#o#ooooooooo#o##..........",
    ".................##o#o#o#o##oooooooo#o#o###o#o#o#o#o#o#o#o#o#o###..........",
    ".................###o#o#ooooooooooooo#o#####o#o#o#o#o#o#ooooo#o###.........",
    ".................####o###o#ooo#o#o###o#######o###o###o###o#o#o####.........",
    ".................###o#o#ooooooooo#o#o###.#######o#o#o#o#o#ooo#o###.........",
    ".................##o#o#o#ooo#o#o#o#o###....########o#o#o#o#o#o####.........",
    ".................###o#o#ooooooo#o#o###.......#########o#o#o#o#o###.........",
    ".................####o#o#o#o#o#######...........#############o####.........",
    ".................###o#ooooo#o#o#####...............###############.........",
    ".................####o#o#o#o#o####.....................##########..........",
    "..................##o#o#o#o######...........................####...........",
    "..................###o###o#####............................................",
    "..................##o#o######..............................................",
    "..................#########................................................",
    "...................######..................................................",
    "....................##....................................................."
  ] };

  const bud = { x: 58, y: 0, rows: [
    ".........................##.......................",
    "........................#####.....................",
    "......................########....................",
    ".....................##########...................",
    "....................#####o######..................",
    "..................######o###o####.................",
    ".................######o##########................",
    "................####o#o#######o#####..............",
    "..............#######o#####o#########.............",
    ".............#####o#o####oooo###o#####............",
    "............#######o#####ooooo#########...........",
    "...........#####o#oo####oooooo####o#####..........",
    "..........#######o#####ooooooo###########.........",
    ".........#####o#ooo###ooooooooo#####o#####........",
    "........#######o#o####oooooo#o#o###o######........",
    "........####o#ooo###o#ooooooooooo###o#o####.......",
    ".......######o#o#####ooooooo#o#o#####o######......",
    "......####o#ooo#####ooooooo##oo#oo####o#o####.....",
    ".....#####oo#o#o###o#ooooo#o#o#o#o#####o######....",
    ".....###ooooo#o#####oooooooo#oooooo###o#o#o###....",
    "....####oooo#o######oooooo#o#o#o#o#######o#####...",
    "...#####ooo#ooo###o#ooooooo##oo#ooo#####o#o####...",
    "...####ooo#o#o#####ooooo#o#o#o#o#o#o###o###o####..",
    "..####ooooooo#####oooooooooo#ooooooo####o#o#o####.",
    "..###ooooo#o#o###o#ooooo#o#o#o#o#o#o#####o#######.",
    "..####ooooo#oo####ooooooooo#o#o#ooo#####o#o#o####.",
    ".######o#o#o#######ooooo#o#o###o#o#o###o###o######",
    ".###o#ooo#ooo###ooooooooooooo#oooooo####o#o#o#####",
    ".####o#o#o#o#####o#ooooo#o#o###o#o#o#####o###o####",
    "####o#o#ooo#o###ooooooooooo#o#o#ooo#####o#o#o#o###",
    "#######o#o#o#####o#ooooo#o#o###o#o#o###o###o######",
    "####o#ooo#ooo###ooooooooooooo#oooooo####o#o#o#o###",
    "#####o#o#o#o#####o#o#o#o#o#o###o#o#o#####o###o####",
    "####o#o#ooo#####ooo#ooo#ooo###o#ooo#####o#o#o#####",
    "###o###o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o######",
    "####o#ooo#ooo###ooooooooooo##oooooo###o#o#o#o####.",
    "#####o#o#o#o#####o#o#o#o#o###o#o#o#######o#######.",
    "####o#o#ooo#o###ooo#ooo#ooo#ooo#ooo###o#o#o#o####.",
    "#######o#o#o#####o#o#o#o#o#o#o#o#o#####o###o####..",
    ".###o#ooo#ooo###oooooooooo#ooooooo####o#o#o####...",
    ".####o#o#o#o#####o#o#o#o###o#o#o#####o###o#####...",
    ".#####o#ooo#o###ooo#ooo#o#o#ooo#o###o#o#o#####....",
    "..#####o#o#o#o###o#o#o#o###o#o#o#######o#####.....",
    "..####o#o#ooo#####oooooo#oooooo#####o#o#####......",
    "...######o#o#o###o#o#o#o#o#o#o#######o#####.......",
    "....####o#o#ooo###o#ooo#ooo#oo####o#o#####........",
    ".....######o#o#####o#o#o#o#o#######o#####.........",
    "......####o#o#oo###ooooooooo####o#o#####..........",
    "......#######o#o#####o#o#o#######o#####...........",
    ".......#####o#o#o###ooo#oo####o#o#####............",
    "........#######o#o###o#o############..............",
    ".........#####o#o#####o#####o######...............",
    "...........######o################................",
    "............######o#############..................",
    ".............##################...................",
    "...............##############.....................",
    ".................###########......................",
    "...................#######........................",
    ".....................###.........................."
  ] };

  const lobe0 = { x: -14, y: -37, rows: [
    "..............#..............",
    ".............###.............",
    "............#####............",
    "...........#######...........",
    "..........####o####..........",
    ".........####o######.........",
    "........####o#o#o####........",
    "........###o#o#o#o####.......",
    ".......###o#ooo#o#o###.......",
    "......###o###o###o#####......",
    ".....###o#ooooooo#o#o###.....",
    ".....##o#o#o#o#o#o#o#o##.....",
    "....####o#ooooooo#o#o####....",
    "....#####o#ooo#o#o###o####...",
    "...###o#oooooo#oo#o#o#o###...",
    "..###o#o#o#ooo#o#o#o#o#o###..",
    "..####oooooooo#oo#o#o#o#o##..",
    "..###o#ooooooo#o#o###o######.",
    ".###o#oooooooo#oooo#o#o#o###.",
    ".##o#o#ooooooo###o#o#o#o#o##.",
    ".###o#ooooooooo#ooo#o###o####",
    "#####o#ooo#ooo###o#######o###",
    "####o#ooooooooo#ooo#o#o#o####",
    "###o#o#ooooooo###o#o###o#o###",
    "####o#ooooooooo#ooo###o#o####",
    "#####o#ooooooo###o###o###o###",
    "####o#ooooooooo#ooo#o#o#o####",
    "###o#o#o#ooo#o###o###o#o#o###",
    "####o#ooooooooo#oo##o#o#o###.",
    ".####o#o#ooooo###o###o######.",
    ".###o#oooooooo#oooo#o#o#o##..",
    "..###o#o#o#o#o#o#o#o#o#o###..",
    "..####o#oooooo#oo#o#o#o###...",
    "...######o#o#o#o#o###o###....",
    "....####o#oooo#oo#o#o###.....",
    ".....####o#o#o#o#o#o###......",
    "......####o#ooooo#o###.......",
    ".......######o###o###........",
    "........####o#o#####.........",
    ".........##########..........",
    "...........######............",
    ".............##.............."
  ] };

  const lobe1 = { x: -4, y: -18, rows: [
    ".............###########................",
    "...........#################............",
    ".........##########o############........",
    ".......#####o#o#o#o#o#o#o#########......",
    "......#####o#o#o#o#o#o#o#o#o#o#######...",
    ".....#####o#o#o#ooooooooo#o#o#o#o#####..",
    ".....##o###o#o#o#ooooo#o#o#o###o#######.",
    "....####o#ooooooooooooooooooooo#o#o#o###",
    "...####o#o#o#ooooooooo#o#o#o#o#o#o#o####",
    "..####o#ooooooooooooooooooooooooo#o#o##.",
    "..#####o#o#ooooo#ooooooooooo#o#o###o###.",
    "..##o#ooooooooooooooooooo##oooo#o#o###..",
    ".####o#o#ooooo#ooooooo###o#o#o#o#o####..",
    ".###o#oooooooooooooo###oooo#o#o#o####...",
    ".##o#o#o#o#o#ooo#o###o#o#o#o###o####....",
    ".###oooooooooo####ooooooo#o#o#o#o###....",
    "###o#o#o#o#####o#o#o#o#o#o#o#o#o###.....",
    "####ooo###ooooooooooo#o#o#o#o#o###......",
    "###o#o#o#o#o#o#o#o#o###o###o#####.......",
    "####o#o#ooooo###o#o#o#o#o#o#o####.......",
    ".####o#o#o#o#o###########o#o####........",
    "..####o#o#o#o#o#o#o#o#o#o#o####.........",
    "...####o###o###o###o###o######..........",
    "....####o#o#o#o#o#o#o#o#o####...........",
    ".....######o#o#o#o#o#o#o###.............",
    ".......#####o#o#o#o#o#####..............",
    ".........################...............",
    "...........############.................",
    ".............#######...................."
  ] };

  const lobe2 = { x: -6, y: -4, rows: [
    ".....#############............",
    "....################..........",
    "...####o#o#o#o#o#####.........",
    "..####o#o#o#o#o#o#o####.......",
    "..###o#o#o#o#o###o######......",
    "..##o#ooooooooooo#o#o####.....",
    ".####o#o#o#o#o#o#o#o#o###.....",
    ".###o#oo#oooooooooo#o#o###....",
    "#####o#o###o#ooo#o#o#o#####...",
    "####o#ooo#ooooooooooo#o#o##...",
    "###o#o#o#o#o#ooooo#o#o#o####..",
    "##o#o#o#oo##ooooooooooo#o###..",
    "#####o###o###ooooooooo###o###.",
    "##o#o#o##ooo#oooooooooo#o####.",
    "###o#o#o#o#o#ooooo#ooo#o#o###.",
    "##o#o#o##oooo#ooooooooooo#o##.",
    "#####o###o#o###ooooooooo#o####",
    "##o#o#o###oooo##ooooooooo#o###",
    "###o#o#o###o#o###ooooooo#o####",
    ".###o#o#o#o#oooo##ooooooo#o###",
    ".####o#######o#o###ooo#o#o####",
    ".###o#o#o###o#oooo#oooooo#o###",
    "..###o#o#o#o#o#o#o##oooo#o#o##",
    "...###o#o###o#o#oooo#oooo#o###",
    "....#####o###o###o#o#ooo#o####",
    ".....###o#o#o#o#o#o#ooooo#o###",
    "......###o#o#o#o#o#o#o#o#o#o##",
    ".......#####o#o#o#o#o#ooo#o###",
    "........#####o###o###o#o#o####",
    "..........######o#o#o#o#o#o###",
    "...........########o#o#o#o####",
    "..............########o#o#o###",
    "................##############",
    "...................##########.",
    ".......................#####.."
  ] };

  const lobe3 = { x: -23, y: -4, rows: [
    "..............###########......",
    "...........###############.....",
    ".........#########o#o######....",
    "........#####o#o#o#o#o#o####...",
    ".......###o###o###o###o#####...",
    "......###o#o#o#o#o#ooooooo###..",
    ".....###o#o#o#o#o#o#o#o#o#o##..",
    "....###o#o#o#o#o#ooo##oooo###..",
    "...###o###o###o#o#o###o#o#o###.",
    "...##o#o#o#o###oooo#oooooo#o##.",
    "..####o#o#o###o#o###o#o#o#o###.",
    "..###o#o#o###oooo#oooooooo#o###",
    ".#####o###o#o#o###o#ooo#o#o####",
    ".##o#o###o#oooo##ooooooooo#o###",
    ".###o###o#o#o###ooooooo#o#o####",
    "###o#o#o#o#ooo#ooooooooooo#o###",
    "######o###o#o##oooooooo#o#o####",
    "###o#o#o#oooo#oooooooooo#o#o##.",
    "####o#o#o#o###ooo#ooo#o#o#o###.",
    "###o#o#o#oo##ooooooooooo#o####.",
    "##o###o###o#ooooooooo#o###o##..",
    "###o#o#ooo#ooooooooooo#o#o###..",
    "##o#o#o#o###ooooooo#o#o#o###...",
    "###o#o#oo#oooooooooo#o#o###....",
    "##o###o#o#ooo#ooo#o###o###.....",
    "###o#o#ooooooooooo#o#o###......",
    "##o#o#o#o#o#o#o#o#o#####.......",
    "###o#ooooooooo#o#o#####........",
    "######o#o#o###o######..........",
    "###o#o#o#o#o#o######...........",
    "####o#o#o#o#######.............",
    "###o#o#o########...............",
    "#############..................",
    ".#########.....................",
    "..#####........................"
  ] };

  const lobe4 = { x: -35, y: -18, rows: [
    "...............############.............",
    "...........##################...........",
    "........##########o###o########.........",
    "......#######o#o#o#o#o#o#o#o####........",
    "...#######o#o#o#o#o#o#o#o#o#o####.......",
    "..#####o#o#o#o#o#o#o###o#o#o#o####......",
    ".#####o###o###o###o#######o###o####.....",
    "###o#o#o#o#o#o#o#o#o#o###o#o#o#o####....",
    "####o#o#o#o#o#o#o#o#o#o###o#o#o#o###....",
    ".##o#ooooooooooooooo#o#o###o#o#o#o###...",
    ".#####o#ooo#o#o#o#o#o#o#o#####o###o##...",
    "..###o#oooooo####oooooooooo##o#o#o####..",
    "..####o#o#ooooo#######o#o#o#o#o#o#o###..",
    "...####o#oooooooooooo####ooooooo#o#o###.",
    "....######o#o#ooooooo#o#####o#o###o####.",
    "....###o#ooooooooooooooooo###ooooo#o###.",
    ".....###o#o#o#ooo#ooooooooooo###o#o#o##.",
    "......###o#oooooooooooooooooooo##ooo####",
    ".......###o###ooooooooooooooo#o#o#o#####",
    "........###o#ooooooooooooooooooooooo####",
    ".........###o#o#o#ooooooooo#o#o#o#o####.",
    "..........###o#o#ooooooooooooooo#o####..",
    "...........###o###o#o#o#o#o#o#o######...",
    "............###o#o#o#o#o#o#o#o#o####....",
    ".............#####o#o#o#o#o#o#o####.....",
    "..............#####o#o#o#o#o######......",
    "...............#######o#########........",
    ".................##############.........",
    "....................########............"
  ] };

  const center = { x: 71, y: 16, rows: [
    "............#............",
    "........#########........",
    "......#############......",
    ".....#######o#######.....",
    "....#######ooo#######....",
    "...#######ooooo#######...",
    "..########oo#oo########..",
    "..#####################..",
    ".#####oo#ooooo###oo#####.",
    ".##oooo#ooooooo###oooo##.",
    ".###ooo#ooooooo###ooo###.",
    ".####oo#oooooooo##oo####.",
    "#####o##ooooooo#o##o#####",
    ".#####o##ooooooo##o#####.",
    ".#########o#o#ooo#######.",
    ".#########oooooo########.",
    ".######o####o#o##o######.",
    "..#####oo#######oo#####..",
    "..#####ooooo#ooooo#####..",
    "...####ooo#####ooo####...",
    "....#################....",
    ".....###############.....",
    "......#############......",
    "........#########........",
    "............#............"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%68, f=pulse(t,7,29,44,63);
    paint(bough);
    paint(violet);
    if(f<.9)stretch(bud,83,28,1-.54*f,1-.5*f);
    if(f>0)[lobe0,lobe1,lobe2,lobe3,lobe4].forEach((part,i)=>{
      const k=min(1,.18+max(0,1.2*f-i*.09));
      stretch(part,0,0,k,k,83,28);
    });
    if(f>.42)paint(center);
    return canvas;
  };
})();
return balloonflower_mono;
},
function(){
const bunsen_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const burner = { x: -2, y: 37, rows: [
    ".....................................#..............................................................................................",
    "..............................###############.......................................................................................",
    "...........................#####################....................................................................................",
    ".........................############o############..................................................................................",
    "........................######o#ooo#o#o#ooo#o######.................................................................................",
    ".......................####o#o###############o#o####................................................................................",
    "......................###oo#####################oo###...............................................................................",
    ".....................####o#######################o####..............................................................................",
    ".....................###o#########################o###..............................................................................",
    "....................###o#o#######################o#o###.............................................................................",
    ".....................###ooo#####################ooo###..............................................................................",
    ".....................####o#o#o###############o#o#o####..............................................................................",
    "......................###oo#ooo#ooo#o#o#ooo#ooo#oo###...............................................................................",
    "......................#####o#o#o#o#o#o#o#o#o#o#o####................................................................................",
    "......................########ooooooooooooooo#######................................................................................",
    "......................###o###########o##############................................................................................",
    "......................####oooo################o#o###................................................................................",
    "......................###o#o#ooooooo##oo#o#o###o####................................................................................",
    "......................####ooooooooooooooo#o###o#o###................................................................................",
    "......................###o#o#ooooooo#o#o#o#o###o####................................................................................",
    "......................####ooooooooooooooo#o###o#o###................................................................................",
    "......................###o#o#ooooooo#ooo#o#o###o####................................................................................",
    "......................####ooooooooooooo#######o#o###................................................................................",
    "......................###o#o#ooooooo###########o####................................................................................",
    "......................####ooooooooooo##o######o#o###................................................................................",
    "......................###o#o#ooooooo##oo#######o####................................................................................",
    "......................####oooooooooo##o#######o#o###................................................................................",
    "......................###o#o#ooooooo#o#########o####................................................................................",
    "......................####oooooooooo#o########o#o###................................................................................",
    "......................###o#o#ooooooo#o#########o####................................................................................",
    "......................####oooooooooo#o########o#o###................................................................................",
    "......................#######ooooooo#o###############...............................................................................",
    "......................###############o##############................................................................................",
    "......................##oo#######################oo#................................................................................",
    "......................####ooo#################ooo###................................................................................",
    "......................###o#o#oooooooo########o#o#######.............................................................................",
    "......................####ooooooooooooo##################...........................................................................",
    "......................###########################o#########.........................................................................",
    "......................########################o#o#o#o#######........................................................................",
    "......................###o#o#o#o#o#o#o#####o#o#o###o#o#o#####.####..########........................................................",
    ".....................###o#ooooooooo#o#####o#o#########o#o###########################................................................",
    ".....................#####oo#oo##o#o#####o#######o#######o#####o#o###o###o#o############............................................",
    ".....................###o#oo#oo#oo##o###o####ooooooooo####o###oooo##ooo#oooo###############.........................................",
    ".....................######o#oo#oo#o###o#####o#o#o#o#o#####o###o#o###o###o#o#o###o###########.......................................",
    ".....................###o#oo#oo#oo####o####ooooooooooooo####o###oo##ooo#ooo###o#o#o#o#o#######......................................",
    ".....................#####oo#oo##o#####o###o#o#o#o#o#o#o###o#####o###o###o#o###o###o###o#######.....................................",
    ".....................###o#ooooooooo###o##ooooooooooooooooo##o###oo##ooo#oooo#oooooooooo#o#o#####....................................",
    ".....................####o#ooooooo###o###o#o#o#o#o#o#o#o#o###o###o###o###o#o#ooooooooooooo#######...................................",
    ".................#######o#ooooooooo###o##ooooooooooooooooo##o###oo##ooo#ooo##oooooooooooooo#o#####..................................",
    "..............###########ooo#ooo#o###o###o#o#o#o#o#o#o#o#o###o###o###o###o#o###o###o##oooooo#######.................................",
    "............########o###o#oooooooo##o###ooooooooooooooooooo###o##o##ooo#oooo##o#o#o#o#o#ooooo#o#####................................",
    "..........########ooo####o#ooooooo###o###o#o#o#o#o#o#o#o#o###o###o###o###o#o#o###o###o###ooooo#######...............................",
    "........######ooooo#####o#ooooooooo###o##ooooooooooooooooo##o###oo##ooo#ooo###o#o#o#o#o#o#ooooo#o####...............................",
    ".......######ooooo#######ooo#ooo#o###o###o#o#o#o#o#o#o#o#o###o###o###o###o#o###o###o###o###ooooo######..............................",
    "......####oooooo########o#ooooooooo###o##ooooooooooooooooo##o###oo##ooo#oooo##o#o#o#o#o#o#o#ooo#o#o###..............................",
    ".....#####oooooo#####o###o#ooooooo#####o###o#o#o#o#o#o#o###o#####o###o###o#o#o###o###o###o##oooo#o#####.............................",
    "....####ooooooo#####o###o#ooooooooo###o####ooooooooooooo####o###oo##ooo#ooo###o#o#o#o#o#o#o#ooooo#o####.............................",
    "...#####ooooooo######o###o#o#o#o#o#o###o#####o#o#o#o#o#####o###o#o###o###o#o###o###o###o###o#oooo##o####............................",
    "..####oooooooo########o#################o####ooooooooo####o###oooo##ooo#oooo##o#o#o#o#o#o#o#o#ooo#o#o###............................",
    "..####oooooo###########o#################o#######o#######o#####o#o###o###o#o#o###o###o###o###ooooo###o###...........................",
    "..####ooooo#o#o###########o#o#o#o#o#o#####o#o#########o#o#####o#oo##ooo#ooo###o#o#o#o#o#o#o#o#ooooo#o####...........................",
    ".####ooooo###################o#o#o#o#o#####o#o#o###o#o#o#######o#o###o###o#o###o###o###o###o###ooo#o####################............",
    ".####oooooo#o#o###############################o#o#o#o#######o#####################o#o#o#o#o#o#ooooo#o#o#####################........",
    ".#####ooo########################################o###################################o###o###o##ooo##o########################......",
    ".#####ooo#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#############o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o##########.....",
    "#############################################################################...###o###o###o###o#oooo##o###o###o###o############....",
    ".#######o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#######.....###o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o##oo###o####...",
    ".###########################################################################.....####o###o###o###o#ooooooo###o###o#####o#####o####..",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########......####o#o#o#o#o#o#o#oooooooooooooooo##o#######o###..",
    ".############################################################ooo############......#####o###o###o###o##oooooooooooooo###o#######o###.",
    "..###########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo############........###o#o#o#o#o#o#o#o#o#oooooooooooo##oo######o####.",
    "...############oooo#####################################ooo###############.........######o###o###o###o###o###o###o#####o#####o#####.",
    "...###############ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#################..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o####.",
    "....###################oooooo#################oooooo#####################...........#######o###o###o###o###o###o#####o#########o####",
    ".....########################oooooooooooooooooo#########################.............#####o#o#o#o#o#o#o#o#o#o#o#o#o###oo######o####.",
    "......#################################################################...............#######o###o###o###o###o###o#####o#####o#####.",
    "........#############################################################..................#####o#o#o#o#o#o#o#o#o#o#o#o###o#######o####.",
    ".........###########################################################....................#######o###o###o###o###o###o###o#######o###.",
    "...........#######################################################.......................#####o#o#o#o#o#o#o#o#o#o#o###oo######o###..",
    ".............###################################################..........................#######o###o###o###o###o#####o#####o####..",
    "...............###############################################.............................#######o#o#o#o#o#o#o#o#o#o###o###o####...",
    "..................#########################################..................................##########o###o###o###o############....",
    "......................#################################........................................###########o#o#o#o#o#o##########.....",
    "..........................#########################..............................................#############################......",
    "......................................#..............................................................#######################........",
    ".........................................................................................................###############............"
  ] };

  const tap = { x: 37, y: 76, rows: [
    "........#####........",
    ".......#######.......",
    "......###ooo###......",
    ".....###ooooo###.....",
    "....####o###o####....",
    "...#####o###o#####...",
    "..######o###o######..",
    ".####o##o###o##o####.",
    ".#######o###o#######.",
    ".####o##o###o##o####.",
    ".###o###ooooo###o###.",
    "###o#o##ooooo##o#o###",
    ".#######ooooo#######.",
    ".####o##ooooo##o####.",
    ".###o###ooooo###o###.",
    ".####o##ooooo##o####.",
    "..#######ooo#######..",
    "...####o#####o####...",
    "....#############....",
    ".....###########.....",
    "......#########......",
    "..........#.........."
  ] };

  const warm = { x: 20, y: 12, rows: [
    "............#................",
    "...........###...............",
    "..........#####..............",
    ".........#######.............",
    ".........########............",
    "..........########...........",
    "..........###o#####..........",
    "..........###oo#####.........",
    "..........###o#o#####........",
    ".........#####ooo#####.......",
    ".........####o#o#o#####......",
    "...#....####ooo#ooo#####.....",
    "..###...###o#o#o#o#o####.....",
    ".#####.####oo#ooo#ooo####....",
    "###########o#o#o#o#o#o####...",
    "##########o#ooooooo#oo####...",
    "###o#######o#o#ooo#o#o#####..",
    "###oo#####ooo#ooooooo#oo###..",
    "###o#o###o#o#o#ooo#o#o#o####.",
    "####ooo##oo#ooooooo#ooo#o###.",
    "###o#o#o#o#o#ooooooo#o#o####.",
    "###oo#ooo#ooooooooooo#ooo####",
    "###o#o#o#o#o#ooooooooo#o#####",
    "####ooo#ooo#ooooooooooo#oo###",
    "#####o#o#o#ooooooooooo#o#o###",
    "####o#ooo#ooooooooooo#ooo####",
    ".####o#o#o#ooooooooooo#o#####",
    ".####oo#ooooooooooooooo#o####",
    "..###o#o#o#ooooooooo#o#o####.",
    "..####ooo#ooooooooooo#oo####.",
    "...####o#o#ooooooooo#o#####..",
    "....#####oo#ooooooo#o#####...",
    ".....######o#o#o#o#######....",
    "......##################.....",
    ".......###############.......",
    ".........############........",
    "............######..........."
  ] };

  const hot = { x: 20, y: -8, rows: [
    "...............#..............",
    "..............###.............",
    ".............#####............",
    "............#######...........",
    "............###o####..........",
    "............########..........",
    "...........#########..........",
    "...........###o#o####.........",
    "...........####o#####.........",
    "..........####o#o#####........",
    "..........###o###o####........",
    "..........####o#o#o###........",
    ".........######o#######.......",
    ".........###o#ooo#o####.......",
    "........#####o#o#o######......",
    "........####o#ooo#o#####......",
    "........###o###o###o####......",
    ".......#####o#ooo#o#o####.....",
    ".......######o#o#o#######.....",
    "......####o#o#ooo#o#o####.....",
    "......#####o###o#o#o######....",
    "......####o#ooooooo#o#####....",
    ".....####o###o#o#o###o####....",
    ".....#####o#ooooooo#o#o####...",
    ".....######o#o#o#o#o#######...",
    "....####o#o#ooooooooo#o####...",
    "....#####o#o#o#o#o#o#o######..",
    "....####o#ooooooooooo#o#####..",
    "...####o###o#o#o#o#o###o####..",
    "...#####o#ooooooooooo#o#o###..",
    "...######o#o#o#ooo#o#o#######.",
    "..####o#o#ooooooooooooo#o####.",
    "..#####o#o#o#ooooo#o#o#o#####.",
    "..####o#ooooooooooooooo#o####.",
    "..###o###o#o#ooooooo#o###o###.",
    ".#####o#ooooooooooooooo#o####.",
    ".######o#o#o#ooooooo#o#o######",
    ".###o#o#ooooooooooooooo#o#####",
    ".####o###o#ooooooooo#o#o#o####",
    ".###o#ooooooooooooooooooo#####",
    ".######o#o#oooo#oooooo#o######",
    "####o#ooooooooo#ooooooooo#####",
    "#####o#o#o#oooo#oooooo#o#o####",
    "####o#oooooooo###oooooooo#####",
    "#######o#ooooo###ooooo#o#####.",
    ".###o#oooooooo###oooooooo####.",
    ".####o#o#oooo####ooooo#o#####.",
    ".###o#ooooooo#####ooooo#o###..",
    ".######o#oooo#####oooo#o####..",
    "..####o#ooooo#####ooooo####...",
    "..#######ooo#######o#o####....",
    "...#####o#oo#######oo####.....",
    "....#######o############......",
    ".....##################.......",
    "......################........",
    "........############..........",
    "..........########............"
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
    const t=frame%64, flow=pulse(t,10,21,46,56), wave=t*PI/4;
    paint(burner);
    rotate(tap,47,87,flow*PI*.8);
    if(flow<.43)paint(warm,0,0,(x,y,c)=>dot(x+R((45-y)*.12*sin(wave)),y,c));
    else{
      const h=R((1-flow)*24);
      paint(hot,0,0,(x,y,c)=>{
        const v=y+R(h*(45-y)/52);
        dot(x+R((45-v)*.06*sin((v+6-h)*.15+wave)),v,c);
      });
    }
    return canvas;
  };
})();
return bunsen_mono;
},
function(){
const cursebreak_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const swirl = { x: -5, y: -3, rows: [
    ".................................................................##########....................................................",
    ".........................................................#########################.............................................",
    "......................................................################################.........................................",
    "..................................................#######################################......................................",
    "...............................................##############o#o#o#o#o#o#o#o#o##############...................................",
    ".............................................#############o###o###o###o###o###o###o###########.................................",
    "...........................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...............................",
    ".........................................#########################################################.............................",
    ".......................................########o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#####o#o########...........................",
    ".....................................#########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o######..........................",
    "...................................########o#o#o#o#ooooooooooooooooooooooooooooooo###o#######o#o#######........................",
    "..................................##############o#o#o#o#o#o#o#ooooooooooooooooooooo#####################.......................",
    ".................................######o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooo###o#o#######o#o#####......................",
    "...............................#######o###o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#ooooooo#####o#######o#######.....................",
    "..............................#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#####o#o######...................",
    "............................############o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..................",
    "...........................######o#o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#####o#o####.................",
    "..........................########o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o###o###o###o#######o###o#######o####................",
    ".........................####o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o####...............",
    "........................##########o#o#o#ooooooo#o#o#o#o#o#o######################################################..............",
    ".......................####o#o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o####.............",
    "......................####o###o#o#o#o#ooooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#######o####............",
    ".....................####o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o####...........",
    "....................##########o#o#ooooooo#o#o#o######################################################################..........",
    "...................####o#o#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o###..........",
    "..................####o###o#o#o#ooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o###########.........",
    ".................####o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###o#####........",
    "............#....#########o#o#ooooo#o#o#################################################################o###############.......",
    "...........###..#####o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#######################o#o#o#o#o#o#####o####.......",
    "..........############o#o#o#ooooo#o#o#o#######o###o###o##oooo#o###o###o###############################o###o###o##########......",
    ".........##########o#o#ooooooooooooo#o#o###o#o#o#o#o#ooooo#o#o#o#o#o#################################o#o#ooo#o#o###o#o####.....",
    ".........###############o#ooooo#o###################ooo#########################.................#########o###############.....",
    "........#########o#o#o#ooooooo#o#o#o#####o#o#o#o#ooooo#o#o#o#o############........................###o#o#o#o#o#o#o###o#####....",
    "........##########o###o#ooo#o#o###o#######o###o#ooo###o###o###########............................####o###o#o#o###o#########...",
    ".......####o#####o#o#ooooooooo#o#######o#o#o#o#ooo#o#o#o#o#########............#####...............####o#ooooo#o#o##########...",
    ".......#############o#o#o#o##################oo#################..............###########..........#######o#o##############....",
    "......#####o#####o#ooo#ooo#o#o#######o#o#o#ooo#o#o#o#o########...............##############........####o#o#ooo#o#o#o######.....",
    "......####o#######o#o#o#o#o###########o###ooo#o###o########.................#################.......######o#o#o###o######......",
    ".....####o#o#o###o#ooooooo#o#########o#o#ooo#o#o#o#######...................#####o#o#o#########.....#####o#ooooo#o#o#####......",
    ".....#############o#o#o##################oo############......................###################.....#######o#o#o########......",
    "....#####o#o#o###o#ooo#o#o#########o#o#ooo#o#o#o######........................#####o#o#o#o#o#####....####o#ooo#ooo#o#o####.....",
    "....######o#######o#o#o#######.###o###ooo#o###o#####...........................#######o###o########..#####o#o#ooo#o###o###.....",
    "....###o#o#o#o###ooo#o#o#####.#####o#o#o#o#o#o#####.............................#####o#o#o#o#o######..###o#ooooooo#o#o#####....",
    "...###############o#########..########o###########................................###################.######o#ooo#o########....",
    "...####o#o#o#o#####o#o#####..####o#o#ooo#o#o#####..................................####o#o#o#o#o#o#########ooooooo#o#o#o###....",
    "...###o###o###o###o###o###...#####o##oo###o#####....................................######o###o###o#######o#o#ooo#o###o#####...",
    "..#####o#o#o#o#o###o#o####...####o#o#o#o#o#####.....................................#####o#o#o#o#o#o#######o#ooooooo#o#o####...",
    "..#######################....#################.......................................#########o###############ooooo#o#######...",
    "..###o#o#o#o#o#o###o####.....####o#o#o#o#o###.........................................###o#o#ooo#o#o#######o#o#ooo#ooo#o#####..",
    "..####o###o###o########......#####o###o######.........................................####o###oo##o###########ooooo#o#o######..",
    "..###o#o#ooo#o#o#######......####o#o#o#o####...........................................####o#o#ooo#o#o#####o#ooooooooo#o#o###..",
    ".#########o############......###############...........................................#########o#############o#ooo#o########..",
    ".####o#o#o#o#o#o#o####.......####o#o#o#####.............................................###o#o#ooo#o#o#####o#o#ooooooo#o#o####.",
    ".#####o###o###o#######.......#####o###o####.............................................######o##oo###o#######o#ooo#o#o#######.",
    ".####o#o#ooo#o#o#o####.......####o#o#o####..............................................#####o#o#ooo#o#o###o#ooooooooooo#o####.",
    ".#########o############......#############...............................................#########o###########o#ooo#o#o#######.",
    ".####o#o#o#o#o#o#o#o###......####o#o#o####...............................................####o#o#ooo#o#o###o#o#ooooooo#o#o####.",
    ".#####o###o###o###o#####......####o######................................................#####o###o###o#######o#ooooo#o###o###.",
    ".####o#o#ooo#o#o#o#o####......#####o#####.................................................###o#o#o#o#o#o###o#ooooooooooo#o#####",
    "##########o##############.....###########.................................................#########o##########o#ooooo#o########",
    "#####o#o#o#ooo#o#o#o#o####.....####o#####.................................................#####o#o#o#o#o#o#o#o#ooooooo#o#o#####",
    "######o###o#o#o###o###o###.....#########..................................................####o###oo##o#######o#ooooo#o###o####",
    "#####o#o#ooooo#o#o#o#o#####.....###o####..................................................#####o#o#o#o#o#o#o#ooooooooooo#o#####",
    "##########o#o##############.....########...................................................########o##########o#ooooo#o########",
    ".####o#o#o#ooo#o#o#o#o#o####.....#######...................................................####o#o#o#o#o#o#o#o#ooooooo#o#o#####",
    ".#####o###o#o#o###o###o######.....#####....................................................###o###oo##o###o###o#ooooo#o###o####",
    ".####o#o#ooooo#o#o#o#o#o#o####.....###.....................................................####o#o#o#o#o#o#o#ooooooooooo#o#####",
    ".#########o#o#o###############......#......................................................########o##########o#ooooo#o########",
    ".####o#o#o#ooo#o#o#o#o#o#o#####............................................................####o#o#o#o#o#o#o#o#ooooooo#o#o#####",
    ".#####o###ooo#o###o###o###o#####...........................................................###o###oo##o###o###o#ooooo#o###o####",
    ".####o#o#ooooooo#o#o#o#o#o#o#####..........................................................####o#ooo#o#o#o#o#ooooooooooo#o#####",
    ".#########ooooo#o################..........................................................#######o###########o#ooooo#o########",
    "..###o#o#o#ooo#ooo#o#o#o#o#o#o####.........................................................####o#ooo#o#o#o#ooo#ooooooo#o#o#####",
    "..####o###ooooo#o#o###o###o###o####........................................................###o###o###o###o#o#o#ooo#o#o###o###.",
    "..#####o#o#ooooooo#o#o#o#o#o#o#o####.......................................................####o#ooo#o#o#o#ooooooooooooo#o####.",
    "..##########ooo#o#o##################......................................................######oo#########o#o#ooo#o#o#######.",
    "..#####o#o#ooooooo#o#o#o#o#o#o#o#o####....................................................#####o#o#o#o#o#o#ooo#ooooooo#o#o####.",
    "...###o###o#ooooo#o###o###o###o###o#####..................................................####o##oo###o###o#o#o#ooo#o#o#######.",
    "...####o#o#ooooooooo#o#o#o#o#o#o#o#o#####.................................................#####o#o#o#o#o#o#ooooooooooooo#o####.",
    "...##########oooo#o#o#####################................................................##################o#ooooo#o########..",
    "....###o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o######..............................................###o#o#o#o#o#o#o#ooo#ooo#ooo#o#o###..",
    "....######o###ooooo#o#o###o###o###o###o######............................................#####o###o###o###o#o#ooooo#o#o######..",
    ".....####o#o#ooooooooooo#o#o#o#o#o#o#o#o#######..........................................####o#o#o#o#o#o#ooooooooooooo#o#####..",
    ".....#########o#ooo#o#o#############o############........................................#################o#o#ooo#o#o#######...",
    "......###o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#######......................................####o#o#o#o#o#o#o#ooooooo#ooo#o####...",
    "......####o###o#ooooo#o#o#o###o###o###oo##o##########..........................##.......######o###o###o###o#o#ooo#o###o#####...",
    "......#####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o########....................######......#####o#o#o#o#o#o#ooooooooooo#o#o###....",
    ".......#########o#ooooo#o#o#############oo##################............###########.....################o#o#ooooo#o########....",
    ".......####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o################################....###o#o#o#o#o#o#ooo#ooooooo#o#o#####....",
    "........######o###o#ooo#o#o#o#o###o###o###oo##o###o###########################o#####...#######o###o###o#o#o#ooo#o#o###o###.....",
    ".........####o#o#ooooooooooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#################o#o#o###....####o#o#o#o#o#o#ooooooooooo#o#o####.....",
    ".........#########o#ooooo#o#o#o##############oo###################################....##################o#ooooo#o########......",
    "..........###o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....#####o#o#o#o#o#o#ooo#ooo#o#o#o#####......",
    "..........####o###o#o#ooooo#o#o#o#o###o###o###o##oo###o###o###o###o###o###o######.....####o###o###o###o#o#ooo#o###o#####.......",
    "...........####o#o#ooooooooooooooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o####.....####o#o#o#o#o#o#ooooooooooo#o#o####.......",
    "............##########o#ooooo#o#o#o##################oooo######################......#################o#ooooo##########........",
    ".............####o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o####......#####o#o#o#o#o#ooo#ooooooo#o#o#####........",
    ".............#####o###o#o#ooooo#o#o#o#o###o###o###o###o###o###o###o###o######.......######o###o###o#o#o#ooo#o#o###o###.........",
    "..............#####o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......####o#o#o#o#o#o#ooooooooo#o#o#o####.........",
    "...............#########o#o#ooooooo#o#o#o##################################........###############o#o#ooooo##########..........",
    "................#####o#o#o#ooooooooooo#ooo#o#o#####o#o#o#o#o#o#o#o########........#####o#o#o#o#o#o#ooooooo#o#o#o#####..........",
    ".................#####o###o#o#o#ooooo#o#o#o###o#######o###o###o##########.........####o###o###o###o#ooooo#o###o#####...........",
    "..................#####o#o#ooooooooooooooooooo#o#o#####################..........####o#o#o#o#o#ooooooooooo#o#o#####............",
    "...................#########o#o#o#ooooooo#o#o#o######################............###############o#ooooo###########.............",
    "....................#####o#o#o#ooo#ooooooo#ooo#ooo#o#o############..............#####o#o#o#o#o#ooo#ooo#o#o#o#o####.............",
    ".....................#####o###o#o#o#o#ooooo#o#o#o#o###o############............#######o###o###o###########o######..............",
    "......................#####o#o#ooooooooooooooooooooooo#o#o###################.#####o#o#o#o###############o#o####...............",
    ".......................###########o#o#o#ooooooooo#o#o#o########################################################................",
    "........................#####o#o#o#ooo#ooo#ooooooo#ooo#ooo#o#o#o#############################o#o#o#o###o#o####.................",
    ".........................#####o###o#o#o#o#o#ooooooooo#o#o#o###o###o###################o###o###o###o###o######..................",
    "..........................#####o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####...................",
    "...........................#############o#o#o#o#o#ooooooooo#o#o#o##########################################....................",
    ".............................######o#o#o#o#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####.....................",
    "..............................########o###o###o#o#o#o#ooooooooo#o#o#o#o###o###o###o###o###o#######o######......................",
    "................................#######o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#######o#o####.......................",
    ".................................###################o#o#o#o#o#o#o#o#o#o#o#o############################........................",
    "...................................########o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#######o#o######.........................",
    ".....................................#########o###o###o###o###o###o###o###o###o###o###########o######..........................",
    ".......................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#######............................",
    ".........................................#########################################################.............................",
    "...........................................##############o#o#o#o#o#o#o#o###########o#o#o########...............................",
    "...............................................###################################o###o#######.................................",
    "..................................................###########################o#o#o#o########...................................",
    "......................................................#####################################....................................",
    ".............................................................####o#o#o#o#o#o############.......................................",
    "............................................................######o###################.........................................",
    ".............................................................######################............................................",
    "..............................................................#################................................................",
    "...............................................................##########......................................................"
  ] };

  const skull = { x: 16, y: 10, rows: [
    "....................................#################....................................",
    "..............................#############################..............................",
    "..........................####################################...........................",
    ".......................#############ooooooooooooooooo############........................",
    ".....................#########oooooooooooooooooooooooo#oooo########......................",
    "...................#######ooooooo#o#o#o#o#o#o#o#o#o#o###oooooo#######....................",
    ".................######ooooo################################ooooo######..................",
    "................#####oooo#o###o###o###o###o###o###o####o##o###o#ooo######................",
    "..............#####ooo###################o#o#o#o#o####oo##########ooo#####...............",
    ".............#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooo#####.............",
    "............####ooo##########ooooo#o#o#o#o#o#########o################oo#####............",
    "...........####oo#o###o###ooooooooo#o#o#o#o###o#####ooo###o###o###o###oooo####...........",
    "..........####oo#########ooooooooooo#o##############o####################oo####..........",
    ".........####oo#o#o#o#ooooooooooooo#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#oo####.........",
    "........####o#########oooooooooooo###################oo####################oo###.........",
    ".......####o##o###o##oooooooooo###o###o###o###o###o###oo##o###o###o###o###o#oo###........",
    ".......###oo#######ooooooooo#o#########################o#####################o####.......",
    "......###oo#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".....####o#######ooooooo#o#o#############################o####################oo###......",
    ".....###o#o###o##oooooo#o#o###o###o###o###o###o###o#######o###o###o###o###o###ooo###.....",
    "....###oo#######oooooo#o########################################################o###.....",
    "....###oo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#oo###....",
    "...###oo######oooooo#o###########################################################o###....",
    "...###o###o##oooooo#o#o###o###o###o###o###o###o#######o###o###o###o###o###o###o##oo###...",
    "..###oo######ooooo#o#############################################################oo###...",
    "..###oo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..###o#####ooooooo################################################################oo###..",
    ".###ooo###ooooooo#o###o###o###o###o###o###o#######o###o###o###o###o###o###o###o###oo###..",
    ".###oo######oooo###################################################################o###..",
    ".###ooo#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#ooo###.",
    ".###o######o#o###o#o#o#o#o#####################################o#o#o#o#o###########oo###.",
    ".###o#o###o#o#oo##########oo##o###o###o###o###o###o###o###o###oo##########o###o###ooo###.",
    "###oo######o#o#############o#o#############################o#o#############o########o###.",
    "###oo#o#o#o#oo###############oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o###.",
    "###oo####o#####################o#########################o##########################o###.",
    "###oo#o###ooo###################o#o###o###o###o###o###ooo###################o#o###o#o###.",
    "###oo######o###o#o###############o#####################o###############o#o###o######o###.",
    "###oo#o#o#o####oooooo#############o#o#o#o#o#o#o#o#o#ooo#############oooooo###oo#o#o#o###.",
    "###oo######o###o#o#ooo#o###########o#################o###########o#ooo#o#o###o######o###.",
    "###oo#o###oo####o#ooooooo###########o#o###o###o###ooo##########oo#ooooooo#####o###o#o###.",
    "###oo############o#ooooooo#o#################################o#ooooooo#o############o###.",
    "###oo#o#o#o######oooooooooooo###########o#o#o#o#oo##########oooooooooooo######o#o#o#o###.",
    "###oo############o#o#o#ooooooo#########o###################ooooooo#o#o#o############o###.",
    "###oo#o###o#######ooo#ooooooooooo######oo#o###o#o#######o#ooooooo#ooo#o#######o###o#o###.",
    ".###o######o#######o#o#o#o#ooooooo#####o#########o#####ooooooo#o#o#o#o#######o#####oo###.",
    ".###o#o#o#o#########ooooooooooooooo#####o#o#o#o#oo####ooooooooooooooo########oo#o#ooo###.",
    ".###o######o#########o#o#o#o#o#ooooo###o#########o###ooooo#o#o#o#o#o#########o#####oo###.",
    ".###ooo###oo##########ooo#ooo#ooooooo#oo##o###o###ooo#ooo#ooo#ooo#o###########o###oo###..",
    ".###oo#####o#############o#o#o#o#o###o#############o###o#o#o#o#o#############o#####o###..",
    ".###ooo#o#o#o########################oo#o#o#o#o#o#o#########################o#o#o#oo###..",
    "..###o#######o#############################################################o#######o###..",
    "..###oo###o###o####################oo#o###o###o###o#o#####################oo##o###ooo###.",
    "..###o#########o#################o#o#################o#o#################o#########oo###.",
    ".###ooo#o#o#o#o#o###############ooo#o#o#o#o###o#o#o#o#o#o###############ooo#o#o#o#ooo###.",
    ".###o########o###o#############o##########o###o##########o#############o###o########o###.",
    ".###o#o###o###oo##ooo#ooo#ooo#o###o###o##oo###oo##o###oo##ooo#ooo#ooo#o###o###o###o#oo###",
    "###oo##########o#####o#o#o#o###o#o######oo#####oo######o#o###o#o#o#o#####o##########oo###",
    "###oo#o#o#o#o#o#ooooo#o#o#o#ooooo#o#o#o#o#######o#o#o#o#ooooo#o#o#o#ooooo#o#o#o#o#o#oo###",
    "###oo##############o#o#o#o#o###########o#########o###########o#o#o#o#o##############oo###",
    ".###o#o###o###o###o###o###o###o###o###oo#########oo###o###o###o###o###o###o###o###ooo###.",
    ".###oo###############################oo###########oo##############################oo####.",
    "..###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####..",
    "..###oo################################oo#######oo##############################oo####...",
    "...###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo####....",
    "...###oo######################################################################oo####.....",
    "....###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####......",
    "....####oooooo########################################################oooooo######.......",
    ".....######oooooooo###o###########################################ooooooo########........",
    "......##########oooo#######o#o#o#o#######o#o#o#o#######o#o#o#o####ooo##########..........",
    "........###########oo#o##oo#ooo#ooo#####ooo#ooo#oo###oo#ooo#ooo###o#########.............",
    "...........########o#####ooo#o#o#o#o###ooo#o#o#o#o###ooo#o#o#o#o##o######................",
    "................###oo#o###o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o###o###...................",
    "................###oo####ooo#o#o#o#o###ooo#o#o#o#o###ooo#o#o#o#o#####....................",
    ".................###o#o##oo#ooo#ooo#####ooo#ooo#oo###oo#ooo#ooo######....................",
    ".................###o####ooo#o#o#o#o###ooo#o#o#o#o###ooo#o#o#o#o#####....................",
    ".................###ooo###o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o######....................",
    "..................###o###ooo#o#o#o#o###ooo#o#o#o#o###ooo#o#o#o#o####.....................",
    "..................###oo##oo#ooo#ooo#####ooo#ooo#oo###oo#ooo#ooo#####.....................",
    "..................###oo##o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o####.....................",
    "..................###oo###o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o####......................",
    "...................###o####o#o#o#o#######o#o#o#o#######o#o#o#o#####......................",
    "...................###o############################################......................",
    "....................###oo#########################################.......................",
    "....................#####oooooooooooooooooooooooooooooooooooooo###.......................",
    ".....................########ooooooooooooooooooooooooooooooooo###........................",
    ".......................##########################################........................",
    ".........................#######################################.........................",
    ".............................#################################..........................."
  ] };

  const left = { x: 32, y: 63, rows: [
    "...........................##........",
    "..........................####.......",
    ".........................######......",
    "........................########.....",
    ".......................#####o###.....",
    "......................#####o####.....",
    "....................######o#o####....",
    "...................######o#######....",
    "..................######ooo#o####....",
    ".................######oo#oo#####....",
    "................####o#ooo#o#o#####...",
    "...............######ooo#oo##o####...",
    ".............#####ooooooo#ooo#o###...",
    "............######oooooo###o######...",
    "...........#####ooooooo#o#ooo#o####..",
    "..........######oooooo###o#o#o#####..",
    ".........#####ooooooooo#o#ooo#o####..",
    "........######oooooooo#o###oo##o###..",
    "......######ooooooooo#o#o#o#o#o#####.",
    ".....####o#ooooooooooo###o#ooo######.",
    "....####o#ooooooooooo#o#o#ooo#o#####.",
    "...####o#ooooooooooo###ooo#o#######..",
    "..####o#ooooooooooo#o#ooo#o#o#####...",
    ".####oooooooooooooo##ooo#o#######....",
    "####o#o#o#ooooooooo#ooo#o#######.....",
    "#######o###o##oooo#oo##o######.......",
    ".#####o#o#o#o#o#o#o#o########........",
    "..#######o###o###o###o######.........",
    "...#####ooooooooo#o#o#o#o####........",
    "....###o#o#o#o#o#o#o###o######.......",
    ".....###o#ooo#ooo#o#o#o#o#o####......",
    ".....####o#o#o#o#o###o###o######.....",
    "......####o#ooooooo#o#o#o#o#o####....",
    ".......####o#o#o#o#o###o###o######...",
    "........####o#ooo#ooo#o#o#o#o#o####..",
    ".........####o#o#o#o#o###o###o######.",
    ".........#####ooooooo#o#o#o#o#o#o####",
    "..........#####o#o#o###o###o###o#####",
    "...........###o#o#ooo#o#o#o#o#o#o####",
    "...........######o#o#o###o###o######.",
    "............####o#ooooo#o#o#o#o#####.",
    ".............######o#o#o###o###o####.",
    "..............####o#o#o#o#o#o#o#####.",
    "...............######o#o#o###o#####..",
    "................####o#ooo#o#o#o####..",
    "................#######o###o#######..",
    ".................#####ooo#o#o#o####..",
    "..................###o###o###o####...",
    "..................####o#ooo#o#####...",
    "...................####o###o######...",
    "....................####o#o#o#####...",
    ".....................####o###o###....",
    "......................####o#o####....",
    ".......................####o#####....",
    ".......................#####o###.....",
    "........................########.....",
    ".........................#######.....",
    "..........................#####......",
    "...........................###.......",
    "............................#........"
  ] };

  const right = { x: 51, y: 63, rows: [
    ".........##...........................",
    "........####..........................",
    ".......######.........................",
    "......########........................",
    "......####o####.......................",
    "......####o#####......................",
    ".......####oo#####....................",
    ".......###o#o######...................",
    ".......####oooo#####..................",
    ".......#####o#o#o####.................",
    "........###ooo#ooo####................",
    "........####o#ooo#o####...............",
    "........####oooooooo#####.............",
    "........####o#o#ooo#o#####............",
    ".........###oo#ooooooo#####...........",
    ".........###o#o#o#ooo#o#####..........",
    ".........####oooooooooooo####.........",
    ".........#####o#o#ooooooo#####........",
    "..........###o#ooo#ooooooo######......",
    ".........#####o#o#o#ooooooo#o####.....",
    ".......######ooooooooooooooooo####....",
    "......######o#o#o#ooooooooooo#o####...",
    "....#######ooo#ooo#ooooooooooo#o####..",
    "...#####o#o#o#o#o#o#ooooooooooo#o####.",
    "..#####ooooooooooooooooooooooooooo####",
    ".#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    ".#####o#o#################o###o#####..",
    "..####oooooooooooooooooo#o#o#o#####...",
    "...#####o#o#o#o#o#o#o#o#o###o#o###....",
    "....####oo#ooo#ooo#oo##o#o#o#o###.....",
    ".....#####o#o#o#o#o###o###o######.....",
    "......####ooooooooo##o#o#o#o####......",
    ".......#####o#o#o###o###o######.......",
    "........####oo#oo##ooo#o#o####........",
    ".........#####o###o###o######.........",
    "..........####o#oooo#o#o#####.........",
    "...........#####o#o#o#######..........",
    "...........####ooo#o#o#o###...........",
    "..........####o#o#o###o####...........",
    "..........###ooooo#o#o####............",
    "..........####o#o###o####.............",
    ".........####o#ooo#o####..............",
    ".........#####o###o####...............",
    ".........###oooo#oo###................",
    ".........###o#o#o#####................",
    "........####oo#o#####.................",
    "........####o#o#o###..................",
    "........###ooo#o####..................",
    "........####o#o####...................",
    ".......####ooo####....................",
    ".......##########.....................",
    ".......###ooo###......................",
    ".......###o####.......................",
    "......#########.......................",
    "......########........................",
    "......#######.........................",
    ".......#####..........................",
    "........###...........................",
    ".........#............................"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  const { round:R, sin, cos, PI, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,split=pulse(t,8,23,53,69),fade=pulse(t,29,40,53,64);
    const h=R(14*split);
    rotate(swirl,60,60,t*PI/36);
    stretch(skull,60,54,1-fade,1-fade);
    rotate(left,53,93,-.65*split,-2*h,-h);
    rotate(right,67,93,.65*split,2*h,-h);
    if(t>=15&&t<44){
      for(let j=0;j<2;j++)for(let i=0;i<=min(150,(t-15)*6);i++){
        const a=i*PI/75, x=60+R(48*sin(a)),y=58-R(48*cos(a));
        disk(x,y,3-j,j?'o':'#');
        if(j&&i===(t-15)*6)glint(x,y,9);
      }
    }
    if(fade)for(let i=0;i<10;i++){
      const a=i*PI/5+.063*t,r=(23+19*(i%2))*fade,x=60+R(r*cos(a)),y=58+R(r*sin(a));
      disk(x,y,4+i%2);
      glint(x,y,4+3*(i%2));
    }
    return canvas;
  };
})();
return cursebreak_mono;
},
function(){
const offlineread_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const right = { x: 50, y: 22, rows: [
    ".......................###################......................",
    ".................##################################.............",
    "..............########################################..........",
    "...........############################################.........",
    ".........###########oooooo#####o###o###o######o#########........",
    ".......#########oooooooooo##o#o#o#o#o#o#o#o###ooooooo####.......",
    "......#######ooooooooooooo###o#o#o###o###o####oooooooo###.......",
    ".....#####oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo###.......",
    "....#####ooo#ooo#ooooooooo####ooo##o###o######oooooooo####......",
    "...####ooooooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#####.....",
    "..#####o#o#o#o#o#ooooooooo###ooooo###o###o####oooooooo######....",
    ".###oooooooooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo##o####...",
    ".####ooo#ooo#ooo#ooooooooo####ooo##o###o######oooooooo########..",
    ".###oooooooooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo##o#o####.",
    ".####o#o#o#o#o#o#ooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###oooooooooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#o#ooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#o#ooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#o#ooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#o#ooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#o#ooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#ooooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo####ooo##o###o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#ooo#o#o#o#o#o###oooooooo#oooo#####",
    ".####o#o#o#o#ooooooooooooo###ooooo###o###o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#ooo#o###o#o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo#####o#######o######oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o#o#o#######o#o###oooooooo#oooo#####",
    ".####o#o#o#o#ooooooooooooo###o######o####o####oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo##o#o####ooo##o#o###oooooooo#oooo#####",
    ".####ooo#ooo#ooooooooooooo########oooo########oooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooo##o####oooooo###o###oooooooo#oooo#####",
    ".####o#o#o#o#ooooooooooooo######oooooooo######oooooooo#ooo######",
    ".###ooooo#oooooooooooooooo#####oooooooooo#####oooooooo#oooo#####",
    ".####ooo#ooo#oooooooooooooo###oooooooooooo###ooooooooo#ooo#o####",
    ".###ooooo#oooooooooooooooooo#oooooooooooooo#oooooooooo#oooo#####",
    ".####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######",
    "####ooooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "#####ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooo#ooo#o####",
    "####ooooooooooooooooooooo##############################oooo#####",
    "#####o#o#o#o#o#oooo#######ooooooooooooooooooooooo######ooo######",
    "####ooooooooooo##oooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooo#oo#oooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#####",
    "#####o#ooooooooooo###o###ooooooooooooooooooooooooooooooo#o######",
    "#####oooooooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oooooo#o##oooooo###o###o###o###o###o###o###o###o###o###o####",
    "###oooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oo###oo##o###o###o###o###o###o###o###o###o#################.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################..",
    "#######o###o###o###o#########################################...",
    "######################################################..........",
    ".########################################.......................",
    "..##########################....................................",
    "...############................................................."
  ] };

  const left = { x: -5, y: 22, rows: [
    "......................###################.......................",
    ".............##################################.................",
    "..........########################################..............",
    ".........############################################...........",
    "........#########ooooooooooooooooooooooooooo###########.........",
    ".......###oooooooooooooooooooooooooooooooooooooo#########.......",
    ".......###ooooooooooooooooooooooooooooooooooooooooo#######......",
    ".......###oooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "......####ooooooooooooooooooooooooooooooooooooo#ooo#ooo#####....",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "....######ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####..",
    "...####o##ooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..####o###ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo####.",
    ".####o#o##ooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o####.",
    "###o#oooo#ooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo####.",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####.",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "####o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#####",
    "###o#oooo#oooooooooooooooooooooooooooooooooooooooooooo#oooo#####",
    "######ooo#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####",
    "###o#oooo##############################oooooooooooooooooooo#####",
    "####o#ooo######ooooooooooooooooooooooo#######oooo#o#o#o#o#o#####",
    "###o#oooooooooooooooooooooooooooooooooooooooooo##oooooooooo#####",
    "######oooooooooooooooooooooooooooooooooooooooooooooo#oo#ooo#####",
    "###o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooo#####",
    "####o###ooooooooooooooooooooooooooooooo#o###o##oooooooooo#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#oooooooo#####",
    "######o###o###o###o###o###o###o###o###o###o##oooooo###oooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#oooo###",
    ".###################o###o###o###o###o###o###o###o###ooo#o##o####",
    "..#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...###########################################o###o###o###o#####",
    "..........######################################################",
    ".......................########################################.",
    "....................................##########################..",
    ".................................................############..."
  ] };

  const cover = { x: 52, y: 25, rows: [
    "......................################....................",
    "....##################################################....",
    "..######################################################..",
    ".######################o###o###o###o#####################.",
    ".###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o####.",
    "#####o###o###############o###o###o###################o####",
    "####o#o#o#o###########o#ooo#o#o#o#o#o#################o###",
    "###o###o#####ooooooo###ooooo###o###o####oooooooooooo######",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooo#o####ooo##o###o######oo#ooo#ooo#oo#####",
    "###oooooo###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###oooooo###oooo#ooo###ooooo###o###o####oooooooo#o#oo#####",
    "###oooooo###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###ooooooo##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "###oooooo###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###oooooo###oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###ooooo###o###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o#o#o#o#o###ooooooooooooo#####",
    "#####o###o##oooooooo####ooo##o###o######oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#ooo#o###o#o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###o###o#######o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#o#o#######o#o###ooooooooooooo#####",
    "#####o###o##oooooooo#####o####o#########oooooooooo#oo#####",
    "####o#o#o###oooooooo##o#o####ooo##o#o###ooooooooooooo#####",
    "###o###o####oooo#ooo###o####oooo###o####oooooooooo#oo#####",
    "####o#o#o###oooooooo##o####oooooo###o###ooooooooooooo#####",
    "#####o###o##oooooooo######oooooooo######oooooooooo#oo#####",
    "####o#o#o###oooooooo#####oooooooooo#####ooooooooooooo#####",
    "###o###o####oooo#oooo###oooooooooooo###ooooooooooo#oo#####",
    "####o#o#o###oooooooooo#oooooooooooooo#ooooooooooooooo#####",
    "#####o###o##oooooooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###o###o####oooo#ooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o###o##oooooooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###o###o####oooo#ooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o###o##oooooooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###o###o####oooo#ooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o###o##oooooooooooooooooooooooooooooooooooooo#oo#####",
    "###oooooo###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###oooooo###oooo#ooooooooooooooooooooooooooooooooo#oo#####",
    "###oooooo###ooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o###o##oooooooooooooooooooooooooooooooooooooo#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###o###o####oooo#ooooooooooooooooooooooooooooooo#o#oo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###ooooooo##oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "###oooooo###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###oooooo###oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o###o##ooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####",
    "###o###o#####ooooooooooooooooooooooooooooooooooooooo######",
    "####o#o#o#o###########################################o###",
    "#####o###o###########################################o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o###o###o###o###o###o###o###o###o###o###o###o###o####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".########################################################.",
    "..######################################################..",
    "....##################################################...."
  ] };

  const signal = { x: 60, y: -4, rows: [
    ".........#.....................................................",
    "......#######..................................................",
    ".....#########.................................................",
    "....#####o#####................................................",
    "...###ooooooo###...............................................",
    "..###oooo#oooo###..............................................",
    "..###oo#####ooo###.............................................",
    "..###oo######ooo###.......###########..........................",
    ".###oo########ooo###...#################.......................",
    ".###oo#########ooo#########################....................",
    "..###oo#########oo#########o#o#o#o#o##########.................",
    "..###oo#########ooo#####ooooooooooooooo#########...............",
    "..###ooo#########ooo##oooo#o#o#o#o#o#ooooo########.............",
    "...###ooo#########ooo##oo#ooo#ooo#ooo#ooooooo#######...........",
    "....###ooo#########ooo###o#o#o#o#o#o#o#o#o#ooo#######..........",
    ".....###ooo#########ooo##oo#ooo#ooo#ooo#ooo#ooooo#####.........",
    "......###ooo#########ooo###o#o#o#o#o#o#o#o#o#o#ooo######.......",
    "......####ooo#########ooo###########o#ooo#ooo#oooooo#####......",
    ".....######ooo#########oo################o#o#o#o#ooo######.....",
    "....####oo##oo#########ooo################o#ooo#ooooooo####....",
    "...####o#o##ooo#########ooo###......#########o#o#o#o#o#o####...",
    "..####ooo#o##ooo#########ooo###........#######ooo#ooo#ooo####..",
    ".####o#o#o#o##ooo#########ooo###..........#######o#o#o#o#o####.",
    ".###ooo#ooo#o##ooo#########ooo######........#####oo#ooo#ooo###.",
    ".####o#o#o#o####ooo#########ooo########......######o#o#o#o####.",
    "###oo#ooo#o######ooo#########ooo##########.....#####o#ooo#oo###",
    ".####o#o#o########ooo#########oo###o########....#####o#o#o####.",
    ".###ooo#o#####..###oo#########ooo##oooo#######...#####o#ooo###.",
    ".###########....###ooo#########ooo###ooo#######....###########.",
    "..#########....#####ooo#########ooo###ooo#o#####....#########..",
    "...#######....#######ooo#########ooo###o#ooo#####....#######...",
    "......#......####ooo##ooo#########ooo###oooooo####......#......",
    "............#####ooo###ooo#########ooo###o#ooo#####............",
    "...........####oooooo###ooo#########ooo###oooooo####...........",
    "...........####ooo#o#o###ooo#########oo##o#o#ooo####...........",
    "...........###o#ooo#ooo###ooo########ooo##o#ooo#o###...........",
    "..........###o#o#o#o#o#####oo#########ooo##o#o#o#o###..........",
    "...........###ooo#ooo######ooo#########ooo##o#ooo###...........",
    "...........####o#o######.###ooo#########ooo##o#o####...........",
    "...........#####o######...###ooo#########ooo##o#####...........",
    "............##########.....###ooo#########ooo######............",
    ".............#######.......####ooo#########ooo####.............",
    "................#.........##oo##ooo#########oo###..............",
    ".........................##oooo##ooo########ooo###.............",
    "........................##oooooo##oo#########ooo###............",
    "........................##oooooo##ooo#########ooo###...........",
    "........................###ooo#oo##ooo#########ooo###..........",
    ".......................###oooooooo##ooo#########ooo###.........",
    "........................###o#ooo#o###ooo#########ooo###........",
    "........................####ooooo#oo##ooo#########ooo###.......",
    "........................###o#o#o#ooo###ooo#########oo###.......",
    ".........................###ooo#ooo#####ooo########ooo###......",
    "..........................#####o#####.###oo#########ooo###.....",
    "...........................#########..###ooo#########ooo###....",
    "............................#######....###ooo#########ooo###...",
    "...............................#........###ooo#########oo###...",
    ".........................................###ooo########oo###...",
    "..........................................###ooo########oo###..",
    "...........................................###ooo######oo###...",
    "............................................###ooo#####oo###...",
    ".............................................###oooo#oooo###...",
    "..............................................###ooooooo###....",
    "...............................................#####o#####.....",
    "................................................#########......",
    ".................................................#######.......",
    "....................................................#.........."
  ] };

  const done = { x: -27, y: -27, rows: [
    "...........................#...........................",
    "....................###############....................",
    "..................###################..................",
    "...............#########################...............",
    "..............#######o#o#o#o#o#o#o#######..............",
    "............######o#o#o#o#o#o#o#o#o#o######............",
    "...........######o#o###############o#o######...........",
    "..........####o#######################o######..........",
    ".........####o#o#####o#ooooo#o#o#o#####o#o####.........",
    "........####o#o#####ooooo###o###o#######o#o####........",
    ".......####o#o###o#ooo#o#o#o#o#o#o#o#o###o#o####.......",
    "......####o######oo###o###o###o###o###o##########......",
    ".....####o#####ooo#o#o#o#o#o#o#o#o#o#o#o#####o####.....",
    ".....###o#o####oo###o###o###o###o###o#######o#o###.....",
    "....###o#o###ooo#o#o#o#o#o#o#o#o#o#o####o####o#o###....",
    "...##########oo###o###o###o###o###o###ooooo###o#####...",
    "...####o###ooo#o#o#o#o#o#o#o#o#o#o###oooooo####o####...",
    "...###o####oo###o###o###o###o###o###oooooooo####o###...",
    "..###o#####o#o#o#o#o#o#o#o#o#o#o###oooooooo######o###..",
    "..####o###o###o###o###o###o###o###ooooooooo##########..",
    ".####o###ooo#o#o#o#o#o#o#o#o#o###ooooooooo###o###o####.",
    ".###o###ooo#o###o###o###o###o###ooooooooo###o#####o###.",
    ".####o###o#o#o#o#o#o#o#o#o#o###ooooooooo###o#o###o####.",
    ".########oo#######o###o###o####ooooooooo##o###o###o###.",
    ".####o###o####o####o#o#o#o####ooooooooo####o#o###o####.",
    ".###o###oo##ooooo###o###o####ooooooooo######o#####o###.",
    ".####o##oo##oooooo###o#o####ooooooooo####o#o#o###o####.",
    "########o##oooooooo###o####ooooooooo######o###o###o####",
    ".####o##oo##oooooooo######ooooooooo####o#o#o#o###o####.",
    ".###o###o###ooooooooo####ooooooooo######o###o#####o###.",
    ".####o###o###ooooooooo##ooooooooo####o#o#o#o#o###o####.",
    ".#########o###ooooooooo#ooooooooo#####o###o###o###o###.",
    ".####o###o#o###ooooooooooooooooo###o#o#o#o#o#o###o####.",
    ".###o###o###o###ooooooooooooooo#####o###o###o#####o###.",
    ".####o###o#o#o###ooooooooooooo###o#o#o#o#o#o#o###o####.",
    "..####o###o###o###ooooooooooo#####o###o###o##########..",
    "..###o#####o#o#o###ooooooooo###o#o#o#o#o#o#o#####o###..",
    "...###o#####o###o###ooooooo#####o###o###o###o###o###...",
    "...####o###o#o#o#o###ooooo###o#o#o#o#o#o#o#o###o####...",
    "...###########o###o####o######o###o###o###o###o#####...",
    "....###o#o###o#o#o#o#######o#o#o#o#o#o#o#o###o#o###....",
    ".....###o#o#####o###o###o###o###o###o###o###o#o###.....",
    ".....####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.....",
    "......####o#######o###o###o###o###o###o##########......",
    ".......####o#o###o#o#o#o#o#o#o#o#o#o#o###o#o####.......",
    "........####o#o#####o###o###o###o#######o#o####........",
    ".........####o#o#####o#o#o#o#o#o#o#####o#o####.........",
    "..........####o#######################o######..........",
    "...........######o#o###############o#o######...........",
    "............######o#o#o#o#o#o#o#o#o#o######............",
    "..............#######o#o#o#o#o#o#o#######..............",
    "...............#########################...............",
    "..................###################..................",
    "....................###############....................",
    "...........................#..........................."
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
    const t=frame%68,shut=pulse(t,6,23,46,62),x=-R(25*shut);
    paint(right,x);
    if(shut<=.5)stretch(left,54,40,1-2*shut,1,x);
    else stretch(cover,54,40,2*shut-1,1,x);
    paint(signal);
    const k=pulse(t,23,30,43,50)+.14*pulse(t,27,30,31,35);
    stretch(done,0,0,k,k,87,94);
    return canvas;
  };
})();
return offlineread_mono;
}
]);
