window.pixelBatch("731-mono",[
function(){
const doughspinner_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chef = { x: -8, y: 7, rows: [
    "........................................##.......................................",
    "......................................#####......................................",
    "..............................#################..................................",
    "..........................#########################..............................",
    ".......................###############################...........................",
    ".....................####################o##############.........................",
    "...................####################oo#ooo#######################.............",
    ".................######################o#o#o#o#o######################...........",
    "................####################ooo#ooo#ooo#ooo####################..........",
    "...............####################o#o#o#o#o#o#o#o#o####################.........",
    ".............##############oo#ooo#ooo#oo##ooo#ooo#ooo####################........",
    "............#############o#o#o#o#o#o#o#######o#o#o#o#####################........",
    "...........###########o#ooo#ooo#ooo#oo###########oo######################........",
    "..........#########o#o#o#o#o#o#o#o#o#####################################........",
    ".........#######o#ooo#ooo#ooo#ooo#oo######ooo#ooo#ooo#ooo################........",
    "........#######o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#############........",
    "........####ooo#ooo#ooo#o##########oooooooooooooooooooooooooo###########.........",
    ".......####o#o#o#o#o#o###########o#o#o#o#o###############o#o############.........",
    ".......###ooo#ooo#o###########ooo#ooo#o#################################.........",
    "..#########o#o#o#############o#o#o#o###################################..........",
    ".###########oo###########oooooooo#######################################.........",
    ".######################o#o#o#o###########o##############################.........",
    "..####################ooo#oo############o###############################.........",
    "..#################o#o#o#o#############o#################################........",
    "...###########oooooooooo############ooo###################################.......",
    "...##########o#o#o#o###############o###################################o###......",
    "...########oo#ooo#################o#####################################o###.....",
    "...##########o###################o########ooo###########################o####....",
    "...###########################o########ooooo################ooo#########oo####...",
    "...##########################o######ooooooo#######oooo######ooooo########oo###...",
    "...########################oo####ooooooooo######ooooooo####oooooooo######oo####..",
    "...######################o###ooooooooooooo####oooooooooo###ooooooooooo####o####..",
    "..######################oo###oooooooooooo###ooooooooooooo##ooooooooooooo##oo###..",
    "...##########################ooooooooooo##ooo#oooooooooooooooooooooo#ooooooo####.",
    "..###########################oooooooooooooo#####oooooooooooooooooo#####ooooo####.",
    ".############################ooooooooooooo#######ooooooooooooooooo#####oooooo###.",
    "..###########################ooooooooooooo#######oooooooooooooooo#######ooooo###.",
    "...###################o######oooooooooooo#########ooooooooooooooo###ooo#ooooo###.",
    "...################ooooooo###oooooooooooo####ooo##ooooooooooooooo###ooo#ooooo####",
    "...################ooo#ooo###oooooooooooo####ooo##ooooooooooooooo###ooo#ooooo####",
    "....##############ooo##oooo###ooooooooooo####ooo##oooooooooooooo#########oooo####",
    "....#############ooo#o###ooo##oooooooooo###########oooooooooooooo#######ooooo####",
    ".....############oo#ooo##ooo##ooooooooooo#########ooooooooooooooo#######ooooo###.",
    ".....############o#ooo#oo##o##ooooooooooo#########ooooooooooooooo#######ooooo###.",
    ".....###########oooooooo##ooo##oooooooooo#########ooooooooooooooo#######ooooo###.",
    "......###########ooo#ooo#ooo##ooooooooooo#########ooooooooooooooooooo##ooooo####.",
    ".......##########oooooo#oooo##oooooooooooo#######ooooooooooooooooo#####ooooo####.",
    ".......##########o#ooo#ooo#o##oooooooooooo#ooo###ooooooo#ooooooooooo#ooooooo###..",
    "........##########ooooooooo###oooo#oo#oo#oo#####oooooo#####ooooooooooo#oo#oo###..",
    ".........#########oo#ooo#oo##oooo##o##o##oooo#ooooooo#######ooooooooo##o##o####..",
    ".........##########ooooooo##ooooo#oo#oo#oooooooooooo#########oooooooo#oo#oo###...",
    "..........##################oooo#oo#oo#ooooooooooooo#########ooooooo#oo#oo####...",
    "...........#################oooooooooooooooooooooooo#########ooooooooooooo###....",
    "............#################oooooooooooooooooooooo###########ooooooooooo####....",
    ".............#################oooooooooooooooooooooo##ooooo##ooooooooooo####.....",
    "...........####o###############ooooooooooooooooooooo#o#ooo#o#oooooooooo####......",
    "..........####o#o###############oooooooooooooooooooo##ooooo##ooooooooo####.......",
    ".........######o#################oooooooooooooooooooo#######ooooooooo####........",
    "........####o#o#o#o#o##############ooooooooooooooooooo#####ooooooooo####.........",
    ".......####o#o#o#o#o#oo#############oooooooooooooooooooo#oooooooo######..........",
    "......####o#o#o#o#o#o#oooo############oooooooooooooooooooooooooo######...........",
    ".....######o###o###o###o##ooo###########oooooooooooooooooooooo#######............",
    ".....###o#o#o#o#o#o#o#o#o#o#ooooo#o#o######oooooooooooooooo########..............",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#########ooooooo#############..............",
    "...###o#o#o#o#o#######o#o#o#o#o#o#ooooo#o###################o#o####..............",
    "..#####o###################o###o###o##ooo##o###############o###o###..............",
    ".###o#o##########ooo########o#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o#o#####.............",
    "#############o#ooo#ooo#########o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o####.............",
    ".#########oooooooooooooooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "..#####o#o#o#o#o#o#o#o#o#o#o###########o###o###o###o###o###o###o######...........",
    "...###oooooooooooo#oooooooooooooo#########o#o#o#o#########o#o#o#o#####...........",
    "..###o#ooo#ooo#########ooo#ooo#ooo#o#########################o#o#o#####..........",
    "...###oooooo######o######oooooooooo##ooo#############ooo########o######..........",
    "...####o#o####ooooooooo####o#o#o#o###oooooo#####ooooooooooo############..........",
    "...###oooo###ooooooooooo###oooooooo##ooooooooooooooooooooooooo##########.........",
    "...####oo###oooooooo##ooo###oo#ooo###oooooooooooooooooooooooooooo##oo###.........",
    "...###ooo##oooooooooo##ooo##ooooooo##oooooooooooooooooooooooooooooooo####........",
    "...####o##ooooooooooooo##oo##o#o#o###oooooooooooooooooooooooooooooooo####........",
    "....###o##oooooooooooooo##o##ooooo##ooooooooooooooooo#############oooo####.......",
    "....######ooooooooooooooooo##o#oo###oooo##############ooooooooooo#oooo####.......",
    ".....####oooooooooooooooooo##oooo##ooooo##oooooooooooooooooooooooo#oooo###.......",
    ".....####o#ooooooooooooooooo###o###oooooo#oooooooooooooooooooooooo#oooo####......",
    "......##o#o#ooooooooooooooo##oo###ooooooo##ooooooooooooooooooooooo##oooo###......",
    ".......##o#oooooooooooooooo##o###o#ooooooo#oooooooooooooooooooooooo#oooo####.....",
    ".......###o#ooooooooooooooo#####oooooooooo##ooooooooooooooooooooooo#oooo####.....",
    ".......###oo#oooooooooooooo####o#o#o#oooooo#oooooooooooooooooooooooo#oooo###.....",
    "........####o#oooooooooooo####ooo#ooooooooo##ooooooooooo#############oooo####....",
    "........#####o#o#o#oooooo####o#o#o#o#ooooooo#############ooooooooooooooooo###....",
    ".........####oo#ooo#oooo###ooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..........####oo#o#o#oo###ooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..........########o#o####oooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..........#####################################################################..",
    "...........###################################################################...",
    "...........##################################################################....",
    "..........#########ooooooooooo#######################ooooooooooo############.....",
    "..........#######o#o#o#o#o#o#o#o#########...#######o#o#o#o#o#o#o#o#########......",
    ".........#####oooooooo###oooooooo#########.#####oooooooo###oooooooo#########.....",
    ".........####o#o#o###########o#o##########.####o#o#o###########o#o##########.....",
    ".........#####oo##########################.#####oo##########################.....",
    ".........#################################.#################################.....",
    ".........#################################.#################################.....",
    ".........#################################.#################################.....",
    "..........###############################...###############################......",
    "..........###############################...###############################......",
    "...........#oooooooooooooooooooooooooo##.....#oooooooooooooooooooooooooo##.......",
    "............###########################.......###########################........",
    ".............#########################.........#########################.........",
    "...............#####################.............#####################..........."
  ] };

  const arm = { x: 40, y: 31, rows: [
    "........................................#................",
    ".....................................#######.............",
    "....................................#########............",
    "...................................#####o#####...........",
    "...................................###ooooo###...........",
    "...................................###ooooo###...........",
    "..................................###ooooooo###..........",
    "..................................###ooooooo###..........",
    "..................................###ooooooo###..........",
    "..................................###ooooooo###..........",
    "..................................###ooooooo###..........",
    "..................................###ooooooo###..........",
    "..................................###ooooooo####.........",
    "..................................###ooooooo######.......",
    "..................................###ooooooo#######......",
    "................................#####ooooooo##oo#####....",
    "...............................#####ooooooo##o#oo#####...",
    "...............................#####ooooooo##oo###o###...",
    "..............................###o##ooooooo##o#ooo#o###..",
    ".............................####o##ooooooo####ooo######.",
    ".............................###oo##ooooooo###oooo#ooo##.",
    ".............................###oo##ooooooo###oo##oo#oo##",
    ".............................###oo##ooooooo###ooo#ooooo##",
    "............................###ooo##ooooooo####oo##ooo###",
    ".............................###oo##ooooooo###ooo#ooooo##",
    ".............................###ooo##ooooo####oo##oo#oo##",
    "............................####ooo##ooooo#####oo#ooooo##",
    "..........................#######o#####o####ooo####ooo##.",
    ".........................#####o##oo########oooooooo####..",
    ".......................######o#o##oo#oo#ooooooooooo###...",
    ".....................######ooooo####o#oooo#####oo#####...",
    "....................#####o#ooo#ooo###o#####ooooo#####....",
    "..................#####oooooooooooo#######o#########.....",
    "...............########o#o#o#o#o#o#o################.....",
    "..........##########oooooooooooooooooooooo#oo#ooo###.....",
    "........#############o#ooo#ooo#ooo#ooo#ooo###o#o###......",
    ".......########o#######oooooooooooooooooooo#o#oo###......",
    ".....######ooooo###o#####o#o#o#o#o#o#o#o###o#o####.......",
    "....#####ooooooo###ooo####ooooooooooooooo#o#ooo###.......",
    "...####oooooooooo###oooo###ooo#ooo#ooo###o#ooo###........",
    "...###ooooooooooo###ooooo##oooooooooo#o#ooooo####........",
    "..###oooooooooooo####ooooo###o#o#o#o###o#o#o####.........",
    "..###ooooooooooooo###ooooo##ooooooo#o#ooooo####..........",
    ".###oooooooooooooo###oooooo##o#ooo###o#ooo####...........",
    ".###ooooooooooooooo###ooooo##oooo#o#oooo#####............",
    ".###ooooooooooooooo###ooooo##o#o###o#o######.............",
    ".###ooooooooooooooo####oooo##oo#o#ooo#####...............",
    "###ooooooooooooooooo###ooooo#####o######.................",
    ".###oooooooooooooooo###oooo##oooo######..................",
    ".###ooooooooooooooooo###ooo##o#o#####....................",
    ".###ooooooooooooooooo###ooo##o#####......................",
    ".###ooooooooooooooooo####oo#######.......................",
    "..###ooooooooooooooooo###o######.........................",
    "..###ooooooooooooooooo###o####...........................",
    "...###ooooooooooooooooo######............................",
    "...####oooooooooooooooo#####.............................",
    "....#####ooooooooooooo#####..............................",
    ".....######ooooooooo######...............................",
    ".......########o########.................................",
    "........###############..................................",
    "..........###########....................................",
    "...............#........................................."
  ] };

  const dough = { x: 45, y: 8, rows: [
    "...................................#...................................",
    ".......................#########################.......................",
    "..................###################################..................",
    "..............#####################o#####################..............",
    "............##########ooooooooooooooooooooooooooo##########............",
    ".........########ooooooooooo#ooo#ooo#ooo#ooo#ooooooooo########.........",
    "........######ooooooooooo#o#ooooooooooooooooo#o#o#ooooooo######........",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".....#####ooooooooo#o#ooooooooooooooooooooooooooooooo#o#ooooo#####.....",
    "....####oooooooo#oooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...###ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooo###...",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    ".###oooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    ".####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.",
    ".#######oooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#######.",
    "..########ooo#o#o#ooo#ooooooooooooooooooooooooooo#o#o#ooo#ooo########..",
    "..#####o####oooooo#ooo#ooooooooooooooooooooooo#ooo#oooooooo####o#####..",
    "...#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####...",
    "....#####o#o######ooooooooooooooooooooooooooooooooooo######o#o#####....",
    ".....#####o#o##########oo#ooo#ooo#ooo#ooo#ooo#oo##########o#o#####.....",
    "......#####o#o#o#o#################o#################o#o#o#o#####......",
    ".......#######o#o#o#o#o#########################o#o#o#o#o#######.......",
    ".........########o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o########.........",
    "...........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...........",
    ".............############o#o#o#o#o#o#o#o#o#o#o############.............",
    "................#######################################................",
    "...................#################################...................",
    "........................#######################........................",
    "...................................#..................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 34, 1, 1);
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

  const { round:R, sin, cos, PI, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,a=t*PI/26;
    const bend=pulse(t,6,12,14,17)+pulse(t,33,36,37,44);
    const toss=max(0,min(1,(t-15)/19));
    const rise=R(100*toss*(1-toss)),hand=R(6*bend),y=hand-rise;
    paint(chef);
    paint(arm,0,hand);
    rotate(dough,80,25,.15*sin(4*a),0,y);
    const spot=80+R(19*cos(4*a));
    stroke(spot,22+y+R(4*sin(4*a)),spot+4,22+y+R(4*sin(4*a)),1);
    if(rise>12){
      stroke(48,y+27,46,y+33,1);
      stroke(108,y+15,114,y+19,1);
    }
    return canvas;
  };
})();
return doughspinner_mono;
},
function(){
const accordionworm_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rib = { x: -16, y: -24, rows: [
    "................#................",
    "............#########............",
    "..........#############..........",
    ".........#######o#######.........",
    "........#####o#o#o#o#####........",
    ".......####oo#ooo#ooo#####.......",
    "......#####o#o#o###o#o#####......",
    ".....####ooooooo####ooo#####.....",
    ".....####o#o#o#####o#o#o####.....",
    "....###oo#ooo#o###ooo#o#o####....",
    "....###o#ooo#o###ooo#o###o###....",
    "...###ooooooo###ooooooo#o#o###...",
    "...####o#o#o####oooo#o#o######...",
    "..####ooo#oo###oooooo#o#o#o####..",
    "..###o#o#o#o###ooo#o#o###o#####..",
    "..###oooooo###ooooooooo#o#o####..",
    ".####o#o#o#####ooo#o#o#o###o####.",
    ".###o#ooo#o###ooooooo#o#o#o#o###.",
    ".####ooo#o#####ooo#o#o###o######.",
    ".###oooooo###oooooooooo#o#o#o###.",
    ".####ooo#o###o#ooo#o#o#o###o####.",
    ".###o#ooo#####ooooooo#o#o#o#o###.",
    ".####o#o#o###o#ooo#o#o###o######.",
    ".###oooooo###oooooooooo#o#o#o###.",
    "###o#o#o#o###o#ooo#o#o#o###o#####",
    ".###o#ooo#####ooooooo#o#o#o#o###.",
    ".####o#o#o###o#ooo#o#o###o######.",
    ".###oooooo####ooooooooo#o#o#o###.",
    ".####o#o#o#####ooooo#o#o###o####.",
    ".###o#ooo#o###ooooooo#o#o#o#o###.",
    ".####o#o#o#####ooooo#o###o######.",
    ".###ooooooo####oooooooo#o#o#o###.",
    ".####o#o#o#o###o#ooo#o#o###o####.",
    "..####ooo#oo###oo#ooo#o#o#o####..",
    "..###o#o#o#o#####ooooo###o#####..",
    "..###oooooooo###ooooooo#o#o####..",
    "...####o#o#o#####o#ooooo######...",
    "...###ooo#ooo#####ooooo#o#o###...",
    "....#####o###o#######o###o###....",
    "....####o#o#o#o#####o#o#o####....",
    ".....######o###o###o###o####.....",
    ".....#####o#o#o#o#o#o#o#####.....",
    "......#######o###o###o#####......",
    ".......#####o#o#o#o#o#####.......",
    "........#######o###o#####........",
    ".........#######o#######.........",
    "..........#############..........",
    "............#########............",
    "................#................"
  ] };

  const boot = { x: -12, y: -9, rows: [
    "............#............",
    ".......###########.......",
    ".....###############.....",
    "....#####oooo########....",
    "...#####ooooooooo#####...",
    "..####oooooooooooo#####..",
    ".####oooo#ooooooo#oo####.",
    ".###oooo#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#o###.",
    "###o#o#o#o#o#o#o#o#o#o###",
    ".###o#ooo#ooo#ooo#ooo###.",
    ".####o#o#o#o#o#o#o#o####.",
    ".####oo#ooo#ooo#ooo#####.",
    "..#####o#o#o#o#o#o#####..",
    "...#####o#ooo#ooo#####...",
    "....#################....",
    ".....###############.....",
    ".......###########.......",
    "............#............"
  ] };

  const grub = { x: 51, y: 20, rows: [
    "..............................#..............................",
    ".......................###############.......................",
    "....................#####################....................",
    "..................############o############..................",
    "................########o#o#ooooo#o#o########................",
    "..............######ooooooooooooooooooooo######..............",
    ".............#####o#ooooooooooooooo#ooo#ooo#####.............",
    "............#####oooooooooooooooooooooooooooo####............",
    "..........######o#ooooooooooooooo#o#o#o#o#o#o######..........",
    ".........######oooooooooooooooooooooooooooooooo#####.........",
    "........######o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o####........",
    "........###o#ooooooooooooooooooooooooooooooooooooo###........",
    ".......#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "......#####oooooooooooooooooooooooooooooooooooooooo####......",
    ".....#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.....",
    ".....####o#oooooooooooooooooooooooooooooooooooooooooo###.....",
    "....####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....###o#ooooooooooooooooooooooooooooooooooooooooooooo###....",
    "...###o###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...",
    "...####o#oooooooooooooooooo#ooooooooooooooooooooo#ooooo###...",
    "..######ooooooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o####..",
    "..###o#ooooooooooooooooo#######ooooooooooooooo#######ooo###..",
    "..####o#ooooooo#ooo#ooo#########ooo#ooo#ooo#o#########o####..",
    ".####o#oooooooooooooooo#########ooooooooooooo####ooo##oo####.",
    ".###o##oooooo#o#o#o#o#o####ooo##o#o#o#o#o#o#o####ooo##o#o###.",
    ".####o#oooooooooooooooo####ooo##ooooooooooooo####ooo##ooo###.",
    ".#####o#ooo#ooo#ooo#ooo####ooo##ooo#ooo#ooo#################.",
    ".####o#o#ooooooooooooo###########oooooooooooo#########oo####.",
    ".###o###o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#########o#o###.",
    ".####o#o#oooooooooooooo#########ooooooooooooo#########oo####.",
    "######o##oo#ooo#ooo#ooo#########ooo#ooo#ooo#o#########o######",
    ".####o#o#oooooooooooooo#########oooooooooooooo#ooo###ooo####.",
    ".###o###o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#####o#o#o###.",
    ".####o#o#ooooooooooooooo#ooo###oooooooooooooooooo#oooooo####.",
    ".#####o###o#ooo#ooo#ooo#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".####o#o#o#ooo#oo#oo#oooooo#ooooooooooooooooooooo#oo#o#o####.",
    ".###o###o###o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o###.",
    ".####o#o#o#oo##o#o##oo#ooo#ooo#ooo#o#######ooo#o#o##oo#o####.",
    "..####o###o###o#o###o#o#o#o#o#o#o#o#########o#o#o###o#o####..",
    "..###o#o#o#o#ooo#ooo#ooo#ooo#ooo#o###########ooo#ooo#o#o###..",
    "..######o###o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o######..",
    "...####o#o#o#o#ooo#ooo#ooo#ooo#ooo###########o#ooo#o#o####...",
    "...###o###o###o#o#o#o#o#o#o#o#o#o######o######o#o#o###o###...",
    "....###o#o#o#o#o#ooo#ooo#ooo#ooo#o##ooooooo##ooo#o#o#o###....",
    "....####o###o###o#o#o#o#o#o#o#o#o##ooooooooo##o#o###o####....",
    ".....####o#o#o#o#o#ooo#ooo#ooo#ooo##ooooooo##o#o#o#o####.....",
    ".....#####o###o###o###o#o#o#o#o#o#o####o######o###o#####.....",
    "......#####o#o#o#o#o#o#o#ooo#ooo#ooo#######o#o#o#o#####......",
    ".......#####o###o###o###o#o#o#o#o#o#o#o#o###o###o#####.......",
    "........###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###........",
    "........######o###o#ooo###o###o###o###o###o###o######........",
    ".........######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o######.........",
    "..........######o###o###o#ooo###o###o###o###o######..........",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".............#####o###o###o###o###o###o###o#####.............",
    "..............#######o#o#o#o#o#o#o#o#o#o#######..............",
    "................########o###o###o###o########................",
    "..................#########################..................",
    "....................#####################....................",
    ".......................###############.......................",
    "..............................#.............................."
  ] };

  const tip = { x: -15, y: -16, rows: [
    "...............#...............",
    "..............###..............",
    ".............#####.............",
    ".............#####.............",
    "............#######............",
    "...........####o####...........",
    "...........#########...........",
    "..........####ooo####..........",
    ".........#####o#o#####.........",
    ".....########ooooo########.....",
    ".#############o#o#############.",
    "############ooooooo############",
    "######o#o#o#o#ooo#o#o#o#o######",
    ".####ooooooooooooooooooooo####.",
    "..####o#o#o#ooooooo#o#o#o####..",
    "...####ooooooooooooooooo####...",
    "....####o#o#ooooooo#o#o####....",
    "....#####ooooooooooooo#####....",
    ".....#####o#o#ooo#o#o#####.....",
    "......####ooooooooooo####......",
    "......####o#o#ooo#o#o####......",
    "......###ooooooooooooo###......",
    "......####o#o#o#o#o#o####......",
    "......###ooooo###ooooo###......",
    "......####o#########o####......",
    ".....####o###########o####.....",
    ".....#####################.....",
    ".....########.....########.....",
    ".....######.........######.....",
    "......##...............##......"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 49, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,bunch=pulse(t,3,18,22,29),spring=pulse(t,22,29,32,46);
    const front=R(8*spring-8*bunch),back=R(27*bunch+6*spring),up=R(-6*spring+4*bunch);
    paint(boot,8+back,74);
    paint(boot,60+front,74);
    for(let j=0;j<5;j++){
      const s=j/4;
      const x=R(6+(1-s)*back+s*(54+front));
      const y=56-R(sin(PI*s)*(6+bunch*31))+R(up*s);
      rotate(rib,0,0,-.52*bunch*cos(s*PI),x,y);
    }
    for(const d of [-1,1]){
      const x=83+front+d*(17+R(4*sin(t*PI/8))),y=10+up+d*4;
      stroke(83+6*d+front,33+up,x,y,3);
      stroke(83+6*d+front,33+up,x,y,1,'o');
      paint(tip,x,y);
    }
    paint(grub,front,up);
    return canvas;
  };
})();
return accordionworm_mono;
},
function(){
const okapi_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 172;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const animal = { x: -12, y: -5, rows: [
    "..............................................................................................###...............",
    "............................................................................................######..............",
    "..........................................................................................#########.............",
    "....................................####.................................................###########............",
    "...................................#########............................................############............",
    "..................................#############........................................##############...........",
    ".................................################.....................................###############...........",
    "................................###################..................................################...........",
    "................................####################................................#################...........",
    "................................#####################..............................##################...........",
    "................................######################............................###########o#######...........",
    "................................#######################..........................##########o#o#######...........",
    "...............................########oooo#############........................##########oooo#######...........",
    "...............................##########o#o#############......................##########o#o#o#######...........",
    "...............................#########ooooooo###########....................##########oooooo#######...........",
    "...............................##########o#o#o#o###########...................###########o#o#o#######...........",
    "...............................#########oooooooooo##########.........##################ooooooo#######...........",
    "...............................##########o#o#o#o#o#o#########....######################o#o#o#########...........",
    "................................########ooooooooooooo########.#######################oooooooo########...........",
    "................................#########o#o#o#o#o#o#################################o#o#o#o#########...........",
    "................................#########ooooooooooooo##############o#o#o#o#o#o#######ooooooo#######............",
    "................................#########o#o#o#o#o#o#o#################################o#o#o########............",
    "................................#########oooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o###ooooo#######............",
    ".................................##########o#o#o#o#o#o#######o###o###o###o#o#o#o#o###o###o#o#######.............",
    ".................................#########ooooooooooooo#####o#o#o#o#ooooooooooooooo#o#o###ooo######.............",
    ".................................##########o#o#o#o#o#o#############o#o#o#o#o#o#o###########o######..............",
    ".................................##########ooooooooooo####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#########..............",
    "..................................#########o#o#o#o#o#####o###o#o#o#o#o###o###o###o###o###o#######...............",
    "..................................##########ooooooooo###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o########...............",
    "...................................##########o#o#o#o#########o#o################################................",
    "...................................##########oooooo###o#o#o#ooo#o#o#o#o#o#o###########o#o#o####.................",
    "....................................###########o#o###o###o#o#o###o###o###o###############o######................",
    ".....................................##########ooo####o#o#ooo#o#o#o#o#o#o###o#########o#o#o#o###................",
    ".....................................############o#########o###############o#####ooo#############...............",
    "......................................##############o#o#ooooo#o#o#o#o#o###oo#####ooo####o#o#o#####..............",
    ".......................................##############o###o###o###o###oo###oo#####ooo#####o###o#####.............",
    "........................................############o#o#o#o#o#o#o#o#o#o###o#############o#o#o#o####.............",
    "......................................################################o##ooo###############o########............",
    "................................####################o#o#o#o#o#o#o#o#oooo##oo############o#ooo#o#o####...........",
    "..............................#######################o###o###o###o###ooo##oo#############ooooo#########.........",
    "............................########################o#o#o#o#o#o#o#o#oooo##ooo###########ooooooo#o########.......",
    "..........................##########################################ooooo##oo##ooo#####oooooooo###########......",
    ".........................#######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#ooooo###oo########ooo##################.....",
    ".......................##############################o###o###o###o##oooooo#####o#####oo########o############....",
    "......................######o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#oooooooo#######oo#####o#ooo#ooo#o########...",
    ".....................##########o#o#o#o#o###o###o###################oooooooooooo#oooo###o#o#o#o#o#o#o#o#o######..",
    "....................####o#o#ooooooooooooooo#o#o#o###o#o#o#o#o#o#o#ooooooooooooooooo###ooo#ooo#ooo#ooo#ooo######.",
    "...................########o#o#o#o#o#o#o#o#o###o#o###o###o###o###o#ooooooooooooooo###o#o#o#o#o#o#o#o#o###o#####.",
    "...................###o#o#ooooooo#o#o#o#o#o#####o###o#o#o#o#o#o#o#oooooooooooooooo##ooo#ooo#ooo#ooo#o#####o#####",
    "..................#######o#o#o#o###o###o###o###o##################ooooooooooooooo##o#o#o#o#o#o#o#o#o#######o####",
    ".................#####o#ooooo#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#ooooooooooooooo##oo#ooo#ooo#ooo#ooo#####oo####",
    ".................######o#o#o#o#o#o#o#o#o#o#o###o#o###o###o###o###oooooooooooooooo##o#o#o#o#o#o#o#o#o#o###o#o####",
    "................####o#ooooo#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#oo##oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "................#######o###o###o###o###o###o###o#####################o###oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...............#####ooooo#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#ooo##oooooo##oo#ooo#ooo#ooo#ooo#ooo#oo###.",
    "...............######o#o#o#o#o#o#o#o#o#o#o#####o#o###o###o###o###o###o###oooooooo##o#o#o#o#o#o#o#o#o#o#o###o###.",
    "..............####o#ooo#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#oooooooo##ooo#ooo#ooo#ooo#oo########..",
    "..............#####o#o#o###o###o###o###o#######o#############################ooooo###o#o#o#o##################..",
    "..............####ooooooo#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooooo###ooo#oo#################...",
    "..............#######ooooooo#o#o#o#o#o#o#o#####o#o#o#####o###o###o###o###o###o###o#o###o#o#o###########o####....",
    ".............#####o#ooooooooooo#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#o######.....",
    ".............########ooooooooooooooo###o#######o###o###########################################o##########......",
    ".............#####o#o#o#ooooooooooooooo#o#o###o#o#o#o###o#o#o#o###############o#o#o#o#o#o###############........",
    ".............##############ooooooooooo#o#o#####o#o#o#o###o###o########################################..........",
    ".............#####o#o#o#o#o#ooooooooooo#o#o#####o#o#o#o###o#o#####o#o#o#o###########################............",
    "............####################oooooo#o###o###o###o#############################################...............",
    "............####o#o#ooooo#o#o#o#o#ooooo#o#o#####o#o#o#o#######o#o#o#o#o#o#o#o#o##############...................",
    "...........##########oooooo##########o#o#o#o#####o#################################.............................",
    "...........#####o#o#ooooooooooo#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o####.............................",
    "..........###o#######oooooooooooo######o###o#######################################.............................",
    ".........#########o#o#o#ooooooooooooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................",
    "........##################oooooooooo#######o#o#####################################.............................",
    ".......###########o#o#o#o#o#ooooooooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................",
    "......#########################ooooo###############################################.............................",
    "......############o#ooo#o#o#o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    ".....################ooooo##########################################################............................",
    ".....###############ooooooooo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    ".....################ooooooooooo####################################################............................",
    "....################o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............................",
    "....#####################ooooooooo##################################################............................",
    "....################o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o###............................",
    "...##########################ooooo##################################################............................",
    "...##################oo#o#o#o#oooo####o#o#o#o#o#o#o#o#o#######o###o#o#o#o#o#o#o#o###............................",
    "...##############.###oooo####################################o######################............................",
    "..###############.###oooooooo#o#########################o#o#o#o###o#ooooo#o#o#o#o####...........................",
    "..##############..###ooooooooo######################################oooooooo#########...........................",
    "..##############..####oooooooooo##o#o#o#o###############o#o#o#o###o#ooooooooooo#o####...........................",
    "..#############...#######ooooooo#o###o###o#########.#####o###o##########oooooooo#####...........................",
    ".#############....####o#o#oooooo##o#o#o#o####.......####o#o#o#o###o#o#o#o#o#ooo#o####...........................",
    ".############.....##########oooo#############.......#################################...........................",
    ".###########.....####oo#o#o#o#ooo#o#o#o#o####.......####o#o#o#o#####o#o#o#o#o#o#o####...........................",
    "##########.......####ooo#########o###o###o###.......#####o###o#######################...........................",
    "#########........####oooooo#o###o#o#o#o#o####.......####o#o#o#o#####o#o#o#o#o#o#o####...........................",
    ".#######.........####ooooooo#################.......#################################...........................",
    "..####...........#####oooooooo##o#o#o#o#o####.......####o#o#o#o#o###ooooo#o#o#o#o####...........................",
    "...##............#######oooooo###o###o#######.......#####o###o######oooooooo##########..........................",
    ".................#####o#oooooo##o#o#o#o#o####.......####o#o#o#o#o###ooooooooooo#o#####..........................",
    ".................##########ooo###############.......####################oooooooo######..........................",
    ".................###ooo#o#o#oo##o#o#o#o#o###........####o#o#o#o#o###o#o#o#o#ooo#o#####..........................",
    ".................####ooo#########o###o######........#####o###o########################..........................",
    ".................###ooooo#o#####o#o#o#o#o###........####o#o#o#o#o###o#o#o#o#o#o#o#o###..........................",
    ".................####oooooo#################.........#################################..........................",
    ".................###o#oooooo##o#o#o#o#o#o####........###o#o#o#o#o###o#o#o#o#o#o#o#o###..........................",
    ".................######ooooo##################.......##################################.........................",
    "................####o#################o########......#########ooo###o###################........................",
    "................#######################ooo#######....############o#######################.......................",
    "................######ooooo#################o#####...##################ooooo##############......................",
    "................###########ooooo#############o#####..#######################ooooo#########......................",
    "................############################o#o#####.#####################################......................",
    "................##########################################################################......................",
    "................####################################.#####################################......................",
    "................###################################...####################################......................",
    ".................#################################.....##################################.......................",
    "..................######################................##########...###################........................",
    "...................###################................................#################........................."
  ] };

  const branch = { x: 85, y: 14, rows: [
    ".....##########.......................",
    "...###############....................",
    "..###################..........#......",
    ".#####################......#######...",
    "####o#o#o#o#ooo#o######....#########..",
    "####oo###o#o#o#o#o######..#####o#####.",
    ".###o#####o###o##oo######.####o######.",
    ".####o#######ooo#ooo#o#######o#o#o###.",
    ".#####o#oo####o#o#o#o#o#####o#o#o#o###",
    "..####oooooo##oo#ooo#ooo#####o#o#o####",
    "...###o#o#ooo##o##o###o#######o###o###",
    "...####ooooo###o###o#ooo#o###o#o#o####",
    "....########o#ooo##oo#ooo#o##oo#o#o###",
    ".....###oooooooooo#o###o#o#####o#o####",
    ".....#####o#o#o####o###o##o###o###o###",
    "......####oo###ooooooo#ooo#o###o#o####",
    ".......#####o#o#o#o#oo##o###o###o####.",
    "........#####oooo#####ooo######o#o###.",
    ".........#####o#o#o#o#o#ooo##########.",
    "..........######ooooooooooo######o###.",
    "...........#########o#o#o#######o####.",
    ".............##################o#o###.",
    "...............#############o#o######.",
    ".................##########ooo#o#o###.",
    "........................####o#o#o####.",
    "........................###ooo#o#o###.",
    "........................###o##o######.",
    "........................###o#o#o#o###.",
    "........................###oo#o#o####.",
    "........................###o#o#o#o###.",
    ".......................###oo##o######.",
    ".......................####o#o#o####..",
    ".......................###ooo#o#o###..",
    ".......................####o#o#o####..",
    ".......................###o###o#####..",
    ".......................###oo#o#o####..",
    ".......................###o#o#o#o###..",
    ".......................###oo#o#o####..",
    "......................####o###o#####..",
    "......................###ooo#o#o###...",
    "......................###oo#o#o####...",
    ".....................####o#o#o#o###...",
    ".....................###ooo###o###....",
    ".....................###oo#o#o####....",
    "....................####o#o#o#####....",
    "....................###ooo#o#o###.....",
    "...................####o##o######.....",
    "...................####o#o#o####......",
    "...................###ooo#o#o###......",
    "..................###ooo#o#o####......",
    "..................####o###o####.......",
    "..................###ooo#o#o###.......",
    ".................###ooo#o#o####.......",
    ".................####o#o#o####........",
    "................####ooo###o###........",
    "................###ooo#o#o###.........",
    "................####o#o#o####.........",
    "...............####o#o#o#o###.........",
    "...............###oo##o#####..........",
    "...............####o#o#o####..........",
    "..............####o#o#o#####..........",
    "..............###o#o#o#o###...........",
    "...............###o###o####...........",
    "...............####o#o####............",
    "...............#####o#####............",
    "................#########.............",
    ".................#######..............",
    "....................#................."
  ] };

  const leaf = { x: -24, y: -4, rows: [
    "................######......",
    "............#############...",
    "..........################..",
    ".........##################.",
    "........#######o#o#o#o######",
    ".......#####o#o#o#o#o#######",
    "......#####o#ooooo####oo####",
    ".....####oo#ooo#oooooooo####",
    "....#####ooo#o#o#####ooo####",
    "...#####o#oooooo##o#oooo###.",
    "...####o#o#o#o#oooo#oo#o###.",
    "..####ooooo######oo#ooo####.",
    "..###o#o#ooooooo#oo##oo###..",
    "..####o#o####ooo#oo#oo####..",
    ".####o#o###o#o#o#o##oo###...",
    ".###ooo###oo#ooo#oooo####...",
    ".####o###ooo#oo##ooo####....",
    "####o###oooo#ooooo#####.....",
    "#####o##oo#o#o#oo#####......",
    "####oooooooo#o######........",
    ".##################.........",
    "..################..........",
    "...#############............",
    "....########................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 34, 1, 1);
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,reach=pulse(t,6,20,31,49),curl=pulse(t,19,25,37,46);
    paint(branch);
    paint(animal);
    const x=86+R(21*reach),v=52+R(10*reach),y=52+R(10*reach-20*curl);
    if(reach){
      stroke(84,52,x,v,5);
      stroke(x,v,x,y,4);
      stroke(84,52,x,v,2,'o');
      stroke(x,v,x,y,1,'o');
    }
    if(t<32)paint(leaf,110,42);
    else if(t<48)stretch(leaf,0,0,reach,reach,x,y);
    else if(t>53)stretch(leaf,0,0,(t-53)/11,(t-53)/11,110,42);
    return canvas;
  };
})();
return okapi_mono;
},
function(){
const lionbangle_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const leftBand = { x: -2, y: -3, rows: [
    "...............................................##########....",
    "..............................................############...",
    ".............................................##############..",
    "............................................###o#o#o#o#o####.",
    "..........................................#####ooooooooo####.",
    "......................................#########o#o#o#o#o####.",
    "...................................############ooooooooo#####",
    "................................###############o###o#o#o#####",
    ".............................###########o#o#o##oo#oooooo#####",
    "............................#########o#o#o#o###o###o#o#o#####",
    ".........................#########o#o#o#o#ooo##oo#oooooo#####",
    "........................#########o###o#oooooo##o###o#o#o#####",
    "......................########o#o#o#ooooooooo##oo#oooooo#####",
    ".....................######o#o#o#ooooooooooo###o###o#o#o#####",
    "...................#######o#o#ooooooooooo#o####oo#oooooo#####",
    "..................#######o###ooooooo#o###o#####o###o#o#o#####",
    ".................#####o#o#ooooooooo#o#o#o#o####oo#oooooo#####",
    "................#####o#o#ooooooo#o#o#o#########o###o#o#o#####",
    "...............#####o#o#ooooo#o#o#o#o#o#o#o####oo#oooooo#####",
    "..............#######o#ooooo#o###o#############o###o#o#o#####",
    ".............#####o#o#ooooo#o#o#o#o#o#o#o#o####oo#oooooo#####",
    "............#####o#ooooo#o#o#o#################o###o#o#o#####",
    "...........#####o#ooooo#o#o#o#####o#o#o#o#o####ooooooooo#####",
    "..........#######ooooo###o#####################o#o#o#o#o#####",
    "......##.#####o#ooooo#o#o#o#####o#o#o#o#o#o###oooooooooo#####",
    ".....########o#ooooo#o#o#o#########################o#o#o####.",
    "....########o#o#ooo#o#o#o#####o#o#o#o#o#o#o#o###############.",
    "...##########o#ooo###o#####################################..",
    "...###ooo#####ooooo#o#o#####o#o#o#o#o#o#o#################...",
    "...####o#o######oo#o#o############################....###....",
    "...###ooooooo#####o#o#####o#o#o#o#o#o#########...............",
    "...####ooooo#o##############################.................",
    "..####ooooooooooo#######o#o#o#o#o#o######....................",
    "..#####o#ooooooo#o###############o#####......................",
    "..####ooooooooooooooo#######o#o#######.......................",
    "..#####o#o#ooooooooo#o##############.........................",
    "..###oooooooooooooooooooo#####o####..........................",
    "..###o#o#o#o#o#ooooooo#o#o#######............................",
    "..###oooooooooooooooooooooo######............................",
    ".####o#o#o#o#o#o#o#ooooo#o######.............................",
    ".####oooooooooooooooooooooo####..............................",
    ".####o#o#o#o#o#o#o#ooooo#o#####..............................",
    ".####oooooooooooooooooooooo####..............................",
    ".####o#o#o#o#o#o#ooooo#o#o####...............................",
    ".####ooooooooooooooooooooo####...............................",
    "#####o#o#o#o#o#o#o#o#o#o#o####...............................",
    "##########oooooooooooooooo####...............................",
    "###############o#o#o#o#o#o###................................",
    "####o#o#############oooooo####...............................",
    "#####o#o#ooo##################...............................",
    "####o#o#o#o#o#o###############...............................",
    "#####o###o###o################...............................",
    ".###o#o#o#o#o#o###o#o#o#o#o###...............................",
    ".####o#o#o#o#o#####o###########..............................",
    ".###o#o#o#o#o#o#####o#o#o#o####..............................",
    ".####o###o###o####################...........................",
    ".#####o#o#o#o#o#####o#o#o##########..........................",
    "..###o#o#o#o#o#o###########o#o#######........................",
    "..####o#o#o#o#o#o#########oooooo########.....................",
    "..#######o###o###o#######o#o#o#o#o#######....................",
    "...###o#o#o#o#o#o#o####ooooooooooooo#######..................",
    "...####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#######................",
    "...#####o#o#o#o#####oooooooooooooooooooo#######..............",
    "....#####o###o#####o#o#o#o#o#o#o#o#o#o#o#o#######............",
    "....####o#o#o####ooooooooooooooooooooooooooo#######..........",
    ".....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...",
    ".....#####o###oooooooooooooooooooooooooooooooooo###########..",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.",
    ".......######oooooo#oooooooooooooooooooooooooooooooo####o####",
    ".......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "........#######oooooo#ooooooooooooooooooooooooooooooooo######",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..........#######oooooo#ooooooooooooooooooooooooooooooo######",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "............#######oooooo#ooooooooooooooooooooooooooooo######",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..............######ooooooo##oooooooooooooooooooooooooo######",
    "...............######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#######",
    "................######oooooooooo###oooooooooooooooooooo######",
    ".................######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#######",
    "..................######oooooooooooooo###oooooooooooooo######",
    "...................######o#o#o#o#o#o#o#o###o#o#o#o#o#o#######",
    ".....................#####ooooooooooooooooooooooooooooo######",
    "......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "........................#######oooooooooooooooooooooooo######",
    ".........................##########o#o#o#o#o#o#o#o#o#o#######",
    "..........................#############oooooooooooooooo######",
    ".............................##############o#o#o#o#o#o#######",
    "...............................################oooooooo######",
    ".................................##################o#o#######",
    "....................................#########################",
    "........................................#####################",
    "...........................................#################.",
    "...............................................############..",
    ".....................................................#####..."
  ] };

  const rightBand = { x: 52, y: -3, rows: [
    "....##########...............................................",
    "...############..............................................",
    "..##############.............................................",
    ".####o#o#o#o#####............................................",
    ".###oooooooooo#####..........................................",
    ".####o#o#o#o#o#########......................................",
    "####oooooooooo############...................................",
    "#####o#o#o###o###############................................",
    "####ooooooo#oo##o#o#o###########.............................",
    "#####o#o#o###o###o#o#o#o#########............................",
    "####ooooooo#oo##ooo#o#o#o#o#########.........................",
    "#####o#o#o###o##oooooo#o###o#########........................",
    "####ooooooo#oo##ooooooooo#o#o#o########......................",
    "#####o#o#o###o###ooooooooooo#o#o#o######.....................",
    "####ooooooo#oo####o#ooooooooooo#o#o#######...................",
    "#####o#o#o###o#####o###o#ooooooo###o#######..................",
    "####ooooooo#oo####o#o#o#o#ooooooooo#o#o#####.................",
    "#####o#o#o###o#########o#o#o#ooooooo#o#o#####................",
    "####ooooooo#oo####o#o#o#o#o#o#o#ooooo#o#o#####...............",
    "#####o#o#o###o#############o###o#ooooo#o#######..............",
    "####ooooooo#oo####o#o#o#o#o#o#o#o#ooooo#o#o#####.............",
    "#####o#o#o###o#################o#o#o#ooooo#o#####............",
    "####oooooooooo####o#o#o#o#o#####o#o#o#ooooo#o#####...........",
    "#####o#o#o#o#o#####################o###ooooo#######..........",
    "####oooooooooo####o#o#o#o#o#o#####o#o#o#ooooo#o#####.##......",
    ".####o#o###########################o#o#o#ooooo#o########.....",
    ".###############o#o#o#o#o#o#o#o#####o#o#o#ooo#o#o########....",
    "..#####################################o###ooo#o##########...",
    "...#################o#o#o#o#o#o#o#####o#o#ooooo#####ooo###...",
    "....####...############################o#o#oo######o#o####...",
    "...............#########o#o#o#o#o#o#####o#o#####ooooooo###...",
    ".................##############################o#ooooo####...",
    "....................######o#o#o#o#o#o#######ooooooooooo####..",
    "......................#####o###############o#ooooooo#o#####..",
    ".......................#######o#o#######ooooooooooooooo####..",
    ".........................##############o#ooooooooo#o#o#####..",
    "..........................####o#####ooooooooooooooooooo####..",
    "............................#####o#o#o#ooooooo#o#o#o#o#o###..",
    "............................######oooooooooooooooooooooo###..",
    ".............................######o#ooooo#o#o#o#o#o#o#o####.",
    "..............................####oooooooooooooooooooooo####.",
    "..............................#####o#ooooo#o#o#o#o#o#o#o####.",
    "..............................####oooooooooooooooooooooo####.",
    "...............................####o#o#ooooo#o#o#o#o#o#o####.",
    "...............................####ooooooooooooooooooooo####.",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#####",
    "...............................####oooooooooooooooo##########",
    "................................###o#o#o#o#o#o###############",
    "................................###oooooo#############o#o####",
    "...............................##################ooo#o#o#####",
    "...............................###############o#o#o#o#o#o####",
    "...............................################o###o###o#####",
    "...............................###o#o#o#o#o###o#o#o#o#o#o###.",
    "..............................###########o#####o#o#o#o#o####.",
    "..............................####o#o#o#o#####o#o#o#o#o#o###.",
    "...........................####################o###o###o####.",
    "..........................##########o#o#o#####o#o#o#o#o#####.",
    "........................#######o#o###########o#o#o#o#o#o###..",
    ".....................########oooooo#########o#o#o#o#o#o####..",
    "....................#######o#o#o#o#o#######o###o###o#######..",
    "..................#######ooooooooooooo####o#o#o#o#o#o#o###...",
    "................#######o#o#o#o#o#o#o#o#o#####o#o#o#o#o####...",
    "..............#######oooooooooooooooooooo#####o#o#o#o#####...",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####....",
    "..........#######ooooooooooooooooooooooooooo####o#o#o####....",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####.....",
    "..###########oooooooooooooooooooooooooooooooooo###o#####.....",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "####o####oooooooooooooooooooooooooooooooo#oooooo######.......",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    "#####oooooooooooooooooooooooooooooooooo#oooooo#######........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "#####oooooooooooooooooooooooooooooooo##ooooo#######..........",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...........",
    "#####oooooooooooooooooooooooooooooo#oooooo#######............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    "#####ooooooooooooooooooooooooooo##ooooooo######..............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######...............",
    "#####ooooooooooooooooooooo###oooooooooo######................",
    "#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######.................",
    "#####ooooooooooooooo###oooooooooooooo######..................",
    "#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o######...................",
    "#####oooooooooooooooooooooooooooooo#####.....................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......................",
    "#####ooooooooooooooooooooooooo#######........................",
    "#####o#o#o#o#o#o#o#o#o#o#o##########.........................",
    "#####ooooooooooooooooo#############..........................",
    "#####o#o#o#o#o#o#o##############.............................",
    "#####ooooooooo################...............................",
    "#####o#o#o##################.................................",
    "#########################....................................",
    "#####################........................................",
    ".#################...........................................",
    "..############...............................................",
    "...#####....................................................."
  ] };

  const jaws = { x: 27, y: 60, rows: [
    "............................#............................",
    ".....................###############.....................",
    "...................###################...................",
    ".................#######################.................",
    "...###################################################...",
    "..#####################################################..",
    ".#######################################################.",
    "###o#ooo#ooo#################################ooo#ooo#####",
    "####o#o#o#o###################################o#o#o#o####",
    ".###oo#ooo#####################################ooo#oo###.",
    ".###o#o#o#######################################o#o#o###.",
    ".####ooo####o###############################o####ooo####.",
    ".#####o#o###o###############################o###o#o####..",
    "..###o#o####o###############################o####o#o###..",
    "..####o####ooo#############################ooo####o####..",
    "..####oo###ooo#############################ooo###oo####..",
    "...###o####ooo#############################ooo####o###...",
    "...####o###oooo############################oooo##o####...",
    "...#######ooooo###########################ooooo#######...",
    "....###o##ooooo###########################ooooo##o###....",
    "....######oooooo############o#############oooooo#####....",
    "....######oooooo#######o#o#o#o#o#o########oooooo#####....",
    "....#####ooooooo####o#o#o#o#o#o#o#o#o####ooooooo####.....",
    ".....####oooooooo##o#ooo#ooo#ooo#ooo#o###oooooooo###.....",
    ".....####oooooooo#o#o#o#o#o#o#o#o#o#o#o##oooooooo###.....",
    ".....####oooooooo##o#o#o#o#o#o#o#o#o#o###oooooooo###.....",
    "......##############o#o#o#o#o#o#o#o#o#o#############.....",
    "......############oo#ooo#ooo#ooo#ooo#oo############......",
    "......####o#######o#o#o#o#o#o#o#o#o#o#o#######o####......",
    "......#####o#######o#o#o#o#o#o#o#o#o#o#######o####.......",
    ".......###o#o#######o#o#o#o#o#o#o#o#o#######o#####.......",
    ".......###oo#oo#######oo#ooo#ooo#oo#######oo#####........",
    "........####o#o#############o#############o#####.........",
    ".........####o#ooo#####################ooo#####..........",
    "..........####o#o#o###################o#o#####...........",
    "...........####o#ooo###o#ooo#ooo#####ooo#####............",
    "............####o#o#o###o#o#o#o###o#o#o#####.............",
    ".............######ooo#o#o#ooo##oo#ooo#####..............",
    "...............#####o#o#o#####o#o#o#o#####...............",
    "................#####ooo#o###ooo#ooo#####................",
    ".................#####o#o#o#o#o#o#o####..................",
    "..................#####ooo#ooo#ooo####...................",
    "...................#####o#o#o#o#o####....................",
    ".....................####ooo#ooo####.....................",
    "......................####o#o#o####......................",
    ".......................####ooo####.......................",
    "........................#########........................",
    ".........................######..........................",
    "...........................###...........................",
    "............................#............................"
  ] };

  const crown = { x: 16, y: 21, rows: [
    ".......................................#........................................",
    "......................................###.......................................",
    ".....................................#####......................................",
    "...................................########.....................................",
    "..........##......................####oo####.........................##.........",
    ".........######..................####o#o#####....................#######........",
    "........##########..............####ooo#oo####................###########.......",
    ".......##############..........####o#o#o#o#####...........################......",
    ".......####oo###########......####ooo#ooo#oo####.......############oo#####......",
    ".......####o#o#o###########..####o#o#o#o#o#o#####..############o#o#o#o####......",
    "........####ooo#ooo#############ooo#ooooooo#oo##############ooo#ooo#oo####......",
    "........###o#o#o#o#o#o#########o#o#o#ooo#o#o#o###########o#o#o#o#o#o#o####......",
    "........###oo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#oo######ooo#ooo#ooo#ooo####.......",
    "........#####o###o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#o#o###.......",
    "........####ooo#####ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#####ooo#oo###.......",
    ".........####o#o#######o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#######o#o#o#####.......",
    ".........###o#ooo#######o#ooo#ooo#ooooooooooo#ooo#ooo#########ooo#ooo####.......",
    ".........####o#o#####ooo#o#o#o#o#o#ooooooooo#o#o#o#o#o#ooo#####o#o#o#####.......",
    ".........####oo#ooooooooooo#ooo#ooo#ooooooo#ooo#ooo#ooooooooooo#ooo#o####.......",
    ".........####o#ooooooooooooo#o#o#o#ooooooooo#o#o#o#ooooooooooooo#o#o#####.......",
    "..........####ooooooo#ooooooooooo#ooooooooooo#ooooooooooo#ooooooo#ooo###........",
    "........####ooooo########ooooooo#o#o#ooooo#o#o#ooooooo########oooooo####........",
    ".....######ooooo##########ooooooooo#ooo#ooo#ooooooooo##########oooooo#####......",
    "....#######ooo#############o#ooooooo#oo#oo#ooooooo#o#############ooo########....",
    "...#######ooo#oo##############ooooooo#o#o#ooooooo##############oo#ooo########...",
    "..#####o#o#o#o#o###############o#ooo#o###o#ooo#o###############o#o#o#o#o######..",
    ".###ooo#ooo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#########ooo#ooo#ooo#ooo#oo#####.",
    ".####o#o#o#o#o#o#o#o#o#o#########o#o#o###o#o#o#########o#o#o#o#o#o#o#o#o#o#o####",
    "..####ooo#ooo#ooo#ooo#o###########ooo#o#o#ooo###########o#ooo#ooo#ooo#ooo#oo####",
    "...####o#o###o#o#o#o#o###ooo#######o#o###o#o#######ooo###o#o#o#o#o###o#o#o#####.",
    "...#####ooo#o#o#ooo#oo##oooo########ooo#ooo########oooo##oo#ooo#o#o#ooo#ooo###..",
    "....#####o#######o#o###ooo###########o###o###########ooo###o#o#####o#o#o#o####..",
    ".....###o#ooo#o#o#ooo##oo###########o#o#o#o###########oo##ooo#o#o#ooo#ooo####...",
    "......###o#o#o###o#####o####ooo####o#o###o#o######ooo##o#####o###o#o#o#o#####...",
    "......####o#ooo#o#o#o##o####ooo###o#ooo#ooo#o#####ooo##o##o#o#o#ooo#ooo#####....",
    ".......####o#o########oo####ooo####o#o#o#o#o######ooo##oo########o#o#o#####.....",
    "......####ooo#o#o#o#o#############ooo#ooo#ooo#############o#o#o#o#ooo#o###......",
    "......###o#o#o###o#####o###########o#o#o#o#o###########o#####o###o#o#o####......",
    ".....####oo#o#ooo#o#o##o############ooo#ooo############o##o#o#ooo#o#o####.......",
    ".....####o#o#oo########o#######################o#######o########oo#o#o####......",
    "....####o#ooo#o#o#o#o######ooooo##############oooooo######o#o#o#o#ooo#o###......",
    "....###o#o#o#o###o###o#####ooo#oo###ooooo####o#ooo#oo####o###o###o#o#o#####.....",
    "...#####ooo#o#o#ooo#o####ooooooooo##########oooooooooo####o#ooo#o#o#ooo#####....",
    "..#####o#o###o#o#o#######o#o#o#o#o#########o#o#o#o#o#o#######o#o#o###o#o####....",
    "..####ooo#ooo#ooo#o#o###oooooooooooo######ooooooooooooo###o#o#ooo#ooo#ooo####...",
    "..###o#o#o#o#o#o#o#####ooo#ooo#ooo#oo####o#ooo#ooo#ooo#o#####o#o#o#o#o#o#o###...",
    ".####oo#ooo#ooo#ooo#####oooooooooooooo##ooooooooooooooo#####ooo#ooo#ooo#oo####..",
    "#####o#o#o#o#o#o#o#######o#o#o#o#o#o#o###o#o#o#o#o#o#o#######o#o#o#o#o#o#o#####.",
    "################o####o###ooooooooooooo###ooooooooooooo###o#####################.",
    ".################o###oo####ooo#ooo#oo######ooo#ooo#oo###oo###o################..",
    "..##############ooo###oo###ooooooooo#######ooooooooo###oo###ooo##############...",
    "...########.#####o####ooo######o#######o#######o######ooo####o##############....",
    "............####o#oo##ooooo#########o#ooo#o#########ooooo###o#o####.............",
    "............#####o#o###oooooooo####o#o#o#o#o####oooooooo###o#o#o###.............",
    "............####ooo####oooooooo##oo#ooo#ooo#oo##oooooooo####ooo####.............",
    "............###o#o#o###oooooooo##o#o#o#o#o#o#o##oooooooo###o#o#o####............",
    "............###oo#ooo###oooooo####ooo#ooo#ooo####oooooo###ooo#oo####............",
    "............###o#o#o####oooooo#######o#o#o#######oooooo####o#o#o####............",
    "...........#####ooo######ooooo###################ooooo#######oo#o###............",
    "...........####o#########oooo#####################oooo#########o#####...........",
    "...........####o#########oooo####..#########..####oooo###.######o####...........",
    "...........#########..####ooo###......###......###ooo####..##########...........",
    "............######....####ooo###...............###ooo####....#######............",
    ".............####......###oo####...............####oo###.......####.............",
    "..............##.......####o####...............####o####........##..............",
    "........................###o###.................###o###.........................",
    "........................#######.................#######.........................",
    ".........................#####...................#####..........................",
    "..........................###.....................###...........................",
    "...........................#.......................#............................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 23, 1, 1);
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,roar=pulse(t,5,14,39,49),gap=pulse(t,14,25,32,39);
    rotate(leftBand,55,9,.15*gap);
    rotate(rightBand,55,9,-.15*gap);
    paint(jaws,0,R(11*roar));
    paint(crown,0,-R(7*roar));
    if(t>=45&&t<54){
      const r=2*(5-abs(49-t));
      glint(25,67,r);
      glint(85,67,r);
    }
    return canvas;
  };
})();
return lionbangle_mono;
},
function(){
const chawanmushi_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cup = { x: 0, y: 22, rows: [
    "..................................................#..................................................",
    ".....................................###########################.....................................",
    "...............................#######################################...............................",
    "...........................#######################o#######################...........................",
    ".......................#############ooooooooooooooooooooooooooooo#############.......................",
    ".....................##########ooooooooooooooooooooooooooooooooooooooo##########.....................",
    "..................#########ooooooooooooooooooooooooooooooooooooooooooooooo#########..................",
    "................#######ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#######................",
    "..............#######ooooooooooooooo#############################ooooooooooooooo#######..............",
    "............######ooooooooooooo###################o###################ooooooooooooo######............",
    "...........#####ooooooooooo############o###o###o###o###o###o###o##########ooooooooooo#####...........",
    "..........####ooooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooooooo####..........",
    "........#####oooooooo########o###o###o###o###o###o###o###o###o###o###o###o######oooooooo#####........",
    ".......####ooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooo####.......",
    "......####oooooo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####oooooo####......",
    ".....####oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo####.....",
    "....####ooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######ooooo####....",
    "....###ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooo###....",
    "...###ooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######ooooo###...",
    "...###oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo###...",
    "..###oooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######oooo###..",
    "..###oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo###..",
    "..###ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo###..",
    "..###ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo###..",
    ".###oooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oooo###.",
    "#####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#####",
    "#####ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#####",
    "#####ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo#####",
    "#####ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#####",
    ".#####ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####.",
    ".#####ooo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####ooo#####.",
    ".###o##ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o###.",
    ".#######ooo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####ooo#######.",
    ".####o###ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo###o####.",
    ".####o####ooo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####ooo####o####.",
    ".####ooo###oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo###ooo####.",
    ".######o#####ooo#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######ooo###o#o######.",
    "..####ooo#####oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooo###oooo#####..",
    "..##############ooooo######o###o###o###o###o###o###o###o###o###o###o###o########ooooo####o#o#######..",
    "..####o#o#o#######ooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########ooooo#####oooo##o####..",
    "..#######o#oo########oooooo##########o###o###o###o###o###o###o############oooooo#########o#########..",
    "..####o#ooooooo########oooooooo###################o###################oooooooo######o#o#o###o#o####..",
    "..#######o#ooo######o######ooooooooo#############################ooooooooo#############o###########..",
    "..####o#ooooooooooo###o########ooooooooooooooooooo#ooooooooooooooooooo########o#o#oooo####o#o#o####..",
    "..#######o#ooo#o#o#o#o####o#########ooooooooooooooooooooooooooooo#########oooo##oo#o###o###########..",
    "...###o#ooooooooooooo#o#o#####o###################o###################ooooooo#ooo####oooo#o#o#o###...",
    "...######o#ooooo#o#o##############################################ooooo############o#o#o##########...",
    "...###o#ooooooooooooo#o#o#o#o#o#oo########oooooooo#oooo#o#o#o#ooooo#o#o#######ooooooooooo#o#o#o###...",
    "...######o#ooooo#o#o############ooooooooo###############oo####################oooo#o#o#o##########...",
    "...####oooooooooooooo#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o####oooooooo#o#o#o#o#o#ooooooooooo#o#oo####...",
    "...####o#o#ooooo#o#o############ooooooooooo############ooooooooooo############oooo#o#o#o#####o####...",
    "...####oo#ooooooooooo#o#o#o#o#o#ooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooooo#oooo####...",
    "...####o####oooo#o#o############ooooooooooo############ooooooooooo############oooo#o#o#o#o#o#o####...",
    "....###oo#o#ooooooooo#o#o#o#o#o#ooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooo#oooooo###....",
    "....###o####ooo####o############ooooooooooo############ooooooooooo############oooo#######o#o#o###....",
    "....###oo#o#ooo#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooo#o#o#o#oooooo###....",
    "....###o####ooo#####ooooo#######ooooooooooo############ooooooooooo##########oo###########o#o#o###....",
    "....####o#o#ooooo#o#ooooooooooo#ooooooooooo#o#o#o#o#o#ooooooooooooo#o#ooooooooo#o#o#o#o#ooooo####....",
    "....#########ooo####oooooooooooo#######oooo############ooooooo####oooooooooooo###########o#o#####....",
    "....####o#o#ooooo#o#ooooooooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#ooooo####....",
    "....#########ooo####oooooooooooo###########oooooooooooo###########oooooooooooo###########o#o#####....",
    ".....###o####oooo#o#ooooooooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#ooo#o###.....",
    ".....####o###ooo####oooooooooooo###########oooooooooooo###########oooooooooooo###########o######.....",
    ".....###oooo##o#o#o#ooooooooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#######.....",
    ".....####o#o########oooooooooooo###########oooooooooooo###########oooooooooooo#########o########.....",
    ".....####oooo#####o#ooooooooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooooooo#o#oooo##########.....",
    "......###o#o#o#######ooooooooooo###########oooooooooooo###########oooooooooooo##oo#o###########......",
    "......####oooooo########ooooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#o#ooooooooooo#ooooo#######o####......",
    "......#####o#o#o#o############oo###########oooooooooooo###########ooooo#######ooo######o#######......",
    ".......####ooooooooo########o#o#ooooooo#o#ooooooooooooo#o#o#o#ooooo#o#o#o#o#o########ooooo####.......",
    "........#####o#o#o#o############ooooooooooo############ooooooooooo#################o#o#o#####........",
    ".........#####ooo#ooo#o#o############oooooo#o#o#o#o#o#ooooooooooooo#o############oooo#oo####.........",
    "..........#####o#o#o###################################oooooooo###############oo#o#o#o#####..........",
    "...........#####ooooooooo#o#o#o#############################################ooooooooo#####...........",
    "............#######o#o#o#o#o#o##oooo###################################o#o#o#o#o#o#######............",
    ".............#######o#ooo#ooo#ooo#ooo#ooooo#o##################oo#ooo#ooo#ooo#ooo#######.............",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............",
    ".................#########ooooooooooooooooooooooooooooooooooooooooooooooooo#########.................",
    "..................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..................",
    "...................###oo##############ooo#ooo#ooo#ooo#ooo#ooo#oo##############o###...................",
    "...................####o#o#o#############################################o#o#o####...................",
    "....................####ooo#ooo#oo##################################ooo#ooo#o####....................",
    ".....................######o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o######.....................",
    ".......................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.......................",
    ".........................############o#o#o#o#o#o#o#o#o#o#o#o#o#o############.........................",
    "...........................#######################o#######################...........................",
    "...............................#######################################...............................",
    "....................................#############################....................................",
    "..................................................#.................................................."
  ] };

  const topping = { x: 9, y: 31, rows: [
    "....................................#....#.........................................",
    "...........................##############o##############...........................",
    "......................#####oooooooo###oooooooooooooooooo#####..#...................",
    ".................#####ooo#ooo#ooo######oo#ooo#ooo#ooo##oo#ooo######................",
    "..............###oooooooooooooooo####o##ooooooooooo#######oo#########..............",
    "............##o#ooo#ooo#ooo#ooo#o########oo#ooo#oo####o#############o##............",
    ".........###oooooooooooooo####oo##########ooooooo###ooooo####ooooo###oo###.........",
    "........##ooo#ooo##oo#ooo#########o#o######oo#o#######o#o###o###o#####ooo##........",
    "......##oooooo#########o##########ooo##oo##o###########oo##o#o#o#o#######oo##......",
    ".....#o#ooo#o###ooo###########o#####o##oo#######o#####o#o#####o###########o#o#.....",
    "....#ooooooo##oooooooo####o######oo###oo######oo#######o#####o#o###ooooo###ooo#....",
    "...#o#ooo#o#ooooooooooo###o#o#####oo#oo#####o#ooo#####o###########o#o#o#o##oo#o#...",
    "..#ooooooo##oooooooooooo##ooo####o#ooo####o#o#oo##########oo#####o#ooo#ooo##oooo#..",
    ".#o#ooo#oo#oooooooooooo#####oo####o#o#####o#o#o###o#####ooo#ooo###o#o#o#o###ooo#o#.",
    ".#oooooooo#ooooooooooooo#########ooo#####oo#o####o###ooooooooooo###########oooooo#.",
    ".#ooo#oooo##ooooooooooo#o##oo#o####oo###o#o#ooooooo###ooo#ooo#ooo#########ooo#ooo#.",
    "#oooooooo##oooooooooooooo###o#####o####oo#o####o#o###ooooooooooo###ooooo###ooooooo#",
    ".#o#oooooo##ooooooooooo#o#####o###o#####o#ooooooo###ooo#ooo#ooo###o###o#####ooo#o#.",
    ".#oooooooo###ooooooo#ooo#####ooo###o###oo####o#o###oooo#oooo#######o#o#o#o##ooooo#.",
    ".#ooo#ooo###o#o#o#o#o#ooo#####o####o###oooooooo###oo################o###o##oo#ooo#.",
    "..#ooooooo###ooooooooooo###o####o#####oo###o#o###oo####o#####ooooo###o#o###ooooo#..",
    "...#ooo#ooo###o#o#o#ooo###o#o#############o#####oo###ooooo####o#o#o#######o#ooo#...",
    "....#ooooooo###o#ooo#o###oooooo################ooo###o#o#o###o#o#o#o#####ooooo#....",
    ".....#ooo#ooo#####o#####o#ooo#oo##############ooo###o###o#####o#o#o###ooo#ooo#.....",
    "......##oooooo#########oooooooooooo########ooooooo###o#o#o###o#ooo###oooooo##......",
    "........#oo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#############ooo#oo#........",
    ".........###ooooooooooooooooooooooooooooooooooooooo####o###########oooo###.........",
    "............##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######oo#o#o#ooo##............",
    "..............###oooooooooooooooooooooooooooooooooooooo#oooooooooo###..............",
    ".................#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.................",
    "......................#####ooooooooooooooooooooooooooooo#####......................",
    "...........................#############################...........................",
    ".........................................#........................................."
  ] };

  const lid = { x: -2, y: 8, rows: [
    "....................................................#....................................................",
    ".............................................###############.............................................",
    "...........................................###################...........................................",
    ".........................................###########o###########.........................................",
    ".......................................########o#o#o#o#o#o########.......................................",
    "......................................######ooo#ooo#ooo#ooo#oo#####......................................",
    ".....................................####o#o#o#o#o#o#o#o#o#o#o#o####.....................................",
    "....................................####ooooooooooooooooooooooooo####....................................",
    "....................................###o#ooooooooooooo#o#o#o#o#o#o###....................................",
    "...................................###o#ooooooooooooooo#ooo#ooo#ooo###...................................",
    "...................................####ooooooooooooooooo#o#o#o#o#o####...................................",
    "................................######ooooooooooooooooooooooooooooo######................................",
    "............................#########o#o#ooooooooooooo#o#o#o#o#o#o#o#########............................",
    "........................##############o#ooooooooooooooo#ooo#ooo#ooo##############........................",
    ".....................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.....................",
    "...................###################ooooooooooooooooooooooooooooo###################...................",
    ".................#######o########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o#######.................",
    "..............#######o######o#o#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o#####ooo#o#o######o#######..............",
    ".............######o#######oooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o###o##ooooooo##o#####o######.............",
    "...........###########o#ooooooooooo###o####ooooooooooooooooooo####o###ooooooooooo#o###########...........",
    "..........#####o#####oooooooooooooo##o#oo########################o####ooooooooooooo######o#####..........",
    "........#####o####o#ooooooooooooooo###ooooo#########o#########o#o#o###ooooooooooooooo#o####o#####........",
    ".......####o######ooooooooooooooooo##o#ooooo#################o#o#o#o##oooooooooooooooooo#####o####.......",
    "......####o###o#ooooooooooooooooooo###ooooooo#o#o#o###o#o#o#o#o#o#o###ooooooooooooooooooo#o###o####......",
    ".....####o###o#oooooooooooooooooooo##o#ooooo#o###o###o###o###o###o####oooooooooooooooooooo#####o####.....",
    "....####o###ooooooooooooooooooooooo###ooooooo#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooo###o####....",
    "...####o###oooooooooooooooooooooooo##o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooo####o####...",
    "...###o###ooooooooooooooooooooooooo###ooooooo#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooo###o###...",
    "..###oo##o#oooooooooooooooooooooooo##o#ooooo#o###o###o###o###o###o####oooooooooooooooooooooooo####oo###..",
    "..###o####oooooooooooooooooooooooooo##ooooooo#o#o#o#o#o#o#o#o#o#o#o##oooooooooooooooooooooooooo####o###..",
    ".###oo####oooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooo###oo###.",
    ".###oo##o#ooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooo#o##oo###.",
    ".###oo###ooo#o#ooooooooooooooooooooooo#############################ooooooooooooooooooooooooooooo###oo###.",
    ".###o###o#o#ooo#oooooooooooooooooooooooo#########################oooooooooooooooooooooooooo#ooo#o###o###.",
    "###ooo####oo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo###ooo###",
    ".###oo##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##oo###.",
    ".###oo###o#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####oo###.",
    "####oo####ooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####oo####",
    ".###ooo####ooooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oo##o##ooo###.",
    ".####oo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###oo####.",
    ".####ooo#####o#ooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###o###ooo####.",
    ".#####ooo###o#o#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#oo##ooo#####.",
    ".######ooo####oo##oooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###o###ooo######.",
    "..######ooo###ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo##ooo######..",
    "..#######ooo#####o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###ooo#######..",
    "...###o###oooo###oo#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo#oooo###o###...",
    "....###o###ooooo##oo###o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oo#ooooo###o###....",
    "....####o####oooo###ooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#oooo###oo####....",
    ".....####o#####ooooo#o#o#o###o###o###ooooooooooo#o#o#o#o#o#o#o#oooo##o###o###o#####o#ooooo#####o####.....",
    "......####o#o####ooooo#ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo####ooo####......",
    ".......####o#o#####ooooooooo#######o###o###o###o###o###o###o###o###o###o#####ooooooooo#####o#o####.......",
    "........######ooo####ooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooo####o#oo#####........",
    "..........#####o#o######oooooooo#o#o#################################o#o#oooooooo######o#o#####..........",
    "...........#####ooo#o#######ooooooooooooo######################oooooooooooooo#######ooo#o#####...........",
    "............#######o#o#o########oooooooooooo#ooo#ooo#ooo#ooo#oooooooooooo########o#o#o#######............",
    "..............######o#ooo#oo##########ooooooooooooooooooooooooooooo###########ooo#ooo######..............",
    "................#######o#o#o#o#o####################o####################o#o#o#o#o#######................",
    "..................#######oo#ooo#ooo#oo##############################ooo#ooo#ooo########..................",
    "....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....................",
    "......................############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###########......................",
    ".........................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.........................",
    ".............................#######################o#######################.............................",
    ".................................#######################################.................................",
    "......................................#############################......................................",
    "....................................................#...................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 45, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k=(frame%72+26)%72,rise=pulse(k,5,21,45,63);
    const wobble=sin(k*PI/4)*pulse(k,11,20,27,49);
    paint(cup);
    stretch(topping,49,57,1-.025*wobble,1+.12*wobble);
    rotate(lid,50,43,-.26*rise,R(16*rise),-R(34*rise));
    return canvas;
  };
})();
return chawanmushi_mono;
},
function(){
const seadome_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tube = { x: -5, y: 54, rows: [
    "..........####......................####.................................................####......................####........",
    ".........######....................######...............................................######....................######.......",
    "........#################################################################################################################......",
    "......#####o#########################o#####################################################o#########################o####.....",
    "....######o#o#######################o#o###################################################o#o#######################o#o####....",
    "...#######oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooooooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo######...",
    "..####o###ooo###o#o#o#o#o#o#o#o#o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o##oo########..",
    "..###ooo##oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooooooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo###o###..",
    ".###o#oo##ooo###oooooooooooooooooo##ooo###ooooooooooooooooooooooooooooooooooooooooooooo##oo#o##oooooooooooooooooo##oo#o###o###.",
    ".###oooo##oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooooooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo###oo###.",
    "####oooo##ooo###oooooooooooooooooo##oo####ooooooooooooooooooooooooooooooooooooooooooooo##oo#o##oooooooooooooooooo##oo####oo####",
    "###ooooo##oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooooooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo###ooo###",
    "####o#oo##ooo###oooooooooooooooooo##ooo###ooooooooooooooooooooooooooooooooooooooooooooo##oo#o##oooooooooooooooooo##oo#o###o####",
    "###ooooo##oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooooooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo###ooo###",
    "####o#o###ooo###o#o#o#o#o#o#o#o#o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o###o#o#o#o#o#o#o#o#o##oo#####o####",
    "###ooooo##oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooooooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo###ooo###",
    "###ooooo##ooo###oooooooooooooooooo##ooo###ooooooooooooooooooooooooooooooooooooooooooooo##oo#o##oooooooooooooooooo##oo#o##ooo###",
    "###ooooo##oo#o##oooooooooooooooooo##oo#o##ooooooooooooooooooooo#ooooooooooooooooooooooo##ooo###oooooooooooooooooo##ooo###ooo###",
    "###oo#oo##ooo###o#ooo#ooo#ooo#ooo###oo####ooo#ooo#oo#######################oo#ooo#ooo#o##oo#o##oo#ooo#ooo#ooo#ooo##oo#####oo###",
    "###ooooo##oo#o##oooooooooooooooooo##oo#o##oooooo###############o###############oooooooo##ooo###oooooooooooooooooo##ooo###ooo###",
    "###ooooo##ooo###oooooooooooooooooo##ooo###ooo#######o#o#o#o#o#o#o#o#o#o#o#o#######ooooo##oo#o##oooooooooooooooooo##oo#o##ooo###",
    "###ooooo##oo#o##oooooooooooooooooo##oo#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo##ooo###oooooooooooooooooo##ooo###ooo###",
    "###oo#oo##ooo###o#ooo#ooo#ooo#ooo###oo##########o###o###o###o###o###o###o###o###o########oo#o##oo#ooo#ooo#ooo#ooo##oo#####oo###",
    "###ooooo##oo#o##oooooooooooooooooo##oo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###oooooooooooooooooo##ooo###ooo###",
    "###ooooo##ooo###oooooooooooooooooo##o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o##oooooooooooooooooo##oo#o##ooo###",
    "###ooooo##oo#o##oooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oooooooooooooooooo##ooo###ooo###",
    "###oo#oo##ooo###o#ooo#ooo#ooo#ooo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o##oo#ooo#ooo#ooo#ooo##oo#####oo###",
    "###ooooo##oo#o##oooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooooooooooooo##ooo###ooo###",
    "###ooooo##ooo###ooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooo##oo#o##ooo###",
    "###ooooo##oo#o##ooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooo##ooo###ooo###",
    "###oo#oo##ooo###o#ooo#ooo#ooo#oo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oo#ooo#ooo#ooo#ooo##oo#####oo###",
    "###ooo#o##oo#o##oo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#oo##ooo###o#o###",
    "####o#o###o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o###o####",
    ".####ooo###o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o###oo###.",
    ".###o#o#####o#######################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######################o#####o###.",
    "..###o#o###o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o###o###..",
    "..####o###o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o#o######..",
    "...########o#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo###o#o######...",
    "....########o#######################o###o###o###o###o###o###o###o###o###o###o###o###o###o###########################o######....",
    "......#####o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o####.....",
    "........##############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################......",
    ".........######....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................######.......",
    "..........####......................########o###o###o###o###o###o###o###o###o###o###o########......................####........",
    ".....................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    ".......................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................",
    "........................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................................",
    "..........................................##########o###o###o###o###o###o############..........................................",
    ".............................................##################o##################.............................................",
    "................................................###############################................................................",
    "....................................................#######################....................................................",
    "...............................................................#..............................................................."
  ] };

  const dome = { x: 14, y: 2, rows: [
    ".......................................############.......................................",
    "..................................#####################...................................",
    "................................##########################................................",
    "..............................##############################..............................",
    "............................#########o#o#o#o#o#o#o#o##########............................",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o#######..........................",
    ".........................########o###o###o###o###o###o###o#######.........................",
    ".......................#######o#ooooooooooooooooooo#o#o#o#o#o######.......................",
    "......................#####o#ooo#ooo#ooooooooooooooo#o#o#o#o#o######......................",
    ".....................#####ooooooooooooooooooooooooooooooo#o#o#o#o####.....................",
    "....................#####o#o#o#o#ooooooooooooooooooooooooo###o###o####....................",
    "...................####oooooooooooooooooooooooooooooooooooooo#o#o#o#####..................",
    "..................####oo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#####.................",
    ".................####oooooooooooooooooooooooooooooooooooooooooo#o#o#o#####................",
    "................#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o#####...............",
    "...............####oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..............",
    "..............####oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o####..............",
    "..............###oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.............",
    ".............####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o####............",
    "............####oooooooooooooooooooooooooooo#oooooooooooooooooooooooooo#o#o####...........",
    "...........####o#ooooooooooooooo#ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooooooo#o#o###...........",
    "...........###oooooooooooooooooooooooooooo#####oooooooooooooooooooooooooo#o#o###..........",
    "..........#####o#ooooooooooooooo#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#ooooo#o#######.........",
    ".........####ooooooooooooooooooooooooooo##o#o#o##oooooooooooooooooooooooo#o#o####.........",
    ".........####ooo#ooooooooooooooooooo#o#####o###o###o#ooo#ooo#ooo#ooo#ooo#o#o#o####........",
    "........####ooooooooooooooooooooooooo###o#o#o#o#o###ooooooooooooooooooooooo#o#o####.......",
    "........###o#o#ooooooooooooo#ooooo#o#####o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o#####.......",
    ".......####oooooooooooooooooooooooo###o#o#o#o#o#o#o###ooooooooooooooooooooo#o#o#####......",
    ".......###oo#ooooooooooooooooooo#o#####o#o#o#o#o###o###o#ooo#ooo#ooo#ooo#ooo#o#o####......",
    "......####ooooooooooooooooooooooo###o#ooo#o#o#o#o#o#o###ooooooooooooooooooooo#o#o####.....",
    "......###o#o#ooooooooooo#o#ooo#o#####ooo#o###o#o#o###o###o#o#o#o#o#o#o#o#o#o#o###o###.....",
    ".....####oooooooooooooooooooooo###o#ooo#o#o#o#o#ooo#o#o###ooooooooooooooooooo#o#o#####....",
    ".....####ooooooooooooooo#ooo#o#####ooo#o###o###o#ooo###o###o#ooo#ooo#ooo#ooo#o#o#o####....",
    "....####ooooooooooooooooooooo###o#ooo#o#o#o#o#o#o#ooo#o#o###ooooooooooooooooooo#o#o###....",
    "....#####o#ooooooooooo#o#o#o#####oo##o###o###o###o#ooo###o###o#o#o#o#o#o#o#o#o###o#####...",
    "....###oooooooooooooooooooo###o#ooo#o#o#o#o#o#o#o#o#ooo#o#o###ooooooooooooooooo#o#o####...",
    "....###o#ooooooo#ooo#ooo#o#####oo##o###o###o###o###o#ooo###o###o#ooo#ooo#ooo#ooo#o#o###...",
    "...####ooooooooooooooooo####o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o###ooooooooooooooo#o#o#####..",
    "...####o#ooooooo#o#o#o#######oo##o###o###o###o###o###o#ooo###o###o#o#o#o#o#o#o###o######..",
    "...###oooooooooooooooo####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###ooooooooooooo#o#o#o###..",
    "..####oo#ooooooooooo#######o###o###o###o###o###o###o###o#ooo###o###o#ooo#ooo#ooo#o#o####..",
    "..####oooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###ooooooooooo#o#o#o####.",
    "..###o#o#ooo#ooo#o######oo###############################o##oo###o###o#o#o#o#o###o#######.",
    "..###ooooooooooooo####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###ooooooooo#o#o#o####.",
    ".####ooo#ooo#ooo######oo###o###o###o###o###o###o###o###o###o##oo###o###o#ooo#ooo#o#o#o###.",
    ".####ooooooooooo####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#o#####",
    ".####o#o#o#o#o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o###o###o####",
    ".###oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#####",
    ".####ooo#ooo###############################################################o#ooo#o#o#o####",
    ".###oooooooooo############################################################ooooo#o#o#o#####",
    "#####o#o#o#o#o###########################################################o#o#o###o###o####",
    "####oooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooo##ooooooooooooo#o#o#o#o###",
    "#####ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#o#o#o####",
    "####oooooooooooooooooo##oooo#########oooooooooo########ooooooooo##ooooooooooooo#o#o#o#o###",
    "#####o#o#o#o#o#o#o#o#o###o######o######o#o#o#############o#o#o#o###o#o#o#o#o#o###o###o####",
    "####oooooooooooooooooo##oo####ooooo####ooooo####o#o#o#o###oooooo##ooooooooooooo#o#o#o#o###",
    "#####ooo#ooo#ooo#ooo#o###o###ooooo#o###o#ooo###o###o###o##oo#ooo##oo#ooo#ooo#o#o#o#o#o####",
    "####o#oooooooooooooooo##oo##ooooo#o#o##oooo###o#o#o#o#o#o##ooooo##ooooooooooo#o#o#o#o#o###",
    "#####o#o#o#o#o#o#o#o#o###o##ooo##o#####o#o###o###o###o#####o#o#o###o#o#o#o#o#o###o###o####",
    "####o#oooooooooooooooo##oo##ooo#o#o#o##oooo###o#o#o#o#o#o##ooooo##ooooooooooo#o#o#o#o#####",
    "#####o#o#ooo#ooo#ooo#o###o###o#o#o#o###o#oo########o###o###o#ooo##oo#ooo#ooo#o#o#o#o#o####",
    "####o#o#o#ooo#ooo#ooo###oo##o#o#o#o#o##oooo###o#o#o#o#o#o##ooooo##ooo#ooo#o#o#o#o#o#o#####",
    "#####o###o#o#o#o#o#o#o###o###o###o#####o#o###o###o###o#####o#o#o###o#o#o#o###o###o###o####",
    "####o#o#ooo#ooo#ooo#oo##oo##o#o#o#o#o##oooo###o#o#o#o######ooooo##o#ooo#ooo#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o###o###o#o#o#o###o#oo########o###o###o#ooo###o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#ooo#ooo#ooo###ooo###########ooooo###o#o#o###ooo##ooooo##ooo#ooo#o#o#o#o#o#o#####",
    "#####o###o#o#o#o#o#o#o###o#o#########o#o#o###o###o#####o###o#o#o###o#o#o#o###o###o###o###.",
    ".###o#o#o#o#ooo#ooo#oo##ooooooooooooooooooo###o#o#o#o######ooooo##o#ooo#o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#oo########o#######o#ooo###o#o#o#o#o#o#o#o#o#o###.",
    ".###o#o#o#o#o#ooo#ooo###ooooooooooooooooooo###o#o#o#o#o#o##ooooo##ooo#o#o#o#o#o#o#o#o####.",
    ".####o###o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####o###o#####o#o#o###o#o###o###o###o#######.",
    ".#####o#o#o#o#o#ooo#oo##oooooooooooooooooooo####o#o#o#o###oooooo##o#o#o#o#o#o#o#o#o#o###..",
    "..###o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#############ooo#oo####o#o#o#o#o#o#o#o#o####..",
    "..####o#o#o#o#o#o#ooo#o###########################################o#o#o#o#o#o#o#o#o#####..",
    "..#######o###o###o#o#o#o#########################################o###o###o###o###o######..",
    "..####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###....",
    "....#####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o####....",
    "....####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".....#####o#o#o#o#o#ooo#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......###o###o###o#ooooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.......",
    ".......###o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "........####o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".........####o###o###o###oooooooooooooo##o###o###o###o###o###o###o###o###o######..........",
    "..........####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####...........",
    "...........####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o######............",
    "............####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o######.............",
    ".............########o###o###o###o###o###o###o###o###o###o###o###o###o#####...............",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "..................###########o###o###o###o###o###o###o###o############....................",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.......................",
    "......................#############o#o#o#o#o#o#o#o#o#############.........................",
    ".........................######################################...........................",
    "...........................################################...............................",
    "...............................########################...................................",
    ".....................................############........................................."
  ] };

  const air = { x: -8, y: -8, rows: [
    "........#........",
    ".....#######.....",
    "....#########....",
    "...#####o#####...",
    "..###ooooo#o###..",
    ".###ooooooo#o###.",
    ".###ooooooooo###.",
    ".###ooooooo#o###.",
    "###ooooooooo#o###",
    ".###ooooooooo###.",
    ".###ooooooooo###.",
    ".###ooooooo#o###.",
    "..###ooooooo###..",
    "...#####o#####...",
    "....#########....",
    ".....#######.....",
    "........#........"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 38, 1, 1);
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
    const t=frame%60;
    paint(tube);
    paint(dome);
    for(let j=0;j<4;j++){
      const x=[26,89,13,102][j];
      const on=pulse(t,j*6,5+j*6,32+j*6,39+j*6);
      disk(x,77,7);
      if(on>.5)disk(x,77,5,'o');
      else disk(x-2,75,1,'o');
    }
    for(let i=0;i<3;i++){
      const f=(t+i*20)%60/60;
      const x=R((i===1?22:93)+sin(12*f)*7),y=33-R(48*f);
      const s=(i===0?1:.7)*min(1,f*7,(1-f)*9);
      if(s>=.85)paint(air,x,y);
      else if(s>.16){
        const r=s>.46?5:3;
        disk(x,y,r);
        disk(x,y-1,r-2,'o');
      }
    }
    return canvas;
  };
})();
return seadome_mono;
},
function(){
const cattleyas_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const foliage = { x: -3, y: 34, rows: [
    "....................................................................................................#..............",
    ".................................................................................................#######...........",
    "................................................................................................#########..........",
    "...............................................................................................###########.........",
    "...............................................................................................###o#o#o###.........",
    "...............................................................................................####o#o####.........",
    "..............................................................................................####o#o#o####........",
    "..............................................................................................###o#o#o#o###........",
    "..............................................................................................####o#o#o####........",
    "..............................................................................................###o#o#o#o###........",
    "..............................................................................................####o#o#o####........",
    "..............................................................................................###o#o#o#o###........",
    "..............................................................................................####o#o#o####........",
    "................................................#............................................####o#o#o####.........",
    ".............................................#######.........................................###o#o#o#o###.........",
    "............................................#########.......................................#####o#o#o####.........",
    "...##......................................#####o#####......................................####o#o#o#o###.........",
    "..######...................................####o#o####.....................................####o#o#o#o###..........",
    ".#########.................................###o###o###.....................................###o#o#o#o####..........",
    "#############.............................###o#o#o#o###...................................#####o#o#o#####..........",
    "####o##########...........................######o######..................................#####o#o#o#o###...........",
    "#####o#o#########.........................###o#o#o#o###.................................#####o#o#o#o####...........",
    "######o############.......................####o###o####.................................####o#o#o#o####.......##...",
    "#####ooooo#o#o#######.....................###o#o#o#o###................................####o#o#o#o#####...#######..",
    "####o#oooo##o##########...................######o######...............................####o#o#o#o#####.###########.",
    "#####o#ooooo#o#o#o#######.................###o#o#o#o###..............................####o#o#o#o#o#################",
    "########ooooo#############................####o###o####.............................####o#o#o#o#o##################",
    "#####o#o#ooooooo#o#o#o######..............###o#o#o#o###............................####o#o#ooo#o#########o#o#o#o###",
    ".###o#####ooooo#o###o#########.............#####o###o###..........................####o#o#ooo###########o##oo######",
    ".####o#####ooo#ooo#o#o#o#######............####o#o#o####........................#####o#o#oo########o#o#o#ooooo#o###",
    ".###########ooo#o#o#o###########...........###o###o#####.......................#####o#o#################ooooo######",
    ".####o#####o#ooo#ooo#ooo#o#o######.........####o#o#o####......................#####o#o#######o#o#o#o#ooooooo#o#####",
    ".###########ooooooo#o#o#o###o######........#####o###o###.....................#####o#########o###o#o#oooooo##o######",
    ".####o#o###o#ooooooooo#ooo#o#o######.......####o#o#o####....................#############o#o#o#ooo#ooooo###o#o#####",
    ".##############oooooooo#o#o##########......###o###o#####..................####################o#o#ooooo############",
    "..###o#o###o#o#ooooooooo#ooo#o#o#o####.....####o#o#o####.................##########o#o#o#ooo#ooo#ooooo#o###o#o####.",
    "..######o###o###ooooooooooo#o###o######....#####o###o###................############o###o#o#o#o#ooooo#######o#####.",
    "..#####o#####o#o#ooooooooooooo#o#o#o####...####o#o#o####...............########o#o#o#o#ooo#ooooooooo#o#####o#o####.",
    "..################ooo#o#ooooo#o##########..###o###o#####..............##############o#o#ooooooooooo###############.",
    "...####o#o###o#o#ooooooo#ooooooo#o#o#o####.####o#o#o####.............########o#o#o#o#ooooooooooooo#o#o#####o#o####.",
    "...#####o#######o##oooo#o#ooooooo###o###########o###o###...........#########o###o#o#ooooooooooooo###o#######o####..",
    "...####o#o#####o#o#ooooooo#ooooooo#o#o#o#######o#o#o####..........#######o#o#o#ooo#ooooooo#ooooo#o#o#o###o#o#####..",
    "...#################ooooo#o#o#ooooo###########o###o#####.........#############o#ooooooooo#ooooo##################..",
    "....###o#o#####o#o#o#ooo#ooo#ooooooo#o#o#######o#o#o####........#######o#o#o#ooooooooooo#ooooo#o#o#o#####o#o####...",
    "....####o#######o###o#ooo#o#o#o#ooooo###o#######o###o####......#########o###ooooooo#o#o#ooooo###o#######o#######...",
    "....#####o#o#####o#o#o#ooo#ooo#ooooooo#o#o#####o#o#o#o###.....#######o#o#o#ooooooo#ooo#ooooo#o#o#o#o###o#o#o####...",
    ".....############o#####oooo#o#o#o#oooo############o######....#############ooooooo#o#o#ooooo####################....",
    ".....####o#o#####ooo#o#ooooo#ooo#ooooooo#o#o###o#o#o#o###...#######o#o#o#ooooooo#ooo#ooooo#o#o#o#o#####o#o#####....",
    "......######o#####ooo###ooooo#o#o#o#ooo#o#######o###o####..#########o###ooooo#o#o#o#ooooo###o##oo#######o#####.....",
    "......#####o#o#####o#o#o#ooooo#ooo#ooooo#o#o###o#o#o#o###.#######o#o#o#ooooooo#ooo#ooooo#o#o#ooo#####o#o#o####.....",
    ".......############oo#####ooo#o#o#o#ooooo#########o###################ooooo#o#o#o#ooooo#######o##############......",
    ".......####o#o#o###ooo#o#o#ooooo#ooo#ooooo#o#o###o#o#o#########o#o#ooooooooo#ooo#ooooo#o#o#o#o#####o#o#o####.......",
    "........####o###o###oo##o###ooo#o#o#o#oooo##o#######o###########o##oooo#o#o#o#o#ooooo###o###o#######o#######.......",
    "........#####o#o#####ooo#o#ooooooo#ooo#ooooo#o###o#o#o#######o#o#ooooo#ooo#ooo#ooooo#o#o#o#ooo###o#o#o#o###........",
    ".........#############oo#####oooo#o#o#o#oooo######o##############oooo#o#o#o#o#ooooo######ooo##############.........",
    ".........####o#o#o#####ooo#o#ooooooo#ooo#ooo#o#####o#o#######o#ooooo#ooo#ooo#ooooo#o#o#ooo#o###o#o#o#o####.........",
    "..........######o#######oo##o##ooo##o#o#ooooo#######o###o###o###ooo#o#o#o#o#ooooo###o##oo#######o###o####..........",
    "...........####o#o#o#####ooo#o#ooooooo#ooooooo#o###o###o###o#o#ooo#ooo#ooo#ooooo#o#o#ooo#####o#o#o#o####...........",
    "............###############o####oooo##o#o#oooo########o#######ooooo#o#o#o##oooo#####oo#################............",
    "............#####o#o#o#####ooo#o#ooooooo#ooooooo###########o#ooooooo#ooo#ooooo#o#o#ooo#####o#o#o#o####.............",
    ".............#######o#######ooo#o#oooo##o#o#ooo#o#####o#####ooooo#o#o#o#ooooo###ooo#o#######o###o####..............",
    "..............#####o#o#o#####ooo#o#ooooooo#ooooo#####o###o#ooooooo#ooo#ooooo#o#ooo#o#####o#o#o#o####...............",
    "...............#################oo##oooo##o#ooo#####o######oooo#o#o###oooo####oo###################................",
    "................#####o#o#o#####o#ooo#ooooo#o#ooo#o#######o#ooooo#o#ooooooo#ooooo#######o#o#o#o####.................",
    ".................#######o#########ooo#oooo##o#o#o#######o###o#o#o##oooo#o#ooo###########o########..................",
    "..................#####o#o#o#######ooo#ooooo#o#o#o#####o#o#ooo#o#ooooo#ooooo#######o#o#o#o######...................",
    "...................##################oo#ooooo#o###########o#o##oooooo#ooo######################....................",
    "....................#####o#o#o#o#####o#ooooooo#o#o#####o#ooo#ooooooooooo#######o#o#o#o#######......................",
    "......................######o###o#######oo#oooo#o#######o#o#ooooooooo###########o###o#######.......................",
    ".......................######o#o#o###o#o#o#ooooo#o#####o#ooooooo#ooo#o#####o#o#o#o########.........................",
    "........................#####################oooo########ooooo##########################...........................",
    "..........................#########o#o#o#o#o#ooooo###o#ooooo#o#o#o#o#o#o#o#o##########.............................",
    "............................############o###o###o#######ooo#o###o###o###############...............................",
    "..............................###########o#o#o#o#o###o#o#o#o#o#o#o################.................................",
    "................................##############################################.....................................",
    "...................................########################################........................................",
    ".......................................###############################.............................................",
    "............................................#####o#o#o#o#######....................................................",
    "..............................................####o###o####........................................................",
    "..............................................###o#o#o#o###........................................................",
    "..............................................######o######........................................................",
    "..............................................###o#o#o#o###........................................................",
    "..............................................####o###o####........................................................",
    "..............................................###o#o#o#o###........................................................",
    "..............................................######o######........................................................",
    "...............................................####o#o####.........................................................",
    "...............................................###o###o###.........................................................",
    "...............................................###########.........................................................",
    "................................................#########..........................................................",
    ".................................................#######...........................................................",
    "....................................................#.............................................................."
  ] };

  const orchid = { x: -7, y: -6, rows: [
    "......................................................########......................................",
    "............................................###################.....................................",
    "...........................................#####################....................................",
    "..........................................#############ooooo#####...................................",
    ".........................................#####ooo#####ooo#ooo#####..................................",
    ".........................................###ooooooooooooooooooo####...........####..................",
    "........................................####o#o#o#o#o#o#o#o#o#o#####........########................",
    ".....................#########..........####oooooooooooooooooooo####.......##########...............",
    "...................#############........###oo#ooo#ooo#oooooooooo####.###..############..............",
    "..............####################......####oooo#ooooooooooooooooo###########oooooo####.............",
    ".............###########o#o########.....####o#o###o#o#o#o#ooooo#o###########o#o#o#o#####............",
    "............########ooooooooooo#####....####oooo#ooooooooooooooo############ooooooooo###............",
    "...........#####o##oo#ooo#ooo#ooo#####.####oo#oo##ooo#ooooooo######oo#ooo##oo#ooo#ooo####...........",
    "..........####oooooooooooooooooooo########oooooo##ooooooooooo####ooooo#o#o#ooooooooooo####..........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#ooooooo#####o#o#o#o#o#o#o#o#o#o#o#####..........",
    "........###oooooooooooooooooooooooooo####o#oooooo#ooooooooo###oooo#o#o#oooooooooooooooo###..........",
    ".......####oo#ooooooo#ooo#ooo#ooo#ooo#####o#o#ooo#ooooooo#####ooo#o#o#ooo#ooo#oo##ooo#o#####........",
    "......####oooooooooooooooooooooooooooo###o#oooooo#ooooooo###oooo#o#o#oooooooooo#oooooooo#####.......",
    "......####o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#####......",
    ".....####ooooooooooooooooo#o#ooooooooooo###o#ooo#ooooooo###ooo#o#o#ooooooooooo#oooooooooooo####.....",
    ".....#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#oo#ooooooo##ooo#o#o#ooo#ooo#ooo##oo#ooo#ooo#oo####....",
    ".....###oooooooooooooooooooooo#o#ooooooooo###ooo#oooooo###oo#o#o#o#ooooooooo##ooooooooooooooo####...",
    ".....###o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#####o##ooooo####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####..",
    ".....###oooooooooooooooooooooooooo#oooooooo##ooo#ooooo##oooo#o#o#oooooooooo#oooooooooooooooooo####..",
    ".....###o#ooooooooooooooo#ooo#ooo#o#o#ooo#o###oo#oooo###o#o#o#o#o#ooo#ooo##oo#ooo#ooo#ooooooo#o####.",
    ".....###oooooooooooooooooooooooooooo#ooooooo###o#oooo##ooo#o#o#oooooooooo#oooooooooooooooooooooo###.",
    "....####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o####ooo####o#o#o#o#o#o#o#o###ooooooooooo#ooooo#o#o#####",
    "...####ooooooooooooooooooooooooooooooo#oooooo####ooo###ooo#o#o#ooooooo##oooooooooooooooooooooooo####",
    "...###ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo####ooo##ooo#o#o#ooo#ooo##oooooooooooooooooooooo#oo####",
    "..####oooooooooooooooooooooooooooooooooooooooo###oo###oo#o#o#ooooooo#oooooooooooooooooooooooooooo###",
    ".#####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o####oo###o#o#o#o#o#o###ooooooooooooooooo#o#ooooo#o#o###",
    ".####ooooooooooooooooooooooooooooooooooo#oooooo##oo##ooo#o#o#oooo##oooooooooooooooooooooooooooooo###",
    ".###o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#oo#oooooooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "####oooooo########oooooooooooooooooooooooooooooo#####o#o#o#ooo##oooooooooooooooooooooooooooooooo###.",
    "####o#o#o#o#o#o#o#####o#ooooooooo#o#o#o#o#o#o#o#####o#o#o#o#o##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "####ooooooooooooooooo###oooooooooooooooooo#ooooo####oo#o#o#o##ooooooooooooooooooooooooooooooooo####.",
    "####o#ooo#ooo#ooo#ooo#oo###oooooooooo#ooo#o#o#ooo###o#o#o#o##oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".####ooooooooooooooooooooo###oooooooooooooooooooo###oo#o#oooooooooooooooooooooooooooooooooooooo####.",
    "..####o#o#o#o#o#o#o#o#o#o#o####oooooooooo#o#o#o#o###o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...######ooooooooooooooooooooo###ooooooooooo#oooo##ooo#ooooooooooooooooooooooooooo#oooooooooooo###..",
    "....########o#ooo#ooo#ooo#ooo#ooo###ooooooooo#ooo##oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..",
    ".....######o#o#o#ooooooooooooooooooo###ooooooooo###o#ooooooooooooooooooooooooooo#ooooooooooooo####..",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "........####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###ooooo#o#o#o#o#o#o#o#o#o#oooooooooooooooooo###....",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo###oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####....",
    "..........###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooooooooooooooooooooooooooooooooo#####.....",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "...........#####oooooo#o#o#o#o#o#o#o#o#oooooo###########ooooooooooooooooooooooooooooooo######.......",
    "............######ooo#ooo#ooo#ooo#ooo#ooo##########o########o#ooo#ooo#ooo#ooo#ooo#ooo######.........",
    ".............#######ooooooooooooooooo##########oo##ooo###########oooooooooooooooo#########..........",
    "..............##############################ooooo###o#ooo################################...........",
    "................########################ooooooooo###oooooooooo########################..............",
    "...............####oo#o###########ooo#ooooooooooo###o#o#o#ooooooo#############ooo###................",
    "..............####oooooooooo#ooooooooooooooooo#o#####ooo#oooooooooo##ooooo#o#o#ooo###...............",
    ".............#####o#o#o#o#o#o#o#o#o#oooooo#oo#o#######o#o#o#ooooooooo###o#o#o#o#o#####..............",
    "............###ooooooooo#oooooooooooooooo##o#ooo#####ooo#ooooooooooooo##oooooooo#oo####.............",
    "...........###ooo#ooo#o#o#ooo#ooo#ooooooo#o#o#o#######ooo#ooo#oooooooooo##ooo#ooo#o#####............",
    "..........####oooooooo#ooooooooooooooooo#o#o#oo###.###oooo#oooooooooooooo##ooooooo#o#####...........",
    ".........#####o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#####.#####o#o#o#o#o#o#ooooooo###o#o#o#o#####..........",
    ".........###oooooooo#ooooooooooooooooo#o#o#ooo###...###ooooooooooooooooooooo##ooooooooo####.........",
    "........####o#ooo#ooo#ooo#ooo#oooooo##o#o#o#o####...####o#o#o#ooo#ooo#ooooooo###o#ooo#oo####........",
    "........####oooooooooooooooooooooooo#ooo#o#oo####....###oooo#oooooooooooooooooo###ooooooo####.......",
    "........####o#o#o#o#oooooooooooooo##o#o#o#o#####.....#####o#o#o#o#o#o#o#ooooo#o#o###o#o#o####.......",
    "........####ooooooooooooooooooooo##ooo#o#ooo###.......###ooooo#ooooooooooooooooooooooooooo###.......",
    ".......####oo#ooo#oooooooooooooo##ooo#o#o#o####.......####ooo#o#o#ooo#ooooooooooo#ooo#ooo####.......",
    ".......###oooooooooooooooooooo###ooo#o#ooo####.........####ooooo#oooooooooooooooooooooooo####.......",
    "......####o#o#ooo#o#ooooooooo###o#o#o#o#o#####..........####o#o#o#o#o#o#ooooooo#o#o#o#o#####........",
    "......####oooooooooooooooooo##oooo#o#o#oo####...........####oooooo#oooooooooooooooooooo####.........",
    "......####ooo#ooooooo#ooo#o###ooo#o#o#oo####.............#####ooo#ooo#ooo#ooooooooooo#####..........",
    ".......###oooooooooooooooo##oooooo#o#oo####...............####oooooooo#ooooooooooooooo####..........",
    ".......#####o#o#ooo#o#o#o###o#o#o#o#o#####.................#####o#o#o#o#o#o#o#ooooo#o#####..........",
    ".......####ooooooooooooo##oooooo#o#oo####...................####oooooooooooooooooooooo####..........",
    "........####o#ooo#ooo#o###ooo#o#o#oo####.....................#####ooo#ooo#ooooooo#ooo#####..........",
    ".........#####ooooooooo#oooooo#ooo#####.......................####oooooooooooooooooooo###...........",
    "..........########o#o#o#o#o#o#o#######.........................#####o#o#o#o#ooo#o#o#o####...........",
    "...........######oooooooooo##########...........................#####ooooooooooooooo####............",
    ".............#####ooo#ooo#o########..............................######oo#ooo#ooo#o####.............",
    "...............###oooooooo#######.................................####################..............",
    "...............#####o#o######.......................................#################...............",
    "................############.........................................###############................",
    ".................##########.............................................####..####..................",
    "..................########..........................................................................",
    "....................####............................................................................"
  ] };

  const ruffle = { x: 11, y: 28, rows: [
    "..........................##########.............................",
    "........................###############..........................",
    ".......................#################.........................",
    "......................#####o#o#o##########.......................",
    ".....................######################......................",
    "....................#####o######o######o####.....................",
    "...................#########o#o#o#o#o########....................",
    "...................#######ooooooooooooo#######...................",
    "..................########o#ooooooooo#o########..................",
    "..................###o##ooooooooooooooooo##o####.................",
    ".................#######o#ooooooooooooo#o#######.................",
    ".................######ooooooooooooooooooo#######................",
    ".................#######o#ooooooooooooo#o#########...............",
    "................######ooooooooooooooooooooo##o####...............",
    "................######o#o#o#ooooooooo#o#o#o###o####..............",
    "................###o##oo###ooooooooooo###oo##o#o####.............",
    "...............#######o#####o#o#o#o#o#####o##########............",
    "..............#######oooo###ooooooooo###oooo###o#o######.........",
    ".............#####o###o#o#####o#o#o#####o#o###o###o#######.......",
    "...........######o#o##oooo####ooooo####oooo##o#o#o#o########.....",
    ".........#############o#o#o###o#o#o###o#o#o##################....",
    ".......########o#o#o##oooooo###ooo####ooooo##ooo#o#o#o#o######...",
    "......########o###o#####o#o#####o#####o#o#####o#o#o###o########..",
    ".....######o#o#o#o#oo##oooooo###o###oooooo###ooooo#o#o#o#o#o####.",
    "....##############o#o###o#o#o#######o#o#o###o###o#o#############.",
    "...####o#o#o#o#ooooo#o##oooooo#####oooooo####o#####o#o#o#o#o#####",
    "...###o###o###o#o#o###o###o#o#o###o#o#o###o#o#######o#o###o######",
    "..#####o#o#o#ooooo###oo###oooooo#oooooo####ooo#o#ooo###o#o#o#o###",
    "..############o#o#####o#####o#o#o#o#o#######o#o#####o############",
    "..#####o#o#ooooo###ooooo#o######o######oo##oooo##o#ooo#o#o#o#o###",
    "...###o###o#o#####o#o#o###o###########o#o###o#o###o#o#####o######",
    "...####o#oooo##o#o#ooo###oooo##o#ooo#ooooo#ooooo#o#ooo#o#o#o#####",
    "..########o#######o#o#####o#####o#o###o#o###o#o#####o###########.",
    ".####o#o#ooo#o#o#oooo##o#ooo###oooo##oooo##ooooo#o#ooo#o#o#o###..",
    "######o###o###o###o###o#o#o###o#o#o###o#o#o#o#o###o#o#####o####..",
    "#####o#o#ooo###ooooo#o#oooo##o#ooo#o#oooo##oooo##o#ooo########...",
    "##########o#o###o#o#####o#o#####o#####o#####o#o#####o#o######....",
    "###o#o#o#o#o#o#oooo##o#ooo###ooooo#o#ooo###oooo##o#o#o#o####.....",
    "######o###o###o#o#o###o#o#####o#o#####o###o#o#o###o###o#####.....",
    "#####o#o#o#o#o#oooo##o#ooo#o#oooo##o#ooo#o#oooo##o#o#o#o####.....",
    ".###############o#o#####o#####o#o#####o#####o#o#############.....",
    ".####o#o#o#o#o#o#ooo#o#ooo#o#oooo##o#ooo#o#o#ooo#o#o#o#o####.....",
    "..####o###o###o###o###o#o#####o#o#o###o###o###o###o###o####......",
    "...####o#o#o#o#o#o#o#o#ooo###oooo##o#ooo###o#o#o#o#o#o####.......",
    "....####################o#o###o#o#####o#o################........",
    ".....##########o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o####.........",
    "......########o###o###o###o###o#o#o###o###o############..........",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "............#########################################............",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#########..............",
    "..............########o###o#######o###o#######...................",
    "...............##############################....................",
    "................############################.....................",
    "..................###########.############.......................",
    ".....................######......#######........................."
  ] };

  const bud = { x: 83, y: 17, rows: [
    "..........########............",
    "........############..........",
    ".......##############.........",
    "......######o#o#######........",
    ".....####oooooooooo####.......",
    "....####o#o#o#o#o#o#####......",
    "...####oooooo######oo####.....",
    "..####o#o#o###o#o#o#o#####....",
    "..###oooooo##oooooooooo###....",
    ".#####o#o#o#o#o#o#o#o#o####...",
    ".###oooooo#ooooooooooooo###...",
    "####o#o#o###o#o#o#o#o#o#####..",
    "####ooooo#oooooooooooooo####..",
    "####o#o#o#o#o#o#o#o#o#o#o###..",
    "###oooooo#ooooooooooooooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o####.",
    "###oooooo#ooooooooooooooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o####.",
    "###oooooo#oooooooooooooooo###.",
    "####o#o#o#o#o#o#o#o#o#o#o####.",
    "###oooooo#ooooooooooooo#oo###.",
    "####o#o#o#o#o#o#o#o#o#########",
    "####ooooo#ooooooooooo#########",
    "####o#o#o#o#o#o#o#o###########",
    ".###oo####oooooooooo#####o####",
    ".#########o#o#o#o#o###########",
    ".##########oooooooo#####oo####",
    "..##########o#o#o#######o#####",
    "..####o#####oooooo#####ooo###.",
    "...###o#######o#o#######o####.",
    "...####oo#####ooo#####ooo####.",
    "....####o#######o#####o#o####.",
    "....####oo#####o######ooo###..",
    ".....###o#o###########o#####..",
    ".....####oo#########ooo####...",
    "......####o#########o#o###....",
    "......####oo########oo###.....",
    ".......#####o###########......",
    "........###oo#o###o####.......",
    "........####o#o#######........",
    ".........####oo######.........",
    "..........##########..........",
    "...........#######............",
    "............#####.............",
    ".............##..............."
  ] };

  const bloom = { x: -23, y: -23, rows: [
    ".......................#.......................",
    "...................#########...................",
    ".................#############.................",
    "................###############................",
    "...............#####ooooooo#####...............",
    "..............####ooo#ooo#ooo####..............",
    "..............###ooooooooooooo###..............",
    ".............#####o#o#o#o#o#o#####.............",
    "...........#.###ooooooooooooooo###.#...........",
    ".......#########o#ooo#ooo#ooo#o#########.......",
    ".....###########ooooooooooooooo###########.....",
    "....##############o#o#o#o#o#o##############....",
    "...#####ooooooo####ooooooooo####ooooooo#####...",
    "..####ooo#ooo#ooo###o#ooo#o###ooo#ooo#ooo####..",
    "..###ooooooooooooo##ooooooo##ooooooooooooo###..",
    ".#####o#o#o#o#o#o#####o#o#####o#o#o#o#o#o#####.",
    ".###ooooooooooooooo##oo#oo##ooooooooooooooo###.",
    ".###o#ooo#ooo#ooo#o#########o#ooo#ooo#ooo#o###.",
    ".###ooooooooooooo######o######ooooooooooooo###.",
    "####o#o#o#o#o#o#######oo##o#####o#o#o#o#o#o####",
    ".###ooooooooooo##o#ooooooooo#o##ooooooooooo###.",
    ".###o#ooo#ooo###o#ooooooooooo#o###ooo#ooo#o###.",
    ".###ooooooooo##o#ooooooooooooo#o##ooooooooo###.",
    ".#####o#o#o#o#####ooooooooooo#o###o#o#o#o#####.",
    "..###ooooooo###o#ooooooooooooo#o####oooooo###..",
    "..####ooo#oo##o#o#ooooooooooo#o#o#####ooo####..",
    "...#####oooo###o#ooooooooooooo#o############...",
    "....##########o###oooooooooo##o#####o######....",
    ".....########o#o#o#ooooooooo#o#o#o##oo####.....",
    ".....#####o###o#o#o#o#ooo#o#o#o#o##oo#####.....",
    ".....###oooo###o#o#o#o#o#o#o#o#o###oooo###.....",
    ".....###o#o###o###oo##o###o#ooo#####o#o###.....",
    ".....###oooo###o#o#ooo#o#o#ooo#o###oooo###.....",
    "....###oo#ooo###o#o#ooo#o#o#o#o###ooo#oo###....",
    ".....###ooooo##o#o#o#ooooo#o#o#o##ooooo###.....",
    ".....###o#o#o#####o###ooo#o###o###o#o#o###.....",
    ".....###ooooooo##o#o#o#o#o#o#o##ooooooo###.....",
    ".....#####ooo#oo####o#o#o#o####oo#ooo#####.....",
    "......###oooooooo######o######oooooooo###......",
    "......####o#o#o#o#o#########o#o#o#o#o####......",
    ".......#####ooooooo#########ooooooo#####.......",
    "........#######o###############o#######........",
    ".........#############...#############.........",
    "...........#########.......#########...........",
    "...............#...............#..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 23, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,spread=pulse(t,5,24,48,67),open=pulse(t,23,41,53,65);
    paint(foliage);
    paint(orchid);
    stretch(ruffle,43,36,.5+.5*spread,.53+.47*spread);
    paint(bud);
    if(open>0)stretch(bloom,0,0,open,.4+.6*open,97,34);
    if(spread>.6){
      disk(43,40,5);
      stroke(40,38,45,38,1,'o');
    }
    return canvas;
  };
})();
return cattleyas_mono;
},
function(){
const butterchurn_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const staves = { x: 4, y: 27, rows: [
    "...................................................#.................................................",
    ".....................................#############################...................................",
    "................................#######################################..............................",
    "............................###############################################..........................",
    "........................###########################o###########################......................",
    "......................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############....................",
    "...................########o####ooooooooooooooooooooooooooooooooooooooo####o########.................",
    "..................##########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########................",
    "................#########ooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..............",
    "..............#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####............",
    ".............#####o#oooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooo#o#####...........",
    "............#######o#######################################################################..........",
    "...........####o#ooooooooooooooooooooooo#####################ooooooooooooooooooooooooo#o####.........",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "..........###o#oooooooooooooooooooooo###########################oooooooooooooooooooooooo#o###........",
    ".........####o#ooo#ooo#ooo#ooo#ooo#o#############################o#ooo#ooo#ooo#ooo#ooo#o#o####.......",
    "........####oo#oooooooooooooooooooo###############################oooooooooooooooooooooo#oo###.......",
    ".......########o#o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o#o#o#o#######......",
    "......#####ooo#ooooo################################################################oooo#ooo####.....",
    "......###o###o#ooo#ooo#ooo#ooo#ooo#################################ooo#ooo#ooo#ooo#ooo#o#o######.....",
    "......######oo#oooooooooooooooooooo######oo#######################oooooooooooooooooooooo#oo#####.....",
    "......#######o###o#o#o#o#o#o#o#o#o#o#######o#####################o#o#o#o#o#o#o#o#o#o#o###o######.....",
    "......####o##ooo#oooooooooooooooooooo#########o#o#o#o#o#o#######oooooooooooooooooooooo#ooo##o###.....",
    "......###o#####o###ooo#ooo#ooo#ooo#ooo#########################ooo#ooo#ooo#ooo#ooo#o###o########.....",
    "......####o####oooo#################################################################oooo####o###.....",
    ".....######o#####o#o###o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o###o#o#####o####.....",
    ".....#####o#o#####oooo###ooooooooooooooooooooooooo#ooooooooooooooooooooooooooo###oooo#####o#o####....",
    ".....####o###o#o###o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o####oo#######....",
    "....########o#oo######oooooo####ooooooooooooooooooooooooooooooooooooooo####oooooo#######o#o######....",
    "...######################o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#########oo#########...",
    "...###o#o##################oooooooooo##############o##############oooooooooo######o###############...",
    "...####o#ooo#o###################o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####################oooo####...",
    "...###o#ooooooooo####################ooooooooooooooooooooooooooooo#####################ooooooo####...",
    "...####o#ooooo#ooooooo#o###########################o###############################oo#oooooooo####...",
    "...###o#o#oo#####oooooooooo#o##################################################oooo#####ooo#o#####...",
    "...####o#o#o##o##ooooooooooooooo#o#o#o#################################o#oooooooooo##o###o#o#o####...",
    "...###o#o#o##ooo##o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooo##ooo###o#o#####...",
    "...####o#o#o##o##o#o#o#o#oooooo#ooooooooooooooooooooooooooooooooooooo#oooooooooo#o###o###o#o#o####...",
    "...###o#o#o#######o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooo#####ooo#o#o#o#o#####o#o#o#####...",
    "...####o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#ooooooooooooooooooooooooo###o###o#o#o#o#o#o###o#o#o#o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#####...",
    "....#######o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o########...",
    "....##########o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#############...",
    "....###############o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o##################...",
    "....####o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################ooo#o#####...",
    "....###o###o###########################o#o#o#o#o#o#o#o#o#o#########################o#####o#o######...",
    "....####o#o#o#o###ooo#######################################################o#o#o#o#o###o#o#o#####...",
    "....#####o###o###ooo#o#o###o#######################################o#####o#######o###o###oo#######...",
    "....####o#o#o####oooooooo#ooo###ooooooo#ooo#ooo#o###ooo#oo##ooo#ooo#o###ooo#o#o#o#o#o#####o#o#o###...",
    "...####o###o#####ooo#o#o###o#####o#o#o###o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o###o######oo######...",
    "...#####o#o#o#####ooo#oo##ooo###ooooo##oo#o#o#o#o###ooo#o#o#o#o#o#o#o###ooo###o#o#o#o#####o###o###...",
    "...######o###o###ooo#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o###o###o###o###oo##o####...",
    "...#####o#o#o####ooooooo#oooo###oooooo#oooo#ooo#o###ooo#o#o#ooo#ooo#o###ooo###o#o#o#o#####o###o###...",
    "...####o###o#####ooo#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o#o###o###o######oo######...",
    "...#####o#o#o#####ooo#oo##ooo###ooooo##oo#o#o#o#o###ooo#o#o#o#o#o#o#o###ooo###o#o#o#o#####o###o###...",
    "...######o###o###ooo#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o###o###o###o###oo##o#####..",
    "...###o#o#o#o####ooooooo#oooo###oooooo#oooo#ooo#o###ooo#o#o#ooo#ooo#o###ooo###o#o#o#o#####o###o####..",
    "...####o###o#####ooo#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o#o###o###o######oo#######..",
    "...###o#o#o#o#####ooo#oo##ooo###ooooo##oo#o#o#o#o###ooo#o#o#o#o#o#o#o###ooo###o#o#o#o#####o###o####..",
    "..#######o###o###ooo#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o###o###o###o###oo##o#####..",
    ".#########o#o####ooooooo#oooo###oooooo#oooo#ooo#o###ooo#o#o#ooo#ooo#o###ooo###o#o#o#o#####oo########.",
    "#################o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o#o###o###o#################",
    "####o#o############oo#oo##ooo###ooooo##oo#o#o#o#o###ooo#o#o#o#o#o#o#o###ooo###o#o#o#o#o#########o####",
    "###o#ooooo#o###############o#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o###o###o###########ooo#####",
    "####ooooooooo#o##################ooooo#oooo#ooo#o###ooo#o#o#ooo#ooo#o###ooo###############ooooooo####",
    "###o#ooooooooo#ooooo#o#########################o#####o#o###o#o#o######################oooooooooo#####",
    "####o#o#oooo#####oooooooo#o#o###################################################ooo#####ooooooo#o####",
    "###o#o#o#o#o##o##ooooooooooooooo#o#o#o###################################o#oooooooo##o##oo#o#o#o#####",
    "####o#o#o#o##ooo##ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo##ooo###o#o#o#o####",
    "###o#o#o#o#o##o##o#o#o#oooooooo#ooooooooooooooooooooooooooooooooooooo#oooooooooooo###o###o#o#o#o#####",
    "####o#o#o#o#######o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooo#####ooo#o#o#o#o#####o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#ooooooooooooooooooooooooo###o###o#o#o#o#o#o###o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o####",
    ".######o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o########.",
    ".###########o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#############.",
    ".################o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o##################.",
    ".#####o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#####.",
    ".######o###o###########################o#o#o#o#o#o#o#o#o#o#o###########################o###oo##o####.",
    ".#####o#o#o####oo#ooo#########################################################o#o#o#o#o#####o#o#####.",
    ".####o###o#####ooo#o#o#o#o#o#########################################o###oo##o###o###o######oo#####..",
    ".#####o#o#o####ooooooooooooo###oooooooooooo#ooo#o###ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#####o#o####..",
    "..#####o###o###ooo#o#o#o#o#o###ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o####oo###o###o###o###oo#####...",
    "...#####o#o####oo#ooo#ooo#oo###oo#ooo#ooo#o#o#o#o###ooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o####....",
    "....#####o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o###o###o###o##########.....",
    ".....##########ooooooooooooo###oooooooooooo#ooo#o###ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o########......",
    ".......########o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o###o###o###o######.......",
    "........#######oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "..........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o###o#########..........",
    "...........##########oooooooooooooooooooooo#ooo#o###ooo#ooo#ooo#ooo#ooo#o#o#o#o##########............",
    ".............############o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o###########..............",
    "................##############ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o##############................",
    "...................####################o#o#o#o#o#o#o#o#o#o#o#o####################...................",
    "......................########################################################.......................",
    "...........................###############################################...........................",
    "..................................#################################..................................",
    ".................................................####................................................"
  ] };

  const handle = { x: 30, y: -3, rows: [
    "......######################################......",
    "....##########################################....",
    "...############################################...",
    "..#######o###o###o###o###o###o###o###o###o######..",
    ".###o#o#ooooooooooooooooooooooooooooooooo#o#o####.",
    ".####o#ooooooooooooooooooooooooooooooooooo#o#o###.",
    "####o#ooooooooooooooooooooooooooooooooooo#o#o#o###",
    "#####ooooo###o###o###o###o###o###o###o###o###o####",
    "####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o###o###o###o###############o###o###o###o####",
    "####o#o#o###########o#o#o#o#o#o#######o#o#o#o#o###",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#######o###o###o###o###o###o###o###o###o######..",
    "...############################################...",
    "....##########################################....",
    "......#############ooooooooo#o##############......",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooo#o###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooooo###.................",
    "................###ooooo#o#o#o###.................",
    "................###ooooooooooo###.................",
    ".................####o#o#o#o####..................",
    ".................###############..................",
    "..................#############...................",
    "....................#########....................."
  ] };

  const butter = { x: 29, y: 34, rows: [
    ".........................#############............",
    "...........############################...........",
    "..........##############################..........",
    ".........################################.........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......###ooooooooooooooooooooooooooooo####.......",
    "......####o#ooooooooooooooooooooooooo#o#####......",
    ".....###ooooooooooooooooooooooooooooooooo####.....",
    "....####o#ooooooooooooooooooooooooooooo#o#####....",
    "...###ooooooooooooooooooooooooooooooooooooo####...",
    "..####o#ooooooooooooooooooooooooooooooooo#o#####..",
    ".###ooooooooooooooooooooooooooooooooooooooooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "####ooooooooooooooooooooooooooooo#######oooooo####",
    "##############o#o#o#o#o###########o#o#o#o#o#o#####",
    "####oooooooooo#############ooooooooooooooooooo###.",
    ".###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o####.",
    ".###ooooooooooooooooooo###oooooooooooooooo#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o######.",
    ".###oooooooooooooooooo###ooooooooooooooo#o#o####..",
    ".#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#######..",
    ".####ooooooooooooooooo###ooooooooooo#o#o#o#o####..",
    ".#####o#o#o#o#o#o#o#o#####o#o#o#o#o###o###o####...",
    ".####ooooooooooooooo####oooooooo#o#o#o#o#ooo###...",
    "..####o#o#o#o#o#o#o#######o#o###o###o###o#o####...",
    "..###ooooooooooooo##########oo#o#o#o#o#oo#####....",
    "..####o#o#o#o#o#o#o###########o###o#o########.....",
    "..###ooooooooooooo######.######o#ooo########......",
    "...#####o#o#o#o#o#####.....###############........",
    "....#######oooo######........###########..........",
    ".....###############...........#######............",
    ".......###########..............###...............",
    ".........#######..................................",
    "............###..................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 21, 1, 1);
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
    const t=frame%64,k=t%16,deep=R(10*(1-cos(k*PI/8))/2),lift=pulse(t,40,48,51,57);
    paint(staves);
    stretch(handle,54,45,1,1-deep/22);
    if(lift)stretch(butter,54,45,.35+.65*lift,lift,0,-R(19*lift));
    if(k>=6)for(const d of [-1,1]){
      const f=(k-6)/10;
      const x=54+d*R(11+34*f),y=45-R(sin(f*PI)*(d<0?20:13));
      disk(x,y,5);
      disk(x,y-1,3,'o');
      disk(x-8*d,y+6,3);
      disk(x-8*d,y+5,1,'o');
    }
    return canvas;
  };
})();
return butterchurn_mono;
},
function(){
const turnskip_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const player = { x: -1, y: 26, rows: [
    "..........................#..........................",
    "....................#############....................",
    ".................###################.................",
    "...............###########o###########...............",
    "..............######ooo#ooo#ooo#o######..............",
    "............######ooooooooooooooooo######............",
    "...........#####o#ooooooo#ooo#ooo#ooo#####...........",
    "..........####oooooooooooooooooooooooo#####..........",
    ".........####oooooooooooooo#ooo#ooo#ooo#####.........",
    "........####oooooooooooooooooooooooooooo#####........",
    "........###oooooooooo#ooo#ooo#ooo#ooo#ooo####........",
    ".......###oooooooooooooooooooooooooooooooo####.......",
    "......####ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o####......",
    "......###ooooooooooooooooooooooooooooooooo#o###......",
    ".....###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo###o###.....",
    ".....###oooooooooooooooooooooooooooooooooooo####.....",
    "....####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####....",
    "....###ooooooooooooooooooooooooooooooooooooo#o###....",
    "....###oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####....",
    "...###oooooooooooooooooooooooooooooooooooooo#o####...",
    "...###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###...",
    "...###oooooooooooooooooooooooooooooooooooooo#o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..###ooooooooooooooooooooooooooooooooooooooo#o#o###..",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####...",
    "...###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###...",
    "...###ooooo#oo#oooooooooooooooooooooooooo##o#o####...",
    "...###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####...",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....###ooooooooooooooooooooooooooooooooo#o#o#o###....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####....",
    ".....###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "......###ooooooooooooooooooooooooooo#o#o#o#o###......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######......",
    ".......####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    ".....########o#ooooooooooooooo#o#o#o#o#o########.....",
    ".....###########o###o#o#o###o###o###o#######o####....",
    "....#####o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#####....",
    "....####o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o####....",
    "....###o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o###....",
    "....####o#o#o#o#####o###o###o###o#####o#o#o#o####....",
    "....###o#o#o#o#o#####################o#o#o#o#####....",
    "....####o#o#o#o#o#o###############o#o#o#o#o#o####....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "......#########################################......",
    "......#########################################......",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....###ooooooooooooooooooooooooooooooooooooo###.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....####ooooooooooooooooooooooooooooooooooooo####....",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "..#################################################..",
    "..####o#o###################################o#o####..",
    ".####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#ooo#o#o#o#o#ooooooooooo#o#o#o#o#####",
    ".#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    ".......############o#o#o#o#o#o#o#o#############......",
    ".........####################################........",
    "............##############################...........",
    "................######################...............",
    "...........................#........................."
  ] };

  const next = { x: 66, y: 26, rows: [
    "..........................#..........................",
    "....................#############....................",
    ".................###################.................",
    "...............###########o###########...............",
    "..............#######o#o#o#o#o#o#######..............",
    "............######ooooooooooooooooo######............",
    "...........######ooooooo#o#o#o#o#o#o######...........",
    "..........####o#ooooooooooo#ooo#ooo#ooo####..........",
    ".........####o#ooooooooo#o#o#o#o#o#o#o######.........",
    "........####ooooooooooooooooooooooooooooo####........",
    "........###ooooooooooo#o#o#o#o#o#o#o#o#o#####........",
    ".......###ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###.......",
    "......#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "......###oooooooooooooooooooooooooooooooooo####......",
    ".....####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".....###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.....",
    "....###o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....###oooooooo#####oooooooooooooo#####oooo#o####....",
    "....###ooooooo#######o#o#o#o#o#o#o#####o#o#######....",
    "...###o#oooooo#######oo#ooo#ooo#o#######ooo#o#o###...",
    "...####o#ooo#o###ooo#o#o#o#o#o#o####ooo##o########...",
    "...###o#o#o#o####ooo##o#o#o#o#o#o###ooo#o#o#o#o###...",
    "...####o#o#o#o###ooo#o#o#o#o#o#o####ooo##o########...",
    "...###o#o#o#o#########o#o#o#o#o###########o#o#o###...",
    "...####o#o#o#o#######o#o#o#o#o#o#########o########...",
    "..####o#o#o#o#########o#o#o#o#o#o#######o#o#o#o####..",
    "...####o#o#o#o#######o#o#o#o#o#o#########o########...",
    "...###o#o#o#o#########o#o#o#o#o#o#######o#o#o#o###...",
    "...####o#o###o#ooo###o#o#o#o#o#o#oooo##o##########...",
    "...###o#o#o#o#######o#o#o#o#o#o#o#######o#o###o###...",
    "...####o#o#o###o###o#o#o#o#o#o#o#o#o#o#o##########...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....",
    "....####o#o#o#o#o#o#o###########o#o#o#o#o#o#o####....",
    "....###o#o#o#o#o#o#o#############o#o#o###########....",
    ".....###o#o#o#o#o#o#o###########o#o#o#o#o#o#o###.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#############......",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "......#########o#o#o#o#o#o#o#o##################.....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###.....",
    ".....############################################....",
    "....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####....",
    "....#######o###############################o#####....",
    "....####o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o####....",
    "....#############################################....",
    "....####o#o#o#o#o#########o#########o#o#o#o#o####....",
    "....###o###o###o###o###############o###o###o#####....",
    "....####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###.....",
    "....############################################.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "......#########################################......",
    "......#########################################......",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....###ooooooooooooooooooooooooooooooooooooo###.....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####ooooooooooooooooooooooooooooooooooooo####....",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..####o#######################################o####..",
    "..#####o#######################################o###..",
    ".###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "##############ooo####################################",
    "####o#o#o#o#o#o#ooo#o#o#o#o#o#ooooooooo#o#o#o#o#o####",
    ".######o###o###o###ooooooooooo#o###o###o###o###o####.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...###############################################...",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....##########o###o###o###o###o###o###o########.....",
    ".......#############o#o#o#o#o#o#o#o############......",
    ".........####################################........",
    "............##############################...........",
    "................######################...............",
    "...........................#........................."
  ] };

  const awake = { x: 12, y: 42, rows: [
    "....#..................#....",
    "..#####..............#####..",
    "..#####..............#####..",
    ".#######............#######.",
    ".###ooo#............###ooo#.",
    ".###ooo#............###ooo#.",
    ".###ooo#............###ooo#.",
    "#########..........#########",
    ".#######............#######.",
    ".#######............#######.",
    ".#######............#######.",
    ".#######............#######.",
    "..ooo##..............ooo##..",
    "..#####..............#####..",
    "....#..................#....",
    "............................",
    "..........#######...........",
    ".........#########..........",
    "..........#######..........."
  ] };

  const moon = { x: 31, y: -5, rows: [
    ".................##..................................",
    "...............#####.................................",
    "..............#######................................",
    "............##########...............................",
    "...........#####oo####...............................",
    "..........######o####................................",
    ".........####o#oo####................................",
    "........####o#o#o####................................",
    ".......####oooooo####................................",
    "......####o#o#o#o###.................................",
    ".....####o#ooo#oo###.................................",
    "....####o#ooooo#o###.................................",
    "....###oooooooooo###.................................",
    "...#####o#ooo#o#o###.................................",
    "...####ooooo#o#oo###.................................",
    "..####o#ooo#o#o#o###.................................",
    "..###ooooooo#oooo###.................................",
    ".#####oooo##o#o#o###.................................",
    ".####o#ooo#o#o#oo####................................",
    ".###o#o#o#o#o#o#o####................................",
    "####oooo#o#ooooooo###................................",
    "####o#o#o###o#o#o####................................",
    "####oo#o#o#ooo#ooo####...............................",
    "####o#o#o#o#o#o#o#o###...............................",
    "###ooooo#o#oooooooo####..............................",
    "####o#o#o###o#o#o#o####..............................",
    "###ooo#o#o#ooo#ooo#o####.............................",
    "####o#o#o#o#o#o#o#o#o####............................",
    "####oooo#o#ooooooooooo###............................",
    "####o#o#o###o#o#o#o#o#####...........................",
    "####oo#o#o#ooo#ooo#ooo#####......................#...",
    "####o#o#o#o#o#o#o#o#o#o######.................#####..",
    ".###oooo#o#o#oooooooooooo######.............########.",
    ".###o#o#o###o#o#o#o#o#o#o##########.....#############",
    ".####o#ooo#o#o#ooo#ooo#ooo#o####################o####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#################o#o###.",
    "..###ooooo#o#o#oooooooooooooooooo##########ooooo####.",
    "..####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...####ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....###ooooooo#o#o#o#ooooooooooooooooooo#o#o#####....",
    "....####o#o#o###o###o###o#o#o#o#o#o#o###o#######.....",
    ".....####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooooooooo#o#o#o#o#o#o#o#o#o#o#####........",
    "........####o#o#o#o#o###o###o###o###o#######.........",
    ".........######ooo#ooo#o#o#o#o#o#o#ooo#####..........",
    "..........######o#o#o#o#o#o#o#o#o#o#######...........",
    "...........#######ooooooooooooooo########............",
    "............##########o#o#o#o##########..............",
    "..............#######################................",
    "................###################..................",
    "...................#############....................."
  ] };

  const halo = { x: -30, y: -15, rows: [
    "......................#################......................",
    ".................###########################.................",
    "..............#################################..............",
    "...........###########ooooooooooooooooo###########...........",
    "........#########ooooooooooooooooooooooooooo#########........",
    "......########ooooooooooooooooooooooooooooooooo########......",
    ".....######ooooooooooooooooooooooooooooooooooooooo######.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooo#####....",
    "...#####ooooooooooooooo###############ooooooooooooooo#####...",
    "..#####oooooooooo###########################oooooooooo#####..",
    ".#####oooooooo#################################oooooooo#####.",
    ".####ooooooo###########...............###########ooooooo####.",
    ".###oooooo#######...........................#######oooooo###.",
    "###oooooo######...............................######oooooo###",
    "###ooooo#####...................................#####ooooo###",
    "###ooooo####.....................................####ooooo###",
    "###ooooo#####...................................#####ooooo###",
    "###oooooo######...............................######oooooo###",
    ".###oooooo#######...........................#######oooooo###.",
    ".####ooooooo###########...............###########ooooooo####.",
    ".#####oooooooo#################################oooooooo#####.",
    "..#####oooooooooo###########################oooooooooo#####..",
    "...#####ooooooooooooooo###############ooooooooooooooo#####...",
    "....#####ooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".....######ooooooooooooooooooooooooooooooooooooooo######.....",
    "......########ooooooooooooooooooooooooooooooooo########......",
    "........#########ooooooooooooooooooooooooooo#########........",
    "...........###########ooooooooooooooooo###########...........",
    "..............#################################..............",
    ".................###########################.................",
    "......................#################......................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 41, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,sleep=pulse(t,12,21,54,64),change=pulse(t,16,34,50,68);
    const y=R(11*sleep),x=R(25+67*change);
    paint(player,0,y);
    paint(next);
    if(sleep<.5)paint(awake,0,y);
    else{
      for(const u of [16,35]){
        stroke(u-5,51+y,u,53+y,1);
        stroke(u,53+y,u+5,51+y,1);
      }
      disk(26,61+y,2);
    }
    paint(moon,0,-9-R(9*sleep));
    paint(halo,x,20-R(20*sin(change*PI)));
    if(change===1)glint(110,18,6+R(2*sin(t*PI/4)));
    return canvas;
  };
})();
return turnskip_mono;
},
function(){
const webhook_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const port = { x: -27, y: -27, rows: [
    "...........................#...........................",
    "....................###############....................",
    "..................###################..................",
    "...............#########################...............",
    "..............#######oo####o#############..............",
    "............######ooooooo#o#o#o#o##########............",
    "...........#####oooooooooo#ooo#ooo#o########...........",
    "..........####ooooooo#o#o#o#o#o#o#o#o########..........",
    ".........####ooooooo#o###########ooo#ooo######.........",
    "........####o#ooo#o########o########o#o#o######........",
    ".......####o###ooo####ooooo#ooooo####o#o########.......",
    "......####o#########oo###########oo##############......",
    ".....####ooo######oo#######o#######oo######o######.....",
    ".....###ooooo####o######o#o#o#o######o####o#o#####.....",
    "....###oooooo###o####ooooooooooooo####o####oo######....",
    "...####oooo#o##o####o#o#o#o#o#o#o#o####o##o#o#######...",
    "...####ooooo##o###ooooo#########ooooo###o##o#o######...",
    "...###ooo#o###o###o#o#############o#o###o###o#o#####...",
    "..###ooooo###o###ooo###oooooo######ooo###o##oo###o###..",
    "..####ooo#o##o##o#o###o#o#o#o#######o#o##o##o#o######..",
    ".####ooo#o##o###oo###ooo#ooo#########oo###o##ooo######.",
    ".####oooo###o###o#####o###############o###o###o#######.",
    ".####ooooo##o##oo###ooo###############oo##o##o#o######.",
    ".####oooo###o###o###o#################o###o###o#######.",
    ".#####oo#o##o##oo#####################oo##o##ooo######.",
    ".#####o#o##o##o#o#####################o#o##o##o#o#####.",
    ".######ooo##o##o#######################o##o##o#o######.",
    "########o###o###o#####################o###o###o########",
    ".######o#o##o##oo#####################oo##o##ooo######.",
    ".#######o###o###o#####################o###o###o#######.",
    ".######ooo##o###o#####################o###o##o#o######.",
    ".#######o#o##o##o#####################o##o##o#o#######.",
    ".####o###oo##o###o###################o###o###oo##o####.",
    ".#######o#o###o###o#################o###o###o#o#######.",
    ".####o###o#o##o###oo###############oo###o##ooo###o####.",
    "..########o#o##o####o#############o####o##o#o########..",
    "..###o####oo####o####oo#########oo####o###oo#####o###..",
    "...#######o#o####o######o#o#o#o######o####o#o#######...",
    "...####o###oo#####oo#######o#######oo###o##o###o####...",
    "...#################oo###########oo#################...",
    "....###o#o#######o####ooooo#ooooo####oo######o#o###....",
    ".....###########o#o########o########o#o###########.....",
    ".....####o#o###ooo#ooo###########o#ooo#####o#o####.....",
    "......############o#o#o#o#o#o#o#o#o#o############......",
    ".......####o#o#####o#ooo#ooo#ooo#oo######o#o####.......",
    "........##############o#o#o#o#o#o##############........",
    ".........####o#o#o###################o#o#o####.........",
    "..........###################################..........",
    "...........######o#o#o#o#o###o#o#o#o#o######...........",
    "............###############################............",
    "..............#######o#o#o#o#o#o#o#######..............",
    "...............#########################...............",
    "..................###################..................",
    "....................###############....................",
    "...........................#..........................."
  ] };

  const light = { x: -16, y: -17, rows: [
    "................#................",
    "...........###########...........",
    ".........###############.........",
    ".......###################.......",
    "......######ooooooooo######......",
    ".....#####oooooooo#o#o######.....",
    "....####ooooooooooooooooo####....",
    "...####ooooooooooooooo#o#o####...",
    "...###ooooooooooooooooooooo###...",
    "..####oooooooooooooooooo#o#####..",
    "..###ooooooooooooooooooooooo###..",
    ".####ooooooooooooooooooo#o#o####.",
    ".###ooooooooooooooooooooooooo###.",
    ".####ooooooooooooooooooo#o#o####.",
    ".###ooooooooooooooooooooooooo###.",
    ".####ooooooooooooooooooo#o#o####.",
    "###ooooooooooooooooooooooooooo###",
    ".####ooooooooooooooooooo#o#o####.",
    ".###ooooooooooooooooooooooooo###.",
    ".####o#ooooooooooooooo#o#o#o####.",
    ".###ooooooooooooooooooooooooo###.",
    ".####o#o#ooooooooooo#o#ooo#o####.",
    "..###ooooooooooooooooooooooo###..",
    "..#####o#o#o#o#o#o#o#ooo#o#####..",
    "...###ooooooooooooooooooooo###...",
    "...####o#o#o#o#o#o#ooo#o#o####...",
    "....####ooooooooooooooooo####....",
    ".....######o#o#o#o#o#o######.....",
    "......######ooooooooo######......",
    ".......###################.......",
    ".........###############.........",
    "...........###########...........",
    "................#................"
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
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

  const { round:R, abs, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,points=[[54,22],[20,85],[90,85],[54,22]];
    for(let j=0;j<3;j++){
      const [x,y]=points[j],[u,v]=points[j+1];
      const point=f=>[R(x+(u-x)*f+4*f*(1-f)*[-16,0,16][j]),R(y+(v-y)*f+4*f*(1-f)*[-7,14,-7][j])];
      for(const [width,c]of [[10,'#'],[6,'o'],[j===1?3:4,'#'],[1,'o']]){
        for(let i=0;i<16;i++)stroke(...point(i/16),...point((i+1)/16),width,c);
      }
      if(floor(t/18)===j){
        const [px,py]=point((t%18)/18);
        disk(px,py,10);
        disk(px,py,7,'o');
      }
    }
    for(let j=0;j<3;j++){
      paint(port,...points[j]);
      if(abs(t-j*18)<=4||(j===2&&t>36))paint(light,...points[j]);
    }
    if(t>33&&t<44)glint(101,71,2*(5-abs(t-38)));
    return canvas;
  };
})();
return webhook_mono;
}
]);
