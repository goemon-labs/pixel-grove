window.pixelBatch("1831-mono",[
function(){
const firewood_mono = (() => {
  // 薪　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const base = { x: 34, y: 31, rows: [
    "........................####.............................................................",
    "......................##########.........................................................",
    "....................################.....................................................",
    ".................#######################.................................................",
    "...............##############################............................................",
    "............#############o#o#####################........................................",
    "...........###########o#ooooooo######################....................................",
    "..........###########o#o#ooooooooo#o#####################................................",
    ".........########ooooooooooooooooooooooo#####################............................",
    "........#######o#o#o#o#o#o#o#ooooooooooooo#o######################.......................",
    ".......######oo#ooo#ooo#ooo#ooo#ooooooooooooooo#######################...................",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo####################.................",
    "......#####oooooooooooo#o#ooooooooooooooooooooooooooooooo################................",
    ".....######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooooo#o#o##############...............",
    ".....#####o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooooooo#ooo#ooo#o###oo#####..............",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo#####.............",
    "....#####oooooooooooo#o#ooooooooooooooooo#o#o#oooooooooooooooo####ooooo#####.............",
    "...######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####oo#ooo#o####.............",
    "...#####ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo####oooooooooo####............",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo######...........",
    "..#####oooo#ooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooo####...........",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###ooo#ooo#ooo#ooo####...........",
    "######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####ooooooooooooooooo####..........",
    "###########o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#o#o#####ooo#ooo##oo#oooo#oo####.........",
    "###############ooooooooooooooooooooooooooooooooooooo###oooooooooo#o#ooo#oooo####.........",
    "###################o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#####ooo#ooo#ooo######oo#oo####........",
    "####o#ooo############oo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooooooooooooooooooooooo###........",
    "#######o#o#############o#o#o#o#o#o#o#####o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#o####.......",
    "####o#o#ooooo#o#o#########ooooooo#################ooooooooooooooooooooooooooooo###.......",
    "#############o###############o###################o#ooo#ooo#o###ooo#ooo#ooo#ooo#####......",
    "####o#o#o#o#o#ooo#o#ooooooo#########o#o#########ooooooooooooo#oooooooooooooooooo####.....",
    "#################ooo#o####oo##################oo###o#ooo#ooo#o#o#ooo#ooo#ooooooo#####....",
    "####o#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###oooo###oooooooooo#ooooooooooo#ooooo####....",
    "###############################o###############ooo#o###ooo#ooo#o###ooo#o###ooooooo####...",
    "####o#o#########o#o#o#o#o#o#o#o#ooo#o#o#o#o###oooooooo##ooooooooooo#o#o#ooooooooooo###...",
    "#################################ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "####o#o#o#o#################o#o#o#o#o#o#o#o###ooooooooo#o#oooooo##oooooooooooooooooo####.",
    "#############################################o#ooo#ooo#####ooo#####ooo#ooo#ooo#ooo#o####.",
    "####o#ooo#o#o#o#######o#o#######o#o#o#o#o#o##oooooooooooo#ooooo######ooooooooooooooo####.",
    ".######o#o###################################ooo#ooo#ooo###o#ooo#######o#ooo#ooo##oo####.",
    "..####o#ooooo#o#o#o#o#o#o#o#o################ooooooo##ooo#o#o#ooo#######ooooo#o#oooo####.",
    "...##########o###############################o#o#o#oo##ooo######oo#######o######oo#o####.",
    "....######o#o#ooo#o#ooooooo#o#o#o###########oooooooooo#oooooo#o#o#o#####o#o#o#o#oooo#####",
    "......###########ooo#o####oo#################ooo#o#o#o###ooo###o#######o###o###o#o#o#####",
    ".......#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o##oooo#ooo#o##oooooo#o#o###o#o#o#o#ooo#######.",
    "........#######################o###############o#o#o#o#o###ooo#ooo#######o#o#o#o#######..",
    "..........######o#o#o#o#o#o#o#o#ooo#o#o#o#o###ooooo#ooo#o###ooo#ooo###o#ooo#ooo###o###...",
    "............#####################ooo#ooo#ooo##oo#o#o#o#o#o###o#o#o#####o#o#o#o###o####...",
    ".............###########o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#oo###oo#####ooo#oo###oo####....",
    "..............#################################ooo#o#o#o#o#o#o#######o#o#####o#o####.....",
    "..................##############o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o#########o#ooo####......",
    ".....................############################o#o#o#o#o#o#o#o#o###o#o#o#o######.......",
    "..........................##############o#o#o###ooooo#ooo#ooo#ooo#####ooo#oo#####........",
    "..............................#####################ooo#o#o#o#o#o#o###o#o#o######.........",
    "..................................##################ooooooo#ooo#oo###oooo#####...........",
    "......................................################oo#ooo#ooo#oo##oo######............",
    "...........................................###############oooooooooo########.............",
    "..............................................############################...............",
    "...................................................#####################.................",
    ".......................................................###############...................",
    "...........................................................#########.....................",
    "...............................................................####......................"
  ] };

  const near = { x: -2, y: 47, rows: [
    "........................####.............................................................",
    "......................##########.........................................................",
    "....................################.....................................................",
    ".................#######################.................................................",
    "...............##############################............................................",
    "............#############o#o#####################........................................",
    "...........###########ooooooooo######################....................................",
    "..........###########ooo#ooooooooooo#####################................................",
    ".........########ooooooooooooooooooooooo#####################............................",
    "........#######o#o#o#o#o#o#o#ooooooooooooo#o######################.......................",
    ".......######ooooooooooooooooooooooooooooooooooo######################...................",
    ".......######ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooo####################.................",
    "......#####oooooooooooo#o#ooooooooooooooooooooooooooooooo################................",
    ".....######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooooo#o#o##############...............",
    ".....#####ooooooooooooooooo#ooo#o#o#ooooooooooooooooooooooooooooo###oo#####..............",
    "....######oo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo###o#oo#####.............",
    "....#####oooooooooooo#o#ooooooooooooooooo#o#o#oooooooooooooooo####ooooo#####.............",
    "...######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####oo#ooo#o####.............",
    "...#####ooooooo#o#ooooooooooooooooooooooooooooooooo#o#oooooo###oooooooooo####............",
    "..#######ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#ooo#ooo######...........",
    "..#####oooo#ooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooo####...........",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###ooo#ooo#ooo#ooo####...........",
    "######oooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo####..........",
    "##########oo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo##oo#oooo#oo####.........",
    "###############ooooooooooooooooooooooooooooooooooooo###oooooooooo#o#ooo#oooo####.........",
    "###################o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#####ooo#ooo#ooo######oo#oo####........",
    "####o#ooo############ooooooooooooooooooooooooooooo###ooooooooooooooooooooooooo###........",
    "#######o#o#############o#ooo#ooo#ooo#####ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o####.......",
    "####o#o#ooooo#o#o#########ooooooo#################ooooooooooooooooooooooooooooo###.......",
    "#############o###############o###################o#ooo#ooo#o###ooo#ooo#ooo#ooo#####......",
    "####o#o#o#o#o#ooo#o#ooooooo#########o#o#########ooooooooooooo#oooooooooooooooooo####.....",
    "#################ooo#o####oo##################oo###o#ooo#ooo#o#o#ooo#ooo#ooooooo#####....",
    "####o#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###oooo###oooooooooo#ooooooooooo#ooooo####....",
    "###############################o###############ooo#o###ooo#ooo#o###ooo#o###ooooooo####...",
    "####o#o#########o#o#o#o#o#o#o#o#ooo#o#o#o#o###oooooooo##ooooooooooo#o#o#ooooooooooo###...",
    "#################################ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "####o#o#o#o#################o#o#o#o#o#o#o#o###ooooooooo#o#oooooo##oooooooooooooooooo####.",
    "#############################################o#ooo#ooo#####ooo#####ooo#ooo#ooo#ooo#o####.",
    "####o#ooo#o#o#o#######o#o#######o#o#o#o#o#o##oooooooooooo#ooooo######ooooooooooooooo####.",
    ".######o#o###################################ooo#ooo#ooo###o#ooo#######o#ooo#ooo##oo####.",
    "..####o#ooooo#o#o#o#o#o#o#o#o################ooooooo##ooo#o#o#ooo#######ooooo#o#oooo####.",
    "...##########o###############################o#o#o#oo##ooo######oo#######o######oo#o####.",
    "....######o#o#ooo#o#ooooooo#o#o#o###########oooooooooo#oooooo#o#o#o#####o#o#o#o#oooo#####",
    "......###########ooo#o####oo#################ooo#o#o#o###ooo###o#######o###o###o#o#o#####",
    ".......#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o##oooo#ooo#o##oooooo#o#o###o#o#o#o#ooo#######.",
    "........#######################o###############o#o#o#o#o###ooo#ooo#######o#o#o#o#######..",
    "..........######o#o#o#o#o#o#o#o#ooo#o#o#o#o###ooooo#ooo#o###ooo#ooo###o#ooo#ooo###o###...",
    "............#####################ooo#ooo#ooo##oo#o#o#o#o#o###o#o#o#####o#o#o#o###o####...",
    ".............###########o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#oo###oo#####ooo#oo###oo####....",
    "..............#################################ooo#o#o#o#o#o#o#######o#o#####o#o####.....",
    "..................##############o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o#########o#ooo####......",
    ".....................############################o#o#o#o#o#o#o#o#o###o#o#o#o######.......",
    "..........................##############o#o#o###ooooo#ooo#ooo#ooo#####ooo#oo#####........",
    "..............................#####################ooo#o#o#o#o#o#o###o#o#o######.........",
    "..................................##################ooooooo#ooo#oo###oooo#####...........",
    "......................................################oo#ooo#ooo#oo##oo######............",
    "...........................................###############oooooooooo########.............",
    "..............................................############################...............",
    "...................................................#####################.................",
    ".......................................................###############...................",
    "...........................................................#########.....................",
    "...............................................................####......................"
  ] };

  const upper = { x: 12, y: 8, rows: [
    "........................####.............................................................",
    "......................##########.........................................................",
    "....................################.....................................................",
    ".................#######################.................................................",
    "...............##############################............................................",
    "............#############ooo#####################........................................",
    "...........############o#ooooo#######################....................................",
    "..........##########oooooooooooooooo#####################................................",
    ".........########o#o#o#o#ooooooooooooo#o#####################............................",
    "........#######ooooooooooooooooooooooooooooo######################.......................",
    ".......######o#o#o#o#o#o#o#o#o#o#ooooooooooooooo######################...................",
    ".......#####oooooooooooooooooooooooooooooooooooooooo####################.................",
    "......#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooooooooooooo#o#################................",
    ".....######oooooooooooooo#o#o#ooooooooooooooooooooooooooooooo#############...............",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####oo#####..............",
    "....######ooooooooooooooo#ooooooooooo#o#oooooooooooooooooooooooo###oooo#####.............",
    "....#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o####oo#oo#####.............",
    "...######oooooooooo#ooooooooooooooooooooooooooo#o#ooooooooooo###oooooooo####.............",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#oo####............",
    "..######ooooo#ooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo#####...........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####ooo#ooo#ooo#o####...........",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooo####...........",
    "#######o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#ooooo#o#####ooo#o#o#ooo#ooo#####..........",
    "##########ooooooooooooooooooooooooooooooooooooooooooo####oooooooo#ooooooo#oo####.........",
    "###############o#o#o#o#o#o#o#o#ooooooo#o#ooooo#o#o#o###o#ooo#ooo#####oo#oooo####.........",
    "####o##############oooooooooooooooooooooooooooooooo###ooooooooooooo#o#o#ooooo####........",
    "#######o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooooooo###........",
    "####o#ooooo#o#o########ooooooooooooo#####ooooooo####oooooooooooooooooooooooooo####.......",
    "#########o#o###############o#o#o##################oo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.......",
    "####o#o#o#o#ooo#o#o#########oo###################oooooooooooo#ooooooooooooooooo####......",
    "###############oo####o#ooo######################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    "####o###o#o#o#o#ooooooo#o#oo######o#o#o#o#o###ooo##oooooooooooo#ooooooooooooooooo####....",
    "#############################o################oo#o###ooo#ooo#oo##ooo#ooo#o###ooo#####....",
    "####o#######o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###oooooo###oooooooooo#ooooooo#oooooooo####...",
    "################################oo#############ooo#ooo##oo#ooo#ooo###o###o#ooooooo####...",
    "####o#o#o#########o#o#######o#o#ooooooooooo###ooooooooo#ooooooooooooooooooooooooooo####..",
    "##############################################oo#ooo#o####oo#ooo##oo#ooo#ooo#ooo#ooo####.",
    "####o#o#o#o#o#################o#o#o#o#o#o#o##oooooooooo#o#ooooo####ooooooooooooooooo####.",
    "#######o#####################################o#ooo#ooo#o#o#ooo#######o#ooo#ooo#o#o#o####.",
    ".#####ooooo#o#o#o#o#o#o#o#o#######o#o#o#o####oo#ooooooooo#o#oooo#######oooooooo#o#oo####.",
    "..#######o#o#################################ooo#ooo##oo######oo#########ooo#####ooo####.",
    "...#####o#o#ooo#o#o#o#o#o#o#o#o##############oooo#ooo#ooooo#o#o#oo#######oo#o#o#o#oo####.",
    "....###########oo####o#ooo##################oo#o#o#ooo#ooo#o#o###o######oo###o#o#o#o#####",
    "......######o#o#ooooooo#o#ooo#o#o#o#o#o#o####oooooo#oo##ooooo#o#o#o###o#o#o#o#o#oooo#####",
    ".......######################o###############ooo#o#o#o###ooo#oo##############o#o#o######.",
    "........######o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###ooo#ooo#oo##ooooooooo###o#o#ooo#ooo#o####..",
    "..........######################oo#############o#o#o#o#o###o#o#o#o#####o#o#o#o########...",
    "............########o#o#o#o#o#o#oooooooooooo##ooooo#ooo#ooo##oo#ooo###o#ooo#oo##oo####...",
    ".............##################################o#o#o#o#o#o#o###o#o#####o#o#o###o#####....",
    "..............##############o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#########ooo#####oo####.....",
    "..................##############################oo#o#o#o#o#o#o#o###########o#o#####......",
    ".....................###############o#o#o#o#o###ooo#ooo#ooo#ooo#oo###oo#ooo#o#####.......",
    "..........................#######################ooo#o#o#o#o#o#o#o###o#o#o#o#####........",
    "..............................################o###ooooooo#ooo#ooo#####ooooo#####.........",
    "..................................##################oo#ooo#o#o#o#o###o#oo#####...........",
    "......................................################ooooooooooooo#ooo######............",
    "...........................................###############oo#ooo#ooo########.............",
    "..............................................############################...............",
    "...................................................#####################.................",
    ".......................................................###############...................",
    "...........................................................#########.....................",
    "...............................................................####......................"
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
    const t=frame%68, fall=pulse(t,4,24,42,63);
    const rock=pulse(t,23,27,28,34)-.4*pulse(t,34,37,38,41);
    paint(base);
    paint(near);
    rotate(upper,74,45,-.16+.22*fall-.06*rock,R(6*fall),R(4*fall-2*rock));
    return canvas;
  };
})();
return firewood_mono;
},
function(){
const elbowpipe_mono = (() => {
  // 曲がり管　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tube = { x: 2, y: 2, rows: [
    "....................................................................................#################..###..............",
    ".................................................................................############################...........",
    "................................................................................##############################..........",
    ".................................................................######################################ooo#####.........",
    "......................................................###############################################ooo#ooo####........",
    "..................................................##################################################ooooooooo####.......",
    "...............................................####################################################ooo#ooooooo###.......",
    "............................................######################o#o#o#o#o#o########oo#o#o#o#o###ooooooooooooo###......",
    ".........................................##############o###o###o###o###o###o#########o#o###o######oo#ooo##oo#oo####.....",
    ".......................................###########o#o#o#o#o#o#o#oooooooooooooo###o###oooooooooo##oooooo#####oooo###.....",
    ".....................................############o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o##oo#ooo#######o#oo###....",
    "...................................#########o#o#o#oooooooooooooooooooooooooooo###o###ooooooooo##ooooo#o#######ooo###....",
    "..................................#########o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###ooo#ooo#o###ooo#o#o######oo####....",
    "................................########o#o#ooooooooooooooooooooo#ooo#ooo#ooo####o###oooooooo##oooooo#o########ooo###...",
    "...............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o###ooooo#o#########ooo###...",
    ".............................#######o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###o###oo#ooo#o##oooo#o#o#########oo###...",
    "............................#######o##oo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooooooooo###o###o#o#o#o##oo#ooo#o###########oo###..",
    "...........................#######o#ooooooooo#ooo#ooo#oooooooooooooooooooooooo###o###ooooooo##oooo##o############oo###..",
    ".........................########o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo###o###ooooooo###ooo#o#o###########o####..",
    "........................######o#o#ooooooooo#ooo#oooooooooooooooooooooooooooooo###o###ooooooo##ooooo#o############oo###..",
    ".......................########o#ooo#ooo#o#o#ooooooooooooooooooooooooooooooooo###o###oooooo##ooooo#o#############ooo###.",
    "......................######o#ooooooooooo#oooooooooooooooooooooooooooooooooooo###o###oooooo##oooooo#o############ooo###.",
    ".....................########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo###o###oooooo##o#oo##o###############o###.",
    "....................######o#ooooooo#ooo#oooooooooooooooooooooooooooooooooooooo###o###oooooo##oooo#o#o#############oo###.",
    "...................########o#ooo#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###oooooo##ooo#o#o##############oo###.",
    "..................######o#ooooooo#oooooooooooooooooooooooooooooooooooooooooooo###o###oooooo##oooo#o###############oo###.",
    "..................#######o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#ooo#o###############o###.",
    ".................#####o#ooooooo#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o####o###ooooo##ooooo#o###############ooo###",
    "................#######o#ooo#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###ooo#o#o##############oo####",
    "...............#####o#ooooooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo########oooo###ooooo#o###############ooo###",
    "...............######o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#o#o#o###############o####",
    "..............######ooooooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#o###ooo#o#o###############o#o###",
    ".............######o#ooo#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#o#o#o###############o####",
    ".............#####o#ooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########oooo###o#ooo#o###############ooo###",
    "............#####o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#o#o#o###############o####",
    "...........#####o#ooooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#o###ooo#o#o###############o#o###",
    "...........####o##oo#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#o#o#o###############o####",
    "..........######ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooo#######oooo###o#ooo#o###############ooo###",
    "..........#######o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#o#o#o###############o###.",
    ".........#####o#ooooooo#ooooooooooooo#o#o#o#o#o#o#o#o#oooooooooooooooooooooooo#######oo#o#o##oo#o#o###############o####.",
    ".........######o#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#o#o###o#o#o#o###############o###.",
    "........######ooooooo#ooooooooooooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooo#######oooo#o###ooo#o#o#############oo###.",
    "........#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o###o#o###o##############oo###.",
    "........####o#ooooo#ooooooooooooo#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o####o###oooooo##oo#ooo#o############oo####.",
    ".......####o##oo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###ooo#oo####o###o##############oo###.",
    ".......#####ooooo#ooooooooooooooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o####o###ooooooo##o#o#o#o#############o###..",
    ".......######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######################o###o#o#o#o#####o#o#o###########oo###..",
    "......####o#ooooooo#ooooooooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####o###ooooooo##o#o###o############oo###..",
    "......#####o#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o###########################o###o#o#o#o###o###o#o###########o####..",
    "......####o#ooooo#ooooooooooooooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oo#o#o#o###o#o#o#o#########oo###...",
    ".....####o###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o###############################o###o###o#######o###o##########oo###...",
    ".....#####ooooo#ooooooooooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#oooooooooooooo#######oo#o#o#o###o#o#o#o#########o####...",
    ".....######o#ooo#ooooooooo#o#o#o#o#o#o#o#ooo#ooo#o###########o#o#o#o#o#o#o#o#o#######o#############o#o#o#######oo###....",
    ".....#####ooooooo#ooooooooooo#ooo#ooo#ooooooooo#o#o#o#o#o#oooooooooooooooooooo#######oo#o#o#o###o#o#o#o#o#o###ooo###....",
    "....#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#####################o###########o###o#o#o#o#o#o####....",
    "....####o#ooooo#ooooooooooooo#o#o#o#o#ooooooo#o#o#o#o#o#ooooo########################oo#o#o#o#o###o#o#o#o#o#o#o####.....",
    "....######oo#o#o#ooooooo#o#o#o#o#o#o#o#o#ooo#o#o#######o#o###########################o#############o###o###o#oo####.....",
    "....####o#ooooooooooooooooooo#ooo#ooo#ooooooo#o#o#o#o#oooo###########################oo#o#o#o#o###o#o#o#o#o#ooo###......",
    "....#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#######o#o#####.................#######o#o#o#o#o#o#####o###o##oo###.......",
    "....####o#ooooo#ooooooooooo#o#o#o#o#o#ooooo#o#o#o#o#oooo####..................####o#ooooooooooooo###o#o#o#ooo####.......",
    "....######oo#o#o#ooooooo#o#o#o#o#o#o#ooo#ooo#o#######o#o###...................#######o#o#o#o#o#o#o#####ooooo####........",
    "....####o#ooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#o#ooo###.....................#########################o######.........",
    "....#####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###o#######o####......................##############################..........",
    "....####o#ooooo#ooooooooooo#o#o#o#o#o#ooooo#o#o#o#o#ooo###.......................############################...........",
    "....######oo#o#o#ooooooo#o#o#o#o#o#o#ooo#ooo#o#######o####..........................#################..###..............",
    "...#####ooooo#ooooooooooooooo#ooo#ooooooooo#o#o#o#oooo####..............................................................",
    "...######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#########o#o####..............................................................",
    "...#####ooooooo#ooooooooooo#o#o#o#o#ooooooo#o#o#o#oooo####..............................................................",
    "...####o#ooo#o#ooooooooo#o#o#o#o#o#o#ooo#o#o#######o#o####..............................................................",
    "...#####ooooo#ooooooooooooooo#ooo#ooooooooo#o#o#o#oooo####..............................................................",
    "...######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#########o#o####..............................................................",
    "...#####ooooooo#ooooooooooo#o#o#o#o#ooooooo#o#o#o#oooo####..............................................................",
    "...####o#ooo#o#ooooooooo#o#o#o#o#o#o#ooo#o#o#######o#o####..............................................................",
    "...#####ooooo#ooooooooooooooo#ooo#ooooooooo#o#o#o#oooo####..............................................................",
    "...######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#########o#o####..............................................................",
    "...#####ooooooo#ooooooooooo#o#o#o#o#ooooooo#o#o#o#oooo####..............................................................",
    "...####o#ooo#o#ooooooooo#o#o#o#o#o#o#ooo#o#o#######o#o####..............................................................",
    "...#####ooooo#ooooooooooooooo#ooo#ooooooooo#o#o#o#oooo####..............................................................",
    "...######o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#########o#o####..............................................................",
    "...#####ooooooo#ooooooooooo#o#o#o#o#ooooooo#o#o#o#oooo####..............................................................",
    "...####o#ooo#o#ooooooooo#o#o#o#o#o#o#ooo#o#o#######o#o####..............................................................",
    "...#####ooooo#ooooooooooooooo#ooo#ooooooooo#o#o#o#oooo####..............................................................",
    "...##########################################################...........................................................",
    "...###########################################################..........................................................",
    "..#############################################################.........................................................",
    ".###############################################################........................................................",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........................................................",
    ".#####ooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#o###o#######........................................................",
    "#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "############################################################o####.......................................................",
    "#################################################################.......................................................",
    "############################################################o####.......................................................",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......................................................",
    "####o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo####.......................................................",
    "#######o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#o###o###o####.......................................................",
    "#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo####.......................................................",
    "#######o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#o###o###o####.......................................................",
    "#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo####.......................................................",
    "#######o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#o###o###o####.......................................................",
    "#######o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo####.......................................................",
    "#######o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#####.......................................................",
    "####o#ooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#o###o###o####.......................................................",
    "#################################################################.......................................................",
    "#################################################################.......................................................",
    ".###############################################################........................................................",
    ".###oooo###############################################ooooo####........................................................",
    ".###############################################################........................................................",
    "..#############################################################.........................................................",
    "...###########################################################..........................................................",
    "....#########################################################...........................................................",
    ".......###################################################.............................................................."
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

  const { round:R, sin, cos, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64, u=min(1,t/38);
    const x=32+R(u<.33?0:u<.67?32*(1-cos((u-.33)*4.62)):32+120*(u-.67));
    const y=60+(u<.33?R(23-70*u):u<.67?-R(32*sin((u-.33)*4.62)):-32);
    paint(tube,0,0,(i,j,c)=>{
      const d=(i-x)**2+(j-y)**2;
      dot(i,j,t<37&&d<70&&i>10&&j>10?'o':c);
    });
    if(t<37)glint(x,y,t%12<5?10:8);
    const r=R(8*pulse(t,37,43,44,50));
    if(r)glint(98,17,r);
    return canvas;
  };
})();
return elbowpipe_mono;
},
function(){
const copperwire_mono = (() => {
  // 銅線　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const coil = { x: -6, y: -1, rows: [
    ".................................................###############.......................................",
    "............................................#########################..................................",
    ".........................................###############################...............................",
    "......................................###########o#o#o#o#o#o#o#o###########............................",
    "...................................#########o#o#ooooooooooooooooo#o#o#########.........................",
    ".................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......................",
    "...............................#######o#ooooooooooooooooooooooooooooooooo#o#######.....................",
    ".............................########o#o#o#o#o################oo#ooo#o#o#o#o########...................",
    "...........................#######o#oooooo#########################oooooooooo#o#######.................",
    "..........................#######o#o#o#########o#o#o#o#o#o#o#o#########o#o#o#o#o#######................",
    ".........................#####o#oooo######o#o#ooooooooooooooooo#o#o######oooooooo#o#####...............",
    "........................#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o#####..............",
    ".......................#####ooo#####o#ooooooooooooooooooooooooooooooooo#o#####ooooooo#####.............",
    ".....................######o#######o#o#o#o#o#################o#o#o#o#o#o#o#######o#o#o######...........",
    "....................######o#####o#oooooo#########################oooooooooo#o#####ooooo######..........",
    "...................############o#o#o#########o#o#o#o#o#o#o#o#########ooo#o#o#o#######o#o######.........",
    "..................####o#####o#oooo######o#o#ooooooooooooooooo#o#o######oooooooo#o####oooo#o####........",
    "..................###o#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#####o#o#o###........",
    ".................#########ooo#####o#ooooooooooooooooooooooooooooooooo#o#####ooooooo####oooo#####.......",
    "................#########o#######o#o#o#o#o################oo#ooo#o#o#o#o######oo#o#o#####o#o#####......",
    "...............#########o#####o#oooooo#########################oooooooooo#o#####ooooo#####ooo#####.....",
    "...............##############o#o#o#########o#o#o#o#o#o#o#o#########o#o#o#o#o#######o#o#####o#o####.....",
    "..............######o#####o#oooo######o#o#ooooooooooooooooo#o#o######oooooooo#o####oooo#o###o#o####....",
    "..............#####o#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o#####o#o#o###o#o###....",
    ".............###########ooo#####o#ooooooooooooooooooooooooooooooooo#o#####ooooooo####oooo####oo#####...",
    ".............##########o#######o#o#o#o#o#################o#o#o#o#o#o#o#######o#o#o#####o#o#####o####...",
    "............##########o#####o#oooooo#########################oooooooooo#o#####ooooo#####ooo#####o####..",
    "............###############o#o#o#########o#o#o#o#o#o#o#o#########ooo#o#o#o#######o#o#####o#o###o#o###..",
    "............######o#####o#oooo######o#o#ooooooooooooooooo#o#o######oooooooo#o####oooo#o###o#o###o####..",
    "...........######o#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#####o#o#o###o#o###o####.",
    "...........###########ooo#####o#ooooooooooooooooooooooooooooooooo#o#####ooooooo####oooo####oo#####o###.",
    "...........##########o#######o#o#o#o#o################oo#ooo#o#o#o#o######oo#o#o#####o#o#####o###o####.",
    "..........##########o#####o#oooooo#########################oooooooooo#o#####ooooo#####ooo#####o###o####",
    "..........###############o#o#o#########o#o#o#o#o#o#o#o#########o#o#o#o#o#######o#o#####o#o###o#o###o###",
    "..........######o#####o#oooo######o#o#ooooooooooooooooo#o#o######oooooooo#o####oooo#o###o#o###o###o####",
    ".........######o#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o#####o#o#o###o#o###o###o###",
    ".........###########ooo#####o#ooooooooooooooooooooooooooooooooo#o#####ooooooo####oooo####oo#####o######",
    ".........##########o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####o#o#####o###o###o###",
    "........##########o#####o#ooooooooo#o#o#o#o#o#o#o#o#ooooooooooooooo#o#####ooooo#####ooo#####o###o######",
    "........###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#######o#o#####o#o###o#o###o#####",
    "........######o#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o####oooo#o###o#o###o###o######",
    ".......######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o###o###o#####",
    ".......###########ooooooo#ooo#o#o#o#o#o###############o#o#o#o#o#ooooooooooo####oooo####oo#####o########",
    ".......##########o#o#o#ooooooo#o#o#########################o#o#o#o#o#ooo#o#o#####o#o#####o###o###o####.",
    "......##########ooooo#ooooooo#o###############################o#o#o#ooooooooo#####ooo#####o###o#######.",
    "......#########o#o#o#ooooooo############.............############o#o#o#o#o#o#o#####o#o###o#o###o######.",
    "......######o#ooooo#ooooo#########.........................#########o#o#ooooooo#o###o#o###o###o######..",
    ".....######o#o#o#ooooooo########.............................########o#o#ooo#o#o#o###o#o###o###o#####..",
    ".....#######ooooooooooo######...................................######o#o#o#ooooo####oo#####o########..",
    ".....######o#o#ooooo#####o####....................................#######o#o#o#o#o#####o###o###o####...",
    "....######ooooooooo#####o#o###......................................######o#o#ooooo#####o###o#######...",
    "....#####o#o#ooooo#######o#####......................................######o#o#o#o#o###o#o###o######...",
    "....####o#ooo#ooo#######ooo#####.......................................#####o#o#ooo#o###o###o######....",
    "...####o#o#o#ooo#####o###o#o######......................................#####o#o#o#o#o###o###o#####....",
    "...#####ooooooooo#####o###ooo######......................................###o#o#ooooo#####o########....",
    "...####o#o#ooooo#####o#o###o#o#######....................................####o#o#o#o#o###o###o####.....",
    "..####o#ooooooo###o##oo#o##oooo#o######...................................####o#o#ooo#o###o#######.....",
    "..###o#o#ooooo#####o###o#####o#o#o########.............................########o#o#o#o#o###o######.....",
    "..####ooooooo#####o###ooo####oooooo#########.........................###########o#ooooo###o######......",
    ".####o#o#ooooo#####o###o#o#####o#o#o#o############.............############o###o#o#o#o#o###o#####......",
    ".###o#ooooooo###o###o###ooo#####ooooooo#o###############################o#ooo###o#ooooo#o########......",
    ".####o#o#o#o#######o#o###o#o#####o#o#o#o#o#o#########################o#o#o#o#####o#o#o#o###o####.......",
    "####o#ooo#o#o###o##oo#o##oooo#o#####ooooooooo#o#o###############o#o#oooooo######o#o#ooo#o#######.......",
    "###o#o#o#o#o#####o###o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o######.......",
    "####o#ooo#o#####o###ooo####oooooo#######ooooooooooooooooooooooooooooo#######oo####o#ooo#o######........",
    "###o#o#o#o#o#####o###o#o#####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####o#o#o#o#o#####........",
    "####o#ooo#o###o###o###ooo#####ooooooo#o#########ooooooooooooo#########o#ooo#######o#ooo#o######........",
    "###o#o#o#o#o#####o#o###o#o#####o#o#o#o#o#o#########################o#o#o#o#######o#o###o#o####.........",
    "####o#ooo#o###o##oo#o##oooo#o#####ooooooooo#o#o###############o#o#oooooo####o#####o#####o#####.........",
    "###o#o#o#o#o###o###o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o###o#o####.........",
    "####o#ooooo###o###ooo####oooooo#######ooooooooooooooooooooooooooooo#######oo######oo####o####..........",
    "###o#o#o#o#o###o###o#o#####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#######o#o###o#o###..........",
    "####o#ooooo#o###o###ooo#####ooooooo#o#########ooooooooooooo#########o#ooo#######o#o#####o####..........",
    ".####o#o#o#o###o#o###o#o#####o#o#o#o#o#o#########################o#o#o#o#########o#####o####...........",
    ".###o#o#ooo#o##oo#o##oooo#o#####ooooooooo#o#o###############o#o#oooooo####o#####o#o###o#o###...........",
    ".####o#o#o#o#o###o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#####o####...........",
    "..####o#ooooo###ooo####oooooo#######ooooooooooooooooooooooooooooo#######oo######oo####o####............",
    "..###o#o#o#o#o###o#o#####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#######o#o###o#o###............",
    "..####o#o#ooo#o###ooo#####ooooooo#o#########ooooooooooooo#########o#ooo#######o#o###o#o####............",
    "...####o#o#o#o#o###o#o#####o#o#o#o#o#o#########################o#o#o#o#######o#o#####o####.............",
    "...#####o#ooooo#o##oooo#o#####ooooooooo#o#o###############o#o#oooooo####o###o#oo####o#####.............",
    "....###o#o#o#o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#####o#o###..............",
    "....####o#o#ooooo####oooooo#######ooooooooooooooooooooooooooooo#######oo####ooo###o#o####..............",
    ".....####o#o#o#o#o#####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####o#o###o#o####...............",
    ".....#####o#o#ooooo#####ooooooo#o#########ooooooooooooo#########o#ooo#####ooo###o#o#####...............",
    "......#####o#o#o#o#o#####o#o#o#o#o#o#########################o#o#o#o#####o#o#####o#####................",
    ".......#####o#o#ooooo#o#####ooooooooo#o#o###############o#o#oooooo####o#ooo#####o#####.................",
    "........###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######o#o###..................",
    "........####o#o#o#ooooooo#######ooooooooooooooooooooooooooooo#######oooo####o#o#o####..................",
    ".........######o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o###o#o######...................",
    "..........######o#o#o#ooooooo#o#########ooooooooooooo#########o#ooooooo#o#o#o######....................",
    "...........######o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o######.....................",
    ".............#####o#o#o#o#ooooooooo#o#o###############o#o#ooooooooo#o#o#o#o#####.......................",
    "..............#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........................",
    "...............#####o#ooooooo#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#####.........................",
    "................#######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######..........................",
    ".................#######ooooooooooo#o#ooooooooooooooooo#o#ooooooo#o#o#######...........................",
    "...................########ooooooooooooo#o#o#o#o#o#o#ooooooooooo#o########.............................",
    ".....................#######o#ooooooooooooooooooooooooooooooooo#o#######...............................",
    ".......................########o#ooooooooooooooooooooooooooo#o########.................................",
    ".........................#########o#o#ooooooooooooooooo#o#o#########...................................",
    "............................###########o#o#o#o#o#o#o#o###########......................................",
    "...............................###############################.........................................",
    "..................................#########################............................................",
    ".......................................###############................................................."
  ] };

  const lead = { x: 20, y: 47, rows: [
    ".......................................................................................#############.....",
    "....................................................................................##################...",
    ".................................................................................#################o####..",
    "...............................................................................########o#o#o#o##oo#oo###.",
    "............................................................................########ooooooooooo#ooooo###.",
    "...........................................................................########ooooo#o#o#o###o#o####.",
    ".........................................................................######oo#ooo#ooo#ooo##ooooooo###",
    "........................................................................#####o#ooo#o#o#o#o#o#o##oo#oo###.",
    "......................................................................######ooooooo#ooo#ooo#ooo#ooooo###.",
    ".....................................................................######ooo#o#o#o#o#o#o#o#o###o#o####.",
    "....................................................................######ooo#ooo#ooo#oo##########o####..",
    "...................................................................####o#ooo#o#o#o#o##################...",
    "..................................................................####o#ooo#ooo#oo##################.....",
    ".................................................................####o#ooo#o#o#o########.................",
    "................................................................####o#ooo#ooo#o######....................",
    "...............................................................####o#o#o#o#o#######......................",
    "..............................................................####o#ooo#ooo######........................",
    ".............................................................####o#ooo#o#o######.........................",
    "............................................................####o#ooo#ooo#####...........................",
    "...........................................................####o#ooo#o#o#####............................",
    "..........................................................####o#ooo#ooo#####.............................",
    ".........................................................####o#ooo#o#o#####..............................",
    "........................................................####o#ooo#ooo#####...............................",
    ".......................................................######ooo#o#o#####................................",
    ".......................................................###o#ooo#ooo#####.................................",
    "......................................................#####ooo#o#o#####..................................",
    ".....................................................#####ooo#ooo#####...................................",
    "....................................................#####ooo#o#o#####....................................",
    "...................................................#####ooo#ooo#####.....................................",
    "..................................................#####ooo#o#o#####......................................",
    ".................................................#####ooo#ooo#####.......................................",
    "................................................#####ooo#o#o#####........................................",
    "...............................................#####ooo#ooo#o###.........................................",
    "..............................................#####ooo#o#o#o####.........................................",
    ".............................................#####ooo#ooo#o####..........................................",
    "............................................#####ooo#o#o#o####...........................................",
    "..........................................######ooo#ooo#o####............................................",
    ".........................................######ooo#o#o#o####.............................................",
    "........................................######ooo#ooo#o####..............................................",
    "......................................#####o#ooo#o#o#o####...............................................",
    "....................................######o#ooo#ooo#o####................................................",
    "..................................#######o#ooo#o#o#o####.................................................",
    ".........###....................#######oooooo#ooo######..................................................",
    "....#############..........##########o#ooo#o#o#o######...................................................",
    "..##ooo#############################ooooooo#ooo######....................................................",
    ".##ooo#o#o#o#####################o#ooo#o#o#o#o#####......................................................",
    ".#o#o#ooo#o#o#o#o##########oo#ooooooo#ooo#ooo#####.......................................................",
    "#o#o#o#o#ooooooooooo#o#o#o#ooooooo#o#o#o#o#o#####........................................................",
    ".#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#oo######.........................................................",
    ".##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................................................",
    "..##o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo########............................................................",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............................................................",
    ".....#####o#ooo#ooo#ooo#ooo#ooo#o########................................................................",
    "......###########o#o#o#o#o#o##########...................................................................",
    "........############################.....................................................................",
    "...........######################........................................................................",
    ".................###########............................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 30, 1, 1);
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

  const { round:R, sin, cos, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72;
    const pull=pulse(t,4,21,26,43)-.32*pulse(t,42,48,51,57);
    paint(coil);
    paint(lead,0,0,(x,y,c)=>dot(x,y-R(max(0,x-61)*.21*pull),c));
    for(let j=0;j<5;j++){
      const h=(t+j*3)%72;
      if(h>27)continue;
      const a=3.34+h*.077;
      const x=50-2*j+R(38*cos(a)), y=36+6*j+R(30*sin(a));
      stroke(x-2,y,x+2,y,1,'o');
    }
    return canvas;
  };
})();
return copperwire_mono;
},
function(){
const propeller_mono = (() => {
  // プロペラ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const blade = { x: 43, y: -3, rows: [
    "....................######...............",
    ".................#############...........",
    "...............################..........",
    ".............####################........",
    "............#######o#o#o#o#o######.......",
    "...........#######o###o###o########......",
    "..........#####o#o#ooooo#o#o#o#o####.....",
    ".........#######ooooooooooo#####o####....",
    "........######oooooooooooooo###o#o####...",
    ".......######oooooo#####ooo#######o####..",
    ".......####ooooooo#o#o#o#o#o#o#o#o#o###..",
    "......######ooo#########################.",
    ".....######ooo#o###o###o###o###o###o####.",
    ".....#####oooo###########################",
    "....#####ooooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "....#######o########################o####",
    "...####o###o###o###o###o###o###o###o#####",
    "...######################################",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..#######################################",
    "..#########################o###o###o#o###",
    "..####ooooo##############################",
    "..###ooooooooooooo###################o###",
    ".#####o#ooooooooooooooooo################",
    ".####ooooooooooooooooooooooooooo#########",
    ".#####o#ooooooooooooo#o#o#o#o#ooooo######",
    ".####ooooooooooooooooooooooooooooo#o####.",
    ".###o#o#ooooooooooooo#o#o#o#o#o#o#######.",
    "#####ooooooooooooooooooooooooooo#o#o####.",
    "######o#ooooooooooo#o#o#o#o#o#o###o####..",
    "#####ooooooooooooooooooooooo#o#o#o#####..",
    "####o#ooooooooooo#o#o#o#o#o#o###o#####...",
    "#####ooooooooooooooooooooo#ooo#o#o####...",
    "######ooooooooo#o#o#o#o#o#####o######....",
    "###o#ooooooooooooooooooo##oo#o#o#####....",
    "####o#ooooooooo#o#o#o#o#####o###o####....",
    "###o#oooooooooooooooooo#oo#o#o#o####.....",
    "######ooooooo#o#o#o#o#####o###o####......",
    "###o#oooooooooooooooo##o#o#o#o#####......",
    "####o#o#ooo#o#o#o#o#o###o###o######......",
    "#####ooooooooooooooo###o#o#o#o####.......",
    "######o#ooo#o#o#o#o###o###o######........",
    "#####ooooooooooooo###o#o#o#o#####........",
    "####o###ooo#o#o#o###o###o###o###.........",
    "#####o#ooooooooo#o###o#o#o#o####.........",
    ".#####o#o#o#o#o#######o###o####..........",
    ".####o#ooooooo#o#o#o#o#o#o#####..........",
    ".#######o#o#o###o###o###o######..........",
    ".####o#o#ooo#o#o###o#o#o#o####...........",
    ".#####o###o###o###o###o#######...........",
    "..###o#o#ooo#o#o###o#o#o#o###............",
    "..######o#o#o###o###o###o####............",
    "..#####o#ooo#o#o#o#o#o#o#####............",
    "...#######o###o###o###o######............",
    "...####o#o#o#o#o#o#o#o#o####.............",
    "....####o###o###o###o###o###.............",
    "....#####o#o#o#o#o#o#o#o####.............",
    ".....#####o###o###o###o#####.............",
    "......#####o#o#o#o#o#o#o####.............",
    ".......#####o###o###o#######.............",
    "........###o#o#o#o#o#o#o####.............",
    ".........#########o###o#####.............",
    "..........###########o#o####.............",
    "...........#################.............",
    ".............##############..............",
    "..................########...............",
    "......................###................"
  ] };

  const hub = { x: 39, y: 39, rows: [
    ".....................#.....................",
    "...............#############...............",
    ".............#################.............",
    "...........#########o#o#########...........",
    ".........######ooooo#o#o#o#o######.........",
    "........######o#o#o#o###o###o######........",
    ".......####o###ooo#ooo#o#o#o###o####.......",
    "......####o#####o#o#o#o#o#o##########......",
    ".....####ooo###o###########o#####o####.....",
    "....####o#o#o##########################....",
    "....###ooo#oo####o#o###o#o#####o###o###....",
    "...###o#o#oo##############o#############...",
    "...###ooooo#########ooo##########o######...",
    "..####o#o#########ooo#o#o################..",
    "..###o#oo#######oooooooooo#########o#####..",
    ".###o#o#o#######ooooooo#o#o###########o###.",
    ".###oooo###o##oooooooooo#ooo###o#####o####.",
    ".###o#o#######ooooooo#ooo#o###########o###.",
    ".###oo#o#####ooooooooooooo#o#o#####o######.",
    ".###o#o###o##oooooooooo#o#o###########o###.",
    ".##o###o####oooooooooooo#ooo#oo########o##.",
    "############o#ooo#ooo#ooo#o###o############",
    ".##o###o####oooooooooooooo#o#o#####o###o##.",
    ".###o#o###o###o#ooo#ooo#o#o###########o###.",
    ".####o#o#####ooooooo#ooo#o#o#o#######o####.",
    ".###o#########o#o#o#o#o#####o#######o#o###.",
    ".####o#o###o###ooo#ooo#o#o#oo##o###o#o####.",
    ".###o#o#o#########o###o###o#########o#o###.",
    "..###o#o#########o#o#o#o#oo########o#o###..",
    "..######o###############o#########o#o####..",
    "...####o#o###########o###########o#o####...",
    "...#######o###############o#####o#o#o###...",
    "....#####o#######o#o###o#o#####o#o#o###....",
    "....##########################o#o#o####....",
    ".....######o###o###########o###o#o####.....",
    "......####################o#####o####......",
    ".......##########o###o###o#o###o####.......",
    "........##############o#o#o#o######........",
    ".........######o#o#o#o#o#o#o######.........",
    "...........#########o#o#########...........",
    ".............#################.............",
    "...............#############...............",
    ".....................#....................."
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
    const turn=(frame%48)*PI/24;
    for(let j=0;j<3;j++){
      const a=turn+j*2*PI/3;
      rotate(blade,60,60,a);
      if(cos(a+.55)>.88)glint(60+R(33*sin(a)),60-R(33*cos(a)),5);
    }
    paint(hub);
    return canvas;
  };
})();
return propeller_mono;
},
function(){
const tire_mono = (() => {
  // タイヤ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const rubber = { x: -1, y: 4, rows: [
    "...........................................#####################################.............................................",
    ".....................................###################################################.....................................",
    "..................................##########################################################.................................",
    "...............................###############################################################...............................",
    ".............................###############o###o###############################################.............................",
    "...........................############o#o#o#o#o#o#o#o##########+++++++++++++++++++++++++++++#####...........................",
    "..........................########o###o###o#o#o#o#o###o###o#######+++++++++++++++++++++++++++++#####.........................",
    "........................#########ooooooo#ooo#ooo#ooo#ooo#o#o#######++++++++++++++++++++++++++++++####........................",
    ".......................########oooo#o#o#o#o#o#o#o#o#o#o#o#o#o########+++++++++++++++++++++++++++++#####......................",
    "......................#######ooooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#o######++++++++++++++++++++++++++++++####.....................",
    "....................########ooo#o#o#o#o#######o#######o#o#o#o#o########++++++++++++++++++++++++++++++####....................",
    "...................######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####+++++++++++++++++++++++++++++####...................",
    "..................######ooo#o#o#o###o###o###o###o###o###o###o###o#########+++++++++++++++++++++++++++++####..................",
    ".................######ooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######+++++++++++++++++++++++++++++####.................",
    "................######ooo#o#o#o###o###o###o###o###o###o###o###o#############+++++++++++++++++++++++++++++####................",
    "...............######ooo#oo##o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#####+++++++++++++++++++++++++++++####...............",
    "..............######ooo#o###o###o###o###o###o###o###o###o###o#################+++++++++++++++++++++++++++++####..............",
    "..............#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######++++++++++++++++++++++++++++++####.............",
    ".............#####ooo#o###o###o###o###o###o#######o###o###o####################++++++++++++++++++++++++++++++####............",
    "............#####ooo#ooo#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o####++++++++++++++++++++++++++++++####...........",
    "...........#####ooo#o###o###o###o###o###################o########################+++++++++++++++++++++++++++++####...........",
    "...........####ooo#oo##o#o#o#o#o#o#########################o###o###o#######o#####++++++++++++++++++++++++++++++####..........",
    "..........####ooo#o###o###o###o###########o###o###o###############################++++++++++++++++++++++++++++++####.........",
    ".........######o#ooo#o#o#o#o#o#o#######o#####################o#o#o#o#o#o#o#o#o#####+++++++++++++++++++++++++++++####.........",
    ".........#####o#o#o#o###o###o######################################################++++++++++++++++++++++++++++++####........",
    "........#####ooooo#o#o#o#o#o#######o#######o#######################o###o###o###o####+++++++++++++++++++++++++++++####........",
    "........#####oo#o#o###o###o#######o#################################################++++++++++++++++++++++++++++++####.......",
    ".......####ooooo#o#o#o#o#o#####o#o###o###o###o####...########o#####o#o#o#o#o#o#o#o###+++++++++++++++++++++++++++++####.......",
    ".......#####o#o#o###o###o#######################.......##############################++++++++++++++++++++++++++++++####......",
    "......#####ooo#o#o#o#o#o#####o#o###o###########..........######o#######o###o###o######+++++++++++++++++++++++++++++####......",
    "......####ooo#o###o###o#######o###############............############################++++++++++++++++++++++++++++++####.....",
    ".....####ooo#ooo#o#o#o#o#####o###o###o###o###..............##########o#o#o#o#o#o#o#o###+++++++++++++++++++++++++++++####.....",
    ".....#####o#o###o###o#######################................###########################++++++++++++++++++++++++++++++####....",
    "....#####ooooo#o#o#o#o#####o###o###########..................##########o###o###o###o####+++++++++++++++++++++++++++++####....",
    "....#####oo#o#o###o#######o###############...................###########################+++++++++++++++++++++++++++++####....",
    "....#####ooo#o#o###o#####o###o###o###o###.....................###########o#o#o#o#o######++++++++++++++++++++++++++++++####...",
    "...#####o#o#o#######o####################......................##########################+++++++++++++++++++++++++++++####...",
    "...####ooo###o###########o#o############.......................############o###o#########+++++++++++++++++++++++++++++####...",
    "...#####o#o#############################........................#########################++++++++++++++++++++++++++++++####..",
    "..#####o#ooo#o#####o###o#####o###o###o#.........................#o#######o#o#o###o###o####+++++++++++++++++++++++++++++####..",
    "..#####oo#o#o##########################..........................#########################+++++++++++++++++++++++++++++####..",
    "..#####ooo#o###########o###o##########...........................##########o##############+++++++++++++++++++++++++++++####..",
    "..####ooo#o#######o###o###############............................########################++++++++++++++++++++++++++++++####.",
    "..####oo#o#o#########o###o###o###o####............................###########o###o###o####++++++++++++++++++++++++++++++####.",
    ".#####o#o############################.............................#########################+++++++++++++++++++++++++++++####.",
    ".####ooooo#o#####o###o#o#############..............................########################+++++++++++++++++++++++++++++####.",
    ".#####o#o#o###########o##############..............................########################+++++++++++++++++++++++++++++####.",
    ".####ooo#o###########o###o###o###o##...............................##########o#######o#####+++++++++++++++++++++++++++++####.",
    ".####oo#o###########################...............................########################++++++++++++++++++++++++++++++####",
    ".####o#ooo###########o#o############...............................########################++++++++++++++++++++++++++++++####",
    ".#####o#o#o#########################................................#######################++++++++++++++++++++++++++++++####",
    "#####ooo#o###########o###o###o###o##................................#o#######o###o###o######+++++++++++++++++++++++++++++####",
    "####o#o#o#######o###################................................########################+++++++++++++++++++++++++++++####",
    "#####o#ooo###########o#o############................................########################+++++++++++++++++++++++++++++####",
    "######o#o#o#########################................................########################+++++++++++++++++++++++++++++####",
    "#####ooo#o###########o###o###o###o##................................#o#######o###o###o######+++++++++++++++++++++++++++++####",
    "####o#o#####################o###o##.................................########################+++++++++++++++++++++++++++++####",
    "#####o#ooo###########o#o###o#o#o#o##................................#o######################+++++++++++++++++++++++++++++####",
    "######o#o#o###############o###o###o#................................########################+++++++++++++++++++++++++++++####",
    "#####ooo#o###########o###o#o#o#o#o##................................#o#######o###o###o######+++++++++++++++++++++++++++++####",
    "####o#o#o#######o###########o###o###................................########################+++++++++++++++++++++++++++++####",
    "#####o#ooo###########o#o###o#o#o#o##................................#o######################+++++++++++++++++++++++++++++####",
    ".#####o#o#o###############o###o###o#................................#######################++++++++++++++++++++++++++++++####",
    ".####ooo#o###########o###o#o#o#o#o##...............................##########o###o###o#####++++++++++++++++++++++++++++++####",
    ".#######o###################o###o###...............................#o######################++++++++++++++++++++++++++++++####",
    ".####o#ooo###########o#o###o#o#o#o##...............................########################+++++++++++++++++++++++++++++####.",
    ".#####o#o#o###########o#######o###o##..............................########################+++++++++++++++++++++++++++++####.",
    ".####o#o#o#o#####o###o###o#o#o#o#o#o#..............................##########o###o###o#####+++++++++++++++++++++++++++++####.",
    ".#######o###################o###o####.............................#########################+++++++++++++++++++++++++++++####.",
    "..#####o#o#o#########o#####o#o#o#o#o##............................#o######################++++++++++++++++++++++++++++++####.",
    "..####o###############o#######o###o###............................########################++++++++++++++++++++++++++++++####.",
    "..#####o#o#o###########o#o###o#o#o#o##...........................############o###o###o####+++++++++++++++++++++++++++++####..",
    "..##############################o###o##..........................#########################+++++++++++++++++++++++++++++####..",
    "..#####o###o#######o###o###o###o#o#o#o#.........................#o#########o##############+++++++++++++++++++++++++++++####..",
    "...###########################o###o###o#........................#########################++++++++++++++++++++++++++++++####..",
    "...####o#o###o###########o###o#o#o#o#o##.......................##########oo##o#######o###+++++++++++++++++++++++++++++####...",
    "...#############################o###o####......................#o#########o##############+++++++++++++++++++++++++++++####...",
    "....#######o#############o#####o#o#o#o#o#.....................#o#########o##############++++++++++++++++++++++++++++++####...",
    "....######################o#######o###o###...................#o#########################+++++++++++++++++++++++++++++####....",
    "....#####o#o#o#o###########o#o###o#o#o#o#o#..................################o###o######+++++++++++++++++++++++++++++####....",
    ".....###############################o###o###................############o##############++++++++++++++++++++++++++++++####....",
    ".....######o###o#######o#####o#o###o#o#o#o#o#..............############o###############+++++++++++++++++++++++++++++####.....",
    "......########################o#######o###o###............############o###############++++++++++++++++++++++++++++++####.....",
    "......#####o#o#o#o###########o#o#o###o#o#o#o#o#..........######o#####oo######o###o####+++++++++++++++++++++++++++++####......",
    ".......#################################o###o###.......##############################++++++++++++++++++++++++++++++####......",
    ".......####o###o###o###########o#o#####o#o#o#o#o##...##o#####o#######################+++++++++++++++++++++++++++++####.......",
    "........##########################o#######o###o#####################################++++++++++++++++++++++++++++++####.......",
    "........#####o#o#o#o#o###oo########o#####o###o#o#o#o##############oo#####o###o######+++++++++++++++++++++++++++++####........",
    ".........#################o#######################################o################++++++++++++++++++++++++++++++####........",
    ".........######o###o###o###o###########o###########################################+++++++++++++++++++++++++++++####.........",
    "..........####################o###########o###o###o###########o###################++++++++++++++++++++++++++++++####.........",
    "...........####o#o#o###o#o####oo#o###########################oo######o###o###o###++++++++++++++++++++++++++++++####..........",
    "...........#####################o###########################o####################+++++++++++++++++++++++++++++####...........",
    "............#######o###o#########o#######################o#o####################++++++++++++++++++++++++++++++####...........",
    ".............#######################o###################o######################++++++++++++++++++++++++++++++####............",
    "..............#####o#o###o###o########oo#o#########o#oo##########o###o###o####++++++++++++++++++++++++++++++####.............",
    "..............############################o#o#o#o#o###########################+++++++++++++++++++++++++++++####..............",
    "...............##############################################################+++++++++++++++++++++++++++++####...............",
    "................############################################################+++++++++++++++++++++++++++++####................",
    ".................########o#o#o###o###o###############o#######o###o###o#####+++++++++++++++++++++++++++++####.................",
    "..................########################################################+++++++++++++++++++++++++++++####..................",
    "...................############o#########################################+++++++++++++++++++++++++++++####...................",
    "....................###################################################++++++++++++++++++++++++++++++####....................",
    "......................#######o###o#o#o###o###o###o###o###o###o########++++++++++++++++++++++++++++++####.....................",
    ".......................##############################################+++++++++++++++++++++++++++++#####......................",
    "........................#################o#o#o#o#o#o###############++++++++++++++++++++++++++++++####........................",
    "..........................########################################+++++++++++++++++++++++++++++#####.........................",
    "...........................##############o###o###o###o##########+++++++++++++++++++++++++++++#####...........................",
    ".............................###################################################################.............................",
    "...............................###############################################################...............................",
    "..................................##########################################################.................................",
    ".....................................###################################################.....................................",
    "...........................................#####################################............................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 27, 1, 1);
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

  const { round:R, abs, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56, roll=pulse(t,0,20,22,48);
    const squash=pulse(t,14,19,21,26)+.6*pulse(t,30,33,35,39);
    const dx=R(9*roll),sy=1-.06*squash,dy=-R(7*pulse(t,21,26,27,33));
    resize(rubber,0,109,1,sy,(x,y,c,X,Y)=>{
      if(c==='+'){
        const v=y-60, u=x-46-44*sqrt(1-(v/55)**2);
        const a=55*Math.asin(v/55)-roll*21;
        const gap=(R(a+abs(u-11)*.65)+140)%14;
        c=gap<4?'#':gap<6?shade(X,Y,v<12?0:v<34?4:8):shade(X,Y,v<-24?8:v<13?11:14);
      }
      dot(X+dx,Y+dy,c);
    });
    return canvas;
  };
})();
return tire_mono;
},
function(){
const bugnet_mono = (() => {
  // 虫取り網　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bag = { x: 11, y: 6, rows: [
    "...................................................................##############........................",
    "...............................................................######################....................",
    "............................................................############################.................",
    ".........................................................##########oooooooooooooo#########...............",
    "......................................................#########oooo##############oooo#######.............",
    "....................................................########ooo######################ooo#####............",
    "..................................................#######ooo##############o############ooo####...........",
    "................................................######ooo########ooo#####oo##...###o#####ooo###..........",
    "..............................................######ooo######o#####ooo###o##.....####o#####oo###.........",
    "............................................######oo########oo##.###ooo##o#.......##o#ooo###oo###........",
    "..........................................######ooo####o###oo##....####oo###.....##oo###ooo###o###.......",
    ".........................................#####ooo######oo##o##.......####oo###...##o##.###oo###o###......",
    ".......................................#####ooo#####.###o#o###......##oo#ooo###.##oo#...####o###o###.....",
    ".....................................#####ooo######....###o#o###....#oo####ooo###oo##.....####o##o###....",
    "....................................#####oo######......##o#ooo###..##o##.####ooo#o##.......#oo###oo###...",
    "..................................#####oo####o####....##oo###ooo####oo##...###o#o####.....##o#####o###...",
    ".................................####ooo####o#ooo###..##o#####ooo##oo##......###o#o###...##oo##.###o###..",
    "...............................#####oo#####oo###oo#####oo#...###oo####.......##o##ooo###.#oo##..###o###..",
    ".............................#####oo######oo#####ooo##oo##.....###oo####....##oo###oooo###o##....###o###.",
    "............................#####o########o##...###oo####.......#o##oo###..##oo##.###ooo##o##....###o###.",
    "...........................####oo###ooo##oo#.....####o####.....##o###ooo#####o##....###ooo###....###o###.",
    ".........................####oo#######o#####......#####o###...##oo####ooo###oo#......#####oo###..###oo###",
    "........................####oo####...###o####.....#oo##ooo#####oo##..###oo#####......##oo#oooo#######o###",
    ".......................####oo####....####oo###...##o#####oo####o##.....###oo####....##oo####ooo###o##o###",
    ".....................####oo#####....##oo##ooo#####oo##.###ooo#oo#.......####oo####..##o##..###ooo####o###",
    "....................####oo###oo###..#oo#####oo###oo##....####oo###.....##oo##ooo#####oo#....#####o###o###",
    "...................####o######oo#####o##..###ooo#o##......###o#o###...##oo#####ooo##oo##......#######o###",
    "..................###oo#####.##ooo##oo#.....####o###......##o##ooo###.##o##..###oooo###......##oo####o###",
    ".................###oo##o##...###o##o##......###o#o###...##oo###ooo####o##.....####o#####....#oo#####o###",
    "................###oo##o##.....###oo###.....##oo#ooo###.##oo##.###ooo#oo##......####ooo###..##o##.###o###",
    "...............###o###o###......####oo###...##o####ooo###oo##....####oo###.....##oo###ooo####oo##.###o###",
    ".............####o####o####....##oo##oo###.##o##..###oo##o##......###o#o###...##oo#####oooo#oo##.###oo###",
    "............####o###oo#ooo##..##oo####ooo###oo##...###o#o###......##o##ooo###.##o##...###ooo####.###o###.",
    "...........####o###oo####oo####oo##..###oo##o##......###o####....##oo####ooo###o##......###o#o######o###.",
    "..........###oo####o##.###oo###o##....###ooo##......##oo#ooo###.##oo##.###ooo##o##......##o##ooo####o###.",
    ".........###oo####oo#....##oo####.......####o###....#oo####oo####oo##....####oo###.....##oo####oo##oo###.",
    ".........###o##o##o##.....###oo###.....##oo#ooo##..##o##.###ooo##o##......#####oo###..##oo##.###o##o###..",
    "........###o####oo###.....##o##oo##...##oo###ooo####oo#....###o#o###......##o##ooo#####oo##....###oo###..",
    ".......###o####o##o###...##oo###oo#####oo##.###ooo#oo##.....###ooo###....##o#####ooo###o##.....###o###...",
    "......###oo####o##ooo##..##o#####oo###oo##....##o#o###......##oo#ooo###.##oo##.####oo##o#......###o###...",
    "......###o####oo####oo####o##...##ooo#o##......###o#o##....##oo####oo####oo##....####oo####...###o###....",
    ".....###o####oo##.###oo##oo#.....####o###......##o#ooo###..#oo##.###ooo##o##......##o##oo####.###o###....",
    ".....###o###oo##....##o#o###......###ooo##....##o####ooo####o##....###ooo###.....##oo###ooo#####o###.....",
    "....###o###o###......###o####....##oo##oo###.##oo#..##ooo##o##......###o#o###....#oo######ooo##oo###.....",
    "....###o###o####....##oo#oo###..##oo####ooo###oo##...###o#o###......##o##ooo###.##o##...###oo##o###......",
    "...###o###o#oo###...#oo###ooo####oo##..###oo#oo##......###o####....##oo####ooo###o##......####o###.......",
    "...###o##o###ooo##.##o##.###oo##oo##....####oo##......##oo#ooo###.##oo##.###ooo##o#.......###o###........",
    "..###o##oo#.###oo###o##....##oo####.......##o#o###...##oo####oo####oo##....####oo###.....###o###.........",
    "..###o##o##...##oo##o#......###o####.....##o##ooo##..#oo##.###ooo#oo##......#####oo###..###o###..........",
    ".###oo####.....###oo##......##o#oo###...##o####ooo####o##....###ooo###.....##oo##oooo#####o###...........",
    ".###o####......##o##o###...##oo##ooo#####o##..###ooo#o##......###o#o###....#oo#####ooo###o###............",
    ".###o##o###...##oo##oo###.##oo#####oo###oo#.....##o#o###......##o##ooo###.#oo##...###o##o###.............",
    "###oo##ooo##.##oo####ooo###oo##...##oo##o##......###ooo##....##o#####ooo###o##.....####o###..............",
    "###o#####oo###oo##..###oo#oo##.....###oo###.....##oo#ooo###.##o##..###ooo####.....####o###...............",
    "###o######oo#oo##.....###oo##......##o##oo##...##oo####ooo###oo#.....####o####..####oo###................",
    "###o###..##ooo##......###o#o###...##oo##ooo#####oo##..##ooo##o#.......####oo#######oo###.................",
    "###o###...####o##.....#oo##oo###.##oo#####ooo##oo##....####oo###.....##oo##ooo####oo###..................",
    "###o###..##o##oo###..#oo####ooo###oo##...##oo##o##......#####o###...##oo#.###o##oo####...................",
    "###o###.##o####oo#####o##..###oo#oo##.....###oo###.....##oo##ooo#####oo##..####oo####....................",
    "###o#####o##..##ooo##o##....###oo###......##o##oo###..##oo#####oo###oo##.#####oo####.....................",
    "###o####o##....###o####.......##o#o###...##oo###oo#####oo##..###oo#####.####oo####.......................",
    "###o######.......##o####.....#oo##oo###.##oo#####ooo##oo##.....###oo#######oo####........................",
    "###o##o#o##.....##o#ooo##...##o####ooo###oo##...###o#####......##o##oo###oo#####.........................",
    "###o####oo##...##o####oo#####o##..###oo#oo##.....###oo####....##oo######oo####...........................",
    "###o#####oo#####o##..##ooo##o##....###ooo##......##o##ooo##..##oo#####oo#####............................",
    "###oo#####ooo##o##....##oo####.......##o#o###...##oo###ooo####oo####oo#####..............................",
    ".###o###.###o####......###o####.....#oo##oo###.##oo##.###ooo#oo###ooo#####...............................",
    ".###o###..###o####.....##o#ooo##...#oo####ooo###oo##...###o#####ooo#####.................................",
    "..###o###.##o#ooo##...##o####oo####oo##..###oo##o##.....#######oo#####...................................",
    "..###oo####o###ooo##.#oo##.###oo##oo##....####oo###..#######ooo######....................................",
    "...###o###o##.###oo##oo##....##o#o###......#####o#########ooo######......................................",
    "....###oo####...##ooo###......###o####....##oo##oo######ooo######........................................",
    ".....###oo#####..##oo###.....##oo#ooo##..##oo########ooo#######..........................................",
    "......###oo#######oo#oo###..##oo####oo####oo######oooo#######............................................",
    ".......####oo#########ooo####oo######oo########oooo########..............................................",
    "........####ooo#############################oooo########.................................................",
    ".........######oooo####################ooooo##########...................................................",
    "...........#######ooooooooo#oooooooooooo###########......................................................",
    "............###############o####################.........................................................",
    "...............#############################.............................................................",
    "..................######################.................................................................",
    "...........................#............................................................................."
  ] };

  const handle = { x: -1, y: 46, rows: [
    "..................................................................#...........",
    "..............................................................#########.......",
    "............................................................#############.....",
    "...........................................................###############....",
    "..........................................................######o#o#o######...",
    ".........................................................####ooooooooooo####..",
    "........................................................####o#o#o#o#o#o#o###..",
    ".......................................................####ooo#ooo#ooo#oo####.",
    "......................................................####o#o#o#o#o#o#o#o####.",
    ".....................................................####ooooooooooooooooo###.",
    "....................................................####o#ooooo#o#o#o#o#o####.",
    "...................................................####ooooooo#ooo#ooo#ooo####",
    "..................................................####o#ooooo#o#o#o#o#o#o####.",
    ".................................................####ooooooooooooooooooooo###.",
    "................................................####o#ooooo#o#o#o#o#o#o#o####.",
    "...............................................####ooooooo#ooo#ooo#ooo#oo####.",
    "..............................................####o#ooooo#o#o#o#o#o#o#o#o###..",
    ".............................................####ooooooooooooooooooooooo####..",
    "............................................####o#ooooo#o#o#o#o#o#o#o#o####...",
    "...........................................####ooooooo#ooo#ooo#ooo#ooo####....",
    "..........................................####o#ooooo#o#o#o#o#o#o#o#o####.....",
    ".........................................####ooooooooooooooooooooooo####......",
    ".........................................###o#o#ooo#o#o#o#o#o#o#o#o####.......",
    "........................................####oo#ooo#ooo#o#o#ooo#ooo####........",
    "........................................###oo#o#o#o#o#o#o#o#o#o#o####.........",
    ".......................................#####oooooooooooooo#ooooo####..........",
    "........................................#####oo#o#o#o#o#o#o#o#o####...........",
    ".......................................#######oooo#ooo#ooo#o#o####............",
    ".......................................########oo#o#o#o#o#o#o####.............",
    "......................................#####o####oooooooooooo####..............",
    ".....................................###o###o####oo#o#o#o#o####...............",
    "....................................###o####oo####oooo#ooo####................",
    "...................................###o#o###o#o####oo#o#o####.................",
    "..................................###ooo#o###ooo####oooo####..................",
    ".................................###ooo#o#o#####o####o#####...................",
    "................................###ooo#o#o#o##############....................",
    "...............................###ooo#o#o#o#o############.....................",
    "..............................###o#o#o#o#o#o#o#o#######.......................",
    ".............................###o#o#o#o#o#o###o####.#.........................",
    "............................###o#o#o#o#o#o#o#o###.............................",
    "...........................###o#o#o#o#o#o###o###..............................",
    "..........................###ooo#o#o#o#o#o#o###...............................",
    ".........................###ooo#o#o#o#o###o###................................",
    "........................###ooo#o#o#o#o#o#o###.................................",
    ".......................###ooo#o#o#o#o###o###..................................",
    "......................###o#o#o#o#o#o#o#o###...................................",
    ".....................###o#o#o#o#o#o###o###....................................",
    "....................###o#o#o#o#o#o#o#o###.....................................",
    "...................###ooo#o#o#o#o###o###......................................",
    "..................###ooo#o#o#o#o#o#o###.......................................",
    ".................###ooo#o#o#o#o###o###........................................",
    "................###ooo#o#o#o#o#o#o###.........................................",
    "...............###ooo#o#o#o#o###o###..........................................",
    "..............###o#o#o#o#o#o#o#o###...........................................",
    ".............###o#o#o#o#o#o###o###............................................",
    "............###o#o#o#o#o#o#o#o###.............................................",
    "...........###ooo#o#o#o#o###o###..............................................",
    "..........###ooo#o#o#o#o#o#o###...............................................",
    ".........###ooo#o#o#o#o###o###................................................",
    "........###ooo#o#o#o#o#o#o###.................................................",
    ".......###ooo#o#o#o#o###o###..................................................",
    "......###o#o#o#o#o#o#o#o###...................................................",
    ".....###o#o#o#o#o#o###o###....................................................",
    "....###o#o#o#o#o#o#o#o###.....................................................",
    "...###ooo#o#o#o#o###o###......................................................",
    "..###ooo#o#o#o#o#o#o###.......................................................",
    ".###ooo#o#o#o#o###o###........................................................",
    ".####o#o#o#o#o#o#o###.........................................................",
    ".###o#o#o#o#o###o###..........................................................",
    "###o#o#o#o#o#o#o###...........................................................",
    ".###o#o#o#o###o###............................................................",
    ".####o#o#o#o#o###.............................................................",
    ".###o#o#o#o#o###..............................................................",
    "..###o#o#o#o###...............................................................",
    "...#####o#####................................................................",
    "....#########.................................................................",
    ".....#######..................................................................",
    "........#....................................................................."
  ] };

  const hoop = { x: 43, y: -1, rows: [
    "...............................#########.........................................",
    "..........................###################....................................",
    ".......................#########################.................................",
    ".....................###########o#o#o#o############..............................",
    "...................########o#o#o#o#o#o#o#o#o#########............................",
    ".................#######o#o#o#ooooooooo#o#o#o#o#########.........................",
    "...............########o#ooooooo#o#o#ooooooo#o#o#o#######........................",
    "..............######o#ooooo#o#o#o#o#o#o#o#ooooo#o#o#o######......................",
    ".............######o#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######.....................",
    "............####o#ooo#o#o#o#o#o###########o#o#o#ooooo#o#######...................",
    "...........####o#ooo#o#o#o#o###o#o#o#o#o###o###o#o#ooo#o#o#####..................",
    "..........####o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#####o#ooo#o#o#####.................",
    ".........####o#ooo#o#o###o#o#o#o#######o#o#o#o#o#o#o#ooo#o#o#####................",
    "........####o#ooo#o#o###o#o#################o#o#o#o###o#ooo#o#####...............",
    ".......####o#ooo#o#o###o#######################o#o#o###o#ooo#o#####..............",
    "......####o#ooo#o###o#o#########.......###########o#o#o###ooo#o#####.............",
    "......###o#ooo#o#o#o#######.................#########o#o#o#ooo#o#####............",
    ".....#####ooo#o###o######......................#######o#o###ooo#o#####...........",
    ".....####ooo#o#o#o######.........................######o#o#o#ooo#o#####..........",
    "....####o#o#o###o#####.............................#####o#o###ooo#o#####.........",
    "....###o#o#o#o#o#####...............................#####o#o#o#ooo#o####.........",
    "...#####ooo#o#o#####..................................####o#o###o#o#o####........",
    "...####ooo#o###o###....................................####o#o#o#o#o#o####.......",
    "..####o#o#o###o####.....................................####o#o###o#o#o###.......",
    "..###o#ooo###o####.......................................####o#o#o#o#o#####......",
    "..####ooo#o#o####.........................................####o#o##oo#o#####.....",
    ".####o#o#o#o#o###..........................................####o#o#ooo#o####.....",
    ".###o#ooo###o###............................................####o#o###o#o###.....",
    ".####o#o#o#o####............................................#####o#o#o#o#o###....",
    ".###o#ooo#o#o###.............................................#####o#o#o#o####....",
    ".####ooo###o####..............................................###o#o###o#o####...",
    "####o#o#o#o#o###..............................................####o#oo##o#o###...",
    "###o#ooo#o#o###................................................####o#o#o#o####...",
    "####o#o###o####................................................###o#o#o#o#o####..",
    "###o#ooo#o#o###.................................................###o#ooo#o#o###..",
    "####o#o###o####.................................................####o#o###o####..",
    "###o#ooo#o#o###.................................................###o#o#o#o#o####.",
    "####o#oo##o####..................................................###o#oo##o#o###.",
    "###o#o#o#o#o###..................................................####o#o###o####.",
    "####o#oo##o#o###.................................................###o#ooo#o#o###.",
    ".####o#o#o#o####.................................................####o#ooo#o####.",
    ".###o#oo##o#o###.................................................###o#o#o#o#o####",
    ".####o#oo##o####..................................................###o#oo##o#o###",
    ".###o#o#o#o#o###..................................................####o#o###o####",
    ".####o#ooo#o#o###.................................................###o#ooo#o#o###",
    "..####o#o#o#o####.................................................####o#o###o####",
    "..###o#o###o#o###.................................................###o#ooo#o#o###",
    "..####o#oo##o#o###................................................####ooo###o####",
    "...####o#o#o#o####................................................###o#o#o#o#o###",
    "...###o#o###o#o####..............................................###o#ooo###o####",
    "...####o#ooo#o#o###..............................................####o#o#o#o####.",
    "....####o#o#o#o#####.............................................###o#ooo###o###.",
    "....###o#o#o#o#o#####............................................####ooo#o#o####.",
    ".....###o#o##oo#o####............................................###o#o#o#o#o###.",
    ".....####o#o###o#o####..........................................###o#ooo###o####.",
    ".....#####o#o#o#o#o####.........................................####ooo#o#o####..",
    "......#####o#o#o#o#o####.......................................####o#o#o#o#o###..",
    ".......###o#o###o#o#o####.....................................####o#o#o###o####..",
    ".......####o#o#ooo#o#o####....................................###o#ooo#o#o####...",
    "........####o#o##oo#o#o####..................................#####ooo#o#o#####...",
    ".........####o#o#ooo#o#o#####...............................#####ooo#o###o###....",
    ".........#####o#o##oo#o#o#####.............................#####ooo#o###o####....",
    "..........#####o#o#ooo#o#o######.........................######ooo#o###o####.....",
    "...........#####o#o##oo#o#o#######......................######ooo#o#o#o#####.....",
    "............#####o#o#o#ooo#o#########.................#######ooo#o#o#o#o###......",
    ".............#####o#o###ooo#o#o###########.......#########o#ooo#o#o###o####......",
    "..............#####o#o#o#ooo#o#o#o#######################o#ooo#o#o#o#o####.......",
    "...............#####o#o###ooooo#o#o#o#################o#o#ooo#o#o###o####........",
    "................#####o#o#o#o#ooooo#o#o#o#o#######o#o#o#ooo#o#o#o#o#o####.........",
    ".................#####o#o###o#o#ooooo#o#o#o#o#o#o#o#ooooo#o#o#o###o####..........",
    "..................#####o#o#o###o#o#ooooooo#o#o#ooooooo#o#o#o###o#o####...........",
    "...................#######o#o###o#o#o#o#ooooooooo#o#o#o#o#o###o#o####............",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.............",
    "......................######o#o#o#####o#o#o#o#o#o#o#o#o###o#o######..............",
    "........................#######o#o#o###o###o#o#o#o#o###o#o########...............",
    ".........................#########o#o#o#o###########o#o#o#######.................",
    "............................#########o#o#o#o#o#o#o#o#o########...................",
    "..............................############o#o#o#o###########.....................",
    ".................................#########################.......................",
    "....................................###################..........................",
    ".........................................#########..............................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 24, 1, 1);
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

  const { round:R, sin, cos } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60, swing=pulse(t,4,20,24,41), lag=pulse(t,9,26,31,48);
    const angle=.17*swing-.07;
    const dx=R(52*(cos(angle)-1)+52*sin(angle));
    const dy=R(52*sin(angle)-52*(cos(angle)-1));
    rotate(bag,83,39,.17*lag-.07,dx-R(4*(swing-lag)),dy+2);
    rotate(handle,31,91,.17*swing-.07);
    rotate(hoop,31,91,.17*swing-.07);
    return canvas;
  };
})();
return bugnet_mono;
},
function(){
const fishingreel_mono = (() => {
  // 釣り用リール　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: 2, y: 8, rows: [
    "......................................................########################################....",
    "....................................................############################################..",
    "...................................................##############################################.",
    "...................................................###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "..................................................###ooooooooooooooooooooooooooooooooooooooooo####",
    "..................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "..................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..................................................####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "...................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...................................................##############################################.",
    "....................................................############################################..",
    "......................................................#####################oo#ooo#o#o#########....",
    "........................................................................#####o#o#o########........",
    "........................................................................####ooo#ooo#o#####........",
    ".........................................................................####o#o#o#o######........",
    ".........................................................................###o#ooo#o#o#####........",
    ".........................................................................####o#o#o########........",
    ".........................................................................###ooo#ooo#o#####........",
    "........................................................................#####o#o#o#o######........",
    "........................................................................####o#ooo#o#o#o###........",
    "........................................................................###o#o#o#o#########.......",
    "........................................................................###oooo#ooo#o######.......",
    ".......................................................................####o#o#o#o#o#######.......",
    ".......................................................................###ooo#ooo#o#o#o####.......",
    ".......................................................................####o#o#o#o#########.......",
    "......####..........................####..............................####ooooo#ooo#o######.......",
    "....########......................########............................#####o#o#o#o#o#######.......",
    "...##########....................##########...........................###oooo#ooo#o#o#o####.......",
    "..#####o#o####..................####oo#o####.........................####o#o#o#o#o########........",
    ".###ooo#ooo####................###o#ooo#o####........................####oooooo#ooo#o#####........",
    ".###oooo#o#o###................###oooo#o#####........................###oo#o#o#o#o#o######........",
    "###oo#ooo#o#o####################oooo#ooo#o###.......................###ooooo#ooo#o#o#####........",
    "###ooo#o#o#######################ooooo#o#o####......................####oo#o#o#o#o########........",
    "###oooo#ooo#o###ooo#ooo#ooo#ooo##oo#ooo#o#####......................###oooooooo#ooo#o#####........",
    "###ooooooooo###oooooooooooooooo##ooooooooo####......................###ooo#o#o#o#o#o######........",
    "###oooooooooo##oo#ooo#ooo#ooo#o##oooooooooo###.....................####oooooo#ooo#o#o####.........",
    "###ooooooooo###o#o#o#o#o#o#o#o###ooooooooo#######..................####ooo#o#o#o#o#######.........",
    "###oooo#ooo#o##oooooooooooooooo##oo#ooo#o###########........##########oooo##########o####.........",
    "###ooooo#o#o###o#o#o#o#o#o#o#o###ooooo#o#################################################.........",
    "###oo#ooo#o#o##oo#ooo#ooo#ooo#o##oooo#ooo#o###o##########################################.........",
    "###ooo#o#o#####oooooooooooooooo##ooooo#o#o###o###o###################o###o###o###o#######.........",
    "###oooo#ooo#o###ooo#ooo#ooo#ooo##oo#ooo#o#####o#o#o#o#o#o#o#o#o##############oo#o#o#o#####........",
    "###ooooo#o#o###o#o#o#o#o#o#o#o###ooooo#o#####o#o#o#o#o#o#o#ooo#################ooo#o#o#####.......",
    "###oo#ooo#o#o##oooooooooooooooo##oooo#ooo#o###o#o#o#oooooooo##########o##########oo#o#o#####......",
    "###ooo#o#o#####o#o#o#o#o#o#o#o###ooooo#o#o###o###o##ooooooo######o#o#######o######oooo#######.....",
    "###oooo#ooo#o###ooo#ooo#ooo#ooo##oo#ooo#o#####o#o#o#ooooo#######ooo#o#o#o#o#oo######ooo#o#####....",
    "###ooooo#o#o###oooooooooooooooo##ooooo#o#####o#o#o#o#o#o#####o#o###########o#o#o#####ooo#o####....",
    "###oo#ooo#o#o##oo#ooo#ooo#ooo#o##oooo#ooo#o###o#o#o#o#o#####ooooo#o#ooooooooooooo####oo#o#o####...",
    "###ooo#o#o#######################ooooo#o#o###o###o###o#####o#o#####o#o#o#o#o#o#o#o#######o#####...",
    "###oooo#ooo#o##oooooooooooooooo##oo#ooo#o#####o#o#o#o#####o#o#o#ooo#ooo#ooo#ooo#ooo#####o#o####...",
    "###ooooo#o#o###o###o###o###o#####ooooo#o#####o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o###o#o#o###...",
    "###oo#ooo#o#o###o#o#o#o#o#o#o#o##oooo#ooo#o###o#o#o#o####oooo#oooooooooooooooooooooo####o#o#####..",
    "###ooo#o#o#####o#o#o#o#o#o#o#o###ooooo#o#o###o###o#######o#o###o#o#o#o#o#o#o#o#o#o#o#####o######..",
    "###oooo#ooo#o###o#o#o#o#o#o#o#o##oo#ooo#o#####o#o#o#o###ooo#o#o#ooo#ooo#ooo#ooo#ooo#o###o#o#####..",
    "###ooooo#o#o###o###o###o###o#####ooooo#o#####o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#####o#o####..",
    "###oo#ooo#o#o##oooooooooooooooo##oooo#ooo#o###o#o#o#o###ooo#o#ooooooooooooooooooooooo###o#o#####..",
    "###ooo#o#o#######################ooooo#o#o###o###o#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o######..",
    "###oooo#ooo#o###o#o#o#o#o#o#o#o##oo#ooo#o#####o#o#o#o###ooo#o#o#ooo#ooo#ooo#ooo#ooo#o###o#o####...",
    "###ooooo#o#o###o#o#o#o#o#o#o#o###ooooo#o#####o#o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "###oo#ooo#o#o###o#o#o#o#o#o#o#o##oooo#ooo#o###o#o#o#o###ooo#o#ooooooooooooooooooooooo###o#o####...",
    "###ooo#o#o#######################ooooo#o#o###o###o#######o#o###o#o#o#o#o#o#o#o#o#o#o#####o#####...",
    "###oooo#ooo#o##oooooooooooooooo##oo#ooo#o#####o#o#o#o####oo#o#o#ooo#ooo#ooo#ooo#ooo#####o#o###....",
    "###ooooo#o#o###o###o###o###o#####ooooo#o#####o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o###o#o####....",
    "###oo#ooo#o#o###o#o#o#o#o#o#o#o##oooo#ooo#o###o#o#o#o#####ooo#o#ooooooooooooooooooo#####o####.....",
    "###ooo#o#o#####o#o#o#o#o#o#o#o###ooooo#o#o###o###o###o#####o#o#####o#o#o#o#o#o#o#o###########.....",
    "###oooo#ooo#o###o#o#o#o#o#o#o#o##oo#ooo#o#####o#o#o#o#o#####ooo#o#o#ooo#ooo#ooo#o#####o#####......",
    "###ooooo#o#o###o###o###o###o#####ooooo#o#####o#o#o#o#o#o#####o#o###########o#o#o#####o#o###.......",
    "############o##oooooooooooooooo###########o###o#o#o#o#o#o######oooo#o#o#o#o#oo######o#o####.......",
    "###ooo#o#o#######################ooooo#o#o###o###o###o###o#######o#o#######o##############........",
    "###oooo#ooo#o###o#o#o#o#o#o#o#o##oo#ooo#o#####o#o#o#o#o#o#o###########o###########o######.........",
    "###ooooo#o#o###o#o#o#o#o#o#o#o###ooooo#o#####o#o#o#o#o#o#o#o#o#################o#o######..........",
    "###oo#ooo#o#o###o#o#o#o#o#o#o#o##oooo#ooo#o###o#o#o#o#o#o#o#o#o#######################............",
    "###ooo#o#o#######################ooooo#o#o###o###o###o###o###o###o###o###o###########.............",
    "###oooo#ooo#o####################oo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...............",
    "###ooooo#o#o#####################ooooo#########o#o#o#o#o#o#o#o#o#o#o#o###########.................",
    "###oo#ooo#o#o####################oooo#o#######o#o#o#o#o#o#o#o#o#o#o##########.....................",
    ".###oo#o#o#####................###oooo###########o###o###o###o#############.......................",
    ".###ooo#ooo####................###o#oo##########o#o#o#o#o#o#o#o#########..........................",
    "..####oo#o####..................####oo###########o#o#o#o#o#o##########............................",
    "...##########...................################o#o#o#o#o##########...............................",
    "....########....................#################o###o##########..................................",
    "......####......................####o#o###########o#o#o#o#####....................................",
    "................................#####o#o#####o#####o#o#o####......................................",
    "................................####o#o####ooooo####o#o#####......................................",
    "................................#####o####oooo#o#####o#####.......................................",
    "................................####o#o##oooooo#o###o#o####.......................................",
    "................................###o#o###ooo#ooo#####o####........................................",
    "................................####o#o##oooooooo###o#####........................................",
    ".................................####o#####o#o###########.........................................",
    ".................................#####o#####o#o#####o###..........................................",
    ".................................####o#o###########o###...........................................",
    "..................................####o#o#########o####...........................................",
    "..................................#######o#######o####............................................",
    "..................................####o#o#o#o#o#o####.............................................",
    "...................................####o#o#o#o######..............................................",
    "...................................#####o#o#o######...............................................",
    "....................................#####o########................................................",
    "....................................#############.................................................",
    ".....................................##########...................................................",
    "......................................#######.....................................................",
    ".......................................###........................................................"
  ] };

  const roller = { x: 6, y: 55, rows: [
    ".........#...................................",
    "......#######................................",
    "....###########..............................",
    "...######o#############################......",
    "..####ooooooo#############################...",
    "..###ooooo#o#o#############################..",
    ".###ooooooooo#o##oo#ooo#ooo#ooo#ooo#ooo#####.",
    ".####ooooooo#o###ooooooooooooooooooooooo####.",
    ".##oooooooooo#o###ooo#ooo#ooo#ooo#ooo#ooo###.",
    "###o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o###",
    ".###ooooooo#o#o##oo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####ooo#o#o###########################o####.",
    ".###o#ooo#o#o#o###ooo#ooo#ooo#ooo#ooo#o#####.",
    "..###o#o###################################..",
    "..####o#o#o#o#############################...",
    "...####################################......",
    "....###########..............................",
    "......#######................................",
    ".........#..................................."
  ] };

  const knob = { x: -8, y: -16, rows: [
    "....................#...........",
    ".................#######........",
    "................#########.......",
    "..............######o######.....",
    ".............######ooo######....",
    ".............#####ooooo#####....",
    "............#####ooooo#######...",
    "...........#####ooooo###o#####..",
    "...........####oooo###########..",
    ".......#######ooooo###o###o###..",
    "....###########ooo#############.",
    "...###########oooo##o###o######.",
    "..#####o######ooo##############.",
    ".#####ooooo###ooo#o###o###o####.",
    ".####o#o#o####ooo##############.",
    ".###o#o#o#o###ooo###o###o######.",
    "###o###o######ooo###############",
    ".###o#o#o#o###oo##o###o###o####.",
    ".####o#o#o#####################.",
    ".#####o#o#######o###o###o######.",
    "..#####o#######################.",
    "...###########o###o###o###o####.",
    "....#####################o#####.",
    ".......#########o###o###oo####..",
    "...........##############o####..",
    "...........#######o###o#o#####..",
    "............###########oo####...",
    ".............###o###o##oo###....",
    ".............###############....",
    "..............#############.....",
    "................#########.......",
    ".................#######........",
    "....................#..........."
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
    const a=(frame%60)*PI/30, x=R(16*cos(a)),y=R(29*sin(a));
    const h=R(29*sin(2*a));
    function bail(){
      stroke(42,64,42,h+64,4);
      stroke(42,64,42,h+64,2,'o');
      stroke(19,64+h,6,64+R(h*.65),3);
      stroke(19,64+h,6,64+R(h*.65),1,'o');
      paint(roller,0,h);
    }
    if(cos(2*a)<0)bail();
    paint(body);
    if(cos(2*a)>=0)bail();
    stroke(72,66,88+x,66+y,7);
    stroke(72,65,88+x,65+y,4,'o');
    stroke(72,67,88+x,67+y,1);
    disk(72,66,7,'#');
    disk(72,65,4,'o');
    disk(72,65,2,'#');
    paint(knob,89+x,66+y);
    return canvas;
  };
})();
return fishingreel_mono;
},
function(){
const wickerbasket_mono = (() => {
  // 手提げかご　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const handle = { x: 8, y: -3, rows: [
    ".............................................###############.............................................",
    ".........................................#######################.........................................",
    "......................................#############################......................................",
    "...................................##########o#o#o#o#o#o#o#o##########...................................",
    ".................................#########o#o#o#o#o#o#o#o#o#o#o#########.................................",
    "...............................########o#o#o#ooooooooo#ooooo#o#o#o########...............................",
    ".............................#######o#o#ooooo#o#o#o#o###o#ooooooo#o#o#######.............................",
    "...........................######o#o#ooooo#o#o#o#o#o###o#o#o#o##oooo#o#o######...........................",
    "..........................######o#o#ooo#o#o###o#o#o###o#o#o#o###o#ooo#o#o######..........................",
    ".........................####o#o#ooo#o#o#o###o#o#o###o#o#o#o###o#o#o#ooo#o#o####.........................",
    ".......................#####o#o#ooo###o#o#o#o#o#o###o#o#o#o###o#o#o#o#oo##o#o#####.......................",
    "......................#####o#ooo#o###o#o#o###o#o#o#o#o#o#o###o#o#o#o#o###ooo#o#####......................",
    ".....................#####o#ooo#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o###o#ooo#o#####.....................",
    "....................###o#o#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#o#o###....................",
    "...................###o#o#oo##o#o#o#o#o#o#o#o###############o#o#o###o#o#o#o#ooo#o#o###...................",
    "..................###o#o#ooo#o#o#o###o#o#########################o#o#o#o#o#o#ooo#o#o###..................",
    ".................###o#o#ooo###o#o###o#o###########################o#o#o#o#o#o#ooo#o#o###.................",
    "................###o#o#ooo#o#o#o#o#o##########.............##########o#o#o#o#o###o#o#o###................",
    "...............###o#o#ooo#o###o#o#o######.......................######o#o#o###o#ooo#o#o###...............",
    "..............###o#o#ooo#o#o#o#o#o#####...........................#####o#####o#o#ooo#o#o###..............",
    "..............####o#ooo#o#o###o######...............................######o#o#o#o#ooo#o####..............",
    ".............####o#ooo#o#o#o#o#####...................................#####o#o#o#o#ooo#o####.............",
    "............####o#oo##o#o#o#######.....................................#####o#o#o#o#ooo#o####............",
    "............###o#o#o#o#o#o#o####.........................................####o#o#o#o#o#o#o###............",
    "...........###o#o#o#o#o#o#o####...........................................####o#o#o#o#o#o#o###...........",
    "..........###o#o#o#o###o#o####.............................................####o#o#######o#o###..........",
    ".........###o#o#ooo#o#o#o####...............................................########o#ooo#o#o###.........",
    ".........####o#ooo#o###o####.................................................####o#o#o#ooo#o####.........",
    ".........###o#o#o#o#o#o#o###.................................................###o#o#o#o#o#o#o###.........",
    "........###o#o#o#o#o#o#o###...................................................###o#o#o#o#o#o#o###........",
    ".......###o#o#ooo#o#o#o###.....................................................###o#o#o#ooo#o#o###.......",
    ".......####o#o#o#o#o#o###.......................................................###o#o#o#ooo#o####.......",
    "......####o#ooo#o#o#o####.......................................................####o#o#o#ooo#o####......",
    "......###o#o#o###o#o####.........................................................####o#o#o#o#o#o###......",
    "......####o#ooo#o#o#o###.........................................................###o#########o####......",
    ".....####o#ooo#o#o#o###...........................................................###o#o#o#ooo#o####.....",
    ".....###o#o#o#o###o####...........................................................####o#o#o#o#o#o###.....",
    ".....####o#ooo#o######.............................................................####o#o#ooo#o####.....",
    "....####o#ooo#o#o#o###.............................................................###o#o#o#ooo#o####....",
    "....###o#o#o#o#o#o###...............................................................###o#o#o#o#o#o###....",
    "....####o#ooo#o#o####...............................................................####o#o#ooo#o####....",
    "...####o##oo#o#o####.................................................................####o#o#ooo#o####...",
    "...###o#o###o#o#o###.................................................................###o#o#o#o#o#o###...",
    "...####o#o#o#o#o####.................................................................####o#o#ooo#o####...",
    "..####o#o#o#o#o#o###.................................................................###o#####o#o#o####..",
    "..###o#o#ooo#o#o###...................................................................###o#o#o###o#o###..",
    "..####o#ooo###o####...................................................................####o#o#ooo#o####..",
    "..###o#o#o#o###o###...................................................................###o#o#o#o#o#o###..",
    "..####o#ooo#o#o####...................................................................####o#o#ooo#o####..",
    ".####o#o#o#o#o####.....................................................................####o#o#o#o#o####.",
    ".###o#o#ooo#o#o###.....................................................................###o#o#ooo#o#o###.",
    ".####o#o#o#o#o####.....................................................................####o#o#o#o#o####.",
    ".###o#o#o#o#o#o###.....................................................................###o#o#o#o#o#o###.",
    ".####o##oo#o#o####.....................................................................####o#o#ooo#o####.",
    ".###o#o###o#o#o###.....................................................................###o###o#o#o#o###.",
    "###o#o#o###o#o###.......................................................................###o####oo#o#o###",
    "####o#o#o###o####.......................................................................####o#o###o#o####",
    "###o#o#ooo#o#o###.......................................................................###o#o#ooo#o#o###",
    "####o#o#o#o#o####.......................................................................####o#o#o#o#o####",
    "###o#o#ooo#o#o###.......................................................................###o#o#ooo#o#o###",
    "####o#o#o#o#o####.......................................................................####o#o#o#o#o####",
    "###o#o#ooo#o#o###.......................................................................###o#o#ooo#o#o###",
    "####o#o#o#o#o####.......................................................................####o#o#o#o#o####",
    "###o#o#ooo#o#o###.......................................................................###o#o#ooo#o#o###",
    "####o#o#o#o#o####.......................................................................####o#o#o#o#o####",
    "###o###ooo#o#o###.......................................................................###o###ooo#o#o###",
    "####o###o#o#o####.......................................................................####o###o#o#o####",
    "###o#o#o#o#o#o###.......................................................................###o#o#o#o#o#o###",
    "####o#o#o###o####.......................................................................####o#o#o###o####",
    "###o#o#o#o###o###.......................................................................###o#o#o#o###o###",
    "####o#o#o#o#o####.......................................................................####o#o#o#o#o####",
    ".####o#o#o#o####.........................................................................####o#o#o#o####.",
    ".###o#o#o#o#o###.........................................................................###o#o#o#o#o###.",
    ".####o#o#o#o####.........................................................................####o#o#o#o####.",
    "..####o#o#o####...........................................................................####o#o#o####..",
    "...###########.............................................................................###########...",
    "....#########...............................................................................#########....",
    ".....#######.................................................................................#######.....",
    "........#.......................................................................................#........"
  ] };

  const basket = { x: 0, y: 40, rows: [
    "..................................................#####################..................................................",
    ".......................................###########################################.......................................",
    ".................................#######################################################.................................",
    "............................#################################################################............................",
    ".......................############################o#o#o#o#o#o#o#o#o#o############################.......................",
    "....................###################oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####################....................",
    ".................################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.................",
    "...............#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############...............",
    "............###########o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o###########............",
    "..........#########oo#ooo#ooo#oo##########################################################ooo#ooo#ooo##########..........",
    ".........########o#o#o#o#o#####################################################################o#o#o#o#o########.........",
    ".......#######o#ooo#oo########o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#o#########ooo#ooo#######.......",
    "......#######o#o#o###############o#o#o#o#o#o#########o#############o#########o#o#o#o#o#o###############o#o#o#######......",
    ".....#####ooo#oo######o###ooo#ooo#o###o###o###o###o###o###o#o#o###o###o###o###o###o###ooo#ooo#o###o#######ooo#o#####.....",
    "....#####o#o#o#########o#o#############o#############o#############o#############o###########o#o#o#########o#o#o#####....",
    "...#####ooo#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o####oo#o#####...",
    "...####o#o#######o#######o#####o#######o#####o#######o#####o#######o#####o#######o#####o#######o#######o#######o#o####...",
    "..####ooo#o###ooo#o###o#o#o###o###o###o###o###o###o#o#o###o###o###o###o###o###o#o#o###o###o###o###o###o#o#o###ooo#o####..",
    "..#####o#o#####o#o#############o#############o#############o#############o#############o#############o###o#####o#o#####..",
    ".#####o#ooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#ooo#####.",
    ".######o#o#####o#o#############o#############o#############o#############o#############o#############o###########o######.",
    "######ooo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o######",
    "#######o#o###o#############################################################################################o###o#o#######",
    "########o###ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o#o########",
    ".##########o#o#o####oo##################################################################################oo###o#o########.",
    ".#########ooo#oo###oo########oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########o###oo###o#o#########.",
    ".############o####oo#o#o####o#####################################################################o###oo#o#o############.",
    ".#####o#o########oo#ooo####oooo#####o#######################o###############################oo###o###oo#ooo#####ooo#####.",
    "..#####o#########o#o#o####oo#o#####o#o#o###o#####################################o###o#####o####oo###o#o#######o#o#####..",
    "..########o########oo###ooooo####oooo#o###ooo#o###ooo#o#o#oo###oo#ooo#ooo#o###ooo###oo###oo###ooo#o#o##################..",
    "..#####o################oo#o####oo#o#o###ooo#o###ooo#o###o#o####oo#o###o#o###ooo###oo###oo####oo#o###############o#####..",
    "..#####ooooo###oo##############oooo#o###ooo#o###ooo#o###ooo####oooo###o#o###ooo###o####oooo##o##########o####ooooo#####..",
    "...####o#o#o#o###o#o###########o#o#o###o#o#o###o#o#####o#o####oo#####o#o###o#o###o#o###o#############o#o#####o#o#o####...",
    "...#####o#o#o###o#o#o#o###############ooo#o###ooo####oooo####ooo###oo#o###ooo###o##################oo#o#o#o#o#o#o#####...",
    "...######o#o#o###o#o#o#######################o######oo#o####oo####oo#o###o#########################o#o#o#####o#o######...",
    "...#####o#o#oo##ooo#o###ooo#####o###################o######o######o#####################o#####ooo##oooo#o###ooo#o#####...",
    "....#############o#o#####o#o#ooo#####oo############################################o#####ooo#o#o###o#o#o#############....",
    "....######o#o#o###o#o#o###o#ooooooo##oooo#o#o#o###########################o###ooo#ooo#ooooooo#o#o##oo#o###o#o#oo#####....",
    "....#####o#o#####o#o#o###o#o#o#o#o###o#o#o###oo############o#o###o########oo###ooo#o#o#o#o#o#o#o###o#o#o#####o#o#####....",
    ".....####oo#o####oooo#o#ooo#ooooooo#ooooooo#o#ooooooooooo#ooooo#o#ooooooooooo#ooooo#o#ooooooooo#o#ooo#o######oo#####.....",
    ".....####o#o###################o#o#o#ooo#o#####o#o#o#o#o##oo#o#####o#o#o#o#o##oo#o#o###o#o#o#######o#########o#o####.....",
    ".....#####o#o#o#ooo#######o#o#o#o#oo##ooo#o#o#oooooooooo##ooo#o#o#oooooooooo##ooo#o#o#o#o#o#o#o#######oooo##o#o#####.....",
    ".....######o#####o#o#o#######o#o#o#o###o#o###o#o#o#o#o#o###o#o###o#o#o#o#o#o###ooo###o#o#o#o#######o#o#o#o###o######.....",
    "......####o#o###ooo#oooooo##ooo#o#o#o#ooooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#ooooo#o###ooo#o###ooooooo#oo##ooo####......",
    "......#####o#####o#o#o#o#o###ooo###############o###o###o##oo#o#####o###o###o#############o#o#####o#o#o#o#o###o#####......",
    "......######o#o#o#o#o#o#o###ooooo#o#ooo###o###o#ooooo#o###o###o###o#ooooo#o###o###ooooo#ooooo#o#o#o#o#o#o##oo######......",
    "......###############o#o#o###o#o#o##oooooooooo##oo#o#o##############oo#o#o##oooooooooo#ooo#o###o#o#o###############......",
    ".......####o######o#o#o#ooo#ooo#ooo#oooooooooo##ooo#o#o#oooooooooo##ooo#o#o#oooooooooo#oooo#o###o#o#o#o#o####o####.......",
    ".......####o#o#####o#########ooo#o###o#o#o#o#o###ooo#####o#o#o#o#o###o#o#####o#o#o#o###o#o#o###############o#o####.......",
    ".......#####o#ooo##oo#o###o##oooo#o#ooooooooooo#ooooo#o#ooooooooooo#ooooo#o#ooooooooo#oooooo##o###o#o#o##oo#o#####.......",
    ".......######o#o###o#o#o#######o#o###o#o#o#o#o##oo#o#o###o#o#o#o#o##oo#o#o#o#o#o#o#o###ooo#######o#o#o###o#o######.......",
    "........####ooo#oo#oooo#o#######o###o#o#o#o#o###ooo#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o###o#####o#ooo#o###ooo#o####........",
    "........#######o#o#o#o#o###o#ooo#######o#o#o#####ooo#o#####o###o###o#o#o###o##oo#o#######ooo#o###o#o#####o#######........",
    "........######o#o###o#o#o#o#ooooooooo#ooo#ooo#o###o###o###ooo#o#o#o###o###o##oooo#o#ooooooooo###o#o#o#o#o#o######........",
    "........#####o#######o#o#####o#o#o#oo##ooo#o#o#############o#o###o########o##o#o#o###o#o#o#o#o###o#o#######o#####........",
    ".........#####o#o###ooo#o###ooooooooo##oooo#o#ooooooooooo#ooooo#o#ooooooooo#ooo#ooo#oooooooooo##ooo#o####ooo####.........",
    ".........######o#####o#o#######o#o#o###o#o#o###o#o#o#o#o##oo#o#####o#o#o#o###ooo#o###o#o#o#o#####o#o#####o#o####.........",
    ".........#####o###o#######o#o#o#o#ooo#ooooooo#oooooooooo##ooo#o#o#ooooooooo##oooo#o#ooo#o#o#o##o######o###o#####.........",
    ".........######o###o#o#########o#o#o#o#ooo#o#o#o#o#o#o#o###o#o###o#o#o#o#o###o#o#o###o#o#o#########o#o###o######.........",
    "..........####o#o###ooooooo###ooooo#o##oooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo#ooo#o#ooooo#o#ooooooooo#ooo####..........",
    "..........#####o###o#o#o#o#o##oo#o#########o###o###o###o##oo#o#####o###o#####o########oo#o###o#o#o#o#o###o#####..........",
    "..........######o#o#o#o#o#o#o#ooo#o#o#o###o###o##oooo#o###o###o###ooooooo#o###o###oo##ooo#o###o#o#o#o###o######..........",
    "..........#####o#####o#o#o#o###ooo#o#oooooooooo##o#o#o#############ooo#o#o#ooooooooo#o#o#o###o#o#o#o#####o#####..........",
    "...........#########o#o#ooo#o##oooo#o#ooooooooo#ooo#ooo#ooooooooo##oooo#o#ooooooooooooooooo#ooo#o#o#o#########...........",
    "...........####################o#o#o###o#o#o#o###ooo#o###o#o#o#o###o#o#o###o#o#o#o#o#ooo#o####################...........",
    "...........#####ooo###ooo#o#o#ooo#ooo#ooooooooo##oooo#o#ooooooooo#ooooooo#ooooooooo##oooo#o#o#o#o#o###ooo#####...........",
    "............#####o#####o#o###o#ooo#o#o#o#o#o#o###o#o#o###o#o#o#o###ooo#o#o#o#o#o#o###o#o#o#####o#o#####o#####............",
    "............####oo#####oooo#o###o###o#o#o#o#o#o#ooooooo#o#o#o#o#o##oooo#o#o#o#o#o#o#oo##o#####ooo#o#####o####............",
    "............#####o#######o#o##oo#########ooo###o#ooo#o#####o###o###o#o#o###o###o#########ooo#o#o#######o#####............",
    "............######o#########oooooooooo##o#o#o#o###########ooo#o#############o#o#o#oooooooooo##########o#####.............",
    ".............##################o#o#o#o###o#o###############o#o###############o#o###o#o#o#o##################.............",
    ".............#######o###o#########ooooo##oo#o###ooooooooo#ooo#o#oooooooooo##ooooooo#o###########o###o######..............",
    "..............#########o#o#############o#o#######o#o#o#o###o#####o#o#o#o#o#o#o#############################..............",
    "...............###########o###o############ooooooooooooooooooooooooooooo##################o###o###########...............",
    "................#########################################################################################................",
    ".................########oo#####ooo#o#o##oo#####################################o#o#o#o#o#####o#########.................",
    "..................###########o###o#o#######o###############################o#o#######o#o###o##########...................",
    "....................##############o#o#o###########ooo#o############oo#o#############o#o#############.....................",
    "......................###############o###o#o#o#####o#o#############o#o#####o#o#o#o#o##############.......................",
    "........................###################ooooo##ooo###ooooooooo##oo#o#ooooo###################.........................",
    "..........................####################################################################...........................",
    "..............................############################################################...............................",
    "..................................####################################################...................................",
    ".......................................##########################################........................................",
    "...............................................#########################................................................."
  ] };

  const pins = { x: 5, y: 55, rows: [
    "..........#.........................................................................................#..........",
    "......#########.................................................................................#########......",
    ".....###########...............................................................................###########.....",
    "....######o######.............................................................................#####oo######....",
    "...####ooooooo####...........................................................................####ooooo#o####...",
    "..####ooo#o#o#o####.........................................................................####ooo#o#o#o####..",
    ".####ooooooooo#o####.......................................................................####ooooooooo#o####.",
    ".###ooooooooo#o#####.......................................................................###ooooooo#o#o#####.",
    ".###oooooooooo#o####.......................................................................###oooooooooooo####.",
    ".###o#ooooo#o#o#####.......................................................................###o#ooooo#o#o#####.",
    "###ooooooooo#o#o#o###.....................................................................###ooooooooo#o#o#o###",
    ".###o#ooo#ooo#######.......................................................................###ooo#ooo#o#######.",
    ".###oooooo#ooo#o####.......................................................................####ooooooo#o#o####.",
    ".###o#o#o#o#o###o###.......................................................................###o#o#o#o#o###o###.",
    ".####o#o#o#o#o#o####.......................................................................####o#o#o#o#o#o####.",
    "..############o####.........................................................................############o####..",
    "...####o#o#o#o####...........................................................................####o#o#o#o####...",
    "....#############.............................................................................#############....",
    ".....###########...............................................................................###########.....",
    "......#########.................................................................................#########......",
    "..........#.........................................................................................#.........."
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
    const t=frame%64, down=pulse(t,4,24,31,50);
    const swing=R(4*down*sin(t*PI/16));
    stretch(handle,60,65,1,1-.32*down,swing);
    paint(basket,swing);
    paint(pins,swing);
    return canvas;
  };
})();
return wickerbasket_mono;
},
function(){
const earthenjar_mono = (() => {
  // 壺　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pot = { x: 4, y: 0, rows: [
    ".................................................###############................................................",
    ".........................................###############################........................................",
    "....................................#########################################...................................",
    ".................................################ooooooooooooooo################................................",
    "...............................##########o#o#ooooooooooooooooooooooo#o#o##########..............................",
    ".............................#######oooooooooooo#################oooooooooooo#######............................",
    "............................#####ooooo#o#######o#o#o#o#o#o#o#o###########o#ooo#o#####...........................",
    "...........................####oooooo###o#o#o#o###############o#o#o#o#######oooooo####..........................",
    "..........................####oo#o#############################################o#o#####.........................",
    "..........................###ooooo#############################################ooooo###.........................",
    "..........................#####o#o#############################################o#o#####.........................",
    "..........................#####oooooo#######################################oooooo#####.........................",
    "..........................#######o#o#o#o#################################o#o#o#o#######.........................",
    "..........................####o#####oooooooooooo#################oooooooooooo#####oo###.........................",
    "..........................###o######oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###.........................",
    "..........................####o#oooo#####ooooo###ooooooooooooooo##############o#oooo###.........................",
    "..........................#######o#o#oooo########################################o#o###.........................",
    "..........................####o#ooooooooooooooooo###############o#o#o#o#o#o###o###oo###.........................",
    "..........................###o###o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o###o###########o#o###.........................",
    "..........................####o#ooooooooooo#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#oooo###.........................",
    "..........................#######o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#################o#o###.........................",
    "...........................###o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###..........................",
    "............................#####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o###o###########o###...........................",
    ".............................####oo#o#o#ooo#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####............................",
    "............................#########oo#######oo#o#o#o#o#o#o#o#o######################..........................",
    "..........................#########o###oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###############........................",
    "........................###########o#o#o######oo#o#o#o#o#o#o#o#o#o#######o#o##############......................",
    "......................##########ooo#o#ooooooooooo###############o#o#o#o#ooo#o#o#o###########....................",
    "....................###########o#o#o#o#o#ooooo#o#o#o#o#o#o#o#######o#o#o#o#o###o##############..................",
    "...................########oo###o#ooo#ooo#ooooooooo#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o###o#o########.................",
    ".................########o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###########...............",
    "................########ooo#ooo#ooo#o########oooooooooooooooooooooo#########ooo#o#o#o#o#o#o#######..............",
    "..............#########o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o###################.............",
    ".............#######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o########...........",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########..........",
    "...........######oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o######.........",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.........",
    ".........######oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######.......",
    "........#####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.....",
    "......#####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######....",
    ".....#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################...",
    "....######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#o#o#o#o#o#o#o####...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########..",
    "...#####ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#####..",
    "...####o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####################..",
    "..#####oo#ooo#oooooo##o###ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o###o#o#o#ooo#o#o#o######.",
    "..#####o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o###############.",
    "..####o#ooo#ooooooooooooooooooooo#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooooooooo#o#o###o###o######.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o############################",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o###o###o#####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##################",
    ".#####o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o#######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################",
    "######ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o###o###o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##################",
    "######o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o#######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################",
    "######o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o###o###o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##################",
    "####o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o#######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################",
    "######o#o#ooo#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o###o###o#####",
    "#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##################",
    "######o#o#ooo#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#######",
    "#######o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o############",
    "######o#o#ooo#ooo#o###ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###ooooo###o###o#####",
    ".####o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o#################.",
    ".#####o#o#o#ooo#ooo#ooooooo#o#o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooo#o#o###o###o######.",
    ".######o###o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#######################.",
    ".#####o#o#o#o#o#o#o#o#ooo#ooooooo#oo##o###o#ooooo#ooo#ooo#ooo#ooo#o###o###ooo#ooooooo#o#o#o#o#o###o###o########.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o###o###o###o################..",
    "..####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#####..",
    "..#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############################..",
    "..######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###o#######..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###############...",
    "...#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "...########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############################...",
    "....####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####....",
    "....#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##############....",
    "....######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    ".....########o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######################o#######.....",
    ".....#####o#o#ooo#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo########.....",
    "......#########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#######o#o##########......",
    "......######o#o#o#ooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o###o#####......",
    ".......############o###o#o#o#######o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###############o#o###############.......",
    ".......#####o#o#o#o#o#o#ooooo#o###o###o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooo#o#o#o#o###o######.......",
    "........#############o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o###############o#o###o###o###o##########........",
    "........######o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#######........",
    ".........##############o#o#o###o###o#o#o#o#o###o###o###o###o###o#o#o#o#o###############################.........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "..........###############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o###o###o########..........",
    "...........#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "...........################o#######o###o###o###o###o###o#############################################...........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "............#################o###################################################o###o###o###o######............",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..............####################################################################################..............",
    "...............#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####..............",
    "...............##################################################################o#######o#######...............",
    "................######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####................",
    ".................##########o#######################################################o#o##########................",
    "..................######o#o#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooo#o#o######.................",
    "...................######o###o#o#o#######o###o###o###o###o###o###o###o#######o#o#o###o########..................",
    "....................######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o######...................",
    ".....................################o#o#############################o#o#o###################...................",
    "......................########o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#########....................",
    ".......................######o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o#############.....................",
    ".......................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####......................",
    "........................#######o#o#############################################o#o#######.......................",
    "........................####o#o#ooooo#o###o###o#o#o#o#o#o#o#o#o###o###o#o#ooooo#o#o######.......................",
    "........................#####o###o###o#o#o###o###################o###o#o#o###o###o#######.......................",
    "........................######o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#####........................",
    ".........................######################o#o#o#o#o#o#o#o#o########################........................",
    ".........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "..........................###############o###o###o###o###o###o###o###o###o#############.........................",
    "............................####################o#o#o#o#o#o#o#o#o#####################..........................",
    "..............................######################################################............................",
    "................................##################################################..............................",
    "....................................#########################################...................................",
    "..........................................#############################........................................."
  ] };

  const glaze = { x: 28, y: 41, rows: [
    "..........ooooo",
    "........oooooo.",
    "......ooooooo..",
    ".....ooooooo...",
    "....ooooooo....",
    "...oooooooo....",
    "...ooooooo.....",
    "..oooooooo.....",
    "..ooooooo......",
    ".oooooooo....o.",
    ".oooooooo...ooo",
    ".ooooooo...oooo",
    ".ooooooo...ooo.",
    ".ooooooo..ooo..",
    ".oooooo..oooo..",
    ".oooooo..ooo...",
    "ooooooo...o....",
    "...............",
    "...............",
    ".ooo...........",
    ".ooo...........",
    "ooooo..........",
    "ooooo..........",
    "ooooo..........",
    ".ooo...........",
    ".ooo..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 18, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%68)*PI/34, angle=.088*sin(a);
    rotate(pot,60,107,angle);
    rotate(glaze,60,107,angle,R(7*sin(a+.65)));
    return canvas;
  };
})();
return earthenjar_mono;
},
function(){
const cork_mono = (() => {
  // コルク栓　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cork = { x: 0, y: 3, rows: [
    "...........................................................###.....................................................",
    ".........................................................#######...................................................",
    "........................................................###########................................................",
    ".......................................................###############.............................................",
    "......................................................##################...........................................",
    ".....................................................######o#o#############........................................",
    "....................................................######ooo#ooo############......................................",
    "...................................................######o#o#o#o#o#o##########.....................................",
    "..................................................######ooooooooooooooo#########...................................",
    ".................................................######o#o#o#o#o#o#o#ooo##########.................................",
    "................................................######ooo#ooo#ooo#ooooooooo#########...............................",
    "...............................................######o#o#o#o#o#o#o#ooo#ooo#oo########..............................",
    "..............................................######ooooooooooooooooooooooooooo########............................",
    ".............................................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#########..........................",
    "............................................######ooo#ooo#ooo#ooooooooooooooooooo#########.........................",
    "...........................................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#######........................",
    "..........................................######ooooooooooooooooooooooooooooooooooooo#######.......................",
    ".........................................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#######......................",
    "........................................######ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#oo#######....................",
    ".......................................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o########...................",
    "......................................######ooooooooooooooooooooooooooooooooooooooooooooooo######..................",
    ".....................................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######.................",
    "....................................######ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo######................",
    "...................................######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "..................................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    ".................................######o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "................................######ooo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####.............",
    "...............................######o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..............................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo######...........",
    ".............................######o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "............................######ooo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######..........",
    "...........................######o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "..........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo####.........",
    ".........................######o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "........................######ooo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.......",
    ".......................######o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "......................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo######......",
    "......................#####o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "....................######ooo#ooooooo###ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "...................######o#o#ooooo#o#####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.....",
    "..................######ooooooooooo#####ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o######....",
    ".................######o#o#ooooo#o#####ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######....",
    "................######ooo#ooooooo#o##oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...............######o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...",
    "...............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####...",
    "..............#####o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####..",
    ".............#####ooo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "............#####o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######..",
    "..........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    ".........######o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######.",
    "........######ooo#ooooooo#ooooooooooooooooooo#ooo######oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "........#####o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########.",
    ".......#####oooooooooooooooooooooooooooooooooooo#####oooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####.",
    "......#####o#o#ooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###########",
    ".....#####ooo#ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "....#####o#o#ooooo###o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#############",
    "...#####oooooooo#####oooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..#####o#o#oooo######ooo#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###############",
    ".#####ooo#oooo#####oooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####",
    ".####o#o#ooooo###ooooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#################",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###################",
    "####o#ooo#ooo#ooooooooooooooooooo#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######.",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o####################.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####o##############...",
    "####o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o########....",
    "#####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####o##############.....",
    "####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######......",
    "#####o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####################......",
    "####o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo###o#########.......",
    "#####o##oo#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####################........",
    "####ooo#ooooooooooooooooooooooooooooooooooooooo#ooo##oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######.........",
    "#####ooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o###o###o###o###o#######o#############..........",
    "#####oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo###o#########...........",
    "#####o#o#o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o######oo#o#o#o#o#o#o###o###o###o###o#######o#############............",
    "#####oooo#oooooo##ooooooooooooooooooooooooo#ooo###ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    ".####ooo##oo#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###o###o###o###o#######o#############..............",
    ".####oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o#####...............",
    ".######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###########o#############................",
    "..####ooooo#ooooooooooooo##oooooooooooo###o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#####.................",
    "..#####o#oo##o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#o###o###o####ooo####o#############..................",
    "..#####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###oo##o###o#####...................",
    "...#####oo#o#o#o#o#o#o#ooo#o#o#o#o#o#####ooo#o#o#o#o#o#o#o###o###o###o###o#######o#############....................",
    "...#####ooooo#ooooooooooooooooooooo#####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####.....................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o###o###o###o###o#####################......................",
    "....######ooo#o#o#ooo#ooo#ooo#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oo##o###o######......................",
    ".....######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######################.......................",
    "......####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######........................",
    "......#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#############o############.........................",
    ".......#####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#######o###ooo#o###o######..........................",
    ".......######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#############o############...........................",
    "........#####oooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######oo#o#o#o#o#o#o######............................",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####ooo#####o############.............................",
    "..........#####oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o###o######..............................",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########o############...............................",
    "...........######oooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######................................",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########o############.................................",
    ".............######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo###o######..................................",
    "..............#######o#o#o###o#o#o#o#o#o#o###o###o###o###o#########o############...................................",
    "...............######oo#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#ooo#o#o######....................................",
    "................#######o#o#o###o#o#o#o#o###o###o###o###o######################.....................................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o###o##oo###o######......................................",
    "..................#######o#o#o###o#o#o###o###ooo#o###o#######################......................................",
    "...................######oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................",
    "....................#######o#o#o#o#####o###o###o###o#######################........................................",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######.........................................",
    ".......................######o#o#o###o###o###o###o#######################..........................................",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........................................",
    ".........................##########o###o###o###########################............................................",
    "..........................########o#o#o#o#o#o#o#o#o###o###o###o#######.............................................",
    "............................#########o###o###o#######o###############..............................................",
    ".............................#########o#o#o#o#o#o#o#o#o#o#o#o#######...............................................",
    "...............................############o#######################................................................",
    ".................................#############o###o###o###o#######.................................................",
    "...................................##############################..................................................",
    ".....................................###########################...................................................",
    ".......................................########################....................................................",
    ".........................................####################......................................................",
    "............................................##############.........................................................",
    "...................................................#..............................................................."
  ] };

  const head = { x: 39, y: -3, rows: [
    "...........................#####.....................................................",
    "......................################...............................................",
    "...................######################............................................",
    ".................###########################.........................................",
    "...............###############################.......................................",
    ".............###########o#o#o#o#o#o#############.....................................",
    "............########oooooooooooooooooooo##########...................................",
    "...........#######o#o#o#o#o#o#o#o#o#o#o#o#o#########.................................",
    "..........######ooooooooooooooooooooooooooooo#########...............................",
    ".........#######o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#########.............................",
    "........######ooooooooooooooooooooooooooooooooooo########............................",
    ".......#######o#o#o#ooooooooooooooooooooo#o#o#o#o#o#######...........................",
    "......#####ooooooooooooooooooooooooooooooooooooooooo########.........................",
    ".....#####o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o########........................",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooo#######.......................",
    "....######o#o#ooooooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#o######......................",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooo#######....................",
    "...#####o#o#oooooooooooo##ooooooooooooooooooooooooooo#o#o#o#######...................",
    "..#####oooooooooooooooooo#oooooooooooooooooooooooooooooooooo#######..................",
    "..####o#o#o#ooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######.................",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######................",
    ".#####o#o#o#ooooooooooooooooooooooooo##oooooooooooooooooo#o#o#o#######...............",
    ".####ooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooo#####...............",
    ".#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#oooooo##ooo#ooo#ooo#ooo#o#o#o#o######..............",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######............",
    "#####oooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "######o#o#o#o#oo######ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####...........",
    "####ooooooooooooo#####oooooooooooo##oooooooooooooooooooooooooooooooooo#####..........",
    "####o#o#o#o#o#ooooo####ooooooooooooooooooooooooooooooo##ooooooooo#o#o#o#####.........",
    "####ooooooooooooooooo#ooooooooooooooooooooooooooooooo#####ooooooooooooo#####.........",
    "######o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo#o#o#o######........",
    "#####ooooo#o#ooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooo####........",
    "######o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooo#oooooooooo#o#o#####.......",
    "#####ooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "######o#o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######......",
    ".####ooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.....",
    ".#####oooooo#oooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooo####.....",
    ".#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo#ooo#ooo#ooo#ooo#o######....",
    "..####oooooo#o#oooooooooooooooooooooooooooooooo#####ooooooooooooooooooooooooo####....",
    "..######o#o#o#o#o#o#o#ooo##oooooooooooooooooooooo####oooooooooooooooooooo#o#o#####...",
    "..#####ooooo#o#ooooooooo#####oooooooooooooooooooooo#oooooooooooooooooooooooooo####...",
    "...#####o#o#o###o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######..",
    "...#####oooooo#oooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "...#####o#o#o#o#o#o#o#o#o#ooo###oooooooooooooooooooooooooooooo##ooooooooo#o#o#o####..",
    "....#####ooooo#o#ooooooooooooo#oooooooooooooooooooooooooooooo#####ooooooooooooo#####.",
    "....######o#o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######oo#ooo#o#o#o#####.",
    ".....####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooo####.",
    ".....#####o#o#o#o#o#o#o#o#o#o#oooooo##oooooooooooooooooooooooooooo###oo#o#o#o#o#####.",
    "......####oooooo#o#oooooooooooooooooo###ooooooooooooooooooooooooooo#oooooooooooo#####",
    "......######o#o#o###o#o#o#o#o#o#o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######",
    ".......#####oooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooo#####",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#####o#o#o####",
    "........#####ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo####",
    ".........#####o#o#o#o###o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo#o#o#o####",
    ".........#####oooooooo#o#oooooooooooooooooooooooooooooo##oooooooooooooooooooooooo####",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooo##ooooooooooo#o#o#o#o#o#o####",
    "..........######oooooooo#o#oooooooooooooo##oooooooooooooooooooooooooooooooooooooo####",
    "...........#####o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o####",
    "............#####ooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o####",
    "..............#####ooooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooo####",
    "..............######o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "...............######ooooooooooo#o#o#ooooooooooooooooo##oooooooooooooooooooooooo#####",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####.",
    ".................######ooooooooooo#o#o#o#ooooooooooooo#####ooooooooooooooooooooo####.",
    "..................######o#o#o#o#o#o#o###o###o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#####.",
    "...................######ooooooooooooo#o#o#o#ooooooooooooo#oooooooooooooooooooo####..",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o######..",
    ".....................#######oooooooooooooo#o#o#o#o#o#ooooooooooooooooooooooooo#####..",
    "......................########o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#####...",
    "........................#######ooooooooooooooooooo#o#oooooooooooooooooooooooo#####...",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    "..........................########ooooooooooooooooooooooooooooooooooooooooo#####.....",
    "............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    ".............................#########ooooooooooooooooooooooooooooooooooo######......",
    "...............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "................................##########oooooooooooooooooooooooooooo#######........",
    "..................................############o#o#o#o#o#o#o#o#o#o#o#########.........",
    ".....................................############ooooooooooooooo##########...........",
    ".......................................##################################............",
    ".........................................##############################..............",
    "...........................................##########################................",
    "...............................................###################...................",
    "...................................................###########......................."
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
    const t=frame%56, force=pulse(t,2,17,24,38)-.21*pulse(t,37,42,44,49);
    const sx=1-.12*force,sy=1-.1*force;
    stretch(cork,60,60,sx,sy);
    stretch(head,60,60,sx,sy);
    return canvas;
  };
})();
return cork_mono;
}
]);
