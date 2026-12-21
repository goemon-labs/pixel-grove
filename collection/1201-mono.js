window.pixelBatch("1201-mono",[
function(){
const usbcable_mono = (() => {
  // USBケーブル　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cord = { x: 13, y: 44, rows: [
    ".........#.....................................................................................",
    "......#######..................................................................................",
    "....###########................................................................................",
    "...######o######...............................................................................",
    "..####o#o#o#o####..............................................................................",
    "..###o#o#o#o#o###..............................................................................",
    ".###o#o#o#o#o#o###...................................................................#.........",
    ".###oo#ooo#ooo####................................................................#######......",
    ".###o#o#o#o#o#o###..............................................................###########....",
    "###o#o#o#o#o#o#o###............................................................######o######...",
    "####o#o#o#o#o#o####...........................................................####o#o#o#o####..",
    "###ooo#ooo#ooo#o###...........................................................###o#ooo#ooo###..",
    "####o#o#o#o#o#o####..........................................................###o#o#o#o#o#o###.",
    "###o#o#o#o#o#o#o###..........................................................####o#o#o#o#o####.",
    "####o#o#o#o#o#o####..........................................................###o#o#o#o#o#o###.",
    "###ooo#ooo#ooo#o###.........................................................###ooo#ooo#ooo#o###",
    "####o#ooo#o#o#o####.........................................................####o#o#o#o#o#o####",
    "###o#ooooo#o#o#o###.........................................................###o#o#o#o#o#o#o###",
    "####ooooooo#o#o####.........................................................####o#ooo#o#o#o####",
    "###ooooooooooo#o###.........................................................###ooooooo#ooo#o###",
    "####ooooooo#o#o####.........................................................####ooooooo#o#o####",
    "###ooooooooo#o#o###.........................................................###ooooooooo#o#o###",
    "####ooooooo#o#o####.........................................................####ooooooo#o#o####",
    "###ooooooooooo#o###.........................................................###ooooooooooo#o###",
    "####ooooooo#o#o####.........................................................####ooooooo#o#o####",
    "###ooooooooooo#o###.........................................................###ooooooooo#o#o###",
    "####ooooooooo#o####.........................................................####ooooooo#o#o####",
    "###ooooooooooo#o###.........................................................###ooooooooooo#o###",
    "####ooooooo#o#o####.........................................................####ooooooo#o#o####",
    "###ooooooooooo#o###.........................................................###ooooooooooo#o###",
    "####ooooooooo#o####.........................................................####ooooooooo#o####",
    "###ooooooooooo#o###.........................................................###ooooooooooo#o###",
    "####ooooooo#o#o####.........................................................###oooooooo#o#o####",
    "###ooooooooooo#o###.........................................................###ooooooo#ooo#o###",
    "####ooooooooo#o####.........................................................###oooooooooo#o####",
    "###ooooooooooo#oo###.......................................................####ooooooooooo#o###",
    ".###ooooooo#o#o#o###.......................................................###ooooooooo#o#o###.",
    ".###oooooooooooo####.......................................................###oooooooooooo####.",
    ".###ooooooooo#o#o###.......................................................###ooooooo#ooo#o###.",
    ".###ooooooooooooo###.......................................................###oooooooooooo####.",
    ".###ooooooooo#o#o####.....................................................###oooooooo#o#o#o###.",
    "..###ooooooooooo#o###.....................................................###ooooooo#ooo#o###..",
    "..####ooooooo#ooo####.....................................................##ooooooooo#ooo####..",
    "..###ooooooooooooo####...................................................###oooooooooooooo###..",
    "...###ooooooooo#o#o###...................................................##oooooooo#o#o#o###...",
    "...####ooooooooooo#o###.................................................##oooooooo#ooo#o####...",
    "...###o#ooooooooo#o#####...............................................###ooooooooooo#o#o###...",
    "....###oooooooooooooo###...............................................##ooooooooooooo#o###....",
    "....####ooooooooo#o#o####.............................................##ooooooooo#o#o#o####....",
    ".....####ooooooooooo#o####...........................................##ooooooooo#ooo#o####.....",
    ".....###o#ooooooo#ooo#o####.........................................##ooooooooo#o#o#o#o###.....",
    "......###ooooooooooooo#o####.......................................##ooooooooo#ooooooo###......",
    "......####ooooooooo#o#o#o####.....................................##ooooooooooo#o#o#o####......",
    ".......####ooooooooooooo#o#####.................................###ooooooooooooooo#o####.......",
    ".......###o#ooooooooo#ooo#o#####...............................##oooooooooooo#ooo#o#o###.......",
    "........###ooooooooooooooo#oo#####...........................###oooooooooooooooooo#o###........",
    "........####o#ooooooooo#o#o#o########.....................####ooooooooooooo#o#o#o#o####........",
    ".........####o#ooooooooooooooo#o#########.............######oooooooooooooooooo#o#o####.........",
    "..........####o#ooooooooooooo#ooo#######################ooooooooooooooooo#ooo#o#o####..........",
    "...........####oooooooooooooooooooooo###############oooooooooooooooooooooo#ooo#oo###...........",
    "...........#####o#o#ooooooooo#o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####...........",
    "............#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####............",
    ".............#####o#o#o#ooooooooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o#o#o#o#####.............",
    "..............#####ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#oo####..............",
    "...............#####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "................#####o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####................",
    "..................####o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o####..................",
    "...................#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........................",
    "..........................#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######..........................",
    "............................########o#o#o#o#o#o#o#o#o#o#o#o########............................",
    "..............................###########o#o#o#o#o#o#o###########..............................",
    ".................................#############################.................................",
    "....................................#######################....................................",
    ".........................................#############........................................."
  ] };

  const large = { x: 2, y: 2, rows: [
    ".....###############################.....",
    "....#################################....",
    "...###################################...",
    "...###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...",
    "...####ooooooooooooooooooooooooooo####...",
    "...###ooooooooooooooooooooooooooooo###...",
    "...####ooooooooooooooooooooooooooo####...",
    "...###ooooooooooooooooooooooooo#ooo###...",
    "...####ooooo#ooo#ooo#ooo#ooo#o#o#o####...",
    "...###ooooooooooooooooooooooooooo#o###...",
    "...####ooooo#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###ooooo#######ooooo#######o#ooo###...",
    "...####oooo#######oo#oo########o#o####...",
    "...###ooooo#######ooooo#######ooo#o###...",
    "...####oooo########o#o#########o#o####...",
    "...###ooooo#######ooooo#######o#ooo###...",
    "...####oooo#######oo#oo########o#o####...",
    "...###ooooooooooooooooooooooooooo#o###...",
    "...####ooooo#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###ooooooooooooooooooooooooo#ooo###...",
    "...####ooooo#ooo#ooo#ooo#ooo#o#o#o####...",
    "...###ooooooooooooooooooooooooooo#o###...",
    "...######o###o###o###o###o###o###o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "...####o###o###o###o###o###o###o######...",
    "...###################################...",
    "..#####################################..",
    ".#####ooooooooooooooooooooooooooooo#####.",
    ".####ooooooooooooooooooooooooooooooo####.",
    "###oooooooooooooooooooooooooooooooooo####",
    "###ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooooooooooo####",
    "###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooooooooooo####",
    "###ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooooooooooo####",
    "###o#ooooooo#o#o#o#o#o#o#o#o#ooo#ooo#o###",
    "###oooooooooo#o#o#o#o#o#o#o#ooooooooo####",
    "###ooooooooooooooooooooooooooo#ooo#o#o###",
    "####ooooooooooooooooooooooooooooooooo####",
    "###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooooooooooo####",
    "###ooooooooooo###o###o###o#ooo#ooo#o#o###",
    "####ooooooooo#o#o#o#o#o#o#o#ooooooooo####",
    "###o#ooooooo#ooooooooooooooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooooooooooo####",
    "###ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooooooooooo####",
    "###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooooooooooo####",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooooooooo#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###",
    ".###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#####################################..",
    "...###################################...",
    ".....#########ooo#ooo#ooo#oo########.....",
    "..........###o#############o###..........",
    "..........###oo#ooo#ooo#ooo####..........",
    "..........###o#o#o#o#o#o#o#o###..........",
    "..........####ooo#ooo#ooo#oo###..........",
    "..........###o#############o###..........",
    "..........###oo#ooo#ooo#ooo####..........",
    "...........###################...........",
    "...........###################...........",
    "............#################............",
    "..............#############.............."
  ] };

  const small = { x: 82, y: 19, rows: [
    ".........###############.........",
    ".......###################.......",
    "......#####################......",
    ".....####o#o#o#o#o#o#o#o####.....",
    ".....###ooooooooooooooooo###.....",
    "....###ooooooooooooooooo#o###....",
    "....####ooooooooooooooo#oo###....",
    "....###o#ooo#ooo#ooo#ooo#o###....",
    "....###oooooooooooooooooo####....",
    "....###o#o#o#o#o#o#o#o#o#o###....",
    "....####ooooooooooooooo#oo###....",
    "....###o#ooo#ooo#ooo#ooo#o###....",
    "....###oooooooooooooooooo####....",
    "....###o#o#o#o#o#o#o#o#o#o###....",
    "....####ooooooooooooooo#oo###....",
    "....###o#o#o#o#o#o#o#o#o#o###....",
    "....####o#o#o#o#o#o#o#o#o####....",
    "....###o#o#o#o#o#o#o#o#o#o###....",
    "...###########################...",
    "..#############################..",
    ".#####ooo#ooo#ooo#ooo#ooo#oo####.",
    ".####o#ooo#ooo#ooo#ooo#ooo#o####.",
    "####ooooooooooooooooooooooo#o####",
    "###o#ooooooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooo####",
    "###ooooooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooo####",
    "###o#ooooooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooo####",
    "###ooooooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooo####",
    "###o#ooooooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooo####",
    "###ooooooo#ooo#ooo#ooo#ooo#o#o###",
    "####ooooooooooooooooooooooooo####",
    "###o#ooo#ooo#ooo#ooo#ooo#ooo#o###",
    "###oooooooooooooooooooooooooo####",
    "###o#o#ooo#ooo#ooo#ooo#ooo#o#o###",
    "####o#ooooooooooooooooooooo#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####ooo#ooo#ooo#ooo#ooo#oo####.",
    "..#############################..",
    "...###########################...",
    ".....######o#o#o#o#o#o######.....",
    ".......###ooo#ooo#ooo#o###.......",
    ".......####o#o#o#o#o#o####.......",
    ".......###o#ooo#ooo#ooo###.......",
    ".......###################.......",
    ".......###ooo#ooo#ooo#o###.......",
    "........#################........",
    "........#################........",
    ".........###############.........",
    "...........###########..........."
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

  const { round:R, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const open=pulse(t,3,15,17,31)-.4*pulse(t,30,34,35,41);
    const slack=R(4*open);
    paint(cord,0,0,(x,y,c)=>{
      const spread=R(open*max(0,min(4,(97-y)/6)));
      dot(x+(x<60?-spread:spread),y-slack,c);
    });
    paint(large,-slack);
    paint(small,slack);
    if(t>=8&&t<=15){
      const y=6+(15-t)*2;
      stroke(10-slack,y,33-slack,y,1,'o');
      stroke(92+slack,y+17,104+slack,y+17,1,'o');
    }
    return canvas;
  };
})();
return usbcable_mono;
},
function(){
const computermouse_mono = (() => {
  // パソコン用マウス　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const mouse = { x: 9, y: -1, rows: [
    ".......................................................###############...............................",
    "...................................................#######################...........................",
    "................................................############################.........................",
    "..............................................################################.......................",
    "...........................................################o#o#o#o##############.....................",
    ".........................................#########################################...................",
    "........................................#########o#################o#o#o#o#########..................",
    "......................................##############################o################................",
    ".....................................##############################ooooooo#o#o########...............",
    "...................................###############################o#ooooo#o############..............",
    "..................................################################oooooooooooo#o#o######.............",
    "................................##################################ooooooooooo#o##########............",
    "...............................##################################ooooooooooooooooo#o######...........",
    "..............................###################################oo#ooooooooooo#o##########..........",
    ".............................####################################ooooooooooooooooooo#o######.........",
    "............................####################################o#ooooooooooooooo#o#########.........",
    "...........................#####################################oooooooooooooooooooooo#o#####........",
    "..........................######################################o#ooooooooooooooooo#o#########.......",
    ".........................######################################ooooooooooooooooooooooo#o######.......",
    "........................#######################################oo#ooooooooooooooooooo#o########......",
    "........................#######################################ooooooooooooooooooooooo#o#o#####......",
    ".......................#######################################o#o#ooooooooooooooooooo#o#########.....",
    "......................########################################oooooooooooooooooooooooooo#o#o####.....",
    ".....................#########################################ooo#ooooooooooooooooooo#ooo########....",
    ".....................########################################ooooooooooooooooooooooooooooo#o#####....",
    "....................#########################################oo#o#ooooooooooooooooooo#o#o#########...",
    "...................##########################################ooooooooooooooooooooooooooooo#o#o####...",
    "..................##########################################o#ooooooooooooooooooooooo#ooo#########...",
    "..................##########################################oooooooooooooooooooooooooooooo#o#o#####..",
    ".................###########################################ooo#ooooooooooooooooooooooo#o#o########..",
    "................############################################oooooooooooooooooooooooooooooooo#o#####..",
    "................###########################################oo#ooooooooooooooooooooooooooo#o#########.",
    "...............############################################ooooooooooooooooooooooooooooooo#o#o######.",
    "...............#############################################o#o#ooooooooooooooooooooooo#o#o#########.",
    "..............############################################oooooooooooooooooooooooooooooooooo#o#o####.",
    "..............############################################ooo#ooooooooooooooooooooooooooo#o#########.",
    ".............#############################################oooooooooooooooooooooooooooooooo#o#o#o#####",
    ".............############################################oo#o#ooooooooooooooooooooooooo#o#o##########",
    "............#############################################ooooooooooooooooooooooooooooooooooo#o#o#####",
    "............##############################################ooo#ooooooooooooooooooooooooooo#o##########",
    "...........##############################################ooooooooooooooooooooooooooooooooooo#o#o#####",
    "...........#############################################ooo#o#ooooooooooooooooooooooo#o#o#o##########",
    "..........##############################################oooooooooooooooooooooooooooooooooooo#o#o#####",
    "..........##############################################o#ooo#ooooooooooooooooooooooo#ooo#o##########",
    "..........#############################################ooooooooooooooooooooooooooooooooooo#o#o#o#####",
    ".........###############################################ooo#ooooooooooooooooooooooooo#o#o#o##########",
    ".........##############################################ooooooooooooooooooooooooooooooooooooo#o#o#####",
    "........##############################################ooo#ooooooooooooooooooooooooooo#ooo#o##########",
    "........##############################################oooooooooooooooooooooooooooooooooooo#o#o#o#####",
    "........##############################################o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o##########",
    ".......##################################################ooooooooooooooooooooooooooooooooooo#o#o#####",
    ".......#######ooo#ooo#ooo#ooooooooooooooooo###################ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########",
    "......#####oooooooooooooooooooooooooooooooooooooooo##############ooooooooooooooooooooooooo#o#o#o#####",
    "......######ooo#ooo#oooooooooooooooooooooooooooooooooooo############ooo#ooo#o#o#o#o#o#o#o#o##########",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooo#########oooooooooooooooooooooo#o#o#####",
    "......#####oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#########ooo#ooo#ooo#ooo#o##########",
    ".....######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########oooooooooooooo#o#o#o####.",
    ".....#######ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooo##########ooo#ooo#o###########.",
    ".....####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########ooooooo#o#o#o#o####.",
    "....#######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########o#o#o###########.",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########ooo#o#o######.",
    "....######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###################.",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########o#o######.",
    "...#######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo##############..",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#o#####..",
    "...######oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o##########..",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####..",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o############..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####...",
    "..######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o###########...",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######...",
    "..######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o###########...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####....",
    "..######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o############....",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####....",
    ".#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o############....",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o####.....",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o###########.....",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####......",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o############......",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####......",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o###########.......",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######.......",
    "######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o###########.......",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####........",
    "######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o############........",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o####.........",
    ".#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o###########.........",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######.........",
    ".#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o############..........",
    ".####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#####..........",
    ".#######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#############...........",
    ".######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#o#o#####............",
    ".#######o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o##########............",
    "..#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o####.............",
    "..########o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o###########.............",
    "..#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#####..............",
    "...#######o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o############..............",
    "...######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o######...............",
    "...#########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o############................",
    "....#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####................",
    "....##########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#############.................",
    ".....######o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#o#####..................",
    ".....###########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o##############..................",
    "......#####o#ooooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooooo#o#o#o#o######...................",
    "......############o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o################....................",
    ".......######o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######.....................",
    "........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################......................",
    ".........######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o######.......................",
    ".........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################........................",
    "..........#######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#o#o######.........................",
    "...........#############o#o###o#o#o#o#o#o#o#o#o#o#o#o######################..........................",
    "............#######o#o#o#o#ooooooo#ooo#ooo#ooo#ooooo#o#o#o#o#o#o#o########...........................",
    "..............##################o#o#o#o#o#o#o#o##########################............................",
    "...............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.............................",
    "................######################################################...............................",
    "..................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########................................",
    "...................################################################..................................",
    ".....................############o#o#o#o#o#o#o#o#o#o#############....................................",
    ".......................########################################......................................",
    ".........................####################################........................................",
    "............................##############################...........................................",
    "...............................########################..............................................",
    "...................................###############..................................................."
  ] };

  const button = { x: 24, y: 7, rows: [
    ".....................................ooooooooooo",
    ".................................ooo#ooo#ooo#ooo",
    "..............................oooooooooooooooooo",
    "............................oo#ooo#ooooooooooo#.",
    ".........................oooooooooooooooooooooo.",
    "........................#ooo#ooooooooooooooo#oo.",
    "......................oooooooooooooooooooooooo..",
    ".....................o#ooo#ooooooooooooooooooo..",
    "...................ooooooooooooooooooooooooooo..",
    "..................oo#ooooooooooooooooooooooo#...",
    ".................oooooooooooooooooooooooooooo...",
    "................oo#ooooooooooooooooooooooo#oo...",
    "...............ooooooooooooooooooooooooooooo....",
    "..............oo#ooooooooooooooooooooooooooo....",
    ".............ooooooooooooooooooooooooooooooo....",
    "............oo#ooooooooooooooooooooooooooo#.....",
    "...........oooooooooooooooooooooooooooooooo.....",
    "...........o#ooooooooooooooooooooooooooo#oo.....",
    "..........oooooooooooooooooooooooooooooooo......",
    ".........o#ooo#ooooooooooooooooooooooooooo......",
    ".........ooooooooooooooooooooooooooooooooo......",
    "........#ooo#ooooooooooooooooooooooooooo#.......",
    ".......oooooooooooooooooooooooooooooooooo.......",
    ".......ooo#ooooooooooooooooooooooooooo#oo.......",
    "......oooooooooooooooooooooooooooooooooo........",
    "......oo#ooooooooooooooooooooooooooooooo........",
    ".....ooooooooooooooooooooooooooooooooooo........",
    ".....o#ooo#ooooooooooooooooooooooooooo#.........",
    "....ooooooooooooooooooooooooooooooooooo.........",
    "....#ooo#ooooooooooooooooooooooooooo#oo.........",
    "...ooooooooooooooooooooooooooooooooooo..........",
    "...ooo#ooooooooooooooooooooooooooooooo..........",
    "...ooooooooooooooooooooooooooooooooooo..........",
    "..oo#ooooooooooooooooooooooooooooooo#...........",
    "..ooooooooooooooooooooooooooooooooooo...........",
    "..#ooo#ooooooooooooooooooooooooooo#oo...........",
    ".ooooooooooooooooooooooooooooooooooo............",
    ".ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo............",
    "oooooooooooooooooooooooooooooooooooo............"
  ] };

  const wheel = { x: 55, y: 10, rows: [
    "...............#.........",
    "............#######......",
    "..........###########....",
    ".........######o######...",
    "........###############..",
    "........###o#o#o#o#o###..",
    ".......#################.",
    ".......####o#o#o#o#o####.",
    "......######o###########.",
    "......###o#o#o#o#o#o#o###",
    "......######o############",
    ".....####o#ooo#o#o#o####.",
    ".....#####o#o###########.",
    ".....####ooo#o#o#o#o####.",
    "....######o############..",
    "....###o#o#o#o#o#o#o###..",
    "....####o#o############..",
    "...####o#ooo#o#o#o####...",
    "...#####o#o###########...",
    "...####ooo#o#o#o#o####...",
    "..######o############....",
    "..###o#o#o#o#o#o#o###....",
    "..####o#o############....",
    ".####o#ooo#o#o#o####.....",
    ".#####o#o###########.....",
    ".####ooo#o#o#o#o####.....",
    "######o############......",
    "###o#o#o#o#o#o#o###......",
    ".##################......",
    ".####o#o#o#o#o####.......",
    ".#################.......",
    "..###o#o#o#o#o###........",
    "..###############........",
    "...######o######.........",
    "....###########..........",
    "......#######............",
    ".........#..............."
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

  const { round:R, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const click=pulse(t,24,26,29,32)+pulse(t,33,35,37,40);
    paint(mouse);
    if(click<.5)paint(button);
    else paint(button,0,0,(x,y,c)=>dot(x,y+2,c==='#'?c:shade(x,y,4)));
    paint(wheel);
    const turn=R(28*pulse(t,2,16,39,47));
    for(let i=0;i<22;i++){
      if((i+turn)%6)continue;
      const x=70-floor(i/3);
      stroke(x-4,17+i,x+3,19+i,0,'o');
      stroke(x-4,18+i,x-1,19+i,0,'o');
    }
    return canvas;
  };
})();
return computermouse_mono;
},
function(){
const pctower_mono = (() => {
  // デスクトップパソコン本体　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const casework = { x: 12, y: -1, rows: [
    "..........................................####...................................................",
    "......................................############...............................................",
    "..................................#####################..........................................",
    "..............................##############################.....................................",
    "...........................#############o#o#o#o#################.................................",
    ".......................##################o#o#o#o#####################............................",
    "....................##############o#o#ooooo#o#o#ooooo#o#o################........................",
    "................#################o#ooo#o#o#o#o#o#o#ooo#ooo####################...................",
    ".............#############o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#################...............",
    ".........################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################..........",
    ".....#############o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o################......",
    "...##############o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o################...",
    "..##########ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo############..",
    ".####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "#######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#######",
    "###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###########",
    "####o##########oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo########o####",
    "###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################",
    "####o#o#o#o#o#########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#########o#o#o#o#o####",
    "###########################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###############o#o#o#######",
    "####o#o#o#o#o#o#o#o###########ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo###########o#o#ooooo#o#o#o####",
    "###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o###o#########",
    "####o#o#o#o#o#o#o#o#o#o#o#o##########oooooo#o#o#o#o#oooooo############o#ooooo#o#o#o#o#o#o#o#o####",
    "#########################################o#ooo#o#o#ooo###############o#o#o###o###o###o###o#######",
    "####o#o#####o#o#o#o#o#o#o#o#o#o#o############oo#oo############o#ooooooo#o#o#########o#o#o#o#o####",
    "#########o###################################################o#o###o###o#######o#######o#########",
    "####o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#ooooo#o#o#o#o#o#####ooo#ooo#####o#o#o####",
    "#########o###########################################o#o#o###o###o###o#####o#######oo####o#######",
    "####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o##oo#########oo##o#o#o####",
    "#############################################o#####o###o###o###o###o#####o####oo#####o###########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o###o###ooo#o#o###o###o#o####",
    "#############################################o#######o###o###o#######o##o###oo###o#######o#######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oo####o#o#o#o#o#o#######o###o##oo#o#o#o###o###o#o####",
    "#############################################o#####o#############o#####o###o###o###o###o#########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o#o##oo####o#o#######o##oo###o###o###o#o#o#o###o###o#o####",
    "########################################o####o#######o###o###o#o#####o##o####o###o#######o#######",
    "####o#o#o#o#o#o#o#o###########o#o#o#o#######oo####o#o##oo###o##o####o###o###o#o#o#o###o###o#o####",
    "#############################################o#####o###o#######o#########o#####o#####o###########",
    "####o#o#o#o#o#o###################o#o#o#o#o#oo####o#o##o####o##o####o#o##oo#########oo##o#o#o####",
    "#############################################o#######o#o#####o#o#####o#####o#######oo####o#######",
    "####o#o#o#o#o#######################o#o#o#o#oo####o#o##o####o#######o#o#####ooo#ooo#####o#o#o####",
    "#############################################o#####o###o###############o#######o#######o#########",
    "####o#o#o#o###########################o#o#o#oo####o#o#######o#######o#o#o#o#########o#o#o#o#o####",
    "#############################################o#######o#######o###o###o###o###o###o###o###o#######",
    "####o#o#o#o###########################o#o#o#oo####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############################################o#####o###o###o###o###o###o#########################",
    "####o#o#o###############################o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o###################o####",
    "#############################################o#######o###o###o###o###o###o###o###o###############",
    "####o#o#o###############################o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#########o####",
    "#############################################o#####o###o###o###o###o#############################",
    "####o#o###################################o#oo####o#o#o#o#o#o#o#o#####################ooooo#o####",
    "#############################################o#######o###o###########################o###o#######",
    "####o#o###################################o#oo####o#o#o#o####################oooooo#o#o#o#o#o####",
    "#############################################o#####o#######################o#o#o###o###o#########",
    "####o#o###################################o#oo####o##################oooooo#o#o#o#o#o#o#o#o#o####",
    "#############################################o###################o#o#o###o###o###o###o###o#######",
    "####o#o###################################o#oo###############oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############################################o###########o#o###o###o###o###o###o###o###o#########",
    "####o#o###################################o#oo####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############################################o#####o#o###o###o###o###o###o###o#####o#o###o#######",
    "####o#o###################################o#oo####o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#o#o####",
    "#############################################o#####o###o###o###o###o###o#####o#o###o###o#########",
    "####o#o###################################o#oo####o#o#o#o#o#o#o#o#o#####o#####o#####o#o#o#o#o####",
    "#############################################o#######o#######o###o#####o#o###o#####o#o###o#######",
    "####o#o###################################o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o###############################o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#######o#####o#o###o#####o#o###o#####o#o###o#######",
    "####o#o#o###############################o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o#o###########################o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#######o#####o#o###o#####o#o###o#####o#o###o#######",
    "####o#o#o#o###########################o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o#o#o#######################o#o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#######o#####o#o###o#####o#o###o#####o#o###o#######",
    "####o#o#o#o#o#o###################o#o#o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o#o###################o#o#o#o#o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############################################o#######o#####o#o###o#####o#o###o#####o#o###o#######",
    "####o#o#o#o#ooo#############o#o#o#o#o#o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "###############o#o###########################o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o#o#####o#o#o#############o#o#o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#######################o#o###################o#######o#####o#o###o#####o#o###o#####o#o###o#######",
    "####o#o#o#o###########o#o#o#ooo#######o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "#############o#################o#o###########o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o#o#o#o#o#o#############o#o#o#o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "###################o#o#######################o#######o#####o#o###o#####o#o###o#####o#o###o#######",
    "####o#o#o#o#########o#o#ooo###########o#o#o#oo####o#o#o#####o#####o#####o#####o#####o#o#o#o#o####",
    "###########################o#o###############o#####o###o###o#####o#o###o#####o#o###o###o#########",
    "####o#o#o#o#o#o#############o#o#o#####o#o#o#oo####o#o#o#####o#####o#####o#####o#o#o#o#o#o#o#o####",
    "###############o#o#################o#########o#######o#####o#o###o#####o#o###o###o###o###o#######",
    "####o#o##o##o#o#o#o#oo############o#o#o#o#o#oo####o#o#o#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#######################o#o###################o#####o###o###o#######o###o###o###o###o###o#########",
    "####o#o##o##o#o#o#o#o#o#o#o#o#o#######o#o#o#oo####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###############################o#o###########o#######o#######o###o###o###o###o###o###o###########",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#########o###################################o#####o###o###o###o###o###o###o###o#################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###############o#o###########################o#######o###o###o###o###o###########################",
    "####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####################o#o###############o#o###o#####o###o###o#####################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".############################o#o#############o#######o###########################################",
    "..########o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...################################o#o#######o###################################################",
    ".....#############o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "........###################################o#o#################################################..",
    "............############o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...",
    "...............##############################o#############################################......",
    "..................##############o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o######################......",
    "......................#######################o############################################.......",
    ".........................#############o#o#o#o#####o#o#o#o#o#o############################........",
    ".............................############################################....###########.........",
    "................................############o#####o#################.............................",
    "....................................############################.................................",
    "......................................#####################......................................",
    "......................................####################.......................................",
    ".......................................##################........................................",
    "........................................################.........................................",
    ".........................................##############.........................................."
  ] };

  const bars = { x: 30, y: 40, rows: [
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o.....#.....o",
    "#..#######..#",
    "o.####o####.o",
    "#.###o#o###.#",
    "o.##o###o##.o",
    "###o#####o###",
    "o.##o###o##.o",
    "#.###o#o###.#",
    "o.####o####.o",
    "#..#######..#",
    "o.....#.....o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#",
    "o...........o",
    "#...........#"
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
    const t=frame%48;
    paint(casework);
    for(let i=0;i<5;i++){
      const a=PI*(i*.4+t/8);
      const x=36+R(10*cos(a)),y=56+R(14*sin(a));
      stroke(36,56,x,y,1,'o');
      stroke(x,y,36+R(9*cos(a+.4)),56+R(12*sin(a+.4)),2,'o');
    }
    paint(bars);
    if(t%16<10)stroke(89,47,93,47,1,'o');
    return canvas;
  };
})();
return pctower_mono;
},
function(){
const tablet_mono = (() => {
  // タブレット　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const bezel = { x: 11, y: 0, rows: [
    "...........#############################################################################...........",
    "........###################################################################################........",
    "......#######################################################################################......",
    ".....#########################################################################################.....",
    "....########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########....",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######...",
    "..######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####ooo#o###########################################################################o#o#o#####..",
    ".#####ooo###################################################################################o#####.",
    ".####ooo#########################################o#########################################o#o####.",
    ".####oo#########################################ooo#########################################o#####.",
    "#####o#o#######################################o#o#o#######################################o#o#####",
    "####oo##########################################o#o#########################################o######",
    "#####o###########################################o###########################################o#####",
    "####ooo#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####oo######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################o######",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o#o####",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o######",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o#o####",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o######",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o#o####",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o######",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o#o####",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o######",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################o######",
    "#####oo######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####oo######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####oo######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####oo######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####oo######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####oo######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####ooo#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################ooo####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#######################################################################################o#####",
    "####o#o#####################################################################################o#o####",
    "#####o#######################################################################################o#####",
    "####o#######################################################################################o######",
    "#####o#o###################################################################################o#o#####",
    ".#####o#####################################################################################o#####.",
    ".####o#o###################################################################################o#o####.",
    ".#######o###################################################################################o#####.",
    "..#####o#o#o###########################################################################o#o#o#####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######...",
    "....########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########....",
    ".....#########################################################################################.....",
    "......#######################################################################################......",
    "........###################################################################################........",
    "...........#############################################################################..........."
  ] };

  const lcd = { x: 23, y: 17, rows: [
    "...+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++...",
    ".+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.",
    ".+++++oooooooooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++.",
    "+++++oooooooooooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++ooooooooooooooooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++",
    "++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    "+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++",
    ".+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.",
    ".+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++.",
    "...+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++..."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const glow=pulse(t,3,16,25,42);
    const line=4.5*t-13;
    paint(bezel);
    paint(lcd,0,0,(x,y,c)=>{
      const gradient=x+1.7*y;
      let n=gradient<93?3:gradient<116?6:gradient<155?8:gradient<185?11:gradient<202?9:gradient<232?7:gradient<246?4:12;
      if(glow>.4&&n>8)n-=3;
      if(glow>.87&&n===8)n=5;
      const k=x+R(.5*y)-line;
      if(k>=0&&k<9||k>=13&&k<16)n=k<5?0:2;
      dot(x,y,c==='+'?shade(x,y,n):c);
    });
    return canvas;
  };
})();
return tablet_mono;
},
function(){
const speaker_mono = (() => {
  // スピーカー　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 151;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cabinet = { x: 19, y: 1, rows: [
    "....###########################################################################....",
    "..###############################################################################..",
    ".#################################################################################.",
    ".#################################################################################.",
    "#####o#######################################################################o#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#######",
    "####ooo#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o########",
    "#####o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#######",
    "#####oo###o###o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##########",
    "#####oo##oo###oo#ooo#o#o#ooo#ooo#ooooooo##oo#ooo#ooooooo#ooo#o#o#ooo###oo##########",
    "####oo##o###o###o#o#o###o#o#o#o#o#o#############o#o#o#o#o#o#o###o#o###o###o########",
    "#####o####oo###ooo#ooo#ooo#ooo#oo####ooooo#########ooo#ooo#ooo#ooo#oo###oo#########",
    "#####oo###o###o#ooo#o#o#ooo#o#o###ooooo###o###o#####o#o#o#o#o#o#o#o#o###o##########",
    "#####o#o#####ooo#ooo#ooo#ooo####oooo###########o#o####oo#ooo#o#o#o#o#o#####o#######",
    "####oo##o###o#o#o#o#o#o#o#o####oo#######################o#o#o###o###o#o############",
    "#####o#ooooooo#ooo#ooo#ooo###ooo###################o####oo#ooo#ooo#ooooooo#o#######",
    "#####oo#o#o#o#o#ooo#o#o#oo##ooo###########################o#o#o#o#o#o#o#o#o########",
    "#####o#o#ooo#o#o#ooo#ooo###oo#############################oo#o#o#o#o#ooo#o#o#######",
    "####oo##o#o#o###o#o#o#o#o##oo#############################o#o###o###o#o#o##########",
    "#####o#ooooooo#ooo#ooo#o##oo###########################o###ooo#ooo#ooooooo#o#######",
    "#####oo#o#o#o#o#o#o###o##oo#################################o#o#o#o#o#o#o#o########",
    "#####ooo#ooo#o#o#ooo#oo##o###############################o###o#ooooo#ooo#o#o#######",
    "####ooo#o#o#o###o#o#o#o#oo##################################o###o#o#o#o#o##########",
    "#####o#ooo#ooo#ooooo#o##oo###############################o###o#ooo#ooo#ooo#o#######",
    "#####oo#o#o#o#o#o#o#####o#################################o###o#o#o#o#o#o#o########",
    "#####ooo#ooo#o#o#ooo#o#oo####################################o#ooooo#ooo#o#o#######",
    "####ooo#o#o#o###o#o#o##oo#####################################o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooooo#o#o#####################################o#ooo#ooo#ooo#o#######",
    "#####oo#o#o#o#o#o#o####o##################################o###o#o#o#o#o#o#o########",
    "#####ooo#ooo#o#o#ooo###o###################################o##oooooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o###o#####################################o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooooo#o#######################################o#ooo#ooo#ooo#o#######",
    "#####oo#o#o#o#o#o#o#######################################o###o#o#o#o#o#o#o########",
    "#####ooo#ooo#ooo#ooo#o#######################################ooooooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o###o#####################################o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooooo#o###o###############################o###o#ooo#ooo#ooo#o#######",
    "#####oo#o#o#o#o#o#o###o#####################################o#o#o#o#o#o#o#o########",
    "#####ooo#ooo#ooo#ooo#oo##o###############################o###ooo#ooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o#o#################################o###o#o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#o#o#o###o###########################o###o#o#ooo#ooo#o#o#o#######",
    "#####oo#o#o#o#o#o#o###o#o#############################o###o###o#o#o#o#o###o########",
    "#####ooo#ooo#ooo#ooo#ooo##################################oo#ooo#ooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o#o#o###########################o#####o#o#o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#o#o#ooo#####o###################o####oo#o#o#ooo#ooo#o#o#o#######",
    "#####oo#o#o#o#o#o#o###o#o#o#######################o#####o#o###o#o#o#o#o###o########",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#####o#o###########o#o####oo#ooo#ooo#ooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#o#o#ooo#ooo##ooooooooooooooooooo##o#ooo#o#o#ooo#ooo#o#o#o#######",
    "#####oo#o#o#o#o#o#o###o#o#o##oo#ooo#ooo#ooo#ooo#ooo#####o#o###o#o#o#o#o###o########",
    "#####ooo#ooo#ooo#ooo#ooo#o#ooooooooo###########ooooo#####ooo#ooo#ooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o#o###o#o#o#############################o#o#o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#o#o##oooooo#########################o#####o#ooo#ooo#o#o#o#######",
    "#####oo#o#o#o#o#o#o#####ooo###################################o#o#o#o#o###o########",
    "#####ooo#ooo#ooo#ooo#ooooo#################################o###o#ooo#ooo#ooo#######",
    "####ooo#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o########",
    "#####o#ooo#ooo#ooo#oooo######################################o###o#ooo#ooo#o#######",
    "#####oo#o#o#o#o#o#o#oo########################################o###o#o#o#o#o########",
    "#####ooo#ooo#ooo#oooo##########################################o##oo#ooo#ooo#######",
    "####oo##o#o#o#o#o#o#################################################o#o#o#o########",
    "#####o#ooo#ooo##ooo##############################################o##oo#ooo#o#######",
    "#####oo#o#o#o###oo####################################################o#o#o########",
    "#####o#o#ooo#ooooo###################################################ooo#ooo#######",
    "####oo##o#o#o#o#o#####################################################o#o#o########",
    "#####o#ooo#oooooo##################################################o###o#o#o#######",
    "#####oo#o#o##oo###########################################################o########",
    "#####o#o#ooooooo#######################################################o#ooo#######",
    "####oo##o#o#o#o#########################################################o#o########",
    "#####o#ooo##ooo######################################################o###o#o#######",
    "#####oo#o#o#oo############################################################o########",
    "#####ooo#ooooo#######################################################o###ooo#######",
    "####ooo#o###o#############################################################o########",
    "#####o#ooo#ooo###########################################################o#o#######",
    "#####oo#o###o#########################################################o###o########",
    "#####ooo#o###############################################################ooo#######",
    "####ooo#o#################################################################o########",
    "#####o#o#o###############################################################o#o#######",
    "#####oo###############################################################o###o########",
    "#####ooo###o###########################################################o##oo#######",
    "####ooo#o#################################################################o########",
    "#####o#o#o###############################################################o#o#######",
    "#####oo###############################################################o###o########",
    "#####ooo#o###############################################################o#o#######",
    "####ooo#o##########################################################################",
    "#####o#ooo###############################################################o#o#######",
    "#####oo#o#############################################################o###o########",
    "#####ooo#oo##o#######################################################o###o#o#######",
    "####ooo#o#o#############################################################o##########",
    "#####o#ooo###o#######################################################o##oo#o#######",
    "#####oo#o#o###o#########################################################o#o########",
    "#####ooo#ooo###########################################################o#o#o#######",
    "####ooo#o#o#############################################################o##########",
    "#####o#ooo#oo##o###################################################o###ooo#o#######",
    "#####oo#o#o#o#####################################################o###o#o#o########",
    "#####ooo#ooo#o#######################################################ooo#o#o#######",
    "####ooo#o#o#o#########################################################o#o##########",
    "#####o#ooo#ooo###o###############################################o##oo#ooo#o#######",
    "#####oo#o#o#o#o###o#############################################o###o#o#o#o########",
    "#####ooo#ooo#ooo###o###########################################oo#oo#ooo#o#o#######",
    "####ooo#o#o#o#o#o#############################################o###o#o#o#o##########",
    "#####o#ooo#ooo#o#o###o#######################################oo##o#ooo#ooo#o#######",
    "#####oo#o###o#o###o###o#####################################o###o#o#o#o###o########",
    "#####ooo#####ooo#ooo###o###################################o###o#ooo#o#####o#######",
    "####ooo###o###o#o#o#o#####################################o#####o#o#o###o##########",
    "#####o###oo####o#o#ooo#####o###########################ooo##oo#ooo#oo##oo##########",
    "#####o##oo##o#####o#o#o#######o#######################o#####o#o#o#o###o##oo########",
    "#####oo###oo##oo#ooo#ooo#o####oo#o###############o#ooo###ooo#o#o#ooo####oo#########",
    "####ooo###o###o#o#o#o#o#o#o#####o#o#############o#o#####o#o#o###o#o#o###o##########",
    "#####o#o#####o#ooo#ooo#ooo#ooo######ooooooooooo######o#ooo#ooo#ooo#o#o#####o#######",
    "######o#####o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o###o###o########",
    "#######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo##oo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#oo########",
    "####o##############################################################################",
    "#####o#############################################################################",
    "###################################################################################",
    "#####o#############################################################################",
    ".#################################################################################.",
    ".#################################################################################.",
    "..###############################################################################..",
    "....###########################################################################...."
  ] };

  const tweeter = { x: 47, y: 18, rows: [
    ".............#.............",
    ".........#########.........",
    ".......#############.......",
    ".....####o#o###o#o####.....",
    "....####o#########o####....",
    "...##########o##########...",
    "...#####################...",
    "..#######o#######o#######..",
    "..##o#####ooooo###o###o##..",
    ".##o###o#ooooooo###o###o##.",
    ".#######o#ooo#ooo#########.",
    ".##o####oooooooooo#####o##.",
    ".#####o#ooooooooo#########.",
    "#####o##oooooooo#oo##o#####",
    ".#########ooo#ooo#########.",
    ".##o#####o#ooo#ooo#####o##.",
    ".#####o###o#o#o#oo########.",
    ".##o###o##oo#ooo###o###o##.",
    "..##o#################o##..",
    "..#######o#######o#######..",
    "...#######o###o#########...",
    "...##########o##########...",
    "....####o#########o####....",
    ".....####o#o###o#o####.....",
    ".......#############.......",
    ".........#########.........",
    ".............#............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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

  const { round:R, sin, max, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%36;
    const beat=max(pulse(t,0,2,3,8),pulse(t,8,10,10,15)*.65,pulse(t,17,20,21,27),pulse(t,23,25,26,31)*.8);
    paint(cabinet);
    const low=1+.17*beat;
    for(let y=-29;y<=29;y++)for(let x=-29;x<=29;x++){
      const r=sqrt(x*x+y*y)/low;
      if(r>24)continue;
      const l=(x+y)/low;
      let n=r>22?8:r>20?16:r>18?11:r>10?12:r>8?16:r>7?6:r>5?4:2;
      if(r<=8)n=l<-2?0:l>5?9:n;
      else if(n<16)n+=l<-11?-3:l>12?2:0;
      dot(60+x,79+y,shade(x,y,n));
    }
    paint(tweeter,0,R(2*beat*sin(t*2.3)));
    return canvas;
  };
})();
return speaker_mono;
},
function(){
const router_mono = (() => {
  // 無線ルーター　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 150;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const base = { x: 1, y: 10, rows: [
    "................###.................................................................................###................",
    "..............#######.............................................................................#######..............",
    ".............#########...........................................................................#########.............",
    "............#####o#####.........................................................................#####o#####............",
    "...........#############.......................................................................#############...........",
    "...........####ooo#o####.......................................................................####ooo#o####...........",
    "..........###############.....................................................................###############..........",
    "..........###oo##o###o###.....................................................................###oo##o###o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###ooo#o#o#o###.....................................................................###ooo#o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###oo##o#o#o###.....................................................................###oo##o#o#o###..........",
    "..........####o##########.....................................................................####o##########..........",
    "..........###############.....................................................................###############..........",
    ".........#################...................................................................#################.........",
    ".........####o#o#o#o#o####...................................................................####o#o#o#o#o####.........",
    "........####o#o#o#o#o#o####.................................................................####o#o#o#o#o#o####........",
    "........###o#o#o#o#o#o#o###.................................................................###o#o#o#o#o#o#o###........",
    "........######o###o###o####.................................................................######o###o###o####........",
    "........###o#o#o#o#o#o#o#######################################################################o#o#o#o#o#o#o###........",
    "........#######################################################################################################........",
    "........#######################################################################################################........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "......####o#ooooooooooooooooooooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooooooooooooooooooooo#o####......",
    "......#####ooooooooooooooooooooooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooooooooooooooooooooooo#####......",
    "......####ooooooooooooooooooooooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooo#ooooooooooooooooooooooooo####......",
    ".....####ooooooooooooooooooooooooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooooooooooooooooooooooooo####.....",
    ".....#####ooooooooooooooooooooooo###oooo##ooooo##ooo##ooooo##ooo##ooooo##oooo###ooo###ooooooooooooooooooooooo#####.....",
    ".....####ooooooooooooooooooooooooo#ooooo###ooo###ooo###ooo###ooo###ooo###ooooo#ooooo#ooooooooooooooooooooooooo####.....",
    "....####ooooooooooooooooooooooooo###ooo###ooo###ooooo#ooooo#ooooo###ooo###ooo###ooo###ooooooooooooooooooooooooo####....",
    "....###ooooooooooooooooooooooooooo#ooooo#ooooo#ooooo###ooo###ooooo#ooooo#ooooo#ooooo#ooooooooooooooooooooooooo#####....",
    "....####oooooooooooooooooooooooo##ooooo###ooo###oooo##ooooo##oooo###ooo###ooooo##ooo##ooooooooooooooooooooooooo####....",
    "...####ooooooooooooooooooooooooo###ooooo#ooooo#ooooo###ooo###ooooo#ooooo#ooooo###ooo###ooooooooooooooooooooooooo####...",
    "...###ooooooooooooooooooooooooooo#ooooo###ooo###ooooo#ooooo#ooooo###ooo###ooooo#ooooo#ooooooooooooooooooooooooooo###...",
    "..#####ooooooooooooooooooooooooooooooooo#ooooo#ooooooooooooooooooo#ooooo#oooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".###o#############################################################################################################o###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "###o#o#o#o#o#o#########################################################################################o#o#o#o#o#o#####",
    "####o#o#o#o#o#############################################################################################o#o#o#o#o####",
    "###ooo#ooo#oo############################################################################################o#ooo#ooo#####",
    "####o#o#o#o###############################################################################################o#o#o#o#o####",
    "###o#o#o#o#o#####o#o#o#o#######o#o#o#o#######o#o#o#o#######o#o#o#o#######o#o#o#o###########################o#o#o#o#####",
    "####o#o#o#o#########o###########o###o###########o###########o###o###########o#############################o#o#o#o#o####",
    "###ooo#ooo#o#####o#o#o#o#######o#o#o#o#######o#o#o#o#######o#o#o#o#######o#o#o#o###########################ooo#ooo#####",
    "####o#o#o#o###############################################################################################o#o#o#o#o####",
    "###o#o#o#o#o###############################################################################################o#o#o#o#####",
    "####o#o#o#o#o#############################################################################################o#o#o#o#o####",
    "###ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#####",
    "####o#o###o###o###########################################################################################o###o###o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o####",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....###############################################################################################################....",
    ".....#############################################################################################################.....",
    "......###########################################################################################################......",
    ".......######o#o#o#o#o###########################################################################o#o#o#o#o######.......",
    ".........#################...................................................................#################.........",
    ".........#################...................................................................#################.........",
    "..........###############.....................................................................###############..........",
    "...........#############.......................................................................#############..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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

  const { floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(base);
    const signals=[0xffff,0xe5f4,0xd958,0xb462,0x9f5b];
    signals.forEach((bit,i)=>{
      if(bit&(1<<floor(t/3))){
        const x=21+14*i;
        stroke(x-1,90,x+1,90,2,'o');
        dot(x+2,91,'#');
      }
    });
    return canvas;
  };
})();
return router_mono;
},
function(){
const powerplug_mono = (() => {
  // 電源プラグ　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wire = { x: -1, y: 69, rows: [
    "...........................................#..........",
    ".......................................#########......",
    "......................................###########.....",
    ".....................................#############....",
    "....................................#######o#######...",
    "...................................#################..",
    "..................................#####o#o#o#o#o#####.",
    ".................................####################.",
    "...............................########o###o###o#####.",
    "..............................#######################.",
    ".............................######o#o#o#o#o#o#o#o####",
    "...........................###########o#o############.",
    ".........................######o###o#o#o###o###o#####.",
    ".......................#############o#o##############.",
    ".....................########o#o#o#o#ooo#o#o#o#o#####.",
    "...................###############o#o###############..",
    ".................##########o###ooo#o###o###o###o####..",
    "...............###############o#o#o################...",
    "..............#######o#o#o#o#ooo#o#o#o#o#o#o#o####....",
    "............################o#o##################.....",
    "...........########o###o#o#ooo#o###o###o###o####......",
    "..........##############o#o#o##################.......",
    ".........####o#o#o#o#ooo#ooo#o#o#o#o#o#o#o####........",
    "........############o#o#o####################.........",
    ".......####o###o#o#ooo#o###o###o###o########..........",
    "......##########o#o#o######################...........",
    ".....####o#o#o#o#ooo#o#o#o#o#o#o#o#o#####.............",
    ".....#########o#o#######################..............",
    "....#######ooo#oo##o###o###o###o#######...............",
    "...#########o#o######################.................",
    "...####o#o#o#o#o#o#o#o#o#o#o########..................",
    "...#######o#o#####################....................",
    "..#####o#o#o###o###o###o########......................",
    "..########o###################........................",
    "..###o#o#ooo#o#o#o#o########..........................",
    ".#######o#o###############............................",
    ".######ooo#o###o###o####..............................",
    ".#######o#####o########...............................",
    ".####ooo#o#o#o#o#o####................................",
    "######o#o#############................................",
    "###o###oo##o#o#o#####.................................",
    "############o########.................................",
    ".####o#o#o#o#o#o#####.................................",
    ".###########o#######..................................",
    ".######o###o###o####..................................",
    ".###################..................................",
    "..#####o#o#o#o#####...................................",
    "...###############....................................",
    "....#############.....................................",
    ".....###########......................................",
    "......#########.......................................",
    "..........#..........................................."
  ] };

  const prongs = { x: 43, y: 4, rows: [
    "..................................#######...................................",
    ".................................#########..................................",
    "................................###########.................................",
    "...............................###oo#ooo####................................",
    "..............................####o#o#o#o####...............................",
    ".............................###oooooo#ooo####..............................",
    "............................####ooooooo#o#o####.............................",
    "...........................###oooooooooo#ooo####............................",
    "..........................####ooooooo#o#o#o#o####...........................",
    ".........................###oooooooooo#ooo#o#o####..........................",
    "........................####ooooooo#o#o#o#o#o####...........................",
    ".......................###ooooooo####ooo#o#o####............................",
    "......................####oooooo######o#o#o####.............................",
    ".....................###oooooooo#####o#o#o####..............................",
    "....................####ooooooo#######o#o####...............................",
    "...................###oooooooooo####oo#o####................................",
    "..................####ooooooooo#o#ooo#o####.................................",
    ".................###oooooooooo#ooo#o#o####..................................",
    "................####ooooooooo#o#o#o#o####...................................",
    "...............###oooooooooo#ooo#o#o####....................................",
    "..............####ooooooooo#o#o#o#o####.....................................",
    ".............###oooooooooo#ooo#o#o####......................................",
    "............####ooooooooo#o#o#o#o####.......................................",
    "...........###oooooooooo#ooo#o#o####........................................",
    "..........####ooooooooo#o#o#o#o####.........................................",
    ".........###oooooooooo#ooo#o#o####..........................................",
    "........####ooooooooo#o#o#o#o####...........................#######.........",
    ".......###oooooooooooooo#o#o####...........................#########........",
    "......####ooooooooooo#o#o#o####...........................###########.......",
    ".....###oooooooooooooo#o#o####...........................###oo#ooo####......",
    "....####ooooooooooo#o#o#o####...........................####o#o#o#o####.....",
    "...###oooooooooooooo#o#o####...........................###oooooo#ooo####....",
    "..####ooooooooooo#o#o#o####...........................####ooooooo#o#o####...",
    ".###oo#ooooooooooo#o#o####...........................###oooooooooo#ooo####..",
    "####o#o#ooooooo#o#o#o####...........................####ooooooo#o#o#o#o####.",
    ".####ooo#ooooooo#ooo####...........................###oooooooooo#ooo#o#o####",
    "..####o#o#ooo#o#o#o####...........................####ooooooo#o#o#o#o#o####.",
    "...####ooo#ooo#ooo####...........................###ooooooo####ooo#o#o####..",
    "....####o#o#o#o#o####...........................####oooooo######o#o#o####...",
    ".....#####oo#ooo####...........................###oooooooo#####o#o#o####....",
    ".......#####o#o####...........................####ooooooo#######o#o####.....",
    "........####oo####...........................###oooooooooo####oo#o####......",
    ".........########...........................####ooooooooo#o#ooo#o####.......",
    "..........######...........................###oooooooooo#ooo#o#o####........",
    "............###...........................####ooooooooo#o#o#o#o####.........",
    ".............#...........................###oooooooooo#ooo#o#o####..........",
    "........................................####ooooooooo#o#o#o#o####...........",
    ".......................................###oooooooooo#ooo#o#o####............",
    "......................................####ooooooooo#o#o#o#o####.............",
    ".....................................###oooooooooo#ooo#o#o####..............",
    "....................................####ooooooooo#o#o#o#o####...............",
    "...................................###oooooooooo#ooo#o#o####................",
    "..................................####ooooooooo#o#o#o#o####.................",
    ".................................###oooooooooooooo#o#o####..................",
    "................................####ooooooooooo#o#o#o####...................",
    "...............................###oooooooooooooo#o#o####....................",
    "..............................####ooooooooooo#o#o#o####.....................",
    ".............................###oooooooooooooo#o#o####......................",
    "............................####ooooooooooo#o#o#o####.......................",
    "...........................###oo#ooooooooooo#o#o####........................",
    "..........................####o#o#ooooooo#o#o#o####.........................",
    "...........................####ooo#ooooooo#ooo####..........................",
    "............................####o#o#ooo#o#o#o####...........................",
    ".............................####ooo#ooo#ooo####............................",
    "..............................####o#o#o#o#o####.............................",
    "...............................#####oo#ooo####..............................",
    ".................................#####o#o####...............................",
    "..................................####oo####................................",
    "...................................########.................................",
    "....................................######..................................",
    "......................................###...................................",
    ".......................................#...................................."
  ] };

  const plug = { x: 16, y: 25, rows: [
    "..............................#.................................................",
    "...........................#######..............................................",
    "..........................#########.............................................",
    ".........................###########............................................",
    "........................######o######...........................................",
    "........................#####o#o######..........................................",
    "........................####o#o#o######.........................................",
    ".......................####o###o########........................................",
    "........................####o#ooo#o######.......................................",
    ".......................######o#o#o#o######......................................",
    "......................########o#ooo#o######.....................................",
    ".....................##########o###o########....................................",
    "....................####o#o#####o#ooo#o######...................................",
    "...................######o#o#####o#o#o#o######..................................",
    "..................####o#o#o#o#####o#ooo#o######.................................",
    ".................######o#o#o#o#####o###o########................................",
    "................####o#o#o#ooo#o#####o#ooo#o######...............................",
    "...............######o#o#o#o#o#o#####o#o#o#o######..............................",
    "..............####o#o#o#ooo#o#o#o#####o#ooo#o######.............................",
    ".............######o#o#o#o#o#o#o#######o###o########............................",
    "............####o#o#o#ooo#o#o#o#o#o#####o#ooo#o######...........................",
    "...........######o#o#o#o#o#o#o#o#o#######o#o#o#o######..........................",
    "..........####o#o#o#ooo#o#o#o#o#o#o#o#####o#ooo#o######.........................",
    ".........######o#o#o#o#o#o#o#o#o#o#o#######o###o########........................",
    "........####o#o#o#ooooo#o#o#o#o#o#o#o#o#####o#ooo#o######.......................",
    ".......######o#o#o#ooo#o#o#o#o#o#o#o#o#######o#o#o#o######......................",
    "......####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o######.....................",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o########....................",
    "....####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo#o######...................",
    "...######o#o#o#o#o#o#o#o#o#o###o#o###############o#o#o#o######..................",
    "...#####o#o#ooo#o#o#o#o#o#o####oo#o#o#o#o#o#o#####o#o#o#o######.................",
    "..#######o#o#o#o#o#o#o#o#o#o#######################o###o########................",
    "..####o#o#ooooo#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o######...............",
    ".######o#o#ooo#o#o#o#o#o#o#o#o#######################o#o#o#o######..............",
    ".#####o#o#ooo#o#o#o#o#o###o#o#o####oo#o#o#o#o#o#o#####o#o#o#o######.............",
    ".######o#ooo#o#o#o#o#o#####o###########################o###o########............",
    ".###o#o#o#ooo#o#o#o#o#o####oo#o#o#####o#o#o#o#o#o#o#####o#o#o#o######...........",
    "#######o#o#ooo#o#o#o#o#o#################################o#o#o#o######..........",
    "####o#o#ooooo#o#o#o#o#o#o####oo#o#o####oo#o#o#o#o#o#o#####o#o#o#o######.........",
    "#######o#ooo#o#o#o###o#o###################################o###o########........",
    "####o#o#ooooo#o#o#####o#o#o####oo#o#o#####o#o#o#o#o#o#o#####o#o#o#o######.......",
    "#######ooo#o#o#o#o###########################################o#o#o#o######......",
    "####o#o#ooo#o#o#o#o####oo#o#o####oo#o#o#####o#o#o#o#o#o#o#####o#o#o#o######.....",
    "#######o#o#o#o#o#o#############################################o###o########....",
    ".###o#o#o#o#o#o#o#o#o#####o#o#o####oo#o#o#####o#o#o#o#o#o#o#####o#o#o#o######...",
    ".########o#o#o###################################################o#o#o#o######..",
    ".#####o#o#o#o#o#o#o#o#o####oo#o#o####oo#o#o###o#o#o#o#o#o#o#o#####o#o#o#o######.",
    "..#######o#########################################################o###o#######.",
    "..####o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o####.",
    "...##################################################################o#o#o#o####",
    "...#####o#o#o#o#o#o#o#o#o#o####oo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####.",
    "..###################################################o#################o#######.",
    "..####o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######.",
    ".####o#############################################o##########################..",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    ".######o#########################################o##########################....",
    "####o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...#.......",
    ".####o###o#####################################o####################............",
    ".####oo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o####.............",
    ".######o###o#################################o####################..............",
    "..####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "..#######o###o#############################o#####################...............",
    "...#####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#####................",
    "....#######o###o#########o#####################################.................",
    ".....#####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "......#######o###o#############o#o#o#########################...................",
    ".......#####ooo#o#o#o###o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###....................",
    "........#######o###o########################################....................",
    ".........#####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "..........#######o###o####################################......................",
    "...........#####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    "............#######o###o################################........................",
    ".............#####ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o####.........................",
    "..............#######o###o############################..........................",
    "...............#####o#o#o#o#######o#o#o#o#o#o#o######...........................",
    "................#######o############################............................",
    ".................#################################..............................",
    "..................###########...#################...............................",
    "....................#######.......#############.................................",
    ".......................#.............######....................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42;
    const step=R(3*pulse(t,4,12,18,32))*2;
    paint(wire,0,0,(x,y,c)=>dot(x+R(step*(113-y)/27),y-R(step*.5),c));
    paint(prongs,step,-step);
    paint(plug,step,-step);
    return canvas;
  };
})();
return powerplug_mono;
},
function(){
const memorycard_mono = (() => {
  // メモリーカード　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const card = { x: 10, y: -1, rows: [
    "......#####################################################################..........................",
    "....########################################################################.........................",
    "...##########################################################################........................",
    "..############################################################################.......................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......................",
    "################################################################################.....................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####..................",
    "####################################################################################.................",
    "####o#o#o###################################################################o#o#o####................",
    "######################################################################################...............",
    "####o#o#o###ooooooo##ooooooo###########oooooo###ooooooo##ooooooo#############oo#o#o####..............",
    "#############o#o#o###ooo#o#o###########ooo#o#o###o#o#o###ooo#o#o########################.............",
    "####o#o#o###ooooooo##oooooo############ooooooo##ooooooo##oooooo###############ooo#o#o####............",
    "#############ooo#o###ooo#ooo###########ooooo#o###ooo#o###ooo#ooo##########################...........",
    "####o#o#o###ooooooo##ooooooo###########oooooo###ooooooo##ooooooo##############o#ooo#o#o####..........",
    "#############o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o####################.........",
    "####o#o#o###ooooooo##oooooo###ooooooo##ooooooo##ooooooo##oooooo###ooooooo#####o#o#ooo#o#o####........",
    "#############o#o#o###ooo#o#o##oo#ooo###ooo#o#o###o#o#o###ooo#o#o##oo#ooo######################.......",
    "####o#o#o###ooooo#o###ooo#oo##ooooooo##oo#ooo###ooooo#o###ooo#oo##ooooooo#####o#o#o#ooo#o#o####......",
    "#############o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o########################.....",
    "####o#o#o###ooo#ooo##oo#ooo###ooooooo###ooo#oo##ooo#ooo##oo#ooo###ooooooo#############ooo#o#o####....",
    "#############o#o#o###ooo#o#o##oo#ooo###ooo#o#o###o#o#o###ooo#o#o##oo#ooo##########################...",
    "####o#o#o###ooooo#o###ooo#oo##ooo#ooo##oo#ooo###ooooo#o###ooo#oo##ooo#ooo##oooooo#####o#ooo#o#o####..",
    "#############o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o##################.",
    "####o#o#o###ooo#ooo##oo#ooo###ooooo#o###ooo#oo##ooo#ooo##oo#ooo###ooooo#o##ooooooo####o#o#ooo#o#o####",
    "#############o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooooo#o###################",
    "####o#o#o###ooooo#o###ooo#oo##ooo#ooo##oo#ooo###ooooo#o###ooo#oo##ooo#ooo##oooooo#####o#o#o#ooo#o####",
    "#############o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o###o#o#o###ooo#o#o###################",
    "####o#o#o###ooo#ooo##oo#ooo###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo###o#ooo#o##ooooooo####o#o#o#o#o#o####",
    "#############o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###################",
    "####o#o#o###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo#####o#o#o#o#o#o####",
    "#############o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###################",
    "####o#o#o###ooo#ooo##oo#ooo###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo###o#ooo#o###ooo#oo####o#o#o#o#o#o####",
    "#############o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###################",
    "####o#o#o###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo#####o#o#o#o#o#o####",
    "#############o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###################",
    "####o#o#o###ooo#ooo##oo#ooo###o#ooo#o###ooo#oo##ooo#ooo##oo#ooo###o#ooo#o###ooo#oo####o#o#o#o#o#o####",
    "#############o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###################",
    "########o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o#####o#o#o#o#o#o####",
    ".############o###o###o###o#######o#######o###o###o###o###o###o#######o#######o###o###################",
    "..######o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o###o#o#o#o###o#o#o#####o#o#o#o#o#o####",
    "...############o#######o###o###o###o###o###o#######o#######o###o###o###o###o###o#####################",
    ".....###o#############################################################################o#o#o#o#o#o####",
    ".....################################################################################################",
    ".....###o#############################################################################o#o#o#o#o#o####",
    ".....################################################################################################",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....################################################################################################",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....################################################################################################",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....################################################################################################",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".....################################################################################################",
    ".....###o#o#o#o#o#o#o#o#############################################################o#o#o#o#o#o#o####",
    ".....######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################",
    ".....###o#o#o#o#o#o#o###oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o####",
    ".....##################o#############################################################################",
    ".....###o#o#o#o#o#o#o##o##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    ".....##################o#############################################################################",
    ".....###o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    ".....##################o#############################################################################",
    ".....###o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    ".....##################o#####o#######################################################################",
    ".....###o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "...####################o###o###o#####################################################################",
    "..######o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    ".######################o#####o#######################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o###o###o#####################################################################",
    "####o#o#o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "#######################o#####o#######################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o###o###o#####################################################################",
    "####o#o#o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "#######################o#####o#######################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o###o###o#####################################################################",
    "####o#o#o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "#######################o#####o#######################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o###o###o#####################################################################",
    "####o#o#o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "#######################o#####o#######################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o###o###o#####################################################################",
    "####o#o#o#o#o#o#o#o#o##o##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "#######################o#####o#######################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o#############################################################################",
    "####o#o#o#o#o#o#o#o#o##o##o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o####",
    "#######################o#############################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#######################o#############################################################################",
    "####o#o#o#o#o#o#o#o#o#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o#o#o####",
    "#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################",
    "####o#o#o#o#o#o#o#o#o#o#############################################################o#o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#############################################################################################o#######",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####################################################################################################",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###################################################################################################.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...###############################################################################################...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....###########################################################################################.....",
    "......#########################################################################################......",
    ".......#######################################################################################.......",
    "........#####################################################################################........"
  ] };

  const lock = { x: 11, y: 38, rows: [
    "..###########..",
    ".#############.",
    "###############",
    "###ooooooooo###",
    "####ooo#ooo####",
    "###ooooooooo###",
    "###oo#ooo#oo###",
    "###o#o#o#o#o###",
    "####ooo#ooo####",
    "###ooooooooo###",
    "###oo#ooo#oo###",
    "###ooooooooo###",
    "####o#o#o#o####",
    "###ooooooooo###",
    "###oo#ooo#oo###",
    "###o#o#o#o#o###",
    "###############",
    ".#############.",
    "..###########.."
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    paint(card);
    paint(lock,0,R(13*pulse(t,3,8,36,42)));
    for(let i=0;i<8;i++){
      const top=i===7?23:i%4===2?16:11;
      const line=R(4+2.3*(t-6-2*i));
      for(let j=top;j<43;j++){
        const d=abs(line-j);
        if(d<9)for(let x=22+i*9;x<29+i*9;x++)dot(x,j,d<5?'o':shade(x,j,2));
      }
    }
    return canvas;
  };
})();
return memorycard_mono;
},
function(){
const compactdisc_mono = (() => {
  // 光ディスク　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const disc = { x: -1, y: -1, rows: [
    ".............................................................#.............................................................",
    "...................................................#####################...................................................",
    "..............................................###############################..............................................",
    "...........................................#####################################...........................................",
    "........................................#####################o#####################........................................",
    "......................................##############o#o#o#o#ooo#o#o#o#o##############......................................",
    "...................................############o#o#ooooooooooooooooooooo#o#o############...................................",
    ".................................###########o#ooooooooooooooo+ooooooooooooooo#o###########.................................",
    "................................#########oooooooooo+++++++++++++++++++++oooooooo#o#########................................",
    "..............................########o#ooooooo+++++++++++++++++++++++++++++ooooooo#o########..............................",
    "............................#########ooooooo+++++++++++++++++++++++++++++++++++ooooooo#########............................",
    "...........................#######o#ooooo+++++++++++++++++++++++++++++++++++++++++ooooo#o#######...........................",
    ".........................########oooooo+++++++++++++++++++++++++++++++++++++++++++++ooooooo#######.........................",
    "........................########ooooo+++++++++++++++++++++++++++++++++++++++++++++++++ooooo########........................",
    ".......................######o#oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#o######.......................",
    "......................######o#ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#o######......................",
    ".....................######ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooooo######.....................",
    "....................######oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo######....................",
    "...................######oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo######...................",
    "..................######oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo######..................",
    ".................#####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######.................",
    "................######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######................",
    "...............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######...............",
    "..............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######..............",
    ".............#####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######.............",
    "............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######............",
    "............#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####............",
    "...........#####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#####...........",
    "..........#####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#####..........",
    "..........####o#oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo#o####..........",
    ".........######oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo######.........",
    ".........#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####.........",
    "........#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo####........",
    ".......#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####.......",
    ".......####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo####.......",
    "......######oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo######......",
    "......####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####......",
    "......####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo####......",
    ".....####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo####.....",
    ".....#####oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo#####.....",
    "....#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####....",
    "....####ooo++++++++++++++++++++++++++++++++++++++++++++++++++#++++++++++++++++++++++++++++++++++++++++++++++++++ooo####....",
    "....#####oo++++++++++++++++++++++++++++++++++++++++++++######.######++++++++++++++++++++++++++++++++++++++++++++oo#####....",
    "...#####ooo++++++++++++++++++++++++++++++++++++++++++##.............##++++++++++++++++++++++++++++++++++++++++++ooo#####...",
    "...####ooo+++++++++++++++++++++++++++++++++++++++++##.................##+++++++++++++++++++++++++++++++++++++++++ooo####...",
    "...#####oo+++++++++++++++++++++++++++++++++++++++##.....................##+++++++++++++++++++++++++++++++++++++++oo#####...",
    "..#####ooo++++++++++++++++++++++++++++++++++++++#.........................#++++++++++++++++++++++++++++++++++++++ooo#####..",
    "..####ooo++++++++++++++++++++++++++++++++++++++#...........................#++++++++++++++++++++++++++++++++++++++ooo####..",
    "..####ooo+++++++++++++++++++++++++++++++++++++#.............................#+++++++++++++++++++++++++++++++++++++oo#####..",
    "..####ooo++++++++++++++++++++++++++++++++++++#...............................#++++++++++++++++++++++++++++++++++++ooo####..",
    "..#####oo++++++++++++++++++++++++++++++++++++#...............................#++++++++++++++++++++++++++++++++++++oo#####..",
    ".#####oo++++++++++++++++++++++++++++++++++++#.................................#++++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++++#.................................#++++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo+++++++++++++++++++++++++++++++++++#...................................#+++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo+++++++++++++++++++++++++++++++++++#...................................#+++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++ooo####.",
    "####ooo++++++++++++++++++++++++++++++++++#.......................................#++++++++++++++++++++++++++++++++++ooo####",
    ".####ooo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++#.....................................#++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo+++++++++++++++++++++++++++++++++++#...................................#+++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo+++++++++++++++++++++++++++++++++++#...................................#+++++++++++++++++++++++++++++++++++oo#####.",
    ".####ooo++++++++++++++++++++++++++++++++++++#.................................#++++++++++++++++++++++++++++++++++++ooo####.",
    ".#####oo++++++++++++++++++++++++++++++++++++#.................................#++++++++++++++++++++++++++++++++++++oo#####.",
    "..####ooo++++++++++++++++++++++++++++++++++++#...............................#++++++++++++++++++++++++++++++++++++oo#####..",
    "..####ooo++++++++++++++++++++++++++++++++++++#...............................#++++++++++++++++++++++++++++++++++++ooo####..",
    "..#####oo+++++++++++++++++++++++++++++++++++++#.............................#+++++++++++++++++++++++++++++++++++++oo#####..",
    "..####ooo++++++++++++++++++++++++++++++++++++++#...........................#++++++++++++++++++++++++++++++++++++++ooo####..",
    "..#####ooo++++++++++++++++++++++++++++++++++++++#.........................#++++++++++++++++++++++++++++++++++++++ooo#####..",
    "...#####oo+++++++++++++++++++++++++++++++++++++++##.....................##+++++++++++++++++++++++++++++++++++++++oo#####...",
    "...####ooo+++++++++++++++++++++++++++++++++++++++++##.................##+++++++++++++++++++++++++++++++++++++++++ooo####...",
    "...#####ooo++++++++++++++++++++++++++++++++++++++++++##.............##++++++++++++++++++++++++++++++++++++++++++ooo#####...",
    "....#####oo++++++++++++++++++++++++++++++++++++++++++++######.######++++++++++++++++++++++++++++++++++++++++++++ooo####....",
    "....####ooo++++++++++++++++++++++++++++++++++++++++++++++++++#++++++++++++++++++++++++++++++++++++++++++++++++++ooo####....",
    "....#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####....",
    ".....#####oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo#####.....",
    ".....####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo####.....",
    "......####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo####......",
    "......#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####......",
    "......######oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo######......",
    ".......####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo####.......",
    ".......#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####.......",
    "........#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####........",
    ".........#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####.........",
    ".........#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo######.........",
    "..........####o#oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo#o####..........",
    "..........#####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#####..........",
    "...........#####oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#####...........",
    "............#####ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#####............",
    "............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######............",
    ".............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######.............",
    "..............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######..............",
    "...............######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#####...............",
    "................######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######................",
    ".................######ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo######.................",
    "..................######oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo######..................",
    "...................######oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooooo#####...................",
    "....................######oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oooo######....................",
    ".....................######ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooooo######.....................",
    "......................######o#ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++ooo#o######......................",
    ".......................######oooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++oooo#o######.......................",
    "........................########ooooo+++++++++++++++++++++++++++++++++++++++++++++++++ooooo########........................",
    ".........................########oooooo+++++++++++++++++++++++++++++++++++++++++++++oooooo########.........................",
    "...........................#######o#ooooo+++++++++++++++++++++++++++++++++++++++++ooooo#o#######...........................",
    "............................#########ooooooo+++++++++++++++++++++++++++++++++++oooooooo########............................",
    "..............................########o#ooooooo+++++++++++++++++++++++++++++ooooooo#o########..............................",
    "................................#########o#oooooooo+++++++++++++++++++++oooooooo#o#########................................",
    ".................................###########o#ooooooooooooooo+ooooooooooooooo#o###########.................................",
    "...................................############o#ooooooooooooooooooooooo#ooo############...................................",
    "......................................##############o#o#o#o#ooo#o#o#o#o##############......................................",
    "........................................#####################o#####################........................................",
    "...........................................#####################################...........................................",
    "..............................................###############################..............................................",
    "...................................................#####################...................................................",
    ".............................................................#............................................................."
  ] };

  const hub = { x: 38, y: 38, rows: [
    "......................#......................",
    "................#############................",
    ".............#####ooooooooo#####.............",
    "...........####ooooooooooooooo####...........",
    "..........###oooooooooooooooooo####..........",
    ".........##oooooooooooooooooooooo###.........",
    ".......###oooooo#o#o#o#o#o#o#ooo#o####.......",
    "......###oooooo#ooooooooooooooo#ooo####......",
    "......##oooo#o#o#ooo#ooo#ooo#o#o#o#o###......",
    ".....##ooooooooooooooooooooooooooooooo##.....",
    "....##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###....",
    "...##ooooooooooooo#########oooooooo#ooo###...",
    "...##ooo#ooo#ooo#############ooo#ooo#o#o##...",
    "..##ooooooooooo#######.#######oooooooooo###..",
    "..##oooo#o#ooo####.........####ooo#o#o#o###..",
    "..#oooo#ooooo####...........####ooooooo#o##..",
    ".##ooo#o#ooo####.............####ooo#o#o#o##.",
    ".##ooooooooo###...............###ooooooooo##.",
    ".#oooo#ooo####.................####ooo#o#o##.",
    ".#ooooooooo###.................###ooooo#oo##.",
    ".#oooo#o#oo###.................###oo#o#o#o##.",
    ".#ooooooooo###.................###oooooooo##.",
    "##oooo#ooo###...................###ooo#o#o###",
    ".#ooooooooo###.................###ooooo#oo##.",
    ".#oooo#o#oo###.................###oo#o#o#o##.",
    ".#ooooooooo###.................###oooooooo##.",
    ".#oooo#ooo####.................####ooo#o#o##.",
    ".##ooooooooo###...............###oooooo#oo##.",
    ".##ooo#o#ooo####.............####ooo#o#o#o##.",
    "..##ooooooooo####...........####ooooooooo##..",
    "..###o#o#o#ooo####.........####ooo#o#o#o###..",
    "..###oo#ooooooo#######.#######ooooooooo####..",
    "...##o#o#ooo#ooo#############ooo#ooo#o#o##...",
    "...###oooooooooooo#########oooooo#ooooo###...",
    "....###o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###....",
    ".....###ooo#ooooooooooooooooo#ooooo#oo##.....",
    "......###o#o#o#o#o#o#ooo#o#o#o#o#o#o###......",
    "......###oooooooooo#o#o#o#oooooooooo###......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".........###ooo#ooo#ooo#ooo#ooo#o###.........",
    "..........#####o#o#o#o#o#o#o#o#####..........",
    "...........#####ooooooooooooo#####...........",
    ".............###################.............",
    "................#############................",
    "......................#......................"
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

  const { sin, cos, PI, abs, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,turn=t*PI/36;
    paint(disc,0,0,(x,y,c)=>{
      if(c!=='+')return dot(x,y,c);
      const u=x-60,v=y-60,r=sqrt(u*u+v*v);
      const a=Math.atan2(v,u)-turn;
      const sector=abs(sin(a+.56)),sheen=cos(2*a+2.15);
      let n=sector<.085?0:sector<.23?3:sector<.39?5:sheen<-.8?8:sheen>.87?4:sheen<-.22?7:2;
      if(abs(cos(a-.32))<.16)n=1;
      if(r>=50&&n)n=r>=53?11:7;
      if(r>46&&r<47&&n)n+=2;
      dot(x,y,shade(x,y,n));
    });
    paint(hub);
    return canvas;
  };
})();
return compactdisc_mono;
},
function(){
const solarpanel_mono = (() => {
  // 太陽光パネル　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const frameEdge = { x: 0, y: 15, rows: [
    "...............###########################################################################################...............",
    "..............#############################################################################################..............",
    ".............###############################################################################################.............",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    "............###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###............",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "...........####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........",
    "...........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###...........",
    "...........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..........",
    "..........#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..........",
    "..........###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "..........###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".........####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.........",
    ".........####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".........####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    ".........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.........",
    ".........####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####........",
    "........#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####........",
    "........###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "........###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".......####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.......",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".......####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.......",
    ".......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####......",
    "......####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "......###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "......###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".....####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".....####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###.....",
    ".....####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###...",
    "...###oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###############################################################################################################o####",
    "###o#####################################################################################################################",
    "####o###############################################################################################################o####",
    "###o#oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo#####",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####",
    "###o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#####",
    "####o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o####",
    "###o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#####",
    "####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####",
    "###o#o###########################################################################################################o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...###################################################################################################################...",
    "....#################################################################################################################....",
    ".....###############################################################################################################.....",
    "......#############################################################################################################......"
  ] };

  const cells = { x: 9, y: 24, rows: [
    "...........#################################################################################...........",
    "..........#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#..........",
    "..........#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#..........",
    "..........#o#++++++++++++#oo#++++++++++++#oo#+++++++++++++#oo#++++++++++++#oo#++++++++++++#o#..........",
    "..........#o#++++++o+++++#oo#++++++o+++++#oo#++++++o++++++#oo#+++++o++++++#oo#+++++o++++++#o#..........",
    "..........#o++++++oo++++++oo+++++++o++++++oo+++++++o+++++++oo++++++o+++++++oo++++++oo++++++o#..........",
    "..........#o++++++o+++++++oo+++++++o++++++oo+++++++o+++++++oo++++++o+++++++oo+++++++o++++++o#..........",
    ".........#o+++++++o+++++++oo+++++++o++++++oo+++++++o+++++++oo++++++o+++++++oo+++++++o++++++oo#.........",
    ".........#o+++++++o+++++++oo++++++oo++++++oo+++++++o+++++++oo++++++oo++++++oo+++++++o+++++++o#.........",
    ".........#o+++++++o+++++++oo++++++oo++++++oo+++++++o+++++++oo++++++oo++++++oo+++++++o+++++++o#.........",
    ".........#o+++++++o+++++++oo++++++o+++++++oo+++++++o+++++++oo+++++++o++++++oo+++++++o+++++++o#.........",
    ".........#o+++++++o+++++++oo++++++o+++++++oo+++++++o+++++++oo+++++++o++++++oo+++++++o+++++++o#.........",
    ".........#o++++++oo++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++oo++++++oo++++++o#.........",
    "........#o+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++o++++++oo#........",
    "........#o+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++o#........",
    "........#o###############oo###############oo###############oo###############oo###############o#........",
    "........#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#........",
    "........#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#........",
    "........#o#+++++++++++++#oo#+++++++++++++#oo#+++++++++++++#oo#+++++++++++++#oo#+++++++++++++#o#........",
    ".......#o##+++++oo++++++#oo#++++++o++++++#oo#++++++o++++++#oo#++++++o++++++#oo#++++++oo++++++#o#.......",
    ".......#o+++++++oo+++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++o+++++++oo+++++++oo+++++++o#.......",
    ".......#o+++++++o++++++++o++++++++o+++++++oo+++++++o+++++++oo+++++++o++++++++oo+++++++o+++++++o#.......",
    ".......#o+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++o#.......",
    ".......#o+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++o#.......",
    ".......#o+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++o#.......",
    "......#oo+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++oo+++++++oo+++++++oo+++++++o+++++++oo#......",
    "......#o++++++++o+++++++oo+++++++o++++++++oo+++++++o+++++++oo++++++++o+++++++oo+++++++o++++++++o#......",
    "......#o+++++++oo+++++++oo+++++++o++++++++oo+++++++o+++++++oo++++++++o+++++++oo+++++++oo+++++++o#......",
    "......#o+++++++oo+++++++oo+++++++o++++++++oo+++++++o+++++++oo++++++++o+++++++oo+++++++oo+++++++o#......",
    "......#o+++++++o++++++++oo+++++++o++++++++oo+++++++o+++++++oo++++++++o+++++++oo++++++++o+++++++o#......",
    "......#o################oo################oo###############oo################oo################o#......",
    ".....#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#.....",
    ".....#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#.....",
    ".....#o#++++++++++++++#oo#++++++++++++++#oo#+++++++++++++++#oo#++++++++++++++#oo#++++++++++++++#o#.....",
    ".....#o#++++++oo++++++#oo#+++++++o++++++#oo#+++++++o+++++++#oo#++++++o+++++++#oo#++++++oo++++++#o#.....",
    ".....#o+++++++oo+++++++oo++++++++o+++++++oo++++++++o++++++++oo+++++++o++++++++oo+++++++oo+++++++o#.....",
    ".....#o+++++++o++++++++oo++++++++o+++++++oo++++++++o++++++++oo+++++++o++++++++oo++++++++o+++++++o#.....",
    "....#oo+++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++o#....",
    "....#o++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++o#....",
    "....#o++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++o#....",
    "....#o++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++oo+++++++oo+++++++oo++++++++o++++++++o#....",
    "....#o++++++++o++++++++oo+++++++o++++++++oo++++++++o++++++++oo++++++++o+++++++oo++++++++o++++++++o#....",
    "....#o+++++++oo+++++++oo++++++++o++++++++oo++++++++o++++++++oo++++++++o++++++++oo+++++++oo+++++++o#....",
    "...#o++++++++oo+++++++oo++++++++o++++++++oo++++++++o++++++++oo++++++++o++++++++oo+++++++oo++++++++o#...",
    "...#o++++++++o++++++++oo++++++++o++++++++oo++++++++o++++++++oo++++++++o++++++++oo++++++++o++++++++o#...",
    "...#o#################oo#################oo#################oo#################oo#################o#...",
    "...#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#...",
    "...#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#...",
    "...#o#+++++++++++++++#oo#+++++++++++++++#oo#+++++++++++++++#oo#+++++++++++++++#oo#+++++++++++++++#o#...",
    "..#o##++++++oo+++++++#oo#+++++++o+++++++#oo#+++++++o+++++++#oo#+++++++o+++++++#oo#+++++++oo++++++##o#..",
    "..#o++++++++oo++++++++oo++++++++o++++++++oo++++++++o++++++++oo++++++++o++++++++oo++++++++oo++++++++o#..",
    "..#o++++++++oo+++++++oo++++++++oo++++++++oo++++++++o++++++++oo++++++++oo++++++++oo+++++++oo++++++++o#..",
    "..#o++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++o#..",
    "..#o++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++o#..",
    "..#o++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++o#..",
    ".#o+++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++oo++++++++oo++++++++oo++++++++o++++++++oo#.",
    ".#o++++++++oo++++++++oo++++++++oo++++++++oo++++++++o++++++++oo++++++++oo++++++++oo++++++++oo++++++++o#.",
    ".#o++++++++oo++++++++oo++++++++o+++++++++oo++++++++o++++++++oo+++++++++o++++++++oo++++++++oo++++++++o#.",
    ".#o++++++++oo++++++++oo++++++++o+++++++++oo++++++++o++++++++oo+++++++++o++++++++oo++++++++oo++++++++o#.",
    ".#o++++++++o+++++++++oo++++++++o+++++++++oo++++++++o++++++++oo+++++++++o++++++++oo+++++++++o++++++++o#.",
    ".#o##################oo##################oo#################oo##################oo##################o#.",
    "#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#",
    ".#####################################################################################################."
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,front=4.3*t-19;
    paint(frameEdge);
    paint(cells,0,0,(x,y,c)=>{
      const d=x+R((y-20)/2)-front;
      if(c==='+'){
        let n=x+.56*y<72?9:13;
        if(abs(d)<11||d>=16&&d<=18)n=abs(d)<4?2:6;
        else if(d<-10&&d>-30)n=9;
        c=shade(x,y,n);
      }
      dot(x,y,c);
    });
    return canvas;
  };
})();
return solarpanel_mono;
}
]);
