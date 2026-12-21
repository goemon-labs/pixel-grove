window.pixelBatch("1311-mono",[
function(){
const fireextinguisher_mono = (() => {
  // 消火器　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cylinder = { x: 9, y: 8, rows: [
    "....................................##########......................................................",
    "................................#################...................................................",
    ".............................#####################..................................................",
    "..........................#############o###o#######.................................................",
    "........................############################................................................",
    ".......................#####oo###o###o###o###o######................................................",
    ".....................####ooo##################################......................................",
    "....................###ooo#o###o###o###o########################....................................",
    "...................##ooo##########################################..................................",
    "..................##oo###o###o###o###o#####o#o#o#o#o#o#o#o#o#o##############........................",
    ".................##oo#####################o#o#o#o#o#o#o#o#o#o#o########################.............",
    "................##oo###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o###############################.......",
    "...............##oo#######################o###o###o###o###o###o###############################......",
    "..............##oo###o###o###o###########o#o#o#o#o#o#o#o#o#o#o###ooooo###o###o###o#############.....",
    ".............###o#########################o#o#o#o#o#o#o#o#o#o#o#######oooooooo##################....",
    ".............##oo##o###o###o#########.###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooooooo#o#o#o#####...",
    "............###o#################.....####o###o###o###o###o###o#######################ooooo######...",
    "...........###oo#o###o#########.......###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o####..",
    "...........###o##############........#############################################################..",
    "...........##ooo###o###o###.........#################################o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..........###o#############........###ooooooooooooooooooooooooooooo#################################",
    "..........###o###o###o####.........####o#o#o#o#o#o#o#o#o#o#o#o#o#o##################################",
    ".........###oo###########..........#####o###o###o###o###o###o###o##################################.",
    ".........###o##o###o#####..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o################################..",
    ".........###o###########..........####o###o###o###o###o###o###o###o##############################...",
    "........####oo###o######........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........................",
    "........####o##########........#############################################........................",
    "........###oo##o###o###......########################################o#######.......................",
    "........###o###########.....########o#########################################......................",
    ".......####o#o###o#####....#######oooooooooooooooooooooooooooooooo#o#o##########....................",
    ".......####o##########....######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o############...................",
    ".......####o###o######...######ooooooooooooooooooooooooooooooooooooooooo#o#o#####...................",
    ".......####o##########...#####o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................",
    ".......####o#o###o####..#####ooooooooooooooooooooooooooooooooooooooooooooo###o#####.................",
    ".......####o##########.#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    ".......####o###o######.######ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooooooooo#o######................",
    "......#####o#########.########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#########................",
    "......###o#o#o###o###.#####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#####...............",
    "......#####o#########.######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o####...............",
    "......#####################o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######..............",
    ".....#####################o##oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################..............",
    "....#####################o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o####..............",
    "....###oooooooooooo#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o#####..............",
    "....###o#o#o#o#o#o#######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "....######o###o###o#######o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "....###o#o#o#o#o#o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "....####################o###o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "....#####################o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "....######################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "....####ooo##o###o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "....####o#o#############o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "...####ooooo#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "...#####o#o###############o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "...#####ooo##o###o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "...####oo###############o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "...####ooo#o#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "...#####o#################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "...####ooo###o###o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "..#####oo###############o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "..#####ooo#o#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "..######o#################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "..###o#ooo###o###o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "..#####oo###############o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "..###o#ooo#o#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    ".#######o#################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    ".####o#ooo###o###o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    ".#####ooo###############o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    ".####ooooo#o#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    ".#####o#o#################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    ".####ooooo###o###o#######o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    ".#####ooo###############o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "#####ooooo#o#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "##########################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "#########################o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "###oooooooooooooooooo###o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "###o#o#o#o#o#o#o#o#o#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "##########################o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "#########################o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    ".#######################o###o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "..#######################o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "....................######o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "....................#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "....................####o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "....................#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "....................######o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "....................#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "....................####o###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o######.............",
    "....................#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#####.............",
    "....................######o###ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o############.............",
    "....................#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#####.............",
    "....................####o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o######.............",
    "....................#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.............",
    "....................######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####################.............",
    "....................#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#####.............",
    "....................####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o###o######.............",
    "....................#######o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#########.............",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####################.............",
    "....................#################ooooo#o#o#o#o#o#o#o#o#o###########################.............",
    "....................###################################################################.............",
    "....................#####o#o#o#o###################################o#o#o#o#o#o#o#o#####.............",
    "....................########ooo########################################################.............",
    "....................#####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#####.............",
    "....................###############ooooooooo#################ooooooooooo###############.............",
    "....................#####o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####.............",
    ".....................#################################################################..............",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".....................#################################################################..............",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    "......................###############################################################...............",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "........................###########################################################.................",
    ".........................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..................",
    "..........................#######################################################...................",
    ".............................#################################################......................",
    ".................................#########################################..........................",
    ".........................................#########################.................................."
  ] };

  const lever = { x: 53, y: -4, rows: [
    ".........................................##########......",
    ".....................................###############.....",
    ".................................####################....",
    "..............................#############o#o#o######...",
    ".........................##################ooo#########..",
    ".....................################o#oooooooo##o######.",
    "..................#################ooooooooooo##########.",
    "..............#############o#o#ooooooooooooo#o#o#o#o#####",
    ".............#############oooooooooooooo#################",
    "............#########o#oooooooooooo##o###o###o###o#######",
    "..........#########oooooooooooo##########################",
    "........#######o#ooooooooooo#o#o#o#o#o#o#o#o#o#o########.",
    ".......########oooooooo################################..",
    "......#######ooooooo#o###o###o###o###o################...",
    "....########oooooo#################################......",
    "...######o#ooooo#o#o#o#o#o#o#o#################..........",
    "..##########oo############################...............",
    ".####o###o###o###o###################....................",
    "#################################........................",
    "#####o#o#o#o#o#o#o#########..............................",
    ".######################..................................",
    "..###o###o###o######.....................................",
    "..#################......................................",
    "...####o#o#o#####........................................",
    "....############.........................................",
    "....#####o#####..........................................",
    ".....########............................................",
    "......######.............................................",
    ".......####..............................................",
    "........##..............................................."
  ] };

  const gauge = { x: 40, y: 2, rows: [
    ".................#.................",
    "............###########............",
    "..........###############..........",
    "........###################........",
    ".......######o#o#o#o#o######.......",
    "......####o#o#o#o#o#o#o#o####......",
    ".....####o#o###########o#o####.....",
    "....####o#o######o######o#o####....",
    "...####o#o###o#######o###o#o####...",
    "...###o#o##o##o#o#o#o##o##o#o###...",
    "..###o#o##oo###o###o###oo##o#o###..",
    "..####o##oo###ooo#ooo###oo##o####..",
    ".####o###o#####oo#oo#####o###o####.",
    ".###o#####o#oo#ooooo#oo#o#####o###.",
    ".####o#####ooooooooooooo#####o####.",
    ".###o###o####ooooooooo####o###o###.",
    ".####o##ooooooooooooooooooo##o####.",
    "####o##ooooooooooooooooooooo##o####",
    ".####o##ooooooooooooooooooo##o####.",
    ".###o###ooooooooooooooooooo###o###.",
    ".####o##ooooooooooooooooooo##o####.",
    ".###o###ooooooooooooooooooo###o###.",
    ".####o###ooooooooooooooooo###o####.",
    "..####o##ooooooooooooooooo##o####..",
    "..###o#o##ooooooooooooooo##o#o###..",
    "...###o#o##ooooooooooooo##o#o###...",
    "...####o#o###ooooooooo###o#o####...",
    "....####o#o######o######o#o####....",
    ".....####o#o###########o#o####.....",
    "......####o#o#o#o#o#o#o#o####......",
    ".......######o#o#o#o#o######.......",
    "........###################........",
    "..........###############..........",
    "............###########............",
    ".................#................."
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

  const { round:R, sin, cos } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48, press=pulse(t,6,13,20,32);
    paint(cylinder);
    rotate(lever,57,17,R(4*press)*.052);
    paint(gauge);
    const a=-1.4-press*.85;
    stroke(57,21,57+8*cos(a),21+8*sin(a),1);
    disk(57,21,3);
    dot(56,20,'o');
    return canvas;
  };
})();
return fireextinguisher_mono;
},
function(){
const walloutlet_mono = (() => {
  // コンセント　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const plate = { x: 14, y: -1, rows: [
    ".............###################################################################.............",
    "..........#########################################################################..........",
    "........#############################################################################........",
    "......#######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#########......",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+######....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+######...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+#####...",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+#####..",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+####..",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+####.",
    "####oooo+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+++####",
    "####ooooooooooooooooo##################################################oooooooooooooooo+o####",
    "####oooo+oooooooooo######################################################ooooooooooo+o+o+####",
    "####ooooooooooooo#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####oooooooooooo+o####",
    "####oooo+ooooooo###++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++###oooooooo+o+++####",
    "####oooooooooooo##o+ooo+o##########################################+ooo+o+##ooooooooooo+o####",
    "####oooo+oooooo##o+o+o+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o+o+o+##ooooooo+o+o+####",
    "####ooooooooooo##+ooo##oooooooooooooooooooooooooooooooooooooooooooooo##oooo##oooooooooo+o####",
    "####oooo+ooooo###o+o##+ooooooooooooooooooooooooooooooooooooooooooooo+o##+o+###oooooooo+++####",
    "####oooooooooo##o+o+#oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+#+ooooooooooooooooooooooooooooooooooooooooooooooooo+o#o+o##oooooooo+o+####",
    "####oooooooooo##ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo#oo+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+ooooooooooooooooooooooooooooooooooooooooooooooooo+o+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooooo+o+o+o+o+ooooooooooo+o+o+o+o+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo+#######+o+ooooooooo+#######+o+ooooooooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo#########+oooooooooo#########+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#########o+ooooooooo#########o+ooooooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+ooooooooo#######o#o+ooooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooooooooo#####o###o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+ooooooooo#######o#o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooooooo+o#####o###o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+o+ooo+ooo#######o#o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooo+ooo+o#####o###o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+o+ooo+ooo#######o#o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooo+ooo+o#########o+ooo+ooo+o#########o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+#########+ooooooooo+#########+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+ooo+ooo+ooo+#######+o+o+ooo+ooo+#######+o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#oooooooooooooo+ooo+ooo+ooooooooooo+ooo+ooo+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+o+ooo+ooo+ooooooooooo+ooo+ooo+ooooooooooo+ooo+ooo+o+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooooooooooooooooooooooooooooooooooooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+#+o##oooooooo+o+####",
    "####oooooooooo##ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo#oo+##ooooooooo+o####",
    "####oooo+ooooo##+o+#+o+ooooooooooooooooooooooooooooooooooooooooooooo+o+o#o++##oooooooo+++####",
    "####oooooooooo##ooo+#oo+ooooooooooooooooooooooooooooooooooooooooooo+ooo#ooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##+o+o##oooooooo+o+####",
    "####oooooooooo##ooooo##oooooooooooooooooooooooooooooooooooooooooooooo##oooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+o+o+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o+o+o++##oooooooo+++####",
    "####oooooooooo##ooo+ooo+o##########################################+ooo+ooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##oooooooo+o+####",
    "####oooooooooo##ooooooooo##########################################oooooooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+o+o+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o+o+o++##oooooooo+++####",
    "####oooooooooo##ooo+o##+ooooooooooooooooooooooooooooooooooooooooooo+o##+ooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+o##+ooooooooooooooooooooooooooooooooooooooooooooo+o##+o+o##oooooooo+o+####",
    "####oooooooooo##oooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo+##ooooooooo+o####",
    "####oooo+ooooo##+o+#+ooooooooooooooooooooooooooooooooooooooooooooooooo+o#o++##oooooooo+++####",
    "####oooooooooo##ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo+#oo+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+ooooooooooooooooooooooooooooooooooooooooooooooooo+o+#+o##oooooooo+o+####",
    "####oooooooooo##oo#oooooooooooooo+ooo+ooo+ooooooooooo+ooo+ooo+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo+#######+o+ooooooooo+#######+o+ooooooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+#########+ooooooooo+#########+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#########o+ooooooooo#########o+ooooooooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooooooooo#####o###o+ooooooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+ooooooooo#######o#o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooooooooo#####o###o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+ooooooooo#######o#o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooo+ooo+o#####o###o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#######o#o+o+ooo+ooo#######o#o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo######o##+oooooooooo######o##+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooooooo#####o###o+ooo+ooo+o#####o###o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooo+######o##+ooooooooo+######o##+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooooooooo+ooo#########o+o+ooo+ooo#########o+o+ooo+ooo+#+o##oooooooo+o+####",
    "####oooooooooo##oo#ooooooooooooo#########+oooooooooo#########+ooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#ooo+ooo+ooo+o+#######+o+ooo+ooo+o+#######+o+ooo+ooooo+#++##oooooooo+++####",
    "####oooooooooo##oo#+ooooooooooooo+o+o+o+o+ooooooooooo+o+o+o+o+ooooooooo+o#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+ooo+ooo+ooo+ooooooooooo+ooo+ooo+ooooooooooo+ooo+o+o+#+o##oooooooo+o+####",
    "####oooooooooo##oo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o+##ooooooooo+o####",
    "####oooo+ooooo##+o#o+ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+#++##oooooooo+++####",
    "####oooooooooo##ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo+#oo+##ooooooooo+o####",
    "####+ooo+ooooo##+o+#+o+ooooooooooooooooooooooooooooooooooooooooooooo+o+o#o+o##oooooooo+o+####",
    "####oooooooooo##o+oo#oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo+##ooooooooo+o####",
    "####+ooo+ooooo###o+o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##+o+###oooooooo+++####",
    "####ooooooooooo##+o+o##+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o##+ooo##oooooooooo+o####",
    "####+ooo+oooooo##o+o+o+##o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o+o+o+##ooooooooo+o+####",
    "####oooooooooooo##o+ooooo##########################################oooooo+##ooooooooooo+o####",
    "####+ooo+ooooooo###++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++###oooooooooo+++####",
    "####ooooooooooooo#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####oooooooooooo+o####",
    "####+ooo+oooooooooo######################################################ooooooooooo+o+o+####",
    "####ooooooooooooooooo##################################################oooooooooooooooo+o####",
    "####+ooo+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+++####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o####",
    "####+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+####",
    "####ooooo+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o####",
    "####+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+++####",
    ".####+ooooo+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+####.",
    ".####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    ".####+o+ooooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooo+o+o+####.",
    "..####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+####..",
    "..#####+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+#####..",
    "...#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####...",
    "...######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######...",
    "....######+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+++o+######....",
    ".....########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########.....",
    "......#################################################################################......",
    "........#############################################################################........",
    "..........#########################################################################..........",
    ".............###################################################################............."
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

  const { round:R, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%62,level=floor(t*2.93)-18;
    paint(plate,0,0,(x,y,c)=>{
      const v=y+R(.005*(x-53)**2)-level;
      dot(x,y,c==='+'&&v>=0&&v<14?'o':c);
    });
    return canvas;
  };
})();
return walloutlet_mono;
},
function(){
const lightswitch_mono = (() => {
  // 照明スイッチ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const plate = { x: 12, y: -1, rows: [
    "..............#####################################################################..............",
    "...........###########################################################################...........",
    ".........###############################################################################.........",
    "........#################################################################################........",
    "......#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########......",
    ".....#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########.....",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..",
    ".#####ooooooooooooooo#######################################################oooooooooo#ooo######.",
    ".####oooooooooooooo###########################################################ooooooooooooo#####.",
    ".####oooooooooooo###############################################################oooooo#o#o#o####.",
    "#####ooooooooooo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o######oooooooooo######",
    "####oooooooooooo#####o###########################################################ooooo#ooo#o#####",
    "####ooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo#o####",
    "#####oooooooooo####o##############################################################oooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo###o#################################################################ooo#ooo#o#####",
    "####oooooooooo###oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo###o#################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo#####################################################################ooo#ooo#o#####",
    "####oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo#####################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo#####################################################################ooo#ooo#o#####",
    "####oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo#####################################################################ooo#o#o#o#####",
    "####oooooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o####",
    "####oooooooooo#####################################################################ooo#ooo#o#####",
    "####oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#o####",
    "#####ooooooooo#####################################################################ooo#o#o#o#####",
    "####ooooooooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooooooooo#o####",
    "####ooooooooooo###################################################################oooo#ooo#o#####",
    "####oooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooo#o####",
    "#####o#ooooooooo#################################################################ooooo#o#o#o#####",
    "####ooooooooooooo###############################################################ooooo#ooooo#o####",
    "#####o#oooooooooooo###########################################################oooooo#o#ooo#o#####",
    "######ooooooooooooooo#######################################################ooooooooooooo#o######",
    ".######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o######.",
    "..####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####..",
    "..#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####...",
    "....#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.....",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    "........#################################################################################........",
    ".........###############################################################################.........",
    "...........###########################################################################...........",
    "..............#####################################################################.............."
  ] };

  const paddle = { x: 29, y: 13, rows: [
    "......###################################################......",
    "....#######################################################....",
    "...#########################################################...",
    "..####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####..",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooo#####################ooooooooooooooo#o####",
    "###oooooooooooooooo#########################oooooooooooooo#o###",
    "####ooooooooooooooo#########################ooooooooooooo#o####",
    "###ooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o###",
    "####oooooooooooooo###########################oooooooooooo#o####",
    "###ooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o###",
    "####oooooooooooooo###########################oooooooooooo#o####",
    "###ooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o###",
    "####ooooooooooooooo#########################ooooooooooooo#o####",
    "###oooooooooooooooo#########################oooooooooooooo#o###",
    "####ooooooooooooooooo#####################ooooooooooooooo#o####",
    "###ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    "###ooo###################################################o#o###",
    "####o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o####",
    ".###oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###.",
    "..####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...#########################################################...",
    "....#######################################################....",
    "......###################################################......"
  ] };

  const light = { x: 47, y: 26, rows: [
    "....###################....",
    "..#######################..",
    "..##o#ooooooo#o#o#o#o#o##..",
    ".##ooooooooooooooooooooo##.",
    ".###ooooooooooo#ooo#ooo###.",
    ".##ooooooooooooooooooooo##.",
    ".###o#o#o#o#o#o#o#o#o#o###.",
    "..##ooooooooooooooooooo##..",
    "..#######################..",
    "....###################....",
    "...........................",
    ".ooooooooooooooooooooooooo.",
    "ooooooooooooooooooooooooooo",
    ".ooooooooooooooooooooooooo."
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
    const t=frame%52, on=pulse(t,10,14,34,38), drop=R(6*on);
    paint(plate);
    for(let y=14;y<14+drop;y++) stroke(35,y,85,y,0,y%2?'#':'o');
    for(let y=98+drop;y<104;y++) stroke(35,y,85,y,0,y===99?'o':'#');
    paint(paddle,0,drop);
    if(on>.5){
      paint(light,0,drop);
      stroke(41,86+drop,79,86+drop,1,'o');
    }
    return canvas;
  };
})();
return lightswitch_mono;
},
function(){
const washbasin_mono = (() => {
  // 洗面台　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sink = { x: -1, y: 9, rows: [
    ".........................###############...........................................###############........................",
    "........................#################.........................................#################.......................",
    ".......................###################.......................................###################......................",
    "......................###ooooooooooooooo###.....................................###ooooooooooooooo###.....................",
    "......................###o#ooooooooo#o#o###.....................................###o#ooooooooo#o#o###.....................",
    "......................####o#ooooooo#o#o####.....................................######oooooo##o######.....................",
    "......................###ooo#ooo#ooo#ooo###.......#######################.......###o#o#o#o#o#o#o#o###.....................",
    "......................####o#o#o#o#o#o#o#############################################o###o###o###o####.....................",
    "......................###o#o#o#o#o#o#o#o###########################################o#o#o#o#o#o#o#o###.....................",
    "......................###############################################################################.....................",
    ".......................###########################ooooooooooooooooooooooo###########################......................",
    ".......................##################ooooooooooooooooooooooooooooooooooooooooo##################......................",
    ".....................#######oo#ooo#oo###ooooooooooooooooooooooooooooooooooooooooooo####ooo#ooo########....................",
    "..................##########o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o##########.................",
    "................#########o###ooo#ooo###o###ooooooooooooooooooooooooooooooooooooo###o###o#ooo#o###o#########...............",
    "..............##########o#o###########o#o###ooooooo#####################ooooooo###o#o###########o#o##########.............",
    "............########oo###o#o#########o#o###########################################o#o#########o#o###oo########...........",
    "...........#######ooooo#########o#####################o###o###o###o###o###################o#########ooooo#######..........",
    ".........#######ooooooooo##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################ooooooooo#######........",
    "........######ooooooooooooooo#######o###o###o###o###o###o###o###o###o###o###o###o###o#########ooooooooooooooo######.......",
    ".......#####ooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooooooooooooo#####......",
    "......#####ooooooooooooo######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########ooooooooooooo#####.....",
    ".....#####oooooooooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####oooooooooooo#####....",
    "....#####oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooo#####...",
    "...#####ooooooooooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooooooooo#####..",
    "...####ooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooo####..",
    "...####oooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooo####..",
    "..####oooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooo####.",
    ".#####oooooooooo##ooooooooooooooooooooooooooooooooooooo#############ooooooooooooooooooooooooooooooooooooo##oooooooooo####.",
    "######oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooo#####",
    "######ooooooooo##ooooooooooooooooooooooooooooooooooo###o###########o###oooooooooooooooooooooooooooooooooooo#ooooooooo#####",
    "######oooooooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#############o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#####",
    "#######ooooooooo#o#ooooooooooooooooooooooooooooooooo###o###########o###ooooooooooooooooooooooooooooooooooo#ooooooooo######",
    "#######oooooooooo#o#ooooooooooooooooooooooooooooooooo#################ooooooooooooooooooooooooooooooooo#o#oooooooooo######",
    "########ooooooooooooooooooooooooooooooooooooooooooooooo#############ooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "####o####oooooooooo#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooooooooo########",
    ".####o####oooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooo####o####",
    ".###o#o####oooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oooooooooo####o####.",
    ".####o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o###.",
    ".#####o#o#####ooooooooooo#o#o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o#ooooooooooo#####o#o####.",
    ".####o#o#oo#####oooooooooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oooooooooooo######o#o#####.",
    "..####o#ooo#######ooooooooooo#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooo#######o#o#o####.",
    "..#####o#ooooo######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o#o####..",
    "..####o#o#o#o#oo#######oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooo########o#o#o#o#####..",
    "...####o#o#ooooooo########oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooo########ooo#o#o#o#o####..",
    "...#####o#o#ooooooooo#########ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#########o#ooo#o#o#o#o####...",
    "....###o#o#o#oooooooooo############ooooooooooooooooooooooooooooooooooooooooooooooooooooo############oooooo#o#o#o#o#####...",
    "....####o#o#o#ooooooooooo#o##############ooooooooooooooooooooooooooooooooooooooooo##############o#o#o#o#o#o#o#o#o#o###....",
    ".....####o#o#o#oooooooooooooooo###################ooooooooooooooooooooooo###################oooooooooooo#o#o#o#o#o####....",
    ".....#####o#o#o#ooooooooooo#ooo#ooo#####################################################ooo#ooo#ooo#ooo#o#o#o#o#o####.....",
    "......#####o#o#o#oooooooooooooooooooooooo#########################################oooooooooooooooooooooo#o#o#o#o#####.....",
    ".......###o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".......####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###.......",
    "........####o#o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o####.......",
    ".........####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####........",
    "..........####o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o####.........",
    "...........####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o####..........",
    "............####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o####...........",
    ".............######o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o####............",
    "..............######o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "...............######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o######..............",
    ".................#####o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######...............",
    "..................#######o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######................",
    "...................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#########...................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....................",
    ".........................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.......................",
    "...........................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.........................",
    "..............................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################............................",
    ".................................##########################################################...............................",
    ".....................................####o#############################################...................................",
    ".....................................###o#ooo#oooo########################o#o#o#o#####....................................",
    ".....................................####o#ooooooooooooooooooooooooooooo#o#ooo#o#o####....................................",
    ".....................................#####o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####....................................",
    ".....................................####ooooooooooooooooooooooooooooooo#ooooooo#o###.....................................",
    ".....................................#####ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.....................................",
    ".....................................####o#ooooooooooooooooooooooooooooo#o#ooo#o#o###.....................................",
    ".....................................#####o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o####.....................................",
    ".....................................####ooooooooooooooooooooooooooooooo#ooo#ooo#o###.....................................",
    ".....................................#####o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.....................................",
    ".....................................####o#ooooooooooooooooooooooooooooo#o#o#o#o#o###.....................................",
    ".....................................#####o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#o####.....................................",
    ".....................................####ooooooooooooooooooooooooooooooo#ooo#ooo#o###.....................................",
    ".....................................#####o#o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.....................................",
    ".....................................####o#ooooooooooooooooooooooooooooo#o#o#o#o#o###.....................................",
    ".....................................###o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#o#####....................................",
    ".....................................####ooooooooooooooooooooooooooooooo#ooo#ooo#o####....................................",
    ".....................................###o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####....................................",
    "....................................#####o#ooooooooooooooooooooooooooooo#o#o#o#o#o####....................................",
    "....................................####o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o###....................................",
    "....................................#####ooooooooooooooooooooooooooooooo#ooo#ooo#oo###....................................",
    "....................................####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####...................................",
    "....................................###o#o#ooooooooooooooooooooooooooooo#o#o#ooo#o#####...................................",
    "...................................#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####...................................",
    "...................................####o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo###...................................",
    "...................................###o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####..................................",
    "...................................####o#ooooooooooooooooooooooooooooooo#o#o#ooo#o#o####..................................",
    "..................................####o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###..................................",
    "..................................####oo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####.................................",
    "..................................####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.................................",
    ".................................####o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####................................",
    ".................................###o###o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o#####................................",
    ".................................####ooo###o#ooooooooooooooooooooooo#ooo#ooo#o####oo#oo###................................",
    ".................................#####ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#####................................",
    ".................................####o#ooooo#o#######o#o#o#o#o#o#o#o#######ooooooo#o#o####................................",
    "..................................####o#o#ooooooo#o#################o#ooooooo#o#o#o#o####.................................",
    "...................................####o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo####..................................",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................................",
    ".....................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................................",
    "......................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................................",
    ".......................................############o#ooo#ooo#ooo#ooo#ooo############......................................",
    ".........................................#########################################........................................",
    "............................................###################################...........................................",
    "................................................###########################...............................................",
    ".......................................................#############......................................................"
  ] };

  const tap = { x: 46, y: 0, rows: [
    "........#############........",
    "......#################......",
    ".....###################.....",
    "....####ooooooooooooo####....",
    "...####ooooooooooooooo####...",
    "...###ooooooooooooooo#o###...",
    "..###ooooo#o#o#o#o#o#o#o###..",
    "..###oooo#o#o#o#o#o#o#o####..",
    "..###ooo#############o#####..",
    "..###oo###############o####..",
    "..###oo##o#o#ooo#o#o###o###..",
    "..###o##ooooooooooooo######..",
    "..###o###ooooooo#o#o#######..",
    "..###o##ooooooo#ooo#o######..",
    "..###o##oooo#o#o#o#o###o###..",
    "..###o##ooooooooooooo######..",
    "..###o##oooo#o#o#o#o#######..",
    "..###o##ooo#ooo#ooo#o######..",
    "..###o##oooo#o#o#o#o###o###..",
    "..###o##ooooooooooooo######..",
    "..###o##oooo#o#o#o#o#######..",
    "..#########################..",
    ".###########################.",
    "###oo###ooooooooooooo###o####",
    ".####o#################o####.",
    "..######o#o#o#o#o#o#o######..",
    "...#######################...",
    "....#####################....",
    ".......###############.......",
    "........#############........"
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

  const { round:R, abs, floor, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60, flow=pulse(t,6,12,32,37);
    paint(sink);
    for(let layer=0;layer<3;layer++){
      const u=t-11-layer*10;
      if(u<0||u>16) continue;
      const w=5+R(u*1.6),h=2+floor(u*.38);
      for(let i=-w;i<=w;i++){
        if(u>=13&&abs(i)<w/2) continue;
        const j=R(sqrt(1-(i/w)**2)*h);
        dot(60+i,40+j,u<10?'#':'o');
        dot(60+i,40-j,u<10?shade(i,j,9):'o');
      }
    }
    const len=R(15*flow);
    for(let j=0;j<len;j++){
      const y=(t<32?26:41-len)+j;
      stroke(57,y,63,y);
      stroke(58,y,61,y,0,'o');
      if((t-y)%4===0) dot(61,y,'#');
    }
    paint(tap);
    return canvas;
  };
})();
return washbasin_mono;
},
function(){
const curtains_mono = (() => {
  // カーテン　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rail = { x: -8, y: 3, rows: [
    "..........#...................................................................................................................#..........",
    "......#########...........................................................................................................#########......",
    ".....###########.........................................................................................................###########.....",
    "....####oo#######.......................................................................................................####oo#######....",
    "...###oooooooo############################################################################################################oooooooo####...",
    "..###ooooooo#o###########################################################################################################ooooooo#o#####..",
    ".###ooooooooooo#########################################################################################################ooooooooooo#####.",
    ".##ooooooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#o####.",
    ".##oooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo#o###.",
    ".####ooo#ooo#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#ooo#ooo####.",
    "####ooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o####",
    ".####o#ooo#ooo#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooo#ooo#o####.",
    ".###ooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o###.",
    ".####o#o#o#o#o#o#########################################################################################################o#o#o#o#o#o####.",
    ".#####o#o#o#o#oo##########################################################################################################o#o#o#o#oo####.",
    "..#####o#o#o#o#############################################################################################################o#o#o#o#####..",
    "...#####ooo#oo##############################################################################################################ooo#oo####...",
    "....#############.......................................................................................................#############....",
    ".....###########.........................................................................................................###########.....",
    "......#########...........................................................................................................#########......",
    "..........#...................................................................................................................#.........."
  ] };

  const left = { x: 0, y: 0, rows: [
    "...............###..............###..............###...............",
    ".............#######..........#######..........#######.............",
    "............#########........#########........#########............",
    "...........####ooo####......####ooo####......####ooo####...........",
    "..........#####o#o#####....####o#o#o####....#####o#o#####..........",
    "..........####ooo#oo####...###ooo#ooo####...###oo#ooo#####.........",
    ".........####o#o#o#o#####.###o#ooo#o#o####.####o#o#o#o#####........",
    ".........###oooooooooo###.###oooooooooo###.###oooooooooo###........",
    "........###ooo#o#o#o#o#######ooo#o#o#o#o#####ooo#o#o#o#o####.......",
    "........###oo#oo##ooo#o#####ooooo##oo#oo######ooo###o#ooo###.......",
    "........###ooo#o###o#o#######o#o###o#o#o#####ooo#o###o#o####.......",
    "........###ooooo##ooooo#####ooooo##ooooo#####ooooo##ooooo###.......",
    "........###ooo#o###o#o#######o#o###o#o#o#####ooo#o###o#o####.......",
    "........###o#######oo#o#####o#######o#oo##############ooo###.......",
    "........###############################o####################.......",
    ".......#####################################################.......",
    "......#######################################################......",
    ".....###o#o#o#ooooo#o#o#####o#o#ooooo#o#####o#o#ooooo#o#o#####.....",
    ".....####o#ooooooooo#o######oooooooooo###o###ooooooooo###o#####....",
    ".....###o#ooooooooo#o#o#o###ooooooooooo#o#o##oooooooooo#o#o####....",
    ".....######ooooo#o#o########oooo#o#o#o#######ooooo#o#o#########....",
    ".....###o#o#o#ooooo#o#######o#ooooo#o#####o###o#ooooo#o########....",
    ".....####o#ooo#o#o#o#####o###o#o#o#o#o#######ooo#o#o#o##########...",
    ".....###o#o#ooo##############ooo##########o###o#o###############...",
    ".....############o#o#############o#o#o#############o#o##########...",
    ".....###o#o#o#ooooo#o########oooooo#o#####o###o#ooooo#o#########...",
    "....#####o#ooo#o#o#o#####o###o#o#o#o#o########oo#o#o#o##########...",
    "....####o#o#ooooooo#o########oooooo#oo####o###o#ooo#ooo#########...",
    "....#######ooo#o#o#o#########o#o#o#o#o########oo#o#o#o##########...",
    "....####o#o#o#ooo#o#o########oooooo#o#####o###o#ooo#o#o#####o###...",
    "....#####o#ooo#o#o#o#####o###o#o#o#o#o########oo#o#o#o##########...",
    "....####o#o#ooooooo#o########oooooo#oo####o###o#ooo#ooo#####o###...",
    "....#######ooo#o#o#o#########o#o#o#o#o########oo#o#o#o##########...",
    "....####o#o#ooooo#o#o########oooooo#o#####o###ooooo#o#o#####o###...",
    "....#####o#ooo#o#o#o#####o###o#o#o#o#o########oo#o#o#o##########...",
    "....####o#o#ooooooo#o########oooooo#oo####o###ooooo#ooo#####o####..",
    "....#######ooo#o#o#o#########o#o#o#o#o########oo#o#o#o###########..",
    "....####o#ooooooo#o#o########oooooo#o#####o###ooooo#o#o#####o####..",
    "....#####o#o#o#o#o#o#####o###o#o#o#o#o########oo#o#o#o###########..",
    "....####ooooooooooo#o###o####oooooo#o#####o###ooooo#ooo#####o####..",
    "....#####o#o#o#o#o#o#########o#o#o#o###########o#o#o#o###########..",
    "....####o#ooooooo#o#o###o#####ooo#o#o#####o###ooooo#o#o#####o####..",
    "....#####o#o#o#o#o#o#####o###o#o#o#o#o###o#####o#o#o#o###########..",
    "...#####ooooooooooo#o###o####oooooo#o#####o###ooooo#ooo###o#o####..",
    "...######o#o#o#o#o#o#########o#o#o#o###########o#o#o#o###########..",
    "...#####o#ooooooo#o#o###o#####ooo#o#o#####o###ooooo#o#o###o#o####..",
    "...######o#o#o#o#o#o#####o###o#o#o#o#o###o#####o#o#o#o###########..",
    "...#####ooooooooooo#o###o####oooooo#o#####o###ooooo#ooo###o#o####..",
    "...######o#o#o#o#o#o#########o#o#o#o###########o#o#o#o###########..",
    "...#####o#ooooo#o#o#o###o#####ooo#o#o#####o###ooooo#o#o###o#o####..",
    "...######ooo#o#o#o#o#####o###o#o#o#o#o###o#####o#o#o#o#######o###..",
    "...#####ooo#ooo#ooo#o###o####oooooo#o#####o###ooooo#ooo###o#o####..",
    "...######ooo#o#o#o#o#########o#o#o#o###########o#o#o#o###########..",
    "...###o#o#o#ooo#o#o#o###o####oooo#o#o#####o###ooooo#o#o###o#o####..",
    "...######ooo#o#o#o#######o###o#o#o#o#o###o#####o#o#o#o#######o###..",
    "...###o#ooo#ooo#ooo#o###o####oooooo#o#####o###ooooo#ooo###o#o####..",
    "...######ooo#o#o#o###########o#o#o#o###########o#o#o#o###########..",
    "...###o#o#o#ooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o###o#o####..",
    "...######ooo#o#o#o#######o###o#o#o#o#o###o#####o#o#o#o#######o###..",
    "...###o#ooo#ooo#ooo#o###o###ooooooo#o#o###o###ooooo#ooo###o#o####..",
    "...######ooo#o#o#o###########o#o#o#o###########o#o#o#o###########..",
    "...###o#o#o#ooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o###o#o####..",
    "..#######ooo#o#o#o#######o###o#o#o#o#o###o#####o#o#o#o#######o###..",
    "..####o#ooooooo#ooo#o###o###ooooooo#o#o###o###ooooo#ooo###o#o####..",
    "..#######o#o#o#o#o###########o#o#o#o###########o#o#o#o###########..",
    "..####o#ooooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o###o#o#####.",
    "..#######o#o#o#o#o#######o###o#o#o#o#o###o#####o#o#o#o#######o####.",
    "..####o#ooooooo#ooo#o###o###ooooooo#o#o###o###ooooo#ooo###o#o#####.",
    "..#######o#o#o#o#o###########o#o#o#o###########o#o#o#o############.",
    "..####o#ooooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o#o#o#####.",
    "..#######o#o#o#o#o###########o#o#o#o#o###o#####o#o#o#o#######o####.",
    "..####o#ooooooo#ooo#o###o###ooooooo#o#o###o###ooooo#ooo#o#o#o#####.",
    "..#######o#o#o#o#o###########o#o#o#o###########o#o#o#o############.",
    "..####o#ooooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o#o#o#####.",
    "..###o#o#o#o#o#o#o###########o#o#o#o#o###o####oo#o#o#o#######o####.",
    "..####o#ooooooo#ooo#o###o###ooooooo#o#o###o###ooooo#ooo#o#o#o#####.",
    "..#####ooo#o#o#o#o###########o#o#o#o##########oo#o#o#o############.",
    "..####o#o#ooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o###o#####.",
    "..###o#ooo#o#o#o#o###########o#o#o#o#o###o####oo#o#o#o#######o####.",
    "..####o#ooooooo#ooo#o###o###ooooooo#o#o###o###ooooo#ooo#o###o#####.",
    "..#####ooo#o#o#o#o###########o#o#o#o##########oo#o#o#o############.",
    ".#####o#o#ooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o###o#####.",
    ".####o#ooo#o#o#o#o###o#######o#o#o#o#o###o####oo#o#o#o###o###o####.",
    ".#####o#ooooooo#o#o#o###o###ooooooo#o#o###o###ooooo#ooo#o###o#####.",
    ".######o#o#o#o#o#############o#o#o#o###########o#o#o#o############.",
    ".#####o#o#ooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o###o#####.",
    ".####o#o#o#o#o#o#o###o#######o#o#o#o#o###o#####o#o#o#o###o###o####.",
    ".#####o#ooooooo#o#o#o###o###ooooooo#o#o###o###ooooo#ooo#o###o#o###.",
    ".######o#o#o#o#o#############o#o#o#o###########o#o#o#o############.",
    ".#####o#o#ooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o###o#o###.",
    ".####o#o#o#o#o#o#o###o#######o#o#o#o#o###o#####o#o#o#o###o###o####.",
    ".###o#o#ooooooo#o#o#o###o###ooooooo#o#o###o###ooooo#ooo#o###o#o###.",
    ".######o#o#o#o#o#############o#o#o#o###########o#o#o#o############.",
    ".###o#o#o#ooooo#o#o#o###o###ooooo#o#o#o###o###ooooo#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o###o#######o#o#o#o#o###o#####o#o#o#o###o###o####.",
    ".###o#o#ooooooo#o#o#o###o###ooooooo#o#o###o###ooooo#ooo#o#o#o#o###.",
    ".######o#o#o#o#o#############o#o#o#o###########o#o#o#o############.",
    ".###o#o#o#ooooo#o#o#o###o###ooooo#o#o#o###o###ooooooo#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o###o#######o#o#o#o#o###o#####o#o#o#o###o###o####.",
    ".###o#o#ooooooo#o#o#o###o###ooooooo#o#o#o#o###ooooooooo#o#o#o#o###.",
    ".######o#o#o#o#o#############o#o#o#o###########o#o#o#o#############",
    "####o#o#o#ooooo#o#o#o###o###ooooo#o#o#o#o#o####oooooo#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o###o#######o#o#o#o#o###o#####o#o#o#o#o#o###o#####",
    "####o#o#ooooooo#ooo#o###o###ooooooo#o#o#o#o####oooooooo#o#o#o#o####",
    "#######o#o#o#o#o#o###########o#o#o#o###########o#o#o#o#o###########",
    "####o#o#ooooooo#o#o#o###o###ooooo#o#o#o#o#o####oooooo#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o###o#######o#o#o#o#o###o#####o#o#o#o#o#o###o#####",
    "####ooooooo#ooo#ooo#o#o#o###ooooooo#o#o#o#o#####ooo#ooo#o#o#o#o####",
    "#####o#o#o#o#o#o#o###########o#o#o#o###########o#o#o#o#o###########",
    "####o#o#o#ooo#o#ooo#o#######ooooo#o#o#o#o#o#####ooo#o#ooo#o########",
    "#########o#ooo#ooo#########o#o#o#o#o#o###o#######o#ooo#o#o########.",
    "##########o#ooo#o#o#####o#o#ooo#ooo#o#o#o#o#####o#ooo#o#o########..",
    ".######################o#o#o#o#o#o#o#########################..#...",
    "..############o#########o#o#ooo#o#o#o#o#o###########o#######.......",
    "...##...#####################o#ooo#o#o#####################........",
    "..........##################o#o#ooo#o#o#######..##########.........",
    "...........#######..######################..#....#######...........",
    ".....................###########o#o######..........................",
    "......................##...#############...........................",
    ".............................##########............................",
    "..............................#######.............................."
  ] };

  const right = { x: 54, y: 0, rows: [
    "...............###..............###..............###...............",
    ".............#######..........#######..........#######.............",
    "............#########........#########........#########............",
    "...........####ooo####......####ooo####......####ooo####...........",
    "..........#####o#o#####....####o#o#o####....#####o#o#####..........",
    ".........####oo#ooo####...####o#ooo#o###...#####ooo#oo###..........",
    "........#####o#o#ooo####.####o#o#ooo#o###.#####o#o#ooo####.........",
    "........###oooooooooo###.###oooooooooo###.###oooooooooo###.........",
    ".......####o#o#o#o#ooo#####o#o#o#o#o#o#######o#o#o#o#ooo###........",
    ".......###o#ooo##oo#oo######ooo###o#ooo#####ooo#o###ooo####........",
    ".......####o#o###o#ooo#####o#o#o###o#o#######o#o###o#ooo###........",
    ".......###ooooo##ooooo#####ooooo##ooooo#####ooooo##ooooo###........",
    ".......####o#o###o#ooo#####o#o#o###o#o#######o#o###o#ooo###........",
    ".......###o#oo#######o######ooo#######o#####ooo############........",
    ".......####################o###############################........",
    ".......#####################################################.......",
    "......#######################################################......",
    ".....#####o#o#ooooo#o#o#####o#ooooo#o#o#####o#o#ooooo#o#o#####.....",
    "....###o###o#ooooooooo#####o#oooooooooo####o###ooooooooo######.....",
    "....####o#o#o#oooooooo##o#o#o#ooooooooo###o#o#ooooooooooo#o###.....",
    "....#########o#o#ooooo#######o#o#o#oooo########o#o#ooooo######.....",
    "....########o#ooooo#o###o#####o#ooooo#o#######o#ooooo#o#o#o###.....",
    "...####o#####o#o#o#ooo#######o#o#o#o#o#########o#o#o#ooo######.....",
    "...###############ooo###o##########ooo##############o#ooo#o###.....",
    "...##########o#o#############o#o#o#############o#o############.....",
    "...#########o#ooooo#o###o#####o#oooooo########o#ooooo#o#o#o###.....",
    "...####o#####o#o#o#oo########o#o#o#o#o#########o#o#o#ooo#######....",
    "...#########o#ooooooo###o#####oooooooo########ooo#ooo#ooo#o####....",
    "...##########o#o#o#oo########o#o#o#o#o#########o#o#o#ooo#######....",
    "...###o#####o#o#ooo#o###o#####o#oooooo########o#o#ooo#o#o#o####....",
    "...####o#####o#o#o#oo##o#####o#o#o#o#o#########o#o#o#ooo#######....",
    "...###o#####o#ooooooo###o#####oooooooo########ooo#ooooooo#o####....",
    "...##########o#o#o#oo########o#o#o#o#o#########o#o#o#ooo#######....",
    "...###o#####o#o#ooooo###o#####o#oooooo########o#o#ooooo#o#o####....",
    "...####o#####o#o#o#oo##o#####o#o#o#o#o#########o#o#o#ooo#######....",
    "..####o#####o#ooooooo###o#####oooooooo########ooo#ooooooo#o####....",
    "..###########o#o#o#oo########o#o#o#o#o#########o#o#o#ooo#######....",
    "..####o#####o#o#ooooo###o#####o#oooooo########o#o#ooooooo#o####....",
    "..#####o#####o#o#o#oo##o#####o#o#o#o#o#########o#o#o#o#o#o#o###....",
    "..####o#####o#ooooooo###o#####ooo#ooo#####o###ooo#ooooooo#o####....",
    "..###########o#o#o#o###########o#o#o#o#########o#o#o#o#o#o#####....",
    "..####o#####o#o#ooooo###o#####o#o#ooo#####o###o#o#ooooooo#o####....",
    "..#####o#####o#o#o#o###o#######o#o#o#o#########o#o#o#o#o#o#o###....",
    "..####o#o###o#ooooooo###o#####ooo#ooo#####o###ooo#ooooooo#o#####...",
    "..###########o#o#o#o###########o#o#o#o#########o#o#o#o#o#o######...",
    "..####o#o###o#o#ooooo###o#####o#o#ooo#####o###o#o#ooooooo#o#####...",
    "..#####o###o#o#o#o#o###o#######o#o#o#o#########o#o#o#o#o#o#o####...",
    "..####o#o###o#ooooooo###o#####ooo#ooo#####o###ooo#ooooooo#o#####...",
    "..###########o#o#o#o###########o#o#o#o#########o#o#o#o#o#o######...",
    "..####o#o###o#o#ooooo###o#####o#o#ooo#####o###o#o#o#ooo#o#o#####...",
    "..#####o###o#o#o#o#o###o#######o#o#o#o#########o#o#o#o#ooo#o####...",
    "..####o#o###o#ooooooo###o#####ooo#ooo#####o###ooo#ooooooo#o#####...",
    "..###########o#o#o#o###########o#o#o#o#########o#o#o#o#ooo######...",
    "..####o#o###o#o#ooooo###o#####o#o#oooo####o###o#o#o#ooo#o#o#o###...",
    "..#####o###o#o#o#o#o###o#######o#o#o#o#########o#o#o#o#ooo#o####...",
    "..####o#o###o#ooooooo###o#####ooo#oooo####o###o#o#ooooooo#o#o###...",
    "..###########o#o#o#o###########o#o#o#o###########o#o#o#ooo######...",
    "..####o#o###o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooo#o#o#o###...",
    "..#####o###o#o#o#o#o###o#######o#o#o#o#########o#o#o#o#ooo#o####...",
    "..####o#o###o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooo#o#o###...",
    "..###########o#o#o#o###########o#o#o#o###########o#o#o#ooo######...",
    "..####o#o###o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooo#o#o#o###...",
    "..#####o###o#o#o#o#o###o#######o#o#o#o#####o###o#o#o#o#o#o#o#####..",
    "..####o#o###o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooooo#o####..",
    "..###########o#o#o#o###########o#o#o#o###########o#o#o#o#o#######..",
    ".#####o#o###o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooooo#o####..",
    ".######o###o#o#o#o#o###o#######o#o#o#o#####o###o#o#o#o#o#o#o#####..",
    ".#####o#o###o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooooo#o####..",
    ".############o#o#o#o###########o#o#o#o###########o#o#o#o#o#######..",
    ".#####o#o#o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooooo#o####..",
    ".######o###o#o#o#o#o###o#######o#o#o#o#####o###o#o#o#o#o#o#o#####..",
    ".#####o#o#o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooooo#o####..",
    ".############o#o#o#o###########o#o#o#o###########o#o#o#o#o#######..",
    ".#####o#o#o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooooo#o####..",
    ".######o###o#o#o#o#oo##o#######o#o#o#o#####o###o#o#o#o#o#o#o#####..",
    ".#####o#o#o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooooooo####..",
    ".############o#o#o#oo##########o#o#o#o###########o#o#o#o#ooo#####..",
    ".#####o###o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooo#o#o####..",
    ".######o###o#o#o#o#oo##o#######o#o#o#o#####o###o#o#o#o#o#ooo#####..",
    ".#####o###o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooo#ooo####..",
    ".############o#o#o#oo##########o#o#o#o###########o#o#o#o#ooo#####..",
    ".#####o###o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooo#o#o#####.",
    ".######o###o#o#o#o#oo##o#######o#o#o#o#####o###o###o#o#o#ooo######.",
    ".#####o###o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooo#ooo#####.",
    ".############o#o#o#o###########o#o#o#o#############o#o#o#o#o######.",
    ".#####o###o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooo#o#o#####.",
    ".######o###o#o#o#o#o###o###o###o#o#o#o#####o###o###o#o#o#o#o######.",
    ".###o#o###o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooo#ooo#####.",
    ".############o#o#o#o###########o#o#o#o#############o#o#o#o#o######.",
    ".###o#o###o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooo#o#o#####.",
    ".######o###o#o#o#o#o###o###o###o#o#o#o#####o###o###o#o#o#o#o######.",
    ".###o#o###o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooo#ooo#o###.",
    ".############o#o#o#o###########o#o#o#o#############o#o#o#o#o######.",
    ".###o#o#o#o#o#o#ooooo###o###o#o#o#ooooo###o###o#o#o#ooooo#o#o#o###.",
    ".######o###o#o#o#o#o###o###o###o#o#o#o#####o###o###o#o#o#o#o######.",
    ".###o#o#o#o#o#ooooooo###o###o#ooo#ooooo###o###o#o#ooooooo#ooo#o###.",
    ".############o#o#o#o###########o#o#o#o#############o#o#o#o#o######.",
    ".###o#o#o#o#o#ooooooo###o###o#o#o#ooooo###o###o#o#o#ooooo#o#o#o###.",
    ".##########o#o#o#o#o###o###o###o#o#o#o#####o###o###o#o#o#o#o######.",
    ".###o#o#o#o#o#ooooooo###o#o#o#ooo#ooooo###o###o#o#ooooooo#ooo#o###.",
    "#############o#o#o#o###########o#o#o#o#############o#o#o#o#o######.",
    "####o#o#o#o#o#oooooo####o#o#o#o#o#ooooo###o###o#o#o#ooooo#o#o#o####",
    "#######o###o#o#o#o#o###o###o###o#o#o#o#####o###o#o#o#o#o#o#o#######",
    "####o#o#o#ooo#oooooo####o#o#o#ooo#ooooo###o###o#o#ooooooo#ooo#o####",
    "###########o#o#o#o#o###########o#o#o#o###########o#o#o#o#o#o#######",
    "####o#o#o#o#o#ooooo#####o#o#o#o#o#ooooo###o###o#o#o#ooooo#o#o#o####",
    "#######o###o#o#o#o#o###o###o###o#o#o#o#####o###o#o#o#o#o#o#o#######",
    "####o#o#o#ooo#ooo#oo####o#o#o#ooo#ooooo###o#o#o#o#ooo#ooo#ooooo####",
    "###########o#o#o#o#o###########o#o#o#o###########o#o#o#o#o#o#o#####",
    "########o#ooo#o#ooo#####o#o#o#o#o#ooooo#######o#ooo#o#ooo#o#o#o####",
    ".##########o#ooo#o#o###o###o###o#o#o#o#o#######o#ooo#ooo###########",
    "..########o#o#ooo#o#####o#o#o#ooo#ooo#ooo#o#####o#o#ooo#o##########",
    "...#..#########################o#o#o#o#o#o#o######################.",
    ".......#######o###########o#o#o#o#o#ooo#o#o#########o############..",
    "........###################o#o#o#ooo###o###o###############...##...",
    ".........##########..#######o#o#ooo#o#o##################..........",
    "...........#######....#..######################..#######...........",
    "..........................######o#o###########.....................",
    "...........................#############...##......................",
    "............................##########.............................",
    "..............................#######.............................."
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,slide=pulse(t,4,27,37,63);
    paint(rail);
    for(const side of [-1,1]){
      paint(side<0?left:right,0,0,(x,y,c)=>{
        const fold=max(0,(y-21)/93),lag=pulse(t-fold*6,4,27,37,63);
        const pull=R(11*slide+fold*(11*lag+3*sin(t*PI/12)*lag));
        dot(x+side*R(pull*max(0,side<0?x-3:117-x)/57),y,c);
      });
    }
    return canvas;
  };
})();
return curtains_mono;
},
function(){
const chandelier_mono = (() => {
  // シャンデリア　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const brass = { x: -2, y: -2, rows: [
    "............................................................#####............................................................",
    "..........................................................#########..........................................................",
    "........................................................#############........................................................",
    ".......................................................####ooooooo####.......................................................",
    "......................................................####oo#o#o#oo####......................................................",
    ".....................................................####oooo#ooo#oo####.....................................................",
    ".....................................................###oo#o#o#o#o#o####.....................................................",
    "....................................................###oooo###.##oo#oo###....................................................",
    "....................................................###o#o##.....##o#o###....................................................",
    "...................................................###ooo##.......#oo#####...................................................",
    "...................................................###oo#o#...#...#o#o####...................................................",
    "...................................................###o#oo##########ooo###...................................................",
    "...................................................###oo#############o####...................................................",
    "...................................................###ooo#####o####oo#o###...................................................",
    "...................................................###oo#####o#o#####o####...................................................",
    "...................................................#####o###o#o#o###oo####...................................................",
    "....................................................###o###o#o#o#o###o###....................................................",
    "....................................................###o##o#o#o#o#o######....................................................",
    ".....................................................######o#o#o#o######.....................................................",
    ".....................................................#####o#o#o#o#o#####.....................................................",
    "......................................................#####ooo#o#o#####......................................................",
    ".......................................................###o#o#o#o#o###.......................................................",
    ".....................................................######ooo#o#o######.....................................................",
    "....................................................#####################....................................................",
    "...................................................#######################...................................................",
    "..................................................###ooooooooooooooooooo###..................................................",
    "..................................................#########################..................................................",
    "...................................................#######################...................................................",
    "....................................................#####################....................................................",
    ".....................................................###oooooooooooo####.....................................................",
    "......................................................##oo#ooo#ooo#o###......................................................",
    "......................................................##ooooooooooo####......................................................",
    ".....................................................####ooooooooo#o####.....................................................",
    "......................................................###oooooooo#oo###......................................................",
    "......................................................###o#ooo#o#o#o###......................................................",
    "......................................................###oo#ooo#ooo####......................................................",
    ".......................................................####o#o#o#oo###.......................................................",
    ".......................................................####oo#oooo####.......................................................",
    "...###################.................................###############.................................###################...",
    "..#####################................................###o#######o###................................#####################..",
    ".#######################.............................###################.............................#######################.",
    "####ooooooooooooooooo####...........................#####################...........................####ooooooooooooooooo####",
    "#########################..........................#######################..........................#########################",
    "########################..........................###ooooooooooooooooooo###.........................########################.",
    ".#######################..........................#########################..........................#######################.",
    ".#####o#o#o#o#o#o#o####............................#######################...........................#####o#o#o#o#o#o#o####..",
    "..#####o#o#o#o#o#o#####..........................###########################..........................#####o#o#o#o#o#o#####..",
    "...#####o#o#o#o#o#####.........................####ooo##ooooooooooooo##ooo####.........................#####o#o#o#o#o#####...",
    "....#####o#o#o#o#####.........................###o#o###o#ooooooooooo#o###o#o###.........................#####o#o#o#o#####....",
    ".....#####o#o#o#####.........................##oo#########ooooooooo#########oo##.........................#####o#o#o#####.....",
    ".....###############.......................####o#########o#ooo#ooo#o#########o####.......................###############.....",
    ".....###############......................###oo#########ooooooooooo#o#########oo###......................###############.....",
    ".....####o##########.....................##o###########ooooooooooo#o#o###########o##.....................####o##########.....",
    ".....#####ooooooo####...................###o#####..###ooo#ooooooo#ooooo###..#####o###...................####o#ooo#oo####.....",
    "......#####ooooo#####...................########...####o#o#o#o#o#o#ooo####...########...................#####ooooo#####......",
    "......####o#ooo#o####.................###o#####.....####ooo#ooo#oooooo###.....#####o###.................####o#ooo#o####......",
    "......#####ooooo#####................########.......#####o#o#o#o#ooo#####.......########................#####ooooo#####......",
    "......####ooooooo####......###########oo######.......#####ooo###oooo####.......######oo###########......####ooooo#o####......",
    "......#####o#ooo#o####....#####################.......#################.......#####################....####o#ooo#o#####......",
    ".......#####ooooo#####...#######################.......###############.......#######################...#####ooooo#####.......",
    ".......####o#ooooo####..####ooooooooooooooooo####.....########oo#######.....####ooooooooooooooooo####..####ooooo#o####.......",
    ".......####oo#ooo######.####o#o#o#o#o#o#o#o#o####....#######ooooo#######....####o#o#o#o#o#o#o#o#o####.#####oooooo#####.......",
    "........#####o#ooo#####.########################...##########ooooo########..########################..#####ooo#o#####........",
    "........####o#ooooo#####.#######################..##########o#oooooo#######..#######################.#####ooooo#o####........",
    "........#####o#ooo###########o#o#o#o#o#o#o#o###.#######oo####o#ooooooo###########o#o#o#o#o#o#o#o###########ooo#o#####........",
    ".........#####ooo#############o#o#o#o#o#o#o###########ooo###o#ooo#ooooo###########o#o#o#o#o#o#o#############o#oo####.........",
    ".........######o#########o#o###o#o#o#o#o#o###########oooo####o#o#o#ooooo###########o#o#o#o#o#o###o#o#########o######.........",
    "..........####o#o######ooo######o#o#o#o#o##########oooooo#####o#o#o#oooooo##########o#o#o#o#o######ooo######o#o####..........",
    "..........#####o#####o###########o#o#o#o#########ooooooo#o#######o#o#ooooooo#########o#o#o#o###########o#####o#####..........",
    "...........####oo#############################ooooooo#ooo#oo######ooo#ooooooooo#############################o#####...........",
    "...........###############o################ooooooooo#o#o#o#########o#o#o#ooooooooo################o###############...........",
    "............###########ooooooo#############oooooo#o#o#o#o#####o#####o#o#o#o#oooooo#############ooooooo###########............",
    ".............########o#ooooooo###o#ooooo####oooo#o#o#o#######ooo#######o#o#o#oooo####ooooo#o###ooooooo#o########.............",
    "..............######o#ooo#ooooo###ooooooo###o#ooo#ooo######oooooo#######o#ooo#ooo###o#ooo#o###ooooooo#ooo######..............",
    "...............######o#o#o#o#oo####ooooo#####o#o#o#########o#o#o#oo########o#o#o#####ooooo####oo#o#o#o#o######...............",
    "................######o#o#o#o#o###o#ooooo###o#o#o###########################o#o#o###ooooo#o###o#o#o#o#o######................",
    ".................########o#o#o#####o#ooo#o###o#################################o###o#ooo#o#####o#o#o########.................",
    "..................########ooo#oo###oo#ooo#############ooooooooooooooooo############oooooo#####ooo#o########..................",
    "....................###########o###o#ooooo#########################################ooooo#o###o###########....................",
    ".....................###############o#ooooo###############################.#######ooooo#o###############.....................",
    ".......................##############o#o#ooo#####..#######################..#####ooo#o#o##############.......................",
    "..........................############o###ooo###########o#o#o#o#o#o#o####.######ooo###oo###########..........................",
    "..............................#######o#####ooo###########o#o#o#o#o#o###########ooo#####o#######..............................",
    ".................................##########oooo######o####o#o#o#o#o####o######oooo##########.................................",
    "..................................#########ooooo###########o#o#o#o###########ooooo#########..................................",
    "..................................#########ooooooo##########o#o#o##########oooooo##########..................................",
    "...................................########o#oooooooo###################oooooooo#o########...................................",
    "....................................########o#o#oooooooo#############oooooooo#o#o########....................................",
    ".....................................######o#o#o#ooooooooo########oooooooooo#o#o#o######.....................................",
    "......................................######o#ooo#ooooooo#####ooooooooooo#ooo#ooo######......................................",
    ".......................................########o#o#o#o#oo####ooooooooo#o#o#o#o########.......................................",
    "........................................########o#o#o#o#o###o#ooo#o#o#o#o#o#o########........................................",
    ".........................................##########o#o#o###o#o#o#o#o#o#o#o##########.........................................",
    "...........................................#########o#ooo###o#ooo#ooo#ooo#########...........................................",
    ".............................................################o#o#o#o############.............................................",
    "...............................................###############o#o#############...............................................",
    ".................................................###########################.................................................",
    "....................................................#####################....................................................",
    "........................................................###o#####o###........................................................",
    "........................................................####o#o#o####........................................................",
    ".........................................................###########.........................................................",
    "..........................................................#########..........................................................",
    "...........................................................#######...........................................................",
    "..............................................................#.............................................................."
  ] };

  const bulb = { x: -10, y: -25, rows: [
    "..........#..........",
    ".........###.........",
    "........#####........",
    ".......######........",
    ".......###o###.......",
    "......###o#o###......",
    "......##ooo#o##......",
    ".....##o#o#o####.....",
    "....###oo#ooo####....",
    "...####o#o#o#o####...",
    "..###oo#ooo#ooo###...",
    "..###o#ooo#o#o#o###..",
    ".###o#ooooooo#ooo###.",
    ".##o#ooooo#o#o#o#o##.",
    "####ooooooo#ooo#oo###",
    "###o#ooooo#o#o#o#o###",
    "##ooooooooooo#ooo#o##",
    "###o#ooooo#o#o#o#o###",
    "##o#ooo##oo#o#o#ooo##",
    "###o#oo###o####o#o###",
    "###oo#o#oo##o#ooo####",
    ".####ooo#ooo###o#o###",
    ".###ooo##oo##oo#oo##.",
    "..###o#o#o#o#o#o####.",
    "...###ooo#ooo#oo###..",
    "....##############...",
    ".....############....",
    "......##########....."
  ] };

  const lit = { x: -10, y: -25, rows: [
    "..........#..........",
    ".........###.........",
    "........#####........",
    ".......###o##........",
    ".......##oo###.......",
    "......###ooo###......",
    "......##ooooo##......",
    ".....##oooooo###.....",
    "....###ooooooo###....",
    "...###ooooooooo###...",
    "..###ooooooooooo##...",
    "..##oooooooooooo###..",
    ".###ooooooooooooo###.",
    ".##ooooooooooooooo##.",
    "###ooooooooooooooo###",
    "##oooooooooooooooo###",
    "##ooooooooooooooooo##",
    "##oooooooooooooo#oo##",
    "##ooooooooooooo#ooo##",
    "###oooooooooooooooo##",
    "###ooooooooooooooo###",
    ".###oooooooooo#ooo###",
    ".###oooooooooooooo##.",
    "..###oooooooooooo###.",
    "...###oooooooooo###..",
    "....##############...",
    ".....############....",
    "......##########....."
  ] };

  const prism = { x: -8, y: -4, rows: [
    "........#........",
    "......#####......",
    ".....#######.....",
    ".....###o###.....",
    "....###ooo###....",
    ".....#######.....",
    ".....#######.....",
    ".....###o###.....",
    ".....##o#o##.....",
    "....###ooo###....",
    "....###o#oo##....",
    "...###ooooo###...",
    "...##ooo#ooo##...",
    "..###oooo#oo###..",
    "..###ooo#o#o###..",
    ".###ooooooo#o###.",
    "############o####",
    "##o#ooooo#ooo####",
    "###o#ooo#o#o#o###",
    ".###ooooooo#o###.",
    "..###o#o#o#o###..",
    "...###o#ooo###...",
    "....###ooo###....",
    "....####oo###....",
    ".....#######.....",
    "......#####......",
    ".......###.......",
    "........#........"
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
    const t=frame%72;
    paint(brass);
    for(const [x,y,delay] of [[10,39,0],[110,39,4],[34,58,8],[86,58,11],[60,75,15]]){
      const brightness=pulse(t,delay,delay+8,41+delay,54+delay);
      paint(brightness>.56?lit:bulb,x,y);
      if(brightness>.28) stroke(x-5,y+1,x+5,y+1,1,'o');
      if(brightness>.75) glint(x,y-10,5);
    }
    for(const [x,y,d] of [[17,68,0],[103,68,1],[38,85,2],[82,85,3],[60,97,4]]){
      const sway=4.2*sin(t*PI/18-d*.47);
      paint(prism,0,0,(u,v,c)=>dot(x+u+R(v*sway/19),y+v,c));
      if(t>=16+4*d&&t<=20+4*d) glint(x+R(sway*.5),y+10,4);
    }
    return canvas;
  };
})();
return chandelier_mono;
},
function(){
const locker_mono = (() => {
  // ロッカー　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shell = { x: 17, y: -2, rows: [
    "................##################################################################...",
    ".............######################################################################..",
    "..........##########################################################################.",
    ".......##############################################################################",
    ".....################################################################################",
    "...##########o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "..########o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    ".######o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#####oooo########################################################o#oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo###########################################################o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###o#####",
    "####o#o#o#o#o#####o###########################################################o#o####",
    "###o#o#o#o#o#####ooo#######################################################o###oo####",
    "####ooo#o#o#o#####o###########################################################o#o####",
    "###o#ooo#o#o#####ooo#######################################################o###o#####",
    "####o#ooo#o#o#####o#####o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o####",
    "###o#o#o#ooo#####ooo###########################################################oo####",
    "######o#o#o#o#####o###########################################################o#o####",
    ".######o#o#o#####o#o#########################################################o#o#####",
    "..######o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...########o#o###o#ooo#########################################################oo####",
    "....##########o###o#o###########################################################o####",
    ".......##########o#o#o#########################################################o#####",
    ".........############################################################################",
    "............########################################################################.",
    "..............#####################################################################..",
    "................##################################################################..."
  ] };

  const door = { x: 35, y: 8, rows: [
    "...#######################################################.",
    "..#########################################################",
    "..##ooooooooooooooooooooooooooooooooooooooooooooooooooo#o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    ".####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "######oooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "##oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "##oo##oooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "###o##oooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooooooooooooo##########oo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o##",
    "..###ooooooooooooooooooooooooooooooooo###o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o##",
    "..###oooooooooooooooooooooooooooooooo##o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o##",
    "..###ooooooooooooooooooooooooooooooo###o#o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o##",
    "..###ooooooooooooooooooooooooooooo#ooo###o#o#o#o#o###o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o##",
    "..###ooooooooooooooooooooooooooo#ooo#ooo##########oo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#ooo#o#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o##",
    "..###ooooooooooooooooooooooo#ooo#ooo#ooo#########ooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###o##",
    "..###ooooooooooooooooooooo#ooo#ooo#ooo#o#########o#o#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o##",
    "..###ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#########ooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###o##",
    "..###ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "##oo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "##oo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "##oo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    ".####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "..##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##",
    "..###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    "..##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "..##o###o###o###o###o###o###o###o###o###o###o###o###o###o##",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "..#########################################################",
    "...#######################################################."
  ] };

  const pull = { x: 74, y: 47, rows: [
    "...#####...",
    ".#########.",
    ".##oooo###.",
    "##oooooo###",
    "##ooooooo##",
    "##oooo#o###",
    "##ooooo####",
    "##oooo#o###",
    "##ooo#oo###",
    "##oooo#o###",
    "##ooooo####",
    "##oooo#o###",
    "##ooo#oo###",
    "##oooo#o###",
    "##ooooo####",
    "##oooo#o###",
    ".##oo#oo##.",
    ".#########.",
    "...#####..."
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
    const t=frame%64,open=pulse(t,10,25,33,51),grip=pulse(t,4,9,47,54);
    paint(shell);
    const dx=R(12*open);
    stretch(door,39,60,1-dx/55,1+open/20);
    for(const y of [19,26,33,85,92,99]){
      const v=y+(y<40?-1:1)*R(2*open);
      const x=51-R(dx/4),end=x+29-R(dx/2);
      stroke(x,v,end,v,1);
      stroke(x,v+2,end,v+2,0,'o');
    }
    paint(pull,-R(dx*.75),R(4*grip));
    return canvas;
  };
})();
return locker_mono;
},
function(){
const safe_mono = (() => {
  // 金庫　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const vault = { x: -1, y: 3, rows: [
    "..........#######################################################################################################..........",
    ".......#############################################################################################################.......",
    "......###############################################################################################################......",
    ".....#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########.....",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########....",
    "...####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###########...",
    "..####oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######.",
    ".###o#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########.",
    "####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oooo#o#o#o#o#o#o###################################################################################o#o#o#o#o#o#o#o#####",
    "####o#o#o###o###o###########################################################################################o###o###o######",
    "####oooo#o#o#o#o###########################################################################################o#o#o#o#o#o#####",
    "####ooo#o#o#o#o#############################################################################################o#o#o#o#o######",
    "####oooo#o#o#o#o#############################################################################################o#o#o#o#o#####",
    "####o#o#o###o###############################################################################################o###o##########",
    "####oooo#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o##########",
    "####oooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###############o##########",
    "####oooo#o#o#o#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o#o#o#########",
    "####ooo#o#o#o#o#######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#######o#o##########",
    "####oooo#o#############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#######o#o#o#########",
    "####o#o#o#################o#o###o###o###o###o###o###ooo#o###o###o###o###o###o###o###o###o#####o#o###############o##########",
    "####oooo#####ooo#o#o#o#####o###o#o#o#o#o#o#o#o#####ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o#########",
    "####ooo#o###ooooo#o#o#o#######o#o#o#o#o#o#o#####ooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o#######o#o##########",
    "####oooo###o#ooo#o#o#o###o###o#o#o#o#o#o#####ooooooooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o#o#o#########",
    "####o#o#o###################o###o###o######ooooooooooooooooooooo####o###o###o###o###o###o#######################o##########",
    "####oooo#################o#o#o#o#o#o#o###oooooo#####ooo#####oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o###ooo#ooo#ooo###o#o#o#o#o#o###oooo#########o#########ooooo##o#o#o#o#o#o#o#o#o###o###o###o###o#######o#o##########",
    "####oooo###o#ooo#o#o#o###o#o#o#o#o#o##oooo#######################oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###ooooo#o#o#o#####o###o####oooo#########################oooo##o###o###o###############################o##########",
    "####oooo###o#ooo#o#o#o###o#o#o#o#o##oooo###########################ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o###ooooo#o#o#o###o#o#o#o##ooo################################o###o#o#o#o#o###o###o###o###o###o#######o#o##########",
    "####oooo#################o#o#o#o##ooo#################################oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###################o####oooo#################################o#o###o###################################o##########",
    "####oooo###oooooooooooo##o#o#o###ooo###################################ooo###o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o###o#o#o#o#o#####o#o###ooo#####################################o#####o###o###o###o###o###o###o#######o#o##########",
    "####oooo#o###############o#o#o##oo#######################################oo##o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###############o###o##ooo########################################o#####################################o##########",
    "####oooo#o#o#o#######o#o#o#o###oo##########################################o###o#o#o#o#o###o#o#o#o#o#########o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o#o#ooo#########################################o###o###o###########o###o###o#######o#o##########",
    "####oooo#o#o#o#######o#o#o#o##ooo#########################################oo###o#o#o#####o#####o#o#o#o#######o#o#o#########",
    "####o#o#o###o###########o#####oo############################################o#########o#o#o#o###################o##########",
    "####oooo#o#o#o#######o#o#o#o#ooo###########################################oo##o#o###o#o#o#o#o###o#o#########o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o##ooo############################################o#######o#o#o#o#o#o###o###o#######o#o##########",
    "####oooo#o#o#o#######o#o#o#o#ooo###########################################o###o###o#ooo#ooo#ooo###o#o#######o#o#o#########",
    "####o#o#o###o###########o####ooo############################################o#######o#o#o#o#o#o#################o##########",
    "####oooo#o#o#o#######o#o#o#o#ooo###########################################oo##o###o#o#o#o#o#o#o###o#########o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o##oo#############################################o#####o#o#o#o#o#o#o#o#####o#######o#o##########",
    "####oooo#o#o#o#######o#o#o###ooo###########################################o#######o#ooo#ooo#ooo###o#o#######o#o#o#########",
    "####o#o#o###o###########o####ooo############################################o#######o#o#o#o#o#o#################o##########",
    "####oooo#o#o#o#######o#o#o###ooo###########################################oo######o#o#o#o#o#o#o###o#########o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o##ooo############################################o#######o#o#o#o#o#o###o###o#######o#o##########",
    "####oooo#o#o#o#######o#o#o###ooo###########################################o#####o###ooo#ooo#o###o#o#o#######o#o#o#########",
    "####o#o#o###o###########o#####oo############################################o#########o#o#o#o###################o##########",
    "####oooo#o#o#o#######o#o#o####ooo##########################################o#####o#o#####o#####o#o#o#########o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o###ooo#########################################o#######o###########o###o###o#######o#o##########",
    "####oooo#o#o#o#######o#o#o#o###oo#########################################oo###o#o#o#o#o###o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###o###########o######ooo########################################o#####################################o##########",
    "####oooo#o#o#o#######o#o#o#o####oo#######################################o#####o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o#o#o#o#######o#o#o#####ooo#####################################o#########o###o###o###o###o###o#######o#o##########",
    "####oooo#o#############o#o#o#####ooo###################################o#o#####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###############o###o#####ooo#################################o#o#######################################o##########",
    "####oooo#####ooo#o#o#o###o#o#o####ooo##################################o#####o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o###ooooo#o#o#o###o#o######ooo################################o#######o###o###o###o###o###o###o#######o#o##########",
    "####oooo###o#ooo#o#o#o###o#o#o######oooo###########################o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###################o########oooo#########################o#o###########################################o##########",
    "####oooo#################o#o#o#o######oooo#######################o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o###ooo#ooo#ooo###o#o#o#o#######o#o#####################o#o#######o###o###o###o###o###o###o###o#######o#o##########",
    "####oooo###o#ooo#o#o#o###o#o#o#o##########oo#oo##############ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###ooooo#o#o#o#####o###o###########o#o#o#o#o#o#o#o#o#o#################################################o##########",
    "####oooo###o#ooo#o#o#o###o#o#o#o#o#############ooo#ooo#ooo#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#########",
    "####ooo#o###ooooo#o#o#o###o#o#o###o#######################################o###o###o###o###o###o###o###o#######o#o##########",
    "####oooo#################o#o#o#o#o#o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "####o#o#o###################o###################################################################################o##########",
    "####oooo###oooooooooooo########o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#######o#########o#o#o#########",
    "####ooo#o###o#o#o#o#o#########o###o###o###o#######################o###o###o###o###o###o###o#######o###o#######o#o##########",
    "####oooo#o################o#o##o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o#o##o#o#######o#o#o#########",
    "####o#o#o#######################################################################################################o##########",
    "####oooo#o#o#o#######o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#########o#o#o#########",
    "####ooo#o#o#o#o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o#o##########",
    "####oooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "########o###o###################################################################################################o##########",
    "#####o#o#o#o#o#######o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o#o#########",
    "######o#o#o#o#o#######o###############################################################################o#######o#o##########",
    "#####o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########",
    "########o###o###############################################################################################o###o##########",
    "#####o#o#o#o#o#o#############################################################################################o#o#o#########",
    "######o#o#o#o#o#############################################################################################o#o#o##########",
    "#####o#o#o#o#o#o###########################################################################################o#o#o#o#########",
    "########o###o###o###########################################################################################o###o##########",
    "#####o#o#o#o#o#o#o#o###################################################################################o#o#o#o#o###########",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "########o###o###o##########################################################################################################",
    "#######o#o#o#o#o#o#########################################################################################################",
    ".###########o#o#o#########################################################################################################.",
    ".######o#o#o#o#o#o#################################################################################################o######.",
    ".#########################################################################################################################.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    ".....#################################################################################################################.....",
    "......###############################################################################################################......",
    ".......#############################################################################################################.......",
    "..........#####o#o#o#o#o#o#o#o#o###########################################################o#o#o#o#o#o#o#o#o#####..........",
    "............########################...................................................########################............",
    "............###o#o#o#o#o#o#o#o#o####...................................................####o#o#o#o#o#o#o#o#o###............",
    "............########################...................................................########################............",
    ".............######################.....................................................######################.............",
    "..............####################.......................................................####################..............",
    "...............##################.........................................................##################..............."
  ] };

  const dial = { x: 37, y: 39, rows: [
    "...............#...............",
    "..........###########..........",
    "........#######o#######........",
    "......######ooo#o#o######......",
    ".....####ooooooooo#ooo####.....",
    "....####ooooooo#ooo#o#o####....",
    "...###oooooooooooooooooo####...",
    "...###ooooooo#ooo#ooo#o#o###...",
    "..###ooooooooooooooooo#ooo###..",
    "..##ooooooo#ooo#ooo#ooo#o#o##..",
    ".###oooooooooooooooooooo#oo###.",
    ".###ooooo#ooo#ooo#ooo#o#o#o###.",
    ".##ooooooooooooooooooooooo#o##.",
    ".##oooo#ooo#ooo#ooo#ooo#o#o###.",
    ".##ooooooooooooooooooooo#ooo##.",
    "##o#o#ooo#ooo#ooo#ooo#o#o#o#o##",
    ".##ooooooooooooooooooo#ooo#o##.",
    ".###ooo#ooo#ooo#ooo#ooo#o#o###.",
    ".##o#ooooooooooooooooooo#ooo##.",
    ".###o#ooo#ooo#ooo#ooo#o#o#o###.",
    ".###oo#ooooooooooo#ooo#ooo####.",
    "..##o#o#o#o#ooo#o#o#o#o#o####..",
    "..###ooo#ooo#ooo#ooo#ooo#####..",
    "...#####o#o#o#o#o#o#o#o#####...",
    "...######o#ooo#ooo#ooo##o###...",
    "....######o#o#o#o#o#o######....",
    ".....########ooo#oo#######.....",
    "......###################......",
    "........#######o#######........",
    "..........###########..........",
    "...............#..............."
  ] };

  const lever = { x: 81, y: 47, rows: [
    ".....#################.....",
    "...#####################...",
    "..#######################..",
    ".###ooooooooooooooooooo###.",
    ".##ooooooooooooooooooooo##.",
    "####ooooooooooooooooooo####",
    "###o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o###",
    "####o######################",
    ".####o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#####.",
    "..#######################..",
    "...#####################...",
    ".....#################....."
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

  const { sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72;
    paint(vault);
    const spin=2.8*pulse(t,3,16,19,32)-1.6*pulse(t,21,34,48,66);
    for(let i=0;i<12;i++){
      const a=i*PI/6+spin,u=cos(a),v=sin(a);
      stroke(52+15*u,54+15*v,52+19*u,54+19*v,i===0?2:1,'o');
    }
    paint(dial);
    stroke(52,54,52+9*cos(spin),54+9*sin(spin),2);
    disk(52,54,3);
    rotate(lever,87,54,.7*pulse(t,37,42,46,56));
    return canvas;
  };
})();
return safe_mono;
},
function(){
const spaceheater_mono = (() => {
  // 電気ストーブ　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stove = { x: -1, y: 12, rows: [
    "...........#####################################################################################################...........",
    "........###########################################################################################################........",
    "......###############################################################################################################......",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.....",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########....",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######...",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..",
    ".####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "####ooooo#o#o#o#######################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####ooooooooo##########################################################################ooooooooooooooo#ooooooooooooo#o#####",
    "####ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#oo##ooo#ooo#ooo#o#o####",
    "####oooooooo###o#####################################################################o##oooooooooooooo#ooooooooooooo#o#####",
    "####ooooo#o###############################################################################o#o#o#o#o#o###o#o#o#o#o#o#o######",
    "####ooooooo##o###########################################################################ooooo#ooo#########ooo#ooooo#o#####",
    "####ooooooo###########################################################################o##oo#oo########o######o##ooo#o#o####",
    "####ooooooo##o###########################################################################oooooo###############oooooo#o#####",
    "####ooooo#o###############################################################################o#o########o######o###o#o#o######",
    "####ooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooo#####oooooo#####o##oooo#o#####",
    "####ooooooo###########################################################################o##oo######oooooo#######o##oo#o#o####",
    "####ooooooo##o###########################################################################ooo####oooooo####o######ooo#o#####",
    "####ooooo#o###############################################################################o####ooooooo###ooo######o########",
    "####ooooooo##o############################################################################o####oooooo###oooo###o##o##o#####",
    "####ooooooo########oo##########################################################oo#####o##oo####ooooo###ooooo##o###o#o#o####",
    "####ooooooo##o#####o###########################################################o#########oo###ooooooo#ooooooo##o##oo#o#####",
    "####ooooo#o#########o###########################################################o###########o##ooooooooooooo####o###o######",
    "####ooooooo##o#####o###########################################################o#########oo####ooooooooooooo###o##oo#o#####",
    "####ooooooo#########o###########################################################o#####o##oo####ooooooooooooo##o###o#o#o####",
    "####ooooooo##o#####o###########################################################o#########oo#####ooooooooooo####o##oo#o#####",
    "####ooooo#o#########o###########################################################o#########o######ooooooooo########o#o######",
    "####ooooooo##o#####o###########################################################o#########ooo######ooooooo####o###ooo#o#####",
    "####ooooooo#########o###########################################################o#####o##oo###o######o######o#o##oo#o#o####",
    "####ooooooo##o#####o###########################################################o#########oooo##o###########o#o##oooo#o#####",
    "####ooooo#o###############################################################################o#o###o###o###o###o###o#o#o######",
    "####ooooooo##o###########################################################################oooooo####o#o#o#o####oooooo#o#####",
    "####ooooooo###########################################################################o##oo#ooo#######o######oo#ooo#o#o####",
    "####ooooooo##o###########################################################################ooooooooo#########ooooooooo#o#####",
    "####ooooo#o###############################################################################o#o#o#o#o#o###o#o#o#o#o#o#o######",
    "####ooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooooooooooooooooooooooo#o#####",
    "####ooooooo###########################################################################o##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "####ooooooo##o###########################################################################ooooooooooooooooooooooooooo#o#####",
    "####ooooo#o###############################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####ooooooo##o###########################################################################ooooooooooooooooooooooooooo#o#####",
    "####ooooooo###########################################################################o##oo#ooo#oo##########ooo#ooo#o#o####",
    "####ooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooooooo###########oooooooo#o#####",
    "####ooooo#o###############################################################################o#o#o###############o#o#o#o######",
    "####ooooooo##o###########################################################################ooooooo###o###o#####ooooooo#o#####",
    "####ooooooo###########################################################################o##oo#ooo##############oo#ooo#o#o####",
    "####ooooooo##o###########################################################################oooooooo###########oooooooo#o#####",
    "####ooooo#o########oo##########################################################oo#########o#o#o#o###########o#o#o#o#o######",
    "####ooooooo##o#####o###########################################################o#########ooooooooooooooooooooooooooo#o#####",
    "####ooooooo#########o###########################################################o#####o##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "####ooooooo##o#####o###########################################################o#########ooooooooooooooooooooooooooo#o#####",
    "####ooooo#o#########o###########################################################o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####ooooooo##o#####o###########################################################o#########ooooooooooooooooooooooooooo#o#####",
    "####ooooooo#########o###########################################################o#####o##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "####ooooooo##o#####o###########################################################o#########ooooooooooooooooooooooooooo#o#####",
    "####ooooo#o#########o###########################################################o#########o#o#o#o###########o#o#o#o#o######",
    "####ooooooo##o#####o###########################################################o#########oooooooo###########oooooooo#o#####",
    "####ooooooo###########################################################################o##oo#ooo##############oo#ooo#o#o####",
    "####ooooooo##o###########################################################################ooooooo#####o###o###ooooooo#o#####",
    "####ooooo#o###############################################################################o#o#o###############o#o#o#o######",
    "####ooooooo##o###########################################################################oooooooo###########oooooooo#o#####",
    "####ooo#ooo###########################################################################o##oo#ooo#oo##########ooo#ooo#o#o####",
    "####ooooooo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooooooooooooooooooooooooooo#o#####",
    "####o#o#o#o###############################################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####ooooooo##o###########################################################################ooooooooooooooooooooooooooo#o#####",
    "####ooo#ooo###########################################################################o##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "####ooooooo##o#######################################################################o###ooooooooooooooooooooooooooo#o#####",
    "####o#o#o#o#########################################################################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooo#o#####",
    "####ooo#ooo#o###########################################################################ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "#####oooooooooo######################################################################ooooooooooooooooooooooooooooooo#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#o#o#o###########################################################################################o#o#o#o#####..",
    "...#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######...",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....#################################################################################################################.....",
    "......###############################################################################################################......",
    "........###########################################################################################################........",
    "...........####o#o#o#o#o#o#o#o#o#o#######################################################o#o#o#o#o#o#o#o#o#o####...........",
    "...........###o###o###o###o###o######.................................................####o###o###o###o###o#####...........",
    "...........####o#o#o#o#o#o#o#o#o#o###.................................................###o#o#o#o#o#o#o#o#o#o####...........",
    "...........#####o###o###o###o###o####.................................................######o###o###o###o###o###...........",
    "...........####o#o#o#o#o#o#o#o#o#o###.................................................###o#o#o#o#o#o#o#o#o#o####...........",
    "............########################...................................................########################............",
    "............########################...................................................########################............",
    ".............######################.....................................................######################.............",
    "...............##################.........................................................##################..............."
  ] };

  const grille = { x: 15, y: 29, rows: [
    "#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#",
    "#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#o##.....#oo#.....#oo#.....#oo#.....#o##",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    ".#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#.....#oo#",
    ".#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#.....#o##.....#oo#",
    "#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#"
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cycle=(frame+21)%72;
    paint(stove);
    for(let i=0;i<2;i++){
      const delay=i*9,y=43+i*26;
      const heat=R(4*pulse(cycle,3+delay,19+delay,34+delay,58+delay));
      for(let j=-7;j<=7;j++){
        const n=abs(j)<2?10-3*heat:abs(j)<5?15-3*heat:heat>1?14:16;
        for(let x=21;x<=76;x++) dot(x,y+j,shade(x,y+j,n));
      }
      if(heat) stroke(98,61+14*i,104,61+14*i,1,heat>=2?'o':'#');
      if(heat===4) stroke(24+cycle%19*2,y,33+cycle%19*2,y,2,'o');
    }
    paint(grille);
    return canvas;
  };
})();
return spaceheater_mono;
},
function(){
const humidifier_mono = (() => {
  // 加湿器　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tank = { x: 9, y: 30, rows: [
    "...................................................#....................................................",
    "............................................###############.............................................",
    ".........................................#####################..........................................",
    "........................................###########o###########.........................................",
    ".......................................#####o#o#o#o#o#o#o#o#####........................................",
    "......................................###oooo#############oooo###.......................................",
    ".....................................###o#o#################o#o###......................................",
    ".....................................####oooo#############oooo####......................................",
    "....................................###o####o#o#o#o#o#o#o#o####o###.....................................",
    "....................................###oo##########o##########oo###.....................................",
    "...................................####ooooo###############ooooo######..................................",
    ".................................#######ooooooooooo#ooooooooooo##########...............................",
    "..............................###########ooooooooooooooooooooo#############.............................",
    "............................#########o###########################o###########...........................",
    "..........................######o#####o#o#####################o#o###o##########.........................",
    "........................#####o#########o#o#o#o#o#o#o#o#o#o#o#o#o#######o#########.......................",
    "......................####oo######ooo#####o#o#o#o#o#o#o#o#o#o#####o################.....................",
    ".....................###oo######ooooooo############o############oo#ooo#####o########....................",
    "...................###oo######o#o#o#o#o#o#####################o#o#o#o#o###############..................",
    "..................###o#####oooooooooooooooooooooooo#oooooooooooooooo#ooo#o#####o#######.................",
    ".................###o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#############................",
    "...............###oo###ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###########...............",
    "..............###o####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............",
    ".............###o####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###########.............",
    "............###o####o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###########............",
    "...........###o####o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#########...........",
    "..........###o####o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    ".........########o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#########.........",
    ".........#######o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o########.........",
    "........#######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o########........",
    ".......#######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    ".......######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#######.......",
    "......######o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    "......#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o########......",
    ".....#####o#o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "....#######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#######.....",
    "....######o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "...######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#ooooo#o#o#o######....",
    "...#####o#o#o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######....",
    "..#######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#ooo#o#o#o#######...",
    "..######o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######...",
    "..#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o######..",
    ".#######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######..",
    ".######o#o#o#ooooooo#ooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooo#o#o#ooo#o#o#o######..",
    ".#####o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o######.",
    ".######o#o#o#ooooooo#ooooooooooooooooooooooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#######.",
    ".#####o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#o###o###o###o###o###o###o###o###o#ooo#ooo#o######.",
    "#####o#o#o#ooooooooo#ooooooooooooooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######.",
    "######o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######.",
    "#######o#o#o#ooooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#######.",
    "######o#o#o##oooooo###o###o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooo###o#o#######",
    "#######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o########",
    "########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#########",
    "####o####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o########",
    "####o#####o###oooooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###o#####",
    "#####oo####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo#####",
    "####o#oo####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####",
    "####ooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo######",
    "####o#o#oo####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#####o#o#o#####",
    "#####oooooo##oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#oo#####",
    "######ooo#ooo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo###oo#o#o#o#####",
    "#####o#ooooooo###ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####oooo#ooo#####.",
    "######o#ooo#ooo#####ooo#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#o#o#oooo####ooo#o#o#o#o####.",
    "#####oooooooooooooo###oooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oooo#####oooooooooo#o#####.",
    "######o#o#ooo#ooo#ooo#####oooo##o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#o#ooooo######oo#ooo#ooo#o#o######.",
    ".####o#oooooooooooooooooo####ooooo#####ooooooooooooooooooooooooooo###ooooo######oooooooooo#ooo#ooo#####.",
    ".#####o#ooo#ooo#ooo#ooo#ooo#oo####oooooo######################ooooooo#######ooo#ooo#ooo#o#o#o#o#o#####..",
    ".####oooooooooooooooooooooooooooooo####oooooooooooooooooooooooo#######oooooooooooooooooooo#o#ooo#o####..",
    ".#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####..",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#####..",
    ".#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####...",
    ".####ooo#ooooooooooooooooooooooooooooooooo###################ooooooooooooooooooooooooooo#o#o#ooo#####...",
    ".#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####################ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######...",
    ".######ooo#oooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o##oooooooooooooooooooooooooo#o#ooo#o#####...",
    ".#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######...",
    "..####oo#ooo#oooooooooooooooooooooooooooo####o###o###o###o####oooooooooooooooooooooooo#ooooo#ooo####....",
    "..######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####################ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####....",
    "...####ooo#ooo#ooooooooooooooooooooooooooo###################ooooooooooooooooooooo#o#o#ooo#ooo#####.....",
    "...#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o######.....",
    "....#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooo#ooo######......",
    ".....#######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o######.......",
    ".....#######oo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#######.......",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........",
    "........#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o########..........",
    ".........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "...........############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########.............",
    ".............#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............",
    "...............################o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo################.................",
    ".................#######################o#o#o#o#o#o#o#o#o#o#o#o######################...................",
    "....................##############################################################......................",
    "........................######################################################..........................",
    "............................##############################################..............................",
    "...................................################################.....................................",
    "...................................................#...................................................."
  ] };

  const mist = { x: -11, y: -9, rows: [
    "........######.........",
    ".......########........",
    "......##oooooo##.......",
    ".....##ooooooooo#......",
    "....##oooooooooo####...",
    "...###oooooooooo#####..",
    "..###ooooooooooooooo##.",
    ".##oooooooooooooooooo##",
    "##ooooooooooooooooooo##",
    "##ooooooooooooooooooo##",
    "##oooooo#oooooooooooo##",
    "##ooo#o#o#o#ooooooooo##",
    ".#oooo#ooo#ooo#ooooo##.",
    ".###o#o#o#o#o#o#o#o##..",
    "..####oooooo#ooo####...",
    "....###ooooooo#####....",
    "......###oooo##........",
    "........######.........",
    "..........###.........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cycle=(frame+23)%60, power=pulse(cycle,2,6,37,41);
    paint(tank);
    if(power>0) stroke(54,104,66,104,1,power>.6?'o':'#');
    for(let i=0;i<6;i++){
      const age=cycle-4-i*6;
      if(age<0||age>=19) continue;
      const x=60+R(sin(i*1.7+age/6)*age*.55),y=36-R(age*1.87);
      const s=.35+pulse(age,0,7,11,18)*.72;
      stretch(mist,0,0,s,s,x,y);
      if(age>11&&age<16) disk(x+10,y-2,1,'o');
    }
    return canvas;
  };
})();
return humidifier_mono;
}
]);
