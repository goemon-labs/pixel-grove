window.pixelBatch("1571-mono",[
function(){
const loquat_mono = (() => {
  // びわ　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 6, y: 14, rows: [
    ".....................................................############............................................",
    ".................................................###################.........................................",
    "..............................................########################.......................................",
    "............................................############################.....................................",
    "..........................................#############o#o#o#o############...................................",
    "........................................###########oooooooooooooo##########..................................",
    "......................................###########o#o#o#o#o#o#o#o#o#o#########................................",
    ".....................................#########ooooooooooooooooooooo#oo########...............................",
    "...................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............................",
    ".................................########oooooooooooooooooooooooooooo#ooo#######.............................",
    "................................#########o#o#o###o###o###o###o#o#o#o#o#o#o########...........................",
    "..............................########ooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooo########..........................",
    ".............................########o#o###o###o###o###o###o###o###o###o#o#o########.........................",
    "............................#######oooooo#o#o#ooooooooooooooo#o#o#o#o#o#o#ooo#o######........................",
    "...........................######o#o#o#o#o#o#o#o#ooooooooooooooooo###o###o#o#o#o######.......................",
    "..........................######ooooooooooooooooooooooooooooooooooooo#o#o#o#ooo#o######......................",
    "........................#######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooooo##oo#o#o#o#####......................",
    ".......................#######ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.....................",
    "......................#######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####....................",
    ".....................######oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...................",
    "....................#######o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#######..................",
    "...................######ooooooooooooooooooooooooooooooooooooooo#oooooooooooooooo#ooo#######.................",
    "...................######o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######.................",
    "..................#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo######................",
    ".................######o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######...............",
    "................#####oooooooooooooooooooooooooooooo#ooooooooooooooooooooooooo#ooooooo#ooo#####...............",
    "...............######o#ooo#ooooooooooo#ooo#ooo#ooo##oo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####..............",
    "...............#####ooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#ooooooo#ooo####..............",
    "..............#####o#ooooooooooooooo#ooo#ooo#ooo#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######.............",
    ".............#####oooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooo#ooo#ooo#ooo#oo#####............",
    "............#####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#####...........",
    "...........######o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo######..........",
    "..........#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#####.........",
    ".........####o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o######........",
    "........#####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#####.......",
    ".......####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o######......",
    ".....######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####......",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#ooo#ooo#ooo#ooo#o#o#####.....",
    "....#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o######....",
    "....#####o#o#o#ooooo#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######....",
    "...#####oooooooooooooooooo#ooooo#oooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o####....",
    "...######o#o#o#ooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#####...",
    "..#####o#o#o#o#ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "..#####ooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o######..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########..",
    ".#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo##o#o#o#o#ooo#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o########.",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo##oo#o#o#o#ooo#o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o############.",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o##############.",
    "#####oo#ooo#ooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    "####o#o#o#ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############",
    "#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############",
    "######o#o#ooo#ooo##oooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#######",
    "#####oo#o#o#ooo#oo##ooooooooooooooooooooooooooooo###ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#o###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    ".#####ooo#o#o#ooo#ooo#ooooooooooooooooooooooooo#o#o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".####o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o###o#o#o#o#o#o#o###o###o#########o#o######.",
    ".#####o#o#o#ooo#ooo#o#o#ooo#ooooooooooooo#o#o#o#####o###o#o#o#########o#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    ".######o###o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o##o######o###########o#o#o#o#o#o#o#o#o#o#o#########o########.",
    "..####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###ooo#o#####o#o#o###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo######oo######o#o#o#o#o#o###o###o###########o#########..",
    "..######ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######o##oooo#o#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o####..",
    "...####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###########oo##########o#o#o#o#o#o#o#o#o#o#o#########o###########..",
    "...#####o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#####o#o#############o#######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####...",
    "...######o#o#o###o#o#o#o#o#o#o#o#o#o###################################o#o#o#o###o###########o#o#o########...",
    "....#####oo#o#o#o#o#ooo#ooo#ooo#o#o#o###o###o###############ooo#o#######o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####...",
    "....#####o#o###o###o#o#o#o#o#o#o#o#o###########################o#oo########ooo#o#o#o#######o#o#o#########....",
    ".....#####ooo#o#o#o#o#ooo#ooo#o#o#ooo#o#o#########o#########################o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....######o#o###o###o#o#o#o#o#o#o#ooo#o#o#o#o#o###o#########################o###o#######o#o#o##########.....",
    "......######ooo#ooo#o#o#ooo#ooooooo#o#ooooo#ooo#o##oo#####o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".......######o#o###o###o###o#o#o#o#o#o#ooooo#o#o#########o#o#o#ooo#o#o#o#o#o#o#o#######o###o###########......",
    ".......#####o#ooo#ooo#o#o#ooo#ooooooooooo#ooooooo###o###o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "........#####o###o###o###o###o#o#o#o#o#o#o#o#ooooo#####ooooo#o#o#o#o#o###o###########o###o############.......",
    "........######o#o#o#ooo#o#o#o#o#ooo#ooooooooooooooo###ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".........######o#o#o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o#############........",
    "..........######o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...........######o###o###o###o###o###o###o#o#o#o#o#o#o###o###o###o###o###########o###o#############..........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    ".............######o#o#o###o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#######o###o###o#############............",
    "..............########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    "...............##########o###o#o#o###o###o###o###o###o###o###o#######o###o###o###o#############..............",
    ".................#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "..................#######o#o#o#o###o#o#o###o###o###o###o###o###o###o###o###o###o#############................",
    "...................#########o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    ".....................########o###o###o###o#o#o#o#o###o###o###o###o###o###o################...................",
    "......................##########o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....................",
    "........................###############o###o###o###o###o###o###o###o###################......................",
    "..........................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############........................",
    "............................#########################o###o#########################..........................",
    "..............................####################o#o#o#o#######################.............................",
    ".................................#############################################...............................",
    "....................................######################################...................................",
    "........................................##############################.......................................",
    ".............................................###################............................................."
  ] };

  const stem = { x: 52, y: -1, rows: [
    ".........#########.....",
    ".......############....",
    "......##############...",
    ".....####o#o#o#o#####..",
    "....###ooooooooooo###..",
    "...####o#ooo#o#o#o####.",
    "...####oo#ooo#ooo#####.",
    "....#####o#o#o#o######.",
    "....##############o###.",
    "....##################.",
    ".....###o#o#oooo##o####",
    ".....####o###o###o#####",
    ".....#####o#ooo###o####",
    ".....########o#########",
    ".....#####o#ooo###o####",
    ".....####o###o###o#####",
    ".....#####o#ooo#o#o####",
    ".....######o#o########.",
    ".....###o#ooooo#o#o###.",
    ".....####o#o#o###o####.",
    "....####o#ooooo#o#o###.",
    "....#######o#o########.",
    "...#####ooooo#o#o#####.",
    "..#######o#o#o###o####.",
    ".#####o#ooo#o#o#o#o###.",
    "#######o#o############.",
    "####o#o#o#o#o#o#o#o####",
    "#####o###o###o###o#####",
    ".#####o#o#o#o#o#o#####.",
    "..###################..",
    "...#################...",
    "....###############....",
    "......###########......",
    "............#.........."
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
    const t=frame%58;
    const rock=pulse(t,4,15,19,31)-.45*pulse(t,30,36,38,47);
    const drag=sin((t-3)*PI/29);
    rotate(fruit,58,110,-.147*rock,R(5*rock));
    paint(stem,0,0,(x,y,c)=>dot(x-R(8*rock)+R(drag*.18*(y-26)),y-R(2*rock),c));
    return canvas;
  };
})();
return loquat_mono;
},
function(){
const lychee_mono = (() => {
  // ライチ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const flesh = { x: 12, y: 8, rows: [
    ".........................................###############.........................................",
    "...................................###########################...................................",
    "................................#################################................................",
    ".............................#######################################.............................",
    "...........................###########################################...........................",
    ".........................#############ooooooooooooooooooooo#############.........................",
    ".......................###########oooooooooooooooooooooooooooo############.......................",
    ".....................##########ooooooooooooooooooooooooooooooooooo##########.....................",
    "...................##########ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo##########...................",
    "..................########ooooooooooooooooooooooooooooooooooooooooooooo########..................",
    ".................#######oooooooooooooo#ooooooooooooooo#ooo#ooooooo#ooo#oo#######.................",
    "...............#######ooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...............",
    "..............#######ooooooooo#o#ooooooooooooooooooo#ooo#ooo#o#o#ooo#ooo#ooo#######..............",
    ".............#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.............",
    "............######oooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#######............",
    "...........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "...........######ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#######..........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.........",
    ".........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#######........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    ".......######ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo#o#o#o#o######.......",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#o#o#####......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".....#####oo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o######.....",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#####....",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    "...######ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#o#o######...",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#####..",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####..",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooooo#o#o#o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".#####oo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#o#o#####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    ".####ooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooo#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####",
    "#####ooooooooooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####",
    ".####o#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#ooooo#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#ooooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o####",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######",
    ".######ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#####.",
    ".#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#####.",
    "..#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#####.",
    "..#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o######..",
    "...####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#####...",
    "....#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#####...",
    ".....####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o######....",
    "......#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#####.....",
    ".......######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......######oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#####.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o######........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "...........#####ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######.........",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "............#######oo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######...........",
    ".............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............",
    "...............######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    ".................#########ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "..................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...................",
    "........................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....................",
    ".........................##############o#o#o#o#o#o#o#o#o#o#o#o#############......................",
    "...........................#################o#o#o#o#o#o#o################........................",
    "..............................#########################################..........................",
    ".................................###################################.............................",
    "....................................#############################................................",
    ".........................................###################....................................."
  ] };

  const skin = { x: 3, y: 41, rows: [
    "...........................................................................................................#........",
    ".........##....................................................................................###.......#####......",
    ".......######................................................................................#######....#######.....",
    "......#########.............................................................................#########..########.....",
    "......###########..........................................................................###########.#########....",
    ".....##############.......................................................................######################....",
    ".....####o################..............................................................#######o#o#########o#####...",
    "....#############################...............................................#################################...",
    "....#####o#o#o#####################...........................................###############o#o#o#o###o#########...",
    "...#################################.........................................#######################o#ooooo######...",
    "...####o#o#o#o#o#o###################.......................................###############o#o#o#o#ooo#o#o#o#####...",
    "..####################################.....................................#######################o#o#o#o#o#######..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o########...#####..........................#####o#o#o#o#o#o#####o###o#o#o##########..",
    "..################################################.......................###################o#######o#####o#######..",
    ".######o#o#o#o###o#o#o#o#o#o#o#o#o#################.....................#####o#o#o#o#o#o#o#ooo###o#o#o###o#o######..",
    ".####################################################...........###....###################ooooo#########o#o#o######.",
    ".######o#o#o###oo####o#o#o#o#o#o#o#o#o#################......########.#####o#o#o#o#o#o###ooo#ooo###o###o#o#o#o#####.",
    "..##########o#ooooo###########o#o#######################..##############################ooo#o#o#o#######o#o#o#o####.",
    "..#####o#o#ooooooooo#o#####o#ooooooooooo#o#ooooo#o#######################o#ooo#####o#o#o#o#o#o#########o#o#o#o#o###.",
    "..##########o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o###########################o#o#o#######o#o#o###o#######o##########.",
    "...####o####oo#o###o###ooo###o#o#ooooooooooooooooooo###########o#o#o###o#ooooooooo###o###o#####ooooo###o#o###o#o###.",
    "...#######o#######o###o#o#o#############o#o#o###o#o#o###########o#o#####o#o#ooo#o#o#####o#o###ooo#o#o###o#o#o#####..",
    "...####o#ooo##oooo###oooooooo##o##oo#####o#o#o#o#ooooo#o#o###ooooooooo#ooooo#ooo#ooo###o#####o#o#o#o#o############..",
    "..######ooooo#########o#o#o#o###o#ooooo###########o#o#o###o#o#o#o#o#o#o#o###o#o#################o#################..",
    "..#####ooo#ooo###o#####ooo#ooo#ooo#ooo#o#o#o#######ooooooooooooo#oooooooo##o#o###o#o#####o#o#o#o###o#####o#o#####...",
    "..####ooo#o#o#o#########o#####o#o#o#o#o#######o#o#####o#o#o#o###o#o#o#o#o###o#o#o#############o#o#o###o##########...",
    ".####ooo#ooo#oo####o#o#####oo##o#ooo###o#####oooooo##o#ooooooo###ooo###############o###o###########o#ooo###o######..",
    ".#####o#o#o###o###ooooo###o#####o#####o#####ooo#o#o#####ooo#ooo#o#o###o#o###########o#ooooo#########oo#oo#########..",
    ".######oo###oo##oooooo#oo####o##oo#ooo#####ooo#ooo#o###ooo#ooo###o#o#o#####o#o#o#o#ooo#o#o#o#o#o###ooo#ooo###o####..",
    "######o#o#o#o###o#o#o#o#o###################o#o#######o#o#o#o#o###################o#o#o#o#o#######oo##o###o########.",
    "#####o###########ooo#########ooo#####o#o#o###o###ooo###o#ooo#############o###o#o###o#o#o#########o#o#o#o###########.",
    "##################o###o#o###ooooo#############o#o#######o###############o#o#########o#######o#######o###############",
    ".####o#o#o#o#######ooo#####ooo#ooo###o#o###o#######o#######o###o#######o#o#o###o#o#o#o#o#o#ooooo###o#####ooooo######",
    ".#############o#o#########o#o#o#o#o#####o#ooo#########o#####o#ooooo###o#o#o#o############oo###o###o#####o#o###o#####",
    "..#####o#o###oooooo####o##oo#oo###o##o###ooooo###o#o#ooooo#ooo#o#o#o###o#o#o#o###o#o###o#o#o#o#o#######o#o#o#o#o###.",
    "..##########ooo#o#o#######o#o###o#o#####ooo#ooo###ooo#o#o#o#o#o#o#o###o#o#o#o#o#########o###o###o##################.",
    "...####o###o#o#o#o#o########oo#oo######ooo#o#o#o#o#o#o#o###o#o#o###o###o#o#########o#o###o#####o###o#o#o#o###o#o###.",
    "...#########o#o#########o#############o#o#o#o#o###o#o#o#####o#####o###o#o###o#############o###o###########o#######..",
    "...####o#########ooo#ooooooo#####o#####o#ooo###o##oo#####o#o#o#o#o#####o#o#o###o#o###o#o#########o################..",
    "...#######o#####o###ooo#o#o#o###########o#####o###o#o#o#o######################oooo#############o#o##############...",
    "..#####o#ooooo#####o#o#o#o#o###o###o###o#o#o#o#####################o###o#####ooo#o#o###o#o#o#ooo#o#o#o#o#o#o#####...",
    "..####ooo#o#o#o#####o#o#o###o###o#ooo#############################o#o#######o#o#o#o#o#########o###o###############..",
    "..###o#o#o#o#o###o###oo###oo#####ooooo#########o#o###o#o###o#####o#o#o###o###o#o#########o###o#o#o#######o#o######..",
    "..####o#o#o###o#######o#o#o#####ooo#ooo#######ooooo#####o#ooooo#o#o#o#o#####o#####################################..",
    "...####o#####o#####o###########ooo#o#o#o#o###ooo#o#o###ooo#o#o###o#o#o#o#####o#o#o###o#o###o#o#o#o###o#####o######..",
    "...###o#o#o#o###o#ooo#########o#o#o#o#o#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#############o#o###########o#o##########...",
    "....#############ooooo###o#o###o#o#o###o#####o#o#######o#o#o#####o#o###############o#o#o#o###o###ooo#o#o#o#######...",
    ".....###########ooo#ooo#########o#####o#####o#o###o#o###o#####o#o###########o#######o###o#######################....",
    ".....######o###ooo#o#o#o#o#o#######o#o###o###o#o#o#####o#o#o#o###o#o#o###ooooo#####o#o#o#o#o#####o#o#o###o#####.....",
    "......########o#o#o#o#o#######o#########################################ooo###o#######o#######################......",
    "......#####o###o#o#o###o###o#ooooo###o#o###o###########o###############o#o#o#o#o###o#o###o#######o#o#o#o#####.......",
    "......##########o#####o###ooo#o#o#o#####o#oooo######o###########o#######o###########o###o###################........",
    ".......####o#o#o#o#o#o###o#o#o#o#o###o#ooo#o#o#o###o#o###o###ooooo###o#o#o###o#o#########o#ooooo#######o####........",
    ".......###################o#o#o###o###o#o#o#o#o###o#o#o#####ooo###o#######o###############o#################........",
    ".......####o#o#o#####o#o###o#####o#####o#o#o###o#o#o#o#o###o#o#o#o#o###############o#o#o#o#o#o#o###o#o######........",
    ".......#####################o#o#o#######o#########o#o###o###o##############################################.........",
    "........#####o#o#o#o###o#o#########o###o#o#o#o###o#o#o#o#o#o#o###o#o###o#o#o#o#ooo###o###o#####o###o#o#####.........",
    "........##############ooooo#######################o#o#########o###############o###o#######################..........",
    ".........######o#o###ooo#o#o###o###o#o#######o#o#o#o###o#o#########o#o###o###ooo#ooo###o#########o########..........",
    "..........##########o###o###o######oooo#############o###############o#o##################################...........",
    "...........######o###o#o#########ooo#o#o###o###o#################ooo#o#o###o#o#o#o#o#######o#o#o########............",
    "............########o#o###o#o#####o###o#######o#o#########o#######o###o#######o#######################..............",
    ".............########o#o#o#######o#o#########o#o#o###o#o#ooooo###o#o#########o#######ooooo###o######................",
    "..............##################o#######o###o#o#o#o####oo###o#######################o##############.................",
    "..............#######o#####o#o###o#o#o#######o#o#o#o#o#o#o#o#o###o#o#o#####o#######o#o#o#o#o######..................",
    "...............###############################o###o###o###o###o###################################..................",
    "................#####o#o#o#o#o#o#o#####o#o###o#o#######o#####o###o#####o#o#######o#o#o###o#o#####...................",
    ".................###################################o###o###o####################################...................",
    ".................######o#o#o#o#o#o#o#o#o#######o#o#############o###o#o#o#o#ooooo################....................",
    "..................########################o###########o###################o####################.....................",
    "...................##########o#o#o#o#o###ooooo#####ooooo#####ooooo###o#o#o#o#o#o###o#########.......................",
    "....................####################o#########o########################################.........................",
    "......................###########o#o###o#o#o#o###o#o#o#o###ooo#o#o#o#o###o#####o########............................",
    "........................##################o#######o####################################.............................",
    "...........................########o#o#o#o###o#o#o#o###o###o#o#o###o###o##############..............................",
    "..............................#######################################################...............................",
    "...............................################o#########o#o#o#o#o##################................................",
    "................................##################################################..................................",
    ".................................##########################################.........................................",
    "...................................######################################...........................................",
    "..........................................############################..............................................",
    ".............................................#######.......########.................................................",
    "...............................................###.................................................................."
  ] };

  const edge = { x: 9, y: 39, rows: [
    "................................................................................................#.........",
    ".........##....................................................................................###........",
    ".....#######..................................................................................#####.......",
    "...##########.......................................................................##.......#######......",
    "..############.....................................................................#####....#########.....",
    ".#######o#o####........###........................................................########.###########....",
    "###o#o#o#o#o####..#########......................................................##############o#o#####...",
    "####o#o#o#o#o###############....................................................####o#o#######ooo#o#####..",
    ".####o#o#ooo#o###############..................................................####o#o#o#####ooooo#o#####.",
    ".#####o#ooo#o#o#####o#o#o#####................................................####o###o###o###ooo#o#######",
    "..###o#o#ooooo#o#o#o#o#o#o#####............................................######o#ooooo#o#ooooooooo#o####",
    "..####o#o#ooo#o#o#o#o#ooo#o#####.......................................#########o#ooooooo#ooooooo#o#o####.",
    "...####o#o#ooooo#o#ooooooooo#####....................................##########ooooooooooooooooo#o#o#####.",
    "...#####o#o#o#ooo#ooooo#ooo#o###########............................##########o#o#ooo#o#o#o#o#o###o#####..",
    "...####o#o#o#o#ooooooooooooooo###########..........................######o#o#ooooooooooooooo#o#o#o#o####..",
    "....####o#o#o#o#o#ooo#ooo#ooo#o###########........................####o#o#o#o#ooo#ooo#ooo#o#o#o#o#o####...",
    "....#####o#o#######o#ooooooooooo#o#o#o#####......................####o#o#o#ooooooooooo#o#o#o#o#o#o#####...",
    ".....###############o#o#o#o#ooo#o#o#o#o#####.....................#####o###o#o#o#o#o###o###o###o###o####...",
    "......###############o#o#o#ooooooo#o#o#o####....................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o####....",
    ".......########..#####o#o#o#o#ooo#o#o#o#o###...................#####o#o#o#o#o#o#o#o#o#o#o#o##########.....",
    "........###.......###o#o#o#o#o#o#o#o#o#o#####.................#####o#o#o#o#o#o#o#o#o################......",
    "...................#####o#o#o#o#o#o#o#o#o#####................####o###o###o#######o################.......",
    "....................#######o#o#o#o#o#o#o#o####...............####o#o#o#########o#o#o############..........",
    ".....................#########o#o#o#o#o#o#o####.............####o#o#############o#o######.................",
    ".......................############o#o#o#o#####.............###################o#o#####...................",
    "..........................##############o#o#####.............############...######o####...................",
    ".............................###################..............########......#####o####....................",
    ".................................##############................###...........###o####.....................",
    ".....................................#########...............................########.....................",
    "..........................................###................................#######......................",
    "..............................................................................#####.......................",
    "...............................................................................###........................",
    "................................................................................#........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 16, 1, 1);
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
    const rise=pulse(t,3,15,18,30)-.18*pulse(t,29,33,34,40);
    paint(flesh,0,-R(9*rise));
    stretch(skin,60,98,1+.055*rise,1);
    stretch(edge,60,60,1+.12*rise,1,0,R(2*rise));
    return canvas;
  };
})();
return lychee_mono;
},
function(){
const olive_mono = (() => {
  // オリーブ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 1, y: 2, rows: [
    ".................................................................................#########.................................",
    "..........................................................................#####################............................",
    ".......................................................................###########################.........................",
    "....................................................................#################################......................",
    "................................................................#######################################....................",
    "..............................................................###############o#o#o#o#o#o#o#o#############..................",
    "............................................................##############o#o#o#o#o#o#o#o#o###o###########.................",
    "..........................................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...............",
    "........................................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########..............",
    "......................................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    "....................................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########............",
    "..................................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "................................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########..........",
    "...............................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    ".............................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####o###o###o#######.........",
    "............................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#ooooo#o#o#o#o#o#o#####........",
    "..........................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######.......",
    ".........................................########o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#######o#ooo#o#o#o#o#o#######......",
    "........................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####################o#o###o##########......",
    "......................................#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o###############ooo#o#o#o#o#o######.....",
    ".....................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################o#o#o###o#########.....",
    "....................................#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o####oo###o###o#o#o#o#o#o#o#####....",
    "...................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################oooooo##########o############....",
    "..................................#######ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o###o###oooooooo####o#o#o#o#o#o#o######...",
    "................................########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o###o#######ooooo#ooo#######o###o###########...",
    "...............................########ooo#ooo##oo#ooo#ooo#ooooooooooooo#o#o#o#o###o#o##oooooo#oo##o###o#o#o#o#o#o#o#####..",
    "..............................######o#o#o#o#o#####o#o#o#o#o#ooo#ooo#ooo#################o#o#o#o#o#########o##############..",
    ".............................######o#ooo#ooo#oo##ooo#ooo#ooooooooooooooo#o#o#o#o#####o#########o#######o#o#o#o#o#o#o#####..",
    "............................######o#o#o#o#o#o#ooo#o#o#ooo#ooooooo#ooo#o#o###o###o#########o#o#o#########o###o#############.",
    "...........................######o#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#o#o#o#o###o#o#########o###o#o#o#o#o#o#o#o######.",
    "..........................######o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooo#o#o#o#o###############################o###############.",
    ".........................######o#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o#o#o###o###o###o###o###o#o#o#o#o#o#o#o#o####.",
    "........................######o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#o#o#o#o#o#o###o###################o###o###o##############",
    ".......................######o#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#######o#######ooo#o#o#o#o#o#o#o#######",
    ".......................#####o#o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#######################o#o###o################",
    "......................#####o#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#######o#ooo#o#o#o#o#o#o#o#o#o#####",
    ".....................#####o#o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o###o##################",
    "....................#######ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o###o#o#o#o#o#######",
    "....................######o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o####################",
    "...................######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o###o#o#o#o#o#o#####",
    "..................######o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo################",
    ".................######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######",
    ".................#####o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####################",
    "................#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...............#####o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##################",
    "...............######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..............######o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##ooo###################",
    ".............######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".............#####o#o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######################",
    "............#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "...........#####o#o#o#o#o#o#o#o#ooooooooooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################.",
    "...........######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..........######o#o#o#o#o#o#o#ooooooooooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####################.",
    "..........#####o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".........#####o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######################.",
    ".........######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "........######o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o###o########################..",
    "........#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".......#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o###o#####################...",
    ".......######o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "......######o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############o#########...",
    "......#####o#o#ooo#ooooooooooooooooooooo###ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "......####o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o########....",
    ".....######o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####....",
    ".....#####o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o#o#######.....",
    ".....####o#o#o#ooo#ooooooooooo#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.....",
    "....######o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#################o########......",
    "....#####o#o#o#o#ooooooooooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####......",
    "....####o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o###o###o#############o#o#######.......",
    "...######o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######.......",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o###o###o###############o########........",
    "...####o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####........",
    "...#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o#o#######.........",
    "..#####o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.........",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o#o########..........",
    "..#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o####...........",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#################o#########...........",
    "..#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#####............",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#################o##########............",
    "..#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o######.............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o########..............",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#####..............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o#########...............",
    ".######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#####................",
    ".#####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o#########.................",
    ".######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o######.................",
    ".#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o##########..................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#o#o######...................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################o#o##########....................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#o#o######.....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################o#o#o##########......................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#o#o#######......................",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o###o###o###################o#o#############.......................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooo#o#o#o#######........................",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o###o###o#################o#o#o#############.........................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#ooo#o#o#o#######..........................",
    "..######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o#########o#o###############...........................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#ooo#o#o#o#######............................",
    "..####o###o###o###o#o#o#o#o#o#o#o#o###o###o###o###o###o###################o#o#o##############..............................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#ooo#o#o#o#o########...............................",
    "..######o###o###o###o###o###o###o###o###o###o###o###########o#########o#o#o################................................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#ooo#ooo#o#o#o#o########.................................",
    "..########o###o###o###o###o###o###o###o###o###o###################o#o#o#################...................................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#########....................................",
    "..######o###o###o###o###o###o###o#o#o#o#o#####################o#o#o##################......................................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o##########.......................................",
    "..########o###o###o###o###o###o###o###################o#o#o#o#o###################.........................................",
    "..#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o##########...........................................",
    "..##########o###o###o#o#o#o###################o#o#o#o#o#o#####################.............................................",
    "..#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###########..............................................",
    ".#################o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o########################................................................",
    ".######o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#############..................................................",
    "#######################################################################....................................................",
    "#####################################o#o#o#o#o#o#####################......................................................",
    ".#################################################################.........................................................",
    ".##############################################################............................................................",
    "..#######...........#######################################................................................................",
    "....##........................#######################......................................................................"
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54;
    const turn=pulse(t,2,14,17,31)-.42*pulse(t,29,36,38,46);
    rotate(fruit,44,94,.138*turn,-R(5*turn),-R(2*turn));
    if(t>=12&&t<35){
      const u=(t-12)/22;
      glint(R(35+44*u),R(78-35*u),t>=16&&t<29?8:4);
    }
    return canvas;
  };
})();
return olive_mono;
},
function(){
const broadbean_mono = (() => {
  // そら豆　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bean = { x: -2, y: 12, rows: [
    "..............................##############....................................................................................",
    "...........................####################.................................................................................",
    "........................#########################...............................................................................",
    "......................#############################.............................................................................",
    "....................#############o#o#o#o#############...........................................................................",
    "...................##########oooooooooooooooo##########.........................................................................",
    ".................##########o#ooo#ooo#ooo#ooo#o##########...........................###############..............................",
    "................########ooooooooooooooooooooooooo#########......................#####################...........................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................##########################.........................",
    "..............#######oooooooooooooooooooooooooooooo#o#######...............###############################......................",
    ".............######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########...........##############o#o#o#o#o############....................",
    "............######ooooooooooooooooooooooooooooooooooo#ooo######........###########oooooooooooooooooo#########...................",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..############o#o#o#o#o#o#o#o#o#o#o#o########..................",
    "..........######ooooooooooooooooooooooooooooooooooooooo#ooo#################oooooooooooooooooooooooooooo########................",
    ".........######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#########o#ooooooooooooooooooooooooooooooooo#######..............",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooo######............",
    "......#######ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######...........",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooo######..........",
    ".....######o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o######..........",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#oooooooooooooooooooooooooooooooooooooooooo#####.........",
    "....#####o#o#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#o#o#o#o###o#o#o#o#o#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o#####.........",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "....#####o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#####.......",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "...####o#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo######......",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "..#####o#o#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o#####.....",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".######o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o######....",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".####o#o#o#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o####....",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#####...",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "#####o#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####...",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "#####o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "#####o###o#o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####..",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    "####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    "####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######",
    "#####oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o######",
    "######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    ".####oo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    ".####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######",
    ".#####ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o######",
    ".#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####.",
    "..#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.",
    "..#####oo#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    "..#####o#o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o#####.",
    "...#####ooo#o#o#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#oo#####.",
    "...######o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####.",
    "....####o#o#o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..",
    "....#####o#o#o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o###o####..",
    "....#####oo#o#o#o#o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..",
    ".....######o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######..",
    ".....#####o#o#o#o#o#o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#ooo####...",
    "......#####o#o#o#o###o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####...",
    "......######o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#o#o#o#o#####....",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".......#######o#ooo#o#o#o#o#o#ooo#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o####.....",
    "........#####o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#####.....",
    ".........#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#oo####......",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "..........######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo#####.......",
    "...........######o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####.......",
    "............######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooooo#####........",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "..............######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo######.........",
    "...............######o#o#o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o#o######..........",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o######...........",
    ".................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######............",
    "..................########o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######.............",
    "...................########o#o#o#o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooo###o########..............",
    ".....................#######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o########...............",
    "......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o########................",
    "........................########o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#######..................",
    ".........................##########o#o#o#o###o###o#o#o#o#o###o###o###o###o###o###o#o#o#oooo##o###o#o#########...................",
    "...........................###########o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o##########.....................",
    ".............................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############......................",
    "...............................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############........................",
    ".................................################o#o#o#o#o#o#o#o#o###o###o###o###o#o##################..........................",
    "....................................##################o#o#o#o#o#o#o#o#o#o#o#o#o####################.............................",
    "......................................###########################################################...............................",
    "..........................................####################################################..................................",
    "..............................................############################################......................................",
    "..................................................#################################.............................................",
    "...........................................................##############......................................................."
  ] };

  const hilum = { x: 30, y: 40, rows: [
    "..##.......................................................###...",
    ".#####...................................................######..",
    "#######................................................#########.",
    "####o####.............................................####o#o###.",
    "###########..........................................############",
    "####o#######........................................####o###o####",
    "##############....................................###############",
    ".###o#o###o#####................................####o###ooo#o####",
    ".#################............................#########oo########",
    ".###o###o###o########......................###########oo####o####",
    "..#######################..............#############oo##########.",
    "..####o#o#o#######o################################oo###o#o#o###.",
    "...###############################################oo############.",
    "...#####o#o#o###########o###o#######o###################o###o##..",
    "....#######o#########################################o#########..",
    ".....###o#o#o#o#o#################################o#o#o#o#o###...",
    "......#######o#####################################o#########....",
    ".......#####o#o#o###o###########################ooo#o###o###.....",
    "........#######o#o#############################o############.....",
    ".........###o#o#o#ooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o####......",
    "..........#########o#o###################o#o##############.......",
    "...........#####o###ooo#o###o###o###o#o#oo##o###o#######.........",
    "............#########o###o#o#o#o#o#o#o#################..........",
    "..............#####oooooo#o#o#o#o#o#o#o#o#o#ooo######............",
    "................####oo#ooo#o############oo#ooo######.............",
    ".................#####oooooooooooooooooooooooo####...............",
    "....................#####ooo#ooo#ooo#ooo#ooo###..................",
    ".......................####oooooooooooooo###.....................",
    "...........................############.........................."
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
    const t=frame%56,lift=pulse(t,5,15,18,30);
    const tilt=.136*lift-.04*pulse(t,29,34,36,44);
    rotate(bean,96,83,tilt);
    stretch(hilum,61,51,1-.165*lift,1,R(2*lift),-R(5*lift));
    return canvas;
  };
})();
return broadbean_mono;
},
function(){
const myoga_mono = (() => {
  // みょうが　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const core = { x: 7, y: 2, rows: [
    ".......................................................................................................######....",
    "...............................................................................................################..",
    ".........................................................................................#######################.",
    "....................................................................................############################.",
    "................................................................................#################################",
    "............................................................................#######################o#o#o#o#o#####",
    "........................................................................########################o###o#####o######",
    "....................................................................###################o#o#o#o#o#o#o#o#o#o#o#####",
    ".................................................................#################o#o#o#o#o#o#o#o#o#o###o########",
    "..............................................................################oo#ooo#o#o#o#o#ooooo#o#ooo###o#####",
    "...........................................................###############o#o#o#o#o#o###o#o#o#######o#o#########.",
    ".........................................................##############o#o#o#o#o#o#o#o#########o#o#ooo#####o####.",
    "......................................................##############o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###########.",
    "....................................................#############ooo#ooo#ooo#ooooo#o#o#o#o#o#o#ooooo#####o#o####.",
    "..................................................############o#o#o#o#o#o#o#o#o#o###o###o###o##oo#o#############.",
    "...............................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o########.",
    ".............................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###############.",
    "...........................................##########ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooooo#####o#o#o#####..",
    ".........................................###########o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo#o################..",
    "........................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####o###o#######..",
    "......................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o##################..",
    "....................................#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooooooooo#####o#o#o#o#o####...",
    "...................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#ooo#######o#############...",
    ".................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooo######o###o###o######...",
    "...............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#######o###############...",
    "..............................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oooooooooooooo####o#o#o#o#o#o#o#####....",
    "............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#######o################....",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#######o###o###o###o#####....",
    "..........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######o##################....",
    ".........................########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooo######o#o#o#o#o#o#o#o#o####.....",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#####o#o#####################.....",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#ooo#####o#o#o###o###o###o########.....",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######o######################......",
    "....................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooo#####oooo#o#o#o#o#o#o#o#o#o#####......",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#####o###o#######################.......",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooo#o#####o#ooo#o###o###o###o###o######.......",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#######o#o###########################.......",
    "................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo######oo#ooo#o#o#o#o#o#o#o#o#o#o#####........",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####o###o############################........",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooo#oo######o#o#o###o###o###o###o###o###o####.........",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#######o#o###############################.........",
    ".............#####oo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooo######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######o#o##################################..........",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#ooo######oo#oo##o###o###o###o###o###o###o#######..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######o#o#o###################################...........",
    "..........#####o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######o#o########################################............",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#######o#o#o#o###o###o###o###o###o###o###o###o#####............",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######o#o#o#o#######################################.............",
    "........#####ooo#ooo#ooo#ooo#ooo#oooooooooooooo#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######o###o##########################################..............",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo###o#o#o#o#o#o###o###o###o###o###o###o###o###o#######..............",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#########################################...............",
    "......####oo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o###o############################################................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#####................",
    "....######o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###########################################.................",
    "....#####ooo#ooo#ooo#ooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o###o##############################################..................",
    "...######o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o######...................",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############################################....................",
    "..#####o#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###############################################.....................",
    "..#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#######......................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################.......................",
    ".#####oo#ooo#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o################################################........................",
    ".######o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o########.........................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################################.........................",
    ".####ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................",
    "######o#o#o#o#o#o#o#o#o#o###o###o###o#################################################...........................",
    "#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####............................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################............................",
    "#####ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............................",
    "######o#o#o#o#o#o#o#o###o###o###o##################################################..............................",
    "#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o######...............................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################................................",
    "#####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................................",
    "######o#o#o#o#o#o###o###o###o##################################################..................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o######...................................",
    "######o#o#o#o#o#o#o#o#o#o#o#o################################################....................................",
    "#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    "######o#o#o#o###o###o###o##################################################......................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o######.......................................",
    ".#####o#o#o#o#o#o#o#o#o#o################################################........................................",
    ".####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................................",
    ".#####o#o###o###o###o##################################################..........................................",
    ".######o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#########............................................",
    ".#####o#o#o#o#o#o#o#o###############################################.............................................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............................................",
    "..######o###o###o#################################################...............................................",
    "..#####o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#########................................................",
    "...#####o#o#o#o#o##############################################..................................................",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....................................................",
    "....########o###############################################.....................................................",
    ".....######o#o#o###o###o###o###o###o###o###o###o##########.......................................................",
    ".....#######o############################################........................................................",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................................................",
    ".......###############################################...........................................................",
    "........###########o###o###o###o###o################.............................................................",
    ".........########################################................................................................",
    "...........##############o#o###################..................................................................",
    ".............###############################.....................................................................",
    "...............##########################........................................................................",
    ".................#####################...........................................................................",
    "....................#############................................................................................"
  ] };

  const back = { x: 5, y: 2, rows: [
    ".....................................................................................#...",
    "....................................................................................###..",
    "..................................................................................######.",
    ".................................................................................########",
    "................................................................................####o####",
    "..............................................................................#####o####.",
    "............................................................................######o#####.",
    "...........................................................................######o#o####.",
    "........................................................................########o######..",
    ".......................................................................######o#ooo#####..",
    "....................................................................##########o#######...",
    ".................................................................##########o#ooo#o####...",
    "..............................................................##########o###o###o####....",
    "...........................................................##########o#o#o#ooo#o####.....",
    "........................................................##############o###o#o#o#####.....",
    ".....................................................############o#o#o#o#ooo#o#####......",
    "...................................................#############o###o###o#o#o#####.......",
    "................................................###########o#o#o#o#o#o#ooo#o#o####.......",
    "..............................................############o###o###o#o#o#o#o######........",
    "...........................................##########o#o#o#o#o#o#ooo#ooo#o#o####.........",
    ".........................................###########o###o###o###o#o#o#o#o#o####..........",
    ".......................................########o#o#o#o#o#o#o#o#ooo#ooo#ooo#####..........",
    ".....................................#########o###o###o###o###o#o#o#o#o#o#####...........",
    "...................................########o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#####............",
    ".................................#######o###o###o###o###o#ooo#o#o#o#o###o###.............",
    "................................#######o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o###..............",
    "..............................########o###o###o###o###o#o#o#o#o###o###o####..............",
    ".............................######o#o#o#o#o#o#o#ooooooo#ooo#oo#oo#o#o####...............",
    "...........................#########o###o###o###o#ooo#o#o#o#o##oo###o####................",
    "..........................#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooo#o#o####.................",
    "........................######o###o###o###o#o#o#o#o#o#o#o#o#o#o###o####..................",
    ".......................######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooo#o#o####...................",
    "......................######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o####....................",
    ".....................######o#o#o#o#ooo#ooo#ooooooo#ooo#ooo#o#o#o#####....................",
    "....................######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.....................",
    "...................####o#o#o#o#o#ooo#ooo#ooooooo#ooo#ooo#o#o#o#####......................",
    "..................######o###o###o#o#o#ooo#ooo#o#o#o#o#o#####o#####.......................",
    ".................####o#o#o#o#o#ooo#ooooooooooo#ooo#ooo#o#o#o#####........................",
    "................######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.........................",
    "...............####o#o#o#o#o#ooo#ooooooooooo#ooooooo#o#o#o#o###..........................",
    "..............######o###o#o#o#o#o#ooo#ooo#o#o#ooo###o###o#####...........................",
    ".............####o#o#o#o#o#ooo#ooooooooooo#ooooooo#o#o#o#o####...........................",
    "............######o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######............................",
    "............###o#o#o#ooo#ooooooooooooooo#ooo#oo##o#o#o#o####.............................",
    "...........#####o###o#o#o#ooo#ooo#ooo#o#o#o#o###o###o#######.............................",
    "..........#####o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#####..............................",
    ".........#####o###o#o#o#o#o#o#o#ooo#o#o#o#o###o###o#######...............................",
    ".........####o#o#ooo#ooooooooooooooo#ooo#oo##o#o#o#o#o###................................",
    "........####o###o#o#o#ooo#ooooooooo#o#o#o###o###o###o####................................",
    "........###o#o#ooo#ooooooooooooooo#ooo#o#o#o#o#o#o#o####.................................",
    ".......#######o#o#o#o#o#o#ooooooo#o#o#o###o###o###o####..................................",
    "......#####o#ooo#ooooooooooooooo#ooo#o###o#o#o#o#o####...................................",
    "......######o#o#o#ooo#ooooooo#o#o#o#o#o#o###o###o####....................................",
    ".....####o#o#o#ooooooooooooooo#ooo#o#o#o#o#o#o#o#####....................................",
    ".....#####o#o#o#o#o#o#ooooo#o#o#o#o#o#o###o###o#####.....................................",
    "....#####o#o#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#####......................................",
    "....####o###o#o#o#ooooooo#o#o#o#o#o#o###o###o#####.......................................",
    "....###o#o#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o###........................................",
    "...#######o#o#o#o#ooooo#o#o#o#o#o#o###o###o######........................................",
    "...####o#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o####.........................................",
    "..######o#o#o#ooo#ooo#o#o#o#o#o#o###o###o######..........................................",
    "..#####o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#####..........................................",
    "..####o###o#o#o#ooooo#o#o#o#o#o###o###o###o###...........................................",
    "..###o#o#ooooooooooooooo#o###o#o#o#o#o#o#o####...........................................",
    ".#######o#o#o#ooooooo#o#o###o###o###o###o####............................................",
    ".####o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#####............................................",
    ".#####o#o#o#o#ooooo#o#o###o###o###o###o######............................................",
    ".####o#o#ooooooooooo#oo##o#o#o#o#o#o#o#o####.............................................",
    "####o###o#ooooooo#o#o###o###o###o###o#######.............................................",
    "#####o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o###..............................................",
    "######o#o#o#ooooo#o#o#o###o###o###o###o####..............................................",
    "###o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#####..............................................",
    "####o###o#ooooo#o#o#o#o#o###o###o###o#####...............................................",
    "###o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o####...............................................",
    "######o#o#ooooo#o#o#o#o###o###o###o#######...............................................",
    "###o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o####...............................................",
    "####o###o#o#o#o#o#o#o###o###o###o###o#####...............................................",
    "###o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###................................................",
    "######o#o#o#o#o#o#o###o###o###o###o######................................................",
    "###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####................................................",
    "####o###o#o#o#o#o###o###o###o###o###o####................................................",
    "###o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####................................................",
    "######o#o#o#o#o#o#o###o###o###o###o######................................................",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.................................................",
    "####o###o#o#o#o#o###o###o###o###o###o###.................................................",
    "#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####.................................................",
    "######o#o#o#o#o###o###o###o###o###o#####.................................................",
    ".####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.................................................",
    ".###o###o###o###o###o###o###o###o######..................................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..................................................",
    ".#####o###o###o###o###o###o###o###o####..................................................",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................................................",
    "..######o###o###o###o###o###o###o#####...................................................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###....................................................",
    "...#######o###o###o###o###o###o######....................................................",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o####.....................................................",
    "....####o###o###o###o###o###o######......................................................",
    ".....#############################.......................................................",
    "......###########################........................................................",
    ".......#########################.........................................................",
    "..................############..........................................................."
  ] };

  const fold = { x: 22, y: 19, rows: [
    "...............................................................................................#...",
    "..............................................................................................###..",
    ".............................................................................................#####.",
    "............................................................................................#######",
    "...........................................................................................########",
    "..........................................................................................#########",
    ".........................................................................................#####o###.",
    "........................................................................................##########.",
    "......................................................................................######o#####.",
    ".....................................................................................############..",
    "....................................................................................######o#o####..",
    "..................................................................................#####o###o#####..",
    ".................................................................................#####o#o#o#o####..",
    "...............................................................................##########o######...",
    ".............................................................................#######o#o#o#o#####...",
    "...........................................................................########o###o#o#o####...",
    ".........................................................................#######o#o#o#o#ooo####....",
    ".......................................................................##############o#o#o#####....",
    ".....................................................................#########o#o#o#o#ooooo####....",
    "..................................................................#########o###o#o#o###o#o#####....",
    "...............................................................#########o#o#o#ooo#ooooooooo###.....",
    ".............................................................################o#o#o###o#o######.....",
    "...........................................................#########o#o#o#o#o#o#o#ooooooo#####.....",
    ".........................................................##########o###o#o#o#o#o###o#o#o#####......",
    "......................................................##########o#o#o#ooo#ooo#ooooooo#ooo####......",
    "....................................................#################o#o#ooo#o###o#o#########......",
    ".................................................#########o#o#o#o#o#o#ooo#o#o#ooooo#ooo#o###.......",
    "...............................................########o###o###o#o#ooooo#o#o###o#o#o#o#o####.......",
    ".............................................#########o#o#ooo#ooo#ooo#ooo#ooooooo#o#o#o#####.......",
    "...........................................##############o#o#o#ooo#o#o#o#o###o#o###o#######........",
    ".........................................#########o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#ooo#o####........",
    "........................................#######o###o#o#o#o#o#o#o#o#o#o#o###o#o#o###o######.........",
    "......................................######o#o#o#ooo#ooo#ooo#ooo#ooo#o#ooooo#o#ooo#o#####.........",
    ".....................................############o#o#o#o#o#o#o#o#o#o#o#o#o#######o########.........",
    "...................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o####..........",
    "..................................#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####..........",
    ".................................#####o#o#o#o#ooo#ooooooo#ooo#ooo#o#ooooo#o#o#o#o#o#o###...........",
    "................................###########o#o#o#o#o#o#o#o#o#o#o###o#o#######o##########...........",
    "...............................#####o#o#o#o#o#ooooooooo#o#o#o#o#ooooooo#o#o#ooo#o#o####............",
    "..............................#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######............",
    ".............................#####o#o#ooo#ooooooooooooooo#ooo#ooooo#o#o#o#o#o#o#o#o###.............",
    "............................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o############.............",
    "............................####o#o#o#o#ooooooooooooo#o#o#o#ooooo#o#o#o#o#####o#o####..............",
    "...........................####o###o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o#######o#####..............",
    "..........................####o#o#ooo#ooooooooooooooo#ooooooooo#o#o#ooo#####o#o#####...............",
    ".........................##########o#o#o#o#o#o#o#o#o#o###o#o#########o#############................",
    "........................####o#o#o#o#ooooooooooooooo#o#ooooo#o#o#o#ooo#####o#o#o####................",
    "........................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o######.................",
    ".......................#####o#ooo#ooooooooooooooo#ooooooo#o#o#o#ooo#####o#o#o####..................",
    "......................#########o#o#o#o#o#o#o#o#o###o#o#########o#################..................",
    "......................####o#o#o#o#ooooooooooooooooooo#o#o#o#ooo#o#o###o#o#o#####...................",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#######o###o###....................",
    "....................####o#o#o#ooooooooooooooooooooo#o#o#o#ooo#o#o###o#o#o#o####....................",
    "....................#######o#o#o#o#o#ooo#o#o#o#o#########o####################.....................",
    "...................#####o#o#o#ooooooooooooooooo#o#o#o#o#ooo#o#####o#o#o#o####......................",
    "...................####o###o#o#o#o#ooooo#o#o###o###o###o###o#######o###o####.......................",
    "..................####o#o#ooooooooooooooooooo#o#o#o#ooo#o#o#####o#o#o#o#####.......................",
    "..................#######o#o#o#o#ooooo#o#o#########o#############o#########........................",
    ".................#####o#o#o#ooooooooooooooo#o#o#o#ooo#o#o#####o#o#o#o#####.........................",
    ".................######o#o#o#o#ooooo#o#o#o#o###o#o#o###o#######o###o#####..........................",
    "................####o#ooo#ooooooooooooooo#o#o#ooo#o#o#o#####o#o#o#o#####...........................",
    "................#######o#o#o#ooooo#o#o#o###################o###########............................",
    "...............#####o#o#ooooooooooooooo#o#o#ooo#o#o#####o#o#o#o#o#####.............................",
    "..............#####o###o#o#o#ooooo#o#o#o###o###o#######o#o#o###o#####..............................",
    "..............####o#o#ooooooooooooooooo#ooo#o#o#o#####ooo#o#o#o#o###...............................",
    ".............########o#o#o#ooooo#o#o#####o#############o###########................................",
    ".............#####o#o#ooooooooooooooo#ooo#o#o#######o#o#o#o#o#o###.................................",
    "............#######o#o#o#o#ooo#o#o#o###o###o#######o###o###o######.................................",
    "............####o#ooo#ooooooooooooo#ooo#o#o#####o#o#o#o#o#o######..................................",
    "...........########o#o#o#ooooo#o###o#############o##############...................................",
    "...........#####o#o#ooooooooooooo#ooo#o#######o#o#o#o#o#o######....................................",
    "..........#####o#o#o#o#o#ooo#o#o#o#o#######o#o#o###o###o#####......................................",
    "..........####o#o#ooooooooooooooo#o#o#####ooo#o#o#o#o#o#####.......................................",
    ".........########o#o#o#ooooo###o#########o#################........................................",
    ".........#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####.........................................",
    "........#######o#o#o#o#o#o#o###o###o#o#o###o###o#########..........................................",
    "........####o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o######............................................",
    ".......########o#o#o#o#o#o#########o##################.............................................",
    ".......###o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#######...............................................",
    "......#####o#o#o#o#o###o###o###o###o###o###o#######................................................",
    ".....#####ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o######..................................................",
    ".....######o#o#o#o###o#####o####################...................................................",
    "....####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#######.....................................................",
    "...####o#o#o#o#o###o#o#o###o###o###o########.......................................................",
    "...###o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#######.........................................................",
    "..#####o#########o#o####################...........................................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#########.............................................................",
    "###o###o###o###o###o###o############...............................................................",
    ".#####o#o#o#o#o#o#o#o#############.................................................................",
    "..#############################....................................................................",
    "...#########################.......................................................................",
    "....####################...........................................................................",
    ".........##########................................................................................"
  ] };

  const base = { x: 1, y: 23, rows: [
    "..............................................................#..................",
    ".............................................................###.................",
    "............................................................#####................",
    "...........................................................#######...............",
    "..........................................................########...............",
    "..........................................................########...............",
    ".........................................................####o####...............",
    ".........................................................#########...............",
    "........................................................####oo####...............",
    "........................................................####o####................",
    ".......................................................####ooo###................",
    "......................................................####ooo####................",
    "......................................................###ooooo###................",
    ".....................................................###o#o#o####................",
    "....................................................###o#oooo####................",
    ".......................#...........................###o#o#ooo####................",
    "......................###..........................##oooooooo###.................",
    ".....................#####........................##o#o#o#o#o###.................",
    "....................#######......................####ooooooo####.................",
    "...................########.....................####o#ooo#oo####.................",
    "..................####o####....................###oooooooooo####.................",
    ".................#####o####...................####o#o#o#o#o####..................",
    "................####ooo###...................####ooo#ooooooo###..................",
    "................###oo#o###..................####o#o#o#ooo#o####..................",
    "...............####oooo###.................###ooooooooooooo####..................",
    "..............####o#o#o###................####o#o#o#o#o#o#o###...................",
    "..............###ooo#oo###...............####ooo#oooooooooo###...................",
    ".............#####o#o#o###..............####o#o#o#ooo#ooo#####...................",
    "............####oo#oooo####............###oooooooooooooooo####...................",
    "............####o#o#o#o####...........####o#o#o#o#o#o#o#o####....................",
    "...........####ooooo#oo####..........####ooo#ooo#oooooooo####....................",
    "...........###ooo#o#o#oo###.........####o#o#o#o#o#ooo#ooo###.....................",
    "..........####oooo#ooooo###........####oooooooooooooooooo###.....................",
    "..........####o#o#o#o#o#####......####o#o#o#o#o#o#o#o#o#####.....................",
    ".........####ooo#ooo#ooo####.....####ooo#ooo#ooooooooooo###......................",
    ".........###o#o#o#ooo#ooo###....####o#o#o#o#o#ooo#ooo#o####......................",
    "........####oooooo#oooooo###...####oooooooooooooooooooo####......................",
    "........####o#o#o#o#o#o#o####.####o#o#o#o#o#ooo#o#o#o#o###.......................",
    "........###ooooo#ooo#oooo########ooo#ooo#ooooooooooooo####.......................",
    ".......####oo#o#o#o#o#ooo#######o#o#o#o#o#ooo#ooo#ooo####........................",
    ".......###oooo#oooooooooo######oooooooooooooooooooooo####........................",
    ".......###o#o#o#ooo#o#o#o#######o#o#o#o#ooo#o#o#o#o#o###.........................",
    "......####oooooo#ooooooooo####oo#ooo#ooooooooooooooo####.........................",
    "......####ooo#o#ooo#o#ooo#####o#o#o#o#ooo#ooo#ooo#oo###..........................",
    "......###ooooo#ooo#ooooooo###oooooooooooooooooooooo####..........................",
    "......####o#o#o#ooo#o#o#o###o#o#o#o#ooo#o#o#o#o#o#o###...........................",
    ".....####ooooooooooooooooo#ooooo#ooooooo#ooooooooo####...........................",
    ".....#####ooo#o#o#ooo#ooo##oo#o#o#ooooo#o#ooo#ooo####............................",
    ".....####ooooo#oooooooooo#ooooooooooooooooooooooo####........................#...",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#####........................###..",
    ".....###oooooooo#ooooooooooo#ooooooooooooooooooo####......................######.",
    "....####o#ooo#ooo#ooo#ooo#o#o#ooooooo#ooo#ooo#o####......................########",
    "....####oooooo#oooooooooooooooooooooooooooooooo###.....................#####o####",
    "....####o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#####...................#######o###.",
    "....####oooo#ooooooooooo#oooooooooooooooooooo####.................########oo####.",
    "....####o#ooo#o#o#ooo#ooo#ooooooooo#o#ooo#ooo###...............#########o#oo###..",
    "....###ooooooo#ooooooooooooooooooooooooooooo####...........###########ooooo####..",
    "....####o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o####.......##############o#o#o#####...",
    "....###ooooo#oooooooooooooooooooooooooooooo###....###############ooooo#ooo###....",
    "....###oo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#####################ooo#o#o#ooo####....",
    "....###oooooooooooooooooooooooooooooooooo################ooooooooo#ooooo####.....",
    "...#####o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o###########o#o#o#o#o#o###o#o#o#####.....",
    "...####ooooo#ooooooooooooooooooooooooooo########oooooooooooo#o#o#oooooo####......",
    "...####oo#ooo#ooo#ooooooooooooooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#####.......",
    "...####ooooooooooooooooooooooooooooooo####oooooooooooo#ooooo#oooooooo####........",
    "...###o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "...###oooooo#oooooooooooooooooooooooo#oooooooooo#ooooooo#ooooooooooo####.........",
    "...###ooo#ooo#ooooooooooooooooooo#oo##ooooooo#o#o#ooooo#o#ooo#ooo#o####..........",
    "..####oooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo####...........",
    "..####o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o####............",
    "..####oooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo#####.............",
    "..####ooo#ooooooooooooooooooooooooooooooooooooo#ooooo#ooo#ooo#####...............",
    "..###ooooooooooooooooooooooooooooooooooooooooo#oooooooooooooo####................",
    ".#####o#o#o#ooo#ooo#ooo#ooooooooooo#ooo#ooo###o#o#o#o#o#o#o#####.................",
    ".####ooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#####..................",
    ".###o#ooo#ooooooooooooooooooo#ooooooooooo#ooo#ooo#ooo#oo######...................",
    ".#####oooooooooooooooooooooooooooooooo#ooooooooooooooo######.....................",
    "#########oo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o########......................",
    "#####ooo###ooooooooooooooooooooooooooooooooooooooo#######........................",
    "####o#o#o####oooooooooooooooooooooooo#ooo#ooo#oo########.........................",
    ".###oooooooo##oooooooooooooooooooooooooooooooo#######............................",
    ".###o#o#o#o#o###ooo#ooo#ooo#ooo#o#o#o#o#o#o#########.............................",
    "..###ooooooo#oo##ooooooooooooooooooooooooo########...............................",
    "..####o#ooo#o#o###ooooooooooo#ooo#ooo#oo#######..................................",
    "...##oooooooooooo##oooooooooooooooooo#########...................................",
    "...###o#o#o#ooo#o#o#ooo#o#o#o#o#o#o########......................................",
    "....##oo#ooo#ooo#ooo#oooooooooooo########........................................",
    "....####o#o#o#ooo#o###ooo#ooo##########..........................................",
    ".....##ooo#oooooooooo##oooooo#######.............................................",
    ".....###o#o#o#o#ooo#o###o#o#######...............................................",
    ".....####ooo#ooo#ooo#oo#ooo#####.................................................",
    "......####o#o#o#o#o#o#o#######...................................................",
    ".......####ooooooooooooo#####....................................................",
    "........######o#o#o#o#o#####.....................................................",
    ".........######o#ooo#ooo###......................................................",
    "...........###############.......................................................",
    "..............###########........................................................",
    ".................#######.........................................................",
    ".....................##.........................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 25, 1, 1);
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const wind=sin(t*PI/30);
    paint(core);
    rotate(back,24,82,-.116*pulse(t,4,16,21,34));
    rotate(fold,33,98,.12*pulse(t,11,23,27,42));
    paint(base,0,0,(x,y,c)=>dot(x+R(max(0,88-y)*wind*.05),y,c));
    return canvas;
  };
})();
return myoga_mono;
},
function(){
const kingoyster_mono = (() => {
  // エリンギ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stem = { x: 20, y: 34, rows: [
    "................###################################################...............",
    "..............#######################################################.............",
    ".............#########################################################............",
    ".............#########################################################............",
    "............####oooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...........",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "............#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...........",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "............#####ooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...........",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "............#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...........",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "............#####ooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...........",
    "............#####oo#oooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "............#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...........",
    "............####ooooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "............####oooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...........",
    "...........#####oooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "...........######o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooo#o####...........",
    "...........####ooo#ooooooooooooooooooooooooo#ooo#ooooooooo#ooo#o#o#####...........",
    "...........####oooooooo#ooooooooooo#ooooooooooooooooooooooooooooooo####...........",
    "..........#####o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...........",
    "..........#####oooooooooooooooooooooooooooooooooo#ooooooooooooooo#o#####..........",
    "..........#####ooo#ooooooooooooooooooooooooo#ooooooooooooo#ooo#o#o######..........",
    "..........####ooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#####..........",
    ".........######ooooooo#ooooooooooooooooo#ooo#ooooooo#ooo#o#o#o#o#o#o####..........",
    ".........#####ooo#ooooooooooo#ooooooooooooooo#ooo#ooooooooooooooo#oo####..........",
    ".........####o#ooooooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o####..........",
    ".........####oooooooooooooooooooooo#oooooooooooooooooooooooooooooooo#####.........",
    "........#####o#ooooooo#ooooo#ooooooooooo#ooooooooo#o#ooo#o#o#o#o#o#o#####.........",
    "........####ooooo#ooooooooooooooooooooooooooo#ooooooooooooooooooo#ooo####.........",
    "........####oo#ooooooooooooo#ooooooooooooooooooooo#ooooooo#ooo#o#o#o#####.........",
    ".......#####ooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooo#####........",
    ".......######o#o#ooooooooooooooooooooooo#ooooooooo#o#ooo#o#o#o#o#o#o######........",
    ".......####oooooooooo#ooooooooooooooooooooooo#ooooooooooo#ooooooo#ooo#####........",
    "......#####ooo#o#ooooooooooooooooo#ooooooooooooooo#ooooooo#ooo#o#o#o#o####........",
    "......######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "......#####o#o#o#ooo#ooooooooooooo#ooooo#ooooooo#o#o#ooooo#o#o#o#o#o#o#####.......",
    ".....#####ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o####.......",
    ".....######ooo#ooooo#ooooooooooooo#ooooooooooooooooooooooo#ooo#o#o#o#o#####.......",
    ".....####oo#ooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooo#####......",
    "....#####o#o#ooo#ooooooo#ooooooooo#ooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######......",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####......",
    "....#####o#ooooooooooooooooooooooo#ooooooooooooooooooooooo#ooo#o#o#o#o#o#####.....",
    "....####ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooooooo#ooooooooooo######.....",
    "...######o#o#ooo#o#ooooooooooooooo#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####.....",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o####.....",
    "...####o#o#ooo#ooooooooooooooooooo#ooooooooooooooooooooooooooo#o#o#o#o#o######....",
    "...#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#####....",
    "..#####o#o#o#ooo#ooooooooooooooooo#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####....",
    "..#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######...",
    "..#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#o#o#o#####...",
    "..####o#ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o####...",
    ".######o#o#ooo#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#ooo#o#o#o#o#####...",
    ".#####ooo#ooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#####..",
    ".######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######..",
    ".####oo#ooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#####..",
    ".####o#o#ooo#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooo#o#o#o#o#o#o#o####..",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o######.",
    "#####o#o#o#ooo#ooooooooooooooooo#ooooooooooooooooooooooooo#ooo#o#ooo#o#o#o#o#####.",
    "#####oo#ooo#ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#ooo#o#o######.",
    "#####o#ooo#o#o#o#ooo#ooooooooooo#ooooooo#ooo#ooo#ooo#ooo#o#ooo#o#ooo#o#o#o#o#####.",
    "######ooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o####.",
    "#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#ooo#o#o#o#o#####.",
    "#####oo#ooo#ooooooooooooooooooo#ooooooo#ooooooooooooooooooooooooooo#ooo#o#ooo####.",
    "#####o#o#o#o#o#o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#####",
    "#####o#o#o#ooo#ooooo#ooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o######",
    "#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#####",
    ".####o#o#o#o#o#o#ooooooooooooooooooooo#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o#o######",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####",
    ".######o#o#ooo#ooooooooooooooooooooooo#ooooooooooooooooooo#ooo#o#o#o#o#o#o#o#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..#####o#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.",
    "..####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo#####.",
    "..#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######..",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "...######o#o#ooo#o#o#ooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....######ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "......#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".......########o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "........##########ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#########........",
    ".........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..........",
    "...........##############ooooooooooooooooooooooooooooooooo#############...........",
    ".............#######################oooo#ooo#oo######################.............",
    "................##################################################................",
    "...................############################################...................",
    ".......................####################################.......................",
    "..............................#######################............................."
  ] };

  const cap = { x: 3, y: 8, rows: [
    "................................................###################.................................................",
    "..........................................###############################...........................................",
    ".....................................#########################################......................................",
    "..................................################################################..................................",
    "...............................###############o#o#o#o#o#o#o#o#o#o#o#o################...............................",
    ".............................###########oooooooooooooooooooooooooooooooooooo###########.............................",
    "...........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..........................",
    ".........................########oooooooooooooooooooooooooooooooooooooooooooooooooo#########........................",
    ".......................#######o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#########......................",
    ".....................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########....................",
    "...................#######o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    "..................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    "................######o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "...............######o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o######..............",
    "..............######o#o#o#o#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#######............",
    "............######oo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#####...........",
    "...........#######o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........#####ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#####.........",
    "..........####o#o#o#ooo#ooooooo#ooo#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####........",
    ".........####ooo#ooooooooooooooooooooo#o#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooooooo#ooo#####.......",
    ".......#####o#o#o#o#ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......####ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#####.....",
    "......####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "......#####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####....",
    ".....#######o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o###o####...",
    "....#####o#ooooooooooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    "....####o#o#ooo#ooo#o#o#o###o###o#o#o#o#####################################o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#####..",
    "...####o#o#ooooooo#o#o#o#####o#######################################################o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "...#######o#o#o####################################################################################################.",
    "..#####o#ooooo#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o###.",
    "..######oo######################o#o#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#################################",
    ".####o#o#o#o#o###########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###########o#o#o#o#o#o####",
    ".###################o###o#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#######################",
    ".####o#o#########o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooo#o#o#########o#o#o####",
    "##############o#o#ooo##oo##ooo#ooo#oo#ooo#ooo#ooo#ooooooooooooo#ooo#ooo#ooo#oo##oo##oo##oo##oo##ooo#o###############",
    "###o#o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooo#ooo#ooo#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#####o#o####",
    "############o###o#o###o###o###o#o#o#o##oo##oo##oo#ooo#ooo#ooo#o#o#o#o##oo##oo#ooo#ooo#oo##o###o###o#o###############",
    ".########o#ooo#o#o#o#o#ooo#o#ooo#ooo#o#ooo#ooo#ooooooooo#ooo#ooooo#ooo#ooo#ooooo#ooo#ooooo#o#o#o#o#o#oooooo####o####",
    ".######oooooooo#o###oo#oo###o#oo#ooo##o#ooo#ooooo#ooo#ooooooooo#ooooooooo#oo#ooo#oo##o##oo##o#####ooo#o#oooo#######.",
    ".######o#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#ooooo#ooo#ooooo#ooo#ooooo#ooo#ooooo#ooo#o#o#ooo#ooo#ooo#ooo#ooooooo#######.",
    "..####ooo#ooo#ooo#o#o#o#o###o#o#o##oo##oo#o#o#o#o##oo#ooo#o#o#o#o##oo#ooo#o#o#o#o###o#o#####o#ooo#ooo#ooo#ooo#####..",
    "..#####ooooooooooooooooooo#ooo#ooo#ooo#o#ooo#ooooo#ooooo#ooooooooooooooo#o#ooo#ooo#o#o#ooo#ooooooooooooooooo#####...",
    "...#####ooo#ooooooooooooooo###o#o###ooo###ooooo#ooooo#ooooo#ooo#o#ooo#ooo##oo#o#####ooo#o#ooooooooooooooooo#####....",
    "...######ooo#ooooooooooooooo#ooooooo#ooo#o#o#ooo#o#ooooo#ooooo#ooooo#ooo#ooooo#o#ooo#ooooooooooooooooooooo######....",
    "....#######oo#ooo#ooo#ooo#ooo#o#o#o####oo##oo#oooo#oo#ooooo#oo#oo#ooo#o###oo####o#o###ooo#ooo#ooo#ooo#oo#######.....",
    ".....########o#ooooooooooooooooo#o#o#o#ooo#ooooooooooooo#ooooo#o#ooooo#ooooo#o#ooo#ooooooooooooooooooo#######.......",
    "......##########o#ooooooooooooo###ooo##oooo###ooo#o#ooooooo#ooo#ooo#oo#ooo####o#####ooooooooooooooo#########........",
    "........###########o#o#ooooooooooo#ooo#ooooo#o#ooo#ooo#o#ooooo#ooo#ooooooo#o#ooo#ooooooooooooooo##########..........",
    "..........##############o###o#o#o#o##oo##ooooo##oo##oo#oooo#o###o##oo#ooo#o#o###o#o#o#ooo#o#############............",
    "............##################oooooooooo#ooooooooooo#o#ooooooooooo#o#ooo#o#ooo#oooooo#################..............",
    "..............##################o#ooooooo#ooo#o#ooooooooooo#o#ooo#ooooo#o##oooo#o#o#################................",
    ".................###############oooooooooo#ooo#o#ooo#o#oooooooooooooooooooooooooooo##############...................",
    "....................############o#oooooooooooooooooooo#oooo#o#ooo#o#o#ooo#ooo#o#o#o###########......................",
    "........................########oooooooooooooooooooooo#oooooooooooooooooooooooooooo########.........................",
    "..............................##o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o###..............................",
    "................................ooooooooooooooooooooooooooooooooooooooooooooooooooo.................................",
    "................................o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o.................................",
    "................................oooooooooooooooooooooooooooooooooooooooooooooooooo..................................",
    ".............................................oooooooooooooooooooooooooooo..........................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 17, 1, 1);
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
    const t=frame%56,rise=pulse(t,4,17,25,40);
    stretch(stem,60,115,1-.04*rise,1+.11*rise);
    const spring=pulse(t,9,22,28,45);
    paint(cap,0,0,(x,y,c)=>{
      const flex=(rise-spring)*((x-60)/55)**2;
      dot(x,y-R(9*(rise-flex)),c);
    });
    return canvas;
  };
})();
return kingoyster_mono;
},
function(){
const almond_mono = (() => {
  // アーモンド　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const nut = { x: 1, y: 2, rows: [
    ".........................................................................................................###########.....",
    "................................................................................................######################...",
    "..........................................................................................#############################..",
    ".....................................................................................##################################..",
    "..................................................................................######################################.",
    "..............................................................................#######################o#o#o#o#o#o#o#o####.",
    "...........................................................................###################o#o#o#o#o#o#o#o#o###o#####.",
    "........................................................................#################ooo#ooo#o#o#o#o#o#ooo###o#o####.",
    ".....................................................................###############o#o#o#o#o#o#o#o#o#ooo#o#o############",
    "...................................................................#############oo#ooo#ooo#ooo#o#o#ooooooooo#o#####o#####",
    "................................................................############o#o#o#o#o#o#o#o#o#o#ooooo###ooo#o############",
    "..............................................................###########ooo#ooo#ooo#ooo#ooo#ooooo###o#oo##oo######o#####",
    "...........................................................###########o#o#o#o#o#o#o#o#o#o#ooooo###o#o#oo##oo#############",
    ".........................................................###########oo#ooo#ooo#ooo#oooooooooo##o#o#ooo####o######o#o#####",
    ".......................................................###########o#o#o#o#o#o#o#o#o#o#ooo#####o#o#ooo####o########o######",
    ".....................................................##########ooooo#ooo#ooo#ooooooooooo##oo#o#o#oo#####oo#####o#o#o#####",
    "....................................................##########o#o#o#o#o#o#o#o#ooo#ooo###o#o#o#o#oo#####oo#######o###o####",
    "..................................................#########ooooooo#ooo#oooooooooooo###oo#o#o#o#oo#####oo#######o#o#o#####",
    "................................................##########o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o#ooo#######o#######o##########",
    "..............................................#########ooooooooo#oooooooooooooo###oo#o#o#o#ooo#######oo######o#o#o#o#####",
    ".............................................#########o#o#o#o#o#o#ooo#ooo#ooo##oo#o#o#o#o#ooo#######oo######o###o###o####",
    "...........................................########ooooooooooooooooooooooooooooooo#o#o#o#oo########oo######o#o#o#o#o#####",
    ".........................................#########o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#oo########oo######o###o##########",
    "........................................########oooooooooooooooooooooooooooooooo#o#oooooo########ooo#####o#o#o#o#o#o#####",
    "......................................########o#o#o#o#o#o#ooo#ooo#ooooooooooo#o#ooooooo#########ooo#########o###o########",
    ".....................................########ooooooooooooooooooooooooooooo#ooo#ooo##oo#######o#o#o#######o#o#o#o#o#o#####",
    "....................................########o#o#o#o#o#o#o#o#o#ooooooooo#o#o#ooo####oo#########o#o#########o###o##########",
    "...................................#######oooooooooooooooooooooooooo#ooo#oooo#####oo#######o#o#oo######o#o#o#o#o#o#######",
    "..................................######o#o#o#o#o#ooo#ooo#ooooooo#oo##o#ooo#####oo##########o##o########o###o############",
    "................................#######oooooooooooooooooooooooooooo#ooooo######oo########o#o#ooo#####o#o#o#o#o#o#o#o####.",
    "...............................#######o#o#o#o#o#o#o#o#o#ooooooo#oo##ooo#######oo##########o##oo#######o###o###o#########.",
    "..............................######ooooooooooooooooooooooooooooo#ooo######o#oo######o#o#o#o#o#######o#o#o#ooo###o######.",
    ".............................#######o#o#o#ooo#ooo#oooooooo##o#o#oooo######o#o#######o###o###o#####o#o###o##oo###########.",
    "............................######oooooooooooooooooo#ooooo#o#o#ooo#####o#o#oo######o#o#o#o#oo####o#o#o#o#o#o#####o######.",
    "...........................#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#####o#ooo#######o###o###oo####o#o###o###oo############.",
    "..........................######oooooooooooooooooo#ooo#o#o#o#oo######o#o#o#######o#o#o#o#o#o###o#o#o#o#oooo######o######.",
    ".........................#######o#o#o#ooo#ooo#ooo#oo##o#o#o#oo####o#o#ooo#######o###o###o#o#########o###o#o############..",
    ".......................######ooooooooooooooooooooooo#o#ooo#oo####o#o#ooo#o#####o#o#o#o#o#o#######o#o#o#o#oo####o#o#####..",
    "......................######o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####o#o#ooo#o#####o###o###o##o########o###oo#o#############..",
    "......................#####oooooooooooooooooooo##o#o#ooo#oo####o#o#ooo#o#####o#o#o#o#o#ooo#####o#o#o#ooo#o###o###o#####..",
    ".....................#####o#o#o#o#ooo#ooo#ooo###o#o#o#o#o#####o#o#o#o#o#####o###o###o###o#######o###o#o#o##############..",
    "....................#####ooooooooooooooooooo###o#o#ooo#oo####o#o#o#o#oo####o#o#o#o#o#o#o#######o#o#o#oo#o####o#o#o####...",
    "...................#######o#o#o#o#o#o#ooooo#o#o#o#o#o#oo####o#o#o#o#oo####o###o###o###oo######o###o##o#oo#############...",
    "..................######oooooooooooooooooo#o#o#o#ooo#oo####o#o#o#o#oo####o#o#o#o#o#o#oo######o#o#o###o#o#####o########...",
    ".................#######o#o#o#ooo#ooooooo#o#o#o#o#o#oo####o#o#ooo##o####o###o###o###oo######o###o###oo#o##############...",
    "................######oooooooooooooooooo#o#ooo#ooo#oo####o#o#o#o##o##o#o#o#o#o#o#o#ooo#####o#o#o#o#oo#o####o#o#o#####....",
    "................######o#o#o#o#o#o#ooooo#o#o#o#o#o#oo####o#o#o#o##o####o###o###o###o#o#########o####oo#o##############....",
    "...............#####oooooooooooooooooo#o#ooo#ooo#oo####o#o#o#o##o####o#o#o#o#oo####o#######o#o###o#o#oo######o#######....",
    "..............######o#o#o#ooo#ooooooo#o#o#o#o#o#oo####o#o#o#oo######o###o###oo####oo########o#####oo#o##############.....",
    ".............#####oooooooooooooooooo#o#ooo#o#o#oo####o#o#o#oo######o#o#o#o#oo####oo######o#oo####oo#o####o#o#o#o####.....",
    "............######o#o#o#o#o#o#ooooo#o#o#o#o#o#oo####o#o#o#ooo#####o###o###oo#####oo#######oo######o#o###############.....",
    "............#####ooooooooooooooooo#o#ooo#o#o#oo####o#o#o#ooo#####o#o#o#o#ooo###o#o#######oo######o#oo####o###o#####......",
    "...........#####o#o#o#ooo#ooooooo#o#o#o#o#o#o#####o#o#o#ooo#####o###o###oo######o#######ooo######o#o###############......",
    "..........#####oooooooooooooooooo##ooo#ooo#oo###oo#o#o#ooo#######o#o#o#ooo###o#oo######o#o#####ooooo###o#o#o#o#####......",
    ".........#######o#o#o#o#o#oooooo##o#o#o#o#o#####o#o#o#ooo#########o###ooo#####oo######o#o#######o#o################......",
    ".........#####ooooooooooooooo#o##ooo#ooo#oo####o#o#o#ooo#######o#o#o#o#o#####oo######o#oo####o#o#oo######o########.......",
    "........######o#o#ooo#oooooo#o##o#o#o#ooo#####o#o#o#ooo#########o###o#o#####ooo#####o##o######oo#o################.......",
    "........#####oooooooooooooo#oo#ooo#ooo#o####oo#o#o#o#o#######o#o#o#o#o#####ooo#######ooo###o#oo#oo###o#o#o#o#####........",
    ".......#####o#o#o#o#o#oooo#oo#o#o#o#o#o#####o#o#o#ooo#########o###o#o#####o#o########oo######oo#o################........",
    ".......####ooooooooooooooooo#ooo#ooooo####oo#o#o#o#o#######o#o#o#o#oo####o#o#########o#######o#oo####o###o######.........",
    "......######o#o#o#ooo#ooooo###o#o#ooo#####o#o#o#o#o#########o###o#oo####o#o#########o#######o##o################.........",
    "......####oooooooooooooooo##oo#o#o#o####oo#o#o#o#o#######o#o#o#o#oo####o#o#######o#o#####o#oo#o####o#o#o#o#####..........",
    ".....#####o#o#o#o#o#oo#oo###o#o#ooo#####o#o#o#o#o#########o###o##oo###o#oo########o########o##o################..........",
    ".....####oooooooooooo#oo##oo#o#ooo####oo#o#o#ooo#######o#o#o#o#ooo###o#oo########o#######ooo#o#######o###o#####..........",
    "....######o#o#ooo#oo#oo###o#o#ooo#####o#o#o#ooo#########o###o##oo###o##oo########oo#######o#oo################...........",
    "....####ooooooooooo#ooo##o#ooo#o####oo#o#o#o#o#######o#o#o#o#ooo###o#ooo#####o#ooo#####o#oo#o####o#o#o#o######...........",
    "...#####o#o#o#o#o#oooo##o#o#ooo#####o#o#o#o#o#########o###o##oo######oo########oo###o###oo#oo################............",
    "...####oooooooooooooo##o#ooo#o####oo#o#o#ooo#######o#o#o#o#o#o#####ooo#######o#o###ooo##o##o#####o###o######.............",
    "..######o#o#o#oooooo##o#o#o#o#####o#o#o#ooo#########o###o###o######oo#########o###oo###o##o#################.............",
    "..#####ooooooooooooo#o#ooo#oo###oo#o#o#ooo#######o#o#o#o#o#o#o###ooo#####o#o#oo###oo#ooo##o####o#o#o#o######.............",
    "..####o#o#o#o#o#ooo#o#o#o#o#####o#o#o#ooo#########o###o###o###o##oo#########oo###o####o##o#################..............",
    ".#####oooooooooooo#o#ooo#oo###oo#o#o#ooo#######o#o#o#o#o#o#o#o#ooo#######o#oo###oo###o##oo###o###o###o#####..............",
    ".#####o#o#ooo#ooo###o#o#o#####o#o#o#ooo#########o###o###o###o##oo#########oo###oo###oo##o#################...............",
    ".####ooooooooooo###ooo#oo###oo#o#o#ooo#######o#o#o#o#o#o#o#o#oo########o#oo###oo#o#oo##o#####o#o#o#o#####................",
    ".#####o#o#o#ooo###o#o#oo####o#o#o#ooo#########o###o###o###o#oo###########o####o####o###o#################................",
    "#####ooo#ooooo###ooo#oo####o#o#o#ooo#####o#o#o#o#o#o#o#o#o#oo########o##oo###o###oo###o######o###o######.................",
    "######o#o#ooo#o#o#o#ooo###o#o#o#ooo#####o###o###o###o###o#oo###########o#########o#####################..................",
    "#####o#ooooooo#ooo#ooo###o#o#o#ooo#####o#o#o#o#o#o#o#o#o#oo######o#o#ooo###o#o#ooo###o#o#o#o#o#o#o#####..................",
    "####o#o#o#o#o#o#o#ooo###o#o#o#ooo#####o###o###o###o###o#o############o#########oo#####################...................",
    "#####ooooooo#o#o#ooo###o#o#o#ooo#######o#o#o#o#o#o#o#ooo#########o#oo####o###o#o#####o###o###o#######....................",
    "####o#o#o#o#o#o#ooo#####o#o#ooo#########o###o###o###ooo###########oo##########o######################....................",
    "####oo#ooooo#o#ooo#####o#o#ooo#######ooooo#o#o#o#o#oo########o#o#oo####o#o#o#o#####o#o#o#o#o#o######.....................",
    "####o#o#ooo#o#o#o#####o#o#ooo########oo###o###o###oo############oo##########o######################......................",
    "#####ooo#o#o#oooo####o#o#ooo#######ooo#o#o#o#o#o#oo##########o#oo####o###o#o#####o###o###o########.......................",
    "####o#o#o#o#o#oo###o##o#ooo########oo###o###o###o#######o#####o###########o#######################.......................",
    "####oo#ooo#oooo###o##o#ooo#######ooo#o#o#o#o#ooo###o###o#o#ooo#####o#o#o#o#####o#o#o#o#o#o#######........................",
    "####o#o#o#o#ooo##o##o#ooo#######ooo###o###o##o####o###o####oo###########oo######################.........................",
    "#####ooo#ooo#o##o##o#ooo#######ooo#o#o#o#o#oo####o###o###ooo#####o###o#o#####o###o###o#########..........................",
    "####o#o#o#o#o#####o#ooo#####o##oo###o###o#oo###oo###o####o###########oo#######################...........................",
    "####oo#ooo#oo####o#ooo#####o#oo##o#o#o#oooo###oo###o#o#oo######o#o#ooo#####o#o#o#o#o#o#o#####............................",
    "######o#o#oo####o#o#o#####o##o####o###ooo####oo###o##ooo###########oo#######################.............................",
    "#####ooo#ooo###o#o#o#o###o#oo##o#o#o#ooo####oo###o##oo#######o###ooo#####o###o###o#########..............................",
    ".#####o#ooo###o#o#o#o#o#o##o####o###oo#####o####o##oo############oo#######################...............................",
    ".####o#ooo#####o#o#o#o#o#ooo#o#o#o#oo#####o##o#o#oo######o#o#o#oo######o#o#o#o#o#o#######................................",
    ".#####o#oo####o#o#o#o#o##oo###o###oo####oo####oooo############oo########################.................................",
    "..####ooo####o#o#o#o#o#ooo#o#o#o#oo####oo##o#ooo#####o###o##oo#######o###o###o#########..................................",
    "..######o###o#o#o#o#o#ooo###o###o#####oo####o##############oo#########################...................................",
    "..#####o#o#o#o#o#o#o#ooo#o#o#o#o#####oo##o#o#o#o###o#o#o#oo######o#o#o#o#o#o#o#######....................................",
    "...#####o#o#o#o#o#o#ooo###o##oo#####o#####o#############oo##########################.....................................",
    "...######o#o#o#o#ooo#o#o#o#ooo#####o###o#o###o###o###ooo#####o###o###o###o#########......................................",
    "....######o#o#o#o###o###o###o#####o#####o###########oo########o##################........................................",
    "....#####o#o#ooooo#o#o#o#o#o#########o#o#o#o#o#o#oooo######ooo#o#o#o#o#o########.........................................",
    ".....#####o#ooo###o###o###o#######o###o#########oo########o#o##################..........................................",
    "......#####o#o#o#o#o#o#ooo#######o#o#o###o###ooo#########o###o###o###o########...........................................",
    ".......#####o###o###o###o#######o###o#######oo##########o###################.............................................",
    ".......######o#o#o#o#o#oo######o#o#o#o#o#o#o#######ooo#o#o#o#o#o#o########...............................................",
    "........######o###o###o#o#o###o###o###############o#o####################................................................",
    ".........######o#o#o#o#o###o#o#o#o###o###o###o#o#o###o###o###o##########.................................................",
    "..........######o###o###o###o#o#o#o#o###o#o#o#o#######################...................................................",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....................................................",
    "............#######################################################......................................................",
    "..............#######o###o###o###o###o###o###o###o###o###########........................................................",
    "...............#########o######################################..........................................................",
    "................#########o#o#o#o#o#o#o#o#o#o#o#o#############............................................................",
    ".................##########################################..............................................................",
    "...................#####################################.................................................................",
    ".....................################################....................................................................",
    ".......................############################......................................................................",
    "..........................#####################..........................................................................",
    "..............................############..............................................................................."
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
    const t=frame%58,tip=pulse(t,3,16,17,34);
    const angle=-.143*tip+.039*pulse(t,34,39,40,48);
    rotate(nut,37,99,angle,R(2.5*tip),-R(3.6*tip));
    if(t>11&&t<=30){
      const x=R(28+(t-12)*2.4),y=R(58-(t-12)*2.15);
      stroke(x,y,x+7,y-7,1,'o');
    }
    return canvas;
  };
})();
return almond_mono;
},
function(){
const cashew_mono = (() => {
  // カシューナッツ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const kernel = { x: 4, y: -4, rows: [
    ".........................................................##################................................................",
    ".....................................................##########################............................................",
    "..................................................################################.........................................",
    "................................................####################################.......................................",
    ".............................................################o#o#o#o#o################.....................................",
    "...........................................#############o#ooooooooooooooooooo###########...................................",
    ".........................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..................................",
    ".......................................##########oooooooooooooooooooooooooooooooooo########................................",
    ".....................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............................",
    "...................................#########o#oooooooooooooooooooooooooooooooooooooooo########.............................",
    ".................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "................................########ooooooooooooooooooooooo#ooooooooooooooooooooooooo#######...........................",
    "..............................#########o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#######..........................",
    ".............................#########oooooooooooooooooooooooooooooooooooooooooooooooooooooo######.........................",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######........................",
    "...........................######oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........................",
    ".........................########o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o#o######.......................",
    "........................########o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......................",
    ".......................######o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#o#o#o#####......................",
    "......................######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....................",
    ".....................######o#o#o#o#o#o#o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o###o#o#o#o#ooo#o#o#o####.....................",
    "....................######o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#oooooooo#####....................",
    "...................######o#o#o#o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o#o#o#o#o#o#o#o#####....................",
    "..................######ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#####...................",
    ".................######o#o#o#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".................#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#oo#####..................",
    "................#####o#o#o#o#o#o#o#o#ooooooo#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "...............#####ooo#ooooooooooooooooooo##oooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooooo#ooo######..................",
    "..............#######o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####..................",
    "..............######o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#ooo#oo#####..................",
    ".............######o#o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#####..................",
    "............#####oo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo######..................",
    "............#####o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o####...................",
    "...........#####o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#oo####...................",
    "..........#####o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#####....................",
    "..........######ooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo####....................",
    ".........######o#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    ".........#####o#o#ooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.....................",
    "........#####o#o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "........####ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#oooooooooooooo########.......................",
    ".......######o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######o#o#o#o###o###o#o#o#o#o###########........................",
    ".......#####o#o#ooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#oo#############..........................",
    "......#####o#o#o#o#o#ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###o##########################...........................",
    "......######ooo#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#ooo#o#########################.............................",
    ".....######o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###########################................................",
    ".....#####o#o#o#ooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#ooo######################....................................",
    ".....####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o##############.............................................",
    "....#####oo#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o########....................................................",
    "....#####o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#o#######......................................................",
    "...#####o#o#o#oooooooooooooooooooooooo##o#ooo#ooo#o#o#o#o#o#o######........................................................",
    "...######o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o######.........................................................",
    "...#####ooo#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o######..........................................................",
    "...####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o####...........................................................",
    "..######o#o#o#ooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####...........................................................",
    "..#####o#o#o#o#o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o####...........................................................",
    "..####o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#####.........................................#######...........",
    "..#####o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.......................................###########.........",
    ".#####o#o#o#ooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####....................................###############........",
    ".######o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####..................................###################......",
    ".####oo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#####.................................##########ooo########.....",
    ".####o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####...............................##########ooo#ooo######.....",
    ".#####o#o#o#ooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####.............................#########oooooooooooo#####....",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........................#########o#ooo#ooo#ooo######...",
    "#####oo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#####........................########oooooooooooooooooo####...",
    "#####o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######......................#########o#o#ooo#ooo#ooo#ooo#####..",
    "######o#o#o#ooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o######...................#########oo#ooo#ooooooooooooooo####..",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o######................#########o#o#o#o#o#ooo#ooo#ooo#o######.",
    "####ooo#ooo#oooooooooooooooooooooooo##o#ooo#ooo#o#o#o#o#o#o#o#o#######...........###########oooooooooooooooooooooooooo####.",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#ooo#ooo#ooo#ooo#o####.",
    "####o#o#o#o#ooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#######################o#o#o#ooo#o#o#oooooooooooooooo#####",
    "#####o#o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################o###o###o#o#o###o#ooo#ooo#o#o#o#o#####",
    "####ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#################o#o#o#o#ooooo#o#ooooooooooo###oooo#####",
    "#####o#o#o#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o###o###o#o#o#####ooo#ooo#o####oo#o#####",
    "####o#o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo###ooooo#####",
    "#####o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo###o#o#o#####",
    "####ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#ooooooo#ooooo####ooooo#####",
    "#####o#o#o#o#o#ooooooo#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#####ooo#o#o#ooo#####o#o#o#####",
    "######o#o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooooooo###oooooo#####",
    "#####o#o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o###o###o###o###o###o#######ooooo#o#o#ooo#o#####o#o#o#####",
    "#####oo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#ooooooooooooooooooooo#o#o#o#o#o#ooooooo#ooooooo#####oooooo####.",
    "#####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###o###o###o###o#######ooo#o#o#o#o#o#o#o###o#o#o#o####.",
    ".#####o#o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooo###o#ooooo#####.",
    ".####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o###o##########oooo#o#o#o#o#o#o#o#####o#o#o######.",
    ".#####o#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooo#ooooooooo#o###ooooooo####..",
    ".######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####o#o#o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#ooooooooo#ooo#ooo#ooooooooo#o#o#o#oooooo#####..",
    "..#####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#ooooo#####...",
    "..#####o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..######o#o#o#o#o#ooooooooooo##ooooo#oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#ooooooo####....",
    "...####o#o#o#o#o#o#ooo#o#ooo#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo#o#o#o#o#oooooo####.....",
    "....#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "....####o#o#o#o#o#o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#o#oooooo#####......",
    "....#####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooooooooo#oooooooooo#o#o#o#o#ooooo#####.......",
    ".....######o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".....#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo#o#o#o#o#oooooo#####........",
    "......#####o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "......######ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooo#o#o#o#o#ooooooo#####.........",
    ".......######o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".......#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooo#####...........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    ".........#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooo######............",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..........######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooo######..............",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "...........######oo#o#o#ooo#oooooooooooooooooo##ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooooo######................",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    ".............#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#oooooo#######..................",
    "..............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "...............######oo#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooooooooooo#######.....................",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#########.......................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#ooo##########..........................",
    "....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########............................",
    "......................########o#o#ooooooooooooo#o#o#o#o#o#o#o#ooooooooooooooo#o#o############..............................",
    ".......................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############................................",
    ".........................#########o#o#o#ooooooooooooooooooooooooooooo#o#o#o#############...................................",
    "..........................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.....................................",
    "............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.......................................",
    "..............................#############o#o#o#o#o#o#o#o#o#o#o#################..........................................",
    "................................################o#o#o#o#o#o###################.............................................",
    "...................................########################################................................................",
    "......................................#################################....................................................",
    "...........................................#######################........................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 20, 1, 1);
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,sway=.088*sin(t*PI/26);
    const angle=-.34+sway;
    rotate(kernel,60,60,sway,R(28*sway));
    const light=pulse(t,5,18,20,35);
    if(light){
      const a=3.19+1.1*light+angle;
      glint(60+R(39*cos(a)+30*sway),60+R(43*sin(a)),t<10?3:6);
    }
    return canvas;
  };
})();
return cashew_mono;
},
function(){
const prune_mono = (() => {
  // プルーン　12fps・50コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plum = { x: 2, y: 0, rows: [
    "................................................................................##########..........................",
    "..............................................................................###############.......................",
    "............................................................................###################.....................",
    "..........................................................................#######################...................",
    ".........................................................................#########################..................",
    ".......................................................................#########o###o###o###########................",
    "......................................................................###############################...............",
    "...................................................................#########o#o#o#o#o#o#o#o#o#o########.............",
    ".............................................................###########################################............",
    "....................................................######################o#o###o###o###o###o###o#########..........",
    "...............................................########################o###################################.........",
    "............................................##############o###########o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#######........",
    "..........................................###########o###o###o#################o#o#o#o#o#o#o################........",
    "........................................##########o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooooooooo#o#o#o###o########.......",
    ".......................................########o#o#o#o#o#o#o#o#o###o#o#o#o#o#ooo#o#o#ooooooo#o#o##############......",
    ".....................................#########o#o#o#o#ooo#####o#o#o#o#o#o#ooooooo#ooo#ooooooooooo#o#o#o#o#####......",
    "....................................#########o###o#o#################o###o#o#o#o###########o#o#o###############.....",
    "...................................#######o#o#o#ooo#############o#o#o#o###ooo###o###o###o###o#o#####o###o######.....",
    ".................................########o#o#o#o#################o#o#o###ooo###################o################....",
    "................................########o#o#o#ooo###############o#o#o#o###oo##o#o#o#o#o#o#o#o##o####o#o#o#o#####....",
    "...............................##########o#o#o#o#o###############o###o###################o#####o#################...",
    "..............................######o#o#ooo#o#ooo#o###########o###o#oo##########o###o###o###########o###o########...",
    ".............................######o#o#o#o#o#ooo#o#########o###o###o#o###############o#o#######o#################...",
    "............................######o#o#ooo#ooooooo#####o#o##oo#######o###########o#o#o#o#########o###o#o###o#######..",
    "...........................##########o#ooo#o#o#o#########o###########o#############o#o#o##########################..",
    "..........................######o#o#o#ooooo#o#####o#o#o###########o#oo##########o###ooo#########o###o#############..",
    "..........................#####o###o#ooo#o#o#######o#o#########o#o#o#o#############o#ooo##########################..",
    ".........................#####o#o#ooooooo#######o#o#o#######o#o#o#ooo###########o#o#o#ooo#######o#####o###o#######..",
    ".........................########o#ooo#o###########o#############o#o#o###############o#o#######o##################..",
    "........................######o#o#ooooo#######o#o#######o###o#o#o#o#o###########o###o#o#o#########################..",
    "........................#######o#o#ooo#########o#############o#o#o#o#################ooo##########################..",
    ".......................#####o#o#o#oooo########o#o#####o#o#o#o#o#o#ooo#########o#o#o#o#ooo#####o###o###o###o#######..",
    ".......................########o#ooooo###################o###o###o#o#################o#o#####o####################..",
    ".......................#####o#o#ooooo#######o#o#####o#o#o#o#o#o#ooo#############o###o#o#o####o####################..",
    "......................#####o###o#o#o###########o###o#o#o#o#o#o#o#o#################o#ooo##########################..",
    "......................######o#ooo#oo########o#o#o#o#o#o#o#ooo#ooo###########o#o#o#oooooo###oo#####o###o###o#######..",
    "......................#######o#o#o###############o###o###o#o#o####################oooo#o###o###########o##########..",
    ".....................#####o#o#ooo#o#########o#o#o#o#o#o#ooo#o#o#############o###o#ooo#o###############o#o#########..",
    ".....................######o#o#o#o#########o#o#o#o#o#o#o#o#o#o###################ooo#o###############o#o#o########..",
    "....................######o#o#ooo#o#######o#o#o#o#ooo#ooo#o###############o#o#o#ooooo#########o###o#o#ooo#o######...",
    "...................##########o#o#o###########o###o#o#o###o#####################ooooo#################o#o#o#######...",
    "..................######o#o#o#ooo#########o#o#o#ooo#o#o#################o###o#o#ooo#################o#o#o#o#######..",
    ".................######o###o#o#o#o#######o#o#o#o#o#o#o#######################ooo#o#################o#o#o#o########..",
    "................######o#o#o#o#ooo#######o#o#o#ooo#o#o#################o#o#ooooooo#########o###o###o#o#ooo#o#######..",
    "...............##########o###o#o#o#######o###o#o#o#####################o#o#o#o#o#########o###########o#o#o#########.",
    "..............######o#o#o#o#ooo#o#o#####o#o#ooo#o#o#################o#o#ooo#o#o#########o#########o#o#ooo##########.",
    ".............######o###o#o#o#o#o#o#####o#o#o#o#o#o#################o#o#o#o#o#o#########o#########o#o#o#o#o#########.",
    "............######o#o#o#o#ooo###o#####o#o#ooo#o#o###############o#ooooooo#o#o#########o###o###o#o#o#o#ooo#####o#####",
    "...........##########o###o#o#o###########o#o#o#################o#o#o#o#o#o#######################o#o#o#o############",
    "..........######o#o#o#o#ooo#o#########o#ooo#o#o#############o#o#ooooo#o#o#######################o#o#ooo#############",
    ".........######o###o#o#o#o#o#########o#o#o#o#o#o#############o#o#o#o#o#############o###########o#o#o#o#o############",
    "........######o#o#o#o#ooo#o#########o#o#o#ooo#o###########o#o#ooo#ooo#o###########o###o###o###o#o#ooo#o#######o#####",
    "........#########o###o#o#o###########o###o#o#o###############o#o#o###o###########o###########o###o#o#o##############",
    ".......#####o#o#o#o#ooo#o###########o#o#ooo#o###########o###o#o#o###############o###########o#o#o#ooo###############",
    "......#####o###o#o#o#o#o#####o#######o#o#o#ooo#################################o#########o#o#o#o#ooo################",
    "......######o#o#o#ooo#o###ooo#oo##o#o#o#o#oooo##########o#o#o#o#o#############o###o###o#o#o#o#oooooo######o###o#####",
    ".....########o###o#o#o##oo#o#o#o#####o#o#ooooo###############################o###########o#o#o#o#o##################",
    "....######o#o#o#ooo#o##oooooo#o#o#o#o#o#ooooo###########o###o#############o###########o#o#o#ooo##########o##########",
    "....#######o#o#o#o#o#ooooooo#o###o#o#o#ooooo#############################o#########o#o#o#o#o#o######################",
    "...#####o#o#o#ooo#o#ooooo#ooo#o#o#o#o#ooooooo#########o#o#o#############o#o###o###o#o#ooo#ooo#########oo######o#####",
    "...##########o#o#o#ooooo#o#######o###o#ooo#o#####################################o###o#o#o###########o#############.",
    "...#####o#o#ooo#o#ooooo#o###o#o#o#o#ooo#ooo#############o#############o#######o#o#o#ooo#o###########oo#############.",
    "..#####o#o#o#o#o##oooo#o###o#o#o#o#o#o#o#o#o#######################o#o#######o#o#o#o#o#o###########o###############.",
    "..####o#o#ooo#o##ooooooo##o#o#o#o#ooo#ooo#o#########o#o###########o###o###o#o#o#o#ooo#o############o######o#######..",
    "..#######o#o#o###ooo#o###o###o#o#o#o#o#o#o#######################o###########o#o#o#o##############################..",
    ".#####o#o#o#o###ooooo###o#o#o#o#ooo#o#ooo###########o###########o#########o#ooo#ooo###############o##############...",
    ".######o#o#o###ooooo###o#o#o#o#o#o#o#ooo#######################o#########o#o#o#o#o###############o###############...",
    ".#####o#o#oo###ooo#o##o#o#o#o#ooo#oooooo##########o###########o#o#o###ooooooo#oo##############o#######o###o#####....",
    ".####o###o######o####o###o#o#o###o#o#o#######################o#######o#ooooo#o###################o##############....",
    "######o#ooo#########o#o#ooo#o#o#o#ooo#o#########o###########o#o###o#o#ooooo#o###################o##############.....",
    "#####o#o#o#########o#o#o#o#o#o#o#ooo#o#####################o#o###o#o#ooooo#o##################################......",
    "####o#ooo#########o#o#ooo#o#o#ooooooo#########o#o#########o#o#o#o#ooo#ooo#o###########o###o###oo######o#######......",
    "#####o#o#########o###o#o#o###o#o#o#o#####################o###o#o#o#o#o#o#o###############o#####o#############.......",
    "####o#o#o#######o#o#ooo#o#o###ooo#o#########o###o########oo#o#o#ooo#ooo#o#########o#####o###################........",
    "#####o#o#######o#o#o#o#o#o#####o#o#######################o#o#o#o#o#o#o#o#######o#o#####o###################.........",
    "####o#oo######o#o#ooo#o#o######o##########o#o#o#########o#o###ooo#o#o#o#######oo######o#######o###o#######..........",
    "#####o#o#####o###o#o#o###############################o###o###o#o#o###o#####o#########o#o#################...........",
    "####o#o#####o#o#ooo#o###################o###o#######o#####o#ooo#o#o#oo####o###########o##################...........",
    "#####o#######o#o#o#o#####################################o#o#o#o#o#o#####o###########o##################............",
    "####o#o#####o#o#o#o###############o#o#o#o##########oo###o#ooo#o#o#ooo###o#####o###o#o#########o########.............",
    "###########o#o#o#o#################################o#######o#o###o#o###o#############o################..............",
    "####o#######o#o#o###############o###o#############o#######ooo###o#o#################o################...............",
    "###########o#o#o#################################o#######o#o#o#o#o#################o################................",
    "####o#o###ooo#o#############o#o#o#o############oo#####o###ooo#o#o#o#######o###o###ooo#####o########.................",
    "###########o#o###############################o#o###########o#####o###############o#o##############..................",
    "####o#####o#oo##############o###############oo################o#oo##########o#o##oo##############...................",
    "#########o#o#######################o#########################o#o#o#######o#o#o#o#######o########....................",
    "####o#o###o#o###########o#o#o##oo#ooo#####o#######o###o###o#o#ooo#######o#ooo#oo######o#########....................",
    "#########o###################o#o#o#o#o###o###############o###o#o#########o#o#o#######o#########.....................",
    "##########o#############o###o#ooooo#o#o#o#o#o#########o#o#o#ooo#######o#ooo#oo######o#########......................",
    "#######################o#####ooo#o#o#o#o#o###########o#o#o#o#o#o#####o#o#o#######o#o#########.......................",
    ".#####o###o#########o#oo####ooooo#o#o#o#o#o###o###o#o#o#o#ooo#o#####o#oo###o######o###o######.......................",
    ".##########################o#o###o###o###########o###o#o#o#o#o#######o#####o################........................",
    "..######o###########oo####o#o#o#o#o###########o#o#o#ooo#ooo#######o#oo####o#################........................",
    "..###################o###o#o#o#o#############o#o#o#o#o#o#o#######o#o#####o#################.........................",
    "...#####o##########oo#####ooo#o###o###o###o#o#ooo#ooo#o#o#######o#oo##########o###o#######..........................",
    "...################o#####o#o#o###########o###o#o#o#o#o###########o########################..........................",
    "....####################o#o#o############oo###o#ooo#o#########o#oo######o################...........................",
    ".....##############o#####ooo#########o#o#o#####o#o###########o###o#####o#################...........................",
    "......#############o######oo##o###ooo#########o#o#############oo##############o###o#####............................",
    "......#############################o#########o#############o#o#########################.............................",
    "......############o#######o#################o#o##########o############################..............................",
    ".......####################o#######o###o#o#o#o#######################################...............................",
    ".......###########o#######o###o###o####oo#o#o##########o##############o###o#########................................",
    ".......##################o#######o#####o#o#########################################.................................",
    "........####o###o###############oo####o#o#o##########o############################..................................",
    "........#####################o#o#####o#o#o######################################....................................",
    ".........#####o#o#o#######o#o#########o#o#o###############o###o###############......................................",
    ".........###################################################################........................................",
    "..........######o########o################################################..........................................",
    "...........#############################################################............................................",
    "............######o#######ooo#o###o###o###########o###o#############................................................",
    "............#################o##################################....................................................",
    ".............################oo#o#######oo####################......................................................",
    "..............###################o#o#o#o#####################.......................................................",
    "...............###########o###o###o###o###o###o############.........................................................",
    ".................#########################################..........................................................",
    "...................#####################################............................................................",
    ".....................#################################..............................................................",
    ".......................#############################................................................................",
    "..........................#######################...................................................................",
    "...............................###############......................................................................"
  ] };

  const groove = { x: 30, y: 25, rows: [
    "................................................#....",
    "..............................................#####..",
    ".............................................#######.",
    ".............................................#######.",
    "............................................#########",
    "............................................#########",
    "............................................#########",
    "...........................................#########.",
    "...........................................###o#o###.",
    "..........................................#####o####.",
    "..........................................####o####..",
    ".........................................####o#####..",
    "........................................####o#o###...",
    ".......................................####o######...",
    "......................................####o#o####....",
    ".....................................####o#######....",
    "...................................#####o#o#####.....",
    ".................................######o#######......",
    "...............................#####o#o#o#####.......",
    ".............................####o###o#######........",
    "...........................###o#o#o#o#######.........",
    "..........................#####o###o#######..........",
    ".........................###o#o#o########............",
    ".......................##o###o#########..............",
    "......................##o#o#o#########...............",
    ".....................##o############.................",
    "....................##o#o#########...................",
    "...................##o##########.....................",
    "..................####o#######.......................",
    "..................###########........................",
    ".................###o#o#####.........................",
    ".................####o#####..........................",
    "................####o#####...........................",
    "................#########............................",
    "...............##########............................",
    "...............#########.............................",
    "...............#########.............................",
    "..............#########..............................",
    "..............#########..............................",
    "..............#########..............................",
    ".............#####o####..............................",
    ".............#########...............................",
    ".............#####o###...............................",
    "............#####o####...............................",
    "............####o####................................",
    "...........####o#####................................",
    "..........####o#####.................................",
    "..........###o######.................................",
    ".........###o######..................................",
    "........###o#######..................................",
    ".......###o#######...................................",
    "......###o#######....................................",
    ".....###########.....................................",
    ".....####o#####......................................",
    "....####o######......................................",
    "...###########.......................................",
    "...##########........................................",
    "..#####o####.........................................",
    "..#########..........................................",
    ".#########...........................................",
    ".#########...........................................",
    ".#########...........................................",
    "#########............................................",
    "#########............................................",
    ".#######.............................................",
    ".#######.............................................",
    "..#####..............................................",
    "....#................................................"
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
    const t=frame%50,squeeze=pulse(t,5,15,22,32);
    const squash=1-.096*squeeze;
    stretch(plum,60,94,1+.066*squeeze,squash);
    if(squeeze>.1)stretch(groove,60,94,1+squeeze*.34,squash);
    if(squeeze>.48)stroke(36,65,43,65,0,'o');
    return canvas;
  };
})();
return prune_mono;
},
function(){
const kombu_mono = (() => {
  // 昆布　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const kelp = { x: 22, y: -1, rows: [
    "..........................#####...........................................",
    "........................#########.........................................",
    "......................#############........#########......................",
    ".....................#################################....................",
    "...........#####....########o###########################......#####.......",
    ".........#########.######################################...#########.....",
    "........################o###o#o#o###############o#####################....",
    ".......####################o#o#o#######################################...",
    "......######o#########o#o#o#ooooo#o#o#o###o#o#o#o#o#o###########o######...",
    "......#########################o########################################..",
    ".....#######o###o###o###o#o#o#ooo#o#o#o#####o#o###o#o###o###o###o#######..",
    ".....##################o###o###o#o#o###o###o###o###o####################..",
    "....######o#o###o#o#o#o#o#o#o#ooooo#o#o#####o##o####o#o#o#o#o#o#o#o#####..",
    "....#######################o#o#o#o#############o#########################.",
    "...#####o###o###o#o#o#o#o#o#o#o#ooo#o#o#####o###o###o###o###o###o########.",
    "...######o#########o###o###o#o#o#o#o###o#####################o###########.",
    "..######o#######o#o#o#o#####o#o#ooooo#o#o###o#o#o###o#o#o#o#######o#o####.",
    "..###########################o#o#o#o######################################",
    ".#######o#######o#o#o#o#o###o#o#ooooo#o#o###o#o#o###o#o#o###o###o###o#####",
    ".######o#######o###o###o###o#o#o#o#o###o##################################",
    ".######o######o#o#o#o##o####o#o#o#ooo#o#o###o#o#o###o#o#o#o#oo##o#o#o#####",
    "#######o###############o###o#o#o#o#o#######################o#o############",
    "####o###########o#o#o#######o#o#o#ooo#o#o###o#o#o###o#o#o####o##o###o#####",
    "#######o#######o###o###o###o#o#o#o#o###o###############o###o#o############",
    "####o#o###o###o#o#o#o##o####o#ooo#ooo#o#o###o#o#o###o#o#o##o##o#o#o#o#####",
    "###########################o#o#o#o#o###########o###########o#############.",
    "####o#o###o#####o#o#o#o###o#o#o#o#ooo#o#o###o#######o#o#o#####o#o###o####.",
    "#######o#######o#o#o#######o#o#o#o#o###o#######o###o###o###o#############.",
    "####o##oo#####o#ooo#o##o####o#o#o#ooo#o#o###o##o####o#o#o##o####o#o######.",
    "#######o#########o#####o###o#o#o#o#o###########o###########o#############.",
    "########o#######ooo#o#######o#o#o#ooo#o#o###o#######o#o#o#######o########.",
    ".######o#o#o#######o###o###o#o#o#o#o###o#######o#o#o###o################..",
    ".#####o#oo######o#o#o##o####o#o#o#ooo#o#####o##o#o##o#o#o#o#o###o#o#####..",
    ".########o#############o###o#o#o#o#o###########o#o######################..",
    "..######oo######o#o#o###o###o#o#ooooo#o#####o####o##o#o#o###o###o#######..",
    "..#######o#########o#########o#o#o#o###o###o###o###o###o#####o#########...",
    "...#######o#####o#o#o#o#o###o#o#ooooo#o#####o##o##o#o#o#o#o#######o####...",
    "...##########################o#o#o#o###########o#############o#########...",
    "....####o#o#########o#o#o###o#o#ooooo#o#####o#####o#o#o#o####o#########...",
    "....#######o#######o#####o###o#o#o#o###o###o###o###o###o###############...",
    ".....#####o###o###o#o#o#######o#ooooo#o#####o##oo###o#o#o#o#o#o########...",
    ".....####################o###o#o#o#o#o#################################...",
    ".....#######o#o#####o#o##o####o#ooooo#o#o###o#o#o###o#o#o###o#o########...",
    ".....##########o#######o#o#####o#o#o#o#o#########o#####################...",
    ".....#####o#o##o####o#o#######o#o#ooo#o#o#####o#######o#o#o#o#oo#######...",
    ".....##########o#########o#####o#o#o#o#o#########o#############o#######...",
    ".....#######o#######o#o##o####o#o#ooooo#o#####o##oo###o#o###o##########...",
    ".....##########o###o###o#o#####o#o#o#o#o#######o###############o########..",
    ".....#####o#o#o#o###o#o#######o#o#o#ooooo#o###o#o#o###o#o#o#o#oo########..",
    "....###########o#########o#######o#o#o#o################################..",
    "....########o#######o#o##o####o#o#o#o#ooo#o#####o#o###o#o###o#o##########.",
    "...############o###o###o#o#####o#o#o#o#o#o#o###o###o###o#################.",
    "...#####o#o#o##o####o#o#oo##o#o#o#o#o#oooooo####o##o####o#o#o#o###o#o#####",
    "..#############o#########o#######o#o#o#o#o#o#######o######################",
    "..######o###o#o###o#o#o#o#o#o#o#o#o#o#ooooo#####o#######o####oo#####o#####",
    "..###########o#####o###########o#o#o#o#o#o#o###o###o###o#o###o############",
    ".#####o#o#o#######o#o##o##o#o#o#o#o#o#ooooo#####o##o####ooo#######o#o#####",
    ".######################o#########o#o#o#o#o#########o#####o################",
    ".#######o#######o#o#o#######o#o#o#o#o#ooooo#####o#######oo##o###o###o#####",
    ".##########o#######o###o###o###o#o#o#o#o#o#####o###o###o###o##############",
    ".#####o#o#o###o#o#o#o##o####o#o#o#o#o#ooo#o###o#o#o###o#o#oo####o#o#o####.",
    ".######################o#########o#o#o#o#################################.",
    ".#######o#o#####o#o#o#######o#o#o#o#o#ooo#o###o#o#o###o##oo#####o#######..",
    "..#########o#######o###o###o###o#o#o#o#o#######o#######o#o##############..",
    "..######o##o####o#o#o##o####o#o#o#o#ooooo#####o###o###o#o###o#o#o######...",
    "...########o###########o#######o#o#o#o#o#########o#####################...",
    "...#####o###o###o#o#o#o#####o#o#o#o#ooooo#####o##o##########o#########....",
    "....#########o#####o###o###o###o#o#o#o#o#######o#o#####o#############.....",
    ".....#####o###o###o#o#oo####o#o#o#o#ooo#o#####o#o######o####o#o#####......",
    ".....##########o#######o#######o#o#o#o#############################.......",
    "......######o#######o#######o#o#o#o#ooo#o###o#o#o###o#o#####o#####........",
    "......#################o#######o#o#o#o#o#######o#o################........",
    ".......#####o#o#o#####ooo###o#o#o#o#ooo#o###o##o#o##o#o###o#o####.........",
    ".......##########o#############o#o#o#o#########o#o###############.........",
    ".......#####o###o#o###o#o###o#o#o#o#ooo#####o#o##oo#o#o##########.........",
    ".......##################o#####o#o#o#o#o###o#######o#############.........",
    ".......#####o#o#o#oo##########o#o#o#ooo#######o###o#o#o###o######.........",
    ".......############o#####o#####o#o#o#o#######o###################.........",
    ".......#####o###o########o####o#o#o#ooo######o####o#o###o########.........",
    ".......############o###########o#o#o#o#o##########################........",
    ".......#####o#o#o#o#o###o#o###o#ooo#ooo#####o###o#o#o#o#####o#####........",
    ".......########################o#o#o#o############################........",
    ".......#####o###o###o###o#######ooo#ooo#########o###o###o###o#####........",
    ".......####################o###o#o#o#o#o###o###o#######o##########........",
    "........####o#o#o#o#o###o##oo###o#o#ooo#o##o####o#o#o#o###o#o#####........",
    "........#########################o#o#o###############o############........",
    ".........#######o#######o#o#o###o#o#ooo#o#o###o#o####o######o#####........",
    ".........####################o###o#o#o#o#######o#################.........",
    "..........######o#o#o#####o#######o#ooo###o###o#o##oo###o#o######.........",
    "..........###################o###o#o#o###o#########o############..........",
    "...........#########o#o#####o#o###o#ooo##o######ooo#####o#######..........",
    "............#########o#############o#o#o#o#####o###############...........",
    ".............#####o####o##o#o#####o#ooo#######o#####o#o#o#####............",
    ".............########o#o#########o#o#o###o###################.............",
    "..............#######o######o#o#o#o#ooo#o###o###o###o########.............",
    ".............########o#o#######o#o#o#o#o###o################..............",
    ".............#####o#####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o######...............",
    ".............########o#############o#o####################................",
    ".............#######o#o#o###o#o#o#o#ooooo#o#o###o########.................",
    ".............##########o#######o###o#o#o###o############..................",
    ".............#####o#o##o####o#o#o#o#ooooo#o#o#o#o#o#####..................",
    ".............######################o#o#o################..................",
    ".............#######o####o######o#o#ooooo#o#o###o#######..................",
    ".............##################o###o#o#o###############...................",
    "..............####o#o#o#o##o####o#o#ooooo#o#o#o#o######...................",
    "..............#######################o#o##############....................",
    "...............#####o###o###oo####o#ooooo#o#o###o#####....................",
    "...............##############o#####o#o#o#############.....................",
    "................########o#o#o#o###o#ooooo#o#o#o######.....................",
    ".................####################o#o############......................",
    "..................##########o#######ooooo###o######.......................",
    "...................############o###o#o#o###########.......................",
    ".....................#######o###o###ooooo#o#o#####........................",
    ".......................##############o#o#o#######.........................",
    "........................########o#o#oooooo#######.........................",
    ".........................########o#o#o#o#o#######.........................",
    "..........................######o#o#ooooooo#####..........................",
    "...........................#############o#######..........................",
    "...........................#####o#o#o#o#o#######..........................",
    "............................#######o####o#######..........................",
    "............................####################..........................",
    ".............................##################...........................",
    ".............................##################...........................",
    "..............................################............................",
    "................................############.............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 18, 1, 1);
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
    const phase=(frame%64)*PI/32;
    kelp.rows.forEach((row,j)=>{
      const y=kelp.y+j,u=(y-60)/2.26;
      const drift=R((116-y)*.094*sin(phase+u*.18));
      const scale=1+.13/1.43*cos(phase+u*.28);
      for(let i=-44;i<=44;i++){
        const color=row[60+R(i*scale)-kelp.x];
        if(color)dot(60+i+drift,y,color);
      }
    });
    return canvas;
  };
})();
return kombu_mono;
}
]);
