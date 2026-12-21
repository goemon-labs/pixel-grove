window.pixelBatch("1441-mono",[
function(){
const peeler_mono = (() => {
  // ピーラー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const yoke = { x: 12, y: -4, rows: [
    "........#########...............................................................#########........",
    "......#############...........................................................#############......",
    "....#################.......................................................#################....",
    "...###################.....................................................###################...",
    "..########oo#oo########...................................................########oo#oo########..",
    "..######o#ooooooo#######.................................................######oooooooooo######..",
    ".######o#ooooooo#o#######...............................................#######o#ooooooo#o######.",
    ".####oooooooooooooo#o####...............................................####ooo#oooooooooooo####.",
    "#####o#o#ooo#ooo#o#o######.............................................######o#o#ooo#ooo#o#o#####",
    "######ooo#ooooooo#ooo#####.............................................####oo#ooooooooooo#oo#####",
    "#####o#ooooooooo#o#o#o#####...........................................#####o#o#o#ooooooooo#o#####",
    "####ooooooooooooooo#oo#####...........................................######ooo#oooooooooooo#####",
    "#####o#ooooo#ooo#o#o#o#####...........................................#####o#o#o#ooo#ooooo#o#####",
    "####o#ooooooooooo#ooo######...........................................####ooo#oooooooooooooo#####",
    "#####o#ooooooooo#o#o#o#####...........................................#####o#o#o#ooooooooo#o#####",
    "####oooooooo#oooooo#oo#####...........................................####o#ooo#oooo#ooooooo#####",
    "#####o#oo########o#o#o#####...........................................#####o#o#o########oo#o#####",
    "####o#oo##########ooo######...........................................####ooo#oo#########ooo#####",
    "#####o#############o#o#####...........................................#####o#o#############o#####",
    "####ooo#####o#####o#oo#####...........................................####o#ooo#####o#####oo#####",
    "#####o#####o#######o#o#####...........................................#####o#o#####o#######o#####",
    "####o#####oo#oo####oo######...........................................####ooo#####oo#oo####o#####",
    "#####o######oo#####o#o#####...........................................#####o#o######oo#####o#####",
    "####ooo#####o#####o#oo#####...........................................####o#ooo#####o#####oo#####",
    "#####o#############o#o#####...........................................#####o#o#############o#####",
    "####o#oo##########ooo######...........................................####ooo#oo#########ooo#####",
    "#####o#oo########o#o#o#####...........................................#####o#o#o########oo#o#####",
    "####oooooooo#oooooo#oo#####...........................................####o#ooo#oooo#ooooooo#####",
    "#####o#ooooo#ooo#o#o#o#####...........................................#####o#o#o#ooo#ooooo#o#####",
    "####o#ooooooooooo#ooo######...........................................####ooo#oooooooooooooo#####",
    "#####o#ooooooooo#o#o#o#####...........................................#####o#o#o#ooooooooo#o#####",
    "####ooooooooooooooo#oo#####...........................................####o#ooo#oooooooooooo#####",
    "#####o#ooooo#ooo#o#o#o#####...........................................#####o#o#o#ooo#ooooo#o#####",
    "####o#ooooooooooo#ooo######...........................................####ooo#oooooooooooooo#####",
    "#####o#ooooooooo#o#o#o#####...........................................#####o#o#o#ooooooooo#o#####",
    "####ooooooooooooooo#oo#####...........................................####o#ooo#oooooooooooo#####",
    "#####o#ooooo#ooo#o#o#o#####...........................................#####o#o#o#ooo#ooooo#o#####",
    "####o#ooooooooooo#ooo#o####...........................................####ooo#oooooooooooooo#####",
    "#####o#ooooooooo#o#o#o#####...........................................#####o#o#o#ooooooooo#o#####",
    "####ooooooooooooooo#ooo####...........................................####o#ooo#oooooooooooo#####",
    "#####o#ooooo#ooo#o###o#####...........................................#####o#o#o#ooo#ooooo#o#####",
    "####o#ooooooooooo#o#o#o####...........................................####ooo#oooooooooooooo#####",
    "#####o#ooooooooo#o###o######.........................................######o#o#o#ooooooooo#o#####",
    "#####oooooooooooooo#ooo#####.........................................#####o#o#o#oooooooooooo#####",
    "#####o#ooooo#ooo#o#o#o#o####.........................................####o#o#o#o#ooo#ooooo#o#####",
    ".#####ooooooooooo#ooo#oo#####.......................................######o#o#ooooooooooo#oo####.",
    ".####o#ooooooooo#o#o#o#o######.....................................######o###o#o#ooooooooo#o####.",
    ".#####ooooooooooooo#ooo#o#######.................................#######ooo#ooo#ooooooooooo#####.",
    ".######o#ooooooo#o#o#o#o#o#######...............................#######o#o#o#o#o#ooooooo#o######.",
    "..#####oo#ooooooo#ooo#ooo#o########...........................########ooo#ooo#ooooooooooo######..",
    "..#####o#ooooooo#o#o#o#o#o#o#########.......................#########o#o#o#o#o#o#ooooooo#o#####..",
    "...#####ooooooooooo#ooo#ooo#oo#########...................##########ooo#ooo#ooo#ooooooooo#####...",
    "....#####ooo#ooooo#o#o#o#o#o#o#o#########...............#########o#o#o#o#o#o#o#ooooo#ooo#####....",
    "....######ooooooooooo##oo#ooo#ooo##########...........#########oo#ooo#ooo###o#oooooooooo#####....",
    ".....#####oooooooooo#o###o#o#o#o#o#o##########.....##########o#o#o#o#o#o###o#oooooooooo#####.....",
    "......#####oooooooooooo#####ooo#ooo#oo##########.###########ooo#ooo#oo###oo#oooooooooo#####......",
    "......#######o#o#ooooo#o#o###o#o#o#o#o#o#################o#o#o#o#o#o###o#o#ooooo#o#o#######......",
    ".......#######o#o#ooooooo#o#####o#o#o#o#o###############o#o#o#o#o#####o#ooooooo#o#o#######.......",
    "........#######o#o#ooooooo#o#o###o#o#o#o#o#o#########o#o#o#o#o#o###o#o#ooooooo#o#o#######........",
    ".........#######o#o#o#ooooooo#o###o#o#o#o#o#o###o###o#o#o#o#o#o###o#ooooooooo#o#o#######.........",
    "..........#######o#o#o#ooooooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#######..........",
    "...........#######o#o#o#ooooooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#ooooooooo#o#o#o#######...........",
    "............#######o#o#o#o#ooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#######............",
    ".............#######o#o#o#o#ooooooo#o#o#o#o#o#ooooo#o#o#o#o#o#ooooooo#o#o#o#o#######.............",
    "...............########o#o#o#o#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#o#o#o#o########...............",
    "................########o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o########................",
    ".................########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    "...................#######o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#######...................",
    "....................#########o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#########....................",
    "......................########o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o########......................",
    ".......................########o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o########.......................",
    ".........................#######o#o#o#o#o#o#o##oooo#o#o#o#o#o#o#o#######.........................",
    "...........................########o#o#o#o#o#####o#o#o#o#o#o#o########...........................",
    "............................########o#o#o#o#o###o#o#o#o#o#o#o########............................",
    "..............................#######o#o#o#o#####o#o#o#o#o#o#######..............................",
    "...............................#######o#o#o#o###o#o#o#o#o#o#######...............................",
    "................................#######o#o#o#####o#o#o#o#o#######................................",
    "..................................######o#o#o###o#o#o#o#o######..................................",
    "...................................######o#o#####o#o#o#o######...................................",
    "....................................#########################....................................",
    ".....................................#######################.....................................",
    "......................................#####################......................................",
    ".......................................###################.......................................",
    ".........................................###############........................................."
  ] };

  const handle = { x: 38, y: 54, rows: [
    ".............###################.............",
    "..........#########################..........",
    "........#############################........",
    "......#################################......",
    "....###########o#o#o#o#o###o#############....",
    "...########oo#ooo#ooo#o#o#o#o#o#o#########...",
    "...######o#o#o#o#o#o#o###o###o############...",
    "..######ooo#o#o#o#o#o#o#o#o#o#o#o###o######..",
    "..#####o###################################..",
    "..####oo############################o#o#####.",
    ".######o####################################.",
    ".####oo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######.",
    ".####o#o#o#o#o#o#o#o#o#o###o###o############.",
    ".####oooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o###o###o##############.",
    ".####oo#ooooo#o#o#o#o#o#o#o#o#o#o###o#######.",
    ".####o#o#ooooo#o#o#o#o#o###o###o############.",
    ".####oooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#ooo#o#o#o#o###o###o##############.",
    ".####oo#ooooooo#o#o#o#o#o#o#o#o#o###o#######.",
    ".####o#o#o#ooo#o#o#o#o#o###o###o############.",
    ".#####ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    ".######o#o#ooo#o#o#o#o###o###o##############.",
    ".#####o#ooo#ooo#o#o#o#o#o#o#o#o#o###o#######.",
    ".######o#o#ooooo#o#o#o#o###o###o############.",
    "..####ooooooooooo#ooo#o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#ooooo#o#o#o###o###o#############..",
    "..####o#ooo#ooo#o#o#o#o#o#o#o#o#o###o######..",
    "..#####o#o#ooooo#o#o#o#o###o###o###########..",
    "..#####oooooooooo#ooo#o#o#o#o#o#o#o#o######..",
    "..#####o#o#ooo#o#o#o#o###o###o#############..",
    "..######ooooooo#o#o#o#o#o#o#o#o#o###o######..",
    "..#####o#o#ooo#o#o#o#o#o###o###o###########..",
    "..#####oooooooooo#ooo#o#o#o#o#o#o#o#o######..",
    "..#####o#o#ooo#o#o#o#o###o###o#############..",
    "..######ooooooo#o#o#o#o#o#o#o#o#o###o######..",
    "..#####o#ooooo#o#o#o#o#o###o###o###########..",
    "..#####oooooo#ooo#ooo#o#o#o#o#o#o#o#o######..",
    "..#####o#ooooo#o#o#o#o###o###o#############..",
    "..####o#ooooo#o#o#o#o#o#o#o#o###o###o######..",
    ".######o#o#o#o#o#o#o#o#o###o################.",
    ".#####ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    ".######o#o#o#o#o#o#o#o###o###o##############.",
    ".####oo#ooo#o#o#o###########o#o#####o#######.",
    ".####o#o#o#o#o#o######o########o############.",
    ".####oooooooo#oo###ooooooo####o#o#o#o#o#####.",
    "#####o#o#o#o#o####oo#####oo##################",
    "#####oo#ooo#o####oo#.....#oo####o###o########",
    "#####o#o#o#o#o##oo#.......#oo##o#############",
    "#####oooooooo###o#.........#o###o#o#o#o######",
    "#####o#o#o#o#o##o#.........#o################",
    "#####oo#ooo#o##oo#.........#oo##o###o########",
    "#####o#o#o#o#o##o#.........#o##o#############",
    "#####oooooooo###o#.........#o###o#o#o#o######",
    ".####o#o#o#o#o##oo#.......#oo###############.",
    ".####oo#ooo#o####oo#.....#oo####o###o#######.",
    ".####o#o#o#o#o####oo#####oo####o############.",
    ".#####ooooooo#oo###ooooooo####o#o#o#o#o#####.",
    ".######o#o#o#o#o######o######o##############.",
    "..####o#ooo#o#o#o###########o#o#o###o######..",
    "..#####o#o#o#o#o#o#o#o#o###o###o###########..",
    "...#####ooooooooo#ooo#o#o#o#o#o#o#o#o#####...",
    "...######o#o#o#o#o#o#o###o###o############...",
    "....#####oo#o#o#ooo#o#o#o#o#o#o#o########....",
    "....#######o#o#o#o#o#o#o#o#o###o#########....",
    ".....######oo#ooo#ooo#o#o#o#o#o#o#######.....",
    "......#######o#o#o#o#o###o###o#########......",
    ".......#########o#o#o#o#o#o#o#########.......",
    "........#############################........",
    "..........#########################..........",
    "............#####################............",
    "..............#################..............",
    ".................###########................."
  ] };

  const blade = { x: 27, y: 4, rows: [
    ".....#########################################################.....",
    "...#############################################################...",
    "..###############################################################..",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "####ooo#oo################################################o#o#o####",
    "###o#oooo#################################################oo#ooo###",
    "####o#oo####################################################o#o####",
    "###ooooo###################################################ooo#o###",
    "####ooo#####################################################o#o####",
    "###o#oooo#################################################oo#ooo###",
    "####o#ooo#################################################o#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###",
    "####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###ooo#######################################################o#o###",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    "..###############################################################..",
    "...#############################################################...",
    ".....#########################################################....."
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
    paint(yoke);
    paint(handle);
    const turn=pulse(t,4,12,14,20)+pulse(t,23,28,30,36)*.69;
    stretch(blade,60,17,1,1-.5*turn);
    if(t>5&&t<19){
      const x=34+R((t-6)*3.8),y=24-R(4*turn);
      stroke(x,y,x+6,y,1,'o');
      dot(x,y-2,'o');
    }
    return canvas;
  };
})();
return peeler_mono;
},
function(){
const measuringcup_mono = (() => {
  // 計量カップ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 174;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cup = { x: -2, y: 3, rows: [
    "..........................................................####################...................................................",
    ".................................................#######################################.........................................",
    "............................................#################################################....................................",
    "........................................##########################################################.........................##....",
    ".....................................################################################################....................######..",
    "..................................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################...............#########.",
    "................................##############ooooooooooooooooooooooooooooooooooooooooooooo###################....##############.",
    "..............................############oo#ooo#ooo#o#######################ooo#ooo#ooo#ooo#ooo#################################",
    ".............................#########oooooooo#######################################oooooooooooooo########################oo####",
    "............................#########o#o#o########oooooooooooooooooooo#####################o#o#o#o#o#o###################o#o#####",
    "..........................#######ooooo########oooooooooooooooooooooooooooooo###################ooooooooooo###########ooooooo#####",
    ".........................########ooo#######ooooooooooooooooooooooooooo#o#o#o#o#o#ooo##############oo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".........................#####oooo######oooooooooooooooooooooooooooooooooooooooooooooooooo###########oooooooooooooo####ooooo####.",
    "........................#####o#o#######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###############o######.",
    ".......................#####oooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####################oooo####..",
    ".......................######oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#####o#####..",
    "......................#####ooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oooooo######oo#####...",
    "......................#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######...",
    "......................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooo######....",
    "......................####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#o######.....",
    "......................#####oo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooo######......",
    "..............#############o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o######.......",
    "...........################oooo######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooo#######........",
    ".........####################ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#ooo########.........",
    ".......#######ooo#ooo#ooo####ooooo##########oooooooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooo#######...........",
    "......#####o#o#o#o#o#o#o#######o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########............",
    ".....####oo#oooooooooooooo#####ooooooooo##############ooooooooooooooooooooooooooooooooooo############oooooo#########.............",
    "....#####ooooooooooooooooo#######ooo#ooo#oo####oooooo############o#o#o#o#o#o#o#o##################oo#ooo###########..............",
    "...####ooooooooooooooooooo#########oooooooooooooooooooooooooooooo##############################oooooo#############...............",
    "...####ooooooo#o#o#o#o#o#o###########o#o#o#o#o#oooooooooooooooooooooooo####################o#o#o#o###########o####...............",
    "..###oooooo#ooo#ooo#ooo#oo###o##########oooooooooooooooooooooooooooooooo#########ooooooooooooooo##########o#oo####...............",
    "..###ooooo#o#o#o#o#o#o#o#o###o#o#############ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#############o#o#o####...............",
    ".###o#ooo#ooo#ooo#ooo#ooo######oo#oo#############oooooooooooooooooooooooooooooooooooooo##############oooo#ooo#####...............",
    ".####ooooo#o#o#o#o#o#o#o#o#####o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o###################o#ooo#o#o#o####...............",
    ".###ooooooo#ooo#ooo#ooo#oo######ooo#oooooo#####################################################oooooooooooo#oo####...............",
    "###o#ooo#o#o#o#o#o#o#o#o#o#####o#o#o#ooooooooo############################################oooooooooo#ooo#o#o#o####...............",
    "###oooooo#ooo#ooo#ooo#ooo######oo#ooo#ooooooooooooooo###############################ooooooooooooooooooooo#ooo#####...............",
    "###o#ooo#o#o#o#o###############o#o#o#o#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#o#o######...............",
    "####ooooooo#ooo#################ooo#o#oooooooooooooooooo#######################################oooooooo#ooo#o#####...............",
    "###o#ooo#o#o#o#o#################o#o#oooooooooooooooooo#########################################oooooooo#o#o######...............",
    "###oooooo#ooo#oo###.......####o#o#ooo#oooooooooooooooooo#######################################oooooooooo#ooo#####...............",
    "###o#ooo#o#o#o#o###.......#######o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o######...............",
    "####ooooooo#ooo####.......####o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...............",
    "###o#ooo#o#o#o#o###.......#######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######...............",
    "###oooooo#ooo#oo###.......######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####................",
    "###o#ooo#o#o#o#o###.......#######o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#####................",
    "####ooooooo#ooo####.......######ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####................",
    "###o#ooo#o#o#o#o###.......#######o#o#o#o#oooooooooooooooooooooooooooooooooo####################ooooooooo#o#o#####................",
    "###oooooo#ooo#oo###........####o##ooo#oooooooooooooooooooooooooooooooooooo######################ooooooooo#ooo####................",
    "###o#ooo#o#o#o#o###........####o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####################ooo#ooooo#o#o#####................",
    "####ooooooo#ooo####........######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####................",
    "###o#ooo#o#o#o#o###........####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####................",
    "###oooooo#oo##oo###........####o##ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####................",
    "###o#ooo#o#o#o#o###........####o#o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####................",
    "####ooooooo##oo####........######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######................",
    "###o#ooo#o#o#o#o###........######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####................",
    "###oooooo#oo##oo###........#######ooo#oooooooooooooooooo######################################ooooooooooo#oo#####................",
    "###o#ooo#o#o#o#o###........########o#o#o#ooooooooo#ooo#########################################ooo#ooo#o#o#o#####................",
    "####ooooooo##oo####........#####o#o#oooooooooooooooooooo######################################ooooooooo#ooo######................",
    "###o#ooo#o#o#o#o###.........#######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####................",
    "###oooooo#oo##oo###.........####o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.................",
    "###o#ooo#o#o#o#o###.........#######o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####.................",
    "####ooooooo##oo####.........####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.................",
    "###o#ooo#o#o#o#o###.........#######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.................",
    "###oo#ooo#oo##oo###.........####o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.................",
    "###o#o#o#o#o#o#o###.........#####o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####################ooo#ooo#o#o#o####.................",
    "####ooo#ooo##oo####.........#####o##ooo#oooooooooooooooooooooooooooooooooo#####################oooooooo#ooo#####.................",
    "###o#o#o#o#o#o#o###.........#####o#o#ooo#oooooooooooooooooooooooooooooooooo###################oooooooo#o#o######.................",
    "###oo#ooo#oo##oo###.........#######oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.................",
    "###o#o#o#o#o#o#o###.........#####o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o######.................",
    "####ooo#ooo##oo######........####o##ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.................",
    "###o#o#o#o#o###o#################o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######.................",
    "###oo#ooo#ooo##oo##################oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.................",
    ".####o#o#o#o#o###o#o#############o#o#o#o#o#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o######.................",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#oo###o##oooooooooooooooooooo#####################################oooooooooo#ooo#####.................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#oooooooooooooo#######################################oooooooo#o#o#####..................",
    "..####ooo#ooo#ooo#########ooo#####o#o#oooooooooooooooooo#####################################oooooooooooo#o####..................",
    "..###o#o#o#o#o#o#o#o#o#o#############o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#####..................",
    "...###o#ooo#ooo#ooooooooooo#oo####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####..................",
    "...####o#o#o#o#o#o#o#o#o#o#ooo#######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####..................",
    "....####o#ooo#ooo#ooo#ooo#ooo#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..................",
    ".....####o#o#o#o#o#o#o#o#o#o#o#######o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#####..................",
    "......####o#ooo#ooo#ooo#ooo#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####..................",
    ".......####o#o#o#o#o#o#o#o#o#o#####o#ooo#oooooooooooooooooooooooooooooooooo##################ooooooo#o#o#o#####..................",
    "........######ooo#ooo#ooo#ooo#o###oo##ooo#oooooooooooooooooooooooooooooooo####################ooooooooooo######..................",
    ".........########o#o#o#o#o#o#o#####o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo###################o#ooooo#o#o#o#####..................",
    "...........#########ooo#ooo#ooo###o##oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####..................",
    "..............#####################o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..................",
    ".................##################o##ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo######..................",
    "....................###############o#o#o#o#ooooooo###o###o#ooo#ooo#ooo#ooo#ooo#ooo###o###o##oo#ooo#o#o#o#o#####..................",
    "..............................#######oooo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooo#oo#####..................",
    "..............................#####o#ooo###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o####...................",
    "...............................####oo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...................",
    "...............................####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o####...................",
    "...............................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####...................",
    "...............................####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####...................",
    "...............................####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...................",
    "...............................####o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o###o####...................",
    "...............................#####oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####...................",
    "...............................######o#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o######...................",
    "................................####o#ooo###o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#o#o#####...................",
    "................................#####o#o#o#o#####o###o###ooooooooooooooooooooooooooo#o###o###o#o#o#o###o#####....................",
    ".................................#####o##oo#ooo#oo########o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo###o######....................",
    "..................................#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.....................",
    "..................................########o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo######......................",
    "...................................########o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o########.......................",
    "....................................#########oo#ooo#########ooo#ooo#ooo#ooo#ooo#oo########o#ooo#o########........................",
    "......................................###########o#o#o#o#o#########################o#o#o#o#o#o##########.........................",
    ".......................................#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##############..........................",
    ".........................................##################o#o#o#o#o#o#o#o#o#o#o#o#o#################............................",
    "............................................#######################################################..............................",
    "..............................................##################################################.................................",
    "..................................................###########################################....................................",
    ".......................................................#################################.........................................",
    "..............................................................###################................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 29, 1, 1);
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
    const t=frame%60,pose=R(5*pulse(t,6,23,30,48));
    rotate(cup,65,88,pose*.033);
    const x=44+5*pose;
    stroke(x,100-R(.7*pose),x+10,100-R(.7*pose),1,'o');
    return canvas;
  };
})();
return measuringcup_mono;
},
function(){
const ovenmitt_mono = (() => {
  // 鍋つかみ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const mitt = { x: 8, y: -3, rows: [
    "..............................##################.............................",
    "..........................##########################.........................",
    ".......................###############################.......................",
    ".....................###################################.....................",
    "...................###############ooo#ooo#oo##############...................",
    ".................############o#o#o#o#o#o#oo#oo#o#o##########.................",
    "................#########oo#o#o#ooooooo#oo#oo#ooo#oo#########................",
    "...............########o#o#o#o#o###o#o#oo#oo#o#o#o#oo#o#######...............",
    ".............#######o#ooo#ooo#o#o#ooo#oo#oo#o#ooo#o#oo#oo######..............",
    "............#######o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#oo#oo#######............",
    "...........#######ooooooooooooo#o#o#oo#oo#ooooooooooo#oo#oo#######...........",
    "..........#########o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#oo#oo#######..........",
    ".........#######o#ooo#ooooooo#ooo#o##oo#o#ooo#ooo#ooo#o#oo##o######..........",
    "........######oo#o#o#o#ooo#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o##oo######.........",
    "........#####o#oo#ooooooooooooo#oo#oo#o#ooooooooooooooo#o#oo#oo######........",
    ".......#######o#o##o#o#o#o#o#o#oo#oo#o#o###o#o#o#o#o###o#o#oo#oo######.......",
    ".......#####o#oo#oooo#ooo#ooo#oo#oo#o#o#o#ooo#ooo#ooo#o#o#o#oo#oo#####.......",
    "......#####o#o#ooo#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#####......",
    ".....#####o#o#o#ooooo#ooooo#oo#oo#ooooo#o#o#ooooooo#o#o#ooooo#oo#o#####......",
    ".....######o#o#o#oo#o##o#o#oo#oo#o#o#o#o#o#o###o###o#o#o#o#o#o#oo#o#####.....",
    "....######o#o#oooooo#oo#o#oo#oo#o#ooo#ooo#o#o#ooo#o#o#ooo#ooo#o#oo#o####.....",
    "....#####o#o#o#ooo#oo#oo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######....",
    "....####o#o#ooooooo#oo#ooo#oo#ooooooooooooo#o#o#o#o#ooooooo#ooooo#oo#####....",
    "...######o#o#o#o#o#o##o#o#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#oo####....",
    "...#####o#o#ooooo#ooo#oo#oo#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#oo##ooo#o#o#####...",
    "..#####o#o#ooo#o#o#o#oo#o#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#oo#####...",
    "..######o#ooooooooo#oo#ooo#oo#ooooooooooooo#o#o#o#o#ooooooooo##oo#oo#o#####..",
    "..#####o#o#o#o#o#o#oo#oo##o#o##o#o#o#o#o###o#o#o#o#o###o#o#o#o#o##o#o######..",
    "..####o#o#ooooooo#oo#oo#o#oo#oo#o#ooo#ooo#o#o#ooo#o#o#ooo#ooo###oo#oo#o####..",
    ".######o#o#ooo#o#oo#oo#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o#oo#o#####..",
    ".#####o#o#ooooo#oo#oo#ooooo#oo#oo#ooooo#o#o#ooooooo#o#o#ooooo#oo#oo#o#o#####.",
    ".######o#o#o#o#oo#oo#o#o#o#o##o#o##o###o#o#o#o#o#o#o#o#o###o##o####o#o######.",
    ".#####o#o#ooo#oo#oo#o#ooo#ooo#oo#oo#o#o#o#ooo#ooo#ooo#o#o#o#oo#oo#o#o#o#####.",
    ".####o#o#o#oooo#oo#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#oo#oo###o#o#o####.",
    "######o#o#oooo#oo#ooooooooooooo#oo#oo#o#ooooooooooooooo#o#oo#oo#o#o#o#o#####.",
    "#####o#o###o##oo#o#o#o#o#o#o#o#o##o##o#o#o#o#o#o#o#o#o#o#o##o##o###o#o#o####.",
    "######o#o#ooo#o#o#ooo#ooo#ooo#ooo#o##oo#o#ooo#ooo#ooo#o#oo##o#ooo#o#o#o######",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#oo#oo#o#o###o#o#o#####",
    "######o#ooooo#o#o#ooooooooooooo#o#o#oo#oo#ooooooooooo#oo#oo#o#o#o#o#o#o######",
    "#####o#oo##o###o#o#o#o#o#o#o###o#o#o##o#o##o#o#o#o#o##o#o##o#o#o###o#o#o#####",
    "####o#oo#oooo#o#o#o#o#ooo#ooo#o#o#ooo#oo#oo#o#ooo#o#oo#oo#ooo#o#o#o#o#o######",
    "#####oo#oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#oo#oo#o#o#o#o###o#o#o#####",
    "####oo#oo#ooo#ooo#o#o#ooooo#o#o#ooooooo#oo#oo#ooo#oo#oo#ooooooo#o#o#o#o#o####",
    "####o#oo#o#o#o#o###o#o#o###o#o#o#o#o#o#o##o#o##o##o#o##o#o#o#o#o###o###o#####",
    "#####oo#o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#oo#oo#oo#oo#ooo#ooo#ooo#o#o#o#o####",
    "####oo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#ooo#oo#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooo#ooooooo#o#o#o#ooooooooooooooo#oo#o#oo#oooooooooooooo##o#o#o####",
    "#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o##o#o##o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#oo#o#oo#o#ooo#ooo#ooo###o#o######",
    "####oo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#ooo#oo#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#o#ooo#ooooo#o#o#o#o#o#ooooooooooo#oo#oo#oo#oo#ooooooooooo###o#o######",
    "######oo#o#o#o#o###o#o#o###o#o#o#o#o#o#o##o#o##o##o#o##o#o#o#o#o#o#o###o#####",
    "#####o#oo#ooo#ooo#o#o#ooo#o#o#o#o#ooo#o#oo#oo#ooo#oo#oo#o#ooo#o#o###o#o######",
    "#####oo#oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#oo#oo#o#o#o#o#o#o#o#o#####",
    "######oo#oooooo#o#o#ooooooooo#o#o#ooo#oo#oo#ooooooo#oo#oo#ooo#o#o###o#o######",
    "#####o#oo#oo#o#o#o#o#o#o#o#o###o#o#o##o#o##o#o#o#o#o##o#o##o#o#o###o#o#o#####",
    "######o#oo#oooo#o#ooo#ooo#ooo#o#o#o#oo#oo#ooo#ooo#ooo#oo#oo#o#o#o###o#o######",
    ".####o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#####",
    ".#####o#o#oo##o#ooooooooooooooooo#o##oo#ooooooooooooooo#oo##o#ooooo#o#o#####.",
    ".####o#o###o##oo#o#o#o#o#o#o#o#o##o##o#o#o#o#o#o#o#o#o#o#o##o##o#o#o#o#o####.",
    ".#####o#o#o#oo#oo#ooo#ooo#ooo#o#oo#oo#o#o#ooo#ooo#ooo#o#o#oo#oo#o#o#o#o#####.",
    ".######o#o#o#oo#oo#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o####.",
    ".#####o#o#o#o#oo#oo#ooooooooo#oo#oo#o#o#o#ooooooooooo#o#o#o#oo#oo#o#o#o#####.",
    ".######o#o#o#o#oo#oo#o#o#o#o##o#o##o###o#o#o#o#o#o#o#o#o###o##o#o##o#o#o####.",
    ".#####o#o#o#o#o#oo#oo#ooo#o#oo#oo#ooo#o#o#o#o#ooo#o#o#o#o#ooo#oo#oo#o#o#####.",
    "..#####o#o#o#o#o#oo#oo#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o####.",
    "..####o#o#o#o#ooo#oo#oo#o#oo#oo#ooooooooo#o#o#ooo#o#o#ooooooooo#oo#oo#o#####.",
    "..#####o#o#o#o#o#o#oo#oo##o#o##o#o#o#o#o###o#o#o#o#o###o#o#o#o####o#o##o####.",
    "..######o#o#o#ooo#o#oo#ooo#oo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#oo#oo#####.",
    "..#####o#o#o#o#o#o#o#oo#o#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo#o#####.",
    "...#####o#o#o#ooooooo#oo#oo#ooooooooooooooooo#o#o#ooooooooooooo#ooo#oo######.",
    "...####o#o#o#o#o#o#o##o#o#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo#o#####.",
    "...#####o#o#o#ooo#o#oo#ooo#oo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#oo#oo#####.",
    "...######o#o#o#o#o#oo#oo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#oo######.",
    "...#####o#o#o#ooo#oo#oo#o#oo#oo#ooooooooo#o#o#ooo#o#o#ooooooo#o#oo#oo#o#####.",
    "....#######o###o##o#o##o#o#oo#oo#o#o#o#o#o#o###o###o#o#o#o#o####o#oo#o######.",
    "....####o#o#o#o#oo#oo#ooo#o#oo#oo#ooo#o#o#o#o#ooo#o#o#o#o#ooo#o##oo#o#o#####.",
    "....#####o#o#o##o#oo#o#o#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o######.",
    "....######o#o#o#ooo#ooooooooo#oo#oo#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o####..",
    "....#####o#o###o###o#o#o#o#o#o#oo#oo#o#o###o#o#o#o#o###o#o#o###o#o#o#o#####..",
    ".....#####o#ooo#o#ooo#ooo#ooo#o#oo#oo#o#o#ooo#ooo#ooo#o#o#ooo#o#o#o#o#o####..",
    ".....####o#o#####o#o#o#o#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####..",
    ".....#####oo##o#ooooooooooooooooo#o##oo#ooooooooooooooo#oo##o#ooooo#o#o####..",
    ".....#####o#oo#o###o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#oo#o####o#o#o#o#####..",
    "......#####oo#o#o#ooo#ooo#ooo#o#o#o#oo#oo#ooo#ooo#ooo#oo#oo#o#o#o#o#o#o####..",
    "......####oo#o###o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#oo#oo###o#o#o#o#o#####..",
    "......####o#o#o#o#o#ooooooooo#o#o#ooo#oo#oo#ooooooo#oo#oo#o#o#o#o#o#o#o####..",
    "......#####o#o#o###o###o#o#o#o#o###o#o#oo#oo#o#o#o#oo#oo#o#####o#o#o#o#####..",
    "......######o#o#o#o#o#ooo#o#o#o#o#ooo#o#oo#oo#ooo#oo#oo#o#o#o#o#o#o#o######..",
    ".......####o#o###o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#oo#oo#o#o###o#o#o#o#o#####..",
    ".......#####o#ooo#o#o#o#o#o#o#ooooooooooo#oo#oo#oo#oo#ooooo#ooooo#o#o######..",
    ".......######o#o###o#o#o#o#o###o#o#o#o#o#o#oo#ooo#oo#o#o#o###o#o###o#o#####..",
    ".......#####o#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o#oo#o#oo#o#ooo#o#o#ooo#o#o######..",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o###o#o#o#o#o#####..",
    "........####o#ooo#o#o#o#o#o#ooooooooooooooo#oo#o#oo#ooooo#o#ooooooo#o######..",
    "........#####o#o###o#o#o#o#o###o#o#o#o#o#o#oo#ooo#oo#o#o#####o#o###o#o#####..",
    "........######ooo#o#o#o#o#o#o#ooo#ooo#ooo#oo#oo#oo#oo#ooo#ooo#ooo#o#o######..",
    "........#####o#o#o###o#o#o#o#o#o#o#o#o#o#oo#oo#o#oo#oo#o#o#o#o#o#o#o#o####...",
    ".........#####ooo#o#o#ooooo#o#o#ooooooo#oo#oo#ooo#oo#oo#o#ooooo#o#o#o#####...",
    ".........####o#o#o#o###o#o#o#o#o###o#o#oo#oo#o#o#o#oo#oo###o###o#o#o#o####...",
    ".........#####o#o#o#o#ooo#ooo#o#o#ooo#oo#oo#o#ooo#o#oo#oo#ooo#o#o#o#o#####...",
    ".........######o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#oo#oo#o#o#o#o#o#o####...",
    ".........#####o#o#ooooooooooooo#o#o#oo#oo#ooooooooooo#oo#oo#o#o#ooo#o#####...",
    "..........#####o###o#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o####...",
    "..........####o#o#ooo#ooo#ooo#ooo#o##oo#o#ooo#ooo#ooo#o#oo##o#ooo#o#o#####...",
    "..........####oo#o#o#o#o#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o####...",
    "...........###############################################################...",
    "...........##############################################################....",
    "............#############################################################....",
    "..............##########################################################.....",
    "..........................................############################......."
  ] };

  const thumb = { x: 56, y: 33, rows: [
    "....................................###########................",
    "..................................###############..............",
    "................................###################............",
    "..............................#######################..........",
    ".............................##########oo#o###########.........",
    "............................#######o#oo#oo#o#o#o########.......",
    "...........................#######o#o#oo#oo#o#o#oo#######......",
    "..........................#######o#o#o#oo#oo#o#oo#oo######.....",
    ".........................#######o#o#ooooooooo#oo#oo#o#####.....",
    "........................#######o#o#oooooooooooo#oo#o#o#####....",
    ".......................#######o#o#oooooooooo#o#oo#o#o#o#####...",
    ".......................######o#o#ooooo#o#o#oo#oo#o#o#o######...",
    "......................######o#o#ooooo#o#o#oo#o#oo#o#o#o######..",
    ".....................######o#o#ooooo#o#o#oo#ooo#oo#o#o#o#####..",
    ".....................#####o#o#ooooo#o#o#oo#oo#oo#oo#o#o#o#####.",
    "....................#####o#o##oooo#o#o#oo#oo#o#oo#oo#o#o######.",
    "...................#####o#o#ooooo#o#o#oo#oo#o#o#oo#oo#o#o#####.",
    "...................######o#ooooo#o#o#oo#oo#o#o#o#oo#oo#o#o####.",
    "..................######o#o#ooo#o#o#oo#oo#o#o#o#o#oo#oo#o######",
    "..................#####o#o#ooo#o###oo#oo#o#o#o#o#o#oo#oo#######",
    ".................#####o#o#ooooo#o#oo#oo#o#o#o#o#o#o#oo#oo######",
    "................#####o#o#ooooo#o#oo#oo#o#o#o#o#o#o#o#oo#oo#####",
    "................######o#ooooo#o#o##oo#o#o#o#o#o#o#o#o#oo#######",
    "...............######o#o#ooo#o#oo##o###o#o#o#o#o#o#o###o#######",
    "..............######o#o#ooooo#oo#oo#o#o#o#o#o#o#o#o#o#o#oo#####",
    "............#######o#o#ooooo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........##########o#o#ooooo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......#############o#o#ooo#oo#oo#o#o#o#o###o#o#o###o#o#o#o####.",
    ".....##########o#oo#o#ooo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....###########oo#oo#oooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "....#########oo#oo#ooooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...##########o#o##o#ooooo#oo#o#o#o#o#o#o#o#o###o#o#o#o#o#####..",
    "...########oo#ooo#oooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...########o#o#o#o#oooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...#######ooooooooo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...########o#o#o#o#oo#o#o##o#o#o#o#o#o#o###o#o#o###o#o#####....",
    "...#######ooo#ooo#oo#ooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "...######o#o#o#o#oo#oo#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "...####oooooooo#oo#oo#o#oo#oo#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "..#####o#o#o#o#oo#oo#o#o##o#o##o#o#o###o#o#o#o#o#o#o#####......",
    "..######o#ooo#oo#oo#o#o#o#oo#oo#o#o#o#o#o#o#o#o#o#o#####.......",
    "..#######o#o#oo#oo#o#o#o#o#oo#oo#o#o#o#o#o#o#o#o#o######.......",
    "...#####o#o#oo#oo#o#o#o#o#o#oo#oo#o#o#o#o#o#o#o#o######........",
    "...######o#oo#oo#o#o#o#o#o#o##o#o##o#o#o#o#o#o#o######.........",
    "...#######oo#oo#o#o#o#o#o#o#o#oo#oo#o#o#o#o#o#o######..........",
    "....#####o##oo#o#o#o#o#o#o#o#o#oo##o#o#o#o#o#o######...........",
    "....##o##o##o#ooooo#o#o#o#o#o#o#o##oo#o#o#o#o######............",
    ".....##o##oo#o#o#o#o#o#o#o#o###o#oo#o##o#o#o######.............",
    ".....#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o#o######..............",
    ".....##o###o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#o######...............",
    "....##o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#oo#oo######................",
    "....###o###o###o#o#o#o#o###o#o#o#o#o##o#o#####.................",
    "....##o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oo#####..................",
    "....#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    "...#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o######....................",
    "...####o###o#o#o###o#o#o#o#o#o#o#o#o#######....................",
    "...#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#######.....................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "..##o#o#o#o#ooooooo#o#o#o#o#o#o#o#######.......................",
    "..#o###o###o#o#o###o#o#o#o#o#o#o#o#####........................",
    "..##o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####.........................",
    "..#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................",
    ".#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o######..........................",
    ".##o###o###o###o#o#o#o#o###o#o######...........................",
    ".#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............................",
    ".##o#o#o#o#o#o#o#o#o#o#o#o#o######.............................",
    "##o#o#o#o#o#o#o#ooo#o#o#o#o######..............................",
    "###o###o###o#o#o#o#o#o#o########...............................",
    "##o#o#o#o#o#o#ooo#o#o#o########................................",
    "#o#o#o#o#o#ooo#o#o#o#o########.................................",
    ".#####o#o#oo#oo#ooo#o#######...................................",
    "...########################....................................",
    "...#######################.....................................",
    "....####################.......................................",
    "......################.........................................",
    "............########..........................................."
  ] };

  const cuff = { x: 2, y: 95, rows: [
    "..................################################################################.....",
    "................####################################################################...",
    "...............######################################################################..",
    "..............########################################################################.",
    "..............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".............####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".........########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    ".......##########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "......#######o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".....#####o#o####oo###oo###oo###oo###oo###oo###oo###oo###oo###oo###oo###oo###oo###o####",
    "....#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "...#####o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..#####o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "..####o#o#o#oo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#o#ooo###o###############################################################oo####",
    ".###o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####o#o#oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#ooo######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###o#o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "###o#o#ooo############################################################################.",
    "####o#o#o#####o######################################################################..",
    "###o#o#ooo#####o#o##################################################################...",
    "####o#o#o#o#o#o#o#o#o#############################################################.....",
    "###o#o#o#o#o#o#o#o#o####...............................................................",
    ".###o#o#o#o#o#o#o#o#####...............................................................",
    ".####o#o#o#o#o#o#o#####................................................................",
    ".#####o#o#o#o#o#o#####.................................................................",
    "..#####o#o#o#o#o#####..................................................................",
    "...#####o#o#o#o#####...................................................................",
    "....###############....................................................................",
    ".....#############.....................................................................",
    "........#######........................................................................"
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

  const { round:R, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,grip=pulse(t,5,14,19,28)+.56*pulse(t,29,33,36,42);
    stretch(mitt,42,96,1-grip*.05,1-grip*.055);
    paint(thumb,0,0,(x,y,c)=>dot(x+R(min(y-88,0)*grip*.31),y+R(grip*3.5),c));
    paint(cuff);
    return canvas;
  };
})();
return ovenmitt_mono;
},
function(){
const mixingbowl_mono = (() => {
  // ボウル　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const outside = { x: -2, y: 42, rows: [
    "....#####################################################################################################################....",
    "..#########################################################################################################################..",
    ".###########################################################################################################################.",
    ".###########################################################################################################################.",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####",
    "#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####",
    "#####+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++#####",
    "#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####",
    ".####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####",
    ".####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    ".####+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++####.",
    ".####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    ".#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o++#####.",
    "..####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    "..####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####..",
    "..#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####..",
    "..#####+o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+#####..",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "...####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+#####..",
    "...####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####+++####...",
    "...#####o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+####++o+####...",
    "...#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####++++#####...",
    "....####o+o+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####o+o+o#####...",
    "....#####++####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####++++++####....",
    "....#####+++#####+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o#####++o+++#####....",
    ".....####++o+#####+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+++++++++++++o+o+o+o+o+o+++o#####++o+++o#####....",
    ".....#####o+o+o#####ooooooooo+ooo+ooo+ooo+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+oooooooooooo#####+o+o+o+o+####.....",
    ".....#####++++++######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++o+o+o+o+o######+++o+++o+#####.....",
    "......####o+o+o+o+######ooooooo+ooo+ooo+ooo+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+oo######o+o+o+o+o+o#####.....",
    "......#####o+++o+++o######+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+++++++++++++o+o+#######+o++oo+++o+++####......",
    ".......####+o+o+o+ooo########+ooo+ooo+ooo+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo#######ooo+ooooo+o+o+#####......",
    ".......#####+++++++++o+o########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++########+o+o+ooooo+o+++o####.......",
    "........####o+o+o+o+oooooo#########+ooo+ooo+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o#########ooo+ooo+ooo+o+o+o#####.......",
    "........#####++o+++o+o+o+o+o##########+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+++##########o+o+o+o+o+ooo+o+++o+####........",
    ".........####+o+o+o+ooooooooooo############oo+ooooooooooooooooo+o+o+o+o+o+o+o+############o+ooooooooooooooo+o+o+#####........",
    ".........#####+++++++++o+o+o+o+o+o###############o+o+o+o+o+o+o+o+o+o+o+o###############++++++++o+o+o+ooooo+++o++####.........",
    "..........####o+o+o+o+ooooooooooooo+oo##############################################o+o+o+o+o+o+ooo+ooooooo+o+o#####.........",
    "..........#####o+++o+++o+o+o+o+o+o+o+o+o+o#####################################o+o+++++++++++++o+o+o+ooo+o+o+++####..........",
    "...........#####o+o+o+ooooooooooo+ooo+ooo+ooo+ooo#######################o+o+o+o+o+o+o+o+o+o+o+ooooooooooooo+o+#####..........",
    "...........#####+++++++#+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++o+ooooo+o+o+#####...........",
    "............#####+o+o+o+o#ooooooooo+ooo+ooo+ooo+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooo+ooo+o#####...........",
    ".............#####+o+++o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+++++++++++++ooooo+o+o+o#####............",
    ".............######+o+o+ooo#ooooooooo+ooo+ooo+ooo+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooo#####.............",
    "..............#####++++++++o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++oooo+o+o+o######.............",
    "...............#####o+o+ooooooo#ooooooo+ooo+ooo+ooo+ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+ooo+o######..............",
    "................#####++o+ooo+o+o#o#o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o++++++++oooo+o+o+o######...............",
    ".................#####o+o+ooooooooo#o+ooo+ooo+ooo+ooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+ooooo+ooo#o######................",
    ".................######++++++o#o+o+o+o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++ooooo#o##+o######.................",
    "..................#######+o+ooooooooooo#o#o+ooo+ooo+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+ooooo#o+o+o######..................",
    "...................#######+o+o+o#o+o+o+o+o#o#o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+oooo+++++++######...................",
    "....................#######+ooooooooooooo+ooo#o#o+ooo+ooooooooooooooooo+o+o+o+o+o+o+o#o#ooooo+o+o+#######....................",
    "......................#######++o+o+ooo+o+o+o+o+o+o###o#o+o+o+o+o+o+o+o+o+o+o+o###o##+o+o+oo++++++#######.....................",
    ".......................########+o+o+ooooo+o+o+o+o+o+o+o#o#o#o#o#o#o#o#o#o#o#o#o+o+o+o+o+o+o+o+o########......................",
    "........................########+o+o+o+o#ooo#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########........................",
    "..........................#########+o+o+o+o+o+ooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#########.........................",
    "............................#########o+o+o+o+o+o+o+ooo#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##########...........................",
    ".............................###########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###########.............................",
    "...............................#############+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o############...............................",
    ".................................################+o+o+o+o+o+o+o+o+o+o+o+o+o+################.................................",
    "...................................#######################################################...................................",
    "....................................#####################################################....................................",
    "......................................#################################################......................................",
    "..............................................#################################..............................................",
    "....................................................#####################...................................................."
  ] };

  const inside = { x: -3, y: 10, rows: [
    "...............................................................#...............................................................",
    "................................................###############################................................................",
    "..........................................###########################################..........................................",
    ".....................................#####################################################.....................................",
    ".................................###################ooooooooooooooooooooooo###################.................................",
    "..............................##############ooooooooooooooooooooooooooooooooooooooo##############..............................",
    "...........................############ooooooooooooooooooooooooooooooooooooooooooooooooo############...........................",
    "........................###########ooooooooooooooooooooo+ooo+ooo+ooo+ooo+ooooooooooooooooooo###########........................",
    "......................#########oooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+oooooooooooooo#########......................",
    "....................#########oooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo########....................",
    "..................########ooooooooo+o+o+o+o+o+o#################################o+o+o+o+o+o+ooooooooo########..................",
    "................#######ooooooooo+ooo+ooo+######################+######################oo+ooo+oooooooooo########................",
    "...............######oooooooo+o+o+o+###########+++++++++++++++++++++++++++++++++###########+o+o+o+ooo+o+o#######...............",
    ".............######ooooooooooooo#########++o+++o+++o#######################o+++o+++o++#########oooooooooooo#######.............",
    "............#####oooooo+o+o+o#######++++++++########++++++++++++++++++++++#########++++++++#######o+o+o+o+o+o######............",
    "..........######oooooooo+o######++++++######+++++++++++++++++++++++++++++++++++++++#####+++++++######ooo+ooo+o#######..........",
    ".........#####ooooo+o+o+#####+o+o+#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####o+o+o+#####+o+o+o+o+######.........",
    "........#####ooooooooo####+o+o+####o+o+o+o+o+o+ooo+ooooooooooooooooooooooooooooooo+o+o+o+o+o####+o+o+####oooooooo######........",
    ".......#####ooooo+o+####++o+####++o+++o+++o#ooo#ooo#o+o+o+o+o+o+o+o+o+o+o+o#ooo+o+o+o+o+o+o+o+o+###++++####+o+o+o+o#####.......",
    "......#####ooooo+o####+o+o###o+o+o+o+ooooooo+o+o+ooo+ooo+ooo+ooooooooooooooooooooo+o+o+o+o+o+o+o+o###o+o+####ooo+ooo#####......",
    ".....#####ooooo+o###++++##o+o+o+o+ooo#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++###+++###o+o+o+o#####.....",
    ".....####oooooo###+o+o##+o+o+o+ooo+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+###+o+###oooooo####.....",
    "....####ooo+o+###+++##++++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++##+++###+o+o+o####....",
    "...####ooooo+###+o+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+##o+###oo+oo#####...",
    "...###ooooo+###++##+++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++##++###+o+o+####...",
    "..####oooooo##+o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+##o+##oooooo####..",
    "..###oooo+o##++##+++++++++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++##++##o+o+o####..",
    ".####ooo+o###o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o###ooo+o####.",
    ".####oooo+##+##+++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++#++##+o+o+####.",
    ".###oooooo##+#+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##ooooo####.",
    ".###ooo+o+####++++++++++++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++++##+o+o+####.",
    ".###oooo+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##oo+o####.",
    "####ooo+o+##++++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++++##+o+o+o####",
    ".###oooooo##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##ooooo####.",
    ".###ooo+o+##++++++++++++++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++++##+o+o+####.",
    ".###oooo+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###ooo+o####.",
    ".####oooo+o##+++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++##o+o+o+####.",
    ".####ooooooo##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##ooooooo####.",
    "..###oooo+o+###+++++++++++o+++o+++o+++o+++o+++o+o+o+o+o###o###o###o###o#o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++###+o+o+o####..",
    "..####oooooo+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###oo+ooo#####..",
    "...###ooooo+o+###+++++++++o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+o+o+o+o+o+o+o+++++++++++++###+o+o+o#####...",
    "...####oooooooo###+o+o+o+o+o+o+o+o+o+o+o+o#o#o#o#o#o#o#ooo+ooooooooooooo#o#o#o#o#o#o#o+o+o+o+o+o+o+o+o+o+o+o+###oooooo######...",
    "....####ooo+o+o+o###++++++o+++o+++o+++o###o###o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o###o#o+o+o+o+o++++++++++###o+o+o+o+#####....",
    ".....######o+ooo+o####+o+o+o+o+o+o+o+o#o#o#o#o+o+ooo+ooo+ooo+ooooooooooooooooooooo#o#o#o#o+o+o+o+o+o+o+o+####ooo+ooo+#####.....",
    ".....######+o+o+o+o+####++o+o+o+o+o+o#o#o#o+o+o+o+o+o+ooo#ooo#ooo#ooo#ooo+o+o+o+o+o+o#o#o#o#o+o+o++++++####+o+o+o+o#######.....",
    "......#######ooooooooo####+ooo+ooo#o#o#ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooooooo+ooo+ooo+o#o#o#o+ooo+oo####ooooooooo#######......",
    ".......#######o+o+o+o+o+#####+o+o#o###o+o+o+o+o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o+o+o+o+o#o###o+o+#####+o+o+o+o+o#######.......",
    "........#######o+ooo+ooo+o#######o#o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o#o+######ooo+ooo+ooo#######........",
    ".........########+o+o+o+o+o+o###o#o#o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo#o+o+o#o#o###o+o+o+o+o+o+########.........",
    "..........#########ooooooooooooo#o######oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oooo######o#ooooooooooooo#########..........",
    "............#########+o+o+o+o+o###o+####o######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######o####+o#o#ooooooo+o+#########............",
    ".............##########o+ooo+ooo#ooo+ooo+######################o######################oooooooooooooooooo##########.............",
    "...............#######o##+o+o+o+o+o+o+o+o+o+o+o#################################o+o+o+o+ooooooooooooo+##o#######...............",
    "................########o###ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo###o########................",
    "..................#############+o+o+ooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooo+o+#############..................",
    "....................##########o####o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####+##########....................",
    "......................###########+o####+o+o+ooooooooooooooooooooooooooooooooooooooo+o+o+#####+###########......................",
    "........................#############o######ooooooooooooooooooooooooooooooooooooooo#####oo#############........................",
    "...........................###############o+########o+o+o+o+o+o+o+o+o+o+o+#########+o###############...........................",
    "..............................##################+ooo#######################o+oo##################..............................",
    ".................................##############################+##############################.................................",
    ".....................................#####################################################.....................................",
    "..........................................###########################################..........................................",
    "................................................###############################................................................",
    "...............................................................#..............................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 25, 1, 1);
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
    const t=frame%56,motion=sin(t*PI/28);
    for(const part of [outside,inside]){
      const inner=part===inside;
      paint(part,0,0,(x,y,c)=>{
        const dx=R(motion*(104-y)*.034);
        const line=inner?87-motion*21-y*.39:21+motion*14+(y-62)*.66;
        const d=abs(line-x);
        if(c==='+'&&d<9) c=d<4?'o':shade(x,y,2);
        else if(inner&&d>16&&d<21&&y>26&&y<50&&c!=='#') c=shade(x,y,9);
        dot(x+dx,y,c);
      });
    }
    return canvas;
  };
})();
return mixingbowl_mono;
},
function(){
const stovetop_mono = (() => {
  // ガスコンロ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const unit = { x: -4, y: 6, rows: [
    "..................#############################################################################################..................",
    "................#################################################################################################................",
    "...............###################################################################################################...............",
    "...............###################################################################################################...............",
    "..............#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####..............",
    "..............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    "..............####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.............",
    ".............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    ".............####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.............",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####............",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "............####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####............",
    "............####oooooooooooooooooooooooooooooo#####################################oooooooooooooooooooooooooooooo####............",
    "...........######ooooooo#ooo#ooo#ooo#ooo#o#############################################o#ooo#ooo#ooo#ooo#ooo#ooo######...........",
    "...........#####ooooooooooooooooooooooo###################################################ooooooooooooooooooooooo#####...........",
    "...........####ooooooo#ooo#ooo#ooo#o#########################################################o#ooo#ooo#ooo#ooo#ooo####...........",
    "...........####ooooooooooooooooooo#############################################################ooooooooooooooooooo####...........",
    "..........#####ooooooooo#ooo#ooo#################################################################ooo#ooo#ooo#ooo#o#####..........",
    "..........#####ooooooooooooooo#####################################################################ooooooooooooooo#####..........",
    "..........#####ooooooo#ooo#oo#######################################################################oo#ooo#ooo#ooo#####..........",
    "..........####ooooooooooooo#############################ooooooooooooooooo#############################ooooooooooooo#####.........",
    ".........#####oooooooooo#o###########################ooooo#############ooooo###########################o#ooo#ooo#oo#####.........",
    ".........#####ooooooooooo#########################ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#########################ooooooooooo#####.........",
    ".........####o#ooooooo#o########################oo#############################oo########################o#ooo#ooo#o####.........",
    ".........####oooooooooo###############o#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###############oooooooooo#####........",
    "........#####ooooooo#o###############o########o############################################o###############o#ooo#ooo#####........",
    "........#####ooooooooo############o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o############ooooooooo#####........",
    "........####ooooooooo############o#o#########################################################o#o############oo#ooo#oo####........",
    "........####ooooooooo###########ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oo#o###########ooooooooo#####.......",
    ".......######ooooooo###########o#o#o#########################################################o#o#o###########ooo#ooo######.......",
    ".......####ooooooooo##########o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o##########oooooooo#####.......",
    ".......####ooooooo#o###########o#o#############################################################o#o###########o#ooo#ooo####.......",
    ".......####ooooooooo##########o#ooo###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############oo#ooo##########ooooooooo#####......",
    "......#####oooooooo##########o#o#o#o#########################################################o#o#o#o##########oo#ooo#o#####......",
    "......####oooooooooo##########o#o#o#####################o#o#o#o#o#o#o#o#o#####################o#o#o##########oooooooooo####......",
    "......#####ooooooo#o###########o#o#o#########################################################o#o#o###########o#ooo#ooo#####......",
    ".....#####oooooooooo##########o#ooo#o#######################################################ooo#ooo##########oooooooooo#####.....",
    ".....#####oooooo#ooo###########o#o#o#o#####################################################o#o#o#o###########ooo#ooo#oo#####.....",
    ".....####oooooooooooo###########o#o#o#o###################################################o#o#o#o###########oooooooooooo####.....",
    ".....####o#ooooooo#oo####o#######o#o#o#o#################################################o#o#o#o#######o####oo#ooo#ooo#o####.....",
    "....#####ooooooooooooo##ooo#######o#ooo#oo##############################################ooo#ooo######oo#o##ooooooooooooo#####....",
    "....#####ooooooo#ooo#o###o#o#########o#o#o#o#########################################o#o#o#o#########o#o###o#ooo#ooo#ooo#####....",
    "....####ooooooooooooooo###o#o#########o#o#o#o#o###################################o#o#o#o#o#########o#o###ooooooooooooooo####....",
    "....####oooooooooo#ooo#o###o#o###########o#o#o#o#o#############################o#o#o#o#o###########o#o###o#ooo#ooo#ooo#oo####....",
    "...#####ooooooooooooooooo###ooo#o###########ooo#ooo#oo######################ooo#ooo#oo##########ooo#o###ooooooooooooooooo#####...",
    "...######ooooooo#ooo#ooo#o###o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o###o#ooo#ooo#ooo#ooo######...",
    "...####oooooooooooooooooooo#####o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#####oooooooooooooooooooo####...",
    "...####ooooooo#ooo#ooo#ooo#oo####o#o#o#####################################################o#o#o####oo#ooo#ooo#ooo#ooo#ooo#####..",
    "..#####ooooooooooooooooooooooo####o#ooo#oo##############################################ooo#ooo####ooooooooooooooooooooooo#####..",
    "..#####ooooooooo#ooo#ooo#ooo#ooo#####o#o#o#o#########################################o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o#####..",
    "..####oooooooooooooooooooooooooooo####o#o#o#o#o#o###############################o#o#o#o#o#o####oooooooooooooooooooooooooooo####..",
    "..#####ooooooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.",
    ".#####ooooooooooooooooooooooooooooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####ooooooooooooooooooooooooooooooooo#####.",
    ".#####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    ".####ooooooooooooooooooooooooooooooooooooooooo##########o#o#o#o#o#o#o#o#o##########ooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    "####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "#####o#o#################################################################################################################o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#################oooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooo######ooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#o#o#o#o#############################################o###########o#########################################o#o#o#o#o#o#####",
    "####o#ooo#ooo############################################o###############o#########################################oo#ooo#oo#####",
    "#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####",
    "####ooo#ooo###ooooooooooooooooooooooooooooooooooooo####o###################o####oooooooooooooooooooooooooooooooooo##ooo#ooo######",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o#o#####o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####",
    "####o#ooo#oo##ooooo###################oooooooooooo####o##########################ooooooooooooooo###########ooooooo##o#ooo#oo#####",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o#o###############################o#o#o#o#o#o#o###############o#o#o###o#o#o#o#####",
    "####ooo#ooo###ooooooooooooooooooooooooooooooooooo#################################ooooooooooooo###o#o#o#o###oooooo##ooo#ooo#####.",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o###o###########################o###o#o#o#o#o#o###############o#o#o###o#o#o#o####.",
    "####o#ooo#oo##ooooo###################ooooooooooo#################################ooooooooooooo###o#o#o#o###oooooo##o#ooo#oo####.",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o###################################o#o#o#o#o#o###############o#o#o###o#o#o#o####.",
    "####ooo#ooo###ooooooooooooooooooooooooooooooooooo#################################ooooooooooooo###o#o#o#o###oooooo##ooo#ooo#####.",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o###o###########################o###o#o#o#o#o#o###############o#o#o###o#o#o#o####.",
    "####o#ooo#oo##ooooo###################ooooooooooo#################################ooooooooooooo#############oooooo##o#ooo#oo####.",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o###################################o#o#o#o#o#o#o###########o#o#o#o###o#o#o#o####.",
    "####ooo#ooo###ooooooooooooooooooooooooooooooooooo#################################oooooooooooooooooooooooooooooooo##ooo#ooo#####.",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o###o###########################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####.",
    "####o#ooo#oo##ooooo###################ooooooooooo###o#########################o###oooooooooooooooooooooooooooooooo##o#ooo#oo####.",
    "#####o#o#o#o###o#o#o#################o#o#o#o#o#o#o###o#######################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####.",
    "####ooo#ooo#o##ooooooooooooooooooooooooooooooooooo##o#o#####################o#o##oooooooooooooooooooooooooooooooo###ooo#ooo#####.",
    "#####o#o#o#o###########################################o#################o#o#######################################o#o#o#o#o####.",
    "####o#ooo#ooo#o#######################################o#o###############o#o#o#####################################ooo#ooo#oo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o###o#ooo#o###o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    "#####o#####################################################o###o###o###o#################################################o######.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....########################################################################################################################.....",
    ".....######################################################################################################################......",
    ".......###################################################################################################################.......",
    "........#################################################################################################################........",
    "..........########o###o###o###o###o###########################################################o###o###o###o###o########..........",
    ".............##########################...................................................##########################.............",
    "..............####o#o#o#o#o#o#o#o#o###.....................................................###o#o#o#o#o#o#o#o#o####..............",
    "..............########################.....................................................########################..............",
    "...............######################.......................................................######################...............",
    ".................##################...........................................................##################................."
  ] };

  const rear = { x: 32, y: 6, rows: [
    "......#...........................................#......",
    "....#####.......................................#####....",
    "...#######.....................................#######...",
    "..#########...................................#########..",
    "..##########.................................##########..",
    ".####o#######...............................############.",
    ".#############.............................#############.",
    ".##############...........................##############.",
    ".###############.........................################",
    "#########o#######.......................#################",
    "##################.....................##################",
    "###################...................###################",
    ".###################.................###################.",
    ".############o#######...............####################.",
    "..###################...............###################..",
    "...#####..############.............############..#####...",
    ".....#.....##########...............##########.....#.....",
    "............#########...............#########............",
    ".............#######.................#######.............",
    "..............#####...................#####..............",
    "................#.......................#................"
  ] };

  const trivet = { x: 12, y: 24, rows: [
    ".....###.................................................................................###.....",
    "..##########.........................................................................##########..",
    ".####o##########.................................................................##########o####.",
    ".###ooo#ooo#########.........................................................#########o#ooo#o###.",
    ".####o#o#o#o#o#########...................................................#########o#o#o#o#o####.",
    "#######oo#ooo#ooo#########.............................................########oo#ooo#ooo########",
    "###########o#o#o#o#o#o#######.......................................#######o#o#o#o#o#o###########",
    "##############o#ooo#ooo#######.....................................######oo#ooo#ooo##############",
    "###################o#o#o######.....................................######o#o#o###################",
    "######################oo######.....................................#######o######################",
    "###############################...................................###############################",
    "##############################.....................................##############################",
    "##############################.....................................##############################",
    "###########....###############.....................................###############....###########",
    "###########........##########.......................................##########........###########",
    ".#########.............###.............................................###.............#########.",
    ".#########.............................................................................#########.",
    ".#########.............................................................................#########.",
    "..#######...............................................................................#######..",
    ".....#.....................................................................................#....."
  ] };

  const front = { x: 27, y: 38, rows: [
    "................##...............................##................",
    ".............########.........................########.............",
    "............##########.......................##########............",
    "..........####oo######.......................######oo####..........",
    "........#####oo#######.......................#######oo#####........",
    "......#####oo##########.....................##########oo#####......",
    "....#####ooo####o#####.......................###########oo#####....",
    "...####oo######o#o####.......................####o#o######oo####...",
    "..####oo######o#o#####.......................#####o#o######oo####..",
    "..#########o#o#o#####.........................#####o#o#o#########..",
    "..##########o#######...........................#####o###o########..",
    ".######o#o#o######...............................######o#o#o######.",
    ".#####o#o#o#####...................................#####o#o#o#####.",
    ".####o#o######.......................................######o#o####.",
    ".###########...........................................#####o#####.",
    "############...........................................############",
    "###########.............................................###########",
    "###########.............................................###########",
    "###########.............................................###########",
    "###########.............................................###########",
    ".#########...............................................#########.",
    ".#########...............................................#########.",
    ".#########...............................................#########.",
    "..#######.................................................#######..",
    ".....#.......................................................#....."
  ] };

  const fire = { x: -5, y: -16, rows: [
    ".....###...",
    "....####...",
    "...#####...",
    "...##oo##..",
    "..##o#o##..",
    "..##oo###..",
    ".###o#o###.",
    ".##ooooo##.",
    "##o#o#o#o##",
    "###ooo#oo##",
    "##o#ooo#o##",
    "#ooooooooo#",
    "##o#ooo#o##",
    "#o#ooooooo#",
    "##o#ooo#o##",
    "##ooooooo##",
    "####o#o####",
    ".#########.",
    "..######..."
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
    const t=frame%60,on=pulse(t,4,12,39,49),a=-1.65+2.3*on;
    paint(unit);
    paint(rear);
    stroke(61,86,61+R(9*cos(a)),86+R(9*sin(a)),2,'o');
    if(on>.1){
      for(let i=0;i<12;i++){
        const b=i*PI/6,x=60+R(26*cos(b)),y=37+R(12*sin(b));
        const h=(1.08+.24*sin(2.6*i+t*PI/3))*on;
        stretch(fire,0,0,1,h,x,y);
      }
      stroke(94,85,100,85,1,'o');
    }
    paint(trivet);
    paint(front);
    return canvas;
  };
})();
return stovetop_mono;
},
function(){
const ovencooker_mono = (() => {
  // オーブン　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const oven = { x: -1, y: 1, rows: [
    ".......#############################################################################################################.......",
    "....###################################################################################################################....",
    "...#####################################################################################################################...",
    "..#######################################################################################################################..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#############################################################################################################o#####.",
    ".####o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####################################o####.",
    "####o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####",
    "#######oooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooo#######",
    "####o###ooo#ooo#o#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########o#ooo#ooo###o####",
    "#######oooooooo#############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############oooooooo#######",
    "####o###o#o#o#################o#o#o#o#o#############################################o#o#o#o#o#################o#o#o###o####",
    "#######oooooo#####oo###o######ooooooooo#############################################ooooooooo#####oo###o######oooooo#######",
    "####o###ooo#####o#o#####o#o#####ooo#oo###############################################oo#ooo#####o#o#####o#o#####ooo###o####",
    "#######oooo####ooooo###o#o#o####oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo####ooooo###o#o#o####oooo#######",
    "####o###o#o####oo#o#####o#o#####o#o#o#################################################o#o#o####oo#o#####o#o#####o#o###o####",
    "#######ooo####oooooo###o#o#o#####ooooo#####o###o###o###o###o###o###o###o###o###o#####ooooo####oooooo###o#o#o#####ooo#######",
    "####o###oo####ooo#o#####o#o######oo#oo###############################################oo#oo####ooo#o#####o#o######oo###o####",
    "#######ooo####ooooooo#oo#o#o#####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo####ooooooo#oo#o#o#####ooo#######",
    "####o###o#####ooo#o#o#o#o#o#######o#o#################################################o#o#####ooo#o#o#o#o#o#######o###o####",
    "#######oo##o##oooooooooo#o#o###o##oooo#####o###o###o###o###o###o###o###o###o###o#####oooo##o##oooooooooo#o#o###o##oo#######",
    "####o###oo####ooo#o#o#o#o#o######oo#oo###############################################oo#oo####ooo#o#o#o#o#o######oo###o####",
    "#######ooo####oooooooooo#o#o#####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo####oooooooooo#o#o#####ooo#######",
    "####o###o######oo#o#o#o#o#o#######o#o#################################################o#o######oo#o#o#o#o#o#######o###o####",
    "#######ooo#####ooooooooo#o#o#####oooooo#############################################oooooo#####ooooooooo#o#o#####ooo#######",
    "####o###ooo#####o#o###o###o#####ooo#ooo#############################################ooo#ooo#####o#o###o###o#####ooo###o####",
    "#######oooo##o####oooooo#####o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####oooooo#####o##oooo#######",
    "####o###o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o###o####",
    "#######oooooo##o###########o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###########o##oooooo#######",
    "####o###ooo#oo####o###o######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o######oo#ooo###o####",
    "#######oooooooo######o######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o######oooooooo#######",
    "####o###o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o###o####",
    "#####o###############################################################################################################o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#o#o#o#o###############################################################################################o#o#o#o#o#####",
    "####o#o#o#########################################################################################################o#o#o####",
    "#####o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#o#####",
    "####o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######o#o####",
    "#####o########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#####",
    "####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####",
    "#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####",
    "####o#o#######o#o#o#o#####################################################################################o#o#######o#o####",
    "#####o#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o###############################################################################################################o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o###############################################################################################################o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####",
    "####o#o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o####",
    "#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o#o#######################################################################################o#o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o###################################################################################################o#########o#o####",
    "#####o#########o###########################################################################################o#########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#########o#o#######################################################################################o#o#########o#####",
    "####o#o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o####",
    "#####o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o###############################################################################################################o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o###############################################################################################################o#####",
    "####o#o#############################################################################################################o#o####",
    "#####o#o###########################################################################################################o#o#####",
    "####o#o#o#########################################################################################################o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    "..#######################################################################################################################..",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    ".......######o#o#o#o#o#o#o#o#o#o###########################################################o#o#o#o#o#o#o#o#o#o######.......",
    "..........#########################.....................................................#########################..........",
    "..........###o#o#o#o#o#o#o#o#o#o###.....................................................###o#o#o#o#o#o#o#o#o#o###..........",
    "...........#######################.......................................................#######################...........",
    "...........#######################.......................................................#######################...........",
    "............#####################.........................................................#####################............",
    "..............#################.............................................................#################.............."
  ] };

  const burners = { x: 18, y: 55, rows: [
    ".###################################################################################.",
    "#####################################################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####################################################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####################################################################################",
    ".###################################################################################.",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".....................................................................................",
    ".###################################################################################.",
    "#####################################################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####################################################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####################################################################################",
    ".###################################################################################."
  ] };

  const rack = { x: 17, y: 52, rows: [
    "..o###o###o###o###o###o#...............................................................",
    "...o#o#o#o#o#o#o#o#o#o#o...............................................................",
    "...#o#o#o#o#o#o#o#o#o#o................................................................",
    "...o#o#o#o#o#o#o#o#o#o.................................................................",
    "...###o###o###o###o#o..................................................................",
    "...o#o#o#o#o#o#o#ooo...................................................................",
    "...#o#o#o#o#o#o#o#o....................................................................",
    "...o#o#o#o#o#o#oo......................................................................",
    "...###o###o###o#.......................................................................",
    "...o#o#o#o#o#oo........................................................................",
    "...#o#o#o#o#o#.........................................................................",
    "...o#o#o#o#oo..........................................................................",
    "...###o###o............................................................................",
    "...o#o#o#o.............................................................................",
    "...#o#o#o..............................................................................",
    "...o#ooo...............................................................................",
    "...###o................................................................................",
    "...o#..................................................................................",
    "........o....#....o.....o....#.....o....o.....o....o.....#....o.....o....#....o........",
    "#######ooo##ooo##ooo###ooo##ooo###ooo##ooo###ooo##ooo###ooo##ooo###ooo##ooo##ooo#######",
    "######o#o###o#o###o#####o###o#o###o#o###o#####o###o#o###o#o###o#####o###o#o###o#o######",
    "#####oooo##ooo##oooo##ooo###ooo##oooo##ooo###ooo##oooo##ooo###ooo##oooo##ooo##oooo#####",
    "######oo##ooo###o#o###ooo###o#o###oo###oo#####oo###oo###o#o###ooo###o#o###ooo##oo######",
    "####ooo###ooo###ooo###ooo##oooo##ooo###ooo###ooo###ooo##oooo##ooo###ooo###ooo###ooo####",
    "####o#o###o#o###o#####o#####o#####o#####o#####o#####o#####o#####o#####o###o#o###o#o####",
    "###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###",
    "#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#",
    ".......................................................................................",
    "..o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o..",
    ".......................................................................................",
    ".....................................................................................#.",
    "....................................................................................oo#",
    "...................................................................................#o#.",
    "..................................................................................oo#..",
    ".................................................................................#o#...",
    "................................................................................oo#....",
    "...............................................................................#o#.....",
    "..............................................................................oo#......",
    ".............................................................................#o#o......",
    "............................................................................oo#o....o..",
    "...........................................................................#o#.....o...",
    "..........................................................................oo#.....o....",
    ".........................................................................#o#.....o.....",
    "........................................................................oo#.....o......",
    ".......................................................................#o#.............",
    "........................................................................#.............."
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

  const { floor, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,warm=pulse(t,4,22,43,64),level=floor(4*warm);
    paint(oven);
    for(let i=0;i<5;i++){
      const x=43+8*i;
      stroke(x,18,x,21,2,warm*5>i?'o':'#');
    }
    if(warm>.15){
      for(let y=56;y<=94;y++)for(let x=19;x<=101;x++){
        const d=min(y-56,94-y);
        const n=d<12?[16,14,12,8,5][level]:level>2?10:14;
        dot(x,y,shade(x,y,n));
      }
    }
    paint(burners);
    for(const y of [58,90]){
      for(let x=24;x<=96;x++){
        for(let j=-1;j<=1;j++) dot(x,y+j,shade(x,y+j,[13,11,8,3,0][level]));
        if(level>=3) dot(x,y+(y===58?4:-4),shade(x,y,3));
      }
    }
    paint(rack);
    return canvas;
  };
})();
return ovencooker_mono;
},
function(){
const kitchensink_mono = (() => {
  // 流し台　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sink = { x: -4, y: 28, rows: [
    ".............######################################################################################################..............",
    "...........##########################################################################################################............",
    "..........############################################################################################################...........",
    "..........############################################################################################################...........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..........",
    "........#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######.........",
    "........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "........#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####........",
    ".......#####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    ".......######o#ooo#ooo#####################################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####........",
    ".......#####ooooooooo######################################################ooooooo#############################oooo#o#####.......",
    "......#####o#ooo#ooo#########################################################ooo#################################ooo######.......",
    "......#####ooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooo#####.......",
    "......#####o#o#ooo#########o################################################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####......",
    ".....#####o#ooooooo###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooooooooooooooooooooooooooooooooo#####......",
    ".....######o#ooo#oo########o#################################################ooo#o###############################ooo#o#####......",
    ".....#####ooooooooo###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo################################oooo#o#####.....",
    "....#####o#ooo#ooo#########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######oo#ooooooooooooooooooooooooooooooooooo#ooo######.....",
    "....#####ooooooooo##o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "....#####ooo#ooo#o########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####....",
    "...#####o#ooooooo###o#o#ooo#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o####ooooo###############################oooooooo####....",
    "...######o#ooo#oo########o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#######o#oo##################################ooo#o#####....",
    "...#####ooooooooo###o#o#ooo#ooo#ooo#ooo#o##ooooooooooo##ooo#ooo#ooo#ooo#o####oooooooooooooooooooooooooooooooooooooooooo#o#####...",
    "...####o#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####...",
    "..#####ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooo######..",
    "..#####ooo#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#################################ooo#o#o#####..",
    "..####o#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo##################################oooooooo####..",
    ".######o#ooo#ooo#############################################################ooo#ooooooooooooooooooooooooooooooooooo#ooo#o######.",
    ".#####oooooooooooo##########################################################ooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####o#ooo#ooo#ooo#########################################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    "#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######",
    "#####o#####################################################################################################################o#####",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    ".####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".###############################################################################################################################.",
    "..#############################################################################################################################..",
    "..#############################################################################################################################..",
    "...###########################################################################################################################...",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooo###o##oooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################oo##o##oooo##################oo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#####ooo#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo#####o##oooo###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#####ooo###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o##o##o##oooo###o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#####ooo#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o###o##oooo###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......######o###############################################o#######o###############################################o####.......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......###################################################################################################################.......",
    ".......###################################################################################################################.......",
    "........#################################################################################################################........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "...........###########################################################################################################...........",
    "...........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........",
    "...........###########################################################################################################...........",
    "............#########################################################################################################............",
    ".............#######################################################################################################.............",
    "..............#####################################################################################################.............."
  ] };

  const tap = { x: 15, y: -2, rows: [
    "..................######................",
    "...............############.............",
    "............##################..........",
    "...........########ooo#o#######.........",
    "..........######o#o#o#o#o#o#####........",
    ".........####ooo#ooo#ooo#ooo#####.......",
    "........####o#o#ooooooo#o#o#o#####......",
    ".......####ooooooooooooooo#ooo#####.....",
    "......####o#ooooooooooooooo#o#o#####....",
    "......###ooooooooooo#ooooooo#ooo####....",
    ".....#####ooooo#o#o#o#o#ooooo#o#o####...",
    ".....###oooooo#ooo#ooo#ooooooo#ooo###...",
    "....####ooooo#o#o##########oooo#o#####..",
    "....###ooooo#ooo#########ooooooo#oo###..",
    "....####ooo#o#o###########o#ooo#o#o###..",
    "...####ooooooo#####....####ooooooo#o###.",
    "...###ooooo#o#####......####ooo#o#o####.",
    "...###oooooo#o####......###o#ooo#ooo###.",
    "...###ooooo#o#####......####o#o#o#o####.",
    "...####ooo#ooo####......###ooo#ooo#o###.",
    "...###ooooo#o#####......####o#o#o#o####.",
    "...###oooooo#o####......###o#ooo#ooo###.",
    "...###ooooo#o#####......####o#o#o#o####.",
    "...####ooo#ooo####......###############.",
    "...###ooooo#o#####.....#################",
    "...###oooooo#o####.....###oo#ooooo#o####",
    "...###ooooo#o#####.....###ooo#o#o#######",
    "...####ooo#ooo####.....###oooo#ooo#o####",
    "...###ooooo#o#o###.....###ooooo#o#o#####",
    "..####oooooo#oo###.....###oo#ooooo#o####",
    ".#####ooooo#o#o####....###ooo#o#o#######",
    "#######ooo#ooo######...#################",
    "######o#o#o#o#o#####....###############.",
    "###oooooooooooooo###.....#############..",
    "####o###o#o#o###o###...........#........",
    "###o###ooo#ooo######....................",
    "####o###o#o#o###o###....................",
    "###o#o####o####o####....................",
    "####o###############....................",
    ".##################.....................",
    "..################......................",
    "...##############......................."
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

  const { round:R, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,run=pulse(t,6,12,26,31);
    paint(sink);
    if(run>0){
      const top=27+R(22*pulse(t,26,31,32,33)),end=27+R(24*pulse(t,6,12,35,36));
      if(end>=top){
        stroke(46,top,44,end,4);
        stroke(46,top,44,end,2,'o');
        const y=31+2*(t%7);
        if(y<=end&&y>=top) stroke(46,y,46,min(end,y+3));
      }
      if(end===51){
        const r=4+2*(t%3);
        stroke(44-r,51,44+r,51,1,'o');
        stroke(40,49,47,49,0,'o');
      }
    }
    paint(tap);
    return canvas;
  };
})();
return kitchensink_mono;
},
function(){
const mop_mono = (() => {
  // モップ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pole = { x: 39, y: 0, rows: [
    ".................................................................#.........",
    "..............................................................#######......",
    "............................................................###########....",
    "...........................................................######o######...",
    "..........................................................###############..",
    ".........................................................####o#o#o#o#o###..",
    "........................................................######o###o###o###.",
    ".......................................................####o#o#o#o#o#o####.",
    "......................................................####################.",
    ".....................................................####o#o#ooooo#o#o#o###",
    ".....................................................#####o###o###o###o###.",
    "....................................................###o#o#ooooo#o#o#o####.",
    "...................................................#########o#############.",
    "..................................................#####o#ooooo#o#o#o#o###..",
    "..................................................#####oo#o#o#o###o######..",
    ".................................................#######oooo#o#o#o#o####...",
    ".................................................########oo############....",
    ".................................................####o#####o#o#o#o####.....",
    "................................................######o#####ooo#######.....",
    "................................................#####o#o#o###ooo#####......",
    "...............................................###############oo####.......",
    "..............................................###o###o#o#o#o####o##........",
    ".............................................###ooo###o###o######o#........",
    "............................................###oooo####o#o#o#######........",
    "...........................................#####ooo###############.........",
    "..........................................###o#ooo#o#o#########.#..........",
    ".........................................###o#ooo#o#o#o###o###.............",
    ".........................................####ooo#o#o#o###o###..............",
    "........................................####ooo#o###o###o###...............",
    ".......................................####ooooo#o#o#o#o####...............",
    "......................................####ooooo#o#o#o#o####................",
    ".....................................####ooooo#o#o#o#o####.................",
    "....................................####ooooo###o###o####..................",
    "...................................####ooooo#o#o#o######...................",
    "...................................###ooooo#o#o#o######....................",
    "..................................###ooooo#o#o#o######.....................",
    ".................................###ooooo###o########......................",
    "................................###ooooo#o#o#o###o###......................",
    "...............................###ooooo#o#o#o###o###.......................",
    "..............................###ooooo#o#o#o###o###........................",
    ".............................###o#ooo###o#########.........................",
    "............................###o#ooo#o#o#o###o###..........................",
    "............................####ooo#o#o#o###o###...........................",
    "...........................####ooo#o#o#o###o###............................",
    "..........................####ooo###o###o#####.............................",
    ".........................####ooooo#o#o#o#o####.............................",
    "........................####ooooo#o#o#o#o####..............................",
    ".......................####ooooo#o#o#o#o####...............................",
    "......................#####ooo##o###o######................................",
    ".....................####ooooo#o#o#o######.................................",
    ".....................###ooooo#o#o#o######..................................",
    "....................###ooooo#o#o#o######...................................",
    "...................####ooo##o###o######....................................",
    "..................###ooooo#o#o#o###o###....................................",
    ".................###ooooo#o#o#o###o###.....................................",
    "................###ooooo#o#o#o###o###......................................",
    "...............#####ooo#o###o###o###.......................................",
    "..............###o#ooo#o#o#o###o###........................................",
    "..............####ooo#o#o#o###o###.........................................",
    ".............####ooo#o#o#o#o#o###..........................................",
    "............####ooo#o###o###o####..........................................",
    "...........####ooooo#o#o#o#o####...........................................",
    "..........####ooooo#o#o#o#o####............................................",
    ".........####ooooo#o#o#o######.............................................",
    "........####ooooo###o########..............................................",
    "........###ooooo#o#o#o######...............................................",
    ".......###ooooo#o#o#o######................................................",
    "......###ooooo#o#o#o######.................................................",
    ".....###ooooo###o#########.................................................",
    "....###ooooo#o#o#o###o###..................................................",
    "...###o#o#o#o#o#o###o###...................................................",
    "..###o#o#o#o#o#o#o#o###....................................................",
    ".###o#o#o###o###o#####.....................................................",
    ".####o#o#o#o#o#o#o###......................................................",
    ".###o#o#o#o#o#o#o###.......................................................",
    "###o#o#o#o#o#o#####........................................................",
    "####o###o###o######........................................................",
    ".####o#o#o#o######.........................................................",
    ".###o#o#o#o######..........................................................",
    ".####o#o#o######...........................................................",
    "..######o######............................................................",
    "...###########.............................................................",
    "....#########..............................................................",
    ".....#######...............................................................",
    "........#.................................................................."
  ] };

  const yarn = { x: -4, y: 70, rows: [
    "....................#####................................................................................",
    "...................#############.........................................................................",
    "..................#####################..................................................................",
    ".................#############################...........................................................",
    ".................#######o#########################.......................................................",
    "................####o##oo######o####o####################................................................",
    "................###o###o###o###o###o#######o####################.........................................",
    "...............####o###o##oo##o###o###o###o###o#####################.....................................",
    "...............########o#########o###o###o###o###o###o#####################..............................",
    "...............#####o#########o##o###o###o##oo##o###o###o###o#####################.......................",
    "..............#####o#o#####o#########o#############o###o###o###o###################......................",
    "..............####ooooo###ooo#####o#########o##o###o###o###o##oo###o###o############.....................",
    "..............#####ooo###ooooo###o#o#####o#########o#######o###################o#####....................",
    ".............####ooooo###ooooo##ooooo###ooo#####o#########o######oo###o##o###oo#oo###....................",
    ".............####ooo#o###ooo#####ooo###ooooo###o#o#####o######o###o######o###ooo#o###....................",
    "............#####ooooo##ooooo##ooooo##oooooo##ooooo###ooo####ooo#####o###o##ooooo####....................",
    "............#####ooooo##oo#oo##ooo#o###ooo###ooooo###ooooo##oo#oo###oo###o###o#o#o###....................",
    "............####ooooo###ooooo##ooooo##ooooo##ooooo##oooooo##ooooo##ooooo####ooo#o####....................",
    "...........######ooo###ooooo###ooooo##oo#oo##ooo#o###ooo###ooooo###ooooo#####o#o#o#####..................",
    "...........#####ooooo##ooooo###ooooo##ooooo##ooooo##ooooo##ooooo##ooooo##o##ooooo#o#####.................",
    "..........######oo#oo##ooo#o###ooo#o###ooo###ooooo##oo#oo##ooo#o###ooo###o###ooo#o#o######...............",
    "..........###o##ooooo##ooooo###ooooo##ooooo##ooooo##ooooo##ooooo##oooooo#####oooooo#oo#####..............",
    ".........######ooooo###ooooo###ooooo##oo#oo##ooo#o###ooo#o###ooo###ooooo#######ooo#o#o######.............",
    ".........###o##ooooo###ooooo###ooooo##ooooo###ooooo##ooooo##ooooo##oooooo######oooooo#ooo#####...........",
    "........#######ooo#o###ooo#o###ooo#o###ooo#o###ooo###ooooo###ooooo##oooooo#######o#ooo#o#o#####..........",
    "........####o##ooooo###ooooo###ooooo###ooooo###ooooo##ooooo###oooo###ooooooo#####oo#ooo#ooo#####.........",
    ".......####oo##ooooo###ooooo###ooooo###ooooo###ooooo###ooooo###oooo###oooooo#######o#ooo#o#o#####........",
    ".......###ooo##ooooo###ooooo###oooooo###ooooo###ooooo###ooooo###oooo###oooooooo#####o#ooo#ooo#####.......",
    "......#####o###ooo#o###ooo#o####oo#oo###oo#oo###oooooo###ooooo###oooo###oooooo#o#######ooooo#o####.......",
    ".....####ooo##ooooo####ooooo####ooooo####ooooo###ooooo####ooooo###oooo####ooooooo#######ooooooo####......",
    ".....####ooo##oo#oo####ooooo#####ooo#####ooo#o####oo#oo####ooooo###ooooo###o#ooo#o#######o#o#o#o####.....",
    "....####oooo##ooooo####ooooo####ooooo####oooooo###oooooo####ooooo###ooooo####oooooo#######ooo#ooo####....",
    "...####o#o###ooooo#####ooo#o####oo#oo##o###ooo#####ooo#o####oooooo###ooooo#####ooo#o#######o#o#o#o###....",
    "..####o#oo###ooooo####oooooo####ooooo#####ooooo####ooooo#####ooooo####ooooo#####ooooo##oo###ooo#oo####...",
    "..###o#ooo###ooo######oo#oo##o###ooo#####ooo#oo####ooooo#####ooo#o#####ooooo#####ooo#o###o###ooo#o####...",
    ".#####ooo##oooooo####oooooo####ooooo##o##ooooo##o##ooooo#####ooooo##o##ooooo##o##ooooo##oo####ooo#o###...",
    ".####ooo###ooo#o#####ooooo#####ooo#o#####ooooo#####ooo#o####oooooo#####ooo#o####oo#oo####oo##o#o#o####...",
    "####ooo###ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####ooooo####oo###ooooo###...",
    "###o#o###ooo#o#####ooooo#####ooo#o#####ooooo#####ooo#o#####ooooo#####ooo#o#####ooooo#####ooo###o#o####...",
    "###ooo##oooooo####oooooo####oooooo####oooooo####oooooo####oooooo####oooooo####oooooo#####ooo##ooo#o###...",
    "###ooo##oo#oo##o###ooo######oo#oo######ooo###o##oo#oo##o###ooo###o##oo#oo######ooo###o##oooo###o#o####...",
    "####oo##ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####ooooo#####oooo##ooooo###...",
    "###ooo###ooo#oo###oo#ooo#####ooo#oo###oo#ooo#####ooo#oo###oo#ooo#####ooo#oo###oo#ooo#####o#o###o#o####...",
    "###ooo##oooooooo##oooooooo##oooooooo##oooooooo##oooooooo##oooooooo##oooooooo##oooooooo##ooo###ooo#o###...",
    "###o#o##oooooo#o###ooooooo##oooooo#o###ooooooo##oooooo#o###ooooooo##oooooo#o###ooooooo###o###o#o#o####...",
    "####ooo##ooooooo###ooooooo###ooooooo###ooooooo###ooooooo###ooooooo###ooooooo###ooooooo##oo###oo#ooo###...",
    ".####o####oo#oo######ooo######oo#oo######ooo######oo#oo######ooo######oo#oo######ooo#####o###ooo#o####...",
    "..#########################o###################o#########o###################o#########oo###ooooo####....",
    "...######o#####ooo#o#######o#######ooo#o#######ooo#####ooo#o#####o###o#####ooooo#######oo##o#o#o#o####...",
    "....#####ooooooooooo########o##ooooooooooo######ooo##oooooooooo###o##oooo###oooooooo##ooo###ooo#o######..",
    "......###o#o#o#o#o#####.#######o#ooo#o#o#o#####ooo#####o#o#o#o#######ooo#o#####o#o#####o###ooo#o########.",
    "......####oooooooo####...#######ooooooooo######oo#oo###ooooooo########ooo#o###########ooo##oo#ooo#ooo####",
    ".......##############.....#########ooo###########o#o#################ooo#o#oo##########oo##ooo#o#o#o#o###",
    "........############..........#############..#####o#oo##########..###oooooooooo########oo###ooo#ooo#oo###",
    ".........##########............###########....#################...#####o#o#o#o#o###.#########ooooo#o#o###",
    ".................................######........###########.........####oo#ooo#o####..#########ooo#ooo####",
    ".................................................#######............##############....#########o#o######.",
    ".....................................................................############..........############..",
    "......................................................................##########............##########...",
    ".............................................................................................#######....."
  ] };

  const clamp = { x: 10, y: 51, rows: [
    "............................................#...............................",
    "........................................#########...........................",
    "......................................#############.........................",
    ".....................................###############........................",
    "....................................######ooo#oo#####.......................",
    "...................................####o#o#o#o#o#o####......................",
    "..................................####o#ooo#ooo#ooo###......................",
    ".................................####o#o#o#o#o#o#o#####.....................",
    ".................................###o#ooo#ooo#ooo#oo###.....................",
    "................................#####o#o#o#o#o#o#o#o###.....................",
    "...............................#####ooo#ooo#ooo#ooo####.....................",
    "..............................#####o#o#o#o#o#o#o#o#o####....................",
    "...........####..............#####ooo#ooo#ooo#ooo#ooo###....................",
    ".........############........####o#o#ooo#o#o#o#o#o#o###.....................",
    "........########################ooo#ooooooo#ooo#ooo####.....................",
    ".......########################o#o#o#ooooo#o#o#o#o#o###.....................",
    "......############################ooo#ooooooo#ooo#o####.....................",
    ".....######ooooo#o########################oooo#o#o####......................",
    "....######ooo#ooooooo#o#o#######################oo#####.....................",
    "...######o######oooooooooooo#o###############################...............",
    "..######o#o##o##ooooooooooooooooooooo###########################............",
    ".######o#o#######o#o#ooooooooooooooooooooo#o######################..........",
    ".#######o#o##o##o#o#o#o#o#o#ooooooooooooooooooooo#o################.........",
    "#################o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o###########.......",
    "####o#################ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#oo######......",
    "#####o#o#####################o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#######.....",
    "####o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#######o#######....",
    "#####o#############o#####################o#o#o#o#o#o#o#o#o#####o#o#######...",
    "####o#ooo#o#o#o#o#o#o#o#o#oo####################o#ooo#ooo##o#o##o#oo######..",
    "#####o###o#o#o#################o#o#####################o#o#####o#o#o#######.",
    "####o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#######################o#o#o######.",
    "#####o#o#o###########o#o#o#o#################o#######################o######",
    "####o#ooo#ooo#ooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooo#o###############o#####",
    ".##########o#o#o#o#o#o#o###########o#o#o###################o################",
    ".#################o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "..#######################o#o#o#o#o#o#o###############################o######",
    "....###########################oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "........###############################o#o#o#o#o#o###################o#####.",
    "..............##############################o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".....................##############################o#o#o#o#o#o#o#####o#####.",
    "............................##############################ooo#ooo#ooo#o####.",
    "..................................###############################o#o#o#####.",
    ".........................................##################################.",
    "................................................##########################..",
    "......................................................####################..",
    ".............................................................############...",
    "...................................................................####....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 22, 1, 1);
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
    const t=frame%60,a=t*PI/30;
    rotate(pole,47,76,.039*R(3*sin(a)));
    paint(yarn,0,0,(x,y,c)=>{
      const offset=-.25*max(0,y-80)*sin(a-.035*(y-yarn.y));
      dot(x+R(offset),y,c);
    });
    paint(clamp);
    return canvas;
  };
})();
return mop_mono;
},
function(){
const flowerpot_mono = (() => {
  // 植木鉢　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const clay = { x: 4, y: 31, rows: [
    "....#########################################################################################################....",
    "..#############################################################################################################..",
    ".###############################################################################################################.",
    ".###############################################################################################################.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#################################################################################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".###############################################################################################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###############################################################################################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###############################################################################################################.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#############################################################################################################..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#############################################################################################################..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...###########################################################################################################...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...###########################################################################################################...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...###########################################################################################################...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#########################################################################################################....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "....#########################################################################################################....",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    ".....#######################################################################################################.....",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    ".....#######################################################################################################.....",
    ".....#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####.....",
    ".....#######################################################################################################.....",
    "......####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####......",
    "......#####################################################################################################......",
    "......####o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o######......",
    "......#####################################################################################################......",
    "......######o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o######......",
    ".......####o###o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##################################.......",
    ".......#####o#ooooo#o#ooo#oo##################o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#####.......",
    ".......######o##oo###o#o#o#o#o#o#################################################o###o#o#o###o###o########.......",
    ".......#####o#o#ooo#ooooooo#o#ooooooo#######################################o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......########o#o#o#o#o#o#o#o#o###o#o#o#o#o###########################o###o###o##########################.......",
    "........####o#o#ooo#o#ooo#ooooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "........#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######........",
    "........####o#o#ooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#########################........",
    "........######o#ooooo#ooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".........####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######.........",
    ".........#####o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".........######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########################.........",
    ".........#####o#o#ooooooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    ".........########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######.........",
    "..........####o#o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    "..........#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######################..........",
    "..........####o#o#o#o#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####..........",
    "..........######o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...........####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######################..........",
    "...........#####o#o#o#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########...........",
    "...........#####o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "...........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##################...........",
    "............####o#o#o#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "............#####o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######............",
    "............####o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "............#######o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################............",
    "............######o#o#ooo#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    ".............####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.............",
    ".............#####o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".............######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o################.............",
    ".............#####o#o#o#o#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".............########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.............",
    "..............####o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "..............#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###############..............",
    "..............####o#o#o#o#ooo#ooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "..............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####..............",
    "..............######o####oooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#####o######..............",
    "...............####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o##############...............",
    "...............#####o#o#o#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####o#o#o#####...............",
    "................#####o###o#o#####o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####o###o#######................",
    "................######o#ooooooooo####oooooooooooooooooooooooooooooooooo#o#o#######o#o#o#o#o######................",
    ".................###############################################################################.................",
    "..................########o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o########..................",
    "....................#########################################################################....................",
    ".....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....................",
    "......................#####################################################################......................",
    "........................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############........................",
    "..........................#############################################################..........................",
    "............................#########################################################............................",
    "................................#################################################................................",
    "....................................#########################################....................................",
    ".........................................###############################.........................................",
    "........................................................#........................................................"
  ] };

  const rim = { x: -2, y: 0, rows: [
    "..............................................................#..............................................................",
    ".............................................###################################.............................................",
    "......................................#################################################......................................",
    ".................................###########################################################.................................",
    ".............................#####################ooooooooooooooooooooooooo#####################.............................",
    ".........................################oooooooooooooooooooooooooooooooooooooooo###################.........................",
    "......................#############ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###############......................",
    "...................############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############...................",
    ".................##########ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.................",
    "...............########oooooooooooo#ooo#ooo#o###################################ooo#ooo#ooo#ooo#ooo###########...............",
    ".............########ooooooooooo#o#o#o#################################################o#o#o#o#o#o#o#o##########.............",
    "...........#######ooooooooooooooo###########################################################oooooooooooooo########...........",
    "..........######oooooooo#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#######..........",
    ".........######oooooooo#oo##############o#o#o#o#o###########################o#o#o#o#o###############ooo#ooo#oo######.........",
    "........#####ooooooo#o###########o#o#o#################################################o#o#o###########o#o#o#o#o#####........",
    ".......#####ooooooooo#######o#ooo###########################################################o#oo########ooooooooo#####.......",
    "......#####ooooo#o#######o#o###############################################################################o#o#o#o#####......",
    ".....####oooooo#oo####o#o###################################################################################ooo#ooo#####.....",
    "....#####ooo#o#o#####o#######################################################################################o#o#o#o#####....",
    "...#####ooooooo####oo#########################################################################################ooooooo#####...",
    "..#####ooooo#o#################################################################################################o#o#o#o#####..",
    ".######oooo#oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#oo######.",
    ".######ooo#o#o#################################################################################################o#o#o#o######.",
    "######ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo######",
    "#######o#o#o#o#################################################################################################o#o#o#o#######",
    "########ooo#oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#oo#######",
    "#######o#o#o#o#################################################################################################o#o#o#o#######",
    "########ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo########",
    "#########o#o#o#o#############################################################################################o#o#o#o#########",
    ".########oo#ooo#oo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######ooo#ooo#########.",
    ".##########o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o#ooo#o##########.",
    ".#####o#####ooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo#####o#####.",
    ".####o#######o#o#o#o#o#################################################################################o#o#o#o#o############.",
    ".#####o#o#######ooo#ooo#oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#oooooo######o#o#####.",
    ".######o#########o#o#o#o#o#o###########o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o#ooo#ooo################.",
    ".#####o#o#o#o######oooooooooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooooooooooooooo#####o#o#o#o#####.",
    ".########o###o#########o#o#o#o#o#o#o#o#################################################o#o#o#o#o#o#o#o#o####################.",
    ".#####o#o#o#ooo#o########oooooooooo#ooo#ooo#o###################################ooo#ooo#oooooooooooooo######o#o#o#o#o#o#####.",
    ".######o###o#o#o#o#########o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o##########################.",
    ".#####o#o#o#o#ooo#oooo########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#o#o#o#o#o#o#o#####.",
    ".########o###o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######################.",
    "..####o#o#ooooo#ooo#ooooooooo###########oooooooooooooooooooooooooooooooooooooooooooo############o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o###o#o#o#o#o#o#o#o#o#o#o#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#################o#o#o#o#o#o###################..",
    "..####o#o#ooo#ooo#oooooooooooooooooooo##################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################o#o#o###o###o###o###o#####################..",
    "..####o#o#ooooo#ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################..",
    "..######o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####################..",
    "..######o#o#ooo#ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################...",
    "...#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###################....",
    "....######o#o###ooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######....",
    ".....######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.....",
    ".....#####o#o#ooo##oooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####.....",
    "......#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#################......",
    "......######ooo#ooo#o###ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o######......",
    ".......########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##############.......",
    "........#######oo#oooooooo#####oooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o#o#o#o#o########........",
    ".........########o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o##############.........",
    "..........########o#ooooooooooooooo######oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o########..........",
    "............#########o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#########............",
    ".............##########oooooooooooooooooooooooooo###########################o#ooo#ooo#o#o#o#o#o#o#o#o###########.............",
    "...............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o############...............",
    ".................############oooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.................",
    "...................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...................",
    ".....................################oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#################.....................",
    "........................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################........................",
    "...........................###########################o#o#o#o#o#o#o#o#o###########################...........................",
    "..............................#################################################################..............................",
    "..................................#########################################################..................................",
    "........................................#############################################........................................",
    "................................................#############################................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 23, 1, 1);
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
    const t=frame%60,motion=sin(t*PI/30);
    paint(clay,0,0,(x,y,c)=>dot(x+R(motion*(112-y)*.056),y,c));
    const dx=R(5*motion);
    paint(rim,dx);
    const x=R(49+21*motion)+dx;
    for(let i=-9;i<=9;i++){
      const y=50-R((x+i-dx-60)**2*.0025);
      dot(x+i,y,abs(i)<5?'o':shade(x+i,y,3));
      if(abs(i)<6) dot(x+i,y+1,'o');
    }
    return canvas;
  };
})();
return flowerpot_mono;
},
function(){
const vase_mono = (() => {
  // 花瓶　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const vase = { x: 8, y: -2, rows: [
    "....................................................#....................................................",
    ".......................................###########################.......................................",
    ".................................#######################################.................................",
    "..............................#############################################..............................",
    "...........................###############oooooooooooooooo####################...........................",
    ".........................##########ooooooooooooooooo#oooooooooooooo#############.........................",
    "......................#########ooooo+o#############################o+o+o+##########......................",
    "....................########ooooo#######################################o+oo#########....................",
    "...................#######oooo+###########################################+o+o+#######...................",
    "...................######oooo###o###o###o###o###o###o###o###o###o###o###o###oooo######...................",
    "..................######+o+o#################################################o+o+######..................",
    "..................#####oo+ooo#####o###o###o###o###o###o###o###o###o###o#####o+ooo+#####..................",
    "...................#####+o+o+o+###########################################+o+o+o+#####...................",
    "...................######oooooooo###################o###################oooooooo######...................",
    "....................#######o+o+o+o+o+o#############################o+o+o+o+o+o+######....................",
    ".....................#######ooooo+ooo+ooo+ooo+ooo+oo#+ooo+ooo+ooo+ooo+ooo+oo########.....................",
    ".....................##########o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o#o##########.....................",
    "......................#############ooooooooooooooooooooooooooooooooooo#############......................",
    "......................#####++o#############o#o#o#o#o#o#o#o#o#o#############o++#####......................",
    ".......................#####o+o+o#######################################o+o+o#####.......................",
    ".......................#####+o+o+o+o+o+###########################+o+o+o+o+o+#####.......................",
    "........................####ooo+ooo+ooooooooooo+ooo+#oo+ooo+ooo+o+o+o+o+o+o+o####........................",
    "........................#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o#####........................",
    ".........................####+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####.........................",
    ".........................#####+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.........................",
    "..........................####o+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o####..........................",
    "..........................####+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++####..........................",
    "..........................#####+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+#####..........................",
    "..........................#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####..........................",
    "...........................####+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+####...........................",
    "...........................####o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o++####...........................",
    "...........................####+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+####...........................",
    "...........................####o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####...........................",
    "...........................####+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+####...........................",
    "...........................####o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o++####...........................",
    "...........................####+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####...........................",
    "...........................####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####...........................",
    "..........................#####+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+#####..........................",
    "..........................#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o++#####..........................",
    "..........................####o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####..........................",
    ".........................#####+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.........................",
    ".........................#####o+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o#####.........................",
    "........................#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o#####........................",
    "........................####o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####........................",
    ".......................#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.......................",
    "......................#####+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+#####......................",
    ".....................#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++#####.....................",
    "....................######o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######....................",
    "...................######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++######...................",
    "..................######ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o######..................",
    ".................######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o++++++++++######.................",
    "................######o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######................",
    "...............######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o++######...............",
    "...............#####ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####...............",
    "..............#####++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++++++++#####..............",
    ".............#####o+o+o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.............",
    "............#####o+++o+o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++#####............",
    "...........#####o+o+ooo+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####...........",
    "..........#####++++o+o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++++++++++++++++#####..........",
    ".........#####o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++######.........",
    "........######+++o+o+o+o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++++++++######........",
    "........#####+o+ooo+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####........",
    ".......#####+++o+o+o+o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++++++++++++++++++++++++++++#####.......",
    "......#####+o+o+o+o+ooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++#####......",
    "......#####++o+o+o+o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++++++#####......",
    ".....#####o+o+o+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.....",
    ".....####++++o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++++++++++++++++++++++++++####.....",
    "....#####+o+o+o+o+ooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+#####....",
    "....####+o+++o+o+o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++####....",
    "...#####o+o+ooo+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####...",
    "...####++++o+o+o#o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o++++++++++++++++++++++++++++++++++++++####...",
    "..#####+o+o+o+ooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++#####..",
    "..#####++o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++++++++++++++#####..",
    "..####o+o+o+ooo+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####..",
    ".#####+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++++++++++++++++++++++++++++++++++++++#####.",
    ".#####o+o+o+o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o#####.",
    ".####o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++++++++++++++++####.",
    ".####+o+o+o+ooo+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####.",
    ".####++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o++++++++++++++++++++++++++++++++++++++++####.",
    "#####+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+#####",
    "#####o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++o++++++#####",
    "#####+o+o+o+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+#####",
    "#####++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o++++++++++++++++++++++++++++++++#o#+++++#####",
    "#####+o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+o#o+++o+#####",
    "#####o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o++++++++++++++#o#+++++#####",
    "#####+o+o+o+o+o+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+#####",
    "#####++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++++++++o#o++++++#####",
    "#####+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++ooo#o+++o+#####",
    "#####o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++++++++#o#o++++++#####",
    "#####+o+o+o+o+o+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+#####",
    ".####++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++++++++++++++o#o#+++++++####.",
    ".####+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#oo++o+++o+####.",
    ".#####+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o++#o#o+++++++#####.",
    ".#####o+o+o+o+o+o+o+ooo+ooooooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o#####.",
    "..####+++++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++++++++++++++++++o#o+++++++++#####.",
    "..####o+o+o+o+o+o+o+o+o+o+o+ooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+++o+++o####..",
    "..#####++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o++#o#o++++++++++#####..",
    "...####+o+o+o+o+o+o+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+o+o+o+o+o+####...",
    "...#####+++++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++++++++o#o#o+++++++++++#####...",
    "....####o+o+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#ooo+o+o+o+++o++####....",
    "....#####o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o#++o+++o++++++#####....",
    ".....####+o+o+o+o+o+o+o+ooo+ooo+ooooooooooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####.....",
    ".....#####+++++++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++++++++++++++++++++++++++#####.....",
    "......#####+o+o+o+o+o+o+o+o+o+o+ooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####......",
    "......#####++o+++o+++o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o++++#####......",
    ".......#####o+o+o+o+o+o+o+o+o+o+o+o+o+ooooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.......",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    ".........#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####.........",
    ".........######++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o######.........",
    "..........######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######..........",
    "...........#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######...........",
    "............#######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##+o+o+o+o+o+o+#######............",
    ".............########++++++++++++o####+++o+++o+++o+++o+++o+++o+++o+#####+o++++++++++########.............",
    "...............########+o+o+o+o+o+o+o#######o+o+o+o+o+o+o+o+o#######o+o+o+o+o+o+o+########...............",
    "................#########++++++++++++++++++##################+++++++++++++++++++#########................",
    "..................#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#########..................",
    "...................############+++++++++++++++++++++++++++++++++++++++++++############...................",
    ".....................###############o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+################.....................",
    ".......................###########################################################.......................",
    "..........................#####################################################..........................",
    "...........................###################################################...........................",
    "...........................#####ooooooooooo###################o#o#o#o#o#o#####...........................",
    "............................#################################################............................",
    ".............................###############################################.............................",
    "...............................###########################################..............................."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,phase=t*PI/36,y0=R(6+t*1.94);
    paint(vase,0,0,(x,y,c)=>{
      const center=R(46+sin(phase)*5-15*Math.exp(-((y-72)**2)/480));
      if(c==='+'){
        const d=(x-center)**2/26+(y-y0)**2/220;
        if(d<1)c='o';
        else if(d<3)c=shade(x,y,2);
        if(y>51&&y<98&&abs(x-80-7*sin(phase))<4&&abs(y+y0-163)<14)c=shade(x,y,6);
      }
      dot(x,y,c);
    });
    return canvas;
  };
})();
return vase_mono;
}
]);
