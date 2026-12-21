window.pixelBatch("1521-mono",[
function(){
const yarnball_mono = (() => {
  // 毛糸玉　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wool = { x: -2, y: 9, rows: [
    "...........................................#############...........................................",
    "......................................#######################......................................",
    "..................................###############################..................................",
    "................................#################o#################................................",
    ".............................###########ooo#oo###oooooo###############.............................",
    "...........................##########o#o#o#o#o###o#o#o#####o#o##########...........................",
    ".........................########oo##ooooooooo##ooooooo##ooooooo##########.........................",
    "........................#######o#o###o#o#o#o#o###ooo#o###o#o#o#o###o#######........................",
    "......................#######oo#oo###oooooo#oo##ooo#oo##ooo#ooo#o###o########......................",
    ".....................######o#ooo#o###ooo#o#o#o###ooo#o###ooo#o#o#o############.....................",
    "....................#####ooooooooo##ooooooooo###ooooooo##ooooooooo####o########....................",
    "..................#######o#o#o#o#o###ooo#o#o#####ooo#o###o#o#o#o#####o#o#########..................",
    ".................########ooooooooo##ooooooooo###ooo#ooo###o#ooo#o###ooo#o#########.................",
    "................#####o###ooo#ooo#####ooo#ooo###o#o#o#o#o###ooo#o###o#o#o#o###o#####................",
    "...............#####oo##ooooooooo##ooooooooo###ooooooooo##oooooo##ooooooo#o###o#####...............",
    "..............#####o#o###ooo#o#o###o#o#o#o#o###ooo#o#o#o###ooo#o###o#o#o#o#o#########..............",
    ".............####ooooo##ooooooooo##ooooooooo##ooooo#ooo###o#ooo#o###ooo#o#o#####o#####.............",
    "............#####ooo###o#ooo#ooo###o#ooo#ooo##oooooo#o#####ooo#o###o#o#o#o#####o#o#####............",
    "...........#####ooooo##ooooooooo##ooooooooo##oooooooooo###ooooooo##oooooo#o###ooo#o#####...........",
    "...........####o#o#o###o#o#o#o#o###ooo#o#o###o#o#o#o#o#####ooo#o###o#o#o#o###o#o#o#o####...........",
    "..........####ooooooo##ooooooooo##ooooooooo##ooo##########o#ooo#oo##ooo#o###o#o#o#o#o####..........",
    ".........####ooo#ooo###o#ooo#ooo##oooooo#oo###########oo###ooo#o#o###o#o#o###o#o#o#o######.........",
    "........####oooooooo##ooooooooo##oooooo#########ooooooo##ooooooooo##ooooooo###ooo#ooo######........",
    "........#####o#o#o#o###ooo#o#o###o#########o#o#o#o#o#oo##o#o#o#o#o###o#o#o###o#o#o#o#######........",
    ".......#####oooooooo##ooooooooo########oooooooooooooooo##oooooo#oo##ooo#ooo###ooo#o#o#######.......",
    "......#####ooooo#oo##ooooooo#######o#ooo#ooooooooooo#o###o#o#o#o###o#o#o#o###o#o#o#o###o#####......",
    "......####ooooooooo##oooo######ooooooooooooooooooooooo##ooooooooo##oooooooo###ooo#oo##ooo####......",
    ".....######ooo#o#o###o#######o#o#o#ooooo#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o###o#o#o#o###o#o####.....",
    ".....#####o#oooooo#######oooooooooooooooooooooooooooo##oooo#ooo#o###ooo#ooo###ooo#o###o#o#####.....",
    "....#######ooooo######oo#ooooooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o###o#o#o#o###o#o#o#o###o#o#####....",
    "....#####oooo######oooooooooooooooooooooooooooooooo###oooooooooo##ooooooooo###ooo#ooo##oooo####....",
    "....#####o#######o#o#ooooo#o#o#o#o#o#o#o#o#o###########ooo#o#o#####ooo#o#o###o#o#o#o###o#o#####....",
    "...##########oooooooooooooooooooooooooo##############oooooo#ooo###o#ooo#ooo###ooo#o#o###ooo#####...",
    "...########o#ooooooo#ooo#ooo#ooo#oo##########ooo#o###ooo#o#o#o###o#ooo#o#o###o#o#o#o###o#o#o####...",
    "..####ooooooooooooooooooooooooo########oooooooooo###oooooooooo###ooooooooo####ooo#ooo##oooo#o####..",
    "..#####o#ooooo#o#o#o#o#o#o#########o#o#o#o#oooooo##o#ooo#o#o#####o#o#o#o#o###o#o#o#o###o#o#######..",
    "..###oooooo#ooooooooooo########ooooooooooooooooo###oooooooo#o###ooooooo#oo##o#o#o#o#o###ooo#o####..",
    "..###ooo#o#o#ooo#oo########o#ooo#ooooooo#ooo#oo###oooooo#o#o#####ooo#o#o#####o#o#o#o###o#o#o#o###..",
    ".####ooooooooooo#######oooooooooooooooooooooooo##ooooooooooo###oooooooooo##oooooo#oo##ooooo#o#####.",
    ".####o#o#o#o#######o#o#o#o#ooooo#o#o#o#o#o#o#o###o#ooo#o#o#####o#o#o#o#o###o#o#o#o#o###o#o###o####.",
    ".###ooo#oo######oooooooooooooooooooooooooooooo##ooooooo#oo####o#ooo#ooo#####ooo#o#o###o#o#o#o#o###.",
    ".####o#######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#####ooo#o#o#o#####ooo#o#o#####o#o#o#o#o###o#o#o#o####.",
    ".#########ooooooooooooooooooooooooooooo########oooooooooo####oooooooooo###ooo#ooo#o###ooo#o#o#o###.",
    "#######o#o#o#ooooo#o#o#o#o#o#o#o#o#############o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#####o#o###o#####",
    "####ooo#ooooooo#ooooooooooooo##########oooo##oooooo#ooo#####ooo#ooo#oo####ooo#o#o#####ooo#o#o######",
    "#####o#ooooo#o#o#ooo#ooo##########oo#ooo#o###ooo#ooo#o#######ooo#o#o#####o#o#o#o#o###o#o#o#o#o#####",
    "####ooooooooooooooooo########oooooooooooo###oooooooooo#####ooooooooo####o#ooo#ooo#####ooo#o#o######",
    "#####o#o#o#o#o#o#o#######o#o#o#o#ooooooo###o#ooo#o#o#######o#o#o#o#o#####o#o#o#o#####o###o#########",
    "####ooo#ooo#oo#######ooooooooooooooooooo##ooooo#ooo#o#####o#ooo#ooo#####o#o#o#o#o###o#o#o#o#o######",
    "###o#o#o#o#########o#o#o#ooooooo#ooo#oo###oooo#o#o#o#####o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#######",
    "####ooo#######oooooooooooooooooooooooo###oooooooooo#####oooooooooo####ooooooo#oo###oooo#o#o###o####",
    "###########o#o#o#ooooo#o#o#o#o#o#o#o#####o#o#o#o#o#######ooo#o#o#######o#o#o#o#####o#o###o#########",
    "########ooo#ooooooo#ooo#ooo#ooo#ooo#o###ooo#ooo#oo######ooo#ooo#o#####o#o#o#o#o###o#ooo#o#o###o####",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#######o#ooo#o#o#######o#o#o#o#o#####o#o#o#o#o#####o#o#o#o###o#####",
    "####oooooooooooooooooooooooo##########oooooooooo#####ooooooooooo####o#ooo#ooo#####ooo#o#o#o###o####",
    "#####ooo#o#o#o#o#o#o#o###########o###o#ooo#o#o#o#####o#ooo#o#o#######o#o#o#o#####o#o#o###o#########",
    ".####oo#ooo#ooo#ooo#########ooo#oo###oooooo#ooo#####ooooooo#oo######ooo#o#o#o#####ooo#o#o###o#o###.",
    ".######o#o#o#o#########o#o#o#o#o#####ooo#o#o#o#######ooo#o#o#o#####o#o#o#o#o#####o#o#o#o#o########.",
    ".######oooo########oooooooooooooo##oooooooooo######oooooooooo#####ooo#ooo#oo####o#o#o#o#o#########.",
    ".##############o#o#o#o#ooooooo#o###o#o#o#o#o###o###o#o#o#o#o#####o#o#o#o#o#####o#o###o############.",
    ".###########ooo#ooooooooooo#ooo###o#ooo#ooo#######o#ooo#ooo#######ooo#o#o#######ooo#o#o#####o#####.",
    "..###o#####o#ooooooo#o#o#o#o#o###o#ooo#o#o#######o#ooo#o#o#######o#o#o#o#o#####o#o#o#o#o###o#####..",
    "..####oo###oooooooooooooooooo###ooooooooooo##o##oooooooooo######o#ooo#ooo#####o#o#o#o#o###oooo###..",
    "..#####o#####o#o#o#o#o#o#o#o###o#ooo#o#o#o#######ooo#o#o#o#####o#o#o#o#o#####o###o###o###########..",
    "..####o#o#####o#ooo#ooo#ooo#####ooo#ooo#o#######ooo#ooo#o#####o#ooo#o#o#######ooo#o#o#####o#o####..",
    "...####o#o#o###o#o#o#o#o#o#####ooo#o#o#o###o###o#o#o#o#o#######o#o#o#o#######o#o#o#o#o##########...",
    "...####oooooo####ooooooo#####ooooooooooo##o###ooooooo#o###o###ooo#ooo#o#####o#o#o#o#o###o#o#####...",
    "....###o#o#o#o###############o#o#o#o#o#######o#o#o#o#o###o###o#o#o#o#o#######o###o#############....",
    "....####o#ooo#o#########o###ooooooo#oo###o##ooooo#o#o#######o#o#o#o#o#######ooo#o#o############....",
    "....#####o#o#o#o#####o#o###o#o#o#o#o#########o#o#o#o#o#####o#o#o#o#o#######o#o#o#o#o###########....",
    ".....#####ooooooo#o####o###oooooo#ooo##o###oooooo#ooo######oooooo#oo######o#o#o#o#o###o#o#####.....",
    ".....######o#o#o#o#o#######o#o#o#o#o###o###o#o#o#o#o#######o#o#o#o#o#####o#o#o###o###o########.....",
    "......######o#o#ooo#o#####o#o#o#o#o#######o#o#o#o#o###o###o#o#o#o#o#######ooo#o#o####o#######......",
    "......#######o#o#o#o#o#######o#o#o#######o#o#o#o#o#######o#o#o#o#o#######o#o#o#o#o###########......",
    ".......#######ooo#ooo#ooo#####ooo#######o#ooo#ooo####o##o#ooo#ooo#######o#o#o#o#o###########.......",
    "........#########o#o#o#o#o#######o#######o#o#o#o#o#######o#o#o#o#########o###o#############........",
    "........####o#####o#o#ooo#o#o###########ooo#o#o#o###o###ooo#o#o#o##o####ooo#o#######o#o####........",
    ".........####o#####o#o#o#o#o#o#########o#o#o#o#o###o###o#o#o#o#o#######o#o###########o####.........",
    "..........####oo####o#ooo#ooo#ooo#######o#ooo#oo######ooo#ooo#o###o###o#######o#o#ooo####..........",
    "...........####o#o#####o#o#o#o#o#o#o#########o#######o#o#o###o###################o######...........",
    "...........#####o#o#####o#o#o#ooooo#o#o###############ooo#o#o###########o#o#o#ooo#o#####...........",
    "............#####o#o#######o#o#o#o#o#o#o#o#o#########################o#o#####o#########............",
    ".............####oooo#o#####o#ooo#ooooooo#ooo#ooo#############o#o#o#o#o#ooooo#o#o#####.............",
    "..............#####o#o#o#######o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#o#############..............",
    "...............#####ooo#o#o#######o#o#o#o#o#ooooooo#o#o#o#o#ooooooooo#o#o#o#o#o#####...............",
    "................#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################................",
    ".................#####o#ooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "..................#######o#o#o###o###########o###o###o###o###o###################..................",
    "....................######o#ooooo#o#o#o#############o#o#o#o####################....................",
    ".....................######o#o#o#o#o#o#o#o#o##################################.....................",
    "......................########o#o#ooooo#o#o#o#o#o#o#########o#o#o#o#o########......................",
    "........................#########o###o#o#o#o#o###o###o#####################........................",
    ".........................#########o#o#o#o#o#ooooooooo#o#o#o#oooooo########.........................",
    "...........................##########o#o#o#o#o#######o#o#o#o############...........................",
    ".............................###########o#o#o#o#o#o#o#o#o#o###########.............................",
    "................................###################################................................",
    "..................................###############################..................................",
    "......................................#######################......................................",
    "...........................................#############..........................................."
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

  const { round:R, sin, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,pull=pulse(t,1,23,31,56);
    for(const [r,c] of [[6,'#'],[3,'o'],[1,'#']]){
      let x=66,y=79;
      for(let j=1;j<=44;j++){
        const u=67+j+R(5*pull*j/44);
        const v=R(97+7*sin(j/6.4+pull)-max(0,18-j));
        stroke(x,y,u,v,r,c);
        x=u;y=v;
      }
    }
    rotate(wool,47,58,-.34*pull,2-R(7*pull));
    return canvas;
  };
})();
return yarnball_mono;
},
function(){
const threadspool_mono = (() => {
  // 糸巻き　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const spool = { x: 11, y: 1, rows: [
    "...................................###############...................................",
    ".........................###################################.........................",
    "....................#############################################....................",
    "...............################oooooooooooooo#o#o#o###################...............",
    "............############oooooooooooooooooooooooooooooooooooo#############............",
    "..........#########oooooooooooooooooooooooooo#o#o#o#o#ooooooooo#o##########..........",
    ".......########ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo########.......",
    "......######ooooooooooooo###o###o#o#o###########o#o#o###o###o#o#o#ooooooo######......",
    "....#####ooooooooooo#o#o#ooooooooo#################ooooooooooooooooooooooooo#####....",
    "...#####ooooooooo#o#o#o#o#o#o#o#######o#######o#######o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..####oooooooooo#oooooooooooooo#######################ooooooooooooooooooooooooo####..",
    ".####oooooooo#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###ooooooooooooooooooooooooo##o#####################o##ooooooooooooooooooooooooo###.",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o###o#o####",
    "###oooooooooooooooooooooooooo##o#o#################o#o##oooooooooooooooooooo#ooooo###",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o###o#o####",
    "####ooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o###ooooooooooooooooooooo#oooooo####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o#####ooo#o#o#o#o#o#o#o#o#o###o#o######",
    "######ooooooooooooooooooooooooooooo###############oooooooooooooooooooooo#oooooo######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#########oooo#o#o#o#o#o#o#o#o#o###o#o#o########",
    "###o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###ooo###",
    "######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#o####",
    "###o#o#ooo#####ooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooo#####o#ooooo###",
    "########o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#############o#o####",
    "###o#o#oooooooo##########ooooooooooooooooooooooooooo#ooooooo###########o###o#o#ooo###",
    "######o#o#o#o#oooooo##############o#o#o#o#o#o#o#o#o###########################o#o####",
    ".####o#ooooooooooooooooo#####################################o#o#o#o#o#o#o#o#ooooo##.",
    ".#######o#o#o#ooooooooo#o#ooo#o#o#o###############o#o#########################o#o###.",
    "..###o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###..",
    "...###o###o#o#ooooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o###...",
    "....####oo#ooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    ".....#####o####oooooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###########################.....",
    ".....#######oo#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o########.....",
    ".....##########oooo###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#############.....",
    ".....####o###oo####ooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####o###o####.....",
    ".....###o#######o#oo######ooo#o#####################################o###########.....",
    ".....######o######ooooooo##########o#o#o#o#o#o#o#############o#o#o#######o######.....",
    ".....#######o#o#########o#o#o#o#o#o###############o#o#o#o#o#####################.....",
    ".....####o###ooooo############oo#ooo#ooo#ooo#ooo#ooo#oo############o#o#o###o####.....",
    ".....###o#####o#ooooooo#########################################o###o###########.....",
    ".....####o#o#####ooooooooo#ooo#########################o#o#o#o#o#o#o#####o#o####.....",
    ".....#######o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################.....",
    ".....########oooo############ooo#ooo#ooo#ooo#ooo#ooo#ooo#############o#o########.....",
    ".....#########o#oooooo##########################################o###o###########.....",
    ".....####o#o#####ooooooooo#o#############################o#o#o#o#o#o#####o#o####.....",
    ".....#####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################.....",
    ".....########oooo##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########o#o########.....",
    ".....#########o#ooooo###########################################o###o###########.....",
    ".....####o#o####oooooooooo#################################o#o#o#o#o#####o#o####.....",
    ".....#####o#o#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################.....",
    ".....########ooo##########oo#ooooooooooooooooooooooo#ooo#o###########o#o########.....",
    ".....#########o#oooo######################o#########################o###########.....",
    ".....####o#o####oooooooooo#################################o#o#o#o#o#####o#o####.....",
    ".....#####o#o#######o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#################.....",
    ".....########ooo#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#########o#o########.....",
    ".....#########o#oooo################o#o#o#o#o#o#o###################o###########.....",
    ".....####o#####oooooooooo####################################o#o#o#o#o#####o####.....",
    ".....###o#o#o#######o#o#ooo#o#o#o#o###############o#o#o#o#o###o#################.....",
    ".....########oo#########oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###########o########.....",
    ".....#########o#ooo###############o#o#o#o#o#o#o#o#o#################o###########.....",
    ".....####o#####ooooooooo#####################################o#o#o#o#o#####o####.....",
    ".....###o#o#o#####o#o#ooooo#o#o#o###################o#o#o#o###o###o#############.....",
    ".....########oo########ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########o########.....",
    ".....#########o#oo##############o#o#o#o#o#o#o#o#o#o#o###############o###########.....",
    ".....####o####ooooooooo########################################o#o#o#o#####o####.....",
    ".....###o#o#######o#o#ooooo#o#o#######################o#o#o###o###o#############.....",
    ".....######o#o########oooooo#ooooooooooooooooooooooo#ooo#o#o#o#########o#o######.....",
    ".....#########o#oo############o#o#o#o#o#o#o#o#o#o#o#o#o#############o###########.....",
    ".....####o####oooooooo#########################################o#o#o#o#####o####.....",
    ".....###o#o#######o#o#ooooo#o###########################o#o###o###o#############.....",
    ".....######o#o########oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########o#o######.....",
    ".....#########o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###########.....",
    ".....####o####oooooooo#########################################o#o#o#o#####o####.....",
    ".....###o#o#######o#ooooo#o###############################o###o###o#############.....",
    ".....######o#o#######ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o#o######.....",
    ".....#######o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###########.....",
    ".....####o####ooooooo############################################o#o#o#####o####.....",
    ".....###o#o#####o#o#ooooo#o###############################o###o###o#############.....",
    ".....######o########oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#########o######.....",
    ".....#######o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.....",
    ".....####o###ooooooo###################o#o#o#o###################o#o#o#o###o####.....",
    ".....###o#o#####o#ooooooo#####################################o###o#############.....",
    ".....######o#######ooooooooo#ooo#ooo#oo#######oo#ooo#ooo#o#o#o#o#o#######o######.....",
    ".....#######o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.....",
    ".....####o###oooooo################o#o#o#o#o#o#o#o#################o#o#o###o####.....",
    ".....###o#o#####o#ooooo#o#####################################o###o#############.....",
    ".....######o#######ooooooooo#ooo#oo###############oo#ooo#o#o#o#o#o#######o######.....",
    ".....#######o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################.....",
    ".....####o###oooooo##############o#o#o#o#o#o#o#o#o#o###############o#o#o###o####.....",
    ".....###o#o#####o#ooooo#######################################o###o#############.....",
    ".....######o######oooooooooo#ooo#####################ooo#o#o#o#o#o#######o######.....",
    ".....#######o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################.....",
    ".....####o###ooooo#############o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o###o####.....",
    "....####o#o###o#ooooooo#######################################o###o##############....",
    "...######o#o#####ooooooooooo#oo#######################oo#o#o#o#o#o#o#####o#o######...",
    "..##########o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######################..",
    ".####o#######oooo############o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#######o####.",
    ".###oo####o###o#oooooo############################################o#############o###.",
    "###ooo###o#o#####ooooooooooo#############################o#o#o#o#o#o#####o#o###ooo###",
    "####o#######o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################o####",
    "###oooo####o#oooo###########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o####oooo###",
    "####o#o#####o#o#ooooo#############################################o###########o#o####",
    "#####oooo####ooooooooooooooo#############################o#o#o#o#o#o#o#o####oooo#####",
    "######o#o#o#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o######",
    "###o###oooooo########ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooooo###o###",
    "##########o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#####o####",
    "###o#o######ooooooooo###########################################ooooooooo#####oooo###",
    "########o#######o#o#o#o#o#o###############################o#o#o#o#o#o#########o#o####",
    "#####o#ooooo#######ooooooooooooooooooooooooooooooooooooooooooooooo#########o#o#ooo###",
    ".#####o#ooo#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o###.",
    ".####o#ooooooooooooo##############ooooooooooooooooo##############o#o#o#o#o#o#oooo###.",
    "..######o#o#ooooooooooo#o##########################################################..",
    "...####o#ooooooooooooooooooooooo#o#################o#o#o#o#o#o#o###o###o###o#o####...",
    "....####o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o######....",
    "......####oo#o#ooooooooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......#####o######oooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########################.......",
    "..........#####ooo#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    "............#######oooo###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########............",
    "...............##########ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...............",
    "....................################o#o#o#o#o#o#o################....................",
    ".........................###################################.........................",
    "...................................###############..................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 18, 1, 1);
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,unwind=pulse(t,3,22,31,51);
    paint(spool);
    for(let i=0;i<3;i++){
      const dx=(i*25+R(21*unwind))%70-35;
      const y=34-R(abs(dx)/5);
      stroke(52+dx,y,55+dx,y,0,i===1?'o':'#');
    }
    const y=68-R(22*unwind);
    for(const [r,c] of [[4,'#'],[2,'o'],[1,'#']]){
      stroke(26,y+11,83,y,r,c);
      stroke(83,y,94,y+2,r,c);
      stroke(94,y+2,101,y+9,r,c);
      stroke(101,y+9,101,91+R(18*unwind),r,c);
    }
    return canvas;
  };
})();
return threadspool_mono;
},
function(){
const thimble_mono = (() => {
  // 指ぬき　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const silver = { x: 5, y: -1, rows: [
    "...........................................#########################...........................................",
    "....................................######################################.....................................",
    ".................................#############################################.................................",
    "..............................##################################################...............................",
    "............................#######################################################............................",
    "..........................##############o#o#o#o#o#o#o#o#ooooooo#o#o#o#o##############..........................",
    "........................###########ooooooooooooooooooooooooooooooooooooooooo##########.........................",
    ".......................#########o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#########.......................",
    "......................#######oooooooooooooooooooooooooooooooooooooooooooooooooooo########......................",
    ".....................#######o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....................",
    "....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....................",
    "....................######o#o#o#ooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######....................",
    "...................######o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo######...................",
    "..................########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o######..................",
    "..................#####o#ooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#####..................",
    ".................#######o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#####.................",
    ".................####o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo####.................",
    "................########o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o######................",
    "................#####o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#####................",
    "................####o###o#o#ooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo#o#o#o####................",
    "................#####o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooooo#o#ooo#####................",
    "...............#########o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#o#o#####...............",
    "...............######o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooo#o#o#ooo#oo#####...............",
    "...............#####o###o###o#o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooooo###o###o#o#o#o#####...............",
    "...............####o#o#oo###oooo#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o###ooo#ooo#o####...............",
    "...............#########o#o#o#o##oo###o#o#o#o#ooooooooooooooooooo#o#o#o###o###oo###oo#o#o#o#####...............",
    "..............#####o#o#o#####oo###oooooo###o#ooooooooooooooooooooo#o#o#o###o#oo#####oooo#ooo#####..............",
    "..............######o##oo#o#oo#####oooo#####o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#####o#o#o#o######..............",
    "..............#####o#o#oooo#oo##o##ooo#######ooooo#####oooooo#####oooo#######o###o###o#ooo#o#####..............",
    "..............########o#o#o#o###o###oo#######oo#o#######o#oo#######ooo#######oo###o#ooo#o#o######..............",
    "..............#####o#ooooo#ooo#o#o#oo##o#o#o##ooo#######oooo###o###o###o#o#o##o#oo##oooo#ooo#####..............",
    "..............######o#o#oooooo#oo##oooo#o#o#oooo##o#o#o###o#####o###oo##o###oooo###oo#o#o#o#o####..............",
    "..............#####o#o#oooooooo#o#oooo#ooo#o#ooooo#ooo#ooooo#o#o#o#ooo#ooo#o#oooo#oooo#ooo#oo####..............",
    ".............#########o#o#o#oooo#oooooo#####ooo#o#ooo#o#o#oo##oo###oooo#####oooooooo##o#o#o#o#####.............",
    ".............######o#ooo#ooo#oooooooooooo#oooooooo#####oooooo##o##oo#oooo#oooo#o#o#o#o#o#ooo######.............",
    ".............#######o#o#o#o#ooooooooooooooooo#o#oooo#oooo#ooooo#ooooo#ooooooo###o###o###o#o#o#####.............",
    ".............####o#o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#oo###oo#ooo####.............",
    ".............#########o#o#o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o###o#o#o#o#o#o#####.............",
    ".............####o#o#ooo#o#####ooooo#ooooooooooooooooooooooooooooo#o#o#o#o#o#o###o#o#####ooo#o####.............",
    "............########o#o#oo##o##ooo#####oo#ooo#o#o#o#o#o#o###o#o#o#oo#####oo#o#####ooo###ooo#o######............",
    "............#####o#o#o#oo##ooo##o#######ooooo#####oooooo#####oooooo#######ooo##o##ooooo#oo#ooo#####............",
    "............##########o#ooo#o#ooo###o###o#oo#######oo#o#######o#o#o###o###o###o#####o#o#o#o#o######............",
    "............#####o#o#ooo#o#ooo#o###o#o###ooo###o###oooo#######oooo###o#o###ooo#o#ooooo#ooooo#oo####............",
    "............####o###o#o#ooo#o#ooo#o#o#o#ooo###o#o###o###o#o#o###ooo#o###o#ooo#ooo#o#ooooo#o#o#o####............",
    "............#####o#ooo#ooooo#oooo##ooo##oooooo#ooo#ooooooo#oooooooo##ooo##oooo#o#ooo#ooooo#ooo#####............",
    "...........#########o#o#o#ooooo#oo##o##oo#oo##ooo##oo#o#ooo#o#o#o#oo##o##oo#ooo#ooo###o#o#o#o#o#####...........",
    "...........######o#o#oo##ooooooooooo#oooooooo##o##oooooo#####ooooooooo#ooooo#ooooo#o#o#o#ooo#oo#####...........",
    "...........#####o###o#####o#ooooooooooooo#ooooo#ooooo#oooo#oooo#o#ooooooooo#o##oo###o###o#o#o#o#####...........",
    "...........######o#ooo###o#ooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#o#o#o#o#ooo#ooo######...........",
    "...........#########oo###oo#oo##ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#####...........",
    "...........####o#o#o###o##ooo###oooooooo#ooooooooooooooooooooooooo#o#o#o#o###o#o#o#####o#ooo#ooo####...........",
    "...........#####o###ooo#oooo#####ooooo#####oo#o#o#o#o#o#o#o#o#o###o#o#o#o#####o#oo##o##oo#o#o#o#####...........",
    "..........#####o#o#ooooo#o#o#####oooo#######ooooo#####oooooooo#####ooo#o#######o###o#o##oo#ooo#o#####..........",
    "..........##########oo###oo###o###o#o###o###o#oo#######oo#o#o#######o#oo#######oooo###ooo#o#o#o######..........",
    "..........#####o#o#o#oo#oooo#o#o#ooo###o#o###ooo###o###oooooo#######oo###o#o#o###o#ooo#o#ooo#ooo#####..........",
    "..........######o###o#ooo#oo#oo##oooo#o#o#o#ooo###o#o###o#o#####o#####ooo###o##oooo#o#ooo#o#o#o#o####..........",
    "..........#####o#o#ooo#ooo#oo###ooooo##ooo##oooooo#ooo#ooooooo#o#o#ooo#o#ooo#o#o#ooo#ooooo#ooo#oo####..........",
    "..........##########o#o#o#oooo#oooo#oo##o##oo#oo##ooo##oo#o#o#ooo#o#o#ooo#####oo##ooooo#o#o#o#o#o####..........",
    ".........######o#o#o#ooo#ooooooooooooooo#oooooooo##o##oooooooo#####ooo#oooo#oooo#o#ooo#o##oo#ooo######.........",
    ".........#######o#o#o#o#o#ooooooooooooooooooo#ooooo#ooooo#o#oooo#oooo#o#ooooooo#o###o#######o#o#o#####.........",
    ".........######o#o#ooo#oo##ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o###ooo#oo#####.........",
    ".........#########o#o#oo###oooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo###oo#o#o#####.........",
    ".........####o#o#ooo#oo#####oooooo#ooooooooooooooooooooooooooooooo#o#o###o#o#o#oo###oo###o###ooo#o####.........",
    ".........#######o#o#o#o#####oooo#####oooo#ooo###o#o#o#o#o#o#o#o#o#o#o#####o#o##o#####oooo##oo#o#o#####.........",
    "........#####o#o#o#ooo##oo###oo#######oooooo#####oooooooo#####oooo#o#######ooo#o#####o#ooo#ooo#ooo#####........",
    "........##########o#ooo#o#o#ooo###o###o#o#o#######o#o#oo#######oo#oo#######oo#o###o###oo###oo#o#o######........",
    "........#####o#o#ooo#oo#oo##oo###o#o###oooo#######oooooo###o###ooo###o#o#o###ooo#o#o#oooo#oo#ooo#o#####........",
    "........########o#o#o#oo###oooo#o#o#o#ooo###o#o#o###o#o###o#o###o#ooo###o##oo##o#oo##o##ooo#o#o#o######........",
    "........#####o#o#o#oooooo#ooooo#ooooo#oooooooo#ooooooooooo#ooo#ooo#o#ooo#o#ooo#oo###oo#o#o#ooo#ooo#####........",
    "........##########o#o#oooooooooo##o##oo#o#o#ooo#o#o#o#oo##ooo##oo#ooo#####ooo#oooo#oooo###o#o#o#o#o####........",
    "........#####o#o#ooo#ooo#ooooooooo#ooooooooo#####oooooooo##o##oooo#oooo#oooo#o#ooooooo#o#ooo#ooo#oo####........",
    ".......#####o###o#o###o#ooooooooooooooooo#oooo#oooo#o#ooooo#ooooo#o#ooooooo#o#o#o#o#o###o#o#o#o#o#o#####.......",
    ".......######o#o#oo###oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo######.......",
    ".......###########o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#####.......",
    ".......####o#o#o#o#####o#o###ooooooooo#ooooooooooooooooooooooooooo#o#o#o#o#o###o#o#o#####ooo#ooo#ooo####.......",
    ".......#####o###ooo#o#ooo#####oooooo#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##o#####oo#o#o#o#o#####.......",
    ".......####o#o#oooooo#ooo##o##ooooo#######ooooooo#####ooooooooo#####oo#ooo#######o###o#o###ooo#ooo#o####.......",
    "......##########o#o#o#o###o#o###ooo###o###o#o#oo#######oo#o#oo#######oo#oo#######ooo##o##oo#o#o#o#o######......",
    "......#####o#o#o#ooo#ooooo#o#ooooo###o#o###ooooo###o###ooooooo###o###o#o###o#o#o###o#ooo#o#o#ooo#ooo#####......",
    "......######o###o#ooooo#o#ooo#ooooo#o#o#o#ooo#o###o#o###o#o#o###o#####o#oo##o###ooooo###oo##o#o#o#o######......",
    "......#####o#o#ooo#ooo#ooo#o#oooooo#ooooo#oooooooo#ooo#ooooooo#o#o#o#ooooo#ooo#o#o#ooo#ooo#ooo#ooo#oo####......",
    "......##########o#o#o#o#ooo#ooo#oooo##o##oo#o#oo##ooo##oo#o#oo##ooo##oo#ooo#####ooo#ooooo#o#o#o#o#o#o####......",
    "......#####o#o#o#ooo#ooooooooooooooooo#oooooooooo##o##ooooooooo##o##oo#o#oooo#oooo#o#ooo#o#o#ooo#ooo#####......",
    ".....#######o###o#o#o#o#ooooooooooooooooooooo#ooooo#ooooo#o#ooooo#ooooo#o#ooooooo###o###o#####o#o#o#o#####.....",
    ".....######o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#oo###oooo#oo#####.....",
    ".....###########o#o#o###ooo#ooo#ooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o###o###o###o###o#o#o#o#####.....",
    ".....######o#o#o#ooo#####ooooooo#ooooooooooooooooooooooooooooooooooo#o#o###o#o#o#oo###oo#o#####o#ooo######.....",
    ".....#######o###o#oo##o##ooooo#####oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#oo#####oooo#o#ooo#o#o#####.....",
    ".....####o#o#o#ooo###o#o##ooo#######ooooooo#####ooooooooo#####oooooooo#######o#o#o#####o#oooo#oooo#ooo####.....",
    "....##########o#o#ooo#o#ooo#o###o###o#o#oo#######oo#o#oo#######oo#o#oo#######oo###########o###o#o#o#o######....",
    "....#####o#o#ooo#ooo#ooo#ooo###o#o###ooooo###o###ooooooo###o###ooooo###o#o#o###ooo#o#o#ooooo#ooo#ooo#o#####....",
    "....########o#o#o#ooo#o#ooooo#o#o#o#ooooo###o#o###o#o#o###o#o###o#o#oo##o###ooo#oo#oo##oo##oooo#o#o#o######....",
    "...######o#o#o#ooo#ooo#oooooo##ooo##oooooo#ooo#ooooooooooo#ooo#ooooooo#ooo#o#o#o#oo###oo#o#ooo#ooo#ooo######...",
    "..############o#o#o#ooooooo#oo##o##oo#o#oo##ooo##oo#o#oo##ooo##oo#o#ooo#####ooo##ooo#ooo##o#o#o#o#o#o########..",
    "..#########o#ooo#ooo#ooooooooooo#oooooooooo##o##ooooooooo##o##oooooo#oooo#oooo#o#ooooooo#o#o#ooo#ooo#########..",
    ".#############o#o#o#o#ooooooooooooooo#ooooooo#ooooo#o#ooooo#ooooo#o#o#ooooooo#o#o###o###o###o#o#o#############.",
    ".####o#o###########ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o###########ooo####.",
    ".#####################o#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###o###############o#o#####.",
    ".####o#o#o#o###############ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o##############oo#ooo#o####.",
    ".#######oo##o#o##################oooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#ooo#####.",
    ".####o#ooooooooooooo######################ooooooooooooooooooooooooooo######################o#o#o#ooooooooo####.",
    ".#######ooooooooo#o#oooo#######################################################################oooooooooo#####.",
    ".####o#o#oooooooooooooooooooo######################################################o#o###ooooooooooooooo#o####.",
    ".#######o###ooooooooooooooooooo#o#ooo#####################################o#o#o#o#o##oooooooooooooo#o#o#o#####.",
    "#####o#o#o#o#ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooooooooooooooo#ooooooooo#####",
    "##############o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#######o#o#o#o######",
    "#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o###ooo#ooo#o#####",
    "########o###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###############o#o#o#o######",
    "#####o#o#o#o#ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#####",
    "##############o#o#o#ooooooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o######",
    "#####o#o#o###ooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###o###o###ooo##oo#o#####",
    "########o#######o#o#ooooooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o######",
    "#####o#o#o#o#oo###oooooooooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####oooooooo#####",
    ".#############ooo#####ooooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#####.",
    ".######o#o#o#ooooooooo#####ooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#########o###ooo#ooo######.",
    "..##########o#o#o#o#oooooo######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o########..",
    "...##########ooooooooooooooooooo########oooooooooooooooooooooooooooooo###########o#o#o#o#o#o#o#o#ooo########...",
    "....##########o#o#o#ooooooooooo#o#o#ooo#################################o#o#o#o#o#o########################....",
    "......############oooooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###o###o###########......",
    "........#############oooooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################........",
    "..........################oooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###############..........",
    ".............#####################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################............",
    "...............###########################oooooooooooooooooooooooooooo##########################...............",
    "...................##########################################################################..................",
    ".......................##################################################################......................",
    ".............................######################################################............................",
    ".....................................#######################################...................................",
    "........................................................#......................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 20, 1, 1);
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

  const { round:R, sin, cos, abs, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,a=pulse(t,7,20,24,37)-.4*pulse(t,37,41,43,49);
    const angle=-.083*a,dy=-R(2*abs(a));
    rotate(silver,60,108,angle,0,dy);
    if(t>12&&t<43){
      const row=floor((t-13)/5),i=(t-13)%5-2;
      const v=(i+(row%2?.29:-.29))*.354;
      const x=(32+row*1.55)*sin(v),y=22+12*row+8*cos(v)-108;
      glint(60+R(x*cos(angle)-y*sin(angle)),108+dy+R(y*cos(angle)+x*sin(angle)),3);
    }
    return canvas;
  };
})();
return thimble_mono;
},
function(){
const zipper_mono = (() => {
  // ファスナー　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const slider = { x: 36, y: -16, rows: [
    "..................#############..................",
    "............#########################............",
    ".........###############################.........",
    "........#################################........",
    ".......########o#ooo#o#o#o#o#o#o#o########.......",
    "......#####oooooooooo#######ooo#o#o########......",
    ".....####oooooooooo###########oooooo########.....",
    "....###oooooooo#oo###oooooo#####o#o#o#o#o####....",
    "...####o#ooooo#o#o##oooooooo###o#o#o##########...",
    "...####oooooooooo##oo#ooooo#o###o#o###o#######...",
    "...####o#ooooo#oo##ooooo#o#o#####o#o##########...",
    "..####ooooooooo#o##oooooooo#o###o#o#o#o#o#o####..",
    "..#####ooooooo#o###ooooo#o#o#####o#o#######o###..",
    ".#####ooooooooooo##oo#ooooo#o###o#o###o###oo####.",
    ".####o#o#ooooo#oo##ooooo#o#o#####o#o#######o####.",
    "####o#oooooo#######oooooooo#o#########o#o#ooo####",
    "#######o#o#########ooooo#o#o###############o#####",
    "####o#oooo#########oo#ooooo#o#############ooo####",
    ".####o#o#####oooo##ooooo#o#o###############o####.",
    ".###o#ooo###ooooo##oooooooo#o###o#o#o###o#oo####.",
    ".######o#####oooo##ooooo#o#o###############o####.",
    "..####oo####ooooo###o#ooooo#o###o#o#######oo###..",
    "..###o#o#####ooooo###ooo#o#o###o###############..",
    "..####oo####ooooooo###########o#o#o#o#####o####..",
    "...####o#####ooooooo#########o#o##############...",
    "...###oo####ooooo#ooooooooooo#o#o#o###########...",
    "....#########ooooooo#o#o#o#o#o#o#############....",
    ".....#######ooooooooooooooooo#o#o#o#o#######.....",
    "......#######oooooo############o#####o#####......",
    ".......#####ooooo###############o#o#######.......",
    ".......######oooo####################o####.......",
    ".......#####ooooo###o###o###o###o#o#oo####.......",
    ".......######oooo####################o####.......",
    "......######ooooo###############o#o########......",
    "......#######oooo####################o#####......",
    "......######ooooo###o###o###o###o#o#oo#####......",
    "......######ooooo####################o#####......",
    "......######ooooo###############o#o########......",
    "......######ooooo####################o#####......",
    "......####o#ooooo###o###o###o###o#o#ooo####......",
    "......######ooooo####################o#####......",
    "......####o#ooooo###############o#o###o####......",
    ".....#######ooooo####################o######.....",
    ".....#####o#oooooo##############o#o#ooo#####.....",
    ".....#######ooooooo############o#####o######.....",
    ".....#####o#ooooo#ooooooooooo#o#o#o###o#####.....",
    ".....#######ooooooooooooooooooooo####o######.....",
    ".....#####o#ooooooooooooooooo#o#o#o#ooo#####.....",
    ".....########ooooooo#o#o#o#o#o#o#####o#o####.....",
    ".....#####o#ooooooooooooooooooooooo###oo####.....",
    ".....####o###oooooooooooooooooooooo##o#o####.....",
    ".....#####o#ooooooooooooooooooooooo#ooo#####.....",
    ".....########ooooooo#o#o#o#o#o#o#####o######.....",
    "......######ooooo#ooooooooooo#o#o#o########......",
    "......#####################################......",
    ".......###################################.......",
    "........#################################........",
    ".........###############################.........",
    "...........###########################..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 18, 1, 1);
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const latch=72-R(45*pulse(t,2,22,29,52));
    for(let y=0;y<=122;y++){
      const gap=R(max(0,latch-y)*.46);
      for(const side of [-1,1]){
        for(let i=0;i<=26;i++){
          const x=60+side*(gap+i);
          let c='#';
          if(y>=3&&y<120&&i>=2&&i<24){
            const density=i<11?15:i<14?9:i===15?16:i===22?12:10;
            c=i===19&&y%6<3?'o':shade(i,y,density);
          }
          dot(x,y,c);
        }
      }
      if(y<6||y>=117) continue;
      // 交互に差し込む金属の歯
      const k=(y-6)%12,j=k%6;
      
      for(const side of [-1,1]){
        const long=(k<6)===(side<0);
        for(let i=long?-3:4;i<=11;i++){
          const x=60+side*(gap+i);
          const c=j===0||j===5||i===-3||i===11?'#':j===1||i===10?'o':shade(i,y,j===2?3:8);
          dot(x,y,c);
        }
      }
    }
    paint(slider,0,latch);
    return canvas;
  };
})();
return zipper_mono;
},
function(){
const sewbutton_mono = (() => {
  // ボタン　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const button = { x: 0, y: 3, rows: [
    "......................................................#############......................................................",
    "...............................................###########################...............................................",
    "...........................................###################################...........................................",
    "........................................#########################################........................................",
    ".....................................#################ooooooooooooo#################.....................................",
    "..................................###############o#ooooooooooooooooooo#o###############..................................",
    "................................############o#ooooooooooooooooooooooooooooooo############................................",
    "..............................###########o#ooooooooooooooooooooooooooooooooooo#o###########..............................",
    "............................##########ooooooooooooooooooooooooooooooooooooooooo#ooo##########............................",
    "...........................########o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o########...........................",
    ".........................#########ooooooooooooooooooo#ooo#ooo#ooo#ooooooooooooooo#o#o#o#########.........................",
    "........................#######o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#######........................",
    "......................#######oooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo########......................",
    ".....................########ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    "....................######ooooooooooooooo#ooo#ooo#ooo#o###########ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######....................",
    "...................######o#ooooooooo#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o######...................",
    ".................######ooooooooooooooooooooooo##########o#o#o#o#o###########ooo#ooo#ooo#ooo#ooo#oo######.................",
    "................#######ooooooooo#o#o#o#o#o#####################################o#o#o#o#o#o#o#o#o#o#######................",
    "...............#######ooooooooooo#ooo#oo######o###o###o###o###o###o###o###o#######o#o#o#o#o#o#o#o#o#######...............",
    "..............#######ooooooooo#o#o#o#o#############################################o#o#o#o#o#o#o#o#o#######..............",
    ".............######ooooooooooooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oo#ooo#ooo#o#o#o#######.............",
    ".............######ooooooo#o#o#o#o#####################################################o#o#o#o#o###o########.............",
    "............######ooooooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o######............",
    "...........######ooooooo#o#o#o#o#########################################################o#o#o#o#o#o#o#o######...........",
    "..........#####oooooooooooooooo###o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o######..........",
    ".........######ooooooo#o#o#o###########################o###o###o###############################o###o###o########.........",
    ".........#####ooooooo#ooo#oo######o###o###o#######o#o#o#o#o#o#o#o#o#o#o#######o###o###o#######o#o#o#o#o#o#o#####.........",
    "........#####ooooooo#ooo#o#######################o###o###o###o###o###o###o#####################o#o#o#o#o#o#o#####........",
    ".......#####oooooooooooooo####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#####.......",
    ".......####o#ooooo#oooooo##################o###o###o###o###o###o###o###o###o###o###################o###o###o######.......",
    "......#####oooooo#ooooooo#####o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#####o#o#o#o#o#o#o######......",
    "......#####ooooooooooooo#############o###o###o###o###o###o###o###o###o###o###o###o###############o#o#o#o#o#o#o#####......",
    ".....#####ooooooooooooo###o#o#o#o###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#####.....",
    ".....####ooooooo#ooooo#############o###o###########o###o###o###o###o###############o###############o###o###o###o####.....",
    "....######ooooooooooo#####o###o###o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o###o###o#####o#o#o#o#o#o######....",
    "....#####ooooo#ooooo#############o#######o#######o#######o###o###o#####o#######o#####o###############o#o#o#o#o#o#####....",
    "...#####ooooooooooooo###o#o#o#o#ooo#####o###############o#o#o#o#o####oo###############o#o#o#o#o#o###o#o#o#o#o#o#o#####...",
    "...####ooooooooooo#o###########o#o#o###################o#o#o#o#o#o###################o#o#o#############o###o###o######...",
    "...####ooooooooooooo##o###o###ooo#o###o#################o#o#o#o#o###o#################o#o#o###o###o###o#o#o#o#o#o#####...",
    "..#####ooooooooooo###########o#o#o###o###################o#o#o#o###o###################o#o#o###########o#o#o#o###o#####..",
    "..####ooooooooooooo###o#o###ooo#ooo#o######.....########o#o#o#o#o#o######.....########o#o#o#o###o#o###o#o#o#o#o#o#o####..",
    "..#####ooooooooooo#########o#o#o#o#######.........#######o#o#o#o#######.........#######o#o#o#o#########o###o###########..",
    "..####ooooooooooo#####o###ooo#ooo########.........########o#o#o########.........########o#o#o#o###o#####o#o#o#o#o#o####..",
    ".####ooooooooooooo#######o#o#o#o#o######...........######o#o#o#o######...........######o#o#o#o#o#######o#o###o###o######.",
    ".####oooooooooooo###o#o#ooo#ooo#ooo#####...........#####o#o#o#o#o#####...........#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#####.",
    ".####o#ooo#ooooo#########o#o#o#o#o######...........######o#o#o#o######...........######o#o#o#o#o########################.",
    ".#####ooo#ooooooo######oo#ooo#ooo#o######.........######o#o#o#o#o######.........######o#o#o#o#o#o#######o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#######o#o#o#o#o#o#o#####.........#####o#o#o#o#o#o#####.........#####o#o#o#o#o#o#o#######o###o###o######.",
    "####ooooooooooooo###o###ooo#ooo#ooo########.....########o#o#o#o#o########.....########o#o#o#o#o#o###o###o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#######o#o#o#o#o#o#o###################o#o#o#o#o#o###################o#o#o#o#o#o#o#######################",
    "####o#ooo#ooo#oo##o###ooo#ooo#ooo#ooo#o#############o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#######o###o###o#######",
    "####oooooooooooo##o#o#o#ooo#ooo#ooo#ooo#ooo#####ooo#o#o#o#o#o#o#o#o#o#ooo#####ooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################",
    "####o#ooo#ooo#oo##o###ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o#######",
    "####oooooooooooo##o##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################",
    "####o#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o#######",
    "#####oooooooooooo####oo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#####################",
    "######ooo#ooo#ooo#####ooo#ooo#ooo#ooo#o###o#o#o#o###o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#o#o#ooo######",
    "#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#######o#####o#o#o#o#o#o#####o#######o#####o#o#o#o#o#o#o#######o###o###o#######",
    "######oooooooooooo##o#o#ooo#ooo#ooo#####o###############o#o#o#o#o####oo###############o#o#o#o#o#o#o#o###o#o#o#o#ooo######",
    "#######o#o#o#o#o#o#####o#o#o#o#o#o#o###################o#o#o#o#o#o###################o#o#o#o#o#o#o#############o#o#######",
    "######ooo#ooo#ooo#o####oo#ooo#ooo#o###o#################o#o#o#o#o###o#################o#o#o#o#o#o#####o#o#o#o#ooooo######",
    "#######o#o#o#o#o#o#####o#o#o#o#o#o###o###################o#o#o#o###o###################o#o#o#o#o#o#######o###o#o#o#######",
    ".######oooooooooooo#####ooo#ooo#ooo#o######.....########o#o#o#o#o#o######.....########o#o#o#o#o#o#####o#o#o#o#ooo#######.",
    ".######o#o#o#o#o#o#o#####o#o#o#o#o#######.........#######o#o#o#o#######.........#######o#o#o#o#o###############o########.",
    ".#######o#ooo#ooo#o#o###o#ooo#ooo########.........########o#o#o########.........########o#o#o#o#o###o#o#o#o#ooooo#######.",
    ".########o#o#o#o#o#o#####o#o#o#o#o######...........######o#o#o#o######...........######o#o#o#o#o#####o###o###o#o########.",
    ".########oooooo#ooo#oo####o#ooo#ooo#####...........#####o#o#o#o#o#####...........#####o#o#o#o#o#####o#o#o#o#oooo########.",
    ".########o#o#o#o#o#o#o#####o#o#o#o######...........######o#o#o#o######...........######o#o#o#o###############o##########.",
    "..########ooo#o#o#o#o#o####oo#ooo#o######.........######o#o#o#o#o######.........######o#o#o#o#####o#o#o#o#ooooo########..",
    "..#########o#o#o#o#o#o#o#####o#o#o#o#####.........#####o#o#o#o#o#o#####.........#####o#o#o#o#####o###o###o#o#o#########..",
    "..####o#####ooo#ooo#ooo#o####oo#ooo########.....########o#o#o#o#o########.....########o#o#o#####o#o#o#o#o#ooo#####o####..",
    "...########o#o#o#o#o#o#o###o###o#o#o###################o#o#o#o#o#o###################o#o#o###o###########o#o##########...",
    "...#########o#o#o#o#o#o#o#ooooooo#ooo#o#############o#o#o#o#o#o#o#o#o#############o#o#o#o#ooooo#o#o#o#o#ooooo#########...",
    "...##########o#o#o#o#o#o#o#ooo###o#o#o#o###########o#o#o#o#o#o#o#o#o#o###########o#o#o#o###ooo###o###o###o############...",
    "....####o####oo#ooo#ooo#ooo#oooo#oo#ooo#ooo#####ooo#o#o#o#o#o#o#o#o#o#ooo#####ooo#o#o#o##oooo#o#o#o#o#ooooo#####o####....",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#############....",
    ".....#####o#####o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#ooooo#####o#####.....",
    ".....############o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o###o###o#o############.....",
    ".....#####o#o####oo#ooo#ooo#ooo#oooooo##ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#o#o#o#o#ooooo#####o#o#####.....",
    "......#############o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#############......",
    ".......#####o#######o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#ooooo#######o#####.......",
    ".......##############o#o#o#o#o#o#o#o#o#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo###o###o###o#o#o#o##############.......",
    "........####o#o######oo#ooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#ooooooo#######o#o####........",
    "........###############o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#################........",
    ".........#####o#o#o#####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#ooooo#o#####o#o#o#####.........",
    "..........###############o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o#o#o#################..........",
    "..........######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#ooooooo#o#####o#o#o######..........",
    "...........####################o###o###o###o###o###o###o#############################o#o#o####################...........",
    "............########o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#######o#o#o######............",
    ".............##################o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o###o##################.............",
    "..............########o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#######o#o#o#o######..............",
    "...............####################o###o###o###o###o#################o#o#o#o#o#o#o########################...............",
    "................########o#o#o#########o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#########o#o#o#o######................",
    ".................########################o#o#o#o#o###o###o###o#o#o#o#o#o#o###o##########################.................",
    "..................########o#o#o#o###########o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o###########o#o#o#o#o######..................",
    "...................###################################################################################...................",
    "....................##########o#o#o#o#o###############o#o#o#o#o#o#o###############o#o#o#o#o##########....................",
    ".....................###############################################################################.....................",
    ".......................###########o#o#o#o#o#o#o###########################o#o#o#o#o#o#o###########.......................",
    "........................#########################################################################........................",
    ".........................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.........................",
    "...........................###################################################################...........................",
    ".............................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.............................",
    "...............................###########################################################...............................",
    ".................................#####################o#o#o#o#o#o#o#####################.................................",
    "...................................###################################################...................................",
    ".....................................###############################################.....................................",
    "........................................#########################################........................................",
    "...........................................###################################...........................................",
    "...............................................###########################...............................................",
    "......................................................#############......................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 21, 1, 1);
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

  const { round:R, sin, cos, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    const rock=pulse(t,4,15,18,32)-.46*pulse(t,31,36,38,46);
    rotate(button,60,102,.16*rock,-R(5*rock),-R(3*abs(rock)));
    if(t>=8&&t<26){
      const a=3.35+(t-8)/12;
      glint(60+R(50*cos(a)+2*rock),56+R(45*sin(a)),t<12||t>22?3:5);
    }
    return canvas;
  };
})();
return sewbutton_mono;
},
function(){
const safetypin_mono = (() => {
  // 安全ピン　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wire = { x: -3, y: 5, rows: [
    "..................................................................................#........",
    "...............................................................................#######.....",
    "..............................................................................#########....",
    "............................................................................############...",
    "...........................................................................#######o######..",
    "..........................................................................#####oo#o#o#####.",
    ".........................................................................#####oooo#ooo####.",
    ".......................................................................#####ooooo#o#o#####.",
    "......................................................................#####ooooo#ooo#oo####",
    ".....................................................................#####ooooo#o#o#o#####.",
    "....................................................................#####ooooo#ooo#ooo####.",
    "...................................................................#####ooooo#o#o#o#o#####.",
    "..................................................................#####ooooo#ooo#ooo#####..",
    ".................................................................####oooooo#o#o#o#o#####...",
    "...............................................................#####oooooo#ooo#ooo#####....",
    "..............................................................#####oooo#o#o#o###o#####.....",
    ".............................................................#####oooooo#ooo#oo######......",
    "............................................................#####oooo#o#o#o#########.......",
    "...........................................................#####oooooo#ooo#oo######........",
    "..........................................................#####oooo#o#o#o#########.........",
    ".........................................................#####oooooo#ooo#oo#####...........",
    "........................................................#####oooo#o#o#o########............",
    ".......................................................#####oooooo#ooo#o######.............",
    ".....................................................######oooo#o#o#o########..............",
    "....................................................######oooooo#ooo#o######...............",
    "...................................................######oooo#o#o#o#o#####.................",
    "..................................................#####ooooooo#ooo#o#####..................",
    ".................................................#####ooooo#o#o#o#o#####...................",
    "................................................#####ooooooo#ooo#o#####....................",
    "...............................................#####ooooo#o#o#o#o#####.....................",
    "..............................................#####ooooooo#ooo#######......................",
    ".............................................#####ooooo#o#o#o#######.......................",
    "............................................#####ooooooo#ooo#######........................",
    "...........................................#####ooooo#o#o#o#######.........................",
    "..........................................#####ooooooo#ooo######...........................",
    ".........................................#####ooooo#o#o#o######............................",
    "........................................#####ooooooo#ooo######.............................",
    ".......................................#####ooooo#o#o#o######..............................",
    "......................................#####ooooooo#ooo######...............................",
    ".....................................#####ooooo#o#o#o######................................",
    "....................................#####ooooooo#ooo######.................................",
    "...................................#####ooooo#o#o#o######..................................",
    "..................................#####ooooooo#ooo######...................................",
    ".................................#####ooooo#o#o#o######....................................",
    "................................#####ooooooo#ooo######.....................................",
    "...............................#####ooooo#o#o#o######......................................",
    "..............................#####ooooooo#ooo#o####.......................................",
    ".............................#####ooooo#o#o#o######........................................",
    "............................#####ooooooo#ooo#o####.........................................",
    "...........................#####ooooo#o#o#o######..........................................",
    "...........................####ooooooo#ooo#o####...........................................",
    "..........................#####oooo#o#o#o######............................................",
    ".........................#####oooooo#ooo#o####.............................................",
    "........................#####oooo#o#o#o######..............................................",
    ".......................#####oooooo#ooo#o####...............................................",
    "......................######ooo#o#o#o######................................................",
    ".....................#####oooooo#ooo#o####.................................................",
    "....................######ooo#o#o#o######..................................................",
    "...................#####oooooo#ooo#o####...................................................",
    "...................#####ooooo#o#o######....................................................",
    "..................#####ooooo#ooo#o####.....................................................",
    ".................#####ooooo#o#o#######.....................................................",
    "................#####ooooo#ooo#o#####......................................................",
    "...............#####ooooo#o#o#######.......................................................",
    "...............####ooooo#ooo#o#####........................................................",
    "..............######ooo#o#o#o#####.........................................................",
    ".............######ooo#ooo#o#####..........................................................",
    "............######ooo#o#o#o#####...........................................................",
    "............#####ooo#ooo#o######...........................................................",
    "...........#####ooooo#o#o######............................................................",
    "..........#####ooooooo#o#o######...........................................................",
    ".........#####ooooo#o#o#############.......................................................",
    "........#####ooooooo#oo################....................................................",
    "........####o#ooo#o#o####################..................................................",
    ".......#####oooooo#ooo#ooo#ooo#o###########................................................",
    ".......#####ooooo#o#o#o#o#o#o#o#o#o#########...............................................",
    "......#####ooooo#ooo#ooo#ooo#ooo#ooo#o#######..............................................",
    ".....#####ooooo#o#o###o#o#o#o#o#o#o#o#o#######.............................................",
    ".....####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####............................................",
    "....######ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####...........................................",
    "...######ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#####..........................................",
    "...#####ooooo#o#o#ooooooooooooooooo#o#o#o#o#o#####.........................................",
    "..#####ooooooo#ooooooooooooooooooooooo#ooo#ooo#####........................................",
    "..####o#ooo#o#o#oooooo#########oooooo#o#o#o#o#o####........................................",
    "..####oo#ooo#ooooooo#############ooo#ooo#ooo#oo#####.......................................",
    ".#####o#o#o#oooooo####################o#o#o#o#o#####.......................................",
    ".####o#ooo#oooooo######################ooo#ooo#o#####......................................",
    ".#####o#o#o#ooo#######.........#########o#o#o#o#o####......................................",
    "#####ooo#oooooo######..............######ooo#ooo#####......................................",
    "####o#o#o#ooooo####.................####o#o#o#o#o#####.....................................",
    "####oo#ooooooo#####.................#####o#ooo#ooo####.....................................",
    "####o#o#o#ooo#####...................#####o#o#o#o#####.....................................",
    "#####ooo#ooo#####....................####ooo#ooo#o####.....................................",
    "####o#o#ooooo####....................#####o#o#o#o#####.....................................",
    "####oo#oooooo####....................####o#ooo#ooo####.....................................",
    "####o#o#ooooo####....................#####o#o#o#o#####.....................................",
    "#####ooo#ooo#####....................####ooo#ooo#o####.....................................",
    "####o#o#ooooo####....................#####o#o#o#o#####.....................................",
    "####oo#ooooooo####..................#####o##oo#ooo####.....................................",
    ".#####o#o#ooo#####..................####o###o#o#o####......................................",
    ".####ooo#ooooo#####................######o#o#ooo#####......................................",
    ".#####o#o##oooo#####.............#######o###o#o#o####......................................",
    "..#####ooo##oo#o######.........########oo##ooo#o####.......................................",
    "..######o#o#o#o#o#####################o#o#o#o#o#####.......................................",
    "...####o#ooo#ooo#o###################ooo#ooo#oo#####.......................................",
    "...#####o#o###o#o#o###############ooo#o###o#o#o####........................................",
    "....####oo#oo##ooo#ooo#########ooooooo##oo#ooo#####........................................",
    "....######o#o###o#o#o#o#o#o#o#ooooooo###o#o#o#####.........................................",
    ".....#####oo#oo##ooo#ooo#ooooooooooo##oo#ooo#####..........................................",
    "......######o#o###o#o#o#o#ooooooo#o###o#o#o#####...........................................",
    ".......#####oo#oo###oo#oooooooooo###oo#ooo#####............................................",
    "........######o#o#o#####o#ooo#####o#o#o#o#####.............................................",
    ".........######o#ooo#o#########o#ooo#oo######..............................................",
    "..........######o#o#o#o#o#o#o#o#o#o#o#######...............................................",
    "...........########ooo#ooo#ooo#ooo#########................................................",
    "............##########o#o#o#o#o###########.................................................",
    "..............##########################...................................................",
    "...............#######################.....................................................",
    "..................#################........................................................",
    ".....................###########..........................................................."
  ] };

  const pin = { x: 24, y: 26, rows: [
    "..................................................................................##...",
    ".................................................................................####..",
    "................................................................................######.",
    "...............................................................................########",
    ".............................................................................##########",
    "............................................................................#####o####.",
    "...........................................................................##########..",
    "..........................................................................####ooo###...",
    ".........................................................................####o#o####...",
    ".......................................................................#####ooo####....",
    "......................................................................#####oo#####.....",
    ".....................................................................#####oo#####......",
    "....................................................................#####oo######......",
    "..................................................................######ooo#o###.......",
    ".................................................................######ooo#o####.......",
    "................................................................####o#ooo#o####........",
    "...............................................................####o#ooo#o####.........",
    "..............................................................####o#ooo#oo###..........",
    "............................................................#####o#ooo#######..........",
    "...........................................................####oo#ooo#oo####...........",
    "..........................................................#####o#ooo###o###............",
    ".........................................................####oooooo#ooo####............",
    "........................................................#####ooooo###o####.............",
    ".......................................................###ooooooo#o#o####..............",
    "......................................................#####ooooo###o####...............",
    ".....................................................####oooooo#o#o#####...............",
    "....................................................#####ooooo#o#o#####................",
    "...................................................####oooooo#o#o#o###.................",
    "..................................................#####ooooo#o#o#o###..................",
    ".................................................####oooooo#o#o#o###...................",
    "................................................#####ooooo#o###o###....................",
    "...............................................####oooooo#o###o####....................",
    "..............................................#####ooooo#o###o####.....................",
    ".............................................####oooooo#ooo#o####......................",
    "............................................#####ooooo#o###o####.......................",
    "...........................................####oooooo#oo##o####........................",
    "..........................................#####ooooo#o###o####.........................",
    ".........................................####oooooo#ooo#o####..........................",
    "........................................#####ooooo#o###o####...........................",
    ".......................................####oooooo#oo##oo###............................",
    "......................................#####ooooo#o###o####.............................",
    ".....................................####oooooo#ooo#oo####.............................",
    "....................................#####ooooo#o#o#o#####..............................",
    "...................................####oooooo#ooo#oo####...............................",
    "..................................#####ooooo#o#o#o#####................................",
    ".................................####oooooo#ooo#oo####.................................",
    "................................#####o#ooo#o#o#######..................................",
    "...............................####oo#ooo#ooo#oo####...................................",
    "..............................#####ooooo#o#o#######....................................",
    ".............................####oooooo#ooo#oo####.....................................",
    "............................#####ooooo#o#o###o###......................................",
    "...........................####oooooo#ooo#ooo####......................................",
    "..........................#####o#ooo#o#o###o####.......................................",
    ".........................####oo#ooo#ooo#ooo####........................................",
    "........................#####o#ooo#o#o###o####.........................................",
    ".......................####oo#ooo#ooo#o#o####..........................................",
    "......................#####o#ooo#o#o###o####...........................................",
    ".....................####oo#ooo#ooo#o#o####............................................",
    "....................#####o#ooooo#o###o####.............................................",
    "...................####oo#ooooooo#o#o####..............................................",
    "..................#####o#ooooo#o#o#o####...............................................",
    "..................###oo#ooooooo#o#o####................................................",
    "................#####o#ooo#o#o#o#o####.................................................",
    "...............####oo#ooo#ooo#o#o####..................................................",
    "..............#####o#ooooo#o#o######...................................................",
    ".............####oo#ooooooo#o#o#####...................................................",
    "............#####o#ooooo#o#o#######....................................................",
    "............###oo#ooooooo#o#######.....................................................",
    "...........####o#ooooo#o#o#######......................................................",
    "..........###oo#ooooooo#ooo#####.......................................................",
    ".........####o#ooooo#o#o#######........................................................",
    "........###oo#ooooooo#oo######.........................................................",
    ".......####o#ooooo#o#o#######..........................................................",
    "......###oo#ooooooo#ooo#o###...........................................................",
    ".....####o#ooooo#o#o###o###............................................................",
    "....####o#ooooooo#oo##o####............................................................",
    "....###o#ooooo#o#o###o####.............................................................",
    "...###o#ooooooo#ooo#o####..............................................................",
    "..#####ooooo#o#o#o#o####...............................................................",
    ".#####ooooooo#ooo#o####................................................................",
    "#####ooooo#o#o#o#o####.................................................................",
    "####ooooooo#ooo#o####..................................................................",
    ".####o#o#o#o#o#o####...................................................................",
    "..####ooo#ooo#o####....................................................................",
    "...####o#o#o#o####.....................................................................",
    "....####ooo######......................................................................",
    ".....###########.......................................................................",
    "......#########........................................................................",
    ".......######..........................................................................",
    "........##............................................................................."
  ] };

  const cover = { x: 54, y: -1, rows: [
    "..............................############.........................",
    "...........................##################......................",
    ".........................######################....................",
    ".......................##########################..................",
    "......................##########oooooooo##########.................",
    "....................#########o#o#o#o#o#ooo##########...............",
    "...................#######ooooooooooooooooooo########..............",
    "..................#######o#o#o#o#o#o#ooo#ooo#oo#######.............",
    ".................######oooooooooooooooooooooooooo######............",
    "................#######o#o#o#o#o#o#ooo#ooo#ooo#ooo######...........",
    "...............#####ooooooooo#o#o#o#o#ooooooooooooo######..........",
    "..............#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo######.........",
    ".............#####ooooooo#ooooooooooooooo#o#ooooooooo######........",
    "............#####o#o#o#o#o#o#ooooooooooooo#o#o#ooo#o#o#####........",
    "...........#####ooooooo#ooooooooooooooooooooooo#ooo#ooo#####.......",
    "..........#####o#o#o#o#ooooooooooooooooooooooooo#o#o#o#o#####......",
    ".........#####ooooooooooooooooooooooooooooooooooo#ooo#ooo#####.....",
    "........#####o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o######.....",
    ".......#####ooooo#ooooooooooooooooooooooooooooooooo#ooo#oo#####....",
    "......#####o#o#o#o#ooooooooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#####....",
    ".....#####ooooo#ooooooooooooooooooooo##oooooooooooooo#ooo#o#####...",
    "....#####o#o#o#o#o#o#ooooo#ooo#ooo#o#####o#o#o#ooooo#o#o#o#o####...",
    "...#####ooooo#ooooooooooooooooooooooo#######ooo#ooooooo#ooo######..",
    "..#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#######o#o#ooooo#o#o#o#####..",
    ".#####ooooo#ooooooooooooooooooooooooooooo######oo#ooooooo#ooo#####.",
    ".####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#######o#ooooo#o#o######.",
    "####oooooooooooooooooooooooo#####oooooo#ooo#########ooooooo#o#####.",
    "#####o#o#o#o#o#o#ooo#ooo#############o#o#o#o#o#######ooo#o#o#o#####",
    "#####ooooooooooooooooo################ooo#ooo#oo######ooo#o#o######",
    ".####o#o#o#o#o#ooo#o#####################o#o#o#o#o###o#o#o###o#####",
    ".#####oooooooooooo#######################oo#ooo#ooo###o#o#o#o######",
    "..#####o#o#o#ooo##########.........########o#o#o#o#####o#o#o#o#####",
    "..######oooooo#########.............######ooo#ooo#o###o#o#o#o#####.",
    "...###################.............######o#o#o#o#o#o#####o########.",
    "....################..............######ooo#ooooooo#####o#o#o#####.",
    ".....#############...............######o#o#o#ooooo#o###o#o#o#####..",
    ".......#########................######ooo#ooooooo#o#o#o#o#o######..",
    ".........####..................######o#o#o#ooooo#o###o###o######...",
    "..............................######ooo#ooooooo#o#o#o#o#o#######...",
    "..............................#####o#o#o#ooooo#o###o#o#o#######....",
    ".............................#####ooo#ooooooo#o###o#o#o#o#####.....",
    "............................#####o#o#o#ooooo#o###o###o########.....",
    "...........................#####ooo#ooooooo#o###o#o#o########......",
    "..........................#####o#o#ooooo#o#o###o#o#o########.......",
    ".........................#####ooo#ooooooo#o###o#o#o#o######........",
    ".........................####o#o#ooooo#o#o###o###o########.........",
    "........................#####oo#ooooooo#o#o#o#o#o########..........",
    "........................#####o#ooooo#o#o#o#o#o#o########...........",
    ".......................#####o#ooooooo#o#o#o#o#o########............",
    ".......................######ooooo#o#o###o###o#######..............",
    ".......................#####ooooooo#o#o#o#o#########...............",
    ".......................####o#ooo#o#o#o#o#o########.................",
    ".......................####oo#ooo#o#o#o#o########..................",
    ".......................######o#o#o###o#########....................",
    "........................####ooo#o#o#o#########.....................",
    "........................#####o#o#o##########.......................",
    ".........................##################........................",
    ".........................################..........................",
    "..........................#############............................",
    "............................#########..............................",
    "..............................####................................."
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
    const t=frame%54,open=pulse(t,5,19,25,35);
    const push=pulse(t,3,6,8,12)+pulse(t,34,36,37,40);
    paint(wire);
    rotate(pin,30,105,.34*open-.05*push);
    paint(cover);
    return canvas;
  };
})();
return safetypin_mono;
},
function(){
const binderclip_mono = (() => {
  // ダブルクリップ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const back = { x: 19, y: -3, rows: [
    ".............................####################################..............................",
    "..........................##########################################...........................",
    ".......................################################################........................",
    ".....................###################################################.......................",
    "....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......................",
    "...................#######o###o###o###o###o###o###o###o###o###o###o#######.....................",
    "..................#######o#ooooooooooooooooooooooooooooooooooooo#o#o#o#####....................",
    "..................######o#o#o###o###o###o###o###o###o###o###o###o#o#o#######...................",
    ".................######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####..................",
    "................######o###o###o###o###o###o###o###o###o###o###o###o#o#o######..................",
    "................#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.................",
    "................####o#o#o###o#######################################o###o#####.................",
    "...............####o#o#o#o#########################################o#ooo#o####.................",
    "...............######oo###############################################o###o####................",
    "...............####ooo#o#o###########################################ooo#o#####................",
    "..............######o###o#####..................................####o#o#o######................",
    "..............#####ooo#o#####...................................#####ooo#o#####................",
    "..............####o#o#o######...................................######o###o####................",
    "..............#####ooo#o#####....................................####o#o#o#o####...............",
    "..............######o###o####....................................#####o#o#######...............",
    "..............#####ooo#o#####...................................#####ooo#o#####................",
    "..............####o##oo######...................................######o###o####................",
    "...............####o#o#o#o####..................................#####ooo#o#####................",
    "...............#####o###o#####..................................####o#o#o######................",
    "...............####o#o#o#o####..................................#####ooo#o#####................",
    "...............######oo#######..................................######o###o####................",
    "...............####o#ooo#o####..................................#####o#o#o#####................",
    "................####o#o#o######................................#####o###o#####.................",
    "................#####ooo#o#####................................####o#o#o#o####.................",
    "................######o###o####................................######oo#######.................",
    "................#####o#o#o#####................................####ooo#o#o####.................",
    ".................#######o#######..............................######o###o####..................",
    ".................####o#o#o#o####..............................#####ooo#o#####..................",
    ".................#####o###o#####..............................####o#o#o######..................",
    ".................####o#o#o#o####..............................#####ooo#o#####..................",
    ".................#######o#######..............................######o###o####..................",
    "..................#####ooo#o#####............................####o#o#o#o####...................",
    "..................####o#o#o######............................#####o###o#####...................",
    "..................#####ooo#o#####............................####o#o#o#o####...................",
    "..................######o###o####............................#####o#o#######...................",
    "...................####o#o#o#o####..........................#####ooo#o#####....................",
    "...................######oo#######..........................######o###o####....................",
    "...................####o#o#o#o####..........................#####ooo#o#####....................",
    "...................#####o###o#####..........................####o#o#o######....................",
    "...................####o#ooo#o####..........................#####o#o#o#####....................",
    "....................######o###o####........................######oo#######.....................",
    "....................#####ooo#o#####........................####o#o#o#o####.....................",
    "....................####o#o#o######........................#####o###o#####.....................",
    "....................#####o#o#o#####........................####ooo#o#o####.....................",
    ".....................#####o###o#####......................####o#o#o######......................",
    ".....................####o#o#o#o####......................#####ooo#o#####......................",
    ".....................#######o#######......................######o###o####......................",
    ".....................####o#o#o#o####......................#####ooo#o#####......................",
    ".....................#####o#o#o#####......................####o###o######......................",
    "......................#####ooo#o#####....................####o#o#o#o####.......................",
    "......................######o###o####....................#######o#######.......................",
    "......................#####ooo#o#####....................####o#o#o#o####.......................",
    "......................####o##oo######....................#####o###o#####.......................",
    ".......................####o#o#o#o####..................#####ooo#o#####........................",
    ".......................#####o###o#####..................####o#o#o######........................",
    ".......................####o#o#o#o####..................#####ooo#o#####........................",
    ".......######################oo#######..................######o###o#####################.......",
    "....#######################o#o#o#o####..................#####ooo#o#########################....",
    "...#########################o###o#####..................####o#o#o###########################...",
    "..#########################ooo#o#o####..................#####ooo#o###########################..",
    ".#########o###o###o###o###o#o#o######...................######o###o###o###o###o###o###o#######.",
    ".####o#o#o#o#o#o#o#o#o#o#ooo#o#o#####....................####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o###o########....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o###o###o###o###o###o###o#####......................########o###o###o###o###o###o#######.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######........................######o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o###o###o###o###o#########..........................########o###o###o###o###o#########.",
    "..###############################............................################################..",
    "...#############################..............................##############################...",
    "....##########################.................................############################....",
    ".......####################.......................................######################......."
  ] };

  const body = { x: 6, y: 57, rows: [
    "........#################...........................................................#################........",
    "......#####################.......................................................#####################......",
    ".....#######################.....................................................#######################.....",
    "....#########################...................................................#########################....",
    "...#####o#o#o#o#o#o#o#o#o#####.................................................#####o#o#o#o#o#o#o#o#o#####...",
    "...####o#o#o#o#o#o#o#o#o#o####.................................................####o#o#o#o#o#o#o#o#o#o####...",
    "..####ooooooooooooooooooo#o####...............................................####ooooooooooooooooooo#o####..",
    "..#####o#o#o#o#o#o#o#o#o#o#########################################################o#o#o#o#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#######################################################o#o#o#o#o#o#o#o#o#o#o####..",
    ".######o###o###o###o###o###########################################################o###o###o###o###o########.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#######################################################o#o#o#o#o#o#o#o#o#o#o#####.",
    "#############################################################################################################",
    "########o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###########o###o###o###o###o########",
    "###############################o###o###o###o#################################################################",
    ".#####o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#####.",
    ".###########################################################################################################.",
    ".#######o###o###o###o###o#####o#o#o#o#o#o#o#o###o###o###o###o###o###o###############o###o###o###o###o#######.",
    ".##############################o###o###o###o################################################################.",
    "..############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############################..",
    "..#########################################################################################################..",
    "..##########################o#o#o#o#o#o#o###o###o###o###o###o###o###o######################################..",
    "..#####o###################o###o###o###o###################################################################..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o########..",
    "...##############o###o####################################################################################...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#########################################...",
    "...########o###o#o#o#o#o###o###o###o######################################################################...",
    "...#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#######...",
    "....#######o#########o###o###############################################################################....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o############################################....",
    "....#######o###o###o#o#o#o#o###o#########################################################################....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o######....",
    "....#################o###o###############################################################################....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###########################################.....",
    ".....######o#o#o###o###o#o#o#o#o########################################################################.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#####.....",
    ".....########o###########o###o##########################################################################.....",
    "......####o#ooo#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###############################################.....",
    "......#####o#o#o###o###o#o#o#o#o#######################################################################......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o########......",
    "......###################o###o#########################################################################......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#################################################.......",
    ".......####o###o###o###o###o#o#o#o####################################################################.......",
    ".......#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#######.......",
    ".......########o#############o###o####################################################################.......",
    ".......#####o#o#o#o#o#o#o###o#o#o#o#o###o###o###o###o#################################################.......",
    "........#######o###o###o#####o#o#o#o#################################################################........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o######........",
    "........#########################o###o###############################################################........",
    "........######o#o#o#o###o###o###o#o#o#o#o###o###o####################################################........",
    ".........######o###o#############o#o#o#o############################################################.........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o#####.........",
    ".........########o###############o###o##############################################################.........",
    ".........#####o#ooo#o###o###o###o###o###o###o#######################################################.........",
    ".........######o#o##################################################################################.........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o####..........",
    "..........#########################################################################################..........",
    "..........######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########..........",
    "..........#####o###################################################################################..........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#######...........",
    "...........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "...........#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...........",
    "...........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    "............######o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o######............",
    "............#####################################################################################............",
    ".............###################################################################################.............",
    "..............#################################################################################..............",
    "...............###############################################################################...............",
    ".................###########################################################################................."
  ] };

  const front = { x: 14, y: 1, rows: [
    ".............................####################################..............................",
    "..........................##########################################...........................",
    ".......................################################################........................",
    ".....................###################################################.......................",
    "....................#########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########......................",
    "...................########ooooooooooooooooooooooooooooooooooooo#o#o######.....................",
    "..................######oooooooooooooooooooooooooooooooooooooooooooooo#####....................",
    "..................#####ooooooooooooooooooooooooooooooooooooooooooooo#o######...................",
    ".................#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo######..................",
    "................#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####..................",
    "................####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................",
    "................####oooo#o#o#####################################o#ooooo#o####.................",
    "...............#####ooo#ooo#######################################o#oooooo####.................",
    "...............####ooooo#o#########################################o#ooo#o#####................",
    "...............####ooooooo##########################################ooooooo####................",
    "..............#####ooo#o######..................................#####ooo#o#####................",
    "..............####ooooo#o####...................................####ooooooo####................",
    "..............#####ooo#o#####...................................#####ooooo#####................",
    "..............####ooooooo####....................................####ooooooo####...............",
    "..............#####ooo#o#####....................................####ooo#o#o####...............",
    "..............####ooooo#o####...................................####ooooooo####................",
    "..............#####ooooo#####...................................#####ooo#o#####................",
    "...............####ooooooo####..................................####ooooooo####................",
    "...............####ooooo#o####..................................#####oo##o#####................",
    "...............#####ooo#oo####..................................####ooo#ooo####................",
    "...............####oooo##o####..................................#####oo##o#####................",
    "...............####oooo#oo####..................................####ooooooo####................",
    "................#####oo##o#####................................####ooo#o#o####.................",
    "................####ooooooo####................................#####ooo#oo####.................",
    "................#####ooo#o#####................................####oo##o#o####.................",
    "................####ooooooo####................................####oo#oooo####.................",
    ".................####ooo#o#o####..............................#####oo##o#####..................",
    ".................####oooo#o#####..............................####ooo#o#o####..................",
    ".................####oooo##o####..............................#####o###o#####..................",
    ".................####oooo#oo####..............................####ooooooo####..................",
    ".................####o#oo##o####..............................####oo#o#o#####..................",
    "..................####ooo#o#o####............................####oooooo#####...................",
    "..................#####oo##o#####............................####oo#oo#o####...................",
    "..................####ooooooo####............................####oo#oooo####...................",
    "..................#####ooo#o#####............................####oo##o#o####...................",
    "...................#####ooo#oo####..........................####ooo#ooo####....................",
    "...................####ooo#o#o####..........................#####oo##o#####....................",
    "...................####oooo#oo####..........................####ooooooo####....................",
    "...................####oooo##o####..........................#####o#o#o#####....................",
    "...................#####ooo#oo####..........................####ooo#ooo####....................",
    "....................#####oo##o#####........................####oo##o#o####.....................",
    "....................####ooo#ooo####........................####oo#oooo####.....................",
    "....................#####ooo#o#####........................####oo#oo#o####.....................",
    "....................####ooooooo####........................####oo#o#oo####.....................",
    ".....................####ooo#o#o####......................#####o###o#####......................",
    ".....................####ooooooo####......................####ooooooo####......................",
    ".....................####ooo#o#o####......................#####o#o#o#####......................",
    ".....................####oooo#o#####......................####ooooo#o####......................",
    ".....................####o#oo##o####......................####o#oo#o#####......................",
    "......................####ooo#ooo####....................####oo#oooo####.......................",
    "......................#####oo##o#####....................####oo#oo#o####.......................",
    "......................####ooooo#o####....................####oooooo#####.......................",
    "......................#####ooo#o#####....................####ooo#o#o####.......................",
    ".......................####ooooooo####..................####ooooooo####........................",
    ".......................####ooooo#o####..................#####ooo#o#####........................",
    ".......................#####ooo#oo####..................####ooooooo####........................",
    ".......####################ooooo#o####..................#####ooo#o######################.......",
    "....#######################ooooooo####..................####ooooooo########################....",
    "...########################ooooo#o####..................#####ooo#o##########################...",
    "..########################ooooo#oo####..................####ooooooo##########################..",
    ".######o#o#o#o#o#o#o#o#o#ooooo#o#####...................#####ooooo#o#o#o#o#o#o#o#o#o#o#o######.",
    ".####oooooooooooooooooooooooooooo####....................####ooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooo#o#o#####....................####o#ooooooooooooooooooooooooo#o####.",
    "####ooooooooooooooooooooooo#ooo#####.....................#####o#ooooooooooooooooooooooo#ooo####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o######......................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooooooooo######........................#####oooooooooooooooooooooooooo####.",
    ".######o#o#o#o#o#o#o#o#o#o########..........................#######o#o#o#o#o#o#o#o#o#o#o######.",
    "..###############################............................################################..",
    "...#############################..............................##############################...",
    "....##########################.................................############################....",
    ".......####################.......................................######################......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 21, 1, 1);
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

  const { round:R, cos, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,fold=PI*pulse(t,5,21,33,51);
    paint(back);
    paint(body);
    const h=cos(fold);
    paint(front,0,0,(x,y,c)=>{
      const y2=69+R((y-69)*h*(h<0?.82:1));
      dot(x,y2,c);
    });
    if(abs(h)<.10){
      stroke(20,69,101,69,4);
      stroke(20,68,101,68,1,'o');
    }
    return canvas;
  };
})();
return binderclip_mono;
},
function(){
const painttube_mono = (() => {
  // 絵の具チューブ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const body = { x: -1, y: 3, rows: [
    "...................................................................................................#....................",
    ".................................................................................................#####..................",
    "................................................................................................#######.................",
    "...............................................................................................#########................",
    "..............................................................................................###########...............",
    "............................................................................................######o#######..............",
    "...........................................................................................######o#oo######.............",
    "..........................................................................................######o#oooo######............",
    ".........................................................................................######oooooooo######...........",
    "........................................................................................######o#ooooooo#######..........",
    "..................................................................###############......######o#oooooooooo######.........",
    "................................................................#####################.######o#ooooooo#o#o#######........",
    "..............................................................#############################oooooooooooooooo######.......",
    "............................................................##############################o#ooooooo#o#o#o#o#######......",
    "..........................................................###########o#ooooooo###########o#oooooooooooooooooo######.....",
    ".........................................................#########o#o#o##oooooooooo#####o#ooooooo#o#o#o#o#o#o#######....",
    ".........................................................######o#o#o#ooooo#o#oooooooooooooooooooooooooooooooooo######...",
    "........................................................######o#o#ooo#ooo#ooo###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#######..",
    ".......................................................######o#o#ooooooooooooooo###ooo#ooooooooooooooooooooooooo#######.",
    "......................................................######o#o#ooooooooooooooo#o#o####oooooo#o#o#o#o#o#o#o#o#o#o######.",
    ".....................................................######o#o#o#ooooooooooooooooooooo#ooooooooooooooooooooooo#o#o######",
    "....................................................######o#o###o#ooooooooooo#o#o#o#ooo##oo#o#o#o#o#o#o#o#o#o#o#o######.",
    "...................................................######o#o#######ooooooooooooooo#ooooo##oooooooooooooooooo#o#o#######.",
    ".................................................#######o#o#o########oooooooooooo#ooooooo###o#o#o#o#o#o#o#o#o#o#######..",
    "................................................#######o#o#o#oo########ooooooooooooooooooooooooooooooooooo#o#o#######...",
    "...............................................#######o#o#o#o#ooo#########ooooooooooooo#o#o###o#o#o#o#o#o#o#o#######....",
    "...............................................######o#o#o#oooooooooo######oooooooooooooooooo##ooooooooo#o#o#######.....",
    "..............................................######o#o#o#ooooooooooooo#######ooooooooo#o#o#o###o#o#o#o#o#o#######......",
    ".............................................######o#o#o#ooooooooooooooo######oooooooooooooooooo#ooooo#o#o#######.......",
    "............................................######o#o#o#o#ooo#ooo#ooo#o#o######oooooooooo#o#o#o#o#o#o#o#o########.......",
    "..........................................#########o#o#ooooooooooooooo#ooo#o#####ooooooooooooooooo#o#o#o########........",
    ".........................................#############ooooooooooooo#o#o#o#ooo#####o#ooooooo#o#o#o#o#o#o#######..........",
    "........................................#######o#o#####oooooooooooooooooooooooo####ooooooooooooooo#o#o#######...........",
    ".......................................#########o#########ooo#ooo#o#o#o#ooooooo#####o#ooooooo#o#o#o#########............",
    "......................................#######o#o#o#o#o####oooooooo#ooo#oooooooooo####ooooooooooo#o#o#o#####.............",
    "......................................######o#o#o#o#o#o#####ooo#o#o#o#ooooooo#o#o#####o#ooooooo#o#o###o####.............",
    "....................................#######o#o#o#o#o#ooo#####oooooooooooooooooooooo####ooooooooo#o#o#o#####.............",
    "...................................#########o#ooo###o#o#o#o###o#o#o#ooooooo#o#o#o#o#####o#ooooooo#o#o#o#####............",
    "..................................#######o#o#ooo#o#ooo#ooo#o####oo#oooooooooooooooooo###oooooooooo#o########............",
    ".................................#######o#o#ooo#o#o#o#o#o#o#######ooooooo#o#o#o#o#o#o#####o#ooooo#o#o#o#####............",
    "................................#######o#o#ooo#o#ooo#ooo#ooo#o####oooooooooooooooooooo#####o#ooooo#o#o######............",
    "...............................#########o#ooo###o#o#o#o#o###o######oooo#o#o#o#o#o#o#o#o###o#ooooooo#########............",
    "..............................#######o#o#ooo#o#ooo#ooo#ooo#o#o#o####oooooooooooooooooooo###o#ooooooo#o######............",
    ".............................#######o#o#ooo#o#o#o#o#o#o###o###o#######o#o#o#o#o#o#o#o#o#o###o#oooooo##o#####............",
    "............................#######o#o#ooo#o#ooo#ooo#ooo#o#o#o#o#o####oooooooooooooooo#o#####o#ooooooo######............",
    "...........................#########o#ooo###o#o#o#o#o###o###o###o#######o#o#o#o#o#o#o#o#o#####o#ooooo#######............",
    "..........................#######o#o#ooooo#ooo#ooo#ooo#o#o#o#o#o#o#o####oooooooooooo#o#o#o#####ooooooo######............",
    ".........................#######o#o#ooo#o#o#o#o#o#o###o###o###o###o#######o#o#o#o#o#o#o#o#o###o##oooooo#####............",
    "........................#######o#o#ooo#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###ooooooooo#o#o#o#o#####o#oooooo#####............",
    ".......................#########o#ooo###o#o#o#o#o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#######ooooo#####............",
    "......................#######o#o#ooo#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#o#o#o###o#o#ooo#####.............",
    ".....................#######o#o#ooo#o#o#o#o#o#o###o###o###o###o###o#########o#o#o#o#o#o#o#o#######o#o#o####.............",
    "....................#######o#o#ooo#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#####ooo#o#####.............",
    "...................#########o###o###o#o#o#o#o###o###o###o###o###o#############o#o#o#o#o###########o#o######.............",
    "..................#######o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o###o#o#o####..............",
    ".................###########o#o#o#o#o#o#o#o###o###o###o###o###o#################o#o#o#o###o#######o#o#####..............",
    "................#######o#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#oo###oo#####...............",
    "...............#######o#o#######o#o#o#o#o###o###o###o###o###o###################o#o#########o#o###o######...............",
    "..............#######o#o#o#o#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#o#o#o#o#o#o#o#o######................",
    ".............#######o#o#o#oooo######o#o###o###o###o###o###o#######################o###o###o#o#o#o#######................",
    "............#######o#o#o#ooooooo#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo#ooo#o#####.................",
    "...........#######o#o#o#o#ooo#ooo#######o###o###o###o###o###############################o#o#o#o#o#####..................",
    "..........#######o#o#o#o#oooooooooo####o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o#o#o#####...................",
    ".........#######o#o#o#ooo#o##oooooo#o#####o###o###o###o###############################o#o#o#o#o#####....................",
    "........#######o#o#o#ooooooo#o#ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#o#####.....................",
    ".......#######o#o#o#o#ooo#ooo#ooo###o#o#####o###o###o###############################o#o#o#o#o#####......................",
    "......#######o#o#o#ooooooooooooooo#ooo#oo####o#o#o#o#o#o###o###o###o###o###o###o#####o#o#o#o#####.......................",
    ".....#######o#o###ooooooooooooo#o#o#o#oooo####o###o###################################o#o#o#####........................",
    "....#########o#o#ooooooooooooooooooo#oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o######........................",
    "...#####o#######o#ooo#ooooooo#o#o#o#o#ooooo#####o#####################################o#o######.........................",
    "..#####ooo#####ooooooooooooooo#ooo#oooooooooo####o#o###o###o###o###o###o###o###o###o###o######..........................",
    ".#####o#o#o####oooooooooooooooooo#ooooooo#o#o################################################...........................",
    ".####ooo#ooo####ooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............................",
    "####o#o#o#o#o#####ooo#ooo#o#ooooooooooo#o#o#o#o############################################.............................",
    "###ooo#ooo#ooo####oooooooo#ooo#oooooooooooooooooo##o###o###o###o###o###o###o###o###o######..............................",
    ".###o#o#o#o#o#o####oooo#o#o#o#ooooooooooooo#o#o#o########################################...............................",
    "..###ooo#ooo#ooo####oooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................................",
    "...###ooo#o#o#o#o#####o#o#o#ooooooo#o#ooooooooo#o#o####################################.................................",
    "....###ooo#ooo#ooo#####ooo#ooooooooooooooooooooooooo###o###o###o###o###o###o###o######..................................",
    ".....###ooo#o#o#o#o#####o#ooooooo#o#o#o#o#o#ooo#o#o#o################################...................................",
    "......###ooo#ooo#ooo####oooooooooooooooooooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o######....................................",
    ".......###ooo#o#o#o#o####oooooo#o#o#o#o#o#o#o#o#o#o#o##############################.....................................",
    "........###ooo#ooo#ooo####oooooooooooooooooooooo#o#o#o#####o###o###o###o###o######......................................",
    ".........###ooo#o#o#o#o####oo#o#o#o#o#o#o#o#o#o#o###o#o##########################.......................................",
    "..........###ooo#ooo#ooo####oooooooooooooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o######........................................",
    "...........###ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o########################.........................................",
    "............###ooo#ooo#ooo####oooooooooooooo#o#o#o#o#o#o#######o###o###o######..........................................",
    ".............###ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o######################...........................................",
    "..............###ooo#ooo#ooo####oooooooooo#o#o#o#o#o#o#o#o###o#o#o#o#o######............................................",
    "...............###ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o########################.............................................",
    "................###ooo#ooo#ooo####oooooo#o#o#o#o#o#o#o#o#o#o###o###o######..............................................",
    ".................###ooo#o#o#o#o#####o#o#o#######o#o###o###o##############...............................................",
    "..................###ooo#ooo#ooo####oo#o#o#o#o#o#o#o#o#o#ooo###o#o#######...............................................",
    "...................###ooo#o#o#o#o#####o#o#o#o#o#########o#o#o###########................................................",
    "....................###ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#########.................................................",
    ".....................###ooo#o#o#o#o#####o#o#o#o###o###o#o#o#o#o#######..................................................",
    "......................###ooo#ooo#ooo#####o#o#o#o#o#o#ooo#ooo#oo#####....................................................",
    ".......................###ooo#o#o#o#o#####o#########o#o#o#o#o######.....................................................",
    "........................###ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#######.....................................................",
    ".........................###ooo#o#o#o#o#######o###o#o#o#o#o#######......................................................",
    "..........................###ooo#ooo#ooo#####o#o#ooo#ooo#oo######.......................................................",
    "...........................###ooo#o#o#o#o#######o#o#o#o#o#######........................................................",
    "............................###ooo#ooo#ooo#####o#o#o#o#o#######.........................................................",
    ".............................###ooo#o#o#o#o#####o#o#o#o#######..........................................................",
    "..............................###ooo#ooo#ooo#####ooo#oo######...........................................................",
    "...............................###ooo#o#o#o#o#####o#o#######............................................................",
    "................................###ooo#ooo#ooo#####o#######.............................................................",
    ".................................###ooo#o#o#o#o###########..............................................................",
    "..................................###ooo#ooo#ooo#########...............................................................",
    "...................................###ooo#o#o#o#o#######................................................................",
    "....................................###ooo#ooo#ooo#####.................................................................",
    ".....................................###ooo#o#o#o#####..................................................................",
    "......................................###ooo#ooo#####...................................................................",
    ".......................................###ooo#o#####....................................................................",
    "........................................###ooo#####.....................................................................",
    ".........................................###o#####......................................................................",
    "..........................................#######.......................................................................",
    "...........................................#####........................................................................",
    "............................................###.........................................................................",
    ".............................................#.........................................................................."
  ] };

  const lid = { x: 80, y: -3, rows: [
    ".................####......................",
    "................#######....................",
    "...............#########...................",
    "..............###########..................",
    ".............###oooooo####.................",
    "............###oooooooo####................",
    "...........###oooooooooo####...............",
    "..........###ooooooooooo#####..............",
    ".........###oooooooooooooo####.............",
    "........###ooooooooooo#ooo#####............",
    ".......###oooooooooooooooooo####...........",
    "......###oooooooo#oo#ooo#ooo#####..........",
    ".....###oooooooooooooooooooooo####.........",
    "....###oooooooo#oo#ooo#ooo#ooo#####........",
    "...###oooooooooooooooooooooooooo####.......",
    "..###oooooooo#oo#ooo#ooo#ooo#ooo#####......",
    ".###oooooooooooooooooooooooooooooo####.....",
    "###oooooooo#oo#ooo#ooo#ooo#ooo#ooo#####....",
    "####oooooooooooooooooooooooooooooooo####...",
    "####ooooo#oo#ooo#oo##ooo#ooo#ooo#o#o#####..",
    ".###ooooooooooooooooooooooooooooo#ooo#####.",
    ".###ooo#oo#ooo#ooo#ooo#ooo##oo#o#o#o#o#####",
    ".###ooooooooooooooooooooooooooooooo#o#o####",
    ".###oooo#ooo#oo##ooo#ooo##oo#o#o#o#o#o#####",
    "..###oooooooooooooooooooooooo#ooo#o#o#o####",
    "...####ooo#ooo#ooo#ooo##oo#o#o#o#o#o#o#####",
    "....###oooooooooooooooooooooooo#o#o#o#####.",
    ".....####ooo#ooo#ooo##oo#o#o#o###o#o#####..",
    "......###oooooooooooooooo#ooo#o#o#o#####...",
    ".......####ooo#ooo##oo#o#o#o#o#o#o#####....",
    "........###oooooooooooooooo#o#o#o#####.....",
    ".........####ooo##oo#o#o#o###o#o#####......",
    "..........###oooooooo#ooo#o#o#o#####.......",
    "...........####ooo#o#o#o#o#o#o######.......",
    "............###oooooooo#o#o#o######........",
    ".............####o#o#o###o#o######.........",
    "..............####ooo#o#o#o######..........",
    "..............#####o#o#o#o#####............",
    "...............#####o#o#o#####.............",
    "................#####o#o#####..............",
    ".................###########...............",
    "..................#########................",
    "....................######.................",
    ".......................#..................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 26, 1, 1);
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,push=pulse(t,5,15,24,35);
    const turn=R(7*pulse(t,10,19,23,36));
    paint(body,0,0,(x,y,c)=>{
      dot(x+R(max(0,1-abs(y-58)/28)*push*5),y,c);
    });
    paint(lid,turn,-turn);
    return canvas;
  };
})();
return painttube_mono;
},
function(){
const postagestamp_mono = (() => {
  // 切手　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const paper = { x: 10, y: -2, rows: [
    ".###########.....#######.....#######.....#######.....#######.....#######.....#######.....###########.",
    "#############...#########...#########...#########...#########...#########...#########...#############",
    "##ooooooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooooooo##",
    "##ooooooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooooooo##",
    "##oooooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####oooooooooo##",
    "##ooooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####ooooooo#############################################################################ooooooo####.",
    "...###oooooo#############################################################################oooooo###...",
    "....##oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo##....",
    "...###oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###...",
    ".####ooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo####",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo####",
    ".####ooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "...###oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###...",
    "....##oooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooo##....",
    "...###oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###...",
    ".####ooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "####oooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo####",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##oooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "####oooooooo##ooooooooooooooooooo##ooo#####oooooooooooooooooooooooooooooooooooooooooooo##oooooooo####",
    ".####ooooooo##oo#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "...###oooooo##ooo#ooo#ooo#ooo#ooo###oooooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo##oooooo###...",
    "....##oooooo##oo#o#o#o#o#o#o#o#o#o##oo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooo##....",
    "...###oooooo##ooooo#ooo#ooo#ooo#ooo#ooooooooooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooo###...",
    ".####ooooooo##oo#o###o#o#o#o#o#o#o###ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "####oooooooo##ooo#######o#ooo#ooo#o##ooooooooooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo##oooooooo####",
    "##oooooooooo##oo###########o#o#o#o#o#o#o#o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##oooo##oo##########ooo###ooo#oooooooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooooooo##",
    "##oooooooooo##oo#o###oooo##########o##oo#o#o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooo#o##oooooooo#########ooooooooooooooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo##oooooooooo##",
    "##oooooooooo##oo#o####oooooooooo#########o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "####oooooooo##ooooo####ooooooooooooo########oooooooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooooo####",
    ".####ooooooo##oo#o#o###oooooooooooooooo######ooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "...###oooooo##ooo#ooo###oooooooooooooooooo#####oooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooooo##oooooo###...",
    "....##oooooo##oo#o#o#o###ooooooooooooooooooo####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooo##....",
    "...###oooooo##ooooo#ooo###oooooooooooooooooooo####oooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oooooo###...",
    ".####ooooooo##oo#o#o#o#o###oooooooooooooooooooo####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "####oooooooo##ooo#ooo#ooo###ooooo#ooooooooooooooo###ooooo##oo#ooo#oo######ooo#ooo#ooooo##oooooooo####",
    "##oooooooooo##oo#o#o#o#o#o##oooooo#ooooooooooooooo###o#oo##o#o#o#o#########o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooooo#ooo#ooo##oooooooooooooooooooooo###oooo##ooo#o###########ooo#ooo#ooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o##oooooooo#o#ooooooooooo###o#o#o#o#o###ooooooo###o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooo#ooo#ooo#ooo###ooooooooo#ooooooooooo##ooo##o#####ooooooooo###ooo#ooooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o#o###ooooooooooo#oooooooo###o########ooooooooooo###o#o#o#oo##oooooooooo##",
    "####oooooooo##ooooo#ooo#ooo#ooo###oooooooooooooooooooo#########ooooooo###ooo#####oo#ooo##oooooooo####",
    ".####ooooooo##oo#o#o#o#o#o#o#o#o###ooooooooooo#oooooooo####ooooooooooo###ooo#######o#oo##ooooooo####.",
    "...###oooooo##ooo#ooo#ooo#ooo#ooo###oooooooooooooooooooooooooooooooooo###oooo#o#####ooo##oooooo###...",
    "....##oooooo##oo#o#o#o#o#o#o#o#o#o####oooooooooo#ooooooooooooooooooooooooooo#o#o#o###oo##oooooo##....",
    "...###oooooo##ooo#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooo#ooo#####ooo##oooooo###...",
    ".####ooooooo##oo#o#o#o#o#o#o#o#o#o#o#####ooooooooo#ooooooooooooooooooooooooo#o#####o#oo##ooooooo####.",
    "####oooooooo##ooo#o#o#o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooo#######o#ooo##oooooooo####",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooo######o#o#oo##oooooooooo##",
    "##oooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooo####o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooo####o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooo#o#o#o#o#o#o###########oooooooooooooooooooooooooooooooo####o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo#o#o#o#################ooooooooooooooooooooooooo#oooooo####o#o#o#o#o#oo##oooooooooo##",
    "####oooooooo##ooo#o#o#################oooooooooooooooooooooooooooooooo####o#o#o#o#o#ooo##oooooooo####",
    ".####ooooooo##oo#o#o##oooooooooooooooooooooooooooooooooooooooo#oooooo####o#o#o#o#o#o#oo##ooooooo####.",
    "...###oooooo##ooo#o###oooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#ooo##oooooo###...",
    "....##oooooo##oo#o#o##oooooooooooooooooooooooooo#o#o#o#o#o#ooooooo#####o#o#o#o#o#o#o#oo##oooooo##....",
    "...###oooooo##ooo#o###ooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#ooo##oooooo###...",
    ".####ooooooo##oo#o####oooooooooooooo#o#oooooooooooooooooooooooo######o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "####oooooooo##ooo#o##oooooooooooo#oooooooooooooooooooooooooo######o#o#o#o#o#o#o#o#o#ooo##oooooooo####",
    "##oooooooooo##oo#o###oooooooooooooooooooooooooooooooooooo########o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooo#o##ooooooooooooooooooooo####################o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo#o###ooooooooooooooooooo###################o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "##oooooooooo##ooo####ooo####oooooooooo######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo#o##########ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oooooooooo##",
    "####oooooooo##ooo#o########oooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooo####",
    ".####ooooooo##oo#o#o###o###oooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooo####.",
    "...###oooooo##ooo#o#o#o###ooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooo###...",
    "....##oooooo##oo#o###o####oooo#######o###o###o###o###o###o###o###o###o###o###o###o###oo##oooooo##....",
    "...###oooooo##ooo#o#o#o##ooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooo###...",
    ".####ooooooo##oo###o#####o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o#oo##ooooooo####.",
    "####oooooooo##ooo#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooo####",
    "##oooooooooo##oo#o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##oooooooooo##",
    "##oooooooooo##ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#oo##oooooooooo##",
    "##oooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##oooooooooo##",
    "####oooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooo####",
    ".####ooooooo##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#oo##ooooooo####.",
    "...###oooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooo###...",
    "....##oooooo##oo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##oooooo##....",
    "...###oooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooo###...",
    ".####ooooooo##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#oo##ooooooo####.",
    "####oooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooo####",
    "##oooooooooo##oo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##oooooooooo##",
    "##oooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#oo##oooooooooo##",
    "##oooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo##",
    "##oooooooooo##oo#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###oo##oooooooooo##",
    "####oooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooo####",
    ".####ooooooo##oo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#oo##ooooooo####.",
    "...###oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo###...",
    "....##oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooo##....",
    "...###oooooo#############################################################################oooooo###...",
    ".####ooooooo#############################################################################ooooooo####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##",
    "##ooooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooo###ooooooooooo##",
    "##oooooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####oooooooooo##",
    "##ooooooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooo###.###ooooooooo##",
    "##ooooooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooo##...##ooooooooo##",
    "#############...#########...#########...#########...#########...#########...#########...#############",
    ".###########.....#######.....#######.....#######.....#######.....#######.....#######.....###########."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,peel=R(35*pulse(t,5,18,24,40));
    paint(paper,0,0,(x,y,c)=>{
      if(!peel||x+y<228-peel) dot(x,y,c);
    });
    if(peel){
      const size=peel+2;
      for(let i=0;i<=size;i++){
        for(let j=0;j<=size-i;j++){
          const x=109-size+i,y=121-size+j;
          const border=min(i,j,size-i-j);
          dot(x,y,border<2||size-i-j<3?'#':border<5?shade(x,y,5):'o');
        }
      }
    }
    return canvas;
  };
})();
return postagestamp_mono;
},
function(){
const holepunch_mono = (() => {
  // 穴あけパンチ　12fps・46コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const base = { x: -1, y: 31, rows: [
    ".................#############################...............................#############################.................",
    "...............#################################...........................#################################...............",
    "..............###################################.........................###################################..............",
    "..............####o#ooooooo#o#o#o#o###o#######################################o#ooooooo#o#o#o#o###o##########..............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##############################ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    ".............#####o#ooooooo#o#o#o#o###o#######o###o###o###o###o###o###o#######o#ooooooo#o#o#o#o###o#######o###.............",
    ".............####ooooooo#ooo#ooo#ooo#o#o#o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#oo###.............",
    ".............#####o#ooooo#o#o#o#o#o###########o###############################o#ooooo#o#o#o#o#o###########o###.............",
    ".............####ooooooooooo#o#o#o#o#o#o###o#o###o#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooo#o#o#o#o#o#o###o#o####.............",
    "............##################################o###o###o###o###o###o###o###################################o###.............",
    "...........######ooooooo#ooo#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo#o#o#o#o#o#####............",
    "...........###o################################################################################################............",
    "..........####ooo#########################################################################################oo####...........",
    "..........####o#o#o#o#################################################################################o#o#o#o###...........",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###........",
    ".......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".....####oooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooo###......",
    ".....###o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#####.....",
    "....####ooooooooooooo##########o##########ooooooooooooooooooooooooooooooooooooooo##########o##########ooooooooooooo####....",
    "...#####o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o####....",
    "...####oooooooooooo##o###o###o###o###o###o##ooooooooooooooooooooooooooooooooooo##o###o###o###o###o###o##oooooooooooo####...",
    "...###o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o###...",
    "..####ooooooooooooo####o###o###o###o###o####ooooooooooooooooooooooooooooooooooo####o###o###o###o###o####ooooooooooooo####..",
    ".#####o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o#####.",
    ".###ooooooooooooooooo#####################ooooooooooooooooooooooooooooooooooooooo#####################oooooooooooooooo####.",
    ".#####o#oooooooooooooooo###############ooooooooooooooooooooooooooooooooooooooooooooo###############oooooooooooooooooo#####.",
    ".####oooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooo####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o###########################################################################################################o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "###########################################################################################################################",
    "###########################################################################################################################",
    "###################################################oooooooooooooooooooo####################################################",
    "#######o###o###o###o###o###o###o###o###o###o###o###ooo#ooo#ooo#ooo#ooo#####o###o###o###o###o###o###o###o###o###o###o#######",
    "####################################################o#o#o#o#o#o#o#o#o#o####################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "#######o###o###o###o###o###o###o###o###o###o###o###########################o###o###o###o###o###o###o###o###o###o###o#######",
    "###########################################################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######",
    "###########################################################################################################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#########################################################################################################################.",
    "..#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########..",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    ".....#################################################################################################################.....",
    ".......#############################################################################################################......."
  ] };

  const press = { x: 1, y: 10, rows: [
    "...........................####################################################################........................",
    ".......................############################################################################....................",
    "....................##################################################################################.................",
    "..................######################################################################################...............",
    "................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.............",
    "..............###########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########............",
    "............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..........",
    "...........########o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o########.........",
    "..........########o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o########........",
    "........#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.......",
    ".......#######o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".......######ooooooooooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.....",
    "......######o#ooooooo#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....######ooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####....",
    "....######o#ooooo#ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....#####ooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####...",
    "...#####o#ooooo#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#####..",
    "..######ooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..####oo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.",
    ".#####o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####.",
    ".#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#######################################################################################################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####################################################################################################################.",
    "..#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o########.",
    "..###################################################################################################################..",
    "...##################################################################################################################..",
    "....################################################################################################################...",
    ".....##############################################################################################################....",
    ".......##########################################################################################################......",
    ".........######################################################################################################........",
    "..................####ooooo#o#o#o#o######.....................................####ooooo#o#o#o#o######..................",
    "..................###ooooooooooo#o###o###.....................................###ooooooooooo#o###o###..................",
    "..................####ooooooo#ooo#o######.....................................####ooooooo#ooo#o######..................",
    "..................###ooooooooooooo#o#o###.....................................###ooooooooooooo#o#o###..................",
    "..................####ooooo#o#o#o#o######.....................................####ooooo#o#o#o#o######..................",
    "..................###ooooooooooo#o###o###.....................................###ooooooooooo#o###o###..................",
    "..................####ooooooo#ooo#o######.....................................####ooooooo#ooo#o######..................",
    "..................###ooooooooooooo#o#o###.....................................###ooooooooooooo#o#o###..................",
    "..................####ooooo#o#o#o#o######.....................................####ooooo#o#o#o#o######..................",
    "..................###ooooooooooo#o###o###.....................................###ooooooooooo#o###o###..................",
    "..................####ooooooo#ooo#o######.....................................####ooooooo#ooo#o######..................",
    "..................###ooooooooooooo#o#o###.....................................###ooooooooooooo#o#o###..................",
    "...................###o###o###o###o#####.......................................###o###o###o###o#####...................",
    "...................#####################.......................................#####################...................",
    "....................###################.........................................###################....................",
    "......................###############.............................................###############......................"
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%46;
    const pressDown=pulse(t,6,15,19,25),spring=pulse(t,24,27,28,34);
    paint(base);
    paint(press,0,R(14*pressDown-5*spring));
    return canvas;
  };
})();
return holepunch_mono;
}
]);
