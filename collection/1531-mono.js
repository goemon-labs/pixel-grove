window.pixelBatch("1531-mono",[
function(){
const pocketlighter_mono = (() => {
  // ライター　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shell = { x: 33, y: 25, rows: [
    ".....#############################.....................",
    "...#################################...................",
    "..###################################..................",
    ".#####################################.................",
    ".####ooooooooooooooooooooo#o#o###o####.................",
    "####ooooooooooooooooooooooooooooo######................",
    "####oooooooooooooooooooooo#o#o#o#o#####................",
    "####o#ooooo#ooo#o#o#o#o#o#o#o##########................",
    "####oooooooooooooooooooooo#o#o###o#####................",
    "####o#ooooo#ooo#o#o#o#o#o#o#o##########................",
    "####oooooooooooooo###ooooo###o#o#o#####................",
    "####o#ooooo#ooo#o#####o#o##############................",
    "####ooooooooooooo#####ooo########o#####................",
    "####o#ooooo#ooo#o#####o#o##############................",
    "####ooooooooooooo#####ooo######o#o#####................",
    "####o#ooooo#ooo#o#####o#o##############................",
    "####ooooooooooooo#####ooo########o#####................",
    "####o#ooooo#ooo#o#####o#o##############................",
    "####ooooooooooooo#####ooo######o#o#####................",
    "####o#ooooo#ooo#o#####o#o##############................",
    "####ooooooooooooo#####ooo########o#####................",
    "####o#ooooo#ooo#o#####o#o##############................",
    "####ooooooooooooo#####ooo######o#o#################....",
    "####o#ooooo#ooo#o#####o#o############################..",
    "####ooooooooooooo#####ooo########o####################.",
    "####o#ooooo#ooo#o#####o#o#############################.",
    "####oooooooooooooooooooooooooo#o#o#####o#o#o#o#o#o#####",
    "####o#ooooo#ooo#o#o#o#o#o#o#o##########################",
    "#####################################o#o#o#o#o#o#o#####",
    "#######################################################",
    "#####################################o#o#o#o#o#o#o#####",
    "#######################################################",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#######################################################",
    "#######################################################",
    "#######################################################",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o####",
    "#####o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o######",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################",
    ".####o###########################################o####.",
    ".#####################################################.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..############o#o#o#o#o#o#o#o#o#o#o##################..",
    "...#################################################...",
    "....###############################################....",
    "......###########################################......",
    "........#######################################........"
  ] };

  const button = { x: 63, y: 37, rows: [
    "....###################....",
    "..#######################..",
    ".#########################.",
    ".#########################.",
    "###ooo#ooo#o#o#o#o#o#o#o###",
    "###########################",
    "###o#o#o#o#o#o#o#o#o#o#o###",
    "###########################",
    "###o###o###o###o###o###o###",
    "###########################",
    "###o#o#o#o#o#o#o#o#o#o#o###",
    ".#########################.",
    ".#########################.",
    "..#######################..",
    "....###################...."
  ] };

  const flint = { x: -14, y: -14, rows: [
    "..............#..............",
    "........#....###....#........",
    ".......###..#####..###.......",
    "......#################......",
    ".....###################.....",
    "......#########o#######.#....",
    "....#######o#o#o#o########...",
    "...#######o#o###o#o########..",
    "..#######o#o#o#o#o#o########.",
    ".######oo#oo######o#o######..",
    "..#####o#o#########o#o####...",
    "...###o#o####ooo####o#o###...",
    "..#####o####oooo#####o#####..",
    ".#####ooo##oooooo###o#oo####.",
    "###########ooo#o#############",
    ".#####o#o##oooo#o###o#o#####.",
    "..#####o#####o#o#####o#####..",
    "...###ooo#####o####oo#o###...",
    "..#####o#o#########o#o#####..",
    ".#######o#o#######o#o#######.",
    "..#######o#o#o#o#o#o#######..",
    "...#######ooo##oo#oo######...",
    "....#######o#o#o#o#######....",
    "......#################......",
    "......##################.....",
    ".......################......",
    "........###.#####..###.......",
    ".........#...###....#........",
    "..............#.............."
  ] };

  const flame = { x: 37, y: -12, rows: [
    ".................#...........",
    "................###..........",
    "...............#####.........",
    "..............#######........",
    ".............########........",
    ".............###o####........",
    "............###oo####........",
    "...........####ooo###........",
    "...........###o#o####........",
    "..........###ooooo####.......",
    ".........#####ooo#####.......",
    ".........###ooooooo###.......",
    "........####o#o#o#o###.......",
    ".......####oooooooo####......",
    ".......###ooo#ooo#o####......",
    "......####oooooooooo###......",
    ".....#####o#o#o#o#o#####.....",
    ".....####oooooooooooo###.....",
    ".....###o#ooooooo#ooo###.....",
    "....####ooooooooooooo####....",
    "....####o#o#ooooo#o#o####....",
    "...####o#ooooooooooooo####...",
    "...###o#o#ooooooo#ooo#o###...",
    "..#####ooooooooooooooo#####..",
    "..####o#o#ooooooooo#o#o####..",
    ".####ooo#ooooooooooooo#o###..",
    ".#####o#o#ooooooooooo#o#####.",
    ".###oo#ooooooooooooooo#o####.",
    ".###o#o#o#ooooooooooo#o#o###.",
    "#####ooo#ooooooooooooo#o#####",
    "####o#o#o###o###o#ooo#o#o####",
    "####oo#o#o#o#o#o#o#o#o#oo####",
    "######o###o###o###o###o#o####",
    "#####o#o#o#o#ooo#o#o#o#o#####",
    "####o###o##ooooooo##o###o####",
    ".####o#o#ooooooooooo#o#o####.",
    ".#####o##ooooooooooo##o#####.",
    "..###o#o#ooooooooooo#o#o###..",
    "..######o##ooooooo##o#####...",
    "...######o#o#ooo#o#o#####....",
    "....######o###o###o#####.....",
    ".....##################......",
    ".......###############.......",
    "........############.........",
    "...........######............"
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
    const t=frame%56,f=(t+18)%56;
    const down=pulse(f,5,10,35,39),heat=pulse(f,8,12,34,40);
    paint(shell);
    paint(button,0,R(6*down));
    rotate(flint,0,0,1.7*down,70,33);
    if(heat>0){
      const wave=sin(t*PI/4);
      stretch(flame,51,29,.83+heat*.16,heat*(.71+.11*wave),R(2*wave));
    }
    return canvas;
  };
})();
return pocketlighter_mono;
},
function(){
const funnel_mono = (() => {
  // じょうご　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const funnel = { x: -2, y: 2, rows: [
    "................................................#############..................................................................",
    ".......................................###############################.........................................................",
    "..................................#########################################....................................................",
    "..............................#################################################................................................",
    "...........................##################oooooooooooooooooooo#################.............................................",
    "........................#############ooooooooooooooooooooooooooooooooooo#############..........................................",
    "......................###########ooooooooooooooooooooooooooooooooooooooooooo###########........................................",
    "....................##########ooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooooooo##########......................................",
    "..................########oooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#########....................................",
    "................########ooooooooooooo#ooo#ooo#oo##############ooo#ooo#ooo#ooo#ooo#oo#########..................................",
    "..............#######ooooooooo#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#########................................",
    ".............######oooooooo#ooo#ooo#############o#o#o#o#o#o#o#############o#ooo#ooo#ooo#o#######...............................",
    "............######oooooo#o#o#o#################################################o#o#o#o#o#o#######..............................",
    "...........#####ooooooooo#oo########o#########o#o#o#o#o#o#o#o#o#########o#########ooo#ooo#oo######.............................",
    ".........######ooooo#o#o#o#########################################################o#o#o#o#o#o######...........................",
    "........######ooooo#ooo#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#ooo#ooo######..........................",
    ".......######ooooo#o#o#################################################################o#o#o#o#o######..#######................",
    ".......####oooooo#oo####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####ooo#ooo###################...........",
    "......####oooo#o#o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o####################.........",
    ".....####oooooo#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#####o#o#o#o#########.......",
    "....#####ooo#o#o###o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o####ooooooooooo#######.....",
    "....####ooooo#o#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo###o#o#o#o#o#ooo######....",
    "...#####oooo#o#######o###ooooooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#####o#o#o#o#o#o#ooo####...",
    "...####oooo#oo##o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo####o###########ooo####..",
    "..#####ooo#o###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#############o#o###..",
    ".#####ooo#ooo##oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo###################o#o###.",
    ".#####oooo#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o##########.########o####.",
    "######ooooo###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo######........#####o####",
    "######oooo#o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######.........#####o###",
    "######ooo#oo##ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o######........#####o####",
    "######oooo#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o##########.########o####.",
    "######ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo##################o#o###.",
    ".######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#################o#o###..",
    ".######oo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#oo##o###o###o###o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#################o#o####..",
    ".########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o#o#o#o#o#o#o####...",
    ".#######ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#oooo####o###o###o###o####oo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o#######o#o#o#o#o######....",
    ".########o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#######o#o#o#o########.....",
    ".#########ooo#ooo###ooooooooooooooooooooooooo#####o###o###o#####ooooooooooooooooooooooooo###o#ooo#o#########o#o#########.......",
    ".##########o#o#o#o#####o#o#o#o#o#o#o#o#o#o#ooo#################ooo#o#o#o#o#o#o#o#o#o#o#####o#o########################.........",
    "..##########ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo##############oooooo#ooo#ooo#ooo#ooo#o####oo#ooo#o###################...........",
    "..###########o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#ooo#o#####o#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o###################................",
    "...#####o#####ooo#ooo#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooo#o#o#o#####o#####.....................",
    "....#####o###########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#################......................",
    ".....#####o#####o#o#o#o#ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######oo#ooo#o#o#o############......................",
    "......#####o#############o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o####################.......................",
    "......######o#######o#o#o#ooo#ooo#o#############ooooooooooooo#############ooo#ooo#o#o#o#o#######o######........................",
    ".......######o#################o#o#o#o#o#############################o#o#o#o#o########################.........................",
    "........######o#oo######o#o#o#o#ooo#ooo#ooo#ooo##############oo#ooo#ooo#ooo#o#o#o#o#o#######o#########.........................",
    ".........######o##oo###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###########..........................",
    ".........#######o#oooo########o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#########o#o#o#o#####...........................",
    "..........#######o##ooo################################################################o###########............................",
    "...........#######o#ooooo#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o###o#####.............................",
    "............#######o#oooo##o###################################################o#####o###########..............................",
    ".............#####o#o#ooooo#o#o#oo##########################################o#o#o#o#o#o#o#o######..............................",
    "..............#######o#oooo##o###o#o#o##########################################################...............................",
    "...............#####o#o#ooooo#o#ooooooooooo#ooo###############o#o#o#o#o#o#o#o#o#o###o###o######................................",
    "................#######o#ooo###o##oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##############.................................",
    "................######o#o#ooo#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######..................................",
    ".................########o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################...................................",
    "..................######o#o#ooo#o#ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###o######....................................",
    "...................########o#ooo###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############.....................................",
    "....................######o#ooooo#o#ooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######.....................................",
    ".....................########ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################......................................",
    "......................######o#ooooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######.......................................",
    "......................#########ooooo##oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########........................................",
    ".......................#######o#ooooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#######.........................................",
    "........................#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###########..........................................",
    ".........................#######o#ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#######...........................................",
    "..........................#####o###ooooo#ooo#ooo#o#o#o#o#o#o#o#o###o###o###########............................................",
    "...........................#####o#o#ooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#####.............................................",
    "............................#####o###ooooo#o#o#o#o#o#o#o#o#o#o#o#####o############.............................................",
    "............................######o#o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o########..............................................",
    ".............................######o###ooooo#ooo#o#o#o#o#o#o#o#o###o############...............................................",
    "..............................######o#o#ooooooooooooooooo#ooo#o#o#o#o#o#o######................................................",
    "...............................######o###ooo#o#o#o#o#o#o#o#o#o################.................................................",
    "................................######o#o#ooooooooo#ooo#o#o#o#o#o#o#o########..................................................",
    ".................................######o###ooooo#o#o#o#o#o#o#o#o###o########...................................................",
    "..................................######o#o#ooooooooooooo#ooo#o#o#o#o######....................................................",
    "..................................#######o###ooo#o#o#o#o#o#o###############....................................................",
    "...................................#####o#o#ooooooo#ooo#o#o#o#o#o###o#####.....................................................",
    "....................................#######o##oooo#o#o#o#o#o###o#########......................................................",
    ".....................................#####o#o#ooooooooooo#ooo#o#o#o#####.......................................................",
    ".....................................##########ooooo#o#o#o#o############.......................................................",
    "......................................####o#o#o#o#o#ooo#o#o#o#o#o######........................................................",
    "......................................#####o###o#ooo###o###o###########........................................................",
    "......................................######o#o#ooooooooo#o#o#o#o######........................................................",
    "......................................#######o###ooo#o#o#o#############........................................................",
    "......................................######o#o#ooooooo#o#o#o#o#o######........................................................",
    "......................................#####o###o#ooo#o#o#o#o###########........................................................",
    ".......................................#####o#o#ooooooooo#o#o#o#o######........................................................",
    ".......................................######o###ooo#o#o#o#############........................................................",
    ".......................................#####o#o#ooooooo#o#o#o#o#o######........................................................",
    ".......................................####o###o#ooo#o#o#o#o###########........................................................",
    ".......................................#####o#o#ooooooooo#o#o#o#o#####.........................................................",
    ".......................................######o###ooo#o#o#o############.........................................................",
    ".......................................#####o#o#ooooooo#o#o#o#o#o#####.........................................................",
    ".......................................########o#ooo#o#o#o#o##########.........................................................",
    ".......................................#####o#o#ooooooooo#o#o#o#o#####.........................................................",
    ".......................................######o###ooooo#o#o############.........................................................",
    ".......................................#####o#o#ooooooo#o#o#o#o#o#####.........................................................",
    ".......................................########o#ooooo#o#o#o##########.........................................................",
    "........................................####o#o#ooooooooo#o#o#o#o#####.........................................................",
    "........................................#####o###ooooo#o#o############.........................................................",
    "........................................####o#o#ooooooo#o#o#o#o#o#####.........................................................",
    "........................................#######o#ooooo#o#o#o##########.........................................................",
    "........................................####o#o#ooooooooo#o#o#o#o#####.........................................................",
    "........................................#####o###ooooo#o#o############.........................................................",
    "........................................######o#ooooooo#o#o#o#o#o#####.........................................................",
    "........................................#######o#ooooo#o#o#o##########.........................................................",
    "........................................######o#ooooooooo#o#o#o#o#####.........................................................",
    "........................................#####o###ooooo#o#o###########..........................................................",
    "........................................######o#ooooooo#o#o#o#o#o####..........................................................",
    "........................................#######o#ooooo#o#o#o#########..........................................................",
    ".........................................#######ooooooooo#o#o#o#o####..........................................................",
    ".........................................####o#####o#o#o#o###########..........................................................",
    ".........................................#####o#ooo#######o#o#o#o####..........................................................",
    ".........................................######o#ooo#o#o#o#o#########..........................................................",
    ".........................................#####o#ooooooooo#o#o#o######..........................................................",
    ".........................................####o###o#o#o#o#o##########...........................................................",
    "..........................................######ooo#ooo#o#o#########...........................................................",
    "..........................................#########################............................................................",
    "...........................................#######################.............................................................",
    ".............................................###################...............................................................",
    "...............................................###############.................................................................",
    "..................................................########....................................................................."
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
    const a=frame%52*PI/26;
    rotate(funnel,52,62,.08*sin(a));
    const x=52+R(36*cos(a)),y=30+R(15*sin(a));
    stroke(x-3,y,x+3,y,1,'o');
    dot(x,y-2,'o');
    return canvas;
  };
})();
return funnel_mono;
},
function(){
const teabag_mono = (() => {
  // ティーバッグ　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const filter = { x: 2, y: 4, rows: [
    ".......................##########################################......................",
    ".....................##############################################....................",
    "....................################################################...................",
    "...................##################################################..................",
    "..................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.................",
    ".................######oooooooooooooooooooooooooooooooooooooooooo######................",
    "................######oo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####................",
    "...............######oooo#ooooooooooooooooooooooooooooooooooo#ooo#o#####...............",
    "..............######oo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####..............",
    ".............######oooo#ooooooooo####################oooooooooo#ooo#o#####.............",
    "............######oo#o#o#ooo#ooo######################oo#ooo#ooo#o#o#o#####............",
    "............#####oooo#ooo#ooo#oo##oooooooooooooooooo##ooo#ooo#ooo#ooo#######...........",
    "...........#####oo#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o###ooo#ooo#o#o#o#o#######..........",
    "..........#####oooo#ooo#oooooooo##o#ooo#ooo#ooo#ooo###ooooooooooooo#oooo#####..........",
    ".........#####oo#o#o#o#o#ooo#ooo######################oo#ooo#ooo#o#o#o#o######.........",
    "........######ooo#ooo#ooooooooooo####################oooooooooooo#ooo#oooo#####........",
    ".......######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.......",
    "......######ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooo#####......",
    ".....######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.....",
    ".....#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######....",
    "....#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####....",
    "...#####ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#ooo#####...",
    "..#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####..",
    ".#####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####.",
    ".####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####.",
    "####ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####",
    "####ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "...##################################################################################..",
    "....#################################################################################..",
    ".....###############################################################################...",
    "......############################################################################.....",
    "........########################################################################......."
  ] };

  const leaves = { x: 17, y: 63, rows: [
    "...........ooo#o.......................................",
    "..........o#o#o#o#o#...................................",
    ".........o#o#o#o#o#o#o...#........................o....",
    "........##o#o#o#ooo#o#o#####o#o............#o#o.oooo...",
    "....oo#####ooo#ooooooo#####ooo#oo.....##.o#ooo#oooo....",
    "...#o#####o#o#o#ooooo#####o#o#o#o#o..#####o#o#ooooo....",
    "..#o#####o#o#o#ooooooo##oo#o#o#o#o#o#o#####o#o#ooo#o#..",
    ".#o#ooooo#o#####o##oo#o#####o#####o#o#o#####o#####o#o#o",
    "oo#ooooooo##########oo######o######ooo#oo###o######ooo#",
    ".#o#ooooo#o#########o#o#####o#####o#o#o#o#########o#o#o",
    ".o#ooooo#o#ooo#####o#o#ooo#o#ooooo#o#o#o#####ooooo#o#o#",
    ".###o#o#o###o#o###o#o#o###o#o#oooo####o#####o#o#o#o#o#o",
    ".####o#o#####o#ooo#o#o#####o#o#oo####o#o##oo#ooo#o#o#o#",
    ".#####o#######o###o###o#######o#######o#o#o#oooo##o###o",
    ".ooo###########o#o#o#o#ooo###o#oo##o#o#o#o#o#ooooo#o#o#",
    ".#o#o#o#######o#ooooo#o#o#o#o#o#ooooo#o#####o#ooooo#o#o",
    ".ooooo#o#######ooooooo#o#o#####ooooooo#######oo#oo#o#o#",
    ".oooo#o#######o#oooo##o#######o#oooo##o###########o###o",
    "oooo#o#o#ooo#o#ooooo#o#o#####o#ooooo#o###o#o#####o#o#o#",
    ".oo#o#o#o###o#o#o###o#o#o###o#o###o#o#####o#####o#o#o#o",
    ".ooo#o#o#####o#o####oooo#ooo#o#####o#######o##oo#o#o#o#",
    ".#o###o#######o####oooo###o###o#############o#o###o###o",
    ".o#o#o#o#ooo###o#ooooo#o#o#o#o#oo######oo##o#o#o#o#o#o#",
    ".#####o#o#o#o#o#o#####o#o#####o#oo##o#####o#ooooo#o#o#o",
    ".######o#o#o###########o#######ooooo#######ooooooo#o#o#",
    ".#####o###o###########o#######ooooo#######o#oooo##o###o",
    ".ooooo#o#o#####o#ooooo#o#ooo#ooooo#o#ooo#o#oo##o#o#o#o#",
    ".#ooo#o#o#o###o#ooo#o#o#####o#ooo#o#o###o#o####oooo#o#o",
    ".ooooo#o#o#ooo#ooooo#o#######ooo#o#o#####o#o##oooo#o#o#",
    ".#oooo####o###o##oooo#o#######o###o#######o##oooo#o###o",
    ".o#oo####o#o#o#o#ooooo#######o#o#o#o#ooo###o#ooooo#o#o#",
    ".#o#####o#o#####o#o#o#o#####o#####o#o#o#o###o#####o#o#o",
    ".o#ooooo#o###########o#############o#o#o###########o#o#",
    ".##oooooo##############################################",
    ".o#ooooo#o#ooo#####o#o#ooo#o#ooooo#o#o#####o#ooooo#o#o#",
    ".###o#o#o###o#####o#o###o###o##oo###o#######o###o###o##",
    ".o#o#o#o#####o#ooo#o#o#o#o#o#ooooo#o#o#ooo#o#o#o#o#o#o#",
    ".##############################oooo####################",
    ".o#o#o#o#ooo###o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o.",
    ".###o###o###o###o###o###o###o###o#o#o###o###o###o###o.."
  ] };

  const label = { x: 89, y: 50, rows: [
    "..........##################..........",
    ".........####################.........",
    "........######################........",
    ".......####o#o#o#o#o#o#o#o#####.......",
    "......####o#o#o#o#o#o#o#o#o#####......",
    ".....####o#o#o#o#o#o#o#o#o#o#####.....",
    "....####o#ooooooooooooooooo#o#####....",
    "...####o#ooo#o#o#o#o#o#o#o#o#o#####...",
    "..####o#ooo#o#o#o###o#o#o#o#o#o#####..",
    ".####o#o#o#o#o#o#####o#o#o#o#o#o#####.",
    "####o#o#o#o#o#o###o###o#o#o#o#o#o#####",
    "###o#o#ooo#o#o###ooo###o#o#o#o#o#o####",
    "####o#ooo#o#o###ooooo###o#o#o#o#o#####",
    "###o#ooo#o#o#o###ooo###o#o#o#o#o#o####",
    "####o#o#o#o#o#o###o###o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o###o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#########################o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######################################",
    ".####################################.",
    "..##################################..",
    "...################################..."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,a=sin(t*PI/27),lag=sin((t-7)*PI/27);
    const dx=-R(2*a),dy=R(lag*5);
    rotate(filter,45,16,.065*a);
    rotate(leaves,45,16,.085*a,0,R(2*lag));
    for(const [r,c] of [[3,'#'],[1,'o']]){
      stroke(45,15,69,6,r,c);
      stroke(69,6,88+dx,14,r,c);
      stroke(88+dx,14,107+dx,62+dy,r,c);
    }
    rotate(label,107,62,.13*lag,dx,dy);
    return canvas;
  };
})();
return teabag_mono;
},
function(){
const hardhat_mono = (() => {
  // 作業用ヘルメット　12fps・50コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const helmet = { x: 0, y: 13, rows: [
    ".......................................................#########.............................................................",
    ".................................................#####################.......................................................",
    ".............................................############################....................................................",
    "..........................................#################################..................................................",
    "........................................###########oooooooooooooooooo########................................................",
    "......................................#########o#ooooooooooooooooooooooo#######..............................................",
    ".....................................#######oooooooooooooooooooooooooooooo######.............................................",
    "....................................#######ooooooooooo#o#o#o#o#o#o#o#ooooooo#####............................................",
    "..................................######oooooooooooooooooooooooooooooooooooooo####...........................................",
    "................................#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####..........................................",
    "..............................######oooooooooooooooooooooooooooooooooooooooooooo####.........................................",
    "............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###........................................",
    "..........................########ooooooooooooooooooooooooooooooooooooooooooooooooo###.......................................",
    "........................#########o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###......................................",
    ".......................#########oooo########################ooooooooooooooooooooooooo###.....................................",
    "......................#########################################o#o#o#o#o#o#o#o#ooooo#####....................................",
    ".....................#######oo########oooooooooooooooooooo########oooooooooooooooooooo####...................................",
    "...................#######ooooo###oooooooooooooooooooooooooooo#######o#o#o#o#o#o#ooooo#####..................................",
    "..................#######oooooooooooooooooooooooooooooooooooooooo####oooooooooooo#oooooo###..................................",
    ".................########ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#ooo#o####.................................",
    ".................#####ooooooo#oooooooooooooooooooooooooooooooooooooo####ooooooooooo#ooooo####................................",
    "................#####ooooooo#o#ooooooooooooooooooooooooooooooooooooooo#####o#o#o#o##oooo#o###................................",
    "...............#####ooooooo#oooooooooooooooooooooooooooooooooooooooooooo###oooooooo#oooooo####...............................",
    "..............#####o#ooo#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#o#o#o#ooo#o####...............................",
    ".............######oooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooo###oooooooo#ooooo####..............................",
    ".............######ooo#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#ooo#####o#o#o#ooooo#o####.............................",
    "............#####oooooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo####.............................",
    "...........######o#o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o#ooo#o#####............................",
    "...........#####ooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooo#ooooo#####...........................",
    "..........#####ooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#o#o##oooo######...........................",
    "..........####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo#oooooo#####..........................",
    ".........######o#o#ooooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####..........................",
    ".........####oooo#ooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooo#oooo######.........................",
    "........#####o#o#ooooo#o#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo##o#o#o#o#o#o######.........................",
    "........####ooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo#ooooo######........................",
    ".......######o#o#ooo#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######........................",
    ".......####oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooo#######.......................",
    ".......####ooo#ooooo#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#o########.......................",
    "......#####oooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo#oooo#######......................",
    "......#####o#o#ooo#o#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######......................",
    ".....#####ooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###oooo#oooo#######......................",
    ".....######o#ooooo#o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o###o#o########.....................",
    ".....####oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooo########.....................",
    "....#####o#o#ooo#o#o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o####.....................",
    "....######ooooooo#ooooooooooooooooooooo###oooooooo###oooooooo###ooooooooooooo#ooo#ooo###ooooooooo########....................",
    "....#####o#o#ooo#o#ooooooo#ooooooo#ooo#####ooo#oo######ooo#o#####o#ooo#ooo#o#o#o#o#o#o###o#o#o#o#########....................",
    "....####ooo#ooooooo#ooooooooooooooooo#######oooo#######oooo#######oooooooooooooooooooo##ooooo#ooo###o####....................",
    "...######o#ooooo#o#o#ooo#o#ooo#o#o#o#########o#o#######o#o#########o#o#o#o#o#o#o#o#o#o###o#o###o###o######...................",
    "...#####o#ooooooo#ooooooooooooooooooo#######oooo#######oooo#######ooooooo#ooo#ooo#ooo####oooo#ooo###o#####...................",
    "...######o#ooooo#o#o#o#ooooooo#ooo#oo#######oo#o#######ooo#########ooo#o#o#o#o#o#o#o#o###o#o#o#o#####o####...................",
    "...#####ooo#ooo#ooo#ooooooooooooooooo#######oooo#######oooo#######ooooooooooooooooooooo###ooo#ooo###o#####...................",
    "...####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#########o#o#######o#o#########o#o#o#o#o#o#o#o#o#o#####o#o#o###########..................",
    "...####oo#ooooooo#ooooooooooooooooooo#######oooo#######oooo#######ooo#ooo#ooo#ooo#ooo#o###ooooooo###o######..................",
    "...####o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#####ooo#oo######ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#####..................",
    "..#####oooooooo#ooo#ooooooooooooooooooo###oooooooo###oooooooo###oo#########################################..................",
    "..#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#ooooooo#o#ooooo#############################################................",
    "..#####oo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooo#################################################..............",
    "..#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############............",
    "..######ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooo########oooooooooooooooooooooooooooooooooooooooo##########..........",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########........",
    "..######o#ooo#ooo#ooo#ooo#ooo###############################o#ooo#oooooooooooooooooooooooooooooooooooooooooooo########.......",
    "..#########################################################o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o########.....",
    ".#######################################################oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....",
    ".####################################################o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o########...",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#####..",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################################################o#####",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################################.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o########################################################.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o##########################################################..",
    "#####o#o###########################################o#o#o#o#o#o############################################################...",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oo#ooo#o###o###o###o###o###o###o###o###o###o#######.....",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################################################.......",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o###o###o###o###o###o###o###o###o##################........",
    "#####################################################################################################################........",
    ".###########################################################o###o###o###o###o#######################################.........",
    ".#################################################################################################################...........",
    "..####################################################o###o###o#############################################.................",
    "..###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################################################............................",
    "...#####o###o###o###o###o###o###o###o###o###o###o###o###o#############################.......................................",
    "...#######################################################################...................................................",
    "....######o###o###o###o###o###o###o###o###o###o###o################..........................................................",
    ".....###########################################################.............................................................",
    "......#######################################################................................................................",
    ".......###################################################...................................................................",
    ".........##############################################......................................................................",
    "...........#########################################.........................................................................",
    ".............####################............................................................................................"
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%50,nod=pulse(t,3,14,19,28)-.22*pulse(t,28,31,32,36);
    rotate(helmet,16,89,-.098*nod);
    if(t>=27&&t<44){
      const x=26+R((t-27)*2.4),y=39+R((x-49)**2/35);
      glint(x,y,t<30||t>39?3:5);
    }
    return canvas;
  };
})();
return hardhat_mono;
},
function(){
const foodcan_mono = (() => {
  // 缶詰　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const can = { x: 8, y: 6, rows: [
    "............................................#################............................................",
    "..................................#####################################..................................",
    ".............................###############################################.............................",
    "........................####################ooooooooooooooooo####################........................",
    "....................###############ooo#ooo#####################ooo#ooo###############....................",
    ".................###########ooooo#######################################ooooo###########.................",
    "...............##########ooo###############o#o#o#o#o#o#o#o#o#o###############ooo##########...............",
    "............########ooo###########ooo#ooo#ooo###############o#ooo#ooo#oo##########ooo########............",
    "..........#######o#o#######o#o#o#o#####################################o#o#o#o#######o#o#######..........",
    ".........######oo######ooooo#################################################ooooo######oo######.........",
    ".......######o#####o#o#o#########################################################o#o#o#####o######.......",
    "......#####o######oo##################################################################oo#####o#####......",
    ".....####oo####o#########################################################################o#####o####.....",
    "....####o###ooo###########################################################################ooo###o####....",
    "...####o###o#################################################################################o###o####...",
    "..###oo###o###################################################################################oo##oo###..",
    ".####o###o#####################################################################################o###o####.",
    ".###o###o#######################################################################################o###o###.",
    ".###o##o#########################################################################################o######.",
    "###oo##o############################################################################################oo###",
    "###o#o#o#########################################################################################o#o#o###",
    "###ooo#o#########################################################################################o#ooo###",
    "#####o#o#########################################################################################o#o#####",
    "####o#o#o#######################################################################################o#o#o####",
    "#####ooo#o#####################################################################################o#ooo#####",
    "#####oooooo###################################################################################oooooo#####",
    "#######ooo#o#################################################################################o#ooo###o###",
    "####o###ooo#o#o###########################################################################ooo#ooo###o####",
    "#####o###o#oo##o#########################################################################o##oo#o###o#o###",
    "####o#o####oooo##ooo#################################################################ooo##oooo####oooo###",
    "#############oooo##o#o#o#########################################################o#o#o##oooo#####o#o#o###",
    "####o#o#o######ooooo###oo#oo##################################################ooo####ooooo#####oo#ooo####",
    "#####o###o#o#####o#oooo####o#o#o#o#####################################o#o#o#o####oooo#o#######o#o#o#####",
    "######o#o#ooooo#####oooooooo#####oooooooooooo###############oooooooooooo#####oooooooo#####o#o#oooooo#####",
    "###########o#o#o#########o#oooooo##########o#o#o#o#o#o#o#o#o#o##########oooooo#o###############o###o#####",
    "####o###o#oooooooooo########ooooooooooooo#######################ooooooooooooo#########o###o###o#o#o######",
    "#####o###o#o#o#o#ooooooo###########ooo#ooooooooooooooooooooooooooo#ooo###################################",
    "####o#o###o#ooooooooooooooooo###############ooooooooooooooooo###############o#o#o#o#o#o#o#o#o#oo##o######",
    "###########o###o#ooooooooooo#o#o#o#####################################o###o###o###################o#####",
    "####o#o#o####oo#ooooooooooooo#ooooooooooo#oo##################ooo#o#o#o#o#o#o#o#o#o###o#o#o#####o#o######",
    "#####o###o#o###o#o##oooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o#######o###o#######",
    "####o#o#o#o#ooo###ooo#ooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o######",
    "#########o#o#o#o#####oo######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#################o#o###o#####",
    "####o#o#o#o#o#o#o#o######oo#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#o#######o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooo########oo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#####################################o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#########o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###o#######",
    "####o#o#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################o#o###o#####",
    "####o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o###########",
    "######o#o#o#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "###########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#################################",
    "########o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#########o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#######o###",
    "####o#####o#o#o#ooo#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo###",
    ".##########o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########################o#o##.",
    ".###o#o#######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo###.",
    ".####o#########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o####.",
    "..####o#o########oo#ooooo#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########ooooo###..",
    "...################o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######################o###o##...",
    "....####o#ooo#########ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o##....",
    ".....####o#o#o###########o#o#o#o#o#o#o#o#########################o#o#o#o#o##########################.....",
    "......####o#oooooo###########oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#oo###......",
    ".......####o###o#ooo###############o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############################.......",
    ".........####oo#ooooooo###################o#o#o#o#o#o#o#o#o#o#o###################o###o#o#o#####.........",
    "..........#####o#o##ooooooo##########################################################o#########..........",
    "............######ooo#ooooooooo###########################################o#o#o#o#o#o#o######............",
    "...............######oo######o#o#ooo###################################o###o##############...............",
    ".................########oo#o#o#ooooooooo#ooo#ooo#oo##ooo#ooo#ooo#o#o#o#o#o#o#o#########.................",
    "....................###########o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########....................",
    "........................#############oo#o#o#o#o#o#o#o#o#o#o#o#o#ooo##############........................",
    ".............................###############################################.............................",
    "..................................#####################################..................................",
    "............................................#################............................................"
  ] };

  const lid = { x: 16, y: 12, rows: [
    ".................................#######################.................................",
    ".........................#######################################.........................",
    "...................##############o#o#o#o#o#o#o#o#o#o#o#o##############...................",
    "...............#########ooooooooooooooooooooooooooooooooooo#ooo#o#########...............",
    "............#######o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#######............",
    "..........#####oooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo#o#o#o######..........",
    ".......#####oo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o######.......",
    "......###oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#ooo####......",
    "....###o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...###ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..##oo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".##oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##.",
    ".##o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.",
    "##ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "###ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##",
    ".##o#o###ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o##.",
    ".##oooo##oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo###o#o###.",
    "..##oo#oo##ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#o###..",
    "...###ooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#o#o#ooo###...",
    "....###o#ooo#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####o#o#o###....",
    "......###ooooooo##ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo#o#o###o#o#o####......",
    ".......#####oo#ooo#######o#o#o#ooooooooooooooooooooooooooo#o#o#o#######o#o#o######.......",
    "..........#####oooooooooo#o#o#o#ooooooooooooooooooooooooo#o#o#o#ooo#ooo#oo#####..........",
    "............#######o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#######............",
    "...............#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#########...............",
    "...................##############o#o#o#o#o#o#o#o#o#o#o#o##############...................",
    ".........................#######################################.........................",
    ".................................#######################................................."
  ] };

  const pull = { x: 40, y: -4, rows: [
    "................#########................",
    "............#################............",
    "..........#####################..........",
    ".........#######################.........",
    "........######oo#o#o#o#o#o#######........",
    "......######ooooooooooooooo#o######......",
    ".....#####oo#ooo#o#o#o#o#o#o#o######.....",
    "....#####oooooooooooooooooo#o#o#o####....",
    "...####ooooo#ooo#########ooo#o########...",
    "...###oooooooo######o#######o#o###o###...",
    "..#####ooooo#################o#########..",
    ".####oooooo###o#####.#####o###o#o#o#####.",
    ".####o#oooo#####.........###############.",
    "####oooooo##o##...........##o#####o#o###.",
    "#####ooooo####.............##############",
    "####oooooo##o#.............#o###o#o#o####",
    "#####o#oo####...............#############",
    "####oooooo##o#.............#o#####o#o####",
    "#####o#ooo####.............##############",
    "####oooooo##o##...........##o###o#o#o####",
    "#####o#oooo#####.........################",
    "####ooooooo###o#####.#####o###o###o#o####",
    "#####o#ooooo#################o##########.",
    "####oooooooooo######o#######o#o#o#o#####.",
    ".####o#ooooo#oo############o#o##########.",
    ".####oooooooooooo#######ooo#o#o###o####..",
    "..#####ooooo#ooo###ooo###o#o#o########...",
    "...###oooooooooo##ooooo##oo#o#o#o#####...",
    "....###ooooo#ooo#ooo#o###o#o#o#######....",
    ".....####oooooo##oooooo###o#o#o#####.....",
    "......####oo#ooo#o#ooo###o#o#o#####......",
    ".......#####oooo##o#o#o##oo#o#####.......",
    "........#####ooo#########o#######........",
    ".........#######o#######oo######.........",
    "..........####################...........",
    "............################.............",
    "..............#############..............",
    ".................########................"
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
    const t=frame%54;
    const lift=pulse(t,7,20,25,39),flip=pulse(t,3,14,28,44);
    paint(can);
    stretch(lid,60,15,1,1-.46*lift);
    stretch(pull,60,27,1,.62+.41*flip,0,-R(7*lift));
    return canvas;
  };
})();
return foodcan_mono;
},
function(){
const sprayer_mono = (() => {
  // 霧吹き　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const vessel = { x: -1, y: 35, rows: [
    "...............................###############################.............................",
    ".............................###################################...........................",
    "............................#####################################..........................",
    "............................#####################################..........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####ooooooo#ooo#ooo#ooo#ooo#ooo#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####ooooooo#ooo#ooo#ooo#ooo#ooo#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####o#ooooooo#ooo#ooo#ooo#ooo#o#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####ooooooo#ooo#ooo#ooo#ooo#ooo#o#####.........................",
    "...........................####oooooooooooooooooooooooooooooo#####.........................",
    "...........................#####o#ooooooo#ooo#ooo#ooo#ooo#o#o#####.........................",
    "..........................#####ooooooooooooooooooooooooooooooo####.........................",
    "..........................######ooooooo#ooo#ooo#ooo#ooo#ooo#o######........................",
    "..........................####oooooooooooooooooooooooooooooooo#####........................",
    ".........................#####o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.......................",
    ".........................####oooooooooooooooooooooooooooooooooo#####.......................",
    "........................#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######......................",
    ".......................#####ooooooooooooooooooooooooooooooooooooo#####.....................",
    "......................######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######....................",
    ".....................######ooooooooooooooooooooooooooooooooooooooo######...................",
    "....................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######..................",
    "...................######ooooooooooooooooooooooooooooooooooooooooooo#####..................",
    "..................######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####.................",
    ".................######ooooooooooooooooooooooooooooooooooooooooooooooo#####................",
    "................######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o#o#####...............",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    "..............######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o#######.............",
    ".............######oooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    "............######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o#######...........",
    "...........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..........",
    "...........#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o######..........",
    "..........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".........#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o######........",
    "........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "........######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#o#####.......",
    ".......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#####......",
    "......######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o####......",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo######.....",
    ".....#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#####.....",
    ".....####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "....######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#oo#####...",
    "...#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####...",
    "...#####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#o####...",
    "...#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o######..",
    "..#####o#ooooooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    "..######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####..",
    "..#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#ooo#oo#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#####",
    ".#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######",
    ".####ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o####.",
    ".#####o#o#ooo#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#####.",
    "..#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#oo#####.",
    "..######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    "...#######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    ".....########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######.....",
    "......###############################################################ooooo###########......",
    ".......#############################################################################.......",
    ".........#########################################################################.........",
    "...........#####################################################################...........",
    "..............###############################################################.............."
  ] };

  const tube = { x: 13, y: 39, rows: [
    "...............................#............................",
    ".............................#####..........................",
    ".............................#oo##..........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "..........o.................##o#o##.........................",
    ".........ooo................#ooo#o#.........................",
    "........ooooo...............##o#o##.........................",
    ".......ooooo................#ooooo#.........................",
    "......oooooo................##o#o##.........................",
    ".....oooooo.................#ooo#o#.........................",
    ".....ooooo..................##o#o##.........................",
    "....oooooo..................#ooooo#.........................",
    "....ooooo...................##o#o##.........................",
    "...oooooo...................#ooo#o#.........................",
    "...ooooo....................##o#o##.........................",
    "...ooooo....................#ooooo#.........................",
    "..ooooo.....................##o#o##.........................",
    "..ooooo.....................#ooo#o#.........................",
    "..ooooo.....................##o#o##.........................",
    ".oooooo.....................#ooooo#.........................",
    ".ooooo......................##o#o##.........................",
    ".ooooo......................#ooo#o#.........................",
    "..ooo.......................##o#o##.........................",
    "...o........................#ooooo#.................o.......",
    ".o..........................##o#o##.................o.......",
    "ooo.........................#ooo#o#.................o.......",
    "ooo.........................##o#o##.................o.......",
    "ooo.........................#ooooo#................ooo......",
    "ooo.........................##o#o##............ooooooooooo..",
    "ooo.........................#ooo#o#................ooo......",
    "ooo.........................##o#o##.................o.......",
    "ooo.........................#ooooo#.................o.......",
    "ooo.........................##o#o##.................o.......",
    ".o..........................#ooo#o#.................o.......",
    "............................##o#o##.........................",
    "............................#ooooo#.........................",
    "............................##o#o##.........................",
    "............................#ooo#o#.........................",
    ".............................#o#o#..........................",
    ".............................##o##................oooooooooo",
    "...............................#............................"
  ] };

  const head = { x: 8, y: 0, rows: [
    "..............##################################################.......................",
    "............######################################################.....................",
    "..........##########################################################...................",
    ".........############################################################..................",
    "........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.................",
    "......########ooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    ".....######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo################....",
    "....#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o###################..",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo######################.",
    "...######o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o#o#o#o#o#o###o####.",
    "..######ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooooooo#oooo###",
    "..#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooooooooooo#oo#o###",
    ".#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o#oo###",
    ".######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o###",
    ".####oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###ooo###",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oooo###",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###ooo###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oooo###",
    "#######o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o###ooo###",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####",
    ".################################################################o###o###o###o###o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####",
    "..#####################################################################################",
    "..##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###.",
    "...###################################################################################.",
    "....################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############################..",
    ".....####################o#o#o#o#o#o#o#o#o#########################################....",
    ".......#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############................",
    "................#####################################################..................",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................",
    "................#############################################..........................",
    "...............#####o###############################o#o#####...........................",
    "...............#############################################...........................",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............................",
    "...............########o###o###o###o###o###o###o###o#######............................",
    "...............#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.............................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............................",
    "...............#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..............................",
    "................#######o###o###o###o###o###o###o###o#####..............................",
    "................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...............................",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............................",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............................",
    "...................####################################................................",
    "...................####################################................................",
    "....................##################################.................................",
    "......................##############################..................................."
  ] };

  const trigger = { x: 58, y: 21, rows: [
    "...#############..............",
    "..###############.............",
    ".#################............",
    "###o#o#o#o#o#o#####...........",
    "####o#o#o#o#o#o####...........",
    "#####o#o#o#o#o#####...........",
    "####o#o#o#o#o#o####...........",
    "#####o#o#ooo#o#####...........",
    "####o#o#ooooo#o####...........",
    ".####o#o#ooo#o#o###...........",
    ".###o#o#ooooo#o####...........",
    ".####o#o#ooooo#o###...........",
    ".#####o#o#ooo#o####...........",
    ".####o#o#ooooo#o####..........",
    ".#####o#o#ooo#o#####..........",
    "..###o#o#ooooo#o####..........",
    "..####o#o#ooooo#o###..........",
    "..#####o#o#ooo#o####..........",
    "..####o#o#ooooo#o####.........",
    "...####o#o#ooo#o#####.........",
    "...#####o#o#ooo#o####.........",
    "...######o#ooooo#o####........",
    "....######o#ooooo#o###........",
    "....#####o#o#ooo#o#####.......",
    "....######o#ooooo#o####.......",
    ".....######o#ooooo#o####......",
    ".....#####o#o#ooooo#o####.....",
    "......#####o#o#ooooo#o####....",
    ".......#####o#o#ooo#o#o###....",
    ".......######o#o#ooo#o#####...",
    "........######o#o#ooo#o#####..",
    ".........######o#o#ooo#o#####.",
    "..........####o#o#o#ooo#o#####",
    "...........####o#o#o#o#o#o####",
    "............####o#o#o#o#o#o###",
    ".............####o#o#o#o#o####",
    "..............######o#o#o#####",
    "...............######o#o#####.",
    "................############..",
    ".................##########...",
    "...................#######....",
    "......................###....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 19, 1, 1);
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

  const { round:R, cos } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42,squeeze=pulse(t,6,14,18,28);
    paint(vessel);
    for(let x=14;x<75;x++){
      const surface=92+R(cos((x-45+2.35*t)/9.4)*2.4*(1+squeeze));
      for(let y=85;y<=98;y++){
        const k=y-surface;
        dot(x,y,k<0?shade(x,y,2):k===0?'#':k<3?'o':shade(x,y,7));
      }
    }
    paint(tube);
    paint(head);
    rotate(trigger,66,26,.46*squeeze);
    // ノズルから時差をつけて広がる七粒の水滴
    for(let i=0;i<7;i++){
      const age=t-10-i;
      if(age<0||age>8) continue;
      const x=97+R(2.9*age);
      const y=18+R((i*5%7-3)*(1.1+age*.47));
      if(age<6){
        disk(x,y,1);
        dot(x,y,'o');
      }else{
        dot(x,y,'#');
        if(age<8) dot(x,y+1,'#');
      }
    }
    return canvas;
  };
})();
return sprayer_mono;
},
function(){
const bathroomscale_mono = (() => {
  // 体重計　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const scale = { x: -2, y: 6, rows: [
    "......................#################################################################################......................",
    "...................#######################################################################################...................",
    ".................###########################################################################################.................",
    "...............###############################################################################################...............",
    "..............#############oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############..............",
    ".............########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.............",
    "............#######ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    "...........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "..........#####o#ooo#ooooooooooooooooooooooooooooooo####################oooooooooooooooooooooooooooooooooooooo#####..........",
    "..........#####ooooooooooooooooooooooooooooooooo############################oooooooooooooooooooooooooooooooooo#####..........",
    ".........######ooo#ooo#oooooooooooooooooooooo##########o#o#o#o#o#o#o###########oooooooooooooooooooooooooooooooo#####.........",
    "........#####oooooooooooooooooooooooooooooo#######o#ooo#ooo#ooo#ooo#ooo#oo########oooooooooooooooooooooooooooooo#####........",
    "........#####ooo#ooo#oooooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooo#####........",
    ".......#####oooooooooooooooooooooooooooo####oooooooooooooooooo#ooooooooooooooooo#####oooooooooooooooooooooooooooo#####.......",
    ".......#####oo#ooo#ooooooooooooooooooo#####o#o#o#o#ooooooo#oo###oo#ooooooo#o#o#o#o#####oooooooooooooooooooooooooo#####.......",
    ".......####oooooooooooooooooooooooooo###ooo#ooo#ooooo#oooo#oo###oo#oooo#ooooooo#ooo#####oooooooooooooooooooooooooo####.......",
    ".......####o#ooo#ooooooooooooooooooo###o#o#o#oooo#ooo#oooo#oo###oo#oooo#ooo#oooo#o#o#o###ooooooooooooooooooooooooo####.......",
    "......#####oooooooooooooooooooooooo###oooooooooo###ooo#ooo#oo###oo#ooo#ooo###oooooooooo###oooooooooooooooooooooooo#####......",
    ".....######ooo#ooooooo#ooooooooooo###o#o#oooooooo###oo#oooooo###oooooo#oo####ooooooo#o#o###ooooooooooooooooooooooo######.....",
    "....######ooooooooooooooooooooooo###ooo#ooooo#ooo###ooooooooo###ooooooooo###ooo#ooooooo#o###oooooooooooooooooooooo#######....",
    "...########o#ooooooo#ooooooooooo###o#o#ooooooo#oo####oooooooo###oooooooo###ooo#ooooooo#o#o###ooooooooooooooooooooo########...",
    "...#######ooooooooooooooooooooo###oooooooo#ooo##oo###ooooooooo#ooooooooo###oo##ooo#oooooooo###ooooooooooooooooooooo#######...",
    "..#########ooo#ooooooo#ooooooo###o#o#ooooo#oooooooo###ooooooooooooooooo####ooooooo#ooooo#o#o###ooooooooooooooooooo#########..",
    "..####o###oooooooooooooooooooo##ooo#ooo#ooo##ooooooo#ooooooooooooooooooo##oooooo##ooo#ooooo####oooooooooooooooooooo###o####..",
    "..#########o#ooooooo#ooooooooo###o#o#o###ooooooooooooooooooooooooooooooooooooooooooo###o#o#o###ooooooooooooooooooo#########..",
    "..########ooooooooooooooooooooo###oooo####ooooooooooooooooooooooooooooooooooooooooo####oooo###ooooooooooooooooooooo########..",
    ".####o#####ooo#ooo#ooo#ooooooooo###o#o#####ooooooooooooooooooooooooooooooooooooooo#####o#o###ooooooooooooooooooooo##########.",
    ".#########ooooooooooooooooooooooo###ooo#o###ooooooooooooooooooooooooooooooooooooo###ooo#o###ooooooooooooooooooooooo#########.",
    ".####o###o#o#ooooooo#ooooooooooooo###o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o###ooooooooooooooooooooooo#o###o####.",
    ".########oooooooooooooooooooooooooo##oooooo#ooooooooooooooooooooooooooooooooooooo#oooooo##oooooooooooooooooooooooooo########.",
    ".####o###o#ooo#ooo#ooo#oooooooooooo####o#ooooooooooooooooooooooooooooooooooooooooooo#o####oooooooooooooooooooooooo#o########.",
    ".########ooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooo#oo###ooooooooooooooooooooooooooo########.",
    ".####o###o#o#ooooooo#oooooooooooooooo####o#ooooooooooooooooooooooooooooooooooooooo#o####oooooooooooooooooooooooooo#o###o####.",
    ".########ooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooo########.",
    ".########o#ooooooo#ooo#oooooooooooooooo####o#ooooooooooooooooooooooooooooooooooo#o####oooooooooooooooooooooooooooo#o########.",
    ".########oooooooooooooooooooooooooooooo###o#ooooooooooooooooooooooooooooooooooo#ooo###oooooooooooooooooooooooooooooo########.",
    ".########o#o#ooooooo#ooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooo#o########.",
    ".#######ooooooooooooooooooooooooooooooooo###oooooooooooo#############oooooooooooo###ooooooooooooooooooooooooooooooooo#######.",
    ".########o#ooooooo#ooo#ooooooooooooooooooo###o#o#o#o#####################o#o#o#o###ooooooooooooooooooooooooooooooo#o########.",
    ".#######ooooooooooooooooooooooooooooooooooo###o#o###########################ooo###ooooooooooooooooooooooooooooooooooo#######.",
    ".########o#o#ooo#ooo#o#################ooooo##########ooooooooooooooooo##########ooooo#################ooooooooooo#o########.",
    ".#######ooooooooooo#######################ooo######ooooooooooooooooooooooo######ooo#######################ooooooooooo#######.",
    ".########o#ooooooo#####o#o#o#o#o#o#o#o#####ooo##ooooooooooooooooooooooooooooo##ooo#####o#o#o#o#o#o#o#o#####ooooooo#o########.",
    ".#######ooooooooo###o#ooooooooooooooooo#o###ooooooooooooooooooooooooooooooooooooo###o#ooooooooooooooooo#o###ooooooooo#######.",
    ".########o#ooooo###o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o########.",
    ".#######ooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooo#######.",
    ".######o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".######ooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooo######.",
    ".######o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".######ooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooo######.",
    ".######o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".######ooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooo######.",
    ".######o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".######ooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooo######.",
    ".######o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".#####oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooo#####.",
    ".######o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".#####oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooo#####.",
    ".######o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".#####oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooo#####.",
    ".######o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".#####oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooo#####.",
    ".######o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o######.",
    ".#####oooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooo#####.",
    ".####o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o####.",
    ".####ooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooo####.",
    ".####o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o####.",
    ".####ooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooo####.",
    "#####o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#####",
    "#####ooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooo#####",
    "#####o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#####",
    "#####ooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooooooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooo#####",
    "#####o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#####",
    "####oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo####",
    "#####o#o#o#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o#####",
    "####ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo####",
    "#####o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#####",
    "####oooooooooooooo####o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o####oooooooooooooo####",
    "#####o#o#o#ooo#ooo#########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########################ooo#ooo#o#o#o#####",
    "#####ooooooooooooooooo#################ooooooooooooooooooooooooooooooooooooooooooooooo#################ooooooooooooooooo#####",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o######.",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.",
    "..###########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########..",
    "..#########################################################################################################################..",
    "..####o#o###########################################################################################################o#o####..",
    "..#####o#o#########################################################################################################o#o#####..",
    "...#####o#o#o###################################################################################################o#o#o#####...",
    "...######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o########...",
    "....######o#o#o###############################################################################################o#o#o######....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".......##########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.......",
    "........#############################################################################################################........",
    ".........###########################################################################################################.........",
    "...........#######################################################################################################...........",
    "...............###############################################################################################..............."
  ] };

  const axle = { x: 54, y: 38, rows: [
    "......#......",
    "...#######...",
    "..#########..",
    ".####oo#####.",
    ".###oo#o####.",
    ".##oooooo###.",
    "###o#o#o#####",
    ".###ooo#o###.",
    ".####o######.",
    ".#####o#####.",
    "..#########..",
    "...#######...",
    "......#......"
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
    const t=frame%52,press=pulse(t,4,15,25,36),dy=R(5*press);
    paint(scale,0,dy);
    const a=-.76+1.32*press+.23*pulse(t,13,16,17,22);
    const x=60+R(24*sin(a)),y=44+dy-R(22*cos(a));
    stroke(60,44+dy,x,y,2);
    stroke(60,44+dy,x,y,0,'o');
    paint(axle,0,dy);
    return canvas;
  };
})();
return bathroomscale_mono;
},
function(){
const plunger_mono = (() => {
  // ラバーカップ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const shaft = { x: 50, y: 2, rows: [
    ".......#######.......",
    "....#############....",
    "...###############...",
    "..#################..",
    ".######o#o#o#o######.",
    ".####oooooooo#o#####.",
    ".####o#o#o#o#o######.",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#########",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o###o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#########",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o###o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#########",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####ooo#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####ooo#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#########",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o###o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#########",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o###o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#########",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o###o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o#o#o#####",
    "####ooooooooo#o#o####",
    "#####o#o#o#o#o#######",
    "####ooooooo#o#o#o####",
    "#####o#o#o#o#o#o#####",
    "####ooooooooo#o#o####",
    ".####o#o#o#o#o######.",
    ".####oooooo#o#o#####.",
    ".######o#o#o#o######.",
    "..#################..",
    "...###############...",
    "....#############....",
    ".......#######......."
  ] };

  const rubber = { x: 14, y: 53, rows: [
    ".....................................###################.....................................",
    "..................................#########################..................................",
    "................................#############################................................",
    "..............................#################################..............................",
    ".............................############+++++++++++############.............................",
    "............................########+++++++++++++++++++++########............................",
    "...........................######+++++++++++++++++++++++++++######...........................",
    "...........................#####+++++++++ooooooo+++++++++++++#####...........................",
    "..........................#####+++ooooooooooooooo+++++++++++++#####..........................",
    "..........................####+++ooooooooooooooo++++++++++++++#####..........................",
    "..........................####++++oooooooo++++++++++++++++++++#####..........................",
    "..........................####++++++++++++++++++++++++++++++++#####..........................",
    "..........................####++++++++++++++++++++++++++++++++#####..........................",
    "..........................####++++++++++++++++++++++++++++++++#####..........................",
    "..........................####++++++++++++++++++++++++++++++++#####..........................",
    "..........................####++++++++++++++++++++++++++++++++#####..........................",
    "..........................####+##+++++++++++++++++++++++++++++#####..........................",
    "........................##########+++++++++++++++++++++++++#########.........................",
    "......................########+######++++++++++++++++#################.......................",
    "....................##########++########################################.....................",
    "..................##########+++++##########################++++++########....................",
    "................#########+++++++++++#################++++++++++++++########..................",
    "...............########++++++++++++++++++++++++++++++++++++++++++++++#######.................",
    "..............#######+++++++++++++++++++++++++++++++++++++++++++++++++#######................",
    ".............######+++++++++++++++++++++++++++++++++++++++++++++++++++++######...............",
    "............######++++++++ooo++++++++++++++++++++++++++++++++++++++++++++######..............",
    "...........######+++++++oooooo++++++++++++++++++++++++++++++++++++++++++++######.............",
    "..........######++++++ooooooooo++++++++++++++++++++++++++++++++++++++++++++######............",
    ".........######++++++ooooooooo++++++++++++++++++++++++++++++++++++++++++++++######...........",
    ".........#####++++++ooooooooo+++++++++++++++++++++++++++++++++#++++++++++++++#####...........",
    "........#####++++++oooooooo++++++++++++++++++++++++++++++++++++o++++++++++++++#####..........",
    "........####++++++oooooo++++++++++++++++++++++++++++++++++++++++#+++++++++++++######.........",
    ".......#####+++++oooooo++++++++++++++++++++++++++++++++++++++++++o+++++++++++++#####.........",
    ".......####++++++ooooo+++++++++++++++++++++++++++++++++++++++++++o#+++++++++++++#####........",
    "......#####+++++ooooo+++++++++++++++++++++++++++++++++++++++++++++oo+++++++++++++####........",
    "......####++++++ooooo++++++++++++++++++++++++++++++++++++++++++++++o+++++++++++++#####.......",
    ".....#####+++++ooooo++++++++++++++++++++++++++++++++++++++++++++++++o+++++++++++++####.......",
    ".....#####+++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++o++++++++++++#####......",
    ".....####+++++oooooo++++++++++++++++++++++++++++++++++++++++++++++++++o++++++++++++####......",
    "....#####+++++ooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    "....#####++++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.....",
    "....####++++++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.....",
    "....####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    "...#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####....",
    "...#####++++++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####....",
    "...#####++++++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...####++++++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...####++++++++++++++++++++####################################+++++++++++++++++++++++####...",
    "...####+++++++##############+++++++++++++++++++++++++++++++++++##############+++++++++####...",
    "..#####+++#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######+++#####..",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#########################################################################################..",
    "..#########################################################################################..",
    "..#########################################################################################..",
    ".######+oooooooooooooooooooooooooooooooooooooooo++++++++++++++++++++++++++++++++++++++######.",
    ".####+#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#++++++++++++++++++++++++++++++++++++++++####.",
    "####++#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####",
    ".####+#################################################################################+####.",
    ".####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####.",
    ".######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.",
    "..#########################################################################################..",
    "...#######################################################################################...",
    "....#####################################################################################....",
    ".......###############################################################################......."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const push=pulse(t,3,14,17,23)-.23*pulse(t,22,25,26,32);
    paint(shaft,0,R(push*23));
    resize(rubber,60,118,1+.19*push,1-.36*push,(x,y,c,X,Y)=>{
      const d=((x-47)/41)**2+((y-75)/33)**2;
      const n=y>=104?(y<109?8:y<115?10:14):d<.15?5:d<.58?7:d<.85?9:d<1.42?11:13;
      dot(X,Y,c==='+'?shade(X,Y,n):c);
    });
    return canvas;
  };
})();
return plunger_mono;
},
function(){
const cottonswab_mono = (() => {
  // 綿棒　12fps・46コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rod = { x: 17, y: 17, rows: [
    "..............................................................................#........",
    "...........................................................................#######.....",
    "..........................................................................#########....",
    ".........................................................................###########...",
    "........................................................................######o######..",
    ".......................................................................#####ooo#o#####.",
    "......................................................................#####ooooooo####.",
    ".....................................................................#####ooooo#o#####.",
    "....................................................................#####oooooooooo####",
    "...................................................................#####ooooo#o#o#####.",
    "..................................................................#####ooooooooooo####.",
    ".................................................................#####ooooo#o#o#######.",
    "................................................................#####ooooooooooo#####..",
    "...............................................................#####ooooo#o#o#o#####...",
    "..............................................................#####ooooooooooo#####....",
    ".............................................................#####ooooo#o#o#######.....",
    "............................................................#####ooooooooooo#####......",
    "...........................................................#####ooooo#o#o#o#####.......",
    "..........................................................#####ooooooooooo#####........",
    ".........................................................#####ooooo#o#o#######.........",
    "........................................................#####ooooooooooo#####..........",
    ".......................................................#####ooooo#o#o#o#####...........",
    "......................................................#####ooooooooooo#####............",
    ".....................................................#####ooooo#o#o#######.............",
    "....................................................#####ooooooooooo#####..............",
    "...................................................#####ooooo#o#o#o#####...............",
    "..................................................#####ooooooooooo#####................",
    ".................................................#####ooooo#o#o#######.................",
    "................................................#####ooooooooooo#####..................",
    "...............................................#####ooooo#o#o#o#####...................",
    "..............................................#####ooooooooooo#####....................",
    ".............................................#####ooooo#o#o#######.....................",
    "............................................#####ooooooooooo#####......................",
    "...........................................#####ooooo#o#o#o#####.......................",
    "..........................................#####ooooooooooo#####........................",
    ".........................................#####ooooo#o#o#######.........................",
    "........................................#####ooooooooooo#####..........................",
    ".......................................#####ooooo#o#o#o#####...........................",
    "......................................#####ooooooooooo#####............................",
    ".....................................#####ooooo#o#o#######.............................",
    "....................................#####ooooooooooo#####..............................",
    "...................................#####ooooo#o#o#o#####...............................",
    "..................................#####ooooooooooo#####................................",
    ".................................#####ooooo#o#o#######.................................",
    "................................#####ooooooooooo#####..................................",
    "...............................#####ooooo#o#o#o#####...................................",
    "..............................#####ooooooooooo#####....................................",
    ".............................#####ooooo#o#o#######.....................................",
    "............................#####ooooooooooo#####......................................",
    "...........................#####ooooo#o#o#o#####.......................................",
    "..........................#####ooooooooooo#####........................................",
    ".........................#####ooooo#o#o#######.........................................",
    "........................#####ooooooooooo#####..........................................",
    ".......................#####ooooo#o#o#o#####...........................................",
    "......................#####ooooooooooo#####............................................",
    ".....................#####ooooo#o#o#######.............................................",
    "....................#####ooooooooooo#####..............................................",
    "...................#####ooooo#o#o#o#####...............................................",
    "..................#####ooooooooooo#####................................................",
    ".................#####ooooo#o#o#######.................................................",
    "................#####ooooooooooo#####..................................................",
    "...............#####ooooo#o#o#o#####...................................................",
    "..............#####ooooooooooo#####....................................................",
    ".............#####ooooo#o#o#######.....................................................",
    "............#####ooooooooooo#####......................................................",
    "...........#####ooooo#o#o#o#####.......................................................",
    "..........#####ooooooooooo#####........................................................",
    ".........#####ooooo#o#o#######.........................................................",
    "........#####ooooooooooo#####..........................................................",
    ".......#####ooooo#o#o#o#####...........................................................",
    "......#####ooooooooooo#####............................................................",
    ".....#####ooooo#o#o#######.............................................................",
    "....#####ooooooooooo#####..............................................................",
    "...#####ooooo#o#o#o#####...............................................................",
    "..#####ooooooooooo#####................................................................",
    ".#####ooooo#o#o#######.................................................................",
    ".####ooooooooooo#####..................................................................",
    ".#####ooo#o#o#o#####...................................................................",
    "####oooooooooo#####....................................................................",
    ".#####o#o#o#######.....................................................................",
    ".####ooooooo#####......................................................................",
    ".#####o#o#o#####.......................................................................",
    "..######o######........................................................................",
    "...###########.........................................................................",
    "....#########..........................................................................",
    ".....#######...........................................................................",
    "........#.............................................................................."
  ] };

  const cotton = { x: 66, y: -1, rows: [
    ".....................................#########............",
    "..................................###############.........",
    "................................##################........",
    "...............................########ooooo#######.......",
    ".............................######ooooooooooooo####......",
    "...........................######o#o#oooooooooooo####.....",
    "..........................#####ooooooooooooooooooo####....",
    "........................######oo#oooooooooooooooooo####...",
    ".......................######ooooooooooooooooooooooo###...",
    "......................#####o#o#o#ooooooooooooooooooo####..",
    "....................#####ooooooooooooooooooooooooooo####..",
    "...................######ooo#ooooooooooooooooooooooo####..",
    "..................####ooooooooooooooooooooooooooooooo####.",
    ".................####o#o#o#o#ooooooooooooooooooooo#ooo####",
    "................####oooooooooooooooooooooooooooooooooo####",
    "...............####o#ooo#ooooooooooooooooooooooo#ooo#o####",
    "...............###ooooooooooooooooooooooooooooooooooooo###",
    "..............#####o#o#o#ooooooooooooooooooooo#ooo#o#o####",
    ".............####oooooooooooooooooooooooooooooooooo#oo####",
    ".............####ooo#ooo#ooooooooooooooooooo#ooo#o#o#o####",
    "............####oooooooooooooooooooooooooooooooooooooo####",
    "............###o#o#o#o#ooooooooooooooooooo#ooo#o#o#o#o###.",
    "...........####oooooooooooooooooooooooooooooooo#ooo#o####.",
    "..........####oo#ooooooooooooooooooooooo#ooo#o#o#o#o####..",
    ".........####ooooooooooooooooooooooooooooooooooooooo####..",
    "........#####o#o#ooooooooooooooooooooo#ooo#o#o#o#o#o###...",
    ".......####oooooooooooooooooooooooooooooooo#ooooo#o####...",
    ".......###oo#ooooooooooooooooooooooo#ooo#o#o#ooo#o####....",
    "......####ooooooooooooooooooooooooooooooooooooooo####.....",
    "......###o#o#ooooooooooooooooooooo#ooo#o#o#o#o#o#####.....",
    ".....####oooooooooooooooooooooooooooooo#ooo#o#o#####......",
    ".....####ooooooooooooooooooooooo#ooo#o#o#o#o#o#####.......",
    ".....###ooooooooooooooooooooooooooooooooooooo#####........",
    ".....####ooooooooooooooooooooo#ooo#o#o#o#o#o#####.........",
    ".....###ooooooooooooooooooooooooooo#ooo#o#o#####..........",
    "....####oooo#ooooooooooooooo#ooo#o#o#o#o#o#####...........",
    "...####oooooooooooooooooooooooooooooooooo#####............",
    "..####oooooo#ooooooooooooo#ooo#o#o###o#o#####.............",
    "..###oooooo#ooooooooooooooooooo#o#o#o#######..............",
    ".####ooooo#ooooooooooooo#ooo#o#o#o#o#######...............",
    ".###ooooooooooooooooooooooooooo#ooo######.................",
    "####oooooooooooooooooo#ooo#o#o#o#######...................",
    "####ooooooooooooooooooooooo#ooo#######....................",
    "###ooooo#ooooooooooo#ooo#o#o#o######......................",
    "###oooooooooooooooooooooo#ooo#####........................",
    "###ooooooooooooooo#ooo#o#o#######.........................",
    "####ooooooooooooooooooo#oo######..........................",
    "####oooooooooooo#ooo#o########............................",
    ".###ooooooooooooooooo########.............................",
    ".####ooooooooo#ooo#########...............................",
    "..####ooooooooo##########.................................",
    "...####ooooo##########....................................",
    "....####ooo########.......................................",
    ".....###########..........................................",
    "......########............................................",
    ".......######............................................."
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

  const { round:R, PI, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%46,press=pulse(t,6,17,20,31);
    const bow=R(5*press);
    paint(rod,0,0,(x,y,c)=>dot(x+R(6*press*max(0,1-abs(y-60)/28)),y,c));
    rotate(cotton,60,60,PI);
    stretch(cotton,74,44,1-.1*press,1-.16*press,-bow,bow);
    return canvas;
  };
})();
return cottonswab_mono;
},
function(){
const electricshaver_mono = (() => {
  // 電気シェーバー　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const grip = { x: 25, y: 32, rows: [
    "....###############################################################....",
    "..###################################################################..",
    ".#####################################################################.",
    ".#####################################################################.",
    "######o###o###o###o###################################o###o###o########",
    "#####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o###o#################################o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###################################o###o###o###o####",
    "#####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#####",
    "####o#ooo#o#o#o#o###o#################################o#o#o#o#o#o#o####",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooo#o###o###o###################################o###o###o###o####",
    "#####o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#####",
    "######ooooo#o#o#o###o#################################o#o#o#o#o#o######",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######ooooo###o###o###################################o###o###o########",
    ".####o#ooo#o#o#o#o#o#o###o###o###o###o###o###o###o###o#o#o#o#o#o#o####.",
    ".#####o#ooo#o#o#o###o#################################o#o#o#o#o#o#####.",
    ".######ooooo#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#ooo###o###o###################################o###o###o#######.",
    "..#####ooooo#o#o#o#o#o#############o#############o###o#o#o#o#o#o#####..",
    "..######ooooo#o#o###o###########o#o#o#o###############o#o#o#o#o######..",
    "...####o#ooo#o#o#o#o#o#######o##########oo#######o#o#o#ooo#o#o#o####...",
    "...#######ooo#o###o#########o#############o###########o#o#o###o#####...",
    "...######ooooo#o#o#o#o#####o###############o#####o###o#o#o#o#o######...",
    "....####o#ooo#o#o###o#####o#################o#########o#o#o#o#o####....",
    "....#####o#ooo#o#o#o#####o###################o#####o#o#o#o#o#o#####....",
    ".....#####ooooo###o###################################o###o#######.....",
    ".....######ooooo#o#o##########################o######ooo#o#o######.....",
    "......####o#ooo#o#######o#####################o#######o#o#o#o####......",
    "......#####ooooo#o#o####o##########################o#o#o#o#o#####......",
    ".......######ooo##o#####o#####################o#####o#o###o#####.......",
    ".......######ooo#o#####o#######################o#####o#o#o######.......",
    ".......#####ooooo#######o#####################o#####o#o#o#o#####.......",
    "........#####ooooo#o####o##########################ooo#o#o#####........",
    "........######ooo#o#####o#####################o#####o#o########........",
    "........#####ooooo#o##########################o######o#o#o#####........",
    "........######oooo##################################o#o#o######........",
    ".........####o#ooo#o#####o###################o#####ooo#o#o####.........",
    ".........#####ooooo#######o#################o#######o#o#######.........",
    ".........####o#ooo#o#o#####o###############o#####o###o#o#o####.........",
    ".........#####oooo##o#######o#############o#########o#o#o#####.........",
    ".........####o#ooo#o#o#######o##########oo#######o#ooo#o#o####.........",
    ".........#####ooooo#############o#o#o#o#############o#o#######.........",
    ".........######ooooo#o#############o#############o###o#o######.........",
    ".........#####o#ooo#o###############################o#o#o#####.........",
    ".........######ooooo#o#o#o#o###############o#o#o#o#ooo#o######.........",
    ".........#####o#ooo#################################o#o#######.........",
    ".........######ooooo#o###o###o###o###o###o###o###o###o#o######.........",
    ".........#####o#ooo#o###############################o#o#o#####.........",
    ".........######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.........",
    ".........#####o#ooo#################################o#o#######.........",
    ".........######ooooo#o###o###################o###o###o#o######.........",
    ".........#####o#ooo#o###########o###o###o###########o#o#o#####.........",
    ".........######ooooo#o#o#o###o#o#o#o#o#o#o###o#o#o#ooo#o######.........",
    ".........#####o#ooo###########o###o###o###o#########o#o#######.........",
    ".........####o#ooooo#o###o###o#o#o#o#o#o#o###o###o###o#o#o####.........",
    ".........#####o#ooo#o#################################o#o#####.........",
    ".........####o#ooooo#o#o#o#o###############o#o#o#o#o#o#o#o####.........",
    ".........#####o#ooo###################################o#######.........",
    ".........####o#ooooo#o###o###o###o###o###o###o###o###o#o#o####.........",
    ".........#####o#ooooo#################################o#o#####.........",
    ".........####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".........#####o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    ".........####o#o#ooo#o###o###o###o###o###o###o###o###o#o#o####.........",
    ".........#####o#ooooo#################################o#o#####.........",
    ".........######o#ooo###o###o###o###o###o###o###o###o###o######.........",
    ".........########ooo##########################################.........",
    ".........########oooooo##o###o###o###o###o###o###o###o########.........",
    ".........#########o#o#o#######################################.........",
    ".........######o###o#ooo###o###o###o###o###o###o###o###o######.........",
    "..........############o###########################o##########..........",
    "..........#######o###ooo#o###o###o###o###o###o###o###o#######..........",
    "..........############o#o#######################o############..........",
    "..........#####o###o##oooo#o###o###o###o###o###o###o###o#####..........",
    "...........#############o#o###################o#############...........",
    "...........######o###o##oooooo###o###o###o###o###o###o######...........",
    "............##############o#o##############################............",
    "............#######o###o###ooooo###o###o###o#o#o###o#######............",
    ".............###############o#############################.............",
    ".............########o###o###o###o###o###o###o###o########.............",
    "..............###########################################..............",
    "...............########o###o###o###o###o###o###o########...............",
    "................#######################################................",
    ".................########o###o###o###o###o###o########.................",
    "..................###################################..................",
    "....................#######o###o###o###o###########....................",
    ".....................#############################.....................",
    "......................###########################......................",
    "........................#######################........................",
    "..........................###################..........................",
    "............................##############.............................",
    "...................................#..................................."
  ] };

  const foil = { x: 16, y: 1, rows: [
    "..........#####################################################################..........",
    ".......###########################################################################.......",
    "......#############################################################################......",
    ".....###############################################################################.....",
    "....######o#o###############################################################o#o######....",
    "...######o#####################################################################o######...",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####oo#####..",
    ".######ooooooooooooooooooooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o######.",
    ".#####o#ooooooooooooooooooooo#ooooooooooooooooooooooooooo#o#o#o#o#o###o###o###o###o#####.",
    ".####o#o#####o#o#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o#o####.",
    "####ooo###o###ooo##ooo##ooo##ooo##ooo##ooo##ooo##ooo##ooo###o###o#o###o###o#oooo##o#o####",
    "#####o#########o###ooo##ooo##o#o##oo###o#o###o###o#o###o###o#o###o###########o#o###o#####",
    "####o#o###o#o#ooooooooooooooo#ooooooooooooooooooooooooooo#o#o#o#o#o###o###o###oo##o#o####",
    "#####o###o###o#o#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o#####",
    "####ooo###o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooo##o#o####",
    "#####o###########o#o##ooo##o#o###oo##o#o###o###o#o###o###o#o###o#############o#o###o#####",
    "####o#o###o#o#o##ooo##ooo##oo###ooo##ooo##ooo##ooo##ooo###o###o#o#########o###oo##o#o####",
    "#####o###o###o#o#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o#####",
    "####ooo###o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooo##o#o####",
    "#####o#########o#o#ooooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o#####",
    "####o#o###o###ooo##ooo##ooo###oo##ooo##ooo##ooo##ooo##ooo###o###o#o###o###o###oo##o#o####",
    "#####o###o#####o###ooo##ooo##o#o##oo###o#o###o###o#o###o###o#o###o###########o#o###o#####",
    "####ooo###o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooo##o#o####",
    "#####o#########o#o#ooooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###o#####",
    "####o#o###o#o#ooooooooooooooo#ooooooooooooooooooooooooooo#o#o#o#o#o###o###o###oo##o#o####",
    "#####o###o###o###o#o##ooo##o#o##ooo##o#o###o###o#o###o###o#o###o#############o#o###o#####",
    "####ooo###o#o#o##ooo##ooo##ooo##ooo##ooo##ooo##ooo##ooo###o###o#o###o###o#o##ooo##o#o####",
    "#####o#o#########################################################################o#o#####",
    "####o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o####",
    "#####o#o#####o#o#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o#o#####",
    "####ooo#o#####ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####ooo#o####",
    "#####o#o#o#####################################################################o#o#o#####",
    "####o#o#o#o#o###############################################################o#o#o#o#o####",
    "#########################################################################################",
    ".#################################################################################o#####.",
    ".#######################################################################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####################################################################################..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############....",
    ".....###############################################################################.....",
    "......#############################################################################......",
    ".......###########################################################################.......",
    "..........#####################################################################.........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 17, 1, 1);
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
    const t=frame%48,on=t>=7&&t<35;
    const press=pulse(t,2,6,8,13)+pulse(t,30,34,36,40);
    paint(grip);
    if(on){
      stroke(55,87,65,87,1,'o');
      glint(60,87,3);
    }
    for(let y=-8;y<=8;y++) for(let x=-8;x<=8;x++){
      if(x*x+y*y<72) dot(x+60,y+65,shade(x,y,press>.5?11:6));
    }
    stroke(57,61+R(press*3),63,61+R(press*3),1,'o');
    paint(foil,on?[0,2,0,-2][t%4]:0);
    return canvas;
  };
})();
return electricshaver_mono;
}
]);
