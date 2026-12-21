window.pixelBatch("1501-mono",[
function(){
const piggybank_mono = (() => {
  // 豚の貯金箱　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const porcelain = { x: -3, y: 11, rows: [
    "......................................................................########..................................................",
    ".....................................................................############..................####.........................",
    "....................................................................##############..............########........................",
    "...................................................................#####o#o#########...........##########.......................",
    "..................................................................####ooooooooo#######........############......................",
    ".................................................................#####o#o#o#o#o#o######......#####o###o####.....................",
    ".................................................................####ooo#ooo#ooo#oo#####....#####o#o#o#o###.....................",
    "...........................................................#########o#ooooooooo#o#o#o####..###o#o#o#o#o#####....................",
    "....................................................################oooooooooooooooooo#######o#o#o#ooo#o####....................",
    "................................................####################o#ooooooooooooo#o#o#######o###ooo#o#####....................",
    ".............................................########################ooo#ooo#ooooooo#ooo###o#o#o#ooooo#o####....................",
    "..........................................##########################o#o#o#o#o#o#ooooo#o#####o#o#o#o#o#o#####....................",
    "........................................###############oooooooooo###oooo#o#o#oooooooooooo####o#o#o#ooo#o####....................",
    "......................................############o#o#o#o#o#o#o#o###o#o#########o#ooooo#o#####o#o#o#o#o#####....................",
    "....................................###########oooooooooooooooooo####ooo###o#o#o#ooooooo#o#######o#ooo#o####....................",
    "...................................#########o#o#o#o#o#o#o#o#oooo####o#o#o###o###o###ooooo#########ooo#o#####....................",
    ".................................#########ooooooooooooooooooo#######oooo#o#o#o#o#o#ooooooo#########o#o#o####....................",
    "................................########o#o#o#o#o#o#ooooo###########o#o#############o#o#o#############o#####....................",
    "..............................########oooooooooooooo#################ooo#o###o#o#o#o#ooo#o###ooo#######o####....................",
    ".............................#######o#o#o#o#oo######################o#o#o###o###o###o#o#o#####o#o#####o#####....................",
    "............................######oooooooooo########################oooo#o###o#o#o#ooooooo##oo#ooo##########....................",
    "...........................#######o#o#o#oooo##################oooo####o#############o#o#o###o#o#o#o########.....................",
    "..........................######ooooooooooo##############ooooooooo###ooo#o#o#o#o#ooo#ooo#####ooo#ooo#######.....................",
    ".........................#######o#o#oooooooo########ooooooooooooooo###o#o###o###o#o#o#o#o###o#o#o#o#o######.....................",
    "........................######oooooooooooooo####ooooooooooooooooooo##ooooo#o#o#o#ooooooo###ooo#ooo#ooo######....................",
    ".......................#######o#o#ooooooooooooooooooooooooo#ooo#ooo###o#o#########o#o#o###o#o#o#o#o#o#o######...................",
    ".......................#####ooooooooooooooooooooooooooooooooooooooo###oo#o#o#o#o#ooo#oo###oooooo#ooo#ooo#####...................",
    "......................######o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#oo##o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#####..................",
    ".....................#####oooooooooooooooooooooooooooooooooooooooooo###ooooo#oooooooo###oooooo#ooo#ooo#ooo#####.................",
    ".....................#####o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######.................",
    "............######..#####oooooooooooooooooooooooooooooooooooooooooooo####ooo#ooo#oo###oooooooooo#ooo#ooo#o######................",
    "..........################o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####................",
    ".....#..################ooooooooooooooooooooooooooooooooooooooooooooooo###oooooo####oooooooooo#ooo#ooo#ooo#o####................",
    "...#####################o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############o#o#o#o#######o#o#o#o#o######...............",
    "..###########ooo#o#####oooooooooooooooooooooooooooooooooooooooooooooooooo########oooooooooo#######oo#ooo#o#o#####...............",
    ".#########ooooo#o#o#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#####ooo###o#o#o#o#o#####..............",
    ".####o###oooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####ooo##ooo#ooo#o#o####..............",
    "####o#o#o#o#######o###o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####ooo###o#o#o#o########.............",
    "#####ooo#oo######o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo############ooo#o#o#o#########.........",
    "####o#o#o#############o#o#o#ooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###########o#o#o#o#o############.......",
    "####oooooo#######o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########ooo#oo#########o#######......",
    "####o#o#o#######o#####o#o#o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###########o#o#######ooooooooo####.....",
    "#####ooo#oo####o#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###oo#o#######ooooooooooo####....",
    ".#####o#o#o#o#o#o#####o#o#o#ooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######o#o###o###ooooooooooooo####...",
    ".#####ooooooooooo####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o###ooooooooooooooo####..",
    "..######o#o#o#o#######o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######ooooo#ooo#ooo#ooo###..",
    "...######ooo#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o####oooooo#ooo#ooo#oo####.",
    "....######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooo#o#o#o###o#####o#o#o#o#o#o#o###o####.",
    ".....######ooooo#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo####o###ooooo###oooooo###oo###.",
    ".......#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#####o#o#o###o####.",
    "........######oo#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o#o###ooo######oo#o#####o###.",
    ".........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#####o#o#######o###",
    "..........##########oo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo##o#o###oooo#####oooo#####o###.",
    "............##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#####o#o#o###o####.",
    ".............########ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#o###ooo#o###ooo#oo###oo###.",
    "...............#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o###o####.",
    "................#####o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o###o#o####ooooooooooooooooo####.",
    ".................#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o###..",
    ".................####ooo#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#o#o#####o#o###o#o#o#o#o#o#o#o####..",
    ".................#####o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o###o###o#o#o#o#o#o#o####...",
    ".................######o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo############o#o#o###o#o#o#o#o#o####....",
    "..................####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o####.....",
    "..................#####o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######o###o#o#o##############......",
    "..................######o#o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o############.......",
    "...................######o#o#o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######........",
    "...................#######o###o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o####################.........",
    "....................#####o#o#o#o#o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o##############..........",
    "....................######o#o###o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###############............",
    ".....................######o#o#o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "......................########o###o###o##ooo##o###o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o##########...................",
    "......................#######o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    ".......................#######o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##############.....................",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......................",
    ".........................#############o###o###o###o###o###o###o###o###o###o###o###o###o###o###############......................",
    ".........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o##########......................",
    ".........................###############o###o###o###o#o#o#o#o###o###o###o###o###o#######o#################......................",
    ".........................##########o#o#o#######o#o#o#o#o#o#o#ooooooooo#o#o#o#o#######o#o#o#o#########o####......................",
    ".........................#########################o###o###o###o###o###o###o###########o###################......................",
    ".........................####o#o#######o#o#############o#o#o#o#o#o#o#o###########o#o#o#o#########o###o###.......................",
    ".........................###o#o#o###############################################o########################.......................",
    ".........................####o#o#o#########o#o#o###########################o#o#o#o#o#########o#o#o#o#o###.......................",
    ".........................#####o###o######################################################################.......................",
    "........................#####ooo#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o###################o###o###o###.......................",
    "........................####ooooo#o#o#o#o#############################################o#o################.......................",
    "........................#####ooo#o#o#o#o#o#########################################o#o#o###o#o#o#o#o#o###.......................",
    "........................######ooo#o#######o###################################o###o###o##################.......................",
    "........................#####ooooo#o#o#o#o###o###o###o#####################ooooo#o#o#o#o#####o###o#######.......................",
    "........................####o#ooo#o#o#o#o#o###############################o#ooo#o#o#o#o#o###############........................",
    "........................###o#ooooo#o#o###o###############.............###o#ooooo#o#o###o###############.........................",
    "........................######oo##o###o###o#############..............####o##oo###o###o###############..........................",
    ".........................####o#o#o#o#o###o#############................####o#o#o#o#o###o#############...........................",
    ".........................#####o#o#o#o#o#o###########...................#####o#o#o#o#o#o###########..............................",
    "..........................###o#o#o#o#o#o#####...........................###o#o#o#o#o#o#####.....................................",
    "...........................#################.............................#################......................................",
    "............................###############...............................###############.......................................",
    ".............................#############.................................#############........................................",
    ".................................######........................................######..........................................."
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

  const { round:R, abs, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    const sway=pulse(t,3,14,17,24)-.65*pulse(t,22,29,30,38);
    rotate(porcelain,61,99,.095*sway,0,-R(4*abs(sway)));
    if(t>=40&&t<=48){
      const x=30+(t-40)*4;
      glint(x,48-R((x-30)*.28),min(6,3*(t-40),3*(48-t)));
    }
    return canvas;
  };
})();
return piggybank_mono;
},
function(){
const latexballoon_mono = (() => {
  // 風船　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const skin = { x: 15, y: 0, rows: [
    ".....................................#################.....................................",
    "................................###########################................................",
    ".............................#################################.............................",
    "..........................#######################################..........................",
    "........................####################o#o#o##################........................",
    "......................#############o#o#o#o#o#o#o#o#o#o#o#############......................",
    "....................############o#o#o#o#o#o#o#o#o#o#o#o#o#o############....................",
    "..................###########o#o#ooooooooooooooooooo#o#o#o#o#o##########...................",
    ".................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.................",
    "...............########o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#######................",
    "..............########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o##########..............",
    ".............########ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########.............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########.............",
    "...........######o#ooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "..........######o#o#ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########..........",
    ".........######o#ooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "........######o#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############.........",
    "........#####o#ooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#####o#o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############.......",
    "......#####o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "......####o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############......",
    ".....######o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "....######o#ooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############.....",
    "....#####o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...#####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############....",
    "...######o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "...#####o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################...",
    "..#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o################..",
    ".######o#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############.",
    ".####o#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo########.",
    ".#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#########.",
    "#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.",
    "######o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#######.",
    "#####o#ooooooooooooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#oooo##o#####",
    "######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o########",
    "#####o#ooooooooooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o########",
    "#####o#ooooooooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o########",
    "#####o#ooooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o########",
    "#####o#ooooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####",
    "######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o########",
    "#####o#ooo#ooooooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######",
    "######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o########",
    ".####o#ooo#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#####",
    ".#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#o########",
    ".######o#o#ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######.",
    ".#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#######.",
    ".######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#######.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o#########.",
    "..#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#o########..",
    "...######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############o#########...",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo########...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o########....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#####....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#########.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o######.....",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o##########......",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#######......",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########o###########.......",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#######........",
    ".........#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o#o##########........",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o########.........",
    "..........######o###o###o#o#o#o#o#o#o#o#o###o###o###o###o###########o#o###########.........",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o#####..........",
    "............######o###o###o###o###o###o###o###o###o###o#########################...........",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####............",
    "..............######o###o###o###o###o###o###o###o###o###########o#############.............",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o######.............",
    "................######o###o###o###o###o###o###o################o#############..............",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o######...............",
    "..................######o###o###o###o###o####################o#############................",
    "..................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o######.................",
    "...................#############o##########################oo############..................",
    ".....................######o#o#o#ooo#o#o#o#o#o#o#o#o#o###ooo#o###o######...................",
    "......................##############o####################oo############....................",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o###oo##o##########.....................",
    "........................################o#############oo#############......................",
    ".........................########o#o#o#o#o#o#o###o##ooo##o#########........................",
    "..........................#########################oo#############.........................",
    "............................#######o###o###o###o##oo###o#########..........................",
    ".............................###################oo#############............................",
    "..............................###########o###o#ooo###o########.............................",
    "...............................##############################..............................",
    ".................................##########################................................",
    "...................................######ooooooooo########.................................",
    "....................................#####ooo#ooo#o######...................................",
    "......................................################.....................................",
    "......................................##############.......................................",
    "......................................###############......................................",
    ".....................................####o#ooo#o#o####.....................................",
    "....................................####o#ooo#o#o#o###.....................................",
    "...................................####o#o#o#o#o#o#####....................................",
    "...................................###o#o#o#o#o#o#o#####...................................",
    "...................................####o#o#o#o#o#o#o####...................................",
    "...................................###o#o#o#o#o#o#o####....................................",
    "...................................###################.....................................",
    "....................................#################......................................",
    ".....................................###############.......................................",
    "......................................#############........................................"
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
    const t=frame%48,w=t*PI/24;
    const dx=R(7*sin(w)),dy=-R(4*sin(w+.4));
    for(const [r,c] of [[2,'#'],[1,'o']]){
      let u=60+dx;
      for(let j=1;j<=27;j++){
        const x=60+dx+R(j*(.28*cos(w-j/12)-.3*sin(j/5)));
        stroke(u,93+dy+j,x,94+dy+j,r,c);
        u=x;
      }
    }
    rotate(skin,60,91,.045*sin(w-.8),dx,dy);
    return canvas;
  };
})();
return latexballoon_mono;
},
function(){
const coilspring_mono = (() => {
  // コイルばね　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const helix = { x: 12, y: -5, rows: [
    "............................................................###############......................",
    "..................................................###############################................",
    "............................................#########################################............",
    "......................................##################################################.........",
    "..................................##########################o#o#o#o#o#o#o#o###############.......",
    "..............................#####################o###o###o###o###o###o###o###o###########......",
    "..........................####################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    ".......................##############################o###o###o###o#o#o#o#o#o#o###o###########....",
    "....................##############o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#####o#######...",
    "..................###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####..",
    "................##############o###o###o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo##ooooooo#o#####.",
    "..............#########################o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###ooo#o#o#o######.",
    "............##########o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo#o#####.",
    "...........########o#o#o#######o#o#o#o#o#o#o#######o###o###o###o###o###o###o#####ooo#o#o#o######.",
    ".........#########o#o#o###o#o#ooo#ooo#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#o######",
    "........#######o#o#o#o#o#o#o#o#o#o###################o###o###o###o###o###o###o###ooo#o#o#o######.",
    ".......#######o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo#o#####.",
    "......#######o#o#o#o#o#o#o#o#######################o###o###o###############o#####ooo#o#o#o######.",
    ".....#####o#o#o#o#ooo#ooo#o###o###o###o###o###o###################################ooooooo#o#####.",
    "....#####o#o#o#o#o#o#o#o###########################################################o#o#o#o#####..",
    "...#####o###o#ooooooo#o#o#o#o#o#o#o#o#o###############################################o#######...",
    "...############o#o#o#o#o#####################################.............###################....",
    "..##############o#o#o#o###o###o###################..............................############.....",
    ".################o#o#o#o####################......................................#########......",
    ".#######o#o#o#####o#o#o################...............................................#..........",
    ".######o###o#######o#o#############..............................................................",
    ".#####o#o#o#o#oo###############..................................................................",
    "#####o#o#o#o#o#o############.....................................................................",
    "######o#o#ooo#oo##########.......................................................................",
    "#######o##oooo#o########.........................................................................",
    "####o#o#o#ooooooo#####...........................................................................",
    "#########o#ooooo########.........................................................................",
    "####o###o#o#oooooo########..................................###############......................",
    ".##########o#ooooo#o########......................###############################................",
    ".#####o###o#o#ooooooo#########..............#########################################............",
    ".####o#####o#o#oooooooo##########.....##################################################.........",
    ".#####o#o###o#ooooooooooo###################################o#o#o#o#o#o#o#o###############.......",
    "..#####o#######o#oooooooooo########################o###o###o###o###o###o###o###o###########......",
    "..######o#o#o#ooo#ooooooooooo#################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    "...######o#####o#o#o#ooooooooooo#####################o###o###o###o#o#o#o#o#o#o###o###########....",
    "....######o#o##oooooooooooooooooooo#############o#o#o#o#ooooooooooooooooooooooooo#############...",
    ".....######o#####o#o#ooo#ooooooooooooo#################o#o#o#o#o#o#o#o#o#o#o#o#o###############..",
    "......######o#o###ooo#oooooooooooooooooooooo###################oo#ooo#o#o#o#o#######o#ooo#######.",
    ".......######o#######ooooooooooooooooooooooooo#o###################################o#o#o########.",
    "........######ooo###o#ooooooooooooooooooooooooooooo#oo###########################oo#ooo#ooo#####.",
    ".........######o#o#######ooo#ooo#ooo#o#ooooooooooooooooooooo#o###############ooooooo#o#o#o######.",
    ".........#######o#oo##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######",
    "........###########o####ooo##ooooooo#o#o#o#ooo#o#o#ooooooooooooooooooooooooooooooo#o#o#o#########",
    ".......#############ooooo##ooo#oooooooooooooooooooo#ooo#ooo#ooooooooooooooooooo#o#o#ooo#o#o#o####",
    "......#######o#########o#o####ooo##o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o########.",
    ".....#####o#o#o#o########ooo##o##oo###ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....#####o#o#o#o#o##########ooo##########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.",
    "...#####o###o#ooooooo###########oo##o###o###ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#####.",
    "...############o#o#o#o#o###########o#o#############o#o#o#o#o#o#o#o#o###o###o###################..",
    "..##############o#o#o#o###o###########ooo#o###o###o###o###ooo#ooo#o#o#o#o#o#o#o###o###o#o#####...",
    ".################o#o#o#o###################oo################################################....",
    ".#######o#o#o#####o#o#o#########################oo##o###o###o###o###o###o###o###o#o#o#######.....",
    ".######o###o#######o#o#################################o###################################......",
    ".#####o#o#o#o#oo###############.......#########################oo#o#o#o#o#o#o#############.......",
    "#####o#o#o#o#o#o############...............##############################################........",
    "######o#o#ooo#oo##########......................######################################...........",
    "#######o##oooo#o########..............................############################...............",
    "####o#o#o#ooooooo#####.........................................##############....................",
    "#########o#ooooo########.........................................................................",
    "####o###o#o#oooooo########..................................###############......................",
    ".##########o#ooooo#o########......................###############################................",
    ".#####o###o#o#ooooooo#########..............#########################################............",
    ".####o#####o#o#oooooooo##########.....##################################################.........",
    ".#####o#o###o#ooooooooooo###################################o#o#o#o#o#o#o#o###############.......",
    "..#####o#######o#oooooooooo########################o###o###o###o###o###o###o###o###########......",
    "..######o#o#o#ooo#ooooooooooo#################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    "...######o#####o#o#o#ooooooooooo#####################o###o###o###o#o#o#o#o#o#o###o###########....",
    "....######o#o##oooooooooooooooooooo#############o#o#o#o#ooooooooooooooooooooooooo#############...",
    ".....######o#####o#o#ooo#ooooooooooooo#################o#o#o#o#o#o#o#o#o#o#o#o#o###############..",
    "......######o#o###ooo#oooooooooooooooooooooo###################oo#ooo#o#o#o#o#######o#ooo#######.",
    ".......######o#######ooooooooooooooooooooooooo#o###################################o#o#o########.",
    "........######ooo###o#ooooooooooooooooooooooooooooo#oo###########################oo#ooo#ooo#####.",
    ".........######o#o#######ooo#ooo#ooo#o#ooooooooooooooooooooo#o###############ooooooo#o#o#o######.",
    ".........#######o#oo##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######",
    "........###########o####ooo##ooooooo#o#o#o#ooo#o#o#ooooooooooooooooooooooooooooooo#o#o#o#########",
    ".......#############ooooo##ooo#oooooooooooooooooooo#ooo#ooo#ooooooooooooooooooo#o#o#ooo#o#o#o####",
    "......#######o#########o#o####ooo##o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o########.",
    ".....#####o#o#o#o########ooo##o##oo###ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "....#####o#o#o#o#o##########ooo##########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.",
    "...#####o###o#ooooooo###########oo##o###o###ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#####.",
    "...############o#o#o#o#o###########o#o#############o#o#o#o#o#o#o#o#o###o###o###################..",
    "..##############o#o#o#o###o###########ooo#o###o###o###o###ooo#ooo#o#o#o#o#o#o#o###o###o#o#####...",
    ".################o#o#o#o###################oo################################################....",
    ".#######o#o#o#####o#o#o#########################oo##o###o###o###o###o###o###o###o#o#o#######.....",
    ".######o###o#######o#o#################################o###################################......",
    ".#####o#o#o#o#oo###############.......#########################oo#o#o#o#o#o#o#############.......",
    "#####o#o#o#o#o#o############...............##############################################........",
    "######o#o#ooo#oo##########......................######################################...........",
    "#######o##oooo#o########..............................############################...............",
    "####o#o#o#ooooooo#####.........................................##############....................",
    "#########o#ooooo########.........................................................................",
    "####o###o#o#oooooo########.......................................................................",
    ".##########o#ooooo#o########.....................................................................",
    ".#####o###o#o#ooooooo#########...................................................................",
    ".####o#####o#o#oooooooo##########................................................................",
    ".#####o#o###o#ooooooooooo###########..................................................#..........",
    "..#####o#######o#oooooooooo############............................................#######.......",
    "..######o#o#o#ooo#ooooooooooo###############.....................................###########.....",
    "...######o#####o#o#o#ooooooooooo################................................####ooooo####....",
    "....######o#o##oooooooooooooooooooo###################.........................###oooooooo####...",
    ".....######o#####o#o#ooo#ooooooooooooo#########################..............####ooooooooo####...",
    "......######o#o###ooo#oooooooooooooooooooooo#####################################oooooooo#o####..",
    ".......######o#######ooooooooooooooooooooooooo#o################################oooo#o#o#o######.",
    "........######ooo###o#ooooooooooooooooooooooooooooo#oo##########################ooooooooo#o#####.",
    ".........######o#o#######ooo#ooo#ooo#o#ooooooooooooooooooooo#o###############o##oooo#o#o#o######.",
    "..........######o#oo##oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooo#o#####.",
    "...........########o####ooo##ooooooo#o#o#o#ooo#o#o#oooooooooooooooooooooooooooo##ooo#o#o#o#######",
    "............########ooooo##ooo#oooooooooooooooooooo#ooo#ooo#ooooooooooooooooooo##oooooooo#o######",
    "..............#########o#o####ooo##o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o######oo#o#o#o######.",
    "...............##########ooo##o##oo###ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####oooooo#######.",
    "..................##########ooo##########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.",
    "...................#############oo##o###o###ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#######o#####.",
    "......................#############o#o#############o#o#o#o#o#o#o#o#o###o###o###################..",
    "........................##############ooo#o###o###o###o###ooo#ooo#o#o#o#o#o#o#o###o###o#o#####...",
    "............................###############oo################################################....",
    "...............................#################oo##o###o###o###o###o###o###o###o#o#o#######.....",
    "..................................#####################o###################################......",
    "......................................#########################oo#o#o#o#o#o#o#############.......",
    "...........................................##############################################........",
    "................................................######################################...........",
    "......................................................############################...............",
    "...............................................................##############...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 28, 1, 1);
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
    const t=frame%42,press=pulse(t,2,13,16,21);
    const spring=pulse(t,19,22,23,28)-.5*pulse(t,27,29,31,36);
    stretch(helix,60,121,1+.055*press,1-.33*press+.055*spring);
    return canvas;
  };
})();
return coilspring_mono;
},
function(){
const pulley_mono = (() => {
  // 滑車　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shackle = { x: 19, y: -2, rows: [
    "......................................#######......................................",
    "...................................#############...................................",
    "................................###################................................",
    "...............................#####################...............................",
    ".............................#########o#o#o#o#########.............................",
    "............................#######o#ooo#o#o#o#o#######............................",
    "...........................#######ooooooo###o###########...........................",
    "..........................######oooooooo#o#o#o#o#o#######..........................",
    ".........................#####o#ooooooo#o#o#o#o###########.........................",
    "........................#####ooooooo#o#o#o#o#o#o#o#o#o#####........................",
    "........................####ooooooo#o###o###o##############........................",
    ".......................#####oooooo#o###########o#o#o#o######.......................",
    ".......................#####ooo#o#o#########################.......................",
    "......................####oooooo#o###############o#o#o#o#####......................",
    "......................####ooooo#o########.###################......................",
    ".....................#####oooo#oo#####.......######o#o#o######.....................",
    ".....................#####ooo#o######.........################.....................",
    ".....................####ooooooo####...........####o#o#o#o####.....................",
    ".....................####oooo#o####.............##############.....................",
    "....................####oooooo#####.............#####o#o#o#####....................",
    "....................####ooooo#o####.............###############....................",
    "....................#####ooo#oo####.............#####o#o#o#####....................",
    "....................####ooooo#####...............##############....................",
    "....................####oooooo#####.............#####o#o#o#####....................",
    "....................####ooooo#o####.............###############....................",
    "....................#####ooo#oo####.............#####o#o#o#####....................",
    ".....................#####o#o#o####.............##############.....................",
    ".....................####o#ooo#o####...........####o#o#o#o####.....................",
    ".....................#####o#o#o###############################.....................",
    "....................############################################...................",
    "..................################################################.................",
    "................####################################################...............",
    "..............############o###o###o###o###o###o###o###o###############.............",
    ".............########o#o#o#o#o#o###################o#o#o#o#o#o#########............",
    "...........#########o###o###o###########################o###o###o########..........",
    "..........#######o#o#o#o#oo##############o###############o#o#o#o#o########.........",
    ".........#########o###ooo#########o#ooooooooooo#o#########o###o###o########........",
    "........#######o#o#oooo########ooooooooooooooooooooo#########o#o#o#o#o######.......",
    ".......#########o#ooo#######ooooooooooooooooooooooooooo#########o###o########......",
    "......#######o#ooooo#####o#ooooooooo#o#o#o#o#o#ooooooooo#o#####o#o#o#o#o#####......",
    ".....#########oooo######ooooooooo#o#o#o#o#o#o#o#o#ooooooooo#######o###o#######.....",
    ".....######o#oooo######ooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#######o#o#o#o#####....",
    "....########oooo####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####o###o#######...",
    "...######o#oooo####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####o#o#o######...",
    "..########oooo####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####o###o######..",
    "..#####o#oooo####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#o#####..",
    ".#######oooo####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o###o#####.",
    ".####o#oooo####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#o####.",
    "######o##oo###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o########",
    "#####o#o#o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o#o#o#####",
    "########o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######o######",
    ".####o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o####.",
    ".#####o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###########.",
    ".######o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o######.",
    "..########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o####..",
    "..########oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo########..",
    "..########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######...",
    "...######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######...",
    "...######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######...",
    "...######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####....",
    "....####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####....",
    "....####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####....",
    "...#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####...",
    "...####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo####...",
    "...####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####...",
    "...####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####..",
    "...####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####...",
    "...###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "...####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####...",
    "...###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "...####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####...",
    "...#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####...",
    "...####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####...",
    "...#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####...",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    "....####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####....",
    "....#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####....",
    "....############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############....",
    ".....####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####.....",
    ".....#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####.....",
    "......#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####......",
    "......####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####......",
    ".......####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####.......",
    ".......#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####.......",
    "........#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####........",
    "........######o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######........",
    ".........####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####.........",
    "..........####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o####..........",
    "..........#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####..........",
    "...........#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####...........",
    "............#####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#####............",
    ".............#####o#o#########o#o#o#o#o#o#o#o#o#o#o#o#########o#o#####.............",
    "..............#####o#o###########o#o#o#o#o#o#o#o#o###########o#o#####..............",
    "...............#####o#o#############o#o#o#o#o#o#############o#o#####...............",
    "................#######o###################################o#######................",
    ".................#######o#o#############################o#o#######.................",
    "..................#######o#o###########################o#o#######..................",
    "....................########o#o#####################o#o########....................",
    ".....................##########o#o#o###########o#o#o##########.....................",
    ".......................###########o#o#o#o#o#o#o#o###########.......................",
    ".........................################o################.........................",
    "...........................#############################...........................",
    ".............................#########################.............................",
    ".................................#################.................................",
    ".........................................#........................................."
  ] };

  const wheel = { x: 28, y: 36, rows: [
    "................................#................................",
    ".........................###############.........................",
    "......................#####################......................",
    "...................###########################...................",
    ".................###############################.................",
    "................#########ooooooooooooooo#########................",
    "..............#########ooooooooooo#o#o#o#o#########..............",
    ".............#######ooooooooooooooooooooooooo#######.............",
    "............#######ooooooooo#o#o#o#o#o#o#o#o#o#######............",
    "...........######ooooooooooooooo#ooooooooooooooo######...........",
    "..........#####ooooooo#o#o####o########o#o#o#o#o#o#####..........",
    ".........#####ooooooooo#######o#o#########ooooooooo#####.........",
    "........#####ooooo#o#########ooo#o#o#########o#o###o#####........",
    ".......#####oooooooo#########ooooooo#########oooo#o#o#####.......",
    "......#####ooooo#o###########ooo#o#o###########o#o#o#o#####......",
    "......####ooooooo############ooooooo############o#o#o#o####......",
    ".....#####oooo#o#############ooo#o#o###############o########.....",
    "....#####oooooo##############ooooooo##############o#o#o######....",
    "....#####ooo#o###############ooo#o#o###############o#o#o#####....",
    "...#####oooooo###############ooooooo#############oo#o#o#o#####...",
    "...####ooooo###o#o###########o#o#o#o###########ooo#####o######...",
    "...####ooooo###ooooo########ooooooooo########ooooo####o#o#####...",
    "..#####ooo#o###o#o#o#o#####o#o#o#o#o#o#####ooo#o#o###o#o#o#####..",
    "..####ooooo#ooooooooooooooooooooooooooooooooooooooo###o#o#o####..",
    "..####oooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..",
    ".####oooooo###ooooooooooooooooooooooooooooooooooooo###o#o#o#####.",
    ".####ooooo######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o####.",
    ".####ooooo#######ooooooooooooooooooooooooooooooo########o#o#####.",
    ".####ooo#o#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#########o###o####.",
    ".####ooooo##########oooooooooooooooooooooooo############o#o#####.",
    ".####ooo#o###########o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o####.",
    ".####ooooo##########oooooooooooooooooooooooo############o#o#####.",
    "#####ooo#############o#o#o#o#o#o#o#o#o#o#o#o###############o#####",
    ".####ooooo##########oooooooooooooooooooooooo############o#o#####.",
    ".####ooo#o###########o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o####.",
    ".####ooooo##########oooooooooooooooooooooooo############o#o#####.",
    ".####ooo#o#########o#o#o#o#o#o#o#o#o#o#o#o#ooo#########o###o####.",
    ".####ooooo#######ooooooooooooooooooooooooooooooo########o#o#####.",
    ".####ooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######o###o####.",
    ".####oooooo###ooooooooooooooooooooooooooooooooooooo###o#o#o#####.",
    "..####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#######..",
    "..####ooooo###ooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    "..#####ooo#o###o#o#ooo#####o#o#o#o#o#o#####o#o#o#o###o#o#o#####..",
    "...####ooooo###ooooo########ooooooooo########ooooo####o#o#####...",
    "...####ooooo###ooo###########o#o#o#o###########o#o############...",
    "...#####oooooooo#############ooooooo################o#o#o#####...",
    "....#####ooo#o###############o#o#ooo###############o#o#o#####....",
    "....#####oooooo##############ooooooo##############o#o#o######....",
    ".....#####oo###o#############o#o#ooo###############o########.....",
    "......####ooo#o#o############ooooooo############o#o#o#o####......",
    "......#####o#o#o#o###########o#o#ooo###########o#o###o#####......",
    ".......#####o#o#o#o##########ooooooo##########o#o#o#o#####.......",
    "........#######o###o#########o#o#ooo###########o###o#####........",
    ".........#####o#o#o#o#o#########o#o#######o#o#o#o#o#####.........",
    "..........#####o#o#o#o#o#o########o####o#o#o###o#o#####..........",
    "...........#######o#o#o#o#o#o#o###o#o#o#o#o#o#o#######...........",
    "............#######o###o###o###o###o###o#############............",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    "..............#########o#o#o#o#o#######o#o#########..............",
    "................##########o#o#o#o#o#o#o##########................",
    ".................###############################.................",
    "...................###########################...................",
    "......................#####################......................",
    ".........................###############.........................",
    "................................#................................"
  ] };

  const cheek = { x: 25, y: 36, rows: [
    "...........##.............................................##...........",
    "........#######.........................................#######........",
    "......##########.......................................##########......",
    "....############.......................................############....",
    "..###############.....................................###############..",
    ".#########oo#####.....................................#####o##########.",
    ".#######o#o#o#####...................................#################.",
    "####oo#ooo#o######...................................######o#o#o#o#####",
    "######o#o#o#o#####...................................##################",
    ".####ooooooo#o#####.................................#####o#o#o#o#o####.",
    ".#####ooooo#o######.................................##################.",
    ".######ooo#o#o#####.................................#####o#o#o#o######.",
    ".#####o#ooo#o#o#####...............................###################.",
    "..####oooooo#o######...............................######o#o#o#o#####..",
    "..####o#ooo#o#o#####...............................#########o########..",
    "..#####ooooo#o#o#####.............................#####o#o#ooo#o#####..",
    "...#####ooooo#o######.............................##################...",
    "...####o#ooo#o#o#####.............................#####o#o#o#o#o####...",
    "...#####ooooo#o#o####.............................##################...",
    "...#####oooooo#o######.............#.............######o#o#o#o######...",
    "....####o#ooo#o#o#####........############.......#########o########....",
    "....#####ooooo#o#o####.....#################.....####o#o#ooo#o#####....",
    "....######ooooo#o######..#####################..##########o########....",
    ".....####o#ooo#o#o###################################o#o#ooo#o####.....",
    ".....#####ooooo#o#o##############oo#o#############################.....",
    ".....#####oooooo#o#############ooooooooo#############o#o#o#o######.....",
    ".....#####o#ooo#o#o##########oooooooo#o#o#########################.....",
    "......#####o#ooo#o#o########oooooooooooooo#########o#o#o#o#o#####......",
    "......####o#ooooo#o#########ooooooo#ooo#o#o#############o########......",
    "......#####o#ooo#o#o#######ooooooooooo#o#o#o#######o#o#o#o#o#####......",
    ".......#####ooooo#o#o#####ooooooooooo###o###o###########o#######.......",
    ".......####o#ooooo#o#o####oooooooooo###ooo#o#####o#o#o#ooo#o####.......",
    ".......#####o#ooo#o#o####oo#ooooooo###ooo#o#############o#######.......",
    ".......######ooooo#o#o###ooooooooo###ooo#o#o#o###o#o#o#o#o######.......",
    "........####o#ooooo#o#####ooooooo###ooo#o###o##################........",
    "........#####o#ooo#o#o###ooooooo###ooooooo#o#o###o#o#o#o#o#####........",
    "........######ooooo#o#####o#ooo###ooo#o###o#o##################........",
    ".........####o#ooooo#o####oo#o###ooo#ooo#o#oo####o#o#ooo#o####.........",
    ".........#####o#ooo#o#####o#o#o#o#o#o#o#o###o#########o#######.........",
    ".........######ooooo#o#####ooooooooooo#o#ooo#####o#o#ooo######.........",
    ".........#####o#ooooo#o#####o#o#o#o###o###o###########o#######.........",
    "..........#####o#ooo#o#######o#o#o#o#o#oooo######o#o#o#o#####..........",
    "..........####o#ooooo#o#########o###o###o#######o############..........",
    "..........#####o#ooooo#o#######o#o#o#ooo#######o#o#o#o#o#####..........",
    "..........######o#ooo#o#o#########o#o#########o##############..........",
    "...........####o#ooooo#o#o###################o#o#o#o#o#o####...........",
    "...........#####o#ooooo#o#o#################o###o###########...........",
    "...........######o#ooooo#o#o#o###########o#o#o#o#o###o######...........",
    "............####o#o#ooooo#o#o#o###o###o###o###o############............",
    "............#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#####............",
    ".............#####o#o#ooooo#o###o###o###o###o#############.............",
    ".............######o#o#ooooooo#o#o#o#o#o#o#o#o###o#o######.............",
    "..............######o#o#ooooooo###o###o###o##############..............",
    "...............######o#o#ooooooo#o#o#o#o#o#o###o#o#######..............",
    "...............#######o#o#o#ooo#o###o###o###o###o#######...............",
    "................#######o#o###o#o#o#o#o#o###o#o#o#######................",
    ".................#########o#o#############o###o#######.................",
    "..................#########o#o#o#o#o#o#o#o#o#########..................",
    "....................################o###############...................",
    "......................############################.....................",
    "........................########################.......................",
    "..........................####################.........................",
    ".............................##############............................"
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R, sin, PI, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,shift=R(7*sin(t*PI/28));
    paint(shackle);
    for(const side of [-1,1]){
      const x=60+side*34,end=111+side*shift;
      stroke(x,64,x,end,8);
      for(let y=63;y<=end+3;y++) for(let i=-5;i<=5;i++){
        const twist=(y-side*shift+floor(i*.7)+12)%11;
        const n=twist<2?15:twist<4?8:i>2?11:i<-3?7:i<0?2:5;
        dot(x+i,y,shade(i,y-side*shift,n));
      }
    }
    rotate(wheel,60,68,shift*.043);
    paint(cheek);
    return canvas;
  };
})();
return pulley_mono;
},
function(){
const calibrationweight_mono = (() => {
  // 分銅　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const brass = { x: 7, y: 3, rows: [
    "...............................................#############...............................................",
    "........................................###########################........................................",
    "....................................###################################....................................",
    ".................................###############ooo#ooo#ooo###############.................................",
    "...............................#########ooooooooooooooooooooooooooo#########...............................",
    ".............................#######o#ooooooooooooooooooooooo#ooooooo#o#######.............................",
    "............................#####ooooooooooooooooooooooooooooooooooooooooo#####............................",
    "...........................#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####...........................",
    "..........................###ooooooooooooooooooooooooooooooooooooooooooooooooo###..........................",
    ".........................###o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.........................",
    "........................####ooooooooooooooooooooooooooooooooooooooooooooooooooo####........................",
    "........................####ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####........................",
    "........................####ooooooooooooooooooooooooooooooooooooooooooooooooooo####........................",
    "........................####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo####........................",
    "........................#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####........................",
    "........................#######oooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo#######........................",
    "........................###o#####oooooooooooooooooooooooooooooooooooooooooo###oo###........................",
    "........................######o####ooooooooooooooooooooooooooooooooooooo######o####........................",
    "........................###o#oooo#####ooooooooooooooooooooooooooooooo######o#o#o###........................",
    "........................######o#o#oo########ooooooooooooooooooo###############o####........................",
    "........................###o#ooooooooooo###########################o#o#o#o#o#ooo###........................",
    "........................######o#o#ooooooo#ooo#o#############o###o###o#########o####........................",
    ".........................####ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o###o###o#o#o##.........................",
    ".........................#####o#o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#########o###.........................",
    "..........................###o#ooooooooo#ooooooooooooooooooooo#o#o#o#o#o#o#o#oo##..........................",
    "...........................###o###ooooooo#ooo#o#o#o#o#o#o#o#o###o###o###########...........................",
    "............................###ooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o###............................",
    ".............................#####o###ooo#ooooo#o#o#o#o#o#o#o#o#o#o###o#######.............................",
    "...............................####ooooo#o#o#ooooooooooooooooo#o#o#o#o######...............................",
    ".................................######oo#oo####################o#########.................................",
    ".................................###o##########ooo#ooo#ooo#oo#############.................................",
    ".................................###o#o###################################.................................",
    ".................................###ooooo########################o#o#o####.................................",
    "................................####o#oooooo################o###o##########................................",
    "..............................######oooooooooooooo#ooo#ooo#o#o#o#o#o#########..............................",
    ".........................###########o#ooooooooooo#o#o#o#o#o###o###################.........................",
    ".....................##############ooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##############.....................",
    "..................##################o#ooooooo#ooo#o#o#o#o#o#o###o#######o################..................",
    "................###################ooooooooooooooo#ooo#ooo#o#o#o#o#o###o###################................",
    "..............############o#o#####o###ooooooooooo#o#o#o#o#o###o#########o#####o#o############..............",
    "............##########oooooo#####o#o#o#ooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#oooo####oooooo##########............",
    "...........#########o#o#o#o#########o####oooo#ooo#o#o#o#o#o#o###o#######o#o#####o#o#o#o#########...........",
    "..........#########ooo#ooo###o###o#ooooooo#o#ooooo#ooo#ooo#o#o#o#o#o###ooo###o##oo#ooo#oo########..........",
    ".........#######o#o#o#o#o#o###o###o#o#oooooooo################o#########o#######o#o#o#o#o#o#######.........",
    ".........######ooooooooooooo###o###ooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####o###ooooooooooooo######.........",
    "........########o#o#o#o#o#o#o###o#####ooooooo#ooo#o#o#o#o#o#o###o#############o#o#o#o#o#o#o########........",
    "........#######ooo#ooo#ooo#ooo############oooooooo#ooo#ooo#o#o#o#############o#ooo#ooo#ooo#oo######........",
    "........#######oooo#o#o#o#o#o#o#############################################o#o#o#o#o#o#o#o########........",
    "........#######ooooooooooooooooooo#######################################ooooooooooooooooooo#######........",
    "........########ooooooo#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o#o#o#o########........",
    ".......###########oooooooo#ooo#ooo#ooo#ooo#######################o#ooo#ooo#ooo#ooo#ooo#oo###########.......",
    ".......############oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.......",
    ".......######o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o######.......",
    ".......#########o#######ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o###################.......",
    ".......####o###o#o#oooo#####oooooooooooooooooooooooooooooooooooooooooooooo#oo######ooo#o###o###o####.......",
    ".......#########o#o#o#o#o########ooooooooooooooooooooooooooooooooooooo##############o#o#o###########.......",
    ".......####o#o#o#o#ooooo#ooo#oo##########ooooooooooooooooooooooooo###########o#o#o#o#ooo#o#o#o#o####.......",
    "......##########o###o#o#o#ooo#####o#o###################################o###########o#o#o############......",
    "......#####o###o#o#ooo#o#o#oooooo##o#o#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o###o#o#o#o#ooo#oo##o###o#####......",
    "......##########o#o#ooo#o#ooooooooo#o#######o#o#o#o#o#o#o#o#o#o#######o###o#########o#o#o############......",
    "......#####o#o#o#o#ooooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####......",
    "......##########o###ooo#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o############......",
    "......#####o###o#o#ooo#o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o###o#####......",
    "......########o#o#o#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#o############......",
    ".....######o#o#o#o#ooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.....",
    ".....###########o###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#############.....",
    ".....######o###o#ooooo#o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o######.....",
    ".....#########o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#############.....",
    ".....####o#o#o#o#ooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####.....",
    ".....###########o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#############.....",
    ".....######o#o#o#ooooo#o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o######.....",
    ".....#########o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#############.....",
    "....#####o#o#o#o#ooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####....",
    "....############o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o############....",
    "....#######o#o#o#ooooo#o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#######....",
    "....########o#o#o#ooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o############....",
    "....#####o#o#o#o#ooooooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#####....",
    "....########o###o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o############....",
    "....#######o#o#o#ooo#o#o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#######....",
    "...#########o#o#o#ooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#############...",
    "...######o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o######...",
    "...#########o###o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o#############...",
    "...########o#o#o#ooo#o#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o########...",
    "...#########o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#############...",
    "...####o#o#o#o#ooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#o#o####...",
    "...#########o###o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o#o#o#############...",
    "..#####o###o#o#ooooo#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#####..",
    "..##########o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o##############..",
    "..#####o#o#o#o#ooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####..",
    "..##########o###ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o############..",
    "..#####o###o#o#ooooo#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o###o#####..",
    "..########o#o#o#ooo#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o############..",
    "..#####o#o#o#o#ooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####..",
    ".###########o###ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#############.",
    ".######o###o#o#ooooo#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo##o###o######.",
    ".#########o#o#o#ooo#o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o#############.",
    ".######o#o#o#o#ooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.",
    ".###########o###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#############.",
    ".######o###o#o#ooo#o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###o######.",
    ".#########o#o#o#o#o#o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o#############.",
    ".####o#o#o#o#o#ooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####.",
    "############o###o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o##############",
    "#######o#o#o#ooooo#o#o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###o#######",
    "##########o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########o#o#o##############",
    "#####o#o#o#o#ooooooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####",
    "############o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o##############",
    "#######o###o###ooo#o#ooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######",
    ".#######o#########o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########################.",
    ".######o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####o#o#o######.",
    "..######o###o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############o#o##########..",
    "...######o#o#ooooo#####o###o###o###o###ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o###o###o###o#####o#ooo#o########...",
    "...#######o#o#o#o#o#o#####################################################################o#o#o########....",
    "....#########ooooooo#oooo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#ooo#o########.....",
    "......##########o#o#o#ooo#ooo#o#############################################o###o#########o##########......",
    ".......############o#ooooooooooooo#ooo#o###########################o#o#o#o#o#o#o#o#o#o#o############.......",
    ".........#############ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###############.........",
    "...........###############oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o################...........",
    ".............###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################..............",
    "................############################oo#ooo#o#o#o#o#o#o#############################................",
    "...................#####################################################################...................",
    ".......................############################################################........................",
    ".............................################################################..............................",
    ".....................................#################################....................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 20, 1, 1);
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

  const { round:R, abs, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const lift=R(7*pulse(t,4,12,15,18)+2*pulse(t,18,20,21,23));
    paint(brass,0,-lift);
    if(t>=23&&t<=38){
      for(let i=0;i<43;i++){
        const x=26+R((t-23)*4.5)-R(i/7);
        if(abs(x-60)>30+floor(i/5)) continue;
        for(let j=0;j<5;j++) dot(x+j,i+61,i<15||j<3?'o':shade(x+j,i,3));
      }
    }
    return canvas;
  };
})();
return calibrationweight_mono;
},
function(){
const sawblade_mono = (() => {
  // 丸のこ刃　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const teeth0 = { x: 61, y: -4, rows: [
    "..###..........................................................",
    "######.........................................................",
    "#######........................................................",
    "#o#o###........................................................",
    "o#####.........................................................",
    "#o####.........................................................",
    "######.........................................................",
    "#o###..........................................................",
    "#####..........................................................",
    "oo###..........###############.................................",
    "o####......#######################.............................",
    "oo###....########o#ooo#ooo#########............................",
    "o####..#######ooooooooooooooo#o#####...........................",
    "#o###.####oooooooooo#o#o#ooooooo#o###..........................",
    "########ooooooooo#ooooooooooo#######...........................",
    "#o#####ooooooo#ooooooooooo#o#o#o###............................",
    "######ooooo###ooooooo#o#o#########.............................",
    "#####ooooo#ooooooooo#ooo#o#o#o###..............................",
    "######ooo#ooooooo#o#o#o###oo####...............................",
    "###########ooooooo#ooo#o#ooo###................................",
    "o#o#o#########o#o#o#o####o#####................................",
    "oooooooo#o#######ooo#o#ooo#o###................................",
    "o###ooooooo#o##########o######.................................",
    "oooooo#o#ooooooo#####o#o#o###########..........................",
    "o#o#o#o#o#####ooo#o#####################.......................",
    "#ooo#ooo#ooo#o#ooooo#######################....................",
    "........o#o#o#o#o#ooo#####o#ooooooooo########..................",
    "............oooooo#ooooo###oooooooooooooo######................",
    "..............o#o#o###ooo####oooooooooooooo#####...............",
    ".................ooo#o#oooo####o#o#o#o#ooooo#####..............",
    "...................#o#o#ooo####oooooooo#o#ooooo####............",
    "....................ooooooooo###oooooooooooo#oooo###...........",
    "......................o#o##oo####oooooooooooo#ooo####..........",
    ".......................o#ooo#oo###oo#ooo#oooooooooo###.........",
    "........................o#o#o#o#####o#o#o#o#o#ooooo####........",
    "..........................ooooooo###oo#ooo#ooo#oooooo###.......",
    "...........................#o##oo###o#o#o###########oo###......",
    "............................#oooooo##ooo#o#o#o#o#o#o#o####.....",
    ".............................#o#ooo##########ooo#########......",
    ".............................ooooooo###o#ooooo#o########.......",
    "..............................o#o#ooo####oo############........",
    "...............................o#o#oo####o#o#######............",
    "................................o#o#o###########...............",
    "................................ooooooo##o#o##.................",
    ".................................#o##oo########................",
    "..................................oo#ooo##o######..............",
    "..................................o#o#o###o#######.............",
    "...................................ooooo#####ooo####...........",
    "...................................#o##oo####oooo####..........",
    "...................................o#o#o#####oooooo###.........",
    "....................................o###o###o#ooooo####........",
    "....................................oooooo##oo#oooooo###.......",
    ".....................................#o#o###oooo#oooo###.......",
    ".....................................ooo#o###ooooo#ooo###......",
    ".....................................#o#ooo##oooooo#ooo###.....",
    ".....................................ooo#oo##ooooooo#ooo##.....",
    "......................................o##oo###o#oooo##oo###....",
    "......................................oo#oo##ooo#ooooo#o####...",
    "......................................o#ooo###o#o#ooooooo###...",
    "......................................oooooo###ooo#ooooooo###..",
    "......................................o#o#o###o#o#o#oooo#oo##..",
    "......................................oo#ooo###o#o#o#oooooo###.",
    "......................................o#o#o###########ooooo###.",
    "......................................oooooo###o#o#o#o#ooooo##.",
    ".......................................#o#o####oooo#####ooo####"
  ] };

  const teeth1 = { x: 61, y: -3, rows: [
    ".....#####...................................................",
    ".##########..................................................",
    "########oo##.................................................",
    "####o#o#####.................................................",
    "#ooooooo###..................................................",
    "ooooo######..................................................",
    "#ooooo#o###..................................................",
    "ooo#######...................................................",
    "oooo#o####...................................................",
    "o####o####...................................................",
    "oo#ooo####.......##############..............................",
    "o###o####....######################..........................",
    "#o#ooo####.##########ooo#ooo##########.......................",
    "####o###########ooooooooooooo#o#o#######.....................",
    "#o#o#o######oooooooooo#o#o#o#ooooo#o#####....................",
    "###o######o#ooooooo###ooooooooooooooo#o###...................",
    "#o#o#####ooooooo#o#ooooooooooooo#o#o#o###....................",
    "########ooooo#o#ooooooooo#o#o#o#########.....................",
    "###########ooooooooooo#ooo#o#o#o#o#####......................",
    "o#o#o#########ooooooo#o#o#o###oo######.......................",
    "oooooooo#o#######ooo#ooo#o#o#ooo####.........................",
    "o###ooooooo#o#######o#o######o#####..........................",
    "oooooo#o#ooooooo#####o#o#o#ooo#o###..........................",
    "o#o#o#o#o#####ooo#o########o######...........................",
    "#ooo#ooo#ooo#o#ooooo#####o#o#o####...........................",
    "........o#o#o#o#o#ooo##################......................",
    "............oooooo#ooooo##################...................",
    "..............o#o#o###ooo#######o#o#########.................",
    ".................ooo#o#oooo###oooooooooo######...............",
    "...................#o#o#ooo####oooooooooooo#####.............",
    "....................ooooooooo###ooooooooooooo####............",
    "......................o#o##oo####oo###o#ooooooo###...........",
    ".......................o#ooo#oo###oooooo#o#ooooo####.........",
    "........................o#o#o#o####oooooooooo#ooo####........",
    "..........................ooooooo###oooooooooo#ooo####.......",
    "...........................#o##oo###ooooo#oooooo##o####......",
    "............................#oooooo##ooo#ooo#ooooooo####.....",
    ".............................#o#ooo###o#o#o#o#o#ooooo####....",
    ".............................ooooooo###ooo#ooo#ooo#ooo####...",
    "..............................o#o#ooo###o#o#########ooo####..",
    "...............................o#o#oo####o#o#o#o#o#o#o#o####.",
    "................................o#o#o##########ooo##########.",
    "................................ooooooo##o#ooooo#o#o#######..",
    ".................................#o##oo####o##############...",
    "..................................oo#ooo###o#o##########.....",
    "..................................o#o#o############..........",
    "...................................ooooo###o#####............",
    "...................................#o##oo###o###.............",
    "...................................o#o#o###o######...........",
    "....................................o###o##########..........",
    "....................................oooooo####ooo###.........",
    ".....................................#o#o#####ooo####........",
    ".....................................ooo#o###o#oooo###.......",
    ".....................................#o#ooo##oo#oooo###......",
    ".....................................ooo#oo##ooo#oooo###.....",
    "......................................o##oo##ooo##ooo###.....",
    "......................................oo#oo##ooooo#oooo##....",
    "......................................o#ooo###ooooo#ooo###...",
    "......................................oooooo##oooooo#ooo##...",
    "......................................o#o#o###o#ooooo#oo###..",
    "......................................oo#ooo##oo#ooooo#o####.",
    "......................................o#o#o###o#o#ooooooo###.",
    "......................................oooooo###ooo#ooooooo###",
    ".......................................#o#o###o#o#o#ooo######"
  ] };

  const teeth2 = { x: 61, y: -2, rows: [
    ".........#######..............................................",
    "....#############.............................................",
    ".#############o###............................................",
    "#######o#ooo#o###.............................................",
    "####o#ooooo#####..............................................",
    "oooo#ooooo#o####..............................................",
    "ooo##oooo#######..............................................",
    "oo#ooooo#o#o###...............................................",
    "ooooo#o###o####...............................................",
    "oooooo#o#o#o##................................................",
    "ooo#o####o####................................................",
    "oooo#o#o#o#o##.....#############..............................",
    "o#o#o###o#####..####################..........................",
    "oo#ooo#ooo#############ooo#o###########.......................",
    "o#o#####o#########ooooooooooooo#o########.....................",
    "#ooo#o#o#o#####ooooooooooooooooooooo#######...................",
    "##############ooooooooo#o#o#o#o#o#ooo#o#####..................",
    "###########ooooooo#o#o#ooooooooooooooooooo###.................",
    "o#o#o#########oo##ooooooooooooooo#o#o#o#######................",
    "oooooooo#o#######ooooooooooo#ooo#o#o#o#o#####.................",
    "o###ooooooo#o######oooooo#o#o#o#############..................",
    "oooooo#o#ooooooo#####ooooo#ooo#o#ooo#o####....................",
    "o#o#o#o#o#####ooo#o#####o#o######oo######.....................",
    "#ooo#ooo#ooo#o#ooooo#####ooo#o#ooo#o###.......................",
    "........o#o#o#o#o#ooo#####o####oo#####........................",
    "............oooooo#ooooo###o#ooo#o###.........................",
    "..............o#o#o###ooo############.........................",
    ".................ooo#o#oooo############.......................",
    "...................#o#o#ooo################...................",
    "....................ooooooooo###oo#o#########.................",
    "......................o#o##oo####oooooo#o######...............",
    ".......................o#ooo#oo###oooooooooo####..............",
    "........................o#o#o#o####oooooooooo#####............",
    "..........................ooooooo####o#oooooooo####...........",
    "...........................#o##oo###oooo##o#ooooo###..........",
    "............................#oooooo##ooooooo#o#ooo###.........",
    ".............................#o#ooo###ooooooooo#ooo###........",
    ".............................ooooooo###ooooooooo#oooo##.......",
    "..............................o#o#ooo##oo#o#ooooooo#o###......",
    "...............................o#o#oo####ooo#ooooooooo###.....",
    "................................o#o#o###o#o#o#o#ooooooo###....",
    "................................ooooooo##o#ooo#ooo#ooooo###...",
    ".................................#o##oo###o#########o#ooo###..",
    "..................................oo#ooo###o#o#o#o#o#ooooo###.",
    "..................................o#o#o###########oo#########.",
    "...................................ooooo###o#ooooo#o#o#o#o####",
    "...................................#o##oo###o################.",
    "...................................o#o#o###o#o#o############..",
    "....................................o###o################.....",
    "....................................oooooo###o#####...........",
    ".....................................#o#o########.............",
    ".....................................ooo#o########............",
    ".....................................#o#ooo########...........",
    ".....................................ooo#oo####oo###..........",
    "......................................o##oo####ooo###.........",
    "......................................oo#oo####oooo###........",
    "......................................o#ooo###o#oooo###.......",
    "......................................oooooo##oo#oooo###......",
    "......................................o#o#o###oo##ooo###......",
    "......................................oo#ooo##oooo#ooo###.....",
    "......................................o#o#o###ooooo#ooo###....",
    "......................................oooooo##oooooo#ooo##....",
    ".......................................#o#o###o#oooo##o####..."
  ] };

  const teeth3 = { x: 61, y: -1, rows: [
    "..............#######..........................................",
    "........##############.........................................",
    "....###################........................................",
    "..##########o#o#ooo###.........................................",
    "#######ooooooooooo####.........................................",
    "####ooooo#ooooo######..........................................",
    "#ooooo#o#ooooo#o#o###..........................................",
    "ooooo#ooooo#o#######...........................................",
    "oooooooooo#o#ooo####...........................................",
    "ooooooooo#o###o####............................................",
    "#ooooooo#o#o#o#o###............................................",
    "ooooo#o#o####o####.............................................",
    "oooooo#ooo#ooo#o##.....########................................",
    "ooooo#o#o###o#####.#################...........................",
    "oooo#ooo#o#ooo#o#######################........................",
    "######o####o##########ooooooooo#o########......................",
    "###########o#######oooooooooooooooooo#######...................",
    "o#o#o###########oooooooooooo##o###ooooo######..................",
    "oooooooo#o#######ooooo#o#o#o#ooooo#o#ooo#o#####................",
    "o###ooooooo#o######oooooooooooooooooooooooo#####...............",
    "oooooo#o#ooooooo#####ooooooooo#ooo#ooo#ooo#ooo###..............",
    "o#o#o#o#o#####ooo#o####oooooo#o#o#o#o#o##########..............",
    "#ooo#ooo#ooo#o#ooooo#####ooo#ooo#ooo#o#o#o#o####...............",
    "........o#o#o#o#o#ooo#####o#o#o#o#####oo#######................",
    "............oooooo#ooooo###ooo#o#o#o#ooo#####..................",
    "..............o#o#o###ooo###########o#######...................",
    ".................ooo#o#oooo####o#ooo#o####.....................",
    "...................#o#o#ooo######o#######......................",
    "....................ooooooooo####o#o####.......................",
    "......................o#o##oo###########.......................",
    ".......................o#ooo#oo############....................",
    "........................o#o#o#o#####o#########.................",
    "..........................ooooooo###oooooo#####................",
    "...........................#o##oo###ooooooo######..............",
    "............................#oooooo##ooooooooo####.............",
    ".............................#o#ooo###o#ooooooo#####...........",
    ".............................ooooooo###o#o#oooooo####..........",
    "..............................o#o#ooo##oooo###ooooo###.........",
    "...............................o#o#oo###oooooo#ooooo###........",
    "................................o#o#o###ooooooooo#ooo###.......",
    "................................ooooooo##ooooooooo#ooo###......",
    ".................................#o##oo###o#o#ooooo#ooo###.....",
    "..................................oo#ooo##oo#ooo#ooo#ooo##.....",
    "..................................o#o#o###o#o#o#o#ooooo####....",
    "...................................ooooo###ooo#ooo#oooooo###...",
    "...................................#o##oo###o#####o#o#ooo####..",
    "...................................o#o#o###o#o#o#o#o#ooooo###..",
    "....................................o###o###############ooo###.",
    "....................................oooooo###ooooooooo#o#o#o##.",
    ".....................................#o#o####o#################",
    ".....................................ooo#o###o#o#o#o###########",
    ".....................................#o#ooo###################.",
    ".....................................ooo#oo##o#o########.####..",
    "......................................o##oo###o####............",
    "......................................oo#oo##o####.............",
    "......................................o#ooo########............",
    "......................................oooooo####oo##...........",
    "......................................o#o#o#####ooo##..........",
    "......................................oo#ooo###oooo###.........",
    "......................................o#o#o###o#oooo###........",
    "......................................oooooo##oo#oooo###.......",
    ".......................................#o#o###oo##ooo###......."
  ] };

  const teeth4 = { x: 61, y: 1, rows: [
    ".............#############......................................",
    "........###################.....................................",
    "......######################....................................",
    "...#######o#o#ooooooooo####.....................................",
    ".######o#ooooo#ooooo#o#o###.....................................",
    "######ooooo#o#ooooo#######......................................",
    "###ooooo#o#ooooooo#o#o###.......................................",
    "##ooooo##oooooo#o########.......................................",
    "oooooo#ooooo#ooo#ooo####........................................",
    "ooooo#ooooo#o#o###o####.........................................",
    "oo#ooooooo#ooo#o#ooo###.........................................",
    "o#ooooooo#o#o####o#####.........................................",
    "#ooooooo#ooo#o#ooo#o##..........................................",
    "######o#o#o#####o##################.............................",
    "###########o#o#o#o#####################.........................",
    "o#o#o#####################o#o#o#o########.......................",
    "oooooooo#o###########ooooooooooooooo#######.....................",
    "o###ooooooo#o#######ooooooooooooooooooo######...................",
    "oooooo#o#ooooooo#####ooooo#o#o#o#o#o#ooooo#####.................",
    "o#o#o#o#o#####ooo#o####o##oooooooooo##o##oo#####................",
    "#ooo#ooo#ooo#o#ooooo#####ooooooooooooooooooo#o####..............",
    "........o#o#o#o#o#ooo#####ooooooo#o#ooooooooooo####.............",
    "............oooooo#ooooo###ooooooo#ooo#ooo#ooo#oo###............",
    "..............o#o#o###ooo#####o#o#o#o#o##############...........",
    ".................ooo#o#oooo###oo#ooo#o#o#ooo#o#o####............",
    "...................#o#o#ooo#####o#######oo#########.............",
    "....................ooooooooo###oo#o#ooooo#o#####...............",
    "......................o#o##oo########oo#######..................",
    ".......................o#ooo#oo####ooo#o#####...................",
    "........................o#o#o#o############.....................",
    "..........................ooooooo#########......................",
    "...........................#o##oo###########....................",
    "............................#oooooo###########..................",
    ".............................#o#ooo###o#o#######................",
    ".............................ooooooo###ooooo#####...............",
    "..............................o#o#ooo##oooooooo####.............",
    "...............................o#o#oo###oooooooo####............",
    "................................o#o#o###o#ooooooo####...........",
    "................................ooooooo##ooo#ooooo####..........",
    ".................................#o##oo##oooo#ooooo####.........",
    "..................................oo#ooo##oooooo#ooo####........",
    "..................................o#o#o###ooooooo#ooo####.......",
    "...................................ooooo###ooooooooooo####......",
    "...................................#o##oo###o#o#oooo##o###......",
    "...................................o#o#o###o#ooo#ooooooo###.....",
    "....................................o###o###o#o#o#ooooooo###....",
    "....................................oooooo##oo#ooo#ooooooo##....",
    ".....................................#o#o###o###o#o#o#ooo####...",
    ".....................................ooo#o###o#o#o#o#oooooo###..",
    ".....................................#o#ooo#############ooo###..",
    ".....................................ooo#oo##o#o#o#ooo#o#ooo###.",
    "......................................o##oo###oooooo###########.",
    "......................................oo#oo##o#o#o#o#o#o#o#o###.",
    "......................................o#ooo#####################",
    "......................................oooooo###o###############.",
    "......................................o#o#o##########....#####..",
    "......................................oo#ooo##o###..............",
    "......................................o#o#o########.............",
    "......................................oooooo####o###............",
    ".......................................#o#o#####oo###..........."
  ] };

  const teeth5 = { x: 61, y: -3, rows: [
    "#...............................................................",
    "##..............................................................",
    "#...............................................................",
    "#...............................................................",
    "#...............................................................",
    "#...............................................................",
    ".............###############....................................",
    "..........#####################.................................",
    ".......##########ooo#ooo########................................",
    ".....#######o#ooooooooooooooo####...............................",
    "...#####oooooooo#o#ooooooo#o####................................",
    "..####ooooooo#o##oooooo#o######.................................",
    "#####ooooooo#ooooooo#ooo#o####..................................",
    "####ooooo#ooooooo#o#o########...................................",
    "###ooooo#ooooo#ooo#o#o#o#o###...................................",
    "##ooooo#ooooo#o#o#o###o#####....................................",
    "#ooo#ooooooo#ooo#o#o#ooo###.....................................",
    "######ooooooo#o#o####o#####.....................................",
    "###########ooo#o#o#ooo#o##......................................",
    "o#o#o#########o####oo#####.######...............................",
    "oooooooo#o#######o#o#o################..........................",
    "o###ooooooo#o############################.......................",
    "oooooo#o#ooooooo########oo#ooooooo#o#######.....................",
    "o#o#o#o#o#####ooo#o####oooooooooooooooo######...................",
    "#ooo#ooo#ooo#o#ooooo#####ooooooooooooooo#o#####.................",
    "........o#o#o#o#o#ooo#####o#o#o#o#o#o#ooooo######...............",
    "............oooooo#ooooo###ooooooooooo#o#o#ooo####..............",
    "..............o#o#o###ooo####oooooooooooooo#ooo####.............",
    ".................ooo#o#oooo###oooooo#ooooooooooo####............",
    "...................#o#o#ooo####oo#o#o#o#o#ooooooo####...........",
    "....................ooooooooo###oo#ooo#ooo#ooo#ooo####..........",
    "......................o#o##oo#####o#o#o#############o##.........",
    ".......................o#ooo#oo###oo#o#o#o#o#o#o#o######........",
    "........................o#o#o#o###########ooo##########.........",
    "..........................ooooooo####o#o#ooo#o########..........",
    "...........................#o##oo#####ooo#########..............",
    "............................#oooooo##o#o#o#####.................",
    ".............................#o#ooo##########...................",
    ".............................ooooooo#########...................",
    "..............................o#o#ooo#########..................",
    "...............................o#o#oo####o######................",
    "................................o#o#o###ooo######...............",
    "................................ooooooo##ooooo####..............",
    ".................................#o##oo##oooooo#####............",
    "..................................oo#ooo##oooooooo###...........",
    "..................................o#o#o###ooooooooo###..........",
    "...................................ooooo###ooo#ooooo###.........",
    "...................................#o##oo##oooo##oooo###........",
    "...................................o#o#o###ooooo#ooooo###.......",
    "....................................o###o###ooooooo#ooo###......",
    "....................................oooooo##oooooooo#oo###......",
    ".....................................#o#o###o#o#oooo##o####.....",
    ".....................................ooo#o###ooo#ooooo#o####....",
    ".....................................#o#ooo###o#o#ooooo#o###....",
    ".....................................ooo#oo##o#ooo#ooooooo###...",
    "......................................o##oo###o#o#o#o#ooooo##...",
    "......................................oo#oo##o#o#o#o#oooooo###..",
    "......................................o#ooo###########o#ooo###..",
    "......................................oooooo###o#o#o#o#ooooo###.",
    "......................................o#o#o####oooooooo###oo###.",
    "......................................oo#ooo###o#o#o#o#o#o#o###.",
    "......................................o#o#o#################o###",
    "......................................oooooo###o#o#########o#o##",
    ".......................................#o#o#####################"
  ] };

  const collar = { x: 35, y: 35, rows: [
    ".....................#########.....................",
    ".................#################.................",
    "...............#####################...............",
    ".............########oo#ooo#oo########.............",
    "............######ooooooooooooooo######............",
    "..........######o#ooooooooooooo#o#o######..........",
    ".........#####ooooooooooooooooooooooo#####.........",
    "........####ooooooooooo#ooo#ooo#ooo#ooo####........",
    ".......####ooooooooooooooooooooooooooooo####.......",
    "......####o#ooooo#o#o#########o#o#o#o#o#o####......",
    ".....####oooooooooo#############oooooooo#o####.....",
    ".....###ooooooo#o#######o#o#######o#ooo#o#o###.....",
    "....###ooooooooo#####o#######o#####ooo#o#o#o###....",
    "...#####ooo#o#####o#############o#######o#######...",
    "...###ooooooo####o###############o#####o#o#o####...",
    "..###oooooo#o#########################o#o#o#o####..",
    "..###ooooooo###########.....###########o#o#o#o###..",
    ".#####ooo#o###o#####...........#####o###o###o#####.",
    ".###ooooooo##o#####.............#####o###o#o#o####.",
    ".###oooooo########...............#########o#o#o###.",
    ".###oooooo#######.................#######o#o#o####.",
    "####ooo#o###o####.................####o#####o######",
    "###oooooo########.................#########o#o#o###",
    "####ooo#o#######...................#######o#o#o####",
    "###oooooo##o####...................####o###o#o#o###",
    "####ooo#o#######...................#########o######",
    "###oooooo##o####...................####o###o#o#o###",
    "####ooo#o#######...................#######o#o######",
    "###oooooo########.................#########o#o#o###",
    "####ooo#o###o####.................####o#####o######",
    ".###oooooo#######.................#######o#o######.",
    ".###oooooo########...............#########o#o#o###.",
    ".###ooooooo##o#####.............#####o###o#o######.",
    ".#####ooo#o###o#####...........#####o###o#########.",
    "..###ooooooo###########.....###########o#o#o#o###..",
    "..###oooooo#o#########################o#o#o######..",
    "...###ooooooo####o###############o#####o#o######...",
    "...#####o#o#o#####o#############o#######o#######...",
    "....###ooooo#o#o#####o#######o#####o#o#o###o###....",
    ".....###ooo#o#o#o#######o#o#######o#o#o###o###.....",
    ".....####o#o#o#o#o###############o#o#o###o####.....",
    "......######o###o###o###########o###o###o####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o###o####.......",
    "........####o#o#o#o#o#o#o#o#o#o#o#o###o####........",
    ".........######o#o#o#o#o#o#o#o#o##########.........",
    "..........######o#######o###o############..........",
    "............#######o###########o#######............",
    ".............#########o#o#o#o#########.............",
    "...............#####################...............",
    ".................#################.................",
    ".....................#########....................."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,turn=t*PI/36;
    const quadrant=[teeth0,teeth1,teeth2,teeth3,teeth4,teeth5][t%6];
    paint(quadrant,0,0,(x,y,c)=>{
      dot(x,y,c);
      dot(120-y,x,c);
      dot(120-x,120-y,c);
      dot(y,120-x,c);
    });
    for(let y=-40;y<=40;y++) for(let x=-40;x<=40;x++){
      const d=x*x+y*y;
      if(d<480||d>1600) continue;
      const f=cos(2*(Math.atan2(y,x)+turn-.98));
      const tone=f>.96?0:f>.88?1:f>.67?3:f<-.85?10:f<-.49?8:5;
      dot(60+x,60+y,shade(x,y,d<560||d>1540?tone+2:tone));
    }
    paint(collar);
    return canvas;
  };
})();
return sawblade_mono;
},
function(){
const switchlever_mono = (() => {
  // 切り替えレバー　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const support = { x: -1, y: 70, rows: [
    ".................#########################################################################################.................",
    "................###########################################################################################................",
    "...............#############################################################################################...............",
    "..............###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..............",
    ".............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.............",
    "............####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####............",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####...........",
    "...........###o#ooooo#o#o#o#o#o#############################################################o#o#o#o#o#o#o#o#o###...........",
    "..........####oooooooooooooooo###############################################################oooooooooooooooo####..........",
    ".........#####ooooo#o#o#o#o#o#################################################################o#o#o#o#o#o#o#o#####.........",
    ".........###oooooo#ooo#ooo#oo##################################################################ooo#ooo#ooo#ooo####.........",
    "........####ooooo#o#o#o#o#o#####################################################################o#o#o#o#o#o#o#o####........",
    "........###oooooooooooooooo#####################################################################oooooooooooooooo####.......",
    ".......###o#ooo#o#o#o#o#o#########################################################################o#o#o#o#o#o#o#o###.......",
    "......#####ooooooo#ooo#ooo#######################################################################o#ooo#ooo#ooo#oo####......",
    ".....#####ooooo#o#o#o#o#o#########################################################################o#o#o#o#o#o#o#o#####.....",
    ".....###ooooooo##o##ooooo#########################################################################ooooo##o##ooooooo###.....",
    "....####ooooo###o#o###o#############################################################################o###o#o###o#o#o####....",
    "....###oooooo#ooooooo###############################################################################o#ooooooo##ooo#o###....",
    "...###ooooo#o###o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o#o#o#o###...",
    "..####ooooooooo##o##oo###############################################################################oo##o##ooooooooo####..",
    ".#####ooo#o#o#o#o#o#o#o#############################################################################o#o#o#o#o#o#o#o#o#####.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "###########################################################################################################################",
    "###########################################################################################################################",
    "###########################################################################################################################",
    "#####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####",
    "######o###o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########o###o###o####",
    "#####o#o#o#o#####o#####o#o#o#o#o#o#o###################################################o#o#o#o#o#o#o#####o#####o#o#o#o#####",
    "##############o#o#o#o#################################################################################o#o#o#o##############",
    "#####o#o#o###ooooooooo###o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o###ooooooooo###o#o#o#####",
    "#############oo#ooo#oo###############################################################################oo#ooo#oo#############",
    "#####o#o#o###ooooo#ooo###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o###ooooo#ooo###o#o#o#####",
    "############o#o#o#o#o#o#############################################################################o#o#o#o#o#o############",
    "#####o#o#o###ooo#ooooo###o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o###ooo#ooooo###o#o#o#####",
    "#############oo#ooo#oo###############################################################################oo#ooo#oo#############",
    "#####o#o#o###ooooooooo###o#o#o#o#o#######o###o###o###o###o###o###o###o###o###o###o#######o#o#o#o#o###ooooooooo###o#o#o#####",
    "##############o#o#o#o#################################################################################o#o#o#o##############",
    "#####o#o#o#o#####o#####o#o#o#o#o#o#o###################################################o#o#o#o#o#o#o#####o#####o#o#o#o#####",
    "###########################################################################################################################",
    "#####o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o#####",
    ".#########################################################################################################################.",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.",
    ".#########################################################################################################################.",
    "..#######################################################################################################################..",
    "...#####################################################################################################################...",
    "....###################################################################################################################....",
    ".......#############################################################################################################......."
  ] };

  const lever = { x: 40, y: -5, rows: [
    "................#########................",
    "............#################............",
    ".........#######################.........",
    ".......###########################.......",
    "......#############################......",
    "....###########o#o#o###o#############....",
    "...########oo#o#o#o#o#o#o#o#o#########...",
    "..#######o#o#o#o#o#o#o###o#############..",
    "..######ooooooooooooooooo#o#o#o#o######..",
    ".######o#o#o#ooooooooooooo#o############.",
    ".#####o#ooooooooooooooooo#o#o#o###o#####.",
    "#####o#o#ooooooo#o#o#o###o###############",
    "######o#ooooooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#ooooo#o#o#o#o###o###o#############",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o###o######",
    "#####o#o#o#o#o#o#o#o#o###o#####o#########",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooo#o#o#o###o###o###o#########",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o###o######",
    "#####o#o#ooooo#o#o#o#o###o#####o#########",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooo#o#o#o###o###o###o#########",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o###o######",
    "#####o#o#ooooo#o#o#o#o###o#####o#########",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooo#o#o#o###o###o###o#########",
    "####o#o#ooooooo#o#o#o#o#o#o#o#o###o######",
    "#####o#o#ooooo#o#o#o#o###o#####o#########",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooo#o#o#o###o###o###o#########",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o###o######",
    "#####o#o#o#o#o#o#o#o#o###o#####o#########",
    "####o#o#ooooooo#ooo#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o###o###o###o#########",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o###o######",
    "#####o###o#o#o#o#o#o#o###o###############",
    "####o#o###ooooo#ooo#o#o#o#o#o#o###o######",
    "#####o#o#####o#o#o#o###o###o#############",
    "######o#oooo####o#o#o#o#o#####o###o######",
    ".#######################################.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####################################..",
    "..########o###o###o###o###o###o########..",
    "...###################################...",
    "....############o#o#o#o#o############....",
    "......#############################......",
    ".......###########################.......",
    ".......###########################.......",
    "........#########################........",
    ".........#######################.........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "..........###oooooooooooo#o####..........",
    "..........###o#o#o#o#o#o#o#####..........",
    "...........###ooooooooooo#o###...........",
    "...........###################...........",
    "............#################............",
    "..............#############.............."
  ] };

  const pivot = { x: 38, y: 73, rows: [
    "..................#########..................",
    "..............#################..............",
    "............#####################............",
    "..........#########################..........",
    "........##########oooooooooo#########........",
    ".......#######oooooo#####ooooo########.......",
    "......######ooooo###########ooooo######......",
    ".....######ooooo#############o#o#o######.....",
    "....#####ooooo#################ooooo#####....",
    "...######oooo########ooo#########o#o######...",
    "..#####oooooo#####ooooooo#o#####o#ooo######..",
    "..#####ooo#o#####o#o#o#o#o#######o#o#o#####..",
    ".#####ooooo#####ooooooooo#o#o#####o#o#o#####.",
    ".####ooooo#####o#ooooooo#o#o#######o#o#o####.",
    ".####oooo#o####oooooooooo#ooo#####ooo#oo####.",
    "#####ooo#o#####o#ooooo#o#o#o#######o#o#o#####",
    "####ooooo#####ooooooooooo#o#o#o#####o#o#o####",
    "#####ooo#o####oo#ooo#ooo#o#########o#o#o#####",
    "####o#ooo#####ooooooooooo#o#o#o####oo#ooo####",
    "#####o#o#o#####o#o#o#o#o#o#########o#o#o#####",
    ".#####o#o#o#####o#o#o#o#o#o#oo####o#o#o#####.",
    ".##############o#o#o#o#o#####o##############.",
    ".#####o#o#o#####o#ooo#o#o#o#o#####o#o#o#####.",
    "..#########################o###############..",
    "..######o#o#o#####o#o#o#ooo#####o#o#o######..",
    "...####################o##################...",
    "....######o#o###################o#o######....",
    ".....###################################.....",
    "......######o#o#o###########o#o#o######......",
    ".......###############################.......",
    "........############o#o#o############........",
    "..........#########################..........",
    "............#####################............",
    "..............#################..............",
    "..................#########.................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 20, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,latch=pulse(t,9,16,35,42);
    const kick=pulse(t,16,17,18,21)-pulse(t,42,43,44,47);
    paint(support);
    rotate(lever,60,90,.52-1.04*latch-.06*kick);
    paint(pivot);
    const left=latch>.5?40:68;
    stroke(left,109,left+12,109,2,latch>.5?'#':'o');
    if(latch>.5) stroke(left,108,left+12,108,1,'o');
    return canvas;
  };
})();
return switchlever_mono;
},
function(){
const jawtrap_mono = (() => {
  // トラバサミ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rail = { x: 7, y: 33, rows: [
    ".....................................................#.....................................................",
    "..................................................#######..................................................",
    ".................................................#########.................................................",
    "................................................###########................................................",
    "...............................................####o#o#o####...............................................",
    "...............................................###o#o#o#o###...............................................",
    "...............................................####o#o#o####...............................................",
    "..............................................####o#o#o######..............................................",
    "..............................................###ooo#o#o#o###..............................................",
    ".........................................#########o#o#o###########.........................................",
    "...................................##############ooo#o#o#o##############...................................",
    "................................##################o#o#o####################................................",
    "............................#####################ooo#o#o#o#####################............................",
    "..........................################o###o###o#o#o#######o##################..........................",
    ".......................##############o#o#o#o#o###ooo#o#o#o###o#o#o#o#o##############.......................",
    ".....................#############################o#o#o###############################.....................",
    "...................##########o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o##########...................",
    ".................#########o###o###o###o###o###o###o#o#o#######o###o###o###o###o###########.................",
    "................#########o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#########................",
    "..............####################################o#o#o######################################..............",
    ".............########o#o#o#o#o#o#o#o#####.....###ooo#o#o#o###.....#####o#o#o#o#o#o#o#o########.............",
    "............######o###o###o###o#####..........####o#o#o######..........#######o###o###o########............",
    "...........######o#o#o#o#o#o####..............###ooo#o#o#o###..............####o#o#o#o#o#o######...........",
    ".........####################.................####o#o#o######.................####################.........",
    "........#######o#o#o#o#o##....................###ooo#o#o#o###....................##o#o#o#o#o#######........",
    ".......#######o###o#####......................####o#o#o######......................###o###o#########.......",
    ".......######o#o#o#o##........................###ooo#o#o#o###........................##o#o#o#o######.......",
    "......##############..........................####o#o#o######..........................##############......",
    ".....######o#o#o###...........................###ooo#o#o#o###...........................###o#o#o######.....",
    "....######o###o##.............................####o#o#o######.............................####o########....",
    "....#####o#o#o##..............................###ooo#o#o#o###..............................##o#o#o#####....",
    "...###############################################o#o#o#################################################...",
    "...##############################################ooo#o#o#o##############################################...",
    "..################################################o#o#o##################################################..",
    "..###oooooooooooooooooooooooooooooooooooooooooo##ooo#o#o#o##oooooooooooooooooooooooooooooooooooooooooo###..",
    ".#######o###o###o###o###o###o###o###o###o###o#####o#o#o#####o###o###o###o###o###o###o###o###o###o###o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######o###o###o###o###o###o###o###o###o###o#####o#o#o#####o###o###o###o###o###o###o###o###o###o###o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#################################################o#o#o###################################################.",
    ".################################################ooo#o#o#o################################################.",
    ".#####o###o#######################################o#o#o###########################################o#######.",
    ".####o#o#o#o#.................................###ooo#o#o#o###.................................#o#o#o#o####.",
    ".#############................................####o#o#o######................................#############.",
    "..#####o#o#o##................................###ooo#o#o#o###................................##o#o#o#####..",
    "..####o###o####...............................####o#o#o######...............................##o###o######..",
    "...####o#o#o#o##..............................###ooo#o#o#o###..............................##o#o#o#o####...",
    "...##############.............................####o#o#o######.............................##############...",
    "....#####ooo#o#o###...........................###ooo#o#o#o###...........................###o#o#ooo#####....",
    "....######o###o###o#..........................####o#o#o######..........................###o###o########....",
    ".....######ooo#o#o#o##........................###ooo#o#o#o###........................##o#o#o#ooo######.....",
    "......##################......................####o#o#o######......................##################......",
    ".......######ooo#o#o#o#o##....................###ooo#o#o#o###....................##o#o#o#o#ooo######.......",
    ".......#######o###o###o######.................####o#o#o######.................####o###o###o#########.......",
    "........#######ooo#o#o#o#o#o####..............###ooo#o#o#o###..............####o#o#o#o#o#ooo#######........",
    ".........#########o#################..........####o#o#o######..........#################o#########.........",
    "...........######o#ooo#o#o#o#o#o#o#o#####.....###ooo#o#o#o###.....#####o#o#o#o#o#o#o#ooo#o######...........",
    "............######o###o###o###o###o###o###########o#o#o###########o###o###o###o###o#o#o########............",
    ".............########ooooo#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o########.............",
    "..............############o#######################o#o#o#########################o############..............",
    "................#########o#ooooo#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#ooooo#o#########................",
    ".................#########o###o#o#o###o###o###o###o#o#o#######o###o###o###o#o#o###########.................",
    "...................##########o#o#ooooo#o#o#o#o###ooo#o#o#o###o#o#o#o#ooooo#o#o##########...................",
    ".....................#################o#o#o#o#####o#o#o#o#####o#o#o#o#################.....................",
    ".......................##############o#o#o#ooooo###o#o#o###ooooo#o#o#o##############.......................",
    "..........................################o###o#####o#o#######o##################..........................",
    "............................#########################o#########################............................",
    "................................###########################################................................",
    "...................................#####################################...................................",
    ".........................................#########################.........................................",
    ".....................................................#....................................................."
  ] };

  const trigger = { x: 35, y: 51, rows: [
    ".........................#.........................",
    "................###################................",
    ".............#########################.............",
    "..........###############################..........",
    "........#########ooooooooooooooo#o#########........",
    ".......#######oooooooooooooooooooo##o#######.......",
    ".....#####oooooooooooooooooooooooooo#o#o######.....",
    "....######ooooooooooo#o#o#o#o#ooooo#o#o#o######....",
    "...####ooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####...",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o#o###o###o###o####..",
    "..###ooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###..",
    ".###o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####.",
    ".###ooooo#o#ooo#o#o#o#o#o#o#o#o#o###o###o###o#####.",
    "###ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###",
    ".###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########.",
    "..###ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".######ooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######.",
    ".#########o#o###o#o#o#o#o#o#o#o#o###o###o#########.",
    "#####o####oooo#o#o#ooo#ooo#ooo#o#o#o#o#o#####o#####",
    ".#############o#o#o#############o#o#o#############.",
    ".####o#o#o#######ooo#ooo#ooo#ooo#o#######o#o#o####.",
    ".#################################################.",
    "..#####o#o#o#o#o###################o#o#o#o#o#####..",
    "..###############################################..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....###########################################....",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    ".......#####################################.......",
    "........#################o#################........",
    "..........###############################..........",
    ".............#########################.............",
    "................###################................",
    ".........................#........................."
  ] };

  const left = { x: -7, y: 11, rows: [
    "............................................................#.................",
    "...........................................................###................",
    "..........................................................#####...............",
    ".........................................................#######..............",
    ".............................................#..........########..............",
    "............................................###.........########..............",
    "...........................................#####.......####o####..............",
    "..........................................#######......###ooo###..............",
    ".........................................####o###.....####oo#####.............",
    ".........................................###o####....#####o######.............",
    "........................................####oo###....###oooo#####.............",
    "........................................###oo#####..####ooo#o####.............",
    ".......................................###oo#o####..###ooooo#o###.............",
    "................................#.....####o#######.#####o#o######.............",
    "...............................###....###ooo#o####.###oooo#o#o###.............",
    "..............................#####..#####ooo#########ooo###o#######..........",
    ".............................#######.###oooo#o#######ooooo#o#o##########......",
    "............................############ooo###o#####ooo#o#o##############.....",
    "............................###o#######ooooo#o######oooooo#o#o############....",
    "...........................###ooo#####ooo#o#o######oo#ooo###o#####o########...",
    "..........................####oo######oooooo#o#####ooooooo#o#o###o#ooo######..",
    ".........................#####o######oo#o#o###o###o#o#o#o#o#ooooooo#o#o######.",
    ".........................###oooo####oooooo#o#o####ooooo####ooooooooo#ooo#####.",
    "........................####o#o#o###o#ooo###o#####oo########ooooooo#o#o#o####.",
    "....................#...###ooo#o#o##oooooo#o#############o#ooo#ooo#ooo#oo####.",
    "...................#######o#o#o#####o#o###############o#o#o#########o#o#o#####",
    "..................########oooo#o#o##o#########oo##o##o###o###o###o###ooo#####.",
    ".................#########ooo###o#########o#o#########################o#o####.",
    "................########oooooo#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####.",
    "................########o#o#o#o#######o#############################o#o######.",
    "...............####o###ooooooo#o#o###o###o###o###o###o###o#o#ooo#ooo#oo#####..",
    "..............####ooo##oo#ooo#######################o#o#o#o#o#o#o#o########...",
    ".............#####oo###oooo########o#o#o#o#o#o#ooo#ooo#oo#################....",
    "............######o#########################o#o#o########################.....",
    "...........#####oooo#########o###o###o###ooo############################......",
    "..........######ooo#o#####o###########o#o###########################..........",
    ".........######ooo#o####oo#o#o#o#o#ooo###################.....................",
    "........#######oo#o#####o#########o##############.............................",
    ".......#######oooo#o#####o###o#o#############.................................",
    "......########ooo###o#########o##########.....................................",
    "......#######ooooo#o#####o#o###########.......................................",
    ".....#######ooo###o#################..........................................",
    "....########ooo####o#####o########............................................",
    "....####o##oo###################..............................................",
    "...########oo##########o######................................................",
    "...#######o##################.................................................",
    "..#############o#####o######..................................................",
    "..####o#######o#o#########....................................................",
    "..#####o#####ooo###o#####.....................................................",
    ".#####o#o#####o#########......................................................",
    ".####o#o#o##oooo########..#...................................................",
    ".#####o#o###oo##o######..###..................................................",
    ".####o#o###ooo#o######..#####.................................................",
    "####o#o###ooo#o#######.#######................................................",
    "#####o####oooo#o##############................................................",
    "####o#####ooo###o####.########............#...................................",
    "#####o###ooooo#o#########o####...........###..................................",
    "####o###o#o#o#o#########o#o###..........#####.................................",
    "#######ooooooo##########oo#####........#######................................",
    "#######oo#o############oo######.......########................................",
    "######oo###############ooo#####.......###o####................................",
    "##############o#######ooo#o####......#####o###................................",
    ".##########o#o#ooo####oooo#####......###oo#####...........#...................",
    ".#######o###o###o#####ooo######.....####o######..........###..................",
    ".########o#o#o#ooo##oooo#o#o###.....###ooo#####.........#####.................",
    ".#########o###o#o###ooo###o####....#####o#o####........#######................",
    "..#######o#o#o#o###ooooo#o#o###....###oooo#o###.......########................",
    "..##########o######oo#ooo#######..####ooo######.......########................",
    "..#########o#o#o##oooooo#o#o####..###ooooo#o####.....####o#####...............",
    "...#######o###o###o#o#o###o#####.####oo###o#####....####o#o####...............",
    "...########o#o###ooooooo#o#o########oooo#o#o####....###ooo#####...............",
    "....########o####oooo#o#o##########oo#ooo#######...####oo######...............",
    "....#########o##oooooooo###########ooooo#o#o####...###oooo#o###...............",
    ".....###########o#o#o#############ooo#o###o#####..####ooo#o####...............",
    "......#########ooo##oo#####oooo###oooooo#o#o####.####ooooo#o####..............",
    "......#############oooooo###o#o###ooo#o#o###o#######ooooo#######..............",
    ".......#############oooooo#o#o###ooooooo#o#o########oooo#o#o####..............",
    "........##########o##oooooo#####ooo#o#o###o#########o#o###o#########..........",
    ".........############o#ooooooo##oooooooo#o#o######oooooo#o#o############......",
    "..........##############ooooooooo#ooo#o#o#########ooo#ooo###o############.....",
    "...........######o#####o#o#oooooooooo############ooooooo#o#o##############....",
    "............######o#######o##oooooooo############oo#o#o###o#####o#o########...",
    ".............######o###########ooooooooo#o#o####oooooooo#o#o#####o#o#o######..",
    "..............####################ooooooooooo##oo#ooo#o#o#######o###o########.",
    "................#######o#########o#oooooooooooooooooo##########o#o#o#o#o#####.",
    ".................#################o###o#ooooooooooooooo#######o###o###o######.",
    "..................#########o#########o#o#o#ooooooooooooooooooooooo#o#o#o#####.",
    "....................####################o#######oooooooooooooooooo##o###o#####",
    "......................###########################o#o#o#ooooooooooo#o#o#o#####.",
    "........................##########################o###o###o###o###o###o######.",
    "..........................###############################o#o#o#o#o#o#o#o#####.",
    "............................########################################o########.",
    "...............................######################################o######..",
    "..................................#########################################...",
    "......................................####################################....",
    "..........................................###############################.....",
    "................................................########################......",
    ".......................................................#############.........."
  ] };

  const right = { x: 50, y: 11, rows: [
    ".................#............................................................",
    "................###...........................................................",
    "...............#####..........................................................",
    "..............#######.........................................................",
    "..............########..........#.............................................",
    "..............###o####.........###............................................",
    "..............####o####.......#####...........................................",
    "..............####oo###......#######..........................................",
    ".............#####oo####.....###o####.........................................",
    ".............####o#o#####....####o###.........................................",
    ".............#####ooo####....###oo####........................................",
    ".............######ooo####..#####oo###........................................",
    ".............###o#ooooo###..####o#o####.......................................",
    ".............####o###o#####.#####o#o####.....#................................",
    ".............###o#o#oooo###.####o#ooo###....###...............................",
    "..........#########o#ooo#######o##oo#####..#####..............................",
    "......##########o#o#ooooo#######o#oooo###.#######.............................",
    ".....############o###o#oo########o#ooo#######o####............................",
    "....############o#o#oooooo######o#ooooo#######o###............................",
    "...########o#######o#ooo#oo####o###o#ooo######o####...........................",
    "..#####oo#ooo###o#o#ooooooo#####o#oooooo######oo####..........................",
    ".######o#o#ooooooo###o#o#o#o#####o###o#oo####o#o#####.........................",
    ".####oo#ooooooooooo###oooooo####o#o#oooooo####ooo####.........................",
    ".####o#o#o#ooooooo########oo###o###o#ooo#o#####o#o####........................",
    ".#####ooo#ooo#ooo#ooo#############o#oooooo##o#ooooo###...#....................",
    "#####o#o#o#########o#o#o#############o#o#o###o###o#########...................",
    ".####oo#o###o###o###o###o#####o##########o##o#o#oooo########..................",
    ".####o#o#########################o#o###########o#ooo#########.................",
    ".#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o#o#ooooo#########................",
    ".######o#o#############################o#####o###o#o#o###o####................",
    "..######ooo#ooo#ooo#o###o###o###o###o###o###o#o#ooooooo###o####...............",
    "...########o#o#o#o#o#o#o#o#####################o#ooo#oo###oo####..............",
    "....##################ooo#ooo#o#o#o#o#o#o#o#######ooooo###oo#####.............",
    ".....########################o#o#o#######################o#o######............",
    "......############################o#oo##o###o###o#########oooo#####...........",
    "..........###########################o#o###########o#######ooo######..........",
    ".....................###################o#o#o#o#o#o#o#####o#ooo######.........",
    ".............................##############o#########o###o###oo#######........",
    ".................................#############o#o###o#####o#oooo#######.......",
    ".....................................##########o###########o#ooo########......",
    ".......................................###########o#o#####o#ooooo#######......",
    "..........................................###############o#####ooo#######.....",
    "............................................########o###o#o####ooo########....",
    "..............................................###################oo##o####....",
    "................................................######o##########oo########...",
    ".................................................############o###o#o#######...",
    "..................................................######o#####o#############..",
    "....................................................##########oo#######o####..",
    ".....................................................#####o###ooo#####o#####..",
    "......................................................#######o#o#####o#o#####.",
    "...................................................#..########oooo##o#o#o####.",
    "..................................................###..########ooo###o#o#####.",
    ".................................................#####..######o#ooo###o#o####.",
    "................................................#######.#####o###ooo###o#o####",
    "................................................##############o#oooo####o#####",
    "...................................#............###o####.######o#ooo#####o####",
    "..................................###...........####o#########o#ooooo###o#####",
    ".................................#####..........#####o#######o###o#o#o###o####",
    "................................#######........#####oo##########ooooooo#######",
    "................................###o####.......####o#oo###########oo#oo#######",
    "................................####o###.......#####ooo##############ooo######",
    "................................#########......######ooo#####o################",
    "...................#...........#####oo###......###o#oooo####ooo#o#o##########.",
    "..................###..........####o#o####.....####o#ooo#####o#o###o#########.",
    ".................#####.........#####ooo###.....###o#o#ooo###ooo#o#o#o########.",
    "................#######........######o#####....######o#ooo###o###o###o#######.",
    "................########.......###o#oooo###....###o#o#ooooo###o#o#o#o#######..",
    "................###o####.......####o#ooo####..#####o##oo#oo####o###o########..",
    "...............#####o####.....####o#ooooo###..####o#o#oooooo##o#o#o#########..",
    "...............######o####....#######o#oo####.#######o#o#o#o#####o#########...",
    "...............#####ooo###....####o#o#oooo########o#o#ooooooo###o#o########...",
    "...............####o#oo####...#####o##oo#oo########o###o#oooo#############....",
    "...............###o#oooo###...####o#o#ooooo#########o#oooooooo##o#########....",
    "...............######ooo####..###o###o#o#ooo#############o#o#o###########.....",
    "..............####o#ooooo####.####o#o#oooooo###oooo#####oo##ooo#########......",
    "..............#####o##oooo#########o###o#ooo###o#o#o##ooooo#############......",
    "..............####o#o#oooo########o#o#ooooooo###o#o#oooooo#############.......",
    "..........#######o###o#o#o#######o###o#o#o#ooo###o#ooooooo############........",
    "......############o#o#oooooo####o#o#o#oooooooo##ooooooo#o############.........",
    ".....##############o##oo#ooo###########o#ooo#oooooooo##o############..........",
    "....##############o#o#ooooooo###########ooooooooooo#o#o#####o######...........",
    "...##########o###o###o#o#o#oo####o#######oooooooo#################............",
    "..######o#o#o###o#o#o#oooooooo####o#o#ooooooooo###########o######.............",
    ".######o###o###########o#ooo#oo###oooooooooo####################..............",
    ".#####o#o#o#o#o#########ooooooooooooooooooo#o#########o#######................",
    ".####o###o###o###o#####ooooooooooooooo###o###################.................",
    ".#####o#o#o#ooooooooooooooooooooooo#o#o#o#########o#########..................",
    "#######o###ooooooooooooooooooo#####o######################....................",
    ".#####o#o#o#ooooooooooo#o#o#o###########################......................",
    ".####o###o###o###o###o###o############################........................",
    ".#####o#o#o#o#o#o#o#o###############################..........................",
    ".######o###########################o##############............................",
    "..######o######################################...............................",
    "...#########################################..................................",
    "....####################################......................................",
    ".....###############################..........................................",
    "......########################................................................",
    "..........#############......................................................."
  ] };

  const pin = { x: 46, y: 83, rows: [
    "..............#..............",
    "..........#########..........",
    "........#############........",
    "......#################......",
    ".....###################.....",
    "....#####################....",
    "...########ooooooo########...",
    "...######ooo#ooo#oo#######...",
    "..######oooooooooo#########..",
    "..#######o#o#o#o###########..",
    ".###o##ooooooooo###ooo##o###.",
    ".######o#ooo#oo###oo#o######.",
    ".###o##ooooooo###ooooo##o###.",
    ".######o#o#o#####o#o#o######.",
    "####o##ooooo###ooooooo##o####",
    ".######o#oo###oooooo#o######.",
    ".###o##ooo###ooooooooo##o###.",
    ".############o#o#o#o########.",
    ".###o######oooooooooo###o###.",
    "..###o####oo#ooo#ooo###o###..",
    "..####o####ooooooo####o####..",
    "...####o#############o####...",
    "...#####o###########o#####...",
    "....#####o#o#o#o#o#o#####....",
    ".....#####o#o#o#o#o#####.....",
    "......#################......",
    "........#############........",
    "..........#########..........",
    "..............#.............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 32, 1, 1);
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
    const t=frame%52,shut=pulse(t,12,16,25,41);
    paint(rail);
    paint(trigger,0,R(7*pulse(t,7,12,25,36)));
    for(const [jaw,d] of [[left,1],[right,-1]]){
      stretch(jaw,60,97,1-.55*shut,1+.24*shut,d*R(7*shut));
    }
    paint(pin);
    return canvas;
  };
})();
return jawtrap_mono;
},
function(){
const lograft_mono = (() => {
  // いかだ　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bundle = { x: -3, y: 9, rows: [
    "..........................................##..................................................##...............................",
    ".......................................########............................................########............................",
    "......................................##########..........................................##########...........................",
    ".....................................#####o######........................................#####o######..........................",
    "............................#############ooo#o###############################################ooo#o##################...........",
    "..........................##############o#o#o#o#############################################o#o#o#o##################..........",
    ".........................##############ooo#ooo#############################################ooo#ooo####################.........",
    "........................########o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o########......",
    ".......................######o#o#o#o###ooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#ooo###o#o#o#o############.....",
    ".......................###o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#####ooo######....",
    "......................###oooooooooooo##o###ooo#o##ooooooooooooooooooooooooooooooooooooooo##o###ooo#o##oooooo###oo#####oo####...",
    ".....................####oo#ooooooooo##oo###o#o###ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o##oo###o#o###ooooo###o###o#o###o####..",
    ".....................###oooooooooooo##ooooo##ooo##oooooooooooooooooooooooooooooooooooooo##ooooo##ooo##oooo###oo#oooooooooo####.",
    "....................####o#o#o#o#o#o###ooooo###o###o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o###ooooo###o###o#o###o##oo#ooo#ooo#o###.",
    "....................####oooooooooooo###ooo#ooo###ooooooooo########oooooooooooooooooooooo###ooo#ooo###ooooo##oo#ooo#o#ooooo####.",
    "....................####o#o#o#o#o#o####oo#o#o#o###o#ooo###o#o#o#o###o#o#o#o#o#o#o#o#o#o####oo#o#o#o#########o#o###o###o###o####",
    "....................###o#o#o#o#o#o###o###ooo#o###o#ooo###o#######o###o#o#o#o#o#o#o#o#o###o###ooo#o###o#o###oo#ooooooooo##ooo###",
    "....................####o#o##########oo###o#o###o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o##oo###o#o###o#o#o##oo#o#o#ooo#ooo#oo###",
    "....................###o#o###o#o#o##o##oo##oo####o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o##o##oo##oo####o#o###oo#oooooooooooooo###",
    "....................####o#o#o#o#o###########o###o#o#o#o#o###########o#o#o#o#o#o#o#o#o###########o###o#o#o###o#o###o#o#o#o#o####",
    "....................#####o#o#o#o#####oo####o###o#o#o#o###o#o#o#o#o###o###o###o###o#######oo####o###o#o#o#o##oo#o#o#ooooo##o###.",
    "....................################o#o#o###############################################o#o#o###############o##oo#ooo#oo##o###.",
    ".....................##############ooo#ooo#############################################ooo#ooo##################ooooooo#oo####.",
    "....................##############o#o#o#o#############################################o#o#o#o#####################o#o###o####..",
    "...................########o#o###ooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#oo##o#o#o#o#o#o#######o#o#o####...",
    "..................######o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o###########o######....",
    "..................###o#ooo#ooo#o####oo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo###o#ooo#o####ooooo#########.....",
    ".................###ooo#ooo#ooo###o###o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#o##oo#ooo###o#######o######......",
    "................####oooooooooooo##oo##oo#oo##ooooooooooooooooooooooooooooooooooooooo##oo##oo#oo##ooooo###o###oooo#oo####.......",
    "................###oo#ooo#ooo#o###ooo###o#o###ooo#ooo#ooooooooooooooooooooooooooooo###ooo###o#o###ooo###o##oo#ooo#ooo####......",
    "...............####oooooooooooo##ooooo###o##ooooooooooooooooooooooooooooooooooooooo##ooooo###o##ooooo##oo#oooooooooooo###......",
    "...............#####o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#ooo#########o#o#o#o#o#o#o###o#o#o#o###o#o#o###o#o#####o#o#o####......",
    "...............###oo#ooo#ooo#o####oo#ooo#o###ooo#ooo#ooooooo##oo#ooo###o#ooo#ooo#o####oo#ooo#o###o####oo#ooooooo#oo##oo###.....",
    "...............###o#o#o#o#o#o###o###o#o#o###o#o#o#o#o#ooo#o#o#######o#o#o#o#o#o#o###o###o#o#o###o#o###oo###oo#oo####o#o###.....",
    "...............####o#o##########oo##oo#oo##o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o##oo##oo#oo##o#o#o##oo#o#ooooo#oooooo###.....",
    "...............###o#o###o#o#o#####o###o#####o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#####o###o#####o#o###o#####o#o###o#o#o###.....",
    "...............####o#o#o#o#o###########o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o###########o###o#o#o##oo#o#ooooooooo#oo###.....",
    "...............#####o#o#o#o#####o#####o###o#o#o#######o#o#o#o#######################o#####o###o#o#o#o##oo#o####oo#o######......",
    "...............####o#o#o#o#####ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####o#o#o#o###oo#ooooooooo#oo###......",
    "................##############o#o#o#o#############################################o#o#o#o###################o#o#o###o####......",
    "...............##############ooo#ooo#############################################ooo#ooo###################o#oooo##o####.......",
    "..............########o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#######o#o#o####........",
    ".............######ooo#ooo###ooooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooo#ooo##oo#ooo#o###########oo#####.........",
    ".............###o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#####o#o##########..........",
    "............###oooooooooooo##o###ooo#o##ooooooooooooooooooooooooooooooooooooooo##o###ooo#o##oooooo###oo#####oo######...........",
    "...........####oo#ooooooooo##oo###o#o###ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o##oo###o#o###ooooo###o###o#oo##o####............",
    "...........###oooooooooooo##ooooo##ooo##oooooooooooooooooooooooooooooooooooooo##ooooo##ooo##oooo###oo#oooooooooo####...........",
    "..........####o#o#o#o#o#o###ooooo###o###o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooo##ooooo###o###o#o###o###o#o#o#o#o#o###...........",
    "..........####oo#ooo#ooo#o###ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o########oo#o###ooo#ooo###o#ooo##oo#ooo#o#ooooo####...........",
    "..........####o#o#o#o#o#o####oo#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o###o####oo#o#o#o#########o#o##oo###o###o####..........",
    "..........###o#o#o#o#o#o###o###ooo#o###o#o#o#o#o#o#o#o#o#o#ooo###o#######o#####o###ooo#o###o#o###oo#ooooooooo##ooo###..........",
    "..........####o#o##########oo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o##oo###o#o###o#o#o###o#o#o#o#o#o#o#o####..........",
    "..........###o#o###o#o#o##o##oo##oo####o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o##o##oo##oo####o#o###oo#oooooooooooooo###..........",
    "..........####o#o#o#o#o###########o###o#o#o#o#o###########o#o#o#o#o#o#o#o#o###########o###o#o#o###o#o##oo#ooo#o#o####..........",
    "..........#####o#o#o#o#####oo####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo####o###o#o#o#o##oo#o#o#ooooo##o###...........",
    "..........################o#o#o###############################################o#o#o###############o###o#o#o#o###o###...........",
    "...........##############ooo#ooo#############################################ooo#ooo##################ooooooo#oo####...........",
    "..........##############o#o#o#o#############################################o#o#o#o###################o#o#oo##o####............",
    ".........#######oo#oo##ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#oo##ooo#ooo#ooo#######o#o#o####.............",
    "........######o#o#o#o###ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o###o#o#o#o###########o######..............",
    "........###o#o#o#o#o#o####oo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo###o#o#o#o####ooooo#########...............",
    ".......###ooo#ooo#ooo###o###o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#o##oo#ooo###o######oo######................",
    "......####oooooooooooo##oo##oo#oo##ooooooooooooooooooooooooooooooooooooooo##oo##oo#oo##ooooo###o###oooo#oo####.................",
    "......###oo#ooo#ooo#o###ooo###o#o###ooo#ooo#ooooooooooooooooooooooooooooo###ooo###o#o###ooo###o###o#o#o#o#o####................",
    ".....####ooo#ooo#ooo###ooooo###o##oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo###ooooo###o##oo#oo##oo#oooooooooooo###................",
    ".....#####o#o#o#o#o#o###o#o#o#o###o#o#ooo#o#########o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o###o#o#####ooo#o####................",
    ".....###oooooooooooo####oo#ooo#o##ooooooo##ooooooo##oooooooooooooooooooo####oo#ooo#o##oo#o##oo#ooooooo#oo##oo###...............",
    ".....###o#o#o#o#o#o###o###o#o#o###o#ooo###o#######o###o#o#o#o#o#o#o#o#o###o###o#o#o###o#o###o#####o#o#####o#o###...............",
    ".....####o#o##########oo##oo#oo##o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o##oo##oo#oo##o#o#o##oo#o#ooooo#oooooo###...............",
    ".....###o#o###o#o#o#####o###o#####o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#####o###o#####o#o###o##o##ooo##oo#ooo###...............",
    ".....####o#o#o#o#o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o#o#o##oo#o#ooooooooo#oo###...............",
    ".....#####o#o#o#o#####o#####o###o#o#o#######o#o#o#o#######################o#####o###o#o#o#o###o#o#####o#o######................",
    ".....####o#o#o#o#####ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####o#o#o#o###oo#ooooooooo#oo###................",
    "......##############o#o#o#o#############################################o#o#o#o###################ooo#oo##o####................",
    ".....##############ooo#ooo#############################################ooo#ooo###################o#oooo##o####.................",
    "....########o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#########o#o####..................",
    "...######o#o#o#o###ooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#ooo###o#o#o#o###########oo#####...................",
    "...###o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#####ooo##########....................",
    "..###oooooooooooo##o###ooo#o##ooooooooooooooooooooooooooooooooooooooo##o###ooo#o##oooooo###oo#####oo######.....................",
    ".####oo#ooooooooo##oo###o#o###ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o##oo###o#o###ooooo###o###o#o###o####......................",
    ".###oooooooooooo##ooooo##ooo##oooooooooooooooooooooooooooooooooooooo##ooooo##ooo##oooo###oo#oooooooooo####.....................",
    "####o#o#o#o#o#o###ooooo###o###o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o###ooooo###o###o#o###o##oo#ooo#ooo#o###.....................",
    "####oooooooooooo###ooo#ooo###oooooooooooooooooo########ooooooooooooo###ooo#ooo###ooooo##oo#ooo#o#ooooo####.....................",
    "####o#o#o#o#o#o####oo#o#o#o###o#o#o#o#o#ooo#o###o#o#o###o#o#o#o#o#o####oo#o#o#o#########o#o###o###o###o####....................",
    "###o#o#o#o#o#o###o###ooo#o###o#o#o#o#o#ooo#o#o#######o#o#o#o#o#o#o###o###ooo#o###o#o###oo#ooooooooo##ooo###....................",
    "####o#o##########oo###o#o###o#o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o##oo###o#o###o#o#o##oo#o#o#ooo#ooo#oo###....................",
    "###o#o###o#o#o##ooooo##oo####o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o##ooooo##oo####o#o###oo#oooooooooooooo###....................",
    "####o#o#o#o#o###ooooo###o###o#o#o#o#o###########o#o#o#o#o#o#o#o#o###ooooo###o###o#o#o###o#o###o#o#o#o#o####....................",
    "#####o#o#o#o#####ooo#ooo###o#o#o#o###o#o#o#o#o###o###o###o###o#######ooo#ooo###o#o#o#o##oo#o#o#ooooo##o###.....................",
    "#################oo#o#o##############################################oo#o#o#############o##oo#ooo#oo##o###.....................",
    ".####o#o#o#o###o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#o###o#o#o#o###o##ooooooo#oo####.....................",
    ".#############ooo###o#o###########################################ooo###o#o###############o###o#o###o####......................",
    "..###o#o#o#o##ooooo##oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##oo##o#o#o#o#o#o###oo##o#o#o####.......................",
    "...###########ooooo###o###########################################ooooo###o###################ooo######........................",
    "...######o###o#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo###o#o#o#o#o#o#o############.........................",
    "....##########o#o#o#o#############################################o#o#o#o############################..........................",
    ".....#########oo#ooo##############################################oo#ooo##########################.............................",
    "......########o#o#o#o#############################################o#o#o#o########################..............................",
    "........#######ooo#o###############################################ooo#o########################...............................",
    "............###########.........................................###########....................................................",
    ".............#########...........................................#########.....................................................",
    "..............#######.............................................#######......................................................",
    ".................#...................................................#........................................................."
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
    const w=frame%64*PI/32;
    rotate(bundle,61,60,-.037*sin(w),0,-R(4*sin(w-.7)));
    return canvas;
  };
})();
return lograft_mono;
},
function(){
const catapult_mono = (() => {
  // 投石機　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const timber = { x: 0, y: 55, rows: [
    "............................................................#.............................................................",
    "......................................................#############.......................................................",
    ".....................................................###############......................................................",
    "....................................................#################.....................................................",
    "...................................................###ooooooooooooo###....................................................",
    "...................................................####o#o#o#o#o#o####....................................................",
    "...................................................###o#o#o#o#o#o#o###....................................................",
    ".................................................######o#o#o#o#o#o######..................................................",
    "................................................######o#o#o#o#o#o#o######.................................................",
    "...............................................########o#o#o#o#o#o########................................................",
    "..............................................########o#o#o#o#o#o#o########...............................................",
    ".............................................######o###ooo#o#o#o#o###o######..............................................",
    "............................................#####oo###o#o#o#o#o#o#o###o######.............................................",
    "...........................................######o#o###ooo#o#o#o#o###o#o######............................................",
    "..........................................#####oo#oo##o#o#o#o#o#o#o##oo#o######...........................................",
    ".........................................######o#ooo###ooo#o#o#o#o###oo##o######..........................................",
    "........................................######o#ooo###o#o#o#o#o#o#o###ooo#o######.........................................",
    ".......................................######o#ooo#o###ooo#o#o#o#o#####ooo#o######........................................",
    "......................................#####oo#ooo#oo##o#o#o#o#o#o#o###o#ooo#o######.......................................",
    ".....................................######o#ooo#o#o###ooo#o#o#o#o###o###ooo#o######......................................",
    "....................................#####oo#ooo#ooo###o#o#o#o#o#o#o###o#o#ooo#o######.....................................",
    "...................................######o#ooo#o#o#o###ooo#o#o#o#o#####o###ooo#o######....................................",
    "..................................#####oo#ooo#ooo#o###o#o#o#o#o#o#o###o#o#o#ooo#o######...................................",
    ".................................######o#ooo#o#o#o#####ooo#o#o#o#o#######o###ooo#o######..................................",
    "................................#####oo#ooo#ooo#oo####o#o#o#o#o#o#o#####o#o#o#ooo#o######.................................",
    "...............................######o#ooo#o#o#o###o###ooo#o#o#o#o#########o###ooo#o######................................",
    "..............................#####oo#ooo#ooo#o###oo##o#o#o#o#o#o#o###o###o#o#o#ooo#o######...............................",
    ".............................######o#ooo#o#o#o###o#o###ooo#o#o#o#o###o#######o###ooo#o######..............................",
    "............................#####oo#ooo#ooo#o###ooo###o#o#o#o#o#o#o###o#o###o#o#o#o#o#o######.............................",
    "...........................######o#o#o#o#o#o###o#o#####ooo#o#o#o#o#####o#######o###o#o#o######............................",
    "..........................#####oo#ooo#ooo#o###ooo#####o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o######...........................",
    ".........................######o#ooo#o#o#o###o#o#######ooo#o#o#o#o#######o#######o###ooo#o######..........................",
    "........................#####oo#ooo#ooo#o#o#ooo#######o#o#o#o#o#o#o#######o#o#o#o#o#o#ooo#o######.........................",
    ".......................######o#ooo#o#o#o###o#o#########ooo#o#o#o#o#########o#######o###ooo#o######........................",
    "......................#####oo#ooo#ooo#o###ooo#####.###o#o#o#o#o#o#o###.#####o#o###o#o#o#o#o#o######.......................",
    ".....######################o#o#o#o#o#o###o#o###########ooo#o#o#o#o###########o#######o###o#o#o#######################.....",
    "....##################################################################################################################....",
    "...####################################################################################################################...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    ".#####o#############################################################################################################o####.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#######o###o###o###o###o###o###o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#o#############################################################################################################o#####",
    ".########################################################################################################################.",
    "..####o#################################################################################################################..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....##################################################################################################################....",
    ".....################################################################################################################.....",
    "......##############################################################################################################......",
    ".......############################################################################################################......."
  ] };

  const thrower = { x: 35, y: -7, rows: [
    "....................###########....................",
    "..............#######################..............",
    "...........#############################...........",
    "........############o#o#o#o#o#o############........",
    ".......#######ooooooooooooooooooooooo#######.......",
    ".....#######ooo#ooo#############ooo#ooo#######.....",
    "....####ooooooo#####################ooooooo####....",
    "...#####o#o#############################o#o#####...",
    "..####oooo#####o###ooo#ooo#ooo#oo##o#####oooo####..",
    ".####oo#o#####o#o#################o#o#####o#oo####.",
    "####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo####",
    "####o#o###o#################################o#o####",
    "####oooo###o###o###o###o###o###o###o###o###oooo####",
    "#####oo#o#o###############################o#oo#####",
    ".#####oooo#####o#o#o#o#o#o#o#o#o#o#o#####oooo#####.",
    ".#######o#o#############################o#o#######.",
    ".#######ooooooo#####################ooooooo#######.",
    ".#####o#####ooo#ooo#############ooo#ooo###########.",
    ".####ooo######ooooooooooooooooooooooo######o#o####.",
    "..####o#ooo#########o#o#o#o#o#o##################..",
    "..#####ooooooo#######################o#o#o#o#####..",
    "...###o#ooooo#o#o#o###############o###o###o#####...",
    "...####o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####...",
    "....####o#ooooo#o#o#o#o#o#o#o#o################....",
    ".....####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####o#o#ooo#o#o#o#o#o#o#o###o###o#######.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......#####o###o###o###o###o###############.......",
    "........#####o#o###################o#o#####........",
    ".........#####o###########################.........",
    "..........#######ooooooooooooooooo#######..........",
    "...........#######o#o#o#o#o#o#o#o#######...........",
    ".............####o#ooo#ooo#ooo#ooo####.............",
    "..............####o#o#o#o#o#o#o#o####..............",
    "..............###o#o#o#o#o#o#o#o#o###..............",
    "...............#####################...............",
    "................###################................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oooo#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oooo#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oooo#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oooo#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oooo#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    ".................###oooo#ooo#o####.................",
    ".................###ooooo#o#o#####.................",
    ".................###oo#o#o#o#o####.................",
    ".................###ooooo#o#o#o###.................",
    "..............######oooo#ooo#o#######..............",
    ".............#########################.............",
    "............###########################............",
    "...........###ooooooooooooooooooooooo###...........",
    "...........####o#o#o#o#o#o#o#o#o#o#o####...........",
    "...........#####o###o###o###o###o###o###...........",
    "...........####o#o#o#o#o#o#o#o#o#o#o####...........",
    "...........###o#o#o#o#o#o#o#o#o#o#o#o###...........",
    "...........####o#o#o#o#o#o#o#o#o#o#o####...........",
    "...........#############################...........",
    "............###########################............",
    ".............#########################.............",
    "..............#######################.............."
  ] };

  const axle = { x: 43, y: 49, rows: [
    "..............#######..............",
    "...........#############...........",
    ".........#################.........",
    "........########o#o########........",
    "......#######ooooo#o#o#######......",
    ".....#####ooooooooo#o#o#o#####.....",
    "....#####ooooooooooo#ooo#oo####....",
    "....####ooooooo#o#o#o#o#o#o####....",
    "...####ooooo#o#o###o#o#o#o#o####...",
    "..####ooooo#o#########o#o#o#o####..",
    "..###ooooooo####ooo####o#ooo#o###..",
    ".####oooo#o###o#o#o#o###o#o#o#####.",
    ".####ooo#o##oooooooo#o###o#o#o####.",
    ".###ooooo###ooooooo#o#####o#o#o###.",
    "####oooo###ooooooooo#o#o##oo#oo####",
    "####ooo#o###ooooo#o#o#####o#o#o####",
    "###ooooo##oooooooooo#o#o###o#o#o###",
    "####ooo###o#ooo#ooo#o#######o#o####",
    "###ooooo##oooooooooo#o#o##oo#ooo###",
    "####ooo#o###o#o#o#o#o#####o#o#o####",
    "####oooo###o#o#o#o#o#o#o###o#o#####",
    ".###ooooo###o#o#o#####o###o#o#o###.",
    ".####ooo#o###o#o#o#o#oo##ooo#oo###.",
    ".#####o#o#o#########o###o#o#o#####.",
    "..###o#o#o#o#####o#####o#o#o#o###..",
    "..####o#o#o#o#########o#o#o#o####..",
    "...###oo#ooo#ooo##oo#ooo#ooo####...",
    "....####o#o#o#o#o#o#o#o#o#o####....",
    "....#####o#o#o#o#o#o#o#o#o#####....",
    ".....#####o#o#o#o#o#o#o#o#####.....",
    "......#######ooo#ooo#oo######......",
    "........########o#o########........",
    ".........#################.........",
    "...........#############...........",
    "..............#######.............."
  ] };

  const wheel = { x: -18, y: -18, rows: [
    "...............#######...............",
    "............#############............",
    "..........#################..........",
    "........#####################........",
    ".......########ooooooo########.......",
    "......######ooooooooooooo######......",
    ".....#####o#ooooooooooooo#######.....",
    "....#####oo##oo######ooo##o######....",
    "...#####oooo#o#########o#o#o######...",
    "...####oooooooo#o#o#o#ooo#ooo#####...",
    "..#####ooo###o#o#o###o#o###o#o#####..",
    "..####oooo##ooooo###ooooo###ooo####..",
    ".####oooo##o#oo#######oo#####o#o####.",
    ".####ooo####o####oo#####o#####oo####.",
    ".####ooo#######ooo#o#o###o###o#o####.",
    "####ooo###o###ooooooo#####o##oo#o####",
    "#####o#####o##oooo#o#o#####o###o#####",
    "####o#o#oooo#oooooooo#o##oooo#ooo####",
    "#######o#o###o#o#o#o#o#####o#o#######",
    "####ooo#oooo#oooooo#o####oooo#o#o####",
    "#####o#####o###o#o#o#######o###o#####",
    "####o#oo##o###o#o#o#o#o###o###ooo####",
    ".####o#o#############o###o###o#o####.",
    ".####oo#####o###########o####oo#####.",
    ".####o#o###o#oo#######oo#####o#o####.",
    "..####ooo###ooooo###ooooo##oo#o####..",
    "..#####o#o###o#o#o###o#o###o#o#####..",
    "...#####ooo#ooo#o#o#o#ooooo#oo####...",
    "...######o#o#o#########o#o#o######...",
    "....######o###oo######oo##oo#####....",
    ".....########o#o#o#o#o#o########.....",
    "......######ooo#ooo#ooo#o######......",
    ".......########o#o#o#o########.......",
    "........#####################........",
    "..........#################..........",
    "............#############............",
    "...............#######..............."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%58,fire=pulse(t,10,16,23,48);
    const back=pulse(t,16,18,19,23),recoil=R(4*pulse(t,12,17,19,30));
    paint(timber,-recoil);
    rotate(thrower,60,66,-.78+1.23*fire-.17*back,-recoil);
    paint(axle,-recoil);
    for(const x of [28,93]) rotate(wheel,0,0,-.1*recoil,x-recoil,107);
    return canvas;
  };
})();
return catapult_mono;
}
]);
