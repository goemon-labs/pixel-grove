window.pixelBatch("601-mono",[
function(){
const pitcher_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pivot = { x: 18, y: 71, rows: [
    "....#######################...............",
    "...#########################..............",
    "..###########################.............",
    ".####o#o#o#o#o#o#o#o#o#o#o####............",
    ".###ooooo#oooooooooooooooo####............",
    ".####o#o###o#o#o#o#o#o#o#o####............",
    ".###oooo###ooooooooooooooo####............",
    ".####o#o###o#o#o#o#o#o#o#o####............",
    ".###oooo###ooooooooooooooo####............",
    ".####o#o###o#o#o#o#o#o#o#o###.............",
    ".###oooo###ooooooooooooooo###.............",
    "#####o#o###o#o#o#o#o#o#o#o###.............",
    "####oooo###ooooooooooooooo###.............",
    "#####o#o###o#o#o#o#o#o#o#####.............",
    "####o#o####oooooooooooooo####.............",
    "#####o#o###o#o#o#o#o#o#o#####.............",
    "####ooo#####ooooooooooooo####.............",
    "#####o#o###o#o#o#o#o#o#o#####.............",
    "####ooo#####o#ooooooooooo####.............",
    "###o#o#o###o#o#o#o#o#o#o####..............",
    "####oooo####o#o#ooooooooo###..............",
    ".####o#o###o#o#o#o#o#o#o####..............",
    ".####oooooooooo#o#ooooooo###..............",
    "..###o#o#o#o#o#o#o#o#o#o####..............",
    "..####ooooooooooooooooo####...............",
    "...####o#o#o#o#o#o#o#o####................",
    "....#########oooooooo####.................",
    ".....###################..................",
    ".....###o###############..................",
    ".....###################..................",
    ".....###o#o#o#o#o#o#o###..................",
    ".....######o###o###o####..................",
    ".....###oooooooooo######..................",
    ".....###ooooo###########..................",
    ".....####################.................",
    "....############################..........",
    "...##########oooo##################.......",
    "..#######ooooooooo##o################.....",
    "..######oooooooooooo###o##############....",
    "..#######oooo###ooooooo###o############...",
    "..################ooooo##o##############..",
    "..#################oooooo################.",
    "..###################ooooo###############.",
    ".######################oooo##############.",
    ".#######################oo################",
    ".#####ooooooooooooooooooooooooooooo######.",
    ".########################################.",
    ".########################################.",
    "..######################################..",
    "...####################################...",
    "....##################################...."
  ] };

  const stride = { x: 46, y: 71, rows: [
    "....#######################...............",
    "...#########################..............",
    "..###########################.............",
    ".###oooooooooooooooooooooo####............",
    ".###ooooo#oooooooooooooooo####............",
    ".###oooo###ooooooooooooooo####............",
    ".###oooo###ooooooooooooooo####............",
    ".###oooo###ooooooooooooooo####............",
    ".###oooo###ooooooooooooooo####............",
    ".###oooo###ooooooooooooooo###.............",
    ".###oooo###ooooooooooooooo###.............",
    "####oooo###ooooooooooooooo###.............",
    "####oooo###ooooooooooooooo###.............",
    "####oo#o###oooooooooooooo####.............",
    "####o#o####oooooooooooooo####.............",
    "####oo#o###oooooooooooooo####.............",
    "####ooo#####ooooooooooooo####.............",
    "####oooo###o#oooooooooooo####.............",
    "####ooo#####o#ooooooooooo####.............",
    "###ooooo###o#o#oooooooooo###..............",
    "####oooo####o#o#ooooooooo###..............",
    ".###oooo###o#o#o#oooooooo###..............",
    ".####oooooooooo#o#ooooooo###..............",
    "..###ooooooooooooooooooo####..............",
    "..####ooooooooooooooooo####...............",
    "...###oooooooooooooooo####................",
    "....#########oooooooo####.................",
    ".....###################..................",
    ".....###o###############..................",
    ".....###################..................",
    ".....###o#o#o#o#o#o#o###..................",
    ".....######o###o###o####..................",
    ".....###oooooooooo######..................",
    ".....###ooooo###########..................",
    ".....####################.................",
    "....############################..........",
    "...##########oooo##################.......",
    "..#######ooooooooo##o################.....",
    "..######oooooooooooo###o##############....",
    "..#######oooo###ooooooo###o############...",
    "..################ooooo##o##############..",
    "..#################oooooo################.",
    "..###################ooooo###############.",
    ".######################oooo##############.",
    ".#######################oo################",
    ".#####ooooooooooooooooooooooooooooo######.",
    ".########################################.",
    ".########################################.",
    "..######################################..",
    "...####################################...",
    "....##################################...."
  ] };

  const player = { x: 4, y: -1, rows: [
    "....................................#........................................................",
    "..........................#########################..........................................",
    "......................##################################.....................................",
    "...................########################################..................................",
    ".................###############o#o#o#o#o##oooo##############................................",
    "...............##########o#oooo###########oooooooooooo#########..............................",
    "..............#######oooooooooo##########oooooooooooooooo########............................",
    "............#######ooo#ooo#oo##ooooo#ooooooooooooooooooooooo#######..........................",
    "...........#####ooooooooooo##oooooooooooooo##ooooooooooooooooo######.........................",
    "..........#####o#o#o#o#o#o##oooooooooooooo##oooooooooooooooooooo#####........................",
    ".........####ooooooooooo##oooooooooooooo##ooooooooooooo#ooooooooo#####.......................",
    "........#####o#ooo#ooo###o#ooooooooooooo#ooooooooooooo###oooooooooo####......................",
    ".......#####oooooooooo##ooooooooooooooo#ooooooooooooo#####oooooooooo####.....................",
    "......#####o#o#o#o#o#o#o#o#ooooooooooo##oooooooooooo#######oooooooooo####....................",
    ".....#####ooooooooooo##ooooooooooooooo#ooooooooooooo#######ooooooooooo####...................",
    ".....####o#o#o#ooo#o###ooo#ooooooooooo#oooooooooooo####o####ooooooooooo###...................",
    "....####ooo#oooooooo#oooooooooooooooo#oooooooooooo####ooo####oooooooooo####..................",
    "...####o#o#o#o#o#o#o#o#o#o#oooooooooo#ooooooooooo####ooooo####oooooooooo####.................",
    "...###ooo#ooooooooo#ooooooooooooooooo#oooooooooo####oooooo####ooooooooooo###.................",
    "..#####o#o#o#o#ooo##oo#ooo#ooooooooo#oooooooooooo####ooooo####ooooooooooo####................",
    "..###oo#ooo#oooooo#ooooooooooooooooo#ooooooooooooo####ooo####ooooooooooooo###................",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooooooooo#oooooooooooooo###ooo###oooooooooooooo####...............",
    ".#####ooo#oooooooo#ooooooooooooooooo#oooooooooooooo####o####oooooooooooooo####...............",
    ".####o#o#o#o#o#oo##ooo#ooo#ooooooooo#ooooooooooooooo###############oooooooo###...............",
    ".###ooo#ooo#ooooo#ooooooooooooooooo#ooooooooooo####################################..........",
    "#####o#o#o#o#o#o###o#o#o#o#oooooooo#oooooo############################################.......",
    "####o#ooo#ooooooo#ooooooooooooooooo#ooo#############o#o#o#o#o#o#o#o#o#o#o###############.....",
    "#####o#o#o#o#o#oo##ooo#ooo#oooooooo##################ooooooooooooooooooooo###############....",
    "####ooo#ooo#oooo##oooooooooooooooo########o#o#ooooooooooooooooooooooooooooooooooo#o#######...",
    "###o#o#o#o#o#o#o#o#o#o#o#o#oooo###########ooooooooooooooooooooooooooooooooooooooooo########..",
    "###oo#ooo#oooooo#ooooooooooooo######o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooo#o#####.",
    "###o#o#o#o#o#o#o#o#ooo#ooo#o########ooooooooooo#################################ooo##########",
    "####ooo#ooo#ooo##oo#ooo#ooo#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#####o##########oo#######################################################",
    "###oo#ooo#ooo#######o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "###o#o#o#####o#o#o#o#o#o###################################################################..",
    "####ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "###o#o#o#o#o#o#o#o#o#o#o#################################################################....",
    "#######################################################################################......",
    ".################################ooooooo#############################################........",
    "..#################ooooo#########ooooooo#######oooooooooooooooo###################...........",
    "...################o#o#o#o#######oooooo#########ooooooooooooooo###ooo#ooooo####..............",
    "....####o##########oooooooo#####o#ooooo####ooo##ooooooooooooooo###ooo#oooooo###..............",
    "....###################ooo#######oooooo####ooo##oooooooooooooo#########ooooo####.............",
    ".....###o######oo#######oooo####ooooooo####ooo##ooooooooooooooo#######oooooo####.............",
    ".....##########o#########o#o#####ooooo###########oooooooooooooo#######ooooooo###.............",
    "......####o#o##o###ooo####oo###oo#ooooo#########ooooooooooooooo#######ooooooo###.............",
    "......#########oo##ooo#####oo##o#oooooo#########ooooooooooooooo#######ooooooo####............",
    ".......###o#o##ooooooooo###o###oooooooo#########ooooooooooooooooooo##oooooooo####............",
    ".......########o#o#o#o#####o###o#oooooo#########oooooooooooooooo#####oooooooo####............",
    "........####o##oooooo####ooo##ooo#oooooo#######ooooooooooooooooooo#oooooooooo####............",
    ".........######ooo#o####oo#o###o#ooooooo#ooo###oooooooooooooooooooooooooooooo####............",
    "..........######ooooo##oooo##ooo#oo#oo#oo#####oooooooooooooooooooooo#oo#ooooo####............",
    "...........######o#o#o#o#o###o###o##o##oooo#ooooooooooooooooooooooo##o##ooooo####............",
    "............######ooooooo###o#o#o##oo#ooooooooooooooooo####oooooooo#oo#oooooo###.............",
    ".............########o#####o#o#o##oo#oooooooooooooo#########oooooo#oo#oooooo####.............",
    "..............##############oooooooooooooooooooooo#########ooooooooooooooooo####.............",
    "...............##############o#o#oooooooooooooooooo####oooooooooooooooooooo####..............",
    "................######o#o#o###ooo#ooooooooooooooooooooooooooooooooooooooooo####..............",
    "................###############o#ooooooooooooooooooooooooooooooooooooooooo####...............",
    "................###ooo######o###ooooooooooooooooooooooooooooooooooooooooo####................",
    "...............####ooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "...............####oooooooo#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..................",
    "..............####oo#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "..............####ooooooooooooooooo######ooooooooooooooooooooooo#########....................",
    "..............###ooooo#o#o#o#o#o#o#o###########o#o#o#o#o###############......................",
    "..............###oooo#ooo#ooo#ooo#ooooo###########################oo####.....................",
    ".............####ooooo#o#o#o#o#o#o#ooooooo###################ooooooo####.....................",
    ".............####oooooooooooooooooooooooooo#########oooooooooooooooo####.....................",
    ".............####ooooo#o#o#o#o#o#o#o#ooooooo########oooooooooooooooo####.....................",
    ".............####oooo#ooo#ooo#ooo#oooooooooooo#####ooooooooooooooooo####.....................",
    ".............####ooooo#o#o#o#o#o#o#o#oooooooooo###oooooooooooooooooo###......................",
    ".............####ooooooooooooooooooooooooooooooo#ooooooooooooooooooo###......................",
    ".............####ooooo#o#o#o#o#o#o#o#o#ooooooooo#oooooooooooooooooo####......................",
    ".............####oooo#ooo#ooo#ooo#ooo#oooooooooo#oooooooooooooooooo####......................",
    ".............####ooooo#o#o#o#o#o#o#o#o#ooooooooo#oooooooooooooooooo####......................",
    ".............####ooooooooooooooooooooooooooooooo#oooooooooooooooooo####......................",
    ".............####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooo###.......................",
    ".............####oooo#ooo#ooo#ooo#ooo#ooo#ooo#########ooooooooooooo###.......................",
    "..............###o############################ooooooo#################.......................",
    "..............###o###########################ooooooooo################.......................",
    "..............###############################oo######o################.......................",
    "..............###############################oo######o################.......................",
    "..............###############################oo######o###############........................",
    "...............###############################ooooooo################........................",
    "...............######################################################........................",
    "................####################################################.........................",
    ".................##################################################..........................",
    "..................################################################..........................."
  ] };

  const mitt = { x: 51, y: 40, rows: [
    "...............................#.....................",
    "............................#######..................",
    "...........................#########.................",
    "..........................#####o#####.#..............",
    ".........................#######o#########...........",
    ".........................####o#o#o#########..........",
    "........................####ooo#o#####o#####.........",
    ".....................######o#ooo#####o#o#####........",
    "....................########o##oo###o###o####........",
    "...................########o#o#o###ooo#o#o###........",
    "..................############o###o#ooo#o#o###.......",
    "..................#######o#####o###o#ooo#o#######....",
    "..................####o#o#o#o#######o###o#########...",
    ".................####o#ooo#ooo###o#o#o#o#####o#####..",
    "............####.###o#o#ooo#o#oo##o#ooo####oo#o#####.",
    "........###########o#ooooooo#oooo###oooo##oooo#o####.",
    "......##############o#o#ooo#o#ooo###ooo###ooo###o###.",
    ".....#######oooo###ooooooooooo#ooo###ooo###ooo#o#o###",
    "....####o#o#o#o###o#ooooooooo#ooooo##ooo###ooo##o####",
    "...####oooooooo##ooooooo#oooooo#oooo#ooooo##ooo#####.",
    "..####o#o#o#o###o#ooooo#o#ooo#o#ooo#o#ooo###ooo#####.",
    "..###ooooooooo##oooooo#ooo#ooo###o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o###ooooo#o#o#o#o#####o###o###o###o####..",
    ".###ooooooooo##ooooo#ooo#ooo#########o#o#o#o#o#o###..",
    ".###o#o#o#o###o#ooo#o#o#o#o#o###############o######..",
    ".###ooooooo####ooo#ooo#ooo#o###############o#o#####..",
    "####o#o#o#o###ooooo#o#o#o#o###o###o###########o####..",
    ".###oooooo###ooooooo#ooo#oo##o#o#o#o#o#o###o#o#####..",
    ".###o#o#o###ooooo#o#o#o#o#o#####o###o###o###o######..",
    ".###oooooo##oooooo#ooo#ooo###o#o#o#o#o#o#####o#####..",
    ".###o#o#o###o#o#o#o#o#o#o#####o###o###o#######o###...",
    "..###oooo##o#ooo#ooo#ooo###o#o#o#o#o#o#o#####o####...",
    "..####o#o###o#o#o#o#o#o####oo###o###o#######o#####...",
    "...####ooo##oo#ooo#ooo#o###ooo#o#o#o#o#####o#o####...",
    "....####o###o#o#o#o#o#o###o##oo###o#######o######....",
    ".....########ooo#ooo#o###o#o#o#ooo#oooo##o#o#####....",
    "......########o#o#o#o###o###o###ooooo###o###o####....",
    "........#########o#####o#o#o#o#o#o#o###o#o#o####.....",
    "............##########o###o###o###o###o###o####......",
    "..............#########o#o#o#o#o#o#o#o#o#o#####......",
    ".................###########o###o###o###o#####.......",
    "...................########o#o#o#o#o#o#o#####........",
    "......................############o#########.........",
    "........................###################..........",
    "..........................###############............",
    ".............................##########.............."
  ] };

  const hand = { x: -11, y: -11, rows: [
    "...........#...........",
    ".......#########.......",
    ".....#############.....",
    "....###############....",
    "...#####ooooooo#####...",
    "..####ooo#ooo#ooo####..",
    "..###ooooooooooooo###..",
    ".#####o#o#o#o#o#o#####.",
    ".###ooooooooooooooo###.",
    ".###o#ooo#ooo#ooo#o###.",
    ".###ooooooooooooooo###.",
    "####o###o#o#o#o#o#o####",
    ".###oo###oooooooooo###.",
    ".###o#ooo##oo#ooo#o###.",
    ".###ooooooo###ooooo###.",
    ".#######o#o#o###o#####.",
    "..###oo###oooooooo###..",
    "..####ooo###o#ooo####..",
    "...#####ooo##oo#####...",
    "....###############....",
    ".....#############.....",
    ".......#########.......",
    "...........#..........."
  ] };

  const ball = { x: -11, y: -11, rows: [
    "...........#...........",
    ".......#########.......",
    ".....#############.....",
    "....#######o#######....",
    "...#####ooooooo#####...",
    "..####ooooooooooo####..",
    "..####ooooooooooo####..",
    ".#######ooooooo#######.",
    ".###oo##ooooooo##oo###.",
    ".###o###ooooooo###o###.",
    ".###oo###ooooo###oo###.",
    "###oooo#ooooooo#oooo###",
    ".#######ooooooo#######.",
    ".###oo##ooooooo##oo###.",
    ".###oo#ooooooooo#oo###.",
    ".######ooooooooo######.",
    "..#####ooooooooo#####..",
    "..####ooooooooooo####..",
    "...#####ooooooo#####...",
    "....#######o#######....",
    ".....#############.....",
    ".......#########.......",
    "...........#..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 24, 1, 1);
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
    const t=frame%54, lift=pulse(t,4,13,17,24), pitch=pulse(t,17,24,32,47);
    const dx=R(11*pitch-4*lift),dy=R(4*pitch-2*lift);
    paint(pivot);
    rotate(stride,61,81,-.79*lift,R(16*pitch),-R(16*lift));
    paint(player,dx,dy);
    paint(mitt,dx-R(25*pitch+14*lift),dy+R(9*pitch-4*lift));
    const cock=pulse(t,3,13,19,23),cast=pulse(t,18,23,26,44);
    const x=R(12-11*cock+69*cast),y=R(76-30*cock-19*cast+6*pitch);
    stroke(32+dx,65+dy,x,y,9);
    stroke(32+dx,63+dy,x,y-2,1,'o');
    disk(32+dx,65+dy,11);
    disk(32+dx,64+dy,8,'o');
    paint(hand,x,y);
    if(t<23||t>=47)paint(ball,x+2,y-10);
    else if(t<27)paint(ball,94+7*(t-23),50-3*(t-23));
    return canvas;
  };
})();
return pitcher_mono;
},
function(){
const puffcastle_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 171;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tail = { x: -5, y: 26, rows: [
    ".................................##.......................",
    "...............................#####......................",
    "..............................#######.....................",
    ".............................#########....................",
    "............................######o###....................",
    "...........................####oooo###....................",
    "..........................####o#o#o###....................",
    ".........................###oo#ooo####....................",
    "........................####o#o#o#o###....................",
    ".......................####oooooooo###....................",
    "......................####o#ooooo#o###....................",
    "......................###o#ooooooo####....................",
    ".....................#####ooooooo#o###....................",
    ".....................###ooooooooooo###....................",
    "....................####o#ooooo#o#o###....................",
    "....................####oooooo#ooo####....................",
    "....................####ooooooo#o#o###....................",
    "...##..............####oooooooooooo###....................",
    "..######...........#####ooooo#o#o#####....................",
    ".#########.........####ooooooo#ooo####....................",
    "############.......###o#ooooo#o#o#####....................",
    "####oo########.....###oooooooooooo####....................",
    "####o#o#o######....###ooooooo#o#o#####....................",
    ".###oo#ooo######...####ooooooo#ooo###.....................",
    ".###o#o#o#o######.####ooooooo#o#o####.....................",
    ".####ooooooooo########oooooooooooo###.....................",
    ".#####ooo#o#o#o#######ooooooo#o#o####.....................",
    "..###o#ooooooo#o#######ooooooo#oo####.....................",
    "..####o#ooooo#o#o#####ooooooo#o#o####.....................",
    "..####oooooooooooo####ooooooooooo###......................",
    "...###o#o#ooooo#o#o###ooooooo#o#o###......................",
    "...####ooo#ooooooo#####ooooooo#oo###......................",
    "...#####o#o#ooooo#o###o#ooo#o#o#####......................",
    "....###ooooooooooooo##oooooooooo####......................",
    "....####o#o#ooooooo#o#o#o#o#o#o#####......................",
    "....####oo#oooooooooo##ooo#ooo#o####......................",
    ".....###o#o#o#ooooooo#o#o#o#o#o#####......................",
    ".....####ooooooooooooooooooooooo####......................",
    "......####o#o#o#ooooo#o#o#o#o#o#####......................",
    "......#####ooo#ooo#ooo#ooo#ooo#oo###......................",
    ".......###o#o#o#o#o#ooo#o#o#o#o#o#######..................",
    ".......####oooooooooooooooooooooo###########..............",
    ".......#####o#o#o#o#o#ooo#o#o#o#o################.........",
    "........####oo#ooo#ooo#ooo#ooo#ooo#ooo##############......",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...",
    ".........####ooooooooooooooooooooooooooooooooo##########..",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "...........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".............###ooooooooooooooooooooooooooooooooooooo####.",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..............#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "................#####ooooooooooooooooooooooooooooo####....",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...................#####oo#ooo#ooo#ooo#ooo#ooo#oo####.....",
    "....................######o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....................#######oooooooooooooooooooo###.......",
    ".......................#########o#o#o#o#o#o#o#o####.......",
    "........................#############o#ooo#ooo####........",
    "..........................#######################.........",
    ".............................###################..........",
    ".................................##############..........."
  ] };

  const castle = { x: 21, y: -8, rows: [
    "......................................###......................................",
    ".....................................#########.................................",
    ".....................................#####o#o#####.............................",
    ".....................................####o#o#o#o#o####.........................",
    ".....................................#####o#o#o#o#o#o#####.....................",
    ".....................................####o#o#o#o#o#o#o#o#o#....................",
    "....................................######o#o#o#o#o#o#o###.....................",
    "....................................#####o#o#o#o#o#o###........................",
    "...................................#######o#o#o#####...........................",
    "...................................######o#o####...............................",
    "...................................##########..................................",
    "..................................###########..................................",
    ".................................#############.................................",
    ".................................####oo##o#####................................",
    "................................####o#####o####................................",
    "................................###o#o###o#o####...............................",
    "...............................#####o#o###o#####...............................",
    "..............................#####oooo####o#####..............................",
    "..............................####ooo#o###o#o#####.............................",
    ".............................####o#oooo####o#o#####............................",
    "............................######o#o#o#######o####............................",
    "............................###o#ooooo#o###o#o#o####...........................",
    "...........................#####o#ooo#o#####o#o#o###...........................",
    "...........................####ooooooo#o#####o#o#####..........................",
    "..........................####o#o#o#o#o#######o#######.........................",
    ".........................####o#ooooooo#o#####o#o#o####......#..................",
    ".................#.......###o#ooo#ooo#o#o###o#o#o#o####...#####................",
    "...............#####....#####ooooooooo#o#####o#o#o#o####.#######...............",
    "..............#######...######o#o#o#o#o#######o###o#####.#######...............",
    "..............#######..####o#ooooooooo#o#o###o#o#o#o#############..............",
    ".............#############o#o#ooo#ooo#o#o#####o#o#o#o############..............",
    ".............############o#ooooooooooo#o#o#####o#o#o#o############.............",
    ".............#############o#o#o#o#o#o#o###o###o###o###o###o###o###.............",
    "............###o###o#####ooooooooooooo#o#o#####o#o#o#o#####o#o#####............",
    "...........#####o#o#####o#ooo#ooo#ooo#o#o#o###o#o#o#o#o###oo##o#####...........",
    "...........####oo##o####oooooooooooooooooooooooooooooo###o#####o#####..........",
    "..........####o##########oooooooooooooooooooooooooooo#####o##########..........",
    ".........####o#o#####o#################################o#ooo###o#o####.........",
    "........####o#ooo###o#o###############################o#o#o#####o#o####........",
    "........###o#ooo#####o#o###############################ooooo#####o#o###........",
    ".......#######o#######o#####o#o#ooooooooooooooo#o#o###o#o#o#######o#####.......",
    ".......####ooooo#o###o#o####ooooo###oo###oo###oo#o###o#ooooo#o###o#o#####......",
    "......####o#o#ooo#o###o#o#####o#o###oo###oo###o#o###o#ooo#o#o#####o#o#####.....",
    ".....####o#ooooo#o#####o#o####ooo###oo###oo###oo###o#ooooooo#o###o#o#o####.....",
    "....######o#o#o###o###o###o###o#o###oo###oo###o###o###o#o#o###o###o###o####....",
    "....###o#ooooooo#o#o###o#o#o###oo###oo###oo###o####ooooooo#o#o#####o#o#o####...",
    "...#####o#ooo#o#o#o#####o#o#o###o###oo###oo###o###ooo#ooo#o#o#o#####o#o#o###...",
    "...####ooooooooo#o#o#####o#o#o###################o#ooooooo#o#o#o###o#o#o#####..",
    "..####o#o#o#o#o###o#######o######oooooooooooo##ooooooooooooooooooooooooooo####.",
    ".###ooooooooooooooooooooooooooo###oooooooooo###ooooooooooooooooooooooooooo#####",
    "####ooooooooooooooooooooooooooo####ooooooooo###################################",
    "###################################oooooooooo#################################.",
    ".#################################oooooooooooo###############################..",
    "..##################################oo###oo###oo#o##oooooooooooooo#o########...",
    "...#######o#ooooooooooo#o###o#o#o###oo###oo###o#o###o####oo###oo####o###.......",
    "......###oo###oo###oo####o##ooooo###oo###oo###oo#o##oo###oo###oo###o####.......",
    "......####o###oo###oo###o###o#o#o###oo###oo###o#o###o####oo###oo####o###.......",
    "......###oo###oo###oo####o##ooooo###oo###oo###oo#o##oo###oo###oo###o####.......",
    "......####o###oo###oo###o###########################o####oo###oo####o###.......",
    "......###oo###oo###oo####o##ooooo###oo###oo###oo#o##oo###oo###oo###o####.......",
    "......####o###oo###oo###o###o#o#ooooooooooooooo#o#######################.......",
    "......######################oooooooooooooooooooo#o##oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o###o#o#ooooooooooooooo#o###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o##oooooooooooooooooooo#o##oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o###o#o#ooooooooooooooo#o###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o##oooooooooooooooooooo#o##oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o###o#o#ooooooooooooooo#o###o####oo###oo####o###.......",
    "......###oo###oo###oo####o##oooooooooooooooooooo#o##oo###oo###oo###o####.......",
    "......####o###oo###oo###o###o#o#ooooooooooooooo#o###o####oo###oo####o###.......",
    "......###oo###oo###oo####o##oooooooooooooooooooo#o##oo###oo###oo###o####.......",
    "......####o###oo###oo###o###o#o#ooooooooooooooo#o###o####oo###oo####o###.......",
    "......###oo###oo###oo####o##oooooooooooooooooooo#o######################.......",
    "......######################o#o#ooooooooooooooo#o###o####oo###oo####o###.......",
    "......###oo###oo###oo####o##oooooooooooooooooooo#o##oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o###########################o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o##########################oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o###########################o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o###....................###oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o####....................###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o###....................###oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o####....................###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o###....................###oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o####....................###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o###....................###oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o####....................###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o###....................###oooooooooooooo#o####.......",
    "......####o#ooooooooooo#o####....................###o#ooooooooooooo#o###.......",
    "......###ooooooooooooooo#o###....................#######################.......",
    "......#######################.....................#####################........",
    ".......#####################.......................###################.........",
    "........###################...................................................."
  ] };

  const whale = { x: 16, y: 41, rows: [
    ".............................................###...........................................................",
    ".......................................###############.....................................................",
    ".....................................#########o#########...................................................",
    "...................................#####ooooooooooooo#####.................................................",
    "..................................####ooooooooooooooooo####................................................",
    ".................................###ooooooooooooooooooooo###....###........................................",
    "................................###ooooooooooooooooooooooo#############....................................",
    "...............................###ooooooooooooooooooooooooo######o#######..........######..................",
    ".............................####ooooooooooooooooooooooooooo#ooooooooo#####....###########.................",
    "........................########oooooooooooooooooooooooooooooooooooooooo#############o#####................",
    "......................########ooooooooo#o#ooooooooooooooooooooooooo#o#oooo######o#o#o#o#o##................",
    ".....................####ooooooooooo###o###ooooooooooooooooooooo###o###ooooooooo###o###o###................",
    "....................###oooooooooooo#o#o#o#ooooooooooooooooooooo#o#o#o#ooooooooo#o#o#oooo###................",
    "...................###oooooooooooo###o#ooooooooooooooooooooooo###ooooooooooooo###oooooooo###...............",
    "..................###oooooooooooo#o#ooooooooooooooooooooooooo#o#ooooooooooooo#o#oooooooooo###..............",
    ".................###oooooooooooo###ooooooooooooooooooooooooo###oooooooooooooo##oooooooooooo###.............",
    "................###oooooooooooooo#ooooooooooooooooooooooooo#o#ooooooooooooooo#oooooooooooooo###............",
    "................##ooooooooooooo##ooooooooooooooooooooooooo###ooooooooooooooo#o#oooooooooooooo##............",
    "...............###ooooooooooooo#o#ooooooooooooooooooooooooo#ooooooooooooooo#o#ooooooooooooooo###...........",
    "...............##ooooooooooooo#o##ooooooooooooooooooooooo##o#ooooooooooooooo##oooooooooooooooo##...........",
    "...............##oooooo#o#ooooo#ooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooooooooo##...........",
    "............#####ooo#o###o##ooo#oooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo##...........",
    "..........#######oo#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    "........#####ooooo#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".......####oooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "......###ooooooo#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###......",
    ".....###ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "....###ooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo###....",
    "...###ooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooooooooooooo##....",
    "...##ooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooooooooooooooooo###...",
    "..###oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########oooooooooooooooooooooo###..",
    "..##oooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooooooooooo##..",
    ".###ooooo#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo###oooooooooooooooooooooo##..",
    ".##ooooo#o###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo###oooooooooooooooooooooo###.",
    ".##oooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo###ooooooooooooooooooooooo##.",
    ".##ooo#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############oooooooooooooooooooooo##.",
    ".##oo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########ooooooooooooooooooooooo##.",
    "###ooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########ooooooooooooooooooooooo##.",
    "##ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooooooooo#oo###",
    "###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########ooooooooooooooooooo###oo##",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########ooooooooooooooooooo###oo###",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###ooooooooooooooooooo####oo##.",
    ".##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oooooooooooooooooo#####ooo##.",
    ".##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooo####ooooo##.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooo##oooooo#####oooooo##.",
    "..##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooo#############oooooo###.",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########ooo##oo##..",
    "...##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooooo########ooo#####o##..",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooo######oo##..",
    "....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######oo###..",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########oooo##...",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########ooooooo##...",
    ".......###oooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooo##########ooooooooo##...",
    "........##ooooooooooooooooooooooooooooooooooo#########oooooooooooooooooooooooo#############oooooooooo###...",
    "........###ooooooooooooooooooooooooooooooooooo##########################################ooooooooooooo##....",
    ".........###oooooooooooooooooooooooooooooooooooo####################################oooooooooooooooo###....",
    "..........###ooooooooooooooooooooooooooooooooooooooooo#########################oo#oooooo#ooooooooooo##.....",
    "...........##oooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#oooooo##oooooo#ooooooooo###.....",
    "...........###ooooooooooooooooooooooooooooooooooooooo#oooooo#oooooo##ooooo##oooooo#oooooo#ooooooooo##......",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o###o#o#o###o#o###o#o#o#o###......",
    ".............###oooooooooooooooooooooooooooooooooooooo#oooooo##ooooo##oooooo#oooooo#oooooo##ooooo###.......",
    "..............###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#oo##ooo#o###ooo###o#ooo##oo#o###........",
    "...............####oooooooooooooooooooooooooooooooooooo#oooooo##ooooo##oooooo#oooooo##oooooo##o###.........",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###o#o#o#####..........",
    "..................###ooooooooooooooooooooooooooooooooooo#oooooo##oooooo#oooooo##oooooo##ooooo####..........",
    "...................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o#o#ooo###o#ooo###o#ooo#ooo######...........",
    "....................#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo###o#ooo##oo#ooo##oo#ooo#oo####.............",
    "......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o###o#o#o#o#o#o#o####...............",
    "........................######ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo##oo#ooo#ooo#ooo#ooo######................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####..................",
    "............................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####....................",
    "..............................#########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#oooo#####.....................",
    ".................................#############ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#####.......................",
    ".....................................######################o#o##########o#########.........................",
    ".............................................###################################...........................",
    ".........................................................######........###................................."
  ] };

  const fin = { x: 23, y: 82, rows: [
    "...............................#########...",
    "...........................##############..",
    ".........................#################.",
    ".......................############oooo####",
    ".....................#########o#o#o#o#o####",
    "....................######ooooooooooooo####",
    "..................######o#o#o#o#o#o#o#o###.",
    ".................#####ooooooooooooooooo###.",
    "................######o#o#o#ooooo#o#o#####.",
    "...............####ooooooooooooooooooo####.",
    "..............####o#o#o#o#ooooooo#o#o####..",
    ".............####oooooooooooooooooooo####..",
    "............####o#o#o#o#o#ooooo#o#o#o###...",
    "...........####ooooooooooooooooooooo####...",
    "..........####o#o#o#o#o#ooooooo#o#o####....",
    ".........####oooooooooooooooooooooo####....",
    "........####o#o#o#o#ooooooooo#o#o#o###.....",
    ".......####ooooooooooooooooooooooo####.....",
    "......####o#o#o#ooooooooooo#o#o#o####......",
    ".....####ooooooooooooooooooooooo####.......",
    "....####o#ooooooooooooo#o#o#o#o####........",
    "....###oooooooooooooooooooooooo###.........",
    "...#####ooooooooooo#o#o#o#o#o####..........",
    "..####oooooooooooooooooooooo####...........",
    ".#####o#ooooooo#o#o#o#o#o######............",
    ".###oooooooooooooooooooo######.............",
    "####o#o#o#o#o#o#o#o#o########..............",
    ".#######oooooooooo#########................",
    "..########################.................",
    "...#####################...................",
    ".....###############......................."
  ] };

  const jet = { x: 79, y: 17, rows: [
    "..................................###............",
    "...............................#########.........",
    "..........######.............#############.......",
    "........###########.........###############......",
    ".......#############.......#####oo#ooo######.....",
    ".....################.....####o#o#o#o#o#o####....",
    "....#####ooo#ooo######...####ooo#ooo#ooo#o####...",
    "...#####o#o#o#o#o#o####.####o#o#o#o#o#o#o#o####..",
    "..#####ooo#ooo#ooo#o#######ooo#ooooooo#ooo#o###..",
    "..####o#o#ooooo#o#o#o#####o#o#o#ooo#o#ooo#o#####.",
    ".####ooooooooooooooo#o###ooo#ooooooo#ooooooo#####",
    ".###o#ooooooooooooo#o#####o#o#ooo#o#o#o#o#o#o####",
    "####oo#ooo#ooooooooooo##oo#ooooooo#ooo#ooo#oo####",
    "####o#o#o#o#o#o#ooooo#o#o#o#ooo#o#o#o#o#o#o#o####",
    "#####ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#######o#o#####.",
    "####oo#oo######ooooooo#ooo#ooo#o#########o#####..",
    "####o#o#########o#ooooo#o#o#o#o###############...",
    ".####o###########ooooooo#ooo#oo####....######....",
    ".#########...#####o#ooo#o#o#o#####......####.....",
    "..#######.....#####ooooooo#ooo###........##......",
    "...#####.......###o#ooo#o#o#o####................",
    "....###........###oooooo#ooo#####................",
    ".....#.........#####ooooo#o#o###.................",
    "...............####ooooooo#o####.................",
    "...............#####ooooo#o#####.................",
    "................###o#ooo#ooo###..................",
    "................####ooooo#o####..................",
    "................###ooooooo#o###..................",
    "................####ooooo#o####..................",
    "................###o#ooo#ooo###..................",
    "................####ooooo#o####..................",
    "................###ooooooo#o###..................",
    "...............#####ooooo#o####..................",
    "...............####o#ooo#ooo###..................",
    "...............#####ooooo#o#####.................",
    "...............####ooooooo#o####.................",
    "...............#################.................",
    "................###############..................",
    ".................#############...................",
    "..................###########...................."
  ] };

  const crown = { x: 81, y: -5, rows: [
    ".....................#......................",
    "...................#####....................",
    "..................#######...................",
    ".................####o####............#.....",
    ".....#...........###ooo###..........#####...",
    "...#####........###ooooo###........#######..",
    "..#######........###ooo###........####o####.",
    ".####o####.......####o#####.......###ooo###.",
    ".###ooo###......###########......###ooooo###",
    "###ooooo###....#####o#o#####.....####ooo###.",
    ".###ooo#####...###ooooooo####...######o####.",
    ".####o#######.####o#o#o#o#####.###########..",
    "..######o########oooooooooo#######oooo###...",
    "...###o#o#o#####o#o#o#o#o#o#######o#o####...",
    "...###oooooo####ooooo#oooooo####ooooo####...",
    "...#####o#o#o###o#o#####o#o#o###o#o#o####...",
    "...####oooooooooooo#####ooooooooooooo####...",
    "....####o#o#o#o#o####o####o#o#o#o#o#o###....",
    "....###oooooooooo###ooo###ooooooooooo###....",
    "....####o#o#o#o####oooo#####o#o#o#o#####....",
    "....####ooooooo#####ooo####ooooooooo####....",
    "....####o#o#o#o#####oo######o#o#o#o#####....",
    ".....###ooooooooo####o####oooooooooo###.....",
    ".....###o#o#o#o#o#########o#o#o#o#o####.....",
    ".....###oooooooooo######ooooooooooo####.....",
    ".....#############################o####.....",
    ".....#############################o####.....",
    "......############################o###......",
    "......###oooooooooooooooooooooooooo###......",
    "......################################......",
    ".......##############################.......",
    "........############################........",
    ".........##########################........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 31, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,a=t*PI/30,dy=R(3*sin(a)),jetHeight=pulse(t,6,18,36,50);
    rotate(tail,39,78,.32*sin(2*a),0,dy);
    paint(castle,0,dy);
    paint(whale,0,dy);
    rotate(fin,62,85,-.22*sin(2*a+.5),0,dy);
    stretch(jet,102,54,1,jetHeight,0,dy);
    paint(crown,0,dy+27-R(25*jetHeight+7*pulse(t,17,20,22,27)));
    if(t>18&&t<39){
      const y=dy+29+R(1.3*(t-19));
      disk(121,y,4);
      disk(121,y-1,2,'o');
      if(t<26)glint(99,dy+5,6);
    }
    return canvas;
  };
})();
return puffcastle_mono;
},
function(){
const alligator_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -6, y: 40, rows: [
    "..................................................##............##.............................",
    ".................................................#####.........#####...........................",
    "................................................########......########.........................",
    "...............................................############..############......................",
    "...............................................############################....................",
    ".....................................##........#####o###############o########..................",
    "...#................................#####.......###############################................",
    "..###..............................########.....####ooo#o#o#######ooo#o#o#########.............",
    ".#####............................############..#####o#############o###############............",
    "#######...........................##################o#o#o###o#######o###o###o#######...........",
    "###o####..........................####################o#############o################..........",
    "###oo####..........................###o#o#o#############################o#o#o#o#o#####.........",
    "#####o###................##........#####o#############################################.........",
    "####oo####..............#####......#####o###o########ooooooooooooooo############o#####.........",
    "#####oo####............########....######o########oo#ooo#ooo#ooo#ooo#ooo##############.........",
    "####oooo####..........############..####o######oooooooooooooooooooooooooooo#####o####..........",
    "#####o#o#####..##.....#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    ".###oooooo#########...######o##############oooooooooooo##oooooooooooooooooooooo######..........",
    ".####ooo#oo##########..##################ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#####..........",
    ".###oooooooo##############o#o#o#o######oooooooooooooo######ooooooooooooooooooooooo####.........",
    ".####o#o#o#o################o########o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".####ooooooooo##############oo######oooooooo##ooooooooo###ooooo##ooooooooooooooooooo###........",
    "..###ooo#ooo#oo###################oo#ooo#oo####o#ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo####.......",
    "..###oooooooooooo###############oooooooooo######ooooo##oooooo######oooooooooooooooooo####......",
    "..#####o#o#o#o#o#o#############o#o#o#o#o#o#######o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o####.....",
    "..####oooooooooooooooo####oooooooooooooooooo###oooo######oooooo###ooooooooooooooooooooo###.....",
    "...###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####....",
    "...####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....####ooo#ooo#ooo#oo##ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###...",
    ".....####o#o#o#o#o#o#####o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".....#####ooo#ooo#oo######oo####o#oo###########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    "......###o#o#o#o#o#o#############o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "......####o#ooo#ooo#oo###oo######oo#o#####ooo#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    ".......####o#o#o#o#o#o###o#o#####o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........####o#ooo#ooo#ooo#ooo##oo#o###oooooooooooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".........####o#o#o#o#o#o#o#o#o#o#o###o#ooooooo#o#o#####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o####.",
    ".........####oo#ooo#ooo#ooo#ooo#o###oooooooooooooooo####ooo#ooo#ooo#oo#######oo#ooo#ooo#oo####.",
    "..........#####o#o#o#o#o#o#o#o#o###o#ooooo#o#o#o#o#o#####o#o#o#o#o#o#############o#o#o#o#o####.",
    "...........####oo#ooo#ooo#ooo#oo##ooooooooooooooooooo###o#ooo#ooo#o#####ooo#######ooo#ooo#####.",
    "............#####o#o#o#o#o#o#o#####ooooo#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#####o#o#o#o####.",
    ".............####oo#ooo#ooo#oo###oooooooooooooooooooo###ooo#ooo#o###oooooooooooo####ooo#oo####.",
    "..............#####o#o#o#ooo#o###o#ooo#o#o#o#o#o#o#o#####o#o#o#o###o#ooooooo#o#o#####o#o#o####.",
    "...............####oo#ooo#ooo###ooooooooooooooooooooo###o#ooo#o###oooooooooooooooo####ooo####..",
    "................#####o###o#######ooooo#o#o#o#o#o#o#o#####o###o###o#ooooo#o#o#o#o#o#######o###..",
    ".................#####o#o#o#o##oooooooooooooooooooooo###o#o#o###ooooooooooooooooooo###o#o####..",
    "..................#####o###o###o#ooooo#o#o#o#o#o#o#o#######oo####ooooo#o#o#o#o#o#o#####o#####..",
    "...................#####o#o#o##oooooooooooooooooooooo###oooo###oooooooooooooooooooo###o#o###...",
    ".....................##########o#o#o#o#o#o#o#o#o#o#o####oooo###o#ooo#o#o#o#o#o#o#o##########...",
    "......................######o##oooooooooooooooooo#ooo###ooo###ooooooooooooooooooooo###o####....",
    ".......................########o#o#o#o#o#o#o#o###o#o######o####ooooo#o#o#o#o#o#o#o########.....",
    ".........................#######oooooooooooooo##oooooo#######oooooooooooooooooooooo#######.....",
    "..........................#######o#o#o#o#o#o#o#o#o#o###o#####o#ooooo#o#o#o#o#o#o#o#######......",
    "............................#####ooooooooooooo##oooo#oooooo###ooooooooooooooooooooo#####.......",
    "..............................###o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####........",
    "..............................####ooooooooooooo#oooo#oooooooo###ooooooooooooooo#ooo#####.......",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o###o#o#######......",
    "................................####ooooooooooooooooooooooooo###oooooooooooo##oooooo#######....",
    ".................................##############################o#o#o#o#o#o#o#o#o#o###o######...",
    "..................................#############################ooooooooooooo##oooo#oooooo####..",
    "....................................###########################o#o#o#o#o#o#o###o#o#o#o#o#o####.",
    ".............................................###################ooooooooooooo#oooo#oooooooo####",
    ".........................................................########o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..............................................................####ooooooooooooooooooooooooo####",
    "...............................................................###############################.",
    "................................................................#############################..",
    "..................................................................##########################...",
    "...........................................................................###############....."
  ] };

  const mandible = { x: 57, y: 56, rows: [
    "...................#.............#.............#......###########...",
    "..................###...........##################################..",
    "..............#####################################################.",
    "...################o#############o#############o############o#######",
    "..#################o#############o#############o############o###o###",
    ".#################ooo###########ooo###########ooo##########ooo##o###",
    "##################ooo###########ooo###########ooo##########ooo##o###",
    "#################oooo##########oooo####ooo#o#oooo#########oooo##o###",
    "####o############ooooo#########ooooo##o#o#o##ooooo########ooooo#####",
    ".###oo##########oooooo########oooooo##ooooo#oooooo#######oooooo#####",
    ".###o#o#########ooooooo#o#o###ooooooo#o#o###ooooooo#o####ooooooo####",
    ".####ooo#o#ooo#oooooooo##ooo#oooooooo##ooo#oooooooo##o##oooooooo####",
    ".#####o#o#o#o##oooooooo##oo##oooooooo###o##oooooooo#####oooooooo####",
    "..###ooooo#o#############o#############o############################",
    "..####ooo#o#########o#o#o#o#######o#o#o#o#######o#############oo####",
    "...###oooooo#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########ooooooo###.",
    "...#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o####.",
    "....###oooooooo######o#o#o#o#o#o#o#o#o#o#o#o#########oooooooooo####.",
    "....####o#ooo#ooo#######o#o#o#o#o#o#o#o#o##########oo#ooo#ooo#o###..",
    ".....###ooooooooooo#############o################ooooooooooooo####..",
    ".....#####o#o#o#o#o#o#########################o#o#o#o#o#o#o#o####...",
    "......####oooooooooooooo################oooooooooooooooooooo####....",
    ".......####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.....",
    "........####oooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "..........####oooooooooooooooooooooooooooooooooooooooooo####........",
    "...........####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.........",
    "............#####oooooooooooooooooooooooooooooooooo#######..........",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "...............#######oooooooooooooooooooooo###########.............",
    "................############o#ooo#o##################...............",
    "..................################################..................",
    "....................###########################.....................",
    "........................#################..........................."
  ] };

  const head = { x: 42, y: 18, rows: [
    "................#########............................................................",
    "..............#############..........................................................",
    "............#################........................................................",
    "...........###################.......................................................",
    "..........#####o#ooo#ooo#o######.....................................................",
    ".........####ooooooooooooooo#####....................................................",
    "........####oo#ooooooooooo#oo#####.........#####.....................................",
    ".......#####ooooooooooooooooooo####.....##########...................................",
    "......#####o#ooooooooooooooo#ooo###....############..................................",
    ".....#####oooooooooooooooooooooo####..##############.................................",
    "....#####o#ooooooooooooooo#ooo#oo##########ooo#oo####................................",
    "....####oooooooooooooooooooooooooo######oooooooooo####...............................",
    "....###o#ooooooo#ooo#ooo#ooo#ooo#o#####o#ooo#ooo#oo####..............................",
    "...####ooooooooooooooooooooooooooo####oooooooooooooo####.............................",
    "...####ooooooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#oo###.............................",
    "..####ooooooooooooooooooooooooooooo#ooooooooooooooooo####............................",
    "..###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####............................",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooo###............................",
    ".####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...........................",
    ".###ooooooo#oooooooooooooooooooooooooooooooooooooooooo####...........................",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####............#######........",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo###..........###########......",
    "#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########...##############.....",
    "####ooooooo#ooooooooooooooooooooooooooooooooooooooooooo##################ooo#####....",
    "###o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###############ooo#ooo#o####...",
    "###oo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooooooo####..",
    "###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o####.",
    "####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooooooooooooooo#ooo#####",
    "###oo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo####",
    "###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#o#####o#ooo###",
    "####ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#######oooo###",
    "###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#ooo#####ooo#o###",
    "###oo#ooo#ooooo#oooooooooooooooooooooooooooooooooooooooooooooo#####ooooooo#ooooooo###",
    "###o#o#o#o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo###",
    "####ooo#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo###",
    "#####o#o#o#ooo#ooo#ooo#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".###o#o#o#ooo#ooo#ooo#o#ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#oo##oo##oo##o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####oo#o#o#o#o#o#o#o#o#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####ooo#ooo#o#o#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "..#####o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...###o#ooo#ooo#ooo#ooo#####o###########################ooo#ooo#ooo#ooo##########....",
    "...####o#o#o#o#o#o#o#######o###o################################################.....",
    "....####o#ooo#oo##############oo##....##ooooo##################################......",
    "....#####o#o#o###############oo###....###ooo###...######ooo###########ooo###.........",
    ".....####oo#ooo######oo#####ooo###....###ooo###......###ooo###.....###ooo###.........",
    "......#####o#o#o#o#o#o#######o###......###o###........###o###.......###o###..........",
    ".......####oo#ooo#o##########o###......###o###........###o###.......###o###..........",
    "........#################..#####........#####..........#####.........#####...........",
    ".........##############.....###..........###............###...........###............",
    "..........###########........#............#..............#.............#.............",
    "...........#######..................................................................."
  ] };

  const gaze = { x: 59, y: 31, rows: [
    "......#............................",
    "....#####....................#.....",
    "...#######.................#####...",
    "..#########...............#######..",
    "..#########...............#######..",
    ".###########.............#########.",
    ".#####ooo###.............####ooo##.",
    ".#####ooo###.............####ooo##.",
    ".#####ooo###.............####ooo##.",
    "#############...........###########",
    ".###########.............#########.",
    ".###########.............#########.",
    ".###########.............#########.",
    ".###########.............#########.",
    "..#########...............#######..",
    "..#########...............#ooo###..",
    "...#ooo###.................#####...",
    "....#####....................#.....",
    "......#............................"
  ] };

  const closed = { x: 58, y: 41, rows: [
    "............#......................#.",
    ".#.........###..........#.........###",
    "####.....####..........####.....####.",
    ".############...........############.",
    "..##########.............##########..",
    "...#######................#######...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64, gape=pulse(t,11,24,38,54);
    paint(body);
    rotate(mandible,64,63,.13*gape);
    rotate(head,63,60,-.67*gape);
    rotate(t<6||t>54?closed:gaze,63,60,-.67*gape);
    return canvas;
  };
})();
return alligator_mono;
},
function(){
const tonfa_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const baton = { x: 6, y: 6, rows: [
    "........................................................................................###....................",
    ".......................................................................................########................",
    "......................................................................................###########..............",
    ".....................................................................................#############.............",
    "....................................................................................#####ooo#######............",
    "...................................................................................####oooooooo#####...........",
    "..................................................................................#####ooooooo#######..........",
    ".................................................................................####oooooooo#o#o#####.........",
    "................................................................................#####ooooooo#o#o#o#####........",
    "...............................................................................####oooooooooo#o#o#o#####.......",
    "..............................................................................#####ooo#ooo##oo###o#######......",
    ".............................................................................####oooooooooooooo#o#o#o#####.....",
    "............................................................................#####ooo#ooo#o#ooooo#o#o#o#####....",
    "...........................................................................####oooooooo#o#ooo#ooo#o#o#o#####...",
    "............................................................................#####oo##o###o#o#o#ooo###o#######..",
    ".............................................................................###ooo#o#####o#o#o#ooo#o#o#o#####.",
    "............................................................................##o##o#o#o#####o#o#o#ooo#o#o#o#####",
    "...........................................................................#o#oo##o#o#o#####o#o#o#ooo#o#o#o####",
    "..........................................................................#o#o#o#####o#######o###o#ooo###o####.",
    ".........................................................................##oooo#o###o#o#o#####o#o#o#o#o#o####..",
    "........................................................................##oo###o#o###o#o#o#####o#o#o#o#o####...",
    ".......................................................................###ooo#o#ooo###o#o#o#####o#o#o#o####....",
    "......................................................................###o#o#o#o#oo######o#######o###o####.....",
    ".....................................................................##oooo#ooo#oo######o#o#o#####o#o####......",
    "....................................................................#ooo###o#o#o#o#######o#o#o#####o####.......",
    "...................................................................#ooo#o#o#ooooo#oo######o#o#o########........",
    "..................................................................#ooo###o#oooo##o#o#########o########.........",
    ".................................................................##oo#o#o#oooo####o#oo##########o####..........",
    "................................................................##oo###o#oooo######o#o##############...........",
    "...............................................................##oo#o#o#oooo########o#ooo##########............",
    "..............................................................##oo###o#oooo##########o#o##########.............",
    ".............................................................##oo#o#o#ooo#############o#oo###..................",
    "............................................................#ooo###o#oooo##############o####...................",
    "...........................................................#ooo#o#o#oooo############o######....................",
    "..........................................................#ooo###o#oooo###################.....................",
    ".........................................................##oo#o#o#oooo############o######......................",
    "........................................................##oo###o#oooo###################.......................",
    ".......................................................##oo#o#o#oooo############o######........................",
    "......................................................##oo###o#ooo####################.........................",
    ".....................................................##oo#o#o#oooo############o######..........................",
    "....................................................#ooo###o#oooo###################...........................",
    "..................................................##oo##o#o#oooo############o######............................",
    "................................................###########oooo###################.............................",
    "..............................................########o######o############o######..............................",
    ".............................................######o#o#o#o######################...............................",
    "............................................####oooooo#oooooo###########o######................................",
    "...........................................####o#o#########o#o################.................................",
    "...........................................###o#o###########ooo#######o######..................................",
    "..........................................###o#o#############o#o############...................................",
    "..........................................###oo####ooo########oo####o######....................................",
    ".........................................####o####ooooo########o##########.....................................",
    ".........................................###oo###ooooooo########o########......................................",
    "........................................#####o###ooooooo#######o###o####.......................................",
    ".......................................##o##oo###ooooooo#######oo##o####.......................................",
    "......................................##o##o######ooooo######o###o#######......................................",
    ".....................................##oo###oo#####ooo######o###o###oo####.....................................",
    "....................................#ooo#####o#############o###o###o#######....................................",
    "...................................#ooo#o###oo############o####oo#####oo####...................................",
    "..................................##oo###o###o###########o#####o#######o#####..................................",
    ".................................##oo#o#o#o##oo#########o#####o#######o#oo####.................................",
    "................................##oo###o#oo##o#o#######o#####o#o#######o#o#####................................",
    "...............................##oo#o#o#oooo##ooo#####o#####ooo####oo#o###oo####...............................",
    "..............................##oo###o#ooo#####o#o#########o#o###o#o#######o####...............................",
    ".............................##oo#o#o#oooo######ooo#oo##ooo#o###ooo#####o#o#oo###..............................",
    "............................#ooo###o#oooo##########o#o#o#o#####o#o#####o#####o####.............................",
    "...........................#ooo#o#o#oooo##############o######oooo#####ooo#####o####............................",
    "..........................##oo###o#oooo####################ooo#######o#o#######o####...........................",
    ".........................##oo#o#o#oooo##############oo####oooo####o#ooo#####o#o#o####..........................",
    "........................##oo###o#oooo####################o#oooo##o#o#######o#####o####.........................",
    ".......................##oo#o#o#ooo#############o######oooo##oooooo######ooo#####oo####........................",
    "......................##oo###o#ooo#######################o####oooo#####o#o#########o####.......................",
    ".....................#ooo#o#o#oooo############o##########oo##ooooo###oo#oo####o#o###o####......................",
    "....................#o#o#o#o#oooo###################..#####o#o##ooo##o#o#####o#o#####o###......................",
    "...................#o#ooo#ooo#oo############o######....####ooo###ooooo#####oooo#####ooo###.....................",
    "..................##oo#o#o#o#o####################......#########oooo######o#o#######o#####....##..............",
    ".............#...##oo#o#o#o#ooo###########o######........####o##oooooo##ooo######oo#o#############.............",
    "............###.###o###o#ooooo#o################..........#####o#o#ooooo#o#######o#################............",
    "...........#######ooo#ooooo###ooo#######o######............####oo####oooo#####oooo######oo##########...........",
    "..........######oo#o#o#o#o#####o#o############..............#####o###oooo####o#o#############o#o#####..........",
    ".........####oo###o#ooo#ooo#####ooo###o######................#####o#oo#ooo##ooo#####o#o#####o###oo####.........",
    "........#####o#o###o#ooooo#o#####o#o########...................####o####oooo#######o#o#####o###o#o#####........",
    ".......####oooooo###oooo##ooo######oo######.....................####o###oooo#####oooo#####o###oooooo###........",
    "......#####oooo##o###oo####o#o#######o####.......................####o#o#oooo##o#o#o#####o###o#o#o#o####.......",
    ".....####oooooo#o#o#########ooo###o##o###.........................####o#o#ooooo#oo######o####oooooo#oo###......",
    "....#####ooo#o#o#o#o#########o#o########...........................####o###ooooo#####o#o#####ooo#o#o####.......",
    "...####oooooooo#o#o#o#########ooo######.............................####o##ooooo####ooo###oooooooooo###........",
    "..#####ooo#ooo###o###o#########o#o####...............................####o#o#oooo##o#o###o#ooo#o#o#####........",
    ".####oooooooo#####o#o#o#######o#ooo##.................................####o#o##oooo#o###ooooooo#oo####.........",
    "#####ooooooo#o#####o#o#o#########o##...................................########ooo#o###o#o#o#o#o#####..........",
    "####ooooooooo#o#####o#o#o##########......................................#####ooooo###oooooooooo####...........",
    "####oooooo###o#######o###o########........................................#####o#o###o#o#o#o#o#####............",
    ".###ooooooooooo#o#####o#o#o######..........................................#####o####oooooo#oo####.............",
    ".####ooo#ooooo#o#o#####o#o######...........................................####o#####ooo#o#o#####..............",
    ".####oo#o#ooo#o#o#o#####o#o####............................................###o###oooooooooo####...............",
    ".####o###o#ooo###o#######o#####............................................######o#ooo#o#o#####................",
    "..####o#o#o#ooo#o#o#o#####o####...........................................####o#ooooooo#oo####.................",
    "..#####o#o#o#ooo#o#o#o#####o###...........................................#####o#o#o#o#o#####..................",
    "...#####o#o#o#ooo#o#o#o########............................................####ooooooooo####...................",
    "....#####o###o#ooo###o########..............................................#####o#o#o#####....................",
    ".....#####o#o#o#ooo#o#o#o####................................................####oo#oo####.....................",
    "......#####o#o#o#ooo#o#o####..................................................#####o#####......................",
    ".......#####o#o#o#o#o#o####....................................................####o####.......................",
    "........#####o###o###o####......................................................#######........................",
    ".........#####o#o#o#o####.........................................................###..........................",
    "..........#####o#o#o####...........................................................#...........................",
    "...........#####o#o####........................................................................................",
    "............#####o####.........................................................................................",
    ".............########..........................................................................................",
    "..............######...........................................................................................",
    "...............####............................................................................................",
    "................##............................................................................................."
  ] };

  const arc = { x: 9, y: 7, rows: [
    "......................................................................#......................",
    ".....................................................................###...............###...",
    "....................................................................#####..........########..",
    "..................................................................######.......#############.",
    ".................................................................######...###################",
    "................................................................#####################oo#####.",
    "...............................................................##################ooo#######..",
    "..............................................................##############ooooo#########...",
    "............................................................############oooooo##########.....",
    "...........................................................########ooooooooooooooo######.....",
    "..........................................................######.####oooooooooooooooo####....",
    ".........................................................######...####oooooooooooooo####.....",
    "........................................................######.....#####oooooooooo#####......",
    "........................................................#####......######ooooooo######.......",
    "........................................................#####.....######oooooo#######........",
    "........................................................#####...######oooooo#######..........",
    "........................................................#####.######oooooo#######............",
    "........................................................###########oooooo######..............",
    "........................................................#########oooooo######................",
    ".........................................................######oooooo#######.................",
    ".......................................................#######ooooo#######...................",
    "......................................................#######oooo#######.....................",
    "....................................................#########oo#######.......................",
    "..................................................######oo###o######.........................",
    ".................................................######ooo##########.........................",
    "...............................................######ooooo###########........................",
    ".............................................######ooooo##############.......................",
    "............................................######oooo#################......................",
    "..........................................######oooooooooooooooooo####.......................",
    "........................................######ooooooooooooooooooo####........................",
    ".......................................######oooooooooooooooooo#####.........................",
    "......................................#####ooooooooooooooooooo#####..........................",
    ".....................................####oooooooooooooooooooo#####...........................",
    "....................................##############ooooooooo#####.............................",
    ".....................................############ooooooooo#####..............................",
    "....................##................##########oooooooo######...............................",
    "..................#####................########oooooooo#####.................................",
    "................########.................#####oooooooo#####..................................",
    ".............##########.................#####ooooooo#####....................................",
    "...........###########.................####oooooooo#####.....................................",
    ".........############.................####oooooooo#####......................................",
    ".......#############.................####ooooooo######.......................................",
    "....################...............#####ooooooo#####.........................................",
    "...################.............#######oooooo#####...........................................",
    "..################........###########ooooooo#####............................................",
    ".########...#####...#################oooooo#####.............................................",
    "..#####....#########################ooooo######..............................................",
    "...##.....########################oooooo#####................................................",
    ".........########################oooooo#####.................................................",
    "........##################.####oooooo#####...................................................",
    ".........###########......####oooooo#####....................................................",
    "..........####...........####ooooo######.....................................................",
    "........................####ooooo#####.......................................................",
    "......................#####ooooo#####........................................................",
    ".....................#####oooo#####..........................................................",
    "....................####ooooo#######.........................................................",
    "...................####ooooo#########........................................................",
    "..................####oooo############.......................................................",
    ".................####oooo####ooooo###........................................................",
    "...............#####ooooooooooooo###.........................................................",
    "..............####oooooooooooooo###..........................................................",
    ".............####oooooooooooooo###...........................................................",
    "............####oooooooooooooo####...........................................................",
    "...........####oooooooooooooo####............................................................",
    "..........####oooooooooooooo####.............................................................",
    ".........############oooooo####..............................................................",
    "..........##########oooooo####...............................................................",
    "...........########oooooo####................................................................",
    "............#######ooooo####.................................................................",
    "...............###oooooo###..................................................................",
    "..............###oooooo###...................................................................",
    ".............####ooooo####...................................................................",
    "............####ooooo####....................................................................",
    "............###ooooo####.....................................................................",
    "...........####oooo####......................................................................",
    "...........###oooo####.......................................................................",
    "..........###oooo####........................................................................",
    ".........####ooo####.........................................................................",
    "........####ooo####..........................................................................",
    "........###ooo####...........................................................................",
    ".......####ooo###............................................................................",
    ".......###ooo###.............................................................................",
    "......###ooo###..............................................................................",
    ".....####oo####..............................................................................",
    "....####oo####...............................................................................",
    "....###oo####................................................................................",
    "...####o####.................................................................................",
    "...###o####..................................................................................",
    "..###o####...................................................................................",
    ".########....................................................................................",
    "########.....................................................................................",
    "#######......................................................................................",
    ".#####.......................................................................................",
    "..###........................................................................................",
    "...#........................................................................................."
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

  const { PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,spin=pulse(t,18,32,48,49);
    rotate(baton,60,60,2*PI*spin);
    if((t<=14||t>42)&&t!==5&&t!==11){
      paint(arc,2*(t%3-1),t%2);
      glint(96,16,3+2*(t%4));
      glint(16,96,7);
    }else if(t>32&&t<40)glint(59,60,8);
    return canvas;
  };
})();
return tonfa_mono;
},
function(){
const kakuni_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bowl = { x: -5, y: 40, rows: [
    ".................................................................#.................................................................",
    "................................................###################################................................................",
    ".........................................#################################################.........................................",
    "....................................###########################################################....................................",
    "...............................##################################o##################################...............................",
    "............................####################ooooooooooooooooooooooooooooooooooo####################............................",
    ".........................################oooooooooooooooooooooooo#oooooooooooooooooooooooo################.........................",
    "......................#############ooooooooooooo###################################ooooooooooooo#############......................",
    "...................############oooooooooo#################################################oooooooooo############...................",
    ".................##########ooooooooo###########################################################ooooooooo##########.................",
    "...............#########oooooooo###################################################################oooooooo#########...............",
    ".............#########oooooo###########################################################################oooooo#########.............",
    "............#######ooooooo###############################################################################ooooooo#######............",
    "..........#######oooooo#####################################################################################oooooo#######..........",
    ".........######oooooo#########################################################################################oooooo######.........",
    "........######ooooo#############################################################################################ooooo######........",
    ".......#####ooooo#################################################################################################ooooo#####.......",
    "......#####oooo#####################################################################################################oooo#####......",
    ".....#####oooo#######################################################################################################oooo#####.....",
    "....#####oooo#########################################################################################################oooo#####....",
    "...#####oooo###########################################################################################################oooo#####...",
    "...####oooo#############################################################################################################oooo####...",
    "..#####oooo#############################################################################################################oooo#####..",
    "..####oooo###############################################################################################################oooo####..",
    "..####oooo###############################################################################################################oooo####..",
    "..####oooo###############################################################################################################oooo####..",
    ".####oooo#################################################################################################################oooo####.",
    "..####oooo###############################################################################################################oooo####..",
    ".#####oooo###############################################################################################################oooo#####.",
    "######oooo###############################################################################################################oooo######",
    "#######oooo#############################################################################################################oooo#######",
    "#######oooo#######oo####################################################################################################oooo#######",
    ".#######oooo######o#o#########################################################################################o########oooo########",
    ".########oooo######ooo#o####################################################################################oo#oo#####oooo########.",
    ".#########oooo######o#o#o#o###############################################################################o#o#o######oooo#####o###.",
    "..###o#####oooo######ooooooooo#########################################################################oooooooo#####oooo#####o####.",
    "..##########ooooo#######o#o#o#o#####################################################################o#o#o#o#######ooooo#####o#####.",
    "..#####o######ooooo########ooo#ooo###############################################################o#ooo#ooo######ooooo######o#o###..",
    "...###o########oooooo#########o#o#o#o#o#######################################################o#o#o#o#o#######oooooo######o######..",
    "...####o#o#o#####oooooo########oooooooooooo###############################################oooooooooo########oooooo#####o#o#o#####..",
    "....####o###o######ooooooo##########o#o#o#o#o#o#####################################o#o#o#o#o#o#o########ooooooo########o###o####..",
    "....#####o#o#o########oooooo###########ooo#ooo#ooo#ooo#########################ooo#ooo#ooo#oo##########oooooo########o#o#o#o####...",
    "....######o###o#########oooooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oooooooo#######o###o###o#####...",
    ".....####o#o#o#o#o#########ooooooooo###########oooooooooooooooooooooooooooooooooooooo##########ooooooooo#########o#o#o#o#o#o###....",
    "......######o###oo##o##########oooooooooo#############o#o#o#o#o#o#o#o#o#o#o#o#############oooooooooo############o#ooo###o######....",
    "......#####o#o#ooooo#o#o###########ooooooooooooo###################################ooooooooooooo###########o#o#ooooooo#o#o####.....",
    ".......###o###ooooooooo###o##############oooooooooooooooooooooooo#oooooooooooooooooooooooo################o###ooooooooo#######.....",
    ".......####o#o#ooooooooo#o#o#oo#################ooooooooooooooooooooooooooooooooooo##################o#o###ooooooooooo#o#o###......",
    "........####o###oooooooooo##o#o##################################o##############################o###o#####ooooooooooo###o####......",
    ".........####o#o#ooooooooooooo#o####oo#oo######################################################o#o#o#o##oooooooooooo#o#o####.......",
    ".........#####o###ooooooooooooo#o###o#o#o#o#o#######################################o#o#o#o###o###o###ooooooooooo#o###o####........",
    "..........#####o#o#o#ooooooooooooo###ooo#ooo#####ooo#ooo###o#ooo##oo###o#ooo#oo###oo#ooo#o###o#o#o#ooooooooooooo#o#o#o#####........",
    "...........#####o###o##ooooooooooooo##o#o#o#o#####o#o#o#o###o#o#o#o#####o#o#o#o###o#o#o#o#######ooooooooooooo###o###o#####.........",
    "............#####o#o#o#o#ooooooooooooooooo#ooo###o#ooo#oo###oo#ooo#o###ooo#ooo#####ooo#oo####ooooooooooooooo#o#o#o#o#o###..........",
    ".............#####o###o#####ooooooooooooooo#o#####o#o#o#o###o#o#o#o#####o#o#o#####o#o#o#oooooooooooooooo##o###o###o######..........",
    "..............###o#o#o#o#o####oooooooooooooooooo##oo#ooo#####ooo#ooo###o#ooo#o###ooo#ooooooooooooooooo#o#o#o#o#o#o#o####...........",
    "...............#####o###o######oooooooooooooooooooooo#o#o###o#o#o#o###o#o#o#o###ooooooooooooooooooooo###o###o###o######............",
    "................#####o#o#o#oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o####.............",
    ".................#####o###o#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o###o###o######..............",
    "..................#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o######...............",
    "...................#####o###o#o#o#ooooooo#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o###o###o###o######................",
    "....................#####o#ooo#ooo#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o######.................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####...................",
    ".......................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#######....................",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########......................",
    "..........................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o########.......................",
    "...........................###############################################################################.........................",
    ".............................############o###o###o###o###o###o###o###o###o###o###o###o###o###o##########...........................",
    "...............................#######################################################################.............................",
    "..................................#############o###o###o###o###o###o###o###o###o###o###o############...............................",
    "...................................###o##########################################################..................................",
    "....................................###o#o#######################o#########################o###....................................",
    ".....................................#########################################################.....................................",
    "......................................###########o#o#o#########################o#o###########......................................",
    "........................................###################################################........................................",
    "............................................###########################################............................................",
    ".................................................#################################.................................................",
    ".................................................................#................................................................."
  ] };

  const braised = { x: 5, y: 7, rows: [
    "........................................................###########....................................",
    ".......................................................####################............................",
    ".....................................................############################......................",
    "....................................................##################################.................",
    "...................................................######o#o#o#o#o#o#o####################.............",
    ".................................................#####o#o#o#o#o#o#o#o#########################.........",
    "................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.......",
    "...............................................#####o#ooooooooo#o#o#o#o#o#o#o#o#o###o##############....",
    ".............................................######o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o########...",
    "............................................######ooooooooooooooooooooooooooooo#o#o#o#o#o############..",
    ".......................................##################o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o####.",
    "...................................#######################o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o######",
    "...............................##################o#o#o####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "...........................#######################o#o#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "........................#############o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####o####",
    ".....................###############o###o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####",
    "...................############o#o#o#o#o#o#o#o#o#o#o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooo####",
    "................################o#o#o#o#o#o#o#o#o#o###o#o#########o#o#o#o#o#o#o#o#o#o#o#o#######o#o####",
    ".............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo##############o#o#o#o#o#o#o#o#o#####oooooo###.",
    "............########o###o#o#o#o#ooo#o#o#o#o#o#o#o#####ooo###o#############o#o#o#o#o#o#o####oo#ooo#o###.",
    "...........######o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#####ooooo###ooo###############o#o#o#o####ooooooooo###.",
    "..........######o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#####################o#o#o#o#o###.",
    "..........###o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o####ooooooo##ooooooooooooo##############ooooooooooo###.",
    ".........#####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o####oo#ooo#o###ooo#ooo#ooo#ooo#########ooo#ooo#ooo#####.",
    "........#####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o####oooooooooo##oooooooooooooooooooooo###ooooooooooo####.",
    "........####o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#######.",
    ".......####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#####oooooooooooooooooooo###oooooooo########.",
    ".......###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo###o##oo#ooo#ooo#ooo#ooo#o###ooo#ooo#########.",
    "......#####ooooo#o#o#ooooo#o#o#o#o#o#o#o#o######oooooooo#######oooooooooooooooooooo###ooooo######o####.",
    "......####ooooo#o#ooooo#o#o#o#o#o#o#o#############o#ooo#########o#o#o#o#o#o#o#o#o#o###o#o############..",
    ".....####ooooo#o#ooo#o#o#o#o#o#o#############o###oooooo####o#o###oooooooooooooooooo###ooo####o#o#o###..",
    "....####o#ooo#o#o#o#o#o#o#o###############ooo#####ooo#o#####o#######o#ooo#ooo#ooo#####o#####o###o####..",
    "....###o#ooo#o#o#o#o##################ooooooooo###oooo###o#o#o#######o#o#ooooooooo###o#####o#o#o#o###..",
    "...#####ooooo#o#o#################o#o#o#o#o#o#o###o#o#########################o#o####################..",
    "...####ooooo#o#############o#oooooooooooooooooo###ooo####o#o#o#################o#o#######o#o#o###o###..",
    "..####o#oo##############o#ooo#ooo#ooo#ooo#ooo#o####o####o###o###########################o###o########..",
    ".####o#############o#ooooooooooooooooooooooooooo###o###o#o#o###o###o#o#o#############o#o#o#o#########..",
    ".#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################################################..",
    "###########o#ooooooooooooooooooooooooooooooooooo#######o#o#######o#o#o#o#o#o#o#o#####o#o#o#####o####...",
    "########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########o###########o###o###o###o###o##############....",
    "#####oooooooooooooooooooooooooooooooooooooooooooo####o#o#####o###o#o#o#ooooooo#o#####o#####o#o####.....",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################################o###################......",
    "####oooooooooooooooooooooooooooooooooo#o#o###########o#o###o#######o#o#o#o#o#o#o#########o#####........",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo###o###o#######################o###########o###o###o#######o#####.........",
    ".###oooooooooooooooooooo#o#o#o#o###############o#o###o#####o#################o#o#######o#####..........",
    ".#####o#o#o#o#o#o###########################################################################...........",
    ".####ooooooooo#o#o#o#o#################o#o#o#o#o#o###o###o#####o#o#o#o#############o#o#####............",
    ".#####ooo#ooo###o###################o###o###o###o###############o###o###o###o#######o#####.............",
    ".####ooooo#o#o###############o#o#o#o#o#o#o#ooooo#o#######o###o#o#o#o#o#o#o#o#o#o###o#####..............",
    ".#####o###################################ooo###########################################...............",
    "..###o#o###########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o###########o#o#o#o#o#o#o#o#####................",
    "..##############o###o##oo###oooooo##o###o###o###########o###################o###o####..................",
    "..###o#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###########o############################...................",
    "..##############oooo########################################...####################....................",
    "..#####o#o#o#ooooo#o#o#o#o#o#o#o#o###############o#o###o###...........############.....................",
    "..######o##ooo##o###o###o###o###################o###o######............................................",
    "..#####o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o####.............................................",
    "...######################################################..............................................",
    "...####o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o######...............................................",
    "...#####o###o###############o###o###o###o###o##########................................................",
    "...####o#o###########o#o#o#o#o#o#o#o#o#o#o#o##########.................................................",
    "...#################################################...................................................",
    "...####o#######o#o#o#o#o#o#o#o#o#o#o#############......................................................",
    "....####o###o###o###o###o###o#################.........................................................",
    "....###o#o#o#o#o#o#o#o#o#o################.............................................................",
    "....##################################.................................................................",
    "....###############################....................................................................",
    ".....########################..........................................................................",
    "......#################................................................................................",
    ".......###............................................................................................."
  ] };

  const front = { x: 7, y: 32, rows: [
    "...................................................................................##########............",
    "........................................................................#########################........",
    ".................................................................#################################.......",
    "............................................................#######################################......",
    "........................................................############################################.....",
    ".....................................................################o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....................................................##############o###o###o#o#o#o#o#o#o#o#o#o########....",
    "...................................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....",
    "..................................................####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###o####....",
    "..................................................###o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o###ooo###....",
    "....................#............................###o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o###o#oo####...",
    "...................###..........................#####o#o#ooooooooooooooooooo#o#o#o#o#o#o#o####oooo####...",
    "..................#####........................#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####o#o#####...",
    ".................#######......................#####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####ooooooo###...",
    ".................###o####.....................####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo###...",
    "................####oo####...................####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooo####..",
    "................####o#o####.................####o#ooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####..",
    "...............####ooooo####...............####o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#####..",
    "...............#####o#o#o####.............####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#oooooo#####..",
    "..............####oooooooo####............###o#ooooo#o#o#o#o#o#o#o#o###################oooooooooo######..",
    ".............#####o#o#o#o#o####..........#####ooooo#o#o#################################o#o#ooo#########.",
    "...........#####oooooooooooo####........#####o##o##################################oo###ooooooo####o####.",
    ".........#######o#o#o#o#o#o#o###.......###############################o#ooo#ooo#ooo#o###ooo#oo####o#####.",
    "........######ooooooooooooooo####......################o#o#o#o#oooooooooooooooooooooo####oooo####o#o####.",
    ".......#####o#o#o#o#o#o#o#o#o####.....##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###########.",
    "......####ooooooooooooooooooo####.....#####o#ooooooooooooooooooooooooooooooooooooooooo###ooo###o#o#o####.",
    ".....#####o#o#ooooooo#o#o#o#######....####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo###o###o######",
    "....####oooooooooooooooooooooo#####...####oooooooooooooooooooooooooooooooooooooooooooo###o#####o#o#o#####",
    "...###o#o#o#ooooooo#o#o#o#o#o#o#####..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################",
    "..####ooooooooooooooooooooooooooo####.####oooooooooooooooooooooooooooooooooooooooooooo#######o#o#o###o###",
    ".#####o#ooooooo#o#o#o#o#o#o#o#o#o####.####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########o##########",
    ".###oooooooooooooooooooooooooooooo########oooooooooooooooooooooooooooooooooooooooooooo#####o#o#o########.",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o###################################################.",
    "####ooooooooooooooooooooooooooooooo#######oooooo#o#o#o#o#o#o#o#o#o#o#######################o#o#####o###..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###o###o###################################o#######o####..",
    "####oooooooooooooooooooooooooooooo########oo#o#o#####################################o#####o#####o####...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o######.###############################################################....",
    "..#####ooooooooooooooooooooooo######..###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o####.....",
    "...#######o#o#o#o#o#o#o#o#o########...####o#######o###o###o#oooo##o###o###o###o###o###o###o###o#####.....",
    "....#############################.....#####o#o#o#o#o#o#ooooooo#ooooo#o#o#o#o#ooooooo#o#######o#o###......",
    "......##########################......############ooooo############ooo#############################......",
    "........#####################.........#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.......",
    ".............###########..............####o###o###o###o###o###o###o###o###o###o###o##############........",
    "......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#####........",
    "......................................##########################################################.........",
    "......................................#####o#o#o#####################################o#o###o####.........",
    "......................................####o###########################o###o###o###o###o###o####..........",
    "......................................#####o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "......................................########################################################...........",
    "......................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............",
    "......................................####o###o###o###o###o###o###o###o###o###o#############.............",
    ".......................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o###################..............",
    "........................................################################################.................",
    ".........................................##########################################......................",
    "..........................................###################################............................",
    "...................................................################......................................"
  ] };

  const scallion = { x: 24, y: 5, rows: [
    "..........................................#.......................",
    "........................................#####.....................",
    "......................................####o##.....................",
    ".....................................###oooo##....................",
    "........#...........................###oooo##.....................",
    "......#####........................###oooo###.....................",
    "......##o###......................###oooo###......................",
    ".....##ooo##.....................###oooo#######...................",
    ".....##oooo############.........###oooo####o#####.................",
    "......##ooo###############.....###oooo###oooooo####...............",
    "......###ooo###oooooooo#####..###oooo###ooooooooo###..............",
    "......###oooo###oooooooooo######oooo###oooo#oooooo###.............",
    "....######oooo###ooooooooooo###oooo###oo#######oooo###............",
    "..####oo###oooo########oooo###oooo###o#####.####oooo###...........",
    ".###ooooo###oooo#############oooo###o###......###oooo####.........",
    ".##ooooo#####ooooo####.####ooooo#######........####oooo###........",
    "##oooo########oooooo######ooooo########..........###oooo###.......",
    ".##oo###....####ooooo####oooo#######o###..........###oooo###......",
    ".######.......###oo####ooooo#######ooo#####........###oooo###.....",
    "...##..........######oooooo##########ooo#######.....###oooo###....",
    ".....##############oooooo####oooo########oo#############oooo###...",
    "...############oooooooo####oooooooooo######oooo#####oo###oooo###..",
    "...##oooooooooooooooo#######ooooooooooooo#####ooooooooo###oooo###.",
    "..##ooooooooooooooo####oo#######ooooooooooo#####oooooooo####ooo##.",
    "...##ooooooooooo#####ooo###.#########ooooooooo####ooo########ooo##",
    "...################ooo####......########oooooooo#########..###o##.",
    ".....###########ooooo###.............######oooooo####.......#####.",
    "............###ooooo###.................#####ooooo###.........#...",
    "............##oooo####.....................####oooo###............",
    "...........##oooo###.........................####ooo###...........",
    "............##oo###............................###ooo###..........",
    "............######..............................###ooo##..........",
    "..............##.................................##oooo##.........",
    "..................................................##ooo##.........",
    "..................................................##oooo##........",
    "...................................................##ooo##........",
    "...................................................###o##.........",
    "....................................................#####.........",
    "......................................................#..........."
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

  const { round:R, sin, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,q=sin(.73*t)*pulse(t,0,6,13,26);
    paint(bowl);
    stretch(braised,57,59,1,1+.085*q);
    paint(scallion,R(2*q),R(-4*q));
    paint(front,0,0,(x,y,c)=>dot(x+R(.08*(72-y)*q),y,c));
    if(t>=19&&t<42){
      const y=56+R(25*min(1,(t-19)/17)**2);
      if(t<35)stroke(86,56,86,y,2);
      disk(86,y,t>38?2:5);
      disk(85,y-2,1,'o');
    }
    if(t>=7&&t<=13)glint(62,46,7);
    return canvas;
  };
})();
return kakuni_mono;
},
function(){
const taxi_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cab = { x: -5, y: 11, rows: [
    ".................................................#####################..............................................................",
    "...............................................#########################............................................................",
    "..............................................###########################...........................................................",
    ".............................................#####o#o#o#o#o#o#o#o#o#o#####..........................................................",
    "............................................###o#o#o#o#o#o#o#o#o#o#o#o#o###.........................................................",
    "............................................####o###o###o###o###o###o######.........................................................",
    "...........................................####o#o#o#o#o#o#o#o#o#o#o#o#o####........................................................",
    "...........................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o###........................................................",
    "...........................................####o#o#o#o#o#o#o#o#o#o#o#o#o####........................................................",
    "...........................................#####o###o###o###o###o###o###o###........................................................",
    "...........................................####o#o#o#o#o#o#o#o#o#o#o#o#o####........................................................",
    "...........................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o###........................................................",
    "........................................#######o#o#o#o#o#o#o#o#o#o#o#o#o###.........................................................",
    "......................................#######################################.......................................................",
    "....................................###########################################.....................................................",
    "..................................###########o###################################...................................................",
    ".................................######oooooooooo#####################oooooo######..................................................",
    "................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................................................",
    "...............................####ooooooooooooooooooooooooooooooooooooooooooooo#####...............................................",
    "..............................####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o############oo#o#####..............................................",
    ".............................####ooooooooooooooooooooooooooooooo###############ooo#####.............................................",
    "............................####o#o#o#o#o###################o#o#####o###o#########o#####............................................",
    "...........................####ooooooooo####################ooo##o#o#o#o#o#o#o####ooo####...........................................",
    "..........................####o#ooo#oo######################ooo###o#ooo#ooo###o#####oo####..........................................",
    ".........................####ooooooo########################ooo##o#ooooooo#o#o#o####ooo####.........................................",
    ".........................#####o#o#o#########################o#o#####o#o#o###o###o#####o####.........................................",
    "........................####oo#oo###########################oo###o#ooooooo#o#o#o#o#####o####........................................",
    "........................####o#o#############################o#o###o#ooo#o#o###o###o#####o####.......................................",
    ".......................####o#oo##############################oo##o#ooooooo#o#o#o#o#o###o#o####......................................",
    ".......................###o#o#o#############################o#o#####o#o#o###o###oo##o###o#o###......................................",
    "......................#####ooo##############################oo###o#ooooo#o#o#o#ooooo#o###o#####.....................................",
    "......................####o#o###############################o#o###o#ooo###o###o#oooo##o###o#####....................................",
    ".....................####ooo#o###############################oo##o#ooooo#o#o#o#o#ooo#o#o##oo#####...................................",
    ".....................#####o#o###############################o#o#####o#o#o###o###o#ooo#######o####...................................",
    "....................####oo#oo###############################oo###o#ooooo#o#o#o#o#o#ooo#o####oo####..................................",
    ".................#######o#o#o###############################o#o###o#ooo###o###o###ooooo#####o#o#######..............................",
    "..............#########o#ooo#################################oo##o#ooo#o#o#o#o#o#o#ooooo#o##################........................",
    "..........############o#o#o#################################o#o#####o###o###o###o###oo##o#######################....................",
    ".......############ooo#ooo#o################################oo###o#o#o#o#o#o#o#o#o#o#o#o####oo#o####################................",
    ".....###########o#o#o#o#o#o#################################o#o#############################o#o#o###o#o#o##############...#.........",
    "....#########ooo#ooo#ooo#oo##################################ooo###########################o#ooo###ooooo#ooo#o###############.......",
    "...#######o#o#o#o#o#o#o#o#o#################################o#o#o###########################o#o###ooooooooooooo#o#############......",
    "..#####ooo#ooo#ooo#ooo#ooo##################################oo#ooo##oo#ooo#ooo#ooo#ooo#ooo#########ooooooooooooooo#oo#####o####.....",
    "..####o#o#o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#ooooooooooooo#o###ooooo###....",
    "..###ooo#ooo#ooo#ooo#ooo#oo##################################ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o##ooooo###....",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooo#oooooooooooooooooooooooo##ooooooo###...",
    "..#########oooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooo#oooooooooooooooooooooooo##ooooooo###...",
    "..##########ooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#######ooooooooooooooo#oooooooooooooooooooooooo##ooooooo###...",
    "..#####o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooo##oo#########oooooooooooooo#oooooooooooooooooooooooo##ooooooo###...",
    "..######o####oooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#######ooooooooooooooo#ooooooooooooooooooooooo##ooooooooo###..",
    "..###o#o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooo#oooooooooooooooooooooooo##ooooooo#####.",
    "..####o###o##oooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooo#oooooooooooooooooooooooo##ooooooo#####.",
    "..###o#o#o###ooooooooooo#oooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooo#oooooooooooo#ooooooooooo##ooooooo#####.",
    "..######o####oooooo###########ooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooo#ooooooo###########oooooo##ooooooo######",
    "..#####o#o###o#o########o###################################oo#ooo##oo#ooo#ooo#ooo#ooo#ooo##oo#oo########o#########ooo##ooooo##o####",
    ".###########o#o####ooooo#ooooo##############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####ooooo#ooooo#####o###ooooo#######",
    ".################oo###########oo##################################################################oo###########oo#########o###oo####",
    ".#####o########oo###############oo##############################################################oo###############oo###########o#####",
    ".####o#ooo#o##oo#################oo#########################oo#ooo##oo#ooo#ooo#ooo#ooo#oo##oo##oo#################oo###ooo#ooo#o####",
    ".#####o#o#o##oo###################oo########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo###################oo###o#o#o#o#####",
    ".####ooo#o##oo#####################oo########################ooo#oo##ooo#ooo#ooo#ooo#ooo##o##oo#####################oo###ooo#ooo####",
    ".###########o#######################o########################################################o#######################o##############",
    ".####o#o###o#####o######o############o#######################o#o#o###o#o#o#o#o#o#o#o#o#o#o##o#####o######o############o##o#o#o#o####",
    ".##########o####oo####o#o#o##########o########################o###o###o###o###o###o###o#####o####oo###o#o#o#o#########o#############",
    "###oooo###o#####o###oooo#oooo#########o######################o#o#o###o#o#o#o#o#o#o#o#o#####o#####o###oooo#oooo#########o###oooooo###",
    "##oooooo##o####o####o#######o#########o####################################################o####o###o#########o########o##oooooooo##",
    "##oooooo##o###oo###o####o####o########o######################o#o#o###o#o#o#o#o#o#o#o#o#o###o###oo##oo####o#####o#######o##oooooooo##",
    "###oooo###o###o###o###ooooo###o#######o#######################o###o########################o###o####o##ooooo##o########o##oooooooo##",
    ".#########o#######oo##ooooo##oo#######o######################o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######oo##ooooo##oo#######o###oooooo###",
    "..#######o########o##ooooooo##o########o##################################################o#######o###ooooooo###o#######o##########.",
    "....######o########o##ooooo##o########o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######oo##ooooo###o#######o###o######..",
    ".....#####o#######o###ooooo###o#######o###o###o###o###o###o###o###o###o###o###o###o###o####o########o##ooooo##o########o########....",
    "......####o#######oo####o####oo#######o####################################################o#######oo####o####oo#######o#######.....",
    ".......###o#########o#######o#########o####################################################o########o#########o########o#####.......",
    ".......###o#########oo#o#o#oo####o####o####################################################o#########o#oo##ooo####o####o###.........",
    "........###o##########o#o#o#####o####o######################################################o#########o#o#o#o####o####o###..........",
    "........###o############o######o#####o###................................................###o############o######o#####o###..........",
    "........####o#################o#####o####................................................####o#################o#####o####..........",
    ".........###oo#####################oo###..................................................###oo#####################oo###...........",
    "..........###oo###################oo###....................................................###oo###################oo###............",
    "...........###oo#################oo###......................................................###oo#################oo###.............",
    "...........####oo###############oo####......................................................####oo###############oo####.............",
    "............#####oo###########oo#####........................................................#####oo###########oo#####..............",
    "..............#####ooooo#ooooo#####............................................................#####ooooo#ooooo#####................",
    "...............#########o#########..............................................................#########o#########.................",
    "................#################................................................................#################..................",
    "...................###########......................................................................###########.....................",
    "........................#................................................................................#.........................."
  ] };

  const door = { x: 15, y: 27, rows: [
    "...................#######################...",
    "................###########################..",
    "..............##############################.",
    ".............#########o#o#o#o#o#o#o#o#o#o####",
    "............#####ooo#ooo#ooo#ooo#ooo#ooo#####",
    "...........#####o#o###################o#o####",
    "..........#####oo######################oo####",
    ".........#####o#######o###o###o###o#####o####",
    "........#####oo####ooooooo#o#o#o#o#o###o#####",
    ".......#####o######oo#ooo###o###########o####",
    "......#####oo####ooooooo#o#ooo#####o###oo####",
    "......####o#######oooooo##ooo#o###o#####o####",
    ".....####oo####o#ooooooo#o#o#o#####o###o#####",
    ".....###o#o#####o#ooo#o#o#o#o###########o####",
    "....####oo###o#ooooooo#o#ooo#o#####o###oo####",
    "....####o#####ooooooooo##oo###o#########o####",
    "...####o#####o#ooooooo#o#o#o#o#o###o###o#####",
    "...###o#o###o#ooo#ooo###o###o###########o####",
    "..#####o###o#ooooooo#o#ooo#o#o#o###o###oo####",
    "..####o###o##ooooooo##oo##o###o#########o####",
    "..###oo####o#ooooooo#ooo#o#o#o#o###o###o#####",
    ".#####o#####o#ooo#o#o#o#o###o###########o####",
    ".####o###o#o#o#o#o#o#o#o#o#o#o#o###o###oo####",
    ".###o#####o###o###o###o###o###o###o#####o####",
    ".####o#################################o#####",
    "####o#o###############################o#o####",
    "####oo#o#############################o#oo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####ooooooooooooooooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooo####",
    "####oooooo########ooooooooooooooooooooooo####",
    "###o#oooo##########oooooooooooooooooooooo####",
    "####oooooo########ooooooooooooooooooooooo####",
    "###oooooooooooooooooooooooooooooooooooooo####",
    "####ooooooooooooooooooooooooooooooooooooo####",
    "###o#oooooooooooooooooooooooooooooooooooo####",
    ".####oooooooooooooooooooooooooooooooooooo####",
    "..#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "...###########o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "......########oo#############################",
    ".........#######o####################o#######",
    "...........#####oo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".............#####o#o#o#o#o#o#o#o#o#ooo#o####",
    "..............####oo#ooo#ooo#ooo#ooo#ooo#####",
    "...............#####o#o#o#o#o#o#o#o#ooo#o####",
    "...............####ooo#ooo#ooo#ooo#ooo#oo####",
    "................####o#o#o#o#o#o#o#o#ooo#o####",
    "................#####ooo#ooo#ooo#ooo#ooo#####",
    ".................###o#o#o#o#o#o#o#o#ooo#o####",
    ".................####o#ooo#ooo#ooo#ooo#oo####",
    ".................#####o#o#o#o#o#o#o#o#o#o####",
    "..................###ooo#ooo#ooo#ooo#ooo#####",
    "..................###########################",
    "...................#########################.",
    "....................#######################..",
    ".....................#####################..."
  ] };

  const light = { x: 42, y: 15, rows: [
    "..oooooooooooooooooooooo..",
    ".oooooooooooooooooooooooo.",
    "oooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooo",
    ".oooooooooooooooooooooooo.",
    "..oooooooooooooooooooooo.."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 31, 1, 1);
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
    const t=frame%60,brake=R(4*pulse(t,4,12,15,19));
    const open=pulse(t,19,29,43,52),dy=(t<10||t>55)&&t%4===0?2:0;
    paint(cab,brake,dy);
    if(t>=12&&t<54){
      paint(light,brake,dy);
      if(t<20)glint(44+brake,16+dy,7);
    }
    paint(door,0,0,(x,y,c)=>{
      const d=(56-x)*open;
      dot(x+brake+R(.39*d),y+dy+R(.48*d),c);
    });
    return canvas;
  };
})();
return taxi_mono;
},
function(){
const physalis_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const vine = { x: -1, y: -5, rows: [
    "............................................................#..............................................................",
    "..........................................................#####............................................................",
    "......................#############......................#######...........................................................",
    "..................####################..................####o####..........................................................",
    "...............#########################................###o#o###..........................................................",
    ".............###############o#############.............###o#o#o###.........................................................",
    "...........##########o#o#o#o#o#o#o#o########...........####o#o####.........................................................",
    "..........########o###o###o###o###o###o######.........####o#o#o###.........................................................",
    ".........######o#o#o#o#o#ooo#o#ooo#o#o#o######........###o#o#o###..........................................................",
    "........####o###o###o###o##oo###oo##o###o######.......####o#o####..........................................................",
    "........####oo#o###o#o#o#o#ooo#o#o#o#o#o#o#o####.....####o#o#o###..........................................................",
    ".........###o#o#######o###o#o#o###o###o#o#o######....###o#o#o###...........................................................",
    ".........####ooo#########o#ooo#o#ooo#o#ooo#o#o####..###o#o#o####............................##################.............",
    "..........####o#o###oo#######o##o##oo###oo##o######.####o#o####..........................########################..........",
    "...........####ooo#oooooo####o###o#ooo#o#ooo#o#o#######o#o#o###.......................##############################.......",
    "...........#####o#o#o#o#oooo##o#####o#o###o###o#######o#o#o###......................############o#o#o###o##############....",
    "............####oooooooooooo##oo####oo#o#ooo#o#o#o#######o####....................#########ooooooooooo#oooooooo#########...",
    ".............#####o#o#o#o###o#o#ooo##o#####oo###o############....................#######o#o#o#o#o#o#o###o#o#o#o#o#o######..",
    "..............#####ooo#o###ooo#ooo#########ooo#o#o#####o#######................######ooooooooo#oooooo#ooooooooooooooo#####.",
    "...............#####o#####o#o#o#o###o#oooo##o#####o###o#o#o######.............######o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o####",
    "................####o#ooooooooo###ooooooooo############o#ooo#######..........#####ooooooooooo#oooooo#ooooooooo####oo#o####.",
    ".................#####o#o#o#o###o#o#o#o#o###oooo########o#o#o#o#####........######o#o###o#o###o#o#o#o#o#o#ooo#######o####..",
    "..................#####ooo#o###ooo#ooo###o#ooo#ooo#######o#o#o#o######.....####oooooo#oooooo#oooooo#ooooooo########o#####..",
    "...................#####o#o#o#o#o#o#o###o#o#o#o#o#o#####o#o#o#o#o######...####o#o#o###o#o#o###o#o###oooo########o#o#####...",
    "....................######ooooooooo##ooooooooooooo#########o#ooo#ooo####.####ooooooo#oooooo#oooooo#oo########o#o#o#o###....",
    ".....................#######o#o#o#o#o#o#o#o#o#o###############o#o#o#o#######o#o#o#o###o#o###o#ooo#######o###o###o#####.....",
    ".......................########ooo#ooo#ooo#oo########...#######o#o#o#o#####oooooooo#oooooo#oooo##oo##o#o#o#o#o#o#o####.....",
    ".........................###########o#o############........#####o#o#o#o#####o#o#o###o#o#o#oo######ooo#o#o#o#o#o#o####......",
    "...........................######################............#####oo#oo###oooooooo#oooooo######o#o#o#ooo#o#o#o#o####.......",
    "...........................###o################...............######o#o###o#o#o#o#ooo####oooo###o###o#ooo###o######........",
    "..........................###o#o#o##########....................#####o###ooooooo#########o#ooo#o#o#o#o#o#ooo#o####.........",
    "..........................####o#o#####...........................#######o#oooo##oo####o#o#o#ooooo#o#o#o#o#ooo####..........",
    ".........................####o#o#o###.............................#####o##o#######oo#o#o#o#o#o#ooo#o#o#o#o#o####...........",
    ".........................###o#o#o###...............................#############o###oo##o###o###ooooo###o######............",
    "........................###o#o#o####...............................########o#o#o#o#o#ooo#o#o#o#o#o#o#o#o######.............",
    "........................####o#o####.................................######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o######..............",
    "........................###o#o#o###.................................#######o#o#o#o#o#o#o#ooo#o#o#o#o#######................",
    "........................####o#o####.................................############o###o###o###o###o#########.................",
    "........................###o#o#o###..................................####o#########o#o#o#o#o#o###########..................",
    ".......................###o#o#o###...................................###o#o############################....................",
    "......................#####o#o####...................................####ooo########################.......................",
    ".................######################..............................###o#o#o####################..........................",
    "...............########o###o###o###########...........................###o#o#o###.....######...............................",
    "............#################################.........................####o#o####..........................................",
    "..........###########o#o#o#o#o#o#o#o############......................###ooo#o###..........................................",
    ".........#######o#o###################o#o#########....................####o#o####..........................................",
    "........#####o#ooo#o###o###o###o###o###ooo#o#######...................###o#o#o###..........................................",
    ".......#####o#o#o#######################o#o#o#######..................####o#o####..........................................",
    "......####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####.................###ooo#o###..........................................",
    ".....#####o#o#o#######o#########o#o#######o#o#o#o#####................####o#o####..........................................",
    "....####oo#oo##o####oo#o###o###ooo#oo##o###ooo#ooo#####...............###o#o#o###..........................................",
    "...#####o#o#########o#o#########o#o#o#######o#o#o#o#####..............####o#o####..........................................",
    "..####oo#ooo#o####oo#ooo#o#o#oo##ooo#oo####o#ooo#ooo#####.............###ooo#o###..........................................",
    "..####o#o###o#####o#o#oo######o###o#o#o#####o#o#o#o#o####.............####o#o####..........................................",
    ".####o#ooo#oo###oo#oooooo##ooo#oo##ooo#oo###oo#ooo#ooo####............###o#o#o###..........................................",
    ".###o#o#o#o#o###o#o#ooo#o###o#o#o#o#o#o#o#####o#o#o#o#o###............####o#o####..........................................",
    "#####ooo#ooo###o#ooo#ooo#o#o#ooo#o#o#ooo#o####oo#ooo#oo###............###ooo#o###..........................................",
    "####o#o#o#o#####o#o#o#o#o###o#o#o###o#o#o#o###o#o#o#o#o###............####o#o####..........................................",
    "###ooo#ooo#o###ooo#ooo#oo##ooo#ooo##oo#ooo#####ooo#ooo####.............####o####...........................................",
    "####o#o#o#o#####o#ooo#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o###.............#########...........................................",
    "###o#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#oo###..............#######............................................",
    "####o#o#o#o#####o#ooo#o#o#o#o#o#o#o###o#o#o#####o#o#o#o###...............#####.............................................",
    "###ooo#ooo#o###ooooooo#ooo#ooo#ooo#oo##ooo#o###ooo#ooo####.................#...............................................",
    "####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####.................................................................",
    "###o#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo##oo#ooo###o#ooo#o###..................................................................",
    "####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o####..................................................................",
    "####oo#ooo#o###ooooooo#ooo#ooo#ooo#ooo#ooo#####ooo#oo###...................................................................",
    "####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#####...................................................................",
    ".####ooo#ooo#####ooo#ooo#ooo#ooo#ooo#o#o#oo###oo#ooo####...................................................................",
    ".#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o####....................................................................",
    ".####o#ooo#ooo###ooooo#ooo#ooo#ooo#ooo#ooo###o#ooo####.....................................................................",
    "..####o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o#####o#o#####.....................................................................",
    "..####oo#ooo#o####oo#ooo#ooo#ooo#ooo##oo#o###ooo#####......................................................................",
    "...###o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o###o#o#o####......................................................................",
    "...####ooo#ooo#####ooo#ooo#ooo#ooo#oo##oo###oo#o####.......................................................................",
    "....####o#o#o#o####oo#o#o#o#o#o#o#o###o#####o#o####........................................................................",
    "....#####ooo#ooo###ooooo#ooo#ooo#ooo#ooo###o#oo####........................................................................",
    ".....#####o#o#o#o###o#o#o#o#o#o#o#o###o#####o#####.........................................................................",
    ".....####o#ooo#ooo##oo#ooo#ooo#ooo##oo#####oo####..........................................................................",
    "......####o#o#o#o####oo#o#o#o#o#o#o#o#####o#o###...........................................................................",
    ".......####o#ooo#oo###oo#ooo#ooo#o#o#o###ooo###............................................................................",
    "........####o#o#o#o###ooo#o#o#o#o###o#####o####............................................................................",
    "........####oo#ooo#o###ooo#ooo#o###oo###oo####.............................................................................",
    ".........#####o#o#o#####o#o#o#o###o#####o####..............................................................................",
    "..........####oo#ooo#####ooo#oo##ooo###o####...............................................................................",
    "...........#####o#o#o#####o#o###o#o#########...............................................................................",
    "............####oo#ooo#####oo##ooo#########................................................................................",
    ".............#####o#o#o###o###o#o#########.................................................................................",
    "..............####oo#ooo###o#ooo#o###o###..................................................................................",
    "...............#####o#o#####o#o#o###o###...................................................................................",
    "................####oo#oo####o#o########...................................................................................",
    ".................#####o#o#####o########....................................................................................",
    "..................####oo#o####o###o###.....................................................................................",
    "...................#####o#o###o#######.....................................................................................",
    "....................#####o#o#########......................................................................................",
    ".....................#####o#########.......................................................................................",
    "......................#############........................................................................................",
    "........................###########........................................................................................",
    ".........................#########.........................................................................................",
    "...........................######..........................................................................................",
    "............................####...........................................................................................",
    ".............................##............................................................................................"
  ] };

  const fruit = { x: 46, y: 51, rows: [
    "............................#............................",
    ".....................###############.....................",
    "..................#####################..................",
    "................#########################................",
    "..............########o#o#o#o#o#o#o########..............",
    ".............###############################.............",
    "............######o#o#o#o#o#o#o#o#o#o#o######............",
    "..........#########ooo#o#o#o###################..........",
    ".........#####o#o#ooooooo#ooo#o#o#o#o#o#o#o#####.........",
    "........#######ooooooo#o#o#o#o#o#################........",
    ".......#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......######ooooo#o#o#o#o#o#o#o#o#o##############.......",
    "......####ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####......",
    ".....######ooooo#ooooooooooo#o#o#o#o#o##############.....",
    "....####o#ooooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o####....",
    "....#####ooooo#ooooooooooooooo#o#o#o#o###############....",
    "...#####ooooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o#####...",
    "...#####oooo#ooooooooooooooooooo#o#o#o#o##############...",
    "..####o#ooo#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o####..",
    "..#####ooo#o#ooooooooooooooooo#o#o#o#o#o###############..",
    "..####ooooooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o####..",
    ".#####oooo#o#o#ooooooooooooo#o#o#o#o#o#o################.",
    ".###o#ooo#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###.",
    ".#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    ".###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####",
    ".#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.",
    ".###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o############o#####.",
    ".###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo###.",
    ".############o#o#o#o#o#o#o#o#o#o#o#o#############ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###.",
    ".################o#o#o#o#o#o#o#o################ooo#####.",
    "..####o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo####..",
    "..#########################################oo##oooo####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####..",
    "...######################################oo###oooo####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooo#####...",
    "....###################################oo####ooo#####....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#ooooo####....",
    ".....################################oo####oooo#####.....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooo#o####......",
    ".......#############################o##ooooo######.......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#####.......",
    "........############################oooooo#######........",
    ".........#####o#o#o#o#o#o#o#o#o#o#ooooooo#o#####.........",
    "..........##########################oo#########..........",
    "............######o#o#o#o#o#o#o#o#o#o#o######............",
    ".............###############################.............",
    "..............########o#o#o#o#o#o#o########..............",
    "................#########################................",
    "..................#####################..................",
    ".....................###############.....................",
    "............................#............................"
  ] };

  const left = { x: 38, y: 45, rows: [
    ".....................###################...",
    "..................#######################..",
    "................##########################.",
    "..............###########o#o#o#o#o#o#o#####",
    "............########ooooo###ooo##oooooo####",
    "...........######o#o#o###o#o#######o#o#####",
    ".........######ooooo#ooooooo#####oooooo####",
    "........#####o#o#o#ooo#o#o#######o#o#o#####",
    ".......#####oooo#oooooo#######ooooooooo####",
    "......#####o#o##oo#o#o#######ooo#o#o#o#####",
    "......###oooo##oooooo#####ooooooooooooo####",
    ".....####o#o##oo#o#o#####o#ooooooo#o#o#####",
    "....####ooo##oo#ooo#####ooooooooooooooo####",
    "...####o#o###o#o#o#####o#o#ooooo#o#o#o#####",
    "...###oooo#oo#ooo#o###ooo#ooooooooooooo####",
    "..#####o###ooo#o#o###o#o#ooooooo#o#o#o#####",
    "..###oooo#ooooo#o####oo#ooooooooooooooo####",
    ".####o#o###o#o#o#####o#o#ooooooo#o#o#o#####",
    ".####ooo##ooo#oo####o#ooooooooooooooooo####",
    ".####o#o#ooo#o#o###o#o#o#ooooo#o#o#o#o#####",
    ".###oooo#oo#ooo#####ooo#ooooooooooooooo####",
    ".####o#o#ooo#o#####o#o#o#ooooo#o#o#o#o#####",
    "####oooo##ooo#o###ooo#ooooooooooooooooo####",
    "#####o#o#o#o#o#####o#o#o#ooooo#o#o#o#o#####",
    "####oooo#o##ooo###o#ooooooooooooooooooo####",
    "#####o#o#o###o#####o#o#ooooooo#o#o#o#o#####",
    "####oooo##ooo#####ooo#ooooooooooooooooo####",
    "#####o#o#o#o#o#####o#o#ooooooo#o#o#o#o#####",
    "####oooo#oo#ooo#####ooooooooooooooooooo####",
    ".####o#o#o#o#o#######o#o#ooooo#o#o#o#o#####",
    ".###ooooo#ooo#####oo##ooooooooooooooooo####",
    ".####o#o###o#o#####o#o###ooooo#o#o#o#o#####",
    ".####oooo#o#ooo#####ooo##oooooooooooooo####",
    ".####o#o###o#o#o###o#o#o#ooooo#o#o#o#o#####",
    "..###oooo##oo#oo######ooooooooooooooooo####",
    "..#####o#o#o#o#o#######o#ooooooo#o#o#o#####",
    "..####oooo##ooo#####oo#oooooooooooooooo####",
    "...####o#o###o#o#####o###ooooooo#o#o#o#####",
    "....###oooo#o#ooo#####oo##ooooooooooooo####",
    "....#####o#o#o#o#o###o#o#o#ooooo#o#o#o#####",
    ".....###ooo##oo#oo######ooooooooooooooo####",
    ".....####o#o###o#o#######o#ooooooo#o#o#####",
    "......###oooo#ooo#o###o##oooooooooooooo####",
    "......#####o#o#o#o#####o###ooooooo#o#o#####",
    ".......####ooo##ooo#####oo#oooooooooooo####",
    "........###o#o###o#o#####o#o#ooooo#o#o#####",
    ".........###ooo#o#ooo###ooooooooooooooo####",
    ".........####o#o#o#o#####o#o#ooooooo#o#####",
    "..........####oo##o#oo####ooooooooooooo####",
    "...........####o###o#o#####o#o#ooo#o#o#####",
    "............###oo##oo#o###o#ooooooooooo####",
    "............#####o###o#####o#o#o#o#o#o#####",
    ".............####oo#ooo####oooooooooooo####",
    "..............#######o#o###o#o#o#o#o#o#####",
    "...............####o##ooo###ooooooooooo####",
    "................#######o#####o#o#o#o#o#####",
    ".................###o###oo###oooooooooo####",
    "..................###o#o#o###o#o#o#o#o#####",
    "..................####o#o#o###ooooooooo####",
    "...................######o#####o#o#o#o#####",
    "....................######o####oooooooo####",
    ".....................######o#####o#o#o#####",
    "......................###o#oo###ooooooo####",
    "......................###########o#o#o#####",
    ".......................######o###oooooo####",
    "........................#####o###o#o#o####.",
    ".........................#####o###ooooo###.",
    "..........................#########o#o####.",
    "..........................#########ooo####.",
    "...........................########o#o####.",
    "............................#######ooo###..",
    ".............................########o###..",
    ".............................#######o####..",
    "..............................#####o#####..",
    "..............................####ooo####..",
    "...............................####o####...",
    "................................####o###...",
    ".................................#######...",
    "..................................#####....",
    "...................................###.....",
    "....................................#......"
  ] };

  const right = { x: 68, y: 45, rows: [
    "...###################.....................",
    "..#######################..................",
    ".##########################................",
    "###o#o#o#o#o#o#o#o###########..............",
    "####o#o#o###o#o###o#o#o########............",
    "###o#o#o#######o#o###o#o#o######...........",
    "####ooo#oo######ooo#oo##ooo#######.........",
    "###o#o#o#o#########o#ooo#o#o#o#####........",
    "####o#o#o#o#o#######o#o#oo##o#o#####.......",
    "###o#o#o#o#ooo#######o###oo##o#o#####......",
    "####ooo#ooooooo#o#####o#oooo##o#oo###......",
    "###o#o#o#ooooooo#######o###oo##o#o####.....",
    "####o#o#o#ooooooo#o#####o#o#oo##o#o####....",
    "###o#o#o#o#ooooo#o#######o###o###o#o####...",
    "####ooo#ooooooooo#o#o###o#o#o#o##oo#o###...",
    "###o#o#o#o#ooooooo#o#######o##oo###o#####..",
    "####o#o#o#o#ooooo#o#o#####o#o#ooo#o#o####..",
    "###o#o#o#o#ooooooo###o#######o#o###o#o####.",
    "####ooo#ooo#ooooooo#o#o#####o#ooo###oo####.",
    "###o#o#o#o#o#ooooo#o###o###o###ooo#o#o####.",
    "####o#o#o#o#ooooooo#o#o#####o#o#o###o#o###.",
    "###o#o#o#o#o#ooooo#o#o#######o##oo#o#o####.",
    "####ooo#ooo#ooooooo#o#o#o###o#o#o###ooo####",
    "###o#o#o#o#o#ooooo#o###o#######o###o#o#####",
    "####o#o#o#o#o#ooooo#o#o#o###o#o#####o#o####",
    "###o#o#o#o#o#ooooooo#o#######o###o#o#o#####",
    "####ooo#ooo#ooooooo#o#o#o#####o#o###ooo####",
    "###o#o#o#o#o#ooooooo###o#######o###o#o#####",
    "####o#o#o#o#ooooooo#o#o#####o#o#o###o#o####",
    "###o#o#o#o#o#ooooo#o#o#######o###o#o#o####.",
    "####ooo#ooo#ooooooo#o###o#####o#o#o#ooo###.",
    "###o#o#o#o#o#ooooo#####o#######o###o#o####.",
    "####o#o#o#o#oooooo##o#o#####o#o#o#o#o#####.",
    "###o#o#o#o#o#ooooo#o#o#######o#####o#o####.",
    "####ooo#ooo#ooooooo#o#######o#o###o#oo###..",
    "###o#o#o#o#ooooooo#o#######o###o###o#####..",
    "####o#o#o#o#ooooo#o###o#####o#o###o#o####..",
    "###o#o#o#o#ooooooo###o#######o###o#o####...",
    "####ooo#ooo#ooooo###o#####o#o#o#ooo####....",
    "###o#o#o#o#ooooo#o#o#######o###o#o#####....",
    "####o#o#o#ooooooo#o#o#####o#o###o#o###.....",
    "###o#o#o#ooooooo#o#######o#####o#o####.....",
    "####ooo#ooooooo#oo##o###o#o#o#o#oo###......",
    "###o#o#o#ooooooo###o#######o###o#####......",
    "####o#o#ooooooo###o#####o#o###o#####.......",
    "###o#o#o#ooooo#o#o#######o###o#o###........",
    "####ooo#ooooooo#ooo###o#o#o#ooo###.........",
    "###o#o#ooooooo#o#######o###o#o####.........",
    "####o#o#ooooo#o#o#####o#o###o####..........",
    "###o#o#o#ooo#o#o#####o#####o####...........",
    "####ooo#ooo#ooo#o###o#o###o####............",
    "###o#o#o#o#o#o#o#########o#####............",
    "####o#o#o#o#o#o#####o#o#o#####.............",
    "###o#o#o#o#o#o#######o#######..............",
    "####ooo#ooo#ooo###o#o#######...............",
    "###o#o#o#o#o#o#####o#######................",
    "####o#o#o#o#o#####o###o###.................",
    "###o#o#o#o#o#o###o###o###..................",
    "####ooo#ooo#o###o#o#o####..................",
    "###o#o#o#o#o############...................",
    "####o#o#o#o#####o######....................",
    "###o#o#o#o############.....................",
    "####ooo#ooo###o##o###......................",
    "#####o#o#o###########......................",
    "####o#o#o###########.......................",
    ".####o#o#o###o#####........................",
    ".###ooo#o###o#####.........................",
    ".####o#o#########..........................",
    ".#####o##########..........................",
    ".####o#o########...........................",
    "..###oo########............................",
    "..###o########.............................",
    "..####o#######.............................",
    "..#####o#####..............................",
    "..####o#o####..............................",
    "...####o####...............................",
    "...###o####................................",
    "...#######.................................",
    "....#####..................................",
    ".....###...................................",
    "......#...................................."
  ] };

  const sepals = { x: 47, y: 41, rows: [
    "........................#####..........................",
    "......................############.....................",
    "....................##################.................",
    "..................######o###o##########................",
    "................#####o#o#o#o#o#o#o#o####...............",
    "..............########o##ooo##o###o#######.............",
    "...........######o#o#ooooo#ooooo#o#o#o#####............",
    "..........######o###ooo#o###o##ooo##o###o###...........",
    ".......######o#o#ooo#o#o#o#o#o#o#ooooo#o#o####.........",
    "......########ooo#o###o###o###o###o##oo###o#####.......",
    "...######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "..######o#ooo###o###o###o###o###o###o###o###o#####.....",
    ".####o#o#####o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o####...",
    "##############o###o#######o###o###############o######..",
    ".############o#o#o#####o#o#o#o#o###.#############o####.",
    "..####....######o#######o###o#####.......##############",
    "..........###o#o####.##o#o#o#o####...........#########.",
    "..........#########..#####o###o##.................###..",
    "..........#######....####o#o#o###......................",
    "...........####......###o###o###.......................",
    "............##.......####o#o####.......................",
    "......................####o####........................",
    "......................###o#o###........................",
    "......................########.........................",
    "......................###o####.........................",
    "......................####o##..........................",
    ".......................##o###..........................",
    ".......................######..........................",
    ".......................#####...........................",
    "........................###............................",
    ".........................#............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 23, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,open=pulse(t,9,27,49,67);
    paint(vine);
    paint(fruit,0,7);
    rotate(left,73,49,.63*open);
    rotate(right,75,49,-.61*open);
    paint(sepals);
    if(t>28&&t<39)glint(68,77,R(8*sin((t-28)*PI/11)));
    return canvas;
  };
})();
return physalis_mono;
},
function(){
const approvalstamp_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sheet = { x: -2, y: 50, rows: [
    ".................############################################################################################................",
    "................##############################################################################################...............",
    "...............################################################################################################..............",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "..............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.............",
    "..............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    ".............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###............",
    ".............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###............",
    ".............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........",
    "............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........",
    "............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "............###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "...........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "...........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........",
    "...........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "..........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    "..........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    "..........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###......",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.....",
    "........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.....",
    "........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####....",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####...",
    ".......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o####...",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####..",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "......###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###..",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo############ooooooooooo###.",
    ".....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o############################.",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############################",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooo####.",
    "....###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o######.",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooo#oo######.",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o#o#o#o#o#ooo#o#o#########",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooo####o####",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###o#o#o#o#ooo#o#o##########.",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooooooo#oo####o####..",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###o#o#o#ooo#o#o#####o####...",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo####o####....",
    "..#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####o#o#o#o#o###########....",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#oo####o#####.....",
    "..###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####o#o#o#o#####o#####......",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo####o#####.......",
    ".####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####o#o#o###########........",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#oo####o#####.........",
    ".####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o###..........",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo####o#o###...........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####...........",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##o#o#o####............",
    "#######################################################################################################o#o#o####.............",
    ".#####################################################################################################o#o#o####..............",
    ".####################################################################################################o###o####...............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "###########################################################################################################..................",
    ".#########################################################################################################...................",
    "..#######################################################################################################....................",
    "...#####################################################################################################....................."
  ] };

  const seal = { x: 28, y: 66, rows: [
    "...............................#...............................",
    "......................###################......................",
    "..................###########################..................",
    "................###############################................",
    ".............##################o##################.............",
    "...........###########ooooooooooooooooooo###########...........",
    "..........#########ooooooooooooooooooooooooo#########..........",
    "........########ooooooooooooooo#ooooooooooooooo########........",
    ".......#######ooooooooo#################ooooooooo#######.......",
    "......######oooooooo#######################oooooooo######......",
    ".....######ooooooo#############o#############ooooooo######.....",
    "....######oooooo########ooooooooooooooo########oooooo######....",
    "...######oooooo######ooooooooooooooooooooo######oooooo######...",
    "...#####ooooo#####ooooooooooooooooooooooooooo#####ooooo#####...",
    "..#####ooooo#####ooooooooooooooooooooooooooooo#####ooooo#####..",
    "..####oooooo####ooooooooooooooooooooooooooooooo####oooooo####..",
    ".#####ooooo####ooooooooooooooooooooooooooooooooo####ooooo#####.",
    ".####ooooo####ooooooooooooooooooooooooooooooooooo####ooooo####.",
    ".####ooooo###ooooooooooooooooooooooooooooooooooooo###ooooo####.",
    ".####ooooo###ooooooooooooooooooooooooooooooooooooo###ooooo####.",
    ".####ooooo###ooooooooooooooooooooooooooooooooooooo###ooooo####.",
    "####ooooo###ooooooooooooooooooooooooooooooooooooooo###ooooo####",
    ".####ooooo###ooooooooooooooooooooooooooooooooooooo###ooooo####.",
    ".####ooooo###ooooooooooooooooooooooooooooooooooooo###ooooo####.",
    ".####ooooo###ooooooooooooooooooooooooooooooooooooo###ooooo####.",
    ".####ooooo####ooooooooooooooooooooooooooooooooooo####ooooo####.",
    ".#####ooooo####ooooooooooooooooooooooooooooooooo####ooooo#####.",
    "..####oooooo####ooooooooooooooooooooooooooooooo####oooooo####..",
    "..#####ooooo#####ooooooooooooooooooooooooooooo#####ooooo#####..",
    "...#####ooooo#####ooooooooooooooooooooooooooo#####ooooo#####...",
    "...######oooooo######ooooooooooooooooooooo######oooooo######...",
    "....######oooooo########ooooooooooooooo########oooooo######....",
    ".....######ooooooo#############o#############ooooooo######.....",
    "......######oooooooo#######################oooooooo######......",
    ".......#######ooooooooo#################ooooooooo#######.......",
    "........########ooooooooooooooo#ooooooooooooooo########........",
    "..........#########ooooooooooooooooooooooooo#########..........",
    "...........###########ooooooooooooooooooo###########...........",
    ".............##################o##################.............",
    "................###############################................",
    "..................###########################..................",
    "......................###################......................",
    "...............................#..............................."
  ] };

  const stamp = { x: 12, y: -9, rows: [
    "....................................##################.........................................",
    "................................############################...................................",
    "..............................##################################...............................",
    "...........................##############o###o####################.............................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o############..........................",
    ".........................######o#o#o###o###o###o###o###o###o##########.........................",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................",
    ".......................####o#o#o#o#o#o###ooooooooooooo###o###o###########......................",
    "......................####o#ooo#ooo#o#ooooooooooooooooo#o#o#o#o#o###o#####.....................",
    ".....................####o#o#o#o#o#ooooooooooooooooooooo###o###o###########....................",
    "....................####o#o#o#o#ooooooooooooooooooooooo#o#o#o#o###o###o#####...................",
    "...................####o#o#o#o#ooooooooooooooooooooooo###o###o###############..................",
    "...................###o#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#####.................",
    "..................#####o#o#o#ooooooooo#o###ooo#o###o###o###o###o###############................",
    "..................####o#o#o#ooooooooo#o#o#ooooo#o#o#o#o#o#o#o#o###o###o###o####................",
    "..................###o#o#o#ooooooo#o#o###ooooo###o###o###o###o#################................",
    "..................###oo#ooooooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o###o###o#######...............",
    "..................#####o#ooooooo#o#o#ooooooo###o###o###o###o###o################...............",
    "..................####o#o#ooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####...............",
    "...................####o#o#ooo#o#oooooo##o###o###o###o###o###o##################...............",
    "...................###o#ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######................",
    "...................####o#o#o#o#o#ooo###o###o###o###o###o###o###o###############................",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o####................",
    ".....................####o#o#o#o#o#o#o###o###o###o###o###o###o################.................",
    ".....................####oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####.................",
    "......................#####o#o#o#o#o###o###o###o###o###o###o#################..................",
    ".......................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####...................",
    "........................###o#o#o###o#o###o###o###o###o#####################....................",
    ".........................###ooo#oo####o#o#o#o#o#o#o#o###############o#####.....................",
    "..........................###o#o#o#######################################......................",
    "..........................####o#o#o###############################o#####.......................",
    "..........................#####o#o#oo##################################........................",
    "..........................####o#oooooo########################o#o####..........................",
    "..........#####################o#o#ooo#####################o###o####################...........",
    ".........#####################o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o######################..........",
    "........###########################ooo######################o#########################.........",
    ".......###oooooooooooooooooo####o###ooo#o###o###o###o###o##oo######oooooooooooooooo####........",
    "......#####o#o#o#o#o#o#o#o#o########ooo####################o#######o#o#o#o#o#o#o#o#o####.......",
    "......####oooooooooooooooooo######o#ooo###o###o###o###o###oo##o###ooooooooooooooooooo###.......",
    "......###o#o#o#o#o#o#o#o#o#o########ooo###################o########o#o#o#o#o#o#o#o#o#####......",
    ".....####oooooooooooooooooo#####o###oo##o###o###o###o###o#o#o#######oooooooooooooooooo###......",
    "....#####o#o#o#o#o#o#o#o#o#######################################o###o#o#o#o#o#o#o#o#o####.....",
    "....####oooooooooooooooo###oo#####o###o###o###o###o###o###o######ooo###oooooooooooooooo###.....",
    "....###o#o#o#o#o#o#o#o###o###o##################################oo###o###o#o#o#o#o#o#o#####....",
    "...####ooooooooooooooo##o#o#################o###o###o###############o#o##ooooooooooooooo###....",
    "...####o#o#o#o#o#o#o#o#####o#######################################o#####o#o#o#o#o#o#o#o####...",
    "..####oooooooooooooooooo####o#o#o#############################o#o#o####oooooooooooooooooo####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o#######o###o###o#######o#o#o#o#o#o#o#o#o#o#####..",
    ".####oooooooooooooooooooooooo#####################################oooooooooooooooooooooooo###..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####ooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".###o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    ".####o#ooooo#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o####..",
    ".####o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#o#o###..",
    ".###o#o#####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#############o#o#o#o#o#o#o#o#o###..",
    ".###o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    ".####o#ooooo#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o###..",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o####..",
    ".####o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#o#o###..",
    ".###o#o#####o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#############o#o#o#o#o#o#o#o#o###..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..##########################################################################################...",
    "...########################################################################################....",
    "....######################################################################################.....",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".........####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###..........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".........############################################################################..........",
    ".........############################################################################..........",
    "..........##########################################################################...........",
    "...........########################################################################............"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 25, 1, 1);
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
    const t=frame%48,down=pulse(t,8,14,17,25),tap=t>=14&&t<=16?2:0;
    paint(sheet,0,tap);
    if(t>=14&&t<45)paint(seal,0,tap);
    paint(stamp,R(9*(1-down)),R(39*down)+tap);
    if(tap)for(const d of [-1,1]){
      stroke(59+d*51,73,59+d*43,80,2);
      stroke(59+d*55,84,59+d*46,85,1);
    }
    return canvas;
  };
})();
return approvalstamp_mono;
},
function(){
const expbook_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 169;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const book = { x: -8, y: 43, rows: [
    ".....................##...........................................................................................##.....................",
    "....................####.........................................................................................####....................",
    "...................########...................................................................................########...................",
    "..................############.............................................................................############..................",
    "..................###oo###############.............................................................###############oo###..................",
    ".................####ooooo##################.................................................##################ooooo####.................",
    ".................####ooooooo#######################...................................#######################ooooooo####.................",
    ".................####oooooooooo########################...........................########################oooooooooo####.................",
    "................#####oooooooooooooooo####################.......................####################oooooooooooooooo#####................",
    "................#####ooooooooooooooooooooooooooo###########...................###########ooooooooooooooooooooooooooo#####................",
    "................####ooooo#ooooooooooooooooooooooooooo########...............########ooooooooooooooooooooooooooo#ooooo####................",
    "..............######oooooo#ooooooooooooooooooooooooooooo######.............######ooooooooooooooooooooooooooooo#oooooo#####...............",
    ".............#######ooooooo#oooooooooooooooooooooooooooooo#####...........#####oooooooooooooooooooooooooooooo#ooooooo######..............",
    "............########oooooooo###o##oooooooooooooooooooooooooo####.........####ooooooooooooooooooooooooooo###o#oooooooo#######.............",
    "...........#########ooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooo#####.....#####ooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooo########............",
    "...........#########oooooooooooooooooooooooooooooo#o#o#ooooo#o#####...#####o#ooooo#o#o#oooooooooooooooooooooooooooooo########............",
    "...........###o####oooooooooooooooooooooooooooooooooooo#oooooooo####.####oooooooo#oooooooooooooooooooooooooooooooooooo#######............",
    "..........#########oooooooooooooooooooooooooooooooooooooo##o#o#o#########o#o#o#ooooooooooooooooooooooooooooooooooooooo########...........",
    "..........####o####oooooooooooooooooooooooooooooooooooooooo#oooooo#####oooooo#oooooooooooooooooooooooooooooooooooooooo########...........",
    "..........#########ooooooooooooooooooooooooooooooooooooooooo#o#o#o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooo########...........",
    "..........####o####oooooooooooooooooooooooooooooooooooooooooo#ooooo##oooooo#oooooooooooooooooooooooooooooooooooooooooo####o###...........",
    "..........#########ooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o###o#ooooooooooooooooooooooooooooooooooooooooo#########..........",
    ".........#####o###ooooooo#oooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo###o####..........",
    ".........#########oooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#oooooooooooooooooooooooooooooooooooooooooo########..........",
    ".........###o#o###oooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooo#ooooooo###o####..........",
    ".........#########oooooo#ooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooo#oooooo########..........",
    "........####o#o###oooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo###o#####.........",
    "........##########oooooo#ooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooo#oooooo#########.........",
    "........####o#####oooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oooooooooooooooooooooooooooooooooooooooooooooo#####o###.........",
    "........#########ooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooo#ooooooo########.........",
    "........####o####ooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oooooooooooooooooooooooooooooooooooooooo#oooooo####o####........",
    "........#########ooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#########........",
    ".......#####o####oooooo#oooooooooooooooooooooooooooooooooooooooo#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooo####o####........",
    ".......##########ooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#########........",
    ".......###o#o####ooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oooooooooooooooooooooooooooooooooooooooo#oooooo####o####........",
    ".......#########oooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooo#oooooo#########.......",
    "......####o#o###oooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oooooooooooooooooooooooooooooooooooooooooooooooo###o#####.......",
    "......##########oooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooo#oooooo#########.......",
    "......####o#o###oooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oooooooooooooooooooooooooooooooooooooooooooooooo###o#o###.......",
    "......##########oooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooo#oooooo##########......",
    "......####o#####oooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#oooooooooooooooooooooooooooooooooooooooooo#ooooo#####o####......",
    ".....##########ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#########......",
    ".....#####o####oooooo#oooooooooooooooooooooooooooooooooooooooooo#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo####o####......",
    ".....##########ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo##########.....",
    ".....###o#o####ooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo####o#####.....",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....",
    ".....###o#o####ooooooooooooooooooooooooooooooooooooooooooooooooo#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo####o#o###.....",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....",
    "....####o#o######ooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o####....",
    "....###############################################o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###############################################....",
    "....####o#o###########################################oooooooooooo###oooooooooooooo########################################o##o#o####....",
    "...##########o#o#################o#o#o#o#o#o#o###########o#o#o#o#o###o#o#o#o#o#o###########o#o#o#########################o#o#########....",
    "...#####o####ooooooooooo###################################ooooooo###ooooooooo###################################ooooooooooo####o#####...",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o############...",
    "...###o#o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######ooo###ooooo#####oo#ooo#ooo#ooo#####o#o#o#o#o###ooo#ooo#o####oo###o#####...",
    "...##########o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#########o#o##########...",
    "..####o#o###oooooooooooo#################################ooooo#######oo####ooooo##################o#o#o#o#o######oooooooooooo###o#o###...",
    "..#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#########o#o#####o#o#o#o#o#o#o###o#ooo#o#o#o###o#o#o#o#o#o#############..",
    "..####o#o###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#######o#####ooo#ooo#ooo#ooo#####o#o#o#o#o####oo#ooo#o####oo###o#o####..",
    "..###########o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o###o#o#o#o#o#o#o#o#o#o###o#ooo#o#o#o###o#########o#o###########..",
    "..####o#o##ooooooooooooo#################################ooooooooo##oooooooooooo##################o#ooo#o#o######oooooooooooo###o#o####..",
    ".####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o####################.",
    ".#####o#o#o###########################################ooo#oo####o###o#ooo#####ooo#o###############o#ooo#o#o#o#################o#o#o#####.",
    ".##########################################################o#o###o###o#o###o#o###################o#o#o#o#o#o############################.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########ooooo##oooooooo##########o#o#o#o#####o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o###.",
    ".########ooooooooooooooooooooo#################################o#o###o#o#o#######################o#o#o#o#o#o###ooooooooooooooooo########.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#########o#oo######o#o#o#ooooooooooo###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####",
    "###################################################ooo###############o#############ooo###########o#o#ooo#o#o#############################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###########o#o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o####",
    ".#######################################################ooo####################ooo###############o#o#ooo#o#o############################.",
    "..##################################o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###o#o#o#ooooo#o###############o#o#o#o#o#o##########################..",
    "...##########################################################ooo###########ooo###################o#o#o#o#o#o#o########################...",
    "............##########################################o#o#o#o#ooooooooooooooo#o#o#################o#o#o#o#o#o############................",
    "............................#####################################################################o#o#o#o#o#o#o###........................",
    "............................................############o#o#o#o#o#o#o#o#o#o#o#o#####..........####o#o#o#o#o#o####........................",
    ".....................................................##############################...........###o#o#o###o#o#o####.......................",
    "......................................................######o#o#o#o#o#o#o#o#o#####............####o#o#####o#o#####.......................",
    ".......................................................##########################.............###o#o#######o#o####.......................",
    ".........................................................#########o#o#o#########..............####o####.####o#####.......................",
    "..........................................................####################................########...####o####.......................",
    "............................................................################...................######.....########.......................",
    "...............................................................###########......................####........#####........................",
    ".................................................................................................##..........###.........................",
    "..............................................................................................................#.........................."
  ] };

  const empty = { x: -21, y: -22, rows: [
    ".....................#.....................",
    "....................###....................",
    "...................#####...................",
    "...................#####...................",
    "..................#######..................",
    "..................#######..................",
    ".................#########.................",
    "................#####o#####................",
    "................######o####................",
    "...............####o#o#o####...............",
    "...............#############...............",
    "..............#####o#o#o#####..............",
    "...........#######o###o#########...........",
    "......###########o#o#o#o#o###########......",
    "..##################o#o##################..",
    ".##############o#o#o#o#o#o#o##############.",
    "##########o###o###o#o#o###o###o############",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..############o#o#o#o#o#o#o#o############..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....######o#o#o#o#o#o#o#o#o#o#o###o####....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "......########o#o#o#o#o#o#o#o########......",
    ".......####o#o#o#o#o#o#o#o#o#o#o####.......",
    "........######o#o#o#o#o#o#o###o####........",
    "........#####o#o#o#o#o#o#o#o#o#####........",
    ".........#######o#o#o#o#o#o#######.........",
    ".........####o#o#o#o#o#o#o#o#o####.........",
    ".........#####o#o#o#o#o#o#o#######.........",
    ".........####o#o#o#o#o#o#o#o#o####.........",
    ".........#######o#########o#######.........",
    ".........####o#o#o#o#o#o#o#o#o####.........",
    "........######o###o#######o###o####........",
    "........#####o#o###########o#o#####........",
    "........###########################........",
    "........###########################........",
    "........###########.....###########........",
    "........#########.........#########........",
    "........#######.............#######........",
    "........#####.................#####........",
    ".........#.......................#........."
  ] };

  const gold = { x: -21, y: -22, rows: [
    ".....................#.....................",
    "....................###....................",
    "...................#####...................",
    "...................#####...................",
    "..................#######..................",
    "..................#######..................",
    ".................####o####.................",
    "................####ooo####................",
    "................####o#o####................",
    "...............####ooooo####...............",
    "...............####oo#o#####...............",
    "..............####oooo#oo####..............",
    "...........#######ooo#o#o#######...........",
    "......###########ooooooo#o###########......",
    "..###############oooo#o#o################..",
    ".##############ooooooo#ooooo##############.",
    "#########oo#o#o#ooooo#o#o#oooooooo#########",
    ".#####oo#ooo#ooo#ooooooo#oooooooooooo#####.",
    "..#####oo#o#o#o#o#ooo#o#ooooooooooo######..",
    "...####ooooooo#ooo#ooo#ooooooooooo#o####...",
    "....####ooooooo#o#o#o#ooooooo#o#o#o####....",
    ".....####ooooooooooo#ooooooo#ooo#o####.....",
    "......####ooooooooooo#o#o#o#o#o#o####......",
    ".......####ooooooooooooooo#ooo#o####.......",
    "........####ooooo#o#ooooooooo#o####........",
    "........#####ooo#ooooooooooooo#####........",
    ".........#####o#o#ooooo#oooooo####.........",
    ".........####o#ooooooo#ooooooo####.........",
    ".........#####o#ooooooo#o#oooo####.........",
    ".........###oooooooooooo#oooooo###.........",
    ".........###o#o#ooooooo#o#ooooo###.........",
    ".........###oo#ooooooo#ooo#oooo###.........",
    "........####o#ooooo#####o#o#ooo####........",
    "........#####oooo#########oo#oo####........",
    "........####ooo#############o#o####........",
    "........####o#################o####........",
    "........###########.....###########........",
    "........#########.........#########........",
    "........#######.............#######........",
    "........#####.................#####........",
    ".........#.......................#........."
  ] };

  const mote = { x: -6, y: -6, rows: [
    "......#......",
    ".....#o#.....",
    ".....#o#.....",
    ".....#o#.....",
    "....#ooo#....",
    ".###ooooo###.",
    "#ooooooooooo#",
    ".###ooooo###.",
    "....#ooo#....",
    ".....#o#.....",
    ".....#o#.....",
    ".....#o#.....",
    "......#......"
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
    const t=frame%66,k=(t+46)%66;
    paint(book);
    for(let i=0;i<3;i++){
      const age=k-14*i,x=19+41*i,y=(i===1?14:24)-R(7*pulse(age,10,13,14,18));
      paint(age<10||k>61?empty:gold,x,y);
      if(age>0&&age<11)for(const d of [-1,1]){
        const u=60+d*R(3.5*(10-age)),v=76-2*age;
        paint(mote,u,v);
        if(age>6)glint(u,v,5);
      }
      if(age>=11&&age<=16)glint(x-5,y-6,7);
    }
    return canvas;
  };
})();
return expbook_mono;
},
function(){
const zipfile_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const page = { x: 4, y: -3, rows: [
    "........############################################################################.............................",
    ".......##############################################################################............................",
    "......################################################################################...........................",
    ".....######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########..........................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.........................",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####..........................",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#####.........................",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#####........................",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####.......................",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#####......................",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#####.....................",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#####....................",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#####...................",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#####..................",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#o#####.................",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#o#####................",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#o#o#####...............",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#o#o#####..............",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#o#o#o#####.............",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#o#o#o#####............",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#o#o#o#o#####...........",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#o#o#o#o#####..........",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#o#o#o#o#o#####.........",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o#####.#......",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooo#o#o#o#o#o#o#o#######.....",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooooooooooooooooooo######.....",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#ooooooooooooooooooooo######....",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooooooooooooooooooo#o######...",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o######.",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o######",
    "###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo################################",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###############################",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#############################",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o##oooooo#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".....########################################################################################################....",
    "......######################################################################################################.....",
    ".......####################################################################################################......",
    "........##################################################################################################......."
  ] };

  const pull = { x: 36, y: -3, rows: [
    "...################################....",
    "..##################################...",
    ".####################################..",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "###o#o#ooooooooooooooooooooooooo#o####.",
    "####ooooooooooooooooooooooooooooooo###.",
    "###o#ooooooooooooooooooooooooooooo#####",
    "####o#oooooooooo######ooooooooooo#o####",
    "###o#o#oooooooo########ooooooooo#o#####",
    "####ooo#ooo#oo###oo#o###ooo#ooo#ooo####",
    "###o#o#o#o#o####oooo#o###o#o#o#o#o#####",
    "####o#o#o#o#o###ooo#o#####o#o#o#o#o####",
    "###o#o#o#o#o####oooo#o#####o#o#o#o#####",
    "####ooo#ooo#####ooo#oo####o#ooo#ooo###.",
    "#####o#o#o#o####oooo#o#####o#o#o#o####.",
    "####o#o#o#o#####ooo#o#######o#o#o#o###.",
    ".####o#o########oooo#o#######o#o#o####.",
    ".####oo#o###oo##ooo#oo##ooo##oo#oo####.",
    ".####o#o###ooo##oooo#o###o#o###o#o###..",
    "..####o###oooo##ooo#o###o#oo##o#o####..",
    "..#####o###ooo##oooo#o###o#o###o#####..",
    "...###o###o#oo##ooo#oo##ooo###o#####...",
    "...####o###ooo###o#o#####o#o###o###....",
    "....######ooooo########oo#oo##o####....",
    ".....######ooooo#######o#o#o######.....",
    "......####o#ooooooo#ooo#ooo######......",
    ".......####ooooo#o#o#o#o#o#o####.......",
    ".......###ooooooo#ooo#ooo#oo###........",
    ".......####ooooo#o#o#o#o#o#o###........",
    ".......###o#ooooooo#ooo#ooo####........",
    ".......####oo############o#o###........",
    ".......###oo##############oo###........",
    ".......####o###############o###........",
    ".......###o####oooooooo###o####........",
    ".......####o###oooooooo####o###........",
    ".......###oo###oooooooo###oo###........",
    ".......####o###oooooooo####o###........",
    ".......###o###############o####........",
    ".......####o###############o###........",
    ".......###ooo#############oo###........",
    ".......####ooooo#o#o#o#o#o#o###........",
    ".......###o#ooooooo#ooo#ooo####........",
    "........###o#o#o#o#o#o#o#o####.........",
    "........######################.........",
    ".........####################..........",
    "...........################............"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 19, 1, 1);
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

  const { round:R, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,close=pulse(t,5,26,38,53),y=67-R(63*close);
    paint(page);
    for(let v=4;v<=105;v++){
      const gap=R(10*min(1,max(0,(y+5-v)/26)));
      for(const d of [-1,1]){
        const x=55+d*(10+gap),tooth=(v%12<6)===(d<0);
        for(let i=-4;i<=4;i++)dot(x+d*i,v,i===2&&v%3?'o':'#');
        if(tooth)for(let i=0;i<=16;i++)
          dot(x-d*i,v,v%6===1||v%6===2||i===13&&v%6===3?'o':'#');
      }
    }
    paint(pull,0,y);
    if(t>26&&t<36)glint(48,13,8);
    return canvas;
  };
})();
return zipfile_mono;
}
]);
